'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { X, Save, Bell } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SalonConfigService } from '@/lib/config-service'

const notificationConfigSchema = z.object({
  emailNotifications: z.boolean(),
  smsNotifications: z.boolean(),
  whatsappNotifications: z.boolean(),
  appointmentReminders: z.boolean(),
  paymentReminders: z.boolean(),
  marketingNotifications: z.boolean()
})

type NotificationConfigFormData = z.infer<typeof notificationConfigSchema>

interface NotificationConfigFormProps {
  onClose: () => void
}

export default function NotificationConfigForm({ onClose }: NotificationConfigFormProps) {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<NotificationConfigFormData>({
    resolver: zodResolver(notificationConfigSchema),
    defaultValues: {
      emailNotifications: true,
      smsNotifications: false,
      whatsappNotifications: false,
      appointmentReminders: true,
      paymentReminders: true,
      marketingNotifications: false
    }
  })

  const onSubmit = async (data: NotificationConfigFormData) => {
    try {
      setIsLoading(true)
      
      // Salvar usando o serviço de configuração
      await SalonConfigService.updateNotificationConfig(data)
      
      addToast('success', 'Sucesso', 'Configurações salvas com sucesso')
      onClose()
    } catch (error) {
      console.error('Erro ao salvar configurações de notificações:', error)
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
              <Bell className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle>Configurações de Notificações</CardTitle>
                <CardDescription>
                  Configure como as notificações são enviadas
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
              <h3 className="text-lg font-medium text-gray-900 mb-4">Canais de Notificação</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    {...register('emailNotifications')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="emailNotifications" className="text-sm font-medium text-gray-700">
                    Notificações por Email
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="smsNotifications"
                    {...register('smsNotifications')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="smsNotifications" className="text-sm font-medium text-gray-700">
                    Notificações por SMS
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="whatsappNotifications"
                    {...register('whatsappNotifications')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="whatsappNotifications" className="text-sm font-medium text-gray-700">
                    Notificações por WhatsApp
                  </label>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Tipos de Notificação</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="appointmentReminders"
                    {...register('appointmentReminders')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="appointmentReminders" className="text-sm font-medium text-gray-700">
                    Lembretes de Agendamento
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="paymentReminders"
                    {...register('paymentReminders')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="paymentReminders" className="text-sm font-medium text-gray-700">
                    Lembretes de Pagamento
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="marketingNotifications"
                    {...register('marketingNotifications')}
                    className="rounded border-gray-300"
                  />
                  <label htmlFor="marketingNotifications" className="text-sm font-medium text-gray-700">
                    Notificações de Marketing
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Informações Importantes</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• As notificações de agendamento são enviadas automaticamente</li>
                <li>• Notificações de marketing requerem consentimento do cliente</li>
                <li>• SMS e WhatsApp podem ter custos adicionais</li>
                <li>• Configure as credenciais de cada serviço nas configurações avançadas</li>
              </ul>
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
