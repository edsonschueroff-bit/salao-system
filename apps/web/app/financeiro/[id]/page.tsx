'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Edit, Save, Trash2, Loader2, DollarSign, Calendar, CreditCard, User } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { paymentFormSchema, PaymentFormData, Payment, PAYMENT_STATUS, PAYMENT_METHODS } from '@/lib/schemas'
import { PaymentService } from '@/lib/payment-service'
import { useToast } from '@/components/ui/toast'

export default function PagamentoDetalhesPage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const paymentId = params.id as string

  const [payment, setPayment] = useState<Payment | null>(null)
  const [paymentDetails, setPaymentDetails] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema)
  })

  useEffect(() => {
    if (paymentId) {
      loadPayment()
    }
  }, [paymentId])

  const loadPayment = async () => {
    try {
      setIsLoading(true)
      const details = await PaymentService.getPaymentDetails(paymentId)
      if (details) {
        setPayment(details.payment)
        setPaymentDetails(details)
        reset(details.payment)
      } else {
        addToast({
          title: 'Erro',
          description: 'Pagamento não encontrado',
          type: 'error'
        })
        router.push('/financeiro')
      }
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao carregar pagamento',
        type: 'error'
      })
      router.push('/financeiro')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: PaymentFormData) => {
    try {
      setIsSubmitting(true)
      const updated = await PaymentService.update(paymentId, data)
      if (updated) {
        setPayment(updated)
        setIsEditing(false)
        addToast({
          title: 'Sucesso',
          description: 'Pagamento atualizado com sucesso',
          type: 'success'
        })
        await loadPayment()
      }
    } catch (error: any) {
      addToast({
        title: 'Erro',
        description: error.message || 'Erro ao atualizar pagamento',
        type: 'error'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir este pagamento?')) return

    try {
      setIsSubmitting(true)
      await PaymentService.delete(paymentId)
      addToast({
        title: 'Sucesso',
        description: 'Pagamento excluído com sucesso',
        type: 'success'
      })
      router.push('/financeiro')
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao excluir pagamento',
        type: 'error'
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    if (payment) {
      reset(payment)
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

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </Layout>
    )
  }

  if (!payment || !paymentDetails) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Pagamento não encontrado</p>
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
            <Link href="/financeiro">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Detalhes do Pagamento</h1>
              <p className="text-sm text-gray-500">Informações completas do pagamento</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {!isEditing && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(true)}
                  disabled={isSubmitting}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Content Card */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isEditing ? 'Editar Pagamento' : 'Informações do Pagamento'}
            </CardTitle>
            <CardDescription>
              {isEditing ? 'Modifique os dados abaixo' : 'Detalhes completos do pagamento'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isEditing ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Agendamento (read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Calendar className="w-4 h-4 mr-2" />
                    Agendamento
                  </label>
                  <input
                    type="text"
                    value={`#${payment.appointmentId}`}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    readOnly
                  />
                </div>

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
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Informações do Pagamento</h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Valor</dt>
                        <dd className="text-sm text-gray-900 flex items-center">
                          <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
                          {formatPrice(payment.amount)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Forma de Pagamento</dt>
                        <dd className="text-sm text-gray-900 flex items-center">
                          <CreditCard className="w-4 h-4 mr-2 text-gray-400" />
                          <span className="mr-2">{getMethodInfo(payment.paymentMethod).icon}</span>
                          {getMethodInfo(payment.paymentMethod).label}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Status</dt>
                        <dd>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusInfo(payment.status).color}`}>
                            {getStatusInfo(payment.status).label}
                          </span>
                        </dd>
                      </div>
                      {payment.paidAt && (
                        <div>
                          <dt className="text-sm font-medium text-gray-500">Data do Pagamento</dt>
                          <dd className="text-sm text-gray-900 flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                            {formatDateTime(payment.paidAt)}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Agendamento Relacionado</h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">ID do Agendamento</dt>
                        <dd className="text-sm text-gray-900">#{payment.appointmentId}</dd>
                      </div>
                      {paymentDetails.appointment && (
                        <>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Data</dt>
                            <dd className="text-sm text-gray-900 flex items-center">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                              {formatDate(paymentDetails.appointment.date)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Horário</dt>
                            <dd className="text-sm text-gray-900">
                              {paymentDetails.appointment.startTime} - {paymentDetails.appointment.endTime}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-gray-500">Cliente</dt>
                            <dd className="text-sm text-gray-900 flex items-center">
                              <User className="w-4 h-4 mr-2 text-gray-400" />
                              Cliente #{paymentDetails.appointment.clientId}
                            </dd>
                          </div>
                        </>
                      )}
                    </dl>
                  </div>
                </div>

                {payment.notes && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Observações</h3>
                    <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
                      {payment.notes}
                    </p>
                  </div>
                )}

                <div className="text-sm text-gray-500 pt-4 border-t border-gray-200">
                  <p>Criado em: {formatDateTime(payment.createdAt || '')}</p>
                  {payment.updatedAt && payment.updatedAt !== payment.createdAt && (
                    <p>Atualizado em: {formatDateTime(payment.updatedAt)}</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}



