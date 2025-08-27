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
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react'
import Layout from '@/components/layout'
import { 
  SupabaseDREService, 
  DRESummary, 
  DRERevenue, 
  DREDexpense, 
  DREServiceMargin, 
  DRETimeSeries, 
  DREComparison,
  DREFilters 
} from '@/lib/supabase-dre-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function DREPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<DRESummary | null>(null)
  const [revenues, setRevenues] = useState<DRERevenue[]>([])
  const [expenses, setExpenses] = useState<DREDexpense[]>([])
  const [serviceMargins, setServiceMargins] = useState<DREServiceMargin[]>([])
  const [timeSeries, setTimeSeries] = useState<DRETimeSeries[]>([])
  const [comparison, setComparison] = useState<DREComparison | null>(null)
  const [filters, setFilters] = useState<DREFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')

  useEffect(() => {
    loadDREData()
  }, [filters, groupBy])

  const loadDREData = async () => {
    try {
      setIsLoading(true)
      const [
        summaryData,
        revenuesData,
        expensesData,
        marginsData,
        timeSeriesData,
        comparisonData
      ] = await Promise.all([
        SupabaseDREService.getDRESummary(filters),
        SupabaseDREService.getRevenueBreakdown(filters),
        SupabaseDREService.getExpenseBreakdown(filters),
        SupabaseDREService.getServiceMargins(filters),
        SupabaseDREService.getTimeSeriesData(filters, groupBy),
        SupabaseDREService.getPeriodComparison(filters)
      ])
      
      setSummary(summaryData)
      setRevenues(revenuesData)
      setExpenses(expensesData)
      setServiceMargins(marginsData)
      setTimeSeries(timeSeriesData)
      setComparison(comparisonData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados do DRE')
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

  const getChangeIcon = (value: number) => {
    if (value > 0) return <ArrowUpRight className="w-4 h-4 text-green-600" />
    if (value < 0) return <ArrowDownRight className="w-4 h-4 text-red-600" />
    return <Minus className="w-4 h-4 text-gray-600" />
  }

  const getChangeColor = (value: number) => {
    if (value > 0) return 'text-green-600'
    if (value < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const handleExport = () => {
    // Implementar exportação para Excel/PDF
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
          <p className="text-gray-500">Erro ao carregar dados do DRE</p>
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
            <h1 className="text-3xl font-bold text-gray-900">DRE - Demonstrativo de Resultado</h1>
            <p className="text-gray-600">Análise financeira detalhada do negócio</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={loadDREData} variant="outline" size="sm">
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
              <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(summary.totalRevenue)}
              </div>
              <p className="text-xs text-muted-foreground">
                Margem bruta: {formatPercentage(summary.grossMargin)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Despesas Totais</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(summary.totalExpenses)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatPercentage((summary.totalExpenses / summary.totalRevenue) * 100)} da receita
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lucro Bruto</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${summary.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(summary.grossProfit)}
              </div>
              <p className="text-xs text-muted-foreground">
                Margem: {formatPercentage(summary.grossMargin)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lucro Líquido</CardTitle>
              <Target className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${summary.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(summary.netProfit)}
              </div>
              <p className="text-xs text-muted-foreground">
                Margem: {formatPercentage(summary.netMargin)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Comparação com Período Anterior */}
        {comparison && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Comparação com Período Anterior
              </CardTitle>
              <CardDescription>
                Variação percentual em relação ao período anterior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    {getChangeIcon(comparison.change.revenue)}
                    <span className={`ml-1 text-sm font-medium ${getChangeColor(comparison.change.revenue)}`}>
                      {formatPercentage(comparison.change.revenue)}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(comparison.currentPeriod.revenue)}
                  </div>
                  <div className="text-xs text-gray-500">Receita</div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    {getChangeIcon(comparison.change.expenses)}
                    <span className={`ml-1 text-sm font-medium ${getChangeColor(comparison.change.expenses)}`}>
                      {formatPercentage(comparison.change.expenses)}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(comparison.currentPeriod.expenses)}
                  </div>
                  <div className="text-xs text-gray-500">Despesas</div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    {getChangeIcon(comparison.change.profit)}
                    <span className={`ml-1 text-sm font-medium ${getChangeColor(comparison.change.profit)}`}>
                      {formatPercentage(comparison.change.profit)}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(comparison.currentPeriod.profit)}
                  </div>
                  <div className="text-xs text-gray-500">Lucro</div>
                </div>

                <div className="text-center">
                  <div className="flex items-center justify-center mb-2">
                    {getChangeIcon(comparison.change.margin)}
                    <span className={`ml-1 text-sm font-medium ${getChangeColor(comparison.change.margin)}`}>
                      {formatPercentage(comparison.change.margin)}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatPercentage(comparison.currentPeriod.margin)}
                  </div>
                  <div className="text-xs text-gray-500">Margem</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise Detalhada */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Receitas por Categoria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <PieChart className="w-5 h-5 mr-2" />
                Receitas por Categoria
              </CardTitle>
              <CardDescription>
                Distribuição das receitas por categoria de serviço
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {revenues.slice(0, 5).map((revenue) => (
                  <div key={revenue.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {revenue.category}
                        </div>
                        <div className="text-xs text-gray-600">
                          {revenue.count} serviços
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(revenue.amount)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {formatPercentage(revenue.percentage)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Despesas por Categoria */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Despesas por Categoria
              </CardTitle>
              <CardDescription>
                Distribuição das despesas por categoria
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expenses.slice(0, 5).map((expense) => (
                  <div key={expense.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${expense.type === 'fixed' ? 'bg-red-500' : 'bg-orange-500'}`}></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {expense.category}
                        </div>
                        <div className="text-xs text-gray-600">
                          {expense.type === 'fixed' ? 'Fixa' : 'Variável'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(expense.amount)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {formatPercentage(expense.percentage)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Margens por Serviço */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              Margens por Serviço
            </CardTitle>
            <CardDescription>
              Análise de rentabilidade por serviço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Custo</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Margem %</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Qtd</th>
                  </tr>
                </thead>
                <tbody>
                  {serviceMargins.slice(0, 10).map((service) => (
                    <tr key={service.serviceName} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {service.serviceName}
                      </td>
                      <td className="py-3 px-4 text-sm text-green-600 font-medium">
                        {formatCurrency(service.revenue)}
                      </td>
                      <td className="py-3 px-4 text-sm text-red-600">
                        {formatCurrency(service.cost)}
                      </td>
                      <td className={`py-3 px-4 text-sm font-medium ${service.margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(service.margin)}
                      </td>
                      <td className={`py-3 px-4 text-sm ${service.marginPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercentage(service.marginPercentage)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {service.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Evolução Temporal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Evolução Temporal
            </CardTitle>
            <CardDescription>
              Receitas, despesas e lucro ao longo do tempo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {timeSeries.slice(-6).map((period) => (
                <div key={period.period} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="text-sm font-medium text-gray-900">
                      {period.period}
                    </div>
                    <div className="flex items-center space-x-2 text-xs">
                      <span className="text-green-600">Receita: {formatCurrency(period.revenue)}</span>
                      <span className="text-red-600">Despesa: {formatCurrency(period.expenses)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${period.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(period.profit)}
                    </div>
                    <div className="text-xs text-gray-600">
                      {formatPercentage(period.margin)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
