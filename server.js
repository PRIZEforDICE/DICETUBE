import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const distIndex = path.join(distDir, 'index.html');
const distServer = path.join(distDir, 'server.mjs');
const serverTs = path.join(__dirname, 'server.ts');

async function boot() {
  if (!fs.existsSync(distIndex)) {
    console.log('dist/index.html not found — building frontend with Vite...');
    const { build } = await import('vite');
    await build();
  }

  if (!fs.existsSync(distServer)) {
    console.log('dist/server.mjs not found — compiling server.ts...');
    const { build } = await import('esbuild');
    await build({
      entryPoints: [serverTs],
      bundle: true,
      platform: 'node',
      format: 'esm',
      packages: 'external',
      outfile: distServer,
    });
  }

  await import(pathToFileURL(distServer).href);
}

boot().catch((err) => {
  console.error('Fatal startup error in server.js:', err);
  process.exit(1);
});
