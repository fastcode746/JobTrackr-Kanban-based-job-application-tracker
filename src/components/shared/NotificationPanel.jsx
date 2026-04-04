import { useRef, useEffect } from 'react'
import { format, parseISO, isPast, differenceInDays } from 'date-fns'
import useAppStore from '../../store/useAppStore'
import { COLUMN_MAP } from '../../lib/columns'

function NotificationItem({ app, onClick }) {
  const col = COLUMN_MAP[app.status]
  const daysOverdue = differenceInDays(new Date(), parseISO(app.follow_up_date))

  return (
    <button
      onClick={() => onClick(app)}
      className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 text-left transition-colors"
    >
      <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: col?.color || '#9ca3af' }} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{app.company}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{app.role}</p>
        <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">
          Follow-up {daysOverdue === 0 ? 'due today' : `overdue by ${daysOverdue} day${daysOverdue !== 1 ? 's' : ''}`}
          {' · '}{format(parseISO(app.follow_up_date), 'MMM d')}
        </p>
      </div>
    </button>
  )
}

export default function NotificationPanel({ isOpen, onClose }) {
  const applications = useAppStore((s) => s.applications)
  const openDrawer = useAppStore((s) => s.openDrawer)
  const panelRef = useRef(null)

  const overdue = applications.filter(
    (app) => app.follow_up_date && isPast(parseISO(app.follow_up_date))
  ).sort((a, b) => new Date(a.follow_up_date) - new Date(b.follow_up_date))

  useEffect(() => {
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose()
    }
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    if (isOpen) {
      document.addEventListener('mousedown', handleClick)
      document.addEventListener('keydown', handleKey)
    }
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleItemClick = (app) => {
    openDrawer(app)
    onClose()
  }

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</span>
          {overdue.length > 0 && (
            <span className="text-xs font-bold text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
              {overdue.length > 9 ? '9+' : overdue.length}
            </span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div className="max-h-80 overflow-y-auto">
        {overdue.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-3">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">All caught up!</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">No overdue follow-ups</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {overdue.map((app) => (
              <NotificationItem key={app.id} app={app} onClick={handleItemClick} />
            ))}
          </div>
        )}
      </div>

      {overdue.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Click any item to open the application
          </p>
        </div>
      )}
    </div>
  )
}
