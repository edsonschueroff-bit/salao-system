'use client'

import { useState, useEffect, createContext, useContext } from 'react'
import { UserRole, ROLE_PERMISSIONS, UserRoleType } from '@/lib/schemas'
import { UserRoleService } from '@/lib/user-role-service'

interface AuthContextType {
  user: UserRole | null
  login: (email: string) => Promise<boolean>
  logout: () => void
  hasPermission: (permission: keyof typeof ROLE_PERMISSIONS.admin) => boolean
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserRole | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Verificar se há usuário logado no localStorage
    const storedUser = localStorage.getItem('salon-current-user')
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
      } catch (error) {
        console.error('Erro ao carregar usuário:', error)
        localStorage.removeItem('salon-current-user')
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string): Promise<boolean> => {
    try {
      const userData = await UserRoleService.getByEmail(email)
      if (userData && userData.isActive) {
        setUser(userData)
        localStorage.setItem('salon-current-user', JSON.stringify(userData))
        return true
      }
      return false
    } catch (error) {
      console.error('Erro no login:', error)
      return false
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('salon-current-user')
  }

  const hasPermission = (permission: keyof typeof ROLE_PERMISSIONS.admin): boolean => {
    if (!user) return false
    
    const userPermissions = ROLE_PERMISSIONS[user.role as UserRoleType]
    return userPermissions ? userPermissions[permission] : false
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, hasPermission, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
