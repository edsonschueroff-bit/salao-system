'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { DollarSign, TrendingUp, TrendingDown, BarChart3, PieChart, Calendar, RefreshCw, Download, Filter, Users, Calculator, CreditCard, Clock, AlertTriangle, CheckCircle, XCircle, ArrowUpRight, ArrowDownRight, Minus, Star, Trophy, Gift, Save, Trash2, Eye, Plus, Database, Shield, Zap, Target, UserCheck, FileText, Receipt, TrendingUp as TrendingUpIcon, TrendingDown as TrendingDownIcon, Users as UsersIcon, Calculator as CalculatorIcon, Calendar as CalendarIcon, AlertCircle, Clock as ClockIcon, DollarSign as DollarSignIcon, BarChart3 as BarChart3Icon } from 'lucide-react'
import Layout from '@/components/layout'
import { SupabaseCommissionService, CommissionSummary, ProfessionalCommission as Commission, PayrollItem as Payroll, CommissionFilters, CommissionRule, PerformanceMetric, CommissionReport, PayrollReport } from '@/lib/supabase-commission-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function ComissoesEFolhaPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<CommissionSummary | null>(null)
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [payrolls, setPayrolls] = useState<Payroll[]>([])
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([])
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetric[]>([])
  const [commissionReports, setCommissionReports] = useState<CommissionReport[]>([])
  const [payrollReports, setPayrollReports] = useState<PayrollReport[]>([])
  const [filters, setFilters] = useState<CommissionFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    professionalId: '',
    status: 'all'
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')
  const [activeTab, setActiveTab] = useState<'overview' | 'commissions' | 'payroll' | 'rules' | 'performance' | 'reports'>('overview')

  useEffect(() => {
    loadCommissionData()
  }, [filters, groupBy])

  const loadCommissionData = async () => {
    setIsLoading(true)
    try {
      const [
        summaryData,
        commissionsData,
        payrollsData,
        rulesData,
        performanceData,
        commissionReportsData,
        payrollReportsData
      ] = await Promise.all([
        SupabaseCommissionService.getCommissionSummary(filters),
        SupabaseCommissionService.getProfessionalCommissions(filters),
        SupabaseCommissionService.getPayrollItems(filters),
        SupabaseCommissionService.getCommissionRules(filters),
        SupabaseCommissionService.getPerformanceMetrics(filters),
        SupabaseCommissionService.getCommissionReports(filters),
        SupabaseCommissionService.getPayrollReports(filters)
      ])

      setSummary(summaryData)
      setCommissions(commissionsData)
      setPayrolls(payrollsData)
      setCommissionRules(rulesData)
      setPerformanceMetrics(performanceData)
      setCommissionReports(commissionReportsData)
      setPayrollReports(payrollReportsData)
    } catch (error) {
      console.error('Erro ao carregar dados de comissões:', error)
      addToast('error', 'Erro', 'Erro ao carregar dados de comissões')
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
    return `${value.toFixed(2)}%`
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-green-600'
      case 'pending':
        return 'text-yellow-600'
      case 'overdue':
        return 'text-red-600'
      default:
        return 'text-gray-400'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100'
      case 'pending':
        return 'bg-yellow-100'
      case 'overdue':
        return 'bg-red-100'
      default:
        return 'bg-gray-100'
    }
  }

  const handleExport = () => {
    addToast('info', 'Exportar', 'Funcionalidade de exportação será implementada')
  }

  const handleCreateCommission = () => {
    addToast('info', 'Criar Comissão', 'Funcionalidade de criação será implementada')
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Comissões e Folha</h1>
              <p className="text-muted-foreground">
                Gestão completa de comissões e folha de pagamento
              </p>
            </div>
          </div>
          <TableLoading />
        </div>
      </Layout>
    )
  }

  if (!summary) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Comissões e Folha</h1>
              <p className="text-muted-foreground">
                Gestão completa de comissões e folha de pagamento
              </p>
            </div>
          </div>
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum dado encontrado</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Comissões e Folha</h1>
            <p className="text-muted-foreground">
              Gestão completa de comissões e folha de pagamento
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={handleCreateCommission}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Comissão
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium">Data Início</label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Data Fim</label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Profissional</label>
                <select
                  value={filters.professionalId}
                  onChange={(e) => setFilters({ ...filters, professionalId: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="1">João Silva</option>
                  <option value="2">Maria Santos</option>
                  <option value="3">Pedro Costa</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value as 'all' | 'pending' | 'paid' | undefined })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todos</option>
                  <option value="paid">Pago</option>
                  <option value="pending">Pendente</option>
                  <option value="overdue">Atrasado</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resumo */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Comissões</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.totalCommissions)}</div>
              <p className="text-xs text-muted-foreground">
                {summary.commissionGrowth >= 0 ? '+' : ''}{formatPercentage(summary.commissionGrowth)} vs mês anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Folha</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.totalPayroll)}</div>
              <p className="text-xs text-muted-foreground">
                {summary.payrollGrowth >= 0 ? '+' : ''}{formatPercentage(summary.payrollGrowth)} vs mês anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Profissionais Ativos</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.activeProfessionals}</div>
              <p className="text-xs text-muted-foreground">
                {summary.professionalGrowth >= 0 ? '+' : ''}{summary.professionalGrowth} vs mês anterior
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
              <Calculator className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.averageTicket)}</div>
              <p className="text-xs text-muted-foreground">
                {summary.ticketGrowth >= 0 ? '+' : ''}{formatPercentage(summary.ticketGrowth)} vs mês anterior
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Detalhes</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={loadCommissionData}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Atualizar
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-1 mb-6">
              {[
                { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
                { id: 'commissions', label: 'Comissões', icon: DollarSign },
                { id: 'payroll', label: 'Folha', icon: Users },
                { id: 'rules', label: 'Regras', icon: Calculator },
                { id: 'performance', label: 'Performance', icon: TrendingUp },
                { id: 'reports', label: 'Relatórios', icon: FileText }
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab(tab.id as any)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </Button>
                )
              })}
            </div>

            {/* Conteúdo das Tabs */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Top Profissionais</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {performanceMetrics.slice(0, 5).map((metric, index) => (
                          <div key={metric.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                                index === 0 ? 'bg-yellow-100 text-yellow-800' :
                                index === 1 ? 'bg-gray-100 text-gray-800' :
                                index === 2 ? 'bg-orange-100 text-orange-800' :
                                'bg-blue-100 text-blue-800'
                              }`}>
                                {index + 1}
                              </div>
                              <div>
                                <p className="font-medium">{metric.professionalName}</p>
                                <p className="text-sm text-muted-foreground">{metric.totalServices} serviços</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">{formatCurrency(metric.totalCommissions)}</p>
                              <p className="text-sm text-muted-foreground">{formatPercentage(metric.commissionRate)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Distribuição por Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          { status: 'paid', label: 'Pago', count: summary.paidCommissions, color: 'bg-green-500' },
                          { status: 'pending', label: 'Pendente', count: summary.pendingCommissions, color: 'bg-yellow-500' },
                          { status: 'overdue', label: 'Atrasado', count: summary.overdueCommissions, color: 'bg-red-500' }
                        ].map((item) => (
                          <div key={item.status} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded-full ${item.color}`}></div>
                              <span className="font-medium">{item.label}</span>
                            </div>
                            <span className="text-muted-foreground">{item.count}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === 'commissions' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Comissões</h3>
                  <span className="text-sm text-muted-foreground">
                    {commissions.length} comissões encontradas
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left">Profissional</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Serviço</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Data</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Valor</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Comissão</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commissions.map((commission) => (
                        <tr key={commission.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-2">{commission.professionalName}</td>
                          <td className="border border-gray-200 px-4 py-2">{commission.serviceName}</td>
                          <td className="border border-gray-200 px-4 py-2">{commission.date}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(commission.serviceValue || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(commission.commissionValue || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(commission.status || 'pending')} ${getStatusColor(commission.status || 'pending')}`}>
                              {getStatusIcon(commission.status || 'pending')}
                              {commission.status === 'paid' ? 'Pago' : commission.status === 'pending' ? 'Pendente' : 'Atrasado'}
                            </span>
                          </td>
                          <td className="border border-gray-200 px-4 py-2">
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Save className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'payroll' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Folha de Pagamento</h3>
                  <span className="text-sm text-muted-foreground">
                    {payrolls.length} registros encontrados
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left">Profissional</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Período</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Salário Base</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Comissões</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Bônus</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Descontos</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Total</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrolls.map((payroll) => (
                        <tr key={payroll.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-2">{payroll.professionalName}</td>
                          <td className="border border-gray-200 px-4 py-2">{payroll.period}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(payroll.baseSalary)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(payroll.commissions || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(payroll.bonuses || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(payroll.deductions || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2 font-medium">{formatCurrency(payroll.total || 0)}</td>
                          <td className="border border-gray-200 px-4 py-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(payroll.status)} ${getStatusColor(payroll.status)}`}>
                              {getStatusIcon(payroll.status)}
                              {payroll.status === 'paid' ? 'Pago' : payroll.status === 'pending' ? 'Pendente' : 'Atrasado'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'rules' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Regras de Comissão</h3>
                  <span className="text-sm text-muted-foreground">
                    {commissionRules.length} regras encontradas
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left">Profissional</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Serviço</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Tipo</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Percentual</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Valor Fixo</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Meta</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {commissionRules.map((rule) => (
                        <tr key={rule.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-2">{rule.professionalName}</td>
                          <td className="border border-gray-200 px-4 py-2">{rule.serviceName}</td>
                          <td className="border border-gray-200 px-4 py-2">{rule.type}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatPercentage(rule.percentage)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(rule.fixedValue)}</td>
                          <td className="border border-gray-200 px-4 py-2">{rule.target}</td>
                          <td className="border border-gray-200 px-4 py-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${rule.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {rule.isActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                              {rule.isActive ? 'Ativo' : 'Inativo'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'performance' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Métricas de Performance</h3>
                  <span className="text-sm text-muted-foreground">
                    {performanceMetrics.length} profissionais avaliados
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-200">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 px-4 py-2 text-left">Profissional</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Serviços</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Receita</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Comissões</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Taxa</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Meta</th>
                        <th className="border border-gray-200 px-4 py-2 text-left">Performance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performanceMetrics.map((metric) => (
                        <tr key={metric.id} className="hover:bg-gray-50">
                          <td className="border border-gray-200 px-4 py-2">{metric.professionalName}</td>
                          <td className="border border-gray-200 px-4 py-2">{metric.totalServices}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(metric.totalRevenue)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(metric.totalCommissions)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatPercentage(metric.commissionRate)}</td>
                          <td className="border border-gray-200 px-4 py-2">{formatCurrency(metric.target)}</td>
                          <td className="border border-gray-200 px-4 py-2">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                              Number(metric.performance) >= 100 ? 'bg-green-100 text-green-800' :
                              Number(metric.performance) >= 80 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {formatPercentage(Number(metric.performance))}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'reports' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Relatórios de Comissão</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {commissionReports.map((report) => (
                          <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{report.title}</p>
                              <p className="text-sm text-muted-foreground">{report.period}</p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Download className="w-4 h-4 mr-2" />
                              Baixar
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Relatórios de Folha</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {payrollReports.map((report) => (
                          <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div>
                              <p className="font-medium">{report.title}</p>
                              <p className="text-sm text-muted-foreground">{report.period}</p>
                            </div>
                            <Button variant="outline" size="sm">
                              <Download className="w-4 h-4 mr-2" />
                              Baixar
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}



