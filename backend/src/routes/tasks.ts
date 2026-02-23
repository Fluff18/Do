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

// GET /api/users/:userId/tasks?week=&year=
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const week = req.query.week ? Number(req.query.week) : undefined;
    const year = req.query.year ? Number(req.query.year) : undefined;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw createError("User not found", 404);

    const tasks = await prisma.task.findMany({
      where: {
        category: { userId },
        ...(week !== undefined && year !== undefined
          ? { weekNumber: week, year }
          : {}),
      },
      include: { category: { select: { id: true, name: true } } },
      orderBy: [{ category: { name: "asc" } }, { order: "asc" }],
    });

    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

// POST /api/users/:userId/tasks
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const { title, categoryName, weekNumber, year, order } = req.body as {
      title?: string;
      categoryName?: unknown;
      weekNumber?: number;
      year?: number;
      order?: number;
    };

    if (!title?.trim()) throw createError("title is required", 400);
    if (weekNumber === undefined) throw createError("weekNumber is required", 400);
    if (year === undefined) throw createError("year is required", 400);
    if (order === undefined) throw createError("order is required", 400);
    if (order < 1 || order > 5) throw createError("order must be 1–5", 400);

    const catName = parseCategoryName(categoryName);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw createError("User not found", 404);

    const category = await prisma.category.findUnique({
      where: { userId_name: { userId, name: catName } },
    });
    if (!category) throw createError("Category not found", 404);

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        categoryId: category.id,
        weekNumber: Number(weekNumber),
        year: Number(year),
        order: Number(order),
      },
      include: { category: { select: { id: true, name: true } } },
    });

    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id
router.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { completed, title } = req.body as {
      completed?: boolean;
      title?: string;
    };

    const existing = await prisma.task.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) throw createError("Task not found", 404);

    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...(title !== undefined ? { title: title.trim() } : {}),
        ...(completed !== undefined
          ? {
              completed,
              completedAt: completed ? new Date() : null,
            }
          : {}),
      },
      include: { category: { select: { id: true, name: true } } },
    });

    res.json(task);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id
router.delete(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.task.findUnique({
        where: { id: req.params.id },
      });
      if (!existing) throw createError("Task not found", 404);

      await prisma.task.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
