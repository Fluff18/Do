import client from './client'
import type { User } from '../types'

export async function fetchUsers(): Promise<User[]> {
  const { data } = await client.get<User[]>('/api/users')
  return data
}

export async function fetchUser(id: string): Promise<User> {
  const { data } = await client.get<User>(`/api/users/${id}`)
  return data
}

export async function createUser(payload: { name: string; email: string }): Promise<User> {
  const { data } = await client.post<User>('/api/users', payload)
  return data
}

export async function deleteUser(id: string): Promise<void> {
  await client.delete(`/api/users/${id}`)
}
