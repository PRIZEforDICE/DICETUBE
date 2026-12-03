import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const distIndex = path.join(distDir, 'index.html');
const distServer = path.join(distDir, 'server.mjs');
const serverTs = path.join(__dirname, 'server.ts');

async function ensureBuilt() {
  if (!fs.existsSync(distIndex)) {
    console.log('dist/index.html not found — building frontend with Vite...');
    const { build } = await import('vite');
    await build();
  }

  const needsServerBuild =
    !fs.existsSync(distServer) ||
    (fs.existsSync(serverTs) &&
      fs.statSync(serverTs).mtimeMs > fs.statSync(distServer).mtimeMs);

  if (needsServerBuild) {
    console.log('Compiling server.ts -> dist/server.mjs...');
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
}

await ensureBuilt();
await import(pathToFileURL(distServer).href);
