import { supabase } from '@/lib/supabase'

export interface DRERevenue {
  category: string
  amount: number
  percentage: number
  count: number
}

export interface DREDexpense {
  category: string
  amount: number
  percentage: number
  type: 'fixed' | 'variable'
}

export interface DREServiceMargin {
  serviceName: string
  revenue: number
  cost: number
  margin: number
  marginPercentage: number
  count: number
}

export interface DRESummary {
  totalRevenue: number
  totalExpenses: number
  grossProfit: number
  grossMargin: number
  netProfit: number
  netMargin: number
  operatingExpenses: number
  operatingMargin: number
}

export interface DRETimeSeries {
  period: string
  revenue: number
  expenses: number
  profit: number
  margin: number
}

export interface DREComparison {
  currentPeriod: {
    revenue: number
    expenses: number
    profit: number
    margin: number
  }
  previousPeriod: {
    revenue: number
    expenses: number
    profit: number
    margin: number
  }
  change: {
    revenue: number
    expenses: number
    profit: number
    margin: number
  }
}

export interface DREFilters {
  startDate: string
  endDate: string
  serviceId?: string
  professionalId?: string
  category?: string
}

export class SupabaseDREService {
  static async getDRESummary(filters: DREFilters): Promise<DRESummary> {
    try {
      // Buscar receitas do período
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('status', 'paid')
        .gte('created_at', filters.startDate)
        .lte('created_at', filters.endDate)

      const totalRevenue = payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      // Buscar despesas do período (fluxo de caixa)
      const { data: cashFlowExpenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, type, status')
        .eq('type', 'expense')
        .eq('status', 'confirmed')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const totalExpenses = cashFlowExpenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0

      // Buscar despesas de contas a pagar
      const { data: payables } = await supabase
        .from('payables_new')
        .select('amount, status, payment_date')
        .eq('status', 'paid')
        .not('payment_date', 'is', null)
        .gte('payment_date', filters.startDate)
        .lte('payment_date', filters.endDate)

      const payablesExpenses = payables?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      const totalAllExpenses = totalExpenses + payablesExpenses
      const grossProfit = totalRevenue - totalAllExpenses
      const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0

      // Despesas operacionais (assumindo 70% das despesas totais)
      const operatingExpenses = totalAllExpenses * 0.7
      const netProfit = grossProfit - operatingExpenses
      const netMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0
      const operatingMargin = totalRevenue > 0 ? ((grossProfit - operatingExpenses) / totalRevenue) * 100 : 0

      return {
        totalRevenue,
        totalExpenses: totalAllExpenses,
        grossProfit,
        grossMargin,
        netProfit,
        netMargin,
        operatingExpenses,
        operatingMargin
      }
    } catch (error) {
      console.error('Error fetching DRE summary:', error)
      throw new Error('Erro ao buscar resumo do DRE')
    }
  }

  static async getRevenueBreakdown(filters: DREFilters): Promise<DRERevenue[]> {
    try {
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          service:services_new(name, category),
          payment:payments(amount, status)
        `)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const revenueByCategory = new Map<string, { amount: number; count: number }>()

      appointments?.forEach(appointment => {
        if (appointment.payment && (appointment.payment as any).status === 'paid') {
          const category = (appointment.service as any)?.category || 'Outros'
          const current = revenueByCategory.get(category) || { amount: 0, count: 0 }
          revenueByCategory.set(category, {
            amount: current.amount + ((appointment.payment as any).amount || 0),
            count: current.count + 1
          })
        }
      })

      const totalRevenue = Array.from(revenueByCategory.values())
        .reduce((sum, item) => sum + item.amount, 0)

      return Array.from(revenueByCategory.entries())
        .map(([category, data]) => ({
          category,
          amount: data.amount,
          percentage: totalRevenue > 0 ? (data.amount / totalRevenue) * 100 : 0,
          count: data.count
        }))
        .sort((a, b) => b.amount - a.amount)
    } catch (error) {
      console.error('Error fetching revenue breakdown:', error)
      throw new Error('Erro ao buscar detalhamento de receitas')
    }
  }

  static async getExpenseBreakdown(filters: DREFilters): Promise<DREDexpense[]> {
    try {
      // Buscar despesas do fluxo de caixa
      const { data: cashFlowExpenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, category, type, status')
        .eq('type', 'expense')
        .eq('status', 'confirmed')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      // Buscar despesas de contas a pagar
      const { data: payables } = await supabase
        .from('payables_new')
        .select('amount, category, status, payment_date')
        .eq('status', 'paid')
        .not('payment_date', 'is', null)
        .gte('payment_date', filters.startDate)
        .lte('payment_date', filters.endDate)

      const expenseByCategory = new Map<string, { amount: number; type: 'fixed' | 'variable' }>()

      // Processar despesas do fluxo de caixa
      cashFlowExpenses?.forEach(expense => {
        const category = expense.category || 'Outros'
        const current = expenseByCategory.get(category) || { amount: 0, type: 'variable' as const }
        expenseByCategory.set(category, {
          amount: current.amount + (expense.amount || 0),
          type: this.getExpenseType(category)
        })
      })

      // Processar despesas de contas a pagar
      payables?.forEach(payable => {
        const category = payable.category || 'Outros'
        const current = expenseByCategory.get(category) || { amount: 0, type: 'variable' as const }
        expenseByCategory.set(category, {
          amount: current.amount + (payable.amount || 0),
          type: this.getExpenseType(category)
        })
      })

      const totalExpenses = Array.from(expenseByCategory.values())
        .reduce((sum, item) => sum + item.amount, 0)

      return Array.from(expenseByCategory.entries())
        .map(([category, data]) => ({
          category,
          amount: data.amount,
          percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
          type: data.type
        }))
        .sort((a, b) => b.amount - a.amount)
    } catch (error) {
      console.error('Error fetching expense breakdown:', error)
      throw new Error('Erro ao buscar detalhamento de despesas')
    }
  }

  static async getServiceMargins(filters: DREFilters): Promise<DREServiceMargin[]> {
    try {
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          service:services_new(name, price),
          payment:payments(amount, status)
        `)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const serviceStats = new Map<string, { revenue: number; cost: number; count: number }>()

      appointments?.forEach(appointment => {
        if (appointment.payment && (appointment.payment as any).status === 'paid') {
          const serviceName = (appointment.service as any)?.name || 'Serviço não identificado'
          const revenue = (appointment.payment as any).amount || 0
          const cost = this.estimateServiceCost(revenue) // Estimativa de custo
          
          const current = serviceStats.get(serviceName) || { revenue: 0, cost: 0, count: 0 }
          serviceStats.set(serviceName, {
            revenue: current.revenue + revenue,
            cost: current.cost + cost,
            count: current.count + 1
          })
        }
      })

      return Array.from(serviceStats.entries())
        .map(([serviceName, stats]) => {
          const margin = stats.revenue - stats.cost
          const marginPercentage = stats.revenue > 0 ? (margin / stats.revenue) * 100 : 0
          
          return {
            serviceName,
            revenue: stats.revenue,
            cost: stats.cost,
            margin,
            marginPercentage,
            count: stats.count
          }
        })
        .sort((a, b) => b.margin - a.margin)
    } catch (error) {
      console.error('Error fetching service margins:', error)
      throw new Error('Erro ao buscar margens por serviço')
    }
  }

