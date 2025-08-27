import { supabase } from '@/lib/supabase'

export interface InventorySummary {
  totalValue: number
  totalItems: number
  averageMargin: number
  totalRevenue: number
  slowMovingItems: number
  expiredItems: number
  turnoverRate: number
  profitMargin: number
}

export interface InventoryItem {
  id: string
  productName: string
  category: string
  supplier: string
  costPrice: number
  sellingPrice: number
  currentStock: number
  minStock: number
  maxStock: number
  unit: string
  expiryDate: string
  lastPurchaseDate: string
  lastSaleDate: string
  totalPurchased: number
  totalSold: number
  totalRevenue: number
  totalCost: number
  profit: number
  margin: number
  turnoverRate: number
  status: 'active' | 'inactive' | 'discontinued'
  abcCategory: 'A' | 'B' | 'C'
}

export interface MarginAnalysis {
  productId: string
  productName: string
  category: string
  costPrice: number
  sellingPrice: number
  margin: number
  marginPercentage: number
  totalSold: number
  totalRevenue: number
  totalCost: number
  profit: number
  profitPercentage: number
}

export interface SlowMovingItem {
  id: string
  productName: string
  category: string
  currentStock: number
  lastSaleDate: string
  daysWithoutSale: number
  stockValue: number
  turnoverRate: number
  status: 'slow' | 'very_slow' | 'stagnant'
}

export interface ExpiryAnalysis {
  id: string
  productName: string
  category: string
  currentStock: number
  expiryDate: string
  daysUntilExpiry: number
  stockValue: number
  status: 'expired' | 'expiring_soon' | 'safe'
}

export interface TurnoverAnalysis {
  productId: string
  productName: string
  category: string
  averageStock: number
  totalSold: number
  turnoverRate: number
  daysToTurnover: number
  status: 'high' | 'medium' | 'low'
}

export interface ABCAnalysis {
  category: string
  totalItems: number
  totalValue: number
  percentageOfValue: number
  cumulativePercentage: number
  classification: 'A' | 'B' | 'C'
  items: InventoryItem[]
}

export interface InventoryTrend {
  period: string
  totalValue: number
  totalItems: number
  averageMargin: number
  turnoverRate: number
  revenue: number
  profit: number
}

export interface SupplierAnalysis {
  supplierId: string
  supplierName: string
  totalItems: number
  totalValue: number
  averageMargin: number
  totalPurchases: number
  totalRevenue: number
  performance: 'excellent' | 'good' | 'average' | 'poor'
}

export interface InventoryFilters {
  startDate: string
  endDate: string
  category?: string
  supplier?: string
  status?: 'active' | 'inactive' | 'discontinued' | 'all'
  abcCategory?: 'A' | 'B' | 'C' | 'all'
  expiryStatus?: 'expired' | 'expiring_soon' | 'safe' | 'all'
  turnoverStatus?: 'high' | 'medium' | 'low' | 'all'
}

export class SupabaseInventoryService {
  static async getInventorySummary(filters: InventoryFilters): Promise<InventorySummary> {
    try {
      // Buscar todos os itens do estoque
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)

      if (!items || items.length === 0) {
        return {
          totalValue: 0,
          totalItems: 0,
          averageMargin: 0,
          totalRevenue: 0,
          slowMovingItems: 0,
          expiredItems: 0,
          turnoverRate: 0,
          profitMargin: 0
        }
      }

      const totalValue = items.reduce((sum, item) => sum + ((item.cost_price || 0) * (item.current_stock || 0)), 0)
      const totalItems = items.length
      const totalRevenue = items.reduce((sum, item) => sum + (item.total_revenue || 0), 0)
      const totalCost = items.reduce((sum, item) => sum + (item.total_cost || 0), 0)
      const averageMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0
      const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue) * 100 : 0

