import { format, parseISO } from 'date-fns'
import { useFetchActivityLog } from '../../hooks/useApplications'
import { COLUMN_MAP } from '../../lib/columns'
import LoadingSpinner from '../shared/LoadingSpinner'

export default function DrawerTimeline({ app }) {
  const { data: logs, isLoading } = useFetchActivityLog(app?.id)

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <LoadingSpinner size="sm" className="text-gray-400" />
      </div>
    )
  }

  if (!logs || logs.length === 0) {
    return (
      <p className="text-sm text-gray-400 dark:text-gray-500 italic">No status history yet.</p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {logs.map((log) => {
        const toCol = COLUMN_MAP[log.to_status]
        const fromCol = COLUMN_MAP[log.from_status]
        return (
          <div key={log.id} className="flex items-start gap-3">
            <div
              className="w-2 h-2 rounded-full mt-1.5 shrink-0"
              style={{ backgroundColor: toCol?.color || '#9ca3af' }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {log.from_status ? (
                  <>
                    Moved from{' '}
                    <span style={{ color: fromCol?.color }} className="font-medium">
                      {fromCol?.label || log.from_status}
                    </span>{' '}
                    to{' '}
                    <span style={{ color: toCol?.color }} className="font-medium">
                      {toCol?.label || log.to_status}
                    </span>
                  </>
                ) : (
                  <>
                    Added as{' '}
                    <span style={{ color: toCol?.color }} className="font-medium">
                      {toCol?.label || log.to_status}
                    </span>
                  </>
                )}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                {format(parseISO(log.created_at), 'MMM d, yyyy h:mm a')}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
