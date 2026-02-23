import { PrismaClient } from "@prisma/client";

const CategoryName = {
  HEALTH: "HEALTH",
  FOOD: "FOOD",
  MIND_SOUL: "MIND_SOUL",
  RELATIONSHIPS: "RELATIONSHIPS",
} as const;
type CategoryName = (typeof CategoryName)[keyof typeof CategoryName];

const prisma = new PrismaClient();

function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const week = Math.round(
    ((d.getTime() - week1.getTime()) / 86400000 + ((week1.getDay() + 6) % 7)) /
      7
  ) + 1;
  return { week, year: d.getFullYear() };
}

async function main() {
  console.log("🌱 Seeding database...");

  // Upsert demo user
  const user = await prisma.user.upsert({
    where: { email: "demo@do.app" },
    update: {},
    create: { name: "Demo User", email: "demo@do.app" },
  });

  console.log(`✅ User: ${user.name} (${user.email})`);

  // Upsert all 4 categories
  const categoryNames = Object.values(CategoryName);
  const categories: Record<CategoryName, { id: string; name: CategoryName }> =
    {} as Record<CategoryName, { id: string; name: CategoryName }>;

  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name } },
      update: {},
      create: { name, userId: user.id },
    });
    categories[name] = { id: category.id, name: category.name as CategoryName };
    console.log(`✅ Category: ${name}`);
  }

  // Seed sample tasks for the current ISO week
  const { week: currentWeek, year: currentYear } = getISOWeek(new Date());

  const sampleTasks: Array<{
    title: string;
    category: CategoryName;
    order: number;
  }> = [
    { title: "Morning run 5k", category: CategoryName.HEALTH, order: 1 },
    { title: "Gym session", category: CategoryName.HEALTH, order: 2 },
    { title: "8 glasses of water daily", category: CategoryName.HEALTH, order: 3 },
    { title: "Cook a healthy meal", category: CategoryName.FOOD, order: 1 },
    { title: "Meal prep for the week", category: CategoryName.FOOD, order: 2 },
    { title: "Try a new recipe", category: CategoryName.FOOD, order: 3 },
    { title: "15 min meditation", category: CategoryName.MIND_SOUL, order: 1 },
    { title: "Read 30 pages", category: CategoryName.MIND_SOUL, order: 2 },
    { title: "Journal entry", category: CategoryName.MIND_SOUL, order: 3 },
    { title: "Call a family member", category: CategoryName.RELATIONSHIPS, order: 1 },
    { title: "Plan a social activity", category: CategoryName.RELATIONSHIPS, order: 2 },
    { title: "Write a thank-you note", category: CategoryName.RELATIONSHIPS, order: 3 },
  ];

  for (const taskData of sampleTasks) {
    const categoryId = categories[taskData.category].id;

    // Check if task already exists for idempotency
    const existing = await prisma.task.findFirst({
      where: {
        title: taskData.title,
        categoryId,
        weekNumber: currentWeek,
        year: currentYear,
      },
    });

    if (!existing) {
      await prisma.task.create({
        data: {
          title: taskData.title,
          categoryId,
          weekNumber: currentWeek,
          year: currentYear,
          order: taskData.order,
        },
      });
    }
    console.log(`✅ Task: ${taskData.title}`);
  }

  console.log("\n🎉 Seed complete!");
  console.log(`   Week ${currentWeek} / ${currentYear}`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
