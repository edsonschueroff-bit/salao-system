import { supabase } from '@/lib/supabase'

export interface CommissionSummary {
  totalCommissions: number
  totalSalaries: number
  totalBenefits: number
  totalPayroll: number
  averageCommission: number
  commissionRate: number
  professionalsCount: number
  activeProfessionals: number
}

export interface ProfessionalCommission {
  professionalId: string
  professionalName: string
  baseSalary: number
  commissionRate: number
  totalRevenue: number
  commissionAmount: number
  benefits: number
  totalPay: number
  appointmentsCount: number
  averageRevenuePerAppointment: number
  performance: 'high' | 'medium' | 'low'
  targetAchievement: number
  bonusEligible: boolean
}

export interface CommissionBreakdown {
  professionalId: string
  professionalName: string
  serviceId: string
  serviceName: string
  appointmentDate: string
  revenue: number
  commissionRate: number
  commissionAmount: number
  category: string
}

export interface PayrollItem {
  professionalId: string
  professionalName: string
  baseSalary: number
  commissionAmount: number
  benefits: number
  deductions: number
  netSalary: number
  paymentDate: string
  status: 'pending' | 'paid' | 'cancelled'
  paymentMethod: string
}

export interface SalesTarget {
  professionalId: string
  professionalName: string
  targetAmount: number
  achievedAmount: number
  achievementPercentage: number
  targetPeriod: string
  bonusAmount: number
  status: 'on_track' | 'behind' | 'ahead' | 'completed'
}

export interface CommissionTrend {
  period: string
  totalCommissions: number
  totalRevenue: number
  commissionRate: number
  professionalsCount: number
  averageCommission: number
}

export interface BenefitBreakdown {
  professionalId: string
  professionalName: string
  benefitType: string
  amount: number
  percentage: number
  description: string
}

export interface CommissionFilters {
  startDate: string
  endDate: string
  professionalId?: string
  serviceId?: string
  status?: 'pending' | 'paid' | 'all'
  targetPeriod?: string
}

