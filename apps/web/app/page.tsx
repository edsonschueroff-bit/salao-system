'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'

export default function HomePage() {
  const router = useRouter()
  const { user, isLoading } = useSupabaseAuth()

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        // Se o usuário está logado, redireciona para dashboard-executivo
        router.replace('/dashboard-executivo')
      } else {
        // Se não está logado, redireciona para login
        router.replace('/supabase-login')
      }
    }
  }, [user, isLoading, router])

  // Mostrar loading enquanto redireciona
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecionando...</p>
      </div>
    </div>
  )
}
