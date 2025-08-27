'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Loader2, DollarSign, Calendar, CreditCard, TrendingUp, Clock } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { PaymentService } from '@/lib/payment-service'
import { Payment, PAYMENT_STATUS, PAYMENT_METHODS } from '@/lib/schemas'
import { useToast } from '@/components/ui/toast'

export default function FinanceiroPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0])
  const [dailyRevenue, setDailyRevenue] = useState<any>(null)
  const { addToast } = useToast()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterPayments()
  }, [payments, searchTerm, statusFilter, dateFilter])

  useEffect(() => {
    loadDailyRevenue()
  }, [dateFilter])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const data = await PaymentService.getAll()
      setPayments(data)
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao carregar pagamentos',
        type: 'error'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadDailyRevenue = async () => {
    try {
      const revenue = await PaymentService.getDailyRevenue(dateFilter)
      setDailyRevenue(revenue)
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao carregar receita diária',
        type: 'error'
      })
    }
  }

  const filterPayments = () => {
    let filtered = payments

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(payment => payment.status === statusFilter)
    }

    // Filtro por data
    if (dateFilter) {
      filtered = filtered.filter(payment => {
        const paymentDate = payment.createdAt?.split('T')[0]
        return paymentDate === dateFilter
      })
    }

    // Filtro por busca
    if (searchTerm) {
      filtered = filtered.filter(payment => {
        return payment.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
               payment.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      })
    }

    setFilteredPayments(filtered)
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await PaymentService.updateStatus(id, newStatus)
      await loadData()
      await loadDailyRevenue()
      addToast({
        title: 'Sucesso',
        description: 'Status do pagamento atualizado',
        type: 'success'
      })
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao atualizar status',
        type: 'error'
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este pagamento?')) return

    try {
      await PaymentService.delete(id)
      await loadData()
      await loadDailyRevenue()
      addToast({
        title: 'Sucesso',
        description: 'Pagamento excluído com sucesso',
        type: 'success'
      })
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao excluir pagamento',
        type: 'error'
      })
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString('pt-BR')
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const getStatusInfo = (status: string) => {
    return PAYMENT_STATUS.find(s => s.value === status) || PAYMENT_STATUS[0]
  }

  const getMethodInfo = (method: string) => {
    return PAYMENT_METHODS.find(m => m.value === method) || PAYMENT_METHODS[0]
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Financeiro</h1>
            <p className="text-sm text-gray-500">Controle financeiro do salão</p>
          </div>
          <Link href="/financeiro/novo">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Pagamento
            </Button>
          </Link>
        </div>

        {/* Revenue Overview */}
        {dailyRevenue && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Receita Total</p>
                    <p className="text-2xl font-bold text-gray-900">{formatPrice(dailyRevenue.total)}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pago</p>
                    <p className="text-2xl font-bold text-green-600">{formatPrice(dailyRevenue.paid)}</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Pendente</p>
                    <p className="text-2xl font-bold text-yellow-600">{formatPrice(dailyRevenue.pending)}</p>
                  </div>
                  <Clock className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Transações</p>
                    <p className="text-2xl font-bold text-blue-600">{dailyRevenue.count}</p>
                  </div>
                  <CreditCard className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Content */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar pagamentos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Date Filter */}
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">Todos os status</option>
                  {PAYMENT_STATUS.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Data</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Agendamento</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Forma</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-8 text-gray-500">
                          Nenhum pagamento encontrado
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((payment) => {
                        const statusInfo = getStatusInfo(payment.status)
                        const methodInfo = getMethodInfo(payment.paymentMethod)
                        return (
                          <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                                {formatDate(payment.createdAt || '')}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <span className="text-sm font-medium">#{payment.appointmentId}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-medium">
                              {formatPrice(payment.amount)}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <span className="mr-2">{methodInfo.icon}</span>
                                <span className="text-sm">{methodInfo.label}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Link href={`/financeiro/${payment.id}`}>
                                  <Button variant="outline" size="sm">
                                    Ver
                                  </Button>
                                </Link>
                                <select
                                  value={payment.status}
                                  onChange={(e) => handleStatusChange(payment.id!, e.target.value)}
                                  className="px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                >
                                  {PAYMENT_STATUS.map((status) => (
                                    <option key={status.value} value={status.value}>
                                      {status.label}
                                    </option>
                                  ))}
                                </select>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(payment.id!)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  Excluir
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })
                    )}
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



