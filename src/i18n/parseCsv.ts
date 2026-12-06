/**
 * CSV de traducciones (formato Magento): una fila por texto, "original en inglés","traducción".
 * Comillas dobles escapadas como "". Líneas vacías o que empiezan con # se ignoran.
 * shortcut: no soporta saltos de línea dentro de un campo; ampliar si algún texto los necesita.
 */
export function parseCsv(content: string): [string, string][] {
  const rows: [string, string][] = [];
  for (const line of content.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [source, translation] = parseLine(line);
    if (source && translation !== undefined) rows.push([source, translation]);
  }
  return rows;
}

function parseLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (c === '"') quoted = false;
      else current += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { cells.push(current); current = ''; }
    else current += c;
  }
  cells.push(current);
  return cells;
}
