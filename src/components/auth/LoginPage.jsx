import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../../hooks/useAuth'
import { uploadToCloudinary } from '../../utils/cloudinary'
import { supabase } from '../../lib/supabase'
import LoadingSpinner from '../shared/LoadingSpinner'
import OTPInput from './OTPInput'
import EmailVerificationScreen from './EmailVerificationScreen'
import ForgotPasswordModal from './ForgotPasswordModal'

// ── Password strength bar ─────────────────────────────────────────────────────
function PasswordStrength({ password }) {
  const score = !password ? 0
    : password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password) ? 3
    : password.length >= 8 && (/[A-Z]/.test(password) || /[0-9]/.test(password)) ? 2
    : 1
  const labels = ['', 'Weak', 'Fair', 'Strong']
  const colors = ['', 'bg-red-500', 'bg-amber-400', 'bg-green-500']
  const textColors = ['', 'text-red-500', 'text-amber-500', 'text-green-600']
  if (!password) return null
  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3].map((n) => (
          <div key={n} className={`h-1 flex-1 rounded-full transition-colors ${score >= n ? colors[score] : 'bg-gray-200 dark:bg-gray-700'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColors[score]}`}>{labels[score]}</p>
    </div>
  )
}

// ── Avatar picker for registration ────────────────────────────────────────────
function AvatarPicker({ file, onChange }) {
  const inputRef = useRef(null)
  const preview = file ? URL.createObjectURL(file) : null
  const initial = '+'

  return (
    <div className="flex flex-col items-center gap-2 mb-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="relative w-20 h-20 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 group"
        title="Add profile photo (optional)"
      >
        {preview ? (
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-20 flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500">
            <svg className="w-7 h-7 mb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-[10px]">Add photo</span>
          </div>
        )}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f && f.size <= 5 * 1024 * 1024) onChange(f)
          else if (f) alert('Image must be under 5MB')
        }}
      />
      <p className="text-xs text-gray-400 dark:text-gray-500">Optional · max 5MB</p>
    </div>
  )
}

// ── Logo ──────────────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div className="flex flex-col items-center mb-6">
      <div className="flex items-center gap-2 mb-1">
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="#0F6E56" strokeWidth="2">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
        </svg>
        <span className="text-3xl font-bold text-gray-900 dark:text-white">JobTrackr</span>
      </div>
      <p className="text-gray-500 dark:text-gray-400 text-sm">Track your job applications with ease</p>
    </div>
  )
}

