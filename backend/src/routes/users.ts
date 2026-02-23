import { Router, Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { createError } from "../middleware/errorHandler";

const router = Router();
const prisma = new PrismaClient();

// GET /api/users
router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { categories: true } } },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

// POST /api/users
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email } = req.body as { name?: string; email?: string };

    if (!name?.trim()) throw createError("name is required", 400);
    if (!email?.trim()) throw createError("email is required", 400);

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw createError("Email already in use", 409);

    const user = await prisma.user.create({
      data: { name: name.trim(), email: email.trim().toLowerCase() },
    });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        categories: { include: { _count: { select: { tasks: true } } } },
      },
    });
    if (!user) throw createError("User not found", 404);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/:id
router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
      });
      if (!user) throw createError("User not found", 404);

      await prisma.user.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
