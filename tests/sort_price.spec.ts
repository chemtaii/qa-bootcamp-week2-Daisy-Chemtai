import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/homepage';

const isAscending = (prices: number[]) =>
    prices.every((price, i) => i === 0 || prices[i - 1] <= price);

test('C3 Sort by price', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    // Default order before sorting
    await expect(home.productPrices.first()).toBeVisible();
    const pricesBefore = await home.getProductPrices();

    await home.sortBy('Price (Low - High)');

    // Retries until the prices are in ascending order (no fixed wait)
        await expect.poll(async () => isAscending(await home.getProductPrices())).toBe(true);

    const pricesAfter = await home.getProductPrices();
    expect(pricesAfter.length).toBeGreaterThan(0);   // fails if no prices were found
    expect(pricesAfter).not.toEqual(pricesBefore);   // proves the sort actually changed the order
});