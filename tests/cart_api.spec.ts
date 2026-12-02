import { test, expect } from '@playwright/test';

test('Creates cart and adds product successfully', async ({ request }) => {
    let cartID: string | undefined;

    try {
        const cartResponse = await request.post('https://api.practicesoftwaretesting.com/carts', {
            headers: { Accept: 'application/json' },
            data: {}
        });

        expect(cartResponse.status()).toBe(201);

        const cartBody = await cartResponse.json();
        cartID = cartBody.id;

        expect(cartID).toBeTruthy();

        // Fetch products from the API
        const productsResponse = await request.get('https://api.practicesoftwaretesting.com/products', {
            headers: { Accept: 'application/json' }
        });

        expect(productsResponse.status()).toBe(200);

        const productsBody = await productsResponse.json();
        const productID = productsBody.data[0].id;

        expect(productID).toBeTruthy();

        // Add product to cart
        const addProductResponse = await request.post(
            `https://api.practicesoftwaretesting.com/carts/${cartID}`,
            {
                headers: { Accept: 'application/json' },
                data: {
                    product_id: productID,
                    quantity: 1
                }
            }
        );

        expect(addProductResponse.status()).toBe(200);

        const addProductBody = await addProductResponse.json();
        expect(addProductBody.result).toBe('item added or updated');

        // Verify the cart contains the product
        const getCartResponse = await request.get(
            `https://api.practicesoftwaretesting.com/carts/${cartID}`,
            {
                headers: { Accept: 'application/json' }
            }
        );

        expect(getCartResponse.status()).toBe(200);

        const getCartBody = await getCartResponse.json();

        expect(getCartBody.cart_items).toHaveLength(1);
        expect(getCartBody.cart_items[0].product.id).toBe(productID);
        expect(getCartBody.cart_items[0].quantity).toBe(1);

    } finally {
        // Delete the cart after the test
        if (cartID) {
            const deleteCartResponse = await request.delete(
                `https://api.practicesoftwaretesting.com/carts/${cartID}`,
                {
                    headers: { Accept: 'application/json' }
                }
            );

            expect(deleteCartResponse.status()).toBe(204);
        }
    }
});

test('Returns 404 to a non-existent cart ID', async ({ request }) => {
    const cartResponse = await request.get(
        'https://api.practicesoftwaretesting.com/carts/781892'
    );

    expect(cartResponse.status()).toBe(404);
});