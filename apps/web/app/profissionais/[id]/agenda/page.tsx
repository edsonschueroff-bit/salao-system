'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Calendar, Clock, User, CheckCircle, XCircle } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseProfessionalService } from '@/lib/supabase-professional-service'
import { useToast } from '@/components/ui/toast'

interface WorkSchedule {
  [key: string]: {
    start: string
    end: string
    isWorking: boolean
  }
}

export default function AgendaProfissionalPage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const professionalId = params.id as string

  const [professional, setProfessional] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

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
    } catch (error) {
      addToast('error', 'Erro ao carregar profissional', 'Tente novamente')
      router.push('/profissionais')
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (time: string) => {
    if (!time) return '--:--'
    return time
  }

  const getDayLabel = (day: string) => {
    const days = {
      monday: 'Segunda-feira',
      tuesday: 'Terça-feira',
      wednesday: 'Quarta-feira',
      thursday: 'Quinta-feira',
      friday: 'Sexta-feira',
      saturday: 'Sábado',
      sunday: 'Domingo'
    }
    return days[day as keyof typeof days] || day
  }

  const getWorkingHours = (schedule: any) => {
    if (!schedule.isWorking) return 'Não trabalha'
    return `${formatTime(schedule.start)} - ${formatTime(schedule.end)}`
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando agenda...</p>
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
            <Link href={`/profissionais/${professionalId}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Agenda do Profissional</h1>
              <p className="text-sm text-gray-500">Horários de trabalho de {professional?.name}</p>
            </div>
          </div>
        </div>

        {/* Professional Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Informações do Profissional
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Nome</p>
                <p className="text-lg font-semibold text-gray-900">{professional?.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Email</p>
                <p className="text-gray-900">{professional?.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Status</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  professional?.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {professional?.isActive ? 'Ativo' : 'Inativo'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Work Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Horários de Trabalho
            </CardTitle>
            <CardDescription>
              Agenda semanal de trabalho do profissional
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { day: 'monday', label: 'Segunda-feira' },
                { day: 'tuesday', label: 'Terça-feira' },
                { day: 'wednesday', label: 'Quarta-feira' },
                { day: 'thursday', label: 'Quinta-feira' },
                { day: 'friday', label: 'Sexta-feira' },
                { day: 'saturday', label: 'Sábado' },
                { day: 'sunday', label: 'Domingo' }
              ].map(({ day, label }) => {
                const schedule = professional?.workSchedule?.[day]
                const isWorking = schedule?.isWorking || false
                
                return (
                  <div key={day} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {isWorking ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-gray-400" />
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{label}</p>
                        <p className="text-sm text-gray-600">{getWorkingHours(schedule)}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {isWorking ? `${formatTime(schedule?.start)} - ${formatTime(schedule?.end)}` : 'Não trabalha'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Resumo da Agenda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">
                  {Object.values(professional?.workSchedule || {}).filter((s: any) => s.isWorking).length}
                </p>
                <p className="text-sm text-gray-600">Dias de trabalho</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">
                  {Object.values(professional?.workSchedule || {}).filter((s: any) => !s.isWorking).length}
                </p>
                <p className="text-sm text-gray-600">Dias de folga</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-2xl font-bold text-purple-600">
                  {professional?.specialties?.length || 0}
                </p>
                <p className="text-sm text-gray-600">Especialidades</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}



