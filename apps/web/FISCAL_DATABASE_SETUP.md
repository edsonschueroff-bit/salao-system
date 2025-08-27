# Configuração do Banco de Dados - Módulo Fiscal

Este documento contém os scripts SQL necessários para criar as tabelas do módulo de Controle Fiscal.

## Tabelas Necessárias

### 1. Tabela `invoices` (Notas Fiscais)

```sql
CREATE TABLE invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  invoice_number VARCHAR(20) UNIQUE NOT NULL,
  client_id UUID REFERENCES clients(id),
  professional_id UUID REFERENCES users(id),
  service_id UUID REFERENCES services_new(id),
  appointment_date DATE NOT NULL,
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'issued', 'cancelled', 'overdue')),
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'partial')),
  notes TEXT,
  backup_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (backup_status IN ('pending', 'backed_up', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_invoices_invoice_number ON invoices(invoice_number);
CREATE INDEX idx_invoices_client_id ON invoices(client_id);
CREATE INDEX idx_invoices_professional_id ON invoices(professional_id);
CREATE INDEX idx_invoices_invoice_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_backup_status ON invoices(backup_status);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_invoices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_invoices_updated_at();
```

### 2. Tabela `backup_records` (Registros de Backup)

```sql
CREATE TABLE backup_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  backup_date DATE NOT NULL,
  backup_type VARCHAR(20) NOT NULL CHECK (backup_type IN ('daily', 'weekly', 'monthly', 'manual')),
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  file_size BIGINT DEFAULT 0,
  file_path TEXT,
  description TEXT,
  records_count INTEGER DEFAULT 0,
  backup_duration INTEGER DEFAULT 0, -- em milissegundos
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_backup_records_backup_date ON backup_records(backup_date);
CREATE INDEX idx_backup_records_backup_type ON backup_records(backup_type);
CREATE INDEX idx_backup_records_status ON backup_records(status);
```

### 3. Tabela `fiscal_limits` (Limites Fiscais)

```sql
CREATE TABLE fiscal_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  limit_type VARCHAR(20) NOT NULL CHECK (limit_type IN ('daily', 'monthly', 'annual')),
  limit_amount DECIMAL(12,2) NOT NULL,
  current_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  limit_period VARCHAR(50) NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_fiscal_limits_limit_type ON fiscal_limits(limit_type);
CREATE INDEX idx_fiscal_limits_limit_period ON fiscal_limits(limit_period);
```

### 4. Tabela `cancelled_invoices` (Notas Fiscais Canceladas)

```sql
CREATE TABLE cancelled_invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  original_invoice_id UUID REFERENCES invoices(id),
  cancellation_date DATE NOT NULL,
  cancellation_reason TEXT NOT NULL,
  cancelled_by VARCHAR(100) NOT NULL,
  refund_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'pending_refund' CHECK (status IN ('pending_refund', 'refunded', 'cancelled_without_refund')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_cancelled_invoices_original_invoice_id ON cancelled_invoices(original_invoice_id);
CREATE INDEX idx_cancelled_invoices_cancellation_date ON cancelled_invoices(cancellation_date);
CREATE INDEX idx_cancelled_invoices_status ON cancelled_invoices(status);
```

## Políticas RLS (Row Level Security)

### Política para `invoices`

```sql
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view invoices" ON invoices
  FOR SELECT USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can insert invoices" ON invoices
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update invoices" ON invoices
  FOR UPDATE USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can delete invoices" ON invoices
  FOR DELETE USING (
    auth.role() = 'authenticated'
  );
```

### Política para `backup_records`

```sql
ALTER TABLE backup_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view backup records" ON backup_records
  FOR SELECT USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can insert backup records" ON backup_records
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update backup records" ON backup_records
  FOR UPDATE USING (
    auth.role() = 'authenticated'
  );
```

### Política para `fiscal_limits`

```sql
ALTER TABLE fiscal_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view fiscal limits" ON fiscal_limits
  FOR SELECT USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can insert fiscal limits" ON fiscal_limits
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update fiscal limits" ON fiscal_limits
  FOR UPDATE USING (
    auth.role() = 'authenticated'
  );
```

### Política para `cancelled_invoices`

```sql
ALTER TABLE cancelled_invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view cancelled invoices" ON cancelled_invoices
  FOR SELECT USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can insert cancelled invoices" ON cancelled_invoices
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update cancelled invoices" ON cancelled_invoices
  FOR UPDATE USING (
    auth.role() = 'authenticated'
  );
```

## Dados de Exemplo

### Inserir limites fiscais de exemplo

```sql
INSERT INTO fiscal_limits (limit_type, limit_amount, current_amount, limit_period) VALUES
('daily', 5000.00, 0, '2024-01-01'),
('monthly', 150000.00, 0, '2024-01'),
('annual', 1800000.00, 0, '2024');
```

### Inserir backup de exemplo

```sql
INSERT INTO backup_records (backup_date, backup_type, status, file_size, file_path, description, records_count, backup_duration) VALUES
('2024-01-15', 'daily', 'completed', 1024000, '/backups/fiscal_20240115.zip', 'Backup diário do sistema fiscal', 500, 1500);
```

## Como Executar

1. Acesse o **Supabase Dashboard**
2. Vá para **SQL Editor**
3. Execute cada script SQL na ordem apresentada
4. Verifique se as tabelas foram criadas corretamente em **Table Editor**

## Verificação

Após executar os scripts, você pode verificar se tudo foi criado corretamente:

```sql
-- Verificar tabelas criadas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('invoices', 'backup_records', 'fiscal_limits', 'cancelled_invoices');

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('invoices', 'backup_records', 'fiscal_limits', 'cancelled_invoices');
```

## Funcionalidades Implementadas

Com essas tabelas, o módulo de Controle Fiscal oferece:

- ✅ **Emissão de Notas Fiscais** com numeração automática
- ✅ **Cálculo Automático de Impostos** (ICMS, PIS, COFINS, ISS)
- ✅ **Sistema de Backup** com histórico completo
- ✅ **Controle de Limites Fiscais** por período
- ✅ **Cancelamento de Notas** com rastreamento
- ✅ **Relatórios para Contador** com dados consolidados
- ✅ **Tendências e Análises** temporais
- ✅ **Segurança RLS** implementada

O módulo está pronto para uso após a criação dessas tabelas no Supabase!




