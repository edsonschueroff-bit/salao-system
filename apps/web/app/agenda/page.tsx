'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Loader2, Calendar, Clock, User, Scissors } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseAppointmentService, Appointment } from '@/lib/supabase-appointment-service'
import { useToast } from '@/components/ui/toast'

const APPOINTMENT_STATUS = [
  { value: 'scheduled', label: 'Agendado', color: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Confirmado', color: 'bg-green-100 text-green-800' },
  { value: 'completed', label: 'Concluído', color: 'bg-purple-100 text-purple-800' },
  { value: 'cancelled', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  { value: 'no_show', label: 'Não Compareceu', color: 'bg-yellow-100 text-yellow-800' }
]

export default function AgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const { addToast } = useToast()

  useEffect(() => {
    loadAppointments()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [appointments, searchTerm, statusFilter, dateFilter])

  const loadAppointments = async () => {
    try {
      setIsLoading(true)
      const data = await SupabaseAppointmentService.getAllAppointments()
      setAppointments(data)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar agendamentos')
    } finally {
      setIsLoading(false)
    }
  }

  const filterAppointments = () => {
    let filtered = appointments

    // Filtro por status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(appointment => appointment.status === statusFilter)
    }

    // Filtro por data
    if (dateFilter) {
      filtered = filtered.filter(appointment => appointment.date === dateFilter)
    }

    // Filtro por busca (cliente, serviço, profissional)
    if (searchTerm) {
      const searchTermLower = searchTerm.toLowerCase()
      filtered = filtered.filter(appointment => {
        const clientName = appointment.client?.name?.toLowerCase() || ''
        const serviceName = appointment.service?.name?.toLowerCase() || ''
        const professionalName = appointment.professional?.name?.toLowerCase() || ''
        const notes = appointment.notes?.toLowerCase() || ''
        
        return clientName.includes(searchTermLower) ||
               serviceName.includes(searchTermLower) ||
               professionalName.includes(searchTermLower) ||
               notes.includes(searchTermLower)
      })
    }

    setFilteredAppointments(filtered)
  }

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await SupabaseAppointmentService.updateAppointmentStatus(id, newStatus)
      await loadAppointments()
      addToast('success', 'Sucesso', 'Status do agendamento atualizado')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao atualizar status')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este agendamento?')) return

    try {
      await SupabaseAppointmentService.deleteAppointment(id)
      await loadAppointments()
      addToast('success', 'Sucesso', 'Agendamento excluído com sucesso')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir agendamento')
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const formatTime = (time: string) => {
    return time
  }

  const getStatusInfo = (status: string) => {
    return APPOINTMENT_STATUS.find(s => s.value === status) || APPOINTMENT_STATUS[0]
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Agenda</h1>
            <p className="text-sm text-gray-500">Gerencie os agendamentos do salão</p>
          </div>
          <Link href="/agenda/novo">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Agendamento
            </Button>
          </Link>
        </div>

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
                    placeholder="Buscar agendamentos..."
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
                  {APPOINTMENT_STATUS.map((status) => (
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
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Horário</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Cliente</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Preço</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-gray-500">
                          Nenhum agendamento encontrado
                        </td>
                      </tr>
                    ) : (
                      filteredAppointments.map((appointment) => {
                        const statusInfo = getStatusInfo(appointment.status)
                        return (
                          <tr key={appointment.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                                {formatDate(appointment.date)}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <Clock className="w-4 h-4 text-gray-400 mr-2" />
                                {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <User className="w-4 h-4 text-gray-400 mr-2" />
                                {appointment.client?.name || `Cliente #${appointment.clientId}`}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <Scissors className="w-4 h-4 text-gray-400 mr-2" />
                                {appointment.service?.name || `Serviço #${appointment.serviceId}`}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center">
                                <User className="w-4 h-4 text-gray-400 mr-2" />
                                {appointment.professional?.name || `Profissional #${appointment.professionalId}`}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-medium">
                              {formatPrice(appointment.price)}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                                {statusInfo.label}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <Link href={`/agenda/${appointment.id}`}>
                                  <Button variant="outline" size="sm">
                                    Ver
                                  </Button>
                                </Link>
                                <select
                                  value={appointment.status}
                                  onChange={(e) => handleStatusChange(appointment.id, e.target.value)}
                                  className="px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                >
                                  {APPOINTMENT_STATUS.map((status) => (
                                    <option key={status.value} value={status.value}>
                                      {status.label}
                                    </option>
                                  ))}
                                </select>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDelete(appointment.id)}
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