export class SupabaseCommissionService {
  static async getCommissionSummary(filters: CommissionFilters): Promise<CommissionSummary> {
    try {
      // Buscar profissionais
      const { data: professionals } = await supabase
        .from('users')
        .select('id, role')
        .eq('role', 'professional')

      const professionalsCount = professionals?.length || 0
      const activeProfessionals = professionalsCount // Assumindo todos ativos

      // Buscar agendamentos e pagamentos do período
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          professional_id,
          service:services_new(price, category),
          payment:payments(amount, status)
        `)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      // Calcular receita total e comissões
      const totalRevenue = appointments?.reduce((sum, app) => {
        if (app.payment && app.payment.status === 'paid') {
          return sum + (app.payment.amount || 0)
        }
        return sum
      }, 0) || 0

      // Calcular comissões (assumindo 20% de comissão média)
      const commissionRate = 0.20
      const totalCommissions = totalRevenue * commissionRate

      // Calcular salários base (assumindo R$ 3.000 por profissional)
      const baseSalaryPerProfessional = 3000
      const totalSalaries = professionalsCount * baseSalaryPerProfessional

      // Calcular benefícios (assumindo 30% do salário base)
      const benefitsRate = 0.30
      const totalBenefits = totalSalaries * benefitsRate

      // Calcular folha total
      const totalPayroll = totalSalaries + totalCommissions + totalBenefits

      // Calcular comissão média
      const averageCommission = activeProfessionals > 0 ? totalCommissions / activeProfessionals : 0

      return {
        totalCommissions,
        totalSalaries,
        totalBenefits,
        totalPayroll,
        averageCommission,
        commissionRate: commissionRate * 100,
        professionalsCount,
        activeProfessionals
      }
    } catch (error) {
      console.error('Error fetching commission summary:', error)
      throw new Error('Erro ao buscar resumo de comissões')
    }
  }

  static async getProfessionalCommissions(filters: CommissionFilters): Promise<ProfessionalCommission[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const commissions: ProfessionalCommission[] = []

      for (const professional of professionals || []) {
        // Buscar agendamentos do profissional
        const { data: appointments } = await supabase
          .from('appointments')
          .select(`
            id,
            service:services_new(price, category),
            payment:payments(amount, status)
          `)
          .eq('professional_id', professional.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular receita total
        const totalRevenue = appointments?.reduce((sum, app) => {
          if (app.payment && app.payment.status === 'paid') {
            return sum + (app.payment.amount || 0)
          }
          return sum
        }, 0) || 0

        const appointmentsCount = appointments?.length || 0
        const averageRevenuePerAppointment = appointmentsCount > 0 ? totalRevenue / appointmentsCount : 0

        // Configurações de remuneração (personalizáveis por profissional)
        const baseSalary = 3000 // Salário base
        const commissionRate = this.getProfessionalCommissionRate(professional.id) // Taxa personalizada
        const commissionAmount = totalRevenue * commissionRate
        const benefits = baseSalary * 0.30 // 30% de benefícios
        const totalPay = baseSalary + commissionAmount + benefits

        // Calcular performance
        const performance = this.calculatePerformance(totalRevenue, appointmentsCount)
        const targetAchievement = this.calculateTargetAchievement(totalRevenue, professional.id)
        const bonusEligible = targetAchievement >= 100

        commissions.push({
          professionalId: professional.id,
          professionalName: professional.name,
          baseSalary,
          commissionRate: commissionRate * 100,
          totalRevenue,
          commissionAmount,
          benefits,
          totalPay,
          appointmentsCount,
          averageRevenuePerAppointment,
          performance,
          targetAchievement,
          bonusEligible
        })
      }

      return commissions.sort((a, b) => b.totalPay - a.totalPay)
    } catch (error) {
      console.error('Error fetching professional commissions:', error)
      throw new Error('Erro ao buscar comissões por profissional')
    }
  }

  static async getCommissionBreakdown(filters: CommissionFilters): Promise<CommissionBreakdown[]> {
    try {
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          date,
          professional_id,
          professional:users(name),
          service_id,
          service:services_new(name, category, price),
          payment:payments(amount, status)
        `)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const breakdown: CommissionBreakdown[] = []

      appointments?.forEach(appointment => {
        if (appointment.payment && appointment.payment.status === 'paid') {
          const revenue = appointment.payment.amount || 0
          const commissionRate = this.getProfessionalCommissionRate(appointment.professional_id)
          const commissionAmount = revenue * commissionRate

          breakdown.push({
            professionalId: appointment.professional_id,
            professionalName: appointment.professional?.name || 'Profissional não identificado',
            serviceId: appointment.service_id,
            serviceName: appointment.service?.name || 'Serviço não identificado',
            appointmentDate: appointment.date,
            revenue,
            commissionRate: commissionRate * 100,
            commissionAmount,
            category: appointment.service?.category || 'Outros'
          })
        }
      })

      return breakdown.sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime())
    } catch (error) {
      console.error('Error fetching commission breakdown:', error)
      throw new Error('Erro ao buscar detalhamento de comissões')
    }
  }

  static async getPayrollItems(filters: CommissionFilters): Promise<PayrollItem[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const payrollItems: PayrollItem[] = []

      for (const professional of professionals || []) {
        // Buscar agendamentos do profissional
        const { data: appointments } = await supabase
          .from('appointments')
          .select(`
            id,
            payment:payments(amount, status)
          `)
          .eq('professional_id', professional.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular comissões
        const totalRevenue = appointments?.reduce((sum, app) => {
          if (app.payment && app.payment.status === 'paid') {
            return sum + (app.payment.amount || 0)
          }
          return sum
        }, 0) || 0

        const commissionRate = this.getProfessionalCommissionRate(professional.id)
        const commissionAmount = totalRevenue * commissionRate

        // Calcular remuneração
        const baseSalary = 3000
        const benefits = baseSalary * 0.30
        const deductions = baseSalary * 0.11 // INSS + IRRF (estimativa)
        const netSalary = baseSalary + commissionAmount + benefits - deductions

        // Determinar status de pagamento
        const paymentDate = new Date().toISOString().split('T')[0]
        const status: 'pending' | 'paid' | 'cancelled' = 'pending'
        const paymentMethod = 'Transferência Bancária'

        payrollItems.push({
          professionalId: professional.id,
          professionalName: professional.name,
          baseSalary,
          commissionAmount,
          benefits,
          deductions,
          netSalary,
          paymentDate,
          status,
          paymentMethod
        })
      }

      return payrollItems.sort((a, b) => b.netSalary - a.netSalary)
    } catch (error) {
      console.error('Error fetching payroll items:', error)
      throw new Error('Erro ao buscar itens da folha de pagamento')
    }
  }

  static async getSalesTargets(filters: CommissionFilters): Promise<SalesTarget[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const targets: SalesTarget[] = []

      for (const professional of professionals || []) {
        // Buscar agendamentos do profissional
        const { data: appointments } = await supabase
          .from('appointments')
          .select(`
            id,
            payment:payments(amount, status)
          `)
          .eq('professional_id', professional.id)
          .gte('date', filters.startDate)
          .lte('date', filters.endDate)

        // Calcular receita alcançada
        const achievedAmount = appointments?.reduce((sum, app) => {
          if (app.payment && app.payment.status === 'paid') {
            return sum + (app.payment.amount || 0)
          }
          return sum
        }, 0) || 0

        // Definir meta (personalizável por profissional)
        const targetAmount = this.getProfessionalTarget(professional.id)
        const achievementPercentage = targetAmount > 0 ? (achievedAmount / targetAmount) * 100 : 0

        // Calcular bônus (5% da meta se atingir 100%)
        const bonusAmount = achievementPercentage >= 100 ? targetAmount * 0.05 : 0

        // Determinar status
        let status: 'on_track' | 'behind' | 'ahead' | 'completed' = 'on_track'
        if (achievementPercentage >= 100) status = 'completed'
        else if (achievementPercentage >= 80) status = 'on_track'
        else if (achievementPercentage >= 60) status = 'ahead'
        else status = 'behind'

        const targetPeriod = `${filters.startDate} a ${filters.endDate}`

        targets.push({
          professionalId: professional.id,
          professionalName: professional.name,
          targetAmount,
          achievedAmount,
          achievementPercentage,
          targetPeriod,
          bonusAmount,
          status
        })
      }

      return targets.sort((a, b) => b.achievementPercentage - a.achievementPercentage)
    } catch (error) {
      console.error('Error fetching sales targets:', error)
      throw new Error('Erro ao buscar metas de vendas')
    }
  }

  static async getCommissionTrends(filters: CommissionFilters, groupBy: 'day' | 'week' | 'month' = 'month'): Promise<CommissionTrend[]> {
    try {
      const { data: appointments } = await supabase
        .from('appointments')
        .select(`
          id,
          date,
          professional_id,
          payment:payments(amount, status)
        `)
        .gte('date', filters.startDate)
        .lte('date', filters.endDate)

      const trendMap = new Map<string, {
        totalCommissions: number
        totalRevenue: number
        professionalsCount: number
      }>()

      // Processar agendamentos por período
      appointments?.forEach(appointment => {
        if (appointment.payment && appointment.payment.status === 'paid') {
          const date = new Date(appointment.date)
          const period = this.formatPeriod(date, groupBy)
          const revenue = appointment.payment.amount || 0
          const commissionRate = this.getProfessionalCommissionRate(appointment.professional_id)
          const commission = revenue * commissionRate

          const current = trendMap.get(period) || {
            totalCommissions: 0,
            totalRevenue: 0,
            professionalsCount: 0
          }

          trendMap.set(period, {
            totalCommissions: current.totalCommissions + commission,
            totalRevenue: current.totalRevenue + revenue,
            professionalsCount: current.professionalsCount + 1
          })
        }
      })

      return Array.from(trendMap.entries())
        .map(([period, data]) => {
          const commissionRate = data.totalRevenue > 0 ? (data.totalCommissions / data.totalRevenue) * 100 : 0
          const averageCommission = data.professionalsCount > 0 ? data.totalCommissions / data.professionalsCount : 0

          return {
            period,
            totalCommissions: data.totalCommissions,
            totalRevenue: data.totalRevenue,
            commissionRate,
            professionalsCount: data.professionalsCount,
            averageCommission
          }
        })
        .sort((a, b) => a.period.localeCompare(b.period))
    } catch (error) {
      console.error('Error fetching commission trends:', error)
      throw new Error('Erro ao buscar tendências de comissões')
    }
  }

  static async getBenefitBreakdown(filters: CommissionFilters): Promise<BenefitBreakdown[]> {
    try {
      const { data: professionals } = await supabase
        .from('users')
        .select('id, name, role')
        .eq('role', 'professional')

      const benefits: BenefitBreakdown[] = []

      for (const professional of professionals || []) {
        const baseSalary = 3000

        // Benefícios padrão (personalizáveis)
        const benefitTypes = [
          { type: 'Vale Refeição', percentage: 0.10, description: 'Vale refeição diário' },
          { type: 'Vale Transporte', percentage: 0.06, description: 'Vale transporte mensal' },
          { type: 'Plano de Saúde', percentage: 0.08, description: 'Plano de saúde empresarial' },
          { type: 'Plano Odontológico', percentage: 0.03, description: 'Plano odontológico' },
          { type: 'Gympass', percentage: 0.03, description: 'Assinatura Gympass' }
        ]

        benefitTypes.forEach(benefit => {
          const amount = baseSalary * benefit.percentage
          benefits.push({
            professionalId: professional.id,
            professionalName: professional.name,
            benefitType: benefit.type,
            amount,
            percentage: benefit.percentage * 100,
            description: benefit.description
          })
        })
      }

      return benefits.sort((a, b) => b.amount - a.amount)
    } catch (error) {
      console.error('Error fetching benefit breakdown:', error)
      throw new Error('Erro ao buscar detalhamento de benefícios')
    }
  }

  // Métodos auxiliares
  private static getProfessionalCommissionRate(professionalId: string): number {
    // Taxas personalizadas por profissional (pode ser expandido para buscar do banco)
    const commissionRates: { [key: string]: number } = {
      // Exemplo: taxas diferentes por profissional
      // 'prof-1': 0.25, // 25%
      // 'prof-2': 0.20, // 20%
    }

    return commissionRates[professionalId] || 0.20 // Taxa padrão de 20%
  }

  private static getProfessionalTarget(professionalId: string): number {
    // Metas personalizadas por profissional (pode ser expandido para buscar do banco)
    const targets: { [key: string]: number } = {
      // Exemplo: metas diferentes por profissional
      // 'prof-1': 15000, // R$ 15.000
      // 'prof-2': 12000, // R$ 12.000
    }

    return targets[professionalId] || 10000 // Meta padrão de R$ 10.000
  }

  private static calculatePerformance(revenue: number, appointmentsCount: number): 'high' | 'medium' | 'low' {
    const averageRevenue = appointmentsCount > 0 ? revenue / appointmentsCount : 0
    
    if (averageRevenue > 200) return 'high'
    if (averageRevenue > 100) return 'medium'
    return 'low'
  }

  private static calculateTargetAchievement(revenue: number, professionalId: string): number {
    const target = this.getProfessionalTarget(professionalId)
    return target > 0 ? (revenue / target) * 100 : 0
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



