// Course 3, day 31, in Chrome: legacy and compatibility — three modes of one language, with and the object environment
// record, Symbol.unscopables, annex B (HTML-like comments and pragmas, patterns without u, escape and unescape, substr and
// the HTML methods, getYear and setYear, compile and the static properties of RegExp, functions in blocks, catch, for-in,
// call assignment targets, [[IsHTMLDDA]], the two hooks of a browser), the legacy accessors of Object.prototype, caller,
// callee and displayName, annexes D, E and F; the cards. Every block runs as main.js — a classic script, not a module —
// next to the index.html block of the lecture itself (the folder of day 22 loads main.js as a module, and the day needs
// non-strict code). Output is awaited up to the number of lines of the result-box. Ashgabat time, Russian.
//   node tools/runs/advanced/day-31.cjs            every block: output; checks below
//   node tools/runs/advanced/day-31.cjs --quiet    only the checks
// The sources of the day are ECMA-262 2026 — 14.11 and annexes B, D, E, F (tools/.cache/ecma262-2026.html; links go to
// https://tc39.es/ecma262/2026/#…), the HTML Living Standard of 2 December 2026, 8.1.6.1
// (tools/.cache/html-webappapis-2026-12-03.html) and the 37 MDN pages of the plan of the day.
// Checks: the index.html block loads main.js as a classic script; a result-box after a block equals its output; the
// cheatsheet runs without output; the experiments behind the text — what a script, strict code and a module allow
// (catch with a pattern, arguments.callee not called, with in a function, 08 and "\101", --> and <!--), where --> is a
// comment, the pragmas //@ and //# without a warning, displayName nowhere in the console or the stack, the static
// properties of RegExp after every kind of search and after failed ones, the nine legacy pattern forms with u and v,
// escape and unescape of every code unit, substr against its steps, the tags of the 13 HTML methods, getYear and
// setYear, the descriptors of __defineGetter__ and defineProperty, caller and arguments of eleven kinds of function and
// %ThrowTypeError% of callee, the two bindings of a function in a block (and none in strict code and a module), calls
// as assignment targets, document.all in 18 operations, private fields, methods and accessors on window, location and
// document, the 16 names of Array.prototype[Symbol.unscopables]; the error table holds the messages of Chrome; the
// words and values of the three schemes; every English quote of the lecture («…») is in 14.11, 14.15.1, the annexes of
// ECMA-262, 8.1.6.1 of HTML, the 37 MDN pages, the output of Chrome or the code, and the quotes it gives to MDN and the
// specifications stand in their places and their own clause or page; the texts it retells; every step and section
// number it names; the days it points to say what it says; the headings; the reference table holds all 68 rows of the
// day's plan (31 of ECMA-262, 37 of MDN) with their marks and titles, every anchor exists and every link whose text
// starts with a number or an annex letter names the section of that number; the footer. The notes: each of their 3 blocks
// prints what the comments of its console.log lines say, and what the comments add is what the lecture showed; homework
// 1 — five outputs to predict; 2 — five errors with the texts of Chrome and their steps; 3 — the reference toUtf8(old)
// for text of escape; 4 — the reference total(list) without with and callee, in a script and a module, and what a module
// does with the old one; their English quotes (two of ECMA-262 and one of MDN in their places), what they retell, the 12
// rows of their tables, the steps and numbers those rows name, and the footer. The tasks: the 3 blocks to predict print
// what EXPECT says; every line of the 6 examples holds with the reference solutions (SOLUTIONS, an awaited check inside an
// async function — a classic script has no top-level await) and every wrong solution of WRONG fails at least one line of
// its example; the experiments of the criteria — the same lines as a module, a list with a prototype hiding toString,
// setYear and unescape at their edges, escape("Ã¤") read back as ä, the descriptors of defineGetter, cut against substr
// on 1000 random sets, RegExp.$1 after parseTel and a shared pattern with g, seesInWith against a real with on 10 000
// objects and the traps a with asks (Chrome against the text: no second has), myUnescape against unescape on 20 000
// strings; their quotes in place, the titles and goals, the conditions and criteria, the minutes, the links and the footer.
// MDN is read from tools/.cache/mdn-day-31 — the 37 pages of the plan, at one commit of mdn/content (02.12.2026, the hash
// is in its file COMMIT). To get the pages again:
// https://raw.githubusercontent.com/mdn/content/<COMMIT>/files/en-us/web/javascript/<path>/index.md
// Playwright comes from NODE_PATH, see the header of tools/check-day.sh.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const builtSite = require('../../lib/site.cjs');

