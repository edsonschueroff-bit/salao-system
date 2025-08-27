'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button } from '@salon-system/ui'
import { ArrowLeft, Save, Scissors, DollarSign, Clock, Tag, FileText } from 'lucide-react'
import Link from 'next/link'
import Layout from '@/components/layout'
import { SupabaseServiceService } from '@/lib/supabase-service-service'
import { useToast } from '@/components/ui/toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const serviceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: z.string().optional(),
  category: z.enum(['hair', 'nails', 'massage', 'facial', 'other'], {
    required_error: 'Selecione uma categoria'
  }),
  price: z.number().min(0, 'Preço deve ser maior que zero'),
  duration: z.number().min(1, 'Duração deve ser pelo menos 1 minuto'),
  isActive: z.boolean().default(true)
})

type ServiceFormData = z.infer<typeof serviceSchema>

const SERVICE_CATEGORIES = [
  { value: 'hair', label: 'Cabelo', color: 'bg-purple-100 text-purple-800' },
  { value: 'nails', label: 'Unhas', color: 'bg-pink-100 text-pink-800' },
  { value: 'massage', label: 'Massagem', color: 'bg-green-100 text-green-800' },
  { value: 'facial', label: 'Facial', color: 'bg-blue-100 text-blue-800' },
  { value: 'other', label: 'Outros', color: 'bg-gray-100 text-gray-800' }
]

export default function NovoServicoPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      isActive: true
    }
  })

  const selectedCategory = watch('category')

  const onSubmit = async (data: ServiceFormData) => {
    try {
      setIsLoading(true)
      
      await SupabaseServiceService.createService({
        name: data.name,
        description: data.description,
        category: data.category,
        price: data.price,
        duration: data.duration,
        isActive: data.isActive
      })

      addToast('success', 'Serviço criado', `${data.name} foi cadastrado com sucesso`)
      router.push('/servicos')
    } catch (error) {
      addToast('error', 'Erro ao criar serviço', 'Tente novamente')
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrice = (value: string) => {
    const numericValue = value.replace(/\D/g, '')
    if (numericValue === '') return ''
    return (parseInt(numericValue) / 100).toFixed(2)
  }

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPrice(e.target.value)
    e.target.value = formatted
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/servicos">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Novo Serviço</h1>
              <p className="text-sm text-gray-500">Cadastre um novo serviço no sistema</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Scissors className="w-5 h-5 mr-2" />
              Informações do Serviço
            </CardTitle>
            <CardDescription>
              Preencha os dados do novo serviço. Os campos marcados com * são obrigatórios.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Nome */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome do Serviço *
                </label>
                <div className="relative">
                  <Scissors className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    {...register('name')}
                    type="text"
                    id="name"
                    placeholder="Digite o nome do serviço"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Categoria */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria *
                </label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    {...register('category')}
                    id="category"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione uma categoria</option>
                    {SERVICE_CATEGORIES.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
                {selectedCategory && (
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      SERVICE_CATEGORIES.find(c => c.value === selectedCategory)?.color
                    }`}>
                      {SERVICE_CATEGORIES.find(c => c.value === selectedCategory)?.label}
                    </span>
                  </div>
                )}
              </div>

              {/* Preço e Duração */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                    Preço (R$) *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      {...register('price', {
                        setValueAs: (value) => {
                          // Garantir que value seja uma string
                          const stringValue = String(value || '')
                          // Remover caracteres não numéricos exceto vírgula e ponto
                          const cleanValue = stringValue.replace(/[^\d,.-]/g, '')
                          // Converter vírgula para ponto e parsear
                          return parseFloat(cleanValue.replace(',', '.')) || 0
                        }
                      })}
                      type="text"
                      id="price"
                      placeholder="0,00"
                      onChange={handlePriceChange}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.price && (
                    <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                    Duração (minutos) *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      {...register('duration', { valueAsNumber: true })}
                      type="number"
                      id="duration"
                      min="1"
                      placeholder="60"
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {errors.duration && (
                    <p className="mt-1 text-sm text-red-600">{errors.duration.message}</p>
                  )}
                </div>
              </div>

              {/* Descrição */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                  <textarea
                    {...register('description')}
                    id="description"
                    rows={3}
                    placeholder="Digite uma descrição detalhada do serviço"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="flex items-center">
                  <input
                    {...register('isActive')}
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Serviço ativo</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
                <Link href="/servicos">
                  <Button variant="outline" type="button">
                    Cancelar
                  </Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  {isLoading ? 'Salvando...' : 'Salvar Serviço'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
