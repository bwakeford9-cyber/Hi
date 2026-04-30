import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth } from "../auth.js";

const router = Router();
router.use(requireAuth);

const createSchema = z.object({ text: z.string().min(1).max(500) });
const updateSchema = z.object({
  text: z.string().min(1).max(500).optional(),
  completed: z.boolean().optional(),
});
const reorderSchema = z.object({
  ids: z.array(z.string()).min(1),
});

router.get("/", async (req, res, next) => {
  try {
    const todos = await prisma.todo.findMany({
      where: { userId: req.user.sub },
      orderBy: { position: "asc" },
    });
    res.json(todos);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { text } = createSchema.parse(req.body);
    const minPos = await prisma.todo.aggregate({
      where: { userId: req.user.sub },
      _min: { position: true },
    });
    const position = (minPos._min.position ?? 0) - 1;
    const todo = await prisma.todo.create({
      data: { text, userId: req.user.sub, position },
    });
    res.status(201).json(todo);
  } catch (err) {
    if (err.name === "ZodError") return res.status(400).json({ error: err.errors });
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const data = updateSchema.parse(req.body);
    const existing = await prisma.todo.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.sub) {
      return res.status(404).json({ error: "Not found" });
    }
    const todo = await prisma.todo.update({ where: { id: req.params.id }, data });
    res.json(todo);
  } catch (err) {
    if (err.name === "ZodError") return res.status(400).json({ error: err.errors });
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const existing = await prisma.todo.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.sub) {
      return res.status(404).json({ error: "Not found" });
    }
    await prisma.todo.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

router.post("/reorder", async (req, res, next) => {
  try {
    const { ids } = reorderSchema.parse(req.body);
    const owned = await prisma.todo.findMany({
      where: { userId: req.user.sub, id: { in: ids } },
      select: { id: true },
    });
    if (owned.length !== ids.length) {
      return res.status(400).json({ error: "Unknown todo ids" });
    }
    await prisma.$transaction(
      ids.map((id, idx) =>
        prisma.todo.update({ where: { id }, data: { position: idx } })
      )
    );
    res.status(204).end();
  } catch (err) {
    if (err.name === "ZodError") return res.status(400).json({ error: err.errors });
    next(err);
  }
});

router.post("/clear-completed", async (req, res, next) => {
  try {
    await prisma.todo.deleteMany({
      where: { userId: req.user.sub, completed: true },
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
