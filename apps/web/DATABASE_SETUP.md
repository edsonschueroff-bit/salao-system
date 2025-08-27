# Configuração do Banco de Dados - Supabase

## Tabelas Necessárias

### 1. Tabela cash_flow_entries

Execute o seguinte SQL no Editor SQL do Supabase:

```sql
-- Criar tabela para entradas do fluxo de caixa
CREATE TABLE IF NOT EXISTS cash_flow_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'pending', 'cancelled')),
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('appointment', 'payable', 'receivable', 'manual')),
  source_id TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_cash_flow_entries_date ON cash_flow_entries(date);
CREATE INDEX IF NOT EXISTS idx_cash_flow_entries_type ON cash_flow_entries(type);
CREATE INDEX IF NOT EXISTS idx_cash_flow_entries_status ON cash_flow_entries(status);
CREATE INDEX IF NOT EXISTS idx_cash_flow_entries_source ON cash_flow_entries(source);
CREATE INDEX IF NOT EXISTS idx_cash_flow_entries_category ON cash_flow_entries(category);

-- Criar função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_cash_flow_entries_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para atualizar updated_at automaticamente
CREATE TRIGGER trigger_update_cash_flow_entries_updated_at
  BEFORE UPDATE ON cash_flow_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_cash_flow_entries_updated_at();

-- Habilitar RLS
ALTER TABLE cash_flow_entries ENABLE ROW LEVEL SECURITY;

-- Política RLS básica (permitir acesso a todos os usuários autenticados)
CREATE POLICY "Allow authenticated users to manage cash flow entries" ON cash_flow_entries
  FOR ALL USING (auth.role() = 'authenticated');
```

## Como Executar

1. Acesse o painel do Supabase
2. Vá para "SQL Editor"
3. Cole o código SQL acima
4. Clique em "Run" para executar

## Verificação

Após executar o SQL, você pode verificar se a tabela foi criada:

1. Vá para "Table Editor"
2. Procure pela tabela `cash_flow_entries`
3. Verifique se as colunas foram criadas corretamente

## Funcionalidades Implementadas

Com esta tabela, o sistema de Fluxo de Caixa terá as seguintes funcionalidades:

- ✅ CRUD completo de entradas de fluxo de caixa
- ✅ Filtros por tipo, status, origem e data
- ✅ Estatísticas de entradas e saídas
- ✅ Sincronização com outros módulos (agendamentos, contas a pagar/receber)
- ✅ Categorização de entradas
- ✅ Controle de status (confirmado, pendente, cancelado)
- ✅ Rastreamento de origem (manual, agendamento, conta a pagar/receber)
