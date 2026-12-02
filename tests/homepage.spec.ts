import { test, expect } from '@playwright/test';

test('Homepage displays correct title', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Practice Software Testing - Toolshop - v5.0');
});