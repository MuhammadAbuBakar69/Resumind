import { reactRouter } from "@react-router/dev/vite";
import netlifyReactRouter from "@netlify/vite-plugin-react-router";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [
      tailwindcss(),
      reactRouter(),
      tsconfigPaths(),
      // Netlify converts the SSR build into a serverless function during its builds.
      process.env.NETLIFY ? netlifyReactRouter() : undefined,
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
    },
    server: {
      watch: {
        ignored: ['**/.env', '**/.env.*'],
      },
    },
    define: {
      'process.env.NVIDIA_API_KEY': JSON.stringify(env.NVIDIA_API_KEY),
      'process.env.NVIDIA_MODEL': JSON.stringify(env.NVIDIA_MODEL),
      'process.env.api_key': JSON.stringify(env.api_key),
    },
  };
});
