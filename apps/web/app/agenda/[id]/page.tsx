'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Trash2, Calendar, Clock, User, Scissors, FileText, Loader2 } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseAppointmentService, Appointment } from '@/lib/supabase-appointment-service'
import { SupabaseUserService } from '@/lib/supabase-user-service'
import { SupabaseServiceService } from '@/lib/supabase-service-service'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const appointmentSchema = z.object({
  clientId: z.string().min(1, 'Selecione um cliente'),
  serviceId: z.string().min(1, 'Selecione um serviço'),
  professionalId: z.string().min(1, 'Selecione um profissional'),
  date: z.string().min(1, 'Selecione uma data'),
  startTime: z.string().min(1, 'Selecione um horário'),
  status: z.enum(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']).default('scheduled'),
  notes: z.string().optional()
})

type AppointmentFormData = z.infer<typeof appointmentSchema>

const APPOINTMENT_STATUS = [
  { value: 'scheduled', label: 'Agendado', color: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Confirmado', color: 'bg-green-100 text-green-800' },
  { value: 'completed', label: 'Concluído', color: 'bg-purple-100 text-purple-800' },
  { value: 'cancelled', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  { value: 'no_show', label: 'Não Compareceu', color: 'bg-yellow-100 text-yellow-800' }
]

export default function EditarAgendamentoPage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [clients, setClients] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [professionals, setProfessionals] = useState<any[]>([])
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [selectedService, setSelectedService] = useState<any>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema)
  })

  const appointmentId = params.id as string
  const watchedDate = watch('date')
  const watchedProfessionalId = watch('professionalId')
  const watchedServiceId = watch('serviceId')
  const watchedStartTime = watch('startTime')

  // Carregar dados iniciais
  useEffect(() => {
    loadInitialData()
  }, [])

  // Carregar slots disponíveis quando mudar data, profissional ou serviço
  useEffect(() => {
    if (watchedDate && watchedProfessionalId && watchedServiceId && selectedService) {
      loadAvailableSlots()
    }
  }, [watchedDate, watchedProfessionalId, watchedServiceId, selectedService])

  // Atualizar serviço selecionado
  useEffect(() => {
    if (watchedServiceId) {
      const service = services.find(s => s.id === watchedServiceId)
      setSelectedService(service)
    }
  }, [watchedServiceId, services])

  const loadInitialData = async () => {
    try {
      setIsLoading(true)
      
      const [appointmentData, clientsData, servicesData, professionalsData] = await Promise.all([
        SupabaseAppointmentService.getAppointmentById(appointmentId),
        SupabaseUserService.getActiveClients(),
        SupabaseServiceService.getAllServices(),
        SupabaseUserService.getActiveProfessionals()
      ])

      if (!appointmentData) {
        addToast('error', 'Erro', 'Agendamento não encontrado')
        router.push('/agenda')
        return
      }

      setAppointment(appointmentData)
      setClients(clientsData)
      setServices(servicesData)
      setProfessionals(professionalsData)

      // Preencher formulário
      setValue('clientId', appointmentData.clientId, { shouldValidate: true })
      setValue('serviceId', appointmentData.serviceId, { shouldValidate: true })
      setValue('professionalId', appointmentData.professionalId, { shouldValidate: true })
      setValue('date', appointmentData.date, { shouldValidate: true })
      setValue('startTime', appointmentData.startTime, { shouldValidate: true })
      setValue('status', appointmentData.status, { shouldValidate: true })
      setValue('notes', appointmentData.notes || '', { shouldValidate: true })

      // Definir serviço selecionado
      const service = servicesData.find(s => s.id === appointmentData.serviceId)
      setSelectedService(service)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados')
      router.push('/agenda')
    } finally {
      setIsLoading(false)
    }
  }

  const loadAvailableSlots = async () => {
    try {
      const slots = await SupabaseAppointmentService.getAvailableTimeSlots(
        watchedProfessionalId,
        watchedDate,
        selectedService.duration
      )
      setAvailableSlots(slots)
      
      // Limpar horário selecionado se não estiver mais disponível
      if (watchedStartTime && !slots.includes(watchedStartTime)) {
        setValue('startTime', '', { shouldValidate: true })
      }
    } catch (error) {
      console.error('Erro ao carregar slots disponíveis:', error)
      setAvailableSlots([])
    }
  }

  const calculateEndTime = (startTime: string, duration: number): string => {
    const start = new Date(`2000-01-01T${startTime}`)
    const end = new Date(start.getTime() + duration * 60000)
    return end.toTimeString().slice(0, 5)
  }

  const onSubmit = async (data: AppointmentFormData) => {
    try {
      setIsSaving(true)

      if (!selectedService) {
        addToast('error', 'Erro', 'Serviço não encontrado')
        return
      }

      const endTime = calculateEndTime(data.startTime, selectedService.duration)

      // Verificar conflitos (excluindo o próprio agendamento)
      const hasConflict = await SupabaseAppointmentService.checkConflicts(
        data.professionalId,
        data.date,
        data.startTime,
        endTime,
        appointmentId
      )

      if (hasConflict) {
        addToast('error', 'Erro', 'Horário não disponível')
        return
      }

      await SupabaseAppointmentService.updateAppointment(appointmentId, {
        clientId: data.clientId,
        serviceId: data.serviceId,
        professionalId: data.professionalId,
        date: data.date,
        startTime: data.startTime,
        endTime: endTime,
        status: data.status,
        notes: data.notes,
        price: selectedService.price
      })

      addToast('success', 'Sucesso', 'Agendamento atualizado com sucesso')
      router.push('/agenda')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao atualizar agendamento')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!appointment || !confirm(`Tem certeza que deseja excluir o agendamento? Esta ação não pode ser desfeita.`)) {
      return
    }

    try {
      setIsDeleting(true)
      await SupabaseAppointmentService.deleteAppointment(appointmentId)
      addToast('success', 'Sucesso', 'Agendamento excluído com sucesso')
      router.push('/agenda')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir agendamento')
    } finally {
      setIsDeleting(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    
    if (hours > 0) {
      return `${hours}h${mins > 0 ? ` ${mins}min` : ''}`
    }
    return `${mins}min`
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Carregando agendamento...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/agenda">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Editar Agendamento</h1>
              <p className="text-sm text-gray-500">Atualize as informações do agendamento</p>
            </div>
          </div>
          <Button
            variant="outline"
            className="text-red-600 hover:text-red-700"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Excluindo...' : 'Excluir Agendamento'}
          </Button>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Informações do Agendamento
            </CardTitle>
            <CardDescription>
              Atualize os dados do agendamento. Os campos marcados com * são obrigatórios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Cliente e Serviço */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="clientId" className="block text-sm font-medium text-gray-700 mb-2">
                    Cliente *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      {...register('clientId')}
                      id="clientId"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione um cliente</option>
                      {clients.map(client => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.clientId && (
                    <p className="mt-1 text-sm text-red-600">{errors.clientId.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="serviceId" className="block text-sm font-medium text-gray-700 mb-2">
                    Serviço *
                  </label>
                  <div className="relative">
                    <Scissors className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      {...register('serviceId')}
                      id="serviceId"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione um serviço</option>
                      {services.map(service => (
                        <option key={service.id} value={service.id}>
                          {service.name} - {formatPrice(service.price)} ({formatDuration(service.duration)})
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.serviceId && (
                    <p className="mt-1 text-sm text-red-600">{errors.serviceId.message}</p>
                  )}
                </div>
              </div>

              {/* Profissional e Data */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="professionalId" className="block text-sm font-medium text-gray-700 mb-2">
                    Profissional *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <select
                      {...register('professionalId')}
                      id="professionalId"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Selecione um profissional</option>
                      {professionals.map(professional => (
                        <option key={professional.id} value={professional.id}>
                          {professional.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.professionalId && (
                    <p className="mt-1 text-sm text-red-600">{errors.professionalId.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                    Data *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      {...register('date')}
                      type="date"
                      id="date"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
                  )}
                </div>
              </div>

              {/* Horário de Início */}
              <div>
                <label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-2">
                  Horário de Início *
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    {...register('startTime')}
                    id="startTime"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!watchedDate || !watchedProfessionalId || !watchedServiceId}
                  >
                    <option value="">
                      {!watchedDate || !watchedProfessionalId || !watchedServiceId
                        ? 'Selecione data, profissional e serviço primeiro'
                        : 'Selecione um horário disponível'
                      }
                    </option>
                    {availableSlots.map(slot => (
                      <option key={slot} value={slot}>
                        {slot}
                        {selectedService && ` - ${calculateEndTime(slot, selectedService.duration)}`}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.startTime && (
                  <p className="mt-1 text-sm text-red-600">{errors.startTime.message}</p>
                )}
                {watchedStartTime && selectedService && (
                  <p className="mt-1 text-sm text-gray-600">
                    Duração: {formatDuration(selectedService.duration)} | 
                    Preço: {formatPrice(selectedService.price)}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  {...register('status')}
                  id="status"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {APPOINTMENT_STATUS.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Observações */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                  <textarea
                    {...register('notes')}
                    id="notes"
                    rows={3}
                    placeholder="Observações sobre o agendamento..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Link href="/agenda">
                  <Button variant="outline" type="button">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
