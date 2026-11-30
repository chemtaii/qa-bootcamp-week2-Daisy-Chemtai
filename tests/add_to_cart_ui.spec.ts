import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/homepage';

test('Adding two Combination Pliers shows quantity 2 and total $28.30 in the cart', async ({ page }) => {
  const home = new HomePage(page);
  await home.goto();

  await page.getByRole('link', { name: /Combination Pliers/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Combination Pliers', level: 1 })).toBeVisible();

  await page.getByRole('spinbutton', { name: 'Quantity' }).fill('2');
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // Wait for the add to finish before opening the cart (replaces the agent's fixed wait)
  await expect(page.getByText(/Product added to shopping cart/)).toBeVisible();

  await page.getByRole('link', { name: 'cart' }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  const productRow = page.getByRole('row').filter({ hasText: 'Combination Pliers' });
  await expect(productRow.getByText('Combination Pliers', { exact: true })).toBeVisible();
  await expect(productRow.getByRole('spinbutton', { name: 'Quantity for Combination Pliers' })).toHaveValue('2');
  await expect(productRow.getByText('$28.30', { exact: true })).toBeVisible();
});