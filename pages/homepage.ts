import { type Page, type Locator } from '@playwright/test';

export class HomePage {

    readonly search: Locator;
    readonly searchButton: Locator;
    readonly productNames: Locator;
    readonly sortDropdown: Locator;
    readonly productPrices: Locator;

    constructor (readonly page: Page) {
        this.search = page.getByPlaceholder('Search');
        this.searchButton = page.getByRole('button', {name: 'Search'});
        this.productNames = page.locator('[data-test="product-name"]');
        this.sortDropdown = page.getByRole('combobox');
        this.productPrices = page.locator('[data-test="product-price"]');
    }

    async goto() {
        await this.page.goto('/');
    }

    async searchProduct(productName: string) {
        const searchResponse = this.page.waitForResponse(
            (response) => response.url().includes('/products/search') && response.ok()
        );
        await this.search.fill(productName);
        await this.searchButton.click();
        await searchResponse;
    }

    async getProductNames(): Promise<string[]> {
        await this.productNames.first().waitFor();
        return this.productNames.allTextContents();
    }

    async sortBy(option: string) {
        await this.sortDropdown.selectOption({ label: option });
    }

    async getProductPrices(): Promise<number[]> {
        const texts = await this.productPrices.allTextContents();
        return texts.map((text) => parseFloat(text.replace(/[^0-9.]/g, '')));
    }
};