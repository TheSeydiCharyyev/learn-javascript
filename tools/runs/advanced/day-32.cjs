// Course 3, day 32 (project day: «Карточки 2.0: файлы колоды» — the headers of BMP and WAV read on DataView, a pool of
// buffers under using, FormatError with cause, a passport in ru, en and tk), in Chrome. Four kinds of blocks in the
// lecture: an experiment (sections 4–8, 13, 14) runs as main.js — a classic script — on a clean page and its output must
// equal the result-box after it; a step check («// main.js — проверка шага», sections 9 and 10) runs as a module next to
// binary.js and format.js of the lecture and must equal its box; the files of the project — binary.js (section 9),
// format.js (10), index.html (11), main.js (12); the console check of section 12. The project runs as Live Server would,
// on http://127.0.0.1:5596/, each time in a fresh browser context (Russian, Ashgabat time).
// On the finished project: the page of the scheme of section 2, the console check of section 12, the scenario and the
// edge cases of section 15 step by step, what section 12 says (files parsed once, check lets other errors fly), the
// coverage the scenario and the edge cases give (possibilities 1–8 of section 2; the rare blocks they never run), the bug of section 13 and
// the three of section 14 on patched copies against their symptoms and the symptom table, the try-it, a language added
// by one line of WORDS. The experiments behind the text: the letters behind 20294 and 1413894985, what setFromBase64 writes
// and reads, cause through HasProperty, the listeners after move and the order of dispose, what Chrome knows of tk (all
// nine constructors), the plural categories, hertz, the depths and formats binary.js rejects. The Turkmen samples are
// compared with Node (full ICU, CLDR) run as a child process; the passport of tk is composed there from CLDR the way
// DurationFormat does it (ECMA-402 13.5.14: ListFormat of type "unit" in the style of the duration).
// The sources: ECMA-262 2026 (tools/.cache/ecma262-2026.html, links https://tc39.es/ecma262/2026/#…), the ECMA-262
// draft of 12.11.2026 for using and DisposableStack (tools/.cache/ecma262-draft-2026-11-12.html, links
// https://tc39.es/ecma262/#…), ECMA-402 2026 (tools/.cache/ecma402-2026.html, links https://tc39.es/ecma402/2026/#…) and
// the five MDN pages of the footer, read from tools/.cache/mdn-day-32 — one commit of mdn/content (04.12.2026, the hash
// is in its file COMMIT). To get the pages again:
// https://raw.githubusercontent.com/mdn/content/<COMMIT>/files/en-us/web/javascript/<path>/index.md
// Checked against them: every step and section number the lecture names, the anchors and the numbers of the links, the
// texts the lecture retells; the days it points to say what it says; the headings, the reference table, the self-check
// and the footer. Tables and schemes: U+00A0 of the output counts as a space; result-boxes are compared exactly.
// The notes (student.html): the map of the program is comments only and names what the files have; the table «Что читает
// курсор» is what Chrome reads, row by row, with its steps; the two «запомни» (cause and the quote of MDN; tk) and the
// console rest on the checks of the lecture; the symptoms are those of section 4 and of the symptom table; the checklist
// is what the project showed; homework 2 (a chunk «JUNK» of three bytes before «fmt ») and 3 run here; links and footer.
//   node tools/runs/advanced/day-32.cjs            every block: output; checks below
//   node tools/runs/advanced/day-32.cjs --quiet    only the checks
// Playwright comes from NODE_PATH, see the header of tools/check-day.sh.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const builtSite = require('../../lib/site.cjs');

const ROOT = path.join(__dirname, '../../..');
const DAY = path.join(ROOT, 'advanced/day-32');
const CACHE = path.join(ROOT, 'tools/.cache');
const SPEC = path.join(CACHE, 'ecma262-2026.html');
const DRAFT = path.join(CACHE, 'ecma262-draft-2026-11-12.html');
const INTL = path.join(CACHE, 'ecma402-2026.html');
const MDN_DIR = path.join(CACHE, 'mdn-day-32');
const ORIGIN = 'http://127.0.0.1:5596';
const MAIN = { timezoneId: 'Asia/Ashgabat', locale: 'ru-RU' };
const quiet = process.argv.includes('--quiet');

const LF = String.fromCharCode(10);
const NBSP = String.fromCharCode(160);
const CLASSIC = '<!doctype html><meta charset="utf-8"><title>run</title><script src="main.js"></script>';
const MODULE = '<!doctype html><meta charset="utf-8"><title>run</title><script type="module" src="main.js"></script>';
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
// an uncaught error as DevTools writes its first line: "Uncaught FormatError: …"
const uncaught = (d) => `${d.text} ${(d.exception?.description ?? '').split(LF)[0]}`.trim();

