'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Trash2, User, Mail, Phone, Calendar, MapPin, FileText, Loader2 } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseUserService } from '@/lib/supabase-user-service'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const clientSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido').optional().or(z.literal('')),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos').optional().or(z.literal('')),
  birthDate: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional()
})

type ClientFormData = z.infer<typeof clientSchema>

export default function EditarClientePage() {
  const router = useRouter()
  const params = useParams()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [client, setClient] = useState<any>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema)
  })

  const clientId = params.id as string

  // Carregar dados do cliente
  useEffect(() => {
    loadClient()
  }, [clientId])

  const loadClient = async () => {
    try {
      setIsLoading(true)
      const data = await SupabaseUserService.getUserById(clientId)
      
      if (!data) {
        addToast('error', 'Cliente não encontrado', 'O cliente solicitado não existe')
        router.push('/clientes')
        return
      }

      setClient(data)
      
      // Preencher formulário
      setValue('name', data.name)
      setValue('email', data.email)
      setValue('phone', data.phone || '')
      setValue('birthDate', data.birthDate || '')
      setValue('address', data.address || '')
      setValue('notes', data.notes || '')
    } catch (error) {
      addToast('error', 'Erro ao carregar cliente', 'Tente novamente')
      router.push('/clientes')
    } finally {
      setIsLoading(false)
    }
  }

  const onSubmit = async (data: ClientFormData) => {
    try {
      setIsSaving(true)
      
      await SupabaseUserService.updateUser(clientId, {
        email: data.email || client.email,
        name: data.name,
        role: 'client',
        isActive: true,
        // Campos específicos para clientes
        birthDate: data.birthDate,
        address: data.address,
        notes: data.notes
      })

      addToast('success', 'Cliente atualizado', `${data.name} foi atualizado com sucesso`)
      router.push('/clientes')
    } catch (error) {
      addToast('error', 'Erro ao atualizar cliente', 'Tente novamente')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Tem certeza que deseja excluir o cliente "${client?.name}"? Esta ação não pode ser desfeita.`)) {
      return
    }

    try {
      setIsDeleting(true)
      await SupabaseUserService.deleteUser(clientId)
      addToast('success', 'Cliente excluído', `${client?.name} foi removido com sucesso`)
      router.push('/clientes')
    } catch (error) {
      addToast('error', 'Erro ao excluir cliente', 'Tente novamente')
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Carregando cliente...</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/clientes">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Editar Cliente</h1>
              <p className="text-sm text-gray-500">Atualize as informações do cliente</p>
            </div>
          </div>
          <Button
            variant="outline"
            className="text-red-600 hover:text-red-700"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? 'Excluindo...' : 'Excluir Cliente'}
          </Button>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="w-5 h-5 mr-2" />
              Informações do Cliente
            </CardTitle>
            <CardDescription>
              Atualize os dados do cliente. Os campos marcados com * são obrigatórios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Nome */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome Completo *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('name')}
                    type="text"
                    id="name"
                    placeholder="Digite o nome completo"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('email')}
                    type="email"
                    id="email"
                    placeholder="Digite o email"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Telefone */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('phone')}
                    type="tel"
                    id="phone"
                    placeholder="(11) 99999-9999"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              {/* Data de Nascimento */}
              <div>
                <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700 mb-2">
                  Data de Nascimento
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('birthDate')}
                    type="date"
                    id="birthDate"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Endereço */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                  Endereço
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('address')}
                    type="text"
                    id="address"
                    placeholder="Digite o endereço completo"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Observações */}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                  <textarea
                    {...register('notes')}
                    id="notes"
                    rows={3}
                    placeholder="Digite observações sobre o cliente"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Link href="/clientes">
                  <Button variant="outline" type="button">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
