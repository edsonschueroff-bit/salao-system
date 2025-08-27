import { test, expect } from '@playwright/test';

test.describe('Testes Básicos do Sistema de Salão', () => {
  test('deve carregar a página inicial', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Salão System/);
  });

  test('deve navegar para o dashboard executivo', async ({ page }) => {
    await page.goto('/dashboard-executivo');
    await expect(page.locator('h1:has-text("Dashboard Executivo")')).toBeVisible();
  });

  test('deve navegar para a página de serviços', async ({ page }) => {
    await page.goto('/servicos');
    await expect(page.locator('h1:has-text("Serviços")')).toBeVisible();
  });

  test('deve navegar para a página de clientes', async ({ page }) => {
    await page.goto('/clientes');
    await expect(page.locator('h1:has-text("Clientes")')).toBeVisible();
  });

  test('deve navegar para a página de profissionais', async ({ page }) => {
    await page.goto('/profissionais');
    await expect(page.locator('h1:has-text("Profissionais")')).toBeVisible();
  });

  test('deve navegar para a página de agenda', async ({ page }) => {
    await page.goto('/agenda');
    await expect(page.locator('h1:has-text("Agenda")')).toBeVisible();
  });

  test('deve navegar para a página financeiro', async ({ page }) => {
    await page.goto('/financeiro');
    await expect(page.locator('h1:has-text("Financeiro")')).toBeVisible();
  });
});
