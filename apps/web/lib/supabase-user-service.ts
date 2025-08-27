import { supabase } from './supabase'

export interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'manager' | 'professional' | 'client'
  isActive: boolean
  createdAt: string
  updatedAt: string
  // Campos específicos para profissionais
  phone?: string
  specialties?: string[]
  color?: string
  // Campos específicos para clientes
  birthDate?: string
  address?: string
  notes?: string
  lastVisit?: string
}

export interface UserFormData {
  email: string
  name: string
  role: 'admin' | 'manager' | 'professional' | 'client'
  isActive?: boolean
  // Campos específicos para profissionais
  phone?: string
  specialties?: string[]
  color?: string
  // Campos específicos para clientes
  birthDate?: string
  address?: string
  notes?: string
}

export class SupabaseUserService {
  static async getAllUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .order('name')

    if (error) {
      console.error('Error fetching users:', error)
      throw new Error('Erro ao buscar usuários')
    }

    return (data || []).map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }))
  }

  static async getUsersByRole(role: string): Promise<User[]> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .eq('role', role)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching users by role:', error)
      throw new Error('Erro ao buscar usuários por função')
    }

    return (data || []).map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }))
  }

  static async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching user:', error)
      return null
    }

    if (!data) return null

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async createUser(userData: UserFormData): Promise<User> {
    const { data, error } = await supabase
      .from('users_new')
      .insert({
        email: userData.email,
        name: userData.name,
        role: userData.role,
        is_active: userData.isActive ?? true
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating user:', error)
      throw new Error('Erro ao criar usuário')
    }

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async updateUser(id: string, userData: Partial<UserFormData>): Promise<User> {
    const { data, error } = await supabase
      .from('users_new')
      .update({
        email: userData.email,
        name: userData.name,
        role: userData.role,
        is_active: userData.isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating user:', error)
      throw new Error('Erro ao atualizar usuário')
    }

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      role: data.role,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async deleteUser(id: string): Promise<void> {
    const { error } = await supabase
      .from('users_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting user:', error)
      throw new Error('Erro ao excluir usuário')
    }
  }

  static async searchUsers(query: string): Promise<User[]> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .or(`name.ilike.%${query}%,email.ilike.%${query}%`)
      .order('name')

    if (error) {
      console.error('Error searching users:', error)
      throw new Error('Erro ao buscar usuários')
    }

    return (data || []).map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }))
  }

  // Métodos específicos para profissionais
  static async getProfessionals(): Promise<User[]> {
    return this.getUsersByRole('professional')
  }

  static async getActiveProfessionals(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .eq('role', 'professional')
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching active professionals:', error)
      throw new Error('Erro ao buscar profissionais ativos')
    }

    return (data || []).map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }))
  }

  // Métodos específicos para clientes
  static async getClients(): Promise<User[]> {
    return this.getUsersByRole('client')
  }

  static async getActiveClients(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users_new')
      .select(`
        id,
        email,
        name,
        role,
        is_active,
        created_at,
        updated_at
      `)
      .eq('role', 'client')
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching active clients:', error)
      throw new Error('Erro ao buscar clientes ativos')
    }

    return (data || []).map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }))
  }
}
