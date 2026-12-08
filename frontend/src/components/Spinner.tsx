export function Spinner({ label }: { label: string }) {
  return (
    <span className="spinner" role="status">
      <span className="spinner__icon" aria-hidden="true" />
      {label}
    </span>
  )
}
