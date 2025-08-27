# Documentação da API

## 🚀 Visão Geral

A API utiliza **tRPC** para fornecer endpoints type-safe com TypeScript. Todos os routers estão localizados em `packages/api/`.

## 📡 Estrutura da API

### Context
```typescript
interface CreateContextOptions {
  session: Session | null
}

const createTRPCContext = async (opts: CreateNextContextOptions) => {
  return {
    session: opts.session,
    prisma,
  }
}
```

### Procedures
```typescript
// Pública - sem autenticação
export const publicProcedure = t.procedure

// Protegida - requer autenticação
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  })
})

// Admin - requer permissão de administrador
export const adminProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  
  if (ctx.session.user.role !== 'ADMIN') {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  
  return next({
    ctx: {
      session: { ...ctx.session, user: ctx.session.user },
    },
  })
})
```

## 🔧 Criando um Router

### Exemplo Básico
```typescript
// packages/api/routers/example.ts
import { z } from 'zod'
import { createTRPCRouter, protectedProcedure } from '../index'

export const exampleRouter = createTRPCRouter({
  // Query - busca dados
  getExample: protectedProcedure
    .input(z.object({
      id: z.string(),
    }))
    .query(async ({ input, ctx }) => {
      const example = await ctx.prisma.example.findUnique({
        where: { id: input.id },
      })
      
      if (!example) {
        throw new TRPCError({ code: 'NOT_FOUND' })
      }
      
      return example
    }),

  // Mutation - modifica dados
  createExample: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      description: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const example = await ctx.prisma.example.create({
        data: {
          name: input.name,
          description: input.description,
          userId: ctx.session.user.id,
        },
      })
      
      return example
    }),

  // Lista com paginação
  listExamples: protectedProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(100).default(10),
      search: z.string().optional(),
    }))
    .query(async ({ input, ctx }) => {
      const skip = (input.page - 1) * input.limit
      
      const [examples, total] = await Promise.all([
        ctx.prisma.example.findMany({
          where: {
            userId: ctx.session.user.id,
            ...(input.search && {
              name: { contains: input.search, mode: 'insensitive' },
            }),
          },
          skip,
          take: input.limit,
          orderBy: { createdAt: 'desc' },
        }),
        ctx.prisma.example.count({
          where: {
            userId: ctx.session.user.id,
            ...(input.search && {
              name: { contains: input.search, mode: 'insensitive' },
            }),
          },
        }),
      ])
      
      return {
        examples,
        total,
        pages: Math.ceil(total / input.limit),
        currentPage: input.page,
      }
    }),
})
```

### Registrando o Router
```typescript
// packages/api/root.ts
import { createTRPCRouter } from './index'
import { exampleRouter } from './routers/example'

export const appRouter = createTRPCRouter({
  example: exampleRouter,
})

export type AppRouter = typeof appRouter
```

## 🎯 Validação com Zod

### Schemas Comuns
```typescript
import { z } from 'zod'

// Schemas básicos
export const idSchema = z.object({
  id: z.string().cuid(),
})

export const paginationSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
})

export const searchSchema = z.object({
  search: z.string().min(1).optional(),
})

// Schema para cliente
export const clientSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido').optional(),
  phone: z.string().min(10, 'Telefone deve ter pelo menos 10 dígitos'),
  whatsapp: z.string().optional(),
  birthDate: z.date().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
})

// Schema para agendamento
export const appointmentSchema = z.object({
  date: z.date(),
  startTime: z.date(),
  endTime: z.date(),
  clientId: z.string().cuid(),
  professionalId: z.string().cuid(),
  serviceIds: z.array(z.string().cuid()).min(1),
  notes: z.string().optional(),
})
```

## 🔒 Autenticação e Autorização

### Verificando Permissões
```typescript
// Middleware para verificar se usuário pertence ao salão
const requireSalonAccess = t.middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }

  const user = await ctx.prisma.user.findUnique({
    where: { id: ctx.session.user.id },
    include: { salon: true },
  })

  if (!user?.salon) {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Usuário não tem salão associado' })
  }

  return next({
    ctx: {
      ...ctx,
      user,
      salon: user.salon,
    },
  })
})

export const salonProcedure = t.procedure.use(requireSalonAccess)
```

