import { supabase } from '@/lib/supabase'

export interface CostCenterSummary {
  totalCosts: number
  fixedCosts: number
  variableCosts: number
  costPerProfessional: number
  costPerService: number
  costPerHour: number
  utilizationRate: number
}

export interface ProfessionalCostAnalysis {
  professionalId: string
  professionalName: string
  totalRevenue: number
  totalCosts: number
  netProfit: number
  profitMargin: number
  appointmentsCount: number
  averageRevenuePerAppointment: number
  costPerAppointment: number
  utilizationRate: number
  performance: 'high' | 'medium' | 'low'
}

export interface ServiceCostAnalysis {
  serviceId: string
  serviceName: string
  totalRevenue: number
  totalCosts: number
  netProfit: number
  profitMargin: number
  appointmentsCount: number
  averageRevenuePerAppointment: number
  costPerAppointment: number
  category: string
}

export interface CostBreakdown {
  category: string
  amount: number
  percentage: number
  type: 'fixed' | 'variable'
  allocation: 'professional' | 'service' | 'general'
}

export interface CostTrend {
  period: string
  totalCosts: number
  fixedCosts: number
  variableCosts: number
  revenue: number
  profitMargin: number
}

export interface IdleTimeAnalysis {
  professionalId: string
  professionalName: string
  totalHours: number
  workedHours: number
  idleHours: number
  idlePercentage: number
  costOfIdleTime: number
}

export interface CostCenterFilters {
  startDate: string
  endDate: string
  professionalId?: string
  serviceId?: string
  category?: string
  costType?: 'fixed' | 'variable' | 'all'
}

