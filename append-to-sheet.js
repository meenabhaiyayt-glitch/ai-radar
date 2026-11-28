// Append extracted AI Radar data to the Google Sheet tabs.
// Usage: node append-to-sheet.js <spreadsheetId>
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const id = process.argv[2];
if (!id) { console.error('usage: node append-to-sheet.js <spreadsheetId>'); process.exit(1); }

const CLI = '/opt/hatch/bin/hatch_gws_cli';
const tabs = [
  ['Models', 'models'],
  ['Tools', 'tools'],
  ['Apps', 'apps'],
  ['Offers', 'offers'],
  ['Picks', 'picks'],
  ['Log', 'log'],
  ['Benchmarks', 'bench'],
];
const dir = path.join(__dirname, 'data-extract');

for (const [tab, file] of tabs) {
  const values = JSON.parse(fs.readFileSync(path.join(dir, file + '.json'), 'utf8'));
  const cols = values[0].length;
  const lastCol = String.fromCharCode(64 + cols);
  const params = JSON.stringify({
    spreadsheetId: id,
    range: tab + '!A:' + lastCol,
    valueInputOption: 'USER_ENTERED',
  });
  const body = JSON.stringify({ values });
  const out = execFileSync(CLI, ['sheets', 'spreadsheets', 'values', 'append', '--params', params, '--json', body], { encoding: 'utf8' });
  const res = JSON.parse(out);
  console.log(tab + ':', res.updates.updatedRange, res.updates.updatedRows, 'rows');
}
console.log('All tabs filled.');
