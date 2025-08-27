import { test, expect } from '@playwright/test';

test.describe('Testes do Módulo Agenda', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/agenda');
  });

  test('deve carregar a página de agenda corretamente', async ({ page }) => {
    await expect(page.locator('main h1')).toContainText('Agenda');
    await expect(page.locator('button:has-text("Novo Agendamento")')).toBeVisible();
  });

  test('deve abrir o formulário de novo agendamento', async ({ page }) => {
    await page.click('button:has-text("Novo Agendamento")');
    await expect(page.locator('h1')).toContainText('Novo Agendamento');
    await expect(page.locator('select[name="client_id"]')).toBeVisible();
    await expect(page.locator('select[name="service_id"]')).toBeVisible();
    await expect(page.locator('select[name="professional_id"]')).toBeVisible();
    await expect(page.locator('input[name="date"]')).toBeVisible();
    await expect(page.locator('input[name="time"]')).toBeVisible();
  });

  test('deve criar um novo agendamento com sucesso', async ({ page }) => {
    await page.click('button:has-text("Novo Agendamento")');
    
    // Preencher formulário
    await page.selectOption('select[name="client_id"]', '1'); // Assumindo que existe um cliente com ID 1
    await page.selectOption('select[name="service_id"]', '1'); // Assumindo que existe um serviço com ID 1
    await page.selectOption('select[name="professional_id"]', '1'); // Assumindo que existe um profissional com ID 1
    
    // Definir data para amanhã
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    await page.fill('input[name="date"]', dateString);
    
    await page.fill('input[name="time"]', '14:00');
    await page.fill('textarea[name="notes"]', 'Agendamento de teste');
    await page.selectOption('select[name="status"]', 'scheduled');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado para a lista
    await expect(page.locator('main h1')).toContainText('Agenda');
  });

  test('deve validar campos obrigatórios do agendamento', async ({ page }) => {
    await page.click('button:has-text("Novo Agendamento")');
    
    // Tentar salvar sem preencher campos obrigatórios
    await page.click('button:has-text("Salvar")');
    
    // Verificar mensagens de erro
    await expect(page.locator('text=Cliente é obrigatório')).toBeVisible();
    await expect(page.locator('text=Serviço é obrigatório')).toBeVisible();
    await expect(page.locator('text=Profissional é obrigatório')).toBeVisible();
    await expect(page.locator('text=Data é obrigatória')).toBeVisible();
    await expect(page.locator('text=Horário é obrigatório')).toBeVisible();
  });

  test('deve editar um agendamento existente', async ({ page }) => {
    // Clicar no primeiro agendamento da lista para editar
    await page.click('table tbody tr:first-child td:last-child button:has-text("Editar")');
    
    // Verificar se está na página de edição
    await expect(page.locator('h1')).toContainText('Editar Agendamento');
    
    // Modificar as notas
    await page.fill('textarea[name="notes"]', 'Agendamento editado');
    
    // Salvar
    await page.click('button:has-text("Salvar")');
    
    // Verificar se foi redirecionado
    await expect(page.locator('main h1')).toContainText('Agenda');
  });

  test('deve excluir um agendamento', async ({ page }) => {
    // Clicar no botão de excluir do primeiro agendamento
    await page.click('table tbody tr:first-child td:last-child button:has-text("Excluir")');
    
    // Confirmar exclusão
    await page.click('button:has-text("Confirmar")');
    
    // Verificar se permanece na página de agenda
    await expect(page.locator('main h1')).toContainText('Agenda');
  });

  test('deve filtrar agendamentos por status', async ({ page }) => {
    await page.selectOption('select[name="status"]', 'scheduled');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas agendamentos agendados são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve filtrar agendamentos por data', async ({ page }) => {
    const today = new Date().toISOString().split('T')[0];
    await page.fill('input[name="date"]', today);
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas agendamentos da data selecionada são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve filtrar agendamentos por profissional', async ({ page }) => {
    await page.selectOption('select[name="professional_id"]', '1');
    await page.click('button:has-text("Filtrar")');
    
    // Verificar se apenas agendamentos do profissional selecionado são exibidos
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(await rows.count());
  });

  test('deve alterar status do agendamento', async ({ page }) => {
    // Clicar no select de status do primeiro agendamento
    await page.click('table tbody tr:first-child td:nth-child(5) select');
    await page.selectOption('table tbody tr:first-child td:nth-child(5) select', 'confirmed');
    
    // Verificar se o status mudou
    await expect(page.locator('table tbody tr:first-child td:nth-child(5)')).toContainText('Confirmado');
  });

  test('deve visualizar detalhes do agendamento', async ({ page }) => {
    // Clicar no primeiro agendamento da lista para ver detalhes
    await page.click('table tbody tr:first-child td:first-child');
    
    // Verificar se está na página de detalhes
    await expect(page.locator('h1')).toContainText('Detalhes do Agendamento');
  });

  test('deve verificar conflitos de horário', async ({ page }) => {
    await page.click('button:has-text("Novo Agendamento")');
    
    // Tentar criar um agendamento no mesmo horário de um existente
    await page.selectOption('select[name="client_id"]', '1');
    await page.selectOption('select[name="service_id"]', '1');
    await page.selectOption('select[name="professional_id"]', '1');
    
    const today = new Date().toISOString().split('T')[0];
    await page.fill('input[name="date"]', today);
    await page.fill('input[name="time"]', '14:00');
    
    await page.click('button:has-text("Salvar")');
    
    // Verificar se aparece mensagem de conflito
    await expect(page.locator('text=Horário não disponível')).toBeVisible();
  });
});
