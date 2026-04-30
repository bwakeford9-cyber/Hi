import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth, requireOwner } from "../middleware/auth.js";

const router = Router();

const createSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  published: z.boolean().optional(),
});

const updateSchema = createSchema.partial();

const commentSchema = z.object({ body: z.string().min(1).max(2000) });

// Public list with pagination
router.get("/", async (req, res, next) => {
  try {
    const take = Math.min(Number(req.query.limit) || 20, 50);
    const cursor = typeof req.query.cursor === "string" ? req.query.cursor : null;
    const posts = await prisma.post.findMany({
      where: { published: true },
      take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true } },
        _count: { select: { comments: true } },
      },
    });
    const hasMore = posts.length > take;
    const items = hasMore ? posts.slice(0, take) : posts;
    res.json({
      items,
      nextCursor: hasMore ? items[items.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
      include: {
        author: { select: { id: true, username: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, username: true } } },
        },
      },
    });
    if (!post) return res.status(404).json({ error: "Not found" });
    res.json(post);
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const post = await prisma.post.create({
      data: { ...data, authorId: req.user.sub },
    });
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
});

const ownerOfPost = async (req) => {
  const post = await prisma.post.findUnique({
    where: { id: req.params.id },
    select: { authorId: true },
  });
  return post ? post.authorId : null;
};

router.patch("/:id", requireAuth, requireOwner(ownerOfPost), async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const post = await prisma.post.update({ where: { id: req.params.id }, data });
    res.json(post);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAuth, requireOwner(ownerOfPost), async (req, res, next) => {
  try {
    await prisma.post.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// Comments nested under post
router.post("/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const { body } = commentSchema.parse(req.body);
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) return res.status(404).json({ error: "Post not found" });
    const comment = await prisma.comment.create({
      data: { body, postId: post.id, authorId: req.user.sub },
      include: { author: { select: { id: true, username: true } } },
    });
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
});

const ownerOfComment = async (req) => {
  const c = await prisma.comment.findUnique({
    where: { id: req.params.commentId },
    select: { authorId: true },
  });
  return c ? c.authorId : null;
};

router.delete(
  "/:id/comments/:commentId",
  requireAuth,
  requireOwner(ownerOfComment),
  async (req, res, next) => {
    try {
      await prisma.comment.delete({ where: { id: req.params.commentId } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
