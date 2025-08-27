'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Calendar, DollarSign, User, AlertTriangle, CheckCircle, XCircle, Clock, Receipt } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseReceivablesService, Receivable } from '@/lib/supabase-receivables-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

const RECEIVABLE_STATUS = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Pendente' },
  { value: 'paid', label: 'Pago' },
  { value: 'overdue', label: 'Vencido' },
  { value: 'cancelled', label: 'Cancelado' }
]

const RECEIVABLE_TYPE = [
  { value: 'all', label: 'Todos' },
  { value: 'service', label: 'Serviço' },
  { value: 'package', label: 'Pacote' },
  { value: 'installment', label: 'Parcelamento' },
  { value: 'other', label: 'Outro' }
]

export default function ContasAReceberPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [receivables, setReceivables] = useState<Receivable[]>([])
  const [filteredReceivables, setFilteredReceivables] = useState<Receivable[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    paid: 0,
    overdue: 0
  })

  useEffect(() => {
    loadReceivables()
  }, [])

  useEffect(() => {
    filterReceivables()
  }, [receivables, searchTerm, statusFilter, typeFilter])

  const loadReceivables = async () => {
    try {
      setIsLoading(true)
      const [receivablesData, statsData] = await Promise.all([
        SupabaseReceivablesService.getAllReceivables(),
        SupabaseReceivablesService.getReceivablesStats()
      ])
      
      setReceivables(receivablesData)
      setStats(statsData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar contas a receber')
    } finally {
      setIsLoading(false)
    }
  }

  const filterReceivables = () => {
    let filtered = receivables

    // Filtro por busca
    if (searchTerm) {
      filtered = filtered.filter(receivable =>
        receivable.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        receivable.client?.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(receivable => receivable.status === statusFilter)
    }

    // Filtro por tipo
    if (typeFilter !== 'all') {
      filtered = filtered.filter(receivable => receivable.type === typeFilter)
    }

    setFilteredReceivables(filtered)
  }

  const handleStatusChange = async (receivableId: string, newStatus: string) => {
    try {
      await SupabaseReceivablesService.updateReceivableStatus(receivableId, newStatus)
      addToast('success', 'Sucesso', 'Status atualizado com sucesso')
      loadReceivables() // Recarregar dados
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao atualizar status')
    }
  }

  const handleDelete = async (receivableId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta conta a receber?')) {
      return
    }

    try {
      await SupabaseReceivablesService.deleteReceivable(receivableId)
      addToast('success', 'Sucesso', 'Conta a receber excluída com sucesso')
      loadReceivables() // Recarregar dados
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir conta a receber')
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      paid: { label: 'Pago', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      overdue: { label: 'Vencido', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
      cancelled: { label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: XCircle }
    }

    const config = statusConfig[status as keyof typeof statusConfig]
    const Icon = config.icon

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    )
  }

  const getTypeBadge = (type: string) => {
    const typeConfig = {
      service: { label: 'Serviço', color: 'bg-blue-100 text-blue-800' },
      package: { label: 'Pacote', color: 'bg-purple-100 text-purple-800' },
      installment: { label: 'Parcelamento', color: 'bg-orange-100 text-orange-800' },
      other: { label: 'Outro', color: 'bg-gray-100 text-gray-800' }
    }

    const config = typeConfig[type as keyof typeof typeConfig]

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    )
  }

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date()
  }

  const isUpcoming = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= 7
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contas a Receber</h1>
            <p className="text-sm text-gray-500">Gerencie todas as contas a receber do salão</p>
          </div>
          <Link href="/contas-a-receber/novo">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Nova Conta
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.total)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="w-8 h-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pendente</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.pending)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pago</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.paid)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Vencido</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.overdue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar por descrição ou cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {RECEIVABLE_STATUS.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {RECEIVABLE_TYPE.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Receivables Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Receipt className="w-5 h-5 mr-2" />
              Contas a Receber ({filteredReceivables.length})
            </CardTitle>
            <CardDescription>
              Lista de todas as contas a receber do salão
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredReceivables.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhuma conta a receber encontrada</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descrição
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Valor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vencimento
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tipo
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredReceivables.map((receivable) => (
                      <tr key={receivable.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <User className="w-4 h-4 text-gray-400 mr-2" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {receivable.client?.name || 'Cliente não encontrado'}
                              </div>
                              {receivable.client?.email && (
                                <div className="text-sm text-gray-500">{receivable.client.email}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{receivable.description}</div>
                          {receivable.installments && receivable.installments > 1 && (
                            <div className="text-sm text-gray-500">
                              Parcela {receivable.installmentNumber} de {receivable.installments}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {formatCurrency(receivable.amount)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                            <div>
                              <div className={`text-sm font-medium ${
                                isOverdue(receivable.dueDate) ? 'text-red-600' : 
                                isUpcoming(receivable.dueDate) ? 'text-yellow-600' : 'text-gray-900'
                              }`}>
                                {formatDate(receivable.dueDate)}
                              </div>
                              {isOverdue(receivable.dueDate) && (
                                <div className="text-xs text-red-500">Vencido</div>
                              )}
                              {isUpcoming(receivable.dueDate) && (
                                <div className="text-xs text-yellow-500">Próximo</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(receivable.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getTypeBadge(receivable.type)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Link href={`/contas-a-receber/${receivable.id}`}>
                              <Button variant="outline" size="sm">
                                Editar
                              </Button>
                            </Link>
                            {receivable.status === 'pending' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleStatusChange(receivable.id, 'paid')}
                                className="text-green-600 hover:text-green-700"
                              >
                                Marcar Pago
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(receivable.id)}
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
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
