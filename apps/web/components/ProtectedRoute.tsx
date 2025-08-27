'use client'

import { ReactNode } from 'react'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@salon-system/ui'
import { Shield, AlertTriangle } from 'lucide-react'

interface ProtectedRouteProps {
  children: ReactNode
  requiredPermission?: keyof ReturnType<typeof import('@/lib/schemas').ROLE_PERMISSIONS.admin>
  fallback?: ReactNode
}

export default function ProtectedRoute({ 
  children, 
  requiredPermission, 
  fallback 
}: ProtectedRouteProps) {
  const { user, hasPermission, isLoading } = useSupabaseAuth()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-red-600" />
              <span>Acesso Negado</span>
            </CardTitle>
            <CardDescription>
              Você precisa estar logado para acessar esta página
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Faça login para continuar usando o sistema.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    if (fallback) {
      return <>{fallback}</>
    }

    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              <span>Permissão Insuficiente</span>
            </CardTitle>
            <CardDescription>
              Você não tem permissão para acessar esta funcionalidade
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Entre em contato com o administrador para solicitar acesso.
            </p>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">
                <strong>Usuário:</strong> {user.name}<br />
                <strong>Função:</strong> {user.role}<br />
                <strong>Permissão necessária:</strong> {requiredPermission}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return <>{children}</>
}
