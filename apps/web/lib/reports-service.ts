import { 
  Client, 
  Service, 
  Professional, 
  Appointment, 
  Payment,
  AppointmentStatus,
  PaymentStatus
} from './schemas'
import { SupabaseClientService } from './supabase-client-service'
import { SupabaseServiceService } from './supabase-service-service'
import { SupabaseProfessionalService } from './supabase-professional-service'
import { SupabaseAppointmentService } from './supabase-appointment-service'
import { SupabasePaymentService } from './supabase-payment-service'

// Aliases para compatibilidade
const ClientService = SupabaseClientService
const ServiceService = SupabaseServiceService
const ProfessionalService = SupabaseProfessionalService
const AppointmentService = SupabaseAppointmentService
const PaymentService = SupabasePaymentService

// Tipos para relatórios
export interface KPIData {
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
  total: number
  byStatus: Record<AppointmentStatus, number>
  byProfessional: Array<{
    professionalId: string
    professionalName: string
    count: number
    revenue: number
  }>
  byService: Array<{
    serviceId: string
    serviceName: string
    count: number
    revenue: number
  }>
  byDate: Array<{
    date: string
    count: number
    revenue: number
  }>
}

export interface FinancialReport {
  totalRevenue: number
  totalPending: number
  totalPaid: number
  totalCancelled: number
  byPaymentMethod: Array<{
    method: string
    count: number
    amount: number
  }>
  byDate: Array<{
    date: string
    revenue: number
    pending: number
    paid: number
  }>
}

export interface ProfessionalReport {
  professionalId: string
  professionalName: string
  totalAppointments: number
  completedAppointments: number
  cancelledAppointments: number
  totalRevenue: number
  averageRating: number
  mostPopularService: string
  busiestDay: string
}

export interface ClientReport {
  clientId: string
  clientName: string
  totalAppointments: number
  totalSpent: number
  lastVisit: string
  favoriteService: string
  favoriteProfessional: string
  averageAppointmentValue: number
}

// Função auxiliar para calcular datas
function getDateRange(days: number): { start: Date; end: Date } {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - days)
  return { start, end }
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

function isDateInRange(dateStr: string, start: Date, end: Date): boolean {
  const date = new Date(dateStr)
  return date >= start && date <= end
}

// Serviço de Relatórios
export class ReportsService {
  // KPIs Gerais
  static async getKPIs(days: number = 30): Promise<KPIData> {
    const { start, end } = getDateRange(days)
    
    // Buscar todos os dados
    const clients = await ClientService.getAllClients()
    const services = await ServiceService.getAllServices()
    const professionals = await ProfessionalService.getAllProfessionals()
    const appointments = await AppointmentService.getAllAppointments()
    const payments = await PaymentService.getAllPayments()
    
    // Filtrar dados do período
    const periodAppointments = appointments.filter(apt => 
      isDateInRange(apt.date, start, end)
    )
    
    const periodPayments = payments.filter(payment => {
      const appointment = appointments.find(apt => apt.id === payment.appointmentId)
      return appointment && isDateInRange(appointment.date, start, end)
    })
    
    // Calcular KPIs
    const totalRevenue = periodPayments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0)
    
    const completedAppointments = periodAppointments.filter(apt => apt.status === 'completed').length
    const appointmentCompletionRate = periodAppointments.length > 0 
      ? (completedAppointments / periodAppointments.length) * 100 
      : 0
    
    const averageAppointmentValue = periodAppointments.length > 0 
      ? totalRevenue / completedAppointments 
      : 0
    
