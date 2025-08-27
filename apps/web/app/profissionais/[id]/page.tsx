'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Trash2, User, Mail, Phone, Palette, Clock, Tag, FileText, Loader2, Calendar } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseUserService } from '@/lib/supabase-user-service'
import { SupabaseProfessionalService } from '@/lib/supabase-professional-service'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const professionalSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos'),
  specialties: z.array(z.string()).min(1, 'Selecione pelo menos uma especialidade'),
  color: z.string().min(1, 'Selecione uma cor'),
  isActive: z.boolean().default(true)
})

type ProfessionalFormData = z.infer<typeof professionalSchema>

const PROFESSIONAL_SPECIALTIES = [
  { value: 'hair', label: 'Cabelo', color: 'bg-purple-100 text-purple-800' },
  { value: 'nails', label: 'Unhas', color: 'bg-pink-100 text-pink-800' },
  { value: 'massage', label: 'Massagem', color: 'bg-green-100 text-green-800' },
  { value: 'facial', label: 'Facial', color: 'bg-blue-100 text-blue-800' },
  { value: 'makeup', label: 'Maquiagem', color: 'bg-red-100 text-red-800' },
  { value: 'other', label: 'Outros', color: 'bg-gray-100 text-gray-800' }
]

const COLOR_OPTIONS = [
  { value: '#3B82F6', label: 'Azul', color: 'bg-blue-500' },
  { value: '#EF4444', label: 'Vermelho', color: 'bg-red-500' },
  { value: '#10B981', label: 'Verde', color: 'bg-green-500' },
  { value: '#F59E0B', label: 'Amarelo', color: 'bg-yellow-500' },
  { value: '#8B5CF6', label: 'Roxo', color: 'bg-purple-500' },
  { value: '#EC4899', label: 'Rosa', color: 'bg-pink-500' },
  { value: '#06B6D4', label: 'Ciano', color: 'bg-cyan-500' },
  { value: '#F97316', label: 'Laranja', color: 'bg-orange-500' }
]

