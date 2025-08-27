import { supabase } from '@/lib/supabase'

export interface CashFlowEntry {
  id: string
  date: string
  type: 'income' | 'expense'
  category: string
  description: string
  amount: number
  paymentMethod?: string
  status: 'confirmed' | 'pending' | 'cancelled'
  source: 'appointment' | 'payable' | 'receivable' | 'manual'
  sourceId?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CashFlowFormData {
  date: string
  type: 'income' | 'expense'
  category: string
  description: string
  amount: number
  paymentMethod?: string
  status: 'confirmed' | 'pending' | 'cancelled'
  source: 'appointment' | 'payable' | 'receivable' | 'manual'
  sourceId?: string
  notes?: string
}

export interface CashFlowStats {
  totalIncome: number
  totalExpense: number
  netCashFlow: number
  pendingIncome: number
  pendingExpense: number
  confirmedIncome: number
  confirmedExpense: number
}

export interface CashFlowPeriod {
  period: string
  income: number
  expense: number
  netFlow: number
  balance: number
}

export class SupabaseCashFlowService {
  static async getAllCashFlowEntries(): Promise<CashFlowEntry[]> {
    const { data, error } = await supabase
      .from('cash_flow_entries')
      .select('*')
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching cash flow entries:', error)
      throw new Error('Erro ao buscar entradas do fluxo de caixa')
    }

    return (data || []).map(entry => ({
      id: entry.id,
      date: entry.date,
      type: entry.type,
      category: entry.category,
      description: entry.description,
      amount: entry.amount,
      paymentMethod: entry.payment_method,
      status: entry.status,
      source: entry.source,
      sourceId: entry.source_id,
      notes: entry.notes,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at
    }))
  }

  static async getCashFlowEntryById(id: string): Promise<CashFlowEntry | null> {
    const { data, error } = await supabase
      .from('cash_flow_entries')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching cash flow entry:', error)
      throw new Error('Erro ao buscar entrada do fluxo de caixa')
    }

    if (!data) return null

