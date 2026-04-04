import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { uploadToCloudinary } from '../utils/cloudinary'
import toast from 'react-hot-toast'

export function useCVs() {
  return useQuery({
    queryKey: ['user_cvs'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []
      const { data, error } = await supabase
        .from('user_cvs')
        .select('*')
        .eq('user_id', user.id)
        .order('uploaded_at', { ascending: false })
      if (error) throw error
      return data || []
    },
  })
}

export function useUploadCV() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ file, name }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const existing = queryClient.getQueryData(['user_cvs']) || []
      if (existing.length >= 10) throw new Error('Maximum 10 CVs allowed')

      const { url, publicId } = await uploadToCloudinary(file, 'jobtrackr/cvs')

      const { data, error } = await supabase
        .from('user_cvs')
        .insert([{
          user_id: user.id,
          name,
          cloudinary_url: url,
          cloudinary_public_id: publicId,
          file_size: file.size,
        }])
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_cvs'] })
      toast.success('CV uploaded!')
    },
    onError: (err) => toast.error(err.message || 'Upload failed'),
  })
}

export function useDeleteCV() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from('user_cvs').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user_cvs'] })
      toast.success('CV deleted')
    },
    onError: (err) => toast.error(err.message || 'Delete failed'),
  })
}
