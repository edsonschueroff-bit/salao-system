'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Loader2, DollarSign, Calendar, CreditCard, User } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { paymentFormSchema, PaymentFormData, PAYMENT_STATUS, PAYMENT_METHODS } from '@/lib/schemas'
import { PaymentService } from '@/lib/payment-service'
import { AppointmentService } from '@/lib/appointment-service'
import { useToast } from '@/components/ui/toast'

export default function NovoPagamentoPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [unpaidAppointments, setUnpaidAppointments] = useState<any[]>([])
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors }
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      status: 'pending',
      notes: ''
    },
    mode: 'onChange'
  })

  const watchedAppointmentId = watch('appointmentId')

  useEffect(() => {
    loadUnpaidAppointments()
  }, [])

  useEffect(() => {
    if (watchedAppointmentId) {
      const appointment = unpaidAppointments.find(a => a.id === watchedAppointmentId)
      setSelectedAppointment(appointment)
      if (appointment) {
        setValue('amount', appointment.price)
      }
    }
  }, [watchedAppointmentId, unpaidAppointments, setValue])

  const loadUnpaidAppointments = async () => {
    try {
      const appointments = await PaymentService.getUnpaidAppointments()
      setUnpaidAppointments(appointments)
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error)
      addToast('error', 'Erro', 'Erro ao carregar agendamentos')
    }
  }

  const onSubmit = async (data: PaymentFormData) => {
    try {
      setIsSubmitting(true)

      const result = await PaymentService.createPayment(data)
      
      addToast('success', 'Sucesso', 'Pagamento registrado com sucesso')
      router.push('/financeiro')
    } catch (error) {
      console.error('Erro ao criar pagamento:', error)
      addToast('error', 'Erro', 'Erro ao registrar pagamento')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/financeiro')
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const formatTime = (time: string) => {
    return time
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
          <div className="flex items-center space-x-4">
            <Link href="/financeiro">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Novo Pagamento</h1>
              <p className="text-sm text-gray-500">Registre um novo pagamento</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Informações do Pagamento</CardTitle>
            <CardDescription>Preencha os dados do pagamento</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Agendamento */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  Agendamento *
                </label>
                <select
                  {...register('appointmentId')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione um agendamento</option>
                  {unpaidAppointments.length === 0 ? (
                    <option value="" disabled>Nenhum agendamento não pago encontrado</option>
                  ) : (
                    unpaidAppointments.map((appointment) => (
                      <option key={appointment.id} value={appointment.id}>
                        #{appointment.id} - {formatDate(appointment.date)} {formatTime(appointment.startTime)} - {formatPrice(appointment.price)}
                      </option>
                    ))
                  )}
                </select>
                {errors.appointmentId && (
                  <p className="mt-1 text-sm text-red-600">{errors.appointmentId.message}</p>
                )}
              </div>

              {/* Informações do Agendamento Selecionado */}
              {selectedAppointment && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Detalhes do Agendamento</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Data:</span>
                      <span className="ml-2 font-medium">{formatDate(selectedAppointment.date)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Horário:</span>
                      <span className="ml-2 font-medium">{formatTime(selectedAppointment.startTime)} - {formatTime(selectedAppointment.endTime)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Cliente:</span>
                      <span className="ml-2 font-medium">Cliente #{selectedAppointment.clientId}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Serviço:</span>
                      <span className="ml-2 font-medium">Serviço #{selectedAppointment.serviceId}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Valor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Valor *
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('amount', { valueAsNumber: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.amount && (
                  <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
                )}
              </div>

              {/* Forma de Pagamento */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <CreditCard className="w-4 h-4 mr-2" />
                  Forma de Pagamento *
                </label>
                <select
                  {...register('paymentMethod')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione a forma de pagamento</option>
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.icon} {method.label}
                    </option>
                  ))}
                </select>
                {errors.paymentMethod && (
                  <p className="mt-1 text-sm text-red-600">{errors.paymentMethod.message}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-2">
                      {PAYMENT_STATUS.map((status) => (
                        <label key={status.value} className="flex items-center space-x-2">
                          <input
                            type="radio"
                            value={status.value}
                            checked={field.value === status.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{status.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                />
                {errors.status && (
                  <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
                )}
              </div>

              {/* Observações */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Observações sobre o pagamento..."
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting || unpaidAppointments.length === 0}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar Pagamento
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
