import { supabase } from '@/lib/supabase'

export interface ExecutiveDashboardStats {
  // Clientes
  totalClients: number
  newClientsThisMonth: number
  activeClients: number
  
  // Serviços
  totalServices: number
  activeServices: number
  averageServicePrice: number
  
  // Profissionais
  totalProfessionals: number
  activeProfessionals: number
  
  // Agenda
  totalAppointments: number
  appointmentsToday: number
  appointmentsThisWeek: number
  completedAppointments: number
  cancelledAppointments: number
  
  // Financeiro
  totalRevenue: number
  revenueThisMonth: number
  revenueToday: number
  pendingPayments: number
  totalExpenses: number
  netCashFlow: number
  
  // Contas a Pagar/Receber
  totalPayables: number
  overduePayables: number
  totalReceivables: number
  overdueReceivables: number
  
  // Fluxo de Caixa
  cashFlowIncome: number
  cashFlowExpense: number
  cashFlowNet: number
}

export interface DailyActivity {
  date: string
  appointments: number
  revenue: number
  newClients: number
  completedServices: number
}

export interface TopMetrics {
  topServices: Array<{
    name: string
    count: number
    revenue: number
  }>
  topProfessionals: Array<{
    name: string
    appointments: number
    revenue: number
  }>
  topClients: Array<{
    name: string
    appointments: number
    totalSpent: number
  }>
}

export interface Alert {
  id: string
  type: 'warning' | 'error' | 'info' | 'success'
  title: string
  message: string
  priority: 'high' | 'medium' | 'low'
  createdAt: string
}

export class SupabaseExecutiveDashboardService {
  static async getDashboardStats(): Promise<ExecutiveDashboardStats> {
    try {
      // Buscar dados de clientes (usando users_new com role 'client')
      const { data: clients } = await supabase
        .from('users_new')
        .select('id, created_at, role')
        .eq('role', 'client')

      const totalClients = clients?.length || 0
      const thisMonth = new Date().getMonth()
      const thisYear = new Date().getFullYear()
      
      const newClientsThisMonth = clients?.filter(client => {
        const clientDate = new Date(client.created_at)
        return clientDate.getMonth() === thisMonth && clientDate.getFullYear() === thisYear
      }).length || 0

      // Buscar dados de serviços (usando services_new)
      const { data: services } = await supabase
        .from('services_new')
        .select('id, price, is_active')

      const totalServices = services?.length || 0
      const activeServices = services?.filter(s => s.is_active).length || 0
      const averageServicePrice = services?.length 
        ? services.reduce((sum, s) => sum + (s.price || 0), 0) / services.length 
        : 0

      // Buscar dados de profissionais (usando users_new com role 'professional')
      const { data: professionals } = await supabase
        .from('users_new')
        .select('id, is_active, role')
        .eq('role', 'professional')

      const totalProfessionals = professionals?.length || 0
      const activeProfessionals = professionals?.filter(p => p.is_active).length || 0

      // Buscar dados de agendamentos (usando appointments_new)
      const { data: appointments } = await supabase
        .from('appointments_new')
        .select('id, date, status, created_at, price')

      const totalAppointments = appointments?.length || 0
      const today = new Date().toISOString().split('T')[0]
      const appointmentsToday = appointments?.filter(a => a.date === today).length || 0
      
      const thisWeekStart = new Date()
      thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay())
      const thisWeekEnd = new Date(thisWeekStart)
      thisWeekEnd.setDate(thisWeekEnd.getDate() + 6)
      
      const appointmentsThisWeek = appointments?.filter(a => {
        const appDate = new Date(a.date)
        return appDate >= thisWeekStart && appDate <= thisWeekEnd
      }).length || 0

      const completedAppointments = appointments?.filter(a => a.status === 'completed').length || 0
      const cancelledAppointments = appointments?.filter(a => a.status === 'cancelled').length || 0

      // Buscar dados financeiros (usando payments_new)
      const { data: payments } = await supabase
        .from('payments_new')
        .select('amount, status, created_at')

      const totalRevenue = payments?.filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      const revenueThisMonth = payments?.filter(p => {
        const paymentDate = new Date(p.created_at)
        return p.status === 'completed' && 
               paymentDate.getMonth() === thisMonth && 
               paymentDate.getFullYear() === thisYear
      }).reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      const revenueToday = payments?.filter(p => {
        const paymentDate = new Date(p.created_at)
        return p.status === 'completed' && paymentDate.toISOString().split('T')[0] === today
      }).reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      const pendingPayments = payments?.filter(p => p.status === 'pending')
        .reduce((sum, p) => sum + (p.amount || 0), 0) || 0

      // Calcular receita baseada nos agendamentos completados
      const completedAppointmentsRevenue = appointments?.filter(a => a.status === 'completed')
        .reduce((sum, a) => sum + (a.price || 0), 0) || 0

      // Para contas a pagar/receber, vamos usar dados mockados por enquanto
      // já que essas tabelas podem não existir ainda
      const totalPayables = 0
      const overduePayables = 0
      const totalReceivables = 0
      const overdueReceivables = 0

      // Fluxo de caixa baseado em receitas e despesas
      const cashFlowIncome = totalRevenue
      const cashFlowExpense = totalPayables // Assumindo que contas a pagar são as despesas
      const cashFlowNet = cashFlowIncome - cashFlowExpense

      return {
        totalClients,
        newClientsThisMonth,
        activeClients: totalClients,
        
        totalServices,
        activeServices,
        averageServicePrice,
        
        totalProfessionals,
        activeProfessionals,
        
        totalAppointments,
        appointmentsToday,
        appointmentsThisWeek,
        completedAppointments,
        cancelledAppointments,
        
        totalRevenue: completedAppointmentsRevenue,
        revenueThisMonth,
        revenueToday,
        pendingPayments,
        totalExpenses: cashFlowExpense,
        netCashFlow: cashFlowNet,
        
        totalPayables,
        overduePayables,
        totalReceivables,
        overdueReceivables,
        
        cashFlowIncome,
        cashFlowExpense,
        cashFlowNet
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      throw new Error('Erro ao buscar estatísticas do dashboard')
    }
  }

