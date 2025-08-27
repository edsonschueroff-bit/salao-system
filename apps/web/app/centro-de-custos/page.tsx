'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  PieChart,
  Calendar,
  RefreshCw,
  Download,
  Filter,
  Target,
  Activity,
  Calculator,
  Users,
  Scissors,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react'
import Layout from '@/components/layout'
import { 
  SupabaseCostCenterService, 
  CostCenterSummary, 
  ProfessionalCostAnalysis, 
  ServiceCostAnalysis, 
  CostBreakdown, 
  CostTrend, 
  IdleTimeAnalysis,
  CostCenterFilters 
} from '@/lib/supabase-cost-center-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function CentroDeCustosPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<CostCenterSummary | null>(null)
  const [professionalAnalysis, setProfessionalAnalysis] = useState<ProfessionalCostAnalysis[]>([])
  const [serviceAnalysis, setServiceAnalysis] = useState<ServiceCostAnalysis[]>([])
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown[]>([])
  const [costTrends, setCostTrends] = useState<CostTrend[]>([])
  const [idleTimeAnalysis, setIdleTimeAnalysis] = useState<IdleTimeAnalysis[]>([])
  const [filters, setFilters] = useState<CostCenterFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')

  useEffect(() => {
    loadCostCenterData()
  }, [filters, groupBy])

  const loadCostCenterData = async () => {
    try {
      setIsLoading(true)
      const [
        summaryData,
        professionalData,
        serviceData,
        breakdownData,
        trendsData,
        idleTimeData
      ] = await Promise.all([
        SupabaseCostCenterService.getCostCenterSummary(filters),
        SupabaseCostCenterService.getProfessionalCostAnalysis(filters),
        SupabaseCostCenterService.getServiceCostAnalysis(filters),
        SupabaseCostCenterService.getCostBreakdown(filters),
        SupabaseCostCenterService.getCostTrends(filters, groupBy),
        SupabaseCostCenterService.getIdleTimeAnalysis(filters)
      ])
      
      setSummary(summaryData)
      setProfessionalAnalysis(professionalData)
      setServiceAnalysis(serviceData)
      setCostBreakdown(breakdownData)
      setCostTrends(trendsData)
      setIdleTimeAnalysis(idleTimeData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados do centro de custos')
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

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const getPerformanceIcon = (performance: string) => {
    switch (performance) {
      case 'high':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'medium':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'low':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'high':
        return 'text-green-600'
      case 'medium':
        return 'text-yellow-600'
      case 'low':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getPerformanceBgColor = (performance: string) => {
    switch (performance) {
      case 'high':
        return 'bg-green-50 border-green-200'
      case 'medium':
        return 'bg-yellow-50 border-yellow-200'
      case 'low':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const handleExport = () => {
    addToast('info', 'Exportação', 'Funcionalidade de exportação em desenvolvimento')
  }

  if (isLoading) {
    return (
      <Layout>
        <TableLoading />
      </Layout>
    )
  }

  if (!summary) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Erro ao carregar dados do centro de custos</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Centro de Custos</h1>
            <p className="text-gray-600">Análise detalhada de custos e performance</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={loadCostCenterData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Inicial
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Final
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agrupamento
                </label>
                <select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as 'day' | 'week' | 'month')}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="day">Diário</option>
                  <option value="week">Semanal</option>
                  <option value="month">Mensal</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumo Principal */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Custos Totais</CardTitle>
              <DollarSign className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(summary.totalCosts)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(summary.fixedCosts)} fixos + {formatCurrency(summary.variableCosts)} variáveis
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Custo por Profissional</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(summary.costPerProfessional)}
              </div>
              <p className="text-xs text-muted-foreground">
                Média por profissional
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Custo por Hora</CardTitle>
              <Clock className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(summary.costPerHour)}
              </div>
              <p className="text-xs text-muted-foreground">
                Taxa de utilização: {formatPercentage(summary.utilizationRate)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Custo por Serviço</CardTitle>
              <Scissors className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.costPerService)}
              </div>
              <p className="text-xs text-muted-foreground">
                Média por serviço
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Análise por Profissional */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Análise de Custos por Profissional
            </CardTitle>
            <CardDescription>
              Performance e rentabilidade de cada profissional
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Custos</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Lucro</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Agendamentos</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Utilização</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Performance</th>
                  </tr>
                </thead>
                <tbody>
                  {professionalAnalysis.map((professional) => (
                    <tr key={professional.professionalId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {professional.professionalName}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-medium">
                        {formatCurrency(professional.totalRevenue)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600">
                        {formatCurrency(professional.totalCosts)}
                      </td>
                      <td className={`py-3 px-4 text-sm font-medium ${professional.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(professional.netProfit)}
                      </td>
                      <td className={`py-3 px-4 text-sm ${professional.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(professional.profitMargin)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {professional.appointmentsCount}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatPercentage(professional.utilizationRate)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPerformanceBgColor(professional.performance)}`}>
                          {getPerformanceIcon(professional.performance)}
                          <span className={`ml-1 ${getPerformanceColor(professional.performance)}`}>
                            {professional.performance === 'high' ? 'Alta' : 
                             professional.performance === 'medium' ? 'Média' : 'Baixa'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Análise por Serviço */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Scissors className="w-5 h-5 mr-2" />
              Análise de Custos por Serviço
            </CardTitle>
            <CardDescription>
              Rentabilidade e custos de cada serviço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Custos</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Lucro</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Agendamentos</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Custo/Agendamento</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceAnalysis.slice(0, 10).map((service) => (
                    <tr key={service.serviceId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {service.serviceName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {service.category}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-medium">
                        {formatCurrency(service.totalRevenue)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600">
                        {formatCurrency(service.totalCosts)}
                      </td>
                      <td className={`py-3 px-4 text-sm font-medium ${service.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(service.netProfit)}
                      </td>
                      <td className={`py-3 px-4 text-sm ${service.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(service.profitMargin)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {service.appointmentsCount}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatCurrency(service.costPerAppointment)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Análise de Tempo Ocioso */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Análise de Tempo Ocioso
            </CardTitle>
            <CardDescription>
              Identificação de tempo não produtivo e custos associados
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Horas Totais</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Horas Trabalhadas</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Horas Ociosas</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">% Ocioso</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Custo do Tempo Ocioso</th>
                  </tr>
                </thead>
                <tbody>
                  {idleTimeAnalysis.map((analysis) => (
                    <tr key={analysis.professionalId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {analysis.professionalName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {analysis.totalHours.toFixed(1)}h
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600">
                        {analysis.workedHours.toFixed(1)}h
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600">
                        {analysis.idleHours.toFixed(1)}h
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600 font-medium">
                        {formatPercentage(analysis.idlePercentage)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600 font-medium">
                        {formatCurrency(analysis.costOfIdleTime)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Detalhamento de Custos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Custos por Categoria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Custos por Categoria
              </CardTitle>
              <CardDescription>
                Distribuição dos custos por categoria e tipo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {costBreakdown.slice(0, 8).map((cost) => (
                  <div key={cost.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        cost.allocation === 'professional' ? 'bg-blue-500' :
                        cost.allocation === 'service' ? 'bg-green-500' : 'bg-gray-500'
                      }`}></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {cost.category}
                        </div>
                        <div className="text-xs text-gray-600">
                          {cost.type === 'fixed' ? 'Fixo' : 'Variável'} • {
                            cost.allocation === 'professional' ? 'Profissional' :
                            cost.allocation === 'service' ? 'Serviço' : 'Geral'
                          }
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(cost.amount)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {formatPercentage(cost.percentage)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tendências de Custos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Tendências de Custos
              </CardTitle>
              <CardDescription>
                Evolução dos custos ao longo do tempo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {costTrends.slice(-6).map((trend) => (
                  <div key={trend.period} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium text-gray-900">
                        {trend.period}
                      </div>
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="text-red-600">Custos: {formatCurrency(trend.totalCosts)}</span>
                        <span className="text-green-600">Receita: {formatCurrency(trend.revenue)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${trend.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(trend.profitMargin)}
                      </div>
                      <div className="text-xs text-gray-600">
                        Margem
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
