'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { X, Save, CreditCard } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SalonConfigService } from '@/lib/config-service'

const paymentConfigSchema = z.object({
  acceptCash: z.boolean(),
  acceptCreditCard: z.boolean(),
  acceptDebitCard: z.boolean(),
  acceptPix: z.boolean(),
  acceptTransfer: z.boolean(),
  requireAdvancePayment: z.boolean(),
  advancePaymentPercentage: z.number().min(0).max(100),
  allowInstallments: z.boolean(),
  maxInstallments: z.number().min(1).max(12)
})

type PaymentConfigFormData = z.infer<typeof paymentConfigSchema>

interface PaymentConfigFormProps {
  onClose: () => void
}

export default function PaymentConfigForm({ onClose }: PaymentConfigFormProps) {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<PaymentConfigFormData>({
    resolver: zodResolver(paymentConfigSchema),
    defaultValues: {
      acceptCash: true,
      acceptCreditCard: true,
      acceptDebitCard: true,
      acceptPix: true,
      acceptTransfer: false,
      requireAdvancePayment: false,
      advancePaymentPercentage: 50,
      allowInstallments: true,
      maxInstallments: 3
    }
  })

  const watchedRequireAdvancePayment = watch('requireAdvancePayment')
  const watchedAllowInstallments = watch('allowInstallments')

  const onSubmit = async (data: PaymentConfigFormData) => {
    try {
      setIsLoading(true)
      
      // Salvar usando o serviço de configuração
      await SalonConfigService.updatePaymentConfig(data)
      
      addToast('success', 'Sucesso', 'Configurações salvas com sucesso')
      onClose()
    } catch (error) {
      console.error('Erro ao salvar configurações de pagamento:', error)
      addToast('error', 'Erro', 'Erro ao salvar configurações')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CreditCard className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle>Configurações de Pagamento</CardTitle>
                <CardDescription>
                  Configure as formas de pagamento aceitas
                </CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Formas de Pagamento</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acceptCash"
                    {...register('acceptCash')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="acceptCash" className="text-sm font-medium text-gray-700">
                    Dinheiro
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acceptCreditCard"
                    {...register('acceptCreditCard')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="acceptCreditCard" className="text-sm font-medium text-gray-700">
                    Cartão de Crédito
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acceptDebitCard"
                    {...register('acceptDebitCard')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="acceptDebitCard" className="text-sm font-medium text-gray-700">
                    Cartão de Débito
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acceptPix"
                    {...register('acceptPix')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="acceptPix" className="text-sm font-medium text-gray-700">
                    PIX
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acceptTransfer"
                    {...register('acceptTransfer')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="acceptTransfer" className="text-sm font-medium text-gray-700">
                    Transferência Bancária
                  </label>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Configurações de Pagamento</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requireAdvancePayment"
                    {...register('requireAdvancePayment')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="requireAdvancePayment" className="text-sm font-medium text-gray-700">
                    Exigir pagamento antecipado
                  </label>
                </div>

                {watchedRequireAdvancePayment && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Percentual de Pagamento Antecipado (%)
                    </label>
                    <input
                      type="number"
                      {...register('advancePaymentPercentage', { valueAsNumber: true })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      min="0"
                      max="100"
                    />
                    {errors.advancePaymentPercentage && (
                      <p className="text-red-500 text-sm mt-1">{errors.advancePaymentPercentage.message}</p>
                    )}
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="allowInstallments"
                    {...register('allowInstallments')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="allowInstallments" className="text-sm font-medium text-gray-700">
                    Permitir parcelamento
                  </label>
                </div>

                {watchedAllowInstallments && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Máximo de Parcelas
                    </label>
                    <input
                      type="number"
                      {...register('maxInstallments', { valueAsNumber: true })}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      min="1"
                      max="12"
                    />
                    {errors.maxInstallments && (
                      <p className="text-red-500 text-sm mt-1">{errors.maxInstallments.message}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                Salvar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
