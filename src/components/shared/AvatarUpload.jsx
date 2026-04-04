import { useRef, useState } from 'react'
import { uploadToCloudinary, getOptimizedUrl } from '../../utils/cloudinary'
import { useUpdateProfile } from '../../hooks/useProfile'
import LoadingSpinner from './LoadingSpinner'

export default function AvatarUpload({ profile, size = 80 }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const updateProfile = useUpdateProfile()

  const initials = (profile?.full_name || profile?.email || '?')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const avatarUrl = profile?.cloudinary_public_id
    ? getOptimizedUrl(profile.cloudinary_public_id, { w: size * 2, h: size * 2 })
    : profile?.avatar_url || null

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large (max 5MB)')
      return
    }
    setError('')
    setUploading(true)
    try {
      const { url, publicId } = await uploadToCloudinary(file, 'jobtrackr/avatars')
      await updateProfile.mutateAsync({ avatar_url: url, cloudinary_public_id: publicId })
    } catch (err) {
      setError(err.message || 'Upload failed, try again')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="relative rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 group"
        style={{ width: size, height: size }}
        title="Click to change avatar"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: '#0F6E56', fontSize: size * 0.35 }}
          >
            {initials}
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {uploading ? (
            <LoadingSpinner size="sm" className="text-white" />
          ) : (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </div>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <p className="text-xs text-gray-500 dark:text-gray-400">Click to upload · Max 5MB</p>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}