  static async getDailyActivity(days: number = 7): Promise<DailyActivity[]> {
    try {
      const activities: DailyActivity[] = []
      const today = new Date()

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]

        // Buscar agendamentos do dia (usando appointments_new)
        const { data: appointments } = await supabase
          .from('appointments_new')
          .select('id, date, price, status')
          .eq('date', dateStr)

        // Calcular receita baseada nos agendamentos completados do dia
        const revenue = appointments?.filter(a => a.status === 'completed')
          .reduce((sum, a) => sum + (a.price || 0), 0) || 0

        // Buscar novos clientes do dia (usando users_new)
        const { data: newClients } = await supabase
          .from('users_new')
          .select('id, created_at, role')
          .eq('role', 'client')

        const clientsCount = newClients?.filter(c => {
          const clientDate = new Date(c.created_at)
          return clientDate.toISOString().split('T')[0] === dateStr
        }).length || 0

        // Buscar serviços completados do dia
        const completedServices = appointments?.filter(a => a.status === 'completed').length || 0

        activities.push({
          date: dateStr,
          appointments: appointments?.length || 0,
          revenue,
          newClients: clientsCount,
          completedServices
        })
      }

      return activities
    } catch (error) {
      console.error('Error fetching daily activity:', error)
      throw new Error('Erro ao buscar atividade diária')
    }
  }

  static async getTopMetrics(): Promise<TopMetrics> {
    try {
      // Top serviços (usando appointments_new)
      const { data: appointments } = await supabase
        .from('appointments_new')
        .select(`
          id,
          service_id,
          price,
          service:services_new(name)
        `)

      const serviceStats = new Map<string, { count: number; revenue: number }>()
      
      appointments?.forEach(appointment => {
        if (appointment.service) {
          const serviceName = (appointment.service as any).name
          const current = serviceStats.get(serviceName) || { count: 0, revenue: 0 }
          serviceStats.set(serviceName, {
            count: current.count + 1,
            revenue: current.revenue + (appointment.price || 0)
          })
        }
      })

      const topServices = Array.from(serviceStats.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)

      // Top profissionais (usando appointments_new)
      const { data: professionalAppointments } = await supabase
        .from('appointments_new')
        .select(`
          id,
          professional_id,
          price,
          professional:users_new!fk_appointments_new_professional(name)
        `)

      const professionalStats = new Map<string, { appointments: number; revenue: number }>()
      
      professionalAppointments?.forEach(appointment => {
        if (appointment.professional) {
          const professionalName = (appointment.professional as any).name
          const current = professionalStats.get(professionalName) || { appointments: 0, revenue: 0 }
          professionalStats.set(professionalName, {
            appointments: current.appointments + 1,
            revenue: current.revenue + (appointment.price || 0)
          })
        }
      })

      const topProfessionals = Array.from(professionalStats.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5)

      // Top clientes (usando appointments_new)
      const { data: clientAppointments } = await supabase
        .from('appointments_new')
        .select(`
          id,
          client_id,
          price,
          client:users_new!fk_appointments_new_client(name)
        `)

      const clientStats = new Map<string, { appointments: number; totalSpent: number }>()
      
      clientAppointments?.forEach(appointment => {
        if (appointment.client) {
          const clientName = (appointment.client as any).name
          const current = clientStats.get(clientName) || { appointments: 0, totalSpent: 0 }
          clientStats.set(clientName, {
            appointments: current.appointments + 1,
            totalSpent: current.totalSpent + (appointment.price || 0)
          })
        }
      })

      const topClients = Array.from(clientStats.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 5)

      return {
        topServices,
        topProfessionals,
        topClients
      }
    } catch (error) {
      console.error('Error fetching top metrics:', error)
      throw new Error('Erro ao buscar métricas principais')
    }
  }

  static async getAlerts(): Promise<Alert[]> {
    try {
      const alerts: Alert[] = []
      const now = new Date()

      // Verificar agendamentos de hoje
      const today = now.toISOString().split('T')[0]
      const { data: todayAppointments } = await supabase
        .from('appointments_new')
        .select('id, date, status')
        .eq('date', today)

      if (todayAppointments && todayAppointments.length > 0) {
        alerts.push({
          id: 'today-appointments',
          type: 'info',
          title: 'Agendamentos de Hoje',
          message: `${todayAppointments.length} agendamento(s) para hoje`,
          priority: 'medium',
          createdAt: now.toISOString()
        })
      }

      // Verificar agendamentos pendentes
      const { data: pendingAppointments } = await supabase
        .from('appointments_new')
        .select('id, date, status')
        .eq('status', 'scheduled')

      if (pendingAppointments && pendingAppointments.length > 0) {
        alerts.push({
          id: 'pending-appointments',
          type: 'warning',
          title: 'Agendamentos Pendentes',
          message: `${pendingAppointments.length} agendamento(s) aguardando confirmação`,
          priority: 'medium',
          createdAt: now.toISOString()
        })
      }

      // Verificar pagamentos pendentes
      const { data: pendingPayments } = await supabase
        .from('payments_new')
        .select('id, amount, status')
        .eq('status', 'pending')

      if (pendingPayments && pendingPayments.length > 0) {
        const totalPending = pendingPayments.reduce((sum, p) => sum + (p.amount || 0), 0)
        alerts.push({
          id: 'pending-payments',
          type: 'warning',
          title: 'Pagamentos Pendentes',
          message: `${pendingPayments.length} pagamento(s) pendente(s) totalizando R$ ${totalPending.toFixed(2)}`,
          priority: 'medium',
          createdAt: now.toISOString()
        })
      }

      // Verificar se há serviços ativos
      const { data: activeServices } = await supabase
        .from('services_new')
        .select('id, is_active')
        .eq('is_active', true)

      if (!activeServices || activeServices.length === 0) {
        alerts.push({
          id: 'no-active-services',
          type: 'error',
          title: 'Nenhum Serviço Ativo',
          message: 'Não há serviços ativos cadastrados no sistema',
          priority: 'high',
          createdAt: now.toISOString()
        })
      }

      // Verificar se há profissionais ativos
      const { data: activeProfessionals } = await supabase
        .from('users_new')
        .select('id, is_active, role')
        .eq('role', 'professional')
        .eq('is_active', true)

      if (!activeProfessionals || activeProfessionals.length === 0) {
        alerts.push({
          id: 'no-active-professionals',
          type: 'error',
          title: 'Nenhum Profissional Ativo',
          message: 'Não há profissionais ativos cadastrados no sistema',
          priority: 'high',
          createdAt: now.toISOString()
        })
      }

      return alerts.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 }
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      })
    } catch (error) {
      console.error('Error fetching alerts:', error)
      throw new Error('Erro ao buscar alertas')
    }
  }
}
