import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const profileSchema = z.object({
  bio: z.string().max(500).nullish(),
  avatarUrl: z.string().url().nullish(),
});

// Public: read any user's profile
router.get("/:id", async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        username: true,
        createdAt: true,
        profile: { select: { bio: true, avatarUrl: true } },
        _count: { select: { posts: true, comments: true } },
      },
    });
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// Authenticated: update own profile
router.patch("/me/profile", requireAuth, async (req, res, next) => {
  try {
    const data = profileSchema.parse(req.body);
    const profile = await prisma.profile.upsert({
      where: { userId: req.user.sub },
      create: { ...data, userId: req.user.sub },
      update: data,
    });
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

export default router;
