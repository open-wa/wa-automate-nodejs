#!/usr/bin/env node
// Structural check for docs translations (fumadocs dot parser: page.<lang>.mdx).
// See apps/docs/I18N.md.
//
//   node scripts/check-i18n.mjs                 check every translation in every language
//   node scripts/check-i18n.mjs id              check one language
//   node scripts/check-i18n.mjs id guides/x.mdx check named English pages' translations
//   node scripts/check-i18n.mjs --stale         list translations whose English page changed
//   node scripts/check-i18n.mjs --root <repo>   check another checkout or snapshot
//
// Exit 1 on any error (or, with --stale, on any stale translation).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LANGUAGES = ['id', 'pt-br', 'es', 'ar'];
// Links a translation may carry before its English page does. English
// send-message-api is frozen for search measurement until 2026-12-20; add the
// PHP link there after that date and remove this entry.
const TRANSLATION_ONLY_LINKS = {
  'guides/send-message-api.mdx': ['/docs/build/send-whatsapp-message-php'],
};
const args = process.argv.slice(2);
const staleOnly = args.includes('--stale');
const rootFlag = args.indexOf('--root');
const repo = rootFlag === -1 ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..') : args[rootFlag + 1];
const positional = args.filter((arg, i) => !arg.startsWith('--') && (rootFlag === -1 || i !== rootFlag + 1));
const langs = positional[0] && LANGUAGES.includes(positional[0]) ? [positional.shift()] : LANGUAGES;
const only = positional;
const root = path.join(repo, 'apps/docs/content/docs');
let totalErrors = 0;
for (const lang of langs) totalErrors += checkLanguage(lang);
process.exit(totalErrors ? 1 : 0);

