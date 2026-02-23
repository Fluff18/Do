import { Router, Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";
import {
  calculateAndSaveWeekStats,
  getISOWeek,
} from "../services/statsService";
import { createError } from "../middleware/errorHandler";

const router = Router({ mergeParams: true });
const prisma = new PrismaClient();

// GET /api/users/:userId/stats?weeks=12
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = req.params;
    const weeksBack = Math.min(Number(req.query.weeks ?? 12), 52);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw createError("User not found", 404);

    const { week: currentWeek, year: currentYear } = getISOWeek(new Date());

    // Build an ordered list of (weekNumber, year) pairs going back N weeks
    const weekSlots: Array<{ weekNumber: number; year: number }> = [];
    let w = currentWeek;
    let y = currentYear;
    for (let i = 0; i < weeksBack; i++) {
      weekSlots.push({ weekNumber: w, year: y });
      w--;
      if (w < 1) {
        y--;
        w = getWeeksInYear(y);
      }
    }

    const stats = await prisma.weeklyStats.findMany({
      where: {
        userId,
        OR: weekSlots.map(({ weekNumber, year }) => ({ weekNumber, year })),
      },
      orderBy: [{ year: "desc" }, { weekNumber: "desc" }],
    });

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// POST /api/users/:userId/stats/recalculate
router.post(
  "/recalculate",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { userId } = req.params;

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw createError("User not found", 404);

      const { week, year } = getISOWeek(new Date());
      const stats = await calculateAndSaveWeekStats(userId, week, year);

      res.json(stats);
    } catch (err) {
      next(err);
    }
  }
);

/** Returns the number of ISO weeks in a given year. */
function getWeeksInYear(year: number): number {
  const dec28 = new Date(year, 11, 28);
  const { week } = getISOWeek(dec28);
  return week;
}

export default router;
