import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAppStore from '../../store/useAppStore'
import { useDebounce } from '../../hooks/useDebounce'
import { COLUMN_MAP } from '../../lib/columns'

function SearchResult({ app, onSelect, isHighlighted }) {
  const col = COLUMN_MAP[app.status]
  return (
    <button
      onClick={() => onSelect(app)}
      className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
        isHighlighted
          ? 'bg-teal-50 dark:bg-teal-900/20'
          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
      }`}
    >
      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
        style={{ backgroundColor: col?.color || '#9ca3af' }}>
        {app.company?.charAt(0)?.toUpperCase() || '?'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{app.company}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{app.role}{app.location ? ` · ${app.location}` : ''}</p>
      </div>
      <span
        className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
        style={{ backgroundColor: col?.bg, color: col?.color }}
      >
        {col?.label}
      </span>
    </button>
  )
}

export default function SearchBar() {
  const setSearchQuery = useAppStore((s) => s.setSearchQuery)
  const searchQuery = useAppStore((s) => s.searchQuery)
  const applications = useAppStore((s) => s.applications)
  const openDrawer = useAppStore((s) => s.openDrawer)

  const navigate = useNavigate()
  const location = useLocation()

  const [value, setValue] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const debounced = useDebounce(value, 300)
  const containerRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    setSearchQuery(debounced)
    setHighlightIdx(-1)
  }, [debounced, setSearchQuery])

  useEffect(() => {
    if (!searchQuery) setValue('')
  }, [searchQuery])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const results = debounced.trim()
    ? applications.filter((app) => {
        const q = debounced.toLowerCase()
        return (
          app.company?.toLowerCase().includes(q) ||
          app.role?.toLowerCase().includes(q) ||
          app.location?.toLowerCase().includes(q) ||
          app.contact_name?.toLowerCase().includes(q) ||
          app.notes?.toLowerCase().includes(q)
        )
      })
    : []

  const handleSelect = (app) => {
    setIsOpen(false)
    setValue('')
    setSearchQuery('')
    if (location.pathname !== '/') {
      // Navigate to the board first, then open the drawer after the page mounts
      navigate('/', { state: { openAppId: app.id } })
    } else {
      openDrawer(app)
    }
  }

  const handleClear = () => {
    setValue('')
    setSearchQuery('')
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && highlightIdx >= 0) {
      e.preventDefault()
      handleSelect(results[highlightIdx])
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const showDropdown = isOpen && debounced.trim().length > 0

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      {/* Input */}
      <div className="relative flex items-center">
        <svg className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          placeholder="Search applications..."
          value={value}
          onChange={(e) => { setValue(e.target.value); setIsOpen(true) }}
          onFocus={() => { if (value.trim()) setIsOpen(true) }}
          onKeyDown={handleKeyDown}
          className="w-full pl-9 pr-8 py-2 text-sm bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white dark:focus:bg-gray-700 transition-colors"
        />
        {value && (
          <button
            onClick={handleClear}
            className="absolute right-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            aria-label="Clear search"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown results */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">No results for &ldquo;{debounced}&rdquo;</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {results.length} result{results.length !== 1 ? 's' : ''} · click to open
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800">
                {results.map((app, idx) => (
                  <SearchResult
                    key={app.id}
                    app={app}
                    onSelect={handleSelect}
                    isHighlighted={idx === highlightIdx}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
