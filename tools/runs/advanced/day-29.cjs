// Course 3, day 29, in Chrome: Intl.DisplayNames (the constructor, of by steps, the case of the code, languageDisplay and
// style), Intl.DurationFormat (four styles, units and their display, the digital view, what may be passed, sign, parts and
// list) and Intl.Segmenter (graphemes, Segments, words and sentences); a language that is "there" without its words; the
// cards. Every block of the lecture runs as main.js of a folder on http://127.0.0.1 — the index.html of the lecture of
// day 22 (the lecture sends the student there, as before). Output is awaited up to the number of lines of the result-box.
// The context is Ashgabat time, Russian; one experiment repeats in an English one.
//   node tools/runs/advanced/day-29.cjs            every block: output; checks below
//   node tools/runs/advanced/day-29.cjs --quiet    only the checks
// The source of the day is ECMA-402 2026: tools/.cache/ecma402-2026.html; links go to https://tc39.es/ecma402/2026/#….
// One link goes to the Temporal proposal: tools/.cache/proposal-temporal-2026-11-30.html (its page of that day).
// Checks: a result-box after a block equals its output; the cheatsheet runs without output; the experiments behind the
// text — options may be left out everywhere but in DisplayNames, the grammar and the case of every kind of code (all
// two-letter regions), the twelve fields, dialect and style, the words of DurationFormat are those of NumberFormat with
// style "unit" joined by ListFormat, the ten units in the order of table 20 with their display, what numeric hours do to
// minutes and seconds (and what MDN says), fractions and trunc, no carry, separators, every kind of value format takes or
// refuses and that the texts of its errors are those of Temporal.Duration.from, the minus of the first part, the
// supported languages without words (uz, kk, az; in a Russian and in an English browser) — of 18 252 codes uz names only
// itself, graphemes against code points,
// Segments and its iterator, isWordLike, boundaries that differ between Chrome and Node, the error table holds the
// messages of Chrome; the Turkmen names and units of section 16 are those of CLDR — the Intl of Node with full ICU (this
// process); the numbers and words of the three schemes; every English quote of the lecture («…») is in the clauses of
// ECMA-402 of the day, the 19 MDN pages, the output of Chrome or the code of the lecture, and the quotes it gives to MDN
// stand in their places and on their own page; the texts of ECMA-402, MDN and the Temporal proposal it retells; every step
// and section number it names; the days it points to say what it says; the reference table holds all 90 rows of the day's
// plan (71 of ECMA-402, 19 of MDN) with their marks and titles, every anchor exists and every link whose text starts with
// a number names the section of that number; the footer. The notes: each of their 3 blocks prints what the comments of its
// console.log lines say; homework 1 — five outputs to predict; 2 — five errors with the texts of Chrome and their steps;
// 3 — the reference lessonTime(minutes, lang) in three languages, "" for zero and «0 минут»; 4 — the reference
// textInfo(text, lang); their English quotes (one of ECMA-402, two of MDN in their places), what they retell, the steps of
// their tables and the footer.
// The limits: for thirteen general sentences of the lecture and the notes a search for what would break them — fractions,
// parts without unit, isWordLike, the case of fields, errors against fallback (18 000 codes), display by default, zero
// against every set of options, the capital letters of names, recalculation (4000 durations), groups of digits, narrow.
// The tasks: the 3 blocks to predict print what EXPECT says; every line of the 6 examples holds with the reference
// solutions (SOLUTIONS, an awaited check) and every wrong solution of WRONG fails at least one line of its example; the
// experiments of the criteria — the language of the browser behind "ky", the Turkish i, rounding without trunc, a zero that
// is always shown, code units against graphemes, what containing returns, the grammar of canonicalCode against Chrome (3000
// codes), the languages of Chrome without words (the same seven in a Russian, an English and a Turkish browser) and what
// is left of their names; the Turkmen words by CLDR (Node); their 2 quotes of ECMA-402 in their places, the sections they
// ask for, the link 12.5.1 and the footer.
// MDN is read from tools/.cache/mdn-day-29 — the 19 pages of the day at one commit of mdn/content (29.11.2026, the hash
// is in its file COMMIT). To get the pages again:
// https://raw.githubusercontent.com/mdn/content/<COMMIT>/files/en-us/web/javascript/<path>/index.md
// Playwright comes from NODE_PATH, see the header of tools/check-day.sh.
const { chromium } = require('playwright');
const builtSite = require('../../lib/site.cjs'); // the built site (site/out) — stage 4 of the move to Next.js
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.join(__dirname, '../../..');
const MDN_DIR = path.join(ROOT, 'tools/.cache/mdn-day-29');
const DAY = path.join(ROOT, 'advanced/day-29');
const DAY22 = path.join(ROOT, 'advanced/day-22');
const SPEC = path.join(ROOT, 'tools/.cache/ecma402-2026.html');
const TEMPORAL = path.join(ROOT, 'tools/.cache/proposal-temporal-2026-11-30.html');
const ORIGIN = 'http://127.0.0.1:5594';
const quiet = process.argv.includes('--quiet');
// a block of the tasks without an example: its output by "tasks #index" (js blocks of the page); the tasks ask to predict
// these (Chrome, Russian context)
const EXPECT = {
  'tasks #0': ['Узбекистан | uz | undefined | RangeError', 'узбекский | узбекский (кириллица) | доллар США | RangeError | RangeError'],
  'tasks #1': ['61 минута | 2 часа | 2 часа 0 минут | ""', '0:00:61 | 5:00 | 0:00:09,99 | -2 часа 1 минута'],
  'tasks #2': ['4 2 5 2 2', 'kitap , 7 undefined false'],
};
// reference solutions of the tasks: every "expression;   // value" line of an example must give the comment; the check is
// awaited, so a line may await too
const SOLUTIONS = {
  languageMenu: `function languageMenu(codes) {
  const OWN = { tk: "türkmen dili" };
  return codes.map((code) => {
    const dn = new Intl.DisplayNames(code, { type: "language", fallback: "none" });
    const name = OWN[code] ?? (dn.resolvedOptions().locale === code ? dn.of(code) : undefined);
    return name ? name[0].toLocaleUpperCase(code) + name.slice(1) : code;
  });
}`,
  studyTime: `function studyTime(seconds, lang) {
  const d = Temporal.Duration.from({ seconds }).round({ largestUnit: "days", smallestUnit: "minutes", roundingMode: "trunc" });
  if (lang === "tk") {
    const parts = [[d.days, "gün"], [d.hours, "sagat"], [d.minutes, "minut"]].filter(([n]) => n).map((p) => p.join(" "));
    return parts.join(", ") || "0 minut";
  }
  return new Intl.DurationFormat(lang, { style: "long", minutesDisplay: d.blank ? "always" : "auto" }).format(d);
}`,
  clipText: `function clipText(text, max, lang) {
  const letters = (t) => [...new Intl.Segmenter(lang).segment(t)].length;
  if (letters(text) <= max) return text;
  let out = "", tail = "";
  for (const { segment, isWordLike } of new Intl.Segmenter(lang, { granularity: "word" }).segment(text)) {
    if (letters(out + tail + segment) > max - 1) break;
    if (isWordLike) { out += tail + segment; tail = ""; } else tail += segment;
  }
  return out + "…";
}`,
  wordAt: `function wordAt(text, index, lang) {
  const x = new Intl.Segmenter(lang, { granularity: "word" }).segment(text).containing(index);
  if (!x?.isWordLike) return text;
  return text.slice(0, x.index) + "[" + x.segment + "]" + text.slice(x.index + x.segment.length);
}`,
  canonicalCode: `function canonicalCode(type, code) {
  const bad = () => { throw new RangeError("bad code of " + type); };
  const s = String(code);
  if (type === "region") return /^([a-z]{2}|[0-9]{3})$/i.test(s) ? s.toUpperCase() : bad();
  if (type === "script") return /^[a-z]{4}$/i.test(s) ? s[0].toUpperCase() + s.slice(1).toLowerCase() : bad();
  if (type === "calendar") return /^[a-z0-9]{3,8}(-[a-z0-9]{3,8})*$/i.test(s) ? s.toLowerCase() : bad();
  return /^[a-z]{3}$/i.test(s) ? s.toUpperCase() : bad();
}`,
  nameOf: `function nameOf(type, code) {
  return new Intl.DisplayNames("ru", { type }).of(canonicalCode(type, code));
}`,
  hasWords: `function hasWords(lang) {
  const base = (l) => new Intl.Locale(l).language;
  const own = new Intl.DurationFormat().resolvedOptions().locale;
  if (base(new Intl.DurationFormat(lang).resolvedOptions().locale) !== base(lang)) return false;
  if (base(lang) === base(own)) return true;
  const word = (l, unit) => new Intl.NumberFormat(l, { style: "unit", unit, unitDisplay: "long" }).formatToParts(1).find((p) => p.type === "unit")?.value;
  return ["year", "month", "day", "hour", "minute", "second"].some((u) => word(lang, u) !== word(own, u));
}`,
};
// wrong solutions: [the function, what is wrong, a piece of the reference solution, what stands there instead]; each must
// fail at least one line of the example
const WRONG = [
  ['languageMenu', 'the name in the language of the page', 'new Intl.DisplayNames(code, {', 'new Intl.DisplayNames("ru", {'],
  ['languageMenu', 'the locale is not checked', '(dn.resolvedOptions().locale === code ? dn.of(code) : undefined)', 'dn.of(code)'],
  ['languageMenu', 'no table for tk', '{ tk: "türkmen dili" }', '{}'],
  ['languageMenu', 'no capital letter', 'name[0].toLocaleUpperCase(code)', 'name[0]'],
  ['languageMenu', 'supportedLocalesOf of Segmenter instead of the locale', 'dn.resolvedOptions().locale === code', 'Intl.Segmenter.supportedLocalesOf(code).length > 0'],
  ['studyTime', 'no balancing', 'largestUnit: "days", ', ''],
  ['studyTime', 'no trunc', ', roundingMode: "trunc"', ''],
  ['studyTime', 'zero is empty', 'd.blank ? "always" : "auto"', '"auto"'],
  ['studyTime', 'minutes are always shown', 'd.blank ? "always" : "auto"', '"always"'],
  ['studyTime', 'hours instead of days', 'largestUnit: "days"', 'largestUnit: "hours"'],
  ['studyTime', 'seconds are kept', ', smallestUnit: "minutes", roundingMode: "trunc"', ''],
  ['studyTime', 'no Turkmen zero', ' || "0 minut"', ''],
  ['studyTime', 'no table for tk', 'if (lang === "tk")', 'if (false)'],
  ['clipText', 'the length in code units', '[...new Intl.Segmenter(lang).segment(t)].length', 't.length'],
  ['clipText', 'the length in code points', '[...new Intl.Segmenter(lang).segment(t)].length', '[...t].length'],
  ['clipText', 'the ellipsis is not counted', '> max - 1', '> max'],
  ['clipText', 'words are cut', 'if (isWordLike) { out += tail + segment; tail = ""; } else tail += segment;', 'for (const c of tail + segment) out += c; tail = "";'],
  ['clipText', 'a text of exactly max is cut', '<= max', '< max'],
  ['clipText', 'stops at the first word', 'tail = ""; } else', 'tail = ""; break; } else'],
  ['wordAt', 'not a word is marked too', 'if (!x?.isWordLike) return text;', 'if (!x) return text;'],
  ['wordAt', 'an index outside throws', '!x?.isWordLike', '!x.isWordLike'],
  ['wordAt', 'graphemes instead of words', 'granularity: "word"', 'granularity: "grapheme"'],
  ['wordAt', 'the index of the cursor instead of the segment', 'text.slice(0, x.index)', 'text.slice(0, index)'],
  ['wordAt', 'the tail by the cursor', 'text.slice(x.index + x.segment.length)', 'text.slice(index + x.segment.length)'],
  ['canonicalCode', 'no case', '? s.toUpperCase() : bad();\n  if (type === "script")', '? s : bad();\n  if (type === "script")'],
  ['canonicalCode', 'no digits in regions', '([a-z]{2}|[0-9]{3})', '[a-z]{2}'],
  ['canonicalCode', 'two digits are a region', '[0-9]{3}', '[0-9]{2,3}'],
  ['canonicalCode', 'three letters are a region', '([a-z]{2}|[0-9]{3})', '[a-z0-9]{2,3}'],
  ['canonicalCode', 'a script in capitals', 's[0].toUpperCase() + s.slice(1).toLowerCase()', 's.toUpperCase()'],
  ['canonicalCode', 'a calendar of two letters', '/^[a-z0-9]{3,8}(', '/^[a-z0-9]{2,8}('],
  ['canonicalCode', 'a calendar part of nine characters', '/^[a-z0-9]{3,8}(', '/^[a-z0-9]{3,}('],
  ['canonicalCode', 'a calendar with an underscore', '(-[a-z0-9]{3,8})*', '([-_][a-z0-9]{3,8})*'],
  ['canonicalCode', 'a calendar of one part', '(-[a-z0-9]{3,8})*', ''],
  ['canonicalCode', 'a calendar in capitals', 's.toLowerCase() : bad()', 's.toUpperCase() : bad()'],
  ['canonicalCode', 'a currency in small letters', 'return /^[a-z]{3}$/i.test(s) ? s.toUpperCase()', 'return /^[a-z]{3}$/i.test(s) ? s.toLowerCase()'],
  ['canonicalCode', 'a script without its grammar', '/^[a-z]{4}$/i.test(s) ?', 'true ?'],
  ['canonicalCode', 'a script of any four characters', '/^[a-z]{4}$/i', '/^.{4}$/i'],
  ['canonicalCode', 'an empty script is let through', '/^[a-z]{4}$/i', '/^([a-z]{4})?$/i'],
  ['canonicalCode', 'a currency without its grammar', 'return /^[a-z]{3}$/i.test(s) ?', 'return true ?'],
  ['canonicalCode', 'a TypeError instead of a RangeError', 'throw new RangeError(', 'throw new TypeError('],
  ['canonicalCode', 'a region without its grammar', '/^([a-z]{2}|[0-9]{3})$/i.test(s) ?', 'true ?'],
  ['nameOf', 'the code as it is', 'canonicalCode(type, code)', 'code'],
  ['hasWords', 'only supportedLocalesOf', 'const base =', 'return Intl.DurationFormat.supportedLocalesOf(lang).length > 0; const base ='],
  ['hasWords', 'only the resolved locale', 'const word =', 'return true; const word ='],
  ['hasWords', 'the own name of the language', 'const base =', 'return new Intl.DisplayNames(lang, { type: "language", fallback: "none" }).of(lang) !== undefined; const base ='],
  ['hasWords', 'the language of the browser is compared with itself', 'if (base(lang) === base(own)) return true;', ''],
  ['hasWords', 'a substituted language has words', '!== base(lang)) return false;', '!== base(lang)) return true;'],
  ['hasWords', 'every word must differ', '.some((u)', '.every((u)'],
];
const checkable = (code, wrong) => {
  const sol = { ...SOLUTIONS, ...wrong };
  const names = Object.keys(sol).filter((n) => code.includes(`${n}(`) || (n === 'canonicalCode' && code.includes('nameOf(')));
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
// each time, Russian (or the locale given), Ashgabat time.
async function runFolder(b, files, { lines = 0, ms = 15000, settle = 150, locale = 'ru-RU' } = {}) {
  const ctx = await b.newContext({ timezoneId: 'Asia/Ashgabat', locale });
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
const hasAll = (text, words) => words.every((w) => text.includes(w));
// the same without any whitespace on both sides — the spec puts spaces around « », ( ) and . freely
const nows = (s) => s.replace(/\s+/g, '');
const hasNows = (text, words) => words.every((w) => nows(text).includes(nows(w)));
// the numbers of every step whose own text holds the words, as the spec writes them: 1, a, i, 1, a, i, …
const stepPaths = (html, needle) => {
  const roman = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
  const fmt = (p) => p.map((n, i) => (i % 3 === 0 ? n : i % 3 === 1 ? String.fromCharCode(96 + n) : roman[n - 1])).join('.');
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
  check(js.length === 17 && js.filter((x) => x.file).length === 0 && js.filter((x) => x.cheat).length === 1
    && items.filter((x) => x.kind === 'code' && x.lang !== 'js').length === 0 && boxes.length === 16,
  `lecture: 17 js blocks (16 with a result-box and the cheatsheet), 16 result-boxes (${js.length}, ${boxes.length})`);
  check(!!indexHtml && indexHtml.includes('<script type="module" src="main.js"></script>') && lectureText.includes('Блоки запускаем в папке дня 22.'),
    'lecture 1: the blocks run in the folder of day 22 — its index.html loads main.js');
  const page = (main) => ({ 'index.html': indexHtml, 'main.js': main });

  // the result-boxes: the block before each one
  let last = null, n = 0;
  for (const it of items) {
    if (it.kind === 'h2') continue;
    if (it.kind === 'code') { last = it.cheat ? null : it; continue; }
    n++;
    const label = `lecture ${it.section}, box ${n}`;
    if (!last) { check(false, `${label}: no block before it`); continue; }
    const out = await runFolder(b, page(last.code), { lines: it.lines.length });
    if (!quiet) { console.log(`\n--- ${label}: ${last.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
    check(same(out, it.lines), `${label}: result-box = output ${JSON.stringify(out)}`);
    last = null;
  }
  check(n === 16, `lecture: every result-box had a block before it (${n})`);
  const outputs = boxes.flatMap((x) => x.lines);

  // the cheatsheet runs without output
  {
    const out = await runFolder(b, page(js.find((x) => x.cheat).code));
    check(out.length === 0, `lecture (cheatsheet) runs without output or error ${JSON.stringify(out)}`);
  }

  // the experiments behind the text
  const facts = await runFolder(b, page(`const err = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
const D = (type, o) => new Intl.DisplayNames("ru", { type, ...o });
const lower = (s) => s[0] === s[0].toLowerCase();
console.log(["tk", "ru", "tr", "en", "fa", "uz"].every((c) => lower(D("language").of(c))), ["TMT", "USD", "RUB"].every((c) => lower(D("currency").of(c))), ["Latn", "Cyrl", "Arab"].every((c) => lower(D("script").of(c))), ["year", "month", "day"].every((c) => lower(D("dateTimeField").of(c))), lower(D("calendar").of("persian")), ["TM", "TR", "RU", "IR", "419"].some((c) => lower(D("region").of(c))));
console.log(["Collator", "DateTimeFormat", "DurationFormat", "ListFormat", "NumberFormat", "PluralRules", "RelativeTimeFormat", "Segmenter"].every((n) => { new Intl[n]("ru"); new Intl[n](); return Intl[n].length === 0; }), err(() => new Intl.Locale("ru")), "|", err(() => new Intl.DisplayNames("ru", undefined)), "|", err(() => new Intl.DisplayNames("ru", { type: undefined })), "|", err(() => new Intl.DisplayNames("ru", { type: "region", languageDisplay: "x" })));
console.log(["language", "region", "script", "currency", "calendar", "dateTimeField"].map((t) => err(() => D(t))).join(), err(() => D("city")).split(":")[0]);
const good = (type, list) => list.map((c) => err(() => D(type).of(c)).split(":")[0]).join();
console.log(good("region", ["TM", "T", "TMS", "12", "419", "1T", "tm"]), good("language", ["tk", "t", "turk", "turkmen", "tk-TM", "tk_TM", "tk-u-nu-arab", "tk-x-a"]), good("currency", ["TMT", "TM", "TMTT", "T1T"]), good("script", ["Latn", "Lat", "La1n"]));
const fields = ["era", "year", "quarter", "month", "weekOfYear", "weekday", "day", "dayPeriod", "hour", "minute", "second", "timeZoneName"];
console.log(fields.length, fields.every((c) => typeof D("dateTimeField").of(c) === "string"), good("dateTimeField", ["Hour", "hours", "dayperiod", "century"]), D("language").of("iw") === D("language").of("he"), err(() => D("region").of()) === err(() => D("region").of("undefined")));
const abc = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], none = (t) => D(t, { fallback: "none" });
let named = 0, lowNamed = 0, lowCode = 0;
for (const a of abc) for (const c of abc) { const code = a + c; if (none("region").of(code) === undefined) continue; named++; if (none("region").of(code.toLowerCase()) !== undefined) lowNamed++; if (D("region").of(code.toLowerCase()) === code.toLowerCase()) lowCode++; }
console.log(named > 200, lowNamed, lowCode === named, none("region").of("ZL"), D("region").of("ZL"));
console.log(["LATN", "latn", "lATN"].map((c) => none("script").of(c)).join("|"), ["GREGORY", "Persian"].map((c) => none("calendar").of(c)).join("|"), ["TK", "Tk", "RU"].every((c) => none("language").of(c) !== undefined), ["tmt", "Tmt", "usd"].every((c) => none("currency").of(c) !== undefined));
const L = (languageDisplay) => new Intl.DisplayNames("ru", { type: "language", languageDisplay });
console.log(L("dialect").of("ru-TM") === L("standard").of("ru-TM"), L("dialect").of("en-GB"), "|", L("standard").of("en-GB"), "|", ["US", "GB"].every((c) => D("region", { style: "short" }).of(c) !== D("region").of(c)), ["TM", "RU", "TR"].every((c) => D("region", { style: "short" }).of(c) === D("region").of(c)));
const F = (o, l = "ru") => new Intl.DurationFormat(l, o);
const unit = (n, u, unitDisplay, l = "ru") => new Intl.NumberFormat(l, { style: "unit", unit: u, unitDisplay }).format(n);
const join = (parts, style, l = "ru") => new Intl.ListFormat(l, { type: "unit", style }).format(parts);
console.log(F().resolvedOptions().style, ["long", "short", "narrow"].every((s) => ["ru", "en", "tr", "fr"].every((l) => [1, 2, 5, 21, 100].every((n) => F({ style: s }, l).format({ hours: n, minutes: n, seconds: n }) === join([unit(n, "hour", s, l), unit(n, "minute", s, l), unit(n, "second", s, l)], s, l)))), ["long", "short", "narrow", "digital"].map((s) => JSON.stringify(F({ style: s }).format({ hours: 0 }))).join());
const units = ["years", "months", "weeks", "days", "hours", "minutes", "seconds", "milliseconds", "microseconds", "nanoseconds"];
const seen = []; F(new Proxy({}, { get(t, k) { seen.push(k); } }));
console.log(seen.join(), units.every((u) => F({ style: "long", [u]: "long" }).resolvedOptions()[u + "Display"] === "always"), units.every((u) => F({ style: "long" }).resolvedOptions()[u + "Display"] === "auto"), units.every((u) => F({ style: "long" }).resolvedOptions()[u] === "long"));
console.log(["long", "short", "narrow"].flatMap((style) => ["numeric", "2-digit"].map((hours) => { const o = F({ style, hours }).resolvedOptions(); return [o.minutes, o.minutesDisplay, o.seconds, o.secondsDisplay].join("/"); })).filter((x, i, a) => a.indexOf(x) === i).join(), "|", ["long", "short", "narrow"].flatMap((minutes) => ["numeric", "2-digit"].map((hours) => err(() => F({ hours, minutes })))).filter((x, i, a) => a.indexOf(x) === i).join(), "|", ["numeric", "2-digit"].map((minutes) => F({ hours: "numeric", minutes }).resolvedOptions().minutes).join());
console.log(err(() => F({ days: "numeric" })), "|", err(() => F({ milliseconds: "2-digit" })).split(":")[0], "|", F({ style: "long", milliseconds: "numeric" }).format({ seconds: 1, milliseconds: 500 }), "|", F({ style: "long", milliseconds: "numeric" }).resolvedOptions().milliseconds, "|", err(() => F({ milliseconds: "numeric", millisecondsDisplay: "always" })).split(":")[0]);
const dig = (d, o, l) => F({ style: "digital", ...o }, l).format(d);
console.log(dig({ minutes: 90 }), dig({ seconds: 75 }), dig({ hours: 1234 }), dig({ hours: 100000, minutes: 5 }), dig({ hours: 1 }), dig({ hours: 1, seconds: 7 }, { minutesDisplay: "auto" }), dig({ hours: 1, minutes: 5 }, { secondsDisplay: "auto" }));
let cut = 0, total = 0;
for (let ms = 0; ms < 1000; ms++) { total++; if (dig({ seconds: 59, milliseconds: ms }, { fractionalDigits: 1 }) === "0:00:59," + Math.trunc(ms / 100)) cut++; }
console.log(cut === total, dig({ seconds: 59, milliseconds: 999 }, { fractionalDigits: 0 }), dig({ seconds: 1, milliseconds: 1999 }, { fractionalDigits: 1 }));
console.log(["en", "ru", "fr", "de", "fi", "da", "id"].map((l) => l + dig({ hours: 1, minutes: 5 }, {}, l).replace(/[0-9]/g, "")).join(" "), F({ style: "digital" }, "ru-u-nu-arab").resolvedOptions().numberingSystem, F({ style: "digital" }, "ru-u-ca-persian-nu-arab").resolvedOptions().locale);
const long = F({ style: "long" });
const T = (f) => err(f).split(":")[0];
console.log([undefined, null, true, 90, 1n, Symbol(), "1 час", "", "90"].map((d) => T(() => long.format(d))).join(), "|", [{}, [], { minute: 1 }, { hours: 1.5 }, { hours: NaN }, { hours: Infinity }, { hours: "x" }, { hours: 1n }, { hours: 1, minutes: -1 }, { years: 2 ** 32 }, { seconds: 2 ** 53 }].map((d) => T(() => long.format(d))).join(), "|", [{ hours: "1" }, { hours: true }, { hours: undefined, minutes: 5 }, { years: 2 ** 32 - 1 }, { hours: -0 }].map((d) => T(() => long.format(d))).join());
console.log(["PT1H30M", "P1Y2M3DT4H", "-PT5M", "pt2h"].map((s) => long.format(s) === long.format(Temporal.Duration.from(s))).join(), long.formatToParts("PT1H30M").length, [{}, { hours: 1.5 }, { hours: 1, minutes: -30 }, "1 час", 90].every((d) => err(() => long.format(d)) === err(() => Temporal.Duration.from(d))));
const parts = (d, o) => F({ style: "long", ...o }).formatToParts(d);
const D3 = { hours: 1, minutes: 30, seconds: 5 };
console.log([{ hours: -1, minutes: -30 }, { minutes: -5, seconds: -7 }, { days: -1, hours: -2, minutes: -3 }].every((d) => parts(d).filter((p) => p.type === "minusSign").length === 1 && parts(d)[0].type === "minusSign"), dig({ minutes: -5 }), F({ style: "long", hoursDisplay: "always" }).format({ minutes: -5 }), "|", parts(D3).map((p) => p.value).join("") === long.format(D3), [...new Set(parts(D3).map((p) => p.unit))].join(), parts(D3).filter((p) => !p.unit).every((p) => p.type === "literal"));
console.log(JSON.stringify(parts(D3).filter((p) => !p.unit).map((p) => p.value)) === JSON.stringify(new Intl.ListFormat("ru", { type: "unit", style: "long" }).formatToParts(["а", "б", "в"]).filter((p) => p.type === "literal").map((p) => p.value)), F({ style: "digital" }, "en").format({ days: 1, hours: 2 }) === join([unit(1, "day", "short", "en"), "2:00:00"], "short", "en"), F({ style: "narrow" }, "en").format({ months: 2, minutes: 5 }), F({ style: "short" }, "en").format({ hours: 1, minutes: 46, seconds: 40 }), "|", F({ style: "long" }, "fr-FR").format({ hours: 1, minutes: 46, seconds: 40 }).replace(/\\s/g, " "));
console.log(["tk", "uz", "kk", "az", "tr", "fa"].map((l) => l + Intl.DurationFormat.supportedLocalesOf(l).length + Intl.DisplayNames.supportedLocalesOf(l).length + Intl.Segmenter.supportedLocalesOf(l).length).join(), ["uz", "kk", "az"].map((l) => F({ style: "long" }, l).format({ hours: 1, minutes: 30 })).join(" | "), "|", ["uz", "kk", "az"].map((l) => new Intl.DisplayNames(l, { type: "language" }).of("tk")).join(), ["uz", "kk", "az"].map((l) => new Intl.DisplayNames(l, { type: "region" }).of("TM")).join(), new Intl.PluralRules("uz").select(30), new Intl.PluralRules("ru").select(30));
const G = (s) => [...new Intl.Segmenter("ru").segment(s)].map((x) => x.segment);
const hand = String.fromCodePoint(0x1F44D, 0x1F3FD), flag = String.fromCodePoint(0x1F1F9, 0x1F1F2);
console.log([hand + flag, "ё".normalize("NFD"), "\\r\\n"].map((s) => [s.length, [...s].length, G(s).length].join("/")).join(" "), [..."ё".normalize("NFD")].length, ["Привет", "dünýä", "çörek"].every((s) => G(s).length === s.length && G(s.normalize("NFD")).join("") === s.normalize("NFD") && G(s.normalize("NFD")).length === s.length), ("Привет " + hand + "!").slice(0, 8).isWellFormed(), [...("Привет " + hand + "!")].slice(0, 8).join("") === "Привет " + String.fromCodePoint(0x1F44D), [...new Intl.Segmenter().segment(hand + flag)].map((x) => x.index).join());
console.log(err(() => new Intl.Segmenter("ru", "word")), "|", err(() => new Intl.Segmenter("ru", null)), "|", err(() => new Intl.Segmenter("ru", { granularity: "letter" })), "|", ["grapheme", "word", "sentence"].map((granularity) => new Intl.Segmenter("ru", { granularity }).resolvedOptions().granularity).join(), new Intl.Segmenter("tk-u-nu-arab-ca-persian").resolvedOptions().locale);
const s = new Intl.Segmenter("tk", { granularity: "word" }).segment("Salam, dünýä!");
console.log([...s].map((x) => x.index + x.segment + (x.isWordLike ? "+" : "")).join("|"), [9, 7, 11].map((i) => s.containing(i).index).join(), s.containing(0.9).index, s.containing(NaN).index, s.containing(Infinity), s.containing(-0.5).index, s[Symbol.iterator]() === s[Symbol.iterator](), Object.getPrototypeOf(Object.getPrototypeOf(s[Symbol.iterator]())) === Iterator.prototype, ["map", "filter", "take", "drop", "toArray", "forEach"].every((k) => typeof s[Symbol.iterator]()[k] === "function"), Object.keys(s.containing(0)).join());
console.log(["grapheme", "sentence"].some((granularity) => "isWordLike" in new Intl.Segmenter("tk", { granularity }).segment("suw").containing(0)), [undefined, null, 12.5].map((v) => [...new Intl.Segmenter("tk").segment(v)].map((x) => x.segment).join("")).join(), err(() => new Intl.Segmenter("tk").segment(Symbol())).split(":")[0]);
const W = (l, t) => [...new Intl.Segmenter(l, { granularity: "word" }).segment(t)].filter((x) => x.isWordLike).map((x) => x.segment);
console.log(["ja", "ru", "tk", "en"].map((l) => W(l, "吾輩は猫である。").length).join(), W("zh", "编程").join(), W("ru", "node.js").join(), W("ru", "a:b").join(), W("ru", "don't 3,5 12:30").join(), [...new Intl.Segmenter("tk", { granularity: "word" }).segment("Salam, dünýä!")].length);
const S = (l, t) => [...new Intl.Segmenter(l, { granularity: "sentence" }).segment(t)].map((x) => x.segment.trim());
console.log(S("ru", "Живу на ул. Пушкина.").join("|"), S("en", "Mr. Smith came.").join("|"));
console.log([err(() => new Intl.DisplayNames("ru")), err(() => D("city")), err(() => D("region").of("TKM")), err(() => Intl.DurationFormat("ru")), err(() => F({ fractionalDigits: 10 })), err(() => F({ hours: "numeric", minutes: "long" })), err(() => long.format({ hours: 1.5 })), err(() => new Intl.Segmenter("ru", { granularity: "letter" }))].join(" | "));
console.log(dig({ hours: 1, minutes: 5, seconds: 7 }), long.format({ hours: 1, minutes: 5, seconds: 7 }), "|", unit(1, "hour", "long"), unit(5, "minute", "long"), unit(7, "second", "long"), "|", F({ style: "digital" }).formatToParts({ hours: 1, minutes: 5, seconds: 7 }).map((p) => p.value).join("·"));
console.log(Object.getOwnPropertyNames(Intl).filter((k) => /^[A-Zv]/.test(k) && typeof Intl[k] === "function").join());`), { lines: 29 });
  const F = (i) => facts[i] ?? '';
  const says = (...parts) => parts.every((p) => lectureText.includes(p));
  check(facts.length === 29, `the experiments print 29 lines (${facts.length})`);
  check(F(0) === 'true true true true true false' && says('Имена языков и письменностей в русском — с маленькой буквы: подпись в начале строки правите сами.'),
    `lecture 2: in Russian the names of languages and scripts begin with a small letter (of the others it is not said: see the limits) ${JSON.stringify(F(0))}`);
  check(F(1) === 'true ok | TypeError: invalid_argument | TypeError: invalid_argument | RangeError: Value x out of range for Intl.DisplayNames options property languageDisplay'
    && says('Классы дней 26–28 прощали пропущенные настройки, этот — нет.', 'Оба аргумента обязательны, поэтому length — 2.', 'languageDisplay читается всегда (шаг 17), но хранится только при type: "language" (шаг 20).'),
  `lecture 3: the other eight constructors (length 0) and Locale take no options, DisplayNames throws without them and without type; languageDisplay is checked for any type ${JSON.stringify(F(1))}`);
  check(F(2) === 'ok,ok,ok,ok,ok,ok RangeError' && says('Видов шесть: language, region, script, currency, calendar и dateTimeField.'),
    `lecture 2: six types, another one is a RangeError ${JSON.stringify(F(2))}`);
  check(F(3) === 'ok,RangeError,RangeError,RangeError,ok,RangeError,ok ok,RangeError,RangeError,ok,ok,RangeError,RangeError,RangeError ok,RangeError,RangeError,RangeError ok,RangeError,RangeError'
    && says('Код страны — две буквы или три цифры; «TKM» из трёх букв не проходит грамматику даже при fallback: "none".', '-u- в коде языка запрещено'),
  `lecture 4: the grammar of the codes — a region is two letters or three digits, no extension in a language, a currency is three letters, a script four ${JSON.stringify(F(3))}`);
  check(F(4) === '12 true RangeError,RangeError,RangeError,RangeError true true'
    && says('Старый код iw шаг 1.c меняет на he (день 27)', 'поле даты — одно из двенадцати слов таблицы 19, регистр важен'),
  `lecture 4: twelve fields, their case matters; iw is he; of() is of("undefined") ${JSON.stringify(F(4))}`);
  check(F(5) === 'true 0 true undefined ZL' && says('Chrome приводит только язык и валюту.'),
    `lecture 5: of all two-letter regions with a name (more than 200) none has one in lower case — Chrome returns the code; ZL has none at all ${JSON.stringify(F(5))}`);
  check(F(6) === '|| | true true' && says('с письменностью и календарём — то же. Приводите код сами, до of.'),
    `lecture 5: no case of script and calendar is regularized, every case of language and currency is ${JSON.stringify(F(6))}`);
  check(F(7) === 'true британский английский | английский (Великобритания) | true true'
    && says('У ru-TM своего имени в данных нет — шаблон в обоих видах. style укорачивает только то, у чего короткое имя есть.'),
  `lecture 6: ru-TM is the same in dialect and standard; US and GB have a short name, TM, RU and TR have not ${JSON.stringify(F(7))}`);
  check(F(8) === 'short true "","","","0:00:00"'
    && says('Стилей четыре: long, short (по умолчанию), narrow, digital.', 'Слова склоняет NumberFormat с style: "unit".', 'Нулевая длительность — пустая строка, если ни у одной единицы нет показа always (раздел 8).'),
  `lecture 7: short is the default; long, short and narrow are NumberFormat unit parts joined by ListFormat (4 languages, 5 numbers); zero is "" except digital ${JSON.stringify(F(8))}`);
  const table20 = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds', 'milliseconds', 'microseconds', 'nanoseconds'];
  check(F(9) === `localeMatcher,numberingSystem,style,${table20.map((u) => `${u},${u}Display`).join()},fractionalDigits true true true`
    && says('обходит десять единиц таблицы 20', 'Единица не названа — общий стиль и показ auto, ноль не пишется (шаг 3.c); названа — always (шаг 2). При style: "digital" часы, минуты и секунды — always и без имени (шаг 3.a).', 'с полями years … nanoseconds'),
  `lecture 8: ten units in the order of table 20, each with its Display; named — always, not named — the common style and auto ${JSON.stringify(F(9))}`);
  check(F(10) === '2-digit/always/2-digit/always | RangeError: Invalid object : #<Object> | 2-digit,2-digit'
    && says('После hours: "numeric" минуты и секунды тоже числа (шаг 3.b), показ у них остаётся always, а шаг 9 делает их двузначными.',
      'числовых часов в этой фразе нет, а в Chrome и в тексте — always.', 'и сообщение Chrome об этом не говорит'),
  `lecture 8: after numeric or 2-digit hours minutes and seconds are 2-digit and always, whatever the style is; a word after a number is a RangeError ${JSON.stringify(F(10))}`);
  check(F(11) === 'RangeError: Value numeric out of range for Intl.DurationFormat options property days | RangeError | 1,5 секунды | numeric | RangeError'
    && says('У миллисекунд и меньших единиц numeric становится fractional с показом auto (шаг 4): они печатаются дробью ближайшей старшей единицы, обычно секунд.'),
  `lecture 8: days have no numeric, milliseconds no 2-digit; numeric milliseconds are the fraction of the seconds (resolvedOptions: numeric) and cannot be shown always ${JSON.stringify(F(11))}`);
  check(F(12) === '0:90:00 0:00:75 1234:00:00 100000:05:00 1:00:00 1:00:07 1:05' && says('Переноса нет и здесь: «0:90:00», только доли прибавляются к секундам — 59 секунд и 1500 миллисекунд дают «0:00:60,5». У числовых единиц группы цифр выключены (13.5.9, шаг 9).'),
    `lecture 9: no carry, no groups of digits; minutes stay between hours and seconds whatever their display is (13.5.12, 15.a) ${JSON.stringify(F(12))}`);
  check(F(13) === 'true 0:00:59 0:00:02,9' && says('Доли отбрасываются: roundingMode: "trunc" (13.5.11, шаг 14) — часы не покажут минуту, которая не прошла.'),
    `lecture 9: the fraction of a second is cut off — 1000 values with one digit, 59,999 with none, 1 s 1999 ms with one ${JSON.stringify(F(13))}`);
  check(F(14) === 'en:: ru:: fr:: de:: fi.. da.. id.. arab ru-u-nu-arab' && says('Разделители — данные языка [[DigitalFormat]] (13.2.3), ключ один — nu.'),
    `lecture 9: the separators are data of the language (fi, da, id — dots), the only key is nu ${JSON.stringify(F(14))}`);
  check(F(15) === 'TypeError,TypeError,TypeError,TypeError,TypeError,TypeError,RangeError,RangeError,RangeError | TypeError,TypeError,TypeError,RangeError,RangeError,RangeError,RangeError,TypeError,RangeError,RangeError,RangeError | ok,ok,ok,ok,ok'
    && says('не объект — RangeError для строки (1.a), иначе TypeError (1.b); поля читаются по алфавиту, каждое — целое; ни одного — TypeError (23); разные знаки или выход за пределы — RangeError (24).', 'Опечатка minute пропала молча.'),
  `lecture 10: what format takes — not an object is a TypeError (a wrong string a RangeError), no field a TypeError, a fraction, mixed signs and 2³² years a RangeError ${JSON.stringify(F(15))}`);
  check(F(16) === 'true,true,true,true 7 true' && says('Последняя строка — не по тексту 2026 года: Chrome уже делает, как в предложении Temporal, где вместо ToDurationRecord стоит ToTemporalDuration, — отсюда и подпись «Temporal error».'),
    `lecture 10: an ISO string prints as Temporal.Duration.from of it, and the five errors of section 10 are word for word those of Temporal.Duration.from ${JSON.stringify(F(16))}`);
  check(F(17) === 'true -0:05:00 -0 часов 5 минут | true hour,,minute,second true'
    && says('Минус — только у первой показанной единицы', 'а ноль впереди становится отрицательным (4.h.iii.2.b)', 'unit — единица в единственном числе и без перевода.', 'Части без unit — от списка', 'у числовых единиц без unit ещё и разделитель между ними'),
  `lecture 11: one minus, at the first part; a zero in front is negative; the parts join to format, unit is singular English, parts without it are literals ${JSON.stringify(F(17))}`);
  check(F(18) === 'true true 2m 5m 1 hr, 46 min, 40 sec | 1 heure, 46 minutes et 40 secondes' && says('В narrow у en месяцы и минуты — одна буква «m».', 'Chrome 158 — запятые'),
    `lecture 11: the literals are those of ListFormat with type "unit", digital joins days as short; narrow m twice; en short with commas, fr-FR as MDN prints it ${JSON.stringify(F(18))}`);
  check(F(19) === 'tk001,uz111,kk111,az111,tr111,fa111 1 час, 30 минуты | 1 час, 30 минуты | 1 час, 30 минуты | tk,tk,tk Туркменистан,Туркменистан,Туркменистан other many'
    && says('С tk честно: языка нет, ответил язык браузера. С uz хуже: supportedLocalesOf и locale говорят «есть», а слов в Chrome, кроме собственного имени «o‘zbek», нет, и он взял слова языка браузера — русские, но с узбекским правилом числа, поэтому «30 минуты».',
      'Segmenter — единственный из трёх, кто знает tk'),
  `lecture 12, 16: tk only in Segmenter; uz (kk, az too) is in every list but prints Russian words with its own plural rule — other, not many ${JSON.stringify(F(19))}`);
  check(F(20) === '8/4/2 2/2/1 2/2/1 2 true false true 0,4'
    && says('slice(0, 8) разрезал суррогатную пару, кодовые точки потеряли оттенок кожи, графемы целы. «ё» из двух кодовых точек и "\\r\\n" — по одной графеме. index сегмента — в 16-битных частях.', 'Долг дня 20 курса 2 — в трёх числах: части, кодовые точки, графемы.'),
  `lecture 13: 8 units, 4 code points, 2 graphemes; ё in NFD and \\r\\n are one; slice(0, 8) is not well formed; index counts code units ${JSON.stringify(F(20))}`);
  check(F(21) === 'TypeError: invalid_argument | TypeError: invalid_argument | RangeError: Value letter out of range for Intl.Segmenter options property granularity | grapheme,word,sentence tk'
    && says('шаг 4 — ResolveOptions без пометок, строка вместо объекта — TypeError; шаг 8 — granularity: grapheme, word или sentence; ключей -u- нет.'),
  `lecture 14: options as a string or null — TypeError, three granularities, no keys in the locale ${JSON.stringify(F(21))}`);
  check(F(22) === '0Salam+|5,|6 |7dünýä+|12! 7,7,7 0 0 undefined 0 false true true segment,index,input,isWordLike'
    && says('Segments помнит делитель и строку: каждый обход — новый итератор.', 'берёт индекс части (шаг 6), вне строки — undefined (7), и ищет границы в обе стороны (8–9). Итератор наследует от Iterator — методы дня 13 курса 2 работают.'),
  `lecture 14: the segments of «Salam, dünýä!», containing by ToIntegerOrInfinity, a new iterator each time, iterator helpers ${JSON.stringify(F(22))}`);
  check(F(23) === 'false undefined,null,12.5 TypeError' && says('isWordLike есть только при granularity: "word" (19.7.1, шаг 10): у слова — true, у запятой — false. segment() без аргумента — строка "undefined".'),
    `lecture 14: no isWordLike at graphemes and sentences; the argument goes through ToString ${JSON.stringify(F(23))}`);
  check(F(24) === "5,5,5,5 编,程 node,js a,b don't,3,5,12,30 5"
    && says('Туркменские слова целы, японский текст без пробелов разделён — и с ru так же. Но «编程» — одно слово, а сегментов два', 'granularity: "word" отдаёт всё подряд: пробелы и знаки — тоже сегменты. Слова отбирает isWordLike.'),
  `lecture 15: the Japanese text has five words with any locale, 编程 two, node.js two in Chrome; five segments of «Salam, dünýä!» ${JSON.stringify(F(24))}`);
  check(F(25) === 'Живу на ул.|Пушкина. Mr.|Smith came.' && says('и «ул.» закончила предложение'), `lecture 15: an abbreviation ends a sentence, in Russian and in English ${JSON.stringify(F(25))}`);
  const errors = F(26).split(' | ');
  const table = lectureText.slice(lectureText.indexOf('17. Ошибки дня'));
  const rowOf = ['new Intl.DisplayNames("ru")', 'type: "city"', 'of("TKM") у стран', 'Intl.DurationFormat("ru") без new', 'fractionalDigits: 10', 'hours: "numeric" и minutes: "long"', 'format({ hours: 1.5 })', 'granularity: "letter"'];
  const rows = table.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3);
  const lostRows = rowOf.filter((name, i) => !rows.some((r) => r[0] === name && r[1] === errors[i]));
  check(errors.length === 8 && errors.every((e) => e !== 'ok') && lostRows.length === 0, `lecture 17: the eight rows of the error table hold the messages of Chrome, each in its row: ${lostRows.join(' | ') || 'all'}`);

  // section 12: the words of "uz" are those of the language of the browser
  {
    const en = await runFolder(b, page('console.log(new Intl.DurationFormat("uz", { style: "long" }).format({ hours: 1, minutes: 30 }), "|", new Intl.DisplayNames("uz", { type: "region" }).of("TM"), "|", new Intl.DurationFormat("tk").resolvedOptions().locale, "|", new Intl.DurationFormat("uz").resolvedOptions().locale);'), { lines: 1, locale: 'en-US' });
    check(same(en, ['1 hour, 30 minutes | Turkmenistan | en-US | uz']) && says('В браузере с английским вышло бы «1 hour, 30 minutes».'),
      `lecture 12: in an English browser "uz" prints English words and still calls itself uz, "tk" is en-US ${JSON.stringify(en)}`);
  }

  // the limits of the rules: for every general sentence of the day a search for what would break it (the proofreading of
  // step 5 found nine sentences that held for their examples only)
  {
    const limit = async (code, o) => (await runFolder(b, page(code), { lines: 1, ms: 30000, ...o })).join(LF);
    const l1 = await limit(`const F = (o, d) => new Intl.DurationFormat("ru", { style: "long", ...o }).format(d);
console.log(F({ milliseconds: "numeric" }, { milliseconds: 500 }), "|", F({ microseconds: "numeric" }, { microseconds: 500 }), "|", F({ nanoseconds: "numeric" }, { nanoseconds: 500 }), "|", ["milliseconds", "microseconds", "nanoseconds"].map((u) => new Intl.DurationFormat("ru", { [u]: "numeric" }).resolvedOptions()[u + "Display"]).join());`);
    check(l1 === '0,5 секунды | 0,5 миллисекунды | 0,5 микросекунды | auto,auto,auto', `limits, lecture 8: a fraction belongs to the nearest larger unit — not always to the seconds — and is auto ${JSON.stringify(l1)}`);
    const l2 = await limit(`let odd = 0, seps = 0, all = 0;
for (const l of ["ru", "en", "fi", "fr"]) for (const style of ["long", "short", "narrow", "digital"]) for (const hours of [undefined, "long", "numeric", "2-digit"]) {
  const list = new Intl.ListFormat(l, { type: "unit", style: style === "digital" ? "short" : style }).formatToParts(["а", "б", "в", "г", "д"]).filter((p) => p.type === "literal").map((p) => p.value);
  const parts = new Intl.DurationFormat(l, { style, hours }).formatToParts({ days: 1, hours: 2, minutes: 3, seconds: 4, milliseconds: 5 });
  parts.forEach((p, i) => { if (p.unit) return; all++; const digits = (x) => /^\\d+$/.test(x?.value ?? ""); const between = digits(parts[i - 1]) && digits(parts[i + 1]); if (between) { seps++; if (p.value !== (l === "fi" ? "." : ":")) odd++; } else if (!list.includes(p.value)) odd++; });
}
console.log(all > 100, seps > 20, odd);`);
    check(l2 === 'true true 0', `limits, lecture 11: a part without unit is of the list or the separator between two numeric units (64 formats of 4 languages) ${JSON.stringify(l2)}`);
    const l3 = await limit(`const texts = ["а, б! 3,5 — node.js " + String.fromCodePoint(0x1F44D) + " «x» _ $ % a_b ", "Salam, dünýä!", "吾輩は猫である。", "\\t ."];
const of = (g) => texts.flatMap((t) => [...new Intl.Segmenter("ru", { granularity: g }).segment(t)]);
console.log(of("grapheme").some((x) => "isWordLike" in x), of("sentence").some((x) => "isWordLike" in x), of("word").every((x) => typeof x.isWordLike === "boolean"), of("word").filter((x) => x.segment === ",").map((x) => x.isWordLike).join());`);
    check(l3 === 'false false true false,false', `limits, lecture 14, student: every segment of "word" has isWordLike (a comma — false), no other granularity has it ${JSON.stringify(l3)}`);
    const l4 = await limit(`const dn = new Intl.DisplayNames("ru", { type: "dateTimeField" });
const fields = ["era", "year", "quarter", "month", "weekOfYear", "weekday", "day", "dayPeriod", "hour", "minute", "second", "timeZoneName"];
const t = (c) => { try { dn.of(c); return "ok"; } catch (e) { return e.name; } };
console.log(fields.every((c) => t(c) === "ok"), [...new Set(fields.flatMap((c) => [c.toUpperCase(), c[0].toUpperCase() + c.slice(1), c.toLowerCase()].filter((x) => !fields.includes(x))).map(t))].join());`);
    check(l4 === 'true RangeError' && lectureText.includes('у всех видов, кроме dateTimeField (шаг 5.b)'), `limits, lecture 5, student: the case of a field is not regularized — any other case is a RangeError ${JSON.stringify(l4)}`);
    const l5 = await limit(`const abc = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_ ";
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
let differ = 0, codes = 0;
for (const type of ["region", "script", "currency", "calendar", "language", "dateTimeField"]) {
  const a = new Intl.DisplayNames("ru", { type }), c = new Intl.DisplayNames("ru", { type, fallback: "none" });
  for (let i = 0; i < 3000; i++) { const code = Array.from({ length: rnd(9) }, () => abc[rnd(rnd(3) ? 62 : 65)]).join(""); const t = (d) => { try { d.of(code); return "ok"; } catch (e) { return e.name; } }; codes++; if (t(a) !== t(c) || !["ok", "RangeError"].includes(t(a))) differ++; }
}
console.log(codes, differ, JSON.stringify(["region", "script", "currency", "calendar", "language", "dateTimeField"].map((type) => { try { return new Intl.DisplayNames("ru", { type }).of(""); } catch (e) { return e.name; } })));`);
    check(l5 === '18000 0 ["RangeError","","RangeError","RangeError","RangeError","RangeError"]' && js.find((x) => x.cheat).code.includes('код с ошибкой — RangeError при любом fallback (пустой у script Chrome пропускает)'),
      `limits, lecture 4, cheatsheet, student: fallback never changes the error (18 000 codes of six types); only script takes an empty code ${JSON.stringify(l5)}`);
    const l6 = await limit(`const f = (o, d) => new Intl.DurationFormat("ru", { hours: "numeric", ...o }).format(d);
console.log(f({}, { hours: 2 }), f({ minutesDisplay: "auto", secondsDisplay: "auto" }, { hours: 2 }), f({ secondsDisplay: "auto" }, { hours: 2 }));`);
    check(l6 === '2:00:00 2 2:00', `limits, student: after numeric hours minutes and seconds are shown by default only — "auto" hides them, as homework 1 shows ${JSON.stringify(l6)}`);
    const l7 = await limit(`const units = ["years", "months", "weeks", "days", "hours", "minutes", "seconds", "milliseconds", "microseconds", "nanoseconds"];
const always = (o) => { const r = new Intl.DurationFormat("ru", o).resolvedOptions(); return units.filter((u) => r[u + "Display"] === "always").join(); };
const named = units.flatMap((u) => ["long", "short", "narrow", "numeric", "2-digit"].map((s) => { try { return new Intl.DurationFormat("ru", { [u]: s }).resolvedOptions()[u + "Display"] === "auto" ? u + "=" + s : null; } catch (e) { return null; } })).filter(Boolean);
console.log(["long", "short", "narrow"].map((style) => always({ style })).join(""), "|", always({ style: "digital" }), "|", always({ hours: "numeric" }), always({ minutes: "numeric" }), always({ seconds: "numeric" }), "|", named.join());`);
    check(l7 === ' | hours,minutes,seconds | hours,minutes,seconds minutes,seconds seconds | milliseconds=numeric,microseconds=numeric,nanoseconds=numeric',
      `limits, lecture 8, student: not named — auto, but hours, minutes and seconds of digital and those after a number are always; named — always, but the fractions are auto ${JSON.stringify(l7)}`);
    const l8 = await limit(`const opt = { style: ["long", "short", "narrow", "digital"], hours: [undefined, "long", "numeric", "2-digit"], hoursDisplay: [undefined, "auto", "always"], minutes: [undefined, "long", "numeric"], minutesDisplay: [undefined, "auto", "always"], secondsDisplay: [undefined, "auto", "always"], milliseconds: [undefined, "numeric", "long"], daysDisplay: [undefined, "always"] };
const units = ["years", "months", "weeks", "days", "hours", "minutes", "seconds", "milliseconds", "microseconds", "nanoseconds"], keys = Object.keys(opt);
let total = 0, empty = 0, wrong = 0;
const rec = (i, o) => {
  if (i < keys.length) { for (const v of opt[keys[i]]) rec(i + 1, v === undefined ? o : { ...o, [keys[i]]: v }); return; }
  let f; try { f = new Intl.DurationFormat("ru", o); } catch (e) { return; }
  const r = f.resolvedOptions(), s = f.format({ hours: 0 }); total++;
  if (s === "") empty++;
  if ((s === "") === units.some((u) => r[u + "Display"] === "always")) wrong++;
};
rec(0, {});
console.log(total > 4000, empty > 100, wrong);`);
    check(l8 === 'true true 0', `limits, lecture 7, 17, student: zero is "" exactly when no unit is always (over 4000 sets of options) ${JSON.stringify(l8)}`);
    const l10 = await limit(`const A = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], a = A.map((x) => x.toLowerCase());
const low = (s) => s === s[0].toLowerCase() + s.slice(1), dn = (type) => new Intl.DisplayNames("ru", { type, fallback: "none" });
const L = dn("language"), S = dn("script"), R = dn("region");
let langs = 0, scripts = 0, big = 0, small = 0;
for (const x of a) for (const y of a) for (const z of ["", ...a]) { const s = L.of(x + y + z); if (s) { langs++; if (!low(s)) big++; } }
for (const x of A) for (const y of a) for (const z of a) for (const w of a) { const s = S.of(x + y + z + w); if (s) { scripts++; if (!low(s)) big++; } }
for (const x of A) for (const y of A) { const s = R.of(x + y); if (s && low(s)) small++; }
console.log(langs > 300, scripts > 100, big, small > 0, R.of("BV"), new Intl.DisplayNames("ru", { type: "dateTimeField" }).of("dayPeriod"));`);
    check(l10 === 'true true 0 true о-в Буве AM/PM', `limits, lecture 2: every name of a language and a script in Russian begins with a small letter; regions («о-в Буве») and fields («AM/PM») follow no such rule ${JSON.stringify(l10)}`);
    const l11 = await limit(`let seed = 11; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const units = ["years", "months", "weeks", "days", "hours", "minutes", "seconds", "milliseconds", "microseconds", "nanoseconds"];
let total = 0, wrong = 0, carried = 0;
for (let k = 0; k < 4000; k++) {
  const d = {}; for (const u of units) if (rnd(2)) d[u] = rnd(4000);
  if (!Object.keys(d).length) continue;
  const o = { style: ["long", "short", "narrow", "digital"][rnd(4)] };
  if (rnd(3) === 0) o[["milliseconds", "microseconds", "nanoseconds"][rnd(3)]] = "numeric";
  let f; try { f = new Intl.DurationFormat("ru", o); } catch (e) { continue; }
  const r = f.resolvedOptions(), got = {};
  for (const p of f.formatToParts(d)) if (p.type === "integer") got[p.unit] = (got[p.unit] ?? "") + p.value;
  const first = units.findIndex((u, i) => i >= 7 && r[u] === "numeric");
  units.forEach((u, i) => {
    if (first !== -1 && i >= first) return;
    let want = BigInt(d[u] ?? 0);
    if (first !== -1 && i === first - 1) { let ns = 0n; for (let j = first; j < 10; j++) ns += BigInt(d[units[j]] ?? 0) * 10n ** BigInt(3 * (9 - j)); const extra = ns / 10n ** BigInt(3 * (10 - first)); if (extra > 0n) carried++; want += extra; }
    const g = got[u.slice(0, -1)]; total++;
    if (g === undefined ? want !== 0n : BigInt(g) !== want) wrong++;
  });
}
console.log(total > 20000, carried > 300, wrong, new Intl.DurationFormat("ru", { style: "digital" }).format({ seconds: 59, milliseconds: 1500 }), new Intl.DurationFormat("ru", { style: "long" }).format({ milliseconds: 1500 }));`);
    check(l11 === 'true true 0 0:00:60,5 1 500 миллисекунд'.replace('1 500', '1' + String.fromCharCode(160) + '500') && js.find((x) => x.cheat).code.includes('единиц не пересчитывает, кроме числовых долей'),
      `limits, lecture 7, 9, cheatsheet, student: no unit is recalculated but the numeric fractions, which join the nearest larger unit (4000 durations) ${JSON.stringify(l11)}`);
    const l12 = await limit(`const g = (o, d) => new Intl.DurationFormat("ru", o).formatToParts(d).filter((p) => p.type === "group").map((p) => p.unit).join();
console.log(JSON.stringify([g({ style: "digital" }, { hours: 1234567, minutes: 1234567, seconds: 1234567 }), g({ minutes: "numeric" }, { minutes: 1234567, seconds: 1234567 }), g({ seconds: "numeric" }, { seconds: 1234567 }), g({ style: "digital" }, { days: 1234567 }), g({ style: "long" }, { hours: 1234567 })]));`);
    check(l12 === '["","","","day,day","hour,hour"]', `limits, lecture 9: numeric units have no groups of digits, days of digital and units in words have them ${JSON.stringify(l12)}`);
    const l13 = await limit('console.log(["en", "en-CA", "ru", "tr"].map((l) => new Intl.DurationFormat(l, { style: "narrow" }).format({ months: 2, minutes: 5 })).join(" | ").replace(/\\s/g, " "));');
    check(l13 === '2m 5m | 2m 5min | 2 м. 5 мин | 2a 5d', `limits, lecture 11: one letter for months and minutes is of "en" — en-CA, ru and tr have two ${JSON.stringify(l13)}`);
    const l9 = await limit('console.log([..."ё".normalize("NFD")].length, [..."ё".normalize("NFC")].length, "ё".normalize("NFD").length);');
    check(l9 === '2 1 2', `limits, lecture 13: «ё» of two code points is the NFD one ${JSON.stringify(l9)}`);
  }

  // section 12, cheatsheet: of all the words of "uz" Chrome keeps one, the own name of the language
  {
    const code = `const name = (l, c) => new Intl.DisplayNames(l, { type: "language", fallback: "none" }).of(c);
const abc = [..."abcdefghijklmnopqrstuvwxyz"], found = [];
let codes = 0;
for (const x of abc) for (const y of abc) for (const z of ["", ...abc]) { codes++; if (name("uz", x + y + z) !== undefined) found.push(x + y + z + "=" + name("uz", x + y + z)); }
const other = ["script Latn", "script Cyrl", "calendar gregory", "calendar persian"].filter((s) => { const [type, c] = s.split(" "); return new Intl.DisplayNames("uz", { type, fallback: "none" }).of(c) !== undefined; });
const unit = (l, u, n) => new Intl.NumberFormat(l, { style: "unit", unit: u, unitDisplay: "long" }).formatToParts(n).find((p) => p.type === "unit").value;
const own = new Intl.NumberFormat().resolvedOptions().locale;
const borrowed = ["year", "month", "week", "day", "hour", "minute", "second", "millisecond"].every((u) => unit("uz", u, 1) === unit(own, u, 1));
const regions = ["UZ", "TM", "US", "TR"].every((c) => new Intl.DisplayNames("uz", { type: "region" }).of(c) === new Intl.DisplayNames(own, { type: "region" }).of(c));
console.log(codes, found.join(), other.length, borrowed, regions, name("uz", "uz-Cyrl"), name("ru", "uz"));`;
    const out = [(await runFolder(b, page(code), { lines: 1 })).join(LF), (await runFolder(b, page(code), { lines: 1, locale: 'en-US' })).join(LF)];
    check(same(out, Array(2).fill('18252 uz=o‘zbek,uzb=o‘zbek,uzn=o‘zbek 0 true true undefined узбекский'))
      && says('а слов в Chrome, кроме собственного имени «o‘zbek», нет') && js.find((x) => x.cheat).code.includes('uz «есть», но из слов — только имя «o‘zbek»: проверяйте текст'),
    `lecture 12, cheatsheet: "uz" has one word of its own, «o‘zbek» (18 252 codes of languages), no name of a script or a calendar; its units and countries are those of the browser, Russian and English ${JSON.stringify(out)}`);
  }

  // section 15: the boundaries of Node with full ICU (this process) differ from those of Chrome
  {
    const W = (t) => [...new Intl.Segmenter('ru', { granularity: 'word' }).segment(t)].filter((x) => x.isWordLike).map((x) => x.segment).join();
    check(W('node.js') === 'node.js' && F(24).includes(' node,js ') && process.versions.node.startsWith('22.')
      && says('Node 22 с полной ICU оставляет «node.js» одним словом. Число слов на странице и на сервере может не совпасть.'),
    `lecture 15: Node ${process.versions.node} (ICU ${process.versions.icu}) keeps node.js as one word, Chrome makes two: ${W('node.js')}`);
  }

  // section 16: the Turkmen names and units are those of CLDR — the Intl of this process (Node with full ICU) has tk
  {
    const card = js.find((x) => x.code.includes('const TK = {'));
    const TK = card ? await runFolder(b, page(`${card.code.slice(0, card.code.indexOf('};') + 2)}\nconsole.log(JSON.stringify(TK));`), { lines: 1 }) : [];
    const tk = TK[0] ? JSON.parse(TK[0]) : {};
    const has = ['DisplayNames', 'NumberFormat', 'ListFormat'].every((c) => Intl[c].supportedLocalesOf(['tk']).join() === 'tk');
    const wrongNames = Object.entries(tk).flatMap(([type, list]) => Object.entries(list).filter(([code, name]) => new Intl.DisplayNames('tk', { type }).of(code) !== name).map(([code, name]) => `${type} ${code}: ${name}`));
    check(has && Object.values(tk).flatMap((x) => Object.keys(x)).length === 6 && wrongNames.length === 0 && says('Туркменские — из данных CLDR, их показывает Node с полной ICU; оттуда же «sagat», «minut» и запятая списка.'),
      `lecture 16: the six Turkmen names of the cards are those of Node with full ICU (${process.versions.icu}, CLDR ${process.versions.cldr}): ${wrongNames.join('; ') || 'all'}`);
    const more = card ? await runFolder(b, page(`${card.code}\nconsole.log([{ hours: 2, minutes: 0 }, { hours: 0, minutes: 45 }].map((d) => lessonTime("tk", Temporal.Duration.from(d))).join(" | "), "|", nameOf("ru", "region", "ZL"), nameOf("tk", "region", "IR"));`), { lines: 4 }) : [];
    const unit = (v, u) => new Intl.NumberFormat('tk', { style: 'unit', unit: u, unitDisplay: 'long' }).format(v);
    const line = new Intl.ListFormat('tk', { type: 'unit', style: 'long' }).format([unit(1, 'hour'), unit(30, 'minute')]);
    check(line === '1 sagat, 30 minut' && (more[2] ?? '').endsWith(`| ${line}`) && [2, 5, 21].every((v) => unit(v, 'hour') === `${v} sagat` && unit(v, 'minute') === `${v} minut`),
      `lecture 16: «1 sagat, 30 minut» is what Node prints for tk; the words do not change after a number ${JSON.stringify(line)}`);
    check(same(more.slice(3), ['2 sagat | 45 minut | undefined undefined']), `lecture 16: lessonTime leaves out a zero, nameOf has no name for what is not in the data ${JSON.stringify(more.slice(3))}`);
    const field = js.find((x) => x.code.includes('const clip ='));
    const extra = field ? await runFolder(b, page(`${field.code}\nconst eleven = "mugallym " + String.fromCodePoint(0x1F44D, 0x1F3FD, 0x1F1F9, 0x1F1F2);
console.log(list(eleven).length, clip(eleven, 11) === eleven, clip(nfd, 5) === nfd, list(clip(eleven, 10)).length, clip("suw", 3), clip("suwda", 3), count(""), list(nfd).join("") === nfd);`), { lines: 3 }) : [];
    check(same(extra.slice(2), ['11 true true 10 suw su… 0 true']) && says('«dünýä» в NFD — восемь частей, но пять графем'), `lecture 16: clip keeps the limit in graphemes, count of an empty text is 0 ${JSON.stringify(extra.slice(2))}`);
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
    // what the comments say after the dash: the experiments of the lecture stand behind it
    const tails = notesBlocks.flatMap((x) => x.code.split(LF).filter((l) => l.includes('console.log(') && l.includes('//')).map((l) => l.slice(l.lastIndexOf('//')).split(' — ').slice(1).join(' — ')));
    check(same(tails, ['имя по коду; short короче, если короткое имя есть', 'регистр страны Chrome не приводит, языка — приводит', 'настройки обязательны; код страны — две буквы или три цифры',
      'часы из минут делает round; минус — только у первой единицы', 'после числовых часов минуты и секунды по умолчанию видны; доли отбрасываются; ноль без always — пусто', 'у uz слова языка браузера; tk нет; опечатка minute пропала',
      'части, кодовые точки, графемы; «dünýä» и в NFD — пять графем', 'пробелы и знаки тоже сегменты, слова отбирает isWordLike', 'Segments не массив; вне строки — undefined; «ул.» закончила предложение']),
    'student: what the nine comments add is what the experiments of the lecture showed');
  }

  // the notes, homework 1–4: by experiment
  const homework = [];
  {
    const hw1 = await runFolder(b, page(`console.log([new Intl.DisplayNames("ru", { type: "region" }).of("us"), new Intl.DisplayNames("en", { type: "language" }).of("TK"), new Intl.DurationFormat("ru", { style: "long" }).format({ minutes: 125 }), new Intl.DurationFormat("ru", { hours: "numeric", minutesDisplay: "auto", secondsDisplay: "auto" }).format({ hours: 2 }), [...new Intl.Segmenter("ru").segment("ё".normalize("NFD"))].length].join(" | "));`), { lines: 1 });
    check(same(hw1, ['us | Turkmen | 125 минут | 2 | 1'])
      && ['new Intl.DisplayNames("ru", { type: "region" }).of("us")', 'new Intl.DisplayNames("en", { type: "language" }).of("TK")', 'new Intl.DurationFormat("ru", { style: "long" }).format({ minutes: 125 })',
        'new Intl.DurationFormat("ru", { hours: "numeric", minutesDisplay: "auto", secondsDisplay: "auto" }).format({ hours: 2 })', '[...new Intl.Segmenter("ru").segment("ё".normalize("NFD"))].length'].every((s) => notesText.includes(s)),
    `student homework 1: a region in small letters is its code, a language is not; no carry; numeric hours alone — «2»; ё in NFD is one grapheme ${JSON.stringify(hw1)}`);
    const hw2 = await runFolder(b, page(`const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
console.log([run(() => new Intl.DisplayNames("ru", {})), run(() => new Intl.DisplayNames("ru", { type: "currency" }).of("TM")), run(() => new Intl.DurationFormat("ru", { minutes: "2-digit", seconds: "long" })), run(() => new Intl.DurationFormat("ru").format({ hours: 1, minutes: -5 })), run(() => new Intl.Segmenter("ru", { granularity: "char" }))].join(" | "));`), { lines: 1 });
    check(same(hw2, ['TypeError: invalid_argument | RangeError: invalid_argument | RangeError: Invalid object : #<Object> | RangeError: Temporal error: Duration was not valid. | RangeError: Value char out of range for Intl.Segmenter options property granularity'])
      && ['new Intl.DisplayNames("ru", {})', 'new Intl.DisplayNames("ru", { type: "currency" }).of("TM")', 'new Intl.DurationFormat("ru", { minutes: "2-digit", seconds: "long" })', 'new Intl.DurationFormat("ru").format({ hours: 1, minutes: -5 })', 'new Intl.Segmenter("ru", { granularity: "char" })'].every((s) => notesText.includes(s)),
    `student homework 2: five errors — 12.1.1 step 9, 12.5.1 step 7, 13.5.6.2 step 3, 13.5.3 step 24, 19.1.1 step 8 with 9.2.11 step 5 ${JSON.stringify(hw2)}`);
    const hw3 = await runFolder(b, page(`function lessonTime(minutes, lang) {
  const d = Temporal.Duration.from({ minutes }).round({ largestUnit: "hours" });
  if (lang === "tk") return [[d.hours, "sagat"], [d.minutes, "minut"]].filter(([n]) => n).map((p) => p.join(" ")).join(", ");
  return new Intl.DurationFormat(lang, { style: "long" }).format(d);
}
console.log(["ru", "en", "tk"].map((l) => [45, 90, 120].map((m) => "«" + lessonTime(m, l) + "»").join(", ")).join("; "));
console.log(JSON.stringify(lessonTime(0, "ru")) + " | " + new Intl.DurationFormat("ru", { style: "long", minutesDisplay: "always" }).format({ minutes: 0 }) + " | " + new Intl.DurationFormat("ru", { style: "long", minutesDisplay: "always" }).format({ hours: 2 }));`), { lines: 2 });
    check(same(hw3, ['«45 минут», «1 час 30 минут», «2 часа»; «45 minutes», «1 hour, 30 minutes», «2 hours»; «45 minut», «1 sagat, 30 minut», «2 sagat»', '"" | 0 минут | 2 часа 0 минут'])
      && notesText.includes('минуты — в Temporal.Duration, часы — через round, вывод — через DurationFormat, для tk — своя таблица.') && notesText.includes(`Проверьте 45, 90 и 120: ${hw3[0]}.`) && notesText.includes('Что выйдет для 0 и как получить «0 минут»?'),
    `student homework 3: the reference lessonTime in three languages; zero is "", minutesDisplay: "always" prints «0 минут» (and «2 часа 0 минут») ${JSON.stringify(hw3)}`);
    const hw4 = await runFolder(b, page(`function textInfo(text, lang) {
  const seg = (granularity) => Array.from(new Intl.Segmenter(lang, { granularity }).segment(text));
  return { graphemes: seg("grapheme").length, words: seg("word").filter((x) => x.isWordLike).length };
}
const emoji = String.fromCodePoint(0x1F44D, 0x1F3FD, 0x1F1F9, 0x1F1F2);
console.log(["Salam, dünýä!", emoji + " suw", "dünýä".normalize("NFD"), ""].map((t) => Object.values(textInfo(t, "tk")).join(" и ")).join(" | ") + " | " + "dünýä".normalize("NFD").length + " | " + textInfo(emoji, "tk").words);`), { lines: 1 });
    check(same(hw4, ['13 и 2 | 6 и 1 | 5 и 1 | 0 и 0 | 8 | 0'])
      && notesText.includes('которая вернёт { graphemes, words }.') && notesText.includes('Проверьте «Salam, dünýä!» (13 и 2), «👍🏽🇹🇲 suw» (6 и 1), "dünýä".normalize("NFD") (5 и 1) и пустую строку (0 и 0). Почему length третьей строки — 8, а во второй одно слово?'),
    `student homework 4: the reference textInfo — graphemes and words; NFD has eight units, an emoji is not word-like ${JSON.stringify(hw4)}`);
    homework.push(...hw1, ...hw2, ...hw3, ...hw4);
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
    check(same(counts, [5, 7, 8, 8, 9, 5]), `tasks: the examples have 5, 7, 8, 8, 9 and 5 lines ${JSON.stringify(counts)}`);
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
    const one = async (code, o) => (await runFolder(b, page(code), { lines: 1, ...o })).join(LF);
    const t1 = await one('const dn = (type) => new Intl.DisplayNames("ru", { type });\nconsole.log(dn("language").of("UZ") === dn("language").of("uz"), dn("region").of("uz") === "uz", dn("currency").of("usd") === dn("currency").of("USD"), dn("dateTimeField").of("day"));');
    check(t1 === 'true true true день', `task 1: Chrome changes the case of a language and a currency, not of a region; "day" is a field, "Day" is not ${JSON.stringify(t1)}`);
    const t2 = await one('const o = new Intl.DurationFormat("ru", { style: "long", minutes: "long" }).resolvedOptions();\nconsole.log(o.minutesDisplay, o.hoursDisplay, new Intl.DurationFormat("ru", { style: "digital", fractionalDigits: 2 }).format({ seconds: 9, milliseconds: 999 }), new Intl.DurationFormat("ru", { style: "long" }).formatToParts({ hours: -2, minutes: -1 }).filter((p) => p.type === "minusSign").length);');
    check(t2 === 'always auto 0:00:09,99 1', `task 2: a named unit is always shown (13.5.6, step 2), the others are auto; the fraction is cut off; one minus ${JSON.stringify(t2)}`);
    const t3 = await one('console.log([...new Intl.Segmenter("tk", { granularity: "word" }).segment("çörek, suw")].map((x) => x.index + x.segment).join("_"), [...new Intl.Segmenter().segment(String.fromCodePoint(0x1F1F9, 0x1F1F2, 0x1F1F9))].map((x) => [...x.segment].length).join(), "kitap, suw".length);');
    check(t3 === '0çörek_5,_6 _7suw 2,1 10', `task 3: the four segments of «çörek, suw»; three letters of flags are a pair and one left; 10 is the length of «kitap, suw» ${JSON.stringify(t3)}`);
    const t4 = await one('console.log(new Intl.DisplayNames("ky", { type: "language" }).of("ky"), new Intl.DisplayNames("ky", { type: "language" }).resolvedOptions().locale, "i".toLocaleUpperCase("tr") === String.fromCharCode(0x130), "i".toUpperCase());');
    check(t4 === 'киргизский ru-RU true I', `task 4: "ky" answers in the language of the browser; the Turkish capital of i is another letter ${JSON.stringify(t4)}`);
    const t5 = await one('const r = (o) => Temporal.Duration.from({ seconds: 59 }).round({ largestUnit: "days", smallestUnit: "minutes", ...o }).toString();\nconsole.log(r(), r({ roundingMode: "trunc" }), new Intl.DurationFormat("ru", { style: "long", minutesDisplay: "always" }).format({ hours: 2 }), JSON.stringify(new Intl.DurationFormat("ru", { style: "long" }).format({ minutes: 0 })), Temporal.Duration.from({ minutes: 0 }).blank);');
    check(t5 === 'PT1M PT0S 2 часа 0 минут "" true', `task 5: round makes a minute of 59 seconds, with trunc nothing; minutesDisplay "always" writes «2 часа 0 минут», "auto" nothing for zero ${JSON.stringify(t5)}`);
    const unit = (v, u) => new Intl.NumberFormat('tk', { style: 'unit', unit: u, unitDisplay: 'long' }).format(v);
    const tk5 = [new Intl.ListFormat('tk', { type: 'unit', style: 'long' }).format([unit(1, 'day'), unit(1, 'hour')]), unit(0, 'minute'), new Intl.DisplayNames('tk', { type: 'language' }).of('tk')];
    check(same(tk5, ['1 gün, 1 sagat', '0 minut', 'türkmen dili']) && tk5.every((s) => taskBlocks.some((x) => x.code.includes(s.replace('türkmen', 'ürkmen'))) ), `tasks 4, 5: the Turkmen words are those of CLDR (Node ${process.versions.node}) ${JSON.stringify(tk5)}`);
    const t6 = await one('const t = "Привет " + String.fromCodePoint(0x1F44D, 0x1F3FD) + "!";\nconsole.log(t.length, [...t].length, [...new Intl.Segmenter("ru").segment(t)].length, "kitap, mugallym, çörek, suw".length);');
    check(t6 === '12 10 9 27', `task 6: «Привет 👍🏽!» — 12 code units, 10 code points, 9 graphemes; the Turkmen text has 27 ${JSON.stringify(t6)}`);
    const t7 = await one('const s = new Intl.Segmenter("tk", { granularity: "word" }).segment("Salam, dünýä!");\nconsole.log(JSON.stringify([s.containing(5).segment, s.containing(5).isWordLike]), s.containing(13), s.containing(-1), new Intl.Segmenter("tk", { granularity: "word" }).segment(String.fromCodePoint(0x1F44D, 0x1F3FD) + " suw").containing(5).index);');
    check(t7 === '[",",false] undefined undefined 5', `task 7: containing(5) is the comma, 13 and -1 are outside; «suw» begins at the code unit 5 ${JSON.stringify(t7)}`);
    const t8 = await one(`${SOLUTIONS.canonicalCode}
const abc = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_ ";
let seed = 29; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
const word = () => Array.from({ length: rnd(10) }, () => abc[rnd(rnd(3) ? 62 : 65)]).join("");
let same = 0, thrown = 0, codes = 0; const off = new Set();
for (const type of ["region", "script", "currency", "calendar"]) {
  const dn = new Intl.DisplayNames("ru", { type, fallback: "none" });
  for (let i = 0; i < 750; i++) {
    const code = word(); codes++;
    let mine, chrome; try { mine = canonicalCode(type, code); } catch (e) { mine = null; } try { dn.of(code); chrome = true; } catch (e) { chrome = false; }
    if ((mine !== null) !== chrome) off.add(type + ":" + code); else if (mine === null) thrown++; else same++;
  }
}
const cur = ["tmt", "Usd", "eUR"].every((c) => new Intl.DisplayNames("ru", { type: "currency" }).of(c) === new Intl.DisplayNames("ru", { type: "currency" }).of(canonicalCode("currency", c)));
console.log(codes, JSON.stringify([...off]), thrown > 500, same > 100, cur, JSON.stringify(["region", "script", "currency", "calendar"].map((type) => { try { return new Intl.DisplayNames("ru", { type }).of(""); } catch (e) { return e.name; } })));`);
    check(t8 === '3000 ["script:"] true true true ["RangeError","","RangeError","RangeError"]', `task 8: of 3000 codes of four types canonicalCode and Chrome differ on one — the empty script, which Chrome takes against step 3.a; for currencies it changes nothing ${JSON.stringify(t8)}`);
    const t9code = `${SOLUTIONS.hasWords}
const all = []; for (const a of "abcdefghijklmnopqrstuvwxyz") for (const b of "abcdefghijklmnopqrstuvwxyz") if (Intl.DurationFormat.supportedLocalesOf(a + b).length) all.push(a + b);
console.log(all.filter((l) => !hasWords(l)).join(), all.length > 50);`;
    const t9 = [await one(t9code), await one(t9code, { locale: 'en-US' }), await one(t9code, { locale: 'tr-TR' })];
    check(same(t9, Array(3).fill('ak,az,bs,kk,pa,sd,uz true')), `task 9: the same seven languages of Chrome have no words in a Russian, an English and a Turkish browser ${JSON.stringify(t9)}`);
    const t9own = await one('const codes = "aa ab af ak am ar as az be bg bn bs ca cs da de el en es et eu fa fi fr gl gu he hi hr hu hy id is it ja ka kk km kn ko ky lo lt lv mk ml mn mr ms my nb ne nl or pa pl pt ro ru sd si sk sl sq sr sv sw ta te th tk tr uk ur uz vi zh zu".split(" ");\nconsole.log(["uz", "kk", "az"].map((l) => { const dn = new Intl.DisplayNames(l, { type: "language", fallback: "none" }); return l + ":" + codes.filter((c) => dn.of(c) !== undefined).join(); }).join(" "), new Intl.DisplayNames("uz", { type: "language" }).of("uz"));');
    check(t9own === 'uz:uz kk:kk az:az o‘zbek', `task 9: of the names of languages uz, kk and az keep only their own ${JSON.stringify(t9own)}`);
    taskOutputs.push(t4, t9own, ...tk5);
  }

  // the schemes: their words and numbers
  {
    const svg = (name) => fs.readFileSync(path.join(DAY, name), 'utf8');
    const texts = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&'));
    const label = (s) => (s.match(/aria-label="([^"]*)"/) || [])[1] ?? '';
    const of = svg('scheme-of.svg');
    check(same(texts(of), ['шаги 12.3.3', 'текст 2026', 'Chrome 158', '3: ToString(code)', '"tm"', '"tm"', '4: CanonicalCodeForDisplayNames', '"TM"', '"tm"', '6: есть ли имя в [[Fields]]', 'Туркменистан', 'нет', '7–8: fallback', 'не дошли', '"tm" | undefined',
      'Тип region; у письменности и календаря Chrome тоже не меняет регистр, у языка и валюты — меняет.'])
      && outputs.includes('region: Туркменистан | tm') && outputs.includes('undefined | Туркменистан')
      && hasAll(label(of), ['по тексту код становится TM, Chrome 158 оставляет tm', 'по тексту найдено имя Туркменистан, в Chrome имени для tm нет', 'Chrome возвращает tm или undefined']),
    'scheme 1: of("tm") — the steps 3, 4, 6, 7–8 of 12.3.3, the text gives «Туркменистан», Chrome the code or undefined');
    const dur = svg('scheme-duration.svg');
    const [digital, rest] = [F(27).split(' ')[0], F(27)];
    check(digital === '1:05:07' && rest === '1:05:07 1 час 5 минут 7 секунд | 1 час 5 минут 7 секунд | 1·:·05·:·07'
      && same(texts(dur), ['таблица 24', 'style: "long"', 'style: "digital"', 'hours: 1', '1 час', '1', 'minutes: 5', '5 минут', ':05', 'seconds: 7', '7 секунд', ':07', '1 час 5 минут 7 секунд', '1:05:07',
        'NumberFormat', 'NumberFormat', 'NumberFormat', 'Format-', 'NumericUnits', 'ListFormat, type: "unit" — три элемента', 'ListFormat — один элемент',
        'На первой числовой единице цикл 13.5.15 останавливается: остальное печатает FormatNumericUnits.'])
      && hasAll(label(dur), ['Стиль long: каждая единица идёт через NumberFormat — «1 час», «5 минут», «7 секунд»', 'FormatNumericUnits печатает часы 1, разделитель, минуты 05, разделитель, секунды 07 — одна часть списка: «1:05:07»']),
    `scheme 2: 1 hour 5 minutes 7 seconds — three parts and one, as Chrome prints them ${JSON.stringify(rest)}`);
    const seg = svg('scheme-segments.svg');
    const word = 'Salam, dünýä!';
    check(same(texts(seg), [...Array.from({ length: 13 }, (_, i) => String(i)), ...[...word].filter((c) => c !== ' '), 'Salam', 'index 0', ',', '5', '« »', '6', 'dünýä', 'index 7', '!', '12',
      'containing(9): назад — 7, вперёд — 12 → segment "dünýä"', 'isWordLike: true — закрашенные сегменты; индексы — в 16-битных частях.'])
      && word.length === 13 && F(22).startsWith('0Salam+|5,|6 |7dünýä+|12!')
      && hasAll(label(seg), ['индексы 0–12', 'Salam с индекса 0, запятая с 5, пробел с 6, dünýä с 7, восклицательный знак с 12', 'containing(9) ищет границу назад, 7, и вперёд, 12']),
    'scheme 3: thirteen code units, five segments with their indexes, containing(9) — 7 and 12');
    check((seg.match(/fill="#ecfeff" stroke="#0891b2"/g) || []).length === 2, 'scheme 3: the two filled segments are the two words');
  }
  await b.close();

  // ECMA-402 2026, the MDN pages of the day and the Temporal proposal
  const spec = fs.readFileSync(SPEC, 'utf8');
  const temporal = fs.readFileSync(TEMPORAL, 'utf8');
  const f = (id) => flat(clause(spec, id));
  const num = (id) => (clause(spec, id).match(/<span class="secnum">([^<]+)<\/span>/) || [])[1];
  const at = (id, needle) => stepPaths(clause(spec, id), needle);
  const mdn = (p) => fs.readFileSync(path.join(MDN_DIR, p.toLowerCase(), 'index.md'), 'utf8');
  const mdnCommit = fs.readFileSync(path.join(MDN_DIR, 'COMMIT'), 'utf8').trim();
  console.log(`MDN ${mdnCommit}`);
  const plain = (md) => md.replace(/\n[ \t]*\/\/ /g, ' ').replace(/\{\{\w+\("[^"]*",\s*"([^"]+)"[^)]*\)\}\}/g, '$1').replace(/\{\{\w+\("([^"]+)"\)\}\}/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`/g, '').replace(/\*\*/g, '').replace(/\b_([^_]+)_\b/g, '$1').replace(/\s+/g, ' ');
  const mdRows = fs.readFileSync(path.join(ROOT, 'docs/coverage/mdn-javascript.csv'), 'utf8').split('\n').map(csvLine);
  const spRows = fs.readFileSync(path.join(ROOT, 'docs/coverage/ecma402.csv'), 'utf8').split('\n').map(csvLine);
  const dayMdn = mdRows.filter((c) => c[5] === '3' && c[6] === '29');
  const daySpec = spRows.filter((c) => c[6] === '3' && c[7] === '29');
  const md = Object.fromEntries(dayMdn.map((c) => [c[0], mdn(c[0].replace(/^Web\/JavaScript\//, ''))]));
  const M = Object.fromEntries(Object.entries(md).map(([k, v]) => [k, plain(v)]));
  const G = 'Web/JavaScript/Reference/Global_Objects/Intl/';
  const lt = tight(lectureText);

  // every English quote of the lecture is in the clauses of ECMA-402 of the day, the MDN pages, the output of Chrome or the
  // code of the lecture; the quotes it gives to MDN stand in their places and on their own page
  {
    const corpus = tight([...daySpec.map((c) => f(c[0])), ...Object.values(M), ...outputs, ...js.map((x) => x.code)].join(' '));
    // an English quote: starts with a Latin letter, has no Cyrillic and is longer than three letters
    const quotes = [...lectureText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const missing = quotes.filter((x) => !corpus.includes(x));
    check(quotes.length === 15 && missing.length === 0, `quotes: ${quotes.length} English quotes of the lecture, not found in ECMA-402 (the clauses of the day), the 19 MDN pages, the output of Chrome or the code: ${missing.join(' | ') || 'none'}`);
    const fromMdn = [
      ['шаги 8–9 — type, без него TypeError (MDN: «Thrown if options.type is not provided»)', 'DisplayNames/DisplayNames', 'TypeError - : Thrown if options.type is not provided'],
      ['MDN: «fallback is only used if code is structurally valid»', 'DisplayNames/of', 'fallback is only used if code is structurally valid'],
      ['О странах MDN предупреждает: «Use uppercase codes (e.g., "US"), because lowercase ones (e.g., "us") may not work reliably everywhere»', 'DisplayNames/of',
        'If the type is "region", code should be either a two-letter ISO 3166 region code, or a three-digit UN M49 geographic region. It is required to follow the unicode_region_subtag grammar. Use uppercase codes (e.g., "US"), because lowercase ones (e.g., "us") may not work reliably everywhere'],
      ['MDN о minutesDisplay пишет иначе: «the default is "auto" if minutes is unspecified and options.style is not "digital"»', 'DurationFormat/DurationFormat',
        'minutesDisplay - : Whether to always display minutes, or only if nonzero. Possible values are "always" and "auto"; the default is "auto" if minutes is unspecified and options.style is not "digital", and "always" otherwise'],
      ['MDN для английского показывает «1 hr, 46 min and 40 sec», Chrome 158 — запятые', 'DurationFormat/format', 'new Intl.DurationFormat("en", { style: "short" }).format(duration); "1 hr, 46 min and 40 sec"'],
      ['это не ошибка, MDN и предупреждает: «the output may vary between implementations»', 'DurationFormat/format', 'However, the output may vary between implementations, even within the same locale'],
      ['По умолчанию Intl.Segmenter делит текст на графемы. MDN: «Split the input into segments at grapheme cluster (user-perceived character) boundaries»', 'Segmenter/Segmenter',
        '"grapheme" (default) - : Split the input into segments at grapheme cluster (user-perceived character) boundaries, as determined by the locale'],
    ];
    const lostMdn = fromMdn.filter(([inLecture, p, quote]) => !lt.includes(tight(inLecture)) || !tight(M[G + p] ?? '').includes(tight(quote))).map(([, p, quote]) => `${p} «${quote.slice(0, 30)}»`);
    check(lostMdn.length === 0, `quotes: ${fromMdn.length} quotes the lecture gives to MDN stand in their places and on their pages (DisplayNames(), of twice, DurationFormat(), format twice, Segmenter()): ${lostMdn.join(' | ') || 'all'}`);
  }

  // the notes: their English quotes are in the corpus, the ones of ECMA-402 and MDN in their places and their own clause or
  // page; what they retell; the steps of their tables (the list of steps below holds them); the footer
  {
    const ns = tight(notesText);
    const corpus = tight([...daySpec.map((c) => f(c[0])), ...Object.values(M), ...outputs, ...homework, ...js.map((x) => x.code), ...notesBlocks.map((x) => x.code)].join(' '));
    const nquotes = [...notesText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const nmissing = nquotes.filter((x) => !corpus.includes(x));
    const places = [
      ['MDN: «fallback is only used if code is structurally valid» — код с ошибкой бросает при любом fallback, но пустой у script Chrome пропускает.', M[`${G}DisplayNames/of`], 'fallback is only used if code is structurally valid'],
      ['Не сравнивайте вывод с образцом: «the output may vary between implementations».', M[`${G}DurationFormat/format`], 'However, the output may vary between implementations, even within the same locale'],
      ['Не сравнивайте вывод с образцом:', M[`${G}DurationFormat/format`], 'You should not compare the results of format() to hardcoded constants'],
      ['«Boundary determination is implementation-dependent» (19.8.1)', f('sec-findboundary'), 'Note Boundary determination is implementation-dependent'],
    ];
    const nlost = places.filter(([inNotes, where, quote]) => !ns.includes(tight(inNotes)) || !tight(where ?? '').includes(tight(quote))).map(([, , quote]) => quote.slice(0, 40));
    check(nquotes.length === 7 && nmissing.length === 0 && nlost.length === 0,
      `student: ${nquotes.length} English quotes of the notes in ECMA-402, MDN, the output of Chrome or the code (not found: ${nmissing.join(' | ') || 'none'}); one of ECMA-402 (19.8.1) and two of MDN (of, format) in their places (lost: ${nlost.join(' | ') || 'none'})`);
    const told = ['Выжимка лекции: DisplayNames — имя по коду, DurationFormat — «1 час 30 минут», Segmenter — графемы, слова, предложения.', 'Intl.DisplayNames называет язык, страну или валюту по коду.', 'Intl.DurationFormat пишет длительность словами или цифрами, но единиц не пересчитывает, кроме числовых долей.', 'Intl.Segmenter делит текст на графемы, слова и предложения.',
      'По тексту регистр приводят у всех кодов, кроме поля даты, а Chrome 158 приводит только язык и валюту: of("tm") вернёт tm. Код страны передавайте прописными.', 'Имена — из данных языка; туркменских в Chrome нет, таблицу держим сами.',
      'MDN о minutesDisplay числовых часов не упоминает, а в Chrome и в тексте показ там always.', 'Строку "PT1H30M" Chrome принимает, как в предложении Temporal, по тексту 2026 года это RangeError — передавайте объект.',
      'Chrome делит «node.js» на два слова, Node 22 — нет, поэтому число слов на странице и на сервере может разойтись.', 'Длину текста для человека считайте графемами: slice режет суррогатные пары, кодовые точки теряют оттенок кожи. Из трёх классов дня tk знает только Segmenter.'];
    check(told.every((s) => notesText.includes(s)), `student: ${told.length} sentences the notes retell from the lecture (checked above): missing ${told.filter((s) => !notesText.includes(s)).join(' | ') || 'none'}`);
    const rowsOf = notesText.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3 && r[0] !== 'Что');
    const wantRows = [
      ['конструктор', '12.1.1: 1, 3, 8–9, 17, 20', 'только с new; настройки обязательны; без type — TypeError; languageDisplay — только для языка'],
      ['of', '12.3.3: 3, 4, 6–8', 'ToString, проверка и приведение кода, поиск имени, fallback'],
      ['код', '12.5.1: 1.c, 2.b, 3.e, 4.c, 8', 'iw → he; страна и валюта — прописными, письменность — «Latn», календарь — строчными'],
      ['конструктор', '13.1.1: 1, 3, 12, 15, 16', 'только с new; ключ nu; style по умолчанию short; десять единиц; fractionalDigits от 0 до 9'],
      ['единицы', '13.5.6: 2, 3.a–3.c, 4, 9; 13.5.6.2: 3', 'не названа — auto, но часы, минуты и секунды в digital и после числа — always; названа — always, дробь — auto; после числа — только числа'],
      ['аргумент', '13.5.3: 1.a, 1.b, 23, 24; 13.5.2: 2', 'объект; поля — целые, одного знака; нет ни одного — TypeError'],
      ['печать', '13.5.15: 4.g, 4.h.iii; 13.5.12: 15.a', 'слова — NumberFormat, цифры — FormatNumericUnits, склейка — ListFormat с type: "unit"'],
      ['конструктор', '19.1.1: 1, 4, 8', 'только с new; опции — только объект; ключей нет; grapheme, word, sentence'],
      ['segment', '19.3.3: 3, 4', 'ToString и объект Segments; каждый обход — новый итератор'],
      ['containing', '19.5.2.1: 6–9', 'индекс части — ToIntegerOrInfinity; границы назад и вперёд'],
      ['данные', '19.7.1: 10', 'segment, index, input; isWordLike — только при granularity: "word"'],
    ];
    const badRows = wantRows.filter((r, i) => !same(rowsOf[i], r)).map((r) => r.slice(0, 2).join(' '));
    check(rowsOf.length === 11 && badRows.length === 0, `student: the 11 rows of its three tables — the steps of the lecture and what they do: ${badRows.join(' | ') || 'all'}`);
    const notesHtml = builtSite.htmlOfFile(path.join(DAY, 'student.html'));
    const nFooter = notesHtml.slice(notesHtml.indexOf('<div class="sources">'));
    check(['Intl.DisplayNames, Intl.DurationFormat, Intl.Segmenter и их методы', 'спецификация <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>', 'Mozilla Contributors'].every((s) => nFooter.includes(s))
      && (notesHtml.match(/developer\.mozilla\.org/g) || []).length === 1 && !/tc39\.es\/ecma402\/2026\/#/.test(notesHtml),
    'student: the footer names the MDN pages and ECMA-402 2026; MDN is linked once; section numbers without links');
  }

  // the tasks: their quotes in their places and clauses, the sections they ask for, the link, the footer
  {
    const corpus = tight([...daySpec.map((c) => f(c[0])), ...Object.values(M), ...outputs, ...taskOutputs, ...js.map((x) => x.code), ...taskBlocks.map((x) => x.code)].join(' '));
    const tq = [...tasksText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const tmissing = tq.filter((x) => !corpus.includes(x));
    const tt = tight(tasksText);
    const tplace = [
      ['операция «verifies that code represents a well-formed code according to type and returns the case-regularized form of code»', 'sec-canonicalcodefordisplaynames', 'It verifies that code represents a well-formed code according to type and returns the case-regularized form of code'],
      ['CLDR примечание к 12.2.3 только советует: «It is recommended that implementations use the locale data provided by the Common Locale Data Repository»', 'sec-Intl.DisplayNames-internal-slots', 'Note It is recommended that implementations use the locale data provided by the Common Locale Data Repository'],
    ];
    const tlost = tplace.filter(([inTasks, id, quote]) => !tt.includes(tight(inTasks)) || !tight(f(id)).includes(tight(quote))).map(([, id, quote]) => `${num(id)} «${quote.slice(0, 30)}»`);
    check(tq.length === 6 && tmissing.length === 0 && tlost.length === 0,
      `tasks: ${tq.length} quotes in Latin letters — 12.5.1 and the note of 12.2.3 in their places and clauses (not found: ${tmissing.join(' | ') || 'none'}; lost: ${tlost.join(' | ') || 'none'})`);
    const flatTasks = tasksText.replace(/\s+/g, ' ');
    const asks = ['для каждого кода назван шаг 12.5.1, на котором его проверяют, и сказано, приводит ли Chrome регистр', 'объяснено, почему "UZ" у языка — имя, а "uz" у страны — сам код', 'для «2 часа 0 минут» назван шаг 13.5.6, из-за которого ноль показан',
      'объяснено, почему «9,99», а не «10,00» (13.5.11), и почему минус один (13.5.15)', 'перечислены все сегменты строки «çörek, suw» с их index', 'у «🇹🇲🇹» две графемы и почему containing(10) — undefined (19.5.2.1, шаг 7)',
      'проверен resolvedOptions().locale', 'заглавная буква — через toLocaleUpperCase(code), а не toUpperCase(): у турецкого «i» другая заглавная', 'у round нужен roundingMode: "trunc": без него 59 секунд станут минутой',
      'minutesDisplay: "always" нельзя ставить всегда, и для нуля назван шаг 13.5.15', 'в «Привет 👍🏽!» девять графем при length 12', 'у какой granularity он есть (19.7.1, шаг 10)', 'для индексов 5, 13 и -1 сказано, что вернул containing (19.5.2.1, шаги 7–10)',
      '«suw» в последней строке начинается с индекса 5: индекс — в 16-битных частях', 'у каждой ветки подписан шаг 12.5.1: 2.a–2.b, 3.a–3.e, 4.a–4.c, 7–8', 'для каких видов кода функция в Chrome 158 ничего не меняет',
      'найден код, который Chrome принимает вопреки шагу 3.a: new Intl.DisplayNames("ru", { type: "script" }).of("") возвращает пустую строку, а canonicalCode("script", "") обязана бросить RangeError',
      'почему мало supportedLocalesOf, resolvedOptions().locale и собственного имени: new Intl.DisplayNames("uz", { type: "language" }).of("uz") — «o‘zbek», это имя в Chrome осталось, а имён других языков у uz нет', 'данные — дело реализации',
      'часть unit из formatToParts(1) у NumberFormat — для года, месяца, дня, часа, минуты и секунды', 'Знаки и пробелы после последнего слова не нужны.',
      'для каждого кода — имя языка на этом же языке с заглавной буквы. Для tk — своя таблица («türkmen dili»), для языка, которого у Chrome нет, — сам код.',
      'чем ответил бы new Intl.DisplayNames("ky", { type: "language" }).of("ky") и почему это не имя на киргизском: проверен resolvedOptions().locale',
      'дни, часы и минуты словами, лишние секунды отброшены, ноль — «0 минут». Единицы пересчитывает round из Temporal, для tk — своя таблица: «gün», «sagat», «minut».',
      'если графем не больше max — текст целиком; иначе столько целых слов, чтобы вместе с «…» вышло не больше max графем.', 'слова выбирает isWordLike; сказано, у какой granularity он есть',
      'слово, в которое попал индекс, взято в квадратные скобки; если там не слово или индекс вне строки — текст без изменений. Берите containing.',
      'По 12.5.1 напишите canonicalCode(type, code) для region, script, currency и calendar', 'Затем nameOf(type, code) — русское имя при любом регистре.', 'и что изменится, когда Chrome исполнит текст',
      'есть ли у Chrome слова этого языка для единиц времени. Сравнивайте слова с языком браузера:', 'Язык, который подменён целиком, и язык, у которого все шесть слов чужие, — false; сам язык браузера — true.',
      'почему тексту это не противоречит:', 'назван недостаток способа: два близких языка могли бы совпасть во всех шести словах.', 'Каждое «почему» — с номером раздела и шага ECMA-402 (12, 13, 19).'];
    check(asks.every((s) => flatTasks.includes(s)), `tasks: ${asks.length} criteria and conditions stand as checked: missing ${asks.filter((s) => !flatTasks.includes(s)).join(' | ') || 'none'}`);
    const minutes = [...fs.readFileSync(path.join(DAY, 'tasks.mdx'), 'utf8').matchAll(/<Task title="\d\. [^"]+" level="(easy|medium|hard)" time="(\d+)">/g)].map((m) => [m[1], Number(m[2])]);
    const sum = (level) => minutes.filter(([l]) => l === level).reduce((a, [, x]) => a + x, 0);
    check(minutes.length === 9 && sum('easy') === 20 && sum('medium') === 50 && sum('hard') === 20 && flatTasks.includes('Уроки 2 и 3, 90 минут. Разминка — 20 минут, основные — 50 минут, со звёздочкой — 20 минут.'),
      `tasks: nine tasks, their minutes make 20 + 50 + 20 = 90 (${sum('easy')} + ${sum('medium')} + ${sum('hard')})`);
    check((flatTasks.match(/все строки примера дают то, что в комментариях/g) || []).length === 6 && (flatTasks.match(/предсказаны обе строки/g) || []).length === 3, 'tasks: the six examples and the three blocks to predict are criteria of their tasks');
    const tsteps = [['sec-canonicalcodefordisplaynames', 'cannot be matched by the unicode_script_subtag', '3.a'], ['sec-canonicalcodefordisplaynames', 'cannot be matched by the type Unicode locale nonterminal', '4.a'],
      ['sec-canonicalcodefordisplaynames', 'uses any of the backwards compatibility syntax', '4.b'], ['sec-%intlsegmentsprototype%.containing', 'Return CreateSegmentDataObject', '10']];
    const twrong = tsteps.filter(([id, needle, k]) => at(id, needle).join() !== k).map(([id, needle, k]) => `${num(id)} «${needle.slice(0, 30)}» ${JSON.stringify(at(id, needle))}≠${k}`);
    check(twrong.length === 0 && hasNows(f('sec-Intl.DisplayNames-internal-slots'), ['[[AvailableLocales]] internal slot is implementation-defined']), `tasks: the steps only they name (12.5.1: 3.a, 4.a, 4.b; 19.5.2.1: 10), the data are implementation-defined: ${twrong.join('; ') || 'all right'}`);
    const tasksHtml = builtSite.htmlOfFile(path.join(DAY, 'tasks.html'));
    const tNamed = [...tasksHtml.matchAll(/<a href="https:\/\/tc39\.es\/ecma402\/2026\/#([\w.%-]+)">([0-9][0-9.]*)[ <]/g)].map((m) => [decodeURIComponent(m[1]), m[2]]);
    check(same(tNamed, [['sec-canonicalcodefordisplaynames', '12.5.1']]) && num('sec-canonicalcodefordisplaynames') === '12.5.1' && !/tc39\.es\/ecma262\//.test(tasksHtml),
      `tasks: the one anchor of ECMA-402 leads to 12.5.1 ${JSON.stringify(tNamed)}; no links to ECMA-262`);
    const tFooter = tasksHtml.slice(tasksHtml.indexOf('<div class="sources">'));
    check(['Intl.DisplayNames, Intl.DurationFormat, Intl.Segmenter и их методы', 'спецификация <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>', 'Mozilla Contributors'].every((s) => tFooter.includes(s))
      && (tasksHtml.match(/developer\.mozilla\.org/g) || []).length === 1,
    'tasks: the footer names the MDN pages and ECMA-402 2026; MDN is linked once');
  }

  // the MDN texts the lecture retells (MDN of 29.11.2026)
  {
    const of = md[`${G}DisplayNames/of`];
    const lineOf = (type) => of.split('\n').find((l) => l.includes(`If the type is "${type}"`)) ?? '';
    check(lineOf('region').includes('uppercase') && ['script', 'calendar', 'language', 'currency', 'dateTimeField'].every((t) => lineOf(t) && !/uppercase|lowercase|case/i.test(lineOf(t).replace(/Locale/gi, ''))),
      'MDN of(): only the line of regions speaks of the case of the code — script and calendar do not, as the lecture says');
    const ctor = M[`${G}DurationFormat/DurationFormat`];
    check(ctor.includes('If hours is "numeric" or "2-digit", possible values are "numeric" and "2-digit", and "numeric" is normalized to "2-digit"; the default is "numeric"')
      && ctor.includes('the default is "auto" if seconds is unspecified and options.style is not "digital", and "always" otherwise')
      && (ctor.match(/Display - : Whether to always display/g) || []).length === 10 && !/minutesDisplay - : [^-]*hours is "numeric"/.test(ctor),
    'MDN DurationFormat(): minutes after numeric hours are described, minutesDisplay and secondsDisplay after them are not');
    check(md[`${G}DisplayNames/of`].includes('"ZLC"') && M[`${G}DisplayNames/DisplayNames`].includes('"nl-BE" will be displayed as "Flemish"')
      && M[`${G}DurationFormat/format`].includes('This can be a Temporal.Duration object') && !/PT\d|ISO 8601|string/i.test(M[`${G}DurationFormat/format`].slice(M[`${G}DurationFormat/format`].indexOf('### Parameters'), M[`${G}DurationFormat/format`].indexOf('### Return value'))),
    'MDN: the RangeError for a three-letter region, Flemish, format takes an object or a Temporal.Duration and does not name a string');
    check(md[`${G}Segmenter/segment/Segments/Symbol.iterator`].includes("{segment: '编', index: 8") && M[`${G}Segmenter/Segmenter`].includes("'吾輩'|'は'|'猫'|'で'|'ある'|'。'")
      && M[`${G}Segmenter/segment/Segments/containing`].includes('If the value is omitted, it defaults to 0'),
    'MDN: 编 and 程 are two segments, the Japanese text as in section 15, containing() without an index is containing(0)');
    const stale = ['MDN ошибается', 'страница не знает', 'на MDN ошибка', 'русскими словами'];
    const back = stale.filter((s) => lectureText.includes(s) || lectureFlat.includes(s) || notesText.includes(s) || tasksText.includes(s));
    check(/^[0-9a-f]{40} 2026-11-29T/.test(mdnCommit) && back.length === 0, `MDN is the pinned copy of 29.11.2026; no phrase the lecture must not have: ${back.join(' | ') || 'none'}`);
  }

  // the steps the lecture and its schemes name
  const steps = [
    ['sec-Intl.DisplayNames', 'If NewTarget is undefined, throw a TypeError exception', '1'],
    ['sec-Intl.DisplayNames', 'Let optionsResolution be ? ResolveOptions', '3'],
    ['sec-Intl.DisplayNames', 'Let type be ? GetOption (options, "type"', '8'],
    ['sec-Intl.DisplayNames', 'If type is undefined, throw a TypeError exception', '9'],
    ['sec-Intl.DisplayNames', 'Let languageDisplay be ? GetOption (options, "languageDisplay"', '17'],
    ['sec-Intl.DisplayNames', 'If type is "language", then', '20'],
    ['sec-Intl.DisplayNames.prototype.of', 'Let code be ? ToString (code)', '3'],
    ['sec-Intl.DisplayNames.prototype.of', 'Set code to ? CanonicalCodeForDisplayNames', '4'],
    ['sec-Intl.DisplayNames.prototype.of', 'If fields has a field', '6'],
    ['sec-Intl.DisplayNames.prototype.of', 'is "code", return code', '7'],
    ['sec-Intl.DisplayNames.prototype.of', 'Return undefined', '8'],
    ['sec-canonicalcodefordisplaynames', 'Return CanonicalizeUnicodeLocaleId (code)', '1.c'],
    ['sec-canonicalcodefordisplaynames', 'cannot be matched by the unicode_region_subtag', '2.a'],
    ['sec-canonicalcodefordisplaynames', 'Return the ASCII-uppercase of code', '2.b,8'],
    ['sec-canonicalcodefordisplaynames', 'Return the string-concatenation of first and rest', '3.e'],
    ['sec-canonicalcodefordisplaynames', 'Return the ASCII-lowercase of code', '4.c'],
    ['sec-canonicalcodefordisplaynames', 'Return code', '5.b'],
    ['sec-canonicalcodefordisplaynames', 'cannot be matched by the unicode_script_subtag', '3.a'],
    ['sec-canonicalcodefordisplaynames', 'If IsWellFormedCurrencyCode (code) is false', '7'],
    ['sec-partitiondurationformatpattern', 'If display is "always" or value is not 0, then', '4.h.iii'],
    ['sec-intl.segmenter.prototype.segment', 'Let string be ? ToString (string)', '3'],
    ['sec-intl.segmenter.prototype.segment', 'Return CreateSegmentsObject', '4'],
    ['sec-Intl.DurationFormat', 'If NewTarget is undefined, throw a TypeError exception', '1'],
    ['sec-Intl.DurationFormat', 'Let optionsResolution be ? ResolveOptions', '3'],
    ['sec-Intl.DurationFormat', 'Let style be ? GetOption (options, "style"', '12'],
    ['sec-Intl.DurationFormat', 'For each row of', '15'],
    ['sec-Intl.DurationFormat', 'GetNumberOption (options, "fractionalDigits"', '16'],
    ['sec-getdurationunitoptions', 'Let displayDefault be "always"', '2'],
    ['sec-getdurationunitoptions', 'If baseStyle is "digital", then', '3.a'],
    ['sec-getdurationunitoptions', 'Else if prevStyle is one of "fractional", "numeric" or "2-digit", then', '3.b'],
    ['sec-getdurationunitoptions', 'Set style to baseStyle', '3.c.i'],
    ['sec-getdurationunitoptions', 'If style is "numeric" and IsFractionalSecondUnitName', '4'],
    ['sec-getdurationunitoptions', 'Perform ? ValidateDurationUnitStyle', '7'],
    ['sec-getdurationunitoptions', 'If unit is "minutes" or "seconds" and prevStyle', '9'],
    ['sec-validatedurationunitstyle', 'If prevStyle is "numeric" or "2-digit"', '3'],
    ['sec-todurationrecord', 'If input is a String, throw a RangeError exception', '1.a'],
    ['sec-todurationrecord', 'Throw a TypeError exception', '1.b'],
    ['sec-todurationrecord', 'If years, months, weeks', '23'],
    ['sec-todurationrecord', 'If IsValidDuration', '24'],
    ['sec-tointegerifintegral', 'is not an integral Number, throw a RangeError exception', '2'],
    ['sec-partitiondurationformatpattern', 'If style is "numeric" or "2-digit", then', '4.g'],
    ['sec-partitiondurationformatpattern', 'set value to negative-zero', '4.h.iii.2.b'],
    ['sec-partitiondurationformatpattern', '"signDisplay", "never"', '4.h.iii.3.a'],
    ['sec-formatnumericunits', 'If hoursFormatted is true and secondsFormatted is true, then', '15.a'],
    ['sec-formatnumerichours', '"useGrouping", false', '9'],
    ['sec-formatnumericseconds', '"roundingMode", "trunc"', '14'],
    ['sec-listformatparts', 'If listStyle is "digital", then', '4'],
    ['sec-intl.segmenter', 'Let optionsResolution be ? ResolveOptions', '4'],
    ['sec-intl.segmenter', 'If NewTarget is undefined, throw a TypeError exception', '1'],
    ['sec-intl.segmenter', 'Let granularity be ? GetOption', '8'],
    ['sec-%intlsegmentsprototype%.containing', 'ToIntegerOrInfinity (index)', '6'],
    ['sec-%intlsegmentsprototype%.containing', 'return undefined', '7'],
    ['sec-%intlsegmentsprototype%.containing', 'FindBoundary (segmenter, string, n, before)', '8'],
    ['sec-%intlsegmentsprototype%.containing', 'FindBoundary (segmenter, string, n, after)', '9'],
    ['sec-createsegmentdataobject', 'If granularity is "word", then', '10'],
    ['sec-resolveoptions', 'contains require-options', '2'],
    ['sec-getoption', 'If values is not empty and values does not contain value, throw a RangeError exception', '5'],
  ];
  const wrong = steps.filter(([id, needle, k]) => at(id, needle).join() !== k).map(([id, needle, k]) => `${num(id)} «${needle.slice(0, 40)}» ${JSON.stringify(at(id, needle))}≠${k}`);
  check(wrong.length === 0, `ECMA-402: ${steps.length} step numbers the lecture, its schemes and the notes name (12.1.1, 12.3.3, 12.5.1, 13.1.1, 13.5.2, 13.5.3, 13.5.6, 13.5.6.2, 13.5.9, 13.5.11, 13.5.12, 13.5.14, 13.5.15, 19.1.1, 19.3.3, 19.5.2.1, 19.7.1, 9.2.8, 9.2.11): ${wrong.join('; ') || 'all right'}`);
  // … and it does name them: the sentences with the numbers, one by one
  const named29 = ['шаг 1 — без new TypeError; шаг 3 — ResolveOptions (9.2.8) с пометкой require-options: undefined — TypeError (шаг 2); шаги 8–9 — type', 'шаг 3 — ToString; шаг 4 — CanonicalCodeForDisplayNames (12.5.1)', 'шаг 6 — поиск имени; шаги 7–8 — fallback',
    'По тексту код приводят у всех видов, кроме dateTimeField (шаг 5.b): страну — к верхнему регистру (шаг 2.b), письменность — «Latn» (3.e), календарь — к нижнему (4.c), валюту — к верхнему (8)', 'Шаг 15 13.1.1 обходит десять единиц', '(13.5.6.2, шаг 3)', 'идёт по единицам до первой числовой (шаг 4.g)',
    'дальше signDisplay: "never" (4.h.iii.3.a)', 'ListFormatParts (13.5.14) склеивает их ListFormat дня 28 с type: "unit"', 'приводит текст к строке и возвращает Segments (19.5) — не массив', '(примечание к 19.8.1)'];
  check(named29.every((s) => lectureText.includes(s)), `lecture: ${named29.length} sentences that name the steps: missing ${named29.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);
  const tableSteps = ['12.1.1, шаг 3; 9.2.8, шаг 2', '12.1.1, шаг 8; 9.2.11, шаг 5', '12.5.1, шаг 2.a', '13.1.1, шаг 1', '13.1.1, шаг 16', '13.5.6.2, шаг 3', '13.5.2, шаг 2', '19.1.1, шаг 8'];
  check(same(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]), tableSteps), `lecture 17: the third column of the error table ${JSON.stringify(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]))}`);
  const nums = { 'sec-formatnumerichours': '13.5.9', 'sec-formatnumericseconds': '13.5.11', 'sec-createsegmentdataobject': '19.7.1', 'sec-getoption': '9.2.11', 'sec-tointegerifintegral': '13.5.2', 'sec-Intl.DisplayNames.prototype.of': '12.3.3', 'sec-partitiondurationformatpattern': '13.5.15' };
  const wrongNums = Object.entries(nums).filter(([id, k]) => num(id) !== k).map(([id, k]) => `${id}: ${num(id)}≠${k}`);
  const tables = [['sec-isvaliddatetimefieldcode', 'Table 19: Codes For Date Time Field of DisplayNames'], ['sec-Intl.DurationFormat', 'Table 20: Internal slots and property names of DurationFormat instances'],
    ['sec-partitiondurationformatpattern', 'Table 24: DurationFormat instance internal slots'], ['sec-Intl.DisplayNames.prototype.resolvedOptions', 'Table 18: Resolved Options of DisplayNames Instances'],
    ['sec-Intl.DurationFormat.prototype.resolvedOptions', 'Table 21: Resolved Options of DurationFormat Instances'], ['sec-duration-records', 'Table 22: Duration Record Fields'],
    ['sec-intl.segmenter.prototype.resolvedoptions', 'Table 34: Resolved Options of Segmenter Instances'], ['sec-properties-of-segment-iterator-instances', 'Table 35: Internal Slots of Segment Iterator Instances']];
  const wrongTables = tables.filter(([id, t]) => !f(id).includes(t)).map(([id]) => id);
  check(wrongNums.length === 0 && wrongTables.length === 0, `ECMA-402: ${Object.keys(nums).length} section numbers named without links, ${tables.length} tables (18–22, 24, 34, 35): ${[...wrongNums, ...wrongTables].join('; ') || 'all right'}`);

  // the texts the lecture retells
  check(hasNows(f('sec-Intl.DisplayNames'), ['« require-options »', '« "language", "region", "script", "currency", "calendar", "dateTimeField" »', 'If type is "language", then Set displayNames.[[LanguageDisplay]] to languageDisplay'])
    && hasNows(f('sec-resolveoptions'), ['contains require-options and options is undefined, throw a TypeError exception'])
    && hasNows(f('sec-Intl.DisplayNames-internal-slots'), ['It is recommended that implementations use the locale data provided by the Common Locale Data Repository', 'The value of the [[RelevantExtensionKeys]] internal slot is « »'])
    && hasNows(f('sec-canonicalcodefordisplaynames'), ['Let first be the ASCII-uppercase of the substring of code from 0 to 1', 'Let rest be the ASCII-lowercase of the substring of code from 1', 'returns the case-regularized form of code'])
    && hasNows(f('sec-Intl.DisplayNames.prototype.resolvedOptions'), ['If v is not undefined, then']),
  'ECMA-402 12: require-options, six types, languageDisplay kept only for languages, no keys, CLDR, the code is case-regularized');
  check(hasNows(f('sec-Intl.DurationFormat'), ['« "long", "short", "narrow", "digital" », "short"', '« "long", "short", "narrow" » "short" [[HoursOptions]] "hours" « "long", "short", "narrow", "numeric", "2-digit" » "numeric"', '[[FractionalDigits]] to ? GetNumberOption (options, "fractionalDigits", 0, 9, undefined)'])
    && !/require-options|coerce-options/.test(f('sec-Intl.DurationFormat')) && !/require-options|coerce-options/.test(f('sec-intl.segmenter'))
    && hasNows(f('sec-getdurationunitoptions'), ['Set style to "numeric". If unit is not "minutes" or "seconds", set displayDefault to "auto"', 'Set style to baseStyle. Set displayDefault to "auto"', 'Set style to "fractional". Set displayDefault to "auto"', 'set style to "2-digit"'])
    && hasNows(f('sec-Intl.DurationFormat-internal-slots'), ['[[RelevantExtensionKeys]] internal slot is « "nu" »', '[[HourMinuteSeparator]] must be a String value', '[[MinuteSecondSeparator]] must be a String value'])
    && hasNows(f('sec-formatnumericunits'), ['If hoursFormatted is true and secondsFormatted is true, then Set minutesFormatted to true'])
    && hasNows(f('sec-listformatparts'), ['"type", "unit"', 'Set listStyle to "short"', 'Construct (%Intl.ListFormat%']) && hasNows(f('sec-partitiondurationformatpattern'), ['"style", "unit"', 'Construct (%Intl.NumberFormat%']),
  'ECMA-402 13: four styles, no numeric for days, fractionalDigits 0–9, what prevStyle does, the key nu and the separators, minutes between hours and seconds, NumberFormat unit and ListFormat unit');
  check(hasNows(f('sec-todurationrecord'), ['If input is a String, throw a RangeError exception. Throw a TypeError exception', 'Get (input, "days")', 'are all undefined, throw a TypeError exception'])
    && [...f('sec-todurationrecord').matchAll(/Get \(input, "(\w+)"\)/g)].map((m) => m[1]).join() === [...table20].sort().join()
    && hasNows(f('sec-isvalidduration'), ['If sign > 0, return false', 'If sign < 0, return false', 'return false']) && hasNows(f('sec-tointegerifintegral'), ['Let number be ? ToNumber (argument)', 'throw a RangeError exception'])
    && hasNows(f('sec-Intl.DurationFormat.prototype.format'), ['Let record be ? ToDurationRecord (duration)']),
  'ECMA-402 13.5.3: a string is a RangeError, anything else a TypeError, the fields in alphabetical order, whole numbers only, one sign');
  {
    const prop = flat(clause(temporal, 'sec-Intl.DurationFormat.prototype.format'));
    const toDur = flat(clause(temporal, 'sec-temporal-totemporalduration'));
    check(hasNows(toDur, ['If item is not an Object, then If item is not a String, throw a TypeError exception. Return ? ParseTemporalDurationString (item)', 'ToTemporalPartialDurationRecord (item)'])
      && lectureText.includes('Надёжнее передавать объект: его понимают оба текста.'),
    'Temporal proposal: ToTemporalDuration takes a string (ParseTemporalDurationString) and an object (ToTemporalPartialDurationRecord) — the object is understood by both texts');
    const hrefs = [...builtSite.htmlOfFile(path.join(DAY, 'lecture.html')).matchAll(/https:\/\/tc39\.es\/proposal-temporal\/#([\w.%-]+)/g)].map((m) => m[1]);
    check(prop.includes('ToTemporalDuration (durationLike)') && temporal.includes('Stage 4 Draft') && same([...new Set(hrefs)], ['sec-Intl.DurationFormat.prototype.format']),
      `Temporal proposal (its page of 30.11.2026, Stage 4 Draft): format calls ToTemporalDuration in place of ToDurationRecord; the link of section 10 leads there ${JSON.stringify(hrefs)}`);
  }
  check(hasNows(f('sec-intl.segmenter'), ['« "grapheme", "word", "sentence" », "grapheme"']) && hasNows(f('sec-intl.segmenter-internal-slots'), ['Intl.Segmenter does not have any relevant extension keys'])
    && hasNows(f('sec-intl.segmenter.prototype.segment'), ['Let string be ? ToString (string)', 'Return CreateSegmentsObject (segmenter, string)'])
    && hasNows(f('sec-properties-of-segments-instances'), ['[[SegmentsSegmenter]]', '[[SegmentsString]]']) && hasNows(f('sec-%intlsegmentiteratorprototype%-object'), ['whose value is %Iterator.prototype%'])
    && hasNows(f('sec-%intlsegmentsprototype%-%symbol.iterator%'), ['Return CreateSegmentIterator (segmenter, string)'])
    && hasNows(f('sec-createsegmentdataobject'), ['If granularity is "word", then Let isWordLike be']) && hasNows(f('sec-findboundary'), ['Boundary determination is implementation-dependent']),
  'ECMA-402 19: three granularities, no keys, ToString, Segments keeps the segmenter and the string, a new iterator each time, it inherits %Iterator.prototype%, isWordLike only for words, boundaries depend on the implementation');

  // what the lecture says in its own words: every sentence rests on a box, an experiment or a clause checked above
  const own = {
    'section 2, CLDR (12.2.3)': ['Объект создают под язык и вид кода, а of(код) возвращает имя.', 'Имена — из данных CLDR, их советует примечание к 12.2.3.'],
    'section 4, steps of 12.3.3': ['код проверяют по грамматике вида и приводят к одному написанию; шаг 6 — поиск имени; шаги 7–8 — fallback: вернуть код или undefined.'],
    'section 6, box': ['Код с регионом называют двумя способами: dialect — своим именем, standard — по шаблону «язык (страна)».'],
    'section 7, box': ['Принимает Temporal.Duration или объект с полями', 'Единиц DurationFormat не пересчитывает (кроме числовых долей, раздел 9): 90 минут остаются минутами'],
    'section 8, 13.5.6 and 13.5.6.2': ['и для каждой зовёт GetDurationUnitOptions (13.5.6): стиль и показ (hours и hoursDisplay).', 'Слово после числа запрещает ValidateDurationUnitStyle (13.5.6.2, шаг 3)'],
    'section 9, 13.5.15': ['PartitionDurationFormatPattern (13.5.15) идёт по единицам до первой числовой (шаг 4.g); остальное печатает FormatNumericUnits (13.5.12).'],
    'section 11, experiment 17': ['formatToParts (13.3.4) отдаёт ту же строку по частям;'],
    'section 4, the empty script': ['Пустой код у script Chrome 158 пропускает, хотя шаг 3.a велит бросить.'],
    'section 12, box': ['Списка языков мало: свой язык проверяйте глазами, по напечатанному тексту.'],
    'section 14': ['Конструктор (19.1.1): шаг 4', 'segment (19.3.3) приводит текст к строке', 'containing (19.5.2.1) берёт индекс части'],
    'section 15, 19.8.1': ['Где граница, решает реализация (примечание к 19.8.1): Node 22'],
    'section 16, boxes': ['Имена языков и стран на трёх языках.', 'Поле перевода: предел — в графемах, счётчик — в словах.'],
    'section 17, experiments 5, 8, 15, 19': ['Тихие подмены: of("tm") вернёт сам код; uz ответит словами языка браузера; лишнее поле длительности пропадёт; нулевая длительность без always — пустая строка.'],
    'captions of the schemes': ['of("tm"): по тексту — «Туркменистан», в Chrome 158 — сам код', '1 час 5 минут 7 секунд: long — три части, digital — одна', 'Сегменты слов строки «Salam, dünýä!» и containing(9)'],
    'the goals': ['писать «1 час 30 минут» и «1:05:07» через Intl.DurationFormat;', 'видеть, где Chrome расходится с текстом и где язык «есть», а слов нет.'],
  };
  for (const [where, list] of Object.entries(own)) check(list.every((s) => lectureText.includes(s)), `lecture, own words (${where}): missing ${list.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);
  {
    // «три последних класса Intl»: the constructors of Intl minus those of the earlier days
    const ctors = facts[28] ?? '';
    const earlier = ['NumberFormat', 'DateTimeFormat', 'Collator', 'Locale', 'PluralRules', 'ListFormat', 'RelativeTimeFormat'];
    const left = ctors.split(',').filter((c) => c !== 'v8BreakIterator' && !earlier.includes(c)).sort();
    check(same(left, ['DisplayNames', 'DurationFormat', 'Segmenter']) && lectureText.includes('Три последних класса Intl, и за каждым долг.'), `lecture 1: of the constructors of Intl in Chrome only three are left for this day ${JSON.stringify(left)}`);
  }

  // the days the lecture points to, read as text without tags
  const read = (p) => (p.endsWith('.html') ? builtSite.htmlOfFile(path.join(ROOT, p)) : fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const pageText = (p) => flat(read(p)).replace(/ :/g, ':');
  {
    const d26 = pageText('advanced/day-26/lecture.html'), d27 = pageText('advanced/day-27/lecture.html'), d28 = pageText('advanced/day-28/lecture.html');
    check(hasAll(d26, ['DisplayNames ru,en,tr,uz', 'DurationFormat ru,en,tr,uz', 'Segmenter ru,en,tk,tr,uz', 'supportedLocalesOf']) && d27.includes('"iw"') && d27.includes('he-TM')
      && d28.includes('Завтра — день 29: DisplayNames, DurationFormat и Segmenter.') && d28.includes('unit')
      && says('День 26 печатал языки по supportedLocalesOf.', 'Старый код iw шаг 1.c меняет на he (день 27)', 'ListFormat дня 28 с type: "unit"'),
    'lecture 4, 11, 12: day 26 printed the languages (uz is in the list of DurationFormat), day 27 turned iw into he, day 28 promised this day');
    const i20 = pageText('intermediate/day-20/lecture.html'), i18 = pageText('intermediate/day-18/lecture.html'), i25 = pageText('intermediate/day-25/lecture.html');
    check(i20.includes('делить на графемы умеет Intl.Segmenter — это курс 3') && hasAll(i20, ['kitap', 'Salam, dünýä!']) && i18.includes('для них есть Intl.Segmenter (курс 3)') && i25.includes('«81 час» или «1:30:15», и эти настройки — объекта Intl.DurationFormat (курс 3)')
      && says('День 20 курса 2 отложил графемы, день 18 — слова там, где \\b бессилен, день 25 — вид длительности «1:30:15».'),
    'lecture 1: course 2 — day 20 left graphemes, day 18 the words without spaces, day 25 «1:30:15» to course 3');
    const i23 = pageText('intermediate/day-23/lecture.html'), i13 = pageText('intermediate/day-13/lecture.html');
    check(i23.includes('round({ largestUnit: "hours" })') && i13.includes('toArray') && i13.includes('Iterator.prototype') && says('переводит их round из Temporal (день 23 курса 2)', 'методы дня 13 курса 2 работают'),
      'lecture 7, 14: course 2 — day 23 (round with largestUnit), day 13 (iterator helpers)');
    const words = ['kitap', 'mugallym', 'çörek', 'suw'];
    check(hasAll(i20, words) && js.some((x) => words.every((w) => x.code.includes(w))), 'lecture 16: the Turkmen words of the cards are those of day 20 of course 2');
    const plan = read('docs/plan-3-advanced.md').replace(/`/g, '').replace(/\s+/g, ' ');
    check(plan.includes('| 29 | A7 | DisplayNames, DurationFormat и Segmenter |') && plan.includes('| 30 | A7 | Числа и даты по спецификации, функции, зависящие от локали |')
      && plan.includes('Практика: названия языков и стран на трёх языках, длительность урока Temporal.Duration через DurationFormat («1 час 30 минут» — проверено), графемы вместо кодовых точек (долг дня 20 курса 2: «👍🏽🇹🇲» — 2 графемы), слова туркменского текста и текста без пробелов между словами (день 18 курса 2).')
      && plan.includes('разделы ECMA-402 12.1, 13.1, 19.1, 19.5') && says('Завтра — день 30: числа и даты по спецификации и функции, зависящие от локали.'),
    'lecture 1, 17: the plan — day 29, its practice and chapters 12.1, 13.1, 19.1, 19.5; day 30');
  }

  // the self-check: the answers are hidden, so they are read from the page as text without tags
  {
    const sc = lectureFlat.slice(lectureFlat.indexOf('По шагу 2.b CanonicalCodeForDisplayNames'));
    check(hasAll(sc, ['По шагу 2.b CanonicalCodeForDisplayNames код стал бы «TM», но Chrome регистр страны не меняет, имени для «tm» нет, и fallback возвращает код.', '«1:00:00»: после числовых часов минуты и секунды — двузначные числа с показом always (13.5.6, шаги 2, 3.b и 9)',
      'Temporal.Duration.from({ minutes: 90 }).round({ largestUnit: "hours" }): сам DurationFormat единиц не переводит.', 'Кодовых точек четыре (рука, оттенок, две буквы флага), графем — две', 'Нет: в Chrome список языков и данные расходятся, DurationFormat пишет словами языка браузера.']),
    'lecture, self-check: the five answers are those of sections 5, 8, 7, 13 and 12 (checked by the experiments above)');
  }

  // the reference table holds every row of the plan as a link with its mark, every anchor exists
  {
    const lecture = read('advanced/day-29/lecture.html');
    const refTable = lecture.slice(lecture.indexOf('<div class="ref">'), lecture.indexOf('<div class="cheatsheet">'));
    const refSpec = [...refTable.matchAll(/<tr><td><a href="https:\/\/tc39\.es\/ecma402\/2026\/#([\w.%-]+)">/g)].map((m) => decodeURIComponent(m[1]));
    const refMdn = [...refTable.matchAll(/<tr><td><a href="https:\/\/developer\.mozilla\.org\/en-US\/docs\/([^"]+)">MDN: /g)].map((m) => m[1]);
    const missing = [...daySpec.map((c) => c[0]).filter((id) => !refSpec.includes(id)), ...dayMdn.map((c) => c[0]).filter((p) => !refMdn.includes(p))];
    check(daySpec.length === 71 && dayMdn.length === 19 && refSpec.length === 71 && refMdn.length === 19 && missing.length === 0,
      `plan: ${daySpec.length} rows of ECMA-402 and ${dayMdn.length} of MDN for day 29, ${refSpec.length} + ${refMdn.length} rows in the reference table, missing: ${missing.join(', ') || 'none'}`);
    const fullSpec = daySpec.filter((c) => c[9] === 'подробно').map((c) => c[0]).sort();
    const fullMdn = dayMdn.filter((c) => c[8] === 'подробно').map((c) => c[0]).sort();
    const markedSpec = [...refTable.matchAll(/ecma402\/2026\/#([\w.%-]+)">[^<]*<\/a><\/td><td>.*?<\/td><td><span class="mark mark-full">/g)].map((m) => decodeURIComponent(m[1])).sort();
    const markedMdn = [...refTable.matchAll(/en-US\/docs\/([^"]+)">MDN: [^<]*<\/a><\/td><td>.*?<\/td><td><span class="mark mark-full">/g)].map((m) => m[1]).sort();
    check(fullSpec.length === 4 && fullMdn.length === 10 && same(fullSpec, markedSpec) && same(fullMdn, markedMdn), `plan: the 14 rows "подробно" (4 + 10) are marked so in the table ${JSON.stringify([markedSpec.length, markedMdn.length])}`);
    const wrongTitle = dayMdn.filter((c) => !refTable.includes(`${c[0]}">MDN: ${c[1].replace(/&/g, '&amp;')}</a>`)).map((c) => c[0]);
    const wrongSpecTitle = daySpec.filter((c) => !textOf(refTable).replace(/\s+/g, ' ').includes(`${c[1]} ${c[2]}`.replace(/\s+/g, ' '))).map((c) => c[1]);
    check(wrongTitle.length === 0 && wrongSpecTitle.length === 0, `plan: every row is named by its number and title from the map ${[...wrongTitle, ...wrongSpecTitle].join(', ')}`);
    const sections = items.filter((x) => x.kind === 'h2' && x.section).map((x) => x.section);
    const pointed = [...textOf(refTable).matchAll(/раздел(?:ы)? ([\d–, ]+)/g)].flatMap((m) => m[1].match(/\d+/g).map(Number));
    check(sections.length === 17 && pointed.length >= 60 && pointed.every((x) => x >= 2 && x <= 15), `plan: ${pointed.length} pointers of the table lead to sections 2–15 of the 17: ${pointed.filter((x) => x < 2 || x > 15).join(', ') || 'all right'}`);
    const anchors = new Set([...lecture.matchAll(/https:\/\/tc39\.es\/ecma402\/2026\/#([\w.%-]+)/g)].map((m) => decodeURIComponent(m[1])));
    const gone = [...anchors].filter((a) => !spec.includes(`id="${a}"`));
    check(anchors.size === 74 && gone.length === 0 && !/tc39\.es\/ecma262\//.test(lecture), `links: ${anchors.size} anchors of ECMA-402 2026, not in its text: ${gone.join(', ') || 'none'}`);
    const named = [...lecture.matchAll(/<a href="https:\/\/tc39\.es\/ecma402\/2026\/#([\w.%-]+)">([0-9][0-9.]*)[ <]/g)].map((m) => [decodeURIComponent(m[1]), m[2]]);
    const wrongNum = named.filter(([id, k]) => num(id) !== k).map(([id, k]) => `${k}≠${num(id)} (${id})`);
    check(named.length === 93 && wrongNum.length === 0, `links: ${named.length} links whose text starts with a number, wrong: ${wrongNum.join(', ') || 'none'}`);
    const footer = lecture.slice(lecture.indexOf('<div class="sources">'));
    const mdnLinks = (lecture.match(/developer\.mozilla\.org/g) || []).length;
    check(['Intl.DisplayNames, Intl.DurationFormat, Intl.Segmenter и их методы', 'спецификация <a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>', 'Mozilla Contributors'].every((s) => footer.includes(s)) && mdnLinks === 23,
      `links: the footer names the MDN pages and ECMA-402 2026; MDN is linked 23 times — section 1 three times, 19 rows, the footer (${mdnLinks})`);
  }

  console.log(`\nchecks: ${checked}, ${bad ? `PROBLEMS ${bad}` : 'all match'}`);
  process.exit(bad ? 1 : 0);
})();
