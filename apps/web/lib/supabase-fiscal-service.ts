import { supabase } from '@/lib/supabase'

export interface FiscalSummary {
  totalInvoices: number
  totalRevenue: number
  totalTaxes: number
  totalNetRevenue: number
  pendingInvoices: number
  cancelledInvoices: number
  averageInvoiceValue: number
  taxRate: number
}

export interface Invoice {
  id: string
  invoiceNumber: string
  clientId: string
  clientName: string
  clientDocument: string
  professionalId: string
  professionalName: string
  serviceId: string
  serviceName: string
  servicePrice: number
  appointmentDate: string
  invoiceDate: string
  dueDate: string
  subtotal: number
  taxAmount: number
  totalAmount: number
  status: 'pending' | 'issued' | 'cancelled' | 'overdue'
  paymentStatus: 'pending' | 'paid' | 'partial'
  notes: string
  backupStatus: 'pending' | 'backed_up' | 'failed'
}

export interface TaxCalculation {
  invoiceId: string
  invoiceNumber: string
  subtotal: number
  icms: number
  pis: number
  cofins: number
  iss: number
  totalTaxes: number
  netAmount: number
  taxRate: number
}

export interface BackupRecord {
  id: string
  backupDate: string
  backupType: 'daily' | 'weekly' | 'monthly' | 'manual'
  status: 'pending' | 'completed' | 'failed'
  fileSize: number
  filePath: string
  description: string
  recordsCount: number
  backupDuration: number
}

export interface AccountantReport {
  period: string
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  totalTaxes: number
  invoicesCount: number
  averageInvoiceValue: number
  taxRate: number
  profitMargin: number
}

export interface FiscalLimit {
  id: string
  limitType: 'daily' | 'monthly' | 'annual'
  limitAmount: number
  currentAmount: number
  remainingAmount: number
  limitPeriod: string
  status: 'within_limit' | 'approaching_limit' | 'exceeded'
  lastUpdated: string
}

export interface InvoiceTrend {
  period: string
  invoicesCount: number
  totalRevenue: number
  totalTaxes: number
  averageInvoiceValue: number
  taxRate: number
}

export interface CancelledInvoice {
  id: string
  originalInvoiceNumber: string
  cancellationDate: string
  cancellationReason: string
  cancelledBy: string
  originalAmount: number
  refundAmount: number
  status: 'pending_refund' | 'refunded' | 'cancelled_without_refund'
}

export interface FiscalFilters {
  startDate: string
  endDate: string
  status?: 'pending' | 'issued' | 'cancelled' | 'overdue' | 'all'
  clientId?: string
  professionalId?: string
  backupStatus?: 'pending' | 'backed_up' | 'failed' | 'all'
  limitType?: 'daily' | 'monthly' | 'annual' | 'all'
}

export class SupabaseFiscalService {
  static async getFiscalSummary(filters: FiscalFilters): Promise<FiscalSummary> {
    try {
      // Buscar todas as notas fiscais do período
      const { data: invoices } = await supabase
        .from('invoices')
        .select('*')
        .gte('invoice_date', filters.startDate)
        .lte('invoice_date', filters.endDate)

      if (!invoices) {
        return {
          totalInvoices: 0,
          totalRevenue: 0,
          totalTaxes: 0,
          totalNetRevenue: 0,
          pendingInvoices: 0,
          cancelledInvoices: 0,
          averageInvoiceValue: 0,
          taxRate: 0
        }
      }

      const totalInvoices = invoices.length
      const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
      const totalTaxes = invoices.reduce((sum, inv) => sum + (inv.tax_amount || 0), 0)
      const totalNetRevenue = totalRevenue - totalTaxes
      const pendingInvoices = invoices.filter(inv => inv.status === 'pending').length
      const cancelledInvoices = invoices.filter(inv => inv.status === 'cancelled').length
      const averageInvoiceValue = totalInvoices > 0 ? totalRevenue / totalInvoices : 0
      const taxRate = totalRevenue > 0 ? (totalTaxes / totalRevenue) * 100 : 0

      return {
        totalInvoices,
        totalRevenue,
        totalTaxes,
        totalNetRevenue,
        pendingInvoices,
        cancelledInvoices,
        averageInvoiceValue,
        taxRate
      }
    } catch (error) {
      console.error('Error fetching fiscal summary:', error)
      throw new Error('Erro ao buscar resumo fiscal')
    }
  }

