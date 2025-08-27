import { test, expect } from '@playwright/test';

test.describe('Testes de Navegação Completa', () => {
  test('deve navegar por todas as páginas principais', async ({ page }) => {
    // Dashboard Executivo
    await page.goto('/dashboard-executivo');
    await expect(page.locator('main h1')).toContainText('Dashboard Executivo');
    
    // Serviços
    await page.goto('/servicos');
    await expect(page.locator('main h1')).toContainText('Serviços');
    
    // Clientes
    await page.goto('/clientes');
    await expect(page.locator('main h1')).toContainText('Clientes');
    
    // Profissionais
    await page.goto('/profissionais');
    await expect(page.locator('main h1')).toContainText('Profissionais');
    
    // Agenda
    await page.goto('/agenda');
    await expect(page.locator('main h1')).toContainText('Agenda');
    
    // Financeiro
    await page.goto('/financeiro');
    await expect(page.locator('main h1')).toContainText('Financeiro');
    
    // Relatórios
    await page.goto('/relatorios');
    await expect(page.locator('main h1')).toContainText('Relatórios');
    
    // Configurações
    await page.goto('/configuracoes');
    await expect(page.locator('main h1')).toContainText('Configurações');
  });

  test('deve testar navegação pelo menu lateral', async ({ page }) => {
    await page.goto('/');
    
    // Clicar no menu Dashboard Executivo
    await page.click('a[href="/dashboard-executivo"]');
    await expect(page.locator('main h1')).toContainText('Dashboard Executivo');
    
    // Clicar no menu Serviços
    await page.click('a[href="/servicos"]');
    await expect(page.locator('main h1')).toContainText('Serviços');
    
    // Clicar no menu Clientes
    await page.click('a[href="/clientes"]');
    await expect(page.locator('main h1')).toContainText('Clientes');
    
    // Clicar no menu Profissionais
    await page.click('a[href="/profissionais"]');
    await expect(page.locator('main h1')).toContainText('Profissionais');
    
    // Clicar no menu Agenda
    await page.click('a[href="/agenda"]');
    await expect(page.locator('main h1')).toContainText('Agenda');
    
    // Expandir menu Financeiro
    await page.click('button:has-text("Financeiro")');
    
    // Clicar no submenu Financeiro
    await page.click('a[href="/financeiro"]');
    await expect(page.locator('main h1')).toContainText('Financeiro');
    
    // Clicar no menu Relatórios
    await page.click('a[href="/relatorios"]');
    await expect(page.locator('main h1')).toContainText('Relatórios');
    
    // Clicar no menu Configurações
    await page.click('a[href="/configuracoes"]');
    await expect(page.locator('main h1')).toContainText('Configurações');
  });

  test('deve testar botões de ação em cada página', async ({ page }) => {
    // Testar botão "Novo" em Serviços
    await page.goto('/servicos');
    await page.click('button:has-text("Novo Serviço")');
    await expect(page.locator('h1')).toContainText('Novo Serviço');
    await page.goBack();
    
    // Testar botão "Novo" em Clientes
    await page.goto('/clientes');
    await page.click('button:has-text("Novo Cliente")');
    await expect(page.locator('h1')).toContainText('Novo Cliente');
    await page.goBack();
    
    // Testar botão "Novo" em Profissionais
    await page.goto('/profissionais');
    await page.click('button:has-text("Novo Profissional")');
    await expect(page.locator('h1')).toContainText('Novo Profissional');
    await page.goBack();
    
    // Testar botão "Novo" em Agenda
    await page.goto('/agenda');
    await page.click('button:has-text("Novo Agendamento")');
    await expect(page.locator('h1')).toContainText('Novo Agendamento');
    await page.goBack();
    
    // Testar botão "Novo" em Financeiro
    await page.goto('/financeiro');
    await page.click('button:has-text("Novo Pagamento")');
    await expect(page.locator('h1')).toContainText('Novo Pagamento');
    await page.goBack();
  });

  test('deve testar formulários de busca e filtros', async ({ page }) => {
    // Testar busca em Serviços
    await page.goto('/servicos');
    await page.fill('input[placeholder*="buscar"]', 'Corte');
    await page.click('button:has-text("Buscar")');
    
    // Testar busca em Clientes
    await page.goto('/clientes');
    await page.fill('input[placeholder*="buscar"]', 'Maria');
    await page.click('button:has-text("Buscar")');
    
    // Testar busca em Profissionais
    await page.goto('/profissionais');
    await page.fill('input[placeholder*="buscar"]', 'João');
    await page.click('button:has-text("Buscar")');
    
    // Testar filtros em Agenda
    await page.goto('/agenda');
    await page.selectOption('select[name="status"]', 'scheduled');
    await page.click('button:has-text("Filtrar")');
    
    // Testar filtros em Financeiro
    await page.goto('/financeiro');
    await page.selectOption('select[name="status"]', 'paid');
    await page.click('button:has-text("Filtrar")');
  });

  test('deve testar responsividade do menu', async ({ page }) => {
    // Testar em tela pequena (mobile)
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Verificar se o menu mobile está funcionando
    await page.click('button[aria-label="Menu"]');
    await expect(page.locator('nav')).toBeVisible();
    
    // Testar em tela grande (desktop)
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    
    // Verificar se o menu desktop está visível
    await expect(page.locator('nav')).toBeVisible();
  });

  test('deve testar breadcrumbs e navegação', async ({ page }) => {
    // Testar breadcrumbs em páginas de criação
    await page.goto('/servicos/novo');
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();
    
    await page.goto('/clientes/novo');
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();
    
    await page.goto('/agenda/novo');
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();
  });

  test('deve testar botões de voltar e cancelar', async ({ page }) => {
    // Testar botão voltar em formulários
    await page.goto('/servicos/novo');
    await page.click('button:has-text("Voltar")');
    await expect(page.locator('main h1')).toContainText('Serviços');
    
    await page.goto('/clientes/novo');
    await page.click('button:has-text("Cancelar")');
    await expect(page.locator('main h1')).toContainText('Clientes');
    
    await page.goto('/agenda/novo');
    await page.click('button:has-text("Voltar")');
    await expect(page.locator('main h1')).toContainText('Agenda');
  });
});
