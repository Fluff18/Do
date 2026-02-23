import client from './client'
import type { Task, CategoryName } from '../types'

export async function fetchTasks(userId: string, week: number, year: number): Promise<Task[]> {
  const { data } = await client.get<Task[]>(`/api/users/${userId}/tasks`, {
    params: { week, year },
  })
  return data
}

export interface CreateTaskPayload {
  title: string
  categoryName: CategoryName
  weekNumber: number
  year: number
  order: number
}

export async function createTask(userId: string, payload: CreateTaskPayload): Promise<Task> {
  const { data } = await client.post<Task>(`/api/users/${userId}/tasks`, payload)
  return data
}

export async function updateTask(
  taskId: string,
  payload: Partial<{ title: string; completed: boolean; order: number }>
): Promise<Task> {
  const { data } = await client.patch<Task>(`/api/tasks/${taskId}`, payload)
  return data
}

export async function deleteTask(taskId: string): Promise<void> {
  await client.delete(`/api/tasks/${taskId}`)
}
