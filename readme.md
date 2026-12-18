# CART3R TOP-UP V2 — Demo storefront

## Included
- Mobile-responsive black + neon-red game top-up storefront
- Mobile Legends Diamonds, Free Fire Diamonds and PUBG Mobile UC sample packages
- Search, game filters, cart and order form
- ABA KHQR payment-interface preview (NOT a valid QR)
- Local demo order history and admin dashboard
- CSV export of local demo orders

## Run on Android
1. Download and extract `CART3R_GAME_TOPUP_V2.zip`.
2. Open the extracted folder in Acode or another code editor.
3. Open `index.html` and use Preview / Open in browser.
4. Add a package to cart, enter a sample Player ID and create a demo order.
5. Open Admin to inspect demo orders and export CSV.

You can also open `index.html` directly in a desktop browser.

## Important limitations
This is a frontend-only demonstration. It does not:
- generate a real ABA KHQR payment request;
- accept or verify payments;
- deliver diamonds or UC;
- securely authenticate administrators;
- store orders on a server.

The package prices are placeholders for layout testing, not verified current prices or an offer to sell game credits.

## Secure production architecture
Before accepting real orders/payments, build a backend with:
- server-side authentication and role-based authorization for admin routes;
- server-side product catalogue and price validation (never trust browser prices);
- database-backed orders with unique IDs and audit logs;
- an authorized ABA payment integration obtained directly from ABA;
- payment verification using authenticated server-to-server callbacks/webhooks;
- fulfillment only after verified payment and through authorized game top-up channels;
- HTTPS, input validation, rate limiting, CSRF protection where applicable, secure session cookies, secrets stored in environment variables, and backups.

Never put ABA merchant secrets, API keys, admin passwords, or private credentials in HTML/JavaScript. The current admin panel is intentionally a local demo and must not be deployed as a real admin system.

## Files
- `index.html` — page structure
- `styles.css` — responsive black + neon red theme
- `app.js` — sample catalogue, cart, demo checkout, local order history/admin
