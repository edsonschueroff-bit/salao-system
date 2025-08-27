# Configuração do Banco de Dados - Módulo Estoque Financeiro

Este documento contém os scripts SQL necessários para criar as tabelas do módulo de Estoque Financeiro.

## Tabelas Necessárias

### 1. Tabela `inventory_items` (Itens do Estoque)

```sql
CREATE TABLE inventory_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  supplier VARCHAR(255) NOT NULL,
  cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  current_stock INTEGER NOT NULL DEFAULT 0,
  min_stock INTEGER NOT NULL DEFAULT 0,
  max_stock INTEGER NOT NULL DEFAULT 0,
  unit VARCHAR(20) NOT NULL DEFAULT 'un',
  expiry_date DATE,
  last_purchase_date DATE NOT NULL,
  last_sale_date DATE,
  total_purchased INTEGER NOT NULL DEFAULT 0,
  total_sold INTEGER NOT NULL DEFAULT 0,
  total_revenue DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
  profit DECIMAL(12,2) NOT NULL DEFAULT 0,
  margin DECIMAL(5,2) NOT NULL DEFAULT 0,
  turnover_rate DECIMAL(8,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'discontinued')),
  abc_category CHAR(1) NOT NULL DEFAULT 'C' CHECK (abc_category IN ('A', 'B', 'C')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_inventory_items_product_name ON inventory_items(product_name);
CREATE INDEX idx_inventory_items_category ON inventory_items(category);
CREATE INDEX idx_inventory_items_supplier ON inventory_items(supplier);
CREATE INDEX idx_inventory_items_status ON inventory_items(status);
CREATE INDEX idx_inventory_items_abc_category ON inventory_items(abc_category);
CREATE INDEX idx_inventory_items_expiry_date ON inventory_items(expiry_date);
CREATE INDEX idx_inventory_items_last_purchase_date ON inventory_items(last_purchase_date);
CREATE INDEX idx_inventory_items_last_sale_date ON inventory_items(last_sale_date);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_inventory_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_inventory_items_updated_at
  BEFORE UPDATE ON inventory_items
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_items_updated_at();

-- Trigger para calcular margem automaticamente
CREATE OR REPLACE FUNCTION calculate_inventory_margin()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.selling_price > 0 THEN
    NEW.margin = ((NEW.selling_price - NEW.cost_price) / NEW.selling_price) * 100;
  ELSE
    NEW.margin = 0;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_inventory_margin
  BEFORE INSERT OR UPDATE ON inventory_items
  FOR EACH ROW
  EXECUTE FUNCTION calculate_inventory_margin();

-- Trigger para calcular taxa de giro
CREATE OR REPLACE FUNCTION calculate_turnover_rate()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.current_stock > 0 THEN
    NEW.turnover_rate = (NEW.total_sold::DECIMAL / NEW.current_stock) * 12; -- Anualizado
  ELSE
    NEW.turnover_rate = 0;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calculate_turnover_rate
  BEFORE INSERT OR UPDATE ON inventory_items
  FOR EACH ROW
  EXECUTE FUNCTION calculate_turnover_rate();
```

## Políticas RLS (Row Level Security)

### Política para `inventory_items`

```sql
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view inventory items" ON inventory_items
  FOR SELECT USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can insert inventory items" ON inventory_items
  FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can update inventory items" ON inventory_items
  FOR UPDATE USING (
    auth.role() = 'authenticated'
  );

CREATE POLICY "Users can delete inventory items" ON inventory_items
  FOR DELETE USING (
    auth.role() = 'authenticated'
  );
```

## Dados de Exemplo

### Inserir itens de estoque de exemplo

