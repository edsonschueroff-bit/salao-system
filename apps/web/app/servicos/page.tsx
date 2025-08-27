'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Edit, Trash2, Scissors, DollarSign, Clock, Tag } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseServiceService } from '@/lib/supabase-service-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function ServicosPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [services, setServices] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  // Carregar serviços
  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      setIsLoading(true)
      const data = await SupabaseServiceService.getAllServices()
      setServices(data)
    } catch (error) {
      addToast('error', 'Erro ao carregar serviços', 'Tente novamente')
    } finally {
      setIsLoading(false)
    }
  }

  // Filtrar serviços localmente
  const memoizedFilteredServices = useMemo(() => {
    if (!searchTerm.trim()) return services
    
    const term = searchTerm.toLowerCase()
    return services.filter(service => 
      service.name.toLowerCase().includes(term) ||
      (service.description && service.description.toLowerCase().includes(term)) ||
      service.category.toLowerCase().includes(term)
    )
  }, [services, searchTerm])

  const handleDelete = async (serviceId: string, serviceName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o serviço "${serviceName}"?`)) {
      return
    }

    try {
      await SupabaseServiceService.deleteService(serviceId)
      addToast('success', 'Serviço excluído', `${serviceName} foi removido com sucesso`)
      loadServices() // Recarregar lista
    } catch (error) {
      addToast('error', 'Erro ao excluir serviço', 'Tente novamente')
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    
    if (hours > 0) {
      return `${hours}h${mins > 0 ? ` ${mins}min` : ''}`
    }
    return `${mins}min`
  }

  const getCategoryLabel = (category: string) => {
    const categories = {
      hair: 'Cabelo',
      nails: 'Unhas',
      massage: 'Massagem',
      facial: 'Facial',
      other: 'Outros'
    }
    return categories[category as keyof typeof categories] || category
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      hair: 'bg-purple-100 text-purple-800',
      nails: 'bg-pink-100 text-pink-800',
      massage: 'bg-green-100 text-green-800',
      facial: 'bg-blue-100 text-blue-800',
      other: 'bg-gray-100 text-gray-800'
    }
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800'
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Serviços</h1>
            <p className="text-sm text-gray-500">Gerencie os serviços oferecidos pelo salão</p>
          </div>
          <Link href="/servicos/novo">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Serviço
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar serviços por nome, descrição ou categoria..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Serviços</CardTitle>
            <CardDescription>
              {memoizedFilteredServices.length} serviço{memoizedFilteredServices.length !== 1 ? 's' : ''} encontrado{memoizedFilteredServices.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <TableLoading />
            ) : memoizedFilteredServices.length === 0 ? (
              <div className="text-center py-8">
                <Scissors className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'Nenhum serviço encontrado' : 'Nenhum serviço cadastrado'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm 
                    ? 'Tente ajustar os termos de busca'
                    : 'Comece cadastrando o primeiro serviço do salão'
                  }
                </p>
                {!searchTerm && (
                  <Link href="/servicos/novo">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Cadastrar Primeiro Serviço
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Serviço</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Categoria</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Preço</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Duração</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memoizedFilteredServices.map((service) => (
                      <tr key={service.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                              <Scissors className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{service.name}</div>
                              {service.description && (
                                <div className="text-sm text-gray-500">{service.description}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(service.category)}`}>
                            <Tag className="w-3 h-3 mr-1" />
                            {getCategoryLabel(service.category)}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center text-green-600 font-medium">
                            <DollarSign className="w-4 h-4 mr-1" />
                            {formatPrice(service.price)}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center text-gray-600">
                            <Clock className="w-4 h-4 mr-1" />
                            {formatDuration(service.duration)}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            service.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {service.isActive ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end space-x-2">
                            <Link href={`/servicos/${service.id}`}>
                              <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDelete(service.id, service.name)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              Excluir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
