import { PrismaClient } from "@prisma/client";

export const CategoryName = {
  HEALTH: "HEALTH",
  FOOD: "FOOD",
  MIND_SOUL: "MIND_SOUL",
  RELATIONSHIPS: "RELATIONSHIPS",
} as const;

export type CategoryName = (typeof CategoryName)[keyof typeof CategoryName];

const prisma = new PrismaClient();

export interface CategoryScore {
  categoryName: CategoryName;
  completed: number;
  total: number;
  score: number;
}

export interface WeekScores {
  health: CategoryScore;
  food: CategoryScore;
  mindSoul: CategoryScore;
  relationships: CategoryScore;
  overall: number;
}

async function getCategoryScore(
  userId: string,
  categoryName: CategoryName,
  weekNumber: number,
  year: number
): Promise<CategoryScore> {
  const category = await prisma.category.findUnique({
    where: { userId_name: { userId, name: categoryName } },
  });

  if (!category) {
    return { categoryName, completed: 0, total: 0, score: 0 };
  }

  const [total, completed] = await Promise.all([
    prisma.task.count({
      where: { categoryId: category.id, weekNumber, year },
    }),
    prisma.task.count({
      where: { categoryId: category.id, weekNumber, year, completed: true },
    }),
  ]);

  const score = total > 0 ? (completed / total) * 100 : 0;
  return { categoryName, completed, total, score };
}

export async function calculateAndSaveWeekStats(
  userId: string,
  weekNumber: number,
  year: number
) {
  const [health, food, mindSoul, relationships] = await Promise.all([
    getCategoryScore(userId, CategoryName.HEALTH, weekNumber, year),
    getCategoryScore(userId, CategoryName.FOOD, weekNumber, year),
    getCategoryScore(userId, CategoryName.MIND_SOUL, weekNumber, year),
    getCategoryScore(userId, CategoryName.RELATIONSHIPS, weekNumber, year),
  ]);

  const overall =
    (health.score + food.score + mindSoul.score + relationships.score) / 4;

  const stats = await prisma.weeklyStats.upsert({
    where: { userId_weekNumber_year: { userId, weekNumber, year } },
    update: {
      healthScore: health.score,
      foodScore: food.score,
      mindSoulScore: mindSoul.score,
      relationshipsScore: relationships.score,
      overallScore: overall,
    },
    create: {
      userId,
      weekNumber,
      year,
      healthScore: health.score,
      foodScore: food.score,
      mindSoulScore: mindSoul.score,
      relationshipsScore: relationships.score,
      overallScore: overall,
    },
  });

  return {
    ...stats,
    breakdown: { health, food, mindSoul, relationships },
  };
}

export function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const week =
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 +
        ((week1.getDay() + 6) % 7)) /
        7
    ) + 1;
  return { week, year: d.getFullYear() };
}
