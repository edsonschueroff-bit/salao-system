import { supabase } from './supabase'

export interface Payable {
  id: string
  supplierId: string
  description: string
  amount: number
  dueDate: string
  paymentDate?: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  type: 'fixed' | 'variable' | 'occasional'
  installments?: number
  installmentNumber?: number
  notes?: string
  attachmentUrl?: string
  createdAt: string
  updatedAt: string
  // Relacionamentos
  supplier?: {
    name: string
    email?: string
    phone?: string
  }
}

export interface PayableFormData {
  supplierId: string
  description: string
  amount: number
  dueDate: string
  paymentDate?: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  type: 'fixed' | 'variable' | 'occasional'
  installments?: number
  installmentNumber?: number
  notes?: string
  attachmentUrl?: string
}

export interface Supplier {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string
  cnpj?: string
  preferredPaymentTerm?: number
  notes?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface SupplierFormData {
  name: string
  email?: string
  phone?: string
  address?: string
  cnpj?: string
  preferredPaymentTerm?: number
  notes?: string
  isActive: boolean
}

export class SupabasePayablesService {
  // ===== SUPPLIERS =====
  static async getAllSuppliers(): Promise<Supplier[]> {
    const { data, error } = await supabase
      .from('suppliers_new')
      .select('*')
      .order('name')

    if (error) {
      console.error('Error fetching suppliers:', error)
      throw new Error('Erro ao buscar fornecedores')
    }

    return (data || []).map(supplier => ({
      id: supplier.id,
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      cnpj: supplier.cnpj,
      preferredPaymentTerm: supplier.preferred_payment_term,
      notes: supplier.notes,
      isActive: supplier.is_active,
      createdAt: supplier.created_at,
      updatedAt: supplier.updated_at
    }))
  }

  static async getActiveSuppliers(): Promise<Supplier[]> {
    const { data, error } = await supabase
      .from('suppliers_new')
      .select('*')
      .eq('is_active', true)
      .order('name')

    if (error) {
      console.error('Error fetching active suppliers:', error)
      throw new Error('Erro ao buscar fornecedores ativos')
    }

    return (data || []).map(supplier => ({
      id: supplier.id,
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      cnpj: supplier.cnpj,
      preferredPaymentTerm: supplier.preferred_payment_term,
      notes: supplier.notes,
      isActive: supplier.is_active,
      createdAt: supplier.created_at,
      updatedAt: supplier.updated_at
    }))
  }

