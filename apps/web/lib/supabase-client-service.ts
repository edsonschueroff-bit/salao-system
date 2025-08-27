import { supabase } from './supabase'
import { Client, ClientFormData } from './schemas'

export class SupabaseClientService {
  static async getAllClients(): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select(`
        id,
        name,
        email,
        phone,
        birth_date,
        address,
        notes,
        is_active,
        created_at,
        updated_at
      `)
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching clients:', error)
      throw new Error('Erro ao buscar clientes')
    }

    return (data || []).map(client => ({
      id: client.id,
      name: client.name,
      email: client.email,
      phone: client.phone,
      birthDate: client.birth_date,
      address: client.address,
      notes: client.notes,
      createdAt: client.created_at,
      updatedAt: client.updated_at,
      lastVisit: ''
    }))
  }

  static async getClientById(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from('clients')
      .select(`
        id,
        name,
        email,
        phone,
        birth_date,
        address,
        notes,
        is_active,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching client:', error)
      return null
    }

    if (!data) return null

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      birthDate: data.birth_date,
      address: data.address,
      notes: data.notes,
      createdAt: data.created_at,
      // updatedAt: data.updated_at, // Removido pois não existe no tipo Client
      lastVisit: ''
    }
  }

  static async createClient(clientData: ClientFormData): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .insert({
        name: clientData.name,
        email: clientData.email || null,
        phone: clientData.phone || null,
        birth_date: clientData.birthDate || null,
        address: clientData.address || null,
        notes: clientData.notes || null,
        is_active: true,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating client:', error)
      throw new Error('Erro ao criar cliente')
    }

    return data
  }

  static async updateClient(id: string, clientData: ClientFormData): Promise<Client> {
    const { data, error } = await supabase
      .from('clients')
      .update({
        name: clientData.name,
        email: clientData.email || null,
        phone: clientData.phone || null,
        birth_date: clientData.birthDate || null,
        address: clientData.address || null,
        notes: clientData.notes || null,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating client:', error)
      throw new Error('Erro ao atualizar cliente')
    }

    return data
  }

  static async deleteClient(id: string): Promise<void> {
    const { error } = await supabase
      .from('clients')
      .update({ is_active: false })
      .eq('id', id)

    if (error) {
      console.error('Error deleting client:', error)
      throw new Error('Erro ao excluir cliente')
    }
  }

  static async searchClients(query: string): Promise<Client[]> {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`)
      .order('name')

    if (error) {
      console.error('Error searching clients:', error)
      throw new Error('Erro ao buscar clientes')
    }

    return data || []
  }
}
