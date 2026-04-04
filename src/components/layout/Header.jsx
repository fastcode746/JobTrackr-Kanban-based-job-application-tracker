import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useProfile } from '../../hooks/useProfile'
import { getOptimizedUrl } from '../../utils/cloudinary'
import useAppStore from '../../store/useAppStore'
import { isPast, parseISO } from 'date-fns'
import SearchBar from '../shared/SearchBar'
import ThemeSwitcher from '../shared/ThemeSwitcher'
import NotificationPanel from '../shared/NotificationPanel'

function UserDropdown({ user, profile, onClose }) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const initial = (profile?.full_name || user?.email || '?').charAt(0).toUpperCase()
  const displayName = profile?.full_name || user?.email || 'User'
  const avatarUrl = profile?.cloudinary_public_id
    ? getOptimizedUrl(profile.cloudinary_public_id, { w: 64, h: 64 })
    : profile?.avatar_url || null

  return (
    <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: '#0F6E56' }}>
            {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{displayName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>
      <div className="py-1">
        <button onClick={() => { onClose(); navigate('/settings') }}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </button>
      </div>
      <div className="border-t border-gray-100 dark:border-gray-800 py-1">
        <button onClick={async () => { onClose(); await signOut() }}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function Header() {
  const { user } = useAuth()
  const { data: profile } = useProfile()
  const applications = useAppStore((s) => s.applications)

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const dropdownRef = useRef(null)
  const notifRef = useRef(null)

  const overdueCount = applications.filter(
    (app) => app.follow_up_date && isPast(parseISO(app.follow_up_date))
  ).length

  const initial = (profile?.full_name || user?.email || '?').charAt(0).toUpperCase()
  const avatarUrl = profile?.cloudinary_public_id
    ? getOptimizedUrl(profile.cloudinary_public_id, { w: 64, h: 64 })
    : profile?.avatar_url || null

  // Close dropdowns on outside click / Escape
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false)
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') { setDropdownOpen(false); setNotifOpen(false); setMobileSearchOpen(false) }
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 h-14">
        <div className="flex items-center justify-between px-4 h-full max-w-screen-2xl mx-auto gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
            </svg>
            <span className="text-lg font-bold text-gray-900 dark:text-white hidden sm:block">JobTrackr</span>
          </div>

          {/* Desktop search */}
          <div className="hidden sm:flex flex-1 justify-center px-4">
            <SearchBar />
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Mobile search toggle */}
            <button
              onClick={() => setMobileSearchOpen((v) => !v)}
              className="sm:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <ThemeSwitcher />

            {/* Notification bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotifOpen((v) => !v); setDropdownOpen(false) }}
                className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Notifications"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {overdueCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {overdueCount > 9 ? '9+' : overdueCount}
                  </span>
                )}
              </button>
              <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            {/* Avatar + dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => { setDropdownOpen((v) => !v); setNotifOpen(false) }}
                className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-sm font-bold text-white shrink-0 hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                style={{ backgroundColor: '#0F6E56' }}
              >
                {avatarUrl ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" /> : initial}
              </button>
              {dropdownOpen && (
                <UserDropdown user={user} profile={profile} onClose={() => setDropdownOpen(false)} />
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile search bar overlay */}
      {mobileSearchOpen && (
        <div className="fixed top-14 left-0 right-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3 sm:hidden">
          <SearchBar />
        </div>
      )}
    </>
  )
}
