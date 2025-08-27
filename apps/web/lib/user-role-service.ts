import { UserRole, UserRoleFormData } from './schemas'

const STORAGE_KEY = 'salon-users'

// Mock data inicial
const INITIAL_USERS: UserRole[] = [
  {
    id: '1',
    name: 'Administrador',
    email: 'admin@salon.com',
    role: 'admin',
    isActive: true,
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-01-01T00:00:00'
  },
  {
    id: '2',
    name: 'Maria Silva',
    email: 'maria@salon.com',
    role: 'professional',
    isActive: true,
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-01-01T00:00:00'
  },
  {
    id: '3',
    name: 'João Santos',
    email: 'joao@salon.com',
    role: 'reception',
    isActive: true,
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-01-01T00:00:00'
  }
]

// Funções auxiliares
function getUsersFromStorage(): UserRole[] {
  if (typeof window === 'undefined') return INITIAL_USERS
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_USERS))
    return INITIAL_USERS
  }
  
  try {
    return JSON.parse(stored)
  } catch {
    return INITIAL_USERS
  }
}

function saveUsersToStorage(users: UserRole[]): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users))
}

function delay(ms: number = 500): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export class UserRoleService {
  static async getAll(): Promise<UserRole[]> {
    await delay()
    return getUsersFromStorage()
  }

  static async getById(id: string): Promise<UserRole | null> {
    await delay()
    const users = getUsersFromStorage()
    return users.find(user => user.id === id) || null
  }

  static async getByEmail(email: string): Promise<UserRole | null> {
    await delay()
    const users = getUsersFromStorage()
    return users.find(user => user.email === email) || null
  }

  static async create(data: UserRoleFormData): Promise<UserRole> {
    await delay()
    
    const users = getUsersFromStorage()
    
    // Verificar se já existe usuário com este email
    const existingUser = users.find(u => u.email === data.email)
    if (existingUser) {
      throw new Error('Já existe um usuário com este email')
    }
    
    const newUser: UserRole = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    
    users.push(newUser)
    saveUsersToStorage(users)
    
    return newUser
  }

  static async update(id: string, data: UserRoleFormData): Promise<UserRole | null> {
    await delay()
    
    const users = getUsersFromStorage()
    const index = users.findIndex(user => user.id === id)
    
    if (index === -1) return null
    
    // Verificar se o email já existe em outro usuário
    const existingUser = users.find(u => u.email === data.email && u.id !== id)
    if (existingUser) {
      throw new Error('Já existe um usuário com este email')
    }
    
    const updatedUser: UserRole = {
      ...users[index],
      ...data,
      updatedAt: new Date().toISOString()
    }
    
    users[index] = updatedUser
    saveUsersToStorage(users)
    
    return updatedUser
  }

  static async delete(id: string): Promise<boolean> {
    await delay()
    
    const users = getUsersFromStorage()
    const filtered = users.filter(user => user.id !== id)
    
    if (filtered.length === users.length) return false
    
    saveUsersToStorage(filtered)
    return true
  }

  static async getByRole(role: string): Promise<UserRole[]> {
    await delay()
    const users = getUsersFromStorage()
    return users.filter(user => user.role === role)
  }

  static async getActiveUsers(): Promise<UserRole[]> {
    await delay()
    const users = getUsersFromStorage()
    return users.filter(user => user.isActive)
  }

  static async toggleActive(id: string): Promise<UserRole | null> {
    await delay()
    
    const users = getUsersFromStorage()
    const index = users.findIndex(user => user.id === id)
    
    if (index === -1) return null
    
    const updatedUser = {
      ...users[index],
      isActive: !users[index].isActive,
      updatedAt: new Date().toISOString()
    }
    
    users[index] = updatedUser
    saveUsersToStorage(users)
    
    return updatedUser
  }

  static async reset(): Promise<void> {
    if (typeof window === 'undefined') return
    localStorage.removeItem(STORAGE_KEY)
  }
}




