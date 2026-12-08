import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/client'
import { createUser, deleteUser, listUsers, updateUser } from '../api/users'
import type { UserInput } from '../types'

const USERS_KEY = ['users'] as const

/**
 * The user list, cached by TanStack Query. Passing the query's AbortSignal
 * to fetch cancels a request that has been superseded, so an older response
 * can never overwrite a newer one.
 */
export function useUsers() {
  return useQuery({
    queryKey: USERS_KEY,
    queryFn: ({ signal }) => listUsers(signal),
  })
}

/**
 * Every mutation invalidates the list on success, so the table is refetched
 * from the server instead of being patched by hand. The returned promise is
 * awaited, which keeps the mutation pending until the list is fresh.
 */
function useInvalidateUsers() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: USERS_KEY })
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: (input: UserInput) => createUser(input),
    onSuccess: invalidate,
  })
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UserInput }) => updateUser(id, input),
    onSuccess: invalidate,
  })
}

export function useDeleteUser() {
  const invalidate = useInvalidateUsers()
  return useMutation({
    // A 404 means the user is already gone (deleted elsewhere, or a retry of a
    // request that did succeed). The goal is reached, so it counts as success.
    mutationFn: (id: number) =>
      deleteUser(id).catch((error: unknown) => {
        if (!(error instanceof ApiError && error.status === 404)) {
          throw error
        }
      }),
    onSuccess: invalidate,
  })
}