    // Calcular retenção de clientes (clientes com mais de 1 agendamento)
    const clientAppointmentCounts = periodAppointments.reduce((acc, apt) => {
      acc[apt.clientId] = (acc[apt.clientId] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const returningClients = Object.values(clientAppointmentCounts).filter(count => count > 1).length
    const clientRetentionRate = Object.keys(clientAppointmentCounts).length > 0 
      ? (returningClients / Object.keys(clientAppointmentCounts).length) * 100 
      : 0
    
    return {
      totalClients: clients.length,
      totalServices: services.filter(s => s.isActive).length,
      totalProfessionals: professionals.filter(p => p.isActive).length,
      totalAppointments: periodAppointments.length,
      totalRevenue,
      averageAppointmentValue,
      appointmentCompletionRate,
      clientRetentionRate
    }
  }

  // Relatório de Agendamentos
  static async getAppointmentReport(days: number = 30): Promise<AppointmentReport> {
    const { start, end } = getDateRange(days)
    
    const appointments = await SupabaseAppointmentService.getAllAppointments()
    const professionals = await SupabaseProfessionalService.getAllProfessionals()
    const services = await SupabaseServiceService.getAllServices()
    const payments = await SupabasePaymentService.getAllPayments()
    
    const periodAppointments = appointments.filter(apt => 
      isDateInRange(apt.date, start, end)
    )
    
    // Agrupar por status
    const byStatus = periodAppointments.reduce((acc, apt) => {
      acc[apt.status] = (acc[apt.status] || 0) + 1
      return acc
    }, {} as Record<AppointmentStatus, number>)
    
    // Agrupar por profissional
    const byProfessional = professionals.map(prof => {
      const profAppointments = periodAppointments.filter(apt => apt.professionalId === prof.id)
      const revenue = profAppointments.reduce((sum, apt) => {
        const payment = payments.find(p => p.appointmentId === apt.id && p.status === 'paid')
        return sum + (payment?.amount || 0)
      }, 0)
      
      return {
        professionalId: prof.id!,
        professionalName: prof.name,
        count: profAppointments.length,
        revenue
      }
    }).filter(p => p.count > 0)
    
    // Agrupar por serviço
    const byService = services.map(service => {
      const serviceAppointments = periodAppointments.filter(apt => apt.serviceId === service.id)
      const revenue = serviceAppointments.reduce((sum, apt) => {
        const payment = payments.find(p => p.appointmentId === apt.id && p.status === 'paid')
        return sum + (payment?.amount || 0)
      }, 0)
      
      return {
        serviceId: service.id!,
        serviceName: service.name,
        count: serviceAppointments.length,
        revenue
      }
    }).filter(s => s.count > 0)
    
    // Agrupar por data
    const byDate = periodAppointments.reduce((acc, apt) => {
      const date = apt.date
      if (!acc.find(d => d.date === date)) {
        const dateAppointments = periodAppointments.filter(a => a.date === date)
        const revenue = dateAppointments.reduce((sum, a) => {
          const payment = payments.find(p => p.appointmentId === a.id && p.status === 'paid')
          return sum + (payment?.amount || 0)
        }, 0)
        
        acc.push({
          date,
          count: dateAppointments.length,
          revenue
        })
      }
      return acc
    }, [] as Array<{ date: string; count: number; revenue: number }>)
    
    return {
      total: periodAppointments.length,
      byStatus,
      byProfessional,
      byService,
      byDate: byDate.sort((a, b) => a.date.localeCompare(b.date))
    }
  }

  // Relatório Financeiro
  static async getFinancialReport(days: number = 30): Promise<FinancialReport> {
    const { start, end } = getDateRange(days)
    
    const appointments = await SupabaseAppointmentService.getAllAppointments()
    const payments = await SupabasePaymentService.getAllPayments()
    
    const periodAppointments = appointments.filter(apt => 
      isDateInRange(apt.date, start, end)
    )
    
    const periodPayments = payments.filter(payment => {
      const appointment = appointments.find(apt => apt.id === payment.appointmentId)
      return appointment && isDateInRange(appointment.date, start, end)
    })
    
    const totalRevenue = periodPayments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0)
    
    const totalPending = periodPayments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0)
    
    const totalPaid = periodPayments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0)
    
    const totalCancelled = periodPayments
      .filter(p => p.status === 'cancelled')
      .reduce((sum, p) => sum + p.amount, 0)
    
    // Agrupar por método de pagamento
    const byPaymentMethod = periodPayments.reduce((acc, payment) => {
      const existing = acc.find(p => p.method === payment.paymentMethod)
      if (existing) {
        existing.count++
        existing.amount += payment.amount
      } else {
        acc.push({
          method: payment.paymentMethod,
          count: 1,
          amount: payment.amount
        })
      }
      return acc
    }, [] as Array<{ method: string; count: number; amount: number }>)
    
    // Agrupar por data
    const byDate = periodAppointments.reduce((acc, apt) => {
      const date = apt.date
      if (!acc.find(d => d.date === date)) {
        const datePayments = periodPayments.filter(p => {
          const appointment = appointments.find(a => a.id === p.appointmentId)
          return appointment?.date === date
        })
        
        const revenue = datePayments
          .filter(p => p.status === 'paid')
          .reduce((sum, p) => sum + p.amount, 0)
        
        const pending = datePayments
          .filter(p => p.status === 'pending')
          .reduce((sum, p) => sum + p.amount, 0)
        
        const paid = datePayments
          .filter(p => p.status === 'paid')
          .reduce((sum, p) => sum + p.amount, 0)
        
        acc.push({ date, revenue, pending, paid })
      }
      return acc
    }, [] as Array<{ date: string; revenue: number; pending: number; paid: number }>)
    
