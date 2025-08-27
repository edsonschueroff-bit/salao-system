import { supabase } from './supabase'

export interface Service {
  id: string
  name: string
  description?: string
  category: 'hair' | 'nails' | 'massage' | 'facial' | 'other'
  price: number
  duration: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ServiceFormData {
  name: string
  description?: string
  category: 'hair' | 'nails' | 'massage' | 'facial' | 'other'
  price: number
  duration: number
  isActive?: boolean
}

export class SupabaseServiceService {
  static async getAllServices(): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services_new')
      .select(`
        id,
        name,
        description,
        category,
        price,
        duration,
        is_active,
        created_at,
        updated_at
      `)
      .order('name')

    if (error) {
      console.error('Error fetching services:', error)
      throw new Error('Erro ao buscar serviços')
    }

    return (data || []).map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      duration: service.duration,
      isActive: service.is_active,
      createdAt: service.created_at,
      updatedAt: service.updated_at
    }))
  }

  static async getActiveServices(): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services_new')
      .select(`
        id,
        name,
        description,
        category,
        price,
        duration,
        is_active,
        created_at,
        updated_at
      `)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching active services:', error)
      throw new Error('Erro ao buscar serviços ativos')
    }

    return (data || []).map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      duration: service.duration,
      isActive: service.is_active,
      createdAt: service.created_at,
      updatedAt: service.updated_at
    }))
  }

  static async getServiceById(id: string): Promise<Service | null> {
    const { data, error } = await supabase
      .from('services_new')
      .select(`
        id,
        name,
        description,
        category,
        price,
        duration,
        is_active,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching service:', error)
      return null
    }

    if (!data) return null

    return {
      id: data.id,
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      duration: data.duration,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async createService(serviceData: ServiceFormData): Promise<Service> {
    const { data, error } = await supabase
      .from('services_new')
      .insert({
        name: serviceData.name,
        description: serviceData.description,
        category: serviceData.category,
        price: serviceData.price,
        duration: serviceData.duration,
        is_active: serviceData.isActive ?? true
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating service:', error)
      throw new Error('Erro ao criar serviço')
    }

    return {
      id: data.id,
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      duration: data.duration,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async updateService(id: string, serviceData: ServiceFormData): Promise<Service> {
    const { data, error } = await supabase
      .from('services_new')
      .update({
        name: serviceData.name,
        description: serviceData.description,
        category: serviceData.category,
        price: serviceData.price,
        duration: serviceData.duration,
        is_active: serviceData.isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating service:', error)
      throw new Error('Erro ao atualizar serviço')
    }

    return {
      id: data.id,
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      duration: data.duration,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async deleteService(id: string): Promise<void> {
    const { error } = await supabase
      .from('services_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting service:', error)
      throw new Error('Erro ao excluir serviço')
    }
  }

  static async searchServices(query: string): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services_new')
      .select(`
        id,
        name,
        description,
        category,
        price,
        duration,
        is_active,
        created_at,
        updated_at
      `)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('name')

    if (error) {
      console.error('Error searching services:', error)
      throw new Error('Erro ao buscar serviços')
    }

    return (data || []).map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      duration: service.duration,
      isActive: service.is_active,
      createdAt: service.created_at,
      updatedAt: service.updated_at
    }))
  }

  static async getServicesByCategory(category: string): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services_new')
      .select(`
        id,
        name,
        description,
        category,
        price,
        duration,
        is_active,
        created_at,
        updated_at
      `)
      .eq('category', category)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching services by category:', error)
      throw new Error('Erro ao buscar serviços por categoria')
    }

    return (data || []).map(service => ({
      id: service.id,
      name: service.name,
      description: service.description,
      category: service.category,
      price: service.price,
      duration: service.duration,
      isActive: service.is_active,
      createdAt: service.created_at,
      updatedAt: service.updated_at
    }))
  }
}
