/**
 * Static verification script for VibeChat:
 * 1. Validates syntax of all JS/MJS files via `node --check`.
 * 2. Scans frontend code for forbidden patterns (service_role, innerHTML assignment, eval).
 * 3. Verifies local sticker catalog assets exist on disk.
 * 4. Verifies SQL migration enables RLS on all 4 user tables.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let failures = 0;

function pass(msg) {
  console.log(`  [PASS] ${msg}`);
}

function fail(msg) {
  failures += 1;
  console.error(`  [FAIL] ${msg}`);
}

function walkFiles(dir, exts, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, exts, results);
    } else if (exts.includes(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

console.log('\n=== VibeChat Project Verification ===\n');

// 1. JS Syntax check
const jsFiles = [
  ...walkFiles(path.join(rootDir, 'js'), ['.js', '.mjs']),
  ...walkFiles(path.join(rootDir, 'scripts'), ['.js', '.mjs']),
];
let syntaxOk = 0;
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    syntaxOk += 1;
  } catch (err) {
    fail(`Syntax error in ${path.relative(rootDir, file)}: ${err.stderr?.toString() || err.message}`);
  }
}
if (syntaxOk === jsFiles.length && jsFiles.length > 0) {
  pass(`All ${jsFiles.length} JS/MJS files passed syntax check.`);
}

// 2. Frontend security scan
const frontendFiles = [
  ...walkFiles(path.join(rootDir, 'js'), ['.js']),
  path.join(rootDir, 'index.html'),
  path.join(rootDir, 'login.html'),
].filter((f) => fs.existsSync(f));

const forbiddenPatterns = [
  { regex: /service_role/i, label: 'service_role reference', ignoreFiles: ['env.example.js'] },
  { regex: /\.innerHTML\s*=/g, label: 'innerHTML assignment', ignoreFiles: [] },
  { regex: /insertAdjacentHTML\s*\(/g, label: 'insertAdjacentHTML usage', ignoreFiles: [] },
  { regex: /\beval\s*\(/g, label: 'eval() usage', ignoreFiles: [] },
];

let securityIssues = 0;
for (const file of frontendFiles) {
  const basename = path.basename(file);
  const content = fs.readFileSync(file, 'utf8');
  for (const { regex, label, ignoreFiles } of forbiddenPatterns) {
    if (ignoreFiles.includes(basename)) continue;
    if (regex.test(content)) {
      securityIssues += 1;
      fail(`Security check: Found ${label} in ${path.relative(rootDir, file)}`);
    }
  }
}
if (securityIssues === 0) {
  pass(`Scanned ${frontendFiles.length} frontend files: 0 forbidden patterns (no service_role, no innerHTML).`);
}

// 3. Sticker catalog assets exist
const stickersConfigPath = path.join(rootDir, 'js', 'config', 'stickers.js');
if (fs.existsSync(stickersConfigPath)) {
  const stickerSrc = fs.readFileSync(stickersConfigPath, 'utf8');
  const assetMatches = [...stickerSrc.matchAll(/assetPath:\s*['"]([^'"]+)['"]/g)];
  let missing = 0;
  for (const match of assetMatches) {
    const rel = match[1].replace(/^\//, '');
    const assetFull = path.join(rootDir, rel);
    if (!fs.existsSync(assetFull)) {
      missing += 1;
      fail(`Missing sticker asset: ${rel}`);
    }
  }
  if (missing === 0 && assetMatches.length >= 6) {
    pass(`All ${assetMatches.length} local sticker assets exist on disk.`);
  } else if (assetMatches.length < 6) {
    fail(`Expected at least 6 local stickers, found ${assetMatches.length}.`);
  }
} else {
  fail('Missing js/config/stickers.js');
}

// 4. SQL migration RLS check
const migrationPath = path.join(rootDir, 'supabase', 'migrations', '001_initial_schema.sql');
if (fs.existsSync(migrationPath)) {
  const sql = fs.readFileSync(migrationPath, 'utf8');
  const requiredTables = ['profiles', 'conversations', 'conversation_members', 'messages'];
  let rlsMissing = 0;
  for (const table of requiredTables) {
    const rlsRegex = new RegExp(`alter\\s+table\\s+public\\.${table}\\s+enable\\s+row\\s+level\\s+security`, 'i');
    if (!rlsRegex.test(sql)) {
      rlsMissing += 1;
      fail(`SQL migration missing RLS enable on public.${table}`);
    }
  }
  if (rlsMissing === 0) {
    pass('SQL migration enables RLS on all 4 tables (profiles, conversations, conversation_members, messages).');
  }
  if (/get_or_create_direct_conversation/i.test(sql) && /is_conversation_member/i.test(sql)) {
    pass('SQL migration includes RPC get_or_create_direct_conversation and helper is_conversation_member.');
  } else {
    fail('SQL migration missing required RPC or membership helper.');
  }
} else {
  fail('Missing supabase/migrations/001_initial_schema.sql');
}

console.log('');
if (failures > 0) {
  console.error(`Verification finished with ${failures} failure(s).\n`);
  process.exit(1);
} else {
  console.log('All static checks passed!\n');
}
