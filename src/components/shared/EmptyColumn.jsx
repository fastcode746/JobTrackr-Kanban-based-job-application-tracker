import useAppStore from '../../store/useAppStore'

export default function EmptyColumn({ status }) {
  const openModal = useAppStore((s) => s.openModal)

  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <svg
        className="w-10 h-10 text-gray-300 mb-2"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      <p className="text-sm text-gray-400 mb-1">No applications yet</p>
      <button
        onClick={() => openModal({ status })}
        className="text-xs text-teal-600 hover:text-teal-700 hover:underline font-medium"
      >
        Add one
      </button>
    </div>
  )
}
