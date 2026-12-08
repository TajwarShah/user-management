import type { User } from '../types'

interface UserTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (user: User) => void
}

export function UserTable({ users, onEdit, onDelete }: UserTableProps) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">First name</th>
            <th scope="col">Last name</th>
            <th scope="col">Email</th>
            <th scope="col">Gender</th>
            <th scope="col">Telephone</th>
            <th scope="col" className="table__number">
              Age
            </th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const name = `${user.first_name} ${user.last_name}`
            return (
              <tr key={user.id}>
                <td className="table__muted">{user.id}</td>
                <td>{user.first_name}</td>
                <td>{user.last_name}</td>
                <td>{user.email}</td>
                <td className="table__capitalize">{user.gender}</td>
                <td>{user.telephone ?? <span className="table__muted">—</span>}</td>
                <td className="table__number">{user.age}</td>
                <td className="table__actions">
                  <button
                    type="button"
                    className="button button--small"
                    onClick={() => onEdit(user)}
                    aria-label={`Edit ${name}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="button button--small button--danger-outline"
                    onClick={() => onDelete(user)}
                    aria-label={`Delete ${name}`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
