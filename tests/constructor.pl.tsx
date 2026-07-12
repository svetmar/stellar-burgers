import { test, expect } from '@playwright/test';
import path from 'path';

const BUN_NAME = 'Тестовая булка';
const FILLING_NAME = 'Тестовая начинка Марсианская';
const SAUCE_NAME = 'Тестовый соус Спутник';
const ORDER_NUMBER = 12345;

test.describe('Страница конструктора бургера', () => {
  test.beforeEach(async ({ page, context }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: 'fake-access-token',
        domain: 'localhost',
        path: '/'
      }
    ]);
    await page.addInitScript(() => {
      window.localStorage.setItem('refreshToken', 'fake-refresh-token');
    });

    await page.routeFromHAR(path.resolve(__dirname, 'hars/ingredients.har'), {
      url: '**/ingredients'
    });
    await page.routeFromHAR(path.resolve(__dirname, 'hars/user.har'), {
      url: '**/auth/user'
    });
    await page.routeFromHAR(path.resolve(__dirname, 'hars/order.har'), {
      url: '**/orders'
    });

    await page.goto('/');
    await expect(page.getByText('Соберите бургер')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Test User' })).toBeVisible();
  });

  test('добавляет булку и начинку из списка ингредиентов в конструктор', async ({
    page
  }) => {
    await page
      .locator('li', { hasText: BUN_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();
    await page
      .locator('li', { hasText: FILLING_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(page.locator('.constructor-element__text')).toContainText([
      `${BUN_NAME} (верх)`,
      FILLING_NAME,
      `${BUN_NAME} (низ)`
    ]);
  });

  test.describe('модальное окно ингредиента', () => {
    test('открывается по клику на ингредиент и показывает данные именно этого ингредиента', async ({
      page
    }) => {
      await page.getByText(SAUCE_NAME, { exact: true }).click();

      await expect(
        page.getByRole('heading', { name: 'Детали ингредиента' })
      ).toBeVisible();
      await expect(page.locator('#modals h3.text_type_main-medium')).toHaveText(
        SAUCE_NAME
      );
    });

    test('закрывается по клику на крестик', async ({ page }) => {
      await page.getByText(FILLING_NAME, { exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Детали ингредиента' })
      ).toBeVisible();

      await page.locator('#modals button').click();

      await expect(page.locator('#modals > div')).toHaveCount(0);
    });

    test('закрывается по клику на оверлей', async ({ page }) => {
      await page.getByText(BUN_NAME, { exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Детали ингредиента' })
      ).toBeVisible();

      await page
        .locator('#modals > div')
        .nth(1)
        .click({ position: { x: 5, y: 5 } });

      await expect(page.locator('#modals > div')).toHaveCount(0);
    });
  });

  test('создаёт заказ: собирает бургер, оформляет заказ и проверяет модалку с номером заказа', async ({
    page
  }) => {
    await page
      .locator('li', { hasText: BUN_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();
    await page
      .locator('li', { hasText: FILLING_NAME })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(page.getByText('идентификатор заказа')).toBeVisible();
    await expect(
      page.locator('#modals').getByText(String(ORDER_NUMBER))
    ).toBeVisible();

    await expect(page.locator('.constructor-element__text')).toHaveCount(0);
    await expect(page.getByText('Выберите булки').first()).toBeVisible();

    await page.locator('#modals button').click();
    await expect(page.locator('#modals > div')).toHaveCount(0);
  });
});
