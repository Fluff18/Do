import client from './client'
import type { CustomSubtask, CategoryName } from '../types'

export async function fetchSubtasks(userId: string, category?: CategoryName): Promise<CustomSubtask[]> {
  const { data } = await client.get<CustomSubtask[]>(`/api/users/${userId}/subtasks`, {
    params: category ? { category } : {},
  })
  return data
}

export async function createSubtask(
  userId: string,
  payload: { title: string; categoryName: CategoryName }
): Promise<CustomSubtask> {
  const { data } = await client.post<CustomSubtask>(`/api/users/${userId}/subtasks`, payload)
  return data
}

export async function updateSubtask(
  subtaskId: string,
  payload: Partial<{ title: string; active: boolean }>
): Promise<CustomSubtask> {
  const { data } = await client.patch<CustomSubtask>(`/api/subtasks/${subtaskId}`, payload)
  return data
}

export async function deleteSubtask(subtaskId: string): Promise<void> {
  await client.delete(`/api/subtasks/${subtaskId}`)
}
