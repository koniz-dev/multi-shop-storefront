This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Runtime storefront configuration

Publish a shop in Admin under **Store settings → Storefront** to make it available at `/s/<slug>`. The storefront looks up the shop when handling the request.

| Server environment variable | Purpose |
| --- | --- |
| `STOREFRONT_API_URL` | Shared Admin API base, such as `https://admin.example.com/api`, for slug routes |
| `STOREFRONT_LEGACY_API_URL` | Optional per-deployment Admin URL ending in `/api/<storeId>` for `/`, `/product/…`, `/category/…` and `/cart`. Falls back to the existing `NEXT_PUBLIC_API_URL` |
| `DEFAULT_BILLBOARD_ID` | Optional homepage banner for the legacy storefront. Slug routes use the banner selected in Admin |
| `LEGACY_CART_STORE_ID` | Optional original store ID to attribute old carts when `NEXT_PUBLIC_API_URL` is missing or has changed. Set it only when the previous shop for this origin is known |

The Admin deployment needs `STOREFRONT_APP_URL` for slug checkout return URLs. Deploy the Admin slug endpoint before enabling slug routes. Keep the existing `FRONTEND_STORE_URL` on the Admin deployment that handles legacy checkout. Carts are stored per shop ID and browser origin. Existing carts are copied only when their original shop is known.

Deploy the matching Admin checkout and webhook before enabling payment-status confirmation. The storefront retries a failed session request with the same checkout attempt key and clears the matching cart after the Admin verifies payment.

During the staging pilot, a shop marked for the legacy route redirects its slug pages to its configured legacy storefront. Existing Stripe returns under the slug still resolve checkout status for that shop. Keep the deployment that serves these callback routes running during rollback. [Staging pilot runbook](https://github.com/koniz-dev/ecommerce-admin/blob/HEAD/docs/staging-shop-pilot.md)

The browser tests for both apps are in the Admin repo, under [e2e](https://github.com/koniz-dev/ecommerce-admin/tree/HEAD/e2e).

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
