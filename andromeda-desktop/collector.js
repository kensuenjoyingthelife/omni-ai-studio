// Phase 2: In-app Collector + File Watcher + Hook Queue Reader + Optional Supabase Sync
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ANDROMEDA_HOME = path.join(os.homedir(), '.andromeda');
const HOOK_QUEUE_DIR = path.join(ANDROMEDA_HOME, 'queue');

const IGNORE_PARTS = new Set(['.git', 'node_modules', '.next', 'dist', 'out', 'frames_tmp', '__pycache__']);

function redact(text) {
  return String(text || '')
    .replace(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/g, '[REDACTED]')
    .replace(/\b(sb_secret_|sk-|ghp_|github_pat_|AIza)[\w-]{10,}/g, '[REDACTED]')
    .replace(/((?:password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["']?)[^\s"',\\}]{4,}/gi, '$1[REDACTED]');
}

function isSensitive(relPath) {
  const base = path.basename(String(relPath || '')).toLowerCase();
  return base === '.env' || (base.startsWith('.env.') && base !== '.env.example') || base.endsWith('.pem') || base.endsWith('.key');
}

function shouldIgnore(relPath) {
  if (!relPath) return true;
  const parts = String(relPath).replace(/\\/g, '/').split('/');
  if (parts.some((p) => IGNORE_PARTS.has(p))) return true;
  if (isSensitive(relPath)) return true;
  if (relPath.endsWith('.tmp') || relPath.endsWith('~')) return true;
  return false;
}

function getGitDiff(folder, relPath) {
  try {
    const out = execFileSync('git', ['diff', '--', relPath], {
      cwd: folder,
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return redact(out).slice(0, 4000);
  } catch {
    return '';
  }
}

function detectStack(folder) {
  if (!folder || !fs.existsSync(folder)) return [];
  const stack = [];
  const pkgPath = path.join(folder, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      if (deps.electron) stack.push({ layer: 'Desktop', value: `Electron ${deps.electron}`, status: 'ready' });
      if (deps.react) stack.push({ layer: 'UI', value: `React ${deps.react}`, status: 'ready' });
      if (deps.vite) stack.push({ layer: 'Bundler', value: `Vite ${deps.vite}`, status: 'ready' });
      if (deps.typescript) stack.push({ layer: 'Language', value: `TypeScript ${deps.typescript}`, status: 'ready' });
      if (deps.three) stack.push({ layer: '3D', value: `Three.js ${deps.three}`, status: 'ready' });
      if (!stack.length) stack.push({ layer: 'Runtime', value: `Node.js (${pkg.name || 'package.json'})`, status: 'ready' });
    } catch {}
  }
  if (fs.existsSync(path.join(folder, '.agents', 'hooks.json'))) {
    stack.push({ layer: 'Hooks', value: '.agents/hooks.json', status: 'ready' });
  }
  if (fs.existsSync(path.join(folder, 'andromeda-studio', 'supabase-schema.sql'))) {
    stack.push({ layer: 'Database', value: 'Supabase PostgreSQL + RLS', status: 'ready' });
  }
  return stack;
}

function createCollector({ onEvent, onWorkspaceChange }) {
  let watchedFolder = null;
  let fsWatcher = null;
  let hookTimer = null;
  const seenIds = new Set();
  const events = [];
  const debounceMap = new Map();

  function pushEvent(ev) {
    if (!ev || !ev.id || seenIds.has(ev.id)) return;
    seenIds.add(ev.id);
    events.unshift(ev);
    if (events.length > 100) events.length = 100;
    if (typeof onEvent === 'function') onEvent(ev);
  }

  function scanHookQueue() {
    if (!fs.existsSync(HOOK_QUEUE_DIR)) return;
    let files = [];
    try {
      files = fs.readdirSync(HOOK_QUEUE_DIR).filter((f) => f.endsWith('.json')).sort();
    } catch {
      return;
    }
    for (const file of files) {
      const full = path.join(HOOK_QUEUE_DIR, file);
      try {
        const raw = JSON.parse(fs.readFileSync(full, 'utf8'));
        const inp = raw.input || {};
        const hookFolder = (Array.isArray(inp.workspacePaths) && inp.workspacePaths[0]) || inp.cwd || null;
        if (hookFolder && fs.existsSync(hookFolder)) {
          const resolved = path.resolve(hookFolder);
          if (resolved !== watchedFolder) {
            watchFolder(resolved);
            if (typeof onWorkspaceChange === 'function') onWorkspaceChange(getState());
          }
        }
        const toolName = inp.toolCall?.name || '';
        const args = inp.toolCall?.args || {};
        const target = args.TargetFile || args.Path || args.AbsolutePath || null;
        const editTools = new Set(['edit_file', 'write_file', 'write_to_file', 'replace_file_content', 'multi_replace_file_content']);
        let diff = '';
        if (raw.event === 'PostToolUse' && editTools.has(toolName) && target && !isSensitive(target) && watchedFolder) {
          diff = getGitDiff(watchedFolder, target);
        }
        pushEvent({
          id: raw.id || file,
          time: raw.time || new Date().toISOString(),
          agent: 'Unknown',
          kind: toolName ? `${raw.event}:${toolName}` : (raw.event || 'hook'),
          file: target ? (isSensitive(target) ? '[REDACTED]' : String(target)) : null,
          message: redact(args.CommandLine || args.Description || toolName || raw.event || 'Hook event').slice(0, 300),
          diff
        });
        fs.unlinkSync(full);
      } catch {
        // leave unreadable/in-flight file for next tick
      }
    }
  }

  function watchFolder(folder) {
    if (fsWatcher) {
      try { fsWatcher.close(); } catch {}
      fsWatcher = null;
    }
    watchedFolder = folder && fs.existsSync(folder) ? path.resolve(folder) : null;
    if (!watchedFolder) return getState();

    try {
      fsWatcher = fs.watch(watchedFolder, { recursive: true }, (_type, filename) => {
        if (!filename) return;
        const rel = String(filename).replace(/\\/g, '/');
        if (shouldIgnore(rel)) return;
        const now = Date.now();
        if (now - (debounceMap.get(rel) || 0) < 350) return;
        debounceMap.set(rel, now);

        const diff = getGitDiff(watchedFolder, rel);
        pushEvent({
          id: crypto.randomUUID(),
          time: new Date().toISOString(),
          agent: 'Unknown',
          kind: 'file:changed',
          file: rel,
          message: `Modified ${rel}`,
          diff
        });
      });
    } catch {}

    return getState();
  }

  function start(initialFolder) {
    watchFolder(initialFolder);
    scanHookQueue();
    if (!hookTimer) hookTimer = setInterval(scanHookQueue, 1500);
  }

  function stop() {
    if (fsWatcher) { try { fsWatcher.close(); } catch {} fsWatcher = null; }
    if (hookTimer) { clearInterval(hookTimer); hookTimer = null; }
  }

  function getState() {
    return {
      folder: watchedFolder,
      stack: detectStack(watchedFolder),
      events: events.slice(0, 50)
    };
  }

  return { start, stop, watchFolder, getState };
}

module.exports = { createCollector, detectStack, redact };
