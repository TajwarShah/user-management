import { useState, type FormEvent } from 'react'
import { ApiError, errorMessage } from '../api/client'
import {
  toUserInput,
  validateUser,
  type UserFormErrors,
  type UserFormValues,
} from '../lib/validation'
import { GENDERS, type UserInput } from '../types'
import { Alert } from './Alert'
import { FormField } from './FormField'

interface UserFormProps {
  initialValues: UserFormValues
  submitLabel: string
  /** True while the save request is in flight. */
  pending: boolean
  /** The error of the last save attempt, if it failed. */
  submitError: unknown
  onSubmit: (input: UserInput) => void
  onCancel: () => void
}

type FieldName = keyof UserFormValues

/**
 * The create/edit form. It owns the draft values and the client-side
 * validation; saving is the parent's job, so the same form serves both cases.
 */
export function UserForm({
  initialValues,
  submitLabel,
  pending,
  submitError,
  onSubmit,
  onCancel,
}: UserFormProps) {
  const [values, setValues] = useState(initialValues)
  const [clientErrors, setClientErrors] = useState<UserFormErrors>({})
  const [submitted, setSubmitted] = useState(false)
  // Fields edited since the last save attempt: their server error is outdated.
  const [editedSinceSubmit, setEditedSinceSubmit] = useState<ReadonlySet<FieldName>>(new Set())

  const serverErrors = submitError instanceof ApiError ? submitError.fieldErrors : {}
  const hasServerFieldErrors = Object.keys(serverErrors).length > 0

  function errorFor(field: FieldName): string | undefined {
    if (clientErrors[field] !== undefined) {
      return clientErrors[field]
    }
    return editedSinceSubmit.has(field) ? undefined : serverErrors[field]
  }

  function handleChange(field: FieldName, value: string) {
    const next = { ...values, [field]: value }
    setValues(next)
    setEditedSinceSubmit((previous) => new Set(previous).add(field))
    // After the first attempt, re-validate as the user types so errors clear as they are fixed.
    if (submitted) {
      setClientErrors(validateUser(next))
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)

    const errors = validateUser(values)
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    setEditedSinceSubmit(new Set())
    onSubmit(toUserInput(values))
  }

  return (
    // noValidate: validation messages come from validateUser, not the browser.
    <form className="form" onSubmit={handleSubmit} noValidate>
      {submitError != null && !hasServerFieldErrors && (
        <Alert kind="error">{errorMessage(submitError)}</Alert>
      )}

      <div className="form__row">
        <FormField label="First name" error={errorFor('first_name')}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="off"
              autoFocus
              maxLength={100}
              value={values.first_name}
              onChange={(event) => handleChange('first_name', event.target.value)}
            />
          )}
        </FormField>

        <FormField label="Last name" error={errorFor('last_name')}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="off"
              maxLength={100}
              value={values.last_name}
              onChange={(event) => handleChange('last_name', event.target.value)}
            />
          )}
        </FormField>
      </div>

      <FormField label="Email" error={errorFor('email')}>
        {(control) => (
          <input
            {...control}
            type="email"
            autoComplete="off"
            maxLength={254}
            value={values.email}
            onChange={(event) => handleChange('email', event.target.value)}
          />
        )}
      </FormField>

      <div className="form__row">
        <FormField label="Gender" error={errorFor('gender')}>
          {(control) => (
            <select
              {...control}
              value={values.gender}
              onChange={(event) => handleChange('gender', event.target.value)}
            >
              <option value="">Select…</option>
              {GENDERS.map((gender) => (
                <option key={gender} value={gender}>
                  {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField label="Age" error={errorFor('age')}>
          {(control) => (
            <input
              {...control}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              value={values.age}
              onChange={(event) => handleChange('age', event.target.value)}
            />
          )}
        </FormField>
      </div>

      <FormField label="Telephone" optional error={errorFor('telephone')}>
        {(control) => (
          <input
            {...control}
            type="tel"
            autoComplete="off"
            maxLength={30}
            value={values.telephone}
            onChange={(event) => handleChange('telephone', event.target.value)}
          />
        )}
      </FormField>

      <footer className="form__actions">
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Saving…' : submitLabel}
        </button>
      </footer>
    </form>
  )
}
