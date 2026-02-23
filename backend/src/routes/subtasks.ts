import { Router, Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import { createError } from "../middleware/errorHandler";
import { CategoryName } from "../services/statsService";

const router = Router({ mergeParams: true });
const prisma = new PrismaClient();

function parseCategoryName(value: unknown): CategoryName {
  const valid = Object.values(CategoryName) as string[];
  if (typeof value !== "string" || !valid.includes(value)) {
    throw createError(
      `categoryName must be one of: ${valid.join(", ")}`,
      400
    );
  }
  return value as CategoryName;
}

// GET /api/users/:userId/subtasks?category=
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const categoryFilter = req.query.category as string | undefined;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw createError("User not found", 404);

    const subtasks = await prisma.customSubtask.findMany({
      where: {
        category: {
          userId,
          ...(categoryFilter
            ? { name: parseCategoryName(categoryFilter) }
            : {}),
        },
      },
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "asc" },
    });

    res.json(subtasks);
  } catch (err) {
    next(err);
  }
});

// POST /api/users/:userId/subtasks
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const { title, categoryName } = req.body as {
      title?: string;
      categoryName?: unknown;
    };

    if (!title?.trim()) throw createError("title is required", 400);

    const catName = parseCategoryName(categoryName);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw createError("User not found", 404);

    const category = await prisma.category.findUnique({
      where: { userId_name: { userId, name: catName } },
    });
    if (!category) throw createError("Category not found", 404);

    const subtask = await prisma.customSubtask.create({
      data: { title: title.trim(), categoryId: category.id },
      include: { category: { select: { id: true, name: true } } },
    });

    res.status(201).json(subtask);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/subtasks/:id
router.patch(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, active } = req.body as {
        title?: string;
        active?: boolean;
      };

      const existing = await prisma.customSubtask.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) throw createError("Subtask not found", 404);

      const subtask = await prisma.customSubtask.update({
        where: { id: req.params.id },
        data: {
          ...(title !== undefined ? { title: title.trim() } : {}),
          ...(active !== undefined ? { active } : {}),
        },
        include: { category: { select: { id: true, name: true } } },
      });

      res.json(subtask);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/subtasks/:id
router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.customSubtask.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) throw createError("Subtask not found", 404);

      await prisma.customSubtask.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
