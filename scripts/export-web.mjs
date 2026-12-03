// Exports the web build to dist/ ready for static hosts. Metro puts library assets (the
// SQLite wasm, the fonts) under assets/node_modules/, and hosts like Netlify skip any folder
// named node_modules when deploying, so the app could not open its database. This moves them
// to assets/vendor/ and rewrites the references.
import { execSync } from 'node:child_process';
import {
  existsSync,
  readFileSync,
  readdirSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { extname, join, resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'dist');
execSync(`npx expo export --platform web --output-dir "${out}"`, { stdio: 'inherit' });

const from = join(out, 'assets', 'node_modules');
if (existsSync(from)) renameSync(from, join(out, 'assets', 'vendor'));

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (['.js', '.html', '.json', '.css'].includes(extname(path))) yield path;
  }
}

let rewritten = 0;
for (const file of files(out)) {
  const text = readFileSync(file, 'utf8');
  const next = text.replaceAll('/assets/node_modules/', '/assets/vendor/');
  if (next !== text) {
    writeFileSync(file, next);
    rewritten += 1;
  }
}
console.log(`Moved assets/node_modules to assets/vendor (${rewritten} files rewritten).`);

// Home screen install (iPhone "Adicionar à Tela de Início", Android "Instalar app"): the
// icon, the manifest and the language, which the default page template does not have.
// Published under a sub-path (GitHub Pages), the links start with it: see app.config.js.
const base = (process.env.WEB_BASE_URL ?? '').replace(/\/$/, '');
const index = join(out, 'index.html');
const head = [
  `<link rel="apple-touch-icon" href="${base}/apple-touch-icon.png"/>`,
  `<link rel="manifest" href="${base}/manifest.webmanifest"/>`,
  '<meta name="theme-color" content="#0A0B0C"/>',
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-title" content="Aquar.io"/>',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>',
].join('');
const page = readFileSync(index, 'utf8');
if (!page.includes('rel="manifest"')) {
  writeFileSync(
    index,
    page.replace('<html lang="en">', '<html lang="pt-BR">').replace('</head>', `${head}</head>`),
  );
  console.log('Added the home screen icon and manifest to index.html.');
}

// Static hosts without rewrites (GitHub Pages): any other address opens the app too, and the
// folders starting with "_" (the app's code in _expo/) are served as they are.
writeFileSync(join(out, '404.html'), readFileSync(index, 'utf8'));
writeFileSync(join(out, '.nojekyll'), '');
console.log('Added 404.html and .nojekyll for static hosts.');
