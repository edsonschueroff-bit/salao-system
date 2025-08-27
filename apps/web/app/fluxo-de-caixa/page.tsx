'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Calendar, DollarSign, TrendingUp, TrendingDown, RefreshCw, BarChart3 } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseCashFlowService, CashFlowEntry, CashFlowStats } from '@/lib/supabase-cash-flow-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

const CASH_FLOW_STATUS = {
  confirmed: { label: 'Confirmado', color: 'bg-green-100 text-green-800', icon: '✓' },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800', icon: '✗' }
}

const CASH_FLOW_TYPE = {
  income: { label: 'Entrada', color: 'bg-green-100 text-green-800', icon: '↑' },
  expense: { label: 'Saída', color: 'bg-red-100 text-red-800', icon: '↓' }
}

const CASH_FLOW_SOURCE = {
  appointment: { label: 'Agendamento', color: 'bg-blue-100 text-blue-800' },
  payable: { label: 'Conta a Pagar', color: 'bg-orange-100 text-orange-800' },
  receivable: { label: 'Conta a Receber', color: 'bg-purple-100 text-purple-800' },
  manual: { label: 'Manual', color: 'bg-gray-100 text-gray-800' }
}

export default function FluxoDeCaixaPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [entries, setEntries] = useState<CashFlowEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<CashFlowEntry[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending' | 'cancelled'>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | 'appointment' | 'payable' | 'receivable' | 'manual'>('all')
  const [dateFilter, setDateFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<CashFlowStats>({
    totalIncome: 0,
    totalExpense: 0,
    netCashFlow: 0,
    pendingIncome: 0,
    pendingExpense: 0,
    confirmedIncome: 0,
    confirmedExpense: 0
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterEntries()
  }, [entries, searchTerm, typeFilter, statusFilter, sourceFilter, dateFilter])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [entriesData, statsData] = await Promise.all([
        SupabaseCashFlowService.getAllCashFlowEntries(),
        SupabaseCashFlowService.getCashFlowStats()
      ])
      setEntries(entriesData)
      setStats(statsData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados do fluxo de caixa')
    } finally {
      setIsLoading(false)
    }
  }

  const filterEntries = () => {
    let filtered = entries

    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(entry => entry.type === typeFilter)
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(entry => entry.status === statusFilter)
    }

    if (sourceFilter !== 'all') {
      filtered = filtered.filter(entry => entry.source === sourceFilter)
    }

    if (dateFilter) {
      filtered = filtered.filter(entry => entry.date === dateFilter)
    }

    setFilteredEntries(filtered)
  }

  const handleSync = async () => {
    try {
      await Promise.all([
        SupabaseCashFlowService.syncFromAppointments(),
        SupabaseCashFlowService.syncFromPayables(),
        SupabaseCashFlowService.syncFromReceivables()
      ])
      
      addToast('success', 'Sincronização', 'Dados sincronizados com sucesso')
      
      loadData()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao sincronizar dados')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta entrada?')) return

    try {
      await SupabaseCashFlowService.deleteCashFlowEntry(id)
      addToast('success', 'Sucesso', 'Entrada excluída com sucesso')
      loadData()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir entrada')
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  if (isLoading) {
    return (
      <Layout>
        <TableLoading />
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Fluxo de Caixa</h1>
            <p className="text-gray-600">Controle de entradas e saídas financeiras</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSync} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Sincronizar
            </Button>
            <Link href="/fluxo-de-caixa/novo">
              <Button size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Nova Entrada
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Entradas</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalIncome)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.confirmedIncome)} confirmadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Saídas</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {formatCurrency(stats.totalExpense)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.confirmedExpense)} confirmadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Fluxo Líquido</CardTitle>
              <BarChart3 className="h-4 w-4 text-blue-600" />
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

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {formatCurrency(stats.pendingIncome + stats.pendingExpense)}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(stats.pendingIncome)} entradas, {formatCurrency(stats.pendingExpense)} saídas
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Descrição ou categoria..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as any)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos</option>
                  <option value="income">Entradas</option>
                  <option value="expense">Saídas</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos</option>
                  <option value="confirmed">Confirmados</option>
                  <option value="pending">Pendentes</option>
                  <option value="cancelled">Cancelados</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Origem
                </label>
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as any)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todas</option>
                  <option value="appointment">Agendamentos</option>
                  <option value="payable">Contas a Pagar</option>
                  <option value="receivable">Contas a Receber</option>
                  <option value="manual">Manual</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data
                </label>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Entries Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Entradas do Fluxo de Caixa</CardTitle>
            <CardDescription>
              {filteredEntries.length} entrada(s) encontrada(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Data</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Tipo</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Descrição</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Valor</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Origem</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map((entry) => (
                    <tr key={entry.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {formatDate(entry.date)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${CASH_FLOW_TYPE[entry.type].color}`}>
                          {CASH_FLOW_TYPE[entry.type].icon} {CASH_FLOW_TYPE[entry.type].label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {entry.category}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-900">
                        {entry.description}
                      </td>
                      <td className={`py-3 px-4 text-sm font-medium ${entry.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(entry.amount)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${CASH_FLOW_STATUS[entry.status].color}`}>
                          {CASH_FLOW_STATUS[entry.status].icon} {CASH_FLOW_STATUS[entry.status].label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${CASH_FLOW_SOURCE[entry.source].color}`}>
                          {CASH_FLOW_SOURCE[entry.source].label}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Link href={`/fluxo-de-caixa/${entry.id}`}>
                            <Button variant="outline" size="sm">
                              Editar
                            </Button>
                          </Link>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(entry.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
