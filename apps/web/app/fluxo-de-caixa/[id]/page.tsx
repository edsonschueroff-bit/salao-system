'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Trash2, Calendar, DollarSign, FileText, TrendingUp, TrendingDown } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseCashFlowService, CashFlowEntry } from '@/lib/supabase-cash-flow-service'
import { useToast } from '@/components/ui/toast'
import { PageLoading } from '@/components/ui/loading'

const cashFlowSchema = z.object({
  date: z.string().min(1, 'Data é obrigatória'),
  type: z.enum(['income', 'expense'], { required_error: 'Tipo é obrigatório' }),
  category: z.string().min(2, 'Categoria deve ter pelo menos 2 caracteres'),
  description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  paymentMethod: z.string().optional(),
  status: z.enum(['confirmed', 'pending', 'cancelled']),
  source: z.enum(['appointment', 'payable', 'receivable', 'manual']),
  sourceId: z.string().optional(),
  notes: z.string().optional()
})

type CashFlowFormData = z.infer<typeof cashFlowSchema>

const CASH_FLOW_STATUS = {
  confirmed: { label: 'Confirmado', color: 'bg-green-100 text-green-800' },
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' }
}

const CASH_FLOW_SOURCE = {
  appointment: { label: 'Agendamento', color: 'bg-blue-100 text-blue-800' },
  payable: { label: 'Conta a Pagar', color: 'bg-orange-100 text-orange-800' },
  receivable: { label: 'Conta a Receber', color: 'bg-purple-100 text-purple-800' },
  manual: { label: 'Manual', color: 'bg-gray-100 text-gray-800' }
}

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Dinheiro' },
  { value: 'credit_card', label: 'Cartão de Crédito' },
  { value: 'debit_card', label: 'Cartão de Débito' },
  { value: 'pix', label: 'PIX' },
  { value: 'transfer', label: 'Transferência' },
  { value: 'other', label: 'Outro' }
]

export default function EditarEntradaFluxoCaixaPage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [entry, setEntry] = useState<CashFlowEntry | null>(null)

  const entryId = params.id as string

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<CashFlowFormData>({
    resolver: zodResolver(cashFlowSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      type: 'income',
      status: 'confirmed',
      source: 'manual'
    }
  })

  const watchType = watch('type')

  useEffect(() => {
    loadEntry()
  }, [entryId])

  const loadEntry = async () => {
    try {
      setIsLoading(true)
      const entryData = await SupabaseCashFlowService.getCashFlowEntryById(entryId)
      
      if (!entryData) {
        addToast('error', 'Erro', 'Entrada não encontrada')
        router.push('/fluxo-de-caixa')
        return
      }

      setEntry(entryData)
      reset({
        date: entryData.date,
        type: entryData.type,
        category: entryData.category,
        description: entryData.description,
        amount: entryData.amount,
        paymentMethod: entryData.paymentMethod || '',
        status: entryData.status,
        source: entryData.source,
        sourceId: entryData.sourceId || '',
        notes: entryData.notes || ''
      })
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar entrada')
      router.push('/fluxo-de-caixa')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: CashFlowFormData) => {
    try {
      setIsSaving(true)
      await SupabaseCashFlowService.updateCashFlowEntry(entryId, data)
      
      addToast('success', 'Sucesso', 'Entrada atualizada com sucesso')
      router.push('/fluxo-de-caixa')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao atualizar entrada')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja excluir esta entrada?')) return

    try {
      setIsDeleting(true)
      await SupabaseCashFlowService.deleteCashFlowEntry(entryId)
      
      addToast('success', 'Sucesso', 'Entrada excluída com sucesso')
      router.push('/fluxo-de-caixa')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao excluir entrada')
    } finally {
      setIsDeleting(false)
    }
  }

  const formatCurrency = (value: string) => {
    const number = parseFloat(value.replace(/[^\d,]/g, '').replace(',', '.'))
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(number || 0)
  }

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d,]/g, '')
    setValue('amount', parseFloat(value.replace(',', '.')) || 0)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  if (isLoading) {
    return (
      <Layout>
        <PageLoading />
      </Layout>
    )
  }

  if (!entry) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Entrada não encontrada</p>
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
            <Link href="/fluxo-de-caixa">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Editar Entrada</h1>
              <p className="text-gray-600">Editar entrada do fluxo de caixa</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </div>

        {/* Entry Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Informações da Entrada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">ID:</span>
                <p className="text-gray-900">{entry.id}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Criado em:</span>
                <p className="text-gray-900">{formatDate(entry.createdAt)}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Atualizado em:</span>
                <p className="text-gray-900">{formatDate(entry.updatedAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Dados da Entrada
            </CardTitle>
            <CardDescription>
              Edite os dados da entrada do fluxo de caixa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="date"
                      {...register('date')}
                      className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo *
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setValue('type', 'income')}
                      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        watchType === 'income'
                          ? 'bg-green-100 text-green-800 border border-green-300'
                          : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Entrada
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('type', 'expense')}
                      className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        watchType === 'expense'
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                      }`}
                    >
                      <TrendingDown className="w-4 h-4 mr-2" />
                      Saída
                    </button>
                  </div>
                  {errors.type && (
                    <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>
                  )}
                </div>
              </div>

              {/* Category and Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoria *
                  </label>
                  <input
                    type="text"
                    {...register('category')}
                    placeholder="Ex: Agendamentos, Fornecedores, etc."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.category && (
                    <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="0,00"
                      defaultValue={entry.amount}
                      onChange={handleAmountChange}
                      className="pl-10 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.amount && (
                    <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição *
                </label>
                <input
                  type="text"
                  {...register('description')}
                  placeholder="Descrição detalhada da entrada/saída"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              {/* Status and Source */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    {...register('status')}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="confirmed">Confirmado</option>
                    <option value="pending">Pendente</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                  {errors.status && (
                    <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Origem *
                  </label>
                  <select
                    {...register('source')}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="manual">Manual</option>
                    <option value="appointment">Agendamento</option>
                    <option value="payable">Conta a Pagar</option>
                    <option value="receivable">Conta a Receber</option>
                  </select>
                  {errors.source && (
                    <p className="mt-1 text-sm text-red-600">{errors.source.message}</p>
                  )}
                </div>
              </div>

              {/* Payment Method and Source ID */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Método de Pagamento
                  </label>
                  <select
                    {...register('paymentMethod')}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione...</option>
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ID da Origem
                  </label>
                  <input
                    type="text"
                    {...register('sourceId')}
                    placeholder="ID do agendamento, conta, etc."
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Observações adicionais..."
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-4">
                <Link href="/fluxo-de-caixa">
                  <Button type="button" variant="outline">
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
