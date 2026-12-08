import { errorMessage } from '../api/client'
import { useDeleteUser } from '../hooks/useUsers'
import type { User } from '../types'
import { Alert } from './Alert'
import { Modal } from './Modal'

interface DeleteUserDialogProps {
  user: User
  onClose: () => void
  onDeleted: (user: User) => void
}

/** The confirmation step before a user is deleted. */
export function DeleteUserDialog({ user, onClose, onDeleted }: DeleteUserDialogProps) {
  const deleteMutation = useDeleteUser()

  return (
    <Modal title="Delete user" onClose={onClose}>
      <div className="form">
        {deleteMutation.isError && <Alert kind="error">{errorMessage(deleteMutation.error)}</Alert>}

        <p>
          Delete{' '}
          <strong>
            {user.first_name} {user.last_name}
          </strong>{' '}
          ({user.email})? This cannot be undone.
        </p>

        <footer className="form__actions">
          <button type="button" className="button" onClick={onClose} autoFocus>
            Cancel
          </button>
          <button
            type="button"
            className="button button--danger"
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate(user.id, { onSuccess: () => onDeleted(user) })}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete user'}
          </button>
        </footer>
      </div>
    </Modal>
  )
}
