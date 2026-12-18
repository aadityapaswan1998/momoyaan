# Momoyaan

A responsive momo restaurant website built with React and Vite.

## Install as an app

Momoyaan is an installable Progressive Web App for desktop and mobile devices. Use the **Install app** button or your browser's install option on desktop and Android. On iPhone or iPad, open the site in Safari, tap **Share**, then choose **Add to Home Screen**.

The app shell and brand assets are cached for offline use. Remote food photography and the linked PDFs require an internet connection.

## Run locally

```bash
npm install
npm run dev
```

For local order storage and admin access, copy `.env.example` to `.env.local` and set the Supabase project URL and public anon/publishable key. Never put a Supabase service-role key in the website or GitHub Actions secrets used by the frontend.

Open the local URL printed by Vite (usually `http://localhost:5173`). The public website is at `/`; the admin dashboard is at `/admin.html`. Create a production build with `npm run build` and preview it with `npm run preview`.

## Supabase setup

1. Create a Supabase project and run `supabase/migrations/20261217000000_admin_orders.sql` in the Supabase SQL Editor (or apply it with the Supabase CLI).
   Then apply `supabase/migrations/20261218000000_order_payment.sql`, `supabase/migrations/20261218010000_product_availability.sql`, and `supabase/migrations/20261218020000_availability_switch.sql` in timestamp order.
2. In Supabase Authentication, invite the administrator email or create its Auth user. Disable public sign-ups.
3. Add that user's UUID to the administrator allowlist in the SQL Editor:

  ```sql
  insert into public.admin_users (user_id)
  select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
  ```

4. In **Authentication → URL Configuration**, set the Site URL to your deployed site and allow its admin redirect path. For this GitHub Pages deployment, add `https://aadityapaswan1998.github.io/momoyaan/**` to Redirect URLs.
5. Copy the project URL and anon/publishable key into `.env.local` using `.env.example` as a guide. These are public client settings; **never use the service-role key**.
6. In GitHub repository settings, add Actions secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with those same public values. Add the same variables to Netlify if deploying there.
7. Configure custom SMTP in Supabase **Authentication → SMTP Settings**. Update the **Magic link or OTP** and **Reset password** email templates to include `{{ .Token }}` so the one-time codes appear in the emails.
8. Open `/admin.html` and sign in with the code sent to the administrator email. **Forgot password?** sends a recovery code; verify it before setting a new password. In **Products & availability**, turn a product on (green) to allow orders or off (red) to mark it out of stock. New products start unavailable.

The public checkout stores customer name, phone, delivery address, item/price snapshots, and checks each product's admin-controlled availability in a database transaction. Products and prices are read from Supabase. No piece-count inventory is tracked or decremented. Each product requires a 50-piece multiple and the combined order minimum is 200 pieces. Customers pay the delivery partner separately. Admin access is protected by Supabase Auth and row-level security.

## Deploy

### GitHub Pages

Push this project to a GitHub repository on the `main` branch. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**. The workflow at `.github/workflows/deploy.yml` will build and publish the site on every push to `main`.

### Netlify

Import the repository in Netlify. It reads `netlify.toml` automatically; the build command is `npm run build` and the publish directory is `dist`.

### Custom domain

After deployment, point your domain to GitHub Pages at your registrar, wait for the DNS records to resolve, and then add the domain in **Settings → Pages**. Do not publish a custom-domain CNAME before you control the domain's DNS.

## Notes

The public menu's sample data is in `src/data/menuItems.js`; with Supabase configured, the database is the live source of products and prices. Shared business contact details and PDF links are in `src/siteConfig.js`. Reusable public UI components live in `src/components/`. The supply and price-list PDFs are served from `public/`.
