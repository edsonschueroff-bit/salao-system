'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Calendar, 
  DollarSign, 
  Download, 
  Loader2,
  Eye,
  FileText,
  PieChart
} from 'lucide-react'
import Layout from '@/components/layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import { SupabaseReportsService, KPIs } from '@/lib/supabase-reports-service'
import { useToast } from '@/components/ui/toast'

export default function RelatoriosPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [kpis, setKpis] = useState<KPIs | null>(null)
  const [selectedPeriod, setSelectedPeriod] = useState(30)

  useEffect(() => {
    loadKPIs()
  }, [selectedPeriod])

  const loadKPIs = async () => {
    try {
      setIsLoading(true)
      const kpisData = await SupabaseReportsService.getKPIs()
      setKpis(kpisData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar relatórios')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExportKPIs = async () => {
    if (!kpis) return
    
    try {
      const data = JSON.stringify(kpis, null, 2)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kpis-relatorio-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      addToast('success', 'Sucesso', 'Relatório exportado com sucesso')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao exportar relatório')
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  if (isLoading) {
    return (
      <ProtectedRoute requiredPermission="canViewReports">
        <Layout>
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute requiredPermission="canViewReports">
      <Layout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gray-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
                <p className="text-sm text-gray-500">Análise de dados e indicadores</p>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={7}>Últimos 7 dias</option>
                <option value={30}>Últimos 30 dias</option>
                <option value={90}>Últimos 90 dias</option>
                <option value={365}>Último ano</option>
              </select>
              
              <Button variant="outline" onClick={handleExportKPIs}>
                <Download className="w-4 h-4 mr-2" />
                Exportar KPIs
              </Button>
            </div>
          </div>

          {/* KPIs Cards */}
          {kpis && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.totalClients}</div>
                  <p className="text-xs text-muted-foreground">
                    Clientes cadastrados
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Agendamentos</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{kpis.totalAppointments}</div>
                  <p className="text-xs text-muted-foreground">
                    No período selecionado
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(kpis.totalRevenue)}</div>
                  <p className="text-xs text-muted-foreground">
                    Receita no período
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxa de Conclusão</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercentage(kpis.appointmentCompletionRate)}</div>
                  <p className="text-xs text-muted-foreground">
                    Agendamentos realizados
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Additional KPIs */}
          {kpis && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Serviços Ativos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">{kpis.totalServices}</div>
                  <p className="text-sm text-gray-600 mt-2">Serviços disponíveis</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Profissionais Ativos</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">{kpis.totalProfessionals}</div>
                  <p className="text-sm text-gray-600 mt-2">Profissionais ativos</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Ticket Médio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{formatCurrency(kpis.averageAppointmentValue)}</div>
                  <p className="text-sm text-gray-600 mt-2">Valor médio por agendamento</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Report Types */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span>Relatório de Agendamentos</span>
                </CardTitle>
                <CardDescription>
                  Análise detalhada de agendamentos por status, profissional e serviço
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status dos agendamentos</span>
                    <Eye className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Performance por profissional</span>
                    <Users className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Serviços mais populares</span>
                    <PieChart className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <Button className="w-full mt-4" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Ver Relatório
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <span>Relatório Financeiro</span>
                </CardTitle>
                <CardDescription>
                  Análise de receitas, pagamentos e métodos de pagamento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Receita total</span>
                    <TrendingUp className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Pagamentos pendentes</span>
                    <BarChart3 className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Métodos de pagamento</span>
                    <PieChart className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <Button className="w-full mt-4" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Ver Relatório
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-purple-600" />
                  <span>Relatório de Clientes</span>
                </CardTitle>
                <CardDescription>
                  Análise de comportamento e preferências dos clientes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Clientes mais fiéis</span>
                    <Users className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Serviços favoritos</span>
                    <PieChart className="w-4 h-4 text-gray-400" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Valor médio por cliente</span>
                    <DollarSign className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <Button className="w-full mt-4" variant="outline">
                  <FileText className="w-4 h-4 mr-2" />
                  Ver Relatório
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>
                Acesse relatórios específicos rapidamente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  <span className="text-sm">Agendamentos Hoje</span>
                </Button>
                
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <DollarSign className="w-6 h-6 text-green-600" />
                  <span className="text-sm">Receita Semanal</span>
                </Button>
                
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <Users className="w-6 h-6 text-purple-600" />
                  <span className="text-sm">Novos Clientes</span>
                </Button>
                
                <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                  <BarChart3 className="w-6 h-6 text-orange-600" />
                  <span className="text-sm">Performance Geral</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    </ProtectedRoute>
  )
}
