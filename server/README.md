# GreenCart checkout and inventory

## Configuration

Use a transaction-capable MongoDB deployment such as a replica set or Atlas. The server appends `/greencart` to `MONGODB_URI`. A standalone MongoDB server cannot run checkout transactions.

Keep the existing authentication, Cloudinary and Stripe credentials in the server environment. The following settings apply to checkout.

- `STORE_CURRENCY` accepts `USD` (default) or `INR`. It controls catalog display, quotes and Stripe. Choose the currency that matches your stored prices. Changing the code does not convert existing prices.
- `CLIENT_ORIGIN` adds a frontend origin for CORS and Stripe redirects. Use the full origin without a trailing slash. The existing localhost and deployed origins remain enabled.
- `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` should belong to the same Stripe environment. Point the signed webhook at `POST /stripe` and subscribe to `checkout.session.completed` and `checkout.session.expired`. The existing `payment_intent.succeeded` event is also supported during migration.

Deploy the server and client together. The API computes the 2% example tax once per order and returns a price revision. Both checkout methods recalculate the quote before committing. The pricing rule is a project assumption and should be reviewed before commercial use.

## Existing products and orders

1. Open **Seller → Product List**. Enter pack size, unit, available packs and the alert threshold for each uncounted product. Brand is optional. Older records keep their availability flag until counted. They have no quantitative stock protection while uncounted.
2. Enter available packs excluding units already held for payment. Cash orders deduct stock immediately. Online checkout moves stock into a hold for a 31-minute Stripe session. Confirmed payment consumes the hold. Cancellation or verified expiration restores it. Catalog refreshes check up to five overdue holds against Stripe if events are missed.
3. Open **Seller → Orders** to confirm actual deliveries. For cash orders this also confirms collection. Only delivered, paid orders count toward best sellers and allow reviews. Each buyer may edit one review per product. The homepage shows featured items until an available product has qualifying sales.
4. New orders retain their original product and price details. Historical orders keep the stored total. Missing historical line prices are left blank. Do not infer past payment or delivery from the existence of a legacy order.

## Verification

Run `npm test` from the server directory for pricing tests. The integration test requires a local replica set. For example, run `TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test` with a replica set at that port. The test uses a disposable database with a random name and deletes only that database. It signs synthetic Stripe events locally and makes no live charges.

Run `npm run lint` and `npm run build` from the client directory.
