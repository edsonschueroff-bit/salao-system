'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { Plus, Search, Filter, Loader2, Users, Eye, Edit, Trash2, UserCheck, UserX } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import { UserRoleService } from '@/lib/user-role-service'
import { UserRole, USER_ROLES } from '@/lib/schemas'
import { useToast } from '@/components/ui/toast'

export default function UsuariosPage() {
  const { addToast } = useToast()
  const [users, setUsers] = useState<UserRole[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserRole[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  useEffect(() => {
    filterUsers()
  }, [users, searchTerm, roleFilter, statusFilter])

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      const data = await UserRoleService.getAll()
      setUsers(data)
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao carregar usuários',
        type: 'error'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filterUsers = () => {
    let filtered = users

    // Filtro por busca
    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtro por role
    if (roleFilter) {
      filtered = filtered.filter(user => user.role === roleFilter)
    }

    // Filtro por status
    if (statusFilter) {
      const isActive = statusFilter === 'active'
      filtered = filtered.filter(user => user.isActive === isActive)
    }

    setFilteredUsers(filtered)
  }

  const handleToggleActive = async (id: string) => {
    try {
      const updatedUser = await UserRoleService.toggleActive(id)
      if (updatedUser) {
        setUsers(users.map(user => 
          user.id === id ? updatedUser : user
        ))
        addToast({
          title: 'Sucesso',
          description: `Usuário ${updatedUser.isActive ? 'ativado' : 'desativado'} com sucesso`,
          type: 'success'
        })
      }
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao alterar status do usuário',
        type: 'error'
      })
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return

    try {
      const success = await UserRoleService.delete(id)
      if (success) {
        setUsers(users.filter(user => user.id !== id))
        addToast({
          title: 'Sucesso',
          description: 'Usuário excluído com sucesso',
          type: 'success'
        })
      }
    } catch (error) {
      addToast({
        title: 'Erro',
        description: 'Erro ao excluir usuário',
        type: 'error'
      })
    }
  }

  const getRoleInfo = (role: string) => {
    return USER_ROLES.find(r => r.value === role)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  return (
    <ProtectedRoute requiredPermission="canManageUsers">
      <Layout>
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
                <p className="text-sm text-gray-500">Gerencie os usuários do sistema</p>
              </div>
            </div>
            <Link href="/usuarios/novo">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Filtros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Buscar
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Nome ou email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Função
                  </label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Todas as funções</option>
                    {USER_ROLES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Todos os status</option>
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchTerm('')
                      setRoleFilter('')
                      setStatusFilter('')
                    }}
                    className="w-full"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    Limpar Filtros
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users List */}
          <Card>
            <CardHeader>
              <CardTitle>Lista de Usuários</CardTitle>
              <CardDescription>
                {filteredUsers.length} usuário(s) encontrado(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Usuário</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Função</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-gray-900">Criado em</th>
                        <th className="text-right py-3 px-4 font-medium text-gray-900">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-gray-500">
                            Nenhum usuário encontrado
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((user) => {
                          const roleInfo = getRoleInfo(user.role)
                          return (
                            <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-4 px-4">
                                <div>
                                  <div className="font-medium text-gray-900">{user.name}</div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                {roleInfo && (
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleInfo.color}`}>
                                    {roleInfo.icon} {roleInfo.label}
                                  </span>
                                )}
                              </td>
                              <td className="py-4 px-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  user.isActive 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.isActive ? (
                                    <>
                                      <UserCheck className="w-3 h-3 mr-1" />
                                      Ativo
                                    </>
                                  ) : (
                                    <>
                                      <UserX className="w-3 h-3 mr-1" />
                                      Inativo
                                    </>
                                  )}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-sm text-gray-500">
                                {formatDate(user.createdAt || '')}
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center justify-end space-x-2">
                                  <Link href={`/usuarios/${user.id}`}>
                                    <Button variant="outline" size="sm">
                                      <Eye className="w-4 h-4" />
                                    </Button>
                                  </Link>
                                  <Link href={`/usuarios/${user.id}/editar`}>
                                    <Button variant="outline" size="sm">
                                      <Edit className="w-4 h-4" />
                                    </Button>
                                  </Link>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleToggleActive(user.id!)}
                                  >
                                    {user.isActive ? (
                                      <UserX className="w-4 h-4" />
                                    ) : (
                                      <UserCheck className="w-4 h-4" />
                                    )}
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDelete(user.id!)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </Layout>
    </ProtectedRoute>
  )
}