  static async getSupplierById(id: string): Promise<Supplier | null> {
    const { data, error } = await supabase
      .from('suppliers_new')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching supplier:', error)
      return null
    }

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      cnpj: data.cnpj,
      preferredPaymentTerm: data.preferred_payment_term,
      notes: data.notes,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async createSupplier(supplierData: SupplierFormData): Promise<Supplier> {
    const { data, error } = await supabase
      .from('suppliers_new')
      .insert({
        name: supplierData.name,
        email: supplierData.email,
        phone: supplierData.phone,
        address: supplierData.address,
        cnpj: supplierData.cnpj,
        preferred_payment_term: supplierData.preferredPaymentTerm,
        notes: supplierData.notes,
        is_active: supplierData.isActive
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating supplier:', error)
      throw new Error('Erro ao criar fornecedor')
    }

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      cnpj: data.cnpj,
      preferredPaymentTerm: data.preferred_payment_term,
      notes: data.notes,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async updateSupplier(id: string, supplierData: SupplierFormData): Promise<Supplier> {
    const { data, error } = await supabase
      .from('suppliers_new')
      .update({
        name: supplierData.name,
        email: supplierData.email,
        phone: supplierData.phone,
        address: supplierData.address,
        cnpj: supplierData.cnpj,
        preferred_payment_term: supplierData.preferredPaymentTerm,
        notes: supplierData.notes,
        is_active: supplierData.isActive,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating supplier:', error)
      throw new Error('Erro ao atualizar fornecedor')
    }

    return {
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      cnpj: data.cnpj,
      preferredPaymentTerm: data.preferred_payment_term,
      notes: data.notes,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async deleteSupplier(id: string): Promise<void> {
    const { error } = await supabase
      .from('suppliers_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting supplier:', error)
      throw new Error('Erro ao excluir fornecedor')
    }
  }

  // ===== PAYABLES =====
  static async getAllPayables(): Promise<Payable[]> {
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching payables:', error)
      throw new Error('Erro ao buscar contas a pagar')
    }

    return (data || []).map(payable => ({
      id: payable.id,
      supplierId: payable.supplier_id,
      description: payable.description,
      amount: payable.amount,
      dueDate: payable.due_date,
      paymentDate: payable.payment_date,
      status: payable.status,
      type: payable.type,
      installments: payable.installments,
      installmentNumber: payable.installment_number,
      notes: payable.notes,
      attachmentUrl: payable.attachment_url,
      createdAt: payable.created_at,
      updatedAt: payable.updated_at,
      supplier: payable.supplier?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getPayableById(id: string): Promise<Payable | null> {
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching payable:', error)
      return null
    }

    return {
      id: data.id,
      supplierId: data.supplier_id,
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
      supplier: data.supplier?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async createPayable(payableData: PayableFormData): Promise<Payable> {
    const { data, error } = await supabase
      .from('payables_new')
      .insert({
        supplier_id: payableData.supplierId,
        description: payableData.description,
        amount: payableData.amount,
        due_date: payableData.dueDate,
        payment_date: payableData.paymentDate,
        status: payableData.status,
        type: payableData.type,
        installments: payableData.installments,
        installment_number: payableData.installmentNumber,
        notes: payableData.notes,
        attachment_url: payableData.attachmentUrl
      })
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .single()

    if (error) {
      console.error('Error creating payable:', error)
      throw new Error('Erro ao criar conta a pagar')
    }

    return {
      id: data.id,
      supplierId: data.supplier_id,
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
      supplier: data.supplier?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async updatePayable(id: string, payableData: PayableFormData): Promise<Payable> {
    const { data, error } = await supabase
      .from('payables_new')
      .update({
        supplier_id: payableData.supplierId,
        description: payableData.description,
        amount: payableData.amount,
        due_date: payableData.dueDate,
        payment_date: payableData.paymentDate,
        status: payableData.status,
        type: payableData.type,
        installments: payableData.installments,
        installment_number: payableData.installmentNumber,
        notes: payableData.notes,
        attachment_url: payableData.attachmentUrl,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .single()

    if (error) {
      console.error('Error updating payable:', error)
      throw new Error('Erro ao atualizar conta a pagar')
    }

    return {
      id: data.id,
      supplierId: data.supplier_id,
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
      supplier: data.supplier?.[0] || { name: '', email: '', phone: '' }
    }
  }

  static async deletePayable(id: string): Promise<void> {
    const { error } = await supabase
      .from('payables_new')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting payable:', error)
      throw new Error('Erro ao excluir conta a pagar')
    }
  }

  // ===== MÉTODOS ESPECÍFICOS =====
  static async getPayablesByStatus(status: string): Promise<Payable[]> {
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .eq('status', status)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching payables by status:', error)
      throw new Error('Erro ao buscar contas a pagar por status')
    }

    return (data || []).map(payable => ({
      id: payable.id,
      supplierId: payable.supplier_id,
      description: payable.description,
      amount: payable.amount,
      dueDate: payable.due_date,
      paymentDate: payable.payment_date,
      status: payable.status,
      type: payable.type,
      installments: payable.installments,
      installmentNumber: payable.installment_number,
      notes: payable.notes,
      attachmentUrl: payable.attachment_url,
      createdAt: payable.created_at,
      updatedAt: payable.updated_at,
      supplier: payable.supplier?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getPayablesBySupplier(supplierId: string): Promise<Payable[]> {
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .eq('supplier_id', supplierId)
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching payables by supplier:', error)
      throw new Error('Erro ao buscar contas a pagar por fornecedor')
    }

    return (data || []).map(payable => ({
      id: payable.id,
      supplierId: payable.supplier_id,
      description: payable.description,
      amount: payable.amount,
      dueDate: payable.due_date,
      paymentDate: payable.payment_date,
      status: payable.status,
      type: payable.type,
      installments: payable.installments,
      installmentNumber: payable.installment_number,
      notes: payable.notes,
      attachmentUrl: payable.attachment_url,
      createdAt: payable.created_at,
      updatedAt: payable.updated_at,
      supplier: payable.supplier?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getOverduePayables(): Promise<Payable[]> {
    const today = new Date().toISOString().split('T')[0]
    
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .lt('due_date', today)
      .eq('status', 'pending')
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching overdue payables:', error)
      throw new Error('Erro ao buscar contas a pagar vencidas')
    }

    return (data || []).map(payable => ({
      id: payable.id,
      supplierId: payable.supplier_id,
      description: payable.description,
      amount: payable.amount,
      dueDate: payable.due_date,
      paymentDate: payable.payment_date,
      status: payable.status,
      type: payable.type,
      installments: payable.installments,
      installmentNumber: payable.installment_number,
      notes: payable.notes,
      attachmentUrl: payable.attachment_url,
      createdAt: payable.created_at,
      updatedAt: payable.updated_at,
      supplier: payable.supplier?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async getUpcomingPayables(days: number = 7): Promise<Payable[]> {
    const today = new Date()
    const futureDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000)
    const futureDateStr = futureDate.toISOString().split('T')[0]
    const todayStr = today.toISOString().split('T')[0]
    
    const { data, error } = await supabase
      .from('payables_new')
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .gte('due_date', todayStr)
      .lte('due_date', futureDateStr)
      .eq('status', 'pending')
      .order('due_date', { ascending: true })

    if (error) {
      console.error('Error fetching upcoming payables:', error)
      throw new Error('Erro ao buscar contas a pagar próximas')
    }

    return (data || []).map(payable => ({
      id: payable.id,
      supplierId: payable.supplier_id,
      description: payable.description,
      amount: payable.amount,
      dueDate: payable.due_date,
      paymentDate: payable.payment_date,
      status: payable.status,
      type: payable.type,
      installments: payable.installments,
      installmentNumber: payable.installment_number,
      notes: payable.notes,
      attachmentUrl: payable.attachment_url,
      createdAt: payable.created_at,
      updatedAt: payable.updated_at,
      supplier: payable.supplier?.[0] || { name: '', email: '', phone: '' }
    }))
  }

  static async updatePayableStatus(id: string, status: string, paymentDate?: string): Promise<Payable> {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString()
    }

    if (paymentDate) {
      updateData.payment_date = paymentDate
    }

    const { data, error } = await supabase
      .from('payables_new')
      .update(updateData)
      .eq('id', id)
      .select(`
        id,
        supplier_id,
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
        supplier:suppliers_new!payables_new_supplier_id_fkey(name, email, phone)
      `)
      .single()

    if (error) {
      console.error('Error updating payable status:', error)
      throw new Error('Erro ao atualizar status da conta a pagar')
    }

    return {
      id: data.id,
      supplierId: data.supplier_id,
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
      supplier: data.supplier?.[0] || { name: '', email: '', phone: '' }
    }
  }
}
