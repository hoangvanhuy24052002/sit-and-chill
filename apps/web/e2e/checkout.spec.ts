import { expect, test } from '@playwright/test';

test.describe('customer checkout → staff board → live status', () => {
  test('orders a customized iced coffee and follows it to Ready', async ({ page, browser }) => {
    // Menu → customize
    await page.goto('/menu');
    await expect(page.getByTestId('uber-eats-button').first()).toHaveAttribute('data-state', 'coming-soon');
    await page.getByTestId('menu-item-ca-phe-sua-da').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Cà Phê Sữa Đá' })).toBeVisible();
    await page.getByRole('radio', { name: /Large/ }).check();
    await page.getByRole('radio', { name: /^50%/ }).check();
    await page.getByRole('radio', { name: /Oat milk/ }).check();
    // 5.75 + 1.00 + 0.75
    await expect(page.getByTestId('add-to-cart')).toContainText('$7.50');
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByText('Added to your cart')).toBeVisible();

    // Add a PST-taxable soda
    await page.goto('/menu/soda-chanh');
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByText('Added to your cart')).toBeVisible();

    // Cart: server quote with GST on everything and PST only on the soda
    await page.goto('/cart');
    await expect(page.getByTestId('tax-GST')).toContainText('$0.62'); // 5% of 12.45 = 0.6225
    await expect(page.getByTestId('tax-PST')).toContainText('$0.35'); // 7% of 4.95 = 0.3465
    await expect(page.getByTestId('total')).toContainText('$13.42');
    await page.getByTestId('go-to-checkout').click();

    // Checkout as guest
    await page.getByLabel('Name for the order').fill('Linh E2E');
    await page.getByLabel('Email (for your receipt)').fill('linh.e2e@example.com');
    const marketing = page.getByRole('checkbox', { name: /SIT&Chill news/ });
    await expect(marketing).not.toBeChecked(); // CASL: never pre-checked
    await page.getByTestId('continue-to-payment').click();
    await page.getByTestId('mock-pay').click();

    // Confirmation with a big pickup number
    await expect(page).toHaveURL(/\/order\/[0-9a-f-]+\?t=/);
    const number = (await page.getByTestId('pickup-number').textContent())?.trim() ?? '';
    expect(number).toMatch(/^[A-Z]-\d{3}$/);
    await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'received');

    // Staff moves it along on the board (separate browser context)
    const staffContext = await browser.newContext({ locale: 'en-CA' });
    const staff = await staffContext.newPage();
    await staff.goto('/account?next=/staff');
    await staff.getByLabel('Email').fill('staff@sitchill.test');
    await staff.getByLabel('Password').fill('ChillStaff123!');
    await staff.getByTestId('auth-submit').click();
    await expect(staff).toHaveURL(/\/staff$/);
    const card = staff.getByTestId(`board-order-${number}`);
    await card.getByRole('button', { name: 'Start preparing' }).click();
    await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'preparing');
    await staff.getByTestId(`board-order-${number}`).getByRole('button', { name: 'Mark ready' }).click();

    // Customer sees Ready live (Realtime broadcast, with polling as backup)
    await expect(page.getByTestId('order-status')).toHaveAttribute('data-status', 'ready');
    await expect(page.getByText('Your order is ready')).toBeVisible();
    await staffContext.close();
  });

  test('switches language to French and Vietnamese', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('language-switcher').selectOption('fr');
    await expect(page.getByRole('link', { name: 'Commander pour emporter' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await page.getByTestId('language-switcher').selectOption('vi');
    await expect(page.getByRole('link', { name: 'Đặt món mang đi' })).toBeVisible();
  });
});
