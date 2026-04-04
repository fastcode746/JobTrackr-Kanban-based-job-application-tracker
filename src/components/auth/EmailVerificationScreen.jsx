import { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import OTPInput from './OTPInput'
import LoadingSpinner from '../shared/LoadingSpinner'

export default function EmailVerificationScreen({ email, onSuccess, onBack }) {
  const { verifyOTP, resendOTP } = useAuth()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(60)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleVerify = async () => {
    if (otp.length < 8) { setError('Enter the 8-digit code'); return }
    setLoading(true)
    setError('')
    try {
      await verifyOTP(email, otp, 'signup')
      onSuccess()
    } catch (err) {
      setError(err.message || 'Invalid code. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setCanResend(false)
    setCountdown(60)
    setError('')
    try {
      await resendOTP(email, 'signup')
    } catch (err) {
      setError(err.message || 'Failed to resend code')
      setCanResend(true)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 text-center">
        {/* Animated envelope */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center animate-pulse">
            <svg className="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Check your email</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          We sent an 8-digit code to <span className="font-medium text-gray-700 dark:text-gray-300">{email}</span>
        </p>

        <OTPInput onChange={setOtp} disabled={loading} />

        {error && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <button
          onClick={handleVerify}
          disabled={loading || otp.length < 8}
          className="w-full mt-6 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60 transition-colors"
          style={{ backgroundColor: '#0F6E56' }}
        >
          {loading && <LoadingSpinner size="sm" className="text-white" />}
          Verify Email
        </button>

        <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
          {canResend ? (
            <button onClick={handleResend} className="text-teal-600 hover:underline font-medium">
              Resend code
            </button>
          ) : (
            <span>Resend in {countdown}s</span>
          )}
        </div>

        <button
          onClick={onBack}
          className="mt-3 text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          ← Wrong email? Go back
        </button>
      </div>
    </div>
  )
}
