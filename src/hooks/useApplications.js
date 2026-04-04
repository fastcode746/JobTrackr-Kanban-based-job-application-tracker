import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import useAppStore from '../store/useAppStore'
import toast from 'react-hot-toast'

export function useFetchApplications() {
  const setApplications = useAppStore((s) => s.setApplications)

  return useQuery({
    queryKey: ['applications'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', user.id)
        .order('position', { ascending: true })

      if (error) throw error
      setApplications(data || [])
      return data || []
    },
  })
}

export function useCreateApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (appData) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const existing = queryClient.getQueryData(['applications']) || []
      const sameStatus = existing.filter((a) => a.status === appData.status)
      const maxPos = sameStatus.length > 0
        ? Math.max(...sameStatus.map((a) => a.position ?? 0))
        : 0

      const { data, error } = await supabase
        .from('applications')
        .insert([{ ...appData, user_id: user.id, position: maxPos + 1000 }])
        .select()
        .single()

      if (error) throw error

      await supabase.from('activity_log').insert([{
        application_id: data.id,
        user_id: user.id,
        from_status: null,
        to_status: appData.status,
      }]).then(() => {}) // non-blocking

      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      toast.success('Application added!')
    },
    onError: (err) => toast.error(err.message || 'Failed to add application'),
  })
}

export function useUpdateApplication() {
  const queryClient = useQueryClient()
  const updateAppInStore = useAppStore((s) => s.updateAppInStore)

  return useMutation({
    mutationFn: async ({ id, prevStatus, ...updates }) => {
      const { data, error } = await supabase
        .from('applications')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      // Write activity log when status changes from the drawer
      if (updates.status && prevStatus && updates.status !== prevStatus) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          await supabase.from('activity_log').insert([{
            application_id: id,
            user_id: user.id,
            from_status: prevStatus,
            to_status: updates.status,
          }])
        }
      }

      return data
    },
    onSuccess: (data) => {
      updateAppInStore(data)
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      // Refresh the timeline for this application
      queryClient.invalidateQueries({ queryKey: ['activity_log', data.id] })
    },
    onError: (err) => toast.error(err.message || 'Failed to update'),
  })
}

export function useDeleteApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase.from('applications').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      toast.success('Application deleted')
    },
    onError: (err) => toast.error(err.message || 'Failed to delete'),
  })
}

export function useMoveApplication() {
  const queryClient = useQueryClient()
  const moveCard = useAppStore((s) => s.moveCard)

  return useMutation({
    mutationFn: async ({ id, newStatus, newPosition, prevStatus }) => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('applications')
        .update({ status: newStatus, position: newPosition, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      if (prevStatus && prevStatus !== newStatus) {
        await supabase.from('activity_log').insert([{
          application_id: id,
          user_id: user.id,
          from_status: prevStatus,
          to_status: newStatus,
        }]).then(() => {})
      }

      return data
    },
    onMutate: ({ id, newStatus, newPosition }) => {
      moveCard(id, newStatus, newPosition)
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['activity_log', data.id] })
    },
  })
}

export function useFetchActivityLog(applicationId) {
  return useQuery({
    queryKey: ['activity_log', applicationId],
    queryFn: async () => {
      if (!applicationId) return []
      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .eq('application_id', applicationId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data || []
    },
    enabled: !!applicationId,
    staleTime: 0, // always refetch when drawer opens
  })
}
