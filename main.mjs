// JSON Cleanup Sprint: one program, perfect output.
// Hand-written 2026-12-18. Node 22 standard library only.
// Reads a JSON array of objects (stdin, or /input/<id>.in files),
// keeps the FIRST record for each id, sorts survivors by ascending
// numeric id (negatives numerically, never lexicographically),
// preserves every field untouched, writes the JSON array out.
// Empty arrays and duplicate ids carrying different data are the
// two cases the brief calls out; both are handled by the Map,
// which only ever stores the first sighting of an id.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function cleanup(text) {
  const records = JSON.parse(text);
  const firstById = new Map();
  for (const record of records) {
    if (!firstById.has(record.id)) firstById.set(record.id, record);
  }
  const survivors = [...firstById.values()];
  survivors.sort((a, b) => a.id - b.id);
  return JSON.stringify(survivors);
}

function runFiles() {
  const inputDir = '/input';
  if (!existsSync(inputDir)) return false;
  const names = readdirSync(inputDir).filter((n) => n.endsWith('.in')).sort();
  if (names.length === 0) return false;
  mkdirSync('/output', { recursive: true });
  for (const name of names) {
    const text = readFileSync(join(inputDir, name), 'utf8');
    writeFileSync(join('/output', name.replace(/\.in$/, '.out')), cleanup(text) + '\n');
  }
  return true;
}

if (!runFiles()) {
  let text = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => { text += chunk; });
  process.stdin.on('end', () => {
    process.stdout.write(cleanup(text.trim() === '' ? '[]' : text) + '\n');
  });
}
