'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { X, Save, Calendar } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SalonConfigService } from '@/lib/config-service'

const agendaConfigSchema = z.object({
  defaultDuration: z.number().min(15).max(480),
  timeSlotInterval: z.number().min(15).max(120),
  maxAdvanceBooking: z.number().min(1).max(365),
  allowSameDayBooking: z.boolean(),
  allowOnlineBooking: z.boolean(),
  requireConfirmation: z.boolean(),
  autoConfirm: z.boolean(),
  reminderHours: z.number().min(1).max(72)
})

type AgendaConfigFormData = z.infer<typeof agendaConfigSchema>

interface AgendaConfigFormProps {
  onClose: () => void
}

export default function AgendaConfigForm({ onClose }: AgendaConfigFormProps) {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<AgendaConfigFormData>({
    resolver: zodResolver(agendaConfigSchema),
    defaultValues: {
      defaultDuration: 30,
      timeSlotInterval: 30,
      maxAdvanceBooking: 30,
      allowSameDayBooking: true,
      allowOnlineBooking: true,
      requireConfirmation: false,
      autoConfirm: true,
      reminderHours: 24
    }
  })

  const onSubmit = async (data: AgendaConfigFormData) => {
    try {
      setIsLoading(true)
      
      // Salvar usando o serviço de configuração
      await SalonConfigService.updateAgendaConfig(data)
      
      addToast('success', 'Sucesso', 'Configurações salvas com sucesso')
      onClose()
    } catch (error) {
      console.error('Erro ao salvar configurações de agenda:', error)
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
              <Calendar className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle>Configurações de Agenda</CardTitle>
                <CardDescription>
                  Configure como a agenda funciona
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duração Padrão (minutos)
                </label>
                <input
                  type="number"
                  {...register('defaultDuration', { valueAsNumber: true })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  min="15"
                  max="480"
                />
                {errors.defaultDuration && (
                  <p className="text-red-500 text-sm mt-1">{errors.defaultDuration.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Intervalo de Horários (minutos)
                </label>
                <input
                  type="number"
                  {...register('timeSlotInterval', { valueAsNumber: true })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  min="15"
                  max="120"
                />
                {errors.timeSlotInterval && (
                  <p className="text-red-500 text-sm mt-1">{errors.timeSlotInterval.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agendamento Antecipado (dias)
                </label>
                <input
                  type="number"
                  {...register('maxAdvanceBooking', { valueAsNumber: true })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  min="1"
                  max="365"
                />
                {errors.maxAdvanceBooking && (
                  <p className="text-red-500 text-sm mt-1">{errors.maxAdvanceBooking.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Lembretes (horas antes)
                </label>
                <input
                  type="number"
                  {...register('reminderHours', { valueAsNumber: true })}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  min="1"
                  max="72"
                />
                {errors.reminderHours && (
                  <p className="text-red-500 text-sm mt-1">{errors.reminderHours.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowSameDayBooking"
                  {...register('allowSameDayBooking')}
                  className="rounded border-gray-300"
                />
                <label htmlFor="allowSameDayBooking" className="text-sm font-medium text-gray-700">
                  Permitir agendamento no mesmo dia
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowOnlineBooking"
                  {...register('allowOnlineBooking')}
                  className="rounded border-gray-300"
                />
                <label htmlFor="allowOnlineBooking" className="text-sm font-medium text-gray-700">
                  Permitir agendamento online
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="requireConfirmation"
                  {...register('requireConfirmation')}
                  className="rounded border-gray-300"
                />
                <label htmlFor="requireConfirmation" className="text-sm font-medium text-gray-700">
                  Exigir confirmação manual
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="autoConfirm"
                  {...register('autoConfirm')}
                  className="rounded border-gray-300"
                />
                <label htmlFor="autoConfirm" className="text-sm font-medium text-gray-700">
                  Confirmar automaticamente
                </label>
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
