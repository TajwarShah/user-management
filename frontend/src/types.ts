export const GENDERS = ['male', 'female', 'other'] as const

export type Gender = (typeof GENDERS)[number]

/** A user as returned by the API. */
export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  gender: Gender
  telephone: string | null
  age: number
}

/** The body sent to POST /users and PUT /users/{id}. */
export type UserInput = Omit<User, 'id'>
