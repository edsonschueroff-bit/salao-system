'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@salon-system/ui'
import { 
  Users, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Star, 
  Clock, 
  Target,
  Download,
  RefreshCw,
  Eye,
  Award,
  UserCheck,
  Receipt,
  CheckCircle
} from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

// Mock data para teste
const mockKPIs = {
  totalRevenue: 15000,
  averageAppointmentValue: 150,
  appointmentCompletionRate: 85.5,
  clientRetentionRate: 78.2
}

const mockClientReports = [
  {
    clientId: '1',
    clientName: 'Maria Silva',
    totalAppointments: 12,
    totalSpent: 1800,
    lastVisit: '2024-01-20',
    favoriteService: 'Corte Feminino'
  },
  {
    clientId: '2',
    clientName: 'João Santos',
    totalAppointments: 8,
    totalSpent: 1200,
    lastVisit: '2024-01-18',
    favoriteService: 'Barba'
  }
]

const mockProfessionalReports = [
  {
    professionalId: '1',
    professionalName: 'Ana Costa',
    totalAppointments: 25,
    completedAppointments: 23,
    totalRevenue: 3750,
    averageRating: 4.8
  },
  {
    professionalId: '2',
    professionalName: 'Carlos Lima',
    totalAppointments: 20,
    completedAppointments: 18,
    totalRevenue: 3000,
    averageRating: 4.5
  }
]

export default function RelatoriosGerenciaisPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState('30')

  useEffect(() => {
    // Simular carregamento
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    })
  }

  const exportReport = (type: string) => {
    addToast('info', 'Exportação', `Relatório ${type} será exportado em breve`)
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Relatórios Gerenciais</h1>
            <p className="text-sm text-gray-500">Relatórios avançados para gestão executiva</p>
          </div>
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
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Relatórios Gerenciais</h1>
            <p className="text-sm text-gray-500">Relatórios avançados para gestão executiva</p>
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
            <Button onClick={() => {}} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </div>

        {/* KPIs Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Receita Total</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(mockKPIs.totalRevenue)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ticket Médio</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(mockKPIs.averageAppointmentValue)}</p>
                </div>
                <Receipt className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Taxa de Conclusão</p>
                  <p className="text-2xl font-bold text-gray-900">{formatPercentage(mockKPIs.appointmentCompletionRate)}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Retenção de Clientes</p>
                  <p className="text-2xl font-bold text-gray-900">{formatPercentage(mockKPIs.clientRetentionRate)}</p>
                </div>
                <UserCheck className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Relatórios Detalhados */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Clientes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Top 10 Clientes
                </div>
                <div className="flex items-center space-x-2">
                  <Link href="/relatorios-gerenciais/clientes">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Detalhes
                    </Button>
                  </Link>
                  <Button onClick={() => exportReport('clientes')} variant="outline" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>
                Clientes com maior frequência e ticket médio
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockClientReports.map((client, index) => (
                  <div key={client.clientId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{client.clientName}</p>
                        <p className="text-sm text-gray-500">{client.totalAppointments} agendamentos</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatCurrency(client.totalSpent)}</p>
                      <p className="text-sm text-gray-500">{formatDate(client.lastVisit)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Profissionais */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Top Profissionais
                </div>
                <div className="flex items-center space-x-2">
                  <Link href="/relatorios-gerenciais/profissionais">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Detalhes
                    </Button>
                  </Link>
                  <Button onClick={() => exportReport('profissionais')} variant="outline" size="sm">
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>
                Profissionais com melhor performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockProfessionalReports.map((professional, index) => (
                  <div key={professional.professionalId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                        <span className="text-sm font-medium text-green-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{professional.professionalName}</p>
                        <p className="text-sm text-gray-500">{professional.completedAppointments} concluídos</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{formatCurrency(professional.totalRevenue)}</p>
                      <p className="text-sm text-gray-500">⭐ {professional.averageRating.toFixed(1)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
