import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useForm } from 'react-hook-form'
import { format, parseISO } from 'date-fns'
import { useAuth } from '../hooks/useAuth'
import { useProfile, useUpdateProfile } from '../hooks/useProfile'
import { useCVs, useUploadCV, useDeleteCV } from '../hooks/useCVs'
import { useTheme } from '../hooks/useTheme'
import { exportToCsv, exportToJson } from '../utils/exportCsv'
import AvatarUpload from '../components/shared/AvatarUpload'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import useAppStore from '../store/useAppStore'
import toast from 'react-hot-toast'

// ── Password strength ─────────────────────────────────────────────────────────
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

// ── Confirm Modal ─────────────────────────────────────────────────────────────
function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', danger = false, requireType }) {
  const [typed, setTyped] = useState('')
  if (!isOpen) return null
  const canConfirm = !requireType || typed === requireType
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{message}</p>
        {requireType && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Type <strong className="text-red-600">{requireType}</strong> to confirm:</p>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        )}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">Cancel</button>
          <button
            onClick={() => { onConfirm(); onClose() }}
            disabled={!canConfirm}
            className={`flex-1 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-40 ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-teal-600 hover:bg-teal-700'}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Tab: Profile ──────────────────────────────────────────────────────────────
function ProfileTab({ user }) {
  const { data: profile, isLoading } = useProfile()
  const updateProfile = useUpdateProfile()
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    values: { full_name: profile?.full_name || '', phone: profile?.phone || '' },
  })

  if (isLoading) return <div className="flex justify-center py-8"><LoadingSpinner className="text-teal-600" /></div>

  const onSubmit = async (data) => {
    await updateProfile.mutateAsync(data)
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Profile</h2>

      <AvatarUpload profile={profile} size={96} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Full Name</label>
          <input
            type="text"
            {...register('full_name')}
            placeholder="Your full name"
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Email</label>
          <div className="flex items-center gap-2">
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
            />
            {user?.email_confirmed_at && (
              <span className="shrink-0 text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded-full">Verified</span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Phone (optional)</label>
          <input
            type="tel"
            {...register('phone')}
            placeholder="+92 300 0000000"
            className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-60"
          style={{ backgroundColor: '#0F6E56' }}
        >
          {isSubmitting && <LoadingSpinner size="sm" className="text-white" />}
          Save Profile
        </button>
      </form>
    </div>
  )
}

// ── Tab: Account ──────────────────────────────────────────────────────────────
function AccountTab() {
  const { updatePassword, signOut } = useAuth()
  const applications = useAppStore((s) => s.applications)
  const setApplications = useAppStore((s) => s.setApplications)
  const [showDeleteApps, setShowDeleteApps] = useState(false)
  const [showDeleteAccount, setShowDeleteAccount] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm()
  const newPass = watch('newPassword', '')
  const handleChangePassword = async ({ currentPassword, newPassword, confirmPassword }) => {
    if (newPassword !== confirmPassword) return
    try {
      await updatePassword(newPassword)
      toast.success('Password updated!')
      reset()
    } catch (err) {
      toast.error(err.message || 'Failed to update password')
    }
  }

  const handleDeleteApps = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('applications').delete().eq('user_id', user.id)
    if (error) { toast.error(error.message); return }
    setApplications([])
    toast.success('All applications deleted')
  }

  const handleDeleteAccount = async () => {
    try {
      const { error } = await supabase.rpc('delete_user')
      if (error) throw error
      await signOut()
      toast.success('Account deleted')
    } catch (err) {
      toast.error(err.message || 'Failed to delete account')
    }
  }

  const inputClass = 'w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600'

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Change Password</h2>
        <form onSubmit={handleSubmit(handleChangePassword)} className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">New Password<span className="text-red-500 ml-0.5">*</span></label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                {...register('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })}
                className={`${inputClass} pr-10`}
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
            <PasswordStrength password={newPass} />
            {errors.newPassword && <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Confirm New Password<span className="text-red-500 ml-0.5">*</span></label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Repeat new password"
              {...register('confirmPassword', {
                required: 'Required',
                validate: (v) => v === newPass || 'Passwords do not match',
              })}
              className={inputClass}
            />
            {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-60"
            style={{ backgroundColor: '#0F6E56' }}
          >
            {isSubmitting && <LoadingSpinner size="sm" className="text-white" />}
            Update Password
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-200 dark:border-red-800 rounded-xl p-5">
        <h3 className="text-sm font-bold text-red-600 mb-4">Danger Zone</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Delete all applications</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Permanently removes all {applications.length} applications</p>
            </div>
            <button
              onClick={() => setShowDeleteApps(true)}
              className="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Delete All
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Delete my account</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Permanently deletes your account and all data</p>
            </div>
            <button
              onClick={() => setShowDeleteAccount(true)}
              className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteApps}
        onClose={() => setShowDeleteApps(false)}
        onConfirm={handleDeleteApps}
        title="Delete all applications?"
        message="This will permanently delete all your job applications. This cannot be undone."
        confirmText="Delete All"
        danger
      />
      <ConfirmModal
        isOpen={showDeleteAccount}
        onClose={() => setShowDeleteAccount(false)}
        onConfirm={handleDeleteAccount}
        title="Delete account?"
        message="This will permanently delete your account and all associated data. Type DELETE to confirm."
        confirmText="Delete Account"
        danger
        requireType="DELETE"
      />
    </div>
  )
}

// ── Tab: Appearance ───────────────────────────────────────────────────────────
function AppearanceTab() {
  const { theme, setTheme } = useTheme()
  const density = useAppStore((s) => s.boardDensity)
  const setBoardDensity = useAppStore((s) => s.setBoardDensity)
  const showSalary = useAppStore((s) => s.showSalary)
  const setShowSalary = useAppStore((s) => s.setShowSalary)

  const themeOptions = [
    { id: 'light', label: 'Light', preview: 'bg-white border-gray-200' },
    { id: 'system', label: 'System', preview: 'bg-gradient-to-br from-white to-gray-800' },
    { id: 'dark', label: 'Dark', preview: 'bg-gray-900 border-gray-700' },
  ]

  const densityOptions = ['Compact', 'Comfortable', 'Spacious']

  return (
    <div className="space-y-8">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Appearance</h2>

      {/* Theme */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Theme</h3>
        <div className="grid grid-cols-3 gap-3 max-w-sm">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                theme === opt.id
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-900/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className={`w-full h-10 rounded-lg border ${opt.preview}`} />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Density */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Board Density</h3>
        <div className="flex gap-2">
          {densityOptions.map((d) => (
            <button
              key={d}
              onClick={() => setBoardDensity(d.toLowerCase())}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                density === d.toLowerCase()
                  ? 'text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              style={density === d.toLowerCase() ? { backgroundColor: '#0F6E56' } : {}}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Show salary */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Card Display</h3>
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              checked={showSalary}
              onChange={(e) => setShowSalary(e.target.checked)}
              className="sr-only"
            />
            <div className={`w-10 h-6 rounded-full transition-colors ${showSalary ? 'bg-teal-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${showSalary ? 'translate-x-5' : 'translate-x-1'}`} />
          </div>
          <span className="text-sm text-gray-700 dark:text-gray-300">Show salary on cards</span>
        </label>
      </div>
    </div>
  )
}

