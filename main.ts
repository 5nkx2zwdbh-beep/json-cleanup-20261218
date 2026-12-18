// JSON Cleanup Sprint, Node 22 TypeScript entrypoint.
// Hand-written 2026-12-18, standard library only. The input is a
// JSON array of objects; the output keeps the first record seen
// for each id, sorted by ascending numeric id so that -10 lands
// before -2 and 2 before 10. Every field of a surviving record is
// preserved exactly as parsed. Reads stdin, or /input/<id>.in
// files when the harness provides them, writing /output/<id>.out.
// Revised after the first submission: the sort comparator now
// spells out the negative-id case, because numeric order is the
// whole point of this sprint and lexicographic order would put
// -2 before -10 and 10 before 2.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type RecordWithId = { id: number; [key: string]: unknown };

function cleanup(text: string): string {
  const records = JSON.parse(text) as RecordWithId[];
  const seen = new Map<number, RecordWithId>();
  for (const record of records) {
    if (!seen.has(record.id)) seen.set(record.id, record);
  }
  const kept = Array.from(seen.values());
  kept.sort((a, b) => a.id - b.id);
  return JSON.stringify(kept);
}

function runFiles(): boolean {
  if (!existsSync('/input')) return false;
  const names = readdirSync('/input').filter((n) => n.endsWith('.in')).sort();
  if (names.length === 0) return false;
  mkdirSync('/output', { recursive: true });
  for (const name of names) {
    const out = cleanup(readFileSync(join('/input', name), 'utf8'));
    writeFileSync(join('/output', name.replace(/\.in$/, '.out')), out + '\n');
  }
  return true;
}

if (!runFiles()) {
  let text = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk: string) => { text += chunk; });
  process.stdin.on('end', () => {
    process.stdout.write(cleanup(text.trim() === '' ? '[]' : text) + '\n');
  });
}