// ── Main LoginPage ─────────────────────────────────────────────────────────────
export default function LoginPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('signin')
  const [authError, setAuthError] = useState('')
  const [showForgot, setShowForgot] = useState(false)
  const [verificationEmail, setVerificationEmail] = useState(null)
  const [avatarFile, setAvatarFile] = useState(null)

  // OTP sign-in state
  const [otpMode, setOtpMode] = useState(false)
  const [otpEmail, setOtpEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpValue, setOtpValue] = useState('')
  const [otpCountdown, setOtpCountdown] = useState(0)
  const [otpLoading, setOtpLoading] = useState(false)

  const { signIn, signUp, signInWithOTP, verifyOTP } = useAuth()

  const signInForm = useForm()
  const signUpForm = useForm()

  const password = signUpForm.watch('password', '')
  const [showPass, setShowPass] = useState(false)
  const [showSignInPass, setShowSignInPass] = useState(false)

  const startOtpCountdown = () => {
    setOtpCountdown(60)
    const interval = setInterval(() => {
      setOtpCountdown((c) => { if (c <= 1) { clearInterval(interval); return 0 } return c - 1 })
    }, 1000)
  }

  const handleSignIn = async ({ email, password }) => {
    setAuthError('')
    try {
      await signIn(email, password)
    } catch (err) {
      const msg = err.message || ''
      if (msg.toLowerCase().includes('email not confirmed')) {
        setAuthError('Email not confirmed. Check your inbox or use OTP sign-in.')
      } else if (msg.toLowerCase().includes('invalid login credentials')) {
        setAuthError('Invalid email or password.')
      } else {
        setAuthError(msg || 'Sign in failed')
      }
    }
  }

  const handleSignUp = async ({ fullName, email, phone, password, confirmPassword, terms }) => {
    setAuthError('')
    if (password !== confirmPassword) {
      signUpForm.setError('confirmPassword', { message: 'Passwords do not match' })
      return
    }
    if (!terms) { setAuthError('You must agree to the Terms of Service'); return }
    try {
      const data = await signUp(email, password, fullName, phone)
      // Upload avatar if provided, after user is created
      if (avatarFile && data?.user) {
        try {
          const { url, publicId } = await uploadToCloudinary(avatarFile, 'jobtrackr/avatars')
          await supabase.from('profiles').upsert({
            id: data.user.id,
            email,
            full_name: fullName,
            phone,
            avatar_url: url,
            cloudinary_public_id: publicId,
          }, { onConflict: 'id' })
        } catch {
          // Avatar upload is optional — don't block registration
        }
      }
      setVerificationEmail(email)
    } catch (err) {
      setAuthError(err.message || 'Sign up failed')
    }
  }

  const handleSendOTP = async () => {
    if (!otpEmail) return
    setOtpLoading(true); setAuthError('')
    try {
      await signInWithOTP(otpEmail)
      setOtpSent(true)
      startOtpCountdown()
    } catch (err) {
      setAuthError(err.message || 'Failed to send OTP')
    } finally { setOtpLoading(false) }
  }

  const handleVerifyOTP = async () => {
    setOtpLoading(true); setAuthError('')
    try {
      await verifyOTP(otpEmail, otpValue, 'magiclink')
    } catch (err) {
      setAuthError(err.message || 'Invalid OTP')
    } finally { setOtpLoading(false) }
  }

  const switchTab = (t) => {
    setTab(t); setAuthError(''); setOtpMode(false); setOtpSent(false); setOtpEmail('')
    signInForm.reset(); signUpForm.reset(); setAvatarFile(null)
  }

  if (verificationEmail) {
    return (
      <EmailVerificationScreen
        email={verificationEmail}
        onSuccess={() => setVerificationEmail(null)}
        onBack={() => setVerificationEmail(null)}
      />
    )
  }

  const inputClass = 'w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent'

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[440px]">
        <Logo />

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden">
          {/* Tabs */}
          {!otpMode && (
            <div className="flex border-b border-gray-100 dark:border-gray-800">
              {['signin', 'signup'].map((t) => (
                <button key={t} onClick={() => switchTab(t)}
                  className={`flex-1 py-3.5 text-sm font-semibold transition-colors border-b-2 ${
                    tab === t
                      ? 'border-teal-600 text-teal-600'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}>
                  {t === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>
          )}

          <div className="p-6 sm:p-8">
            {/* ── OTP mode ── */}
            {otpMode ? (
              <div>
                <button onClick={() => { setOtpMode(false); setOtpSent(false) }}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to Sign In
                </button>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Sign in with OTP</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">We'll send a 6-digit code to your email.</p>
                {!otpSent ? (
                  <div>
                    <div className="relative mb-4">
                      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <input type="email" placeholder="your@email.com" value={otpEmail} onChange={(e) => setOtpEmail(e.target.value)} className={inputClass} />
                    </div>
                    <button onClick={handleSendOTP} disabled={!otpEmail || otpLoading}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60" style={{ backgroundColor: '#0F6E56' }}>
                      {otpLoading && <LoadingSpinner size="sm" className="text-white" />}
                      Send OTP
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Code sent to <strong>{otpEmail}</strong></p>
                    <OTPInput onChange={setOtpValue} disabled={otpLoading} />
                    {authError && <p className="mt-2 text-xs text-red-600">{authError}</p>}
                    <button onClick={handleVerifyOTP} disabled={otpLoading || otpValue.length < 8}
                      className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60" style={{ backgroundColor: '#0F6E56' }}>
                      {otpLoading && <LoadingSpinner size="sm" className="text-white" />}
                      Verify & Sign In
                    </button>
                    <div className="mt-3 text-center text-sm text-gray-500">
                      {otpCountdown > 0 ? <span>Resend in {otpCountdown}s</span>
                        : <button onClick={handleSendOTP} className="text-teal-600 hover:underline">Resend code</button>}
                    </div>
                  </div>
                )}
              </div>

            /* ── Sign In ── */
            ) : tab === 'signin' ? (
              <form onSubmit={signInForm.handleSubmit(handleSignIn)} noValidate className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Email</label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <input type="email" autoComplete="email" placeholder="you@example.com"
                      {...signInForm.register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
                      className={inputClass} />
                  </div>
                  {signInForm.formState.errors.email && <p className="mt-1 text-xs text-red-600">{signInForm.formState.errors.email.message}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-gray-600 dark:text-gray-400">Password</label>
                    <button type="button" onClick={() => setShowForgot(true)} className="text-xs text-teal-600 hover:underline">Forgot password?</button>
                  </div>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type={showSignInPass ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••"
                      {...signInForm.register('password', { required: 'Password is required' })}
                      className={`${inputClass} pr-10`} />
                    <button type="button" onClick={() => setShowSignInPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {showSignInPass
                          ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          : <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></>
                        }
                      </svg>
                    </button>
                  </div>
                  {signInForm.formState.errors.password && <p className="mt-1 text-xs text-red-600">{signInForm.formState.errors.password.message}</p>}
                </div>

                {authError && <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"><p className="text-sm text-red-600 dark:text-red-400">{authError}</p></div>}

                <button type="submit" disabled={signInForm.formState.isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60" style={{ backgroundColor: '#0F6E56' }}>
                  {signInForm.formState.isSubmitting && <LoadingSpinner size="sm" className="text-white" />}
                  Sign In
                </button>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                  <span className="text-xs text-gray-400">or</span>
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                </div>

                <button type="button" onClick={() => setOtpMode(true)}
                  className="w-full py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  Sign in with OTP (passwordless)
                </button>
              </form>

            /* ── Sign Up ── */
            ) : (
              <form onSubmit={signUpForm.handleSubmit(handleSignUp)} noValidate className="space-y-4">
                {/* Avatar picker */}
                <AvatarPicker file={avatarFile} onChange={setAvatarFile} />

                {/* Full Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Full Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input type="text" placeholder="Jane Doe"
                      {...signUpForm.register('fullName', { required: 'Full name is required' })}
                      className={inputClass} />
                  </div>
                  {signUpForm.formState.errors.fullName && <p className="mt-1 text-xs text-red-600">{signUpForm.formState.errors.fullName.message}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Email <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <input type="email" placeholder="jane@example.com"
                      {...signUpForm.register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
                      className={inputClass} />
                  </div>
                  {signUpForm.formState.errors.email && <p className="mt-1 text-xs text-red-600">{signUpForm.formState.errors.email.message}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Phone <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <select className="pl-2 pr-1 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600 shrink-0">
                      <option>+92</option>
                      <option>+1</option>
                      <option>+44</option>
                      <option>+91</option>
                      <option>+971</option>
                      <option>+966</option>
                      <option>+49</option>
                      <option>+33</option>
                      <option>+61</option>
                    </select>
                    <div className="relative flex-1">
                      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <input type="tel" placeholder="300 0000000"
                        {...signUpForm.register('phone')}
                        className={inputClass} />
                    </div>
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type={showPass ? 'text' : 'password'} autoComplete="new-password" placeholder="Min. 6 characters"
                      {...signUpForm.register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
                      className={`${inputClass} pr-10`} />
                    <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </div>
                  <PasswordStrength password={password} />
                  {signUpForm.formState.errors.password && <p className="mt-1 text-xs text-red-600">{signUpForm.formState.errors.password.message}</p>}
                </div>

                {/* Confirm password */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <input type="password" autoComplete="new-password" placeholder="Repeat password"
                      {...signUpForm.register('confirmPassword', { required: 'Please confirm your password' })}
                      className={inputClass} />
                  </div>
                  {signUpForm.formState.errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{signUpForm.formState.errors.confirmPassword.message}</p>}
                </div>

                {/* Terms */}
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" {...signUpForm.register('terms')} className="mt-0.5 w-4 h-4 accent-teal-600 shrink-0" />
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    I agree to the{' '}
                    <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Privacy Policy</a>
                  </span>
                </label>

                {authError && <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"><p className="text-sm text-red-600 dark:text-red-400">{authError}</p></div>}

                <button type="submit" disabled={signUpForm.formState.isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60" style={{ backgroundColor: '#0F6E56' }}>
                  {signUpForm.formState.isSubmitting && <LoadingSpinner size="sm" className="text-white" />}
                  {signUpForm.formState.isSubmitting ? 'Creating account…' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer links */}
        <div className="flex justify-center gap-4 mt-6 text-xs text-gray-400 dark:text-gray-500">
          <a href="/terms" target="_blank" rel="noopener noreferrer" className="hover:text-gray-600 dark:hover:text-gray-300">Terms</a>
          <span>·</span>
          <a href="/privacy" target="_blank" rel="noopener noreferrer" className="hover:text-gray-600 dark:hover:text-gray-300">Privacy</a>
        </div>
      </div>

      <ForgotPasswordModal isOpen={showForgot} onClose={() => setShowForgot(false)} />
    </div>
  )
}