export default function EditarProfissionalPage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [professional, setProfessional] = useState<any>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<ProfessionalFormData>({
    resolver: zodResolver(professionalSchema)
  })

  const professionalId = params.id as string
  const selectedSpecialties = watch('specialties') || []
  const selectedColor = watch('color')

  // Carregar dados do profissional
  useEffect(() => {
    loadProfessional()
  }, [professionalId])

  const loadProfessional = async () => {
    try {
      setIsLoading(true)
      const data = await SupabaseProfessionalService.getProfessionalById(professionalId)
      
      if (!data) {
        addToast('error', 'Profissional não encontrado', 'O profissional solicitado não existe')
        router.push('/profissionais')
        return
      }

      setProfessional(data)
      
      // Preencher formulário
      setValue('name', data.name)
      setValue('email', data.email || '')
      setValue('phone', data.phone || '')
      setValue('specialties', data.specialties || [])
      setValue('color', data.color || '#3B82F6')
      setValue('isActive', data.isActive)
    } catch (error) {
      console.error('Erro ao carregar profissional:', error)
      addToast('error', 'Erro ao carregar profissional', 'Tente novamente')
      router.push('/profissionais')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: ProfessionalFormData) => {
    try {
      setIsSaving(true)
      
      // Atualizar dados básicos do profissional usando o service específico
      await SupabaseProfessionalService.updateProfessional(professionalId, {
        ...data,
        workSchedule: professional?.workSchedule
      })

      addToast('success', 'Profissional atualizado', `${data.name} foi atualizado com sucesso`)
      router.push('/profissionais')
    } catch (error) {
      console.error('Erro ao atualizar profissional:', error)
      addToast('error', 'Erro ao atualizar profissional', 'Tente novamente')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Tem certeza que deseja excluir o profissional "${professional?.name}"? Esta ação não pode ser desfeita.`)) {
      return
    }

    try {
      setIsDeleting(true)
      await SupabaseProfessionalService.deleteProfessional(professionalId)
      addToast('success', 'Profissional excluído', `${professional?.name} foi removido com sucesso`)
      router.push('/profissionais')
    } catch (error) {
      console.error('Erro ao excluir profissional:', error)
      addToast('error', 'Erro ao excluir profissional', 'Tente novamente')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSpecialtyChange = (specialty: string) => {
    const currentSpecialties = selectedSpecialties
    const newSpecialties = currentSpecialties.includes(specialty)
      ? currentSpecialties.filter(s => s !== specialty)
      : [...currentSpecialties, specialty]
    
    setValue('specialties', newSpecialties)
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Carregando profissional...</p>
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
            <Link href="/profissionais">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Editar Profissional</h1>
              <p className="text-sm text-gray-500">Atualize as informações do profissional</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Link href={`/profissionais/${professionalId}/agenda`}>
              <Button variant="outline">
                <Calendar className="w-4 h-4 mr-2" />
                Ver Agenda
              </Button>
            </Link>
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {isDeleting ? 'Excluindo...' : 'Excluir Profissional'}
            </Button>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Informações do Profissional
            </CardTitle>
            <CardDescription>
              Atualize os dados do profissional. Os campos marcados com * são obrigatórios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Nome */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Completo *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('name')}
                    type="text"
                    id="name"
                    placeholder="Digite o nome completo"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Email e Telefone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      {...register('email')}
                      type="email"
                      id="email"
                      placeholder="profissional@email.com"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    Telefone *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      {...register('phone')}
                      type="tel"
                      id="phone"
                      placeholder="(11) 99999-9999"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>
              </div>

              {/* Especialidades */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Especialidades *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PROFESSIONAL_SPECIALTIES.map(specialty => (
                    <label key={specialty.value} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedSpecialties.includes(specialty.value)}
                        onChange={() => handleSpecialtyChange(specialty.value)}
                        className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                      />
                      <span className="ml-2 text-sm text-gray-700">{specialty.label}</span>
                    </label>
                  ))}
                </div>
                {errors.specialties && (
                  <p className="mt-1 text-sm text-red-600">{errors.specialties.message}</p>
                )}
                {selectedSpecialties.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedSpecialties.map(specialty => {
                      const specialtyInfo = PROFESSIONAL_SPECIALTIES.find(s => s.value === specialty)
                      return (
                        <span key={specialty} className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${specialtyInfo?.color}`}>
                          {specialtyInfo?.label}
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Cor de Identificação */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cor de Identificação *
                </label>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                  {COLOR_OPTIONS.map(colorOption => (
                    <label key={colorOption.value} className="flex flex-col items-center">
                      <input
                        {...register('color')}
                        type="radio"
                        value={colorOption.value}
                        className="sr-only"
                      />
                      <div className={`w-8 h-8 rounded-full ${colorOption.color} cursor-pointer border-2 ${
                        selectedColor === colorOption.value ? 'border-gray-900' : 'border-transparent'
                      }`} />
                      <span className="mt-1 text-xs text-gray-600">{colorOption.label}</span>
                    </label>
                  ))}
                </div>
                {errors.color && (
                  <p className="mt-1 text-sm text-red-600">{errors.color.message}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="flex items-center">
                  <input
                    {...register('isActive')}
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Profissional ativo</span>
                </label>
              </div>

              {/* Horários de Trabalho */}
              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center mb-4">
                  <Clock className="w-5 h-5 mr-2 text-blue-600" />
                  <h3 className="text-lg font-medium text-gray-900">Horários de Trabalho</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Configure os horários de trabalho do profissional para cada dia da semana.
                </p>
                
                <div className="space-y-3">
                  {[
                    { day: 'monday', label: 'Segunda-feira', short: 'Seg' },
                    { day: 'tuesday', label: 'Terça-feira', short: 'Ter' },
                    { day: 'wednesday', label: 'Quarta-feira', short: 'Qua' },
                    { day: 'thursday', label: 'Quinta-feira', short: 'Qui' },
                    { day: 'friday', label: 'Sexta-feira', short: 'Sex' },
                    { day: 'saturday', label: 'Sábado', short: 'Sáb' },
                    { day: 'sunday', label: 'Domingo', short: 'Dom' }
                  ].map(({ day, label, short }) => (
                    <div key={day} className="flex items-center space-x-4 p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-3 min-w-[140px]">
                        <input
                          type="checkbox"
                          id={`${day}-working`}
                          checked={professional?.workSchedule?.[day]?.isWorking || false}
                          onChange={(e) => {
                            const newSchedule = { ...professional?.workSchedule }
                            newSchedule[day] = {
                              ...newSchedule[day],
                              isWorking: e.target.checked
                            }
                            setProfessional({ ...professional, workSchedule: newSchedule })
                          }}
                          className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                        />
                        <label htmlFor={`${day}-working`} className="text-sm font-medium text-gray-700">
                          {short}
                        </label>
                      </div>
                      
                      {professional?.workSchedule?.[day]?.isWorking && (
                        <div className="flex items-center space-x-2 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Início:</span>
                            <input
                              type="time"
                              value={professional?.workSchedule?.[day]?.start || ''}
                              onChange={(e) => {
                                const newSchedule = { ...professional?.workSchedule }
                                newSchedule[day] = {
                                  ...newSchedule[day],
                                  start: e.target.value
                                }
                                setProfessional({ ...professional, workSchedule: newSchedule })
                              }}
                              className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-600">Fim:</span>
                            <input
                              type="time"
                              value={professional?.workSchedule?.[day]?.end || ''}
                              onChange={(e) => {
                                const newSchedule = { ...professional?.workSchedule }
                                newSchedule[day] = {
                                  ...newSchedule[day],
                                  end: e.target.value
                                }
                                setProfessional({ ...professional, workSchedule: newSchedule })
                              }}
                              className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Link href="/profissionais">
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
