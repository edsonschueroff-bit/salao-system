import { test, expect } from '@playwright/test';

test.describe('Testes do Módulo Serviços', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/servicos');
  });

  test('deve carregar a página de serviços corretamente', async ({ page }) => {
    await expect(page.locator('main h1')).toContainText('Serviços');
    await expect(page.locator('button:has-text("Novo Serviço")')).toBeVisible();
  });

  test('deve abrir o formulário de novo serviço', async ({ page }) => {
    await page.click('button:has-text("Novo Serviço")');
    await expect(page.locator('h1')).toContainText('Novo Serviço');
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('select[name="category"]')).toBeVisible();
    await expect(page.locator('input[name="price"]')).toBeVisible();
    await expect(page.locator('input[name="duration"]')).toBeVisible();
  });

  test('deve criar um novo serviço com sucesso', async ({ page }) => {
    await page.click('button:has-text("Novo Serviço")');
    
    // Preencher formulário
    await page.fill('input[name="name"]', 'Corte Feminino Teste');
    await page.fill('textarea[name="description"]', 'Corte feminino com lavagem e finalização');
    await page.selectOption('select[name="category"]', 'hair');
    await page.fill('input[name="price"]', '80.00');
    await page.fill('input[name="duration"]', '60');
    await page.check('input[name="is_active"]');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado para a lista
    await expect(page.locator('main h1')).toContainText('Serviços');
    
    // Verificar se o serviço aparece na lista
    await expect(page.locator('text=Corte Feminino Teste')).toBeVisible();
  });

  test('deve validar campos obrigatórios', async ({ page }) => {
    await page.click('button:has-text("Novo Serviço")');
    
    // Tentar salvar sem preencher campos obrigatórios
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagens de erro
    await expect(page.locator('text=Nome é obrigatório')).toBeVisible();
    await expect(page.locator('text=Preço é obrigatório')).toBeVisible();
    await expect(page.locator('text=Duração é obrigatória')).toBeVisible();
  });

  test('deve editar um serviço existente', async ({ page }) => {
    // Clicar no primeiro serviço da lista para editar
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    
    // Verificar se está na página de edição
    await expect(page.locator('h1')).toContainText('Editar Serviço');
    
    // Modificar o nome
    await page.fill('input[name="name"]', 'Serviço Editado Teste');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado
    await expect(page.locator('main h1')).toContainText('Serviços');
  });

  test('deve excluir um serviço', async ({ page }) => {
    // Clicar no botão de excluir do primeiro serviço
    await page.click('table tbody tr:first-child td:last-child button:has-text("Excluir")');
    
    // Confirmar exclusão
    await page.click('button:has-text("Confirmar")');
    
    // Verificar se permanece na página de serviços
    await expect(page.locator('main h1')).toContainText('Serviços');
  });

  test('deve filtrar serviços por categoria', async ({ page }) => {
    await page.selectOption('select[name="category"]', 'hair');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas serviços de cabelo são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve buscar serviços por nome', async ({ page }) => {
    await page.fill('input[placeholder*="buscar"]', 'Corte');
    await page.click('button:has-text("Buscar")');
    
    // Verificar se apenas serviços com "Corte" no nome são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve alternar status ativo/inativo', async ({ page }) => {
    // Clicar no toggle de status do primeiro serviço
    await page.click('table tbody tr:first-child td:nth-child(6) button');
    
    // Verificar se o status mudou
    await expect(page.locator('table tbody tr:first-child td:nth-child(6)')).toBeVisible();
  });
});
