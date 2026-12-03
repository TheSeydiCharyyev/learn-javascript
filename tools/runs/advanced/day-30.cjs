// Course 3, day 30, in Chrome: numbers and dates by the specification (Number::toString and the shortest string, other
// radices, toFixed, toPrecision and toExponential on the exact value, three roundings of one number, Number and BigInt
// objects, what Math leaves to the browser, Math.sumPrecise, the time value, a date from its parts, local time, strings
// and dates) and the locale sensitive functions of ECMA-402 (chapter 20, case by language, the cost of a call and the
// annexes); the cards. Every block of the lecture runs as main.js of a folder on http://127.0.0.1 — the index.html of
// the lecture of day 22 (the lecture sends the student there, as before). Output is awaited up to the number of lines of
// the result-box. The context is Ashgabat time, Russian; some experiments repeat in other browsers and another zone.
//   node tools/runs/advanced/day-30.cjs            every block: output; checks below
//   node tools/runs/advanced/day-30.cjs --quiet    only the checks
// The sources of the day are ECMA-262 2026, chapter 21 (tools/.cache/ecma262-2026.html), and ECMA-402 2026, chapter 20
// and annexes A–C (tools/.cache/ecma402-2026.html); links go to https://tc39.es/ecma262/2026/#… and …/ecma402/2026/#….
// Checks: a result-box after a block equals its output; the cheatsheet runs without output; the experiments behind the
// text, on exact arithmetic with BigInt — String(x) is the shortest string that reads back and the nearest one (radix 10,
// 2, 4, 8, 16, 32), every other radix has numbers Chrome prints wrong, no radix but 10 has an exponent, the shortest
// strings of 4/9 and 0.652; toFixed, toPrecision and toExponential by the exact value (30 000 numbers), ties of toFixed
// away from zero, when String and toPrecision use an exponent; Math.round (50 000 numbers), toLocaleString reads the
// decimal string of Number::toString (20 000), sqrt is the nearest Number (20 000), sumPrecise is the nearest Number to the
// exact sum and the order does not matter (2000 lists), what it takes and what an empty sum is; Date.UTC is MakeDay,
// MakeTime, MakeDate and TimeClip of the text (30 000 sets), its edge, numbers never throw, TimeClip cuts the fraction;
// which strings of a date read back (toISOString over the whole range, toUTCString from year 100, toString in Ashgabat
// from 1924); the shortcuts of chapter 20 print what their formatters print, the separator of an array is a comma (56
// languages, 7 browsers), the constructors of Intl take the second language and TransformCase only the first, the
// languages with their own case rules (all of the BMP, 80 languages), an invalid date never reads its locale; skipped and
// repeated local time in another zone; the cost of toLocaleString in a loop (only ratios, three times); the error table
// holds the messages of Chrome; the numbers and words of the three schemes; every English quote of the lecture («…») is
// in chapter 21 of ECMA-262, chapter 20 and the annexes of ECMA-402, the 10 MDN pages, the output of Chrome or the code of
// the lecture, and the quotes it gives to MDN stand in their places and on their own page; the texts of both
// specifications and of MDN it retells; every step and section number it names; the days it points to say what it says;
// the reference table holds all 38 rows of the day's plan (20 of ECMA-262, 18 of ECMA-402) with their marks and titles,
// every anchor exists in its specification and every link whose text starts with a number names the section of that
// number; the footer. The notes: each of their 3 blocks prints what the comments of its console.log lines say; homework
// 1 — five outputs to predict; 2 — five errors with the texts of Chrome and their steps; 3 — the reference money(x)
// against toFixed(2); 4 — the reference titleCase(text, lang) in three languages and with ["xx", "tr"]; their English
// quotes (three of the specifications and two of MDN in their places), what they retell, the 12 rows of their tables, the
// steps and numbers those rows name, and the footer. The tasks: the 3 blocks to predict print what EXPECT says; every
// line of the 6 examples holds with the reference solutions (SOLUTIONS, an awaited check) and every wrong solution of WRONG
// fails at least one line of its example; the experiments of the criteria — real ties, n of the written form, the order
// of hypot, 31 February, the 45 powers of two that toPrecision writes with one digit more than String, the 31st lost
// month by month, the year 48 of the constructor, «-0» and || 0, the cost of localeCompare, the Turkish I, makeDay against
// Date.UTC on 20 000 sets and at both edges, toLocaleString("ru") read back for 2000 dates, the repeated 23:30 of 1981 and
// the year 50; their quote of 21.4.1.28 in its place, the conditions and criteria, the minutes, the link and the footer.
// MDN is read from tools/.cache/mdn-day-30 — the 10 pages the lecture quotes or retells, at one commit of mdn/content
// (01.12.2026, the hash is in its file COMMIT); the plan of the day has no MDN pages. To get the pages again:
// https://raw.githubusercontent.com/mdn/content/<COMMIT>/files/en-us/web/javascript/<path>/index.md
// Playwright comes from NODE_PATH, see the header of tools/check-day.sh.
const { chromium } = require('playwright');
const builtSite = require('../../lib/site.cjs'); // the built site (site/out) — stage 4 of the move to Next.js
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '../../..');
const MDN_DIR = path.join(ROOT, 'tools/.cache/mdn-day-30');
const DAY = path.join(ROOT, 'advanced/day-30');
const DAY22 = path.join(ROOT, 'advanced/day-22');
const SPEC262 = path.join(ROOT, 'tools/.cache/ecma262-2026.html');
const SPEC402 = path.join(ROOT, 'tools/.cache/ecma402-2026.html');
const ORIGIN = 'http://127.0.0.1:5594';
const quiet = process.argv.includes('--quiet');
// a block of the tasks without an example: its output by "tasks #index" (js blocks of the page); the tasks ask to predict
// these (Chrome, Russian context, Ashgabat)
const EXPECT = {
  'tasks #0': ['0.30000000000000004 0.69999999999999995559 0.00000123 1.1805916207174113e+21', '1 2 -1 -0 1.3 1.4 1.5'],
  'tasks #1': ['-Infinity 0 5 Infinity 1 -0', '1 0 -0 0 TypeError TypeError'],
  'tasks #2': ['2026-02-01 2027-01-01 2028-02-29 2027-03-01 1900-01-01 0100-01-01', '2 3 1 31 -300'],
};
// reference solutions of the tasks: every "expression;   // value" line of an example must give the comment; the check is
// awaited, so a line may await too
const SOLUTIONS = {
  sigDigits: `function sigDigits(x) {
  for (let p = 1; p <= 100; p++) if (Number(x.toPrecision(p)) === x) return p;
}`,
  addMonths: `function addMonths(date, n) {
  const r = new Date(date);
  r.setDate(1);
  r.setMonth(r.getMonth() + n);
  const end = new Date(r);
  end.setMonth(end.getMonth() + 1, 0);
  r.setDate(Math.min(date.getDate(), end.getDate()));
  return r;
}`,
  total: `const formats = new Map();
function total(values, lang) {
  if (!formats.has(lang)) formats.set(lang, new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }));
  return formats.get(lang).format(Math.sumPrecise(values.map(Number)) + 0);
}`,
  sortNames: `function sortNames(names, lang) {
  const c = new Intl.Collator(lang, { numeric: true });
  return names.toSorted(c.compare);
}`,
  makeDay: `function makeDay(year, month, date) {
  if (![year, month, date].every(Number.isFinite)) return NaN;
  const y = Math.trunc(year), m = Math.trunc(month), dt = Math.trunc(date);
  const ym = y + Math.floor(m / 12), mn = ((m % 12) + 12) % 12;
  const leap = (ym % 4 === 0 && ym % 100 !== 0) || ym % 400 === 0;
  const before = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][mn] + (leap && mn > 1 ? 1 : 0);
  const first = 365 * (ym - 1970) + Math.floor((ym - 1969) / 4) - Math.floor((ym - 1901) / 100) + Math.floor((ym - 1601) / 400) + before;
  if (Math.abs(first) > 1e8) return NaN;
  return first + dt - 1 + 0;
}`,
  parseRu: String.raw`function parseRu(text) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4}), (\d{2}):(\d{2}):(\d{2})$/.exec(text);
  if (!m) return new Date(NaN);
  const [d, mo, y, h, mi, s] = m.slice(1).map(Number);
  const r = new Date(2000, 0, 1, h, mi, s);
  r.setFullYear(y, mo - 1, d);
  const same = r.getFullYear() === y && r.getMonth() === mo - 1 && r.getDate() === d && r.getHours() === h && r.getMinutes() === mi && r.getSeconds() === s;
  return same ? r : new Date(NaN);
}`,
};
// wrong solutions: [the function, what is wrong, a piece of the reference solution, what stands there instead]; each must
// fail at least one line of the example
const WRONG = [
  ['sigDigits', 'p from 0', 'let p = 1', 'let p = 0'],
  ['sigDigits', 'the strings are compared', 'Number(x.toPrecision(p)) === x', 'x.toPrecision(p) === String(x)'],
  ['sigDigits', 'toFixed instead of toPrecision', 'x.toPrecision(p)', 'x.toFixed(p)'],
  ['sigDigits', 'one digit less', 'return p;', 'return p - 1;'],
  ['sigDigits', 'stops at 16', 'p <= 100', 'p <= 16'],
  ['sigDigits', 'parseInt', 'Number(x.toPrecision(p))', 'parseInt(x.toPrecision(p))'],
  ['addMonths', 'no last day', 'r.setDate(Math.min(date.getDate(), end.getDate()));', 'r.setDate(date.getDate());'],
  ['addMonths', 'the month is changed on the old day', '  r.setDate(1);\n', ''],
  ['addMonths', 'the date itself is changed', 'const r = new Date(date);', 'const r = date;'],
  ['addMonths', 'the constructor with the year', 'const r = new Date(date);\n  r.setDate(1);\n  r.setMonth(r.getMonth() + n);', 'const r = new Date(date.getFullYear(), date.getMonth() + n, 1, date.getHours(), date.getMinutes());'],
  ['addMonths', 'the time is lost', 'const r = new Date(date);', 'const r = new Date(date.toDateString());'],
  ['addMonths', 'the end of the old month', 'end.setMonth(end.getMonth() + 1, 0);', 'end.setMonth(date.getMonth() + 1, 0);'],
  ['addMonths', 'never more than 28', 'Math.min(date.getDate(), end.getDate())', 'Math.min(date.getDate(), 28)'],
  ['total', 'reduce instead of sumPrecise', 'Math.sumPrecise(values.map(Number))', 'values.map(Number).reduce((a, b) => a + b, 0)'],
  ['total', 'the -0 is kept', ' + 0);', ');'],
  ['total', '|| 0 instead of + 0', ' + 0);', ' || 0);'],
  ['total', 'the strings are not converted', 'values.map(Number)', 'values'],
  ['total', 'parseFloat', 'values.map(Number)', 'values.map((v) => parseFloat(v))'],
  ['total', 'toFixed(2)', 'formats.get(lang).format(Math.sumPrecise(values.map(Number)) + 0)', '(Math.sumPrecise(values.map(Number)) + 0).toFixed(2)'],
  ['total', 'three digits after the point', '{ maximumFractionDigits: 2 }', '{}'],
  ['total', 'one formatter for every language', 'if (!formats.has(lang))', 'if (!formats.size)'],
  ['sortNames', 'no numeric', '{ numeric: true }', '{}'],
  ['sortNames', 'sort changes the array', 'names.toSorted(', 'names.sort('],
  ['sortNames', 'the language is not passed', 'new Intl.Collator(lang,', 'new Intl.Collator(undefined,'],
  ['sortNames', 'the order of code units', 'names.toSorted(c.compare)', 'names.toSorted()'],
  ['sortNames', 'base sensitivity', '{ numeric: true }', '{ numeric: true, sensitivity: "base" }'],
  ['makeDay', 'no check of finiteness', '  if (![year, month, date].every(Number.isFinite)) return NaN;\n', ''],
  ['makeDay', 'the month is cut, not floored', 'Math.floor(m / 12)', 'Math.trunc(m / 12)'],
  ['makeDay', 'a negative index of the month', '((m % 12) + 12) % 12', 'm % 12'],
  ['makeDay', 'no check of the range', '  if (Math.abs(first) > 1e8) return NaN;\n', ''],
  ['makeDay', 'the range of the result', 'if (Math.abs(first) > 1e8) return NaN;\n  return first + dt - 1 + 0;', 'const r = first + dt - 1 + 0;\n  return Math.abs(r) > 1e8 ? NaN : r;'],
  ['makeDay', 'the date is rounded', 'dt = Math.trunc(date)', 'dt = Math.round(date)'],
  ['makeDay', 'no leap day', '(leap && mn > 1 ? 1 : 0)', '0'],
  ['makeDay', 'Date.UTC inside', 'if (Math.abs(first) > 1e8) return NaN;\n  return first + dt - 1 + 0;', 'return Date.UTC(year, month, date) / 864e5;'],
  ['parseRu', 'Date.parse', '  const m = /^', '  return new Date(Date.parse(text));\n  const m = /^'],
  ['parseRu', 'the parts are not checked', 'return same ? r : new Date(NaN);', 'return r;'],
  ['parseRu', 'the constructor with the year', 'const r = new Date(2000, 0, 1, h, mi, s);\n  r.setFullYear(y, mo - 1, d);', 'const r = new Date(y, mo - 1, d, h, mi, s);'],
  ['parseRu', 'the hours are not checked', ' && r.getHours() === h', ''],
  ['parseRu', 'the month from 1', 'r.setFullYear(y, mo - 1, d);', 'r.setFullYear(y, mo, d);'],
  ['parseRu', 'UTC instead of local time', 'const r = new Date(2000, 0, 1, h, mi, s);\n  r.setFullYear(y, mo - 1, d);', 'const r = new Date(Date.UTC(2000, 0, 1, h, mi, s));\n  r.setUTCFullYear(y, mo - 1, d);'],
  ['parseRu', 'a day of one digit', '(\\d{2})\\.(\\d{2})\\.', '(\\d{1,2})\\.(\\d{2})\\.'],
];
const checkable = (code, wrong) => {
  const sol = { ...SOLUTIONS, ...wrong };
  const names = Object.keys(sol).filter((n) => code.includes(`${n}(`));
  const lines = code.split('\n').map((line) => {
    const m = line.match(/^(\s*)(?!const |let )(\S.*?);\s*\/\/\s*(.+?)(?:\s+—.*)?$/);
    return m ? `${m[1]}await __check(${JSON.stringify(m[2])}, async () => (${m[2]}), ${JSON.stringify(m[3])});` : line;
  });
  return `async function __check(text, fn, want) {
  let got; try { got = JSON.stringify(await fn()); } catch (e) { got = "THROW " + e.name; }
  const exp = JSON.stringify((0, eval)("(" + want + ")"));
  console.log((got === exp ? "EX-OK " : "EX-BAD ") + text + " = " + got + (got === exp ? "" : ", comment: " + want));
}
${names.map((n) => sol[n]).join('\n')}
${lines.join('\n')}`;
};

const LF = String.fromCharCode(10);
const q = (s) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);
const inner = (p) => (p.type === 'string' ? q(p.value) : p.type === 'function' ? 'ƒ' : p.value);
const show = (a) => {
  if (a.type === 'string') return a.value;
  if (a.type === 'undefined') return 'undefined';
  if (a.subtype === 'null') return 'null';
  if (a.subtype === 'array') return `(${a.description.match(/\d+/)[0]}) [${a.preview.properties.map(inner).join(', ')}]`;
  if (a.type === 'object' && a.subtype !== 'error' && a.preview) return `{${a.preview.properties.map((p) => `${p.name}: ${inner(p)}`).join(', ')}}`;
  return String(a.value ?? a.unserializableValue ?? a.description);
};

// a folder of files on ORIGIN (index.html must be there); console lines and uncaught errors in order. A fresh context
// each time, Russian (or the locale given), Ashgabat time (or the zone given).
async function runFolder(b, files, { lines = 0, ms = 15000, settle = 150, locale = 'ru-RU', tz = 'Asia/Ashgabat' } = {}) {
  const ctx = await b.newContext({ timezoneId: tz, locale });
  await ctx.route(`${ORIGIN}/**`, (route) => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1)) || 'index.html';
    if (!(name in files)) return route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
    const type = name.endsWith('.js') ? 'text/javascript' : name.endsWith('.html') ? 'text/html' : 'text/plain';
    return route.fulfill({ contentType: `${type}; charset=utf-8`, body: files[name] });
  });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const out = [];
  cdp.on('Runtime.consoleAPICalled', (e) => out.push(e.args.map(show).join(' ')));
  cdp.on('Runtime.exceptionThrown', (e) => {
    const d = e.exceptionDetails;
    out.push(`Uncaught ${(d.exception?.description ?? d.text).split(LF)[0]}`);
  });
  await cdp.send('Runtime.enable');
  const t0 = Date.now();
  await p.goto(`${ORIGIN}/index.html`);
  while (out.length < lines && Date.now() - t0 < ms) await p.waitForTimeout(20);
  await p.waitForTimeout(settle);
  await ctx.close();
  return out;
}

