# Car Payment Tracker (AMD, Armenian UI, Neon + Vercel)

## Folder Contents
- `package.json`
- `api/payments.js`
- `api/settings.js`
- `public/index.html`
- `schema.sql`

## Deploy Steps
1. Run `schema.sql` in your Neon SQL Editor and copy the pooled `DATABASE_URL`.
2. Push this folder to GitHub.
3. Import into Vercel and add `DATABASE_URL` (and optionally `APP_PIN`) in Environment Variables.
4. Deploy and open the URL on your mother's phone.