### Exemplo de Uso
```typescript
export const appointmentRouter = createTRPCRouter({
  create: salonProcedure
    .input(appointmentSchema)
    .mutation(async ({ input, ctx }) => {
      // Verificar se o profissional pertence ao salão
      const professional = await ctx.prisma.professional.findFirst({
        where: {
          id: input.professionalId,
          salonId: ctx.salon.id,
        },
      })

      if (!professional) {
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: 'Profissional não encontrado' 
        })
      }

      // Verificar se o cliente pertence ao salão
      const client = await ctx.prisma.client.findFirst({
        where: {
          id: input.clientId,
          salonId: ctx.salon.id,
        },
      })

      if (!client) {
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: 'Cliente não encontrado' 
        })
      }

      // Criar agendamento
      const appointment = await ctx.prisma.appointment.create({
        data: {
          date: input.date,
          startTime: input.startTime,
          endTime: input.endTime,
          clientId: input.clientId,
          professionalId: input.professionalId,
          salonId: ctx.salon.id,
          userId: ctx.user.id,
          services: {
            create: input.serviceIds.map(serviceId => ({
              serviceId,
              price: 0, // Será calculado
              commission: 0, // Será calculado
            })),
          },
          notes: input.notes,
        },
        include: {
          client: true,
          professional: true,
          services: {
            include: {
              service: true,
            },
          },
        },
      })

      return appointment
    }),
})
```

## 📊 Tratamento de Erros

### Códigos de Erro
```typescript
// tRPC Error Codes
'BAD_REQUEST'      // 400 - Dados inválidos
'UNAUTHORIZED'     // 401 - Não autenticado
'FORBIDDEN'        // 403 - Sem permissão
'NOT_FOUND'        // 404 - Recurso não encontrado
'TIMEOUT'          // 408 - Timeout
'CONFLICT'         // 409 - Conflito
'PRECONDITION_FAILED' // 412 - Pré-condição falhou
'PAYLOAD_TOO_LARGE'   // 413 - Payload muito grande
'METHOD_NOT_SUPPORTED' // 405 - Método não suportado
'UNPROCESSABLE_CONTENT' // 422 - Conteúdo não processável
'TOO_MANY_REQUESTS'    // 429 - Muitas requisições
'CLIENT_CLOSED_REQUEST' // 499 - Cliente fechou requisição
'INTERNAL_SERVER_ERROR' // 500 - Erro interno
```

### Exemplo de Tratamento
```typescript
export const clientRouter = createTRPCRouter({
  update: salonProcedure
    .input(z.object({
      id: z.string().cuid(),
      data: clientSchema.partial(),
    }))
    .mutation(async ({ input, ctx }) => {
      try {
        const client = await ctx.prisma.client.findFirst({
          where: {
            id: input.id,
            salonId: ctx.salon.id,
          },
        })

        if (!client) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'Cliente não encontrado' 
          })
        }

        const updatedClient = await ctx.prisma.client.update({
          where: { id: input.id },
          data: input.data,
        })

        return updatedClient
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error
        }

        // Log do erro para debugging
        console.error('Erro ao atualizar cliente:', error)
        
        throw new TRPCError({ 
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Erro interno do servidor'
        })
      }
    }),
})
```

## 🔄 Cache e Otimização

### Cache com React Query
```typescript
// No frontend
import { trpc } from '@/lib/trpc'

// Query com cache
const { data: clients, isLoading } = trpc.client.list.useQuery({
  page: 1,
  limit: 10,
  search: searchTerm,
}, {
  // Configurações de cache
  staleTime: 5 * 60 * 1000, // 5 minutos
  cacheTime: 10 * 60 * 1000, // 10 minutos
  refetchOnWindowFocus: false,
})

// Mutation com invalidação de cache
const updateClient = trpc.client.update.useMutation({
  onSuccess: () => {
    // Invalidar cache de clientes
    utils.client.list.invalidate()
  },
})
```

## 📈 Monitoramento

### Logs Estruturados
```typescript
// Middleware para logging
const logger = t.middleware(async ({ path, type, next }) => {
  const start = Date.now()
  const result = await next()
  const durationMs = Date.now() - start

  console.log({
    timestamp: new Date().toISOString(),
    path,
    type,
    durationMs,
    success: result.ok,
    error: result.ok ? undefined : result.error.message,
  })

  return result
})

export const loggedProcedure = t.procedure.use(logger)
```

## 🧪 Testes

### Testando Procedures
```typescript
// __tests__/client.test.ts
import { createTRPCRouter } from '@salon-system/api'
import { clientRouter } from '../routers/client'

describe('Client Router', () => {
  test('should create client', async () => {
    const caller = clientRouter.createCaller({
      session: { user: { id: 'user-1' } },
      prisma: mockPrisma,
    })

    const result = await caller.create({
      name: 'João Silva',
      phone: '11999999999',
      email: 'joao@example.com',
    })

    expect(result.name).toBe('João Silva')
    expect(result.phone).toBe('11999999999')
  })
})
```

## 📚 Recursos Adicionais

- [tRPC Documentation](https://trpc.io/docs)
- [Zod Documentation](https://zod.dev/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Query Documentation](https://tanstack.com/query/latest)
