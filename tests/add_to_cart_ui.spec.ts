import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/homepage';

const PRODUCT = 'Combination Pliers';
const QUANTITY = 2;

test('Adding two Combination Pliers shows quantity 2 and the right total in the cart', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();

  // Pick the product by its exact name, not .first() on a partial match
  await page.getByRole('heading', { name: PRODUCT, exact: true, level: 5 }).click();
  await expect(page.getByRole('heading', { name: PRODUCT, level: 1 })).toBeVisible();

  // Read the unit price from the product page instead of hard-coding the total
  const priceText = await page.locator('[data-test="unit-price"]').innerText();
  const unitPrice = parseFloat(priceText.replace(/[^0-9.]/g, ''));
  expect(unitPrice, 'unit price should be a number above 0').toBeGreaterThan(0);
  const expectedTotal = `$${(unitPrice * QUANTITY).toFixed(2)}`;

  await page.getByRole('spinbutton', { name: 'Quantity' }).fill(String(QUANTITY));
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // Wait for the add to finish before opening the cart (replaces the agent's fixed wait)
  await expect(page.getByText(/Product added to shopping cart/)).toBeVisible();

  await page.getByRole('link', { name: 'cart' }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  const productRow = page.getByRole('row').filter({ hasText: PRODUCT });
  await expect(productRow.getByText(PRODUCT, { exact: true })).toBeVisible();
  await expect(productRow.getByRole('spinbutton', { name: `Quantity for ${PRODUCT}` })).toHaveValue(String(QUANTITY));
  await expect(productRow.getByText(expectedTotal, { exact: true })).toBeVisible();
});