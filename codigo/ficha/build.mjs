// Monta a pasta "public": copia o app, as bibliotecas de PDF e dá uma versão ao cache offline.
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

rmSync('public', { recursive: true, force: true });
mkdirSync('public/lib', { recursive: true });
cpSync('src', 'public', { recursive: true });
cpSync('node_modules/jspdf/dist/jspdf.umd.min.js', 'public/lib/jspdf.js');
// extensão .js: garante o tipo certo em qualquer servidor
cpSync('node_modules/pdfjs-dist/legacy/build/pdf.min.mjs', 'public/lib/pdf.js');
cpSync('node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs', 'public/lib/pdf.worker.js');

const arquivos = readdirSync('public', { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && d.name !== 'sw.js')
  .map((d) => `${d.parentPath}/${d.name}`.replaceAll('\\', '/').replace(/^public\//, ''))
  .sort();
const hash = createHash('sha256');
for (const a of arquivos) hash.update(readFileSync(`public/${a}`));
const sw = readFileSync('src/sw.js', 'utf8')
  .replace('__VERSAO__', hash.digest('hex').slice(0, 12))
  .replace('__ARQUIVOS__', JSON.stringify(['./', ...arquivos.filter((a) => a !== 'index.html')]));
writeFileSync('public/sw.js', sw);
console.log('Pronto:', arquivos.length, 'arquivos');
