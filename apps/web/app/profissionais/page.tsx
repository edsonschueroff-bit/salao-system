'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Edit, Trash2, UserCheck, Mail, Phone, Calendar } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseUserService } from '@/lib/supabase-user-service'
import { useToast } from '@/components/ui/toast'
import { TableLoading } from '@/components/ui/loading'

export default function ProfissionaisPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [professionals, setProfessionals] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  // Carregar profissionais
  useEffect(() => {
    loadProfessionals()
  }, [])

  const loadProfessionals = async () => {
    try {
      setIsLoading(true)
      const data = await SupabaseUserService.getActiveProfessionals()
      setProfessionals(data)
    } catch (error) {
      addToast('error', 'Erro ao carregar profissionais', 'Tente novamente')
    } finally {
      setIsLoading(false)
    }
  }

  // Filtrar profissionais localmente
  const memoizedFilteredProfessionals = useMemo(() => {
    if (!searchTerm.trim()) return professionals
    
    const term = searchTerm.toLowerCase()
    return professionals.filter(professional => 
      professional.name.toLowerCase().includes(term) ||
      (professional.email && professional.email.toLowerCase().includes(term)) ||
      (professional.phone && professional.phone.toLowerCase().includes(term))
    )
  }, [professionals, searchTerm])

  const handleDelete = async (professionalId: string, professionalName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o profissional "${professionalName}"?`)) {
      return
    }

    try {
      await SupabaseUserService.deleteUser(professionalId)
      addToast('success', 'Profissional excluído', `${professionalName} foi removido com sucesso`)
      loadProfessionals() // Recarregar lista
    } catch (error) {
      addToast('error', 'Erro ao excluir profissional', 'Tente novamente')
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Não informado'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Profissionais</h1>
            <p className="text-sm text-gray-500">Gerencie a equipe de profissionais do salão</p>
          </div>
          <Link href="/profissionais/novo">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Novo Profissional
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
                    placeholder="Buscar profissionais por nome, email ou telefone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Professionals List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Profissionais</CardTitle>
            <CardDescription>
              {memoizedFilteredProfessionals.length} profissional{memoizedFilteredProfessionals.length !== 1 ? 's' : ''} encontrado{memoizedFilteredProfessionals.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <TableLoading />
            ) : memoizedFilteredProfessionals.length === 0 ? (
              <div className="text-center py-8">
                <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'Nenhum profissional encontrado' : 'Nenhum profissional cadastrado'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm 
                    ? 'Tente ajustar os termos de busca'
                    : 'Comece cadastrando o primeiro profissional do salão'
                  }
                </p>
                {!searchTerm && (
                  <Link href="/profissionais/novo">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Cadastrar Primeiro Profissional
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Profissional</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Contato</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Cadastro</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-900">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memoizedFilteredProfessionals.map((professional) => (
                      <tr key={professional.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                              <UserCheck className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{professional.name}</div>
                              <div className="text-sm text-gray-500">ID: {professional.id.slice(0, 8)}...</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            {professional.email && (
                              <div className="flex items-center text-sm text-gray-600">
                                <Mail className="w-4 h-4 mr-2" />
                                {professional.email}
                              </div>
                            )}
                            {professional.phone && (
                              <div className="flex items-center text-sm text-gray-600">
                                <Phone className="w-4 h-4 mr-2" />
                                {professional.phone}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center text-sm text-gray-600">
                              <Calendar className="w-4 h-4 mr-2" />
                              {formatDate(professional.createdAt)}
                            </div>
                            {professional.workSchedule && (
                              <div className="flex items-center space-x-1">
                                <span className="text-xs text-gray-500">Trabalha:</span>
                                {Object.entries(professional.workSchedule)
                                  .filter(([_, schedule]) => (schedule as any)?.isWorking)
                                  .map(([day, schedule]) => (
                                    <span key={day} className="text-xs bg-blue-100 text-blue-800 px-1 rounded">
                                      {day.slice(0, 3)}
                                    </span>
                                  ))}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            professional.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {professional.isActive ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center justify-end space-x-2">
                            <Link href={`/profissionais/${professional.id}`}>
                              <Button variant="outline" size="sm">
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDelete(professional.id, professional.name)}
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
