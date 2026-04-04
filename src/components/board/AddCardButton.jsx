import useAppStore from '../../store/useAppStore'

export default function AddCardButton({ status }) {
  const openModal = useAppStore((s) => s.openModal)

  return (
    <button
      onClick={() => openModal({ status })}
      className="w-full flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors mt-1"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      Add application
    </button>
  )
}
