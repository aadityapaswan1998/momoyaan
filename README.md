# Momoyaan

A responsive momo restaurant website built with React and Vite.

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

After deployment, point your domain to GitHub Pages at your registrar, wait for the DNS records to resolve, and then add the domain in Settings → Pages. Do not publish a custom-domain CNAME before you control the domain DNS.

## Notes

Menu prices, address, opening hours, and phone number are sample content in `src/App.jsx`; update them before launch. The reservation and checkout forms are front-end demos and do not send data to a restaurant or payment service.
# Steam & Fold

A responsive momo restaurant website built with React and Vite.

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

After deployment, add your domain in the hosting provider's domain settings, then add the DNS records shown by that provider at your domain registrar. DNS records depend on the host and domain; no domain has been configured in this project yet.

## Notes

Menu prices, address, opening hours, and phone number are sample content in `src/App.jsx`; update them before launch. The reservation and checkout forms are front-end demos and do not send data to a restaurant or payment service.
