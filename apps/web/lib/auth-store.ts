import { create } from 'zustand'

interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'professional' | 'reception'
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hasPermission: (permission: string) => boolean
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true })
    
    try {
      // Simulação de login - em produção, isso seria uma chamada para a API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock de usuários para teste
      const mockUsers = [
        {
          id: '1',
          name: 'Administrador',
          email: 'admin@salon.com',
          role: 'admin' as const
        },
        {
          id: '2',
          name: 'Profissional',
          email: 'professional@salon.com',
          role: 'professional' as const
        },
        {
          id: '3',
          name: 'Recepção',
          email: 'reception@salon.com',
          role: 'reception' as const
        }
      ]
      
      const user = mockUsers.find(u => u.email === email)
      
      if (user) {
        set({
          user,
          isAuthenticated: true,
          isLoading: false
        })
      } else {
        throw new Error('Credenciais inválidas')
      }
    } catch (error) {
      set({ isLoading: false })
      throw error
    }
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false
    })
  },

  hasPermission: (permission: string) => {
    const { user } = get()
    
    if (!user) return false
    
    // Mapeamento de permissões por papel
    const permissions = {
      admin: [
        'view_clients', 'create_clients', 'edit_clients', 'delete_clients',
        'view_services', 'create_services', 'edit_services', 'delete_services',
        'view_professionals', 'create_professionals', 'edit_professionals', 'delete_professionals',
        'view_appointments', 'create_appointments', 'edit_appointments', 'delete_appointments',
        'view_financial', 'create_financial', 'edit_financial', 'delete_financial',
        'view_reports', 'view_settings', 'edit_settings'
      ],
      professional: [
        'view_clients', 'view_services',
        'view_appointments', 'create_appointments', 'edit_appointments',
        'view_financial', 'view_reports'
      ],
      reception: [
        'view_clients', 'create_clients', 'edit_clients',
        'view_services',
        'view_professionals',
        'view_appointments', 'create_appointments', 'edit_appointments',
        'view_financial', 'create_financial',
        'view_reports'
      ]
    }
    
    return permissions[user.role]?.includes(permission) || false
  }
}))




