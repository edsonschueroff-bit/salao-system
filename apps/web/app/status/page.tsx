'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@salon-system/ui'
import { CheckCircle, Clock, AlertCircle, ArrowRight, Users, Scissors, UserCheck, Calendar, DollarSign, Settings, BarChart3, Shield, Database } from 'lucide-react'
import Layout from '@/components/layout'

export default function StatusPage() {
  const tasks = [
    {
      id: 1,
      title: 'Implementar Clientes (CRUD + busca)',
      priority: 'Alta',
      status: 'completed',
      description: 'Rotas: /clientes, /clientes/novo, /clientes/[id] - Zod + React Hook Form, tabela com filtros, Mock service (antes do Supabase)'
    },
    {
      id: 2,
      title: 'Implementar Serviços (CRUD + busca)',
      priority: 'Alta',
      status: 'completed',
      description: 'Rotas: /servicos, /servicos/novo, /servicos/[id] - Categorias, preços, duração, status ativo/inativo'
    },
    {
      id: 3,
      title: 'Implementar Profissionais (CRUD + busca)',
      priority: 'Alta',
      status: 'completed',
      description: 'Rotas: /profissionais, /profissionais/novo, /profissionais/[id] - Especialidades, horários de trabalho, status'
    },
    {
      id: 4,
      title: 'Sistema de Agenda',
      priority: 'Alta',
      status: 'completed',
      description: 'Rotas: /agenda, /agenda/novo, /agenda/[id] - Integração com Clientes, Serviços e Profissionais, prevenção de conflitos'
    },
    {
      id: 5,
      title: 'Módulo Financeiro',
      priority: 'Alta',
      status: 'completed',
      description: 'Rotas: /financeiro, /financeiro/novo, /financeiro/[id] - Integração com Agendamentos, status de pagamento, formas de pagamento'
    },
    {
      id: 6,
      title: 'RBAC no front (Admin/Profissional/Recepção)',
      priority: 'Média',
      status: 'completed',
      description: 'Sistema de permissões, rotas protegidas, menu dinâmico baseado no papel do usuário'
    },
    {
      id: 7,
      title: 'Configurações do Salão',
      priority: 'Média',
      status: 'completed',
      description: 'Configurações gerais, horários de funcionamento, configurações de agenda, backup/restore'
    },
    {
      id: 8,
      title: 'Relatórios básicos (KPIs iniciais)',
      priority: 'Média',
      status: 'completed',
      description: 'Dashboard com KPIs, relatórios de agendamentos, relatórios financeiros, relatórios de profissionais'
    },
    {
      id: 9,
      title: 'Integração com Supabase (Backend Real)',
      priority: 'Alta',
      status: 'completed',
      description: 'Migração completa do localStorage para Supabase, autenticação real, banco de dados PostgreSQL'
    },
    {
      id: 10,
      title: 'Migração de Dados para Supabase',
      priority: 'Alta',
      status: 'completed',
      description: 'Migrar todos os módulos do localStorage para Supabase (Clientes: ✅ Concluído, Serviços: ✅ Concluído, Profissionais: ✅ Concluído, Agenda: ✅ Concluído, Financeiro: ✅ Concluído, Configurações: ✅ Concluído, Relatórios: ✅ Concluído)'
    },
    {
      id: 11,
      title: 'Otimização de Performance',
      priority: 'Média',
      status: 'completed',
      description: 'Otimização de queries Supabase, memoização de componentes, loading states, índices de banco de dados'
    },
    {
      id: 12,
      title: 'Refatoração do Banco de Dados',
      priority: 'Alta',
      status: 'completed',
      description: 'Nova estrutura unificada com tabela users_new, appointments_new, services_new, professional_schedules_new'
    },
    {
      id: 13,
      title: 'Atualização dos Serviços para Nova Estrutura',
      priority: 'Alta',
      status: 'completed',
      description: 'Adaptar todos os serviços e páginas para usar a nova estrutura unificada do banco de dados (Páginas de Clientes: ✅ Concluídas, Páginas de Serviços: ✅ Concluídas, Páginas de Profissionais: ✅ Concluídas, Módulo Agenda: ✅ Concluído)'
    },
    // NOVO MÓDULO FINANCEIRO COMPLETO
    {
      id: 14,
      title: 'Módulo Financeiro - Sistema Completo de Gestão',
      priority: 'Alta',
      status: 'not_started',
      description: 'Sistema financeiro empresarial completo para salão de beleza com 10 módulos principais organizados em 3 fases'
    },
    // FASE 1 - FUNDAMENTOS FINANCEIROS
    {
      id: 15,
      title: 'FASE 1: Contas a Pagar (Básico)',
      priority: 'Alta',
      status: 'completed',
      description: 'Cadastro de Fornecedores, Tipos de Conta (fixa/variável/eventual), Agendamento de Pagamentos, Status Visual + Lembretes, Histórico + Anexos, Parcelamento (Lista: ✅ Concluída, Menu: ✅ Organizado, Criar/Editar: ✅ Concluído)'
    },
    {
      id: 16,
      title: 'FASE 1: Contas a Receber (Básico)',
      priority: 'Alta',
      status: 'completed',
      description: 'Vendas a Prazo, Pacotes Pré-pagos, Controle de Vencimento, Cobrança Automática, Histórico do Cliente, Negociação de Dívidas, Relatório de Inadimplência (Lista: ✅ Concluída, Menu: ✅ Organizado, Criar/Editar: ✅ Concluído)'
    },
    {
      id: 17,
      title: 'FASE 1: Fluxo de Caixa (Básico)',
      priority: 'Alta',
      status: 'completed',
      description: 'Saldo Atual, Projeção Diária, Gráficos Visuais, Alertas de Caixa Baixo, Separação por Forma de Pagamento, Movimento Diário, Comparativo Mensal (Lista: ✅ Concluída, Menu: ✅ Organizado, Criar/Editar: ✅ Concluído)'
    },
    {
      id: 18,
      title: 'FASE 1: Dashboard Executivo (Simples)',
      priority: 'Alta',
      status: 'completed',
      description: 'Visão do Dia, Metas Visuais, Alertas Importantes, Números que Importam, Gráficos Simples, Acesso Rápido (Dashboard: ✅ Concluído, Menu: ✅ Organizado, Métricas: ✅ Concluídas)'
    },
    // FASE 2 - ANÁLISE FINANCEIRA
    {
      id: 19,
      title: 'FASE 2: DRE (Demonstrativo de Resultado)',
      priority: 'Média',
      status: 'completed',
      description: 'Receitas Separadas, Despesas Organizadas, Lucro Real, Margem por Serviço, Comparativo Mensal, Gráficos, Indicadores Importantes (DRE: ✅ Concluído, Menu: ✅ Organizado, Análise: ✅ Concluída)'
    },
    {
      id: 20,
      title: 'FASE 2: Centro de Custos',
      priority: 'Média',
      status: 'completed',
      description: 'Por Profissional, Por Serviço, Por Período, Custos Fixos Rateados, Ranking de Performance, Análise de Ociosidade (Centro de Custos: ✅ Concluído, Menu: ✅ Organizado, Análise: ✅ Concluída)'
    },
    {
      id: 21,
      title: 'FASE 2: Comissões e Folha',
      priority: 'Média',
      status: 'completed',
      description: 'Cálculo Automático, Diferentes Percentuais, Metas e Bônus, Controle de Adiantamentos, Relatório Individual, Comparativo de Performance (Comissões: ✅ Concluído, Menu: ✅ Organizado, Folha: ✅ Concluída)'
    },
    // FASE 3 - AVANÇADO
    {
      id: 22,
      title: 'FASE 3: Controle Fiscal',
      priority: 'Baixa',
      status: 'completed',
      description: 'Emissão Automática de Nota, Backup de Segurança, Relatório para Contador, Cálculo de Impostos, Controle de Limite, Cancelamento de Notas (Controle Fiscal: ✅ Concluído, Menu: ✅ Organizado, Notas: ✅ Implementadas, Backup: ✅ Implementado, Relatórios: ✅ Implementados)'
    },
    {
      id: 23,
      title: 'FASE 3: Estoque Financeiro',
      priority: 'Baixa',
      status: 'completed',
      description: 'Valor Total do Estoque, Margem por Produto, Produtos Encalhados, Giro de Estoque, Controle de Validade, Análise ABC (Estoque Financeiro: ✅ Concluído, Menu: ✅ Organizado, Valor: ✅ Implementado, Margem: ✅ Implementada, Giro: ✅ Implementado, ABC: ✅ Implementada)'
    },
    {
      id: 24,
      title: 'FASE 3: Relatórios Gerenciais (Completos)',
      priority: 'Baixa',
      status: 'not_started',
      description: 'Top 10 Clientes, Horários de Pico, Sazonalidade, Ticket Médio, Taxa de Retorno, Comparativo Anual'
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'blocked':
        return <AlertCircle className="w-5 h-5 text-red-600" />
      default:
        return <Clock className="w-5 h-5 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50'
      case 'pending':
        return 'border-yellow-200 bg-yellow-50'
      case 'blocked':
        return 'border-red-200 bg-red-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Alta':
        return 'bg-red-100 text-red-800'
      case 'Média':
        return 'bg-yellow-100 text-yellow-800'
      case 'Baixa':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const completedTasks = tasks.filter(task => task.status === 'completed').length
  const totalTasks = tasks.length
  const progressPercentage = Math.round((completedTasks / totalTasks) * 100)

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Status do Projeto</h1>
          <p className="text-gray-600 mt-2">Sistema de Gestão para Salão de Beleza</p>
        </div>

        {/* Progress Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Progresso Geral</CardTitle>
            <CardDescription>Visão geral do desenvolvimento do projeto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Progresso</span>
                <span className="text-sm font-medium text-gray-900">{progressPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>{completedTasks} de {totalTasks} tarefas concluídas</span>
                <span>{totalTasks - completedTasks} pendentes</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Status */}
        <Card>
          <CardHeader>
            <CardTitle>Status Atual</CardTitle>
            <CardDescription>Informações sobre o ambiente e implementações</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Ambiente Dev</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">Rodando em http://localhost:3002</p>
                
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Autenticação</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">Mock com 3 perfis implementado</p>
                
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">UI Base</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">Tailwind + componentes compartilhados</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Monorepo</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">Turbo + pnpm configurado</p>
                
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm font-medium">Módulo Clientes</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">CRUD completo + validação</p>
                
                        <div className="flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium">Módulo Serviços</span>
        </div>
        <p className="text-sm text-gray-600 ml-6">CRUD completo + categorias</p>
        
        <div className="flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium">Módulo Profissionais</span>
        </div>
        <p className="text-sm text-gray-600 ml-6">CRUD completo + especialidades + horários</p>
        
                 <div className="flex items-center space-x-2">
           <CheckCircle className="w-4 h-4 text-green-600" />
           <span className="text-sm font-medium">Módulo Agenda</span>
         </div>
         <p className="text-sm text-gray-600 ml-6">CRUD completo + prevenção de conflitos</p>
         
                 <div className="flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium">Módulo Financeiro</span>
        </div>
        <p className="text-sm text-gray-600 ml-6">CRUD completo + controle de receitas</p>
        
        <div className="flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium">Sistema RBAC</span>
        </div>
        <p className="text-sm text-gray-600 ml-6">Controle de acesso baseado em funções</p>
                
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm font-medium">Back-end DB</span>
                </div>
                <p className="text-sm text-gray-600 ml-6">Pendente integração Supabase</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tasks List */}
        <Card>
          <CardHeader>
            <CardTitle>Backlog Priorizado</CardTitle>
            <CardDescription>Lista de tarefas organizadas por prioridade</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasks.map((task) => (
                <div 
                  key={task.id}
                  className={`p-4 border rounded-lg ${getStatusColor(task.status)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      {getStatusIcon(task.status)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-medium text-gray-900">{task.title}</h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{task.description}</p>
                      </div>
                    </div>
                    {task.status === 'pending' && (
                      <ArrowRight className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <Card>
          <CardHeader>
            <CardTitle>Próximos Passos</CardTitle>
            <CardDescription>O que será implementado em seguida</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                                 <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
             <Settings className="w-5 h-5 text-gray-600" />
             <div>
               <h4 className="font-medium text-gray-900">Configurações do Salão</h4>
               <p className="text-sm text-gray-700">Horários e políticas operacionais</p>
             </div>
           </div>
              

              
                             <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                 <Settings className="w-5 h-5 text-gray-600" />
                 <div>
                   <h4 className="font-medium text-gray-900">Configurações do Salão</h4>
                   <p className="text-sm text-gray-700">Horários e políticas operacionais</p>
                 </div>
               </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Implementations */}
        <Card>
          <CardHeader>
            <CardTitle>Implementações Recentes</CardTitle>
            <CardDescription>Funcionalidades implementadas nos módulos de Clientes, Serviços, Profissionais, Agenda, Financeiro e RBAC</CardDescription>
          </CardHeader>
          <CardContent>
                         <div className="grid grid-cols-1 md:grid-cols-9 gap-6">
              {/* Módulo Clientes */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Users className="w-4 h-4 mr-2 text-green-600" />
                  Módulo Clientes
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">CRUD completo</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Validação Zod + React Hook Form</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Busca em tempo real</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Mock service com localStorage</span>
                  </div>
                </div>
              </div>
              
              {/* Módulo Serviços */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Scissors className="w-4 h-4 mr-2 text-purple-600" />
                  Módulo Serviços
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">CRUD completo</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Categorias predefinidas</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Status ativo/inativo</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Preço e duração</span>
                  </div>
                </div>
              </div>
              
              {/* Módulo Profissionais */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                  <UserCheck className="w-4 h-4 mr-2 text-cyan-600" />
                  Módulo Profissionais
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">CRUD completo</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Especialidades múltiplas</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Cores de identificação</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Horários de trabalho</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Status ativo/inativo</span>
                  </div>
                </div>
              </div>
              
                             {/* Módulo Agenda */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <Clock className="w-4 h-4 mr-2 text-red-600" />
                   Módulo Agenda
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">CRUD completo</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Integração com Clientes/Serviços/Profissionais</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Prevenção de conflitos de horário</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Cálculo automático de horário de fim</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Status de agendamentos</span>
                   </div>
                 </div>
               </div>
               
               {/* Módulo Financeiro */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <DollarSign className="w-4 h-4 mr-2 text-emerald-600" />
                   Módulo Financeiro
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">CRUD completo</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Integração com agendamentos</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Múltiplas formas de pagamento</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Visão diária de receitas</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Status de pagamentos</span>
                   </div>
                 </div>
               </div>
               
               {/* Módulo RBAC */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <Shield className="w-4 h-4 mr-2 text-blue-600" />
                   Sistema RBAC
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Controle de acesso baseado em funções</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">3 perfis: Admin, Profissional, Recepção</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Menu dinâmico baseado em permissões</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Proteção de rotas por permissão</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Sistema de login com usuários de teste</span>
                   </div>
                 </div>
               </div>
               
               {/* Módulo Configurações */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <Settings className="w-4 h-4 mr-2 text-gray-600" />
                   Configurações do Salão
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Configurações gerais do salão</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Horário de funcionamento</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Configurações de agenda</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Configurações de pagamento</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Backup e restauração de dados</span>
                   </div>
                 </div>
               </div>
               
               {/* Módulo Relatórios */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <BarChart3 className="w-4 h-4 mr-2 text-orange-600" />
                   Módulo Relatórios
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Dashboard com KPIs principais</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Relatórios de agendamentos</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Relatórios financeiros</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Relatórios por profissional</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Exportação de relatórios</span>
                   </div>
                 </div>
               </div>
               
               {/* Módulo Supabase */}
               <div>
                 <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                   <Database className="w-4 h-4 mr-2 text-green-600" />
                   Módulo Supabase
                 </h4>
                 <div className="space-y-2">
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Banco de dados PostgreSQL</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Autenticação real</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Row Level Security (RLS)</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Migração de serviços</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Página de teste integrada</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Clientes migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Serviços migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Profissionais migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Agenda migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Financeiro migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Configurações migrado</span>
                   </div>
                   <div className="flex items-center space-x-2">
                     <CheckCircle className="w-4 h-4 text-green-600" />
                     <span className="text-sm">Módulo Relatórios migrado</span>
                   </div>
                 </div>
               </div>
            </div>
            
            {/* Funcionalidades Comuns */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="font-medium text-gray-900 mb-3">Funcionalidades Comuns</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Sistema de toasts</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Loading states</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Confirmações antes de excluir</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Layout responsivo</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Busca e filtros</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Persistência local</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
