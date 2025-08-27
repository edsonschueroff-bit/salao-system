'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@salon-system/ui'
import { 
  Award, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Star,
  Download,
  RefreshCw,
  ArrowLeft,
  UserCheck,
  Clock,
  Target,
  Users,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'
import { SupabaseReportsService, ProfessionalReport } from '@/lib/supabase-reports-service'

export default function RelatorioProfissionaisPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState('30')
  const [sortBy, setSortBy] = useState('totalRevenue')
  const [professionalReports, setProfessionalReports] = useState<ProfessionalReport[]>([])

  useEffect(() => {
    loadProfessionalReports()
  }, [period])

  const loadProfessionalReports = async () => {
    try {
      setIsLoading(true)
      
      const endDate = new Date().toISOString().split('T')[0]
      const startDate = new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      
      const data = await SupabaseReportsService.getProfessionalReports(startDate, endDate)
      setProfessionalReports(data)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar relatório de profissionais')
    } finally {
      setIsLoading(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const getPeriodLabel = (days: string) => {
    switch (days) {
      case '7': return '7 dias'
      case '30': return '30 dias'
      case '90': return '90 dias'
      case '365': return '1 ano'
      default: return `${days} dias`
    }
  }

  const sortProfessionals = (professionals: ProfessionalReport[]) => {
    return [...professionals].sort((a, b) => {
      switch (sortBy) {
        case 'totalRevenue':
          return b.totalRevenue - a.totalRevenue
        case 'totalAppointments':
          return b.totalAppointments - a.totalAppointments
        case 'completedAppointments':
          return b.completedAppointments - a.completedAppointments
        case 'averageRating':
          return b.averageRating - a.averageRating
        default:
          return b.totalRevenue - a.totalRevenue
      }
    })
  }

  const getPerformanceCategory = (completionRate: number, averageRating: number) => {
    if (completionRate >= 90 && averageRating >= 4.5) return { label: 'Excelente', color: 'bg-green-100 text-green-800' }
    if (completionRate >= 80 && averageRating >= 4.0) return { label: 'Bom', color: 'bg-blue-100 text-blue-800' }
    if (completionRate >= 70 && averageRating >= 3.5) return { label: 'Regular', color: 'bg-yellow-100 text-yellow-800' }
    return { label: 'Precisa Melhorar', color: 'bg-red-100 text-red-800' }
  }

  const exportReport = () => {
    addToast('info', 'Exportação', 'Relatório de profissionais será exportado em breve')
  }

  const sortedProfessionals = sortProfessionals(professionalReports)
  const totalRevenue = professionalReports.reduce((sum, prof) => sum + prof.totalRevenue, 0)
  const totalAppointments = professionalReports.reduce((sum, prof) => sum + prof.totalAppointments, 0)
  const totalCompleted = professionalReports.reduce((sum, prof) => sum + prof.completedAppointments, 0)
  const averageCompletionRate = totalAppointments > 0 ? (totalCompleted / totalAppointments) * 100 : 0

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <TableLoading />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/relatorios-gerenciais">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Relatório de Profissionais</h1>
              <p className="text-sm text-gray-500">Análise detalhada da performance dos profissionais</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 dias</SelectItem>
                <SelectItem value="30">30 dias</SelectItem>
                <SelectItem value="90">90 dias</SelectItem>
                <SelectItem value="365">1 ano</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="totalRevenue">Maior Receita</SelectItem>
                <SelectItem value="totalAppointments">Mais Agendamentos</SelectItem>
                <SelectItem value="completedAppointments">Mais Concluídos</SelectItem>
                <SelectItem value="averageRating">Melhor Avaliação</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={loadProfessionalReports} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button onClick={exportReport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Profissionais</p>
                  <p className="text-2xl font-bold text-gray-900">{professionalReports.length}</p>
                </div>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Receita Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Taxa de Conclusão</p>
                  <p className="text-2xl font-bold text-gray-900">{formatPercentage(averageCompletionRate)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Agendamentos</p>
                  <p className="text-2xl font-bold text-gray-900">{totalAppointments}</p>
                </div>
                <Calendar className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lista de Profissionais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="w-5 h-5 mr-2" />
              Ranking de Profissionais - Últimos {getPeriodLabel(period)}
            </CardTitle>
            <CardDescription>
              Profissionais ordenados por {sortBy === 'totalRevenue' ? 'maior receita' : sortBy === 'totalAppointments' ? 'mais agendamentos' : sortBy === 'completedAppointments' ? 'mais concluídos' : 'melhor avaliação'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {sortedProfessionals.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Rank</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Performance</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Agendamentos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Concluídos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Taxa Conclusão</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Avaliação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedProfessionals.map((professional, index) => {
                      const completionRate = professional.totalAppointments > 0 ? (professional.completedAppointments / professional.totalAppointments) * 100 : 0
                      const performance = getPerformanceCategory(completionRate, professional.averageRating)
                      
                      return (
                        <tr key={professional.professionalId} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-green-600">{index + 1}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{professional.professionalName}</p>
                              <p className="text-sm text-gray-500">ID: {professional.professionalId}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${performance.color}`}>
                              {performance.label}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1 text-gray-500" />
                              <span className="font-medium">{professional.totalAppointments}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <CheckCircle className="w-4 h-4 mr-1 text-green-600" />
                              <span className="font-medium text-green-600">{professional.completedAppointments}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="font-medium">{formatPercentage(completionRate)}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1 text-green-600" />
                              <span className="font-medium text-green-600">{formatCurrency(professional.totalRevenue)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center">
                              <Star className="w-4 h-4 mr-1 text-yellow-500" />
                              <span className="font-medium">{professional.averageRating.toFixed(1)}</span>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Nenhum dado de profissional disponível</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Análise de Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Distribuição por Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Distribuição por Performance
              </CardTitle>
              <CardDescription>
                Categorização dos profissionais por nível de performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {['Excelente', 'Bom', 'Regular', 'Precisa Melhorar'].map((category) => {
                  const count = sortedProfessionals.filter(prof => {
                    const completionRate = prof.totalAppointments > 0 ? (prof.completedAppointments / prof.totalAppointments) * 100 : 0
                    const performance = getPerformanceCategory(completionRate, prof.averageRating)
                    return performance.label === category
                  }).length
                  
                  const percentage = sortedProfessionals.length > 0 ? (count / sortedProfessionals.length) * 100 : 0
                  
                  return (
                    <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-3 bg-blue-500"></div>
                        <span className="font-medium">{category}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium">{count}</span>
                        <span className="text-sm text-gray-500 ml-2">({percentage.toFixed(1)}%)</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Resumo de Métricas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Resumo de Métricas
              </CardTitle>
              <CardDescription>
                Principais indicadores de performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Receita Média por Profissional</span>
                  <span className="font-bold text-green-600">
                    {formatCurrency(professionalReports.length > 0 ? totalRevenue / professionalReports.length : 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Agendamentos Média por Profissional</span>
                  <span className="font-bold text-blue-600">
                    {professionalReports.length > 0 ? (totalAppointments / professionalReports.length).toFixed(1) : 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Avaliação Média</span>
                  <span className="font-bold text-yellow-600">
                    {professionalReports.length > 0 ? (professionalReports.reduce((sum, prof) => sum + prof.averageRating, 0) / professionalReports.length).toFixed(1) : 0} ⭐
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">Taxa de Conclusão Geral</span>
                  <span className="font-bold text-green-600">
                    {formatPercentage(averageCompletionRate)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}



