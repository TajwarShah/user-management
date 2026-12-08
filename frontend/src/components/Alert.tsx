import type { ReactNode } from 'react'

interface AlertProps {
  kind: 'error' | 'success'
  children: ReactNode
  action?: ReactNode
}

export function Alert({ kind, children, action }: AlertProps) {
  return (
    <div className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {action}
    </div>
  )
}
