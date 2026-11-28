// Extract AI Radar content arrays from index.html into Sheet-ready rows.
// Run: node extract-data.js  (writes data-extract/*.json)
const fs = require('fs');
const path = require('path');
const s = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

function extractVar(name) {
  const idx = s.indexOf('var ' + name + ' =');
  if (idx < 0) throw new Error('var ' + name + ' not found');
  let i = s.indexOf('[', idx);
  let depth = 0; const start = i;
  for (; i < s.length; i++) {
    if (s[i] === '[') depth++;
    else if (s[i] === ']') { depth--; if (depth === 0) break; }
  }
  return s.slice(start, i + 1);
}

// PH is a helper var defined in the page (Product Hunt base URL).
const PH = 'https://www.producthunt.com';
const get = (name) => eval(extractVar(name));

const MODELS = get('MODELS');
const TOOLS = get('TOOLS');
const APPS = get('APPS');
const OFFERS = get('OFFERS');
const PICKS = get('PICKS');
const LOG = get('LOG');

// bench-data JSON block
const benchMatch = s.match(/<script type="application\/json" id="bench-data">([\s\S]*?)<\/script>/);
if (!benchMatch) throw new Error('bench-data block not found');
const BENCH = JSON.parse(benchMatch[1]);

const out = path.join(__dirname, 'data-extract');
fs.mkdirSync(out, { recursive: true });

// Models: Name | Company | Description | Price | Scores (score|label; ...) | Best For | Tags
const models = [['Name', 'Company', 'Description', 'Price', 'Scores', 'Best For', 'Tags']];
for (const m of MODELS) {
  const scores = (m[4] || []).map(p => p[0] + '|' + p[1]).join('; ');
  models.push([m[0], m[1], m[2], m[3], scores, m[5], m[6] || '']);
}

// Tools: Name | Domain | Category | Pricing | Description | Tags | Company
const tools = [['Name', 'Domain', 'Category', 'Pricing', 'Description', 'Tags', 'Company']];
for (const t of TOOLS) tools.push([t[0], t[1], t[2], t[3], t[4], t[5] || '', t[6] || '']);

// Apps: Name | Company | Day | Note | Category | Description | Pricing | URL
const apps = [['Name', 'Company', 'Day', 'Note', 'Category', 'Description', 'Pricing', 'URL']];
for (const a of APPS) apps.push([a[0], a[1], String(a[2]), a[3] || '', a[4], a[5], a[6] || '', a[7] || '']);

// Offers: ID | Title | Audience | Description | Steps (one per line) | Link
const offers = [['ID', 'Title', 'Audience', 'Description', 'Steps', 'Link']];
for (const o of OFFERS) offers.push([String(o[0]), o[1], o[2], o[3], (o[4] || []).join('\n'), o[5] || '']);

// Picks: Category | Model
const picks = [['Category', 'Model']];
for (const p of PICKS) picks.push([p[0], p[1]]);

// Log: Date | Company | Title | Description | Tags | Link
const log = [['Date', 'Company', 'Title', 'Description', 'Tags', 'Link']];
for (const l of LOG) log.push([l[0], l[1], l[2], l[3], l[4] || '', l[5] || '']);

// Benchmarks: Source | Source Label | Meta | Chart Title | Unit | Tall | Model | Score
const bench = [['Source', 'Source Label', 'Meta', 'Chart Title', 'Unit', 'Tall', 'Model', 'Score']];
for (const src of BENCH) {
  for (const ch of src.charts || []) {
    for (const row of ch.rows || []) {
      bench.push([src.id, src.label, src.meta || '', ch.title || '', ch.unit || '', ch.tall ? 'yes' : '', String(row[0]), String(row[1])]);
    }
  }
}

const files = { models, tools, apps, offers, picks, log, bench };
for (const [k, v] of Object.entries(files)) {
  fs.writeFileSync(path.join(out, k + '.json'), JSON.stringify(v));
  console.log(k + ':', v.length - 1, 'rows');
}
console.log('Wrote to', out);
