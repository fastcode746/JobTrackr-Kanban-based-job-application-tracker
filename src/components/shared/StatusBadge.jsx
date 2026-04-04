import { COLUMN_MAP } from '../../lib/columns'

export default function StatusBadge({ status }) {
  const col = COLUMN_MAP[status]
  if (!col) return null

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: col.bg, color: col.color }}
    >
      {col.label}
    </span>
  )
}
