'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  Users, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  BarChart3,
  Eye,
  RefreshCw,
  Target,
  Activity,
  Star,
  Award,
  UserCheck,
  Scissors,
  Receipt,
  CreditCard,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { 
  SupabaseExecutiveDashboardService, 
  ExecutiveDashboardStats, 
  DailyActivity, 
  TopMetrics, 
  Alert 
} from '@/lib/supabase-executive-dashboard-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function DashboardExecutivoPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<ExecutiveDashboardStats | null>(null)
  const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>([])
  const [topMetrics, setTopMetrics] = useState<TopMetrics | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setIsLoading(true)
      const [statsData, activityData, metricsData, alertsData] = await Promise.all([
        SupabaseExecutiveDashboardService.getDashboardStats(),
        SupabaseExecutiveDashboardService.getDailyActivity(7),
        SupabaseExecutiveDashboardService.getTopMetrics(),
        SupabaseExecutiveDashboardService.getAlerts()
      ])
      
      setStats(statsData)
      setDailyActivity(activityData)
      setTopMetrics(metricsData)
      setAlerts(alertsData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados do dashboard')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    })
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      case 'info':
        return <Clock className="w-4 h-4 text-blue-600" />
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />
    }
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'border-yellow-200 bg-yellow-50'
      case 'error':
        return 'border-red-200 bg-red-50'
      case 'info':
        return 'border-blue-200 bg-blue-50'
      case 'success':
        return 'border-green-200 bg-green-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  if (isLoading) {
    return (
      <Layout>
        <TableLoading />
      </Layout>
    )
  }

  if (!stats) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Erro ao carregar dados do dashboard</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard Executivo</h1>
            <p className="text-gray-600">Visão consolidada do negócio</p>
          </div>
          <Button onClick={loadDashboardData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
        </div>

        {/* Alertas Importantes */}
        {alerts.length > 0 && (
          <Card className="border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-800">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Alertas Importantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.slice(0, 3).map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border ${getAlertColor(alert.type)}`}
                  >
                    <div className="flex items-start">
                      {getAlertIcon(alert.type)}
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-gray-900">
                          {alert.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* KPIs Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Receita Total */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.revenueThisMonth)} este mês
              </p>
            </CardContent>
          </Card>

          {/* Agendamentos Hoje */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Agendamentos Hoje</CardTitle>
              <Calendar className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.appointmentsToday}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.appointmentsThisWeek} esta semana
              </p>
            </CardContent>
          </Card>

          {/* Clientes Ativos */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clientes Ativos</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {stats.totalClients}
              </div>
              <p className="text-xs text-muted-foreground">
                +{stats.newClientsThisMonth} este mês
              </p>
            </CardContent>
          </Card>

          {/* Fluxo de Caixa */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fluxo de Caixa</CardTitle>
              <BarChart3 className="h-4 w-4 text-indigo-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats.netCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(stats.netCashFlow)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.netCashFlow >= 0 ? 'Positivo' : 'Negativo'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Métricas Detalhadas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Atividade Diária */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Atividade dos Últimos 7 Dias
              </CardTitle>
              <CardDescription>
                Resumo diário de agendamentos e receita
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dailyActivity.map((activity) => (
                  <div key={activity.date} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="text-sm font-medium text-gray-900">
                        {formatDate(activity.date)}
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        <Calendar className="w-3 h-3" />
                        <span>{activity.appointments} agendamentos</span>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-green-600">
                      {formatCurrency(activity.revenue)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Métricas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Star className="w-5 h-5 mr-2" />
                Top Performers
              </CardTitle>
              <CardDescription>
                Melhores serviços, profissionais e clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Top Serviços */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                    <Scissors className="w-4 h-4 mr-1" />
                    Top Serviços
                  </h4>
                  <div className="space-y-2">
                    {topMetrics?.topServices.slice(0, 3).map((service, index) => (
                      <div key={service.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-medium text-gray-500">#{index + 1}</span>
                          <span className="text-sm text-gray-900">{service.name}</span>
                        </div>
                        <span className="text-sm font-medium text-green-600">
                          {formatCurrency(service.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Profissionais */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                    <UserCheck className="w-4 h-4 mr-1" />
                    Top Profissionais
                  </h4>
                  <div className="space-y-2">
                    {topMetrics?.topProfessionals.slice(0, 3).map((professional, index) => (
                      <div key={professional.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-medium text-gray-500">#{index + 1}</span>
                          <span className="text-sm text-gray-900">{professional.name}</span>
                        </div>
                        <span className="text-sm font-medium text-blue-600">
                          {formatCurrency(professional.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Acesso Rápido */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Acesso Rápido
            </CardTitle>
            <CardDescription>
              Navegação rápida para os principais módulos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <Link href="/agenda">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <Calendar className="w-6 h-6" />
                  <span className="text-xs">Agenda</span>
                </Button>
              </Link>
              
              <Link href="/clientes">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <Users className="w-6 h-6" />
                  <span className="text-xs">Clientes</span>
                </Button>
              </Link>
              
              <Link href="/servicos">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <Scissors className="w-6 h-6" />
                  <span className="text-xs">Serviços</span>
                </Button>
              </Link>
              
              <Link href="/profissionais">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <UserCheck className="w-6 h-6" />
                  <span className="text-xs">Profissionais</span>
                </Button>
              </Link>
              
              <Link href="/fluxo-de-caixa">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <TrendingUpIcon className="w-6 h-6" />
                  <span className="text-xs">Fluxo de Caixa</span>
                </Button>
              </Link>
              
              <Link href="/contas-a-pagar">
                <Button variant="outline" className="w-full h-20 flex flex-col items-center justify-center space-y-2">
                  <CreditCard className="w-6 h-6" />
                  <span className="text-xs">Contas a Pagar</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Resumo Financeiro */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contas a Pagar</CardTitle>
              <CreditCard className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(stats.totalPayables)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.overduePayables)} vencidas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contas a Receber</CardTitle>
              <Receipt className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalReceivables)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.overdueReceivables)} vencidas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {formatCurrency(stats.pendingPayments)}
              </div>
              <p className="text-xs text-muted-foreground">
                Aguardando confirmação
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
