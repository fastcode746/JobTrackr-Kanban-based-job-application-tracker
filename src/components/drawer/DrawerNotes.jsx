import { useState, useEffect } from 'react'
import { useUpdateApplication } from '../../hooks/useApplications'

export default function DrawerNotes({ app }) {
  const [notes, setNotes] = useState(app?.notes || '')
  const [saved, setSaved] = useState(false)
  const updateApplication = useUpdateApplication()

  useEffect(() => {
    setNotes(app?.notes || '')
  }, [app?.id, app?.notes])

  const handleBlur = async () => {
    if (notes === (app?.notes || '')) return
    try {
      await updateApplication.mutateAsync({ id: app.id, notes })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      // fail silently, user can retry
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Notes</h4>
        {saved && (
          <span className="flex items-center gap-1 text-xs text-teal-600 font-medium">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Saved
          </span>
        )}
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={handleBlur}
        placeholder="Add notes about this application..."
        className="w-full h-32 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
      />
    </div>
  )
}
