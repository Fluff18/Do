import client from './client'
import type { WeeklyStats } from '../types'

export async function fetchStats(userId: string, weeks = 12): Promise<WeeklyStats[]> {
  const { data } = await client.get<WeeklyStats[]>(`/api/users/${userId}/stats`, {
    params: { weeks },
  })
  return data
}

export async function recalculateStats(
  userId: string,
  week: number,
  year: number
): Promise<WeeklyStats> {
  const { data } = await client.post<WeeklyStats>(
    `/api/users/${userId}/stats/recalculate`,
    { weekNumber: week, year }
  )
  return data
}
