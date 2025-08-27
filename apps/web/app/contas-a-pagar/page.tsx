'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Calendar, DollarSign, Building2, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabasePayablesService, Payable } from '@/lib/supabase-payables-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

const PAYABLE_STATUS = [
  { value: 'pending', label: 'Pendente', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  { value: 'paid', label: 'Pago', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  { value: 'overdue', label: 'Vencido', color: 'bg-red-100 text-red-800', icon: AlertTriangle },
  { value: 'cancelled', label: 'Cancelado', color: 'bg-gray-100 text-gray-800', icon: XCircle }
]

const PAYABLE_TYPE = [
  { value: 'fixed', label: 'Fixa', color: 'bg-blue-100 text-blue-800' },
  { value: 'variable', label: 'Variável', color: 'bg-purple-100 text-purple-800' },
  { value: 'occasional', label: 'Eventual', color: 'bg-orange-100 text-orange-800' }
]

export default function ContasAPagarPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [payables, setPayables] = useState<Payable[]>([])
  const [filteredPayables, setFilteredPayables] = useState<Payable[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => {
    loadPayables()
  }, [])

  useEffect(() => {
    filterPayables()
  }, [payables, searchTerm, statusFilter, typeFilter])

  const loadPayables = async () => {
    try {
      setIsLoading(true)
      const data = await SupabasePayablesService.getAllPayables()
      setPayables(data)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar contas a pagar')
    } finally {
      setIsLoading(false)
    }
  }

  const filterPayables = () => {
    let filtered = payables

    // Filtro por busca
    if (searchTerm) {
      filtered = filtered.filter(payable =>
        payable.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payable.supplier?.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(payable => payable.status === statusFilter)
    }

    // Filtro por tipo
    if (typeFilter !== 'all') {
      filtered = filtered.filter(payable => payable.type === typeFilter)
    }

    setFilteredPayables(filtered)
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await SupabasePayablesService.updatePayableStatus(id, newStatus)
      addToast('success', 'Sucesso', 'Status atualizado com sucesso')
      loadPayables()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao atualizar status')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta conta a pagar?')) {
      return
    }

    try {
      await SupabasePayablesService.deletePayable(id)
      addToast('success', 'Sucesso', 'Conta a pagar excluída com sucesso')
      loadPayables()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir conta a pagar')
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

  const getStatusInfo = (status: string) => {
    return PAYABLE_STATUS.find(s => s.value === status) || PAYABLE_STATUS[0]
  }

  const getTypeInfo = (type: string) => {
    return PAYABLE_TYPE.find(t => t.value === type) || PAYABLE_TYPE[1]
  }

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getTotalAmount = () => {
    return filteredPayables.reduce((total, payable) => total + payable.amount, 0)
  }

  const getPendingAmount = () => {
    return filteredPayables
      .filter(payable => payable.status === 'pending')
      .reduce((total, payable) => total + payable.amount, 0)
  }

  const getOverdueAmount = () => {
    return filteredPayables
      .filter(payable => payable.status === 'overdue')
      .reduce((total, payable) => total + payable.amount, 0)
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
            <h1 className="text-2xl font-bold text-gray-900">Contas a Pagar</h1>
            <p className="text-sm text-gray-500">Gerencie todas as contas a pagar do salão</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link href="/contas-a-pagar/fornecedores">
              <Button variant="outline">
                <Building2 className="w-4 h-4 mr-2" />
                Fornecedores
              </Button>
            </Link>
            <Link href="/contas-a-pagar/novo">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Nova Conta
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(getTotalAmount())}</p>
                </div>
                <DollarSign className="w-8 h-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pendentes</p>
                  <p className="text-2xl font-bold text-yellow-600">{formatCurrency(getPendingAmount())}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Vencidas</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(getOverdueAmount())}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Contas</p>
                  <p className="text-2xl font-bold text-gray-900">{filteredPayables.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-gray-400" />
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
                    placeholder="Buscar por descrição ou fornecedor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos os Status</option>
                  {PAYABLE_STATUS.map(status => (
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos os Tipos</option>
                  {PAYABLE_TYPE.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payables Table */}
        <Card>
          <CardHeader>
            <CardTitle>Contas a Pagar</CardTitle>
            <CardDescription>
              {filteredPayables.length} conta(s) encontrada(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredPayables.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhuma conta a pagar encontrada</p>
                <Link href="/contas-a-pagar/novo">
                  <Button className="mt-4">
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Primeira Conta
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Fornecedor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Descrição</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Vencimento</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Tipo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayables.map((payable) => {
                      const statusInfo = getStatusInfo(payable.status)
                      const typeInfo = getTypeInfo(payable.type)
                      const daysUntilDue = getDaysUntilDue(payable.dueDate)
                      const isOverdue = daysUntilDue < 0 && payable.status === 'pending'

                      return (
                        <tr key={payable.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                              {payable.supplier?.name || `Fornecedor #${payable.supplierId}`}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{payable.description}</p>
                              {payable.installments && payable.installments > 1 && (
                                <p className="text-sm text-gray-500">
                                  Parcela {payable.installmentNumber}/{payable.installments}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">
                              {formatCurrency(payable.amount)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-gray-900">{formatDate(payable.dueDate)}</p>
                              {isOverdue ? (
                                <p className="text-sm text-red-600">
                                  Vencida há {Math.abs(daysUntilDue)} dia(s)
                                </p>
                              ) : daysUntilDue <= 7 && payable.status === 'pending' ? (
                                <p className="text-sm text-yellow-600">
                                  Vence em {daysUntilDue} dia(s)
                                </p>
                              ) : null}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                              <statusInfo.icon className="w-3 h-3 mr-1" />
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${typeInfo.color}`}>
                              {typeInfo.label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <Link href={`/contas-a-pagar/${payable.id}`}>
                                <Button variant="outline" size="sm">
                                  Editar
                                </Button>
                              </Link>
                              {payable.status === 'pending' && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleStatusChange(payable.id, 'paid')}
                                  className="text-green-600 hover:text-green-700"
                                >
                                  Marcar Pago
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDelete(payable.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                Excluir
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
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
