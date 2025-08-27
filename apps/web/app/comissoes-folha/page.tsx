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
  Award,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Star,
  Trophy,
  Gift
} from 'lucide-react'
import Layout from '@/components/layout'
import { 
  SupabaseCommissionService, 
  CommissionSummary, 
  ProfessionalCommission, 
  CommissionBreakdown, 
  PayrollItem, 
  SalesTarget, 
  CommissionTrend, 
  BenefitBreakdown,
  CommissionFilters 
} from '@/lib/supabase-commission-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function ComissoesFolhaPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<CommissionSummary | null>(null)
  const [professionalCommissions, setProfessionalCommissions] = useState<ProfessionalCommission[]>([])
  const [commissionBreakdown, setCommissionBreakdown] = useState<CommissionBreakdown[]>([])
  const [payrollItems, setPayrollItems] = useState<PayrollItem[]>([])
  const [salesTargets, setSalesTargets] = useState<SalesTarget[]>([])
  const [commissionTrends, setCommissionTrends] = useState<CommissionTrend[]>([])
  const [benefitBreakdown, setBenefitBreakdown] = useState<BenefitBreakdown[]>([])
  const [filters, setFilters] = useState<CommissionFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')

  useEffect(() => {
    loadCommissionData()
  }, [filters, groupBy])

  const loadCommissionData = async () => {
    try {
      setIsLoading(true)
      const [
        summaryData,
        professionalData,
        breakdownData,
        payrollData,
        targetsData,
        trendsData,
        benefitsData
      ] = await Promise.all([
        SupabaseCommissionService.getCommissionSummary(filters),
        SupabaseCommissionService.getProfessionalCommissions(filters),
        SupabaseCommissionService.getCommissionBreakdown(filters),
        SupabaseCommissionService.getPayrollItems(filters),
        SupabaseCommissionService.getSalesTargets(filters),
        SupabaseCommissionService.getCommissionTrends(filters, groupBy),
        SupabaseCommissionService.getBenefitBreakdown(filters)
      ])
      
      setSummary(summaryData)
      setProfessionalCommissions(professionalData)
      setCommissionBreakdown(breakdownData)
      setPayrollItems(payrollData)
      setSalesTargets(targetsData)
      setCommissionTrends(trendsData)
      setBenefitBreakdown(benefitsData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados de comissões e folha')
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
        return <Star className="w-4 h-4 text-yellow-600" />
      case 'medium':
        return <AlertTriangle className="w-4 h-4 text-blue-600" />
      case 'low':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'high':
        return 'text-yellow-600'
      case 'medium':
        return 'text-blue-600'
      case 'low':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getPerformanceBgColor = (performance: string) => {
    switch (performance) {
      case 'high':
        return 'bg-yellow-50 border-yellow-200'
      case 'medium':
        return 'bg-blue-50 border-blue-200'
      case 'low':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getTargetStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <Trophy className="w-4 h-4 text-green-600" />
      case 'on_track':
        return <CheckCircle className="w-4 h-4 text-blue-600" />
      case 'ahead':
        return <ArrowUpRight className="w-4 h-4 text-green-600" />
      case 'behind':
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getTargetStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600'
      case 'on_track':
        return 'text-blue-600'
      case 'ahead':
        return 'text-green-600'
      case 'behind':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getTargetStatusBgColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200'
      case 'on_track':
        return 'bg-blue-50 border-blue-200'
      case 'ahead':
        return 'bg-green-50 border-green-200'
      case 'behind':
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
          <p className="text-gray-500">Erro ao carregar dados de comissões e folha</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Comissões e Folha</h1>
            <p className="text-gray-600">Controle completo de remuneração e metas</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={loadCommissionData} variant="outline" size="sm">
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
              <CardTitle className="text-sm font-medium">Total Comissões</CardTitle>
              <Award className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {formatCurrency(summary.totalCommissions)}
              </div>
              <p className="text-xs text-muted-foreground">
                Taxa média: {formatPercentage(summary.commissionRate)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Salários</CardTitle>
              <CreditCard className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(summary.totalSalaries)}
              </div>
              <p className="text-xs text-muted-foreground">
                {summary.professionalsCount} profissionais
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Benefícios</CardTitle>
              <Gift className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.totalBenefits)}
              </div>
              <p className="text-xs text-muted-foreground">
                Média por profissional
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Folha Total</CardTitle>
              <DollarSign className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(summary.totalPayroll)}
              </div>
              <p className="text-xs text-muted-foreground">
                Salários + Comissões + Benefícios
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Comissões por Profissional */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Comissões por Profissional
            </CardTitle>
            <CardDescription>
              Remuneração detalhada de cada profissional
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Salário Base</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Comissão</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Benefícios</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Performance</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Meta</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Bônus</th>
                  </tr>
                </thead>
                <tbody>
                  {professionalCommissions.map((professional) => (
                    <tr key={professional.professionalId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {professional.professionalName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatCurrency(professional.baseSalary)}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-medium">
                        {formatCurrency(professional.totalRevenue)}
                      </td>
                      <td className="py-3 px-4 text-sm text-yellow-600 font-medium">
                        {formatCurrency(professional.commissionAmount)}
                        <span className="text-xs text-gray-500 ml-1">
                          ({formatPercentage(professional.commissionRate)})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600">
                        {formatCurrency(professional.benefits)}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-purple-600">
                        {formatCurrency(professional.totalPay)}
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
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatPercentage(professional.targetAchievement)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {professional.bonusEligible ? (
                          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-50 border border-green-200">
                            <Gift className="w-3 h-3 text-green-600 mr-1" />
                            <span className="text-green-600">Elegível</span>
                          </div>
                        ) : (
                          <span className="text-gray-500 text-xs">Não elegível</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Metas de Vendas */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Metas de Vendas
            </CardTitle>
            <CardDescription>
              Acompanhamento de metas e bônus por profissional
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Meta</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Alcançado</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">% Atingido</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Bônus</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {salesTargets.map((target) => (
                    <tr key={target.professionalId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {target.professionalName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatCurrency(target.targetAmount)}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-medium">
                        {formatCurrency(target.achievedAmount)}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium">
                        <span className={target.achievementPercentage >= 100 ? 'text-green-600' : 'text-gray-900'}>
                          {formatPercentage(target.achievementPercentage)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-yellow-600 font-medium">
                        {formatCurrency(target.bonusAmount)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getTargetStatusBgColor(target.status)}`}>
                          {getTargetStatusIcon(target.status)}
                          <span className={`ml-1 ${getTargetStatusColor(target.status)}`}>
                            {target.status === 'completed' ? 'Concluído' :
                             target.status === 'on_track' ? 'No Prazo' :
                             target.status === 'ahead' ? 'Adiantado' : 'Atrasado'}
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

        {/* Folha de Pagamento */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Folha de Pagamento
            </CardTitle>
            <CardDescription>
              Detalhamento completo da remuneração
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Salário Base</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Comissão</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Benefícios</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Descontos</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Líquido</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Método</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollItems.map((item) => (
                    <tr key={item.professionalId} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-gray-900">
                        {item.professionalName}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatCurrency(item.baseSalary)}
                      </td>
                      <td className="py-3 px-4 text-sm text-yellow-600 font-medium">
                        {formatCurrency(item.commissionAmount)}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600">
                        {formatCurrency(item.benefits)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600">
                        {formatCurrency(item.deductions)}
                      </td>
                      <td className="py-3 px-4 text-sm font-bold text-purple-600">
                        {formatCurrency(item.netSalary)}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === 'paid' ? 'bg-green-50 border border-green-200' :
                          item.status === 'pending' ? 'bg-yellow-50 border border-yellow-200' :
                          'bg-red-50 border border-red-200'
                        }`}>
                          <span className={
                            item.status === 'paid' ? 'text-green-600' :
                            item.status === 'pending' ? 'text-yellow-600' :
                            'text-red-600'
                          }>
                            {item.status === 'paid' ? 'Pago' :
                             item.status === 'pending' ? 'Pendente' : 'Cancelado'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {item.paymentMethod}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Análise Detalhada */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Benefícios por Profissional */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Gift className="w-5 h-5 mr-2" />
                Benefícios por Profissional
              </CardTitle>
              <CardDescription>
                Detalhamento dos benefícios oferecidos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {benefitBreakdown.slice(0, 8).map((benefit) => (
                  <div key={`${benefit.professionalId}-${benefit.benefitType}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {benefit.professionalName}
                        </div>
                        <div className="text-xs text-gray-600">
                          {benefit.benefitType} • {formatPercentage(benefit.percentage)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(benefit.amount)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {benefit.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tendências de Comissões */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Tendências de Comissões
              </CardTitle>
              <CardDescription>
                Evolução das comissões ao longo do tempo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {commissionTrends.slice(-6).map((trend) => (
                  <div key={trend.period} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="text-sm font-medium text-gray-900">
                        {trend.period}
                      </div>
                      <div className="flex items-center space-x-2 text-xs">
                        <span className="text-yellow-600">Comissões: {formatCurrency(trend.totalCommissions)}</span>
                        <span className="text-green-600">Receita: {formatCurrency(trend.totalRevenue)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-yellow-600">
                        {formatCurrency(trend.averageCommission)}
                      </div>
                      <div className="text-xs text-gray-600">
                        Média por profissional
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