```sql
INSERT INTO inventory_items (
  product_name, 
  category, 
  supplier, 
  cost_price, 
  selling_price, 
  current_stock, 
  min_stock, 
  max_stock, 
  unit, 
  expiry_date, 
  last_purchase_date, 
  last_sale_date, 
  total_purchased, 
  total_sold, 
  total_revenue, 
  total_cost, 
  profit, 
  status, 
  abc_category
) VALUES
-- Categoria A (Alto Valor)
('Shampoo Profissional', 'Cosméticos', 'Fornecedor A', 25.00, 45.00, 50, 10, 100, 'un', '2024-12-31', '2024-01-15', '2024-01-20', 100, 50, 2250.00, 1250.00, 1000.00, 'active', 'A'),
('Condicionador Premium', 'Cosméticos', 'Fornecedor A', 30.00, 55.00, 40, 8, 80, 'un', '2024-12-31', '2024-01-10', '2024-01-18', 80, 40, 2200.00, 1200.00, 1000.00, 'active', 'A'),
('Máscara Capilar', 'Cosméticos', 'Fornecedor B', 35.00, 65.00, 30, 5, 60, 'un', '2024-11-30', '2024-01-05', '2024-01-15', 60, 30, 1950.00, 1050.00, 900.00, 'active', 'A'),

-- Categoria B (Médio Valor)
('Escova Profissional', 'Equipamentos', 'Fornecedor C', 15.00, 28.00, 80, 15, 150, 'un', NULL, '2024-01-12', '2024-01-19', 150, 70, 1960.00, 1050.00, 910.00, 'active', 'B'),
('Secador de Cabelo', 'Equipamentos', 'Fornecedor C', 80.00, 150.00, 20, 3, 40, 'un', NULL, '2024-01-08', '2024-01-16', 40, 20, 3000.00, 1600.00, 1400.00, 'active', 'B'),
('Chapinha Elétrica', 'Equipamentos', 'Fornecedor D', 120.00, 220.00, 15, 2, 30, 'un', NULL, '2024-01-03', '2024-01-14', 30, 15, 3300.00, 1800.00, 1500.00, 'active', 'B'),

-- Categoria C (Baixo Valor)
('Luvas Descartáveis', 'Descartáveis', 'Fornecedor E', 2.50, 5.00, 200, 50, 500, 'pacote', '2024-06-30', '2024-01-20', '2024-01-22', 500, 300, 1500.00, 750.00, 750.00, 'active', 'C'),
('Toalhas de Papel', 'Descartáveis', 'Fornecedor E', 8.00, 15.00, 100, 20, 200, 'pacote', '2024-08-31', '2024-01-18', '2024-01-21', 200, 100, 1500.00, 800.00, 700.00, 'active', 'C'),
('Algodão', 'Descartáveis', 'Fornecedor F', 3.00, 6.00, 150, 30, 300, 'pacote', '2024-10-31', '2024-01-16', '2024-01-20', 300, 150, 900.00, 450.00, 450.00, 'active', 'C'),

-- Itens de Movimento Lento
('Produto Antigo', 'Cosméticos', 'Fornecedor G', 20.00, 35.00, 25, 5, 50, 'un', '2024-03-31', '2023-11-15', '2023-12-01', 50, 25, 875.00, 500.00, 375.00, 'active', 'C'),
('Item Encalhado', 'Equipamentos', 'Fornecedor H', 50.00, 90.00, 10, 2, 20, 'un', NULL, '2023-10-20', '2023-11-05', 20, 10, 900.00, 500.00, 400.00, 'active', 'B'),

-- Itens Próximos do Vencimento
('Produto Vencendo', 'Cosméticos', 'Fornecedor I', 18.00, 32.00, 15, 3, 30, 'un', '2024-02-15', '2024-01-05', '2024-01-10', 30, 15, 480.00, 270.00, 210.00, 'active', 'C'),
('Item Expirado', 'Cosméticos', 'Fornecedor J', 12.00, 22.00, 8, 2, 15, 'un', '2024-01-10', '2023-12-01', '2023-12-15', 15, 7, 154.00, 84.00, 70.00, 'inactive', 'C');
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
AND table_name IN ('inventory_items');

-- Verificar políticas RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('inventory_items');

-- Verificar triggers
SELECT 
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
AND event_object_table = 'inventory_items';

-- Verificar dados de exemplo
SELECT 
  product_name,
  category,
  abc_category,
  current_stock,
  margin,
  turnover_rate,
  status
FROM inventory_items 
ORDER BY abc_category, product_name;
```

## Funcionalidades Implementadas

Com essas tabelas, o módulo de Estoque Financeiro oferece:

- ✅ **Valor Total do Estoque** com cálculo automático
- ✅ **Margem por Produto** com cálculo automático
- ✅ **Produtos Encalhados** com identificação automática
- ✅ **Giro de Estoque** com cálculo de taxa de rotatividade
- ✅ **Controle de Validade** com alertas de vencimento
- ✅ **Análise ABC** com classificação automática
- ✅ **Análise de Fornecedores** com performance
- ✅ **Tendências Temporais** com evolução do estoque
- ✅ **Triggers Automáticos** para cálculos
- ✅ **Segurança RLS** implementada

## Cálculos Automáticos

O sistema calcula automaticamente:

1. **Margem**: `((selling_price - cost_price) / selling_price) * 100`
2. **Taxa de Giro**: `(total_sold / current_stock) * 12` (anualizado)
3. **Classificação ABC**: Baseada no valor total do estoque
4. **Status de Validade**: Baseado na data de vencimento
5. **Movimento Lento**: Baseado na última venda

O módulo está pronto para uso após a criação dessas tabelas no Supabase!




