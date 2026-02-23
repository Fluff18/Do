// ─── Domain types ────────────────────────────────────────────────────────────

export type CategoryName = 'Health' | 'Food' | 'Mind & Soul' | 'Relationships'

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface Category {
  id: string
  name: CategoryName
  userId: string
}

export interface Task {
  id: string
  title: string
  completed: boolean
  weekNumber: number
  year: number
  order: number
  categoryId: string
  category: {
    id: string
    name: CategoryName
  }
  createdAt: string
  updatedAt: string
}

export interface CustomSubtask {
  id: string
  title: string
  active: boolean
  categoryId: string
  category: {
    id: string
    name: CategoryName
  }
  createdAt: string
}

export interface WeeklyStats {
  id: string
  userId: string
  weekNumber: number
  year: number
  healthScore: number
  foodScore: number
  mindSoulScore: number
  relationshipsScore: number
  overallScore: number
  createdAt: string
  updatedAt: string
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

export interface CategoryMeta {
  name: CategoryName
  label: string
  color: string
  bg: string
  icon: string
}

export const CATEGORIES: CategoryMeta[] = [
  { name: 'Health', label: 'Health', color: '#22C55E', bg: 'rgba(34,197,94,0.12)', icon: '💚' },
  { name: 'Food', label: 'Food', color: '#F97316', bg: 'rgba(249,115,22,0.12)', icon: '🍊' },
  { name: 'Mind & Soul', label: 'Mind & Soul', color: '#A855F7', bg: 'rgba(168,85,247,0.12)', icon: '🔮' },
  { name: 'Relationships', label: 'Relationships', color: '#EF4444', bg: 'rgba(239,68,68,0.12)', icon: '❤️' },
]

export function getCategoryMeta(name: CategoryName): CategoryMeta {
  return CATEGORIES.find(c => c.name === name) ?? CATEGORIES[0]
}

// ─── Week helpers ─────────────────────────────────────────────────────────────

export function getISOWeek(date: Date): { week: number; year: number } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return { week, year: d.getUTCFullYear() }
}

export function weeksInYear(year: number): number {
  const d = new Date(Date.UTC(year, 11, 31))
  const { week } = getISOWeek(d)
  return week === 1 ? 52 : week
}

export function addWeeks(week: number, year: number, delta: number): { week: number; year: number } {
  let w = week + delta
  let y = year
  if (w < 1) {
    y -= 1
    w = weeksInYear(y)
  } else if (w > weeksInYear(y)) {
    y += 1
    w = 1
  }
  return { week: w, year: y }
}

export function formatWeekLabel(week: number, year: number): string {
  return `Week ${week}, ${year}`
}
