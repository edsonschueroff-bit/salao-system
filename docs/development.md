# Guia de Desenvolvimento

## 🚀 Setup Inicial

### 1. Instalação de Dependências

```bash
# Instalar pnpm globalmente (se não tiver)
npm install -g pnpm

# Instalar dependências do projeto
pnpm install
```

### 2. Configuração do Supabase

1. Crie uma conta no [Supabase](https://supabase.com)
2. Crie um novo projeto
3. Vá em Settings > Database e copie a connection string
4. Configure as variáveis de ambiente:

```bash
cp apps/web/env.example apps/web/.env.local
```

Edite o arquivo `.env.local` com suas credenciais do Supabase.

### 3. Configuração do Banco de Dados

```bash
# Gerar cliente Prisma
pnpm db:generate

# Sincronizar schema com Supabase
pnpm db:push

# (Opcional) Abrir Prisma Studio
pnpm db:studio
```

### 4. Iniciar Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
pnpm dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
salon-system/
├── apps/
│   └── web/                    # Aplicação Next.js
│       ├── app/               # App Router (Next.js 14+)
│       ├── components/        # Componentes específicos da app
│       ├── lib/              # Utilitários e configurações
│       └── types/            # Tipos TypeScript
├── packages/
│   ├── database/             # Schema Prisma e configurações
│   ├── ui/                   # Componentes UI compartilhados
│   └── api/                  # tRPC routers e validações
└── tools/
    └── generators/           # Geradores Turbo
```

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Next.js 14+** com App Router
- **TypeScript** para type safety
- **Tailwind CSS** para estilização
- **Radix UI** para componentes acessíveis
- **React Hook Form** + **Zod** para formulários
- **TanStack Query** para cache e sincronização
- **Zustand** para estado global

### Backend
- **tRPC** para APIs type-safe
- **Prisma** como ORM
- **Supabase** como banco de dados
- **Zod** para validações

## 🎨 Design System

### Cores
- **Primária**: #3B82F6 (blue-500)
- **Secundária**: #1E40AF (blue-700)
- **Sucesso**: #10B981 (emerald-500)
- **Erro**: #EF4444 (red-500)
- **Aviso**: #F59E0B (amber-500)

### Componentes
Todos os componentes estão em `packages/ui/` e seguem o padrão Radix UI + Tailwind CSS.

## 📝 Convenções de Código

### Nomenclatura
- **Arquivos**: kebab-case (`user-profile.tsx`)
- **Componentes**: PascalCase (`UserProfile`)
- **Funções**: camelCase (`getUserData`)
- **Constantes**: UPPER_SNAKE_CASE (`API_BASE_URL`)

### Estrutura de Componentes
```tsx
// 1. Imports
import { useState } from 'react'
import { Button } from '@salon-system/ui'

// 2. Types/Interfaces
interface ComponentProps {
  title: string
  onAction?: () => void
}

// 3. Component
export function Component({ title, onAction }: ComponentProps) {
  // 4. Hooks
  const [state, setState] = useState()

  // 5. Handlers
  const handleClick = () => {
    // logic
  }

  // 6. Render
  return (
    <div>
      <h1>{title}</h1>
      <Button onClick={handleClick}>Action</Button>
    </div>
  )
}
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev          # Inicia servidor de desenvolvimento
pnpm build        # Build para produção
pnpm start        # Inicia servidor de produção

# Banco de dados
pnpm db:generate  # Gera cliente Prisma
pnpm db:push      # Sincroniza schema com Supabase
pnpm db:studio    # Abre Prisma Studio

# Qualidade de código
pnpm lint         # Executa ESLint
pnpm type-check   # Verifica tipos TypeScript
pnpm clean        # Limpa builds
```

## 🧪 Testes

```bash
# Executar testes
pnpm test

# Executar testes em modo watch
pnpm test:watch

# Executar testes de cobertura
pnpm test:coverage
```

## 📦 Deploy

### Vercel (Recomendado)
1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Outras Plataformas
- **Netlify**: Similar ao Vercel
- **Railway**: Para backend + banco
- **Render**: Alternativa ao Railway

## 🔍 Debugging

### Logs
```bash
# Logs do Next.js
pnpm dev

# Logs do Prisma
pnpm db:studio
```

### DevTools
- **React DevTools**: Para debug de componentes
- **Prisma Studio**: Para visualizar banco de dados
- **Supabase Dashboard**: Para gerenciar dados

## 📚 Recursos Úteis

- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Radix UI Documentation](https://www.radix-ui.com/docs)

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique a documentação
2. Procure por issues similares
3. Abra uma nova issue com detalhes do problema
