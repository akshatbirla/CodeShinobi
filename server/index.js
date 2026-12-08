import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiApp, getLanUrls } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3050);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = createApiApp(PORT);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: {
        middlewareMode: true,
        host: true,
        watch: {
          ignored: ['**/data/**', '**/public/images/avatars/**', '**/GYM/**'],
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  CodeShinobi (Java + DSA) running on:`);
    console.log(`  - Laptop: http://localhost:${PORT}`);
    for (const url of getLanUrls(PORT)) {
      console.log(`  - Phone (same Wi-Fi): ${url}`);
    }
    console.log('');
  });
}

startServer();