  static async getTimeSeriesData(filters: DREFilters, groupBy: 'day' | 'week' | 'month' = 'month'): Promise<DRETimeSeries[]> {
    try {
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('status', 'paid')
        .gte('created_at', filters.startDate)
        .lte('created_at', filters.endDate)

      const { data: cashFlowExpenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, type, status, date')
        .eq('type', 'expense')
        .eq('status', 'confirmed')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const timeSeriesMap = new Map<string, { revenue: number; expenses: number }>()

      // Processar receitas
      payments?.forEach(payment => {
        const date = new Date(payment.created_at)
        const period = this.formatPeriod(date, groupBy)
        const current = timeSeriesMap.get(period) || { revenue: 0, expenses: 0 }
        timeSeriesMap.set(period, {
          revenue: current.revenue + (payment.amount || 0),
          expenses: current.expenses
        })
      })

      // Processar despesas
      cashFlowExpenses?.forEach(expense => {
        const date = new Date(expense.date)
        const period = this.formatPeriod(date, groupBy)
        const current = timeSeriesMap.get(period) || { revenue: 0, expenses: 0 }
        timeSeriesMap.set(period, {
          revenue: current.revenue,
          expenses: current.expenses + (expense.amount || 0)
        })
      })

      return Array.from(timeSeriesMap.entries())
        .map(([period, data]) => {
          const profit = data.revenue - data.expenses
          const margin = data.revenue > 0 ? (profit / data.revenue) * 100 : 0
          
          return {
            period,
            revenue: data.revenue,
            expenses: data.expenses,
            profit,
            margin
          }
        })
        .sort((a, b) => a.period.localeCompare(b.period))
    } catch (error) {
      console.error('Error fetching time series data:', error)
      throw new Error('Erro ao buscar dados de série temporal')
    }
  }

  static async getPeriodComparison(filters: DREFilters): Promise<DREComparison> {
    try {
      const currentStart = new Date(filters.startDate)
      const currentEnd = new Date(filters.endDate)
      const periodDays = Math.ceil((currentEnd.getTime() - currentStart.getTime()) / (1000 * 60 * 60 * 24))
      
      const previousStart = new Date(currentStart)
      previousStart.setDate(previousStart.getDate() - periodDays)
      const previousEnd = new Date(currentStart)
      previousEnd.setDate(previousEnd.getDate() - 1)

      const [currentSummary, previousSummary] = await Promise.all([
        this.getDRESummary({
          ...filters,
          startDate: currentStart.toISOString().split('T')[0],
          endDate: currentEnd.toISOString().split('T')[0]
        }),
        this.getDRESummary({
          ...filters,
          startDate: previousStart.toISOString().split('T')[0],
          endDate: previousEnd.toISOString().split('T')[0]
        })
      ])

      const calculateChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0
        return ((current - previous) / previous) * 100
      }

      return {
        currentPeriod: {
          revenue: currentSummary.totalRevenue,
          expenses: currentSummary.totalExpenses,
          profit: currentSummary.netProfit,
          margin: currentSummary.netMargin
        },
        previousPeriod: {
          revenue: previousSummary.totalRevenue,
          expenses: previousSummary.totalExpenses,
          profit: previousSummary.netProfit,
          margin: previousSummary.netMargin
        },
        change: {
          revenue: calculateChange(currentSummary.totalRevenue, previousSummary.totalRevenue),
          expenses: calculateChange(currentSummary.totalExpenses, previousSummary.totalExpenses),
          profit: calculateChange(currentSummary.netProfit, previousSummary.netProfit),
          margin: currentSummary.netMargin - previousSummary.netMargin
        }
      }
    } catch (error) {
      console.error('Error fetching period comparison:', error)
      throw new Error('Erro ao buscar comparação de períodos')
    }
  }

  // Métodos auxiliares
  private static getExpenseType(category: string): 'fixed' | 'variable' {
    const fixedCategories = [
      'Aluguel', 'Energia', 'Água', 'Internet', 'Telefone', 'Seguros',
      'Impostos', 'Salários', 'Benefícios', 'Manutenção'
    ]
    
    return fixedCategories.some(fixed => 
      category.toLowerCase().includes(fixed.toLowerCase())
    ) ? 'fixed' : 'variable'
  }

  private static estimateServiceCost(revenue: number): number {
    // Estimativa simples: 60% do valor como custo
    return revenue * 0.6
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
