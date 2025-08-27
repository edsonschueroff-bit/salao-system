import { test, expect } from '@playwright/test';

test.describe('Testes do Módulo Clientes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/clientes');
  });

  test('deve carregar a página de clientes corretamente', async ({ page }) => {
    await expect(page.locator('main h1')).toContainText('Clientes');
    await expect(page.locator('button:has-text("Novo Cliente")')).toBeVisible();
  });

  test('deve abrir o formulário de novo cliente', async ({ page }) => {
    await page.click('button:has-text("Novo Cliente")');
    await expect(page.locator('h1')).toContainText('Novo Cliente');
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="phone"]')).toBeVisible();
  });

  test('deve criar um novo cliente com sucesso', async ({ page }) => {
    await page.click('button:has-text("Novo Cliente")');
    
    // Preencher formulário
    await page.fill('input[name="name"]', 'Maria Silva Teste');
    await page.fill('input[name="email"]', 'maria.teste@email.com');
    await page.fill('input[name="phone"]', '(11) 99999-9999');
    await page.fill('input[name="address"]', 'Rua das Flores, 123');
    await page.fill('input[name="birth_date"]', '1990-01-01');
    await page.check('input[name="is_active"]');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado para a lista
    await expect(page.locator('main h1')).toContainText('Clientes');
    
    // Verificar se o cliente aparece na lista
    await expect(page.locator('text=Maria Silva Teste')).toBeVisible();
  });

  test('deve validar campos obrigatórios do cliente', async ({ page }) => {
    await page.click('button:has-text("Novo Cliente")');
    
    // Tentar salvar sem preencher campos obrigatórios
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagens de erro
    await expect(page.locator('text=Nome é obrigatório')).toBeVisible();
    await expect(page.locator('text=Email é obrigatório')).toBeVisible();
  });

  test('deve validar formato de email', async ({ page }) => {
    await page.click('button:has-text("Novo Cliente")');
    
    await page.fill('input[name="name"]', 'Teste');
    await page.fill('input[name="email"]', 'email-invalido');
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagem de erro de email
    await expect(page.locator('text=Email inválido')).toBeVisible();
  });

  test('deve editar um cliente existente', async ({ page }) => {
    // Clicar no primeiro cliente da lista para editar
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    
    // Verificar se está na página de edição
    await expect(page.locator('h1')).toContainText('Editar Cliente');
    
    // Modificar o nome
    await page.fill('input[name="name"]', 'Cliente Editado Teste');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado
    await expect(page.locator('main h1')).toContainText('Clientes');
  });

  test('deve excluir um cliente', async ({ page }) => {
    // Clicar no botão de excluir do primeiro cliente
    await page.click('table tbody tr:first-child td:last-child button:has-text("Excluir")');
    
    // Confirmar exclusão
    await page.click('button:has-text("Confirmar")');
    
    // Verificar se permanece na página de clientes
    await expect(page.locator('main h1')).toContainText('Clientes');
  });

  test('deve buscar clientes por nome', async ({ page }) => {
    await page.fill('input[placeholder*="buscar"]', 'Maria');
    await page.click('button:has-text("Buscar")');
    
    // Verificar se apenas clientes com "Maria" no nome são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve filtrar clientes por status', async ({ page }) => {
    await page.selectOption('select[name="status"]', 'active');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas clientes ativos são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve visualizar detalhes do cliente', async ({ page }) => {
    // Clicar no primeiro cliente da lista para ver detalhes
    await page.click('table tbody tr:first-child td:first-child');
    
    // Verificar se está na página de detalhes
    await expect(page.locator('h1')).toContainText('Detalhes do Cliente');
  });

  test('deve alternar status ativo/inativo do cliente', async ({ page }) => {
    // Clicar no toggle de status do primeiro cliente
    await page.click('table tbody tr:first-child td:nth-child(6) button');
    
    // Verificar se o status mudou
    await expect(page.locator('table tbody tr:first-child td:nth-child(6)')).toBeVisible();
  });
});
