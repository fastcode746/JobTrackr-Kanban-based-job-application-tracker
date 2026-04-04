import { useRef, useState } from 'react'

export default function OTPInput({ length = 8, onChange, disabled }) {
  const [values, setValues] = useState(Array(length).fill(''))
  const inputs = useRef([])

  const handleChange = (idx, e) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    const next = [...values]
    next[idx] = val
    setValues(next)
    onChange(next.join(''))
    if (val && idx < length - 1) {
      inputs.current[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !values[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && idx > 0) inputs.current[idx - 1]?.focus()
    if (e.key === 'ArrowRight' && idx < length - 1) inputs.current[idx + 1]?.focus()
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    const next = Array(length).fill('')
    for (let i = 0; i < text.length; i++) next[i] = text[i]
    setValues(next)
    onChange(next.join(''))
    const focusIdx = Math.min(text.length, length - 1)
    inputs.current[focusIdx]?.focus()
  }

  return (
    <div className="flex gap-2 justify-center">
      {values.map((val, idx) => (
        <input
          key={idx}
          ref={(el) => (inputs.current[idx] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={val}
          disabled={disabled}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onPaste={handlePaste}
          className="w-11 h-12 text-center text-xl font-bold border-2 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 transition-all disabled:opacity-50"
        />
      ))}
    </div>
  )
}