  static async getInvoices(filters: FiscalFilters): Promise<Invoice[]> {
    try {
      let query = supabase
        .from('invoices')
        .select(`
          *,
          client:clients(name, document),
          professional:users(name),
          service:services_new(name, price)
        `)
        .gte('invoice_date', filters.startDate)
        .lte('invoice_date', filters.endDate)

      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters.clientId) {
        query = query.eq('client_id', filters.clientId)
      }

      if (filters.professionalId) {
        query = query.eq('professional_id', filters.professionalId)
      }

      const { data: invoices } = await query

      return (invoices || []).map(invoice => ({
        id: invoice.id,
        invoiceNumber: invoice.invoice_number,
        clientId: invoice.client_id,
        clientName: invoice.client?.name || 'Cliente não identificado',
        clientDocument: invoice.client?.document || 'N/A',
        professionalId: invoice.professional_id,
        professionalName: invoice.professional?.name || 'Profissional não identificado',
        serviceId: invoice.service_id,
        serviceName: invoice.service?.name || 'Serviço não identificado',
        servicePrice: invoice.service?.price || 0,
        appointmentDate: invoice.appointment_date,
        invoiceDate: invoice.invoice_date,
        dueDate: invoice.due_date,
        subtotal: invoice.subtotal || 0,
        taxAmount: invoice.tax_amount || 0,
        totalAmount: invoice.total_amount || 0,
        status: invoice.status || 'pending',
        paymentStatus: invoice.payment_status || 'pending',
        notes: invoice.notes || '',
        backupStatus: invoice.backup_status || 'pending'
      }))
    } catch (error) {
      console.error('Error fetching invoices:', error)
      throw new Error('Erro ao buscar notas fiscais')
    }
  }

  static async getTaxCalculations(filters: FiscalFilters): Promise<TaxCalculation[]> {
    try {
      const { data: invoices } = await supabase
        .from('invoices')
        .select('id, invoice_number, subtotal, tax_amount, total_amount')
        .gte('invoice_date', filters.startDate)
        .lte('invoice_date', filters.endDate)

      return (invoices || []).map(invoice => {
        const subtotal = invoice.subtotal || 0
        const totalTaxes = invoice.tax_amount || 0
        const netAmount = invoice.total_amount || 0

        // Cálculo dos impostos (baseado em alíquotas padrão)
        const icms = subtotal * 0.17 // 17% ICMS
        const pis = subtotal * 0.0165 // 1.65% PIS
        const cofins = subtotal * 0.076 // 7.6% COFINS
        const iss = subtotal * 0.05 // 5% ISS
        const calculatedTotalTaxes = icms + pis + cofins + iss
        const taxRate = subtotal > 0 ? (calculatedTotalTaxes / subtotal) * 100 : 0

        return {
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoice_number,
          subtotal,
          icms,
          pis,
          cofins,
          iss,
          totalTaxes: calculatedTotalTaxes,
          netAmount: subtotal - calculatedTotalTaxes,
          taxRate
        }
      })
    } catch (error) {
      console.error('Error fetching tax calculations:', error)
      throw new Error('Erro ao buscar cálculos de impostos')
    }
  }

  static async getBackupRecords(filters: FiscalFilters): Promise<BackupRecord[]> {
    try {
      let query = supabase
        .from('backup_records')
        .select('*')
        .gte('backup_date', filters.startDate)
        .lte('backup_date', filters.endDate)

      if (filters.backupStatus && filters.backupStatus !== 'all') {
        query = query.eq('status', filters.backupStatus)
      }

      const { data: backups } = await query

      return (backups || []).map(backup => ({
        id: backup.id,
        backupDate: backup.backup_date,
        backupType: backup.backup_type,
        status: backup.status,
        fileSize: backup.file_size || 0,
        filePath: backup.file_path || '',
        description: backup.description || '',
        recordsCount: backup.records_count || 0,
        backupDuration: backup.backup_duration || 0
      }))
    } catch (error) {
      console.error('Error fetching backup records:', error)
      throw new Error('Erro ao buscar registros de backup')
    }
  }

  static async getAccountantReports(filters: FiscalFilters): Promise<AccountantReport[]> {
    try {
      // Buscar dados de receitas (notas fiscais)
      const { data: invoices } = await supabase
        .from('invoices')
        .select('total_amount, tax_amount, invoice_date')
        .gte('invoice_date', filters.startDate)
        .lte('invoice_date', filters.endDate)
        .eq('status', 'issued')

      // Buscar dados de despesas (fluxo de caixa + contas a pagar)
      const { data: expenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, type, date')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)
        .eq('type', 'expense')

      const { data: payables } = await supabase
        .from('payables_new')
        .select('amount, payment_date')
        .gte('payment_date', filters.startDate)
        .lte('payment_date', filters.endDate)
        .eq('status', 'paid')

      // Calcular totais
      const totalRevenue = invoices?.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) || 0
      const totalTaxes = invoices?.reduce((sum, inv) => sum + (inv.tax_amount || 0), 0) || 0
      const totalExpenses = (expenses?.reduce((sum, exp) => sum + (exp.amount || 0), 0) || 0) +
                           (payables?.reduce((sum, pay) => sum + (pay.amount || 0), 0) || 0)

      const netProfit = totalRevenue - totalExpenses
      const invoicesCount = invoices?.length || 0
      const averageInvoiceValue = invoicesCount > 0 ? totalRevenue / invoicesCount : 0
      const taxRate = totalRevenue > 0 ? (totalTaxes / totalRevenue) * 100 : 0
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0

      const period = `${filters.startDate} a ${filters.endDate}`

      return [{
        period,
        totalRevenue,
        totalExpenses,
        netProfit,
        totalTaxes,
        invoicesCount,
        averageInvoiceValue,
        taxRate,
        profitMargin
      }]
    } catch (error) {
      console.error('Error fetching accountant reports:', error)
      throw new Error('Erro ao buscar relatórios para contador')
    }
  }

  static async getFiscalLimits(filters: FiscalFilters): Promise<FiscalLimit[]> {
    try {
      let query = supabase
        .from('fiscal_limits')
        .select('*')

      if (filters.limitType && filters.limitType !== 'all') {
        query = query.eq('limit_type', filters.limitType)
      }

      const { data: limits } = await query

      return (limits || []).map(limit => {
        const remainingAmount = limit.limit_amount - limit.current_amount
        let status: 'within_limit' | 'approaching_limit' | 'exceeded' = 'within_limit'
        
        if (remainingAmount < 0) {
          status = 'exceeded'
        } else if (remainingAmount < limit.limit_amount * 0.1) {
          status = 'approaching_limit'
        }

        return {
          id: limit.id,
          limitType: limit.limit_type,
          limitAmount: limit.limit_amount,
          currentAmount: limit.current_amount,
          remainingAmount,
          limitPeriod: limit.limit_period,
          status,
          lastUpdated: limit.last_updated
        }
      })
    } catch (error) {
      console.error('Error fetching fiscal limits:', error)
      throw new Error('Erro ao buscar limites fiscais')
    }
  }

  static async getInvoiceTrends(filters: FiscalFilters, groupBy: 'day' | 'week' | 'month' = 'month'): Promise<InvoiceTrend[]> {
    try {
      const { data: invoices } = await supabase
        .from('invoices')
        .select('invoice_date, total_amount, tax_amount')
        .gte('invoice_date', filters.startDate)
        .lte('invoice_date', filters.endDate)
        .eq('status', 'issued')

      const trendMap = new Map<string, {
        invoicesCount: number
        totalRevenue: number
        totalTaxes: number
      }>()

      invoices?.forEach(invoice => {
        const date = new Date(invoice.invoice_date)
        const period = this.formatPeriod(date, groupBy)
        const revenue = invoice.total_amount || 0
        const taxes = invoice.tax_amount || 0

        const current = trendMap.get(period) || {
          invoicesCount: 0,
          totalRevenue: 0,
          totalTaxes: 0
        }

        trendMap.set(period, {
          invoicesCount: current.invoicesCount + 1,
          totalRevenue: current.totalRevenue + revenue,
          totalTaxes: current.totalTaxes + taxes
        })
      })

      return Array.from(trendMap.entries())
        .map(([period, data]) => {
          const averageInvoiceValue = data.invoicesCount > 0 ? data.totalRevenue / data.invoicesCount : 0
          const taxRate = data.totalRevenue > 0 ? (data.totalTaxes / data.totalRevenue) * 100 : 0

          return {
            period,
            invoicesCount: data.invoicesCount,
            totalRevenue: data.totalRevenue,
            totalTaxes: data.totalTaxes,
            averageInvoiceValue,
            taxRate
          }
        })
        .sort((a, b) => a.period.localeCompare(b.period))
    } catch (error) {
      console.error('Error fetching invoice trends:', error)
      throw new Error('Erro ao buscar tendências de notas fiscais')
    }
  }

  static async getCancelledInvoices(filters: FiscalFilters): Promise<CancelledInvoice[]> {
    try {
      const { data: cancelledInvoices } = await supabase
        .from('cancelled_invoices')
        .select(`
          *,
          original_invoice:invoices(invoice_number, total_amount)
        `)
        .gte('cancellation_date', filters.startDate)
        .lte('cancellation_date', filters.endDate)

      return (cancelledInvoices || []).map(invoice => ({
        id: invoice.id,
        originalInvoiceNumber: invoice.original_invoice?.invoice_number || 'N/A',
        cancellationDate: invoice.cancellation_date,
        cancellationReason: invoice.cancellation_reason || '',
        cancelledBy: invoice.cancelled_by || '',
        originalAmount: invoice.original_invoice?.total_amount || 0,
        refundAmount: invoice.refund_amount || 0,
        status: invoice.status || 'pending_refund'
      }))
    } catch (error) {
      console.error('Error fetching cancelled invoices:', error)
      throw new Error('Erro ao buscar notas fiscais canceladas')
    }
  }

  static async createInvoice(invoiceData: Partial<Invoice>): Promise<Invoice> {
    try {
      // Gerar número da nota fiscal
      const invoiceNumber = await this.generateInvoiceNumber()
      
      // Calcular impostos
      const subtotal = invoiceData.servicePrice || 0
      const taxAmount = this.calculateTaxes(subtotal)
      const totalAmount = subtotal + taxAmount

      // Definir data de vencimento (30 dias)
      const dueDate = new Date()
      dueDate.setDate(dueDate.getDate() + 30)

      const { data: invoice, error } = await supabase
        .from('invoices')
        .insert({
          invoice_number: invoiceNumber,
          client_id: invoiceData.clientId,
          professional_id: invoiceData.professionalId,
          service_id: invoiceData.serviceId,
          appointment_date: invoiceData.appointmentDate,
          invoice_date: new Date().toISOString().split('T')[0],
          due_date: dueDate.toISOString().split('T')[0],
          subtotal,
          tax_amount: taxAmount,
          total_amount: totalAmount,
          status: 'pending',
          payment_status: 'pending',
          notes: invoiceData.notes || '',
          backup_status: 'pending'
        })
        .select()
        .single()

      if (error) throw error

      return {
        id: invoice.id,
        invoiceNumber: invoice.invoice_number,
        clientId: invoice.client_id,
        clientName: invoiceData.clientName || '',
        clientDocument: invoiceData.clientDocument || '',
        professionalId: invoice.professional_id,
        professionalName: invoiceData.professionalName || '',
        serviceId: invoice.service_id,
        serviceName: invoiceData.serviceName || '',
        servicePrice: invoiceData.servicePrice || 0,
        appointmentDate: invoice.appointment_date,
        invoiceDate: invoice.invoice_date,
        dueDate: invoice.due_date,
        subtotal: invoice.subtotal,
        taxAmount: invoice.tax_amount,
        totalAmount: invoice.total_amount,
        status: invoice.status,
        paymentStatus: invoice.payment_status,
        notes: invoice.notes,
        backupStatus: invoice.backup_status
      }
    } catch (error) {
      console.error('Error creating invoice:', error)
      throw new Error('Erro ao criar nota fiscal')
    }
  }

  static async cancelInvoice(invoiceId: string, reason: string, cancelledBy: string): Promise<void> {
    try {
      // Buscar a nota fiscal original
      const { data: invoice } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', invoiceId)
        .single()

      if (!invoice) {
        throw new Error('Nota fiscal não encontrada')
      }

      // Atualizar status da nota fiscal
      await supabase
        .from('invoices')
        .update({ status: 'cancelled' })
        .eq('id', invoiceId)

      // Criar registro de cancelamento
      await supabase
        .from('cancelled_invoices')
        .insert({
          original_invoice_id: invoiceId,
          cancellation_date: new Date().toISOString().split('T')[0],
          cancellation_reason: reason,
          cancelled_by: cancelledBy,
          refund_amount: invoice.total_amount,
          status: 'pending_refund'
        })
    } catch (error) {
      console.error('Error cancelling invoice:', error)
      throw new Error('Erro ao cancelar nota fiscal')
    }
  }

  static async createBackup(backupType: 'daily' | 'weekly' | 'monthly' | 'manual'): Promise<BackupRecord> {
    try {
      const startTime = Date.now()
      
      // Simular processo de backup
      const recordsCount = Math.floor(Math.random() * 1000) + 100
      const fileSize = recordsCount * 1024 // 1KB por registro
      const backupDuration = Date.now() - startTime

      const { data: backup, error } = await supabase
        .from('backup_records')
        .insert({
          backup_date: new Date().toISOString().split('T')[0],
          backup_type: backupType,
          status: 'completed',
          file_size: fileSize,
          file_path: `/backups/fiscal_${Date.now()}.zip`,
          description: `Backup ${backupType} do sistema fiscal`,
          records_count: recordsCount,
          backup_duration: backupDuration
        })
        .select()
        .single()

      if (error) throw error

      return {
        id: backup.id,
        backupDate: backup.backup_date,
        backupType: backup.backup_type,
        status: backup.status,
        fileSize: backup.file_size,
        filePath: backup.file_path,
        description: backup.description,
        recordsCount: backup.records_count,
        backupDuration: backup.backup_duration
      }
    } catch (error) {
      console.error('Error creating backup:', error)
      throw new Error('Erro ao criar backup')
    }
  }

  // Métodos auxiliares
  private static async generateInvoiceNumber(): Promise<string> {
    const { data: lastInvoice } = await supabase
      .from('invoices')
      .select('invoice_number')
      .order('invoice_number', { ascending: false })
      .limit(1)

    const lastNumber = lastInvoice?.[0]?.invoice_number || '0000'
    const nextNumber = parseInt(lastNumber) + 1
    return nextNumber.toString().padStart(4, '0')
  }

  private static calculateTaxes(subtotal: number): number {
    const icms = subtotal * 0.17 // 17% ICMS
    const pis = subtotal * 0.0165 // 1.65% PIS
    const cofins = subtotal * 0.076 // 7.6% COFINS
    const iss = subtotal * 0.05 // 5% ISS
    return icms + pis + cofins + iss
  }

  private static formatPeriod(date: Date, groupBy: 'day' | 'week' | 'month'): string {
    switch (groupBy) {
      case 'day':
        return date.toISOString().split('T')[0]
      case 'week':
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() - date.getDay())
        return `Semana ${weekStart.toISOString().split('T')[0]}`
      case 'month':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      default:
        return date.toISOString().split('T')[0]
    }
  }
}




