import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

// Flatten nested plain objects with '.' keys, arrays stay compact
// JSON, null/missing become empty cells. Columns sorted with JS
// default string order; RFC 4180 quoting where needed.

function flatten(obj, prefix, row, cols) {
  for (const k of Object.keys(obj)) {
    const key = prefix ? prefix + '.' + k : k;
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flatten(v, key, row, cols);
    } else {
      cols.add(key);
      // Numbers/booleans in JSON.stringify form (1e+21, true, ...).
      row[key] = v === null ? '' : typeof v === 'string' ? v
        : JSON.stringify(v);
    }
  }
}

function cell(s) {
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function solve(text) {
  const data = JSON.parse(text);
  const cols = new Set();
  const rows = data.map(obj => {
    const row = {};
    flatten(obj, '', row, cols);
    return row;
  });
  const names = [...cols].sort();
  const lines = [names.map(cell).join(',')];
  for (const row of rows) {
    lines.push(names.map(n => cell(row[n] ?? '')).join(','));
  }
  return lines.join('\n');
}

let files = [];
try { files = readdirSync('/input').filter(f => f.endsWith('.in')); } catch {}
if (files.length) {
  const result = solve(readFileSync('/input/' + files[0], 'utf8'));
  mkdirSync('/output', { recursive: true });
  writeFileSync('/output/' + files[0].slice(0, -3) + '.out', result);
} else {
  console.log(solve(readFileSync(0, 'utf8')));
}
