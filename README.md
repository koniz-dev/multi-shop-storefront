# Multi-shop Storefront

The customer storefront of a multi-shop commerce platform. Each shop has its own address at `/s/<slug>`. The dashboard, API and database are in [multi-shop-admin](https://github.com/koniz-dev/multi-shop-admin).

**Live:** [Sample storefront](https://ecommerce-store-rho-seven.vercel.app/s/rattan-house) (Stripe test mode, no real payments)

![Storefront home page](https://raw.githubusercontent.com/koniz-dev/multi-shop-admin/HEAD/docs/images/storefront.webp)

| Product | Cart |
|---|---|
| ![Product page](https://raw.githubusercontent.com/koniz-dev/multi-shop-admin/HEAD/docs/images/product.webp) | ![Cart with a discount code and shipping](https://raw.githubusercontent.com/koniz-dev/multi-shop-admin/HEAD/docs/images/cart.webp) |

- Browse by category, filter by size, color and stock, and search without accents.
- See discounts and shipping in the cart before paying with Stripe Checkout.
- Follow an order from a private link, without an account.
- Vietnamese and English, on phones and desktops.

The [feature documents and acceptance tests](https://github.com/koniz-dev/multi-shop-admin/blob/HEAD/docs/uat/README.md) (in Vietnamese) cover both apps.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, next-intl and Zustand.

Both apps are part of [multi-shop-platform](https://github.com/koniz-dev/multi-shop-platform).

## Run it

Start the Admin app first, set the variables below in `.env`, then:

```bash
npm install
npm run dev
```

## Runtime storefront configuration

Publish a shop in Admin under **Online store** to make it available at `/s/<slug>`. The storefront looks up the shop when handling the request.

| Server environment variable | Purpose |
| --- | --- |
| `STOREFRONT_API_URL` | Shared Admin API base, such as `https://admin.example.com/api`, for slug routes |
| `STOREFRONT_LEGACY_API_URL` | Optional per-deployment Admin URL ending in `/api/<storeId>` for `/`, `/product/…`, `/category/…` and `/cart`. Falls back to the existing `NEXT_PUBLIC_API_URL` |
| `DEFAULT_BILLBOARD_ID` | Optional homepage banner for the legacy storefront. Slug routes use the banner selected in Admin |
| `LEGACY_CART_STORE_ID` | Optional original store ID to attribute old carts when `NEXT_PUBLIC_API_URL` is missing or has changed. Set it only when the previous shop for this origin is known |

The Admin deployment needs `STOREFRONT_APP_URL` for slug checkout return URLs. Deploy the Admin slug endpoint before enabling slug routes. Keep the existing `FRONTEND_STORE_URL` on the Admin deployment that handles legacy checkout. Carts are stored per shop ID and browser origin. Existing carts are copied only when their original shop is known.

Deploy the matching Admin checkout and webhook before enabling payment-status confirmation. The storefront retries a failed session request with the same checkout attempt key and clears the matching cart after the Admin verifies payment.

During the staging pilot, a shop marked for the legacy route redirects its slug pages to its configured legacy storefront. Existing Stripe returns under the slug still resolve checkout status for that shop. Keep the deployment that serves these callback routes running during rollback. [Staging pilot runbook](https://github.com/koniz-dev/multi-shop-admin/blob/HEAD/docs/staging-shop-pilot.md)

The browser tests for both apps are in the Admin repo, under [e2e](https://github.com/koniz-dev/multi-shop-admin/tree/HEAD/e2e).
