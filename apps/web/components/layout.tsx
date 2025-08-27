'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  Users, 
  Calendar, 
  DollarSign, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Home,
  Scissors,
  UserCheck,
  BarChart3,
  Bell,
  Clock,
  Shield,
  Database,
  ChevronDown,
  ChevronRight,
  CreditCard,
  TrendingUp,
  PieChart,
  Calculator,
  Receipt,
  Package,
  FileText
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useToast } from '@/components/ui/toast'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, signOut, hasPermission, isLoading } = useSupabaseAuth()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const pathname = usePathname()
  const { ToastContainer } = useToast()

  // Memoizar as permissões para evitar recálculos
  const permissions = useMemo(() => ({
    canViewAllData: hasPermission('canViewAllData'),
    canManageServices: hasPermission('canManageServices'),
    canManageProfessionals: hasPermission('canManageProfessionals'),
    canManageAppointments: hasPermission('canManageAppointments'),
    canManagePayments: hasPermission('canManagePayments'),
    canManageUsers: hasPermission('canManageUsers'),
    canViewReports: hasPermission('canViewReports'),
    canManageSettings: hasPermission('canManageSettings')
  }), [hasPermission])

  // Memoizar os itens do menu para evitar recálculos desnecessários
  const menuItems = useMemo(() => [
    {
      title: 'Dashboard Executivo',
      href: '/dashboard-executivo',
      icon: BarChart3,
      color: 'text-indigo-600',
      show: permissions.canViewAllData,
      type: 'item' as const
    },
    {
      title: 'Clientes',
      href: '/clientes',
      icon: Users,
      color: 'text-green-600',
      show: permissions.canViewAllData,
      type: 'item' as const
    },
    {
      title: 'Serviços',
      href: '/servicos',
      icon: Scissors,
      color: 'text-purple-600',
      show: permissions.canManageServices,
      type: 'item' as const
    },
    {
      title: 'Profissionais',
      href: '/profissionais',
      icon: UserCheck,
      color: 'text-orange-600',
      show: permissions.canManageProfessionals,
      type: 'item' as const
    },
    {
      title: 'Agenda',
      href: '/agenda',
      icon: Clock,
      color: 'text-red-600',
      show: permissions.canManageAppointments,
      type: 'item' as const
    },
    {
      title: 'Financeiro',
      href: '/financeiro',
      icon: DollarSign,
      color: 'text-emerald-600',
      show: permissions.canManagePayments,
      type: 'group' as const,
      key: 'financeiro',
      subItems: [
        {
          title: 'Contas a Pagar',
          href: '/contas-a-pagar',
          icon: CreditCard,
          color: 'text-red-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Contas a Receber',
          href: '/contas-a-receber',
          icon: Receipt,
          color: 'text-green-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Fluxo de Caixa',
          href: '/fluxo-de-caixa',
          icon: TrendingUp,
          color: 'text-blue-600',
          show: permissions.canManagePayments
        },
        {
          title: 'DRE',
          href: '/dre',
          icon: PieChart,
          color: 'text-purple-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Centro de Custos',
          href: '/centro-de-custos',
          icon: Calculator,
          color: 'text-orange-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Comissões e Folha',
          href: '/comissoes-folha',
          icon: Users,
          color: 'text-indigo-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Controle Fiscal',
          href: '/controle-fiscal',
          icon: FileText,
          color: 'text-gray-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Estoque Financeiro',
          href: '/estoque-financeiro',
          icon: Package,
          color: 'text-amber-600',
          show: permissions.canManagePayments
        },
        {
          title: 'Relatórios Gerenciais',
          href: '/relatorios-gerenciais',
          icon: BarChart3,
          color: 'text-cyan-600',
          show: permissions.canManagePayments
        }
      ]
    },
    {
      title: 'Usuários',
      href: '/usuarios',
      icon: Shield,
      color: 'text-blue-600',
      show: permissions.canManageUsers,
      type: 'item' as const
    },
    {
      title: 'Relatórios',
      href: '/relatorios',
      icon: BarChart3,
      color: 'text-indigo-600',
      show: permissions.canViewReports,
      type: 'item' as const
    },
    {
      title: 'Configurações',
      href: '/configuracoes',
      icon: Settings,
      color: 'text-gray-600',
      show: permissions.canManageSettings,
      type: 'item' as const
    },
    {
      title: 'Status',
      href: '/status',
      icon: Database,
      color: 'text-cyan-600',
      show: true,
      type: 'item' as const
    }
  ], [permissions])

  // Callbacks otimizados
  const handleSignOut = useCallback(async () => {
    await signOut()
    router.push('/supabase-login')
  }, [signOut, router])

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev)
  }, [])

  const toggleMenu = useCallback((menuKey: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuKey) 
        ? prev.filter(menu => menu !== menuKey)
        : [...prev, menuKey]
    )
  }, [])

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
  }, [])

  // Mostrar loading enquanto carrega
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <ToastContainer />
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Salão System</h1>
            <p className="text-xs text-gray-500">Gestão Completa</p>
          </div>
          <button
            onClick={closeSidebar}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            if (!item.show) return null

            if (item.type === 'group') {
              const isExpanded = expandedMenus.includes(item.key || '')
              const hasActiveChild = item.subItems?.some(subItem => pathname === subItem.href)
              
              return (
                <div key={item.key || item.href}>
                  <button
                    onClick={() => toggleMenu(item.key || '')}
                    className={`
                      w-full flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors
                      ${hasActiveChild 
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-3">
                      <item.icon className={`w-5 h-5 ${hasActiveChild ? 'text-blue-700' : item.color}`} />
                      <span className="text-sm font-medium">{item.title}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                  
                  {isExpanded && item.subItems && (
                    <div className="ml-6 mt-2 space-y-1">
                      {item.subItems.map((subItem) => {
                        if (!subItem.show) return null
                        
                        const isActive = pathname === subItem.href
                        return (
                          <Link key={subItem.href} href={subItem.href}>
                            <div className={`
                              flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer transition-colors
                              ${isActive 
                                ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                                : 'text-gray-600 hover:bg-gray-100'
                              }
                            `}>
                              <subItem.icon className={`w-4 h-4 ${isActive ? 'text-blue-700' : subItem.color}`} />
                              <span className="text-sm font-medium">{subItem.title}</span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            }

            // Item normal
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href}>
                <div className={`
                  flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer transition-colors
                  ${isActive 
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                    : 'text-gray-700 hover:bg-gray-100'
                  }
                `}>
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-blue-700' : item.color}`} />
                  <span className="text-sm font-medium">{item.title}</span>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="px-4 py-4 border-t border-gray-200">
          <Button 
            onClick={handleSignOut} 
            variant="outline" 
            className="w-full justify-start"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex items-center justify-between h-16 px-4 lg:px-6">
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSidebar}
                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="hidden lg:block">
                <h2 className="text-lg font-semibold text-gray-900">
                  {menuItems.find(item => item.href === pathname)?.title || 'Dashboard'}
                </h2>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Bell className="w-5 h-5" />
              </button>
              <div className="hidden lg:flex items-center space-x-2">
                <span className="text-sm text-gray-700">Bem-vindo, {user?.name}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={closeSidebar}
        />
      )}
    </div>
  )
}
