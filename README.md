# MujahidAgro — Pure & Essentials

Production-ready React (Vite) + Tailwind CSS v3 e-commerce storefront for **MujahidAgro**.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Deploy to GitHub Pages (Automatic)

This repository includes `.github/workflows/deploy.yml` configured for automatic GitHub Pages publishing:

1. Create a new repository on GitHub (e.g., `mujahid-agro`).
2. Push this folder to the `main` branch.
3. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Every push to `main` automatically builds and publishes the live website at `https://<your-username>.github.io/<repo-name>/`.

## Hidden Admin Portal

Access the store admin dashboard via:
- URL hash: `#admin` (e.g., `https://<your-site>/#admin`)
- Keyboard shortcut: `Ctrl + Shift + A`
- Mobile/Desktop gesture: Tap the footer copyright line 5 times