const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
// flat text; "R. [[Order]]" (a tag between) is written "R.[[Order]]"
const flat = (html) => textOf(html).replace(/\s+/g, ' ').replace(/ ([,.)»])/g, '$1').replace(/([(«]) /g, '$1').replace(/\. \[\[/g, '.[[');
// the own part of a clause: from its id to the first nested clause
const clause = (spec, id) => {
  const at = spec.indexOf(`id="${id}"`);
  if (at === -1) return '';
  const rest = spec.slice(at);
  const next = rest.slice(10).search(/<emu-(clause|annex)\b/);
  return next === -1 ? rest : rest.slice(0, next + 10);
};
const hasAll = (text, words) => words.every((w) => text.includes(w));
const nows = (s) => s.replace(/\s+/g, '');
const hasNows = (text, words) => words.every((w) => nows(text).includes(nows(w)));
const sp = (s) => s.split(NBSP).join(' ');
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
// one line of docs/coverage/*.csv: a title with a comma is in double quotes
const csvLine = (line) => [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"'));

// serve a folder of files on ORIGIN (index.html must be there)
const serve = (ctx, files) => ctx.route(`${ORIGIN}/**`, (route) => {
  const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1)) || 'index.html';
  if (!(name in files)) return route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
  return route.fulfill({ contentType: `${name.endsWith('.js') ? 'text/javascript' : 'text/html'}; charset=utf-8`, body: files[name] });
});
// a folder run once: console lines and uncaught errors in order, awaited up to the number of lines
async function runFolder(b, files, { lines = 0, ms = 15000, settle = 150 } = {}) {
  const ctx = await b.newContext(MAIN);
  await serve(ctx, files);
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const out = [];
  cdp.on('Runtime.consoleAPICalled', (e) => out.push(e.args.map(show).join(' ')));
  cdp.on('Runtime.exceptionThrown', (e) => out.push(uncaught(e.exceptionDetails)));
  await cdp.send('Runtime.enable');
  const t0 = Date.now();
  await p.goto(`${ORIGIN}/index.html`);
  while (out.length < lines && Date.now() - t0 < ms) await p.waitForTimeout(20);
  await p.waitForTimeout(settle);
  await ctx.close();
  return out;
}

// the experiments, run as main.js (a classic script); String.raw keeps their backslashes
// the letters behind the «channels» and the «rate» read from fixed offsets of kitap.wav
const X_RIFF = String.raw`const bytes = Uint8Array.fromBase64("UklGRgoFAgBXQVZFTElTVBEAAABJTkZPSVNGVAUAAABMYXZmAABmbXQgEAAAAAEAAQAiVgAARKwAAAIAEABkYXRhzAQCAA==");
const text = (at, n) => String.fromCharCode(...bytes.subarray(at, at + n));
const dv = new DataView(bytes.buffer);
console.log(text(20, 4), text(22, 2), text(24, 4), dv.getUint16(22, true) === text(22, 2).charCodeAt(0) + 256 * text(22, 2).charCodeAt(1), dv.getUint32(24, true) === [...text(24, 4)].reduce((s, c, i) => s + c.charCodeAt(0) * 256 ** i, 0));`;
// setFromBase64: what it writes into a bigger buffer, what read counts (spaces, a string longer than the buffer)
const X_SET = String.raw`const u = new Uint8Array(16);
const { read, written } = u.setFromBase64("Qk02EA4AAAAA");
const big = new Uint8Array(256);
const long = big.setFromBase64("A".repeat(400));
const s = " Qk02EA4AAAAAADYAAAAoAAAAgAIAAOABAAABABgA\n  AAAAAAAQDgAAAAAAAAAAAAAAAAAAAAAA ";
const spaced = new Uint8Array(256).setFromBase64(s);
console.log(read, written, u.length - written, u.subarray(written).every((x) => x === 0), "|", long.read, long.written, "|", spaced.read === s.length, spaced.written);`;
// cause: HasProperty — an inherited cause counts, a getter is read once; options must be an object
const X_CAUSE = String.raw`const inherited = new Error("x", Object.create({ cause: "из прототипа" }));
let reads = 0;
const viaGet = new Error("x", { get cause() { reads++; return "геттер"; } });
console.log(inherited.cause, Object.hasOwn(inherited, "cause"), viaGet.cause, reads, "cause" in new Error("x", "строка"));`;
// DisposableStack: the listeners live after move; dispose goes from the last to the first; a closed stack
const X_STACK = String.raw`const button = new EventTarget();
const log = [];
const fn = () => log.push("клик");
const stack = new DisposableStack();
button.addEventListener("click", fn);
stack.defer(() => { log.push("снят"); button.removeEventListener("click", fn); });
stack.defer(() => log.push("последний"));
const page = stack.move();
button.dispatchEvent(new Event("click"));
page.dispose();
button.dispatchEvent(new Event("click"));
const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name; } };
console.log(log.join(), run(() => stack.move()), run(() => stack.use({ [Symbol.dispose]() {} })), run(() => stack.dispose()));`;
// tk in Chrome: all nine constructors; the plural categories; hertz; the digits of ru; DurationFormat = ListFormat "unit"
const X_TK = String.raw`const names = ["Collator", "DateTimeFormat", "DisplayNames", "DurationFormat", "ListFormat", "NumberFormat", "PluralRules", "RelativeTimeFormat", "Segmenter"];
const opts = { DisplayNames: { type: "language" } };
console.log(names.filter((n) => new Intl[n]("tk", opts[n]).resolvedOptions().locale === "tk").join(), Intl.DurationFormat.supportedLocalesOf(["tk"]).length, navigator.language);
const cats = (l) => new Intl.PluralRules(l).resolvedOptions().pluralCategories;
console.log(cats("ru").length, cats("en").length, cats("tk").length, [...cats("ru")].sort().join(), [1, 2, 5, 1.5].map((n) => new Intl.PluralRules("ru").select(n)).join());
const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name; } };
const unit = (l, u, n) => new Intl.NumberFormat(l, { style: "unit", unit: u, unitDisplay: "long" }).format(n);
const same = ["ru", "en"].map((l) => new Intl.DurationFormat(l, { style: "long" }).format({ minutes: 1, seconds: 15 }) === new Intl.ListFormat(l, { type: "unit", style: "long" }).format([unit(l, "minute", 1), unit(l, "second", 15)]));
console.log(run(() => new Intl.NumberFormat("ru", { style: "unit", unit: "hertz" })), run(() => new Intl.NumberFormat("ru", { style: "unit", unit: "kilohertz" })), JSON.stringify(new Intl.NumberFormat("ru").format(8000.5)), same.join());`;
// an uncaught FormatError with a cause: what reaches the console
const X_UNCAUGHT = String.raw`class FormatError extends Error {
  constructor(file, message, options) { super(file + ": " + message, options); this.name = "FormatError"; this.file = file; }
}
const dv = new DataView(new ArrayBuffer(9));
try { dv.getInt32(18, true); } catch (e) { throw new FormatError("short.bmp", "файл обрывается внутри заголовка", { cause: e }); }`;
// the Turkmen passports composed from CLDR in Node: words of NumberFormat units and ListFormat, the duration as
// DurationFormat composes it (ECMA-402 13.5.14: ListFormat of type "unit", style "long"); "Hz" and "kanal" are the lecture's
const NODE_TK = String.raw`const infos = JSON.parse(process.env.INFOS);
const nf = (o) => new Intl.NumberFormat("tk", o);
const list = (items) => new Intl.ListFormat("tk").format(items);
const unit = (u, n, long) => nf({ style: "unit", unit: u, maximumFractionDigits: 1, ...(long ? { unitDisplay: "long" } : {}) }).format(n);
const passports = infos.map((i) => {
  if (i.kind === "bmp") { const mb = i.fileSize >= 1e6; return "surat: " + list([i.width + " × " + i.height, unit("bit", i.bits, true), unit(mb ? "megabyte" : "kilobyte", i.fileSize / (mb ? 1e6 : 1e3))]); }
  const m = Math.floor(i.seconds / 60), s = Math.round(i.seconds % 60);
  const duration = new Intl.ListFormat("tk", { type: "unit", style: "long" }).format([m && unit("minute", m, true), s && unit("second", s, true)].filter(Boolean));
  return "ses: " + list([nf({ maximumFractionDigits: 1 }).format(i.rate) + " Hz", i.channels + " kanal", unit("bit", i.bits, true), duration]);
});
let hz; try { nf({ style: "unit", unit: "hertz" }); hz = "ok"; } catch (e) { hz = e.name; }
console.log(JSON.stringify({ passports, version: process.version, icu: process.versions.icu, cldr: process.versions.cldr, durationFormat: typeof Intl.DurationFormat,
  list: list(["a", "b", "c"]), mb: unit("megabyte", 2.4), kb: unit("kilobyte", 921.7), bit: unit("bit", 24, true), minute: unit("minute", 1, true), second: unit("second", 15, true),
  unitLong: new Intl.ListFormat("tk", { type: "unit", style: "long" }).format(["1 minut", "15 sekunt"]), unitNarrow: new Intl.ListFormat("tk", { type: "unit", style: "narrow" }).format(["1 minut", "15 sekunt"]),
  digits: nf().format(8000.5), cats: new Intl.PluralRules("tk").resolvedOptions().pluralCategories, locale: nf().resolvedOptions().locale, hz }));`;

(async () => {
  const b = await chromium.launch({ headless: true, channel: 'chrome' });
  console.log(`chrome ${b.version()}`);
  let bad = 0, checked = 0;
  const check = (ok, text) => { checked++; if (!ok) bad++; if (!ok || !quiet) console.log(`${ok ? 'OK  ' : 'BAD '} ${text}`); };
  const same = (a, x) => JSON.stringify(a) === JSON.stringify(x);

  // the lecture: headings, blocks and boxes in page order, tables, the page as text
  const L = {};
  {
    const ctx = await b.newContext(MAIN);
    const src = await ctx.newPage();
    await src.goto(builtSite.urlOfFile(path.join(DAY, 'lecture.html')));
    Object.assign(L, await src.evaluate(() => ({
      items: [...document.querySelectorAll('h2, h3, pre.code, .result-box')].map((el) => {
        if (el.tagName === 'H2') return { kind: 'h2', section: Number((el.textContent.match(/^(\d+)\./) || [])[1] || 0), text: el.textContent, html: el.innerHTML };
        if (el.tagName === 'H3') return { kind: 'h3', text: el.textContent, html: el.innerHTML };
        if (el.matches('.result-box')) return { kind: 'box', lines: el.innerText.split('\n').map((s) => s.trim()).filter(Boolean) };
        return { kind: 'code', lang: el.classList.contains('js') ? 'js' : 'html', file: el.dataset.file || null, code: el.textContent, cheat: !!el.closest('.cheatsheet') };
      }),
      tables: [...document.querySelectorAll('table')].map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.cells].map((c) => c.innerText.trim()))),
      goals: [...document.querySelectorAll('.goals li')].map((li) => li.innerText.trim()),
      tryIt: document.querySelector('.try-it')?.innerText.replace(/\s+/g, ' ') ?? '',
      text: document.querySelector('.container').innerText,
    })));
    await src.goto(builtSite.urlOfFile(path.join(DAY, 'student.html')));
    L.notes = await src.evaluate(() => ({
      blocks: [...document.querySelectorAll('pre.code')].map((pre) => pre.textContent),
      tables: [...document.querySelectorAll('table')].map((t) => [...t.querySelectorAll('tr')].map((tr) => [...tr.cells].map((c) => c.innerText.trim()))),
      h1: document.querySelector('h1')?.textContent ?? '',
      h2: [...document.querySelectorAll('h2')].map((h) => ({ text: h.textContent, html: h.innerHTML })),
      text: document.querySelector('.container').innerText,
    }));
    await ctx.close();
  }
  // what the project showed, for the notes: the first passport, the scenario, the parses, the pool, the rejections
  const facts = { scenario: [] };
  let section = 0;
  for (const it of L.items) { if (it.kind === 'h2') section = it.section; else it.section = section; }
  const code = L.items.filter((x) => x.kind === 'code');
  const boxes = L.items.filter((x) => x.kind === 'box');
  const says = (...parts) => parts.every((p) => L.text.includes(p));
  const lectureHtml = builtSite.htmlOfFile(path.join(DAY, 'lecture.html'));
  const lectureFlat = flat(lectureHtml).replace(/ :/g, ':');
  // a table by the text of its first header cell: its body rows
  const table = (head) => (L.tables.find((t) => t[0]?.[0] === head) ?? [[]]).slice(1);
  const kind = (x) => {
    if (x.cheat) return 'cheat';
    if (x.file === 'index.html') return 'index';
    const first = x.code.split(LF)[0];
    if (first.startsWith('// binary.js — ')) return 'binary';
    if (first.startsWith('// format.js — ')) return 'format';
    if (first === '// main.js — файлы колоды') return 'main';
    if (first === '// main.js — проверка шага') return 'step';
    if (first.startsWith('console.log(document.querySelectorAll("#files li")')) return 'console';
    if (x.lang === 'js' && !/^import |\bimport\(/m.test(x.code)) return 'experiment';
    return null;
  };
  for (const x of code) x.role = kind(x);
  const count = (k) => code.filter((x) => x.role === k).length;
  check(code.every((x) => x.role) && count('experiment') === 9 && count('step') === 2 && count('binary') === 1 && count('format') === 1 && count('index') === 1 && count('main') === 1 && count('console') === 1 && count('cheat') === 1 && boxes.length === 11,
    `lecture: 9 experiments, 2 step checks, binary.js, format.js, index.html, main.js, the console check, the cheatsheet; 11 result-boxes ${JSON.stringify(code.map((x) => x.role))}`);
  const one = (k) => code.find((x) => x.role === k)?.code ?? '';
  const APP = { 'index.html': one('index'), 'binary.js': one('binary'), 'format.js': one('format'), 'main.js': one('main') };
  const patch = (files, name, from, to) => {
    check(files[name].includes(from), `patch ${name}: «${from.slice(0, 60)}» found`);
    return { ...files, [name]: files[name].split(from).join(to) };
  };

  // the result-boxes: the experiment or step check before each one
  let last = null, n = 0;
  const boxOf = {};
  for (const it of L.items) {
    if (it.kind === 'h2' || it.kind === 'h3') continue;
    if (it.kind === 'code') { last = it.role === 'experiment' || it.role === 'step' ? it : null; continue; }
    n++;
    const label = `lecture ${it.section}, box ${n}`;
    if (!last) { check(false, `${label}: no block before it`); continue; }
    const files = last.role === 'step' ? { 'index.html': MODULE, 'binary.js': APP['binary.js'], 'format.js': APP['format.js'], 'main.js': last.code } : { 'index.html': CLASSIC, 'main.js': last.code };
    const out = await runFolder(b, files, { lines: it.lines.length });
    if (!quiet) { console.log(`\n--- ${label}: ${last.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
    check(same(out, it.lines), `${label}${last.role === 'step' ? ' (step check, a module next to binary.js and format.js)' : ''}: result-box = output ${JSON.stringify(out)}`);
    (boxOf[it.section] ??= []).push({ code: last.code, lines: it.lines });
    last = null;
  }
  check(n === 11, `lecture: every result-box had a block before it (${n})`);
  const outputs = boxes.flatMap((x) => x.lines);
  {
    const out = await runFolder(b, { 'index.html': CLASSIC, 'main.js': one('cheat') });
    check(out.length === 0, `lecture (cheatsheet) runs without output or error ${JSON.stringify(out)}`);
  }

  // the experiments behind the text
  const exp = async (x, k = 1) => (await runFolder(b, { 'index.html': CLASSIC, 'main.js': x }, { lines: k, ms: 30000 }));
  {
    const [x = ''] = await exp(X_RIFF);
    check(x === 'INFO FO ISFT true true' && same(boxOf[4]?.[0]?.lines[0], '70 LIST 20294 1413894985') && says('По готовым смещениям вышли «каналы» 20294 и «частота» 1413894985 — это буквы «INFO» и «ISFT» внутри куска «LIST».')
      && lectureFlat.includes('байт 22 — внутри него, это буквы «FO» из «INFO».'),
    `limits, lecture 4, self-check 1: 20294 at byte 22 is «FO» of «INFO», 1413894985 at byte 24 is «ISFT» ${JSON.stringify(x)}`);
  }
  {
    const [x = ''] = await exp(X_SET);
    const [a, l, s] = x.split(' | ');
    check(a === '12 9 7 true' && says('Двенадцать знаков дали девять байтов, остальные семь байтов буфера — нули.'), `limits, lecture 5: twelve characters give nine bytes, the other seven bytes of the buffer stay zero ${JSON.stringify(a)}`);
    check(l === '340 255' && s === 'true 54', `limits, lecture 15: 400 «A» — read 340, written 255 (no more than the buffer); spaces and line breaks are read and counted ${JSON.stringify([l, s])}`);
  }
  {
    const [x = ''] = await exp(X_CAUSE);
    check(x === 'из прототипа true геттер 1 false' && says('свойство cause появляется, если в настройках оно есть (HasProperty, шаг 1), даже со значением undefined'),
      `limits, lecture 6: cause goes through HasProperty — an inherited cause counts, a getter is read once, a string is no options ${JSON.stringify(x)}`);
  }
  {
    const [x = ''] = await exp(X_STACK);
    check(x === 'клик,последний,снят ReferenceError ReferenceError ok' && says('владелец сменился, слушатели живы.', 'dispose (27.3.3.4) зовёт DisposeResources — от последнего к первому.', 'В закрытый стек ничего не положить — ReferenceError (шаг 3).'),
      `limits, lecture 8: after move the listener still works, dispose runs the last first, a closed stack refuses move and use, dispose again is fine ${JSON.stringify(x)}`);
  }
  let tkChrome = [];
  {
    tkChrome = await exp(X_TK, 3);
    const [l1 = '', l2 = '', l3 = ''] = tkChrome;
    check(l1 === 'PluralRules,Segmenter 0 ru-RU' && says('Дни 26–29 выяснили, что tk в Chrome знают не все:') && APP['format.js'].includes('// tk в Chrome знают только PluralRules и Segmenter (раздел 7)'),
      `limits, lecture 7, 10: of the nine constructors only PluralRules and Segmenter know tk; DurationFormat.supportedLocalesOf(["tk"]) is empty; the language of the browser is ru-RU ${JSON.stringify(l1)}`);
    const said = { две: 2, три: 3, четыре: 4 }[(L.text.match(/у ru категорий (\S+)/) || [])[1]];
    check(l2 === `${said} 2 2 few,many,one,other one,few,many,other` && says('у ru категорий четыре (other — для дробных: «1,5 канала»), у en и tk — две.') && APP['format.js'].includes('channel: { one: "канал", few: "канала", many: "каналов", other: "канала" }'),
      `lecture 10: the plural categories — ru ${said} (1.5 is other, «канала» in WORDS), en and tk two ${JSON.stringify(l2)}`);
    const [hz, khz, digits, df] = l3.split(' ');
    check(hz === 'RangeError' && khz === 'RangeError' && says('Герц среди единиц NumberFormat нет') && APP['format.js'].includes('hz: "Гц"') && APP['format.js'].includes('hz: "Hz"'),
      `limits, lecture 7: hertz and kilohertz are RangeErrors in NumberFormat, «Гц» and «Hz» are the lecture's own ${JSON.stringify(l3)}`);
    check(df === 'true,true', `limits, lecture 7, 10: DurationFormat "long" in ru and en = ListFormat of type "unit", style "long" over the units (ECMA-402 13.5.14) ${JSON.stringify(df)}`);
    tkChrome.digits = JSON.parse(digits ?? '""');
  }
  {
    // what reaches the console with an uncaught FormatError: its first line, and the cause on the object DevTools gets
    const ctx = await b.newContext(MAIN);
    await serve(ctx, { 'index.html': CLASSIC, 'main.js': X_UNCAUGHT });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const got = [];
    cdp.on('Runtime.exceptionThrown', (e) => got.push(e.exceptionDetails));
    await cdp.send('Runtime.enable');
    await p.goto(`${ORIGIN}/index.html`);
    await p.waitForTimeout(300);
    const d = got[0];
    const props = d?.exception?.objectId ? (await cdp.send('Runtime.getProperties', { objectId: d.exception.objectId, ownProperties: true })).result : [];
    const cause = props.find((x) => x.name === 'cause')?.value?.description?.split(LF)[0];
    await ctx.close();
    check(got.length === 1 && uncaught(d) === 'Uncaught FormatError: short.bmp: файл обрывается внутри заголовка' && cause === 'RangeError: Offset is outside the bounds of the DataView'
      && says('Цепочку «своя ошибка → причина» консоль Chrome показывает целиком.'),
    `lecture 6: an uncaught FormatError reaches the console with its cause on the object (how DevTools draws «Caused by» is not checked) ${JSON.stringify([d && uncaught(d), cause])}`);
  }
  // what binary.js rejects: six depths of colour, PCM only, data before fmt (headers made here)
  {
    const hdr = (parts) => Buffer.concat(parts).toString('base64');
    const u16 = (v) => { const x = Buffer.alloc(2); x.writeUInt16LE(v); return x; };
    const u32 = (v) => { const x = Buffer.alloc(4); x.writeUInt32LE(v); return x; };
    const s = (t) => Buffer.from(t, 'latin1');
    const bmp = (bits) => hdr([s('BM'), u32(54), u32(0), u32(54), u32(40), u32(2), u32(2), u16(1), u16(bits), Buffer.alloc(24)]);
    const fmt = (format) => [s('fmt '), u32(16), u16(format), u16(1), u32(8000), u32(32000), u16(4), u16(32)];
    const wav = (...chunks) => hdr([s('RIFF'), u32(100), s('WAVE'), ...chunks.flat()]);
    const cases = { 'a.bmp': bmp(12), 'b.bmp': bmp(32), 'float.wav': wav(fmt(3), [s('data'), u32(8)]), 'early.wav': wav([s('data'), u32(8)], fmt(1)) };
    const main = `import { parse, createPool } from "./binary.js";
const pool = createPool(256, 1);
for (const [file, base64] of Object.entries(${JSON.stringify(cases)})) {
  try { const i = parse(file, base64, pool); console.log(file, i.kind, i.bits); } catch (e) { console.log(e.name + ": " + e.message); }
}`;
    const out = await runFolder(b, { 'index.html': MODULE, 'binary.js': APP['binary.js'], 'main.js': main }, { lines: 4 });
    facts.rejects = out;
    check(same(out, ['FormatError: a.bmp: глубина цвета 12 бит', 'b.bmp bmp 32', 'FormatError: float.wav: формат 3 — не PCM', 'FormatError: early.wav: кусок data раньше fmt'])
      && says('Слабое место — разбор знает только PCM и шесть глубин цвета; всё остальное — своя ошибка, а не тихая чепуха.'),
    `limits, lecture 16: binary.js rejects a depth of 12 bits, a float WAV and data before fmt with its own error ${JSON.stringify(out)}`);
  }

  // the Turkmen samples: Node with full ICU (CLDR), the passports of tk composed from CLDR as DurationFormat would
  let N = {};
  {
    const ctx = await b.newContext(MAIN);
    await serve(ctx, APP);
    const p = await ctx.newPage();
    await p.goto(`${ORIGIN}/index.html`);
    await p.waitForTimeout(400);
    const infos = await p.evaluate(() => deck.infos.map(([, i]) => i));
    await p.selectOption('#lang', 'tk');
    const tk = await p.evaluate(() => [...document.querySelectorAll('#files li')].map((li) => li.textContent.split(' — ').slice(1).join(' — ')));
    await ctx.close();
    N = JSON.parse(execFileSync(process.execPath, ['-e', NODE_TK], { encoding: 'utf8', env: { ...process.env, INFOS: JSON.stringify(infos) } }));
    if (!quiet) { console.log('\n--- Node:', N.version, 'ICU', N.icu, 'CLDR', N.cldr); for (const [i, x] of N.passports.entries()) console.log(`    > ${x}${x === tk[i] ? '' : `   ≠ app: ${tk[i]}`}`); }
    check(N.version.startsWith('v22.') && N.list === 'a, b we c' && N.mb === '2,4 MB' && N.kb === '921,7 kB' && N.bit === '24 bit' && N.minute === '1 minut' && N.second === '15 sekunt' && N.hz === 'RangeError'
      && same(N.cats, ['one', 'other']) && N.locale === 'tk' && says('«a, b we c», «2,4 MB»'),
    `Node ${N.version} (ICU ${N.icu}, CLDR ${N.cldr}): «a, b we c», «2,4 MB», «921,7 kB», «24 bit», «1 minut», «15 sekunt», plural one and other; no hertz there either`);
    check(N.durationFormat === 'undefined' && N.unitLong === '1 minut, 15 sekunt' && N.unitNarrow === '1 minut 15 sekunt'
      && says('по образцам CLDR, которые знает Node 22 с полной ICU: «1 minut, 15 sekunt», «a, b we c», «2,4 MB». DurationFormat в Node 22 нет: слова — у единиц minute и second, склейка — у ListFormat с type: "unit".')
      && APP['format.js'].includes('.filter(Boolean).join(", ") || "0 sekunt"'),
    `lecture 7, 10: no DurationFormat in Node ${N.version} (${N.durationFormat}); its words are those of the units, the join that of ListFormat "unit" "long" ${JSON.stringify(N.unitLong)} (narrow ${JSON.stringify(N.unitNarrow)}) — format.js joins with ", "`);
    check(N.digits === tkChrome.digits && N.digits === `8${NBSP}000,5` && says('Числа у tk пишутся с тем же пробелом и запятой, что у ru, поэтому цифры можно взять у NumberFormat("ru").'),
      `lecture 7: the digits of tk in Node = those of ru in Chrome, U+00A0 and a comma ${JSON.stringify([N.digits, tkChrome.digits])}`);
    check(same(tk, N.passports), `lecture 7, 10: the six passports of tk = CLDR composed in Node (DurationFormat style "long" → ListFormat "unit" "long"): differ ${JSON.stringify(tk.filter((x, i) => x !== N.passports[i]))}`);
  }

  // the project: an open page; out collects the console as DevTools shows it
  const openApp = async (files, { coverage = false } = {}) => {
    const ctx = await b.newContext(MAIN);
    await serve(ctx, files);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    const out = [];
    cdp.on('Runtime.consoleAPICalled', (e) => out.push(e.args.map(show).join(' ')));
    cdp.on('Runtime.exceptionThrown', (e) => out.push(uncaught(e.exceptionDetails)));
    await cdp.send('Runtime.enable');
    if (coverage) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true }); }
    await p.goto(`${ORIGIN}/index.html`);
    await p.waitForTimeout(400);
    return { p, cdp, out, close: () => ctx.close() };
  };
  const settle = (p) => p.waitForTimeout(80);
  const lis = (p) => p.evaluate(() => [...document.querySelectorAll('#files li')].map((li) => li.textContent));
  const result = (p) => p.textContent('#result');
  const own = async (p, s) => { await p.fill('#own', s); await p.click('#check'); await settle(p); return result(p); };
  const lang = async (p, l) => { await p.selectOption('#lang', l); await settle(p); };
  const console_ = async (page, c) => { const from = page.out.length; await page.p.evaluate((x) => (0, eval)(x), c); await settle(page.p); return page.out.slice(from); };
  const DECK = Object.fromEntries([...APP['main.js'].matchAll(/^ {2}"([\w.]+)": "([^"]+)",$/gm)].map((m) => [m[1], m[2]]));
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAoAAAAHgCAIAAAA=';

  // the page of the scheme of section 2; the table «Что должна уметь программа»
  const svg = (name) => fs.readFileSync(path.join(DAY, name), 'utf8');
  const svgTexts = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  const ariaLabel = (s) => (s.match(/aria-label="([^"]*)"/) || [])[1] ?? '';
  let FIRST = [];
  {
    const pg = await openApp(APP);
    FIRST = await lis(pg.p);
    const page = await pg.p.evaluate(() => ({ h1: document.querySelector('h1').textContent, label: document.querySelector('label').firstChild.textContent.trim(), options: [...document.querySelectorAll('#lang option')].map((o) => o.textContent), placeholder: document.querySelector('#own').placeholder, button: document.querySelector('#check').textContent, free: deck.pool.free }));
    const t = svgTexts(svg('scheme-spec.svg'));
    check(pg.out.length === 0 && FIRST.length === 6 && same(t, [page.h1, page.label, `${page.options[0]} ▾`, ...FIRST.map((x) => `• ${sp(x)}`), page.placeholder, page.button]) && same(page.options, ['ru', 'en', 'tk']) && page.free === 2
      && hasAll(ariaLabel(svg('scheme-spec.svg')), ['заголовок «Карточки 2.0: файлы колоды»', 'список языков ru, en, tk', 'kitap.bmp — картинка 640 на 480, 24 бита и 921,7 кБ', 'кнопка «Разобрать»']),
    `scheme 1 (section 2): the page after loading — the heading, the list ru/en/tk, the six passports as the app prints them, the field and the button; no console output ${JSON.stringify(pg.out)}`);
    const spec = table('№');
    check(spec.length === 8 && spec[0][2] === 'при загрузке — шесть строк' && FIRST.length === 6 && sp(FIRST[0]).startsWith(spec[1][2].replace('kitap.bmp — ', 'kitap.bmp — картинка: '))
      && sp(FIRST[3]).startsWith(spec[2][2].replace('suw.wav — ', 'suw.wav — звук: ')) && spec[3][2] === 'список «ru / en / tk»' && spec[4][2] === 'поле и кнопка «Разобрать»',
    `section 2: rows 1–5 of the table — six passports, kitap.bmp 640 × 480 and 24 bits, suw.wav 44 100 Hz and 2 channels, the list, the field and the button ${JSON.stringify(spec.map((r) => r[2]))}`);
    // section 12: the console check, then dispose
    const blk = one('console').split(LF);
    const out = await console_(pg, blk[0]);
    check(same(out, [blk[1].replace(/^\/\/ /, '')]), `section 12: ${blk[0].slice(0, 50)}… = ${JSON.stringify(out)}`);
    await console_(pg, blk[2]);
    await lang(pg.p, 'en');
    const after = await lis(pg.p);
    const res = await own(pg.p, DECK['suw.bmp']);
    facts.disposed = same(after, FIRST) && res === '';
    check(blk[2] === 'deck.page.dispose();' && same(after, FIRST) && res === '' && blk[3] === '// список «ru / en / tk» больше ничего не меняет, «Разобрать» молчит', `section 12: after deck.page.dispose() the list changes nothing and «Разобрать» is silent ${JSON.stringify([after[0], res])}`);
    await pg.close();
  }
  // section 12: the files are parsed once; check lets an error of the program fly
  {
    const A = patch(APP, 'binary.js', 'export function parse(file, base64, pool) {', `export function parse(file, base64, pool) {${LF}  globalThis.parses = (globalThis.parses ?? 0) + 1;`);
    const pg = await openApp(A);
    const n0 = await pg.p.evaluate(() => globalThis.parses);
    await lang(pg.p, 'en'); await lang(pg.p, 'tk');
    const n1 = await pg.p.evaluate(() => globalThis.parses);
    const changed = (await lis(pg.p))[0];
    facts.parses = [n0, n1];
    check(n0 === 6 && n1 === 6 && changed === 'kitap.bmp — surat: 640 × 480, 24 bit we 921,7 kB' && says('Файлы разобраны один раз при загрузке: смена языка только перепечатывает числа.'),
      `section 12: six parses at loading, none when the language changes — the numbers are printed again (${n0}, ${n1})`);
    await pg.p.evaluate(() => { const s = document.querySelector('#lang'); s.add(new Option('xx')); s.value = 'xx'; });
    const from = pg.out.length;
    const res = await own(pg.p, DECK['kitap.bmp']);
    check(res === '' && same(pg.out.slice(from), ["Uncaught TypeError: Cannot read properties of undefined (reading 'picture')"]) && says('check ловит только свою FormatError, остальное пусть летит дальше — это ошибка программы, а не файла.'),
      `section 12: an error of the program (a language without WORDS) is not caught by check — it flies to the console ${JSON.stringify(pg.out.slice(from))}`);
    await pg.close();
  }

  // the scenario of section 15 on one page
  const both = L.tables.filter((t) => t[0]?.[0] === 'Что сделали');
  const scenario = both[0]?.slice(1) ?? [];
  const edges = both[1]?.slice(1) ?? [];
  {
    const pg = await openApp(APP);
    const p = pg.p;
    const steps = [
      async () => (await lis(p))[0],
      async () => { await lang(p, 'en'); return (await lis(p))[3]; },
      async () => { await lang(p, 'tk'); return (await lis(p))[5]; },
      async () => own(p, 'Qk02EA4AAAAA'),
      async () => own(p, PNG),
      async () => own(p, 'UklGR!!'),
      async () => { await console_(pg, 'deck.page.dispose()'); await lang(p, 'ru'); const now = await lis(p); return now.every((x) => x.includes(' — surat: ') || x.includes(' — ses: ')) ? 'паспорта остаются туркменскими' : `другие: ${now[0]}`; },
    ];
    check(scenario.length === steps.length, `scenario: ${scenario.length} rows, ${steps.length} steps`);
    for (const [i, [did, want]] of scenario.entries()) {
      const got = await steps[i]();
      facts.scenario.push(got);
      check(sp(got ?? '') === sp(want), `scenario ${i + 1} «${did}»: ${got}`);
    }
    facts.quiet = pg.out.length === 0;
    check(pg.out.length === 0 && scenario[3]?.[0] === 'в поле «Qk02EA4AAAAA», «Разобрать»' && scenario[4]?.[0] === 'в поле base64 картинки PNG дня 21' && DECK['kitap.bmp'].startsWith('Qk02EA4AAAAA'),
      `scenario: no console output ${JSON.stringify(pg.out)}; «Qk02EA4AAAAA» is the start of kitap.bmp`);
    await pg.close();
  }
  // the edge cases: in the console of an open page
  const SPACED = ` ${DECK['kitap.bmp'].slice(0, 40)}${LF}  ${DECK['kitap.bmp'].slice(40)} `;
  const edgeCode = [
    `document.querySelector("#own").value = ${JSON.stringify(SPACED)}; document.querySelector("#check").click();`,
    'document.querySelector("#own").value = "A".repeat(400); document.querySelector("#check").click();',
    'console.log(deck.pool.free);',
  ];
  const runEdges = async (pg) => {
    const got = [];
    await console_(pg, edgeCode[0]); got.push(await result(pg.p));
    await console_(pg, edgeCode[1]); got.push(await result(pg.p));
    got.push((await console_(pg, edgeCode[2])).join(' '));
    return got;
  };
  {
    const pg = await openApp(APP);
    for (const s of ['Qk02EA4AAAAA', PNG, 'UklGR!!']) await own(pg.p, s);
    const got = await runEdges(pg);
    facts.free = got[2];
    check(edges.length === 3, `edge cases: ${edges.length} rows`);
    check(edges[0]?.[0] === 'строка с пробелами и переводами строк' && edges[0]?.[1] === 'разобрана' && got[0] === 'картинка: 640 × 480, 24 бита и 921,7 кБ' && edges[0]?.[2] === 'FromBase64 пропускает пробелы, read их считает',
      `edge «${edges[0]?.[0]}»: ${got[0]}`);
    check(edges[1]?.[1] === '«заголовок длиннее 256 байт»' && got[1] === 'свой файл: заголовок длиннее 256 байт' && edges[1]?.[2] === 'setFromBase64 пишет не больше длины буфера', `edge «${edges[1]?.[0]}»: ${got[1]}`);
    check(edges[2]?.[0] === 'deck.pool.free после всех разборов' && edges[2]?.[1] === got[2] && got[2] === '2' && edges[2]?.[2] === 'using вернул буферы и после ошибок', `edge «${edges[2]?.[0]}»: ${got[2]} after three bad strings and two edge cases`);
    await pg.close();
  }
  // section 15: the scenario goes through possibilities 1–7 of section 2, the edge cases through the eighth; the blocks
  // they never run (coverage of Chrome) are the rejections of section 16 and the rare branches — named here
  {
    const pg = await openApp(APP, { coverage: true });
    const p = pg.p;
    await lang(p, 'en'); await lang(p, 'tk');
    for (const s of ['Qk02EA4AAAAA', PNG, 'UklGR!!']) await own(p, s);
    await runEdges(pg);
    await console_(pg, 'deck.page.dispose()'); await lang(p, 'ru');
    const { result: cov } = await pg.cdp.send('Profiler.takePreciseCoverage');
    const never = [];
    for (const s of cov) {
      const name = s.url.split('/').pop();
      if (!['binary.js', 'format.js', 'main.js'].includes(name)) continue;
      for (const f of s.functions) for (const r of f.ranges) if (r.count === 0) never.push(`${name}: ${APP[name].slice(r.startOffset, r.endOffset).replace(/\s+/g, ' ').trim()}`);
    }
    await pg.close();
    if (!quiet) { console.log('\n--- coverage of the scenario and the edge cases: blocks never run'); for (const x of never) console.log(`    > ${x}`); }
    const rare = ['binary.js: ?? new Uint8Array(size)', 'binary.js: throw new FormatError(file, `глубина цвета ${bits} бит`);', 'binary.js: throw new FormatError(file, `формат ${fmt.format} — не PCM`);',
      'binary.js: throw new FormatError(file, "кусок data раньше fmt");', 'format.js: : items.join("")', 'format.js: || "0 sekunt"', 'main.js: throw e;'];
    const spec2 = table('№');
    check(same(never.sort(), rare.sort()) && says('Сценарий, который проходит возможности 1–7 раздела 2 (восьмая — в крайних случаях):') && !says('каждая ветка')
      && spec2[5]?.[2] === 'PNG — «ни BMP, ни WAV»' && spec2[6]?.[2] === 'в cause — RangeError' && spec2[7]?.[2] === 'буфер обнулён и вернулся в пул' && scenario[4]?.[1]?.endsWith('ни BMP, ни WAV') && scenario[3]?.[1]?.endsWith('(RangeError)') && edges[2]?.[0] === 'deck.pool.free после всех разборов',
    `section 15: the scenario covers possibilities 1–7 of section 2 (PNG — row 5, the cause RangeError — row 4), the edge cases the eighth; never run — ${never.length} rare blocks: ${never.map((x) => x.split(': ').slice(1).join(': ').slice(0, 30)).join(' | ')}`);
  }

  // section 13: the cursor without the second argument — the methods the text names, then all three
  const read = { u16: 'dv.getUint16(at, true)', u32: 'dv.getUint32(at, true)', i32: 'dv.getInt32(at, true)' };
  const bugText = L.text.slice(L.text.indexOf('13. Разбор'), L.text.indexOf('Шаг 1. Что не так?'));
  const named = [...new Set(bugText.match(/\b(u16|u32|i32)\b/g) ?? [])];
  const noTrue = (files, names) => names.reduce((f, m) => patch(f, 'binary.js', read[m], read[m].replace(', true', '')), files);
  {
    const pg = await openApp(noTrue(APP, named));
    const v = [await lis(pg.p), pg.out];
    await pg.close();
    check(v[0].length === 0 && same(v[1], ['Uncaught FormatError: kitap.bmp: глубина цвета 6144 бит']) && says('Страница пустая, в консоли — «Uncaught FormatError: kitap.bmp: глубина цвета 6144 бит».'),
      `section 13, step 1: without the second argument in ${named.join(' and ')} (as the text says) — ${JSON.stringify(v[1])}, ${v[0].length} passports`);
    const pg2 = await openApp(noTrue(APP, ['u16', 'u32', 'i32']));
    const w = [await lis(pg2.p), pg2.out];
    await pg2.close();
    check(w[0].length === 0 && same(w[1], ['Uncaught FormatError: kitap.bmp: глубина цвета 6144 бит']) && same(boxOf[13]?.[0]?.lines, ['-2147352576 -536805376 6144 | 640 480 24', '-2147352576 -2147352576 -2147352576 640 640 640'])
      && says('Во все чтения курсора — true: BMP и WAV пишут числа little-endian.'),
    `section 13: without true in all three reads (u16, u32, i32) — the page is empty, ${JSON.stringify(w[1])}; the width of the box −2147352576`);
  }
  // section 14: a DataView without byteOffset and byteLength; the height as u32; a subarray in the result
  const symptoms = table('Симптом');
  {
    const A = patch(APP, 'binary.js', 'new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)', 'new DataView(bytes.buffer)');
    const pg = await openApp(A);
    const loaded = (await lis(pg.p)).length;
    const bmp = await own(pg.p, 'Qk02EA4AAAAA');
    const wav = await own(pg.p, DECK['kitap.wav'].slice(0, 16));
    await pg.close();
    check(loaded === 6 && boxOf[14]?.[0]?.lines[0] === '9 256 9 | 0 RangeError' && bmp === 'свой файл: глубина цвета 0 бит' && says('Чтение за концом файла попадает в нули пула, и обрыв выглядит не обрывом, а «глубиной цвета 0 бит».')
      && symptoms[1]?.[0] === 'обрыв BMP даёт «глубина цвета 0 бит»' && wav === 'свой файл: файл обрывается внутри заголовка (RangeError)',
    `section 14, bug 1: without byteOffset and byteLength the truncated kitap.bmp gives «${bmp}» — the zeros of the pool reach the check of the depth; a truncated WAV still runs into the end of the buffer — «${wav}»`);
  }
  {
    const A = patch(APP, 'binary.js', 'const width = r.i32(), height = r.i32();', 'const width = r.i32(), height = r.u32();');
    const pg = await openApp(A);
    const v = await lis(pg.p);
    const info = await pg.p.evaluate(() => deck.infos.find(([f]) => f === 'suw.bmp')[1]);
    await pg.close();
    check(v[2] === 'suw.bmp — картинка: 320 × 4294967056, 32 бита и 307,3 кБ' && info.topDown === false && same(boxOf[14]?.[1]?.lines, ['4294967056 -240 4294967056']) && symptoms[2]?.[0] === 'высота 4294967056' && symptoms[2]?.[2] === 'parseBmp',
      `section 14, bug 2: the height as u32 — ${JSON.stringify(v[2])}, topDown ${info.topDown}`);
  }
  {
    const A = patch(APP, 'binary.js', '    if (r.text(2) === "BM") return parseBmp(r, file);', '    if (r.text(2) === "BM") return { ...parseBmp(r, file), sign: lease.bytes.subarray(0, 2) };');
    const main = `import { parse, createPool } from "./binary.js";
const pool = createPool(256, 2);
const a = parse("kitap.bmp", ${JSON.stringify(DECK['kitap.bmp'])}, pool);
const first = a.sign.join();
parse("suw.wav", ${JSON.stringify(DECK['suw.wav'])}, pool);
{
  using next = pool.lease();
  next.bytes.setFromBase64(${JSON.stringify(DECK['suw.wav'])});
  console.log(first, a.sign.join(), String.fromCharCode(...a.sign));
}`;
    const out = await runFolder(b, { 'index.html': MODULE, 'binary.js': A['binary.js'], 'main.js': main }, { lines: 1 });
    check(same(out, ['0,0 82,73 RI']) && same(boxOf[14]?.[2]?.lines, ['BM 0,0 "\\u0000\\u0000"']) && symptoms[3]?.[0] === 'подпись — нули, у следующего файла — чужие байты' && symptoms[3]?.[2] === 'что возвращает parse',
      `section 14, bug 3: a subarray in the result of parse — zeros after parse, the bytes of the next file while it is leased ${JSON.stringify(out)}`);
    check(symptoms.length === 4 && symptoms[0]?.[0] === 'ширина −2147352576, «глубина цвета 6144 бит»' && symptoms[0]?.[2] === 'курсор' && symptoms[1]?.[2] === 'первая строка reader',
      `section 14: the symptom table — four rows, each checked on its patched copy above ${JSON.stringify(symptoms.map((r) => r[0]))}`);
  }

  // the try-it: topDown needs no line of binary.js; console.log(pool.free) in parse
  {
    const A = patch(APP, 'format.js', '`${info.width} × ${info.height}`', '`${info.width} × ${info.height}${info.topDown ? " (сверху вниз)" : ""}`');
    const pg = await openApp(A);
    const v = await lis(pg.p);
    await pg.close();
    check(v[2] === 'suw.bmp — картинка: 320 × 240 (сверху вниз), 32 бита и 307,3 кБ' && !v[0].includes('сверху') && A['binary.js'] === APP['binary.js'] && L.tryIt.includes('info.topDown уже есть. Сколько строк пришлось поменять в binary.js?'),
      `try-it 1: the direction of rows is a change of format.js only — binary.js already returns topDown ${JSON.stringify(v[2])}`);
    const B = patch(APP, 'binary.js', `  const r = reader(lease.bytes.subarray(0, written));${LF}`, `  const r = reader(lease.bytes.subarray(0, written));${LF}  console.log(pool.free);${LF}`);
    const pg2 = await openApp(B);
    const free = await pg2.p.evaluate(() => deck.pool.free);
    const out = pg2.out;
    await pg2.close();
    check(same(out, Array(6).fill('1')) && free === 2 && L.tryIt.includes('Положите в parse перед return строку console.log(pool.free).'), `try-it 2: during parse one buffer of two is free, after it both ${JSON.stringify(out)} → ${free}`);
  }
  // section 10: a language Chrome knows is one line of WORDS (and an option of the list)
  {
    const A = patch(patch(APP, 'format.js', '  tk: { picture: "surat"', `  de: { picture: "Bild", sound: "Ton", hz: "Hz", channel: { one: "Kanal", other: "Kanäle" } },${LF}  tk: { picture: "surat"`), 'index.html', '<option>tk</option>', '<option>tk</option><option>de</option>');
    const pg = await openApp(A);
    await lang(pg.p, 'de');
    const v = await lis(pg.p);
    const locales = await pg.p.evaluate(() => ['ListFormat', 'NumberFormat', 'DurationFormat', 'PluralRules'].map((n) => new Intl[n]('de').resolvedOptions().locale).join());
    await pg.close();
    check(pg.out.length === 0 && v.length === 6 && v.every((x) => / — (Bild|Ton): /.test(x)) && v[5].endsWith('1 Minute, 15 Sekunden') && locales === 'de,de,de,de' && A['format.js'].split(LF).length === APP['format.js'].split(LF).length + 1
      && says('Язык, который Chrome знает, добавляется одной строкой в WORDS.'),
    `section 10: «de» — one line of WORDS gives six passports in German ${JSON.stringify(v[5])}`);
  }

  // the files of the project: the pieces of sections 5, 6 and 8 are those of binary.js and main.js; the deck
  {
    // without comments, export, line breaks and trailing commas
    const norm = (s) => s.replace(/\/\/[^\n]*/g, '').replace(/^export /gm, '').replace(/,(\s*[}\]])/g, '$1').replace(/\s+/g, ' ').trim();
    const fn = (src, start, end) => { const a = src.indexOf(start); return a === -1 ? '' : src.slice(a, src.indexOf(end, a) + end.length); };
    const ex = (sec) => code.find((x) => x.role === 'experiment' && x.section === sec)?.code ?? '';
    check(norm(fn(APP['binary.js'], 'export function createPool', '\n}\n')) === norm(fn(ex(5), 'function createPool', '\n}\n')) && norm(fn(APP['binary.js'], 'export class FormatError', '\n}\n')) === norm(fn(ex(6), 'class FormatError', '\n}\n'))
      && norm(fn(APP['main.js'], 'function listen(', '\n}\n')) === norm(fn(ex(8), 'function listen(', '\n}\n')) && says('Пул и курсор — из разделов 5 и 4, ошибка — из раздела 6.'),
    'section 9, 12: createPool and FormatError of binary.js are those of sections 5 and 6, listen of main.js that of section 8');
    const step9 = code.filter((x) => x.role === 'step')[0]?.code ?? '', step10 = code.filter((x) => x.role === 'step')[1]?.code ?? '';
    check(Object.keys(DECK).join() === 'kitap.bmp,kitap.wav,suw.bmp,suw.wav,mugallym.bmp,mugallym.wav' && ['kitap.bmp', 'suw.bmp', 'kitap.wav'].every((f) => step9.includes(`"${f}": "${DECK[f]}"`))
      && step9.includes(`"photo.png": "${PNG}"`) && step10.includes(DECK['kitap.bmp']) && step10.includes(DECK['mugallym.wav']) && ex(4).includes(DECK['kitap.wav']) && ex(13).includes(DECK['kitap.bmp']) && ex(14).includes('"Qk02EA4AAAAA"')
      && code.filter((x) => x.role === 'experiment' && x.section === 14)[1]?.code.includes(DECK['suw.bmp']),
    'the deck: six files; the step checks and the experiments use the same strings (PNG — that of day 21)');
    const steps = APP['binary.js'];
    check(hasAll(steps, ['(23.3.2.1)', '(25.3)', 'InstallErrorCause (20.5.8.1)', '(раздел 5)', '(день 21, раздел 11)', '(раздел 4)', 'SyntaxError из FromBase64 (23.3.3.7)', 'RangeError (25.3.1.5, шаг 11)', 'bytes.fill(0)', 'using lease = pool.lease()'])
      && hasAll(APP['format.js'], ['(день 30)', '(раздел 7)']) && hasAll(APP['main.js'], ['(раздел 8)', '(курс 2, день 30)']) && says('У каждого необычного места — номер раздела или шаг:'),
    'section 9: the comments of binary.js, format.js and main.js name their sections and steps');
  }

  // the schemes: the words of the main scheme stand in the code
  {
    const t = svgTexts(svg('scheme-idea.svg'));
    check(same(t, ['строка base64', 'kitap.bmp', 'using lease', 'буфер из пула', 'курсор', 'DataView, true', 'parseBmp / parseWav', 'объект из чисел', 'describe(info, lang)', 'ru · en · tk', 'Symbol.dispose: fill(0), назад в пул', 'и после return, и после throw',
      'Наружу из parse выходят только числа и строки: подмассив буфера после блока — нули.'])
      && hasAll(APP['binary.js'], ['using lease = pool.lease()', 'function parseBmp(r, file)', 'function parseWav(r, file)', 'dv.getUint16(at, true)', 'bytes.fill(0);', 'free.push(bytes);']) && APP['format.js'].includes('export function describe(info, lang)')
      && same(boxOf[5]?.[0]?.lines, ['12 9 66,77,54,16,14,0,0,0,0 0', '0,0,0,0,0,0,0,0,0 1', 'сбой разбора 1']) && same(boxOf[14]?.[2]?.lines, ['BM 0,0 "\\u0000\\u0000"'])
      && hasAll(ariaLabel(svg('scheme-idea.svg')), ['взятый из пула через using', 'курсор на DataView читает числа little-endian', 'describe печатает его на ru, en или tk', 'буфер обнуляется и возвращается в пул']),
    'scheme 2: base64 → lease → cursor → numbers → describe; the words are those of binary.js and format.js, the return of the buffer — the boxes of sections 5 and 14');
  }
  // the notes, in Chrome: the table «Что читает курсор» row by row; homework 2 — a chunk «JUNK» of three bytes before «fmt »
  {
    const X_CURSOR = `const kb = Uint8Array.fromBase64(${JSON.stringify(DECK['kitap.bmp'])}), kw = Uint8Array.fromBase64(${JSON.stringify(DECK['kitap.wav'])}), sb = Uint8Array.fromBase64(${JSON.stringify(DECK['suw.bmp'])});
const v = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const run = (f) => { try { return String(f()); } catch (e) { return e.name; } };
const lease = new Uint8Array(256);
const bytes = lease.subarray(0, lease.setFromBase64("Qk02EA4AAAAA").written);
const r = new Uint8Array(16).setFromBase64("Qk02EA4AAAAA");
console.log([v(kw).getUint16(22, true), v(kb).getInt32(18), v(kb).getInt32(18, "false"), v(sb).getUint32(22, true), run(() => v(bytes).getInt32(18, true)), run(() => new DataView(bytes.buffer).getInt32(18, true)), "read " + r.read + ", written " + r.written].join(" | "));`;
    const [x = ''] = await exp(X_CURSOR);
    facts.cursor = x.split(' | ');
    const JUNK = `import { parse, createPool } from "./binary.js";
import { describe } from "./format.js";
const pool = createPool(256, 1);
const suw = Uint8Array.fromBase64(${JSON.stringify(DECK['suw.wav'])});
const junk = new Uint8Array([..."JUNK"].map((c) => c.charCodeAt(0)).concat([3, 0, 0, 0, 97, 98, 99, 0]));
const out = new Uint8Array(suw.length + junk.length);
out.set(suw.subarray(0, 12)); out.set(junk, 12); out.set(suw.subarray(12), 12 + junk.length);
const at = (b) => String.fromCharCode(...b).indexOf("fmt ");
console.log(at(out) - at(suw), describe(parse("junk.wav", out.toBase64(), pool), "ru") === describe(parse("suw.wav", suw.toBase64(), pool), "ru"), describe(parse("junk.wav", out.toBase64(), pool), "ru"));`;
    facts.junk = (await runFolder(b, { 'index.html': MODULE, 'binary.js': APP['binary.js'], 'format.js': APP['format.js'], 'main.js': JUNK }, { lines: 1 }))[0] ?? '';
  }
  await b.close();

  // the specifications and MDN
  const spec = fs.readFileSync(SPEC, 'utf8'), draft = fs.readFileSync(DRAFT, 'utf8'), intl = fs.readFileSync(INTL, 'utf8');
  const num = (s, id) => { const m = clause(s, id).match(/<span class="secnum">([^<]+)/); return m ? m[1].trim() : undefined; };
  const steps = [
    [spec, 'sec-uint8array.prototype.setfrombase64', 'Let result be FromBase64 (string, alphabet, lastChunkHandling, byteLength)', '14'],
    [spec, 'sec-uint8array.prototype.setfrombase64', 'Let resultObject be OrdinaryObjectCreate', '21'],
    [spec, 'sec-uint8array.prototype.setfrombase64', '(resultObject, "read"', '22'],
    [spec, 'sec-uint8array.prototype.setfrombase64', '(resultObject, "written"', '23'],
    [spec, 'sec-getviewvalue', 'Set isLittleEndian to ToBoolean (isLittleEndian)', '4'],
    [spec, 'sec-getviewvalue', 'If getIndex + elementSize > viewSize, throw a RangeError exception', '11'],
    [spec, 'sec-error-message', 'InstallErrorCause (O, options)', '4'],
    [spec, 'sec-installerrorcause', 'HasProperty (options, "cause") is true', '1'],
    [spec, 'sec-installerrorcause', 'CreateNonEnumerableDataPropertyOrThrow (O, "cause", cause)', '1.b'],
    [spec, 'sec-dataview-buffer-byteoffset-bytelength', 'Let viewByteLength be bufferByteLength - offset', '8.a.i'],
    [draft, 'sec-disposeresources', 'For each element resource of disposableResourceStack, in reverse List order, do', '4'],
    [draft, 'sec-disposablestack.prototype.defer', 'AddDisposableResource', '5'],
    [draft, 'sec-disposablestack.prototype.defer', 'is disposed, throw a ReferenceError exception', '3'],
    [draft, 'sec-disposablestack.prototype.dispose', 'Return ? DisposeResources', '5'],
    [draft, 'sec-disposablestack.prototype.move', 'Let newDisposableStack be OrdinaryObjectCreate', '4'],
    [draft, 'sec-disposablestack.prototype.move', 'to a new empty List', '7'],
    [draft, 'sec-disposablestack.prototype.move', '[[DisposableState]] to disposed', '8'],
    [draft, 'sec-disposablestack.prototype.move', 'is disposed, throw a ReferenceError exception', '3'],
    [intl, 'sec-resolvelocale', 'If r is undefined, set r to the Record', '4'],
  ];
  const wrong = steps.filter(([s, id, needle, k]) => stepPaths(clause(s, id), needle).join() !== k).map(([s, id, needle, k]) => `${num(s, id)} «${needle.slice(0, 40)}» ${JSON.stringify(stepPaths(clause(s, id), needle))}≠${k}`);
  check(wrong.length === 0, `specifications: ${steps.length} step numbers the lecture names (23.3.2.1 14, 21–23; 25.3.1.5 4, 11; 20.5.1.1 4; 20.5.8.1 1, 1.b; 25.3.2.1 8.a.i; draft 7.5.4 4, 27.3.3.3 3, 5, 27.3.3.6 3, 4–7, 8; ECMA-402 9.2.7 4): ${wrong.join('; ') || 'all right'}`);
  const named32 = ['пишет в готовый массив не больше его длины (шаг 14) и возвращает объект с двумя числами (шаги 21–23)', 'а на выходе из блока DisposeResources (7.5.4, шаг 4) зовёт Symbol.dispose — и при обычном выходе, и при исключении.',
    'Шаг 11 GetViewValue (25.3.1.5): если индекс плюс размер элемента больше длины вида — RangeError.', 'это конструктор Error (20.5.1.1), его шаг 4 зовёт InstallErrorCause (20.5.8.1)',
    'свойство cause появляется, если в настройках оно есть (HasProperty, шаг 1), даже со значением undefined, и оно неперечисляемое (шаг 1.b).', 'Языка нет среди доступных — ResolveLocale (9.2.7, шаг 4) берёт DefaultLocale (6.2.3), то есть язык браузера.',
    'defer (27.3.3.3, шаг 5) кладёт функцию в список стека', 'отдаёт все записи новому стеку (шаги 4–7), а старый помечает закрытым (шаг 8)', 'В закрытый стек ничего не положить — ReferenceError (шаг 3).',
    'Шаг 4 GetViewValue: второй аргумент идёт через ToBoolean (7.1.2).', 'Без длины вид тянется до конца буфера (конструктор DataView, 25.3.2.1, шаг 8.a.i): 256 байт, а не 9.'];
  check(named32.every((s) => L.text.includes(s)) && hasAll(lectureFlat, ['(25.3.1.5, шаг 4)', '(20.5.8.1, шаг 1.b)', 'по шагу 4 ResolveLocale']),
    `lecture: ${named32.length} sentences and 3 answers of the self-check that name the steps: missing ${named32.filter((s) => !L.text.includes(s)).join(' | ') || 'none'}`);
  const nums = [['sec-uint8array.prototype.setfrombase64', '23.3.2.1'], ['sec-dataview-objects', '25.3'], ['sec-installerrorcause', '20.5.8.1'], ['sec-frombase64', '23.3.3.7'], ['sec-getviewvalue', '25.3.1.5']];
  const wrongNums = nums.filter(([id, k]) => num(spec, id) !== k).map(([id, k]) => `${id}: ${num(spec, id)}≠${k}`);
  check(wrongNums.length === 0, `ECMA-262 2026: ${nums.length} section numbers named without links (the comments of binary.js, the self-check): ${wrongNums.join('; ') || 'all right'}`);
  {
    const fb = flat(clause(spec, 'sec-frombase64'));
    check(fb.includes('SyntaxError') && fb.includes('SkipAsciiWhitespace') && hasNows(flat(clause(spec, 'sec-getviewvalue')), ['If getIndex + elementSize > viewSize, throw a RangeError exception']),
      '23.3.3.7: FromBase64 skips ASCII whitespace and makes a SyntaxError; 25.3.1.5: a read past the view is a RangeError');
    const units = [...clause(intl, 'sec-issanctionedsingleunitidentifier').matchAll(/<td>\s*([a-z-]+)\s*<\/td>/g)].map((m) => m[1]);
    check(units.length === 45 && hasAll(units.join(','), ['bit', 'kilobyte', 'megabyte', 'minute', 'second']) && !units.some((u) => u.includes('hertz')),
      `ECMA-402 6.6.2: Table 2 — ${units.length} units, bit, kilobyte, megabyte, minute and second among them, no hertz`);
    check(hasNows(flat(clause(intl, 'sec-listformatparts')), ['CreateDataPropertyOrThrow (lfOpts, "type", "unit")', 'Let listStyle be durationFormat.[[Style]]', 'If listStyle is "digital", then Set listStyle to "short"']) && num(intl, 'sec-listformatparts') === '13.5.14',
      'ECMA-402 13.5.14 ListFormatParts: DurationFormat joins its parts by ListFormat of type "unit" in its own style (long stays long)');
    check(flat(clause(intl, 'sec-resolvelocale')).includes('DefaultLocale ()') && ['sec-disposeresources', 'sec-disposablestack.prototype.defer', 'sec-disposablestack.prototype.dispose', 'sec-disposablestack.prototype.move'].every((id) => !spec.includes(`id="${id}"`) && draft.includes(`id="${id}"`)),
      'ResolveLocale step 4 is DefaultLocale (); DisposeResources and DisposableStack are in the draft, not in ECMA-262 2026 — hence the links to tc39.es/ecma262/#');
  }

  // MDN of 04.12.2026: the five pages of the footer, what the lecture retells
  {
    const mdn = (p) => fs.readFileSync(path.join(MDN_DIR, 'reference/global_objects', p, 'index.md'), 'utf8');
    const plain = (md) => md.replace(/\{\{\w+\("[^"]*",\s*"([^"]+)"[^)]*\)\}\}/g, '$1').replace(/\{\{\w+\("([^"]+)"\)\}\}/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ');
    const commit = fs.readFileSync(path.join(MDN_DIR, 'COMMIT'), 'utf8').trim();
    console.log(`MDN ${commit}`);
    const P = { dv: 'dataview', set: 'uint8array/setfrombase64', cause: 'error/cause', stack: 'disposablestack', df: 'intl/durationformat' };
    const md = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, mdn(p)]));
    const M = Object.fromEntries(Object.entries(md).map(([k, v]) => [k, plain(v)]));
    check(M.dv.includes('DataView defaults to big-endian read and write, but most platforms use little-endian.') && says('undefined — false, а false значит big-endian.'), 'MDN DataView: big-endian by default — section 13');
    check(M.set.includes('This method is most suitable for populating a pre-allocated array buffer.') && M.set.includes("Will never be greater than this Uint8Array's byteLength") && M.set.includes('The number of base64 characters read from the input string.')
      && says('read — сколько знаков прочитано, written — сколько байтов записано.'), 'MDN setFromBase64(): for a pre-allocated buffer, written never above byteLength, read counts characters — sections 5 and 15');
    check(M.cause.includes('It is used when catching and re-throwing an error with a more-specific or useful error message in order to still have access to the original error.') && M.cause.includes('It may not be present.') && md.cause.includes('{{js_property_attributes(1, 0, 1)}}'),
      'MDN Error: cause — wrapping an error, may be absent, not enumerable — section 6');
    check(M.stack.includes('Disposer functions are executed in reverse order of registration') && M.stack.includes('Calling its move() method will transfer responsibility for calling the current registered disposers to a new DisposableStack and prevent registering any additional disposers.'),
      'MDN DisposableStack: reverse order; move hands the disposers over and closes the stack — section 8');
    check(M.df.includes("Returns an array containing those of the provided locales that are supported without having to fall back to the runtime's default locale."), 'MDN Intl.DurationFormat: supportedLocalesOf — the languages that need no fallback to the default (tk is not one, section 7)');
    const titles = Object.values(md).map((x) => (x.match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, ''));
    check(same(titles, ['DataView', 'Uint8Array.prototype.setFromBase64()', 'Error: cause', 'DisposableStack', 'Intl.DurationFormat']) && lectureFlat.includes('(DataView, Uint8Array.prototype.setFromBase64(), Error: cause, DisposableStack, Intl.DurationFormat, авторы — Mozilla Contributors)')
      && /^[0-9a-f]{40} 2026-12-04T/.test(commit), `MDN: the five pages the footer names are the pinned ones of 04.12.2026, by their titles ${JSON.stringify(titles)}`);
  }

  // what the lecture says in its own words: every sentence rests on a box, an experiment or a check above
  const ownWords = {
    'section 1':['Новых разделов сегодня нет.', 'Сегодня это работает вместе.', 'Байты лежат в коде строками base64: файлы и сеть — курс 4.'],
    'section 2': ['Правило, которого нет в таблице: после parse в программе остаются числа, а не байты.'],
    'section 3': ['Строка base64 попадает в буфер из пула: его берут через using, и в конце блока он сам обнуляется и возвращается.', 'Разделы 4–8 — опыты в консоли: где в этой схеме подвохи.'],
    'section 4, box 1': ['Но WAV — это файл RIFF, цепочка кусков: имя (4 байта), размер (4), тело и байт выравнивания, если размер нечётный.', 'Обход идёт от куска к куску: «LIST» — 17 байт и байт выравнивания, «fmt » — 16, «data» — размер звука.'],
    'section 5, box 2': ['Отсюда главное правило проекта: подмассив kept после блока — нули.', 'Байты из арендованного буфера нельзя уносить, только числа.'],
    'section 6, box 3': ['Обрыв файла DataView замечает сам: чтение за краем вида — RangeError.', '18 + 4 больше 9, и до байтов дело не дошло.', 'Object.keys видит name и file — их записал конструктор, а cause — нет.'],
    'section 7, box 4': ['Ошибки нет, и паспорт «на туркменском» молча выходит русским.', 'А PluralRules знает tk: категорий две'],
    'section 8, box 5': ['Если страницу перестраивают, старые слушатели должны уйти, иначе каждый щелчок сработает дважды.'],
    'section 9, box 6': ['Чужая подпись печатается в hex (toHex, день 21): у PNG первый байт 0x89 — невидимый знак.', 'Три испорченные строки — три разные причины, а буферов после шести разборов снова два: using вернул их и после throw.'],
    'section 10, box 7': ['Размер — в килобайтах и мегабайтах по тысяче байт, как у единиц NumberFormat.', 'Туркменскому понадобились ещё свои ветки в list, size, bits и duration: его паспорт целиком свой, кроме выбора категории.'],
    'section 11': ['Скрипт — модуль: binary.js и format.js приходят через import, код строгий (курс 2, день 30).'],
    'section 12': ['textContent кладёт строку как текст: строка base64 из поля в разметку не попадёт.'],
    'section 13, box 8': ['Такой глубины не бывает, значит, курсор читает не те числа.', 'Вторая строка — края: строка «false» не пустая и даёт true, little-endian.', 'Как и на дне 21, ошибка порядка не бросает исключения — её ловит только проверка значений, вроде глубины цвета.'],
    'section 14, boxes 9–11': ['text — строка, она скопирована до выхода из блока.', 'Правило раздела 2: из parse — только числа и строки.', 'Высота и ширина BMP — i32, а в паспорт идёт Math.abs(height) и отдельно topDown.'],
    'section 16': ['Программа держится на двух правилах: байты живут только внутри блока using, а наружу выходят числа.'],
    'captions of the schemes': ['Страница после загрузки: язык, шесть паспортов, поле для своего файла', 'base64 → аренда буфера → курсор → числа → describe(lang); буфер возвращается сам'],
  };
  for (const [where, list] of Object.entries(ownWords)) check(list.every((s) => L.text.includes(s)), `lecture, own words (${where}): missing ${list.filter((s) => !L.text.includes(s)).join(' | ') || 'none'}`);
  check(same(L.goals, ['собрать программу, которая читает заголовки картинки BMP и звука WAV из строки base64;', 'идти по кускам RIFF, а не по готовым смещениям, и помнить про порядок байтов;', 'брать временный буфер через using и не держать его после разбора;',
    'оборачивать чужую ошибку в свою — с cause;', 'печатать паспорт файла на русском, английском и туркменском, зная, что Chrome умеет с tk.']), `lecture: the five goals ${JSON.stringify(L.goals.length)}`);
  {
    const cheat = one('cheat');
    check(hasAll(cheat, ['// DataView над подмассивом — всегда с byteOffset и byteLength, иначе обрыв читает чужие байты или нули', '// BMP и WAV — little-endian: getUint16(at, true); без true — big-endian, исключения не будет', '// высота BMP — getInt32: меньше нуля — строки сверху вниз',
      '// using возвращает буфер и после throw; из блока — только числа и строки, не подмассивы', '// чужую ошибку — в свою: new FormatError(file, text, { cause: e })', '// tk в Chrome: только PluralRules и Segmenter; остальное молча уходит в язык браузера — шаблоны свои']),
    'lecture, cheatsheet: the rules of the day, each checked above');
  }

  // the headings
  {
    const h2 = L.items.filter((x) => x.kind === 'h2').map((x) => x.text), h3 = L.items.filter((x) => x.kind === 'h3').map((x) => x.text);
    check(same(h2, ['1. Проект вместо новой темы', '2. Что должна уметь программа', '3. Главная схема', '4. Куски RIFF: заголовок WAV не всегда 44 байта', '5. Временный буфер: setFromBase64 и using', '6. Своя ошибка и её причина', '7. Туркменский в Chrome',
      '8. Слушатели под DisposableStack', '9. binary.js целиком', '10. format.js: паспорт на трёх языках', '11. Разметка', '12. main.js: колода, показ, слушатели', '13. Разбор: картинка шириной минус два миллиарда', '14. Разбор: ещё три ошибки', '15. Программа целиком', '16. Что дальше'])
      && same(h3, ['Обрыв не замечен: глубина цвета 0','Высота 4294967056', 'Паспорт из нулей', 'Как расширять проект самим']) && !L.items.some((x) => (x.kind === 'h2' || x.kind === 'h3') && /<(strong|em)>/.test(x.html)),
    `lecture: the 16 headings and 4 subheadings, none with bold or italics ${JSON.stringify([h2.length, h3.length])}`);
    check(same(boxOf[13]?.[0]?.lines[0]?.split(' ')[0], '-2147352576') && L.text.includes('13. Разбор: картинка шириной минус два миллиарда'), 'lecture 13: the heading — the width −2147352576 of the box');
  }

  // the days the lecture points to, read as text without tags
  const page = (p) => flat(builtSite.htmlOfFile(path.join(ROOT, p))).replace(/ :/g, ':');
  const raw = (p) => builtSite.htmlOfFile(path.join(ROOT, p));
  {
    const lead = (d) => (fs.readFileSync(path.join(ROOT, `advanced/day-${d}/lecture.mdx`), 'utf8').match(/^lead: (.+)$/m) || [])[1] ?? '';
    check(lead(20).includes('Модуль «Двоичные данные и модель памяти»') && lead(24).includes('Модуль «Управление ресурсами и памятью»') && lead(26).includes('Модуль «Intl целиком; числа и даты по спецификации»') && lead(31).includes('Модуль «Наследие и совместимость»')
      && says('Модуль «Двоичные данные и модель памяти» научил читать байты, «Управление ресурсами и памятью» — освобождать их, «Intl целиком; числа и даты по спецификации» — говорить на языке пользователя, «Наследие и совместимость» — читать старое.'),
    'lecture 1: the names of the modules A5–A8 are those of the leads of days 20, 24, 26 and 31');
    const need = table('Что понадобится');
    const a20 = page('advanced/day-20/lecture.html'), a21 = page('advanced/day-21/lecture.html'), a25 = page('advanced/day-25/lecture.html'), a28 = page('advanced/day-28/lecture.html'), a29 = page('advanced/day-29/lecture.html'), a26 = page('advanced/day-26/lecture.html'), a30 = page('advanced/day-30/lecture.html');
    const i10 = page('intermediate/day-10/lecture.html'), i26 = page('intermediate/day-26/lecture.html'), i30 = page('intermediate/day-30/lecture.html');
    check(same(need.map((r) => r[1]), ['день 20', 'день 21', 'день 25', 'дни 26, 28, 29', 'день 30', 'курс 2, дни 10, 26, 30', 'Essentials']) && a20.includes('byteOffset') && hasAll(a21, ['DataView', 'fromBase64', 'setFromBase64', 'BMP', 'WAV'])
      && hasAll(a25, ['Symbol.dispose', 'DisposableStack', 'using']) && hasAll(a28, ['PluralRules', 'ListFormat']) && a29.includes('DurationFormat') && a26.includes('PluralRules и Segmenter его знают') && a30.includes('в цикле — один объект')
      && i10.includes('extends') && hasAll(i26, ['cause', 'extends Error']) && i30.includes('import'),
    'lecture 1: the table «Что понадобится — откуда» — each day holds what the row names');
    check(a21.includes('Заголовок звукового файла WAV — 44 байта little-endian, поля идут подряд') && says('День 21 читал WAV подряд: «fmt » сразу после «WAVE», каналы — с байта 22.') && a21.includes('Высота −2 — не ошибка: в BMP отрицательная высота значит, что строки идут сверху вниз.')
      && raw('advanced/day-21/lecture.html').includes(PNG) && a21.includes('Ошибка порядка не бросает исключения') && a21.includes('new DataView(sub.buffer) начинает с нулевого — 0 вместо 82')
      && says('На дне 21 та же ошибка давала чужие байты, здесь — нули.', 'в поле base64 картинки PNG дня 21'),
    'lecture 4, 13, 14, 15: day 21 read WAV field after field, a negative height means rows from the top, the PNG of its box, an error of the order throws nothing, a DataView of sub.buffer read foreign bytes');
    check(page('advanced/day-24/lecture.html').includes('сборка мусора') && says('Для шести файлов это неважно, для тысячи — мусор (день 24).') && a25.includes('5. Замыкание держит закрытый ресурс') && says('Это ошибка дня 25: закрытый ресурс живёт в том, что из блока унесли.'),
      'lecture 5, 14: day 24 is the garbage collector, day 25 has «Замыкание держит закрытый ресурс»');
    check(i30.includes('не видны — только то, что модуль положил в globalThis') && /строгий режим\s*только с "use strict"\s*всегда/.test(i30) && APP['main.js'].includes('// модуль из консоли не виден (курс 2, день 30) — даём окно'),
      'lecture 11, 12: day 30 of course 2 — a module is strict and its variables are not seen from the console');
    const a31 = page('advanced/day-31/lecture.html');
    const plan = fs.readFileSync(path.join(ROOT, 'docs/plan-3-advanced.md'), 'utf8').replace(/`/g, '').replace(/\s+/g, ' ');
    check(a31.includes('Завтра — день 32, мини-проект: разбор двоичного файла на DataView.') && plan.includes('**32. Мини-проект: разбор двоичного файла на DataView.**') && plan.includes('файлы и сеть — курс 4')
      && plan.includes('**33–36. Итоговый проект.** Формат — как в днях 33–36 Essentials и курса 2: 33 — замысел, задачи и модули, макет; 34 — реализация; 35 — доработка') && says('С дня 33 — итоговый проект курса: четыре дня от замысла до готовой программы.'),
    'lecture 1, 16: day 31 promised this day; the plan — day 32 the mini-project, files and the network in course 4, days 33–36 the final project');
    const rows = (f, d, ci, cd) => fs.readFileSync(path.join(ROOT, 'docs/coverage', f), 'utf8').split('\n').map(csvLine).filter((c) => c[ci] === '3' && c[cd] === d);
    const own32 = rows('ecma262.csv', '32', 6, 7).length + rows('ecma402.csv', '32', 6, 7).length + rows('mdn-javascript.csv', '32', 5, 6).length;
    check(own32 === 0 && says('Новых разделов сегодня нет.') && lectureFlat.includes('Новых разделов нет — проект опирается на разобранные раньше:'), `plan: the project day has no rows of its own in the maps (${own32})`);
  }

  // the self-check: the answers are hidden, so they are read from the page as text without tags
  {
    const sc = lectureFlat.slice(lectureFlat.indexOf('Почему каналы kitap.wav, прочитанные с байта 22, вышли 20294?')).replace(/ ([?;])/g, '$1');
    const qs = ['Почему каналы kitap.wav, прочитанные с байта 22, вышли 20294?', 'Что вернёт dv.getInt32(18) для kitap.bmp и почему не бросает?', 'Почему после parse буферов в пуле снова два, даже если разбор бросил?', 'Почему в FormatError нет перечисляемого cause?', 'Зачем format.js сам пишет туркменский паспорт?'];
    check(sc.length > 800 && hasAll(sc, qs), `lecture, self-check: the five questions: missing ${qs.filter((x) => !sc.includes(x)).join(' | ') || 'none'}`);
    // the flat text glues « and » to their words: «fmt »
    const as = ['Перед «fmt» стоит кусок «LIST»: байт 22 — внутри него, это буквы «FO» из «INFO».', '−2147352576: без второго аргумента ToBoolean даёт false (25.3.1.5, шаг 4), и байты читаются big-endian.',
      'Буфер взят через using: на выходе из блока DisposeResources зовёт Symbol.dispose — и при return, и при throw, и dispose возвращает буфер в пул.', 'InstallErrorCause кладёт cause через CreateNonEnumerableDataPropertyOrThrow (20.5.8.1, шаг 1.b): свойство есть, но Object.keys его не видит.',
      'tk в Chrome знают только PluralRules и Segmenter. Остальные классы не находят язык и по шагу 4 ResolveLocale берут язык браузера — паспорт молча выходит русским.'];
    check(hasAll(sc, as) && outputs.includes('true true name,file false'), `lecture, self-check: the five answers are those of sections 4, 13, 5, 6 and 7 (checked above): missing ${as.filter((x) => !sc.includes(x)).map((x) => x.slice(0, 30)).join(' | ') || 'none'}`);
  }

  // the reference table and the links
  {
    const refTable = lectureHtml.slice(lectureHtml.indexOf('<div class="ref">'), lectureHtml.indexOf('<div class="cheatsheet">'));
    const base = { 'https://tc39.es/ecma262/2026/#': spec, 'https://tc39.es/ecma262/#': draft, 'https://tc39.es/ecma402/2026/#': intl };
    const links = [...lectureHtml.matchAll(/<a href="(https:\/\/tc39\.es\/ecma(?:262|402)\/(?:2026\/)?#)([^"]+)">(.*?)<\/a>/g)].map((m) => ({ base: m[1], id: decodeURIComponent(m[2]), text: textOf(m[3]).trim() }));
    const gone = links.filter((x) => !base[x.base].includes(`id="${x.id}"`)).map((x) => `${x.base}${x.id}`);
    const kinds = Object.keys(base).map((k) => new Set(links.filter((x) => x.base === k).map((x) => x.id)).size);
    check(links.length === 30 && gone.length === 0, `links: ${links.length} links to ECMA-262 2026, the draft and ECMA-402 2026 (${kinds.join(' + ')} anchors), each anchor exists in its own text: ${gone.join(', ') || 'all'}`);
    const numbered = links.filter((x) => /^[0-9]/.test(x.text));
    const wrongNum = numbered.filter((x) => num(base[x.base], x.id) !== x.text.split(' ')[0]).map((x) => `${x.text}≠${num(base[x.base], x.id)}`);
    check(numbered.length === 30 && wrongNum.length === 0, `links: every link whose text starts with a number names its section in its own text, wrong: ${wrongNum.join(', ') || 'none'} (${numbered.length})`);
    const ref = [...refTable.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => [m[1], textOf(m[2]).replace(/\s+/g, ' ').trim(), textOf(m[3]).trim()]);
    const ids = (cell) => [...cell.matchAll(/#([^"]+)"/g)].map((m) => decodeURIComponent(m[1]));
    const days = {
      'sec-toboolean': ['5, 21', () => raw('advanced/day-05/lecture.html').includes('#sec-toboolean"') && page('advanced/day-21/lecture.html').includes('ToBoolean')],
      'sec-error-message': ['курс 2, 26', () => hasAll(raw('intermediate/day-26/lecture.html'), ['#sec-error-message"', '#sec-installerrorcause"'])],
      'sec-uint8array.prototype.setfrombase64': ['21', () => hasAll(raw('advanced/day-21/lecture.html'), ['#sec-uint8array.prototype.setfrombase64"', '#sec-frombase64"'])],
      'sec-getviewvalue': ['21', () => hasAll(raw('advanced/day-21/lecture.html'), ['#sec-getviewvalue"', '#sec-dataview-buffer-byteoffset-bytelength"'])],
      'sec-disposeresources': ['25', () => raw('advanced/day-25/lecture.html').includes('#sec-disposeresources"')],
      'sec-disposablestack.prototype.defer': ['25', () => hasAll(raw('advanced/day-25/lecture.html'), ['#sec-disposablestack.prototype.defer"', '#sec-disposablestack.prototype.dispose"', '#sec-disposablestack.prototype.move"'])],
      'sec-resolvelocale': ['26', () => hasAll(raw('advanced/day-26/lecture.html'), ['#sec-resolvelocale"', '#sec-defaultlocale"'])],
      'sec-issanctionedsingleunitidentifier': ['26', () => raw('advanced/day-26/lecture.html').includes('#sec-issanctionedsingleunitidentifier"')],
      'sec-Intl.DurationFormat': ['28, 29', () => raw('advanced/day-29/lecture.html').includes('#sec-Intl.DurationFormat"') && hasAll(raw('advanced/day-28/lecture.html'), ['#sec-Intl.ListFormat"', '#sec-intl.pluralrules"'])],
    };
    const lost = ref.filter((r) => { const d = days[ids(r[0])[0]]; return !d || d[0] !== r[2] || !d[1](); }).map((r) => textOf(r[0]).slice(0, 30));
    check(ref.length === 9 && lost.length === 0, `reference table: ${ref.length} rows, each day of the third column holds the sections of its row: ${lost.join(' | ') || 'all'}`);
    check(same(table('Раздел').map((r) => r[1]), ['второй аргумент getInt32: без true — big-endian', 'FormatError и cause', 'байты в буфер пула; read и written', 'курсор; порядок байтов; обрыв', 'using возвращает буфер в пул', 'слушатели страницы', 'tk молча становится языком браузера', 'герца нет среди единиц', 'паспорт на трёх языках']),
      'reference table: «Где в проекте» — each row is a place checked above');
    const footer = lectureHtml.slice(lectureHtml.indexOf('<div class="sources">'));
    const mdnLinks = (lectureHtml.match(/developer\.mozilla\.org/g) || []).length;
    check(['<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/DataView">MDN Web Docs</a>', 'Mozilla Contributors', '<a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a>', '<a href="https://tc39.es/ecma262/">черновик ECMA-262</a>', '<a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>'].every((s) => footer.includes(s)) && mdnLinks === 1,
      `links: the footer names MDN, ECMA-262 2026, the draft (using and DisposableStack) and ECMA-402 2026; MDN is linked once (${mdnLinks})`);
  }

  // the notes (student.html): the map of the program, the table of the cursor, the two «запомни», the console, the
  // symptoms, the checklist, the homework, the links
  {
    const T = L.notes;
    const says2 = (...parts) => parts.every((p) => T.text.includes(p));
    const notesHtml = builtSite.htmlOfFile(path.join(DAY, 'student.html'));
    const tableN = (head) => (T.tables.find((t) => t[0]?.[0] === head) ?? [[]]).slice(1);
    check(T.h1 === 'День 32. Мини-проект: разбор двоичного файла на DataView' && same(T.h2.map((h) => h.text), ['Части программы', 'Что читает курсор', 'Ошибки по симптомам', 'Чек-лист готовности']) && !T.h2.some((h) => /<(strong|em)>/.test(h.html))
      && says2('Выжимка лекции: части программы, что читает курсор, как буфер возвращается в пул и как проверить, что проект готов.'),
    `notes: the heading of the day, four sections, the subtitle ${JSON.stringify(T.h2.map((h) => h.text))}`);
    // the map: comments only, and every name it gives is in the files of the project
    const map = T.blocks[0] ?? '';
    const names = [['FormatError(file, message, options)', 'binary.js', 'export class FormatError extends Error {\n  constructor(file, message, options) {'], ['createPool(size, count)', 'binary.js', 'export function createPool(size, count)'],
      ['{ free, lease() }', 'binary.js', 'get free() { return free.length; },\n    lease() {'], ['Symbol.dispose аренды — fill(0) и назад в пул', 'binary.js', 'bytes.fill(0);   // чужие байты не должны дожить до следующего файла\n          free.push(bytes);'],
      ['reader(bytes) — курсор над DataView(buffer, byteOffset, byteLength): text, hex, u16, u32, i32, little-endian', 'binary.js', 'new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)'],
      ['parseBmp — ширина и высота i32', 'binary.js', 'const width = r.i32(), height = r.i32();'], ['topDown', 'binary.js', 'topDown: height < 0'], ['шесть глубин цвета', 'binary.js', '[1, 4, 8, 16, 24, 32].includes(bits)'],
      ['parseWav — обход кусков RIFF до fmt и data', 'binary.js', 'r.seek(next);   // чужой кусок — мимо'], ['parse(file, base64, pool) — using lease, setFromBase64, курсор; наружу — числа, не байты', 'binary.js', 'using lease = pool.lease();'],
      ['describe(info, lang)', 'format.js', 'export function describe(info, lang)'], ['один объект Intl на язык и настройки', 'format.js', 'const cache = new Map();   // один объект Intl на язык и настройки (день 30)'],
      ['у tk свои list, size, bits и duration по CLDR; PluralRules — у всех трёх', 'format.js', 'w.channel[intl(Intl.PluralRules, lang).select(info.channels)]'], ['#lang, #files, #own, #check, #result', 'index.html', 'id="result"'],
      ['DECK — шесть строк base64; infos разобраны один раз; render и check', 'main.js', 'const infos = Object.entries(DECK).map('], ['слушатели — в DisposableStack page', 'main.js', 'const page = new DisposableStack();'],
      ['globalThis.deck = { infos, pool, page } — окно для консоли', 'main.js', 'globalThis.deck = { infos, pool, page };']];
    const lost = names.filter(([w, f, c]) => !map.includes(w) || !APP[f].includes(c)).map(([w]) => w.slice(0, 30));
    const ids = ['lang', 'files', 'own', 'check', 'result'].every((id) => APP['index.html'].includes(`id="${id}"`));
    check(T.blocks.length === 1 && map.split(LF).filter(Boolean).every((l) => l.startsWith('//')) && lost.length === 0 && ids && Object.keys(DECK).length === 6 && [1, 4, 8, 16, 24, 32].length === 6,
      `notes: one block — the map of the program in comments; what it names is in binary.js, format.js, index.html and main.js: missing ${lost.join(' | ') || 'none'}`);
    check(says2('Байты живут только внутри блока using: parse берёт буфер из пула, курсор читает из него числа, а на выходе из блока буфер обнуляется и возвращается сам — и после return, и после throw.')
      && same(boxOf[5]?.[0]?.lines, ['12 9 66,77,54,16,14,0,0,0,0 0', '0,0,0,0,0,0,0,0,0 1', 'сбой разбора 1']) && outputs.includes('свободно буферов: 2'), 'notes, key point: the buffer comes back after return and after throw — the boxes of sections 5 and 9');
    // the table of the cursor = Chrome
    const cur = tableN('Что прочитали');
    check(cur.length === 7 && same(cur.map((r) => r[1].replace('−', '-')), facts.cursor) && same(cur.map((r) => r[0]), ['getUint16(22, true) у kitap.wav', 'getInt32(18) у kitap.bmp', 'getInt32(18, "false") у kitap.bmp', 'getUint32(22, true) у suw.bmp', 'getInt32(18, true) у вида из 9 байт', 'то же у new DataView(bytes.buffer) из пула', 'setFromBase64("Qk02EA4AAAAA") в 16 байт']),
      `notes: the table «Что читает курсор» — every row is what Chrome reads ${JSON.stringify(facts.cursor)}`);
    check(same(cur.map((r) => r[2]), ['байт 22 — внутри куска «LIST», это буквы «FO»', 'без второго аргумента ToBoolean даёт false — big-endian (25.3.1.5, шаг 4)', 'непустая строка — true, little-endian', 'высота −240, прочитанная без знака', 'индекс плюс 4 больше длины вида (шаг 11)',
      'вид без длины тянется до конца буфера (25.3.2.1, шаг 8.a.i)', 'пишет не больше длины массива (23.3.2.1, шаг 14)']) && stepPaths(clause(spec, 'sec-getviewvalue'), 'Set isLittleEndian to ToBoolean (isLittleEndian)').join() === '4'
      && stepPaths(clause(spec, 'sec-getviewvalue'), 'If getIndex + elementSize > viewSize, throw a RangeError exception').join() === '11' && stepPaths(clause(spec, 'sec-dataview-buffer-byteoffset-bytelength'), 'Let viewByteLength be bufferByteLength - offset').join() === '8.a.i'
      && stepPaths(clause(spec, 'sec-uint8array.prototype.setfrombase64'), 'Let result be FromBase64 (string, alphabet, lastChunkHandling, byteLength)').join() === '14',
    'notes: the third column of the table — the letters «FO», the steps 25.3.1.5 4 and 11, 25.3.2.1 8.a.i, 23.3.2.1 14');
    // the two «запомни»: cause (20.5.8.1 step 1, the quote of MDN); tk
    const cause = fs.readFileSync(path.join(MDN_DIR, 'reference/global_objects/error/cause/index.md'), 'utf8').replace(/\s+/g, ' ');
    const quote = 'It is used when catching and re-throwing an error with a more-specific or useful error message in order to still have access to the original error';
    check(says2(`MDN называет это так: «${quote}».`, 'Свойство cause появляется, если оно есть в настройках, даже со значением undefined (20.5.8.1, шаг 1), и не перечисляется: Object.keys его не видит.') && cause.includes(quote)
      && stepPaths(clause(spec, 'sec-installerrorcause'), 'HasProperty (options, "cause") is true').join() === '1' && outputs.includes('true true name,file false') && outputs.includes('false true'),
    'notes, remember 1: cause — present if the options have it, even undefined (20.5.8.1 step 1), not enumerable (the box of section 6); the quote of MDN Error: cause stands on its page');
    check(says2('tk в Chrome знают только PluralRules и Segmenter, остальные классы молча берут язык браузера (9.2.7, шаг 4).', 'Туркменский паспорт — свои шаблоны по CLDR: «a, b we c», «2,4 MB», «1 minut, 15 sekunt». Герца среди единиц NumberFormat нет — «Гц» и «Hz» тоже свои.')
      && tkChrome[0] === 'PluralRules,Segmenter 0 ru-RU' && N.list === 'a, b we c' && N.mb === '2,4 MB' && N.unitLong === '1 minut, 15 sekunt' && N.hz === 'RangeError' && stepPaths(clause(intl, 'sec-resolvelocale'), 'If r is undefined, set r to the Record').join() === '4',
    'notes, remember 2: tk in Chrome, ResolveLocale step 4, the samples of CLDR (Node), no hertz');
    check(says2('Консоль: модуль оттуда не виден, только deck.', 'после всех разборов, и удачных, и с ошибкой, их снова 2.', 'deck.page.dispose() снимает слушателей: список языков и «Разобрать» больше ничего не меняют.') && facts.free === '2' && facts.disposed === true,
      `notes, the console: deck.pool.free is 2 after the bad strings too, dispose silences the page (${facts.free}, ${facts.disposed})`);
    // the symptoms: those of the lecture and of section 4
    const sym = tableN('Симптом');
    check(sym.length === 5 && sym[0][0] === '«каналы» 20294, «частота» 1413894985' && boxOf[4]?.[0]?.lines[0] === '70 LIST 20294 1413894985' && same(sym.slice(1).map((r) => r[0]), ['ширина −2147352576, «глубина цвета 6144 бит»', ...symptoms.slice(1).map((r) => r[0])])
      && same(sym.map((r) => r[1]), ['каналы взяты с байта 22, а перед «fmt » стоит кусок «LIST»', 'нет true у чтений курсора', 'DataView без byteOffset и byteLength', 'высота прочитана u32, а не i32', 'из блока using унесли подмассив']) && symptoms[0]?.[0] === 'ширина −2147352576, «глубина цвета 6144 бит»',
    `notes: the symptoms — section 4 and the four of the symptom table, each checked on its patched copy ${JSON.stringify(sym.map((r) => r[0]))}`);
    // the checklist: what the project showed
    const list = tableN('Что проверить');
    const s = facts.scenario.map((x) => sp(x ?? ''));
    check(list.length === 6 && list[0][1] === `шесть паспортов; первый — «${sp(FIRST[0])}»` && FIRST.length === 6 && list[1][1] === '«en» и «tk» перепечатывают паспорта, файлы заново не разбираются' && same(facts.parses, [6, 6])
      && list[2][1] === `«Qk02EA4AAAAA» — «${s[3]?.replace('свой файл: ', '')}», PNG — «${s[4]?.replace('свой файл: ', '')}», «UklGR!!» — «${s[5]?.replace('свой файл: ', '')}»` && list[3][1] === `deck.pool.free — ${facts.free} после всех разборов`
      && list[4][1] === 'после deck.page.dispose() список языков и «Разобрать» молчат' && facts.disposed && list[5][1] === 'при работе со страницей — ни одной ошибки' && facts.quiet,
    `notes: the checklist — every row is what the project showed (the first passport, six parses, the three bad strings, the pool, dispose, a quiet console) ${JSON.stringify(list.map((r) => r[0]))}`);
    // the homework
    check(facts.junk === `12 true звук: 44${NBSP}100 Гц, 2 канала, 16 бит и 2 секунды` && says2('Соберите в консоли из suw.wav файл с куском «JUNK» из трёх байтов перед «fmt » (Uint8Array, set, toBase64) и разберите его кнопкой «Разобрать». На сколько байтов сдвинулся «fmt » и изменился ли паспорт?'),
      `notes, homework 2: «JUNK» of three bytes moves «fmt » by 12 (8 + 3 + the padding byte), the passport stays ${JSON.stringify(facts.junk)}`);
    check(same(facts.rejects?.filter((x) => x.startsWith('FormatError')).slice(0, 2), ['FormatError: a.bmp: глубина цвета 12 бит', 'FormatError: float.wav: формат 3 — не PCM']) && APP['binary.js'].includes('if (fmt.format !== 1) throw new FormatError(file, `формат ${fmt.format} — не PCM`);')
      && APP['binary.js'].includes('throw new FormatError(file, `глубина цвета ${bits} бит`);') && says2('Что покажет «Разобрать» для WAV с форматом 3 (числа с плавающей точкой) и для BMP с глубиной цвета 12 бит?'),
    'notes, homework 3: «формат 3 — не PCM» and «глубина цвета 12 бит», each thrown by its line of binary.js');
    // links and the footer
    const base = { 'https://tc39.es/ecma262/2026/#': spec, 'https://tc39.es/ecma402/2026/#': intl };
    const nl = [...notesHtml.matchAll(/<a href="(https:\/\/tc39\.es\/ecma(?:262|402)\/2026\/#)([^"]+)">(.*?)<\/a>/g)].map((m) => ({ base: m[1], id: decodeURIComponent(m[2]), text: textOf(m[3]).trim() }));
    const bad2 = nl.filter((x) => !base[x.base].includes(`id="${x.id}"`) || num(base[x.base], x.id) !== x.text).map((x) => `${x.text} ${x.id}`);
    const footer = notesHtml.slice(notesHtml.indexOf('<div class="sources">'));
    const titles = (fs.readFileSync(path.join(MDN_DIR, 'reference/global_objects/error/cause/index.md'), 'utf8').match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, '');
    check(nl.length === 5 && bad2.length === 0 && !notesHtml.includes('tc39.es/ecma262/#') && (notesHtml.match(/developer\.mozilla\.org/g) || []).length === 1 && titles === 'Error: cause'
      && ['<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause">MDN Web Docs</a>', '(Error: cause, авторы — Mozilla Contributors)', '<a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a>', '<a href="https://tc39.es/ecma402/2026/">ECMA-402 2026</a>'].every((x) => footer.includes(x)),
    `notes: ${nl.length} links to ECMA-262 2026 and ECMA-402 2026, each anchor exists and its number is its section; the footer — MDN Error: cause, the two specifications: wrong ${bad2.join(', ') || 'none'}`);
  }

  console.log(`\nchecks: ${checked}, ${bad ? `PROBLEMS ${bad}` : 'all match'}`);
  process.exit(bad ? 1 : 0);
})();
