import { useState } from 'react'
import { errorMessage } from './api/client'
import { Alert } from './components/Alert'
import { DeleteUserDialog } from './components/DeleteUserDialog'
import { Spinner } from './components/Spinner'
import { UserFormDialog } from './components/UserFormDialog'
import { UserTable } from './components/UserTable'
import { useUsers } from './hooks/useUsers'
import type { User } from './types'

/** Which dialog is open. Pure UI state, so it lives here and not in the cache. */
type Dialog = { type: 'create' } | { type: 'edit'; user: User } | { type: 'delete'; user: User } | null

function App() {
  const users = useUsers()
  const [dialog, setDialog] = useState<Dialog>(null)
  const [notice, setNotice] = useState<string | null>(null)

  function open(next: Dialog) {
    setNotice(null)
    setDialog(next)
  }

  function finish(message: string) {
    setDialog(null)
    setNotice(message)
  }

  return (
    <main className="page">
      <header className="page__header">
        <div>
          <h1>Users</h1>
          {users.data && (
            <p className="page__subtitle">
              {users.data.length} {users.data.length === 1 ? 'user' : 'users'}
              {users.isFetching && ' · refreshing…'}
            </p>
          )}
        </div>
        <button type="button" className="button button--primary" onClick={() => open({ type: 'create' })}>
          New user
        </button>
      </header>

      {notice !== null && <Alert kind="success">{notice}</Alert>}

      {users.isError && (
        <Alert
          kind="error"
          action={
            <button type="button" className="button button--small" onClick={() => users.refetch()}>
              Try again
            </button>
          }
        >
          {users.data ? 'The list could not be refreshed. ' : 'The users could not be loaded. '}
          {errorMessage(users.error)}
        </Alert>
      )}

      {users.isPending && (
        <div className="state">
          <Spinner label="Loading users…" />
        </div>
      )}

      {users.data &&
        (users.data.length === 0 ? (
          <div className="state">
            <p>There are no users yet.</p>
          </div>
        ) : (
          <UserTable
            users={users.data}
            onEdit={(user) => open({ type: 'edit', user })}
            onDelete={(user) => open({ type: 'delete', user })}
          />
        ))}

      {dialog?.type === 'create' && (
        <UserFormDialog
          onClose={() => setDialog(null)}
          onSaved={(user) => finish(`${user.first_name} ${user.last_name} was created.`)}
        />
      )}

      {dialog?.type === 'edit' && (
        <UserFormDialog
          user={dialog.user}
          onClose={() => setDialog(null)}
          onSaved={(user) => finish(`${user.first_name} ${user.last_name} was updated.`)}
        />
      )}

      {dialog?.type === 'delete' && (
        <DeleteUserDialog
          user={dialog.user}
          onClose={() => setDialog(null)}
          onDeleted={(user) => finish(`${user.first_name} ${user.last_name} was deleted.`)}
        />
      )}
    </main>
  )
}

export default App
