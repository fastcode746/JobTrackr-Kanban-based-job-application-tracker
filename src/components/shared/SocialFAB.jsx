import { useState, useEffect, useRef } from 'react'

const ITEMS = [
  {
    key: 'patreon',
    label: 'Support on Patreon',
    href: import.meta.env.VITE_PATREON_URL,
    bg: '#FF424D',
    hoverBg: '#e03040',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M14.82 2.41c3.96 0 7.18 3.24 7.18 7.21 0 3.96-3.22 7.18-7.18 7.18-3.97 0-7.21-3.22-7.21-7.18 0-3.97 3.24-7.21 7.21-7.21zM2 21.6h3.5V2.4H2V21.6z" />
      </svg>
    ),
  },
  {
    key: 'github',
    label: 'Follow on GitHub',
    href: import.meta.env.VITE_GITHUB_URL,
    bg: '#1a1a2e',
    hoverBg: '#16213e',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    ),
  },
  {
    key: 'linkedin',
    label: 'Connect on LinkedIn',
    href: import.meta.env.VITE_LINKEDIN_URL,
    bg: '#0A66C2',
    hoverBg: '#0855a3',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    key: 'email',
    label: 'Send an Email',
    href: `mailto:${import.meta.env.VITE_CONTACT_EMAIL}`,
    bg: '#6366f1',
    hoverBg: '#4f46e5',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    key: 'hire',
    label: 'Want to Hire Me?',
    href: import.meta.env.VITE_HIRE_URL,
    bg: '#0d9488',
    hoverBg: '#0f766e',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    key: 'resume',
    label: 'Check My Resume',
    href: import.meta.env.VITE_RESUME_URL,
    bg: '#7c3aed',
    hoverBg: '#6d28d9',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
]

export default function SocialFAB() {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hoveredKey, setHoveredKey] = useState(null)
  const containerRef = useRef(null)

  // Delay initial appearance
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 2000)
    return () => clearTimeout(t)
  }, [])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  return (
    <>
      {/* Backdrop blur when open */}
      <div
        className="fixed inset-0 z-40 transition-all duration-300"
        style={{
          backdropFilter: open ? 'blur(2px)' : 'none',
          backgroundColor: open ? 'rgba(0,0,0,0.15)' : 'transparent',
          pointerEvents: open ? 'auto' : 'none',
        }}
        onClick={() => setOpen(false)}
      />

      <div
        ref={containerRef}
        className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(24px)',
          transition: 'opacity 0.5s ease, transform 0.5s ease',
        }}
      >
        {/* Action items — rendered bottom-to-top so last item = top */}
        <div className="flex flex-col-reverse gap-2.5 items-end mb-1">
          {ITEMS.map((item, i) => {
            const delay = open ? i * 55 : (ITEMS.length - 1 - i) * 40
            const isHovered = hoveredKey === item.key
            return (
              <div
                key={item.key}
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? 'translateX(0) scale(1)' : 'translateX(20px) scale(0.85)',
                  transition: `opacity 0.28s ease ${delay}ms, transform 0.28s cubic-bezier(0.34,1.56,0.64,1) ${delay}ms`,
                  pointerEvents: open ? 'auto' : 'none',
                }}
              >
                <a
                  href={item.href}
                  target={item.key === 'email' ? '_self' : '_blank'}
                  download={item.key === 'resume' ? 'Resume.pdf' : undefined}
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredKey(item.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 pl-3 pr-4 py-2 rounded-full text-white text-sm font-medium shadow-lg"
                  style={{
                    backgroundColor: isHovered ? item.hoverBg : item.bg,
                    transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                    transition: 'background-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease',
                    boxShadow: isHovered
                      ? `0 8px 25px ${item.bg}55`
                      : `0 4px 14px ${item.bg}40`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    {item.icon}
                  </span>
                  {item.label}
                </a>
              </div>
            )
          })}
        </div>

        {/* Main toggle button */}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open contact menu'}
          className="w-13 h-13 rounded-full text-white shadow-xl flex items-center justify-center relative overflow-hidden"
          style={{
            width: 52,
            height: 52,
            background: open
              ? 'linear-gradient(135deg, #374151, #1f2937)'
              : 'linear-gradient(135deg, #0d9488, #0f766e)',
            boxShadow: open
              ? '0 8px 30px rgba(0,0,0,0.35)'
              : '0 8px 30px rgba(13,148,136,0.5)',
            transition: 'background 0.3s ease, box-shadow 0.3s ease, transform 0.2s ease',
            transform: open ? 'scale(1.1)' : 'scale(1)',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.12)' }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = open ? 'scale(1.1)' : 'scale(1)' }}
        >
          {/* Ripple ring */}
          {!open && (
            <span
              className="absolute inset-0 rounded-full animate-ping"
              style={{ backgroundColor: 'rgba(13,148,136,0.3)', animationDuration: '2s' }}
            />
          )}

          {/* Icon: grid → X */}
          <span
            style={{
              position: 'absolute',
              transition: 'opacity 0.2s ease, transform 0.2s ease',
              opacity: open ? 0 : 1,
              transform: open ? 'rotate(90deg) scale(0.5)' : 'rotate(0deg) scale(1)',
            }}
          >
            {/* Grid / sparkle icon */}
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <circle cx="9" cy="9" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="15" cy="9" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="9" cy="15" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="15" cy="15" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="9" cy="9" r="4" />
              <circle cx="15" cy="9" r="4" />
              <circle cx="9" cy="15" r="4" />
              <circle cx="15" cy="15" r="4" />
            </svg>
          </span>

          <span
            style={{
              position: 'absolute',
              transition: 'opacity 0.2s ease, transform 0.2s ease',
              opacity: open ? 1 : 0,
              transform: open ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)',
            }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </span>
        </button>
      </div>
    </>
  )
}
