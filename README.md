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

Open the local URL printed by Vite (usually `http://localhost:5173`). Create a production build with `npm run build` and preview it with `npm run preview`.

## Deploy

### GitHub Pages

Push this project to a GitHub repository on the `main` branch. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**. The workflow at `.github/workflows/deploy.yml` will build and publish the site on every push to `main`.

### Netlify

Import the repository in Netlify. It reads `netlify.toml` automatically; the build command is `npm run build` and the publish directory is `dist`.

### Custom domain

After deployment, point your domain to GitHub Pages at your registrar, wait for the DNS records to resolve, and then add the domain in **Settings → Pages**. Do not publish a custom-domain CNAME before you control the domain's DNS.

## Notes

Wholesale menu entries and prices are maintained in `src/data/menuItems.js`; shared business contact details and PDF links are in `src/siteConfig.js`. Reusable React UI components live in `src/components/`. The supply and price-list PDFs are served from `public/`. The cart checkout remains a front-end demo; orders should be confirmed by phone or WhatsApp.
