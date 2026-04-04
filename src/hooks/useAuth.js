import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )
    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  const signUp = async (email, password, fullName = '', phone = '') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } },
    })
    if (error) throw error

    // Attempt to create profile (the trigger may not exist yet)
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email,
        full_name: fullName,
        phone,
      }, { onConflict: 'id', ignoreDuplicates: true })
    }

    return data
  }

  const signInWithOTP = async (email) => {
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) throw error
  }

  const verifyOTP = async (email, token, type = 'email') => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type })
    if (error) throw error
    return data
  }

  const resendOTP = async (email, type = 'signup') => {
    const { error } = await supabase.auth.resend({ type, email })
    if (error) throw error
  }

  const resetPasswordForEmail = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    if (error) throw error
  }

  const updatePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  return {
    user,
    loading,
    signIn,
    signUp,
    signInWithOTP,
    verifyOTP,
    resendOTP,
    resetPasswordForEmail,
    updatePassword,
    signOut,
  }
}