    return {
      totalRevenue,
      totalPending,
      totalPaid,
      totalCancelled,
      byPaymentMethod,
      byDate: byDate.sort((a, b) => a.date.localeCompare(b.date))
    }
  }

  // Relatório por Profissional
  static async getProfessionalReport(professionalId: string, days: number = 30): Promise<ProfessionalReport> {
    const { start, end } = getDateRange(days)
    
    const professional = await SupabaseProfessionalService.getProfessionalById(professionalId)
    if (!professional) {
      throw new Error('Profissional não encontrado')
    }
    
    const appointments = await SupabaseAppointmentService.getAllAppointments()
    const services = await SupabaseServiceService.getAllServices()
    const payments = await SupabasePaymentService.getAllPayments()
    
    const professionalAppointments = appointments.filter(apt => 
      apt.professionalId === professionalId && isDateInRange(apt.date, start, end)
    )
    
    const completedAppointments = professionalAppointments.filter(apt => apt.status === 'completed').length
    const cancelledAppointments = professionalAppointments.filter(apt => apt.status === 'cancelled').length
    
    const totalRevenue = professionalAppointments.reduce((sum, apt) => {
      const payment = payments.find(p => p.appointmentId === apt.id && p.status === 'paid')
      return sum + (payment?.amount || 0)
    }, 0)
    
    // Serviço mais popular
    const serviceCounts = professionalAppointments.reduce((acc, apt) => {
      acc[apt.serviceId] = (acc[apt.serviceId] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const mostPopularServiceId = Object.entries(serviceCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0]
    
    const mostPopularService = mostPopularServiceId 
      ? services.find(s => s.id === mostPopularServiceId)?.name || 'N/A'
      : 'N/A'
    
    // Dia mais movimentado
    const dayCounts = professionalAppointments.reduce((acc, apt) => {
      const day = new Date(apt.date).toLocaleDateString('pt-BR', { weekday: 'long' })
      acc[day] = (acc[day] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const busiestDay = Object.entries(dayCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'
    
    return {
      professionalId: professional.id!,
      professionalName: professional.name,
      totalAppointments: professionalAppointments.length,
      completedAppointments,
      cancelledAppointments,
      totalRevenue,
      averageRating: 4.5, // Mock - seria calculado com sistema de avaliações
      mostPopularService,
      busiestDay
    }
  }

  // Relatório por Cliente
  static async getClientReport(clientId: string): Promise<ClientReport> {
    const client = await SupabaseClientService.getClientById(clientId)
    if (!client) {
      throw new Error('Cliente não encontrado')
    }
    
    const appointments = await SupabaseAppointmentService.getAllAppointments()
    const services = await SupabaseServiceService.getAllServices()
    const professionals = await SupabaseProfessionalService.getAllProfessionals()
    const payments = await SupabasePaymentService.getAllPayments()
    
    const clientAppointments = appointments.filter(apt => apt.clientId === clientId)
    const totalSpent = clientAppointments.reduce((sum, apt) => {
      const payment = payments.find(p => p.appointmentId === apt.id && p.status === 'paid')
      return sum + (payment?.amount || 0)
    }, 0)
    
    const lastVisit = clientAppointments.length > 0 
      ? clientAppointments.sort((a, b) => b.date.localeCompare(a.date))[0].date
      : 'Nunca'
    
    // Serviço favorito
    const serviceCounts = clientAppointments.reduce((acc, apt) => {
      acc[apt.serviceId] = (acc[apt.serviceId] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const favoriteServiceId = Object.entries(serviceCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0]
    
    const favoriteService = favoriteServiceId 
      ? services.find(s => s.id === favoriteServiceId)?.name || 'N/A'
      : 'N/A'
    
    // Profissional favorito
    const professionalCounts = clientAppointments.reduce((acc, apt) => {
      acc[apt.professionalId] = (acc[apt.professionalId] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const favoriteProfessionalId = Object.entries(professionalCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0]
    
    const favoriteProfessional = favoriteProfessionalId 
      ? professionals.find(p => p.id === favoriteProfessionalId)?.name || 'N/A'
      : 'N/A'
    
    const averageAppointmentValue = clientAppointments.length > 0 
      ? totalSpent / clientAppointments.length 
      : 0
    
    return {
      clientId: client.id!,
      clientName: client.name,
      totalAppointments: clientAppointments.length,
      totalSpent,
      lastVisit,
      favoriteService,
      favoriteProfessional,
      averageAppointmentValue
    }
  }

  // Exportar relatório
  static async exportReport(reportData: any, filename: string): Promise<void> {
    const dataStr = JSON.stringify(reportData, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
}



