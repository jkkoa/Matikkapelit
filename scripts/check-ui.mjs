#!/usr/bin/env node
/* Zero-dependency UI & Sibling-Parity Guardrail Script
 * Identical across Kirjainpelit and Matikkapelit.
 * Usage: node scripts/check-ui.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const REPO_NAME = path.basename(ROOT);
const SIBLING_NAME = REPO_NAME === 'Kirjainpelit' ? 'Matikkapelit' : 'Kirjainpelit';
const SIBLING_ROOT = path.resolve(ROOT, '..', SIBLING_NAME);

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function walkFiles(dir, relBase = '') {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const abs = path.join(dir, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkFiles(abs, rel));
    } else {
      out.push({ abs, rel });
    }
  }
  return out;
}

const allFiles = walkFiles(ROOT);

/* 1. Sibling parity: shared/palette.css and shared/style.css must be byte-identical */
if (fs.existsSync(SIBLING_ROOT)) {
  for (const rel of ['shared/palette.css', 'shared/style.css']) {
    const aPath = path.join(ROOT, rel);
    const bPath = path.join(SIBLING_ROOT, rel);
    if (!fs.existsSync(aPath) || !fs.existsSync(bPath)) {
      fail(`Missing shared file for sibling parity check: ${rel}`);
      continue;
    }
    const aBuf = fs.readFileSync(aPath);
    const bBuf = fs.readFileSync(bPath);
    if (!aBuf.equals(bBuf)) {
      fail(`Sibling drift: ${REPO_NAME}/${rel} differs from ../${SIBLING_NAME}/${rel}`);
    }
  }
}

/* 2. Raw hex colors outside shared/palette.css */
const HEX_RE = /(?<![\w-])#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![\w-])/g;
const ALLOW_HEX = new Set(['#ffffff', '#fff']);
const HEX_SCAN_EXTS = new Set(['.css', '.js', '.mjs', '.html', '.svg']);

for (const { abs, rel } of allFiles) {
  const ext = path.extname(rel).toLowerCase();
  if (!HEX_SCAN_EXTS.has(ext)) continue;
  if (rel === 'shared/palette.css') continue;
  if (rel === 'shared/preview.html') continue;
  if (rel === 'scripts/check-ui.mjs') continue;
  if (rel.startsWith('icons/') && ext === '.svg') continue;

  const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
  let inPaletteBlock = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (rel === 'games/sarjoittaminen/app.js') {
      if (line.includes('PALETTE_COLORS_START')) inPaletteBlock = true;
      if (line.includes('PALETTE_COLORS_END')) {
        inPaletteBlock = false;
        continue;
      }
      if (inPaletteBlock) continue;
    }
    if (ext === '.html' && /<meta\s+name="theme-color"/i.test(line)) continue;

    let match;
    HEX_RE.lastIndex = 0;
    while ((match = HEX_RE.exec(line)) !== null) {
      const hex = match[0].toLowerCase();
      if (ALLOW_HEX.has(hex)) continue;
      fail(`Raw hex color ${match[0]} in ${rel}:${i + 1} (use CSS var from shared/palette.css)`);
    }
  }
}

/* 3. Hardcoded border-radius values in *.css */
const ALLOWED_RADIUS_TOKEN = /^(?:var\(--radius-[a-z0-9-]+\)|50%|999px|0)$/i;
for (const { abs, rel } of allFiles) {
  if (path.extname(rel).toLowerCase() !== '.css') continue;
  if (rel === 'shared/palette.css') continue;

  const lines = fs.readFileSync(abs, 'utf8').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = line.match(/border-radius\s*:\s*([^;]+);/i);
    if (!m) continue;
    const rawVal = m[1].replace(/\s*!important\s*$/i, '').trim();
    const parts = rawVal.split(/\s+/);
    const bad = parts.filter(p => !ALLOWED_RADIUS_TOKEN.test(p));
    if (bad.length > 0) {
      fail(`Hardcoded border-radius "${rawVal}" in ${rel}:${i + 1} (use var(--radius-*), 50%, 999px, or 0)`);
    }
  }
}

/* 4. Assert Tila (#setup-mode) is the last .setup-group in every games/<id>/index.html */
const gamesDir = path.join(ROOT, 'games');
const gameIds = fs.existsSync(gamesDir)
  ? fs.readdirSync(gamesDir, { withFileTypes: true })
      .filter(d => d.isDirectory() && !d.name.startsWith('.'))
      .map(d => d.name)
      .sort()
  : [];

