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
  FileText,
  Calculator,
  Users,
  Receipt,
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
  Gift,
  Save,
  Trash2,
  Eye,
  Plus,
  Database,
  Shield,
  Zap,
  Target
} from 'lucide-react'
import Layout from '@/components/layout'
import { 
  SupabaseFiscalService, 
  FiscalSummary, 
  Invoice, 
  TaxCalculation, 
  BackupRecord, 
  AccountantReport, 
  FiscalLimit, 
  InvoiceTrend, 
  CancelledInvoice,
  FiscalFilters 
} from '@/lib/supabase-fiscal-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function ControleFiscalPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<FiscalSummary | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [taxCalculations, setTaxCalculations] = useState<TaxCalculation[]>([])
  const [backupRecords, setBackupRecords] = useState<BackupRecord[]>([])
  const [accountantReports, setAccountantReports] = useState<AccountantReport[]>([])
  const [fiscalLimits, setFiscalLimits] = useState<FiscalLimit[]>([])
  const [invoiceTrends, setInvoiceTrends] = useState<InvoiceTrend[]>([])
  const [cancelledInvoices, setCancelledInvoices] = useState<CancelledInvoice[]>([])
  const [filters, setFilters] = useState<FiscalFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices' | 'taxes' | 'backup' | 'reports' | 'limits' | 'cancelled'>('overview')

  useEffect(() => {
    loadFiscalData()
  }, [filters, groupBy])

  const loadFiscalData = async () => {
    try {
      setIsLoading(true)
      const [
        summaryData,
        invoicesData,
        taxData,
        backupData,
        reportsData,
        limitsData,
        trendsData,
        cancelledData
      ] = await Promise.all([
        SupabaseFiscalService.getFiscalSummary(filters),
        SupabaseFiscalService.getInvoices(filters),
        SupabaseFiscalService.getTaxCalculations(filters),
        SupabaseFiscalService.getBackupRecords(filters),
        SupabaseFiscalService.getAccountantReports(filters),
        SupabaseFiscalService.getFiscalLimits(filters),
        SupabaseFiscalService.getInvoiceTrends(filters, groupBy),
        SupabaseFiscalService.getCancelledInvoices(filters)
      ])
      
      setSummary(summaryData)
      setInvoices(invoicesData)
      setTaxCalculations(taxData)
      setBackupRecords(backupData)
      setAccountantReports(reportsData)
      setFiscalLimits(limitsData)
      setInvoiceTrends(trendsData)
      setCancelledInvoices(cancelledData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados fiscais')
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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'issued':
      case 'completed':
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'cancelled':
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />
      case 'overdue':
        return <AlertTriangle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'issued':
      case 'completed':
      case 'paid':
        return 'text-green-600'
      case 'pending':
        return 'text-yellow-600'
      case 'cancelled':
      case 'failed':
        return 'text-red-600'
      case 'overdue':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'issued':
      case 'completed':
      case 'paid':
        return 'bg-green-50 border-green-200'
      case 'pending':
        return 'bg-yellow-50 border-yellow-200'
      case 'cancelled':
      case 'failed':
        return 'bg-red-50 border-red-200'
      case 'overdue':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getLimitStatusIcon = (status: string) => {
    switch (status) {
      case 'within_limit':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'approaching_limit':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />
      case 'exceeded':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getLimitStatusColor = (status: string) => {
    switch (status) {
      case 'within_limit':
        return 'text-green-600'
      case 'approaching_limit':
        return 'text-yellow-600'
      case 'exceeded':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getLimitStatusBgColor = (status: string) => {
    switch (status) {
      case 'within_limit':
        return 'bg-green-50 border-green-200'
      case 'approaching_limit':
        return 'bg-yellow-50 border-yellow-200'
      case 'exceeded':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const handleCreateBackup = async () => {
    try {
      await SupabaseFiscalService.createBackup('manual')
      addToast('success', 'Sucesso', 'Backup criado com sucesso')
      loadFiscalData()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao criar backup')
    }
  }

  const handleExport = () => {
    addToast('info', 'Exportação', 'Funcionalidade de exportação em desenvolvimento')
  }

  const handleCreateInvoice = () => {
    addToast('info', 'Nova Nota Fiscal', 'Funcionalidade de criação em desenvolvimento')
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
          <p className="text-gray-500">Erro ao carregar dados fiscais</p>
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
            <h1 className="text-3xl font-bold text-gray-900">Controle Fiscal</h1>
            <p className="text-gray-600">Emissão de notas fiscais, backup e relatórios</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCreateInvoice} variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Nova Nota
            </Button>
            <Button onClick={handleCreateBackup} variant="outline" size="sm">
              <Save className="w-4 h-4 mr-2" />
              Backup
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={loadFiscalData} variant="outline" size="sm">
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                  Status
                </label>
                <select
                  value={filters.status || 'all'}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos</option>
                  <option value="pending">Pendente</option>
                  <option value="issued">Emitida</option>
                  <option value="cancelled">Cancelada</option>
                  <option value="overdue">Vencida</option>
                </select>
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

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
              { id: 'invoices', label: 'Notas Fiscais', icon: Receipt },
              { id: 'taxes', label: 'Impostos', icon: Calculator },
              { id: 'backup', label: 'Backup', icon: Database },
              { id: 'reports', label: 'Relatórios', icon: FileText },
              { id: 'limits', label: 'Limites', icon: Target },
              { id: 'cancelled', label: 'Canceladas', icon: Trash2 }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Resumo Principal */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Notas</CardTitle>
                  <Receipt className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {summary.totalInvoices}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {summary.pendingInvoices} pendentes
                  </p>
                </CardContent>
              </Card>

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
                    Líquido: {formatCurrency(summary.totalNetRevenue)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Impostos</CardTitle>
                  <Calculator className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {formatCurrency(summary.totalTaxes)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Taxa: {formatPercentage(summary.taxRate)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Ticket Médio</CardTitle>
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {formatCurrency(summary.averageInvoiceValue)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Por nota fiscal
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tendências */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Tendências de Notas Fiscais
                </CardTitle>
                <CardDescription>
                  Evolução das notas fiscais ao longo do tempo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Período</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Notas</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Impostos</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Ticket Médio</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Taxa</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceTrends.slice(-6).map((trend) => (
                        <tr key={trend.period} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm font-medium text-gray-900">
                            {trend.period}
                          </td>
                          <td className="py-3 px-4 text-sm text-blue-600 font-medium">
                            {trend.invoicesCount}
                          </td>
                          <td className="py-3 px-4 text-sm text-green-600 font-medium">
                            {formatCurrency(trend.totalRevenue)}
                          </td>
                          <td className="py-3 px-4 text-sm text-red-600">
                            {formatCurrency(trend.totalTaxes)}
                          </td>
                          <td className="py-3 px-4 text-sm text-purple-600">
                            {formatCurrency(trend.averageInvoiceValue)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatPercentage(trend.taxRate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Notas Fiscais */}
        {activeTab === 'invoices' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Receipt className="w-5 h-5 mr-2" />
                Notas Fiscais
              </CardTitle>
              <CardDescription>
                Lista completa de notas fiscais emitidas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Número</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Cliente</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Data</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Subtotal</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Impostos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Total</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Backup</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {invoice.invoiceNumber}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          <div>
                            <div className="font-medium">{invoice.clientName}</div>
                            <div className="text-xs text-gray-500">{invoice.clientDocument}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {invoice.professionalName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {invoice.serviceName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(invoice.invoiceDate).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(invoice.subtotal)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(invoice.taxAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm font-bold text-green-600">
                          {formatCurrency(invoice.totalAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(invoice.status)}`}>
                            {getStatusIcon(invoice.status)}
                            <span className={`ml-1 ${getStatusColor(invoice.status)}`}>
                              {invoice.status === 'pending' ? 'Pendente' :
                               invoice.status === 'issued' ? 'Emitida' :
                               invoice.status === 'cancelled' ? 'Cancelada' : 'Vencida'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(invoice.backupStatus)}`}>
                            {getStatusIcon(invoice.backupStatus)}
                            <span className={`ml-1 ${getStatusColor(invoice.backupStatus)}`}>
                              {invoice.backupStatus === 'pending' ? 'Pendente' :
                               invoice.backupStatus === 'backed_up' ? 'Backup' : 'Falhou'}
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
        )}

        {/* Cálculo de Impostos */}
        {activeTab === 'taxes' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Cálculo de Impostos
              </CardTitle>
              <CardDescription>
                Detalhamento dos impostos por nota fiscal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Nota Fiscal</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Subtotal</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">ICMS</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">PIS</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">COFINS</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">ISS</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Total Impostos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor Líquido</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Taxa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {taxCalculations.map((tax) => (
                      <tr key={tax.invoiceId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {tax.invoiceNumber}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(tax.subtotal)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(tax.icms)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(tax.pis)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(tax.cofins)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(tax.iss)}
                        </td>
                        <td className="py-3 px-4 text-sm font-bold text-red-600">
                          {formatCurrency(tax.totalTaxes)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600">
                          {formatCurrency(tax.netAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatPercentage(tax.taxRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Backup */}
        {activeTab === 'backup' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2" />
                Registros de Backup
              </CardTitle>
              <CardDescription>
                Histórico de backups do sistema fiscal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Data</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Tipo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Tamanho</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Registros</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Duração</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backupRecords.map((backup) => (
                      <tr key={backup.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {new Date(backup.backupDate).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          <span className="capitalize">{backup.backupType}</span>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(backup.status)}`}>
                            {getStatusIcon(backup.status)}
                            <span className={`ml-1 ${getStatusColor(backup.status)}`}>
                              {backup.status === 'pending' ? 'Pendente' :
                               backup.status === 'completed' ? 'Concluído' : 'Falhou'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatFileSize(backup.fileSize)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {backup.recordsCount}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {backup.backupDuration}ms
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {backup.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Relatórios para Contador */}
        {activeTab === 'reports' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Relatórios para Contador
              </CardTitle>
              <CardDescription>
                Relatórios fiscais para prestação de contas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Período</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Receita Total</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Despesas</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Lucro Líquido</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Impostos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Notas</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Ticket Médio</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Taxa</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accountantReports.map((report) => (
                      <tr key={report.period} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {report.period}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600 font-medium">
                          {formatCurrency(report.totalRevenue)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(report.totalExpenses)}
                        </td>
                        <td className="py-3 px-4 text-sm font-bold text-blue-600">
                          {formatCurrency(report.netProfit)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(report.totalTaxes)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {report.invoicesCount}
                        </td>
                        <td className="py-3 px-4 text-sm text-purple-600">
                          {formatCurrency(report.averageInvoiceValue)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatPercentage(report.taxRate)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatPercentage(report.profitMargin)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Limites Fiscais */}
        {activeTab === 'limits' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Limites Fiscais
              </CardTitle>
              <CardDescription>
                Controle de limites fiscais por período
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Tipo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Período</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Limite</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Atual</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Restante</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Última Atualização</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fiscalLimits.map((limit) => (
                      <tr key={limit.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          <span className="capitalize">{limit.limitType}</span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {limit.limitPeriod}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(limit.limitAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm text-blue-600 font-medium">
                          {formatCurrency(limit.currentAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatCurrency(limit.remainingAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLimitStatusBgColor(limit.status)}`}>
                            {getLimitStatusIcon(limit.status)}
                            <span className={`ml-1 ${getLimitStatusColor(limit.status)}`}>
                              {limit.status === 'within_limit' ? 'Dentro do Limite' :
                               limit.status === 'approaching_limit' ? 'Aproximando' : 'Excedido'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(limit.lastUpdated).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notas Canceladas */}
        {activeTab === 'cancelled' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trash2 className="w-5 h-5 mr-2" />
                Notas Fiscais Canceladas
              </CardTitle>
              <CardDescription>
                Histórico de notas fiscais canceladas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Nota Original</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Data Cancelamento</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Motivo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Cancelado Por</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor Original</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Reembolso</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cancelledInvoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {invoice.originalInvoiceNumber}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(invoice.cancellationDate).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {invoice.cancellationReason}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {invoice.cancelledBy}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(invoice.originalAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600">
                          {formatCurrency(invoice.refundAmount)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(invoice.status)}`}>
                            {getStatusIcon(invoice.status)}
                            <span className={`ml-1 ${getStatusColor(invoice.status)}`}>
                              {invoice.status === 'pending_refund' ? 'Pendente Reembolso' :
                               invoice.status === 'refunded' ? 'Reembolsado' : 'Sem Reembolso'}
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
        )}
      </div>
    </Layout>
  )
}
