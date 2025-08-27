'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  BarChart3,
  PieChart,
  Calendar,
  RefreshCw,
  Download,
  Filter,
  Package,
  Calculator,
  Users,
  Box,
  CreditCard,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Star,
  Trophy,
  Gift,
  Save,
  Trash2,
  Eye,
  Plus,
  Database,
  Shield,
  Zap,
  Target,
  ShoppingCart,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Package as PackageIcon,
  Calendar as CalendarIcon,
  AlertCircle,
  Clock as ClockIcon,
  DollarSign as DollarSignIcon,
  BarChart3 as BarChart3Icon
} from 'lucide-react'
import Layout from '@/components/layout'
import { 
  SupabaseInventoryService, 
  InventorySummary, 
  InventoryItem, 
  MarginAnalysis, 
  SlowMovingItem, 
  ExpiryAnalysis, 
  TurnoverAnalysis, 
  ABCAnalysis, 
  InventoryTrend, 
  SupplierAnalysis,
  InventoryFilters 
} from '@/lib/supabase-inventory-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function EstoqueFinanceiroPage() {
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [summary, setSummary] = useState<InventorySummary | null>(null)
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [marginAnalysis, setMarginAnalysis] = useState<MarginAnalysis[]>([])
  const [slowMovingItems, setSlowMovingItems] = useState<SlowMovingItem[]>([])
  const [expiryAnalysis, setExpiryAnalysis] = useState<ExpiryAnalysis[]>([])
  const [turnoverAnalysis, setTurnoverAnalysis] = useState<TurnoverAnalysis[]>([])
  const [abcAnalysis, setAbcAnalysis] = useState<ABCAnalysis[]>([])
  const [inventoryTrends, setInventoryTrends] = useState<InventoryTrend[]>([])
  const [supplierAnalysis, setSupplierAnalysis] = useState<SupplierAnalysis[]>([])
  const [filters, setFilters] = useState<InventoryFilters>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('month')
  const [activeTab, setActiveTab] = useState<'overview' | 'items' | 'margins' | 'slow' | 'expiry' | 'turnover' | 'abc' | 'suppliers'>('overview')

  useEffect(() => {
    loadInventoryData()
  }, [filters, groupBy])

  const loadInventoryData = async () => {
    try {
      setIsLoading(true)
      const [
        summaryData,
        itemsData,
        marginData,
        slowData,
        expiryData,
        turnoverData,
        abcData,
        trendsData,
        supplierData
      ] = await Promise.all([
        SupabaseInventoryService.getInventorySummary(filters),
        SupabaseInventoryService.getInventoryItems(filters),
        SupabaseInventoryService.getMarginAnalysis(filters),
        SupabaseInventoryService.getSlowMovingItems(filters),
        SupabaseInventoryService.getExpiryAnalysis(filters),
        SupabaseInventoryService.getTurnoverAnalysis(filters),
        SupabaseInventoryService.getABCAnalysis(filters),
        SupabaseInventoryService.getInventoryTrends(filters, groupBy),
        SupabaseInventoryService.getSupplierAnalysis(filters)
      ])
      
      setSummary(summaryData)
      setInventoryItems(itemsData)
      setMarginAnalysis(marginData)
      setSlowMovingItems(slowData)
      setExpiryAnalysis(expiryData)
      setTurnoverAnalysis(turnoverData)
      setAbcAnalysis(abcData)
      setInventoryTrends(trendsData)
      setSupplierAnalysis(supplierData)
    } catch (error) {
      addToast('error', 'Erro', 'Erro ao carregar dados do estoque')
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'excellent':
      case 'good':
      case 'high':
      case 'safe':
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'inactive':
      case 'average':
      case 'medium':
      case 'slow':
      case 'expiring_soon':
        return <Clock className="w-4 h-4 text-yellow-600" />
      case 'discontinued':
      case 'poor':
      case 'low':
      case 'very_slow':
      case 'stagnant':
      case 'expired':
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <Minus className="w-4 h-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'excellent':
      case 'good':
      case 'high':
      case 'safe':
        return 'text-green-600'
      case 'inactive':
      case 'average':
      case 'medium':
      case 'slow':
      case 'expiring_soon':
        return 'text-yellow-600'
      case 'discontinued':
      case 'poor':
      case 'low':
      case 'very_slow':
      case 'stagnant':
      case 'expired':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'excellent':
      case 'good':
      case 'high':
      case 'safe':
        return 'bg-green-50 border-green-200'
      case 'inactive':
      case 'average':
      case 'medium':
      case 'slow':
      case 'expiring_soon':
        return 'bg-yellow-50 border-yellow-200'
      case 'discontinued':
      case 'poor':
      case 'low':
      case 'very_slow':
      case 'stagnant':
      case 'expired':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getABCCategoryColor = (category: string) => {
    switch (category) {
      case 'A':
        return 'text-red-600 bg-red-50 border-red-200'
      case 'B':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'C':
        return 'text-blue-600 bg-blue-50 border-blue-200'
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const handleExport = () => {
    addToast('info', 'Exportação', 'Funcionalidade de exportação em desenvolvimento')
  }

  const handleCreateItem = () => {
    addToast('info', 'Novo Item', 'Funcionalidade de criação em desenvolvimento')
  }

  if (isLoading) {
    return (
      <Layout>
        <TableLoading />
      </Layout>
    )
  }

  if (!summary) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Erro ao carregar dados do estoque</p>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Estoque Financeiro</h1>
            <p className="text-gray-600">Controle de valor, margem, giro e análise ABC</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleCreateItem} variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Novo Item
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
            <Button onClick={loadInventoryData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="w-5 h-5 mr-2" />
              Filtros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Inicial
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Final
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria
                </label>
                <select
                  value={filters.category || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value || undefined }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Todas</option>
                  <option value="Cosméticos">Cosméticos</option>
                  <option value="Produtos">Produtos</option>
                  <option value="Equipamentos">Equipamentos</option>
                  <option value="Descartáveis">Descartáveis</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agrupamento
                </label>
                <select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as 'day' | 'week' | 'month')}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="day">Diário</option>
                  <option value="week">Semanal</option>
                  <option value="month">Mensal</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
              { id: 'items', label: 'Itens', icon: Package },
              { id: 'margins', label: 'Margens', icon: Calculator },
              { id: 'slow', label: 'Encalhados', icon: AlertTriangle },
              { id: 'expiry', label: 'Validade', icon: Calendar },
              { id: 'turnover', label: 'Giro', icon: TrendingUp },
              { id: 'abc', label: 'Análise ABC', icon: Target },
              { id: 'suppliers', label: 'Fornecedores', icon: Users }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Resumo Principal */}
        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                  <DollarSign className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(summary.totalValue)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {summary.totalItems} itens em estoque
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(summary.totalRevenue)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Margem: {formatPercentage(summary.averageMargin)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Taxa de Giro</CardTitle>
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {summary.turnoverRate.toFixed(1)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Vezes por ano
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Itens Encalhados</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {summary.slowMovingItems}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {summary.expiredItems} expirados
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tendências */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Tendências do Estoque
                </CardTitle>
                <CardDescription>
                  Evolução do valor e performance do estoque ao longo do tempo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Período</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Valor</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Itens</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Giro</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Lucro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inventoryTrends.slice(-6).map((trend) => (
                        <tr key={trend.period} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm font-medium text-gray-900">
                            {trend.period}
                          </td>
                          <td className="py-3 px-4 text-sm text-blue-600 font-medium">
                            {formatCurrency(trend.totalValue)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {trend.totalItems}
                          </td>
                          <td className="py-3 px-4 text-sm text-green-600">
                            {formatPercentage(trend.averageMargin)}
                          </td>
                          <td className="py-3 px-4 text-sm text-purple-600">
                            {trend.turnoverRate.toFixed(1)}
                          </td>
                          <td className="py-3 px-4 text-sm text-green-600 font-medium">
                            {formatCurrency(trend.revenue)}
                          </td>
                          <td className="py-3 px-4 text-sm text-blue-600 font-medium">
                            {formatCurrency(trend.profit)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Itens do Estoque */}
        {activeTab === 'items' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Itens do Estoque
              </CardTitle>
              <CardDescription>
                Lista completa de itens em estoque
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Produto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Fornecedor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Custo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Venda</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Giro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">ABC</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryItems.map((item) => (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.category}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.supplier}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {item.currentStock} {item.unit}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(item.costPrice)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(item.sellingPrice)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600 font-medium">
                          {formatPercentage(item.margin)}
                        </td>
                        <td className="py-3 px-4 text-sm text-purple-600">
                          {item.turnoverRate.toFixed(1)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getABCCategoryColor(item.abcCategory)}`}>
                            {item.abcCategory}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className={`ml-1 ${getStatusColor(item.status)}`}>
                              {item.status === 'active' ? 'Ativo' :
                               item.status === 'inactive' ? 'Inativo' : 'Descontinuado'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise de Margens */}
        {activeTab === 'margins' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="w-5 h-5 mr-2" />
                Análise de Margens
              </CardTitle>
              <CardDescription>
                Detalhamento das margens por produto
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Produto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Custo</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Venda</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Margem</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Vendidos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Custo Total</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Lucro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">% Lucro</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marginAnalysis.map((margin) => (
                      <tr key={margin.productId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {margin.productName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {margin.category}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(margin.costPrice)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(margin.sellingPrice)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600 font-medium">
                          {formatCurrency(margin.margin)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {margin.totalSold}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600 font-medium">
                          {formatCurrency(margin.totalRevenue)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(margin.totalCost)}
                        </td>
                        <td className="py-3 px-4 text-sm font-bold text-blue-600">
                          {formatCurrency(margin.profit)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600">
                          {formatPercentage(margin.profitPercentage)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Itens Encalhados */}
        {activeTab === 'slow' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Itens de Movimento Lento
              </CardTitle>
              <CardDescription>
                Produtos sem venda há mais de 30 dias
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Produto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Última Venda</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Dias Sem Venda</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Giro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slowMovingItems.map((item) => (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.category}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {item.currentStock}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.lastSaleDate}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600 font-medium">
                          {item.daysWithoutSale}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(item.stockValue)}
                        </td>
                        <td className="py-3 px-4 text-sm text-purple-600">
                          {item.turnoverRate.toFixed(1)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className={`ml-1 ${getStatusColor(item.status)}`}>
                              {item.status === 'slow' ? 'Lento' :
                               item.status === 'very_slow' ? 'Muito Lento' : 'Estagnado'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise de Validade */}
        {activeTab === 'expiry' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Análise de Validade
              </CardTitle>
              <CardDescription>
                Controle de produtos próximos do vencimento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Produto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Validade</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Dias Restantes</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expiryAnalysis.map((item) => (
                      <tr key={item.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.category}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {item.currentStock}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(item.expiryDate).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="py-3 px-4 text-sm font-medium">
                          <span className={item.daysUntilExpiry < 0 ? 'text-red-600' : 
                                          item.daysUntilExpiry <= 30 ? 'text-yellow-600' : 'text-green-600'}>
                            {item.daysUntilExpiry < 0 ? 'Expirado' : `${item.daysUntilExpiry} dias`}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(item.stockValue)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className={`ml-1 ${getStatusColor(item.status)}`}>
                              {item.status === 'expired' ? 'Expirado' :
                               item.status === 'expiring_soon' ? 'Vencendo' : 'Seguro'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise de Giro */}
        {activeTab === 'turnover' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Análise de Giro de Estoque
              </CardTitle>
              <CardDescription>
                Taxa de rotatividade dos produtos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Produto</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Estoque Médio</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Vendidos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Taxa de Giro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Dias para Giro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {turnoverAnalysis.map((item) => (
                      <tr key={item.productId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {item.productName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.category}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {item.averageStock}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.totalSold}
                        </td>
                        <td className="py-3 px-4 text-sm text-purple-600 font-medium">
                          {item.turnoverRate.toFixed(1)}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {item.daysToTurnover.toFixed(0)} dias
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className={`ml-1 ${getStatusColor(item.status)}`}>
                              {item.status === 'high' ? 'Alto' :
                               item.status === 'medium' ? 'Médio' : 'Baixo'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise ABC */}
        {activeTab === 'abc' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="w-5 h-5 mr-2" />
                Análise ABC
              </CardTitle>
              <CardDescription>
                Classificação por valor e importância
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {abcAnalysis.map((category) => (
                  <div key={category.category} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {category.category}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {category.totalItems} itens • {formatCurrency(category.totalValue)} • {category.percentageOfValue.toFixed(1)}% do valor total
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getABCCategoryColor(category.classification)}`}>
                        Categoria {category.classification}
                      </span>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Produto</th>
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Estoque</th>
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Valor Unitário</th>
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Valor Total</th>
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Margem</th>
                            <th className="text-left py-2 px-3 font-medium text-gray-900">Giro</th>
                          </tr>
                        </thead>
                        <tbody>
                          {category.items.slice(0, 5).map((item) => (
                            <tr key={item.id} className="border-b hover:bg-gray-50">
                              <td className="py-2 px-3 text-sm font-medium text-gray-900">
                                {item.productName}
                              </td>
                              <td className="py-2 px-3 text-sm text-gray-600">
                                {item.currentStock} {item.unit}
                              </td>
                              <td className="py-2 px-3 text-sm text-gray-900">
                                {formatCurrency(item.costPrice)}
                              </td>
                              <td className="py-2 px-3 text-sm text-gray-900">
                                {formatCurrency(item.costPrice * item.currentStock)}
                              </td>
                              <td className="py-2 px-3 text-sm text-green-600">
                                {formatPercentage(item.margin)}
                              </td>
                              <td className="py-2 px-3 text-sm text-purple-600">
                                {item.turnoverRate.toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Análise de Fornecedores */}
        {activeTab === 'suppliers' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Análise de Fornecedores
              </CardTitle>
              <CardDescription>
                Performance e contribuição dos fornecedores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Fornecedor</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Itens</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Valor Estoque</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Margem Média</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Compras</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Receita</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {supplierAnalysis.map((supplier) => (
                      <tr key={supplier.supplierId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {supplier.supplierName}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {supplier.totalItems}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {formatCurrency(supplier.totalValue)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600">
                          {formatPercentage(supplier.averageMargin)}
                        </td>
                        <td className="py-3 px-4 text-sm text-red-600">
                          {formatCurrency(supplier.totalPurchases)}
                        </td>
                        <td className="py-3 px-4 text-sm text-green-600 font-medium">
                          {formatCurrency(supplier.totalRevenue)}
                        </td>
                        <td className="py-3 px-4 text-sm">
                          <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(supplier.performance)}`}>
                            {getStatusIcon(supplier.performance)}
                            <span className={`ml-1 ${getStatusColor(supplier.performance)}`}>
                              {supplier.performance === 'excellent' ? 'Excelente' :
                               supplier.performance === 'good' ? 'Bom' :
                               supplier.performance === 'average' ? 'Médio' : 'Ruim'}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