for (const id of gameIds) {
  const htmlRel = `games/${id}/index.html`;
  const htmlPath = path.join(ROOT, htmlRel);
  if (!fs.existsSync(htmlPath)) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const groupsMatch = html.match(/<div\s+class="setup-groups">([\s\S]*?)<\/div>\s*<footer/i);
  if (!groupsMatch) {
    fail(`Could not locate .setup-groups block in ${htmlRel}`);
    continue;
  }
  const groupIds = [...groupsMatch[1].matchAll(/id="(setup-[a-z-]+)"/g)]
    .map(m => m[1])
    .filter(gid => !gid.endsWith('-group'));
  if (groupIds.length === 0 || groupIds[groupIds.length - 1] !== 'setup-mode') {
    fail(`Tila (#setup-mode) must be the last .setup-group in ${htmlRel} (found order: ${groupIds.join(', ')})`);
  }
}

/* 5. Assert ICON_CHECK is not redefined inside any games/<id>/app.js */
for (const id of gameIds) {
  const jsRel = `games/${id}/app.js`;
  const jsPath = path.join(ROOT, jsRel);
  if (!fs.existsSync(jsPath)) continue;
  const js = fs.readFileSync(jsPath, 'utf8');
  if (/\b(?:const|let|var)\s+ICON_CHECK\b/.test(js)) {
    fail(`Duplicate local ICON_CHECK definition in ${jsRel} (use shared UI ICON_CHECK)`);
  }
}

/* 6. Assert every game's index.html, style.css, app.js and every shared/* (excl. preview.html) is in sw.js CORE_ASSETS */
const swPath = path.join(ROOT, 'sw.js');
if (!fs.existsSync(swPath)) {
  fail('Missing sw.js');
} else {
  const swText = fs.readFileSync(swPath, 'utf8');
  const coreMatch = swText.match(/const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  if (!coreMatch) {
    fail('Could not parse CORE_ASSETS array in sw.js');
  } else {
    const listed = new Set(
      [...coreMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map(m => m[1])
    );

    const sharedDir = path.join(ROOT, 'shared');
    if (fs.existsSync(sharedDir)) {
      for (const entry of fs.readdirSync(sharedDir, { withFileTypes: true })) {
        if (!entry.isFile() || entry.name === 'preview.html' || entry.name.startsWith('.')) continue;
        const expected = `./shared/${entry.name}`;
        if (!listed.has(expected)) {
          fail(`sw.js CORE_ASSETS missing ${expected}`);
        }
      }
    }

    for (const id of gameIds) {
      for (const fname of ['index.html', 'style.css', 'app.js']) {
        const rel = `games/${id}/${fname}`;
        if (!fs.existsSync(path.join(ROOT, rel))) continue;
        const expected = `./${rel}`;
        if (!listed.has(expected)) {
          fail(`sw.js CORE_ASSETS missing ${expected}`);
        }
      }
    }
  }
}

/* 7. Motion tokens: no raw durations in shared/style.css or games/<id>/style.css (only shared/palette.css),
 *    and no comma-list transition-duration/-timing-function overrides (use the --press-t / --press-e convention) */
function stripCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

const RAW_TIME_RE = /(?<![\w.-])\d*\.?\d+m?s\b/g;
for (const { abs, rel } of allFiles) {
  if (path.extname(rel).toLowerCase() !== '.css') continue;
  if (rel === 'shared/palette.css') continue;
  const isMotionScoped = rel === 'shared/style.css' || /^games\/[^/]+\/style\.css$/.test(rel);

  const lines = stripCssComments(fs.readFileSync(abs, 'utf8')).split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isMotionScoped) {
      RAW_TIME_RE.lastIndex = 0;
      const m = RAW_TIME_RE.exec(line);
      if (m) {
        fail(`Raw duration "${m[0]}" in ${rel}:${i + 1} (use var(--dur-*) from shared/palette.css)`);
      }
    }
    const listMatch = line.match(/transition-(?:duration|timing-function)\s*:\s*([^;]+);/i);
    if (listMatch && listMatch[1].includes(',')) {
      fail(`Comma-list ${listMatch[0].split(':')[0].trim()} in ${rel}:${i + 1} (set --press-t / --press-e on the pressed state instead)`);
    }
  }
}

/* 8. Every *.css must have balanced braces (a dropped "}" silently swallows the rules after it) */
for (const { abs, rel } of allFiles) {
  if (path.extname(rel).toLowerCase() !== '.css') continue;
  const text = stripCssComments(fs.readFileSync(abs, 'utf8'));
  let depth = 0;
  let line = 1;
  for (const ch of text) {
    if (ch === '\n') line += 1;
    else if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    if (depth < 0) {
      fail(`Unbalanced "}" in ${rel}:${line}`);
      break;
    }
  }
  if (depth > 0) fail(`Unclosed "{" in ${rel} (${depth} missing "}")`);
}

if (errors.length > 0) {
  console.error(`\n[check-ui] ${REPO_NAME}: ${errors.length} violation(s) found:\n`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error('');
  process.exit(1);
} else {
  console.log(`[check-ui] ${REPO_NAME}: all checks passed.`);
}