export class SupabaseCostCenterService {
  static async getCostCenterSummary(filters: CostCenterFilters): Promise<CostCenterSummary> {
    try {
      // Buscar todas as despesas do período
      const { data: cashFlowExpenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, type, status, category')
        .eq('type', 'expense')
        .eq('status', 'confirmed')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const { data: payables } = await supabase
        .from('payables_new')
        .select('amount, status, payment_date, category')
        .eq('status', 'paid')
        .not('payment_date', 'is', null)
        .gte('payment_date', filters.startDate)
        .lte('payment_date', filters.endDate)

      // Calcular custos totais
      const totalExpenses = (cashFlowExpenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0) +
                           (payables?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0)

      // Separar custos fixos e variáveis
      const fixedCosts = this.calculateFixedCosts(cashFlowExpenses || [], payables || [])
      const variableCosts = totalExpenses - fixedCosts

      // Buscar dados de profissionais
      const { data: professionals } = await supabase
        .from('users')
        .select('id, role')
        .eq('role', 'professional')

      const professionalsCount = professionals?.length || 1

      // Buscar dados de serviços
      const { data: services } = await supabase
        .from('services_new')
        .select('id')

      const servicesCount = services?.length || 1

      // Buscar receita total
      const { data: payments } = await supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('status', 'paid')
        .gte('created_at', filters.startDate)
        .lte('created_at', filters.endDate)

      const totalRevenue = payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      // Calcular métricas
      const costPerProfessional = totalExpenses / professionalsCount
      const costPerService = totalExpenses / servicesCount
      const costPerHour = this.calculateCostPerHour(totalExpenses, filters)
      const utilizationRate = this.calculateUtilizationRate(filters)

      return {
        totalCosts: totalExpenses,
        fixedCosts,
        variableCosts,
        costPerProfessional,
        costPerService,
        costPerHour,
        utilizationRate
      }
    } catch (error) {
      console.error('Error fetching cost center summary:', error)
      throw new Error('Erro ao buscar resumo do centro de custos')
    }
  }

  static async getProfessionalCostAnalysis(filters: CostCenterFilters): Promise<ProfessionalCostAnalysis[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const analyses: ProfessionalCostAnalysis[] = []

      for (const professional of professionals || []) {
        // Buscar agendamentos do profissional
        const { data: appointments } = await supabase
          .from('appointments')
          .select(`
            id,
            service:services_new(price),
            payment:payments(amount, status)
          `)
          .eq('professional_id', professional.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular receita
        const totalRevenue = appointments?.reduce((sum, app) => {
          if (app.payment && (app.payment as any).status === 'paid') {
            return sum + ((app.payment as any).amount || 0)
          }
          return sum
        }, 0) || 0

        const appointmentsCount = appointments?.length || 0
        const averageRevenuePerAppointment = appointmentsCount > 0 ? totalRevenue / appointmentsCount : 0

        // Calcular custos do profissional (estimativa baseada em salário + benefícios)
        const estimatedSalary = 3000 // Salário base estimado
        const benefits = estimatedSalary * 0.3 // 30% de benefícios
        const totalCosts = estimatedSalary + benefits

        const netProfit = totalRevenue - totalCosts
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0
        const costPerAppointment = appointmentsCount > 0 ? totalCosts / appointmentsCount : 0

        // Calcular taxa de utilização
        const utilizationRate = this.calculateProfessionalUtilizationRate(professional.id, filters)

        // Determinar performance
        let performance: 'high' | 'medium' | 'low' = 'medium'
        if (profitMargin > 30) performance = 'high'
        else if (profitMargin < 10) performance = 'low'

        analyses.push({
          professionalId: professional.id,
          professionalName: professional.name,
          totalRevenue,
          totalCosts,
          netProfit,
          profitMargin,
          appointmentsCount,
          averageRevenuePerAppointment,
          costPerAppointment,
          utilizationRate,
          performance
        })
      }

      return analyses.sort((a, b) => b.profitMargin - a.profitMargin)
    } catch (error) {
      console.error('Error fetching professional cost analysis:', error)
      throw new Error('Erro ao buscar análise de custos por profissional')
    }
  }

  static async getServiceCostAnalysis(filters: CostCenterFilters): Promise<ServiceCostAnalysis[]> {
    try {
      const { data: services } = await supabase
        .from('services_new')
        .select('id, name, price, category')

      const analyses: ServiceCostAnalysis[] = []

      for (const service of services || []) {
        // Buscar agendamentos do serviço
        const { data: appointments } = await supabase
          .from('appointments')
          .select(`
            id,
            payment:payments(amount, status)
          `)
          .eq('service_id', service.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular receita
        const totalRevenue = appointments?.reduce((sum, app) => {
          if (app.payment && (app.payment as any).status === 'paid') {
            return sum + ((app.payment as any).amount || 0)
          }
          return sum
        }, 0) || 0

        const appointmentsCount = appointments?.length || 0
        const averageRevenuePerAppointment = appointmentsCount > 0 ? totalRevenue / appointmentsCount : 0

        // Calcular custos do serviço (estimativa baseada em materiais + tempo)
        const materialCost = service.price * 0.3 // 30% do preço como custo de material
        const laborCost = service.price * 0.4 // 40% do preço como custo de mão de obra
        const totalCosts = (materialCost + laborCost) * appointmentsCount

        const netProfit = totalRevenue - totalCosts
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0
        const costPerAppointment = appointmentsCount > 0 ? totalCosts / appointmentsCount : 0

        analyses.push({
          serviceId: service.id,
          serviceName: service.name,
          totalRevenue,
          totalCosts,
          netProfit,
          profitMargin,
          appointmentsCount,
          averageRevenuePerAppointment,
          costPerAppointment,
          category: service.category || 'Outros'
        })
      }

      return analyses.sort((a, b) => b.profitMargin - a.profitMargin)
    } catch (error) {
      console.error('Error fetching service cost analysis:', error)
      throw new Error('Erro ao buscar análise de custos por serviço')
    }
  }

  static async getCostBreakdown(filters: CostCenterFilters): Promise<CostBreakdown[]> {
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

      const costByCategory = new Map<string, { amount: number; type: 'fixed' | 'variable'; allocation: 'professional' | 'service' | 'general' }>()

      // Processar despesas do fluxo de caixa
      cashFlowExpenses?.forEach(expense => {
        const category = expense.category || 'Outros'
        const current = costByCategory.get(category) || { amount: 0, type: 'variable' as const, allocation: 'general' as const }
        costByCategory.set(category, {
          amount: current.amount + (expense.amount || 0),
          type: this.getExpenseType(category),
          allocation: this.getExpenseAllocation(category)
        })
      })

      // Processar despesas de contas a pagar
      payables?.forEach(payable => {
        const category = payable.category || 'Outros'
        const current = costByCategory.get(category) || { amount: 0, type: 'variable' as const, allocation: 'general' as const }
        costByCategory.set(category, {
          amount: current.amount + (payable.amount || 0),
          type: this.getExpenseType(category),
          allocation: this.getExpenseAllocation(category)
        })
      })

      const totalCosts = Array.from(costByCategory.values())
        .reduce((sum, item) => sum + item.amount, 0)

      return Array.from(costByCategory.entries())
        .map(([category, data]) => ({
          category,
          amount: data.amount,
          percentage: totalCosts > 0 ? (data.amount / totalCosts) * 100 : 0,
          type: data.type,
          allocation: data.allocation
        }))
        .sort((a, b) => b.amount - a.amount)
    } catch (error) {
      console.error('Error fetching cost breakdown:', error)
      throw new Error('Erro ao buscar detalhamento de custos')
    }
  }

  static async getCostTrends(filters: CostCenterFilters, groupBy: 'day' | 'week' | 'month' = 'month'): Promise<CostTrend[]> {
    try {
      const { data: cashFlowExpenses } = await supabase
        .from('cash_flow_entries')
        .select('amount, type, status, date, category')
        .eq('type', 'expense')
        .eq('status', 'confirmed')
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const { data: payments } = await supabase
        .from('payments')
        .select('amount, status, created_at')
        .eq('status', 'paid')
        .gte('created_at', filters.startDate)
        .lte('created_at', filters.endDate)

      const trendMap = new Map<string, { 
        totalCosts: number; 
        fixedCosts: number; 
        variableCosts: number; 
        revenue: number 
      }>()

      // Processar despesas
      cashFlowExpenses?.forEach(expense => {
        const date = new Date(expense.date)
        const period = this.formatPeriod(date, groupBy)
        const current = trendMap.get(period) || { 
          totalCosts: 0, 
          fixedCosts: 0, 
          variableCosts: 0, 
          revenue: 0 
        }

        const expenseType = this.getExpenseType(expense.category || 'Outros')
        
        trendMap.set(period, {
          totalCosts: current.totalCosts + (expense.amount || 0),
          fixedCosts: current.fixedCosts + (expenseType === 'fixed' ? (expense.amount || 0) : 0),
          variableCosts: current.variableCosts + (expenseType === 'variable' ? (expense.amount || 0) : 0),
          revenue: current.revenue
        })
      })

      // Processar receitas
      payments?.forEach(payment => {
        const date = new Date(payment.created_at)
        const period = this.formatPeriod(date, groupBy)
        const current = trendMap.get(period) || { 
          totalCosts: 0, 
          fixedCosts: 0, 
          variableCosts: 0, 
          revenue: 0 
        }

        trendMap.set(period, {
          ...current,
          revenue: current.revenue + (payment.amount || 0)
        })
      })

      return Array.from(trendMap.entries())
        .map(([period, data]) => {
          const profitMargin = data.revenue > 0 ? ((data.revenue - data.totalCosts) / data.revenue) * 100 : 0
          
          return {
            period,
            totalCosts: data.totalCosts,
            fixedCosts: data.fixedCosts,
            variableCosts: data.variableCosts,
            revenue: data.revenue,
            profitMargin
          }
        })
        .sort((a, b) => a.period.localeCompare(b.period))
    } catch (error) {
      console.error('Error fetching cost trends:', error)
      throw new Error('Erro ao buscar tendências de custos')
    }
  }

  static async getIdleTimeAnalysis(filters: CostCenterFilters): Promise<IdleTimeAnalysis[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const analyses: IdleTimeAnalysis[] = []

      for (const professional of professionals || []) {
        // Buscar agendamentos do profissional
        const { data: appointments } = await supabase
          .from('appointments')
          .select('id, date, start_time, end_time, duration')
          .eq('professional_id', professional.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular horas trabalhadas
        const workedHours = appointments?.reduce((sum, app) => {
          return sum + (app.duration || 1) // Assumindo 1 hora por agendamento se não especificado
        }, 0) || 0

        // Calcular horas totais disponíveis (8 horas por dia, 22 dias úteis por mês)
        const startDate = new Date(filters.startDate)
        const endDate = new Date(filters.endDate)
        const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
        const workingDays = Math.floor(daysDiff * 22 / 30) // Aproximação de dias úteis
        const totalHours = workingDays * 8

        const idleHours = Math.max(0, totalHours - workedHours)
        const idlePercentage = totalHours > 0 ? (idleHours / totalHours) * 100 : 0

        // Calcular custo do tempo ocioso (baseado em salário estimado)
        const hourlyRate = 3000 / (22 * 8) // Salário mensal / (dias úteis * horas por dia)
        const costOfIdleTime = idleHours * hourlyRate

        analyses.push({
          professionalId: professional.id,
          professionalName: professional.name,
          totalHours,
          workedHours,
          idleHours,
          idlePercentage,
          costOfIdleTime
        })
      }

      return analyses.sort((a, b) => b.idlePercentage - a.idlePercentage)
    } catch (error) {
      console.error('Error fetching idle time analysis:', error)
      throw new Error('Erro ao buscar análise de tempo ocioso')
    }
  }

  // Métodos auxiliares
  private static calculateFixedCosts(cashFlowExpenses: any[], payables: any[]): number {
    const fixedCategories = [
      'Aluguel', 'Energia', 'Água', 'Internet', 'Telefone', 'Seguros',
      'Impostos', 'Salários', 'Benefícios', 'Manutenção'
    ]

    const allExpenses = [...(cashFlowExpenses || []), ...(payables || [])]
    
    return allExpenses.reduce((sum, expense) => {
      const category = expense.category || ''
      const isFixed = fixedCategories.some(fixed => 
        category.toLowerCase().includes(fixed.toLowerCase())
      )
      return sum + (isFixed ? (expense.amount || 0) : 0)
    }, 0)
  }

  private static calculateCostPerHour(totalCosts: number, filters: CostCenterFilters): number {
    const startDate = new Date(filters.startDate)
    const endDate = new Date(filters.endDate)
    const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
    const workingDays = Math.floor(daysDiff * 22 / 30) // Aproximação de dias úteis
    const totalHours = workingDays * 8

    return totalHours > 0 ? totalCosts / totalHours : 0
  }

  private static calculateUtilizationRate(filters: CostCenterFilters): number {
    // Implementação simplificada - retorna uma taxa média de 75%
    return 75
  }

  private static calculateProfessionalUtilizationRate(professionalId: string, filters: CostCenterFilters): number {
    // Implementação simplificada - retorna uma taxa baseada em performance aleatória
    return Math.random() * 40 + 60 // Entre 60% e 100%
  }

  private static getExpenseType(category: string): 'fixed' | 'variable' {
    const fixedCategories = [
      'Aluguel', 'Energia', 'Água', 'Internet', 'Telefone', 'Seguros',
      'Impostos', 'Salários', 'Benefícios', 'Manutenção'
    ]
    
    return fixedCategories.some(fixed => 
      category.toLowerCase().includes(fixed.toLowerCase())
    ) ? 'fixed' : 'variable'
  }

  private static getExpenseAllocation(category: string): 'professional' | 'service' | 'general' {
    const professionalCategories = ['Salários', 'Benefícios', 'Comissões']
    const serviceCategories = ['Materiais', 'Produtos', 'Equipamentos']
    
    if (professionalCategories.some(prof => category.toLowerCase().includes(prof.toLowerCase()))) {
      return 'professional'
    }
    
    if (serviceCategories.some(serv => category.toLowerCase().includes(serv.toLowerCase()))) {
      return 'service'
    }
    
    return 'general'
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




