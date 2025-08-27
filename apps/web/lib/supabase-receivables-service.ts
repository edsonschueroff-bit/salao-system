import { supabase } from '@/lib/supabase'

export interface Receivable {
  id: string
  clientId: string
  description: string
  amount: number
  dueDate: string
  paymentDate?: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  type: 'service' | 'package' | 'installment' | 'other'
  installments?: number
  installmentNumber?: number
  notes?: string
  attachmentUrl?: string
  createdAt: string
  updatedAt: string
  // Relacionamentos
  client?: {
    name: string
    email?: string
    phone?: string
  }
}

export interface ReceivableFormData {
  clientId: string
  description: string
  amount: number
  dueDate: string
  paymentDate?: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  type: 'service' | 'package' | 'installment' | 'other'
  installments?: number
  installmentNumber?: number
  notes?: string
  attachmentUrl?: string
}

export class SupabaseReceivablesService {
  // Métodos para Contas a Receber
  static async getAllReceivables(): Promise<Receivable[]> {
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users_new(name, email, phone)
      `)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching receivables:', error)
      throw new Error('Erro ao buscar contas a receber')
    }

    return (data || []).map(receivable => ({
      id: receivable.id,
      clientId: receivable.client_id,
      description: receivable.description,
      amount: receivable.amount,
      dueDate: receivable.due_date,
      paymentDate: receivable.payment_date,
      status: receivable.status,
      type: receivable.type,
      installments: receivable.installments,
      installmentNumber: receivable.installment_number,
      notes: receivable.notes,
      attachmentUrl: receivable.attachment_url,
      createdAt: receivable.created_at,
      updatedAt: receivable.updated_at,
      client: receivable.client?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getReceivableById(id: string): Promise<Receivable | null> {
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching receivable:', error)
      throw new Error('Erro ao buscar conta a receber')
    }

    if (!data) return null

    return {
      id: data.id,
      clientId: data.client_id,
      description: data.description,
      amount: data.amount,
      dueDate: data.due_date,
      paymentDate: data.payment_date,
      status: data.status,
      type: data.type,
      installments: data.installments,
      installmentNumber: data.installment_number,
      notes: data.notes,
      attachmentUrl: data.attachment_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      client: data.client?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async createReceivable(receivable: ReceivableFormData): Promise<Receivable> {
    const { data, error } = await supabase
      .from('receivables_new')
      .insert({
        client_id: receivable.clientId,
        description: receivable.description,
        amount: receivable.amount,
        due_date: receivable.dueDate,
        payment_date: receivable.paymentDate || null,
        status: receivable.status,
        type: receivable.type,
        installments: receivable.installments || null,
        installment_number: receivable.installmentNumber || null,
        notes: receivable.notes || null,
        attachment_url: receivable.attachmentUrl || null
      })
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .single()

    if (error) {
      console.error('Error creating receivable:', error)
      throw new Error('Erro ao criar conta a receber')
    }

    return {
      id: data.id,
      clientId: data.client_id,
      description: data.description,
      amount: data.amount,
      dueDate: data.due_date,
      paymentDate: data.payment_date,
      status: data.status,
      type: data.type,
      installments: data.installments,
      installmentNumber: data.installment_number,
      notes: data.notes,
      attachmentUrl: data.attachment_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      client: data.client?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async updateReceivable(id: string, receivable: ReceivableFormData): Promise<Receivable> {
    const { data, error } = await supabase
      .from('receivables_new')
      .update({
        client_id: receivable.clientId,
        description: receivable.description,
        amount: receivable.amount,
        due_date: receivable.dueDate,
        payment_date: receivable.paymentDate || null,
        status: receivable.status,
        type: receivable.type,
        installments: receivable.installments || null,
        installment_number: receivable.installmentNumber || null,
        notes: receivable.notes || null,
        attachment_url: receivable.attachmentUrl || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .single()

    if (error) {
      console.error('Error updating receivable:', error)
      throw new Error('Erro ao atualizar conta a receber')
    }

    return {
      id: data.id,
      clientId: data.client_id,
      description: data.description,
      amount: data.amount,
      dueDate: data.due_date,
      paymentDate: data.payment_date,
      status: data.status,
      type: data.type,
      installments: data.installments,
      installmentNumber: data.installment_number,
      notes: data.notes,
      attachmentUrl: data.attachment_url,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      client: data.client?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async deleteReceivable(id: string): Promise<void> {
    const { error } = await supabase
      .from('receivables_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting receivable:', error)
      throw new Error('Erro ao excluir conta a receber')
    }
  }

  // Métodos específicos para consultas
  static async getReceivablesByStatus(status: string): Promise<Receivable[]> {
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .eq('status', status)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching receivables by status:', error)
      throw new Error('Erro ao buscar contas a receber por status')
    }

    return (data || []).map(receivable => ({
      id: receivable.id,
      clientId: receivable.client_id,
      description: receivable.description,
      amount: receivable.amount,
      dueDate: receivable.due_date,
      paymentDate: receivable.payment_date,
      status: receivable.status,
      type: receivable.type,
      installments: receivable.installments,
      installmentNumber: receivable.installment_number,
      notes: receivable.notes,
      attachmentUrl: receivable.attachment_url,
      createdAt: receivable.created_at,
      updatedAt: receivable.updated_at,
      client: receivable.client?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getReceivablesByClient(clientId: string): Promise<Receivable[]> {
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .eq('client_id', clientId)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching receivables by client:', error)
      throw new Error('Erro ao buscar contas a receber por cliente')
    }

    return (data || []).map(receivable => ({
      id: receivable.id,
      clientId: receivable.client_id,
      description: receivable.description,
      amount: receivable.amount,
      dueDate: receivable.due_date,
      paymentDate: receivable.payment_date,
      status: receivable.status,
      type: receivable.type,
      installments: receivable.installments,
      installmentNumber: receivable.installment_number,
      notes: receivable.notes,
      attachmentUrl: receivable.attachment_url,
      createdAt: receivable.created_at,
      updatedAt: receivable.updated_at,
      client: receivable.client?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getOverdueReceivables(): Promise<Receivable[]> {
    const today = new Date().toISOString().split('T')[0]
    
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .lt('due_date', today)
      .eq('status', 'pending')
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching overdue receivables:', error)
      throw new Error('Erro ao buscar contas a receber vencidas')
    }

    return (data || []).map(receivable => ({
      id: receivable.id,
      clientId: receivable.client_id,
      description: receivable.description,
      amount: receivable.amount,
      dueDate: receivable.due_date,
      paymentDate: receivable.payment_date,
      status: receivable.status,
      type: receivable.type,
      installments: receivable.installments,
      installmentNumber: receivable.installment_number,
      notes: receivable.notes,
      attachmentUrl: receivable.attachment_url,
      createdAt: receivable.created_at,
      updatedAt: receivable.updated_at,
      client: receivable.client?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getUpcomingReceivables(days: number = 7): Promise<Receivable[]> {
    const today = new Date()
    const futureDate = new Date()
    futureDate.setDate(today.getDate() + days)
    
    const { data, error } = await supabase
      .from('receivables_new')
      .select(`
        id,
        client_id,
        description,
        amount,
        due_date,
        payment_date,
        status,
        type,
        installments,
        installment_number,
        notes,
        attachment_url,
        created_at,
        updated_at,
        client:users!receivables_new_client_id_fkey(name, email, phone)
      `)
      .gte('due_date', today.toISOString().split('T')[0])
      .lte('due_date', futureDate.toISOString().split('T')[0])
      .eq('status', 'pending')
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching upcoming receivables:', error)
      throw new Error('Erro ao buscar contas a receber próximas')
    }

    return (data || []).map(receivable => ({
      id: receivable.id,
      clientId: receivable.client_id,
      description: receivable.description,
      amount: receivable.amount,
      dueDate: receivable.due_date,
      paymentDate: receivable.payment_date,
      status: receivable.status,
      type: receivable.type,
      installments: receivable.installments,
      installmentNumber: receivable.installment_number,
      notes: receivable.notes,
      attachmentUrl: receivable.attachment_url,
      createdAt: receivable.created_at,
      updatedAt: receivable.updated_at,
      client: receivable.client?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async updateReceivableStatus(id: string, status: string): Promise<void> {
    const { error } = await supabase
      .from('receivables_new')
      .update({
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      console.error('Error updating receivable status:', error)
      throw new Error('Erro ao atualizar status da conta a receber')
    }
  }

  // Métodos para estatísticas
  static async getReceivablesStats() {
    const { data, error } = await supabase
      .from('receivables_new')
      .select('amount, status')

    if (error) {
      console.error('Error fetching receivables stats:', error)
      throw new Error('Erro ao buscar estatísticas')
    }

    const total = data?.reduce((sum, item) => sum + item.amount, 0) || 0
    const pending = data?.filter(item => item.status === 'pending').reduce((sum, item) => sum + item.amount, 0) || 0
    const paid = data?.filter(item => item.status === 'paid').reduce((sum, item) => sum + item.amount, 0) || 0
    const overdue = data?.filter(item => item.status === 'overdue').reduce((sum, item) => sum + item.amount, 0) || 0

    return {
      total,
      pending,
      paid,
      overdue
    }
  }
}