      // Calcular itens de movimento lento (sem venda há mais de 30 dias)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const slowMovingItems = items.filter(item => {
        if (!item.last_sale_date) return true
        return new Date(item.last_sale_date) < thirtyDaysAgo
      }).length

      // Calcular itens expirados
      const today = new Date()
      const expiredItems = items.filter(item => {
        if (!item.expiry_date) return false
        return new Date(item.expiry_date) < today
      }).length

      // Calcular taxa de giro média
      const totalTurnover = items.reduce((sum, item) => sum + (item.turnover_rate || 0), 0)
      const turnoverRate = totalItems > 0 ? totalTurnover / totalItems : 0

      return {
        totalValue,
        totalItems,
        averageMargin,
        totalRevenue,
        slowMovingItems,
        expiredItems,
        turnoverRate,
        profitMargin
      }
    } catch (error) {
      console.error('Error fetching inventory summary:', error)
      throw new Error('Erro ao buscar resumo do estoque')
    }
  }

  static async getInventoryItems(filters: InventoryFilters): Promise<InventoryItem[]> {
    try {
      let query = supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)

      if (filters.category) {
        query = query.eq('category', filters.category)
      }

      if (filters.supplier) {
        query = query.eq('supplier', filters.supplier)
      }

      if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }

      if (filters.abcCategory && filters.abcCategory !== 'all') {
        query = query.eq('abc_category', filters.abcCategory)
      }

      const { data: items } = await query

      return (items || []).map(item => ({
        id: item.id,
        productName: item.product_name,
        category: item.category,
        supplier: item.supplier,
        costPrice: item.cost_price || 0,
        sellingPrice: item.selling_price || 0,
        currentStock: item.current_stock || 0,
        minStock: item.min_stock || 0,
        maxStock: item.max_stock || 0,
        unit: item.unit || 'un',
        expiryDate: item.expiry_date,
        lastPurchaseDate: item.last_purchase_date,
        lastSaleDate: item.last_sale_date,
        totalPurchased: item.total_purchased || 0,
        totalSold: item.total_sold || 0,
        totalRevenue: item.total_revenue || 0,
        totalCost: item.total_cost || 0,
        profit: item.profit || 0,
        margin: item.margin || 0,
        turnoverRate: item.turnover_rate || 0,
        status: item.status || 'active',
        abcCategory: item.abc_category || 'C'
      }))
    } catch (error) {
      console.error('Error fetching inventory items:', error)
      throw new Error('Erro ao buscar itens do estoque')
    }
  }

  static async getMarginAnalysis(filters: InventoryFilters): Promise<MarginAnalysis[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)
        .gt('total_sold', 0)

      return (items || []).map(item => {
        const costPrice = item.cost_price || 0
        const sellingPrice = item.selling_price || 0
        const totalSold = item.total_sold || 0
        const totalRevenue = item.total_revenue || 0
        const totalCost = costPrice * totalSold
        const profit = totalRevenue - totalCost
        const margin = sellingPrice - costPrice
        const marginPercentage = sellingPrice > 0 ? (margin / sellingPrice) * 100 : 0
        const profitPercentage = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0

        return {
          productId: item.id,
          productName: item.product_name,
          category: item.category,
          costPrice,
          sellingPrice,
          margin,
          marginPercentage,
          totalSold,
          totalRevenue,
          totalCost,
          profit,
          profitPercentage
        }
      }).sort((a, b) => b.profit - a.profit)
    } catch (error) {
      console.error('Error fetching margin analysis:', error)
      throw new Error('Erro ao buscar análise de margem')
    }
  }

  static async getSlowMovingItems(filters: InventoryFilters): Promise<SlowMovingItem[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gt('current_stock', 0)

      const today = new Date()
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
      const sixtyDaysAgo = new Date(today.getTime() - 60 * 24 * 60 * 60 * 1000)
      const ninetyDaysAgo = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000)

      return (items || [])
        .filter(item => {
          if (!item.last_sale_date) return true
          const lastSale = new Date(item.last_sale_date)
          return lastSale < thirtyDaysAgo
        })
        .map(item => {
          const lastSaleDate = item.last_sale_date ? new Date(item.last_sale_date) : null
          const daysWithoutSale = lastSaleDate ? Math.floor((today.getTime() - lastSaleDate.getTime()) / (24 * 60 * 60 * 1000)) : 999
          const stockValue = (item.cost_price || 0) * (item.current_stock || 0)
          const turnoverRate = item.turnover_rate || 0

          let status: 'slow' | 'very_slow' | 'stagnant' = 'slow'
          if (daysWithoutSale > 90) {
            status = 'stagnant'
          } else if (daysWithoutSale > 60) {
            status = 'very_slow'
          }

          return {
            id: item.id,
            productName: item.product_name,
            category: item.category,
            currentStock: item.current_stock || 0,
            lastSaleDate: item.last_sale_date || 'Nunca vendido',
            daysWithoutSale,
            stockValue,
            turnoverRate,
            status
          }
        })
        .sort((a, b) => b.daysWithoutSale - a.daysWithoutSale)
    } catch (error) {
      console.error('Error fetching slow moving items:', error)
      throw new Error('Erro ao buscar itens de movimento lento')
    }
  }

  static async getExpiryAnalysis(filters: InventoryFilters): Promise<ExpiryAnalysis[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .not('expiry_date', 'is', null)
        .gt('current_stock', 0)

      const today = new Date()
      const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)

      return (items || [])
        .map(item => {
          const expiryDate = new Date(item.expiry_date)
          const daysUntilExpiry = Math.floor((expiryDate.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
          const stockValue = (item.cost_price || 0) * (item.current_stock || 0)

          let status: 'expired' | 'expiring_soon' | 'safe' = 'safe'
          if (daysUntilExpiry < 0) {
            status = 'expired'
          } else if (daysUntilExpiry <= 30) {
            status = 'expiring_soon'
          }

          return {
            id: item.id,
            productName: item.product_name,
            category: item.category,
            currentStock: item.current_stock || 0,
            expiryDate: item.expiry_date,
            daysUntilExpiry,
            stockValue,
            status
          }
        })
        .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
    } catch (error) {
      console.error('Error fetching expiry analysis:', error)
      throw new Error('Erro ao buscar análise de validade')
    }
  }

  static async getTurnoverAnalysis(filters: InventoryFilters): Promise<TurnoverAnalysis[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)
        .gt('total_sold', 0)

      return (items || []).map(item => {
        const averageStock = item.current_stock || 0
        const totalSold = item.total_sold || 0
        const turnoverRate = item.turnover_rate || 0
        const daysToTurnover = averageStock > 0 ? (averageStock / totalSold) * 365 : 0

        let status: 'high' | 'medium' | 'low' = 'medium'
        if (turnoverRate > 12) {
          status = 'high'
        } else if (turnoverRate < 4) {
          status = 'low'
        }

        return {
          productId: item.id,
          productName: item.product_name,
          category: item.category,
          averageStock,
          totalSold,
          turnoverRate,
          daysToTurnover,
          status
        }
      }).sort((a, b) => b.turnoverRate - a.turnoverRate)
    } catch (error) {
      console.error('Error fetching turnover analysis:', error)
      throw new Error('Erro ao buscar análise de giro')
    }
  }

  static async getABCAnalysis(filters: InventoryFilters): Promise<ABCAnalysis[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)

      if (!items || items.length === 0) {
        return []
      }

      // Calcular valor total do estoque
      const totalValue = items.reduce((sum, item) => {
        return sum + ((item.cost_price || 0) * (item.current_stock || 0))
      }, 0)

      // Agrupar por categoria
      const categoryMap = new Map<string, {
        items: any[]
        totalValue: number
      }>()

      items.forEach(item => {
        const category = item.category || 'Sem Categoria'
        const itemValue = (item.cost_price || 0) * (item.current_stock || 0)
        
        const existing = categoryMap.get(category)
        if (existing) {
          existing.items.push(item)
          existing.totalValue += itemValue
        } else {
          categoryMap.set(category, {
            items: [item],
            totalValue: itemValue
          })
        }
      })

      // Converter para array e ordenar por valor
      const categories = Array.from(categoryMap.entries())
        .map(([category, data]) => ({
          category,
          totalItems: data.items.length,
          totalValue: data.totalValue,
          percentageOfValue: (data.totalValue / totalValue) * 100,
          items: data.items.map(item => ({
            id: item.id,
            productName: item.product_name,
            category: item.category,
            supplier: item.supplier,
            costPrice: item.cost_price || 0,
            sellingPrice: item.selling_price || 0,
            currentStock: item.current_stock || 0,
            minStock: item.min_stock || 0,
            maxStock: item.max_stock || 0,
            unit: item.unit || 'un',
            expiryDate: item.expiry_date,
            lastPurchaseDate: item.last_purchase_date,
            lastSaleDate: item.last_sale_date,
            totalPurchased: item.total_purchased || 0,
            totalSold: item.total_sold || 0,
            totalRevenue: item.total_revenue || 0,
            totalCost: item.total_cost || 0,
            profit: item.profit || 0,
            margin: item.margin || 0,
            turnoverRate: item.turnover_rate || 0,
            status: item.status || 'active',
            abcCategory: item.abc_category || 'C'
          }))
        }))
        .sort((a, b) => b.totalValue - a.totalValue)

      // Calcular percentual cumulativo e classificar ABC
      let cumulativePercentage = 0
      return categories.map(category => {
        cumulativePercentage += category.percentageOfValue
        
        let classification: 'A' | 'B' | 'C' = 'C'
        if (cumulativePercentage <= 80) {
          classification = 'A'
        } else if (cumulativePercentage <= 95) {
          classification = 'B'
        }

        return {
          ...category,
          cumulativePercentage,
          classification
        }
      })
    } catch (error) {
      console.error('Error fetching ABC analysis:', error)
      throw new Error('Erro ao buscar análise ABC')
    }
  }

  static async getInventoryTrends(filters: InventoryFilters, groupBy: 'day' | 'week' | 'month' = 'month'): Promise<InventoryTrend[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)

      const trendMap = new Map<string, {
        totalValue: number
        totalItems: number
        totalRevenue: number
        totalProfit: number
        totalMargin: number
        totalTurnover: number
        count: number
      }>()

      items?.forEach(item => {
        const date = new Date(item.last_purchase_date)
        const period = this.formatPeriod(date, groupBy)
        const itemValue = (item.cost_price || 0) * (item.current_stock || 0)
        const revenue = item.total_revenue || 0
        const profit = item.profit || 0
        const margin = item.margin || 0
        const turnover = item.turnover_rate || 0

        const current = trendMap.get(period) || {
          totalValue: 0,
          totalItems: 0,
          totalRevenue: 0,
          totalProfit: 0,
          totalMargin: 0,
          totalTurnover: 0,
          count: 0
        }

        trendMap.set(period, {
          totalValue: current.totalValue + itemValue,
          totalItems: current.totalItems + (item.current_stock || 0),
          totalRevenue: current.totalRevenue + revenue,
          totalProfit: current.totalProfit + profit,
          totalMargin: current.totalMargin + margin,
          totalTurnover: current.totalTurnover + turnover,
          count: current.count + 1
        })
      })

      return Array.from(trendMap.entries())
        .map(([period, data]) => {
          const averageMargin = data.count > 0 ? data.totalMargin / data.count : 0
          const turnoverRate = data.count > 0 ? data.totalTurnover / data.count : 0

          return {
            period,
            totalValue: data.totalValue,
            totalItems: data.totalItems,
            averageMargin,
            turnoverRate,
            revenue: data.totalRevenue,
            profit: data.totalProfit
          }
        })
        .sort((a, b) => a.period.localeCompare(b.period))
    } catch (error) {
      console.error('Error fetching inventory trends:', error)
      throw new Error('Erro ao buscar tendências do estoque')
    }
  }

  static async getSupplierAnalysis(filters: InventoryFilters): Promise<SupplierAnalysis[]> {
    try {
      const { data: items } = await supabase
        .from('inventory_items')
        .select('*')
        .gte('last_purchase_date', filters.startDate)
        .lte('last_purchase_date', filters.endDate)

      const supplierMap = new Map<string, {
        totalItems: number
        totalValue: number
        totalMargin: number
        totalPurchases: number
        totalRevenue: number
        count: number
      }>()

      items?.forEach(item => {
        const supplier = item.supplier || 'Fornecedor não identificado'
        const itemValue = (item.cost_price || 0) * (item.current_stock || 0)
        const margin = item.margin || 0
        const purchases = item.total_purchased || 0
        const revenue = item.total_revenue || 0

        const existing = supplierMap.get(supplier)
        if (existing) {
          existing.totalItems += item.current_stock || 0
          existing.totalValue += itemValue
          existing.totalMargin += margin
          existing.totalPurchases += purchases
          existing.totalRevenue += revenue
          existing.count += 1
        } else {
          supplierMap.set(supplier, {
            totalItems: item.current_stock || 0,
            totalValue: itemValue,
            totalMargin: margin,
            totalPurchases: purchases,
            totalRevenue: revenue,
            count: 1
          })
        }
      })

      return Array.from(supplierMap.entries())
        .map(([supplierName, data]) => {
          const averageMargin = data.count > 0 ? data.totalMargin / data.count : 0
          const profitMargin = data.totalRevenue > 0 ? ((data.totalRevenue - data.totalPurchases) / data.totalRevenue) * 100 : 0

          let performance: 'excellent' | 'good' | 'average' | 'poor' = 'average'
          if (profitMargin > 30) {
            performance = 'excellent'
          } else if (profitMargin > 20) {
            performance = 'good'
          } else if (profitMargin < 10) {
            performance = 'poor'
          }

          return {
            supplierId: supplierName, // Usando nome como ID temporário
            supplierName,
            totalItems: data.totalItems,
            totalValue: data.totalValue,
            averageMargin,
            totalPurchases: data.totalPurchases,
            totalRevenue: data.totalRevenue,
            performance
          }
        })
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
    } catch (error) {
      console.error('Error fetching supplier analysis:', error)
      throw new Error('Erro ao buscar análise de fornecedores')
    }
  }

  static async createInventoryItem(itemData: Partial<InventoryItem>): Promise<InventoryItem> {
    try {
      const costPrice = itemData.costPrice || 0
      const sellingPrice = itemData.sellingPrice || 0
      const margin = sellingPrice - costPrice
      const marginPercentage = sellingPrice > 0 ? (margin / sellingPrice) * 100 : 0

      const { data: item, error } = await supabase
        .from('inventory_items')
        .insert({
          product_name: itemData.productName,
          category: itemData.category,
          supplier: itemData.supplier,
          cost_price: costPrice,
          selling_price: sellingPrice,
          current_stock: itemData.currentStock || 0,
          min_stock: itemData.minStock || 0,
          max_stock: itemData.maxStock || 0,
          unit: itemData.unit || 'un',
          expiry_date: itemData.expiryDate,
          last_purchase_date: new Date().toISOString().split('T')[0],
          total_purchased: itemData.currentStock || 0,
          total_sold: 0,
          total_revenue: 0,
          total_cost: costPrice * (itemData.currentStock || 0),
          profit: 0,
          margin: marginPercentage,
          turnover_rate: 0,
          status: 'active',
          abc_category: 'C'
        })
        .select()
        .single()

      if (error) throw error

      return {
        id: item.id,
        productName: item.product_name,
        category: item.category,
        supplier: item.supplier,
        costPrice: item.cost_price,
        sellingPrice: item.selling_price,
        currentStock: item.current_stock,
        minStock: item.min_stock,
        maxStock: item.max_stock,
        unit: item.unit,
        expiryDate: item.expiry_date,
        lastPurchaseDate: item.last_purchase_date,
        lastSaleDate: item.last_sale_date,
        totalPurchased: item.total_purchased,
        totalSold: item.total_sold,
        totalRevenue: item.total_revenue,
        totalCost: item.total_cost,
        profit: item.profit,
        margin: item.margin,
        turnoverRate: item.turnover_rate,
        status: item.status,
        abcCategory: item.abc_category
      }
    } catch (error) {
      console.error('Error creating inventory item:', error)
      throw new Error('Erro ao criar item do estoque')
    }
  }

  static async updateInventoryItem(id: string, itemData: Partial<InventoryItem>): Promise<InventoryItem> {
    try {
      const costPrice = itemData.costPrice || 0
      const sellingPrice = itemData.sellingPrice || 0
      const margin = sellingPrice - costPrice
      const marginPercentage = sellingPrice > 0 ? (margin / sellingPrice) * 100 : 0

      const { data: item, error } = await supabase
        .from('inventory_items')
        .update({
          product_name: itemData.productName,
          category: itemData.category,
          supplier: itemData.supplier,
          cost_price: costPrice,
          selling_price: sellingPrice,
          current_stock: itemData.currentStock,
          min_stock: itemData.minStock,
          max_stock: itemData.maxStock,
          unit: itemData.unit,
          expiry_date: itemData.expiryDate,
          margin: marginPercentage,
          status: itemData.status,
          abc_category: itemData.abcCategory
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      return {
        id: item.id,
        productName: item.product_name,
        category: item.category,
        supplier: item.supplier,
        costPrice: item.cost_price,
        sellingPrice: item.selling_price,
        currentStock: item.current_stock,
        minStock: item.min_stock,
        maxStock: item.max_stock,
        unit: item.unit,
        expiryDate: item.expiry_date,
        lastPurchaseDate: item.last_purchase_date,
        lastSaleDate: item.last_sale_date,
        totalPurchased: item.total_purchased,
        totalSold: item.total_sold,
        totalRevenue: item.total_revenue,
        totalCost: item.total_cost,
        profit: item.profit,
        margin: item.margin,
        turnoverRate: item.turnover_rate,
        status: item.status,
        abcCategory: item.abc_category
      }
    } catch (error) {
      console.error('Error updating inventory item:', error)
      throw new Error('Erro ao atualizar item do estoque')
    }
  }

  // Métodos auxiliares
  private static formatPeriod(date: Date, groupBy: 'day' | 'week' | 'month'): string {
    switch (groupBy) {
      case 'day':
        return date.toISOString().split('T')[0]
      case 'week':
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() - date.getDay())
        return `Semana ${weekStart.toISOString().split('T')[0]}`
      case 'month':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      default:
        return date.toISOString().split('T')[0]
    }
  }
}




