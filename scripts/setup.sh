#!/bin/bash

# Sistema de Gestão para Salão de Beleza - Script de Setup
# Este script configura o ambiente de desenvolvimento

set -e

echo "🎨 Sistema de Gestão para Salão de Beleza"
echo "=========================================="
echo ""

# Verificar se o pnpm está instalado
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm não está instalado. Instalando..."
    npm install -g pnpm
else
    echo "✅ pnpm já está instalado"
fi

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Por favor, instale o Node.js 18+ primeiro."
    exit 1
else
    echo "✅ Node.js já está instalado"
fi

# Instalar dependências
echo ""
echo "📦 Instalando dependências..."
pnpm install

# Verificar se o arquivo .env.local existe
if [ ! -f "apps/web/.env.local" ]; then
    echo ""
    echo "🔧 Configurando variáveis de ambiente..."
    cp apps/web/env.example apps/web/.env.local
    echo "✅ Arquivo .env.local criado"
    echo "⚠️  IMPORTANTE: Configure suas credenciais do Supabase no arquivo apps/web/.env.local"
else
    echo "✅ Arquivo .env.local já existe"
fi

# Gerar cliente Prisma
echo ""
echo "🗄️  Configurando banco de dados..."
pnpm db:generate

echo ""
echo "🎉 Setup concluído!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure suas credenciais do Supabase em apps/web/.env.local"
echo "2. Execute: pnpm db:push (para sincronizar o schema)"
echo "3. Execute: pnpm dev (para iniciar o servidor)"
echo ""
echo "📚 Documentação:"
echo "- README.md - Visão geral do projeto"
echo "- docs/development.md - Guia de desenvolvimento"
echo "- docs/database.md - Documentação do banco de dados"
echo ""
echo "🚀 Para começar: pnpm dev"