// ── Tab: CVs ──────────────────────────────────────────────────────────────────
function CVsTab() {
  const { data: cvs = [], isLoading } = useCVs()
  const uploadCV = useUploadCV()
  const deleteCV = useDeleteCV()
  const fileInputRef = useRef(null)
  const [cvName, setCvName] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return }
    setSelectedFile(file)
    if (!cvName) setCvName(file.name.replace(/\.pdf$/i, ''))
  }

  const handleUpload = async () => {
    if (!selectedFile || !cvName.trim()) return
    setUploading(true)
    try {
      await uploadCV.mutateAsync({ file: selectedFile, name: cvName.trim() })
      setSelectedFile(null)
      setCvName('')
      if (fileInputRef.current) fileInputRef.current.value = ''
    } finally {
      setUploading(false)
    }
  }

  const formatSize = (bytes) => {
    if (!bytes) return ''
    if (bytes < 1024) return `${bytes}B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">CVs & Resumes</h2>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full">
          {cvs.length}/10 uploaded
        </span>
      </div>

      {/* Upload form */}
      {cvs.length < 10 && (
        <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 space-y-3">
          {/* CV Name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">CV Name</label>
            <input
              type="text"
              value={cvName}
              onChange={(e) => setCvName(e.target.value)}
              placeholder="e.g. Senior Developer Resume v2"
              className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          {/* File picker — stacks on mobile */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">PDF File <span className="text-gray-400 font-normal">(max 10MB)</span></label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-2 px-3 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              <span className="truncate flex-1 text-left">
                {selectedFile ? selectedFile.name : 'Choose PDF file…'}
              </span>
              {selectedFile && (
                <span className="text-xs text-gray-400 shrink-0">{formatSize(selectedFile.size)}</span>
              )}
            </button>
            <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" />
          </div>

          <button
            onClick={handleUpload}
            disabled={!selectedFile || !cvName.trim() || uploading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60 transition-colors"
            style={{ backgroundColor: '#0F6E56' }}
          >
            {uploading && <LoadingSpinner size="sm" className="text-white" />}
            {uploading ? 'Uploading…' : 'Upload CV'}
          </button>
        </div>
      )}

      {/* CV List */}
      {isLoading ? (
        <div className="flex justify-center py-6"><LoadingSpinner className="text-teal-600" /></div>
      ) : cvs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
          <svg className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No CVs uploaded yet</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Upload a PDF to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {cvs.map((cv) => (
            <div key={cv.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
              {/* PDF icon */}
              <div className="w-9 h-9 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>

              {/* Name + meta — min-w-0 allows truncation */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{cv.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {cv.uploaded_at ? format(parseISO(cv.uploaded_at), 'MMM d, yyyy') : ''}
                  {cv.file_size ? ` · ${formatSize(cv.file_size)}` : ''}
                </p>
              </div>

              {/* Actions — always visible, won't shrink */}
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={cv.cloudinary_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-gray-400 hover:text-teal-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title="Download"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </a>
                <button
                  onClick={() => deleteCV.mutate(cv.id)}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Tab: Notifications ────────────────────────────────────────────────────────
function NotificationsTab() {
  const { data: profile, isLoading } = useProfile()
  const updateProfile = useUpdateProfile()

  const followupEmails = profile?.notify_followup ?? false
  const weeklyEmails = profile?.notify_weekly ?? false

  const handleToggle = (field, value) => {
    updateProfile.mutate({ [field]: value })
  }

  const Toggle = ({ checked, onToggle, label, description, saving }) => (
    <div className="flex items-center justify-between py-3 gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
      </div>
      <button
        onClick={onToggle}
        disabled={saving}
        aria-pressed={checked}
        className={`relative shrink-0 w-10 h-6 rounded-full transition-colors disabled:opacity-60 ${checked ? 'bg-teal-600' : 'bg-gray-200 dark:bg-gray-700'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-1'}`} />
      </button>
    </div>
  )

  if (isLoading) {
    return <div className="flex justify-center py-8"><LoadingSpinner className="text-teal-600" /></div>
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Notifications</h2>
      <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg">
        Email delivery requires Supabase Edge Functions or a cron service. Preferences are saved to your profile.
      </p>
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        <Toggle
          checked={followupEmails}
          onToggle={() => handleToggle('notify_followup', !followupEmails)}
          saving={updateProfile.isPending}
          label="Overdue follow-up alerts"
          description="Email me when follow-up dates are overdue"
        />
        <Toggle
          checked={weeklyEmails}
          onToggle={() => handleToggle('notify_weekly', !weeklyEmails)}
          saving={updateProfile.isPending}
          label="Weekly progress summary"
          description="Weekly summary email of your job hunt progress"
        />
      </div>
    </div>
  )
}

