import { supabase } from './supabase'

export interface KPIs {
  totalClients: number
  totalServices: number
  totalProfessionals: number
  totalAppointments: number
  totalRevenue: number
  averageAppointmentValue: number
  appointmentCompletionRate: number
  clientRetentionRate: number
}

export interface AppointmentReport {
  date: string
  total: number
  confirmed: number
  completed: number
  cancelled: number
  noShow: number
}

export interface FinancialReport {
  date: string
  totalRevenue: number
  paidRevenue: number
  pendingRevenue: number
  paymentMethods: Record<string, number>
}

export interface ProfessionalReport {
  professionalId: string
  professionalName: string
  totalAppointments: number
  completedAppointments: number
  totalRevenue: number
  averageRating: number
}

export interface ClientReport {
  clientId: string
  clientName: string
  totalAppointments: number
  totalSpent: number
  lastVisit: string
  favoriteService: string
}

export class SupabaseReportsService {
  static async getKPIs(): Promise<KPIs> {
    try {
      // Otimizar queries para buscar apenas dados necessários
      const [clientsResult, servicesResult, professionalsResult, appointmentsResult, paymentsResult] = await Promise.all([
        supabase.from('clients').select('id').eq('is_active', true),
        supabase.from('services').select('id').eq('is_active', true),
        supabase.from('professionals').select('id').eq('is_active', true),
        supabase.from('appointments').select('id, status, client_id'),
        supabase.from('payments').select('amount').eq('status', 'paid')
      ])

      const totalClients = clientsResult.data?.length || 0
      const totalServices = servicesResult.data?.length || 0
      const totalProfessionals = professionalsResult.data?.length || 0
      const totalAppointments = appointmentsResult.data?.length || 0
      const totalRevenue = paymentsResult.data?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0
      const averageAppointmentValue = totalAppointments > 0 ? totalRevenue / totalAppointments : 0

      // Calcular taxa de conclusão (completed / total)
      const completedAppointments = appointmentsResult.data?.filter(apt => apt.status === 'completed').length || 0
      const appointmentCompletionRate = totalAppointments > 0 ? (completedAppointments / totalAppointments) * 100 : 0

      // Taxa de retenção de clientes (clientes com mais de 1 agendamento)
      const clientAppointmentCounts = appointmentsResult.data?.reduce((acc, apt) => {
        acc[apt.client_id] = (acc[apt.client_id] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}
      
      const returningClients = Object.values(clientAppointmentCounts).filter(count => count > 1).length
      const clientRetentionRate = totalClients > 0 ? (returningClients / totalClients) * 100 : 0

      return {
        totalClients,
        totalServices,
        totalProfessionals,
        totalAppointments,
        totalRevenue,
        averageAppointmentValue,
        appointmentCompletionRate,
        clientRetentionRate
      }
    } catch (error) {
      console.error('Error fetching KPIs:', error)
      throw error
    }
  }

  static async getAppointmentReports(startDate: string, endDate: string): Promise<AppointmentReport[]> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('date, status')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date')

      if (error) throw error

      // Agrupar por data
      const reports: Record<string, AppointmentReport> = {}
      
      data?.forEach(appointment => {
        const date = appointment.date
        if (!reports[date]) {
          reports[date] = {
            date,
            total: 0,
            confirmed: 0,
            completed: 0,
            cancelled: 0,
            noShow: 0
          }
        }
        
        reports[date].total++
        reports[date][appointment.status as keyof AppointmentReport]++
      })

      return Object.values(reports)
    } catch (error) {
      console.error('Error fetching appointment reports:', error)
      throw error
    }
  }

  static async getFinancialReports(startDate: string, endDate: string): Promise<FinancialReport[]> {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          amount,
          status,
          payment_method,
          appointment:appointments(date)
        `)
        .gte('appointment.date', startDate)
        .lte('appointment.date', endDate)

      if (error) throw error

      // Agrupar por data
      const reports: Record<string, FinancialReport> = {}
      
      data?.forEach(payment => {
        const date = (payment as any).appointment?.date
        if (!date) return
        
        if (!reports[date]) {
          reports[date] = {
            date,
            totalRevenue: 0,
            paidRevenue: 0,
            pendingRevenue: 0,
            paymentMethods: {}
          }
        }
        
        const amount = Number(payment.amount)
        reports[date].totalRevenue += amount
        
        if (payment.status === 'paid') {
          reports[date].paidRevenue += amount
        } else {
          reports[date].pendingRevenue += amount
        }
        
        const method = payment.payment_method
        reports[date].paymentMethods[method] = (reports[date].paymentMethods[method] || 0) + amount
      })

      return Object.values(reports)
    } catch (error) {
      console.error('Error fetching financial reports:', error)
      throw error
    }
  }

  static async getProfessionalReports(startDate: string, endDate: string): Promise<ProfessionalReport[]> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          professional_id,
          status,
          professional:professionals(name)
        `)
        .gte('date', startDate)
        .lte('date', endDate)

      if (error) throw error

      // Agrupar por profissional
      const reports: Record<string, ProfessionalReport> = {}
      
      data?.forEach(appointment => {
        const professionalId = appointment.professional_id
        if (!reports[professionalId]) {
          reports[professionalId] = {
            professionalId,
            professionalName: (appointment.professional as any)?.name || 'Desconhecido',
            totalAppointments: 0,
            completedAppointments: 0,
            totalRevenue: 0,
            averageRating: 0
          }
        }
        
        reports[professionalId].totalAppointments++
        if (appointment.status === 'completed') {
          reports[professionalId].completedAppointments++
        }
      })

      return Object.values(reports)
    } catch (error) {
      console.error('Error fetching professional reports:', error)
      throw error
    }
  }

  static async getClientReports(startDate: string, endDate: string): Promise<ClientReport[]> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          client_id,
          date,
          client:clients(name),
          service:services(name),
          payments(amount)
        `)
        .gte('date', startDate)
        .lte('date', endDate)

      if (error) throw error

      // Agrupar por cliente
      const reports: Record<string, ClientReport> = {}
      
      data?.forEach(appointment => {
        const clientId = appointment.client_id
        if (!reports[clientId]) {
          reports[clientId] = {
            clientId,
            clientName: (appointment.client as any)?.name || 'Desconhecido',
            totalAppointments: 0,
            totalSpent: 0,
            lastVisit: '',
            favoriteService: ''
          }
        }
        
        reports[clientId].totalAppointments++
        reports[clientId].totalSpent += appointment.payments?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0
        
        if (appointment.date > reports[clientId].lastVisit) {
          reports[clientId].lastVisit = appointment.date
        }
      })

      return Object.values(reports)
    } catch (error) {
      console.error('Error fetching client reports:', error)
      throw error
    }
  }

  static async exportReportData(reportType: string, startDate: string, endDate: string): Promise<string> {
    try {
      let data: any = {}
      
      switch (reportType) {
        case 'kpis':
          data = await this.getKPIs()
          break
        case 'appointments':
          data = await this.getAppointmentReports(startDate, endDate)
          break
        case 'financial':
          data = await this.getFinancialReports(startDate, endDate)
          break
        case 'professionals':
          data = await this.getProfessionalReports(startDate, endDate)
          break
        case 'clients':
          data = await this.getClientReports(startDate, endDate)
          break
        default:
          throw new Error('Tipo de relatório inválido')
      }
      
      return JSON.stringify(data, null, 2)
    } catch (error) {
      console.error('Error exporting report data:', error)
      throw error
    }
  }
}
