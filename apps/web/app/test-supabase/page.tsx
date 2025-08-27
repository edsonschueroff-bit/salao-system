'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { useSupabaseAuth } from '@/contexts/SupabaseAuthContext'
import { SupabaseClientService } from '@/lib/supabase-client-service'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/components/ui/toast'
import Layout from '@/components/layout'
import ProtectedRoute from '@/components/ProtectedRoute'

export default function TestSupabasePage() {
  const { user } = useSupabaseAuth()
  const { addToast } = useToast()
  const [clients, setClients] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const testConnection = async () => {
    setIsLoading(true)
    try {
      // Test basic connection
      const { data, error } = await supabase
        .from('clients')
        .select('count')
        .limit(1)

      if (error) {
        addToast({
          type: 'error',
          title: 'Erro de Conexão',
          description: error.message
        })
      } else {
        addToast({
          type: 'success',
          title: 'Conexão OK',
          description: 'Supabase conectado com sucesso!'
        })
      }
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Erro',
        description: 'Erro inesperado'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadClients = async () => {
    setIsLoading(true)
    try {
      const clientsData = await SupabaseClientService.getAllClients()
      setClients(clientsData)
      addToast({
        type: 'success',
        title: 'Clientes Carregados',
        description: `${clientsData.length} clientes encontrados`
      })
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Erro',
        description: 'Erro ao carregar clientes'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const createTestClient = async () => {
    setIsLoading(true)
    try {
      const newClient = await SupabaseClientService.createClient({
        name: `Cliente Teste ${Date.now()}`,
        email: `teste${Date.now()}@email.com`,
        phone: '(11) 99999-9999',
        birthDate: '1990-01-01',
        address: 'Rua Teste, 123',
        notes: 'Cliente criado para teste'
      })

      addToast({
        type: 'success',
        title: 'Cliente Criado',
        description: `Cliente ${newClient.name} criado com sucesso!`
      })

      // Reload clients
      await loadClients()
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Erro',
        description: 'Erro ao criar cliente'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <ProtectedRoute requiredPermission="canViewAllData">
      <Layout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Teste Supabase</h1>
            <p className="text-gray-600">Página para testar a integração com Supabase</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Informações do Usuário</CardTitle>
                <CardDescription>Dados do usuário logado</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p><strong>Nome:</strong> {user?.name}</p>
                  <p><strong>Email:</strong> {user?.email}</p>
                  <p><strong>Função:</strong> {user?.role}</p>
                  <p><strong>ID:</strong> {user?.id}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Testes de Conexão</CardTitle>
                <CardDescription>Testar funcionalidades do Supabase</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={testConnection} 
                  disabled={isLoading}
                  className="w-full"
                >
                  Testar Conexão
                </Button>
                
                <Button 
                  onClick={loadClients} 
                  disabled={isLoading}
                  variant="outline"
                  className="w-full"
                >
                  Carregar Clientes
                </Button>
                
                <Button 
                  onClick={createTestClient} 
                  disabled={isLoading}
                  variant="outline"
                  className="w-full"
                >
                  Criar Cliente Teste
                </Button>
              </CardContent>
            </Card>
          </div>

          {clients.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Clientes do Banco</CardTitle>
                <CardDescription>Clientes carregados do Supabase</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {clients.map((client) => (
                    <div key={client.id} className="p-3 border rounded-lg">
                      <p><strong>{client.name}</strong></p>
                      <p className="text-sm text-gray-600">{client.email}</p>
                      <p className="text-sm text-gray-600">{client.phone}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  )
}



