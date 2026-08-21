import type { Config } from "@react-router/dev/config";
import { vercelPreset } from "@vercel/react-router/vite";

export default {
  // Config options...
  // Server-side render by default, to enable SPA mode set this to `false`
  ssr: true,
  // Let Vercel create functions for SSR and action routes such as /api/analyze.
  presets: process.env.VERCEL ? [vercelPreset()] : [],
  async buildEnd({ buildManifest }) {
    // Build completed
  },
} satisfies Config;
