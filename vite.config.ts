import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function prefixPublicImages(): Plugin {
  let base = '/';

  return {
    name: 'prefix-public-images',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml(html) {
      if (base === '/') return html;
      return html.replace(/(['"`(])\/images\//g, `$1${base}images/`);
    },
    transform(code, id) {
      if (base === '/') return null;
      const cleanId = id.split('?')[0];
      if (/[\\/]node_modules[\\/]/.test(cleanId)) return null;
      if (!/\.(tsx?|jsx?|mjs|css|json)$/.test(cleanId)) return null;
      if (!code.includes('/images/')) return null;

      const updated = code.replace(/(['"`(])\/images\//g, `$1${base}images/`);
      if (updated === code) return null;
      return { code: updated, map: null };
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss(), prefixPublicImages()],
  base: command === 'build' ? '/projeto-gogarage/' : '/',
}));