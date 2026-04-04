import { format, parseISO } from 'date-fns'
import { useEffect, useState } from 'react'
import useAppStore from '../../store/useAppStore'
import { useUpdateApplication, useDeleteApplication } from '../../hooks/useApplications'
import { useTheme } from '../../hooks/useTheme'
import { COLUMNS } from '../../lib/columns'
import StatusBadge from '../shared/StatusBadge'
import DrawerNotes from './DrawerNotes'
import DrawerTimeline from './DrawerTimeline'
import DeleteConfirm from '../modals/DeleteConfirm'

function DetailRow({ label, value, href }) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">{label}</span>
      {href ? (
        <a href={value} target="_blank" rel="noopener noreferrer"
          className="text-sm text-teal-600 hover:underline truncate">
          {value}
        </a>
      ) : (
        <span className="text-sm text-gray-800 dark:text-gray-200">{value}</span>
      )}
    </div>
  )
}

export default function ApplicationDrawer() {
  const selectedApp = useAppStore((s) => s.selectedApp)
  const isDrawerOpen = useAppStore((s) => s.isDrawerOpen)
  const closeDrawer = useAppStore((s) => s.closeDrawer)
  const openModal = useAppStore((s) => s.openModal)

  const updateApplication = useUpdateApplication()
  const deleteApplication = useDeleteApplication()
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape' && !showDeleteConfirm) closeDrawer() }
    if (isDrawerOpen) document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isDrawerOpen, closeDrawer, showDeleteConfirm])

  const app = selectedApp

  const handleStatusChange = async (newStatus) => {
    if (!app || app.status === newStatus) return
    await updateApplication.mutateAsync({ id: app.id, status: newStatus, prevStatus: app.status })
  }

  const handleDeleteConfirmed = async () => {
    if (!app) return
    await deleteApplication.mutateAsync(app.id)
    setShowDeleteConfirm(false)
    closeDrawer()
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity ${
          isDrawerOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeDrawer}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {!app ? null : (
          <>
            {/* Header */}
            <div className="flex items-start justify-between p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">{app.company}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{app.role}</p>
              </div>
              <div className="flex items-center gap-1.5 ml-3 shrink-0">
                <button
                  onClick={() => { openModal(app); closeDrawer() }}
                  className="px-2.5 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-2.5 py-1.5 text-xs font-medium border border-red-200 dark:border-red-800 text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  Delete
                </button>
                <button
                  onClick={closeDrawer}
                  className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  aria-label="Close"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col gap-6">
              {/* Details */}
              <section>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 flex items-center gap-2">
                    <span className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">Status</span>
                    <StatusBadge status={app.status} />
                  </div>
                  <DetailRow label="Location" value={app.location} />
                  <DetailRow
                    label="Salary"
                    value={
                      app.salary_min || app.salary_max
                        ? `${app.salary_min ? '$' + Number(app.salary_min).toLocaleString() : ''}${app.salary_min && app.salary_max ? ' – ' : ''}${app.salary_max ? '$' + Number(app.salary_max).toLocaleString() : ''}`
                        : null
                    }
                  />
                  <DetailRow label="Applied" value={app.applied_date ? format(parseISO(app.applied_date), 'MMM d, yyyy') : null} />
                  <DetailRow label="Follow-up" value={app.follow_up_date ? format(parseISO(app.follow_up_date), 'MMM d, yyyy') : null} />
                  <DetailRow label="Contact" value={app.contact_name} />
                  <div className="col-span-2">
                    <DetailRow label="Job URL" value={app.job_url} href />
                  </div>
                </div>
              </section>

              {/* Notes */}
              <section>
                <DrawerNotes app={app} />
              </section>

              {/* Quick status change */}
              <section>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Move to status</h4>
                <div className="flex flex-wrap gap-2">
                  {COLUMNS.map((col) => {
                    const isActive = app.status === col.id
                    const style = isActive
                      ? { backgroundColor: col.color, color: '#fff' }
                      : isDark
                        ? { backgroundColor: col.color + '22', color: col.color }
                        : { backgroundColor: col.bg, color: col.color }
                    return (
                      <button
                        key={col.id}
                        onClick={() => handleStatusChange(col.id)}
                        disabled={isActive || updateApplication.isPending}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-all disabled:opacity-50"
                        style={style}
                      >
                        {col.label}
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Timeline */}
              <section>
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Timeline</h4>
                <DrawerTimeline app={app} />
              </section>
            </div>
          </>
        )}
      </div>

      {/* Delete confirmation modal */}
      <DeleteConfirm
        isOpen={showDeleteConfirm}
        onConfirm={handleDeleteConfirmed}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={deleteApplication.isPending}
        label={app ? `${app.role} at ${app.company}` : ''}
      />
    </>
  )
}
