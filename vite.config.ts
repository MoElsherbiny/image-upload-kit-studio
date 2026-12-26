import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { imageUploadKitServerPlugin } from './server/apiPlugin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const kit = JSON.parse(fs.readFileSync(path.join(__dirname, 'node_modules/img-upload-kit/package.json'), 'utf8'));

export default defineConfig({
  define: { __KIT_VERSION__: JSON.stringify(kit.version) },
  plugins: [react(), tailwindcss(), imageUploadKitServerPlugin()],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: { port: 5173, host: '127.0.0.1' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/img-upload-kit/')) return 'kit';
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/motion/') || id.includes('/framer-motion/')) return 'motion';
          if (id.includes('/lucide-react/') || id.includes('/blurhash/')) return 'kit';
          if (id.includes('/shiki/') || id.includes('/@shikijs/')) return 'shiki';
          return 'vendor';
        },
      },
    },
  },
});
