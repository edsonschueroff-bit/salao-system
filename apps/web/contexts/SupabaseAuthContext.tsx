'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { Database } from '@/lib/supabase'

type UserRole = 'admin' | 'professional' | 'reception'

interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  is_active: boolean
}

interface AuthContextType {
  user: AuthUser | null
  session: Session | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<{ error: any }>
  signOut: () => Promise<void>
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function SupabaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        fetchUserProfile(session.user.id)
      } else {
        setIsLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      if (session?.user) {
        await fetchUserProfile(session.user.id)
      } else {
        setUser(null)
        setIsLoading(false)
      }
    })

    // Timeout para evitar loading infinito
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('Auth loading timeout - forcing loading to false')
        setIsLoading(false)
      }
    }, 10000) // 10 segundos

    return () => {
      subscription.unsubscribe()
      clearTimeout(timeout)
    }
  }, [isLoading])

  const fetchUserProfile = async (userId: string) => {
    try {
      // Primeiro, tentar buscar da tabela users_new
      let { data, error } = await supabase
        .from('users_new')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile from users_new:', error)
        
        // Se falhar, criar um perfil padrão baseado no email
        const { data: authData } = await supabase.auth.getUser()
        if (authData.user) {
          data = {
            id: authData.user.id,
            email: authData.user.email,
            name: authData.user.email?.split('@')[0] || 'Usuário',
            role: 'admin' as UserRole,
            is_active: true
          }
          error = null
        }
      }
      
      if (error) {
        console.error('Error fetching user profile:', error)
        setUser(null)
      } else {
        setUser(data)
      }
    } catch (error) {
      console.error('Error fetching user profile:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (!error && data.user) {
      // Carregar o perfil do usuário imediatamente após o login
      await fetchUserProfile(data.user.id)
    }
    
    return { error }
  }

  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      return { error }
    }

    if (data.user) {
      // Create user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: data.user.id,
          email,
          name,
          role,
          is_active: true,
        })

      if (profileError) {
        return { error: profileError }
      }
    }

    return { error: null }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const hasPermission = (permission: string): boolean => {
    if (!user) return false

    const permissions = {
      admin: [
        'canViewAllData',
        'canManageUsers',
        'canManageServices',
        'canManageProfessionals',
        'canManageAppointments',
        'canManagePayments',
        'canViewReports',
        'canManageSettings',
      ],
      professional: [
        'canViewAllData',
        'canManageAppointments',
        'canViewReports',
      ],
      reception: [
        'canViewAllData',
        'canManageAppointments',
        'canManagePayments',
        'canViewReports',
      ],
    }

    return permissions[user.role]?.includes(permission) || false
  }

  const value = {
    user,
    session,
    isLoading,
    signIn,
    signUp,
    signOut,
    hasPermission,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useSupabaseAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useSupabaseAuth must be used within a SupabaseAuthProvider')
  }
  return context
}
