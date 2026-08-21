# Deployment

This application uses React Router server-side rendering and server actions. It must be deployed as a React Router application, not as a static Vite site.

## Vercel

1. Import the repository from GitHub with the project root set to this repository.
2. Leave the build command as `npm run build` and do not set an output directory manually.
3. In Project Settings -> Environment Variables, add `NVIDIA_API_KEY` and `NVIDIA_MODEL` for Production, Preview, and Development as appropriate.
4. Redeploy the latest Git commit.

The Vercel preset in `react-router.config.ts` creates functions for SSR and the `/api/*` routes.

## Netlify

1. Import the repository from GitHub with the base directory left empty.
2. Do not override the settings in `netlify.toml`. It builds with `npm run build` and publishes `build/client`.
3. In Site configuration -> Environment variables, add `NVIDIA_API_KEY` and `NVIDIA_MODEL`.
4. Redeploy the latest Git commit.

The Netlify adapter creates the serverless function that serves page routes and `/api/*` actions. Publishing the repository root or `build/server` causes Netlify's generic 404 page.

## Environment variables

`NVIDIA_API_KEY` is server-only. Never commit it to `.env.example`, GitHub, or client-side code.

`VITE_RAPIDAPI_KEY` is exposed to every browser by Vite. Only set it if the provider permits public browser use. For a production SaaS, proxy job searches through a server route before using a paid or secret RapidAPI key.
