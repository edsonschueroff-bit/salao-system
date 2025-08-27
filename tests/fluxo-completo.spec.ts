import { test, expect } from '@playwright/test';

test.describe('Teste Completo do Fluxo do Sistema de Salão', () => {
  test.beforeEach(async ({ page }) => {
    // Fazer login antes de cada teste
    await page.goto('/supabase-login');
    await page.waitForLoadState('networkidle');
    
    // Usar as credenciais corretas da página
    await page.fill('#email', 'admin@salao.com');
    await page.fill('#password', '123456');
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento
    await page.waitForURL('**/', { timeout: 15000 });
  });

  test('deve testar o fluxo completo do sistema', async ({ page }) => {
    // 1. CADASTRAR CLIENTE
    console.log('🔄 Iniciando teste: Cadastrando cliente...');
    await page.goto('/clientes');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Novo Cliente")');
    await page.waitForLoadState('networkidle');
    
    // Preencher dados do cliente
    await page.fill('#name', 'Maria Silva Teste');
    await page.fill('#email', 'maria.teste@email.com');
    await page.fill('#phone', '(11) 99999-9999');
    await page.fill('#address', 'Rua das Flores, 123 - São Paulo');
    await page.fill('#birthDate', '1990-05-15');
    
    // Salvar cliente
    await page.click('button:has-text("Salvar Cliente")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Clientes")')).toBeVisible();
    await expect(page.locator('text=Maria Silva Teste')).toBeVisible();
    console.log('✅ Cliente cadastrado com sucesso!');

    // 2. CADASTRAR PROFISSIONAL
    console.log('🔄 Cadastrando profissional...');
    await page.goto('/profissionais');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Novo Profissional")');
    await page.waitForLoadState('networkidle');
    
    // Preencher dados do profissional
    await page.fill('input[name="name"]', 'João Santos Teste');
    await page.fill('input[name="email"]', 'joao.teste@salon.com');
    await page.fill('input[name="phone"]', '(11) 88888-8888');
    await page.fill('input[name="specialties"]', 'Corte, Coloração, Hidratação');
    await page.fill('input[name="commission_rate"]', '30');
    await page.check('input[name="is_active"]');
    
    // Salvar profissional
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Profissionais")')).toBeVisible();
    await expect(page.locator('text=João Santos Teste')).toBeVisible();
    console.log('✅ Profissional cadastrado com sucesso!');

    // 3. CADASTRAR SERVIÇO
    console.log('🔄 Cadastrando serviço...');
    await page.goto('/servicos');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Novo Serviço")');
    await page.waitForLoadState('networkidle');
    
    // Preencher dados do serviço
    await page.fill('input[name="name"]', 'Corte Feminino Completo');
    await page.fill('textarea[name="description"]', 'Corte feminino com lavagem, hidratação e finalização');
    await page.selectOption('select[name="category"]', 'hair');
    await page.fill('input[name="price"]', '120.00');
    await page.fill('input[name="duration"]', '90');
    await page.check('input[name="is_active"]');
    
    // Salvar serviço
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Serviços")')).toBeVisible();
    await expect(page.locator('text=Corte Feminino Completo')).toBeVisible();
    console.log('✅ Serviço cadastrado com sucesso!');

    // 4. CRIAR AGENDAMENTO
    console.log('🔄 Criando agendamento...');
    await page.goto('/agenda');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Novo Agendamento")');
    await page.waitForLoadState('networkidle');
    
    // Preencher dados do agendamento
    await page.selectOption('select[name="client_id"]', 'Maria Silva Teste');
    await page.selectOption('select[name="service_id"]', 'Corte Feminino Completo');
    await page.selectOption('select[name="professional_id"]', 'João Santos Teste');
    
    // Definir data para amanhã
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    await page.fill('input[name="date"]', dateString);
    
    await page.fill('input[name="time"]', '14:00');
    await page.fill('textarea[name="notes"]', 'Agendamento de teste - cliente preferencial');
    await page.selectOption('select[name="status"]', 'scheduled');
    
    // Salvar agendamento
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Agenda")')).toBeVisible();
    await expect(page.locator('text=Maria Silva Teste')).toBeVisible();
    console.log('✅ Agendamento criado com sucesso!');

    // 5. REGISTRAR PAGAMENTO
    console.log('🔄 Registrando pagamento...');
    await page.goto('/financeiro');
    await page.waitForLoadState('networkidle');
    await page.click('button:has-text("Novo Pagamento")');
    await page.waitForLoadState('networkidle');
    
    // Preencher dados do pagamento
    await page.selectOption('select[name="appointment_id"]', 'Maria Silva Teste - Corte Feminino Completo');
    await page.selectOption('select[name="payment_method"]', 'credit_card');
    await page.fill('input[name="amount"]', '120.00');
    await page.fill('textarea[name="notes"]', 'Pagamento realizado com cartão de crédito');
    await page.selectOption('select[name="status"]', 'paid');
    
    // Salvar pagamento
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Financeiro")')).toBeVisible();
    console.log('✅ Pagamento registrado com sucesso!');

    // 6. VERIFICAR DASHBOARD EXECUTIVO
    console.log('🔄 Verificando dashboard executivo...');
    await page.goto('/dashboard-executivo');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1:has-text("Dashboard Executivo")')).toBeVisible();
    
    // Verificar se os dados aparecem no dashboard
    await expect(page.locator('text=Receita Total')).toBeVisible();
    console.log('✅ Dashboard executivo atualizado!');

    // 7. TESTAR RELATÓRIOS
    console.log('🔄 Testando relatórios...');
    await page.goto('/relatorios');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1:has-text("Relatórios")')).toBeVisible();
    
    // Verificar relatório de agendamentos
    await expect(page.locator('text=Agendamentos')).toBeVisible();
    console.log('✅ Relatórios funcionando!');

    // 8. TESTAR BUSCA E FILTROS
    console.log('🔄 Testando busca e filtros...');
    
    // Buscar cliente
    await page.goto('/clientes');
    await page.waitForLoadState('networkidle');
    await page.fill('input[placeholder*="buscar"]', 'Maria Silva');
    await page.click('button:has-text("Buscar")');
    await expect(page.locator('text=Maria Silva Teste')).toBeVisible();
    
    // Buscar profissional
    await page.goto('/profissionais');
    await page.waitForLoadState('networkidle');
    await page.fill('input[placeholder*="buscar"]', 'João Santos');
    await page.click('button:has-text("Buscar")');
    await expect(page.locator('text=João Santos Teste')).toBeVisible();
    
    // Buscar serviço
    await page.goto('/servicos');
    await page.waitForLoadState('networkidle');
    await page.fill('input[placeholder*="buscar"]', 'Corte Feminino');
    await page.click('button:has-text("Buscar")');
    await expect(page.locator('text=Corte Feminino Completo')).toBeVisible();
    
    console.log('✅ Busca e filtros funcionando!');

    // 9. TESTAR EDIÇÃO DE DADOS
    console.log('🔄 Testando edição de dados...');
    
    // Editar cliente
    await page.goto('/clientes');
    await page.waitForLoadState('networkidle');
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    await page.waitForLoadState('networkidle');
    await page.fill('input[name="name"]', 'Maria Silva Teste - Editado');
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Clientes")')).toBeVisible();
    
    // Editar profissional
    await page.goto('/profissionais');
    await page.waitForLoadState('networkidle');
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    await page.waitForLoadState('networkidle');
    await page.fill('input[name="name"]', 'João Santos Teste - Editado');
    await page.click('button:has-text("Salvar")');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main h1:has-text("Profissionais")')).toBeVisible();
    
    console.log('✅ Edição de dados funcionando!');

    // 10. VERIFICAR CONFIGURAÇÕES
    console.log('🔄 Verificando configurações...');
    await page.goto('/configuracoes');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1:has-text("Configurações")')).toBeVisible();
    console.log('✅ Configurações acessíveis!');

    console.log('🎉 TESTE COMPLETO FINALIZADO COM SUCESSO!');
    console.log('📊 Todos os módulos estão funcionando corretamente!');
  });

  test('deve testar responsividade do sistema', async ({ page }) => {
    console.log('🔄 Testando responsividade...');
    
    // Testar em mobile
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/dashboard-executivo');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('nav')).toBeVisible();
    
    // Testar em tablet
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/dashboard-executivo');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('nav')).toBeVisible();
    
    // Testar em desktop
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/dashboard-executivo');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('nav')).toBeVisible();
    
    console.log('✅ Responsividade funcionando!');
  });

  test('deve testar navegação entre módulos', async ({ page }) => {
    console.log('🔄 Testando navegação entre módulos...');
    
    const pages = [
      '/dashboard-executivo',
      '/servicos',
      '/clientes', 
      '/profissionais',
      '/agenda',
      '/financeiro',
      '/relatorios',
      '/configuracoes'
    ];
    
    for (const pageUrl of pages) {
      await page.goto(pageUrl);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('main h1')).toBeVisible();
      console.log(`✅ ${pageUrl} carregada com sucesso!`);
    }
    
    console.log('✅ Navegação entre módulos funcionando!');
  });
});
