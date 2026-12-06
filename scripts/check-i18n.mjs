// Verifica que cada t('texto') literal del código tenga su fila en src/i18n/es_ES.csv.
// Uso: npm run i18n:check  (Node 22.18+ para importar el parser .ts directamente)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { parseCsv } from '../src/i18n/parseCsv.ts';

// Autochequeo del parser
assert.deepEqual(parseCsv('# comentario\n"a, b","c ""d"""\n\nx,y'), [['a, b', 'c "d"'], ['x', 'y']]);

const srcDir = new URL('../src', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const keys = new Set(parseCsv(readFileSync(join(srcDir, 'i18n/es_ES.csv'), 'utf8')).map(([source]) => source));

const files = [];
const walk = (dir) => readdirSync(dir).forEach((name) => {
  const full = join(dir, name);
  if (statSync(full).isDirectory()) walk(full);
  else if (/\.tsx?$/.test(name)) files.push(full);
});
walk(srcDir);

const callRe = /\bt\(\s*(['"])((?:\\.|(?!\1).)*)\1/g;
const missing = new Set();
for (const file of files) {
  for (const [, , raw] of readFileSync(file, 'utf8').matchAll(callRe)) {
    const text = raw.replace(/\\(.)/g, '$1');
    if (!keys.has(text)) missing.add(text);
  }
}

if (missing.size) {
  console.error(`Faltan ${missing.size} traducciones en src/i18n/es_ES.csv:`);
  missing.forEach((m) => console.error(`  "${m.replace(/"/g, '""')}",""`));
  process.exit(1);
}
console.log(`i18n OK: ${keys.size} traducciones, ninguna faltante.`);
