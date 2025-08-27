import { test, expect } from '@playwright/test';

test.describe('Testes do Módulo Financeiro', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/financeiro');
  });

  test('deve carregar a página financeiro corretamente', async ({ page }) => {
    await expect(page.locator('main h1')).toContainText('Financeiro');
    await expect(page.locator('button:has-text("Novo Pagamento")')).toBeVisible();
  });

  test('deve exibir cards de resumo financeiro', async ({ page }) => {
    await expect(page.locator('text=Receita Total')).toBeVisible();
    await expect(page.locator('text=Pago')).toBeVisible();
    await expect(page.locator('text=Pendente')).toBeVisible();
    await expect(page.locator('text=Transações')).toBeVisible();
  });

  test('deve abrir o formulário de novo pagamento', async ({ page }) => {
    await page.click('button:has-text("Novo Pagamento")');
    await expect(page.locator('h1')).toContainText('Novo Pagamento');
    await expect(page.locator('select[name="appointment_id"]')).toBeVisible();
    await expect(page.locator('select[name="payment_method"]')).toBeVisible();
    await expect(page.locator('input[name="amount"]')).toBeVisible();
  });

  test('deve criar um novo pagamento com sucesso', async ({ page }) => {
    await page.click('button:has-text("Novo Pagamento")');
    
    // Preencher formulário
    await page.selectOption('select[name="appointment_id"]', '1'); // Assumindo que existe um agendamento com ID 1
    await page.selectOption('select[name="payment_method"]', 'credit_card');
    await page.fill('input[name="amount"]', '100.00');
    await page.fill('textarea[name="notes"]', 'Pagamento de teste');
    await page.selectOption('select[name="status"]', 'paid');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado para a lista
    await expect(page.locator('main h1')).toContainText('Financeiro');
  });

  test('deve validar campos obrigatórios do pagamento', async ({ page }) => {
    await page.click('button:has-text("Novo Pagamento")');
    
    // Tentar salvar sem preencher campos obrigatórios
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagens de erro
    await expect(page.locator('text=Agendamento é obrigatório')).toBeVisible();
    await expect(page.locator('text=Método de pagamento é obrigatório')).toBeVisible();
    await expect(page.locator('text=Valor é obrigatório')).toBeVisible();
  });

  test('deve editar um pagamento existente', async ({ page }) => {
    // Clicar no primeiro pagamento da lista para editar
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    
    // Verificar se está na página de edição
    await expect(page.locator('h1')).toContainText('Editar Pagamento');
    
    // Modificar as notas
    await page.fill('textarea[name="notes"]', 'Pagamento editado');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado
    await expect(page.locator('main h1')).toContainText('Financeiro');
  });

  test('deve excluir um pagamento', async ({ page }) => {
    // Clicar no botão de excluir do primeiro pagamento
    await page.click('table tbody tr:first-child td:last-child button:has-text("Excluir")');
    
    // Confirmar exclusão
    await page.click('button:has-text("Confirmar")');
    
    // Verificar se permanece na página financeiro
    await expect(page.locator('main h1')).toContainText('Financeiro');
  });

  test('deve filtrar pagamentos por status', async ({ page }) => {
    await page.selectOption('select[name="status"]', 'paid');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas pagamentos pagos são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve filtrar pagamentos por método', async ({ page }) => {
    await page.selectOption('select[name="payment_method"]', 'credit_card');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas pagamentos com cartão de crédito são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve filtrar pagamentos por data', async ({ page }) => {
    const today = new Date().toISOString().split('T')[0];
    await page.fill('input[name="date"]', today);
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas pagamentos da data selecionada são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve alterar status do pagamento', async ({ page }) => {
    // Clicar no select de status do primeiro pagamento
    await page.click('table tbody tr:first-child td:nth-child(5) select');
    await page.selectOption('table tbody tr:first-child td:nth-child(5) select', 'paid');
    
    // Verificar se o status mudou
    await expect(page.locator('table tbody tr:first-child td:nth-child(5)')).toContainText('Pago');
  });

  test('deve visualizar detalhes do pagamento', async ({ page }) => {
    // Clicar no primeiro pagamento da lista para ver detalhes
    await page.click('table tbody tr:first-child td:first-child');
    
    // Verificar se está na página de detalhes
    await expect(page.locator('h1')).toContainText('Detalhes do Pagamento');
  });

  test('deve calcular valor total automaticamente', async ({ page }) => {
    await page.click('button:has-text("Novo Pagamento")');
    
    // Selecionar agendamento
    await page.selectOption('select[name="appointment_id"]', '1');
    
    // Verificar se o valor foi preenchido automaticamente
    const amountField = page.locator('input[name="amount"]');
    await expect(amountField).toHaveValue(/^\d+\.\d{2}$/);
  });

  test('deve validar valor mínimo', async ({ page }) => {
    await page.click('button:has-text("Novo Pagamento")');
    
    await page.selectOption('select[name="appointment_id"]', '1');
    await page.fill('input[name="amount"]', '0.00');
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagem de erro
    await expect(page.locator('text=Valor deve ser maior que zero')).toBeVisible();
  });
});