function checkLanguage(lang) {

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const suffix = `.${lang}.mdx`;
let targets = only.length
  ? only.filter((p) => p.endsWith('.mdx')).map((p) => path.join(root, p.replace(/^apps\/docs\/content\/docs\//, '')))
  : walk(root).filter((p) => p.endsWith(suffix)).map((p) => p.slice(0, -suffix.length) + '.mdx');

function splitFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  return m ? { fm: m[1], body: src.slice(m[0].length) } : { fm: '', body: src };
}
function fmValue(fm, key) {
  const m = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
  if (!m) return undefined;
  return m[1].trim().replace(/^['"]|['"]$/g, '');
}
// Line-based CommonMark-style fence scanner: an opener is 3+ backticks or tildes
// (after up to any indentation); it closes on a line of the same character, at
// least as long, with nothing else after it.
function scanFences(body) {
  const lines = body.split('\n');
  const blocks = [];
  const prose = [];
  let open = null;
  for (const line of lines) {
    const m = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
    if (!open) {
      if (m && !(m[2][0] === '`' && m[3].includes('`'))) {
        open = { char: m[2][0], len: m[2].length, lines: [line] };
      } else prose.push(line);
      continue;
    }
    open.lines.push(line);
    if (m && m[2][0] === open.char && m[2].length >= open.len && m[3].trim() === '') {
      blocks.push(open.lines.map((l) => l.trimStart()).join('\n'));
      open = null;
    }
  }
  if (open) blocks.push(open.lines.map((l) => l.trimStart()).join('\n'));
  return { blocks, prose: prose.join('\n') };
}
function fences(body) {
  return scanFences(body).blocks;
}
function stripFences(body) {
  return scanFences(body).prose;
}
function slug(text) {
  return text
    .toLowerCase()
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}
function headingIds(body, { requireExplicit }) {
  const ids = [];
  const seen = new Map();
  const missing = [];
  for (const line of stripFences(body).split('\n')) {
    const h = line.match(/^(#{2,6})\s+(.*?)\s*$/);
    if (!h) continue;
    const explicit = h[2].match(/\[#([^\]]+)\]\s*$/);
    let id;
    if (explicit) id = explicit[1];
    else {
      if (requireExplicit) missing.push(line);
      id = slug(h[2]);
      const n = seen.get(id) ?? 0;
      seen.set(id, n + 1);
      if (n) id = `${id}-${n}`;
    }
    ids.push(`${h[1].length}:${id}`);
  }
  return { ids, missing };
}
function links(body) {
  const t = stripFences(body).replace(/`[^`\n]*`/g, '');
  const out = [];
  for (const m of t.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) out.push(m[1]);
  for (const m of t.matchAll(/\bhref=["{]["']?([^"'}\s]+)/g)) out.push(m[1]);
  return out.sort();
}
function lines(body, re) {
  return stripFences(body).split('\n').filter((l) => re.test(l)).map((l) => l.trim());
}
function jsxTags(body) {
  const t = stripFences(body).replace(/`[^`\n]*`/g, '');
  return [...t.matchAll(/<\/?([A-Z][A-Za-z0-9.]*)/g)].map((m) => m[0]);
}
function diffMulti(a, b) {
  const count = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
  const ca = count(a), cb = count(b);
  const onlyA = [], onlyB = [];
  for (const [k, v] of ca) if ((cb.get(k) ?? 0) < v) onlyA.push(k);
  for (const [k, v] of cb) if ((ca.get(k) ?? 0) < v) onlyB.push(k);
  return { onlyA, onlyB };
}

let errors = 0, warnings = 0, ok = 0;
for (const enPath of targets) {
  const rel = path.relative(root, enPath);
  const trPath = enPath.slice(0, -'.mdx'.length) + suffix;
  const errs = [], warns = [];
  if (!fs.existsSync(enPath)) { errs.push('English source missing'); }
  else if (!fs.existsSync(trPath)) { errs.push(`translation missing (${path.basename(trPath)})`); }
  else {
    const en = splitFrontmatter(fs.readFileSync(enPath, 'utf8'));
    const tr = splitFrontmatter(fs.readFileSync(trPath, 'utf8'));
    for (const k of ['title', 'description']) {
      if (fmValue(en.fm, k) !== undefined && !fmValue(tr.fm, k)) errs.push(`frontmatter ${k} missing`);
    }
    for (const k of ['title', 'sidebarTitle']) {
      const v = fmValue(tr.fm, k);
      if (v && /whatsapp/i.test(v)) errs.push(`frontmatter ${k} contains "WhatsApp": ${v}`);
    }
    const hash = fmValue(tr.fm, 'sourceHash');
    if (!hash) errs.push('frontmatter sourceHash missing');
    else {
      const cur = execFileSync('git', ['hash-object', enPath], { encoding: 'utf8' }).trim();
      if (cur !== hash) warns.push(`sourceHash ${hash.slice(0, 8)} != current English ${cur.slice(0, 8)} (stale)`);
    }
    const ef = fences(en.body), tf = fences(tr.body);
    if (ef.length !== tf.length) errs.push(`code blocks: English ${ef.length}, translation ${tf.length}`);
    else ef.forEach((b, i) => { if (b !== tf[i]) errs.push(`code block ${i + 1} differs (code must be copied verbatim)`); });
    const eh = headingIds(en.body, { requireExplicit: false }).ids;
    const th = headingIds(tr.body, { requireExplicit: true });
    if (th.missing.length) errs.push(`headings without [#english-anchor]: ${th.missing.slice(0, 3).join(' | ')}`);
    if (eh.join() !== th.ids.join()) {
      const d = diffMulti(eh, th.ids);
      errs.push(`heading anchors differ; English-only: ${d.onlyA.slice(0, 5).join(', ')}; translation-only: ${d.onlyB.slice(0, 5).join(', ')}`);
    }
    const extraLinks = new Set(TRANSLATION_ONLY_LINKS[rel] ?? []);
    const dl = diffMulti(links(en.body), links(tr.body).filter((link) => !extraLinks.has(link)));
    if (dl.onlyA.length || dl.onlyB.length) errs.push(`link targets differ; English-only: ${dl.onlyA.slice(0, 5).join(', ')}; translation-only: ${dl.onlyB.slice(0, 5).join(', ')}`);
    const ei = lines(en.body, /^(import|export)\s/), ti = lines(tr.body, /^(import|export)\s/);
    if (ei.join('\n') !== ti.join('\n')) errs.push('import/export lines differ');
    const dj = diffMulti(jsxTags(en.body), jsxTags(tr.body));
    if (dj.onlyA.length || dj.onlyB.length) errs.push(`JSX tags differ; English-only: ${dj.onlyA.slice(0, 5).join(', ')}; translation-only: ${dj.onlyB.slice(0, 5).join(', ')}`);
  }
  if (errs.length) { errors++; if (!staleOnly) console.log(`FAIL ${rel}\n  - ${errs.join('\n  - ')}`); }
  else ok++;
  for (const w of warns) { warnings++; console.log(`STALE ${path.relative(root, trPath)}: ${w}`); }
}

// meta.<lang>.json must mirror meta.json pages exactly.
for (const p of walk(root).filter((p) => p.endsWith(`meta.${lang}.json`))) {
  const enMeta = path.join(path.dirname(p), 'meta.json');
  if (!fs.existsSync(enMeta)) continue;
  const a = JSON.parse(fs.readFileSync(enMeta, 'utf8'));
  const b = JSON.parse(fs.readFileSync(p, 'utf8'));
  const strip = (xs = []) => xs.map((x) => (/^---.*---$/.test(x) ? '---SEP---' : x.replace(/^\[[^\]]*\]\(([^)]*)\)$/, 'LINK($1)')));
  if (JSON.stringify(strip(a.pages)) !== JSON.stringify(strip(b.pages))) {
    errors++;
    if (!staleOnly) console.log(`FAIL ${path.relative(root, p)}: pages differ from meta.json (only separator labels may be translated)`);
  }
}

console.log(`${ok} ok, ${errors} failing, ${warnings} stale (${lang})`);
return staleOnly ? warnings : errors;
}
