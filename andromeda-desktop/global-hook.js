// Global Antigravity Hook Installer (~/.gemini/config/hooks.json)
// Allows Andromeda to automatically watch ANY folder Antigravity works in (HRIS, websites, apps, videos).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ANDROMEDA_HOME = path.join(os.homedir(), '.andromeda');
const INSTALLED_HOOK_SCRIPT = path.join(ANDROMEDA_HOME, 'andromeda-hook.mjs');
const GLOBAL_HOOKS_FILE = path.join(os.homedir(), '.gemini', 'config', 'hooks.json');
const SOURCE_HOOK_SCRIPT = path.resolve(__dirname, '..', '.agents', 'andromeda-hook.mjs');

function buildHookEntry(scriptPath) {
  const safePath = scriptPath.replace(/\\/g, '/');
  const cmd = (ev) => `node "${safePath}" ${ev}`;
  return {
    enabled: true,
    PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: cmd('PreToolUse'), timeout: 10 }] }],
    PostToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: cmd('PostToolUse'), timeout: 10 }] }],
    PreInvocation: [{ type: 'command', command: cmd('PreInvocation'), timeout: 10 }],
    PostInvocation: [{ type: 'command', command: cmd('PostInvocation'), timeout: 10 }],
    Stop: [{ type: 'command', command: cmd('Stop'), timeout: 10 }]
  };
}

function installGlobalHook() {
  try {
    fs.mkdirSync(ANDROMEDA_HOME, { recursive: true });
    if (fs.existsSync(SOURCE_HOOK_SCRIPT)) {
      fs.copyFileSync(SOURCE_HOOK_SCRIPT, INSTALLED_HOOK_SCRIPT);
    }
    fs.mkdirSync(path.dirname(GLOBAL_HOOKS_FILE), { recursive: true });

    let existing = {};
    if (fs.existsSync(GLOBAL_HOOKS_FILE)) {
      try {
        existing = JSON.parse(fs.readFileSync(GLOBAL_HOOKS_FILE, 'utf8')) || {};
      } catch {
        existing = {};
      }
    }

    existing['andromeda-global'] = buildHookEntry(INSTALLED_HOOK_SCRIPT);
    fs.writeFileSync(GLOBAL_HOOKS_FILE, JSON.stringify(existing, null, 2) + '\n', 'utf8');
    return { ok: true, hooksFile: GLOBAL_HOOKS_FILE, scriptPath: INSTALLED_HOOK_SCRIPT };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function getGlobalHookStatus() {
  const hasScript = fs.existsSync(INSTALLED_HOOK_SCRIPT);
  let hasEntry = false;
  if (fs.existsSync(GLOBAL_HOOKS_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(GLOBAL_HOOKS_FILE, 'utf8'));
      hasEntry = Boolean(data && data['andromeda-global'] && data['andromeda-global'].enabled !== false);
    } catch {}
  }
  return {
    installed: hasScript && hasEntry,
    hooksFile: GLOBAL_HOOKS_FILE,
    scriptPath: INSTALLED_HOOK_SCRIPT
  };
}

module.exports = { installGlobalHook, getGlobalHookStatus, GLOBAL_HOOKS_FILE, INSTALLED_HOOK_SCRIPT };