// one line of docs/coverage/*.csv: a title with a comma is in double quotes
const csvLine = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'));
const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
// flat text; "R. [[Order]]" (a tag between) is written "R.[[Order]]"
const flat = (html) => textOf(html).replace(/\s+/g, ' ').replace(/ ([,.)»])/g, '$1').replace(/([(«]) /g, '$1').replace(/\. \[\[/g, '.[[');
// for comparing quotes: no space before ":" or "(", none around double quotes
const tight = (s) => s.replace(/\s+/g, ' ').replace(/ ([:(])/g, '$1').replace(/\s*"\s*/g, '"');
// the own part of a clause: from its id to the first nested clause
const clause = (spec, id) => {
  const at = spec.indexOf(`id="${id}"`);
  if (at === -1) return '';
  const rest = spec.slice(at);
  const next = rest.slice(10).search(/<emu-(clause|annex)\b/);
  return next === -1 ? rest : rest.slice(0, next + 10);
};
// a whole chapter with its nested clauses: from its id to the id that follows it
const between = (spec, id, endId) => {
  const at = spec.indexOf(`id="${id}"`), end = endId ? spec.indexOf(`id="${endId}"`) : -1;
  return at === -1 ? '' : spec.slice(at, end === -1 ? spec.length : end);
};
const hasAll = (text, words) => words.every((w) => text.includes(w));
// the same without any whitespace on both sides — the spec puts spaces around « », ( ) and . freely
const nows = (s) => s.replace(/\s+/g, '');
const hasNows = (text, words) => words.every((w) => nows(text).includes(nows(w)));
// the numbers of every step whose own text holds the words, as the spec writes them: 1, a, i, 1, a, i, … (the steps of
// the algorithm only: a note may hold another algorithm)
const stepPaths = (html, needle) => {
  const roman = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
  const fmt = (p) => p.map((n, i) => (i % 3 === 0 ? n : i % 3 === 1 ? String.fromCharCode(96 + n) : roman[n - 1])).join('.');
  html = html.replace(/<emu-note\b[\s\S]*?<\/emu-note>/g, '');
  const re = /<(\/?)(ol|li)\b[^>]*>/g;
  let depth = -1;
  const counts = [], cur = [], found = [];
  for (let m = re.exec(html); m; m = re.exec(html)) {
    if (m[2] === 'ol') { if (m[1]) depth--; else { depth++; counts[depth] = 0; } continue; }
    if (m[1] || depth < 0) continue;
    counts[depth]++; cur[depth] = counts[depth]; cur.length = depth + 1;
    const rest = html.slice(re.lastIndex);
    if (flat(rest.slice(0, rest.search(/<ol\b|<\/li>/))).includes(needle)) found.push(fmt(cur));
  }
  return found;
};

// the experiments, run as main.js; String.raw keeps their backslashes
// a Number as an exact fraction, its neighbours, "x is the Number nearest to p / q" (a tie goes to the even one)
const EXACT = String.raw`const exact = (x) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); const b = v.getBigUint64(0), e = Number((b >> 52n) & 0x7ffn), m = b & ((1n << 52n) - 1n); const s = e ? m | (1n << 52n) : m, k = (e || 1) - 1075; return k >= 0 ? [s << BigInt(k), 1n] : [s, 1n << BigInt(-k)]; };
const step = (x, d) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); v.setBigUint64(0, v.getBigUint64(0) + d); return v.getFloat64(0); };
const even = (x) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); return (v.getBigUint64(0) & 1n) === 0n; };
const abs = (n) => (n < 0n ? -n : n);
const nearest = (p, q, x) => { const d = (y) => { const [a, b] = exact(y); return [abs(p * b - a * q), q * b]; }; const me = d(x); return [1n, -1n].every((k) => { const [a, b] = me, [c, e] = d(step(x, k)); return a * e < c * b || (a * e === c * b && even(x)); }); };
`;
const X_NUMBERS = EXACT + String.raw`// digits and exponent of a string in radix r: value = D × r^E, no trailing zeros in D
const parse = (s, r) => { const [i, f = ""] = s.split("."); let D = (i + f).replace(/^0+/, ""), E = -f.length; while (D.length > 1 && D.endsWith("0")) { D = D.slice(0, -1); E++; } let n = 0n; for (const c of D) n = n * BigInt(r) + BigInt(parseInt(c, 36)); return [n, E, D.length]; };
const frac = (n, E, r) => (E >= 0 ? [n * BigInt(r) ** BigInt(E), 1n] : [n, BigInt(r) ** BigInt(-E)]);
const reads = (s, r, x) => { const [n, E] = parse(s, r); return nearest(...frac(n, E, r), x); };
// one digit less, rounded down or up: if either reads as x, the string is not the shortest
const shorter = (s, r, x) => { const [n, E, k] = parse(s, r); if (k < 2) return false; const c0 = n / BigInt(r); return [c0, c0 + 1n].some((c) => nearest(...frac(c, E + 1, r), x)); };
let seed = 30; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const random = () => { const kind = rnd(4); if (kind === 0) return rnd(100000) / 1000; if (kind === 1) return (rnd(30000) + 1) / 7 * 2 ** (rnd(40) - 20); if (kind === 2) return (rnd(30000) + 1) * 10 ** (rnd(40) - 20); const v = new DataView(new ArrayBuffer(8)); v.setUint32(0, ((rnd(32768) << 16) | (rnd(32768) << 1)) & 0x7fefffff); v.setUint32(4, ((rnd(32768) << 17) | rnd(32768)) >>> 0); return v.getFloat64(0); };
let n10 = 0, bad10 = 0;
for (let i = 0; i < 6000; i++) { const x = random(); if (!(x > 0) || !Number.isFinite(x)) continue; n10++; const [m, e] = x.toExponential().split("e"); const s = m.replace(".", ""); const E = Number(e) - s.length + 1; const str = E >= 0 ? s + "0".repeat(E) : (s.length + E > 0 ? s.slice(0, s.length + E) + "." + s.slice(s.length + E) : "0." + "0".repeat(-E - s.length) + s); if (!reads(str, 10, x) || shorter(str, 10, x)) bad10++; }
const by = {};
for (let r = 2; r <= 36; r++) { if (r === 10) continue; let bad = 0, n = 0; for (let i = 0; i < 150; i++) { const x = random(); if (!(x > 0) || !Number.isFinite(x)) continue; const s = x.toString(r); if (s.length > 1200) continue; n++; if (!reads(s, r, x) || shorter(s, r, x)) bad++; } by[r] = [n, bad]; }
const pow2 = [2, 4, 8, 16, 32], others = Object.keys(by).map(Number).filter((r) => !pow2.includes(r));
// the shortest string by the text: k digits after the point, k as small as possible
const shortest = (x, r) => { const [a, b] = exact(x); for (let k = 1; k < 80; k++) { const R = BigInt(r) ** BigInt(k); const c0 = (a * R) / b; for (const c of [c0, c0 + 1n]) if (nearest(c, R, x)) return "0." + c.toString(r).padStart(k, "0").replace(/0+$/, ""); } };
let expo = 0; for (let r = 2; r <= 36; r++) if (r !== 10) for (const x of [1e21, 1e300, 1.5e-10, 5e-324, 1.7976931348623157e308, -1e-7]) if (/e[+-]/.test(x.toString(r))) expo++;
console.log(n10 > 5000, bad10, "|", pow2.map((r) => by[r][1]).join(), pow2.every((r) => by[r][0] > 100), "|", others.filter((r) => by[r][1] > 0).length + "/" + others.length, others.every((r) => by[r][0] > 100), "|", expo, "|", shortest(4 / 9, 3), shortest(0.652, 30), (4 / 9).toString(3) === shortest(4 / 9, 3), (0.652).toString(30) === shortest(0.652, 30));`;
const X_EXACT = String.raw`const exact = (x) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); const b = v.getBigUint64(0), e = Number((b >> 52n) & 0x7ffn), m = b & ((1n << 52n) - 1n); const s = e ? m | (1n << 52n) : m, k = (e || 1) - 1075; return k >= 0 ? [s << BigInt(k), 1n] : [s, 1n << BigInt(-k)]; };
let seed = 30; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const random = () => { const kind = rnd(5); if (kind === 0) return rnd(10000) / 100 + rnd(10) / 1000; if (kind === 1) return (rnd(2000) + 0.5) / 2 ** rnd(6); if (kind === 2) return rnd(30000) * 10 ** (rnd(20) - 10); if (kind === 3) { const v = new DataView(new ArrayBuffer(8)); v.setUint32(0, ((rnd(32768) << 16) | (rnd(32768) << 1)) & 0x7fffffff); v.setUint32(4, ((rnd(32768) << 17) | rnd(32768)) >>> 0); const x = v.getFloat64(0); return Number.isFinite(x) ? x : 1; } return rnd(1000) / 8; };
// the nearest integer to p / q, a tie — up (the larger n of 11.a; the sign is taken off before)
const half = (p, q) => { const f = p / q, r = p % q; return 2n * r >= q ? f + 1n : f; };
const fixed = (x, f) => { if (x >= 1e21) return String(x); const [p, q] = exact(x); let m = String(half(p * 10n ** BigInt(f), q)); if (f) { m = m.padStart(f + 1, "0"); m = m.slice(0, -f) + "." + m.slice(-f); } return m; };
// n and e of toPrecision and toExponential: 10^(p-1) ≤ n < 10^p, n·10^(e-p+1) nearest to x, a tie — the larger n
const digits = (x, p) => { const [a, b] = exact(x); let e = Math.floor(Math.log10(x)); for (let k = 0; k < 6; k++) { const s = p - 1 - e; const n = s >= 0 ? half(a * 10n ** BigInt(s), b) : half(a, b * 10n ** BigInt(-s)); if (n >= 10n ** BigInt(p)) { const n2 = s - 1 >= 0 ? half(a * 10n ** BigInt(s - 1), b) : half(a, b * 10n ** BigInt(1 - s)); return [n2, e + 1]; } if (n >= 10n ** BigInt(p - 1)) return [n, e]; e--; } };
const expo = (x, f) => { if (x === 0) return "0" + (f ? "." + "0".repeat(f) : "") + "e+0"; const [n, e] = digits(x, f + 1); const m = String(n); return m[0] + (f ? "." + m.slice(1) : "") + "e" + (e < 0 ? "-" : "+") + Math.abs(e); };
const prec = (x, p) => { let m, e; if (x === 0) { m = "0".repeat(p); e = 0; } else { const [n, k] = digits(x, p); m = String(n); e = k; } if (e < -6 || e >= p) return m[0] + (p > 1 ? "." + m.slice(1) : "") + "e" + (e < 0 ? "-" : "+") + Math.abs(e); if (e === p - 1) return m; if (e >= 0) return m.slice(0, e + 1) + "." + m.slice(e + 1); return "0." + "0".repeat(-(e + 1)) + m; };
let total = 0, bf = 0, bp = 0, be = 0, expOk = 0, pos = 0;
for (let i = 0; i < 30000; i++) { const x = random(); if (!(x >= 0)) continue; total++; const f = rnd(8), p = rnd(12) + 1; if (x.toFixed(f) !== fixed(x, f)) bf++; if (x.toPrecision(p) !== prec(x, p)) bp++; if (x.toExponential(f) !== expo(x, f)) be++;
  if (x > 0) { pos++; const e = Number(x.toExponential(p - 1).split("e")[1]); if (x.toPrecision(p).includes("e") === (e < -6 || e >= p)) expOk++; } }
let ties = 0, tieBad = 0; for (let j = 1; j <= 8; j++) for (let o = 1; o < 400; o += 2) { const x = o / 2 ** j, f = j - 1; ties++; if (x.toFixed(f) !== fixed(x, f) || (-x).toFixed(f) !== "-" + fixed(x, f)) tieBad++; }
let sn = 0, snBad = 0; for (let i = 0; i < 20000; i++) { const x = random() * (rnd(2) ? 1 : 10 ** (rnd(60) - 30)); if (!(x > 0) || !Number.isFinite(x)) continue; sn++; const n = Number(x.toExponential().split("e")[1]) + 1; if (String(x).includes("e") !== (n < -5 || n > 21)) snBad++; }
console.log(total > 29000, bf, bp, be, "|", expOk === pos, pos > 25000, "|", ties, tieBad, "|", sn > 19000, snBad);`;
const X_ROUND = String.raw`let seed = 5; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
let a = 0, total = 0, halves = 0; for (let i = 0; i < 50000; i++) { const x = (rnd(2) ? -1 : 1) * (rnd(30000) / 2 ** rnd(10)); const f = Math.floor(x), d = x - f; if (d === 0.5) halves++; const want = d < 0.5 ? f : f + 1; total++; if (Math.round(x) !== want) a++; }
// the decimal string of Number::toString, two digits, half away from zero (16.5.16 and NumberFormat)
const nf = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
const dec = (x) => { const [i, f = ""] = String(x).split("."); let n = BigInt(i + f.padEnd(3, "0").slice(0, 3)); n = n / 10n + (n % 10n >= 5n ? 1n : 0n); const s = String(n).padStart(3, "0"); return s.slice(0, -2) + "." + s.slice(-2); };
let differ = 0, n2 = 0, vsFixed = 0; for (let i = 0; i < 20000; i++) { const x = rnd(30000) / 1000 + rnd(3) * 1000; n2++; if (nf.format(x) !== dec(x)) differ++; if (nf.format(x) !== x.toFixed(2)) vsFixed++; }
console.log(total, halves > 1000, a, "|", n2, differ, vsFixed > 500);`;
const X_SUM = EXACT + String.raw`let seed = 23; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
// sqrt: y is the nearest when x lies between the squares of the midpoints to its neighbours
let bad = 0, n = 0; for (let i = 0; i < 20000; i++) { const x = (rnd(30000) + rnd(30000) / 30000) * 2 ** (rnd(60) - 30); if (!x) continue; n++; const y = Math.sqrt(x), [a, b] = exact(x); const mid = (u, w) => { const [p, q] = exact(u), [r, s] = exact(w); return [p * s + r * q, 2n * q * s]; }; const [p, q] = mid(y, step(y, -1n)), [r, s] = mid(y, step(y, 1n)); if (p * p * b > a * q * q || r * r * b < a * s * s) bad++; }
// sumPrecise: the nearest Number to the exact sum (in units of 2^-1074)
const big = (x) => { const [p, q] = exact(Math.abs(x)); const v = (p << 1074n) / q; return x < 0 ? -v : v; };
let wrong = 0, diffReduce = 0, order = 0; for (let k = 0; k < 2000; k++) { const len = rnd(30) + 1, list = Array.from({ length: len }, () => (rnd(2) ? -1 : 1) * rnd(30000) / 1000 * 10 ** (rnd(20) - 10)); const sum = list.reduce((s, x) => s + big(x), 0n); const got = Math.sumPrecise(list); if (got !== list.reduce((s, x) => s + x, 0)) diffReduce++; if (!Object.is(Math.sumPrecise(list.toReversed()), got) || !Object.is(Math.sumPrecise(list.toSorted((a, b) => a - b)), got)) order++;
  if (got === 0) { if (sum !== 0n) wrong++; continue; } const g = big(got), up = big(step(got, 1n)), down = big(step(got, -1n)); if (abs(g - sum) > abs(up - sum) || abs(g - sum) > abs(down - sum)) wrong++; }
const run = (f) => { try { const v = f(); return Object.is(v, -0) ? "-0" : String(v); } catch (e) { return e.name; } };
console.log(n, bad, "|", wrong, diffReduce > 500, order);
console.log([[], [-0], [-0, -0], [0], [-0, 0], [1, -1], [5e-324, -5e-324]].map((l) => run(() => Math.sumPrecise(l))).join(" "), "|", ["2", 2n, null, undefined, {}, true, new Number(2), [1]].map((v) => run(() => Math.sumPrecise([1, v]))).join(), "|", [new Set([1, 2]), new Map([[1, 2]]).keys(), "12", { length: 1, 0: 1 }, 5, null].map((v) => run(() => Math.sumPrecise(v))).join(), "|", Number.isNaN(Math.sumPrecise([]) / 0));`;
const X_DATES = String.raw`// MakeDay, MakeTime, MakeDate, MakeFullYear and TimeClip as the text writes them
const dayFromYear = (y) => 365 * (y - 1970) + Math.floor((y - 1969) / 4) - Math.floor((y - 1901) / 100) + Math.floor((y - 1601) / 400);
const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const I = (x) => { const n = Math.trunc(x); return n === 0 ? 0 : n; };
const makeDay = (year, month, date) => { if (![year, month, date].every(Number.isFinite)) return NaN; const y = I(year), m = I(month), dt = I(date), ym = y + Math.floor(m / 12), mn = ((m % 12) + 12) % 12; if (Math.abs(ym) > 400000) return NaN; const months = [31, leap(ym) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; let d = dayFromYear(ym); for (let i = 0; i < mn; i++) d += months[i]; return d + dt - 1; };
const makeTime = (h, m, s, ms) => ([h, m, s, ms].every(Number.isFinite) ? ((I(h) * 36e5 + I(m) * 6e4) + I(s) * 1000) + I(ms) : NaN);
const full = (y) => { if (Number.isNaN(y)) return NaN; const t = I(y); return t >= 0 && t <= 99 ? 1900 + t : t; };
const clip = (t) => (!Number.isFinite(t) || Math.abs(t) > 8.64e15 ? NaN : I(t));
const utc = (y, m, d, h, mi, s, ms) => clip(makeDay(full(y), m, d) * 864e5 + makeTime(h, mi, s, ms));
let seed = 17; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
let bad = 0, n = 0, nan = 0; for (let i = 0; i < 30000; i++) { const a = [rnd(8) ? rnd(3000) - 200 : (rnd(2) ? 275760 : -271821) + rnd(3) - 1, rnd(60) - 20 + (rnd(4) ? 0 : 0.7), rnd(400) - 100 + (rnd(4) ? 0 : 0.9), rnd(100) - 40, rnd(200) - 90, rnd(200) - 90, rnd(4000) - 2000 + rnd(2) / 2]; n++; const w = utc(...a), g = Date.UTC(...a); if (Number.isNaN(g)) nan++; if (!Object.is(w, g)) bad++; }
const T = (f) => { try { const v = f(); return Number.isNaN(v) ? "NaN" : String(v); } catch (e) { return e.name; } };
console.log(n, bad, nan > 100);
console.log(Date.UTC(275760, 9, -20), Date.UTC(275760, 9, 1), Date.UTC(275760, 8, 13) === 8.64e15, "|", [() => Date.UTC(NaN), () => Date.UTC(2026, Infinity), () => Date.UTC(1e300), () => Date.UTC(2026, 0, 1e20), () => Date.UTC("x"), () => Date.UTC(2026, 0, 1, -1e300)].map(T).join(), "|", T(() => Date.UTC(2026, 1n)));
// TimeClip: the fraction is cut toward zero, the rest is NaN
let cut = 0, cuts = 0, out = 0; for (let i = 0; i < 5000; i++) { const t = (rnd(2) ? 1 : -1) * (rnd(30000) * 3e11 + rnd(30000) + rnd(1000) / 1000); cuts++; if (Math.abs(t) > 8.64e15) out++; if (!Object.is(new Date(t).getTime(), Math.abs(t) > 8.64e15 ? NaN : I(t))) cut++; }
console.log(cuts, cut, out > 100, "|", new Date(8.64e15).getTime(), new Date(8.64e15 + 1).getTime(), new Date(-8.64e15 - 1).getTime());
// strings read back: toISOString over the whole range, toUTCString and toString by year
let iso = 0, k2 = 0; for (let t = -8.64e15; t <= 8.64e15; t += 8.64e15 / 4000 - 1) { k2++; const x = Math.trunc(t); if (Date.parse(new Date(x).toISOString()) !== x) iso++; }
const badYears = { toUTCString: [], toString: [] };
for (let y = -300; y <= 2100; y++) { const d = new Date(0); d.setUTCFullYear(y, 6, 15); for (const k of Object.keys(badYears)) if (Date.parse(d[k]()) !== d.getTime()) badYears[k].push(y); }
const span = (l) => l.length + ":" + l[0] + "…" + l.at(-1) + ":" + (l.at(-1) - l[0] + 1 === l.length);
console.log(k2, iso, "|", span(badYears.toUTCString), span(badYears.toString), "|", Date.parse(new Date(new Date(0).setUTCFullYear(-5)).toUTCString()));`;
const X_LOCALE = String.raw`const langs = Intl.NumberFormat.supportedLocalesOf("af am ar as az be bg bn bs ca cs cy da de el en es et eu fa fi fil fr gl gu he hi hr hu hy id is it ja ka kk km kn ko ky lo lt lv mk ml mn mr ms my nb ne nl or pa pl pt ro ru si sk sl sq sr sv sw ta te th tk tr uk ur uz vi zh zu".split(" "));
const seps = [...new Set(langs.map((l) => { const nf = new Intl.NumberFormat(l); return [1, 2].toLocaleString(l).replace(nf.format(1), "").replace(nf.format(2), ""); }))];
// the shortcuts print what a formatter with the same arguments prints
let bad = 0, cases = 0; const same = (a, b) => { cases++; if (a !== b) bad++; };
for (const x of [0, -0, 1.5, 1234.5, 1e21, NaN, Infinity, -5.25]) for (const l of ["ru", "en", "de", undefined]) for (const o of [undefined, { maximumFractionDigits: 1 }, { style: "percent" }]) same(x.toLocaleString(l, o), new Intl.NumberFormat(l, o).format(x));
for (const l of ["ru", "en", undefined]) { const d = new Date(2026, 11, 1, 9, 5, 7); same(d.toLocaleString(l), new Intl.DateTimeFormat(l, { year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).format(d)); same(d.toLocaleDateString(l), new Intl.DateTimeFormat(l).format(d)); same(d.toLocaleTimeString(l), new Intl.DateTimeFormat(l, { hour: "numeric", minute: "numeric", second: "numeric" }).format(d)); for (const s of ["ä", "z", "a", "Я"]) same("b".localeCompare(s, l), new Intl.Collator(l).compare("b", s)); same((12345678901234567890n).toLocaleString(l), new Intl.NumberFormat(l).format(12345678901234567890n)); }
const ctors = ["Collator", "DateTimeFormat", "DurationFormat", "ListFormat", "NumberFormat", "PluralRules", "RelativeTimeFormat", "Segmenter"].map((c) => new Intl[c](["xx", "tr"]).resolvedOptions().locale);
const inv = [() => new Date(NaN).toLocaleString("bad_tag"), () => new Date(NaN).toLocaleDateString("bad_tag", { timeStyle: "short" }), () => new Date(NaN).toLocaleTimeString("bad_tag", { dateStyle: "short" })].map((f) => { try { return f(); } catch (e) { return e.name; } });
console.log(langs.length, JSON.stringify(seps), cases, bad, "|", [...new Set(ctors)].join(), new Intl.DisplayNames(["xx", "tr"], { type: "region" }).resolvedOptions().locale, "|", "I".toLocaleLowerCase(["xx", "tr"]), "I".toLocaleLowerCase(["tr", "en"]), "|", inv.join("|"));`;
const X_CASE = String.raw`const langs = "af am ar as az be bg bn bs ca cs cy da de el en es et eu fa fi fil fr ga gl gu he hi hr hu hy id is it ja ka kk km kn ko ky lo lt lv mk ml mn mr ms my nb ne nl nn or pa pl ps pt ro ru sd si sk sl sq sr sv sw ta te th tk tr uk ur uz vi zh zu".split(" ");
const own = new Set();
for (let c = 1; c < 0x10000; c++) { if (c >= 0xd800 && c <= 0xdfff) continue; const s = String.fromCharCode(c), U = s.toUpperCase(), D = s.toLowerCase(); for (const l of langs) if (!own.has(l) && (s.toLocaleUpperCase(l) !== U || s.toLocaleLowerCase(l) !== D)) own.add(l); }
console.log(langs.length, [...own].sort().join());`;
// best of five, then the ratio: a shortcut in a loop against one formatter or collator with the same arguments
const X_SPEED = String.raw`const data = Array.from({ length: 2000 }, (_, i) => i * 1.5), o = { style: "currency", currency: "TMT" };
const best = (f) => Math.min(...Array.from({ length: 5 }, () => { const t = performance.now(); f(); return performance.now() - t; }));
const nf = new Intl.NumberFormat("ru", o), nf0 = new Intl.NumberFormat("ru");
const d = new Date(2026, 11, 1), df = new Intl.DateTimeFormat("ru", { dateStyle: "long" }), df0 = new Intl.DateTimeFormat("ru");
const words = Array.from({ length: 2000 }, (_, i) => "w" + ((i * 7919) % 2000)), c = new Intl.Collator("ru", { numeric: true });
for (let k = 0; k < 3; k++) console.log([best(() => data.map((x) => x.toLocaleString("ru", o))) / best(() => data.map((x) => nf.format(x))), best(() => data.map((x) => x.toLocaleString("ru"))) / best(() => data.map((x) => nf0.format(x))),
  best(() => data.map(() => d.toLocaleDateString("ru", { dateStyle: "long" }))) / best(() => data.map(() => df.format(d))), best(() => data.map(() => d.toLocaleDateString("ru"))) / best(() => data.map(() => df0.format(d))),
  best(() => words.toSorted((a, b) => a.localeCompare(b, "ru", { numeric: true }))) / best(() => words.toSorted(c.compare))].map((x) => x.toFixed(1)).join(" "));`;

(async () => {
  const b = await chromium.launch({ headless: true, channel: 'chrome' });
  console.log(`chrome ${b.version()}`);
  let bad = 0, checked = 0;
  const check = (ok, text) => { checked++; if (!ok) bad++; if (!ok || !quiet) console.log(`${ok ? 'OK  ' : 'BAD '} ${text}`); };
  const same = (a, x) => JSON.stringify(a) === JSON.stringify(x);

  // the blocks of the lecture in page order, with the section each one is in; the folder of day 22
  const ctx0 = await b.newContext();
  const src = await ctx0.newPage();
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'lecture.html')));
  const items = await src.evaluate(() => [...document.querySelectorAll('h2, pre.code, .result-box')].map((el) => {
    if (el.tagName === 'H2') return { kind: 'h2', section: Number((el.textContent.match(/^(\d+)\./) || [])[1] || 0) };
    if (el.matches('.result-box')) return { kind: 'box', lines: el.innerText.split('\n').map((s) => s.trim()).filter(Boolean) };
    return { kind: 'code', lang: el.classList.contains('js') ? 'js' : 'html', file: el.dataset.file || null, code: el.textContent, cheat: !!el.closest('.cheatsheet') };
  }));
  const lectureText = await src.evaluate(() => document.querySelector('.container').innerText);
  await src.goto(builtSite.urlOfFile(path.join(DAY22, 'lecture.html')));
  const indexHtml = await src.evaluate(() => [...document.querySelectorAll('pre.code[data-file]')].find((pre) => pre.dataset.file === 'index.html')?.textContent);
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'student.html')));
  const notesBlocks = await src.evaluate(() => [...document.querySelectorAll('pre.code')].map((pre) => ({ js: pre.matches('.js'), file: pre.dataset.file || null, code: pre.textContent })));
  const notesText = await src.evaluate(() => document.querySelector('.container').innerText);
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'tasks.html')));
  const taskBlocks = await src.evaluate(() => [...document.querySelectorAll('pre.code.js')].map((pre) => ({ code: pre.textContent, file: pre.dataset.file || null, example: !!pre.closest('.example'), box: !!(pre.nextElementSibling && pre.nextElementSibling.matches('.result-box')) })));
  const tasksText = await src.evaluate(() => document.querySelector('.container').innerText);
  await ctx0.close();
  // the whole page as text without tags: the answers of the self-check are hidden and have no innerText
  const lectureFlat = flat(builtSite.htmlOfFile(path.join(DAY, 'lecture.html'))).replace(/ :/g, ':');

  let section = 0;
  for (const it of items) { if (it.kind === 'h2') section = it.section; else it.section = section; }
  const js = items.filter((x) => x.kind === 'code' && x.lang === 'js');
  const boxes = items.filter((x) => x.kind === 'box');
  const cheat = js.find((x) => x.cheat)?.code ?? '';
  check(js.length === 16 && js.filter((x) => x.file).length === 0 && js.filter((x) => x.cheat).length === 1
    && items.filter((x) => x.kind === 'code' && x.lang !== 'js').length === 0 && boxes.length === 15,
  `lecture: 16 js blocks (15 with a result-box and the cheatsheet), 15 result-boxes (${js.length}, ${boxes.length})`);
  check(!!indexHtml && indexHtml.includes('<script type="module" src="main.js"></script>') && lectureText.includes('Блоки запускаем в папке дня 22.'),
    'lecture 1: the blocks run in the folder of day 22 — its index.html loads main.js');
  const page = (main) => ({ 'index.html': indexHtml, 'main.js': main });

  // the result-boxes: the block before each one
  let last = null, n = 0;
  const blockOf = {};
  for (const it of items) {
    if (it.kind === 'h2') continue;
    if (it.kind === 'code') { last = it.cheat ? null : it; continue; }
    n++;
    const label = `lecture ${it.section}, box ${n}`;
    if (!last) { check(false, `${label}: no block before it`); continue; }
    blockOf[it.section] = { code: last.code, lines: it.lines };
    const out = await runFolder(b, page(last.code), { lines: it.lines.length });
    if (!quiet) { console.log(`\n--- ${label}: ${last.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
    check(same(out, it.lines), `${label}: result-box = output ${JSON.stringify(out)}`);
    last = null;
  }
  check(n === 15, `lecture: every result-box had a block before it (${n})`);
  const outputs = boxes.flatMap((x) => x.lines);

  // the cheatsheet runs without output
  {
    const out = await runFolder(b, page(cheat));
    check(out.length === 0, `lecture (cheatsheet) runs without output or error ${JSON.stringify(out)}`);
  }

  // the experiments behind the text
  const says = (...parts) => parts.every((p) => lectureText.includes(p));
  const one = async (code, o) => (await runFolder(b, page(code), { lines: 1, ms: 60000, ...o })).join(LF);
  const lines = async (code, k, o) => runFolder(b, page(code), { lines: k, ms: 60000, ...o });
  {
    const x = (await one(X_NUMBERS)).split(' | ');
    check(x[0] === 'true 0' && says('Примечание 2 советует ближайшую к точному значению — 4.'),
      `lecture 2: String(x) of over 5000 numbers is the shortest string that reads back and the nearest of its length (note 2), by exact arithmetic ${JSON.stringify(x[0])}`);
    check(x[1] === '0,0,0,0,0 true' && x[2] === '29/29 true' && says('Chrome печатает лишние цифры, а 1e21 по основанию 36 назад не читается — нарушены оба требования шага 5.', 'У основания 10 и у степеней двойки мы расхождений не нашли: тысячи случайных чисел читаются назад, короче записи нет.')
      && cheat.includes('у оснований не 10 и не 2, 4, 8, 16, 32 Chrome может ошибиться'),
    `limits, lecture 3, cheatsheet: radices 2, 4, 8, 16 and 32 print no number wrong (150 each), each of the other 29 radices prints some wrong ${JSON.stringify(x.slice(1, 3))}`);
    check(x[3] === '0' && says('Дальше тот же алгоритм, и степени у других оснований не бывает.'),
      `limits, lecture 3: no radix but 10 writes an exponent, not even for 1e300, 5e-324 or the largest Number ${JSON.stringify(x[3])}`);
    check(x[4] === '0.11 0.jgo false false' && says('Самая короткая запись 4/9 в троичной — «0.11», 0.652 в тридцатеричной — «0.jgo».'),
      `lecture 3: the shortest strings by the text are «0.11» and «0.jgo», Chrome prints others ${JSON.stringify(x[4])}`);
  }
  {
    const x = (await one(X_EXACT)).split(' | ');
    check(x[0] === 'true 0 0 0' && says('Эти три берут точное значение числа — ℝ(x), а не его запись.'),
      `lecture 4: toFixed, toPrecision and toExponential of 30 000 numbers are those of the exact value ${JSON.stringify(x[0])}`);
    check(x[1] === 'true true' && says('переходит на степень при e меньше −6 или не меньше p (шаг 10.c)'),
      `limits, lecture 4: toPrecision writes an exponent exactly when e < -6 or e ≥ p (over 25 000 numbers) ${JSON.stringify(x[1])}`);
    check(x[2] === '1600 0' && says('Знак снят раньше (шаг 9), поэтому ничья уходит от нуля.') && cheat.includes('toFixed — точное двоичное значение, ничья от нуля'),
      `limits, lecture 4, cheatsheet: every exact tie of toFixed (odd / 2^j with j − 1 digits, both signs) goes away from zero ${JSON.stringify(x[2])}`);
    check(x[3] === 'true 0' && says('Без степени пишут при n от −5 до 21 (шаг 6), поэтому 1e20 — все цифры, а 1e21 — степень.'),
      `limits, lecture 2: String(x) writes an exponent exactly when n < -5 or n > 21 (19 000 numbers of every size) ${JSON.stringify(x[3])}`);
  }
  {
    const x = (await one(X_ROUND)).split(' | ');
    check(x[0] === '50000 true 0' && says('отдаёт ничью числу, которое ближе к +∞') && cheat.includes('Math.round — ничья к +∞'),
      `limits, lecture 5, cheatsheet: Math.round of 50 000 numbers (over 1000 ties) is the nearest integer, a tie toward +∞ ${JSON.stringify(x[0])}`);
    check(x[1] === '20000 0 true' && says('печатает число через Number::toString (шаг 4.c) и читает эту запись как точную десятичную дробь', '«1.01» — не ошибка Chrome, так велит текст.')
      && cheat.includes('toLocaleString — десятичная запись'),
    `lecture 5, cheatsheet: NumberFormat rounds the decimal string of Number::toString half away from zero (20 000 numbers) and so differs from toFixed in over 500 ${JSON.stringify(x[1])}`);
  }
  {
    const [l1 = '', l2 = ''] = await lines(X_SUM, 2);
    const x = l1.split(' | '), y = l2.split(' | ');
    check(x[0] === '20000 0' && says('sqrt в списке нет: шаг 4 21.3.2.33 требует ближайшее число к точному корню.'),
      `lecture 7: Math.sqrt of 20 000 numbers is the nearest Number to the exact root ${JSON.stringify(x[0])}`);
    check(x[1] === '0 true 0' && says('складывает математические значения без округления (шаг 7.b.iv.4.b) и округляет один раз, в конце (шаг 12).', 'Порядок слагаемых не важен.')
      && cheat.includes('Math.sumPrecise(список) — одно округление'),
    `lecture 8, cheatsheet: sumPrecise of 2000 lists is the nearest Number to the exact sum, in any order; reduce differs in over 500 ${JSON.stringify(x[1])}`);
    check(y[0] === '-0 -0 -0 0 0 0 0' && says('Пустая сумма — -0 (шаг 11).') && cheat.includes('пустой список — -0'),
      `limits, lecture 8, cheatsheet: the sum is -0 only when no summand is +0 or other: [], [-0], [-0, -0] ${JSON.stringify(y[0])}`);
    check(y[1] === 'TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,TypeError' && says('Приведения нет: строка — TypeError, и итератор закрывается (шаг 7.b.ii).') && cheat.includes('строки — TypeError'),
      `limits, lecture 8: no conversion — a string, a BigInt, null, undefined, an object, true, a Number object, an array: TypeError ${JSON.stringify(y[1])}`);
    check(y[2] === '3,1,TypeError,TypeError,TypeError,TypeError' && says('Аргумент — перебираемый объект, не список чисел.'),
      `limits, lecture 8: a Set and an iterator are summed, a string yields strings, an array-like, a number and null are not iterable ${JSON.stringify(y[2])}`);
    check(y[3] === 'true' && says('Пустой список проверен отдельно: -0 / 0 — это NaN.'), `lecture 16: the empty sum divided by its length is NaN ${JSON.stringify(y[3])}`);
  }
  {
    const [l1 = '', l2 = '', l3 = '', l4 = ''] = await lines(X_DATES, 4);
    check(l1 === '30000 0 true' && cheat.includes('Date.UTC(год, месяц, день…): 0…99 — годы 1900-е, лишнее переносится, край — ±8.64e15')
      && says('Месяц за пределами года двигает год, день за пределами месяца — месяц'),
    `lecture 10, cheatsheet: Date.UTC of 30 000 sets of parts (fractions, overflow, the edges, over 100 NaN) is MakeFullYear, MakeDay, MakeTime, MakeDate and TimeClip of the text ${JSON.stringify(l1)}`);
    const y = l2.split(' | ');
    check(y[0] === '8639999740800000 NaN true' && says('Date.UTC(275760, 9, -20) — число, хотя первого октября того года среди значений времени нет и шаг 8 MakeDay велит вернуть NaN.'),
      `lecture 10: Chrome against the text — 1 October 275760 is no time value, yet 20 days before it is a number ${JSON.stringify(y[0])}`);
    check(y[1] === 'NaN,NaN,NaN,NaN,NaN,NaN' && y[2] === 'TypeError' && says('числа здесь не бросают, бывает NaN'),
      `limits, lecture 10: numbers never throw — NaN, Infinity, 1e300, a string that is no number give NaN; a BigInt is no number and throws ${JSON.stringify(y.slice(1))}`);
    check(l3 === '5000 0 true | 8640000000000000 NaN NaN' && says('TimeClip (21.4.1.31) отбрасывает дробь и всё, что дальше.'),
      `limits, lecture 9: TimeClip cuts the fraction toward zero (5000 times of both signs, over 100 of them beyond the range) and everything beyond ±8.64e15 ${JSON.stringify(l3)}`);
    const z = l4.split(' | ');
    check(z[0] === '8001 0' && z[1] === '400:-300…99:true 2224:-300…1923:true' && z[2] === 'NaN'
      && says('А обещание текста Chrome сдержал только для toISOString') && cheat.includes('дату назад читают из toISOString, не из toLocaleString'),
    `limits, lecture 12, cheatsheet: toISOString reads back over the whole range (8001 times); toUTCString — not before year 100 (negative years: NaN), toString in Ashgabat — not before 1924 ${JSON.stringify(z)}`);
  }
  {
    const x = (await one(X_LOCALE)).split(' | ');
    check(x[0] === '56 [","] 120 0' && says('Разделитель массива — дело реализации (шаг 3) и от аргументов не зависит;'),
      `limits, lecture 13: the separator of an array is a comma in all 56 languages; the shortcuts print what their formatters print (120 cases) ${JSON.stringify(x[0])}`);
    check(x[1] === 'tr tr' && x[2] === 'i ı' && says('Конструкторы Intl взяли бы из списка второй язык, а здесь ["xx", "tr"] значит «без правил».', 'берёт только первую локаль списка (шаг 2.a)'),
      `limits, lecture 14: all eight constructors and DisplayNames take tr from ["xx", "tr"], TransformCase only the first locale ${JSON.stringify(x.slice(1, 3))}`);
    check(x[3] === 'Invalid Date|Invalid Date|Invalid Date' && says('У испорченной даты локаль не проверяют: до неё не дошли.'),
      `limits, lecture 13: none of the three methods of a date reads its locale or options when the date is NaN ${JSON.stringify(x[3])}`);
  }
  {
    const browsers = ['ru-RU', 'en-US', 'de-DE', 'ja-JP', 'ar-EG', 'fa-IR', 'tr-TR'];
    const out = [];
    for (const locale of browsers) out.push(await one(String.raw`console.log([1, 2].toLocaleString().replace(/\p{Nd}/gu, ""), navigator.language);`, { locale }));
    check(same(out, browsers.map((l) => `, ${l}`)) && says('в Chrome это запятая: «1,5,2,5» не прочитать.'), `limits, lecture 13: the separator is a comma in seven browsers of different languages ${JSON.stringify(out)}`);
  }
  {
    const berlin = await one('const s = new Date(2026, 2, 29, 2, 30), r = new Date(2026, 9, 25, 2, 30);\nconsole.log(s.toTimeString().slice(0, 17), r.toTimeString().slice(0, 17), r.getTimezoneOffset(), new Date(r.getTime() + 36e5).toTimeString().slice(0, 17));', { tz: 'Europe/Berlin' });
    check(berlin === '03:30:00 GMT+0200 02:30:00 GMT+0200 -120 02:30:00 GMT+0100' && says('Местное время бывает пропущенным или двойным; тогда берут смещение до перехода (шаги 4.c–4.d).'),
      `limits, lecture 11: in Berlin too a skipped 02:30 takes the offset before the change (03:30 summer time), a repeated one the first (summer time) ${JSON.stringify(berlin)}`);
    const blk = blockOf[11];
    const other = blk ? await runFolder(b, page(blk.code), { lines: blk.lines.length, tz: 'Europe/Berlin' }) : [];
    check(other.length === 3 && other.every((l, i) => l !== blk.lines[i]) && says('В другом поясе числа будут другие.'),
      `lecture 11: the block of section 11 prints other lines in Berlin ${JSON.stringify(other)}`);
  }
  {
    const x = await one(X_CASE, { ms: 120000 });
    check(x === '80 az,el,lt,tr' && says('Свои правила в Chrome у турецкого, азербайджанского, литовского и греческого'),
      `limits, lecture 14: of 80 languages over the whole BMP only tr, az, lt and el change a case otherwise than toUpperCase and toLowerCase ${JSON.stringify(x)}`);
  }
  {
    // the ratios: numbers with options, without; dates with options, without; sorting with options — three times
    const out = await lines(X_SPEED, 3, { ms: 120000 });
    const r = out.map((l) => l.split(' ').map(Number));
    const ok = r.length === 3 && r.every(([no, n0, dt, d0, so]) => no > 10 && n0 > 3 && n0 < no && dt > 10 && d0 < 2 && so > 5);
    check(ok && says('В наших замерах две тысячи чисел с опциями заняли около 30 мс против 1 мс у одного форматировщика', 'дат — около 130 мс против 2, сортировка с localeCompare и опциями — около 100 мс против 5.', 'Без опций разрыв меньше: у чисел 14 мс против 1, у дат его не было.')
      && cheat.includes('в цикле — один Intl.NumberFormat / DateTimeFormat / Collator, а не toLocaleString и localeCompare с опциями'),
    `lecture 15, cheatsheet: in a loop a shortcut with options is over 10 times slower for numbers and dates, over 5 for sorting; without options numbers lose less, dates nothing (best of 5, three times) ${JSON.stringify(out)}`);
  }

  // the error table: every row holds the message of Chrome
  const table = lectureText.slice(lectureText.indexOf('17. Ошибки дня'));
  const rows = table.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3);
  const rowOf = ['(5).toString(1)', '(1).toFixed(101)', 'Number.prototype.toString.call("5")', 'BigInt(1.5)', 'Math.sumPrecise([1, "2"])', 'new Date(NaN).toISOString()', 'new Date(5n)', 'toLocaleDateString("ru", { timeStyle: "short" })'];
  {
    const out = await one(`const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
console.log([run(() => (5).toString(1)), run(() => (1).toFixed(101)), run(() => Number.prototype.toString.call("5")), run(() => BigInt(1.5)), run(() => Math.sumPrecise([1, "2"])), run(() => new Date(NaN).toISOString()), run(() => new Date(5n)), run(() => new Date(2026, 11, 1).toLocaleDateString("ru", { timeStyle: "short" }))].join(" | "));`);
    const errors = out.split(' | ');
    const lostRows = rowOf.filter((name, i) => !rows.some((r) => r[0] === name && r[1] === errors[i]));
    check(errors.length === 8 && errors.every((e) => e !== 'ok') && lostRows.length === 0, `lecture 17: the eight rows of the error table hold the messages of Chrome, each in its row: ${lostRows.join(' | ') || 'all'}`);
  }

  // the schemes: their words and numbers
  {
    const values = await lines(`const next = (x) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); v.setBigUint64(0, v.getBigUint64(0) + 1n); return v.getFloat64(0); };
console.log((0.3).toFixed(20), next(0.3).toFixed(20), next(next(0.3)).toFixed(20), Number("0.3000000000000000") === 0.3, ![0.3, next(0.3)].includes(Number("0.3000000000000001")), [..."123456789"].filter((c) => Number("0.3000000000000000" + c) === next(0.3)).join(""), 0.1 + 0.2 === next(0.3));
console.log((1.005).toFixed(20), String(1.005), (1.005).toFixed(2), (1.005).toLocaleString("en", { maximumFractionDigits: 2 }), 1.005 * 100, Math.round(1.005 * 100), Math.round(1.005 * 100) / 100);
console.log(Date.UTC(2027, 1, 1) / 864e5, Date.UTC(2026, 13, 31) / 864e5, Date.UTC(2026, 13, 31), new Date(2026, 13, 31).getTime(), new Date(2026, 13, 31).toLocaleDateString("ru"), new Date(2026, 13, 31).getTimezoneOffset());`, 3);
    const svg = (name) => fs.readFileSync(path.join(DAY, name), 'utf8');
    const texts = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&'));
    const label = (s) => (s.match(/aria-label="([^"]*)"/) || [])[1] ?? '';
    const nb = svg('scheme-neighbors.svg');
    check(values[0] === '0.29999999999999998890 0.30000000000000004441 0.30000000000000009992 true true 234567 true'
      && same(texts(nb), ['0.3', '…29999999999999998890', '0.1 + 0.2', '…30000000000000004441', 'ещё следующее', '…30000000000000009992', 'всё, что попало в полосу, читается как 0.1 + 0.2',
        '16 цифр: 0.3000000000000000 → 0.3', '16 цифр: 0.3000000000000001 → мимо', '17 цифр: 0.3000000000000000 и 2, 3, 4, 5, 6 или 7 → в полосе; ближе всех — 4', 'k = 17 — меньше нельзя; последнюю цифру выбирает примечание 2 к 6.1.6.1.20.'])
      && hasAll(label(nb), ['Число 0.3 хранится как 0.29999999999999998890, следующее число Number — 0.30000000000000004441, это 0.1 + 0.2', 'Из семнадцати цифр подходят 0.30000000000000002, …03, …04, …05, …06 и …07; печатается ближайшая к точному значению, …04']),
    `scheme 1: 0.3, its neighbour 0.1 + 0.2 and the next one with 20 digits; 16 digits read as 0.3 or miss, 17 digits 2–7 fall in the band ${JSON.stringify(values[0])}`);
    check((nb.match(/fill="#eef2ff" stroke="#4f46e5"/g) || []).length === 1, 'scheme 1: one band, the numbers that read as 0.1 + 0.2');
    const rd = svg('scheme-round.svg');
    check(values[1] === '1.00499999999999989342 1.005 1.00 1.01 100.49999999999999 100 1'
      && same(texts(rd), ['x = 1.005', 'ℝ(x) = 1.00499999999999989342', 'ближе всего n = 100', 'toFixed(2) → "1.00"', 'Number::toString → "1.005"', 'ничья — от нуля', 'toLocaleString → "1.01"',
        'x * 100 = 100.49999999999999', 'Math.round → 100', '/ 100 → 1', '21.1.3.3 берёт значение, 16.5.16 — запись; третий путь округляет трижды.'])
      && hasAll(label(rd), ['toFixed(2) берёт точное двоичное значение 1.00499999999999989342: оно ближе к 1.00', 'toLocaleString берёт десятичную запись 1.005: это ничья, она уходит от нуля — 1.01', 'умножение даёт 100.49999999999999, round — 100, деление — 1']),
    `scheme 2: 1.005 on three paths — "1.00", "1.01" and 1, with the numbers between ${JSON.stringify(values[1])}`);
    const dt = svg('scheme-date.svg');
    check(values[2] === '20850 20880 1804032000000 1804014000000 03.03.2027 -300'
      && same(texts(dt), ['операция', 'new Date(2026, 13, 31), Ашхабад', '5.i MakeFullYear', '2026 — не 0…99, остаётся 2026', '5.j MakeDay', 'год 2026 + 1, месяц 13 mod 12 = 1: 20850 + 31 − 1 = 20880', '5.j MakeTime', '0 мс',
        '5.j MakeDate', '20880 × 86400000 + 0 = 1804032000000', '5.k UTC(t)', '− 5 ч: 1804014000000', '5.k TimeClip', 'в пределах ±8.64e15 → 3 марта 2027 года', 'Date.UTC — то же без строки UTC(t).'])
      && hasAll(label(dt), ['первый день февраля 2027 года — день 20850, плюс 31 минус 1 — день 20880', 'MakeDate: 20880 × 86400000 = 1804032000000', 'UTC(t): минус пять часов — 1804014000000', 'это 3 марта 2027 года']),
    `scheme 3: new Date(2026, 13, 31) by its operations — day 20880, 1804032000000, five hours of Ashgabat, 3 March 2027 ${JSON.stringify(values[2])}`);
  }

  // the notes: every console.log line writes its output in its comment
  {
    const commented = (code) => code.split(LF).filter((l) => l.includes('console.log(') && l.includes('//'))
      .map((l) => l.slice(l.lastIndexOf('//') + 2).trim().split(' — ')[0]);
    check(notesBlocks.length === 3 && notesBlocks.every((x) => x.js && !x.file)
      && notesText.includes('Блоки конспекта — это main.js в папке дня 22, как в лекции.'),
    `student: 3 js blocks without a file name, main.js of the folder of day 22 (${notesBlocks.length})`);
    for (const [i, blk] of notesBlocks.entries()) {
      const want = commented(blk.code);
      const out = await runFolder(b, page(blk.code), { lines: want.length });
      if (!quiet) { console.log(`\n--- student #${i}: ${blk.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
      check(want.length === 3 && same(out, want), `student #${i}: output = comments ${JSON.stringify(out)}`);
    }
    // what the comments say after the dash: the boxes and experiments of the lecture stand behind it
    const tails = notesBlocks.flatMap((x) => x.code.split(LF).filter((l) => l.includes('console.log(') && l.includes('//')).map((l) => l.slice(l.lastIndexOf('//')).split(' — ').slice(1).join(' — ')));
    check(same(tails, ['самая короткая запись; степень — при n меньше −5 или больше 21', 'toFixed берёт двоичное значение, toLocaleString — запись; ничья: toFixed — от нуля, round — к +∞', 'одно округление в конце; пустая сумма — −0',
      'момент — целые миллисекунды в пределах ±8.64e15; в строке секунды 60 нет', 'MakeDay переносит месяц и день; пропущенная полночь стала часом ночи', 'toLocaleString("ru") назад не читается; «31 февраля» — третье марта',
      'NaN проверяют раньше локали; у BigInt все цифры; разделитель массива — запятая', 'регистр берёт только первую локаль, Collator — первую из тех, что знает; у tk обычная пара', 'строки те же, но цикл toLocaleString в разы медленнее']),
    'student: what the nine comments add is what the boxes and the experiments of the lecture showed (sections 2, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15)');
  }

  // the notes, dates: of the three strings of the text only toISOString reads back always; toString in Ashgabat from
  // 2 May 1924 (the local mean time before it has seconds the string drops), toUTCString from year 100; and the string
  // MDN names, toLocaleString("en-US"), reads back in Chrome too — so the notes say «из трёх строк текста»
  {
    const nb = await one(String.raw`const back = (d) => Date.parse(d.toString()) === d.getTime();
const days = []; for (let m = 0; m < 12; m++) for (let dd = 1; dd <= 31; dd++) { const d = new Date(1924, m, dd, 12); if (d.getMonth() === m) days.push(d); }
const bad = days.filter((d) => !back(d));
let after = 0, n = 0; for (let t = new Date(1924, 4, 2, 12).getTime(); t < Date.UTC(2100, 0); t += 86400000 * 7 + 3600000 * 5 + 1000) { const d = new Date(t); n++; if (!back(d)) after++; }
const y100 = new Date(0), y99 = new Date(0); y100.setUTCFullYear(100, 0, 1); y99.setUTCFullYear(99, 11, 31);
let seed = 5; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
let en = 0; for (let i = 0; i < 1000; i++) { const t = Date.UTC(100, 0) + rnd(30000) * rnd(30000) * ((Date.UTC(2100, 0) - Date.UTC(100, 0)) / 9e8); const d = new Date(t - (t % 1000)); if (Date.parse(d.toLocaleString("en-US")) === d.getTime()) en++; }
console.log(bad.length, bad[0].toLocaleDateString("ru"), bad.at(-1).toLocaleDateString("ru"), n > 8000, after, Date.parse(y100.toUTCString()) === y100.getTime(), Date.parse(y99.toUTCString()) === y99.getTime(), en);`);
    check(nb === '122 01.01.1924 01.05.1924 true 0 true false 1000' && notesText.includes('Из трёх строк текста назад Chrome читает только toISOString: toUTCString — с года 100, toString в Ашхабаде — со 2 мая 1924 года.'),
      `student: of the three strings of the text only toISOString always reads back; toString in Ashgabat from 2 May 1924 (the 122 days of 1924 before it do not), toUTCString from year 100; toLocaleString("en-US") reads back too (1000 dates of 100–2100) ${JSON.stringify(nb)}`);
  }

  // the notes, homework 1–4: by experiment
  const homework = [];
  const HW3 = `const nf = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
function money(x) { return nf.format(x); }`;
  const HW4 = `function titleCase(text, lang) {
  return text.split(" ").map((w) => w.slice(0, 1).toLocaleUpperCase(lang) + w.slice(1).toLocaleLowerCase(lang)).join(" ");
}`;
  {
    const hw1 = await one('console.log([(0.125).toFixed(2), (2.675).toFixed(2), (123.456).toPrecision(2), new Date(Date.UTC(2026, 1, 30)).toISOString().slice(0, 10), "i".toLocaleUpperCase(["xx", "tr"])].join(" | "), "|", (2.675).toFixed(20));');
    check(hw1 === '0.13 | 2.67 | 1.2e+2 | 2026-03-02 | I | 2.67499999999999982236'
      && ['(0.125).toFixed(2)', '(2.675).toFixed(2)', '(123.456).toPrecision(2)', 'new Date(Date.UTC(2026, 1, 30)).toISOString().slice(0, 10)', '"i".toLocaleUpperCase(["xx", "tr"])'].every((s) => notesText.includes(s)),
    `student homework 1: an exact tie goes away from zero, 2.675 is 2.67499…, e = 2 is not less than p, 30 February is 2 March, ["xx", "tr"] has no rules ${JSON.stringify(hw1)}`);
    const hw2 = await one(`const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
console.log([run(() => (1).toPrecision(0)), run(() => Number.prototype.valueOf.call("1")), run(() => Math.sumPrecise([1n])), run(() => Date.prototype.toISOString.call({})), run(() => new Date(2026, 0).toLocaleTimeString("ru", { dateStyle: "short" }))].join(" | "));`);
    check(hw2 === "RangeError: toPrecision() argument must be between 1 and 100 | TypeError: Number.prototype.valueOf requires that 'this' be a Number | TypeError: Type of 'Iterator value' must be 'number', found 'bigint' | TypeError: Method Date.prototype.toISOString called on incompatible receiver #<Object> | TypeError: Invalid option : dateStyle"
      && ['(1).toPrecision(0)', 'Number.prototype.valueOf.call("1")', 'Math.sumPrecise([1n])', 'Date.prototype.toISOString.call({})', 'new Date(2026, 0).toLocaleTimeString("ru", { dateStyle: "short" })'].every((s) => notesText.includes(s)),
    `student homework 2: five errors — 21.1.3.5 step 5, 21.1.3.7 step 1 with 21.1.3.7.1 step 3, 21.3.2.34 step 7.b.ii, 21.4.4.36 step 2, 20.4.3 step 5 ${JSON.stringify(hw2)}`);
    const hw3 = await one(`${HW3}\nconsole.log([1.005, 2.675, 8.345, -1.005, 0.5].map((x) => money(x) + "/" + x.toFixed(2)).join(" "), "|", (8.345).toFixed(20), (1.005).toFixed(20));`);
    check(hw3 === '1.01/1.00 2.68/2.67 8.35/8.35 -1.01/-1.00 0.50/0.50 | 8.34500000000000063949 1.00499999999999989342'
      && notesText.includes('Напишите money(x): строка с двумя цифрами после точки, округление — как у записи числа, один Intl.NumberFormat на все вызовы.')
      && notesText.includes('Проверьте 1.005, 2.675, 8.345, -1.005 и 0.5: «1.01», «2.68», «8.35», «-1.01», «0.50». Где разошёлся toFixed(2) и почему 8.345 он округлил так же?'),
    `student homework 3: the reference money rounds the written number with one NumberFormat; toFixed differs for 1.005, 2.675 and -1.005, and agrees for 8.345, whose exact value is above the tie ${JSON.stringify(hw3)}`);
    const hw4code = `${HW4}\nconsole.log([titleCase("istanbul IŞIK", "tr"), titleCase("istanbul IŞIK", "en"), titleCase("salam DÜNÝÄ", "tk"), titleCase("istanbul IŞIK", ["xx", "tr"])].join(" | "));`;
    const hw4 = await one(hw4code);
    check(hw4 === 'İstanbul Işık | Istanbul Işik | Salam Dünýä | Istanbul Işik'
      && notesText.includes('Напишите titleCase(text, lang): первая буква слова — toLocaleUpperCase(lang), остальные — toLocaleLowerCase(lang).') && notesText.includes('Проверьте «istanbul IŞIK» с "tr" и "en" («İstanbul Işık» и «Istanbul Işik») и «salam DÜNÝÄ» с "tk" («Salam Dünýä»). Что выйдет с ["xx", "tr"] и почему?'),
    `student homework 4: the reference titleCase — Turkish rules with "tr" only, the ordinary pair with "en" and "tk", ["xx", "tr"] is und ${JSON.stringify(hw4)}`);
    homework.push(hw1, hw2, hw3, hw4, HW3, hw4code);
  }

  // the tasks: the blocks to predict print what EXPECT says; every line of an example holds with the reference solution,
  // every wrong solution fails at least one line
  const taskOutputs = [];
  {
    check(taskBlocks.length === 9 && taskBlocks.filter((x) => x.example).length === 6 && taskBlocks.every((x) => !x.file && !x.box)
      && tasksText.includes('Код пишем в папке дня 22: блок — это main.js.'),
    `tasks: 9 js blocks — 6 examples, 3 to predict; no files, no result-box; the folder of day 22 (${taskBlocks.length})`);
    for (const [i, blk] of taskBlocks.entries()) {
      const code = blk.example ? checkable(blk.code) : blk.code;
      const want = blk.example ? null : EXPECT[`tasks #${i}`];
      const out = await runFolder(b, page(code), { lines: want ? want.length : (code.match(/await __check\(/g) || []).length });
      if (!quiet) { console.log(`\n--- tasks #${i}${blk.example ? ' (example)' : ''}: ${blk.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
      if (blk.example) {
        for (const l of out.filter((x) => x.startsWith('EX-'))) check(l.startsWith('EX-OK'), `tasks #${i} example: ${l.slice(l.indexOf(' ') + 1)}`);
        check(out.length > 0 && out.every((l) => l.startsWith('EX-')) && out.length === (code.match(/await __check\(/g) || []).length, `tasks #${i} example runs with the reference solution: ${out.length} lines`);
      } else { check(!!want && same(out, want), `tasks #${i} ${blk.code.split(LF)[0].slice(0, 60)}: ${JSON.stringify(out)}`); taskOutputs.push(...out); }
    }
    const counts = taskBlocks.filter((x) => x.example).map((x) => (checkable(x.code).match(/await __check\(/g) || []).length);
    check(same(counts, [7, 8, 7, 5, 9, 6]), `tasks: the examples have 7, 8, 7, 5, 9 and 6 lines ${JSON.stringify(counts)}`);
    for (const [name, what, from, to] of WRONG) {
      const blk = taskBlocks.find((x) => x.example && x.code.includes(`${name}(`));
      const ok = !!blk && SOLUTIONS[name].split(from).length === 2;
      const out = ok ? await runFolder(b, page(checkable(blk.code, { [name]: SOLUTIONS[name].replace(from, () => to) })), { lines: (checkable(blk.code).match(/await __check\(/g) || []).length, ms: 3000 }) : [];
      const failed = out.filter((l) => l.startsWith('EX-BAD') || l.startsWith('Uncaught')).length;
      check(ok && failed > 0, `tasks, wrong solution of ${name} — ${what}: the example rejects it (${ok ? `${failed} lines` : 'the piece is not in the reference solution'})`);
    }
  }

  // the tasks: the experiments of the criteria
  {
    const t1 = await one('console.log((0.5).toFixed(20), (1.25).toFixed(20), (1.45).toFixed(20), String(1.45), (123e-8).toExponential(), (2 ** 70).toExponential());');
    check(t1 === '0.50000000000000000000 1.25000000000000000000 1.44999999999999995559 1.45 1.23e-6 1.1805916207174113e+21',
      `task 1: 0.5 and 1.25 are exact, so their ties are real; 1.45 is below its written form; 123e-8 has n = −5, 2 ** 70 n = 22 ${JSON.stringify(t1)}`);
    const t2 = await one('console.log(Math.hypot(NaN, Infinity), 1e20 + 1 === 1e20, Object.is(Math.sumPrecise([-0]), -0), Object.is(Math.sumPrecise([-0, 0]), 0));');
    check(t2 === 'Infinity true true true', `task 2: infinity wins in any order; 1e20 + 1 is 1e20; the sum of -0 alone is -0, with +0 it is +0 ${JSON.stringify(t2)}`);
    const t3 = await one('console.log(Date.UTC(2026, 1, 31) === Date.UTC(2026, 2, 3), (new Date(2026, 0).getTime() - Date.UTC(2026, 0)) / 6e4, Date.UTC(99, 0) === Date.UTC(1999, 0), new Date(Date.UTC(100, 0)).getUTCFullYear());');
    check(t3 === 'true -300 true 100', `task 3: 31 February is 3 March; the offset is (t − LocalTime(t)) / 60000 = −300; 99 is 1999, 100 stays ${JSON.stringify(t3)}`);
    const t4 = await one(`${SOLUTIONS.sigDigits}
const digits = (s) => s.replace(/e.*$/, "").replace(/[-.]/g, "").replace(/^0+/, "").replace(/0+$/, "").length || 1;
const pow = []; let most = 0; for (let e = -1074; e <= 1023; e++) { const x = 2 ** e; most = Math.max(most, sigDigits(x)); if (sigDigits(x) !== digits(String(x))) pow.push(e); }
let seed = 7; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
let off = 0; for (let i = 0; i < 20000; i++) { const v = new DataView(new ArrayBuffer(8)); v.setUint32(0, ((rnd(32768) << 16) | (rnd(32768) << 1)) & 0x7fefffff); v.setUint32(4, ((rnd(32768) << 17) | rnd(32768)) >>> 0); const x = v.getFloat64(0); if (!(x > 0)) continue; most = Math.max(most, sigDigits(x)); if (sigDigits(x) !== digits(String(x))) off++; }
const x = 2 ** -97, step = (d) => { const v = new DataView(new ArrayBuffer(8)); v.setFloat64(0, x); v.setBigUint64(0, v.getBigUint64(0) + d); return v.getFloat64(0); };
console.log(pow.length, pow.includes(-97), off, most, Number("6.310887241768094e-30") !== x, Number("6.310887241768095e-30") === x, (x - step(-1n)) / (step(1n) - x));`);
    check(t4 === '45 true 0 17 true true 0.5', `task 4: of all powers of two 45 (−97 among them) need one digit more by toPrecision than String has, of 20 000 random numbers none; never more than 17; the lower neighbour of 2 ** -97 is twice as near ${JSON.stringify(t4)}`);
    const t5 = await one(`${SOLUTIONS.addMonths}
const day = (x) => x.toLocaleDateString("ru"), jan = new Date(2026, 0, 31);
console.log(day(addMonths(addMonths(jan, 1), 1)), day(addMonths(jan, 2)), new Date(48, 1, 29).getFullYear());`);
    check(t5 === '28.03.2026 31.03.2026 1948', `task 5: month by month the 31st is lost, counted from the first date it stays; the constructor makes 48 the year 1948 ${JSON.stringify(t5)}`);
    const t6 = await one('console.log([1e20, 1, -1e20].reduce((a, b) => a + b, 0), new Intl.NumberFormat("en").format(Math.sumPrecise([])), (Math.sumPrecise([Number("1,5")]) || 0), String(0.125 + 0.25), new Intl.NumberFormat("en").format(Math.sumPrecise([]) + 0));');
    check(t6 === '0 -0 0 0.375 0', `task 6: reduce loses the 1; the empty sum prints «-0», + 0 makes it «0»; || 0 turns NaN into 0; the sum is written 0.375 ${JSON.stringify(t6)}`);
    const t7 = await one(`${SOLUTIONS.sortNames}
const words = Array.from({ length: 2000 }, (_, i) => "Ученик " + ((i * 7919) % 2000));
const best = (f) => Math.min(...Array.from({ length: 5 }, () => { const t = performance.now(); f(); return performance.now() - t; }));
const ratio = best(() => words.toSorted((a, b) => a.localeCompare(b, "ru", { numeric: true }))) / best(() => sortNames(words, "ru"));
console.log(ratio > 5, JSON.stringify(["Ученик 10", "ученик 2", "Ученик 1"].toSorted()), "I".localeCompare("ı", "tr", { sensitivity: "base" }), "İ".localeCompare("i", "tr", { sensitivity: "base" }), "I".localeCompare("i", "tr", { sensitivity: "base" }) !== 0);`, { ms: 60000 });
    check(t7 === 'true ["Ученик 1","Ученик 10","ученик 2"] 0 0 true', `task 7: localeCompare with the same options is over 5 times slower; code units put «Ученик 10» before «ученик 2»; in Turkish I goes with ı, İ with i ${JSON.stringify(t7)}`);
    const t8 = await one(`${SOLUTIONS.makeDay}
let seed = 3; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
const clip = (w) => (Number.isNaN(w) || Math.abs(w * 864e5) > 8.64e15 ? NaN : w * 864e5);
let bad = 0, n = 0; for (let i = 0; i < 20000; i++) { let y = rnd(6000) - 2000 + (rnd(8) ? 0 : rnd(2) ? 273000 : -273000); if (y >= 0 && y <= 99) y += 100; const a = [y, rnd(400) - 200 + (rnd(3) ? 0 : 0.6), rnd(2000) - 1000 + (rnd(3) ? 0 : -0.4)]; n++; if (!Object.is(Date.UTC(...a), clip(makeDay(...a)))) bad++; }
let top = 0, low = 0; for (let d = -40; d <= 40; d++) { if (!Object.is(Date.UTC(275760, 9, d), clip(makeDay(275760, 9, d)))) top++; if (!Object.is(Date.UTC(-271821, 3, d), clip(makeDay(-271821, 3, d)))) low++; }
console.log(n, bad, top > 0, low > 0, Date.UTC(-271821, 3, 1));`);
    check(t8 === '20000 0 true true NaN', `task 8: Date.UTC and makeDay agree on 20 000 random sets (years outside 0…99); they differ at both edges, where 1 April −271821 is beyond the range ${JSON.stringify(t8)}`);
    const t9 = await one(`${SOLUTIONS.parseRu}
let seed = 11; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
let ok = 0, n = 0; for (let i = 0; i < 2000; i++) { const t = new Date(2000, 0, 1).getTime() + rnd(30000) * rnd(30000) * 3500 + rnd(1000) * 1000; const v = new Date(t - (t % 1000)); n++; if (parseRu(v.toLocaleString("ru")).getTime() === v.getTime()) ok++; }
const first = new Date(1981, 8, 30, 23, 30), second = new Date(first.getTime() + 36e5), y50 = new Date(2026, 11, 25);
y50.setFullYear(50);
console.log(n, ok, second.toLocaleString("ru") === first.toLocaleString("ru"), parseRu(second.toLocaleString("ru")).getTime() === first.getTime(), y50.toLocaleString("ru"), new Date(1981, 3, 1, 0, 30).getHours());`);
    check(t9 === '2000 2000 true true 25.12.50, 00:00:00 1', `task 9: 2000 random dates of 2000–2100 read back; the second 23:30 of 30.09.1981 prints as the first and reads as the first; year 50 prints «25.12.50»; the skipped 00:30 becomes 01:30 ${JSON.stringify(t9)}`);
    taskOutputs.push(t1, t2, t3, t5, t6, t9);
  }
  await b.close();

  // ECMA-262 2026, ECMA-402 2026 and the MDN pages the lecture quotes
  const S = { 262: fs.readFileSync(SPEC262, 'utf8'), 402: fs.readFileSync(SPEC402, 'utf8') };
  const f = (k, id) => flat(clause(S[k], id));
  const num = (k, id) => (clause(S[k], id).match(/<span class="secnum">([^<]+)<\/span>/) || [])[1];
  const at = (k, id, needle) => stepPaths(clause(S[k], id), needle);
  const mdn = (p) => fs.readFileSync(path.join(MDN_DIR, p.toLowerCase(), 'index.md'), 'utf8');
  const mdnCommit = fs.readFileSync(path.join(MDN_DIR, 'COMMIT'), 'utf8').trim();
  console.log(`MDN ${mdnCommit}`);
  const plain = (md) => md.replace(/\n[ \t]*\/\/ /g, ' ').replace(/\{\{\w+\("[^"]*",\s*"([^"]+)"[^)]*\)\}\}/g, '$1').replace(/\{\{\w+\("([^"]+)"\)\}\}/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`/g, '').replace(/\*\*/g, '').replace(/\b_([^_]+)_\b/g, '$1').replace(/<\/?sup>/g, '').replace(/\s+/g, ' ');
  const G = 'reference/global_objects/';
  const pages = ['number/tostring', 'number/tolocalestring', 'number/tofixed', 'math', 'math/round', 'math/sumprecise', 'date', 'date/parse', 'array/tolocalestring', 'string/tolocaleuppercase'];
  const md = Object.fromEntries(pages.map((p) => [p, mdn(G + p)]));
  const M = Object.fromEntries(Object.entries(md).map(([k, v]) => [k, plain(v)]));
  const lt = tight(lectureText);
  const ch21 = between(S[262], 'sec-numbers-and-dates', 'sec-text-processing');
  const ch20 = between(S[402], 'locale-sensitive-functions', 'sec-copyright-and-software-license');

  // every English quote of the lecture is in chapter 21 of ECMA-262 (and 6.1.6.1.20), chapter 20 and the annexes of
  // ECMA-402 (and 16.5.16), the MDN pages, the output of Chrome or the code of the lecture; the quotes it gives to MDN
  // stand in their places and on their own page
  {
    const corpus = tight([flat(ch21), f(262, 'sec-numeric-types-number-tostring'), flat(ch20), f(402, 'sec-tointlmathematicalvalue'), ...Object.values(M), ...outputs, ...js.map((x) => x.code)].join(' '));
    // an English quote: starts with a Latin letter, has no Cyrillic and is longer than three letters
    const quotes = [...lectureText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const missing = quotes.filter((x) => !corpus.includes(x));
    check(quotes.length === 12 && missing.length === 0, `quotes: the English quotes of the lecture (${quotes.length}), not found in ECMA-262 (chapter 21), ECMA-402 (chapter 20, annexes A–C), the 10 MDN pages, the output of Chrome or the code: ${missing.join(' | ') || 'none'}`);
    const fromMdn = [
      ['MDN: «the least number of significant figures necessary to distinguish the output from adjacent number values»', 'number/tostring', 'the algorithm uses the least number of significant figures necessary to distinguish the output from adjacent number values'],
      ['MDN говорит то же: «Many Math functions have a precision that\'s implementation-dependent»', 'math', 'Many Math functions have a precision that\'s implementation-dependent'],
      ['MDN называет один вид, который движки стараются понять: «major engines all try to support toLocaleString("en-US") format»', 'date/parse', 'The spec does not require support for the format produced by toLocaleString(). However, major engines all try to support toLocaleString("en-US") format'],
      ['MDN: «it is better to create an Intl.NumberFormat object and use its format() method»', 'number/tolocalestring', 'When the method is called many times with the same arguments, it is better to create an Intl.NumberFormat object and use its format() method'],
    ];
    const lostMdn = fromMdn.filter(([inLecture, p, quote]) => !lt.includes(tight(inLecture)) || !tight(M[p] ?? '').includes(tight(quote))).map(([, p, quote]) => `${p} «${quote.slice(0, 30)}»`);
    check(lostMdn.length === 0, `quotes: ${fromMdn.length} quotes the lecture gives to MDN stand in their places and on their pages (Number.prototype.toString(), Math, Date.parse(), Number.prototype.toLocaleString()): ${lostMdn.join(' | ') || 'all'}`);
    const fromSpec = [
      ['Примечание 2: «The output of toFixed may be more precise than toString for some values».', [262, 'sec-number.prototype.tofixed', 'Note 2 The output of toFixed may be more precise than toString for some values']],
      ['Примечание к 21.3.2 перечисляет 23 функции — от acos до tanh, — поведение которых «is not precisely specified here', [262, 'sec-function-properties-of-the-math-object', 'is not precisely specified here except to require specific results for certain argument values that represent boundary cases of interest']],
      ['«Time values do not account for UTC leap seconds»: 31 декабря 2016 года', [262, 'sec-time-values-and-time-range', 'Time values do not account for UTC leap seconds']],
      ['о toLocaleString текст говорит: «is not required to produce the same Number value as the preceding three expressions»', [262, 'sec-date.parse', 'However, the expression Date.parse(x.toLocaleString()) is not required to produce the same Number value as the preceding three expressions']],
      ['Обратного пути нет: «the functions are not symmetrical».', [402, 'sec-transform-case', 'have context-sensitive behaviour, the functions are not symmetrical']],
      ['Примечание к главе 20 разрешает этого не делать: объекты «are never directly accessed by ECMAScript code and need not actually exist within an implementation».', [402, 'locale-sensitive-functions', 'They are never directly accessed by ECMAScript code and need not actually exist within an implementation']],
    ];
    const lostSpec = fromSpec.filter(([inLecture, [k, id, quote]]) => !lt.includes(tight(inLecture)) || !hasNows(f(k, id), [quote])).map(([, [k, id]]) => `${k} ${id}`);
    check(lostSpec.length === 0, `quotes: ${fromSpec.length} quotes of the specifications stand in their places and in their own clauses (21.1.3.3 note 2, the note of 21.3.2, 21.4.1.1, 21.4.3.2, 20.1.2.1, the note of 20): ${lostSpec.join(' | ') || 'all'}`);
  }

  // the MDN texts the lecture retells (MDN of 01.12.2026)
  {
    check(M['math/sumprecise'].includes('Because the floating point literals 0.1 and 0.2 already represent mathematical values greater than 0.1 and 0.2, and their sum\'s closest 64-bit float representation is actually 0.30000000000000004')
      && says('От «0.30000000000000004» метод не спасает, и MDN объясняет почему: литералы 0.1 и 0.2 уже больше одной и двух десятых.'),
    'MDN Math.sumPrecise(): the literals 0.1 and 0.2 are already greater than 0.1 and 0.2 — as the lecture retells');
    check(M['array/tolocalestring'].includes('The list separator is not affected by the locales parameter. To configure it, use Intl.ListFormat instead.')
      && says('Для людей — ListFormat дня 28, его советует и MDN.'),
    'MDN Array.prototype.toLocaleString(): the separator does not follow locales, use Intl.ListFormat — as the lecture says');
    const titles = ['number/tostring', 'number/tolocalestring', 'math', 'math/sumprecise', 'date/parse', 'array/tolocalestring'].map((p) => (md[p].match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, ''));
    check(same(titles, ['Number.prototype.toString()', 'Number.prototype.toLocaleString()', 'Math', 'Math.sumPrecise()', 'Date.parse()', 'Array.prototype.toLocaleString()'])
      && lectureFlat.includes('(Number.prototype.toString(), Number.prototype.toLocaleString(), Math, Math.sumPrecise(), Date.parse(), Array.prototype.toLocaleString(), авторы — Mozilla Contributors)'),
    `MDN: the six pages the footer names are the pinned ones, by their titles ${JSON.stringify(titles)}`);
    const stale = ['MDN ошибается', 'на MDN ошибка', 'одиннадцать методов', 'NaN заражает', 'Chrome помнит'];
    const back = stale.filter((s) => lectureText.includes(s) || lectureFlat.includes(s));
    check(/^[0-9a-f]{40} 2026-12-01T/.test(mdnCommit) && back.length === 0, `MDN is the pinned copy of 01.12.2026; no phrase the lecture must not have: ${back.join(' | ') || 'none'}`);
  }

  // the notes: their English quotes are in the corpus, the ones of the specifications and MDN in their places and their
  // own clause or page; what they retell; the rows of their tables (the steps are in the list below); the footer
  {
    const ns = tight(notesText);
    const corpus = tight([flat(ch21), f(262, 'sec-numeric-types-number-tostring'), flat(ch20), ...Object.values(M), ...outputs, ...homework, ...js.map((x) => x.code), ...notesBlocks.map((x) => x.code)].join(' '));
    const nquotes = [...notesText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const nmissing = nquotes.filter((x) => !corpus.includes(x));
    const places = [
      ['«The output of toFixed may be more precise than toString for some values» (21.1.3.3, примечание 2).', f(262, 'sec-number.prototype.tofixed'), 'Note 2 The output of toFixed may be more precise than toString for some values'],
      ['MDN: «Many Math functions have a precision that\'s implementation-dependent»; sqrt среди них нет.', M.math, 'Many Math functions have a precision that\'s implementation-dependent'],
      ['«Time values do not account for UTC leap seconds».', f(262, 'sec-time-values-and-time-range'), 'Time values do not account for UTC leap seconds'],
      ['MDN: «it is better to create an Intl.NumberFormat object and use its format() method» — в цикле держите один форматировщик.', M['number/tolocalestring'], 'it is better to create an Intl.NumberFormat object and use its format() method'],
      ['NaN — «Invalid Date» раньше локали, затем новый DateTimeFormat', f(402, 'sup-date.prototype.tolocaletimestring'), 'If x is NaN, return "Invalid Date"'],
    ];
    const nlost = places.filter(([inNotes, where, quote]) => !ns.includes(tight(inNotes)) || !hasNows(where ?? '', [quote])).map(([, , quote]) => quote.slice(0, 40));
    check(nquotes.length === 9 && nmissing.length === 0 && nlost.length === 0,
      `student: the English quotes of the notes (${nquotes.length}) are in the specifications, MDN, the output of Chrome or the code (not found: ${nmissing.join(' | ') || 'none'}); three of the specifications (21.1.3.3, 21.4.1.1, 20.4.1–20.4.3) and two of MDN (Math, toLocaleString) in their places (lost: ${nlost.join(' | ') || 'none'})`);
    const told = ['Выжимка лекции: запись и округление чисел, дата из частей, функции, зависящие от локали.', 'Число печатается самой короткой записью, которая читается назад; toFixed округляет двоичное значение, toLocaleString — запись.',
      'Дата — целое число миллисекунд, из частей его собирают MakeDay и TimeClip.', 'localeCompare и toLocaleString чисел и дат при каждом вызове создают новый объект Intl.', 'Для денег выбирайте один путь.',
      'У 23 функций Math, от acos до tanh, текст требует только граничные случаи', 'Сеттер setFullYear годы 0…99 в 1900-е не переводит.', 'Из трёх строк текста назад Chrome читает только toISOString: toUTCString — с года 100, toString в Ашхабаде — со 2 мая 1924 года.',
      'Свои правила регистра в Chrome — у tr, az, lt и el.'];
    check(told.every((s) => notesText.includes(s)), `student: ${told.length} sentences the notes retell from the lecture (checked above): missing ${told.filter((s) => !notesText.includes(s)).join(' | ') || 'none'}`);
    const rowsOf = notesText.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3 && r[0] !== 'Что');
    const wantRows = [
      ['запись', '6.1.6.1.20: 2, 5, 6', '−0 — «0»; самая короткая запись; без степени при n от −5 до 21'],
      ['toFixed', '21.1.3.3: 4–5, 9, 10, 11.a', 'f от 0 до 100; знак снят; от 1e21 — как String; ничья — большее n'],
      ['toPrecision', '21.1.3.5: 4, 5, 10.c', 'NaN — раньше аргумента; p от 1 до 100; степень при e меньше −6 или не меньше p'],
      ['sumPrecise', '21.3.2.34: 7.b.ii, 7.b.iv.4.b, 11, 12', 'не число — TypeError; сумма точная; пустая — −0; одно округление'],
      ['момент', '21.4.1.1; 21.4.1.31: 2, 3', 'целые миллисекунды от 1970 года UTC или NaN; TimeClip режет дробь и всё за ±8.64e15'],
      ['из частей', '21.4.2.1: 5.b–5.k; 21.4.1.28: 8', 'ToNumber, MakeFullYear (0…99 — 1900-е), MakeDay, MakeTime, MakeDate, UTC(t), TimeClip'],
      ['местное время', '21.4.1.26: 4.c–4.d', 'двойное — первое, пропущенное — по смещению до перехода'],
      ['строка', '21.4.3.2; 21.4.1.32', 'сначала формат, потом — реализация; день — от 01 до 31, секунды — до 59'],
      ['localeCompare, toLocaleString', '20.1.1: 4–5; 20.2.1, 20.3.1: 2', 'каждый вызов — новый Collator или NumberFormat'],
      ['даты', '20.4.1–20.4.3: 4, 5', 'NaN — «Invalid Date» раньше локали, затем новый DateTimeFormat'],
      ['регистр', '20.1.2.1: 2.a, 6', 'только первая локаль; нет своих правил — und'],
      ['массив', '20.5.1: 3, 6.c', 'разделитель — дело реализации; null и undefined — пустые места'],
    ];
    const badRows = wantRows.filter((r, i) => !same(rowsOf[i], r)).map((r) => r.slice(0, 2).join(' '));
    check(rowsOf.length === 12 && badRows.length === 0, `student: the 12 rows of its three tables — the steps of the lecture and what they do: ${badRows.join(' | ') || 'all'}`);
    check(hasNows(f(262, 'sec-date-time-string-format'), ['ss is the number of complete seconds since the start of the minute as two decimal digits from 00 to 59'])
      && hasNows(f(262, 'sec-timeclip'), ['If abs (ℝ (time)) > 8.64 × 10 15, return NaN', 'Return 𝔽 (! ToIntegerOrInfinity (time))']) && hasNows(f(262, 'sec-number.prototype.valueof'), ['Return ? ThisNumberValue (this value)']),
    'student: 21.4.1.32 — seconds from 00 to 59; 21.4.1.31 — beyond ±8.64e15 NaN, then ToIntegerOrInfinity; 21.1.3.7 — valueOf is ThisNumberValue');
    const notesHtml = builtSite.htmlOfFile(path.join(DAY, 'student.html'));
    const nFooter = notesHtml.slice(notesHtml.indexOf('<div class="sources">'));
    check(['(Number.prototype.toString(), Number.prototype.toLocaleString(), Math, Math.sumPrecise(), Date.parse(),\nArray.prototype.toLocaleString(), авторы — Mozilla Contributors)', 'Mozilla Contributors',
      'спецификации\n<a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a> и <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>'].every((s) => nFooter.includes(s))
      && (notesHtml.match(/developer\.mozilla\.org/g) || []).length === 1 && !/tc39\.es\/ecma(262|402)\/2026\/#/.test(notesHtml),
    'student: the footer names the MDN pages, ECMA-262 2026 and ECMA-402 2026; MDN is linked once; section numbers without links');
  }

  // the tasks: their quote in its place and clause, the conditions and criteria, the minutes, the link, the footer
  {
    const corpus = tight([flat(ch21), f(262, 'sec-numeric-types-number-tostring'), flat(ch20), ...Object.values(M), ...outputs, ...taskOutputs, ...js.map((x) => x.code), ...taskBlocks.map((x) => x.code)].join(' '));
    const tq = [...tasksText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const tmissing = tq.filter((x) => !corpus.includes(x));
    const tt = tight(tasksText);
    const inPlace = tt.includes(tight('Шаг 8 ищет значение времени первого числа месяца, «but if this is not possible (because some argument is out of range), return NaN»; значение времени лежит в пределах ±8,64 × 1015 мс.'))
      && hasNows(f(262, 'sec-makeday'), ['Find a finite time value t such that YearFromTime (t) is ym, MonthFromTime (t) is mn, and DateFromTime (t) is 1 𝔽; but if this is not possible (because some argument is out of range), return NaN']);
    check(tq.length === 1 && tmissing.length === 0 && inPlace, `tasks: the one quote in Latin letters is step 8 of 21.4.1.28, in its place (not found: ${tmissing.join(' | ') || 'none'}; in place: ${inPlace})`);
    const flatTasks = tasksText.replace(/\s+/g, ' ');
    const asks = ['для 123e-8 и 2 ** 70 названы n и шаг 6 раздела 6.1.6.1.20', 'сказано, где ничья настоящая: у 0.5, 1.5 и 1.25 — да (21.1.3.3, шаг 11.a), у 1.45 — нет, а toLocaleString видит запись «1.45» (16.5.16, шаг 4.c).',
      'для Math.hypot(Infinity, NaN) названы решающие шаги 21.3.2.19 и их порядок', 'для двух TypeError названы шаги 21.3.2.34', 'объяснено, почему reduce дал 0, а нули вышли разные.',
      'для каждой даты первой строки назван шаг MakeDay (21.4.1.28) или MakeFullYear (21.4.1.30)', 'объяснено, почему setMonth(1) дал 3 марта, а смещение отрицательное (21.4.4.11, шаг 5).',
      'Напишите sigDigits(x): наименьшее p, при котором x.toPrecision(p) читается назад как x.', 'объяснено по шагу 5 раздела 6.1.6.1.20, почему у 0.1 + 0.2 семнадцать цифр',
      'найдено, почему у 2 ** -97 вышло 17, а у String — 16 цифр: toPrecision берёт ближайшую запись (21.1.3.5, шаг 10.a), а «6.310887241768094e-30» читается как другое число; сказано, чем особа степень двойки',
      'сказано, почему цикл кончается не позже p = 17.', 'Напишите addMonths(date, n): та же дата через n месяцев, то же время; если такого числа в месяце нет — последний день месяца. Исходную дату не меняйте, годы 0…99 оставьте собой.',
      'объяснено, почему setMonth(getMonth() + n) у 31 января даёт март (21.4.1.28, шаг 9) и зачем сначала ставить первое число', 'объяснено, почему new Date(year, month, day) испортит 48 год (21.4.2.1, шаг 5.i), а сеттеры — нет',
      'сказано, что даст addMonths дважды по месяцу от 31 января и как сохранить число.',
      'Напишите total(values, lang): значения — числа или строки из полей; сумма — через Math.sumPrecise; вывод — до двух знаков после запятой, форматировщик — один на язык. Пустой список и сумма нулей — «0», не «-0»; не число — «NaN».',
      'объяснено, почему с reduce вторая строка дала бы «0»', 'объяснено, откуда «-0» (21.3.2.34, шаг 11), почему + 0 его убирает, а || 0 портит последнюю строку',
      'объяснено, почему «0,38»: читается запись «0.375» (16.5.16, шаг 4.c), ничья уходит от нуля.',
      'Напишите sortNames(names, lang): новый массив по алфавиту языка, числа внутри строк — по величине; исходный массив цел; один Intl.Collator на вызов.',
      'замерено на 2000 строк, во сколько раз медленнее localeCompare с теми же настройками; назван шаг 20.1.1, который создаёт Collator', 'объяснено, почему в турецком «I» стоит рядом с «ı», а «İ» — с «i»',
      'сказано, что дал бы toSorted() без функции: порядок 16-битных частей.', 'напишите makeDay(year, month, date) без Date: номер дня от 1 января 1970 года или NaN.',
      'у каждой ветки подписан шаг 21.4.1.28: 1, 2–4, 5–7, 8, 9', 'проверено на 20 000 случайных наборов (годы вне 0…99): makeDay(…) * 864e5 и Date.UTC(…) расходятся только у краёв',
      'объяснено, почему makeDay(-271821, 3, 20) — NaN, хотя Date.UTC даёт самое раннее значение времени: шаг 8 ищет первое апреля, а оно за краем.',
      'Напишите parseRu(text): читает строку вида toLocaleString("ru") — «25.12.2026, 09:05:07» — и возвращает ту же дату в местном времени; строка другого вида или несуществующее время — Invalid Date. Без Date.parse: такую строку он читает как решит реализация (21.4.3.2).',
      'проверено на 2000 случайных дат 2000–2100 годов, что parseRu(d.toLocaleString("ru")) — та же дата', 'объяснено, почему «01.04.1981, 00:30:00» — Invalid Date: такого времени в Ашхабаде не было, конструктор взял бы 01:30 (21.4.1.26, шаг 4.d)',
      'найден момент, который функция возвращает не тем: вторые 23:30 тридцатого сентября 1981 года (шаг 4.c)', 'сказано, почему дату 50 года назад не прочитать: Chrome печатает «25.12.50, 00:00:00».',
      'Каждое «почему» — с номером раздела и шага.', 'Открыты спецификации tc39.es/ecma262/2026 и tc39.es/ecma402/2026 и консоль Chrome.'];
    const titles = [...fs.readFileSync(path.join(DAY, 'tasks.mdx'), 'utf8').matchAll(/<Task title="([^"]+)"[^>]*>\n<Goal>([^<]+)<\/Goal>/g)].map((m) => `${m[1]}: ${m[2]}`);
    check(same(titles, ['1. Запись и округление: предсказывать запись и видеть настоящую ничью.', '2. Math и sumPrecise: знать граничные случаи Math и что принимает sumPrecise.',
      '3. Дата из частей: считать дату так, как MakeDay, и не попадаться на перенос.', '4. Сколько цифр нужно: искать самую короткую запись и знать, где способ ошибается.',
      '5. «Карточки 2.0»: повтор через месяц: переносить дату на месяцы, не теряя числа и года.', '6. Сумма баллов: складывать с одним округлением и не печатать «-0».',
      '7. Список учеников: сортировать по правилам языка одним объектом.', '8. MakeDay по тексту: исполнить операцию, которую Chrome на краях считает иначе.',
      '9. Назад из toLocaleString: читать строку, которую Date.parse читать не обязан.']) && titles.every((t) => flatTasks.includes(t.split(': ').at(-1))),
    `tasks: the nine titles and goals — each goal is what its example and criteria check ${JSON.stringify(titles.length)}`);
    check(asks.every((s) => flatTasks.includes(s)), `tasks: ${asks.length} criteria and conditions stand as checked: missing ${asks.filter((s) => !flatTasks.includes(s)).join(' | ') || 'none'}`);
    const minutes = [...fs.readFileSync(path.join(DAY, 'tasks.mdx'), 'utf8').matchAll(/<Task title="\d\. [^"]+" level="(easy|medium|hard)" time="(\d+)">/g)].map((m) => [m[1], Number(m[2])]);
    const sum = (level) => minutes.filter(([l]) => l === level).reduce((a, [, x]) => a + x, 0);
    check(minutes.length === 9 && sum('easy') === 20 && sum('medium') === 50 && sum('hard') === 20 && flatTasks.includes('Уроки 2 и 3, 90 минут. Разминка — 20 минут, основные — 50 минут, со звёздочкой — 20 минут.'),
      `tasks: nine tasks, their minutes make 20 + 50 + 20 = 90 (${sum('easy')} + ${sum('medium')} + ${sum('hard')})`);
    check((flatTasks.match(/все строки примера дают то, что в комментариях/g) || []).length === 6 && (flatTasks.match(/предсказаны обе строки/g) || []).length === 3, 'tasks: the six examples and the three blocks to predict are criteria of their tasks');
    const tasksHtml = builtSite.htmlOfFile(path.join(DAY, 'tasks.html'));
    const tNamed = [...tasksHtml.matchAll(/<a href="https:\/\/tc39\.es\/ecma(262|402)\/2026\/#([\w.%-]+)">([0-9][0-9.]*)[ <]/g)].map((m) => [m[1], decodeURIComponent(m[2]), m[3]]);
    check(same(tNamed, [['262', 'sec-makeday', '21.4.1.28']]) && num(262, 'sec-makeday') === '21.4.1.28' && tasksHtml.includes('<a href="https://tc39.es/ecma262/2026/">tc39.es/ecma262/2026</a>') && tasksHtml.includes('<a href="https://tc39.es/ecma402/2026/">tc39.es/ecma402/2026</a>'),
      `tasks: the one anchor leads to 21.4.1.28 ${JSON.stringify(tNamed)}; both specifications are open`);
    const tFooter = tasksHtml.slice(tasksHtml.indexOf('<div class="sources">'));
    check(['(Number.prototype.toString(), Number.prototype.toLocaleString(), Math, Math.sumPrecise(), Date.parse(),\nArray.prototype.toLocaleString(), авторы — Mozilla Contributors)', 'спецификации\n<a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a> и <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>'].every((s) => tFooter.includes(s))
      && (tasksHtml.match(/developer\.mozilla\.org/g) || []).length === 1,
    'tasks: the footer names the MDN pages, ECMA-262 2026 and ECMA-402 2026; MDN is linked once');
  }

  // the steps the lecture, its schemes, the notes and the tasks name
  const steps = [
    [262, 'sec-numeric-types-number-tostring', 'If x is either +0', '2'],
    [262, 'sec-numeric-types-number-tostring', 'Let n, k, and s be integers such that', '5'],
    [262, 'sec-numeric-types-number-tostring', 'n is in the inclusive interval from -5 to 21', '6'],
    [262, 'sec-number.prototype.tostring', 'is not in the inclusive interval from 2 to 36, throw a RangeError exception', '4'],
    [262, 'sec-number.prototype.tofixed', 'If f is not finite, throw a RangeError exception', '4'],
    [262, 'sec-number.prototype.tofixed', 'If f < 0 or f > 100, throw a RangeError exception', '5'],
    [262, 'sec-number.prototype.tofixed', 'If x < 0, then', '9'],
    [262, 'sec-number.prototype.tofixed', 'If x ≥ 10', '10'],
    [262, 'sec-number.prototype.tofixed', 'If there are two such n, pick the larger n', '11.a'],
    [262, 'sec-number.prototype.toprecision', 'If x is not finite, return Number::toString', '4'],
    [262, 'sec-number.prototype.toprecision', 'If e < -6 or e ≥ p, then', '10.c'],
    [262, 'sec-number.prototype.toexponential', 'If x is not finite, return Number::toString', '4'],
    [262, 'sec-thisnumbervalue', 'Throw a TypeError exception', '3'],
    [262, 'sec-number-constructor-number-value', 'If prim is a BigInt, let n be', '1.b'],
    [262, 'sec-bigint-constructor-number-value', 'If NewTarget is not undefined, throw a TypeError exception', '1'],
    [262, 'sec-numbertobigint', 'is not an integral Number, throw a RangeError exception', '1'],
    [262, 'sec-math.sqrt', 'the square root of', '4'],
    [262, 'sec-math.sumprecise', 'If next is not a Number, then', '7.b.ii'],
    [262, 'sec-math.sumprecise', 'Set sum to sum + ℝ (n)', '7.b.iv.4.b'],
    [262, 'sec-math.sumprecise', 'If state is minus-zero, return -0', '11'],
    [262, 'sec-math.sumprecise', 'Return 𝔽 (sum)', '12'],
    [262, 'sec-math.hypot', 'If number is either +∞ 𝔽 or -∞ 𝔽, return +∞ 𝔽', '3.a'],
    [262, 'sec-math.hypot', 'If number is NaN, return NaN', '5.a'],
    [262, 'sec-date', 'Let tv be ? ToNumber (v)', '4.c.iii.1'],
    [262, 'sec-date', 'Let y be ? ToNumber (values [0])', '5.b'],
    [262, 'sec-date', 'If numberOfArgs > 6, let milli be ? ToNumber', '5.h'],
    [262, 'sec-date', 'Let yr be MakeFullYear (y)', '5.i'],
    [262, 'sec-date', 'Let finalDate be MakeDate (MakeDay (yr, m, dt), MakeTime', '5.j'],
    [262, 'sec-date', 'Let dv be TimeClip (UTC (finalDate))', '5.k'],
    [262, 'sec-makeday', 'Find a finite time value t such that', '8'],
    [262, 'sec-utc-t', 'If possibleInstants is not empty, then', '4.c'],
    [262, 'sec-utc-t', 'represents a local time skipped at a positive time zone transition', '4.d.i'],
    [262, 'sec-date.prototype.toisostring', 'If tv is NaN, throw a RangeError exception', '4'],
    [262, 'sec-date.prototype.toisostring', 'Perform ? RequireInternalSlot (dateObject, [[DateValue]])', '2'],
    [262, 'sec-number.prototype.toprecision', 'If p < 1 or p > 100, throw a RangeError exception', '5'],
    [262, 'sec-number.prototype.valueof', 'Return ? ThisNumberValue (this value)', '1'],
    [262, 'sec-timeclip', 'If abs (ℝ (time)) > 8.64 × 10', '2'],
    [262, 'sec-timeclip', 'Return 𝔽 (! ToIntegerOrInfinity (time))', '3'],
    [402, 'sup-array.prototype.tolocalestring', 'If nextElement is not undefined or null, then', '6.c'],
    [262, 'sec-math.sumprecise', 'Perform ? RequireObjectCoercible (items)', '1'],
    [262, 'sec-date.prototype.gettimezoneoffset', 'Return (t - LocalTime (t)) / msPerMinute', '5'],
    [262, 'sec-number.prototype.toprecision', 'Let e and n be integers such that', '10.a'],
    [262, 'sec-makeday', 'If year is not finite, month is not finite, or date is not finite, return NaN', '1'],
    [262, 'sec-makeday', 'Let ym be y +', '5'],
    [262, 'sec-makeday', 'Return Day (t) + dt - 1', '9'],
    [262, 'sec-makefullyear', 'If truncated is in the inclusive interval from 0 to 99', '3'],
    [402, 'sup-String.prototype.localeCompare', 'Construct (%Intl.Collator%', '4'],
    [402, 'sup-String.prototype.localeCompare', 'Return CompareStrings', '5'],
    [402, 'sec-transform-case', 'Let requestedLocale be requestedLocales [0]', '2.a'],
    [402, 'sec-transform-case', 'let locale be "und"', '6'],
    [402, 'sup-number.prototype.tolocalestring', 'Construct (%Intl.NumberFormat%', '2'],
    [402, 'sup-bigint.prototype.tolocalestring', 'Construct (%Intl.NumberFormat%', '2'],
    [402, 'sup-date.prototype.tolocalestring', 'If x is NaN, return "Invalid Date"', '4'],
    [402, 'sup-date.prototype.tolocalestring', 'CreateDateTimeFormat (%Intl.DateTimeFormat%', '5'],
    [402, 'sup-date.prototype.tolocaledatestring', 'If x is NaN, return "Invalid Date"', '4'],
    [402, 'sup-date.prototype.tolocaledatestring', 'CreateDateTimeFormat (%Intl.DateTimeFormat%, locales, options, date, date)', '5'],
    [402, 'sup-date.prototype.tolocaletimestring', 'If x is NaN, return "Invalid Date"', '4'],
    [402, 'sup-date.prototype.tolocaletimestring', 'CreateDateTimeFormat (%Intl.DateTimeFormat%', '5'],
    [402, 'sup-array.prototype.tolocalestring', 'implementation-defined list-separator', '3'],
    [402, 'sec-tointlmathematicalvalue', 'Let str be Number::toString (x, 10)', '4.c'],
  ];
  const wrong = steps.filter(([k, id, needle, s]) => at(k, id, needle).join() !== s).map(([k, id, needle, s]) => `${num(k, id)} «${needle.slice(0, 40)}» ${JSON.stringify(at(k, id, needle))}≠${s}`);
  check(wrong.length === 0, `ECMA-262 and ECMA-402: ${steps.length} step numbers the lecture, its schemes, its table, the notes and the tasks name (6.1.6.1.20, 21.1.1.1, 21.1.3.2, 21.1.3.3, 21.1.3.5, 21.1.3.6, 21.1.3.7, 21.1.3.7.1, 21.2.1.1, 21.2.1.1.1, 21.3.2.19, 21.3.2.33, 21.3.2.34, 21.4.1.26, 21.4.1.28, 21.4.1.30, 21.4.1.31, 21.4.2.1, 21.4.4.11, 21.4.4.36; 16.5.16, 20.1.1, 20.1.2.1, 20.2.1, 20.3.1, 20.4.1–20.4.3, 20.5.1): ${wrong.join('; ') || 'all right'}`);
  // … and it does name them: the sentences with the numbers, one by one
  const named30 = ['Шаг 5 ищет целые n, k и s', 'Без степени пишут при n от −5 до 21 (шаг 6)', '-0 — «0» (шаг 2).', 'шаг 4 — RangeError вне 2…36, даже у NaN.',
    'из двух — большее (шаг 11.a). Знак снят раньше (шаг 9)', 'От 1e21 toFixed отдаёт обычную запись (шаг 10).', 'переходит на степень при e меньше −6 или не меньше p (шаг 10.c)',
    'Порядок проверок разный: toFixed сначала смотрит на аргумент (шаги 4–5), два других — на NaN (шаг 4).', 'печатает число через Number::toString (шаг 4.c)', 'ToNumeric пропускает BigInt, а шаг 1.b округляет (21.1.1.1).',
    'BigInt с new — TypeError (шаг 1 21.2.1.1), число с дробью — RangeError в NumberToBigInt (21.2.1.1.1).', 'шаг 4 21.3.2.33 требует ближайшее число к точному корню', '(шаг 7.b.iv.4.b) и округляет один раз, в конце (шаг 12).',
    'итератор закрывается (шаг 7.b.ii). Пустая сумма — -0 (шаг 11).', 'части — ToNumber (шаги 5.b–5.h), MakeFullYear (21.4.1.30) делает из 0…99 годы 1900-е (5.i)', 'MakeDate складывает (5.j), UTC(t) и TimeClip заканчивают (5.k).',
    'шаг 8 MakeDay велит вернуть NaN', 'тогда берут смещение до перехода (шаги 4.c–4.d)', 'берёт только первую локаль списка (шаг 2.a); если у неё нет своих правил — язык und (шаг 6).', 'Разделитель массива — дело реализации (шаг 3)',
    'новый %Intl.Collator% и сравнение (20.1.1, шаги 4–5)', 'новый %Intl.NumberFormat% (20.2.1 и 20.3.1, шаг 2)', 'NaN — «Invalid Date» (шаг 4), затем новый формат (шаг 5; 20.4.1–20.4.3)'];
  check(named30.every((s) => lectureText.includes(s)), `lecture: ${named30.length} sentences that name the steps: missing ${named30.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);
  const tableSteps = ['21.1.3.6, шаг 4', '21.1.3.3, шаг 5', '21.1.3.7.1, шаг 3', '21.2.1.1.1, шаг 1', '21.3.2.34, шаг 7.b.ii', '21.4.4.36, шаг 4', '21.4.2.1, шаг 4.c.iii.1', '20.4.2, шаг 5'];
  check(same(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]), tableSteps), `lecture 17: the third column of the error table ${JSON.stringify(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]))}`);
  // the numbers named without a link: in the text, the tables and the schemes
  const nums = [[262, 'sec-properties-of-the-number-prototype-object', '21.1.3'], [262, 'sec-properties-of-the-bigint-prototype-object', '21.2.3'], [262, 'sec-number.prototype.tostring', '21.1.3.6'],
    [262, 'sec-number.prototype.tofixed', '21.1.3.3'], [262, 'sec-thisnumbervalue', '21.1.3.7.1'], [262, 'sec-numbertobigint', '21.2.1.1.1'], [262, 'sec-math.sumprecise', '21.3.2.34'],
    [262, 'sec-date.prototype.toisostring', '21.4.4.36'], [262, 'sec-date', '21.4.2.1'], [262, 'sec-numeric-types-number-tostring', '6.1.6.1.20'], [402, 'sup-String.prototype.localeCompare', '20.1.1'],
    [402, 'sec-transform-case', '20.1.2.1'], [402, 'sup-number.prototype.tolocalestring', '20.2.1'], [402, 'sup-bigint.prototype.tolocalestring', '20.3.1'], [402, 'sup-date.prototype.tolocalestring', '20.4.1'],
    [402, 'sup-date.prototype.tolocaledatestring', '20.4.2'], [402, 'sup-date.prototype.tolocaletimestring', '20.4.3'], [402, 'sup-array.prototype.tolocalestring', '20.5.1'], [402, 'sec-tointlmathematicalvalue', '16.5.16'],
    [262, 'sec-number.prototype.toprecision', '21.1.3.5'], [262, 'sec-number.prototype.valueof', '21.1.3.7'], [262, 'sec-time-values-and-time-range', '21.4.1.1'], [262, 'sec-timeclip', '21.4.1.31'],
    [262, 'sec-makeday', '21.4.1.28'], [262, 'sec-utc-t', '21.4.1.26'], [262, 'sec-date.parse', '21.4.3.2'], [262, 'sec-date-time-string-format', '21.4.1.32'],
    [262, 'sec-math.hypot', '21.3.2.19'], [262, 'sec-makefullyear', '21.4.1.30'], [262, 'sec-date.prototype.gettimezoneoffset', '21.4.4.11']];
  const wrongNums = nums.filter(([k, id, s]) => num(k, id) !== s).map(([k, id, s]) => `${id}: ${num(k, id)}≠${s}`);
  check(wrongNums.length === 0, `ECMA-262 and ECMA-402: ${nums.length} section numbers named without links (the text and tables of the lecture and the notes, the schemes): ${wrongNums.join('; ') || 'all right'}`);

  // the texts the lecture retells
  {
    const ts = f(262, 'sec-numeric-types-number-tostring');
    check(/Note 1 .*The least significant digit of s is not always uniquely determined by the requirements listed in step 5/.test(ts) && /Note 2 .*closest in value to ℝ \(x\)/.test(ts) && !/Note 1 .*closest in value/.test(ts.slice(0, ts.indexOf('Note 2')))
      && says('Последняя цифра при этом не единственная: подошла бы любая от 2 до 7. Примечание 2 советует ближайшую к точному значению — 4.'),
    '6.1.6.1.20: note 1 — the last digit is not unique, note 2 — the closest to ℝ(x)');
    check(hasNows(ts, ['radix k - 1 ≤ s < radix k', 'and k is as small as possible']) && says('должно читаться как это число, а цифр — k — как можно меньше.'),
      '6.1.6.1.20, step 5: s × radix^(n−k) reads as x, and k is as small as possible');
    check(hasNows(f(262, 'sec-number.prototype.tofixed'), ['Let n be an integer for which n / 10 f - x is as close to zero as possible']) && hasNows(f(262, 'sec-number.prototype.toprecision'), ['Set x to ℝ (x)'])
      && hasNows(f(262, 'sec-number.prototype.toexponential'), ['Set x to ℝ (x)']) && hasNows(f(262, 'sec-number.prototype.tofixed'), ['Set x to ℝ (x)'])
      && says('ищет целое n, чтобы n / 10', 'было ближе всего к x; из двух — большее (шаг 11.a)', 'А toLocaleString берёт не двоичное значение'),
    '21.1.3.3, 21.1.3.5, 21.1.3.2: all three set x to ℝ(x); toFixed takes the n for which n / 10^f − x is closest to zero');
    check(hasNows(f(262, 'sec-time-values-and-time-range'), ['An ECMAScript time value is a Number, either a finite integral Number representing an instant in time to millisecond precision or NaN representing no specific instant', 'an epoch of midnight at the beginning of 1 January 1970 UTC'])
      && says('— целое число миллисекунд от начала 1970 года UTC или NaN'), '21.4.1.1: a time value is an integral Number of milliseconds since the start of 1970 UTC, or NaN');
    check(hasNows(f(262, 'sec-localtime'), ['Return t + 𝔽 (offsetMs)']) && hasNows(f(262, 'sec-utc-t'), ['Return t - 𝔽 (offsetMs)']) && hasNows(f(262, 'sec-makeday'), ['Return Day (t) + dt - 1']) && hasNows(f(262, 'sec-maketime'), ['h × msPerHour + m × msPerMinute'])
      && says('прибавляет смещение пояса', '(21.4.1.26) вычитает.', 'MakeTime считают дни и миллисекунды', 'На самом краю Chrome считает дальше текста:'),
    '21.4.1.25–21.4.1.28: LocalTime adds the offset, UTC(t) takes it away; MakeDay counts days, MakeTime milliseconds');
    check(/Note 2 The value of Math\.round\(x\) is not always the same as the value of Math\.floor\(x \+ 0\.5\).*because of internal rounding when computing x \+ 0\.5/.test(f(262, 'sec-math.round'))
      && says('floor(x + 0.5) — не round: сложение само округляет (примечание 2).'), '21.3.2.29, note 2: floor(x + 0.5) is not round because of the rounding of the addition');
    check(hasNows(f(262, 'sec-properties-of-the-number-prototype-object'), ['is itself a Number object; it has a [[NumberData]] internal slot with the value +0'])
      && hasNows(f(262, 'sec-properties-of-the-bigint-prototype-object'), ['is not a BigInt object; it does not have a [[BigIntData]] internal slot'])
      && says('Number.prototype сам — объект Number со значением +0 (21.1.3), BigInt.prototype — нет (21.2.3).') && outputs.includes('0 | TypeError: BigInt.prototype.valueOf requires that \'this\' be a BigInt'),
    '21.1.3 and 21.2.3: Number.prototype is a Number object with +0, BigInt.prototype is not a BigInt object');
    check(hasNows(f(262, 'sec-math-object'), ['is an ordinary object', 'is not a function object', 'does not have a [[Construct]] internal method', 'does not have a [[Call]] internal method'])
      && says('— обычный объект: ни вызвать, ни создать.'), '21.3: Math is an ordinary object without [[Call]] and [[Construct]]');
    const list = (f(262, 'sec-function-properties-of-the-math-object').match(/The behaviour of the functions (.*?) is not precisely specified/) || [])[1] ?? '';
    const fns = list.replace(/, and /, ', ').split(', ');
    check(fns.length === 23 && fns[0] === 'acos' && fns.at(-1) === 'tanh' && !fns.includes('sqrt') && says('Примечание к 21.3.2 перечисляет 23 функции — от acos до tanh', 'sqrt в списке нет'),
      `21.3.2: the note lists 23 functions from acos to tanh, sqrt is not one of them ${JSON.stringify([fns.length, fns[0], fns.at(-1)])}`);
    check(hasNows(f(262, 'sec-time-values-and-time-range'), ['A time value supports a slightly smaller range of -8,640,000,000,000,000 to 8,640,000,000,000,000 milliseconds', 'exactly -100,000,000 days to 100,000,000 days'])
      && says('— ровно сто миллионов суток в каждую сторону.'), '21.4.1.1: ±8.64 × 10^15 ms — exactly 100 000 000 days each way');
    check(hasNows(f(262, 'sec-date-time-string-format'), ['DD is the day of the month as two decimal digits from 01 to 31']) && says('День месяца в формате — от 01 до 31, поэтому «31 февраля» проходит и становится третьим марта.'),
      '21.4.1.32: DD is from 01 to 31 — whatever the month');
    check(hasNows(f(262, 'sec-date.parse'), ['The function first attempts to parse the String according to the format described in Date Time String Format', 'implementation-specific heuristics', 'Date.parse(x.toString()) Date.parse(x.toUTCString()) Date.parse(x.toISOString())', 'whose milliseconds amount is zero'])
      && says('сначала пробует формат 21.4.1.32, потом — как решит реализация. У даты без миллисекунд должны читаться назад строки toString, toUTCString и toISOString'),
    '21.4.3.2: the format first, then the implementation; a date without milliseconds reads back from toString, toUTCString and toISOString');
    check(hasNows(f(262, 'sec-date.utc'), ['Let yr be MakeFullYear (y)', 'Return TimeClip (MakeDate (MakeDay (yr, m, dt), MakeTime (h, min, s, milli)))']) && hasNows(f(262, 'sec-date'), ['TimeClip (UTC (finalDate))'])
      && !/MakeFullYear/.test(f(262, 'sec-date.prototype.setfullyear')) && hasNows(f(262, 'sec-date.prototype.setfullyear'), ['MakeDate (MakeDay (y, m, dt)'])
      && says('У Date.UTC то же без UTC(t).', 'У сеттера setFullYear MakeFullYear нет, поэтому 99 — это 99 год.'), '21.4.3.4 and 21.4.4.21: Date.UTC has MakeFullYear and no UTC(t), setFullYear has no MakeFullYear');
    const methods = [...ch20.matchAll(/<emu-clause id="sup-([\w.]+prototype\.\w+)"/gi)].map((m) => m[1]);
    check(methods.length === 9 && says('Девять методов ECMA-262 описаны в ECMA-402 заново:'), `20: nine methods of ECMA-262 are described again ${JSON.stringify(methods)}`);
    const t13 = lectureText.slice(lectureText.indexOf('13. Глава 20'), lectureText.indexOf('14. Регистр')).split(LF).map((l) => l.split('\t').map((c) => c.trim())).filter((r) => r.length === 2);
    check(same(t13, [['Метод', 'Что делает по шагам'], ['localeCompare', 'новый %Intl.Collator% и сравнение (20.1.1, шаги 4–5)'], ['toLocaleLowerCase, toLocaleUpperCase', 'TransformCase (20.1.2.1)'],
      ['toLocaleString у Number и BigInt', 'новый %Intl.NumberFormat% (20.2.1 и 20.3.1, шаг 2)'], ['toLocaleString, toLocaleDateString, toLocaleTimeString у Date', 'NaN — «Invalid Date» (шаг 4), затем новый формат (шаг 5; 20.4.1–20.4.3)'],
      ['toLocaleString у массива', 'toLocaleString каждого элемента через разделитель (20.5.1)']])
      && hasNows(f(402, 'sup-string.prototype.tolocalelowercase'), ['Return ? TransformCase (S, locales, lower)']) && hasNows(f(402, 'sup-array.prototype.tolocalestring'), ['Invoke (nextElement, "toLocaleString", «locales, options»)', 'Set R to the string-concatenation of R and separator']),
    `lecture 13: the table of chapter 20 — nine methods in five rows, each by its steps (lower case is TransformCase, an array calls toLocaleString of each element) ${JSON.stringify(t13.length)}`);
    check(hasNows(f(402, 'sup-array.prototype.tolocalestring'), ['implementation-defined list-separator String value appropriate for the host environment\'s current locale']),
      '20.5.1, step 3: the separator is of the implementation and the current locale of the host, not of the arguments');
    const annexA = flat(between(S[402], 'annex-implementation-dependent-behaviour', 'annex-incompatibilities'));
    check(hasAll(annexA, ['The set of available locales for each constructor', 'The localized names', 'The patterns used for formatting values', 'The sort order for each supported locale', 'Boundary determination algorithms'])
      && says('Приложение A перечисляет, что ECMA-402 оставил реализации: языки, имена, шаблоны, порядок сортировки, границы слов'),
    'annex A: locales, names, patterns, the sort order, boundaries are left to the implementation');
    check(hasNows(f(402, 'annex-incompatibilities'), ['the NumberFormat constructor used to throw an error when style is "currency" and maximumFractionDigits was set to a value lower than the default fractional digits for that currency', 'the %Symbol.toStringTag% property of Intl.Collator.prototype was set to "Object"'])
      && hasNows(f(402, 'sec-colophon'), ['a plaintext source format called Ecmarkup'])
      && says('Приложение B — изменения между изданиями: дробных цифр у валюты можно задать меньше обычного (раньше — ошибка), тег у Intl.Collator — не «Object».', '— чем написан сам текст: Ecmarkup.'),
    'annexes B and C: fewer digits of a currency no longer throw, the tag of Intl.Collator is no longer "Object"; Ecmarkup');
  }

  // what the lecture says in its own words: every sentence rests on a box, an experiment or a clause checked above
  const own = {
    'section 1, the reference table': ['Модуль кончается там, где Intl встречается с самим языком.', 'теперь — по шагам, с вопросом: что здесь точно, а что на совести браузера.', 'Источник — глава 21 ECMA-262 2026, глава 20 ECMA-402 2026 с её приложениями и Chrome.'],
    'section 2, box 1': ['Сумма — следующее число после 0.3. Шестнадцати цифр мало: «0.3000000000000001» читается уже как другое число.'],
    'section 3, box 2': ['Точное целое в других основаниях печатайте через BigInt.'],
    'section 4, box 3': ['1.45 — это 1.4499…, ничьей нет.'],
    'section 5': ['Для денег выбирайте один путь и не смешивайте.'],
    'section 6, box 5': ['new Number(5) создаёт объект со слотом [[NumberData]]; методы прототипа берут this через ThisNumberValue (21.1.3.7.1) — число или такой объект, иначе TypeError.', 'Number(5n) разрешён'],
    'section 7, box 6': ['Не сравнивайте результат sin или tan с ожидаемым через ===.', 'Граничные случаи закреплены: пустой max — −∞, max(-0, 0) — +0, NaN среди аргументов max — NaN.', 'Но hypot(NaN, Infinity) — ∞ (бесконечность проверяют раньше), а pow(NaN, 0) — 1. hypot не переполнился там, где корень из суммы квадратов — уже Infinity.'],
    'section 8, box 7': ['Точна только сумма: делите её — снова округление.'],
    'section 9, box 8': ['31 декабря 2016 года секунд было 86 401, а по Date — 86 400, и секунда 60 — это уже первое января.'],
    'section 11, box 10': ['В Ашхабаде такое было в 1981 году:', 'Полуночи 1 апреля 1981 года в Ашхабаде не было, а 23:30 тридцатого сентября были дважды — конструктор взял первые. В 1900 году пояса ещё нет, смещение — местное солнечное время с долями минуты.'],
    'section 12, box 11': ['Первое декабря вернулось двенадцатым января, а 25-е не прочиталось вовсе.', 'в строке 1900 года потеряны 32 секунды смещения (раздел 11), а год 50 из toUTCString прочитан как 1950-й.'],
    'section 13, box 12': ['Подмена Intl.NumberFormat ничего не меняет — берётся встроенный объект. toLocaleDateString добавляет дату к часу и запрещает timeStyle.', '«1,5,2,5» не прочитать.'],
    'section 14, box 13': ['у туркменского «i» и «I» — обычная пара.'],
    'section 15': ['По шагам toLocaleString каждый раз создаёт форматировщик.', 'Цифры ваши будут другими, вывод один: в цикле — один объект.', 'многое из того, на чём мы спотыкались пять дней.'],
    'section 16, box 15': ['Средняя оценка и даты повторений: сумма — точная, форматировщики — по одному, перенос дней — на MakeDay.', 'after не знает ни длин месяцев, ни високосных лет — их знает MakeDay. До «0.2» среднее не дошло в обоих случаях: деление округляет само.'],
    'section 17, boxes 3, 5, 9, 11': ['Тихие подмены: toFixed(2) и toLocaleString округляют по-разному; год 99 в конструкторе — это 1999; «31 февраля» — третье марта; toLocaleString("ru") читается назад другой датой.'],
    'captions of the schemes': ['0.3 и его сосед: 16 цифр не хватает, 17-я различает', '1.005 на трёх путях: «1.00», «1.01» и 1', 'new Date(2026, 13, 31) в Ашхабаде: от частей к значению времени'],
    'the goals': ['объяснять по шагам, почему 0.1 + 0.2 печатается семнадцатью цифрами, а 1.005 округляется по-разному;', 'знать, что в Math и Date стандарт требует точно, а что оставляет реализации;',
      'собирать дату из частей, как MakeDay и TimeClip, и видеть переходы местного времени;', 'понимать, что делают toLocaleString и соседи и чего они стоят в цикле.'],
  };
  for (const [where, list] of Object.entries(own)) check(list.every((s) => lectureText.includes(s)), `lecture, own words (${where}): missing ${list.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);

  // the days the lecture points to, read as text without tags
  const read = (p) => (p.endsWith('.html') ? builtSite.htmlOfFile(path.join(ROOT, p)) : fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const pageText = (p) => flat(read(p)).replace(/ :/g, ':');
  {
    const d1 = pageText('advanced/day-01/lecture.html'), d26 = pageText('advanced/day-26/lecture.html');
    check(hasAll(d1, ['4.4.25 Number object обёртка new Number(…) день 30', '4.4.30 BigInt object обёртка для BigInt день 30']) && d26.includes('20–21 функции ECMA-262, зависящие от локали день 30')
      && says('День 1 отложил на сегодня объекты Number и BigInt, день 26 — функции, зависящие от локали.'),
    'lecture 1: day 1 left the Number and BigInt objects, day 26 the locale sensitive functions to day 30');
    const i21 = pageText('intermediate/day-21/lecture.html');
    check(i21.includes('MakeDay (21.4.1.28)') && hasAll(i21, ['asIntN', 'asUintN']) && says('MakeDay видели на дне 21 курса 2') && lectureFlat.includes('asIntN, asUintN (курс 2, день 21)'),
      'lecture 1, reference table: day 21 of course 2 showed MakeDay and asIntN, asUintN');
    const e5 = pageText('essentials/day-05/lecture.html'), e6 = pageText('essentials/day-06/lecture.html');
    check(hasAll(e5, ['MAX_SAFE_INTEGER', 'toFixed', 'new Date']) && hasAll(e6, ['Number.EPSILON', 'toFixed', 'new Date']) && says('Числа и даты мы знаем с Essentials') && lectureFlat.includes('константы и проверки (Essentials)'),
      'lecture 1, reference table: Essentials (days 5 and 6) had numbers, their constants and dates');
    const d28 = pageText('advanced/day-28/lecture.html'), d29 = pageText('advanced/day-29/lecture.html');
    check(d28.includes('Intl.ListFormat') && d29.includes('Завтра — день 30: числа и даты по спецификации и функции, зависящие от локали.') && d29.includes('Карточки 2.0')
      && says('Для людей — ListFormat дня 28', '«Карточки 2.0»: итог недели'), 'lecture 13, 16: ListFormat is of day 28, day 29 promised this day, the cards are those of the module');
    const plan = read('docs/plan-3-advanced.md').replace(/`/g, '').replace(/\s+/g, ' ');
    check(plan.includes('| 30 | A7 | Числа и даты по спецификации, функции, зависящие от локали |') && plan.includes('| 31 | A8 | Наследие и совместимость: приложение B, with, устаревшие методы |')
      && plan.includes('Практика: 0.1 + 0.2 и как Number.prototype.toString выбирает цифры, toFixed и toPrecision на краях, Math.sumPrecise против reduce, toLocaleString в цикле против одного Intl.NumberFormat')
      && says('Завтра — день 31: наследие и совместимость, приложение B ECMA-262, with и устаревшие методы.', 'Модуль «Intl целиком; числа и даты по спецификации» — пятый, последний день.'),
    'lecture 1, 17: the plan — day 30 and its practice, day 31');
  }

  // the self-check: the answers are hidden, so they are read from the page as text without tags
  {
    const sc = lectureFlat.slice(lectureFlat.indexOf('Почему 0.1 + 0.2 печатается семнадцатью цифрами?'));
    check(hasAll(sc, ['Почему (1.005).toFixed(2) — «1.00», а (1.005).toLocaleString("en", { maximumFractionDigits: 2 }) — «1.01»?', 'Чем пустая сумма Math.sumPrecise([]) отличается от [].reduce((a, b) => a + b, 0)',
      'Что вернёт new Date(2026, 13, 31) и какая операция это сделала?', 'Почему new Date(NaN).toLocaleString("bad_tag") не бросает?']) && outputs.includes('Invalid Date | RangeError: Invalid language tag: bad_tag | RangeError: Invalid language tag: bad_tag')
      && outputs.includes('2026,13,31 → 2027-03-03T00:00 true') && outputs.includes('1.00 1.01 1 100.49999999999999'), 'lecture, self-check: the five questions, and the boxes that answer three of them');
    check(hasAll(sc, ['Шаг 5 Number::toString ищет самую короткую запись, которая читается назад. Это число — сосед 0.3, и шестнадцати цифр, чтобы их различить, мало.',
      'toFixed берёт точное двоичное значение, 1.00499…, а ToIntlMathematicalValue — десятичную запись «1.005», и это ничья.', 'Она -0 (шаг 11), а reduce вернёт своё начальное значение, 0.',
      'Третье марта 2027 года: MakeDay перенесла месяц 13 в февраль 2027 года, а 31-й день — в март.', 'Шаг 4 раздела 20.4.1 возвращает «Invalid Date» раньше, чем шаг 5 разберёт тег.']),
    'lecture, self-check: the five answers are those of sections 2, 5, 8, 10 and 13 (checked by the boxes and the steps above)');
  }

  // the reference table holds every row of the plan as a link with its mark, every anchor exists
  {
    const lecture = read('advanced/day-30/lecture.html');
    const refTable = lecture.slice(lecture.indexOf('<div class="ref">'), lecture.indexOf('<div class="cheatsheet">'));
    const plan = { 262: fs.readFileSync(path.join(ROOT, 'docs/coverage/ecma262.csv'), 'utf8'), 402: fs.readFileSync(path.join(ROOT, 'docs/coverage/ecma402.csv'), 'utf8') };
    const dayRows = Object.fromEntries([262, 402].map((k) => [k, plan[k].split('\n').map(csvLine).filter((c) => c[6] === '3' && c[7] === '30')]));
    const inTable = (k) => [...refTable.matchAll(new RegExp(`<tr><td><a href="https://tc39\\.es/ecma${k}/2026/#([\\w.%-]+)">`, 'g'))].map((m) => decodeURIComponent(m[1]));
    const missing = [262, 402].flatMap((k) => dayRows[k].map((c) => c[0]).filter((id) => !inTable(k).includes(id)));
    check(dayRows[262].length === 20 && dayRows[402].length === 18 && inTable(262).length === 20 && inTable(402).length === 18 && missing.length === 0,
      `plan: the rows of day 30 — ${dayRows[262].length} of ECMA-262 and ${dayRows[402].length} of ECMA-402, ${inTable(262).length} + ${inTable(402).length} rows in the reference table, missing: ${missing.join(', ') || 'none'}`);
    const fullPlan = [262, 402].flatMap((k) => dayRows[k].filter((c) => c[9] === 'подробно').map((c) => c[0])).sort();
    const marked = [262, 402].flatMap((k) => [...refTable.matchAll(new RegExp(`ecma${k}/2026/#([\\w.%-]+)">[^<]*</a></td><td>.*?</td><td><span class="mark mark-full">`, 'g'))].map((m) => decodeURIComponent(m[1]))).sort();
    check(fullPlan.length === 4 && same(fullPlan, marked), `plan: the 4 rows "подробно" (21.1, 21.3, 21.4.1, 20) are marked so in the table ${JSON.stringify(marked)}`);
    // the whole text of the link of each row is the number and the title of the map
    const linkText = (k, id) => textOf((refTable.match(new RegExp(`<tr><td><a href="https://tc39\\.es/ecma${k}/2026/#${id.replace(/[.%]/g, '\\$&')}">(.*?)</a>`)) || [])[1] ?? '').replace(/\s+/g, ' ').trim();
    const wrongTitle = [262, 402].flatMap((k) => dayRows[k].filter((c) => linkText(k, c[0]) !== `${c[1]} ${c[2]}`.replace(/\s+/g, ' ')).map((c) => c[1]));
    check(wrongTitle.length === 0, `plan: every row is named by its number and title from the map, the whole text of its link ${wrongTitle.join(', ')}`);
    const sections = items.filter((x) => x.kind === 'h2' && x.section).map((x) => x.section);
    const pointed = [...textOf(refTable).matchAll(/раздел(?:ы)? ([\d–, ]+)/g)].flatMap((m) => m[1].match(/\d+/g).map(Number));
    check(sections.length === 17 && pointed.length === 46 && pointed.every((x) => x >= 2 && x <= 15), `plan: the pointers of the table (${pointed.length}) lead to sections 2–15 of the 17: ${pointed.filter((x) => x < 2 || x > 15).join(', ') || 'all right'}`);
    for (const k of [262, 402]) {
      const anchors = new Set([...lecture.matchAll(new RegExp(`https://tc39\\.es/ecma${k}/2026/#([\\w.%-]+)`, 'g'))].map((m) => decodeURIComponent(m[1])));
      const gone = [...anchors].filter((a) => !S[k].includes(`id="${a}"`));
      const named = [...lecture.matchAll(new RegExp(`<a href="https://tc39\\.es/ecma${k}/2026/#([\\w.%-]+)">([0-9][0-9.]*)[ <]`, 'g'))].map((m) => [decodeURIComponent(m[1]), m[2]]);
      const wrongNum = named.filter(([id, s]) => num(k, id) !== s).map(([id, s]) => `${s}≠${num(k, id)} (${id})`);
      const want = k === 262 ? [40, 43] : [20, 18];
      check(anchors.size === want[0] && gone.length === 0 && named.length === want[1] && wrongNum.length === 0,
        `links of ECMA-${k} 2026: ${anchors.size} anchors (not in its text: ${gone.join(', ') || 'none'}), ${named.length} links whose text starts with a number (wrong: ${wrongNum.join(', ') || 'none'})`);
    }
    const footer = lecture.slice(lecture.indexOf('<div class="sources">'));
    const mdnLinks = (lecture.match(/developer\.mozilla\.org/g) || []).length;
    check(['<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toString">MDN Web Docs</a>', 'Mozilla Contributors',
      'спецификации\n<a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a> и <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>'].every((s) => footer.includes(s)) && mdnLinks === 1,
    `links: the footer names the MDN pages, ECMA-262 2026 and ECMA-402 2026; MDN is linked once, in the footer (${mdnLinks})`);
  }

  console.log(`\nchecks: ${checked}, ${bad ? `PROBLEMS ${bad}` : 'all match'}`);
  process.exit(bad ? 1 : 0);
})();
