# 🏪 Salão System - Sistema de Gestão Completa

Sistema completo de gestão para salões de beleza, desenvolvido com Next.js, Supabase, TypeScript e Tailwind CSS.

## 🚀 Funcionalidades

### 📊 Dashboard Executivo
- **KPIs em Tempo Real**: Receita, agendamentos, clientes, profissionais
- **Métricas Detalhadas**: Atividade diária, top performers, alertas inteligentes
- **Dados Reais**: Conectado diretamente ao banco de dados Supabase

### 👥 Gestão de Pessoas
- **Clientes**: Cadastro, edição, histórico de agendamentos
- **Profissionais**: Cadastro, especialidades, horários de trabalho
- **Usuários**: Sistema de roles (admin, manager, professional, client)

### 📅 Agenda
- **Agendamentos**: Criação, edição, cancelamento
- **Horários Disponíveis**: Verificação automática de slots livres
- **Status**: Scheduled, completed, cancelled, rescheduled, no_show

### ✂️ Serviços
- **Cadastro de Serviços**: Nome, descrição, preço, duração
- **Categorias**: Cabelo, unhas, massagem, facial, outros
- **Status Ativo/Inativo**

### 💰 Financeiro
- **Pagamentos**: Integração com agendamentos
- **Métodos de Pagamento**: Cartão, dinheiro, PIX, transferência
- **Status**: Pending, completed, refunded, failed

### 🔧 Configurações
- **Salão**: Dados da empresa, logo, horários de funcionamento
- **Notificações**: Configurações de alertas
- **Pagamentos**: Configurações de métodos de pagamento

## 🛠️ Tecnologias

- **Frontend**: Next.js 14, React, TypeScript
- **UI**: Tailwind CSS, Lucide Icons
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Estado**: Zustand
- **Formulários**: React Hook Form + Zod
- **Testes**: Playwright
- **Monorepo**: Turbo
- **Package Manager**: pnpm

## 📦 Estrutura do Projeto

```
Agenda/
├── apps/
│   └── web/                 # Aplicação Next.js
│       ├── app/            # Páginas (App Router)
│       ├── components/     # Componentes React
│       ├── contexts/       # Contextos (Auth)
│       ├── hooks/          # Custom Hooks
│       ├── lib/            # Serviços e utilitários
│       └── tests/          # Testes Playwright
├── packages/
│   ├── api/               # API compartilhada
│   ├── database/          # Configurações de banco
│   └── ui/                # Componentes UI compartilhados
└── docs/                  # Documentação
```

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+
- pnpm
- Conta no Supabase

### Instalação

1. **Clone o repositório:**
```bash
git clone <url-do-repositorio>
cd Agenda
```

2. **Instale as dependências:**
```bash
pnpm install
```

3. **Configure as variáveis de ambiente:**
```bash
cp apps/web/env.example apps/web/.env.local
```

4. **Configure o Supabase:**
- Crie um projeto no Supabase
- Configure as variáveis de ambiente com suas credenciais
- Execute as migrações do banco de dados

5. **Execute o projeto:**
```bash
pnpm dev
```

6. **Acesse:**
```
http://localhost:3000
```

### Credenciais de Teste
- **Email**: admin@salao.com
- **Senha**: 123456

## 🧪 Testes

### Executar todos os testes:
```bash
pnpm test
```

### Executar testes com interface:
```bash
pnpm test:ui
```

### Executar testes específicos:
```bash
npx playwright test tests/nome-do-teste.spec.ts
```

## 📊 Banco de Dados

### Tabelas Principais:
- `users_new`: Usuários do sistema (clientes, profissionais, admins)
- `services_new`: Serviços oferecidos
- `appointments_new`: Agendamentos
- `payments_new`: Pagamentos
- `professional_schedules_new`: Horários dos profissionais
- `business_hours_new`: Horários de funcionamento
- `salon_config_new`: Configurações do salão

### Segurança:
- **RLS (Row Level Security)** habilitado em todas as tabelas
- **Políticas de acesso** baseadas em roles
- **Autenticação** via Supabase Auth

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
pnpm dev              # Inicia servidor de desenvolvimento
pnpm build            # Build para produção
pnpm start            # Inicia servidor de produção

# Testes
pnpm test             # Executa testes Playwright
pnpm test:ui          # Interface de testes
pnpm test:headed      # Testes com navegador visível
pnpm test:debug       # Testes em modo debug

# Linting
pnpm lint             # Executa ESLint
pnpm lint:fix         # Corrige problemas de linting

# TypeScript
pnpm type-check       # Verifica tipos TypeScript
```

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Para suporte, entre em contato através do email ou abra uma issue no GitHub.

---

**Desenvolvido com ❤️ para salões de beleza**
