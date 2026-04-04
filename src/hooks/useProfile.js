import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) return null

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error && error.code === 'PGRST116') {
        // Row doesn't exist yet — create it
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert([{
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || '',
          }])
          .select()
          .single()
        if (insertError) throw insertError
        return newProfile
      }

      if (error) throw error
      return data
    },
    staleTime: 0,
    retry: 1,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (updates) => {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          { id: user.id, email: user.email, ...updates, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        )
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      // Update cache immediately so Header + Settings reflect new data right away
      queryClient.setQueryData(['profile'], data)
      toast.success('Profile saved!')
    },
    onError: (err) => {
      toast.error(err.message || 'Failed to save profile')
    },
  })
}
