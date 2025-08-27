'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, User, Calendar, DollarSign, FileText, Receipt } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseReceivablesService } from '@/lib/supabase-receivables-service'
import { SupabaseUserService } from '@/lib/supabase-user-service'
import { useToast } from '@/components/ui/toast'

const receivableSchema = z.object({
  clientId: z.string().min(1, 'Cliente é obrigatório'),
  description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  dueDate: z.string().min(1, 'Data de vencimento é obrigatória'),
  paymentDate: z.string().optional(),
  status: z.enum(['pending', 'paid', 'overdue', 'cancelled']),
  type: z.enum(['service', 'package', 'installment', 'other']),
  installments: z.number().min(1).max(12).optional(),
  installmentNumber: z.number().min(1).optional(),
  notes: z.string().optional(),
  attachmentUrl: z.string().optional()
})

type ReceivableFormData = z.infer<typeof receivableSchema>

const RECEIVABLE_STATUS = [
  { value: 'pending', label: 'Pendente' },
  { value: 'paid', label: 'Pago' },
  { value: 'overdue', label: 'Vencido' },
  { value: 'cancelled', label: 'Cancelado' }
]

const RECEIVABLE_TYPE = [
  { value: 'service', label: 'Serviço' },
  { value: 'package', label: 'Pacote' },
  { value: 'installment', label: 'Parcelamento' },
  { value: 'other', label: 'Outro' }
]

interface Client {
  id: string
  name: string
  email?: string
  phone?: string
}

export default function NovaContaAReceberPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [clients, setClients] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<ReceivableFormData>({
    resolver: zodResolver(receivableSchema),
    defaultValues: {
      status: 'pending',
      type: 'service',
      installments: 1,
      installmentNumber: 1
    }
  })

  const watchInstallments = watch('installments', 1)
  const watchType = watch('type', 'service')

  useEffect(() => {
    loadClients()
  }, [])

  const loadClients = async () => {
    try {
      const data = await SupabaseUserService.getClients()
      setClients(data)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar clientes')
    }
  }

  const onSubmit = async (data: ReceivableFormData) => {
    try {
      setIsLoading(true)

      // Validar parcelamento
      if (data.installments && data.installmentNumber) {
        if (data.installmentNumber > data.installments) {
          addToast('error', 'Erro', 'Número da parcela não pode ser maior que o total de parcelas')
          return
        }
      }

      await SupabaseReceivablesService.createReceivable(data)

      addToast('success', 'Sucesso', 'Conta a receber criada com sucesso')
      router.push('/contas-a-receber')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao criar conta a receber')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClientChange = (clientId: string) => {
    const client = clients.find(c => c.id === clientId)
    setSelectedClient(client || null)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount)
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/contas-a-receber">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Nova Conta a Receber</h1>
              <p className="text-sm text-gray-500">Crie uma nova conta a receber</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Receipt className="w-5 h-5 mr-2" />
                Informações Básicas
              </CardTitle>
              <CardDescription>
                Preencha as informações principais da conta a receber
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Cliente */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cliente *
                  </label>
                  <select
                    {...register('clientId')}
                    onChange={(e) => handleClientChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Selecione um cliente</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                  {errors.clientId && (
                    <p className="text-red-600 text-sm mt-1">{errors.clientId.message}</p>
                  )}
                </div>

                {/* Descrição */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição *
                  </label>
                  <input
                    type="text"
                    {...register('description')}
                    placeholder="Ex: Corte e escova"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.description && (
                    <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
                  )}
                </div>

                {/* Valor */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      step="0.01"
                      {...register('amount', { valueAsNumber: true })}
                      placeholder="0,00"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  {errors.amount && (
                    <p className="text-red-600 text-sm mt-1">{errors.amount.message}</p>
                  )}
                </div>

                {/* Tipo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo *
                  </label>
                  <select
                    {...register('type')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {RECEIVABLE_TYPE.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {errors.type && (
                    <p className="text-red-600 text-sm mt-1">{errors.type.message}</p>
                  )}
                </div>
              </div>

              {/* Informações do Cliente Selecionado */}
              {selectedClient && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Informações do Cliente</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Nome:</span>
                      <p className="font-medium">{selectedClient.name}</p>
                    </div>
                    {selectedClient.email && (
                      <div>
                        <span className="text-gray-600">Email:</span>
                        <p className="font-medium">{selectedClient.email}</p>
                      </div>
                    )}
                    {selectedClient.phone && (
                      <div>
                        <span className="text-gray-600">Telefone:</span>
                        <p className="font-medium">{selectedClient.phone}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Datas e Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Datas e Status
              </CardTitle>
              <CardDescription>
                Defina as datas importantes e o status da conta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Data de Vencimento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de Vencimento *
                  </label>
                  <input
                    type="date"
                    {...register('dueDate')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.dueDate && (
                    <p className="text-red-600 text-sm mt-1">{errors.dueDate.message}</p>
                  )}
                </div>

                {/* Data de Pagamento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de Pagamento
                  </label>
                  <input
                    type="date"
                    {...register('paymentDate')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.paymentDate && (
                    <p className="text-red-600 text-sm mt-1">{errors.paymentDate.message}</p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    {...register('status')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {RECEIVABLE_STATUS.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                  {errors.status && (
                    <p className="text-red-600 text-sm mt-1">{errors.status.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Parcelamento */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Parcelamento
              </CardTitle>
              <CardDescription>
                Configure o parcelamento da conta (opcional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Total de Parcelas */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total de Parcelas
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    {...register('installments', { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.installments && (
                    <p className="text-red-600 text-sm mt-1">{errors.installments.message}</p>
                  )}
                </div>

                {/* Número da Parcela */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número da Parcela
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={watchInstallments}
                    {...register('installmentNumber', { valueAsNumber: true })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.installmentNumber && (
                    <p className="text-red-600 text-sm mt-1">{errors.installmentNumber.message}</p>
                  )}
                </div>
              </div>

              {/* Informações do Parcelamento */}
              {(watchInstallments || 0) > 1 && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-900 mb-2">Informações do Parcelamento</h4>
                  <div className="text-sm text-green-800">
                    <p>Total de parcelas: {watchInstallments}</p>
                    <p>Parcela atual: {(watchInstallments || 0) > 1 ? watchInstallments : 1}</p>
                    <p>Valor por parcela: {formatCurrency((watch('amount') || 0) / (watchInstallments || 1))}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Observações */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Observações
              </CardTitle>
              <CardDescription>
                Adicione observações ou anexos (opcional)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  {...register('notes')}
                  rows={3}
                  placeholder="Adicione observações sobre esta conta..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.notes && (
                  <p className="text-red-600 text-sm mt-1">{errors.notes.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Anexo
                </label>
                <input
                  type="url"
                  {...register('attachmentUrl')}
                  placeholder="https://exemplo.com/arquivo.pdf"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.attachmentUrl && (
                  <p className="text-red-600 text-sm mt-1">{errors.attachmentUrl.message}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4">
            <Link href="/contas-a-receber">
              <Button variant="outline" type="button">
                Cancelar
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? 'Salvando...' : 'Salvar Conta'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  )
}