// ── Tab: Data ─────────────────────────────────────────────────────────────────
function DataTab({ user }) {
  const applications = useAppStore((s) => s.applications)
  const { data: profile } = useProfile()
  const { data: cvs = [] } = useCVs()

  const memberSince = user?.created_at
    ? format(parseISO(user.created_at), 'MMMM d, yyyy')
    : '—'

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Data & Export</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Member since', value: memberSince },
          { label: 'Total applications', value: applications.length },
          { label: 'CVs uploaded', value: cvs.length },
        ].map((stat) => (
          <div key={stat.label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
            <p className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Export */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Export</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => exportToCsv(applications)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
          <button
            onClick={() => exportToJson(profile, applications)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export JSON
          </button>
        </div>
      </div>

      {/* Import guidance */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1">Import CSV</h3>
        <p className="text-xs text-blue-600 dark:text-blue-400">
          CSV must have columns: Company, Role, Status, Location, Salary Min, Salary Max, Job URL, Applied Date, Follow-up Date, Contact Name, Notes.
          Status must be one of: saved, applied, interview, offer, rejected.
        </p>
      </div>
    </div>
  )
}

// ── Main SettingsPage ─────────────────────────────────────────────────────────
const TABS = [
  { id: 'profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { id: 'account', label: 'Account', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
  { id: 'appearance', label: 'Appearance', icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01' },
  { id: 'cvs', label: 'CVs', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { id: 'notifications', label: 'Notifications', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
  { id: 'data', label: 'Data', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4' },
]

export default function SettingsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950">
      {/* Mobile tab row */}
      <div className="sm:hidden overflow-x-auto flex gap-1 px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            style={activeTab === tab.id ? { backgroundColor: '#0F6E56' } : {}}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h1>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <nav className="hidden sm:flex flex-col gap-1 w-48 shrink-0">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-left transition-colors ${
                  activeTab === tab.id
                    ? 'text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
                style={activeTab === tab.id ? { backgroundColor: '#0F6E56' } : {}}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="flex-1 bg-white dark:bg-gray-900 rounded-2xl p-6 min-h-[400px]">
            {activeTab === 'profile' && <ProfileTab user={user} />}
            {activeTab === 'account' && <AccountTab />}
            {activeTab === 'appearance' && <AppearanceTab />}
            {activeTab === 'cvs' && <CVsTab />}
            {activeTab === 'notifications' && <NotificationsTab />}
            {activeTab === 'data' && <DataTab user={user} />}
          </div>
        </div>
      </div>
    </div>
  )
}
