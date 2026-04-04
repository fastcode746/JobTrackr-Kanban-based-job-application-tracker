import { COLUMNS } from '../../lib/columns'
import useAppStore from '../../store/useAppStore'

export default function FilterBar() {
  const filterStatus = useAppStore((s) => s.filterStatus)
  const setFilterStatus = useAppStore((s) => s.setFilterStatus)
  const applications = useAppStore((s) => s.applications)

  const counts = {}
  for (const app of applications) {
    counts[app.status] = (counts[app.status] || 0) + 1
  }

  return (
    <div className="flex items-center gap-2 px-6 py-2 flex-wrap border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <button
        onClick={() => setFilterStatus('all')}
        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
          filterStatus !== 'all'
            ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            : ''
        }`}
        style={filterStatus === 'all' ? { backgroundColor: '#0F6E56', color: '#fff' } : {}}
      >
        All
        <span className="ml-1 text-xs opacity-80">({applications.length})</span>
      </button>

      {COLUMNS.map((col) => (
        <button
          key={col.id}
          onClick={() => setFilterStatus(filterStatus === col.id ? 'all' : col.id)}
          className="px-3 py-1 rounded-full text-sm font-medium transition-all"
          style={
            filterStatus === col.id
              ? { backgroundColor: col.color, color: '#fff' }
              : { backgroundColor: col.bg, color: col.color }
          }
        >
          {col.label}
          <span className="ml-1 text-xs opacity-80">({counts[col.id] || 0})</span>
        </button>
      ))}
    </div>
  )
}
