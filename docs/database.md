# Documentação do Banco de Dados

## 📊 Visão Geral

O sistema utiliza **Supabase** como banco de dados principal, com **PostgreSQL** como engine e **Prisma** como ORM.

## 🏗️ Estrutura do Banco

### Tabelas Principais

#### 1. **users** - Usuários do Sistema
```sql
- id: String (CUID)
- email: String (unique)
- name: String
- role: UserRole (ADMIN, PROFESSIONAL, RECEPTIONIST)
- password: String?
- avatar: String?
- isActive: Boolean
- salonId: String? (FK para salons)
```

#### 2. **salons** - Dados do Salão
```sql
- id: String (CUID)
- name: String
- fantasyName: String
- cnpj: String? (unique)
- cpf: String? (unique)
- address: String?
- phone: String?
- whatsapp: String?
- email: String?
- website: String?
- instagram: String?
- facebook: String?
- logo: String?
- isActive: Boolean
```

#### 3. **clients** - Clientes
```sql
- id: String (CUID)
- name: String
- email: String?
- phone: String
- whatsapp: String?
- birthDate: DateTime?
- address: String?
- notes: String?
- photo: String?
- isActive: Boolean
- salonId: String (FK para salons)
```

#### 4. **professionals** - Profissionais
```sql
- id: String (CUID)
- name: String
- email: String?
- phone: String
- specialties: String[]
- workSchedule: Json
- commissionRate: Float
- color: String
- isActive: Boolean
- salonId: String (FK para salons)
```

#### 5. **services** - Serviços
```sql
- id: String (CUID)
- name: String
- description: String?
- duration: Int (minutos)
- price: Float
- category: String
- commissionRate: Float
- isActive: Boolean
- salonId: String (FK para salons)
```

#### 6. **appointments** - Agendamentos
```sql
- id: String (CUID)
- date: DateTime
- startTime: DateTime
- endTime: DateTime
- status: AppointmentStatus
- totalValue: Float
- discount: Float
- notes: String?
- salonId: String (FK para salons)
- clientId: String (FK para clients)
- professionalId: String (FK para professionals)
- userId: String (FK para users)
```

#### 7. **appointment_services** - Serviços do Agendamento
```sql
- id: String (CUID)
- appointmentId: String (FK para appointments)
- serviceId: String (FK para services)
- price: Float
- commission: Float
```

#### 8. **payments** - Pagamentos
```sql
- id: String (CUID)
- amount: Float
- method: PaymentMethod
- status: PaymentStatus
- notes: String?
- appointmentId: String (FK para appointments)
- clientId: String (FK para clients)
- userId: String (FK para users)
```

#### 9. **products** - Produtos/Estoque
```sql
- id: String (CUID)
- name: String
- brand: String?
- currentQuantity: Int
- minQuantity: Int
- costPrice: Float
- supplier: String?
- expiryDate: DateTime?
- isActive: Boolean
- salonId: String (FK para salons)
```

#### 10. **expenses** - Despesas
```sql
- id: String (CUID)
- description: String
- amount: Float
- category: String
- date: DateTime
- receipt: String?
- notes: String?
- salonId: String (FK para salons)
- userId: String (FK para users)
```

#### 11. **settings** - Configurações
```sql
- id: String (CUID)
- key: String (unique)
- value: Json
- type: String
- salonId: String (FK para salons)
```

## 🔄 Enums

### UserRole
- `ADMIN` - Administrador
- `PROFESSIONAL` - Profissional
- `RECEPTIONIST` - Recepcionista

### AppointmentStatus
- `SCHEDULED` - Agendado
- `IN_PROGRESS` - Em Andamento
- `COMPLETED` - Concluído
- `CANCELLED` - Cancelado
- `NO_SHOW` - Não Compareceu

### PaymentMethod
- `CASH` - Dinheiro
- `CREDIT_CARD` - Cartão de Crédito
- `DEBIT_CARD` - Cartão de Débito
- `PIX` - PIX
- `TRANSFER` - Transferência

### PaymentStatus
- `PENDING` - Pendente
- `PAID` - Pago
- `CANCELLED` - Cancelado
- `REFUNDED` - Reembolsado

## 🔗 Relacionamentos

### Principais Relacionamentos
- **Salon** → **Users** (1:N)
- **Salon** → **Clients** (1:N)
- **Salon** → **Professionals** (1:N)
- **Salon** → **Services** (1:N)
- **Salon** → **Appointments** (1:N)
- **Salon** → **Products** (1:N)
- **Salon** → **Expenses** (1:N)
- **Salon** → **Settings** (1:N)

- **Client** → **Appointments** (1:N)
- **Client** → **Payments** (1:N)

- **Professional** → **Appointments** (1:N)
- **Professional** → **Services** (N:N)

- **Appointment** → **AppointmentServices** (1:N)
- **Appointment** → **Payments** (1:N)

- **Service** → **AppointmentServices** (1:N)

## 🛠️ Comandos Prisma

### Desenvolvimento
```bash
# Gerar cliente Prisma
pnpm db:generate

# Sincronizar schema com banco
pnpm db:push

# Abrir Prisma Studio
pnpm db:studio

# Criar migração
pnpm db:migrate

# Resetar banco
pnpm db:reset

# Seed do banco
pnpm db:seed
```

### Produção
```bash
# Aplicar migrações
pnpm db:migrate:deploy

# Verificar status
pnpm db:migrate:status
```

## 📊 Índices Recomendados

```sql
-- Índices para performance
CREATE INDEX idx_appointments_date ON appointments(date);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_professional ON appointments(professional_id);
CREATE INDEX idx_appointments_status ON appointments(status);

CREATE INDEX idx_clients_phone ON clients(phone);
CREATE INDEX idx_clients_email ON clients(email);

CREATE INDEX idx_payments_date ON payments(created_at);
CREATE INDEX idx_payments_status ON payments(status);

CREATE INDEX idx_products_quantity ON products(current_quantity);
CREATE INDEX idx_products_expiry ON products(expiry_date);
```

## 🔒 Políticas de Segurança (RLS)

### Exemplo de RLS para appointments
```sql
-- Apenas usuários do mesmo salão podem ver agendamentos
CREATE POLICY "Users can view appointments from their salon" ON appointments
FOR SELECT USING (
  salon_id IN (
    SELECT salon_id FROM users WHERE id = auth.uid()
  )
);
```

## 📈 Backup e Recuperação

### Backup Automático
- Supabase faz backup automático diário
- Retenção de 7 dias para planos gratuitos
- Retenção de 30 dias para planos pagos

### Backup Manual
```bash
# Exportar dados
pg_dump $DATABASE_URL > backup.sql

# Restaurar dados
psql $DATABASE_URL < backup.sql
```

## 🔍 Monitoramento

### Métricas Importantes
- Número de agendamentos por dia
- Taxa de ocupação dos profissionais
- Faturamento por período
- Clientes ativos vs inativos
- Produtos com estoque baixo

### Queries Úteis

```sql
-- Agendamentos hoje
SELECT COUNT(*) FROM appointments 
WHERE DATE(date) = CURRENT_DATE;

-- Faturamento do mês
SELECT SUM(total_value) FROM appointments 
WHERE DATE_TRUNC('month', date) = DATE_TRUNC('month', CURRENT_DATE)
AND status = 'COMPLETED';

-- Produtos com estoque baixo
SELECT * FROM products 
WHERE current_quantity <= min_quantity;
```
