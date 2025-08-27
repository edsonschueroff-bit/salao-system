'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { X, Save, Clock } from 'lucide-react'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { SalonConfigService } from '@/lib/config-service'

const businessHoursSchema = z.object({
  dayOfWeek: z.number().min(0).max(6),
  isOpen: z.boolean(),
  openTime: z.string().optional(),
  closeTime: z.string().optional(),
  breakStart: z.string().optional(),
  breakEnd: z.string().optional()
})

type BusinessHoursFormData = z.infer<typeof businessHoursSchema>

const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo' },
  { value: 1, label: 'Segunda-feira' },
  { value: 2, label: 'Terça-feira' },
  { value: 3, label: 'Quarta-feira' },
  { value: 4, label: 'Quinta-feira' },
  { value: 5, label: 'Sexta-feira' },
  { value: 6, label: 'Sábado' }
]

interface BusinessHoursFormProps {
  onClose: () => void
  onSave?: () => void
}

export default function BusinessHoursForm({ onClose, onSave }: BusinessHoursFormProps) {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [businessHours, setBusinessHours] = useState<any[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<BusinessHoursFormData>({
    resolver: zodResolver(businessHoursSchema)
  })

  const watchedIsOpen = watch('isOpen')

  useEffect(() => {
    loadBusinessHours()
  }, [])

  const loadBusinessHours = async () => {
    try {
      const hours = await SalonConfigService.getBusinessHours()
      setBusinessHours(hours)
      
      // Carregar o primeiro dia disponível
      const firstDay = hours.find(day => day.isOpen) || hours[0]
      if (firstDay) {
        reset({
          dayOfWeek: firstDay.dayOfWeek,
          isOpen: firstDay.isOpen,
          openTime: firstDay.openTime,
          closeTime: firstDay.closeTime,
          breakStart: firstDay.breakStart || '',
          breakEnd: firstDay.breakEnd || ''
        })
      }
    } catch (error) {
      console.error('Erro ao carregar horários:', error)
    }
  }

  const onSubmit = async (data: BusinessHoursFormData) => {
    try {
      setIsLoading(true)

      const updatedHours = businessHours.map(day => 
        day.dayOfWeek === data.dayOfWeek 
          ? {
              ...day,
              isOpen: data.isOpen,
              openTime: data.openTime,
              closeTime: data.closeTime,
              breakStart: data.breakStart,
              breakEnd: data.breakEnd
            }
          : day
      )

      setBusinessHours(updatedHours)
      await SalonConfigService.updateBusinessHours(updatedHours)

      addToast('success', 'Sucesso', 'Horários salvos com sucesso')
      onSave?.()
      onClose()
    } catch (error) {
      console.error('Erro ao salvar horários:', error)
      addToast('error', 'Erro', 'Erro ao salvar horários')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDayChange = (day: string) => {
    const selectedDay = businessHours.find(d => d.dayOfWeek === Number(day))
    if (selectedDay) {
      reset({
        dayOfWeek: Number(day),
        isOpen: selectedDay.isOpen,
        openTime: selectedDay.openTime,
        closeTime: selectedDay.closeTime,
        breakStart: selectedDay.breakStart || '',
        breakEnd: selectedDay.breakEnd || ''
      })
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="w-6 h-6 text-blue-600" />
              <div>
                <CardTitle>Horário de Funcionamento</CardTitle>
                <CardDescription>
                  Configure os horários de funcionamento do salão
                </CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Seleção do dia */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dia da Semana
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                onChange={(e) => handleDayChange(e.target.value)}
                defaultValue="1"
              >
                {DAYS_OF_WEEK.map(day => (
                  <option key={day.value} value={day.value}>
                    {day.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input
                type="hidden"
                {...register('dayOfWeek')}
                value={watch('dayOfWeek') || 1}
              />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isOpen"
                  {...register('isOpen')}
                  className="rounded border-gray-300"
                />
                <label htmlFor="isOpen" className="text-sm font-medium text-gray-700">
                  Salão aberto neste dia
                </label>
              </div>

              {watchedIsOpen && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Horário de Abertura
                      </label>
                      <input
                        type="time"
                        {...register('openTime')}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Horário de Fechamento
                      </label>
                      <input
                        type="time"
                        {...register('closeTime')}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Início do Intervalo
                      </label>
                      <input
                        type="time"
                        {...register('breakStart')}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fim do Intervalo
                      </label>
                      <input
                        type="time"
                        {...register('breakEnd')}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </>
              )}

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
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
