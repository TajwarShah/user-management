import { GENDERS, type Gender, type User, type UserInput } from '../types'

/** What the form holds while the user is typing: every field is a string. */
export interface UserFormValues {
  first_name: string
  last_name: string
  email: string
  gender: string
  telephone: string
  age: string
}

export type UserFormErrors = Partial<Record<keyof UserFormValues, string>>

export const EMPTY_FORM: UserFormValues = {
  first_name: '',
  last_name: '',
  email: '',
  gender: '',
  telephone: '',
  age: '',
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TELEPHONE_PATTERN = /^\+?[0-9 ().-]{6,30}$/
const MAX_AGE = 150

/**
 * Client-side validation. It mirrors the server rules for fast feedback;
 * the server stays the authority (it alone can check that the email is unique).
 */
export function validateUser(values: UserFormValues): UserFormErrors {
  const errors: UserFormErrors = {}

  const firstName = values.first_name.trim()
  if (firstName === '') {
    errors.first_name = 'First name is required.'
  } else if (firstName.length > 100) {
    errors.first_name = 'First name must be 100 characters or fewer.'
  }

  const lastName = values.last_name.trim()
  if (lastName === '') {
    errors.last_name = 'Last name is required.'
  } else if (lastName.length > 100) {
    errors.last_name = 'Last name must be 100 characters or fewer.'
  }

  const email = values.email.trim()
  if (email === '') {
    errors.email = 'Email is required.'
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (values.gender === '') {
    errors.gender = 'Gender is required.'
  } else if (!isGender(values.gender)) {
    errors.gender = 'Choose one of the listed options.'
  }

  const telephone = values.telephone.trim()
  if (telephone !== '' && !TELEPHONE_PATTERN.test(telephone)) {
    errors.telephone = 'Use 6 to 30 digits; spaces and + ( ) . - are allowed.'
  }

  const age = values.age.trim()
  if (age === '') {
    errors.age = 'Age is required.'
  } else if (!/^\d+$/.test(age)) {
    errors.age = 'Age must be a whole number.'
  } else if (Number(age) > MAX_AGE) {
    errors.age = `Age must be ${MAX_AGE} or less.`
  }

  return errors
}

/** Converts validated form values into the API payload. */
export function toUserInput(values: UserFormValues): UserInput {
  const telephone = values.telephone.trim()

  return {
    first_name: values.first_name.trim(),
    last_name: values.last_name.trim(),
    email: values.email.trim(),
    gender: values.gender as Gender,
    telephone: telephone === '' ? null : telephone,
    age: Number(values.age.trim()),
  }
}

export function toFormValues(user: User): UserFormValues {
  return {
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    gender: user.gender,
    telephone: user.telephone ?? '',
    age: String(user.age),
  }
}

function isGender(value: string): value is Gender {
  return (GENDERS as readonly string[]).includes(value)
}
