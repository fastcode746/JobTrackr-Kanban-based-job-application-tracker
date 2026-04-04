import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format, isPast, parseISO } from 'date-fns'
import useAppStore from '../../store/useAppStore'
import StatusBadge from '../shared/StatusBadge'

function CompanyAvatar({ company, color }) {
  const letter = company?.charAt(0)?.toUpperCase() || '?'
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0"
      style={{ backgroundColor: color }}
    >
      {letter}
    </div>
  )
}

const AVATAR_COLORS = [
  '#185FA5', '#3C3489', '#0F6E56', '#A32D2D', '#888780',
  '#B45309', '#6D28D9', '#0369A1', '#065F46', '#9D174D',
]

function avatarColor(company = '') {
  let hash = 0
  for (const ch of company) hash = ch.charCodeAt(0) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const DENSITY_PADDING = { compact: 'p-2', comfortable: 'p-3', spacious: 'p-4' }

export default function ApplicationCard({ app }) {
  const openDrawer = useAppStore((s) => s.openDrawer)
  const boardDensity = useAppStore((s) => s.boardDensity)
  const showSalary = useAppStore((s) => s.showSalary)
  const cardPadding = DENSITY_PADDING[boardDensity] || 'p-3'

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: app.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
  }

  const isOverdue =
    app.follow_up_date && isPast(parseISO(app.follow_up_date))

  const handleClick = (e) => {
    // Don't open drawer when user is dragging
    if (isDragging) return
    openDrawer(app)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={handleClick}
      className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 ${cardPadding} cursor-pointer select-none
        hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm transition-all
        ${isDragging ? 'shadow-xl scale-105' : ''}
      `}
    >
      {/* Top row */}
      <div className="flex items-start gap-2 mb-2">
        <CompanyAvatar company={app.company} color={avatarColor(app.company)} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{app.company}</span>
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-gray-400 hover:text-teal-600 shrink-0"
                title="View job posting"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
            {isOverdue && (
              <span
                className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                title="Follow-up overdue"
              />
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{app.role}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      {/* Bottom row */}
      <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 flex-wrap">
        {app.location && (
          <span className="flex items-center gap-0.5">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {app.location}
          </span>
        )}
        {showSalary && (app.salary_min || app.salary_max) && (
          <span>
            {app.salary_min ? `$${Number(app.salary_min).toLocaleString()}` : ''}
            {app.salary_min && app.salary_max ? ' – ' : ''}
            {app.salary_max ? `$${Number(app.salary_max).toLocaleString()}` : ''}
          </span>
        )}
        {app.applied_date && (
          <span className="ml-auto">
            {format(parseISO(app.applied_date), 'MMM d')}
          </span>
        )}
      </div>
    </div>
  )
}
