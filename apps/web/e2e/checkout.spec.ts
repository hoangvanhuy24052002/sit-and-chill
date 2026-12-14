import { expect, test, type Page } from '@playwright/test';

/** Option chips hide the native radio under the label, so tap the chip like a user would. */
async function pick(page: Page, name: RegExp) {
  const radio = page.getByRole('radio', { name });
  await page.locator('label', { has: radio }).click();
  await expect(radio).toBeChecked();
}

test.describe('customer checkout → staff board → live status', () => {
  test('orders a customized iced coffee and follows it to Ready', async ({ page, browser }) => {
    // Menu → customize
    await page.goto('/menu');
    await expect(page.getByTestId('uber-eats-button').first()).toHaveAttribute('data-state', 'coming-soon');
    await page.getByTestId('menu-item-ca-phe-sua-da').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Iced Coffee with Condensed Milk' })).toBeVisible();
    await expect(page.getByText('Cà Phê Sữa Đá', { exact: true }).first()).toBeVisible();
    await pick(page, /Large/);
    await pick(page, /^50%/);
    await pick(page, /Oat milk/);
    // 5.75 regular → 6.75 large, + 0.75 oat milk
    await expect(page.getByTestId('add-to-cart')).toContainText('$7.50');
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByText('Added to your cart')).toBeVisible();

    // Quick add a GST+PST soda straight from the menu (Categories → Soda, then +)
    await page.goto('/menu');
    await page.getByTestId('categories-button').click();
    await page.getByTestId('category-tab-soda').click();
    await page.getByTestId('quick-add-soda-chanh').click();
    await expect(page.getByTestId('cart-bar')).toContainText('$12.50');

    // Cart: server quote with GST on everything and PST only on the soda
    await page.goto('/cart');
    await expect(page.getByTestId('tax-GST')).toContainText('$0.63'); // 5% of 12.50 = 0.625
    await expect(page.getByTestId('tax-PST')).toContainText('$0.35'); // 7% of 5.00 (soda only)
    await expect(page.getByTestId('total')).toContainText('$13.48');
    await page.getByTestId('go-to-checkout').click();

    // Checkout as guest
    await page.getByLabel('Name for the order').fill('Linh E2E');
    await page.getByLabel('Email (for your receipt)').fill('linh.e2e@example.com');
    const marketing = page.getByRole('checkbox', { name: /Sit&Chill news/ });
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
    await expect(page.getByTestId('order-headline')).toContainText('It’s ready! Come grab it');
    await staffContext.close();
  });

  test('switches language to French and Vietnamese', async ({ page }) => {
    await page.goto('/');
    // On phones the language switcher lives behind the header menu button.
    const switcher = page.locator('[data-testid="language-switcher"]:visible');
    const openMenu = async () => {
      if ((await switcher.count()) === 0) await page.getByTestId('header-menu-button').click();
    };
    await openMenu();
    await switcher.getByRole('button', { name: 'Français' }).click();
    await expect(page.getByTestId('hero-order-now')).toHaveText(/Commander/);
    await expect(page.getByRole('link', { name: 'Commander', exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await openMenu();
    await switcher.getByRole('button', { name: 'Tiếng Việt' }).click();
    await expect(page.getByRole('link', { name: 'Đặt ngay', exact: true })).toBeVisible();
  });
});
