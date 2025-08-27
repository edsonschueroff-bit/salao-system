'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@salon-system/ui'
import { 
  Users, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Star,
  Download,
  RefreshCw,
  ArrowLeft,
  UserCheck,
  Clock,
  Target
} from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'
import { SupabaseReportsService, ClientReport } from '@/lib/supabase-reports-service'

export default function RelatorioClientesPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState('30')
  const [sortBy, setSortBy] = useState('totalSpent')
  const [clientReports, setClientReports] = useState<ClientReport[]>([])

  useEffect(() => {
    loadClientReports()
  }, [period])

  const loadClientReports = async () => {
    try {
      setIsLoading(true)
      
      const endDate = new Date().toISOString().split('T')[0]
      const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      
      const data = await SupabaseReportsService.getClientReports(startDate, endDate)
      setClientReports(data)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar relatório de clientes')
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

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getPeriodLabel = (days: string) => {
    switch (days) {
      case '7': return '7 dias'
      case '30': return '30 dias'
      case '90': return '90 dias'
      case '365': return '1 ano'
      default: return `${days} dias`
    }
  }

  const sortClients = (clients: ClientReport[]) => {
    return [...clients].sort((a, b) => {
      switch (sortBy) {
        case 'totalSpent':
          return b.totalSpent - a.totalSpent
        case 'totalAppointments':
          return b.totalAppointments - a.totalAppointments
        case 'lastVisit':
          return new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime()
        default:
          return b.totalSpent - a.totalSpent
      }
    })
  }

  const getClientCategory = (totalSpent: number) => {
    if (totalSpent >= 1000) return { label: 'VIP', color: 'bg-purple-100 text-purple-800' }
    if (totalSpent >= 500) return { label: 'Premium', color: 'bg-blue-100 text-blue-800' }
    if (totalSpent >= 200) return { label: 'Regular', color: 'bg-green-100 text-green-800' }
    return { label: 'Novo', color: 'bg-gray-100 text-gray-800' }
  }

  const exportReport = () => {
    addToast('info', 'Exportação', 'Relatório de clientes será exportado em breve')
  }

  const sortedClients = sortClients(clientReports)
  const totalRevenue = clientReports.reduce((sum, client) => sum + client.totalSpent, 0)
  const totalAppointments = clientReports.reduce((sum, client) => sum + client.totalAppointments, 0)
  const averageTicket = totalAppointments > 0 ? totalRevenue / totalAppointments : 0

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <TableLoading />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/relatorios-gerenciais">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Relatório de Clientes</h1>
              <p className="text-sm text-gray-500">Análise detalhada do comportamento dos clientes</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
                <SelectItem value="90">90 dias</SelectItem>
                <SelectItem value="365">1 ano</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="totalSpent">Maior Gasto</SelectItem>
                <SelectItem value="totalAppointments">Mais Frequente</SelectItem>
                <SelectItem value="lastVisit">Última Visita</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={loadClientReports} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button onClick={exportReport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Clientes</p>
                  <p className="text-2xl font-bold text-gray-900">{clientReports.length}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Receita Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(averageTicket)}</p>
                </div>
                <Target className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Agendamentos</p>
                  <p className="text-2xl font-bold text-gray-900">{totalAppointments}</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lista de Clientes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Ranking de Clientes - Últimos {getPeriodLabel(period)}
            </CardTitle>
            <CardDescription>
              Clientes ordenados por {sortBy === 'totalSpent' ? 'maior gasto' : sortBy === 'totalAppointments' ? 'mais frequente' : 'última visita'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sortedClients.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Rank</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Cliente</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Agendamentos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Total Gasto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Ticket Médio</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Última Visita</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço Favorito</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedClients.map((client, index) => {
                      const category = getClientCategory(client.totalSpent)
                      const averageTicket = client.totalAppointments > 0 ? client.totalSpent / client.totalAppointments : 0
                      
                      return (
                        <tr key={client.clientId} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{client.clientName}</p>
                              <p className="text-sm text-gray-500">ID: {client.clientId}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${category.color}`}>
                              {category.label}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1 text-gray-500" />
                              <span className="font-medium">{client.totalAppointments}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1 text-green-600" />
                              <span className="font-medium text-green-600">{formatCurrency(client.totalSpent)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-medium">{formatCurrency(averageTicket)}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1 text-gray-500" />
                              <span className="text-sm">{formatDate(client.lastVisit)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-600">{client.favoriteService || 'N/A'}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum dado de cliente disponível</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}