    return {
      id: data.id,
      date: data.date,
      type: data.type,
      category: data.category,
      description: data.description,
      amount: data.amount,
      paymentMethod: data.payment_method,
      status: data.status,
      source: data.source,
      sourceId: data.source_id,
      notes: data.notes,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    }
  }

  static async createCashFlowEntry(data: CashFlowFormData): Promise<CashFlowEntry> {
    const { data: newEntry, error } = await supabase
      .from('cash_flow_entries')
      .insert({
        date: data.date,
        type: data.type,
        category: data.category,
        description: data.description,
        amount: data.amount,
        payment_method: data.paymentMethod,
        status: data.status,
        source: data.source,
        source_id: data.sourceId,
        notes: data.notes
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating cash flow entry:', error)
      throw new Error('Erro ao criar entrada do fluxo de caixa')
    }

    return {
      id: newEntry.id,
      date: newEntry.date,
      type: newEntry.type,
      category: newEntry.category,
      description: newEntry.description,
      amount: newEntry.amount,
      paymentMethod: newEntry.payment_method,
      status: newEntry.status,
      source: newEntry.source,
      sourceId: newEntry.source_id,
      notes: newEntry.notes,
      createdAt: newEntry.created_at,
      updatedAt: newEntry.updated_at
    }
  }

  static async updateCashFlowEntry(id: string, data: Partial<CashFlowFormData>): Promise<CashFlowEntry> {
    const updateData: any = {}
    
    if (data.date !== undefined) updateData.date = data.date
    if (data.type !== undefined) updateData.type = data.type
    if (data.category !== undefined) updateData.category = data.category
    if (data.description !== undefined) updateData.description = data.description
    if (data.amount !== undefined) updateData.amount = data.amount
    if (data.paymentMethod !== undefined) updateData.payment_method = data.paymentMethod
    if (data.status !== undefined) updateData.status = data.status
    if (data.source !== undefined) updateData.source = data.source
    if (data.sourceId !== undefined) updateData.source_id = data.sourceId
    if (data.notes !== undefined) updateData.notes = data.notes

    const { data: updatedEntry, error } = await supabase
      .from('cash_flow_entries')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating cash flow entry:', error)
      throw new Error('Erro ao atualizar entrada do fluxo de caixa')
    }

    return {
      id: updatedEntry.id,
      date: updatedEntry.date,
      type: updatedEntry.type,
      category: updatedEntry.category,
      description: updatedEntry.description,
      amount: updatedEntry.amount,
      paymentMethod: updatedEntry.payment_method,
      status: updatedEntry.status,
      source: updatedEntry.source,
      sourceId: updatedEntry.source_id,
      notes: updatedEntry.notes,
      createdAt: updatedEntry.created_at,
      updatedAt: updatedEntry.updated_at
    }
  }

  static async deleteCashFlowEntry(id: string): Promise<void> {
    const { error } = await supabase
      .from('cash_flow_entries')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting cash flow entry:', error)
      throw new Error('Erro ao excluir entrada do fluxo de caixa')
    }
  }

  // Métodos específicos para análise
  static async getCashFlowByPeriod(startDate: string, endDate: string): Promise<CashFlowEntry[]> {
    const { data, error } = await supabase
      .from('cash_flow_entries')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: true })

    if (error) {
      console.error('Error fetching cash flow by period:', error)
      throw new Error('Erro ao buscar fluxo de caixa por período')
    }

    return (data || []).map(entry => ({
      id: entry.id,
      date: entry.date,
      type: entry.type,
      category: entry.category,
      description: entry.description,
      amount: entry.amount,
      paymentMethod: entry.payment_method,
      status: entry.status,
      source: entry.source,
      sourceId: entry.source_id,
      notes: entry.notes,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at
    }))
  }

  static async getCashFlowByType(type: 'income' | 'expense'): Promise<CashFlowEntry[]> {
    const { data, error } = await supabase
      .from('cash_flow_entries')
      .select('*')
      .eq('type', type)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching cash flow by type:', error)
      throw new Error('Erro ao buscar fluxo de caixa por tipo')
    }

    return (data || []).map(entry => ({
      id: entry.id,
      date: entry.date,
      type: entry.type,
      category: entry.category,
      description: entry.description,
      amount: entry.amount,
      paymentMethod: entry.payment_method,
      status: entry.status,
      source: entry.source,
      sourceId: entry.source_id,
      notes: entry.notes,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at
    }))
  }

  static async getCashFlowByStatus(status: 'confirmed' | 'pending' | 'cancelled'): Promise<CashFlowEntry[]> {
    const { data, error } = await supabase
      .from('cash_flow_entries')
      .select('*')
      .eq('status', status)
      .order('date', { ascending: false })

    if (error) {
      console.error('Error fetching cash flow by status:', error)
      throw new Error('Erro ao buscar fluxo de caixa por status')
    }

    return (data || []).map(entry => ({
      id: entry.id,
      date: entry.date,
      type: entry.type,
      category: entry.category,
      description: entry.description,
      amount: entry.amount,
      paymentMethod: entry.payment_method,
      status: entry.status,
      source: entry.source,
      sourceId: entry.source_id,
      notes: entry.notes,
      createdAt: entry.created_at,
      updatedAt: entry.updated_at
    }))
  }

  static async getCashFlowStats(startDate?: string, endDate?: string): Promise<CashFlowStats> {
    let query = supabase
      .from('cash_flow_entries')
      .select('type, amount, status')

    if (startDate && endDate) {
      query = query.gte('date', startDate).lte('date', endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching cash flow stats:', error)
      throw new Error('Erro ao buscar estatísticas do fluxo de caixa')
    }

    const entries = data || []
    
    const stats: CashFlowStats = {
      totalIncome: 0,
      totalExpense: 0,
      netCashFlow: 0,
      pendingIncome: 0,
      pendingExpense: 0,
      confirmedIncome: 0,
      confirmedExpense: 0
    }

    entries.forEach(entry => {
      if (entry.type === 'income') {
        stats.totalIncome += entry.amount
        if (entry.status === 'pending') {
          stats.pendingIncome += entry.amount
        } else if (entry.status === 'confirmed') {
          stats.confirmedIncome += entry.amount
        }
      } else {
        stats.totalExpense += entry.amount
        if (entry.status === 'pending') {
          stats.pendingExpense += entry.amount
        } else if (entry.status === 'confirmed') {
          stats.confirmedExpense += entry.amount
        }
      }
    })

    stats.netCashFlow = stats.totalIncome - stats.totalExpense

    return stats
  }

  static async getCashFlowByMonth(year: number, month: number): Promise<CashFlowPeriod[]> {
    const startDate = `${year}-${month.toString().padStart(2, '0')}-01`
    const endDate = `${year}-${month.toString().padStart(2, '0')}-31`

    const entries = await this.getCashFlowByPeriod(startDate, endDate)
    
    // Agrupar por dia
    const dailyStats = new Map<string, { income: number; expense: number }>()
    
    entries.forEach(entry => {
      const day = entry.date
      if (!dailyStats.has(day)) {
        dailyStats.set(day, { income: 0, expense: 0 })
      }
      
      const stats = dailyStats.get(day)!
      if (entry.type === 'income') {
        stats.income += entry.amount
      } else {
        stats.expense += entry.amount
      }
    })

    // Calcular saldo acumulado
    let runningBalance = 0
    const periods: CashFlowPeriod[] = []
    
    Array.from(dailyStats.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([day, stats]) => {
        const netFlow = stats.income - stats.expense
        runningBalance += netFlow
        
        periods.push({
          period: day,
          income: stats.income,
          expense: stats.expense,
          netFlow,
          balance: runningBalance
        })
      })

    return periods
  }

  // Sincronizar com outros módulos
  static async syncFromAppointments(): Promise<void> {
    // Buscar pagamentos de agendamentos
    const { data: payments, error } = await supabase
      .from('payments')
      .select('id, appointment_id, amount, payment_method, status, created_at')
      .eq('status', 'paid')

    if (error) {
      console.error('Error syncing from appointments:', error)
      return
    }

    // Criar entradas de fluxo de caixa para pagamentos confirmados
    for (const payment of payments || []) {
      const existingEntry = await supabase
        .from('cash_flow_entries')
        .select('id')
        .eq('source', 'appointment')
        .eq('source_id', payment.id)
        .single()

      if (!existingEntry.data) {
        await this.createCashFlowEntry({
          date: payment.created_at.split('T')[0],
          type: 'income',
          category: 'Agendamentos',
          description: `Pagamento de agendamento #${payment.appointment_id}`,
          amount: payment.amount,
          paymentMethod: payment.payment_method,
          status: 'confirmed',
          source: 'appointment',
          sourceId: payment.id
        })
      }
    }
  }

  static async syncFromPayables(): Promise<void> {
    // Buscar contas a pagar pagas
    const { data: payables, error } = await supabase
      .from('payables_new')
      .select('id, description, amount, payment_date, status')
      .eq('status', 'paid')
      .not('payment_date', 'is', null)

    if (error) {
      console.error('Error syncing from payables:', error)
      return
    }

    // Criar entradas de fluxo de caixa para contas pagas
    for (const payable of payables || []) {
      const existingEntry = await supabase
        .from('cash_flow_entries')
        .select('id')
        .eq('source', 'payable')
        .eq('source_id', payable.id)
        .single()

      if (!existingEntry.data) {
        await this.createCashFlowEntry({
          date: payable.payment_date!,
          type: 'expense',
          category: 'Contas a Pagar',
          description: payable.description,
          amount: payable.amount,
          status: 'confirmed',
          source: 'payable',
          sourceId: payable.id
        })
      }
    }
  }

  static async syncFromReceivables(): Promise<void> {
    // Buscar contas a receber pagas
    const { data: receivables, error } = await supabase
      .from('receivables_new')
      .select('id, description, amount, payment_date, status')
      .eq('status', 'paid')
      .not('payment_date', 'is', null)

    if (error) {
      console.error('Error syncing from receivables:', error)
      return
    }

    // Criar entradas de fluxo de caixa para contas recebidas
    for (const receivable of receivables || []) {
      const existingEntry = await supabase
        .from('cash_flow_entries')
        .select('id')
        .eq('source', 'receivable')
        .eq('source_id', receivable.id)
        .single()

      if (!existingEntry.data) {
        await this.createCashFlowEntry({
          date: receivable.payment_date!,
          type: 'income',
          category: 'Contas a Receber',
          description: receivable.description,
          amount: receivable.amount,
          status: 'confirmed',
          source: 'receivable',
          sourceId: receivable.id
        })
      }
    }
  }
}
