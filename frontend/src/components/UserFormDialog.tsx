import { useCreateUser, useUpdateUser } from '../hooks/useUsers'
import { EMPTY_FORM, toFormValues } from '../lib/validation'
import type { User, UserInput } from '../types'
import { Modal } from './Modal'
import { UserForm } from './UserForm'

interface UserFormDialogProps {
  /** The user to edit, or undefined to create a new one. */
  user?: User
  onClose: () => void
  onSaved: (user: User) => void
}

/** Connects the form to the create/update mutations inside a modal. */
export function UserFormDialog({ user, onClose, onSaved }: UserFormDialogProps) {
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const mutation = user ? updateMutation : createMutation

  function handleSubmit(input: UserInput) {
    const options = { onSuccess: onSaved }
    if (user) {
      updateMutation.mutate({ id: user.id, input }, options)
    } else {
      createMutation.mutate(input, options)
    }
  }

  return (
    <Modal title={user ? 'Edit user' : 'New user'} onClose={onClose}>
      <UserForm
        initialValues={user ? toFormValues(user) : EMPTY_FORM}
        submitLabel={user ? 'Save changes' : 'Create user'}
        pending={mutation.isPending}
        submitError={mutation.error}
        onSubmit={handleSubmit}
        onCancel={onClose}
      />
    </Modal>
  )
}