const ROOT = path.join(__dirname, '../../..');
const MDN_DIR = path.join(ROOT, 'tools/.cache/mdn-day-31');
const DAY = path.join(ROOT, 'advanced/day-31');
const SPEC = path.join(ROOT, 'tools/.cache/ecma262-2026.html');
const HTML_LS = path.join(ROOT, 'tools/.cache/html-webappapis-2026-12-03.html');
const ORIGIN = 'http://127.0.0.1:5594';
const quiet = process.argv.includes('--quiet');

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
// each time, Russian, Ashgabat time. With trace: after each line "#frames" and the function names of its stack, the
// messages of the Log domain ("#log") and every script parsed with a name or a source map ("#script"); such lines do
// not count as output.
async function runFolder(b, files, { lines = 0, ms = 15000, settle = 150, trace = false } = {}) {
  const ctx = await b.newContext({ timezoneId: 'Asia/Ashgabat', locale: 'ru-RU' });
  await ctx.route(`${ORIGIN}/**`, (route) => {
    const name = decodeURIComponent(new URL(route.request().url()).pathname.slice(1)) || 'index.html';
    if (!(name in files)) return route.fulfill({ status: 404, contentType: 'text/plain', body: 'not found' });
    const type = name.endsWith('.js') ? 'text/javascript' : name.endsWith('.html') ? 'text/html' : 'text/plain';
    return route.fulfill({ contentType: `${type}; charset=utf-8`, body: files[name] });
  });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  const out = [];
  const frames = (st) => (st?.callFrames ?? []).map((f) => f.functionName || '(anonymous)').join(',');
  cdp.on('Runtime.consoleAPICalled', (e) => { out.push(e.args.map(show).join(' ')); if (trace) out.push(`#frames ${frames(e.stackTrace)}`); });
  cdp.on('Runtime.exceptionThrown', (e) => {
    const d = e.exceptionDetails;
    out.push(`Uncaught ${(d.exception?.description ?? d.text).split(LF)[0]}`);
    if (trace) out.push(`#frames ${frames(d.stackTrace)}`);
  });
  if (trace) {
    cdp.on('Log.entryAdded', (e) => out.push(`#log ${e.entry.level}: ${e.entry.text}`));
    cdp.on('Debugger.scriptParsed', (e) => { if (e.url !== `${ORIGIN}/main.js` && (e.url || e.sourceMapURL)) out.push(`#script ${e.url} ${e.sourceMapURL}`.trim()); });
    await cdp.send('Log.enable');
    await cdp.send('Debugger.enable');
  }
  await cdp.send('Runtime.enable');
  const t0 = Date.now();
  await p.goto(`${ORIGIN}/index.html`);
  const count = () => out.filter((l) => !l.startsWith('#')).length;
  while (count() < lines && Date.now() - t0 < ms) await p.waitForTimeout(20);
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
// a whole clause with its nested clauses: from its id to the id that follows it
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

// the experiments, run as main.js next to the index.html of the lecture; String.raw keeps their backslashes
// a script, strict code and a module: what each allows
const X_MODES = String.raw`const script = (code) => { try { (0, eval)(code); return "да"; } catch (e) { return e.name; } };
const strict = (code) => script('"use strict";\n' + code);
const module = (code) => import("data:text/javascript," + encodeURIComponent(code)).then(() => "да", (e) => e.name);
const list = ["try {} catch ({ e }) { var e; }", "try {} catch ([e]) { var e; }", '"use strict"; function f() { return arguments.callee; }', "function g() { with ({}) {} }", "x = 08;", 'x = "\\101";', "--> c", "1 <!-- c"];
Promise.all(list.map(module)).then((m) => console.log(list.map((c, i) => script(c) + "/" + strict(c) + "/" + m[i]).join(" | ")));`;
// where --> is a comment: at the start of the script, after comments /* */ on its line, after a line break in a comment
const X_COMMENTS = String.raw`--> в самом начале скрипта
var x = 1;
/* a */ /* b */ --> после двух комментариев
/* две
строки */ --> после многострочного комментария
const y = (0, eval)("1\n  --> c\n+ 1");
const mid = (() => { try { (0, eval)("1 /* a */ --> c"); return "да"; } catch (e) { return e.name; } })();
console.log(x, y, mid, (0, eval)("var q = 5; q /* a */\n--> 0"), (0, eval)("2 /* x */ <!-- y\n+ 3"));`;
// the pragmas: the names Chrome gives to code of eval, and its warnings (with trace)
const X_PRAGMA = String.raw`eval("1\n//@ sourceURL=old.js");
eval("2\n//# sourceURL=new.js");
eval("3\n//@ sourceMappingURL=a.map");
try { eval("throw new Error()\n//@ sourceURL=old2.js"); } catch (e) { console.log(e.stack.includes("old2.js")); }`;
// displayName: the console, console.trace and an uncaught error (with trace)
const X_DISPLAY = String.raw`function shown() { console.trace("след"); throw new Error("x"); }
shown.displayName = "Красивое имя";
console.log(shown);
setTimeout(shown, 0);`;
// the static properties of RegExp after every kind of successful search, a subclass, and after failed ones
const X_STATICS = String.raw`const L = () => RegExp.lastMatch;
const r = [];
/b/.exec("abc"); r.push("exec:" + L());
/c/.test("abc"); r.push("test:" + L());
"xyz".match(/y/); r.push("match:" + L());
[..."k1k2".matchAll(/k\d/g)]; r.push("matchAll:" + L());
"pqr".replace(/q/, "Q"); r.push("replace:" + L());
"s1s2".replaceAll(/s\d/g, "S"); r.push("replaceAll:" + L());
"tuv".search(/u/); r.push("search:" + L());
"a,b;c".split(/[;]/); r.push("split:" + L());
class Sub extends RegExp {}
new Sub("m+").exec("ommo"); r.push("sub:" + L());
const before = L();
for (const f of [() => /zz/.exec("a"), () => /zz/.test("a"), () => "a".match(/zz/), () => "a".replace(/zz/, ""), () => "a".search(/zz/), () => "a".split(/zz/), () => [..."a".matchAll(/zz/g)], () => "a".replace("a", "b")]) f();
console.log(r.join(" "), "|", L() === before);`;
// the legacy pattern forms: without a flag, with u, with v
const X_PATTERNS = String.raw`const run = (src, flags) => { try { new RegExp(src, flags); return "ok"; } catch (e) { return "SE"; } };
console.log(["a{", "]", "\\8", "\\k", "(?=a)*", "[\\w-z]+", "\\c0", "[\\c_]", "a}"].map((s) => run(s) + "/" + run(s, "u") + "/" + run(s, "v")).join(" "));`;
// escape and unescape of every code unit; substr against its steps; the tags of the HTML methods; getYear and setYear
const X_STRINGS = String.raw`let bad = 0, back = 0;
const keep = /[A-Za-z0-9@*_+\-./]/;
for (let c = 0; c < 65536; c++) { const s = String.fromCharCode(c), e = escape(s); const want = keep.test(s) ? s : c < 256 ? "%" + c.toString(16).toUpperCase().padStart(2, "0") : "%u" + c.toString(16).toUpperCase().padStart(4, "0"); if (e !== want) bad++; if (unescape(e) !== s) back++; }
const substr = (s, start, length) => { const size = s.length; let i = Math.trunc(start) || 0; if (i === -Infinity) i = 0; else if (i < 0) i = Math.max(size + i, 0); else i = Math.min(i, size); let len = length === undefined ? size : Math.trunc(length) || 0; len = Math.min(Math.max(len, 0), size); const end = Math.min(i + len, size); return s.substring(i, Math.max(i, end)); };
let sb = 0, n = 0; for (let a = -12; a <= 12; a++) for (const l of [undefined, -1, 0, 1, 3, 20, Infinity, NaN, 2.7]) { n++; if ("mugallym".substr(a, l) !== substr("mugallym", a, l)) sb++; }
const tags = ["anchor", "big", "blink", "bold", "fixed", "fontcolor", "fontsize", "italics", "link", "small", "strike", "sub", "sup"].map((m) => m + "=" + "x"[m]("v").match(/^<(\w+)(?: (\w+)=)?/).slice(1).filter(Boolean).join(" "));
let gy = 0; for (let y = -500; y <= 3000; y++) { const d = new Date(2000, 0, 1); d.setFullYear(y); if (d.getYear() !== y - 1900) gy++; }
const sy = []; for (const y of [0, 1, 50, 99, 99.9, 100, 1999, -1, NaN]) { const d = new Date(2026, 5, 1); d.setYear(y); sy.push(d.getFullYear()); }
console.log(bad, back, "|", n, sb, "|", gy, sy.join(), "|", "x".anchor('<&\'">'));
console.log(tags.join(" | "));`;
// the descriptors: __defineGetter__ against defineProperty; __lookupGetter__ stops at an own data property
const X_ACCESSORS = String.raw`const o = {};
o.__defineGetter__("g", () => 1);
const d = Object.getOwnPropertyDescriptor(o, "g");
Object.defineProperty(o, "h", { get() { return 1; } });
const e = Object.getOwnPropertyDescriptor(o, "h");
const p = { get x() { return 1; } }, c = Object.create(p);
Object.defineProperty(c, "x", { value: 5 });
console.log(d.enumerable, d.configurable, e.enumerable, e.configurable, "|", Object.create(Object.create(p)).__lookupGetter__("x") === Object.getOwnPropertyDescriptor(p, "x").get, c.__lookupGetter__("x"), "|", Object.hasOwn(Object.prototype, "__proto__"), typeof Object.getOwnPropertyDescriptor(Object.prototype, "__proto__").get);`;
// caller and arguments: who called (a non-strict caller, a strict one), eleven kinds of function; callee of a strict call
const X_CALLER = String.raw`function sloppyOuter() { return target(); }
function strictOuter() { "use strict"; return target(); }
function target() { return target.caller === null ? "null" : target.caller.name; }
const run = (f) => { try { const v = f(); return v === null ? "null" : typeof v; } catch (e) { return e.name; } };
const obj = { m() { return 1; }, get g() { return 1; } };
class K { static s() {} }
const kinds = [function () {}, () => 1, obj.m, Object.getOwnPropertyDescriptor(obj, "g").get, K, K.s, function* () {}, async function () {}, function () { "use strict"; }, Math.max, Function.prototype.bind.call(function () {}, null)];
console.log(sloppyOuter(), strictOuter(), "|", kinds.map((f) => run(() => f.caller) + "/" + run(() => f.arguments)).join(" "));
console.log(kinds.map((f) => Object.hasOwn(f, "caller") || Object.hasOwn(f, "arguments")).filter(Boolean).length, kinds.length);
function strictArgs() { "use strict"; return arguments; }
const a1 = Object.getOwnPropertyDescriptor(strictArgs(), "callee"), a2 = Object.getOwnPropertyDescriptor(strictArgs(), "callee"), fp = Object.getOwnPropertyDescriptor(Function.prototype, "caller");
console.log(a1.get === a1.set, a1.get === a2.get, a1.enumerable, a1.configurable, run(a1.get), "|", typeof fp.get, typeof fp.set, fp.get === a1.get);`;
// a function in a block: the outer var and the copy at each moment; none in strict code and in a module
const X_BLOCKS = String.raw`var log = [];
log.push(typeof window.early);
{ log.push(typeof early, typeof window.early); function early() {} log.push(typeof window.early); early = "заменили"; log.push(typeof window.early, early); }
{ late = "заменили"; function late() {} }
log.push(window.late);
console.log(log.join(" "));
const res = [];
window.put = (x) => res.push(x);
(0, eval)("put(typeof f1); { function f1() {} } put(typeof f1);");
(0, eval)('"use strict"; put(typeof f2); { function f2() {} } put(typeof f2);');
import("data:text/javascript," + encodeURIComponent("put(typeof f3); { function f3() {} } put(typeof f3);")).then(() => console.log(res.join(" ")));`;
// a call as an assignment target: parsed or not, called or not
const X_CALLS = String.raw`const parse = (c) => { try { new Function(c); return "разобрано"; } catch (e) { return e.name; } };
let calls = 0;
function get() { calls++; return {}; }
const run = (c) => { calls = 0; try { (0, eval)(c); return "да"; } catch (e) { return e.name + " " + calls; } };
console.log(["get() = 1", "get() += 1", "get()++", "get() ??= 1", "get() &&= 1", "get() ||= 1"].map((c) => parse(c) + "/" + run(c)).join(" | "), "|", parse('"use strict"; get() = 1'));`;
// document.all in eighteen operations
const X_DDA = String.raw`const all = document.all;
function def(x = "умолч") { return x === all; }
const ops = [!all, all ? 1 : 2, all || "или", all && "и", all == undefined, undefined == all, null == all, all == 0, all == false, all === undefined, Object.is(all, undefined), (all ?? 1) === all, all?.length > 0, def(all), [all].includes(undefined), typeof all, String(Boolean(all)), void 0 === all];
console.log(ops.map(String).join(" "));`;
// private fields, methods and accessors on window, location and document; a second add
const X_PRIVATE = String.raw`const run = (f) => { try { return f(); } catch (e) { return e.name; } };
class Base { constructor(o) { return o; } }
const kinds = () => [class extends Base { #f = 1; static has(o) { return #f in o; } }, class extends Base { #m() {} static has(o) { return #m in o; } }, class extends Base { get #a() { return 1; } static has(o) { return #a in o; } }];
console.log([window, location, document].map((o) => kinds().map((C) => run(() => C.has(new C(o)))).join(",")).join(" "), "|", kinds().map((C) => { const o = {}; new C(o); return run(() => new C(o)); }).join(","));`;
const X_UNSCOPABLES = String.raw`const u = Array.prototype[Symbol.unscopables];
console.log(Object.keys(u).join(","), Object.values(u).every((v) => v === true), Object.getPrototypeOf(u) === null);`;
// the error table, by the code of its first column
const X_ERRORS = String.raw`const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
const mod = (code) => import("data:text/javascript," + encodeURIComponent(code)).then(() => "ok", (e) => e.name + ": " + e.message);
const re = /a/;
Promise.all([mod("with ({}) {}"), mod("<!-- x")]).then((m) => console.log([...m, run(() => new RegExp("a{", "u")), run(() => re.compile(/c/, "g")), run(() => ({}).__defineGetter__("x", 1)), run(() => (function () { "use strict"; return arguments.callee; })()), run(() => (0, eval)('"use strict"; if (true) function f() {}')), run(() => (0, eval)("function get() { return {}; } get() = 1"))].join(" | ")));`;

// a block of the tasks without an example: its output by "tasks #index" (js blocks of the page); the tasks ask to predict
// these (Chrome, Russian context, Ashgabat)
const EXPECT = {
  'tasks #0': ['да SyntaxError да SyntaxError да да да', 'да SyntaxError да да SyntaxError да'],
  'tasks #1': ['3 своя false undefined function', 'внешний 2 function null'],
  'tasks #2': ['a%20b+c/%FC@_ AA%zz% gallym mu ', '126 1926 100 <big>x</big> <font color="&quot;red&quot;">x</font> <a href="a&b">x</a>'],
};
// reference solutions of the tasks: every "expression;   // value" line of an example must give the comment; the check is
// awaited, so a line may await too
const SOLUTIONS = {
  decodeAny: `function decodeAny(s) {
  try {
    return decodeURIComponent(s);
  } catch (e) {
    if (e instanceof URIError) return unescape(s);
    throw e;
  }
}`,
  defineGetter: `function defineGetter(obj, key, getter) {
  if (obj == null) throw new TypeError("not an object");
  if (typeof getter !== "function") throw new TypeError("getter is not a function");
  Object.defineProperty(Object(obj), key, { get: getter, enumerable: true, configurable: true });
}`,
  lookupGetter: `function lookupGetter(obj, key) {
  if (obj == null) throw new TypeError("not an object");
  for (let o = Object(obj); o !== null; o = Object.getPrototypeOf(o)) {
    const d = Object.getOwnPropertyDescriptor(o, key);
    if (d) return d.get;
  }
}`,
  cut: `function cut(s, start, length) {
  const size = s.length;
  let from = Math.trunc(start) || 0;
  if (from < 0) from = Math.max(size + from, 0);
  from = Math.min(from, size);
  const len = length === undefined ? size : Math.min(Math.max(Math.trunc(length) || 0, 0), size);
  return s.slice(from, Math.min(from + len, size));
}`,
  parseTel: String.raw`function parseTel(s) {
  const m = /(?<code>\d{3})-(?<num>\d{2})/.exec(s);
  return m ? { ...m.groups } : null;
}`,
  seesInWith: `function seesInWith(obj, name) {
  if (!(name in obj)) return false;
  const unscopables = obj[Symbol.unscopables];
  if (unscopables !== null && (typeof unscopables === "object" || typeof unscopables === "function")) {
    if (unscopables[name]) return false;
  }
  return true;
}`,
  myUnescape: `function myUnescape(string) {
  string = String(string);
  const len = string.length;
  let R = "", k = 0;
  while (k < len) {
    let C = string[k];
    if (C === "%") {
      let hexDigits = "", optionalAdvance = 0;
      if (k + 5 < len && string[k + 1] === "u") { hexDigits = string.slice(k + 2, k + 6); optionalAdvance = 5; }
      else if (k + 3 <= len) { hexDigits = string.slice(k + 1, k + 3); optionalAdvance = 2; }
      if (hexDigits !== "" && /^[0-9A-Fa-f]+$/.test(hexDigits)) { C = String.fromCharCode(parseInt(hexDigits, 16)); k += optionalAdvance; }
    }
    R += C;
    k++;
  }
  return R;
}`,
};
// wrong solutions: [the function, what is wrong, a piece of the reference solution, what stands there instead]; each must
// fail at least one line of the example
const WRONG = [
  ['decodeAny', 'unescape only', 'return decodeURIComponent(s);', 'return unescape(s);'],
  ['decodeAny', 'decodeURI', 'return decodeURIComponent(s);', 'return decodeURI(s);'],
  ['decodeAny', 'no fallback', '    if (e instanceof URIError) return unescape(s);\n', ''],
  ['decodeAny', 'the string back', 'return unescape(s);', 'return s;'],
  ['decodeAny', 'plus as a space', 'return decodeURIComponent(s);', 'return decodeURIComponent(s.replaceAll("+", " "));'],
  ['decodeAny', 'unescape before decodeURIComponent', 'return decodeURIComponent(s);', 'return decodeURIComponent(unescape(s));'],
  ['defineGetter', 'not enumerable', 'get: getter, enumerable: true, configurable: true', 'get: getter'],
  ['defineGetter', 'a data property', '{ get: getter,', '{ value: getter,'],
  ['defineGetter', 'no ToObject', 'Object.defineProperty(Object(obj), key,', 'Object.defineProperty(obj, key,'],
  ['defineGetter', 'no check of null', '  if (obj == null) throw new TypeError("not an object");\n', ''],
  ['lookupGetter', 'own properties only', 'o = Object.getPrototypeOf(o)', 'o = null'],
  ['lookupGetter', 'past a data property', 'if (d) return d.get;', 'if (d && d.get) return d.get;'],
  ['lookupGetter', 'no check of null', '  if (obj == null) throw new TypeError("not an object");\n', ''],
  ['cut', 'the length as the end', 's.slice(from, Math.min(from + len, size))', 's.slice(from, len)'],
  ['cut', 'a negative start is 0', 'if (from < 0) from = Math.max(size + from, 0);', 'if (from < 0) from = 0;'],
  ['cut', 'no length means none', 'length === undefined ? size : ', ''],
  ['cut', 'NaN is not 0', 'Math.trunc(start) || 0', 'Math.trunc(start)'],
  ['cut', 'the length is rounded', 'Math.trunc(length) || 0', 'Math.round(length) || 0'],
  ['parseTel', 'RegExp.$1 after test', String.raw`const m = /(?<code>\d{3})-(?<num>\d{2})/.exec(s);
  return m ? { ...m.groups } : null;`, String.raw`/(\d{3})-(\d{2})/.test(s);
  return { code: RegExp.$1, num: RegExp.$2 };`],
  ['parseTel', 'no null', 'return m ? { ...m.groups } : null;', 'return { ...m?.groups };'],
  ['parseTel', 'any number of digits', String.raw`(?<num>\d{2})`, String.raw`(?<num>\d+)`],
  ['parseTel', 'a shared pattern with g', String.raw`const m = /(?<code>\d{3})-(?<num>\d{2})/.exec(s);`, String.raw`const m = (parseTel.re ??= /(?<code>\d{3})-(?<num>\d{2})/g).exec(s);`],
  ['seesInWith', 'own properties only', '!(name in obj)', '!Object.hasOwn(obj, name)'],
  ['seesInWith', 'in instead of the value', 'if (unscopables[name]) return false;', 'if (name in unscopables) return false;'],
  ['seesInWith', 'a string list is read', 'if (unscopables !== null && (typeof unscopables === "object" || typeof unscopables === "function")) {', 'if (unscopables != null) {'],
  ['seesInWith', 'a function list is ignored', ' || typeof unscopables === "function"', ''],
  ['seesInWith', 'null is not checked', 'unscopables !== null && ', ''],
  ['seesInWith', 'the name is not looked for first', '  if (!(name in obj)) return false;\n', ''],
  ['myUnescape', 'k + 5 <= len', 'k + 5 < len', 'k + 5 <= len'],
  ['myUnescape', 'U is taken too', 'string[k + 1] === "u"', 'string[k + 1].toLowerCase() === "u"'],
  ['myUnescape', 'parseInt without a check', '/^[0-9A-Fa-f]+$/.test(hexDigits)', '!Number.isNaN(parseInt(hexDigits, 16))'],
  ['myUnescape', 'no advance', 'k += optionalAdvance;', ''],
  ['myUnescape', 'k + 3 < len', 'k + 3 <= len', 'k + 3 < len'],
  ['myUnescape', 'no ToString', 'string = String(string);', ''],
];
const checkable = (code, wrong) => {
  const sol = { ...SOLUTIONS, ...wrong };
  const names = Object.keys(sol).filter((n) => code.includes(`${n}(`));
  const lines = code.split('\n').map((line) => {
    const m = line.match(/^(\s*)(?!const |let |function )(\S.*?);\s*\/\/\s*(.+?)(?:\s+—.*)?$/);
    return m ? `${m[1]}await __check(${JSON.stringify(m[2])}, async () => (${m[2]}), ${JSON.stringify(m[3])});` : line;
  });
  return `async function __check(text, fn, want) {
  let got; try { got = JSON.stringify(await fn()); } catch (e) { got = "THROW " + e.name; }
  const exp = JSON.stringify((0, eval)("(" + want + ")"));
  console.log((got === exp ? "EX-OK " : "EX-BAD ") + text + " = " + got + (got === exp ? "" : ", comment: " + want));
}
${names.map((n) => sol[n]).join('\n')}
(async () => {
${lines.join('\n')}
})();`;
};

(async () => {
  const b = await chromium.launch({ headless: true, channel: 'chrome' });
  console.log(`chrome ${b.version()}`);
  let bad = 0, checked = 0;
  const check = (ok, text) => { checked++; if (!ok) bad++; if (!ok || !quiet) console.log(`${ok ? 'OK  ' : 'BAD '} ${text}`); };
  const same = (a, x) => JSON.stringify(a) === JSON.stringify(x);

  // the blocks of the lecture in page order, with the section each one is in; its own index.html
  const ctx0 = await b.newContext();
  const src = await ctx0.newPage();
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'lecture.html')));
  const items = await src.evaluate(() => [...document.querySelectorAll('h2, pre.code, .result-box')].map((el) => {
    if (el.tagName === 'H2') return { kind: 'h2', section: Number((el.textContent.match(/^(\d+)\./) || [])[1] || 0), text: el.textContent, html: el.innerHTML };
    if (el.matches('.result-box')) return { kind: 'box', lines: el.innerText.split('\n').map((s) => s.trim()).filter(Boolean) };
    return { kind: 'code', lang: el.classList.contains('js') ? 'js' : 'html', file: el.dataset.file || null, code: el.textContent, cheat: !!el.closest('.cheatsheet') };
  }));
  const lectureText = await src.evaluate(() => document.querySelector('.container').innerText);
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'student.html')));
  const notesBlocks = await src.evaluate(() => [...document.querySelectorAll('pre.code')].map((pre) => ({ js: pre.matches('.js'), file: pre.dataset.file || null, code: pre.textContent })));
  const notesText = await src.evaluate(() => document.querySelector('.container').innerText);
  await src.goto(builtSite.urlOfFile(path.join(DAY, 'tasks.html')));
  const taskBlocks = await src.evaluate(() => [...document.querySelectorAll('pre.code.js')].map((pre) => ({ code: pre.textContent, file: pre.dataset.file || null, example: !!pre.closest('.example'), box: !!(pre.nextElementSibling && pre.nextElementSibling.matches('.result-box')) })));
  const tasksText = await src.evaluate(() => document.querySelector('.container').innerText);
  await ctx0.close();
  // the whole page as text without tags: the answers of the self-check are hidden and have no innerText
  const lectureHtml = builtSite.htmlOfFile(path.join(DAY, 'lecture.html'));
  const lectureFlat = flat(lectureHtml).replace(/ :/g, ':');

  let section = 0;
  for (const it of items) { if (it.kind === 'h2') section = it.section; else it.section = section; }
  const js = items.filter((x) => x.kind === 'code' && x.lang === 'js');
  const boxes = items.filter((x) => x.kind === 'box');
  const cheat = js.find((x) => x.cheat)?.code ?? '';
  const html = items.filter((x) => x.kind === 'code' && x.lang !== 'js');
  check(js.length === 16 && js.filter((x) => x.file).length === 0 && js.filter((x) => x.cheat).length === 1 && html.length === 1 && boxes.length === 15,
    `lecture: 16 js blocks (15 with a result-box and the cheatsheet), one html block, 15 result-boxes (${js.length}, ${html.length}, ${boxes.length})`);
  const indexHtml = html[0]?.file === 'index.html' ? html[0].code : '';
  check(indexHtml.includes('<script src="main.js"></script>') && !indexHtml.includes('type="module"') && indexHtml.includes('<p id="note">Наследие языка</p>') && html[0].section === 1
    && lectureText.includes('Модуль и строгий режим отрезают почти всё это, поэтому блоки дня — обычный скрипт, без type="module".') && lectureText.includes('Блоки ниже — main.js рядом с этой страницей.'),
  'lecture 1: the index.html block of section 1 loads main.js as a classic script, not a module, and has the paragraph #note');
  const page = (main) => ({ 'index.html': indexHtml, 'main.js': main });

  // the result-boxes: the block before each one
  let last = null, n = 0;
  const blockOf = {};
  for (const it of items) {
    if (it.kind === 'h2') continue;
    if (it.kind === 'code') { last = it.cheat || it.lang !== 'js' ? null : it; continue; }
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
  const one = async (code, o) => (await runFolder(b, page(code), { lines: 1, ms: 60000, ...o })).filter((l) => !l.startsWith('#')).join(LF);
  const lines = async (code, k, o) => (await runFolder(b, page(code), { lines: k, ms: 60000, ...o })).filter((l) => !l.startsWith('#'));
  {
    const x = (await one(X_MODES)).split(' | ');
    check(same(x.slice(0, 2), ['SyntaxError/SyntaxError/SyntaxError', 'SyntaxError/SyntaxError/SyntaxError'])
      && says('А var e в catch (e) разрешён везде: B.3.4 правит правило 14.15.1 без оговорки о строгом коде, но только для простого имени — с catch ({ e }) это SyntaxError.'),
    `limits, lecture 2: var e in catch with a pattern ({ e } and [e]) is a SyntaxError in a script, strict code and a module ${JSON.stringify(x.slice(0, 2))}`);
    check(x[2] === 'да/да/да' && says('arguments.callee ломается позже, при вызове.'),
      `limits, lecture 2: a strict function with arguments.callee that is never called runs everywhere ${JSON.stringify(x[2])}`);
    check(same(x.slice(3, 6), ['да/SyntaxError/SyntaxError', 'да/SyntaxError/SyntaxError', 'да/SyntaxError/SyntaxError'])
      && says('и строгий код их запрещает (12.9.3.1, 12.9.4.1).', 'Почти всё старое — SyntaxError ещё до запуска: with (14.11.1), функция в if (B.3.3), 010 (12.9.3.1).'),
    `limits, lecture 2, 15: with inside a function, 08 and "\\101" — allowed in a script, SyntaxError in strict code and a module ${JSON.stringify(x.slice(3, 6))}`);
    check(same(x.slice(6), ['да/да/SyntaxError', 'да/да/SyntaxError']) && says('HTML-комментарий строгий скрипт пропускает, модуль — нет.') && cheat.includes('HTML-комментарий отрезает только модуль'),
      `limits, lecture 2, cheatsheet: --> at the start and <!-- after code — allowed in a script and strict code, SyntaxError in a module ${JSON.stringify(x.slice(6))}`);
  }
  {
    const x = await one(X_COMMENTS);
    check(x === '1 2 SyntaxError 5 5' && says('<!-- открывает однострочный комментарий где угодно, --> — только в начале строки, перед ним можно лишь пробелы и комментарии /* … */.', 'посреди строки --> не комментарий.'),
      `limits, lecture 6: --> is a comment at the start of the script, after spaces and comments /* */ and after a line break in a comment, not after code; <!-- anywhere ${JSON.stringify(x)}`);
  }
  {
    const out = await runFolder(b, page(X_PRAGMA), { lines: 1, trace: true, settle: 400 });
    const scripts = out.filter((l) => l.startsWith('#script')).sort();
    check(same(scripts, ['#script  a.map', '#script new.js', '#script old.js', '#script old2.js'].sort()) && out.includes('true') && !out.some((l) => l.startsWith('#log'))
      && says('Прагма //# sourceURL= даёт имя коду из eval; MDN называет старую форму //@ устаревшей — это предупреждение Firefox, а Chrome читает её молча.'),
    `limits, lecture 6: Chrome names code of eval by //@ and //# alike, reads //@ sourceMappingURL too, and logs no warning ${JSON.stringify(out)}`);
  }
  {
    const out = await runFolder(b, page(X_DISPLAY), { lines: 3, trace: true, settle: 300 });
    const fr = out.filter((l) => l.startsWith('#frames'));
    check(out[0] === 'function shown() { console.trace("след"); throw new Error("x"); }' && out.includes('Uncaught Error: x') && fr.length === 3 && fr.slice(1).every((l) => l.startsWith('#frames shown'))
      && !out.some((l) => l.includes('Красивое')) && says('displayName MDN называет нестандартным, и Chrome его не читает: в стеке — shown.') && lectureFlat.includes('MDN: Function: displayName в Chrome ни на что не влияет; раздел 11'),
    `limits, lecture 11, reference table: displayName is nowhere — not in console.log of the function, not in the frames of console.trace or of an uncaught error ${JSON.stringify(out)}`);
  }
  {
    const x = (await one(X_STATICS)).split(' | ');
    check(x[0] === 'exec:b test:c match:y matchAll:k2 replace:q replaceAll:s2 search:u split:; sub:mm' && x[1] === 'true'
      && says('Удачный поиск любым шаблоном переписывает RegExp.$1 — общее состояние на всю страницу, а неудачный /z/ оставил прежнее u.', 'RegExp.$1 переписывает любой удачный поиск;'),
    `limits, lecture 9, 17: every kind of successful search (exec, test, match, matchAll, replace, replaceAll, search, split, a subclass) sets RegExp.lastMatch, eight failed ones and a string pattern leave it ${JSON.stringify(x)}`);
  }
  {
    const x = await one(X_PATTERNS);
    check(x === Array(9).fill('ok/SE/SE').join(' ') && says('MDN называет эти формы устаревшими: в режиме Unicode — с флагом u или v — все они SyntaxError, и ошибка видна сразу.'),
      `limits, lecture 7: nine legacy pattern forms (a{, ], \\8, \\k, (?=a)*, [\\w-z], \\c0, [\\c_], a}) — fine without a flag, SyntaxError with u and with v ${JSON.stringify(x)}`);
  }
  let tagLine = '';
  {
    const [l1 = '', l2 = ''] = await lines(X_STRINGS, 2);
    const x = l1.split(' | ');
    tagLine = l2;
    check(x[0] === '0 0' && says('escape (B.2.1.1) оставляет латиницу, цифры и @*_+-./, часть меньше 256 пишет %XX, остальные — %uXXXX'),
      `limits, lecture 8: escape of all 65 536 code units keeps the ASCII word characters and @*+-./, writes %XX below 256 and %uXXXX above; unescape gives each back ${JSON.stringify(x[0])}`);
    check(x[1] === '225 0' && says('берёт начало и длину, отрицательное начало — с конца (шаг 7)'),
      `lecture 8: substr of 225 pairs (start −12…12, nine lengths) is that of the steps of B.2.2.1 ${JSON.stringify(x[1])}`);
    check(x[2] === '0 1900,1901,1950,1999,1999,100,1999,-1,NaN' && says('getYear — год минус 1900', 'setYear пропускает год через MakeFullYear (шаг 6), поэтому 99 — снова 1999.'),
      `limits, lecture 8: getYear is the year minus 1900 for years −500…3000; setYear makes 0…99 the years 1900…1999, not 100, −1 or NaN ${JSON.stringify(x[2])}`);
    check(x[3] === '<a name="<&\'&quot;>">x</a>' && says('CreateHTML заменяет в значении атрибута только " — & остался как есть.'),
      `limits, lecture 8: CreateHTML replaces only the double quote — not <, &, ' or > ${JSON.stringify(x[3])}`);
  }
  {
    const x = (await one(X_ACCESSORS)).split(' | ');
    check(x[0] === 'true true false false' && says('__defineGetter__ отвергает не-функцию (шаг 2) и делает аксессор перечисляемым и настраиваемым (шаг 3) — Object.defineProperty по умолчанию делает наоборот.'),
      `lecture 10: __defineGetter__ makes an enumerable and configurable accessor, defineProperty neither ${JSON.stringify(x[0])}`);
    check(x[1] === 'true undefined' && says('__lookupGetter__ идёт по цепочке прототипов (шаг 3.c).'),
      `limits, lecture 10: __lookupGetter__ finds the getter two prototypes up and stops at an own data property ${JSON.stringify(x[1])}`);
    check(x[2] === 'true function' && says('__proto__ — аксессор Object.prototype (20.1.3.8): у объекта без прототипа его нет.'),
      `lecture 10: __proto__ is an own accessor of Object.prototype ${JSON.stringify(x[2])}`);
  }
  {
    const [l1 = '', l2 = '', l3 = ''] = await lines(X_CALLER, 3);
    const x = l1.split(' | '), z = l3.split(' | ');
    check(x[0] === 'sloppyOuter null' && x[1] === ['null/null', ...Array(10).fill('TypeError/TypeError')].join(' ')
      && says('Chrome держит caller на Function.prototype, как и велит 10.2.4, но у обычной нестрогой function отдаёт вызвавшего (если вызвал строгий код — null) и её аргументы, а у строгой, стрелочной, метода, класса, генератора и встроенной бросает:'),
      `limits, lecture 11: caller and arguments — the caller only for an ordinary non-strict function (null when strict code called it); arrow, method, getter, class, static method, generator, async, strict, built-in and bound functions throw ${JSON.stringify(x)}`);
    check(l2 === '0 11' && says('Свойств caller и arguments у функций стандарт не даёт: 10.2.4 ставит на Function.prototype бросающие аксессоры.'),
      `limits, lecture 11: none of the eleven kinds of function has an own caller or arguments ${JSON.stringify(l2)}`);
    check(z[0] === 'true true false false TypeError' && z[1] === 'function function false' && says('У строгой функции объект arguments вместо него получает аксессор %ThrowTypeError% (10.4.4.6, шаг 8).'),
      `lecture 11: callee of a strict call is one accessor for get and set, the same in every call, not enumerable or configurable, throws; caller of Function.prototype is another accessor ${JSON.stringify(z)}`);
  }
  let blocksLine = '';
  {
    const [l1 = '', l2 = ''] = await lines(X_BLOCKS, 2);
    blocksLine = l1;
    check(l1 === 'undefined function undefined function function заменили заменили' && says('Присваивание после объявления осталось в блоке, до него — «уплыло» наружу вместе с копией.'),
      `lecture 12: a function in a block — the outer var is undefined at the start and on entering the block, gets the copy at the declaration, keeps it after an assignment in the block; an assignment before goes out ${JSON.stringify(l1)}`);
    check(l2 === 'undefined function undefined undefined undefined undefined' && lectureFlat.includes('В модуле — оба раза "undefined".') && says('у функции в блоке нестрогого кода две привязки'),
      `limits, lecture 12, self-check 2: the outer binding exists only in non-strict code — not in strict code, not in a module ${JSON.stringify(l2)}`);
  }
  {
    const x = (await one(X_CALLS)).split(' | ');
    check(same(x, ['разобрано/ReferenceError 1', 'разобрано/ReferenceError 1', 'разобрано/ReferenceError 1', 'SyntaxError/SyntaxError 0', 'SyntaxError/SyntaxError 0', 'SyntaxError/SyntaxError 0', 'SyntaxError'])
      && says('get() = 1 сначала вызвал функцию, потом бросил ReferenceError (B.3.9); для ??= такой поблажки нет — сразу SyntaxError.'),
    `limits, lecture 12: = += and ++ on a call parse, call it and throw ReferenceError; ??= &&= ||= are SyntaxErrors before the call; in strict code = too ${JSON.stringify(x)}`);
  }
  let ddaLine = '';
  {
    ddaLine = await one(X_DDA);
    check(ddaLine === 'true 2 или [object HTMLAllCollection] true true true false false false false true true true false undefined false false'
      && says('объект со слотом [[IsHTMLDDA]] ведёт себя как undefined в ToBoolean (шаг 3), IsLooselyEqual (шаг 4) и typeof (шаг 12).', 'Строгое === и ?? о слоте не знают: для них это объект.')
      && cheat.includes('document.all ложен и == null, но не === undefined'),
    `limits, lecture 13, cheatsheet: document.all in 18 operations — undefined for !, ?:, ||, &&, == null and undefined (both sides), typeof; an object for == 0, == false, ===, Object.is, ??, ?., a default parameter, includes, void 0 === ${JSON.stringify(ddaLine)}`);
  }
  {
    const x = (await one(X_PRIVATE)).split(' | ');
    check(x[0] === 'true,true,true true,true,true true,true,true' && x[1] === 'TypeError,TypeError,TypeError'
      && says('Конструктор базы вернул чужой объект, и поле #mark легло на него. Chrome против текста: по HTML на window и location это TypeError, а Chrome 158 поле добавляет.'),
    `lecture 14: Chrome against HTML 8.1.6.1 — a private field, method and accessor go onto window, location and document alike; a second add is a TypeError ${JSON.stringify(x)}`);
  }
  let unscopables = '';
  {
    const x = await one(X_UNSCOPABLES);
    unscopables = x.split(' ')[0];
    check(x.endsWith(' true true') && unscopables.split(',').length === 16 && says('У массива таких имён шестнадцать'),
      `lecture 4: Array.prototype[Symbol.unscopables] — 16 names, all true, no prototype ${JSON.stringify(x)}`);
  }

  // the error table: every row holds the message of Chrome
  const table = lectureText.slice(lectureText.indexOf('17. Ошибки дня'));
  const rows = table.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3);
  const rowOf = ['with в модуле', '<!-- в модуле', 'new RegExp("a{", "u")', 're.compile(/c/, "g")', 'o.__defineGetter__("x", 1)', 'arguments.callee в строгой функции', 'if (x) function f() {} в строгом коде', 'get() = 1'];
  {
    const errors = (await one(X_ERRORS)).split(' | ');
    const lostRows = rowOf.filter((name, i) => !rows.some((r) => r[0] === name && r[1] === errors[i]));
    check(errors.length === 8 && errors.every((e) => e !== 'ok') && lostRows.length === 0, `lecture 17: the eight rows of the error table hold the messages of Chrome, each in its row: ${lostRows.join(' | ') || 'all'}`);
    check(same(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]), ['14.11.1', 'B.1.1', 'B.1.2', 'B.2.4.1, шаг 3.a', '20.1.3.9.1, шаг 2', '10.4.4.6, шаг 8', 'B.3.3', 'B.3.9']),
      `lecture 17: the third column of the error table ${JSON.stringify(rows.filter((r) => rowOf.includes(r[0])).map((r) => r[2]))}`);
  }

  // the schemes: their words and the values they show
  {
    const svg = (name) => fs.readFileSync(path.join(DAY, name), 'utf8');
    const texts = (s) => [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&lt;/g, '<').replace(/&amp;/g, '&'));
    const label = (s) => (s.match(/aria-label="([^"]*)"/) || [])[1] ?? '';
    const w = svg('scheme-with.svg');
    check(same(texts(w), ['окружения внутри with (card)', 'что нашлось', 'объектная запись окружения, IsWithEnvironment: true', 'card', 'word: "kitap", count', 'Object.prototype', 'toString …', 'окружение скрипта',
      'var count = 100, var extra, function show', 'word → card.word', 'count = 3 → card.count', 'toString → прототип', 'var extra → сюда', 'show() создана вне with: её окружение — сразу окружение скрипта, word она не видит.',
      'Шаги 14.11.2: ToObject (2), NewObjectEnvironment (4), возврат окружения (7).'])
      && same(blockOf[3]?.lines, ['kitap 2 function', '3 100 undefined suw', 'undefined string'])
      && hasAll(label(w), ['Первой стоит объектная запись окружения: её объект — card со свойствами word и count, за ним прототип Object.prototype с toString', 'var count, равным 100, и var extra', 'Функция show создана вне with, её окружение — сразу окружение скрипта, и word она не находит']),
    'scheme 1: with (card) — the object environment record first, card and its prototype, the script below; what each name found (box of section 3)');
    const bl = svg('scheme-blocks.svg');
    check(same(texts(bl), ['момент', 'снаружи (var)', 'в блоке', 'начало скрипта', 'early = undefined', '—', 'вход в блок', 'early = undefined', 'early = function', 'объявление (копия)', 'early = function', 'early = function',
      'early = "заменили"', 'early = function', 'early = "заменили"', 'late: присвоили до объявления', 'late = "заменили"', 'late = "заменили"',
      'GlobalDeclarationInstantiation, шаги 12.b.ii.2.a.ii.2.a (var) и 12.b.ii.2.a.ii.3 (копия) — только в нестрогом коде.'])
      && blocksLine === 'undefined function undefined function function заменили заменили'
      && hasAll(label(bl), ['В окружении скрипта до начала создаётся var early со значением undefined', 'значение из блока копируется наружу', 'меняет только блочную привязку', 'наружу копируется уже строка заменили']),
    'scheme 2: a function in a block — the outer var and the block binding at five moments, as the experiment of section 12 saw them');
    const dd = svg('scheme-dda.svg');
    check(same(texts(dd), ['document.all', '[[IsHTMLDDA]]', 'ToBoolean, шаг 3', 'Boolean(all) → false', 'IsLooselyEqual, шаг 4', 'all == null → true', 'typeof, шаг 12', 'typeof all → "undefined"',
      'IsStrictlyEqual — без слота', 'all === undefined → false', '?? — без слота', 'all ?? x → сам all', 'Три операции видят undefined (B.3.6), остальные — обычный объект.'])
      && same([16, 6, 15, 9, 11].map((i) => ddaLine.replace('[object HTMLAllCollection]', 'object').split(' ')[i]), ['false', 'true', 'undefined', 'false', 'true'])
      && hasAll(label(dd), ['ToBoolean, шаг 3, даёт false', 'IsLooselyEqual, шаг 4, даёт true для document.all == null и == undefined', 'typeof, шаг 12, даёт undefined', 'а оператор ?? отдаёт сам объект']),
    'scheme 3: document.all through five operations — three see undefined, === and ?? an object (the experiment of section 13)');
  }

  // the notes: every console.log line writes its output in its comment; their blocks run next to the index.html of the lecture
  {
    const commented = (code) => code.split(LF).filter((l) => l.includes('console.log(') && l.includes('//'))
      .map((l) => l.slice(l.lastIndexOf('//') + 2).trim().split(' — ')[0]);
    check(notesBlocks.length === 3 && notesBlocks.every((x) => x.js && !x.file)
      && notesText.includes('Блоки конспекта — это main.js рядом с index.html лекции: обычный скрипт, не модуль.'),
    `student: 3 js blocks without a file name, main.js next to the index.html of the lecture (${notesBlocks.length})`);
    for (const [i, blk] of notesBlocks.entries()) {
      const want = commented(blk.code);
      const out = await runFolder(b, page(blk.code), { lines: want.length });
      if (!quiet) { console.log(`\n--- student #${i}: ${blk.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
      check(want.length === 3 && same(out, want), `student #${i}: output = comments ${JSON.stringify(out)}`);
    }
    // what the comments say after the dash: the boxes and experiments of the lecture stand behind it
    const tails = notesBlocks.flatMap((x) => x.code.split(LF).filter((l) => l.includes('console.log(') && l.includes('//')).map((l) => l.slice(l.lastIndexOf('//')).split(' — ').slice(1).join(' — ')));
    check(same(tails, ['строгий код отрезает with и 010, но не HTML-комментарий', 'with ищет имя в объекте и прототипе, Symbol.unscopables прячет values и at', 'var объявлен снаружи, а записал в card то, что там нашлось',
      'escape пишет 16-битные части, encodeURIComponent — байты UTF-8; CreateHTML меняет только кавычку', 'год минус 1900; setYear переводит 0…99 в 1900-е; неудачный поиск RegExp.$1 не тронул',
      'геттер перечисляемый; __lookupGetter__ идёт по прототипам; без прототипа нет и __proto__', 'у функции в блоке внешнее имя пусто до объявления; var e = 2 записал в параметр catch',
      'слот видят typeof, ToBoolean и ==, а === и ?? — нет', 'у обычной нестрогой функции caller — кто вызвал; f() = 1 бросает при выполнении, ??= — сразу']),
    'student: what the nine comments add is what the boxes and the experiments of the lecture showed (sections 2, 3, 4, 8, 9, 10, 11, 12, 13)');
  }

  // the notes, homework 1–4: by experiment
  const homework = [];
  const HW3 = 'function toUtf8(old) { return encodeURIComponent(unescape(old)); }';
  const HW4 = 'function total(list) { return list.length ? Math.max(0, list[0]) + total(list.slice(1)) : 0; }';
  {
    const hw1 = await one('console.log([typeof document.all, "mugallym".substr(-3, 2), new Date(1999, 0).getYear(), escape("@_ä "), eval("1; with ({}) {}")].map(String).join(" | "));');
    check(hw1 === 'undefined | ly | 99 | @_%E4%20 | undefined'
      && ['typeof document.all', '"mugallym".substr(-3, 2)', 'new Date(1999, 0).getYear()', 'escape("@_ä ")', 'eval("1; with ({}) {}")'].every((s) => notesText.includes(s)),
    `student homework 1: typeof of the slot, a negative start from the end, the year minus 1900, @ and _ kept while ä and the space are %XX, an empty with is undefined ${JSON.stringify(hw1)}`);
    const hw2 = await one(`const run = (f) => { try { f(); return "ok"; } catch (e) { return e.name + ": " + e.message; } };
console.log([run(() => /a/.compile(/b/, "g")), run(() => ({}).__defineSetter__("x", "f")), run(() => (function () { "use strict"; return arguments.callee; })()), run(() => (0, eval)("with (null) {}")), run(() => Object.prototype.__lookupGetter__.call(null, "x"))].join(" | "));`);
    check(hw2 === "TypeError: Cannot supply flags when constructing one RegExp from another | TypeError: Object.prototype.__defineSetter__: Expecting function | TypeError: 'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions or the arguments objects for calls to them | TypeError: Cannot convert undefined or null to object | TypeError: Cannot convert undefined or null to object"
      && ['/a/.compile(/b/, "g")', '({}).__defineSetter__("x", "f")', '(function () { "use strict"; return arguments.callee; })()', 'with (null) {}', 'Object.prototype.__lookupGetter__.call(null, "x")'].every((s) => notesText.includes(s)),
    `student homework 2: five errors — B.2.4.1 step 3.a, 20.1.3.9.2 step 2, 10.4.4.6 step 8, 14.11.2 step 2, 20.1.3.9.3 step 1 ${JSON.stringify(hw2)}`);
    const hw3 = await one(`${HW3}\nconst run = (f) => { try { return f(); } catch (e) { return e.name + ": " + e.message; } };\nconsole.log([toUtf8(escape("dünýä")), toUtf8(escape("😀")), run(() => decodeURIComponent(escape("ü"))), escape("😀")].join(" | "));`);
    check(hw3 === 'd%C3%BCn%C3%BD%C3%A4 | %F0%9F%98%80 | URIError: URI malformed | %uD83D%uDE00'
      && notesText.includes('Напишите toUtf8(old): строку, которую когда-то записал escape, перепишите в запись encodeURIComponent.')
      && notesText.includes('Проверьте toUtf8(escape("dünýä")) — «d%C3%BCn%C3%BD%C3%A4» и toUtf8(escape("😀")) — «%F0%9F%98%80». Почему decodeURIComponent(escape("ü")) бросает?'),
    `student homework 3: the reference toUtf8 reads with unescape and writes with encodeURIComponent, the two halves of an emoji become four bytes; %FC is no UTF-8 ${JSON.stringify(hw3)}`);
    const OLD = 'function total(list) { with (Math) return list.length ? max(0, list[0]) + arguments.callee(list.slice(1)) : 0; }';
    const hw4code = `const OLD = ${JSON.stringify(OLD)}, NEW = ${JSON.stringify(HW4)};
const inScript = (src) => { try { return String((0, eval)(src + "; total([3, -1, 4])")); } catch (e) { return e.name; } };
const inModule = (src) => import("data:text/javascript," + encodeURIComponent(src + "; globalThis.r = total([3, -1, 4]);")).then(() => String(globalThis.r), (e) => e.name);
Promise.all([inModule(OLD), inModule(NEW)]).then((m) => console.log([inScript(OLD), m[0], inScript(NEW), m[1]].join(" | ")));`;
    const hw4 = await one(hw4code);
    check(hw4 === '7 | SyntaxError | 7 | 7' && notesText.includes(OLD) && notesText.includes('Проверьте total([3, -1, 4]) — 7 — в скрипте и в модуле. Что модуль сделает со старой версией и почему?'),
      `student homework 4: the old total gives 7 in a script and is a SyntaxError in a module (with, 14.11.1); the reference without with and callee gives 7 in both ${JSON.stringify(hw4)}`);
    homework.push(hw1, hw2, hw3, hw4, HW3, HW4, OLD);
  }

  // the tasks: the blocks to predict print what EXPECT says; every line of an example holds with the reference solution,
  // every wrong solution fails at least one line (the lines run inside an async function: a classic script has no top-level await)
  const taskOutputs = [];
  const lineCount = (code) => (code.match(/await __check\(/g) || []).length;
  {
    check(taskBlocks.length === 9 && taskBlocks.filter((x) => x.example).length === 6 && taskBlocks.every((x) => !x.file && !x.box)
      && tasksText.includes('Код пишем рядом с index.html лекции: блок — это main.js, обычный скрипт, не модуль.'),
    `tasks: 9 js blocks — 6 examples, 3 to predict; no files, no result-box; main.js next to the index.html of the lecture (${taskBlocks.length})`);
    for (const [i, blk] of taskBlocks.entries()) {
      const code = blk.example ? checkable(blk.code) : blk.code;
      const want = blk.example ? null : EXPECT[`tasks #${i}`];
      const out = await runFolder(b, page(code), { lines: want ? want.length : lineCount(code) });
      if (!quiet) { console.log(`\n--- tasks #${i}${blk.example ? ' (example)' : ''}: ${blk.code.split(LF)[0].slice(0, 70)}`); for (const l of out) console.log(`    > ${l}`); }
      if (blk.example) {
        for (const l of out.filter((x) => x.startsWith('EX-'))) check(l.startsWith('EX-OK'), `tasks #${i} example: ${l.slice(l.indexOf(' ') + 1)}`);
        check(out.length > 0 && out.every((l) => l.startsWith('EX-')) && out.length === lineCount(code), `tasks #${i} example runs with the reference solution: ${out.length} lines`);
      } else { check(!!want && same(out, want), `tasks #${i} ${blk.code.split(LF)[0].slice(0, 60)}: ${JSON.stringify(out)}`); taskOutputs.push(...out); }
    }
    const counts = taskBlocks.filter((x) => x.example).map((x) => lineCount(checkable(x.code)));
    check(same(counts, [7, 7, 7, 5, 9, 9]), `tasks: the examples have 7, 7, 7, 5, 9 and 9 lines ${JSON.stringify(counts)}`);
    for (const [name, what, from, to] of WRONG) {
      const blk = taskBlocks.find((x) => x.example && x.code.includes(`${name}(`));
      const ok = !!blk && SOLUTIONS[name].split(from).length === 2;
      const out = ok ? await runFolder(b, page(checkable(blk.code, { [name]: SOLUTIONS[name].replace(from, () => to) })), { lines: lineCount(checkable(blk.code)), ms: 3000 }) : [];
      const failed = out.filter((l) => l.startsWith('EX-BAD') || l.startsWith('Uncaught')).length;
      check(ok && failed > 0, `tasks, wrong solution of ${name} — ${what}: the example rejects it (${ok ? `${failed} lines` : 'the piece is not in the reference solution'})`);
    }
  }

  // the tasks: the experiments of the criteria
  {
    const t1 = await one(`const mod = (code) => import("data:text/javascript," + encodeURIComponent(code)).then(() => "да", (e) => e.name);
Promise.all(["x = 017", "x = 0o17", "--> c", "x = 1 <!-- 2", "var a = 1; a --> 0", "try {} catch (e) { var e; }", "if (true) function f() {}", "for (var i = 0 in {});"].map(mod)).then((m) => console.log(m.join(" ")));`);
    check(t1 === 'SyntaxError ReferenceError SyntaxError SyntaxError да да SyntaxError SyntaxError',
      `task 1: as a module — 017, both HTML comments, a function in if and an initializer in for-in are SyntaxErrors, x = 0o17 a ReferenceError (no x, strict code); a-- > 0 and var e in catch (e) stay ${JSON.stringify(t1)}`);
    const t2 = await one(`const run = (f) => { try { return f(); } catch (e) { return e.name; } };
const a = { [Symbol.unscopables]: {} }, b = { [Symbol.unscopables]: Object.create(null) };
let r1, r2;
with (a) r1 = toString();
with (b) r2 = toString();
console.log(r1, r2, run(() => { with ([]) return includes; }), run(() => { with ([]) return typeof includes; }));`);
    check(t2 === '[object Undefined] [object Object] ReferenceError undefined',
      `task 2: a list with a prototype hides toString — it goes out and runs without this; a list without one does not; includes is a ReferenceError, typeof includes "undefined" ${JSON.stringify(t2)}`);
    const t3 = await one('console.log([0, 26, 99, 99.9, 100, -1].map((y) => { const d = new Date(2026, 0); d.setYear(y); return d.getFullYear(); }).join(), unescape("%"), unescape("%zz"), "mugallym".substr(3, -1) === "");');
    check(t3 === '1900,1926,1999,1999,100,-1 % %zz true', `task 3: setYear makes 0…99 the 1900s and leaves 100 and −1; a lone % and %zz stay ${JSON.stringify(t3)}`);
    const t4 = await one(`${SOLUTIONS.decodeAny}
const run = (f) => { try { return f(); } catch (e) { return e.name; } };
console.log(escape("Ã¤"), decodeAny(escape("Ã¤")), unescape(escape("Ã¤")), run(() => decodeURIComponent("%FC")), run(() => decodeURIComponent("%E4%20")), unescape("%zz"));`);
    check(t4 === '%C3%A4 ä Ã¤ URIError URIError %zz', `task 4: escape("Ã¤") is %C3%A4, which decodeAny reads as ä; %FC and %E4%20 are no UTF-8 ${JSON.stringify(t4)}`);
    const t5 = await one(`${SOLUTIONS.defineGetter}
const g = function () { return 1; }, a = {}, b = {}, c = {};
defineGetter(a, "x", g); b.__defineGetter__("x", g); Object.defineProperty(c, "x", { get: g });
const same = (p, q) => ["get", "set", "enumerable", "configurable"].every((k) => p[k] === q[k]);
const d = (o) => Object.getOwnPropertyDescriptor(o, "x");
console.log(same(d(a), d(b)), d(c).enumerable, d(c).configurable);`);
    check(t5 === 'true false false', `task 5: defineGetter and __defineGetter__ leave the same descriptor; defineProperty with get alone — neither enumerable nor configurable ${JSON.stringify(t5)}`);
    const t6 = await one(`${SOLUTIONS.cut}
let seed = 19; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
const odd = [NaN, Infinity, -Infinity, undefined, -0, 0.5, -2.5, 1e9, -1e9];
const arg = () => (rnd(3) ? rnd(25) - 12 + (rnd(4) ? 0 : rnd(10) / 10) : odd[rnd(odd.length)]);
let bad = 0; for (let i = 0; i < 1000; i++) { const s = ["mugallym", "", "😀ab", "kitap"][rnd(4)], a = arg(), l = arg(); if (cut(s, a, l) !== s.substr(a, l)) bad++; }
console.log(bad);`);
    check(t6 === '0', `task 6: cut and substr agree on 1000 random sets with NaN, ±Infinity, undefined, −0 and fractions ${JSON.stringify(t6)}`);
    const t7 = await one(`${SOLUTIONS.parseTel}\n` + String.raw`parseTel("555-77");
const a = RegExp.$1;
parseTel("нет");
const re = /(?<code>\d{3})-(?<num>\d{2})/g, shared = (s) => { const m = re.exec(s); return m ? m.groups.code : null; };
console.log(a, RegExp.$1, RegExp.lastMatch, "|", JSON.stringify([shared("tel 812-34"), shared("нет номера"), shared("1234-567"), "993-12 и 812-34".match(/\d{3}-\d{2}/g).map(shared)]));`);
    check(t7 === '555 555 555-77 | ["812",null,"234",[null,"812"]]', `task 7: parseTel sets RegExp.$1 too, and a failed search leaves it; a shared pattern with g keeps lastIndex — only the last line of the example breaks ${JSON.stringify(t7)}`);
    const t8 = await one(`${SOLUTIONS.seesInWith}
const real = new Function("o", "with (o) { try { a; return true; } catch (e) { return false; } }");
let seed = 13; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
const pick = () => [undefined, null, 0, 1, true, "", "x"][rnd(7)];
const list = () => [undefined, null, "a", { a: pick() }, Object.assign(function () {}, { a: pick() }), Object.create({ a: pick() })][rnd(6)];
let bad = 0; for (let i = 0; i < 10000; i++) { const proto = rnd(3) ? {} : null; if (proto && rnd(2)) proto.a = pick(); const o = Object.create(proto); if (rnd(2)) o.a = pick(); if (rnd(2)) o[Symbol.unscopables] = list(); else if (proto && rnd(2)) proto[Symbol.unscopables] = list(); if (seesInWith(o, "a") !== real(o)) bad++; }
const log = [], list2 = new Proxy({ a: false }, { get(t, k) { log.push("list get " + String(k)); return t[k]; } });
const p = new Proxy({ a: 1, [Symbol.unscopables]: list2 }, { has(t, k) { log.push("has " + String(k)); return k in t; }, get(t, k, r) { log.push("get " + String(k)); return Reflect.get(t, k, r); } });
new Function("p", "with (p) { typeof a; }")(p);
const withLog = log.splice(0);
seesInWith(p, "a");
const mine = log.splice(0);
const p2 = new Proxy({ a: 1 }, { has(t, k) { log.push("has " + String(k)); return k in t; }, get(t, k, r) { log.push("get " + String(k)); return Reflect.get(t, k, r); }, set(t, k, v, r) { log.push("set " + String(k)); return Reflect.set(t, k, v, r); } });
new Function("p", "with (p) { a = 2; }")(p2);
console.log(bad, JSON.stringify(withLog), JSON.stringify(mine) === JSON.stringify(withLog.slice(0, 3)), JSON.stringify(log));`);
    check(t8 === '0 ["has a","get Symbol(Symbol.unscopables)","list get a","get a"] true ["has a","get Symbol(Symbol.unscopables)","set a"]',
      `task 8: seesInWith and a real with agree on 10 000 random objects; with asks has, then get of Symbol.unscopables, then get of the name in the list — seesInWith the same three; Chrome against the text — no second has when reading (9.1.1.2.6, step 2) or writing (9.1.1.2.5, step 2) ${JSON.stringify(t8)}`);
    const t9 = await one(`${SOLUTIONS.myUnescape}
let seed = 29; const rnd = (k) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % k; };
const chars = "%%%uU0123456789aAfFgGzZ";
let bad = 0; for (let i = 0; i < 20000; i++) { let s = ""; const n = rnd(12); for (let j = 0; j < n; j++) s += chars[rnd(chars.length)]; if (myUnescape(s) !== unescape(s)) bad++; }
console.log(bad, unescape("%u004"), unescape("%%41"), unescape("%u004G1"));`);
    check(t9 === '0 %u004 %A %u004G1', `task 9: myUnescape and unescape agree on 20 000 random strings of %, u, U, digits and letters; %u004 stays, %%41 is %A ${JSON.stringify(t9)}`);
    taskOutputs.push(t2, t3, t4, t7, t9);
  }
  await b.close();

  // ECMA-262 2026, HTML of 2 December 2026 and the MDN pages of the plan
  const spec = fs.readFileSync(SPEC, 'utf8');
  const f = (id) => flat(clause(spec, id));
  // the number of a clause; an annex is its letter ("Annex B (normative)" → "B")
  const num = (id) => { const m = clause(spec, id).match(/<span class="secnum">([^<]+)/); return m ? m[1].replace(/^Annex /, '').trim() : undefined; };
  const at = (id, needle) => stepPaths(clause(spec, id), needle);
  const htmlLs = flat(fs.readFileSync(HTML_LS, 'utf8'));
  const mdn = (p) => fs.readFileSync(path.join(MDN_DIR, p.toLowerCase(), 'index.md'), 'utf8');
  const mdnCommit = fs.readFileSync(path.join(MDN_DIR, 'COMMIT'), 'utf8').trim();
  console.log(`MDN ${mdnCommit}`);
  const plain = (md) => md.replace(/\n[ \t]*\/\/ /g, ' ').replace(/\{\{\w+\("[^"]*",\s*"([^"]+)"[^)]*\)\}\}/g, '$1').replace(/\{\{\w+\("([^"]+)"\)\}\}/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`/g, '').replace(/\*\*/g, '').replace(/\b_([^_]+)_\b/g, '$1').replace(/\s+/g, ' ');
  const mdRows = fs.readFileSync(path.join(ROOT, 'docs/coverage/mdn-javascript.csv'), 'utf8').split('\n').map(csvLine);
  const spRows = fs.readFileSync(path.join(ROOT, 'docs/coverage/ecma262.csv'), 'utf8').split('\n').map(csvLine);
  const dayMdn = mdRows.filter((c) => c[5] === '3' && c[6] === '31');
  const daySpec = spRows.filter((c) => c[6] === '3' && c[7] === '31');
  const md = Object.fromEntries(dayMdn.map((c) => [c[0], mdn(c[0].replace(/^Web\/JavaScript\//, ''))]));
  const M = Object.fromEntries(Object.entries(md).map(([k, v]) => [k, plain(v)]));
  const R = 'Web/JavaScript/Reference/';
  const G = R + 'Global_Objects/';
  const lt = tight(lectureText);
  const annexes = between(spec, 'sec-additional-ecmascript-features-for-web-browsers', 'sec-colophon');
  const annexE = flat(between(spec, 'sec-corrections-and-clarifications-in-ecmascript-2015-with-possible-compatibility-impact', 'sec-additions-and-changes-that-introduce-incompatibilities-with-prior-editions'));
  const annexF = flat(between(spec, 'sec-additions-and-changes-that-introduce-incompatibilities-with-prior-editions', 'sec-colophon'));

  // every English quote of the lecture is in 14.11, 14.15.1, the annexes, 8.1.6.1 of HTML, the MDN pages, the output of
  // Chrome or the code of the lecture; the quotes it gives to MDN and the specifications stand in their places and pages
  {
    const corpus = tight([flat(between(spec, 'sec-with-statement', 'sec-switch-statement')), f('sec-try-statement-static-semantics-early-errors'), flat(annexes), htmlLs, ...Object.values(M), ...outputs, ...js.map((x) => x.code)].join(' '));
    // an English quote: starts with a Latin letter, has no Cyrillic and is longer than three letters
    const quotes = [...lectureText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const missing = quotes.filter((x) => !corpus.includes(x));
    check(quotes.length === 12 && missing.length === 0, `quotes: the English quotes of the lecture (${quotes.length}), not found in ECMA-262 (14.11, 14.15.1, the annexes), HTML 8.1.6.1, the 37 MDN pages, the output of Chrome or the code: ${missing.join(' | ') || 'none'}`);
    const fromMdn = [
      ['MDN объясняет зачем: «ECMAScript 2015 introduces a values property on Array.prototype»', R + 'Statements/with', 'However, ECMAScript 2015 introduces a values property on Array.prototype (so it will be available on every array)'],
      ['MDN: «Avoid using these static properties».', R + 'Deprecated_and_obsolete_features', 'Avoid using these static properties, as they can cause issues when interacting with external code'],
      ['Устаревшее на месте, а Object.observe, watch, arity и quote из таблиц MDN «Obsolete features» удалены.', R + 'Deprecated_and_obsolete_features', '## Obsolete features These obsolete features have been entirely removed from JavaScript'],
    ];
    const lostMdn = fromMdn.filter(([inLecture, p, quote]) => !lt.includes(tight(inLecture)) || !tight(M[p] ?? '').includes(tight(quote))).map(([, p, quote]) => `${p} «${quote.slice(0, 30)}»`);
    check(lostMdn.length === 0, `quotes: ${fromMdn.length} quotes the lecture gives to MDN stand in their places and on their pages (with, Deprecated and obsolete features twice): ${lostMdn.join(' | ') || 'all'}`);
    const fromSpec = [
      ['Примечание 1 к 14.11: «Use of the Legacy with statement is discouraged in new ECMAScript code» — и советует деструктуризацию.', f('sec-with-statement'), 'Note 1 Use of the Legacy with statement is discouraged in new ECMAScript code. Consider alternatives that are permitted in both strict mode code and non-strict code, such as destructuring assignment.'],
      ['Начало приложения B: «required when the ECMAScript host is a web browser» и «normative but optional if the ECMAScript host is not a web browser».', f('sec-additional-ecmascript-features-for-web-browsers'), 'The ECMAScript language syntax and semantics defined in this annex are required when the ECMAScript host is a web browser. The content of this annex is normative but optional if the ECMAScript host is not a web browser.'],
      ['И примечание: «Programmers should not use or assume the existence of these features and behaviours when writing new ECMAScript code».', f('sec-additional-ecmascript-features-for-web-browsers'), 'Programmers should not use or assume the existence of these features and behaviours when writing new ECMAScript code.'],
      ['Расширение «is not allowed when parsing source text using the goal symbol Module».', f('sec-html-like-comments'), 'The syntax and semantics of 12.4 is extended as follows except that this extension is not allowed when parsing source text using the goal symbol Module'],
      ['но «none of these extensions change the syntax of Unicode patterns»: с флагом u всё это — SyntaxError.', f('sec-regular-expressions-patterns'), 'none of these extensions change the syntax of Unicode patterns recognized when parsing with the [UnicodeMode] parameter present on the goal symbol'],
      ['Сам стандарт таких объектов не создаёт: «the document.all object in web browsers is a host-defined exotic object with this slot that exists for web compatibility purposes».', f('sec-IsHTMLDDA-internal-slot'), 'Objects with an [[IsHTMLDDA]] internal slot are never created by this specification. However, the document.all object in web browsers is a host-defined exotic object with this slot that exists for web compatibility purposes.'],
      ['а стандарт HTML (8.1.6.1) задаёт его так: «If O is a WindowProxy object, or implements Location, then return ThrowCompletion(a new TypeError)».', htmlLs, '8.1.6.1 HostEnsureCanAddPrivateElement(O) JavaScript contains an implementation-defined HostEnsureCanAddPrivateElement(O) abstract operation. User agents must use the following implementation: [JAVASCRIPT] If O is a WindowProxy object, or implements Location, then return ThrowCompletion(a new TypeError).'],
    ];
    const lostSpec = fromSpec.filter(([inLecture, where, quote]) => !lt.includes(tight(inLecture)) || !hasNows(where, [quote])).map(([inLecture]) => inLecture.slice(0, 40));
    check(lostSpec.length === 0, `quotes: ${fromSpec.length} quotes of the specifications stand in their places and in their own clauses (14.11 note 1, B twice, B.1.1, B.1.2, B.3.6, HTML 8.1.6.1): ${lostSpec.join(' | ') || 'all'}`);
  }

  // the MDN texts the lecture retells (MDN of 02.12.2026)
  {
    const dep = M[R + 'Deprecated_and_obsolete_features'];
    check(dep.includes('These deprecated features can still be used') && dep.includes('These obsolete features have been entirely removed from JavaScript and can no longer be used') && says('MDN делит старое на устаревшее — оно работает — и удалённое.'),
      'MDN Deprecated and obsolete features: deprecated features still work, obsolete ones are removed — as the lecture retells');
    const obsolete = dep.slice(dep.indexOf('## Obsolete features'));
    check(hasAll(obsolete, ['| Object.observe() |', '| Object.prototype.watch() |', "Functions' arity property is obsolete", 'String.prototype.quote was removed in Firefox 37']),
      'MDN Deprecated and obsolete features: Object.observe, watch, arity and quote are in the part «Obsolete features»');
    check(hasAll(dep, ['In Unicode-aware mode, they are all syntax errors', 'Lookahead assertions can have quantifiers', 'Backreferences that do not refer to an existing capturing group become legacy octal escapes',
      'character ranges where one boundary is a character class make the - become a literal character', 'An escape sequence that\'s not recognized becomes an "identity escape"', 'The sequence \\k within a regex that doesn\'t have any named capturing groups is treated as an identity escape',
      'The syntax characters ], {, and } may appear literally without escaping']),
    'MDN Deprecated and obsolete features: the legacy pattern forms of section 7 and «In Unicode-aware mode, they are all syntax errors»');
    check(dep.includes('The caller property of functions and the arguments.callee property are deprecated and unavailable in strict mode'), 'MDN Deprecated and obsolete features: caller and arguments.callee are deprecated and not in strict mode');
    check(M[G + 'Function/displayName'].includes('Among browsers, only the Firefox console utilizes this property') && md[G + 'Function/displayName'].includes('{{Non-standard_Header}}'),
      'MDN Function: displayName — non-standard, only the console of Firefox uses it');
    check(M[R + 'Errors/Deprecated_source_map_pragma'].includes('Warning: SyntaxError: Using //@ to indicate sourceURL pragmas is deprecated. Use //# instead') && M[R + 'Errors/Deprecated_source_map_pragma'].includes('JavaScript execution won\'t be halted'),
      'MDN Deprecated_source_map_pragma: //@ is a warning that does not halt execution');
    check(M[R + 'Errors/Already_has_pragma'].includes('occurs when a source map has been specified more than once for a given JavaScript source') && lectureFlat.includes('вторая прагма source map (Firefox); раздел 6'),
      'MDN Already_has_pragma: the warning of a second source map, as the reference table says');
    const footerTitles = [R + 'Deprecated_and_obsolete_features', R + 'Statements/with', R + 'Functions/arguments/callee', G + 'escape', G + 'String/substr', G + 'Function/caller'].map((p) => (md[p].match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, ''));
    check(same(footerTitles, ['Deprecated and obsolete features', 'with', 'arguments.callee', 'escape()', 'String.prototype.substr()', 'Function.prototype.caller'])
      && lectureFlat.includes('(Deprecated and obsolete features, with, arguments.callee, escape(), String.prototype.substr(), Function.prototype.caller и другие страницы справочника, авторы — Mozilla Contributors)'),
    `MDN: the six pages the footer names are the pinned ones, by their titles ${JSON.stringify(footerTitles)}`);
    check(/^[0-9a-f]{40} 2026-12-02T/.test(mdnCommit) && dayMdn.every((c) => c[0] in md), `MDN is the pinned copy of 02.12.2026, all ${dayMdn.length} pages of the plan`);
  }

  // the notes: their English quotes are in the corpus, the ones of ECMA-262 and MDN in their places and their own clause or
  // page; what they retell; the rows of their tables (the steps are in the list below); the footer
  {
    const ns = tight(notesText);
    const corpus = tight([flat(between(spec, 'sec-with-statement', 'sec-switch-statement')), flat(annexes), htmlLs, ...Object.values(M), ...outputs, ...homework, ...js.map((x) => x.code), ...notesBlocks.map((x) => x.code)].join(' '));
    const nquotes = [...notesText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const nmissing = nquotes.filter((x) => !corpus.includes(x));
    const places = [
      ['«Use of the Legacy with statement is discouraged in new ECMAScript code» (14.11, примечание 1) — вместо with деструктуризация.', f('sec-with-statement'), 'Use of the Legacy with statement is discouraged in new ECMAScript code. Consider alternatives that are permitted in both strict mode code and non-strict code, such as destructuring assignment.'],
      ['MDN о RegExp.$1 и соседях: «Avoid using these static properties»', M[R + 'Deprecated_and_obsolete_features'], 'Avoid using these static properties'],
      ['Примечание к приложению B: «Programmers should not use or assume the existence of these features and behaviours when writing new ECMAScript code».', f('sec-additional-ecmascript-features-for-web-browsers'), 'Programmers should not use or assume the existence of these features and behaviours when writing new ECMAScript code.'],
    ];
    const nlost = places.filter(([inNotes, where, quote]) => !ns.includes(tight(inNotes)) || !hasNows(where ?? '', [quote])).map(([, , quote]) => quote.slice(0, 40));
    // four: three quotes and the answer «d%C3%BCn%C3%BD%C3%A4» of homework 3, which is in its output
    check(nquotes.length === 4 && nmissing.length === 0 && nlost.length === 0,
      `student: the English quotes of the notes (${nquotes.length}) are in ECMA-262, HTML, MDN, the output of Chrome or the code (not found: ${nmissing.join(' | ') || 'none'}); two of ECMA-262 (14.11 note 1, the note of B) and one of MDN in their places (lost: ${nlost.join(' | ') || 'none'})`);
    const told = ['Выжимка лекции: три режима и with, старые методы и их замены, нестрогий код и браузер.', 'Стандарт не выбрасывает старое: приложение B обязательно для браузера, а модуль и строгий код отрезают почти всё.',
      'with ставит объект в цепочку окружений, Symbol.unscopables прячет от него имена.', 'но escape и encodeURIComponent пишут разное, а document.all ложен и равен null.', 'Модуль строг всегда: ни with, ни HTML-комментариев.',
      'Значение with с пустым телом — undefined (приложение F).', 'их переписывает любой удачный поиск на странице, а в ECMA-262 их нет.', 'Замены: escape → encodeURIComponent, substr → slice, getYear → getFullYear, __defineGetter__ → get в литерале.',
      'Меняя кодировку, меняйте и чтение: decodeURIComponent не читает %FC.', 'Своих caller и arguments у функций нет — это аксессоры Function.prototype; у строгой функции arguments.callee бросает.',
      'Chrome против HTML (8.1.6.1): приватное поле на window и location добавляется, хотя должен быть TypeError.'];
    check(told.every((s) => notesText.includes(s)), `student: the sentences the notes retell from the lecture (checked above): missing ${told.filter((s) => !notesText.includes(s)).join(' | ') || 'none'}`);
    const rowsOf = notesText.split(LF).map((l) => l.split('\t').map((x) => x.trim())).filter((r) => r.length === 3 && r[0] !== 'Что');
    const wantRows = [
      ['with', '14.11.2: 2, 4, 7', 'ToObject; объектная запись окружения поверх текущей; окружение возвращается'],
      ['поиск имени', '9.1.1.2.1: 2, 5–6', 'HasProperty вместе с прототипом; отмеченное в Symbol.unscopables не видно'],
      ['строгий код', '14.11.1; 12.9.3.1, 12.9.4.1', 'with, 010, 08, "\\101" — SyntaxError до запуска'],
      ['HTML-комментарии', 'B.1.1', '<!-- — где угодно, --> — в начале строки; в модуле — SyntaxError'],
      ['escape', 'B.2.1.1: 4, 6.c.ii', 'латиница, цифры и @*_+-./ — как есть; меньше 256 — %XX, остальное — %uXXXX'],
      ['substr', 'B.2.2.1: 7', 'начало и длина; отрицательное начало — с конца'],
      ['getYear, setYear', 'B.2.3.1: 5; B.2.3.2: 6', 'год минус 1900; MakeFullYear: 0…99 — 1900-е'],
      ['__defineGetter__', '20.1.3.9.1: 2, 3', 'не функция — TypeError; аксессор перечисляемый и настраиваемый'],
      ['функция в блоке', '16.1.7: 12.b.ii.2.a.ii.2.a, 12.b.ii.2.a.ii.3', 'внешний var — undefined; при объявлении — копия; только нестрогий код'],
      ['var e в catch (e)', '14.15.1; B.3.4', 'только простое имя, и в строгом коде тоже; запись — в параметр'],
      ['document.all', '7.1.2: 3; 7.2.13: 4; 13.5.3.1: 12', 'ложен, == null, typeof — "undefined"'],
      ['вызов слева от =', 'B.3.9', '=, +=, ++ — вызов и ReferenceError; ??= и &&= — SyntaxError'],
    ];
    const badRows = wantRows.filter((r, i) => !same(rowsOf[i], r)).map((r) => r.slice(0, 2).join(' '));
    check(rowsOf.length === 12 && badRows.length === 0, `student: the 12 rows of its three tables — the steps of the lecture and what they do: ${badRows.join(' | ') || 'all'}`);
    const notesHtml = builtSite.htmlOfFile(path.join(DAY, 'student.html'));
    const nFooter = notesHtml.slice(notesHtml.indexOf('<div class="sources">'));
    const nTitles = [R + 'Deprecated_and_obsolete_features', R + 'Statements/with', G + 'escape', G + 'String/substr', G + 'Date/getYear'].map((p) => (md[p].match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, ''));
    check(same(nTitles, ['Deprecated and obsolete features', 'with', 'escape()', 'String.prototype.substr()', 'Date.prototype.getYear()'])
      && flat(nFooter).includes('(Deprecated and obsolete features, with, escape(), String.prototype.substr(), Date.prototype.getYear(), авторы — Mozilla Contributors)') && nFooter.includes('авторы — Mozilla Contributors')
      && ['спецификация <a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a>', '<a href="https://html.spec.whatwg.org/multipage/webappapis.html#the-hostensurecanaddprivateelement-implementation">HTML Living Standard</a>'].every((s) => nFooter.replace(/\s+/g, ' ').includes(s))
      && (notesHtml.match(/developer\.mozilla\.org/g) || []).length === 1 && !/tc39\.es\/ecma262\/2026\/#/.test(notesHtml) && !/<(strong|em)>/.test(notesHtml.slice(notesHtml.indexOf('<div class="container'), notesHtml.indexOf('<div class="sources">'))),
    `student: the footer names the five MDN pages by their titles, ECMA-262 2026 and the HTML Living Standard; MDN is linked once; numbers without links; no bold or italics ${JSON.stringify(nTitles)}`);
  }

  // the tasks: their quotes in place, the titles and goals, the conditions and criteria, the minutes, the links, the footer
  {
    const corpus = tight([flat(annexes), ...Object.values(M), ...outputs, ...taskOutputs, ...js.map((x) => x.code), ...taskBlocks.map((x) => x.code)].join(' '));
    const tq = [...tasksText.matchAll(/«([A-Za-z][^»]*)»/g)].map((m) => tight(m[1])).filter((x) => !/[а-яё]/i.test(x) && x.length > 3);
    const tmissing = tq.filter((x) => !corpus.includes(x));
    const tt = tight(tasksText);
    const inPlace = tt.includes(tight('Текст обещает: «each escape sequence of the sort that might be introduced by the escape function is replaced with the code unit that it represents».'))
      && hasNows(f('sec-unescape-string'), ['It computes a new version of a String value in which each escape sequence of the sort that might be introduced by the escape function is replaced with the code unit that it represents'])
      && tt.includes(tight('почему MDN советует «Avoid using these static properties»')) && M[R + 'Deprecated_and_obsolete_features'].includes('Avoid using these static properties');
    check(tq.length === 2 && tmissing.length === 0 && inPlace, `tasks: the quotes in Latin letters — B.2.1.2 and MDN, in their places (not found: ${tmissing.join(' | ') || 'none'}; in place: ${inPlace})`);
    const flatTasks = tasksText.replace(/\s+/g, ' ');
    const asks = ['для каждого SyntaxError назван раздел: 12.9.3.1, 12.9.4.1, 14.15.1 или B.3.3;', 'объяснено, почему 1 <!-- 2 и a --> 0 не бросают, хотя устроены по-разному: первое — комментарий где угодно, второе — a-- и > (B.1.1);',
      'сказано, что изменится, если те же строки запустить модулем, и почему x = 0o17 там — ReferenceError.', 'для at и includes названы шаги 5–6 раздела 9.1.1.2.1 и сказано, почему typeof includes — не ReferenceError;',
      'объяснено, почему y: false имя не прячет (шаг 6.a);', 'сказано, зачем у списка нет прототипа (23.1.3.41, шаг 1): проверено, что toString() внутри with ({ [Symbol.unscopables]: {} }) уходит наружу и печатает «[object Undefined]».',
      'для unescape назван шаг B.2.1.2, из-за которого %zz и одинокий % остаются собой (5.b.vi);', 'для трёх substr названы шаги B.2.2.1: 7, 9, 10, 11;', 'объяснено, почему setYear(26) дал 1926, а setYear(100) — 100 (B.2.3.2, шаг 6).',
      'Напишите decodeAny(s): сначала decodeURIComponent; если он бросил URIError — unescape.', 'объяснено, почему decodeURIComponent бросает на «%FC» и на «%E4%20»: это не байты UTF-8;', 'объяснено по B.2.1.2 (шаг 5.b.vi), почему unescape("%zz") возвращает «%zz»;',
      'найдена строка, которую decodeAny читает не так: escape("Ã¤") — «%C3%A4», а прочитается «ä»; сказано, почему старую и новую запись без пометки не различить.',
      'Напишите defineGetter(obj, key, getter) — замену __defineGetter__ через Object.defineProperty, и lookupGetter(obj, key) — замену __lookupGetter__. Атрибуты, ошибки и поиск по цепочке — как в 20.1.3.9.1 и 20.1.3.9.3.',
      'у каждой проверки подписан шаг: 20.1.3.9.1, шаги 1–3; 20.1.3.9.3, шаги 1 и 3.b–3.c;', 'объяснено, почему Object.defineProperty с одним get дал бы неперечисляемый аксессор;', 'проверено, что для тех же аргументов defineGetter и __defineGetter__ оставляют одинаковые дескрипторы.',
      'Напишите cut(s, start, length) через slice: тот же результат, что у s.substr(start, length), при любых аргументах.', 'у каждой ветки подписан шаг B.2.2.1: 5–8, 9–10, 11;',
      'объяснено, почему slice(start, length) не годится: второй аргумент slice — конец, а отрицательный считается с конца;', 'проверено на 1000 случайных наборах (с NaN, ±Infinity, дробями), что cut и substr совпадают.',
      'Напишите parseTel(s): первая запись вида «812-34» в строке — объект { code, num } из именованных групп, или null.', 'объяснено, почему oldTel("нет номера") вернул прошлый номер: неудачный поиск статические свойства не трогает;',
      'сказано, что parseTel тоже переписывает RegExp.$1, — проверено; почему MDN советует «Avoid using these static properties»;', 'объяснено, почему шаблон с флагом g, вынесенный из функции, сломал бы последнюю строку.',
      'напишите seesInWith(obj, name): найдёт ли with (obj) имя name в объекте — вместе с его прототипами, — а не снаружи. Без with и eval.', 'у каждой ветки подписан шаг 9.1.1.2.1: 2–3, 5, 6, 6.a–6.b, 7;',
      'проверено на 10 000 случайных объектах против настоящего with (new Function с with внутри): ответы совпадают;', 'объяснено через Proxy, в каком порядке with спрашивает объект: has, потом get для Symbol.unscopables, потом get для имени в списке;',
      'найдено, где Chrome спрашивает меньше текста: при чтении и записи второго has нет, хотя его требуют 9.1.1.2.6 и 9.1.1.2.5 (шаг 2 в обоих).', 'напишите myUnescape(string) без unescape.',
      'у каждой ветки подписан шаг B.2.1.2: 1, 5.b.iii, 5.b.iv, 5.b.vi;', 'проверено на 20 000 случайных строках из «%», «u», цифр и букв, что myUnescape и unescape совпадают;',
      'объяснено, почему «%u004» остаётся собой (шаг 5.b.iii: k + 5 < len) и почему «%%41» — это «%A».', 'Каждое «почему» — с номером раздела и шага.', 'Открыта спецификация tc39.es/ecma262/2026 и консоль Chrome.'];
    const titles = [...fs.readFileSync(path.join(DAY, 'tasks.mdx'), 'utf8').matchAll(/<Task title="([^"]+)"[^>]*>\n<Goal>([^<]+)<\/Goal>/g)].map((m) => `${m[1]}: ${m[2]}`);
    check(same(titles, ['1. Три режима: знать, что пропускает нестрогий скрипт и что отрезает строгий код.', '2. with и unscopables: находить имя внутри with так, как HasBinding.',
      '3. Старые методы строк и дат: предсказывать escape, unescape, substr, setYear и HTML-методы.', '4. Старая и новая запись: читать строку, которую могли записать и escape, и encodeURIComponent.',
      '5. «Карточки 2.0»: геттер без __defineGetter__: заменить старые методы аксессоров, не меняя их поведения.', '6. substr без substr: повторить старый метод новыми средствами по его шагам.',
      '7. Номер без RegExp.$1: брать группы из результата поиска, а не из общего состояния.', '8. HasBinding по тексту: исполнить поиск имени в with без with.', '9. unescape по тексту: исполнить старую функцию по шагам и найти её края.'])
      && titles.every((t) => flatTasks.includes(t.split(': ').at(-1))),
    `tasks: the nine titles and goals — each goal is what its example and criteria check ${JSON.stringify(titles.length)}`);
    check(asks.every((s) => flatTasks.includes(s)), `tasks: the criteria and conditions stand as checked: missing ${asks.filter((s) => !flatTasks.includes(s)).join(' | ') || 'none'} (${asks.length})`);
    const minutes = [...fs.readFileSync(path.join(DAY, 'tasks.mdx'), 'utf8').matchAll(/<Task title="\d\. [^"]+" level="(easy|medium|hard)" time="(\d+)">/g)].map((m) => [m[1], Number(m[2])]);
    const sum = (level) => minutes.filter(([l]) => l === level).reduce((a, [, x]) => a + x, 0);
    check(minutes.length === 9 && sum('easy') === 20 && sum('medium') === 50 && sum('hard') === 20 && flatTasks.includes('Уроки 2 и 3, 90 минут. Разминка — 20 минут, основные — 50 минут, со звёздочкой — 20 минут.'),
      `tasks: nine tasks, their minutes make 20 + 50 + 20 = 90 (${sum('easy')} + ${sum('medium')} + ${sum('hard')})`);
    check((flatTasks.match(/все строки примера дают то, что в комментариях/g) || []).length === 6 && (flatTasks.match(/предсказаны обе строки/g) || []).length === 3, 'tasks: the six examples and the three blocks to predict are criteria of their tasks');
    const tasksHtml = builtSite.htmlOfFile(path.join(DAY, 'tasks.html'));
    const tNamed = [...tasksHtml.matchAll(/<a href="https:\/\/tc39\.es\/ecma262\/2026\/#([\w.%-]+)">([0-9A-F][0-9.]*)[ <]/g)].map((m) => [decodeURIComponent(m[1]), m[2]]);
    check(same(tNamed, [['sec-object-environment-records-hasbinding-n', '9.1.1.2.1'], ['sec-unescape-string', 'B.2.1.2']]) && tNamed.every(([id, k]) => num(id) === k) && tasksHtml.includes('<a href="https://tc39.es/ecma262/2026/">tc39.es/ecma262/2026</a>'),
      `tasks: the two anchors lead to 9.1.1.2.1 and B.2.1.2; the specification is open ${JSON.stringify(tNamed)}`);
    const tFooter = tasksHtml.slice(tasksHtml.indexOf('<div class="sources">'));
    const tTitles = [R + 'Deprecated_and_obsolete_features', R + 'Statements/with', G + 'escape', G + 'unescape', G + 'String/substr'].map((p) => (md[p].match(/^title: (.+)$/m) || [])[1]?.replace(/^"|"$/g, ''));
    check(same(tTitles, ['Deprecated and obsolete features', 'with', 'escape()', 'unescape()', 'String.prototype.substr()'])
      && flat(tFooter).includes('(Deprecated and obsolete features, with, escape(), unescape(), String.prototype.substr(), авторы — Mozilla Contributors)') && tFooter.includes('авторы — Mozilla Contributors')
      && tFooter.replace(/\s+/g, ' ').includes('спецификация <a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a>') && (tasksHtml.match(/developer\.mozilla\.org/g) || []).length === 1
      && !/<(strong|em)>/.test(tasksHtml.slice(tasksHtml.indexOf('<div class="container'), tasksHtml.indexOf('<div class="sources">'))),
    `tasks: the footer names the five MDN pages by their titles and ECMA-262 2026; MDN is linked once; no bold or italics ${JSON.stringify(tTitles)}`);
  }

  // the steps the lecture, its schemes, the tables of the notes, their homework 2 and the criteria of the tasks name
  const steps = [
    ['sec-with-statement-runtime-semantics-evaluation', 'Let obj be ? ToObject', '2'],
    ['sec-with-statement-runtime-semantics-evaluation', 'Let newEnv be NewObjectEnvironment', '4'],
    ['sec-with-statement-runtime-semantics-evaluation', 'LexicalEnvironment to oldEnv', '7'],
    ['sec-object-environment-records-hasbinding-n', 'Let foundBinding be ? HasProperty', '2'],
    ['sec-object-environment-records-hasbinding-n', 'Let unscopables be ? Get', '5'],
    ['sec-object-environment-records-hasbinding-n', 'If unscopables is an Object, then', '6'],
    ['sec-string.prototype.substr', 'Else if intStart < 0', '7'],
    ['sec-date.prototype.getyear', 'Return YearFromTime (LocalTime (t))', '5'],
    ['sec-date.prototype.setyear', 'Let yyyy be MakeFullYear', '6'],
    ['sec-regexp.prototype.compile', 'If flags is not undefined, throw a TypeError exception', '3.a'],
    ['sec-object.prototype.__defineGetter__', 'If IsCallable (getter) is false, throw a TypeError exception', '2'],
    ['sec-object.prototype.__defineGetter__', 'Let desc be PropertyDescriptor', '3'],
    ['sec-object.prototype.__lookupGetter__', 'Set O to ? O.[[GetPrototypeOf]]', '3.c'],
    ['sec-createunmappedargumentsobject', 'DefinePropertyOrThrow (obj, "callee"', '8'],
    ['sec-globaldeclarationinstantiation', 'Perform ? CreateGlobalVarBinding (env, F, false)', '12.b.ii.2.a.ii.2.a'],
    ['sec-globaldeclarationinstantiation', 'When the FunctionDeclaration f is evaluated', '12.b.ii.2.a.ii.3'],
    ['sec-toboolean', 'Internal Slot, then', '3'],
    ['sec-islooselyequal', 'Internal Slot, then', '4'],
    ['sec-typeof-operator-runtime-semantics-evaluation', 'Internal Slot, then', '12'],
    ['sec-privatefieldadd', 'Perform ? HostEnsureCanAddPrivateElement (O)', '1.a'],
    ['sec-escape-string', 'Let unescapedSet be the string-concatenation of', '4'],
    ['sec-escape-string', 'If n < 256, then', '6.c.ii'],
    ['sec-object.prototype.__defineSetter__', 'If IsCallable (setter) is false, throw a TypeError exception', '2'],
    ['sec-object.prototype.__lookupGetter__', 'Let O be ? ToObject (this value)', '1'],
    ['sec-object.prototype.__lookupGetter__', 'If desc is not undefined, then', '3.b'],
    ['sec-object.prototype.__defineGetter__', 'Let O be ? ToObject (this value)', '1'],
    ['sec-array.prototype-%symbol.unscopables%', 'Let unscopableList be OrdinaryObjectCreate (null)', '1'],
    ['sec-unescape-string', 'Set string to ? ToString (string)', '1'],
    ['sec-unescape-string', 'If k + 5 < len and the code unit at index k + 1', '5.b.iii'],
    ['sec-unescape-string', 'Else if k + 3 ≤ len, then', '5.b.iv'],
    ['sec-unescape-string', 'If parseResult is a Parse Node, then', '5.b.vi'],
    ['sec-string.prototype.substr', 'Let intStart be ? ToIntegerOrInfinity (start)', '5'],
    ['sec-string.prototype.substr', 'If length is undefined, let intLength be size', '9'],
    ['sec-string.prototype.substr', 'Set intLength to the result of clamping intLength between 0 and size', '10'],
    ['sec-string.prototype.substr', 'Let intEnd be min (intStart + intLength, size)', '11'],
    ['sec-object-environment-records-hasbinding-n', 'If foundBinding is false, return false', '3'],
    ['sec-object-environment-records-hasbinding-n', 'Let blocked be ToBoolean', '6.a'],
    ['sec-object-environment-records-hasbinding-n', 'If blocked is true, return false', '6.b'],
    ['sec-object-environment-records-hasbinding-n', 'Return true', '7'],
    ['sec-object-environment-records-getbindingvalue-n-s', 'Let value be ? HasProperty (bindingObject, N)', '2'],
    ['sec-object-environment-records-setmutablebinding-n-v-s', 'Let stillExists be ? HasProperty (bindingObject, N)', '2'],
  ];
  const wrong = steps.filter(([id, needle, s]) => at(id, needle).join() !== s).map(([id, needle, s]) => `${num(id)} «${needle.slice(0, 40)}» ${JSON.stringify(at(id, needle))}≠${s}`);
  check(wrong.length === 0, `ECMA-262: the step numbers the lecture, its schemes, its table, the tables of the notes and their homework 2 name (14.11.2, 9.1.1.2.1, B.2.1.1, B.2.2.1, B.2.3.1, B.2.3.2, B.2.4.1, 20.1.3.9.1–20.1.3.9.3, 10.4.4.6, 16.1.7, 7.1.2, 7.2.13, 13.5.3.1, 7.3.27): ${wrong.join('; ') || 'all right'} (${steps.length})`);
  // … and it does name them: the sentences with the numbers, one by one
  const named31 = ['значение выражения — в ToObject (шаг 2), NewObjectEnvironment ставит объектную запись окружения поверх текущей (шаг 4), после инструкции окружение возвращается (шаг 7).',
    'Имя ищется в объекте через HasProperty (9.1.1.2.1, шаг 2) — вместе с прототипом.', 'Шаги 5–6 HasBinding: если у объекта есть Symbol.unscopables и там имя отмечено, объект его «не видит».',
    'отрицательное начало — с конца (шаг 7).', 'getYear — год минус 1900 (B.2.3.1, шаг 5): 126 — это 2026.', 'setYear пропускает год через MakeFullYear (шаг 6)', 'шаблон-объект с флагами — TypeError (шаг 3.a).',
    '__defineGetter__ отвергает не-функцию (шаг 2) и делает аксессор перечисляемым и настраиваемым (шаг 3)', '__lookupGetter__ идёт по цепочке прототипов (шаг 3.c).', 'получает аксессор %ThrowTypeError% (10.4.4.6, шаг 8).',
    'Снаружи — var со значением undefined (GlobalDeclarationInstantiation, шаг 12.b.ii.2.a.ii.2.a), внутри — своя. Когда выполнение доходит до объявления, значение из блока копируется наружу (шаг 12.b.ii.2.a.ii.3).',
    'в ToBoolean (шаг 3), IsLooselyEqual (шаг 4) и typeof (шаг 12).', 'его вызывает PrivateFieldAdd (7.3.27, шаг 1.a)', 'шаг 3 ToBoolean (Normative Optional)'];
  check(named31.every((s) => lectureText.includes(s)), `lecture: ${named31.length} sentences that name the steps: missing ${named31.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);
  // the numbers named without a link: in the text, the tables and the schemes
  const nums = [['sec-with-statement-static-semantics-early-errors', '14.11.1'], ['sec-with-statement-runtime-semantics-evaluation', '14.11.2'], ['sec-literals-numeric-literals', '12.9.3'], ['sec-literals-string-literals', '12.9.4'],
    ['sec-numeric-literals-early-errors', '12.9.3.1'], ['sec-string-literals-early-errors', '12.9.4.1'], ['sec-try-statement-static-semantics-early-errors', '14.15.1'], ['sec-labelled-function-declarations', 'B.3.1'],
    ['sec-functiondeclarations-in-ifstatement-statement-clauses', 'B.3.3'], ['sec-variablestatements-in-catch-blocks', 'B.3.4'], ['sec-initializers-in-forin-statement-heads', 'B.3.5'], ['sec-web-compat-host-make-job-callback', 'B.3.7'],
    ['sec-web-compat-host-ensure-can-add-private-field', 'B.3.8'], ['sec-regexp.prototype.compile', 'B.2.4.1'], ['sec-object.prototype.__defineGetter__', '20.1.3.9.1'], ['sec-createunmappedargumentsobject', '10.4.4.6'],
    ['sec-html-like-comments', 'B.1.1'], ['sec-regular-expressions-patterns', 'B.1.2'], ['sec-IsHTMLDDA-internal-slot', 'B.3.6'], ['sec-runtime-errors-for-function-call-assignment-targets', 'B.3.9'],
    ['sec-white-space', '12.2'], ['sec-tonumber-applied-to-the-string-type', '7.1.4.1'], ['sec-array.prototype.sort', '23.1.3.30'], ['sec-date.prototype.tostring', '21.4.4.41'], ['sec-escaperegexppattern', '22.2.6.13.1'],
    ['sec-if-statement-runtime-semantics-evaluation', '14.6.2'], ['sec-with-statement', '14.11'], ['sec-object-environment-records-hasbinding-n', '9.1.1.2.1'], ['sec-escape-string', 'B.2.1.1'],
    ['sec-string.prototype.substr', 'B.2.2.1'], ['sec-date.prototype.getyear', 'B.2.3.1'], ['sec-date.prototype.setyear', 'B.2.3.2'], ['sec-globaldeclarationinstantiation', '16.1.7'], ['sec-toboolean', '7.1.2'],
    ['sec-islooselyequal', '7.2.13'], ['sec-typeof-operator-runtime-semantics-evaluation', '13.5.3.1'], ['sec-object.prototype.__defineSetter__', '20.1.3.9.2'], ['sec-object.prototype.__lookupGetter__', '20.1.3.9.3'],
    ['sec-array.prototype-%symbol.unscopables%', '23.1.3.41'], ['sec-unescape-string', 'B.2.1.2'], ['sec-object-environment-records-getbindingvalue-n-s', '9.1.1.2.6'], ['sec-object-environment-records-setmutablebinding-n-v-s', '9.1.1.2.5']];
  const wrongNums = nums.filter(([id, s]) => num(id) !== s).map(([id, s]) => `${id}: ${num(id)}≠${s}`);
  check(wrongNums.length === 0, `ECMA-262: the section numbers named without links (the text and tables of the lecture and the notes, the schemes): ${wrongNums.join('; ') || 'all right'} (${nums.length})`);

  // the texts the lecture retells
  {
    check(/legacy=""/.test(spec.slice(spec.indexOf('id="sec-with-statement"'), spec.indexOf('id="sec-with-statement"') + 80)) && /legacy=""/.test(spec.slice(spec.indexOf('id="sec-object.prototype-legacy-accessor-methods"'), spec.indexOf('id="sec-object.prototype-legacy-accessor-methods"') + 120))
      && hasNows(f('sec-toboolean'), ['Normative Optional If the host is a web browser or otherwise supports The [[IsHTMLDDA]] Internal Slot']) && num('sec-object.prototype-legacy-accessor-methods') === '20.1.3.9'
      && says('Часть наследия живёт в основном тексте — with (Legacy), шаг 3 ToBoolean (Normative Optional), аксессоры 20.1.3.9 (Legacy).', 'Эти методы не в приложении B, а в основном тексте под пометкой Legacy (20.1.3.9).'),
    '14.11 and 20.1.3.9 are marked Legacy, step 3 of ToBoolean Normative Optional — legacy in the main text');
    check(hasNows(f('sec-html-like-comments'), ['SingleLineHTMLCloseComment :: LineTerminatorSequence HTMLCloseComment', 'HTMLCloseComment :: WhiteSpaceSequence opt SingleLineDelimitedCommentSequence opt --> SingleLineCommentChars opt', 'SingleLineHTMLOpenComment :: <!-- SingleLineCommentChars opt']),
      'B.1.1: <!-- opens a comment anywhere, --> only after a line break, spaces and comments /* */');
    check(hasNows(f('sec-escape-string'), ['Let unescapedSet be the string-concatenation of the ASCII word characters and "@*+-./"']) && hasNows(f('sec-createhtml'), ['each occurrence of the code unit 0x0022 (QUOTATION MARK) in V has been replaced with']),
      'B.2.1.1 and B.2.2.2.1: escape keeps the ASCII word characters and @*+-./; CreateHTML replaces only the double quote');
    check(hasNows(f('sec-try-statement-static-semantics-early-errors'), ['It is a Syntax Error if any element of the BoundNames of CatchParameter also occurs in the VarDeclaredNames of Block, unless CatchParameter is CatchParameter : BindingIdentifier and the host is a web browser or otherwise supports VariableStatements in Catch Blocks'])
      && hasNows(f('sec-variablestatements-in-catch-blocks'), ['This is accomplished by modifying an early error rule for Catch : catch (CatchParameter) Block in 14.15.1']) && !/strict/i.test(f('sec-variablestatements-in-catch-blocks')),
    '14.15.1 and B.3.4: the rule is modified for a simple name only, and nothing is said of strict code');
    check(hasNows(f('sec-runtime-errors-for-function-call-assignment-targets'), ['in non-strict code, instead of producing an early error, a ReferenceError exception is thrown during evaluation of the assignment', 'the allowance here does not apply to the logical assignment operators (??=, &&=, ||=)']),
      'B.3.9: a ReferenceError at evaluation in non-strict code, not for the logical assignment operators');
    check(hasNows(f('sec-IsHTMLDDA-internal-slot'), ['Objects with an [[IsHTMLDDA]] internal slot are never created by this specification']), 'B.3.6: such objects are never created by the specification — only by the host');
    const hooks = [...f('sec-host-hooks-summary').matchAll(/\b(Host[A-Z]\w+|InitializeHostDefinedRealm)\b/g)].map((m) => m[1]);
    check(hooks.length === 16 && new Set(hooks).size === 16 && hasAll(hooks.join(), ['HostEnqueuePromiseJob', 'HostLoadImportedModule', 'HostPromiseRejectionTracker', 'HostMakeJobCallback']) && !hooks.includes('HostEnsureCanAddPrivateElement')
      && f('sec-host-defined-fields-summary').includes('[[IsHTMLDDA]]') && says('шестнадцать хуков — среди них HostEnqueuePromiseJob (микрозадачи), HostLoadImportedModule (модули), HostPromiseRejectionTracker (необработанный отказ) — и поля вроде [[IsHTMLDDA]].', 'Второго в списке D нет;'),
    `D.1 and D.2: sixteen hooks, HostEnsureCanAddPrivateElement not among them; [[IsHTMLDDA]] among the fields ${JSON.stringify(hooks.length)}`);
    check(hasNows(f('sec-web-compat-host-make-job-callback'), ['HostMakeJobCallback']) && hasNows(f('sec-web-compat-host-ensure-can-add-private-field'), ['HostEnsureCanAddPrivateElement']), 'B.3.7 and B.3.8: the two hooks, by name');
    check(hasNows(f('sec-addrestrictedfunctionproperties'), ['DefinePropertyOrThrow (F, "caller", PropertyDescriptor {[[Get]]: thrower, [[Set]]: thrower', 'DefinePropertyOrThrow (F, "arguments", PropertyDescriptor {[[Get]]: thrower, [[Set]]: thrower'])
      && hasNows(f('sec-createunmappedargumentsobject'), ['"callee", PropertyDescriptor {[[Get]]: %ThrowTypeError%, [[Set]]: %ThrowTypeError%']),
    '10.2.4 and 10.4.4.6: caller and arguments are throwing accessors, callee of an unmapped arguments object is %ThrowTypeError%');
    const unscop = [...f('sec-array.prototype-%symbol.unscopables%').matchAll(/CreateDataPropertyOrThrow \(unscopableList, "(\w+)", true\)/g)].map((m) => m[1]);
    check(unscop.length === 16 && unscop.join(',') === unscopables && unscop.includes('values') && unscop.includes('at') && !unscop.includes('map'),
      `23.1.3.41: the sixteen names of the text are those of Chrome, values and at among them, map not ${JSON.stringify(unscop.length)}`);
    const entry = (annex, n, words) => hasNows(annex, [`${n}: ${words}`]);
    check(entry(annexF, '12.2', 'In ECMAScript 2016, Unicode 8.0.0 or higher is mandated') && hasNows(annexF, ['U+180E MONGOLIAN VOWEL SEPARATOR']) && entry(annexF, '7.1.4.1', 'In ECMAScript 2015, ToNumber applied to a String value now recognizes and converts BinaryIntegerLiteral and OctalIntegerLiteral numeric strings')
      && entry(annexE, '23.1.3.30', 'Previous editions did not specify how a NaN value returned by a comparator was interpreted by Array.prototype.sort') && entry(annexE, '21.4.4.41', 'Previous editions did not specify the value returned by Date.prototype.toString when the time value is NaN')
      && entry(annexE, '22.2.6.13.1', 'Any LineTerminator code points in the value of the "source" property of a RegExp instance must be expressed using an escape sequence')
      && entry(annexF, '14.6.2', 'In ECMAScript 2015, the normal result of an IfStatement is never the value empty') && entry(annexF, '14.11.2', 'In ECMAScript 2015, the result of evaluating a WithStatement is never a normal completion whose [[Value]] is empty')
      && says('U+180E с Unicode 6.3 не пробел, и trim его не трогает (F, 12.2). ToNumber понимает 0b и 0o (F, 7.1.4.1). NaN из функции сравнения считается нулём (E, 23.1.3.30). Неверная дата печатается «Invalid Date» (E, 21.4.4.41), перевод строки в source экранирован (E, 22.2.6.13.1), а if без выполненной ветки даёт undefined, и eval не отдаёт 1 (F, 14.6.2).',
        'Значение with с пустым телом — undefined, а не «пусто», поэтому eval не отдал 1 (F, 14.11.2).'),
    'annexes E and F: each change the lecture names is in its annex under its number (12.2, 7.1.4.1, 14.6.2, 14.11.2 in F; 23.1.3.30, 21.4.4.41, 22.2.6.13.1 in E)');
  }

  // what the lecture says in its own words: every sentence rests on a box, an experiment or a clause checked above
  const own = {
    'section 1': ['Стандарт не выбрасывает старое: страницы двадцатилетней давности должны работать.', 'Сегодня отдаём долги:'],
    'section 2, box 1': ['Скрипт без "use strict" — нестрогий код, с ним — строгий; модуль строг всегда.', 'косвенный eval читает строку как скрипт, import() адреса data: — как модуль.'],
    'section 3, box 2': ['toString нашёлся в прототипе объекта. count = 3 записал в card, а var extra объявлен не в объекте, а в скрипте — var не знает границ with.', 'Функция show создана вне with, и её окружение выбрано при создании: word она не видит.'],
    'section 4, box 3': ['values и at спрятаны, map — нет.', 'и старый код вида with (list) values начал бы находить метод вместо своей переменной. Список создан без прототипа, у строк его нет. null не проходит ToObject.'],
    'section 5, box 4': ['Устаревшее на месте, а Object.observe, watch, arity и quote из таблиц MDN «Obsolete features» удалены.'],
    'section 6, box 5': ['n --> 0 — это n-- и >', 'Код eval и тело new Function — не модуль, и комментарий там работает.', 'Так старые страницы прятали скрипт от браузеров, которые его не понимали.'],
    'section 7, box 6': ['Без u { и ] — обычные знаки, \\8 и \\k (именованных групп нет) — сами буквы, у проверки вперёд бывает квантор, а - рядом с \\w — просто дефис. \\2 без второй группы — восьмеричный код \\x02, а \\1 до своей группы совпадает с пустой строкой.'],
    'section 8, box 7': ['Эмодзи — две 16-битные части, и escape пишет обе.', 'toGMTString и toUTCString — одна функция, trimLeft — это trimStart.', 'encodeURIComponent пишет байты UTF-8.'],
    'section 9, box 8': ['compile (B.2.4.1) перестраивает тот же объект.', 'Свойств RegExp.$1, lastMatch и соседей в ECMA-262 нет вовсе: их описывает MDN.', '$2-$1 в строке замены — другое дело, это стандарт. compile сбросил lastIndex;', 'Вместо compile — новый RegExp.'],
    'section 10, box 9': ['Замены — get и set в литерале, Object.defineProperty, Object.getPrototypeOf.'],
    'section 11, box 10': ['arguments.callee — сама функция.', 'Вместо callee — имя функции.'],
    'section 12, box 11': ['Функция в if — как в своём блоке (B.3.3), метка у функции разрешена (B.3.1). var a = 1 в catch (a) записал в параметр, и внешнее a осталось 2 (B.3.4). Начальное значение в for-in — B.3.5.'],
    'section 13, box 12': ['Старые сайты писали if (document.all), чтобы узнать Internet Explorer; когда все браузеры завели document.all, проверку пришлось сделать ложной.'],
    'section 15, box 14': ['Тут же — восьмеричные литералы: раньше они жили в приложении B, теперь — в 12.9.3 и 12.9.4'],
    'section 16, box 15': ['Геттер, остаток и начало слова совпали. А кодировки — нет: escape пишет %FC, encodeURIComponent — байты UTF-8, и decodeURIComponent не читает %FC.', 'Меняя escape на encodeURIComponent, меняйте и все места, где строку читают обратно.', 'Старый скрипт в модуле не запустится вовсе — раздел 2.'],
    'section 17': ['Тихие подмены: var из with уходит в скрипт; присваивание до объявления функции в блоке уплывает наружу; getYear отдаёт 126; RegExp.$1 переписывает любой удачный поиск; escape и encodeURIComponent пишут разное.'],
    'captions of the schemes': ['with (card): объектная запись окружения встаёт первой в цепочке', 'Функция в блоке нестрогого кода: две привязки и копия в момент объявления', 'document.all: три операции видят undefined, === и ?? — объект'],
    'the goals': ['понимать, что делает with по шагам 14.11 и зачем массиву Symbol.unscopables;', 'знать, что в приложении B обязательно для браузера и чего нет в строгом коде и в модуле;',
      'узнавать старые методы — escape, substr, getYear, compile, __defineGetter__, arguments.callee — и менять их на новые;', 'объяснять, почему document.all ложен и равен null.'],
    'the cheatsheet': [],
  };
  for (const [where, list] of Object.entries(own)) if (list.length) check(list.every((s) => lectureText.includes(s)), `lecture, own words (${where}): missing ${list.filter((s) => !lectureText.includes(s)).join(' | ') || 'none'}`);
  check(hasAll(cheat, ['// with: объект — окружение, Symbol.unscopables прячет имена; вместо with — деструктуризация', '// escape → encodeURIComponent (это другая кодировка); substr → slice; getYear → getFullYear',
    '// __defineGetter__ → get в литерале или Object.defineProperty; __proto__ → Object.getPrototypeOf', '// arguments.callee — нет в строгом коде, RegExp.$1 — нет в стандарте: пишите имя функции и группы явно']),
  'lecture, cheatsheet: the replacements — destructuring, encodeURIComponent, slice, getFullYear, get, getPrototypeOf, the name of the function');

  // the headings: as written, with nothing eaten by markdown
  {
    const h2 = items.filter((x) => x.kind === 'h2').map((x) => x.text);
    check(same(h2, ['1. Зачем', '2. Три режима одного языка', '3. with: объект вместо окружения', '4. Symbol.unscopables и другие ловушки', '5. Приложение B: необязательно, но не для браузера', '6. HTML-комментарии и прагмы',
      '7. Регулярные выражения без флага u', '8. Строки и даты из приложения B', '9. RegExp: compile и статические свойства', '10. __defineGetter__ и __proto__', '11. caller, callee и arguments функции',
      '12. Функции в блоках и другие формы нестрогого кода', '13. document.all и [[IsHTMLDDA]]', '14. Браузер как хозяин: B.3.7, B.3.8 и приложение D', '15. Приложения E и F: что менялось между изданиями',
      '16. «Карточки 2.0»: старый скрипт по-новому', '17. Ошибки дня и что будет завтра']) && !items.some((x) => x.kind === 'h2' && /<(strong|em)>/.test(x.html)),
    `lecture: the 17 headings, none with bold or italics that markdown made of underscores ${JSON.stringify(h2[9])}`);
    check(!/<(strong|em)>/.test(lectureHtml.slice(lectureHtml.indexOf('<div class="container'), lectureHtml.indexOf('<div class="sources">'))), 'lecture: no bold or italics anywhere in the page — underscores of __proto__ and its kin stay underscores');
  }

  // the days the lecture points to, read as text without tags
  const read = (p) => (p.endsWith('.html') ? builtSite.htmlOfFile(path.join(ROOT, p)) : fs.readFileSync(path.join(ROOT, p), 'utf8'));
  const pageText = (p) => flat(read(p)).replace(/ :/g, ':');
  {
    const a1 = pageText('advanced/day-01/lecture.html'), a2 = pageText('advanced/day-02/lecture.html'), a5 = pageText('advanced/day-05/lecture.html'), a8 = pageText('advanced/day-08/lecture.html');
    check(hasAll(a1, ['Legacy', 'Normative Optional', 'Почти всё это — приложение B, день 31']) && a2.includes('(его в нестрогом коде разрешает приложение B, день 31)') && a5.includes('Это наследие старых страниц, подробно — день 31')
      && hasAll(a8, ['catch (e) { var e; } разрешено приложением B (день 31).', 'B.3.9 Runtime Errors for Function Call Assignment Targets, приложение — день 31']) && says('помечено в основном тексте словами Legacy и Normative Optional (день 1).', 'document.all (день 6 курса 2 и день 5)', 'for (var i = 0 in o) (день 2), var e в catch (e) и f() = 1 (день 8).'),
    'lecture 1: days 1, 2, 5 and 8 of course 3 left Legacy, for-in with an initializer, document.all, catch and f() = 1 to day 31');
    const i1 = pageText('intermediate/day-01/lecture.html'), i4 = pageText('intermediate/day-04/lecture.html'), i6 = pageText('intermediate/day-06/lecture.html'), i19 = pageText('intermediate/day-19/lecture.html');
    check(i1.includes('Object Environment Record устаревшая инструкция with курс 3') && i4.includes("TypeError: 'caller', 'callee', and 'arguments' properties may not be accessed on strict mode functions or the arguments objects for calls to them")
      && i6.includes('Старые сайты проверяли if (document.all), чтобы узнать Internet Explorer') && i19.includes('В Chrome у RegExp есть и устаревшие RegExp.$1, RegExp.lastMatch и их соседи — в тексте спецификации их нет')
      && says('объектную запись окружения и with (день 1 курса 2), caller, callee и arguments (день 4 курса 2)', 'RegExp.$1 (день 19 курса 2)', 'длинный текст ошибки мы видели на дне 4 курса 2.'),
    'lecture 1, 11, 13: days 1, 4, 6 and 19 of course 2 — with for course 3, the long TypeError of callee, the test for Internet Explorer, RegExp.$1 outside the text');
    const a30 = pageText('advanced/day-30/lecture.html');
    const plan = read('docs/plan-3-advanced.md').replace(/`/g, '').replace(/\s+/g, ' ');
    check(a30.includes('Завтра — день 31: наследие и совместимость, приложение B ECMA-262, with и устаревшие методы.') && plan.includes('| 31 | A8 | Наследие и совместимость: приложение B, with, устаревшие методы |')
      && plan.includes('| 32 | проект | Мини-проект: разбор двоичного файла на DataView |') && lectureFlat.includes('Модуль «Наследие и совместимость» — единственный день.')
      && says('Завтра — день 32, мини-проект: разбор двоичного файла на DataView.'),
    'lecture 17: day 30 promised this day; the plan — day 31 the only day of A8, day 32 the mini-project on DataView');
  }

  // the self-check: the answers are hidden, so they are read from the page as text without tags
  {
    // code before "?" or ";" leaves a space in the flat text
    const sc = lectureFlat.slice(lectureFlat.indexOf('Почему with ([1, 2]) values не находит метод массива?')).replace(/ ([?;])/g, '$1');
    const qs = ['Почему with ([1, 2]) values не находит метод массива?', 'Что выведет typeof f до блока { function f() {} } и после него в обычном скрипте?', 'Почему <!-- x работает в строгом скрипте, но не в модуле?',
      'Почему document.all == null — true, а document.all === undefined — false?', 'Чем escape("ü") отличается от encodeURIComponent("ü")?'];
    check(sc.length > 1000 && hasAll(sc, qs), `lecture, self-check: the five questions: missing ${qs.filter((x) => !sc.includes(x)).join(' | ') || 'none'}`);
    const as = ['У массива есть Symbol.unscopables, и values там отмечен: шаги 5–6 HasBinding (9.1.1.2.1) отвечают «привязки нет», и поиск идёт дальше по цепочке.',
      'До — "undefined": внешний var уже есть, но пуст. После — "function": при объявлении значение скопировано наружу (B.3.2). В модуле — оба раза "undefined".', 'B.1.1 запрещает расширение только для цели Module, а строгий скрипт — всё ещё Script.',
      'Слот [[IsHTMLDDA]] учитывает шаг 4 IsLooselyEqual, то есть ==; === идёт через IsStrictlyEqual, где слота нет.', 'escape пишет одну 16-битную часть — %FC, encodeURIComponent — байты UTF-8, %C3%BC; decodeURIComponent строку %FC не читает.'];
    check(hasAll(sc, as) && outputs.includes('URIError: URI malformed ü') && outputs.includes('2 kit %C3%BC%C3%BC'),
      `lecture, self-check: the five answers are those of sections 4, 12, 6, 13 and 16 (checked by the boxes, the experiments and the steps above): missing ${as.filter((x) => !sc.includes(x)).map((x) => x.slice(0, 30)).join(' | ') || 'none'}`);
  }

  // the reference table holds every row of the plan as a link with its mark, every anchor exists
  {
    const refTable = lectureHtml.slice(lectureHtml.indexOf('<div class="ref">'), lectureHtml.indexOf('<div class="cheatsheet">'));
    const refSpec = [...refTable.matchAll(/<tr><td><a href="https:\/\/tc39\.es\/ecma262\/2026\/#([\w.%-]+)">/g)].map((m) => decodeURIComponent(m[1]));
    const refMdn = [...refTable.matchAll(/<tr><td><a href="https:\/\/developer\.mozilla\.org\/en-US\/docs\/([^"]+)">MDN: /g)].map((m) => m[1]);
    const missing = [...daySpec.map((c) => c[0]).filter((id) => !refSpec.includes(id)), ...dayMdn.map((c) => c[0]).filter((p) => !refMdn.includes(p))];
    check(daySpec.length === 31 && dayMdn.length === 37 && refSpec.length === 31 && refMdn.length === 37 && missing.length === 0,
      `plan: the rows of day 31 — ${daySpec.length} of ECMA-262 and ${dayMdn.length} of MDN, ${refSpec.length} + ${refMdn.length} rows in the reference table, missing: ${missing.join(', ') || 'none'}`);
    const fullSpec = daySpec.filter((c) => c[9] === 'подробно').map((c) => c[0]).sort();
    const fullMdn = dayMdn.filter((c) => c[8] === 'подробно').map((c) => c[0]).sort();
    const markedSpec = [...refTable.matchAll(/ecma262\/2026\/#([\w.%-]+)">(?:(?!<\/a>).)*<\/a><\/td><td>.*?<\/td><td><span class="mark mark-full">/g)].map((m) => decodeURIComponent(m[1])).sort();
    const markedMdn = [...refTable.matchAll(/en-US\/docs\/([^"]+)">MDN: (?:(?!<\/a>).)*<\/a><\/td><td>.*?<\/td><td><span class="mark mark-full">/g)].map((m) => m[1]).sort();
    check(fullSpec.length === 5 && fullMdn.length === 2 && same(fullSpec, markedSpec) && same(fullMdn, markedMdn), `plan: the 7 rows "подробно" (5 + 2) are marked so in the table ${JSON.stringify([markedSpec.length, markedMdn.length])}`);
    // the whole text of the link of each row is the number and the title of the map
    const linkText = (href) => textOf((refTable.match(new RegExp(`<tr><td><a href="${href.replace(/[.%$?*+()[\]]/g, '\\$&')}">(.*?)</a>`)) || [])[1] ?? '').replace(/\s+/g, ' ').trim();
    const wrongMdn = dayMdn.filter((c) => linkText(`https://developer.mozilla.org/en-US/docs/${c[0]}`) !== `MDN: ${c[1]}`).map((c) => c[1]);
    const wrongSpec = daySpec.filter((c) => linkText(`https://tc39.es/ecma262/2026/#${encodeURIComponent(c[0]).replace(/%2E/g, '.')}`) !== `${c[1]} ${c[2]}`.replace(/\s+/g, ' ')).map((c) => c[1]);
    check(wrongMdn.length === 0 && wrongSpec.length === 0, `plan: every row is named by its number and title from the map, the whole text of its link: ${[...wrongSpec, ...wrongMdn].join(', ') || 'all'}`);
    // annexes B and B.2 are required for a browser and optional elsewhere — not only for browsers
    check(textOf(refTable).replace(/\s+/g, ' ').includes('B.2 Additional Built-in Properties свойства, обязательные для браузера; разделы 8, 9')
      && textOf(refTable).replace(/\s+/g, ' ').includes('B Additional ECMAScript Features for Web Browsers обязательно для браузеров; раздел 5') && !/только для браузер/.test(textOf(refTable)),
    'plan: the rows of B and B.2 say required for a browser, not only for browsers (B: «normative but optional if the ECMAScript host is not a web browser»)');
    // the tags of the HTML methods in the table are those Chrome writes
    const tagOf = Object.fromEntries(tagLine.split(' | ').map((x) => x.split('=')));
    const tagRows = Object.keys(tagOf).map((m) => [m, (textOf(refTable).replace(/\s+/g, ' ').match(new RegExp(`MDN: String\\.prototype\\.${m}\\(\\) <([\\w ]+)> ?; раздел 8`)) || [])[1]]);
    check(tagRows.length === 13 && tagRows.every(([m, t]) => t === tagOf[m]), `plan: the tags of the 13 HTML methods in the table are those Chrome writes ${JSON.stringify(tagRows.filter(([m, t]) => t !== tagOf[m]))}`);
    const sections = items.filter((x) => x.kind === 'h2' && x.section).map((x) => x.section);
    const pointed = [...textOf(refTable).matchAll(/раздел(?:ы)? ([\d–, ]+)/g)].flatMap((m) => m[1].match(/\d+/g).map(Number));
    check(sections.length === 17 && pointed.length >= 80 && pointed.every((x) => x >= 2 && x <= 16), `plan: the pointers of the table lead to sections 2–16 of the 17: ${pointed.filter((x) => x < 2 || x > 16).join(', ') || 'all right'} (${pointed.length})`);
    const anchors = new Set([...lectureHtml.matchAll(/https:\/\/tc39\.es\/ecma262\/2026\/#([\w.%-]+)/g)].map((m) => decodeURIComponent(m[1])));
    const gone = [...anchors].filter((a) => !spec.includes(`id="${a}"`));
    check(anchors.size === 43 && gone.length === 0, `links: the anchors of ECMA-262 2026 exist, not in its text: ${gone.join(', ') || 'none'} (${anchors.size})`);
    const named = [...lectureHtml.matchAll(/<a href="https:\/\/tc39\.es\/ecma262\/2026\/#([\w.%-]+)">([0-9A-F][0-9.]*)[ <]/g)].map((m) => [decodeURIComponent(m[1]), m[2]]);
    const wrongNum = named.filter(([id, k]) => num(id) !== k).map(([id, k]) => `${k}≠${num(id)} (${id})`);
    check(named.length === 54 && wrongNum.length === 0, `links: every link whose text starts with a number or an annex letter names its section, wrong: ${wrongNum.join(', ') || 'none'} (${named.length})`);
    const footer = lectureHtml.slice(lectureHtml.indexOf('<div class="sources">'));
    const mdnLinks = (lectureHtml.match(/developer\.mozilla\.org/g) || []).length;
    check(['<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Deprecated_and_obsolete_features">MDN Web Docs</a>', 'Mozilla Contributors', 'спецификация <a href="https://tc39.es/ecma262/2026/">ECMA-262 2026</a>',
      '<a href="https://html.spec.whatwg.org/multipage/webappapis.html#the-hostensurecanaddprivateelement-implementation">HTML Living Standard</a>'].every((s) => footer.includes(s)) && mdnLinks === 38,
    `links: the footer names the MDN pages, ECMA-262 2026 and the HTML Living Standard; MDN is linked 38 times — 37 rows and the footer (${mdnLinks})`);
  }

  console.log(`\nchecks: ${checked}, ${bad ? `PROBLEMS ${bad}` : 'all match'}`);
  process.exit(bad ? 1 : 0);
})();
