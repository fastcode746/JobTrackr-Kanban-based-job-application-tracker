import { useState, useEffect } from 'react'

export default function BuyMeCoffee() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 3000)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null

  return (
    <a
      href="https://buymeacoffee.com/zargham58"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
      style={{ backgroundColor: '#FFDD00', color: '#000' }}
    >
      <span>☕</span>
      <span>Buy me a coffee</span>
    </a>
  )
}
