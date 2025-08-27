'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  Settings, 
  Building2, 
  Clock, 
  Calendar, 
  CreditCard, 
  Bell, 
  Download, 
  Upload, 
  RotateCcw,
  Loader2
} from 'lucide-react'
import Layout from '@/components/layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import { SupabaseConfigService } from '@/lib/supabase-config-service'
import { useToast } from '@/components/ui/toast'
import SalonConfigForm from '@/components/config/SalonConfigForm'
import BusinessHoursForm from '@/components/config/BusinessHoursForm'
import AgendaConfigForm from '@/components/config/AgendaConfigForm'
import PaymentConfigForm from '@/components/config/PaymentConfigForm'
import NotificationConfigForm from '@/components/config/NotificationConfigForm'
import { SalonConfigService } from '@/lib/config-service'

export default function ConfiguracoesPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('geral')
  const [showSalonForm, setShowSalonForm] = useState(false)
  const [showBusinessHoursForm, setShowBusinessHoursForm] = useState(false)
  const [showAgendaForm, setShowAgendaForm] = useState(false)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [showNotificationForm, setShowNotificationForm] = useState(false)
  const [config, setConfig] = useState<any>(null)
  const [businessHours, setBusinessHours] = useState<any[]>([])

  const tabs = [
    { id: 'geral', label: 'Geral', icon: Building2 },
    { id: 'horarios', label: 'Horários', icon: Clock },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'pagamento', label: 'Pagamento', icon: CreditCard },
    { id: 'notificacoes', label: 'Notificações', icon: Bell }
  ]

  useEffect(() => {
    loadConfigs()
  }, [])

  const loadConfigs = async () => {
    try {
      setIsLoading(true)
      const salonConfig = await SupabaseConfigService.getSalonConfig()
      setConfig(salonConfig)
      
      // Carregar horários de funcionamento
      const hours = await SalonConfigService.getBusinessHours()
      setBusinessHours(hours)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar configurações')
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = async () => {
    try {
      const backupData = await SupabaseConfigService.exportConfig()
      const blob = new Blob([backupData], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `salon-config-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      addToast('success', 'Sucesso', 'Backup exportado com sucesso')
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao exportar backup')
    }
  }

  const handleImport = async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          const text = await file.text()
          await SupabaseConfigService.importConfig(text)
          await loadConfigs() // Recarregar configurações
          addToast('success', 'Sucesso', 'Configurações importadas com sucesso')
        } catch (error) {
          addToast('error', 'Erro', 'Erro ao importar configurações')
        }
      }
    }
    input.click()
  }

  const handleReset = async () => {
    if (!confirm('Tem certeza que deseja resetar todas as configurações? Esta ação não pode ser desfeita.')) {
      return
    }

    try {
      // Para resetar, vamos deletar a configuração atual e criar uma nova padrão
      const existingConfig = await SupabaseConfigService.getSalonConfig()
      if (existingConfig && existingConfig.id) {
        await SupabaseConfigService.deleteSalonConfig(existingConfig.id)
      }
      
      // Criar configuração padrão
      await SupabaseConfigService.createSalonConfig({
        name: 'Salão de Beleza',
        address: 'Rua das Flores, 123',
        phone: '(11) 99999-9999',
        email: 'contato@salao.com',
        cnpj: '12.345.678/0001-90',
        website: 'https://salao.com',
        description: 'Salão de beleza completo',
        logo: ''
      })
      
      addToast('success', 'Sucesso', 'Configurações resetadas com sucesso')
      loadConfigs()
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao resetar configurações')
    }
  }

  if (isLoading) {
    return (
      <ProtectedRoute requiredPermission="canManageSettings">
        <Layout>
          <div className="flex items-center justify-center min-h-screen">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        </Layout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute requiredPermission="canManageSettings">
      <Layout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Settings className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <p className="text-sm text-gray-500">Gerencie as configurações do salão</p>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
              <Button variant="outline" onClick={handleImport}>
                <Upload className="w-4 h-4 mr-2" />
                Importar
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Resetar
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Card>
            <CardContent className="p-0">
              <div className="flex border-b">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                        ${activeTab === tab.id
                          ? 'border-blue-500 text-blue-600 bg-blue-50'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'geral' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configurações Gerais</CardTitle>
                  <CardDescription>
                    Informações básicas do salão
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    Configure as informações básicas do salão como nome, endereço, contato e outros dados.
                  </p>
                  <div className="mt-4">
                    <Button onClick={() => setShowSalonForm(true)}>
                      Editar Configurações Gerais
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'horarios' && (
              <Card>
                <CardHeader>
                  <CardTitle>Horário de Funcionamento</CardTitle>
                  <CardDescription>
                    Configure os horários de funcionamento do salão
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-gray-600">
                      Defina os horários de abertura, fechamento e intervalos para cada dia da semana.
                    </p>
                    
                    {/* Mostrar horários configurados */}
                    <div className="mt-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Horários Atuais</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {businessHours.map((hour) => {
                          const dayName = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'][hour.dayOfWeek]
                          return (
                            <div key={hour.dayOfWeek} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-gray-900">{dayName}</h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  hour.isOpen 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {hour.isOpen ? 'Aberto' : 'Fechado'}
                                </span>
                              </div>
                              {hour.isOpen && (
                                <div className="space-y-1 text-sm text-gray-600">
                                  <div>🕐 {hour.openTime} - {hour.closeTime}</div>
                                  {hour.breakStart && hour.breakEnd && (
                                    <div>🍽️ Intervalo: {hour.breakStart} - {hour.breakEnd}</div>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <Button onClick={() => setShowBusinessHoursForm(true)}>
                        Editar Horários
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'agenda' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configurações de Agenda</CardTitle>
                  <CardDescription>
                    Configure como a agenda funciona
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    Defina intervalos de tempo, duração padrão de serviços, agendamento antecipado e outras configurações.
                  </p>
                  <div className="mt-4">
                    <Button onClick={() => setShowAgendaForm(true)}>
                      Editar Configurações de Agenda
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'pagamento' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configurações de Pagamento</CardTitle>
                  <CardDescription>
                    Configure as formas de pagamento aceitas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    Defina quais formas de pagamento são aceitas, parcelamento e outras regras de pagamento.
                  </p>
                  <div className="mt-4">
                    <Button onClick={() => setShowPaymentForm(true)}>
                      Editar Configurações de Pagamento
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === 'notificacoes' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configurações de Notificações</CardTitle>
                  <CardDescription>
                    Configure como as notificações são enviadas
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">
                    Defina quais tipos de notificações são enviadas e por quais canais (email, SMS, WhatsApp).
                  </p>
                  <div className="mt-4">
                    <Button onClick={() => setShowNotificationForm(true)}>
                      Editar Configurações de Notificações
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Modais para Configurações */}
        {showSalonForm && (
          <SalonConfigForm onClose={() => setShowSalonForm(false)} />
        )}
        
        {showBusinessHoursForm && (
          <BusinessHoursForm 
            onClose={() => setShowBusinessHoursForm(false)} 
            onSave={loadConfigs}
          />
        )}
        
        {showAgendaForm && (
          <AgendaConfigForm onClose={() => setShowAgendaForm(false)} />
        )}
        
        {showPaymentForm && (
          <PaymentConfigForm onClose={() => setShowPaymentForm(false)} />
        )}
        
        {showNotificationForm && (
          <NotificationConfigForm onClose={() => setShowNotificationForm(false)} />
        )}
      </Layout>
    </ProtectedRoute>
  )
}
