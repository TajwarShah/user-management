import type { User, UserInput } from '../types'
import { request } from './client'

export function listUsers(signal?: AbortSignal): Promise<User[]> {
  return request<User[]>('/users', { signal })
}

export function createUser(input: UserInput): Promise<User> {
  return request<User>('/users', { method: 'POST', body: input })
}

export function updateUser(id: number, input: UserInput): Promise<User> {
  return request<User>(`/users/${id}`, { method: 'PUT', body: input })
}

export function deleteUser(id: number): Promise<void> {
  return request<void>(`/users/${id}`, { method: 'DELETE' })
}
