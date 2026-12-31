const { app, BrowserWindow, ipcMain, dialog, clipboard } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { createCollector } = require('./collector');
const { probeConnections } = require('./connections');
const { exportMp4 } = require('./video-export');
const { installGlobalHook } = require('./global-hook');

const configFile = () => path.join(app.getPath('userData'), 'config.json');

// Only the Supabase URL and the public (publishable) key are stored. Never a secret key.
function readConfig() {
  try { return JSON.parse(fs.readFileSync(configFile(), 'utf8')); } catch { return {}; }
}
function saveConfig(input) {
  const url = String(input?.url || '').trim().replace(/\/+$/, '');
  const key = String(input?.key || '').trim();
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) return { error: 'Enter a URL like https://yourproject.supabase.co' };
  let role = '';
  try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role; } catch {}
  if (!key || key.startsWith('sb_secret_') || role === 'service_role') return { error: 'Enter the publishable (anon) key, not the secret key.' };
  const current = readConfig();
  fs.writeFileSync(configFile(), JSON.stringify({ ...current, url, key }));
  return {};
}

function classifyPrompt(text) {
  const t = String(text || '').trim();
  if (!t) return 'question';
  if (/^(what|how|why|where|when|who|which|can you explain|ano|paano|bakit|saan|kailan|sino)\b|\?$/i.test(t)) return 'question';
  if (/\b(plan only|plano lang|show plan|make a plan|plan)\b/i.test(t)) return 'plan';
  if (/\b(build|create|fix|edit|update|add|remove|change|gawa|ayusin|baguhin|dagdag|bura)\b/i.test(t)) return 'execute';
  return 'question';
}

let mainWin = null;
const defaultFolder = path.resolve(__dirname, '..');
const problems = [];
let currentPlan = null;

function recordProblem(p) {
  const entry = {
    id: crypto.randomUUID(),
    time: new Date().toISOString(),
    title: p.title || 'Command failed',
    where: p.where || 'workspace',
    error: String(p.error || '').slice(0, 1000),
    cause: p.cause || null,
    possibleCause: p.possibleCause || null,
    nextStep: p.nextStep || 'Inspect the error output, fix the issue, and re-run the check.'
  };
  problems.unshift(entry);
  if (problems.length > 50) problems.length = 50;
  return entry;
}

const collector = createCollector({
  onEvent: (ev) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send('collector:event', ev);
    }
  }
});

function getDeviceInfo() {
  const cfg = readConfig();
  let deviceId = cfg.deviceId;
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    try { fs.writeFileSync(configFile(), JSON.stringify({ ...cfg, deviceId })); } catch {}
  }
  return { id: deviceId, name: os.hostname(), platform: process.platform };
}

function shouldExecuteOnDevice(targetDevice, localDeviceId) {
  if (!targetDevice) return true;
  return String(targetDevice) === String(localDeviceId);
}

ipcMain.handle('config:get', () => {
  const dev = getDeviceInfo();
  return { ...readConfig(), device: dev.name, deviceId: dev.id, platform: dev.platform };
});
ipcMain.handle('config:save', (_e, input) => saveConfig(input));
ipcMain.handle('workspace:get', () => {
  const dev = getDeviceInfo();
  return { ...collector.getState(), plan: currentPlan, problems: problems.slice(), device: dev, devices: [dev] };
});
ipcMain.handle('workspace:choose', async () => {
  if (!mainWin) return { ...collector.getState(), plan: currentPlan, problems: problems.slice() };
  const res = await dialog.showOpenDialog(mainWin, { properties: ['openDirectory'] });
  if (res.canceled || !res.filePaths[0]) return { ...collector.getState(), plan: currentPlan, problems: problems.slice() };
  const folder = res.filePaths[0];
  const current = readConfig();
  try { fs.writeFileSync(configFile(), JSON.stringify({ ...current, folder })); } catch {}
  return { ...collector.watchFolder(folder), plan: currentPlan, problems: problems.slice() };
});

ipcMain.handle('prompt:send', (_e, payload) => {
  const rawText = typeof payload === 'string' ? payload : payload?.text;
  const targetDevice = typeof payload === 'object' && payload ? payload.targetDevice : null;
  const dev = getDeviceInfo();
  if (targetDevice && !shouldExecuteOnDevice(targetDevice, dev.id)) {
    return {
      kind: 'queued_remote',
      reply: `Command targeted for another device (${targetDevice}). This device (${dev.name}) will not run it.`
    };
  }
  const text = String(rawText || '').trim();
  if (!text) return { error: 'Enter a prompt first.' };
  const kind = classifyPrompt(text);
  const ws = collector.getState();

  if (kind === 'question') {
    return {
      kind: 'question',
      reply: `Question received on ${dev.name} (no files changed). Active folder: ${ws.folder || 'none'}. Detected stack items: ${ws.stack.length}.`
    };
  }

  const nextVersion = currentPlan ? currentPlan.version + 1 : 1;
  currentPlan = {
    version: nextVersion,
    kind,
    request: text,
    understanding: `Mode: ${kind.toUpperCase()}. Target folder: ${ws.folder || 'none'}. Will not edit any files until Approve Plan is selected.`,
    flowchart: 'Request -> Plan Screen -> Approve Plan -> Review Branch -> QA -> Approve Release',
    mockup: 'No screen change approved yet. Waiting for Approve Plan.',
    checks: ['No console errors', 'Expected change verified with evidence'],
    status: 'pending',
    comment: ''
  };
  return { kind, plan: currentPlan };
});

ipcMain.handle('plan:approve', (_e, version) => {
  if (!currentPlan || currentPlan.version !== version) {
    return { error: 'This plan version is outdated. Refresh to view the latest plan.' };
  }
  currentPlan.status = 'approved';
  return { plan: currentPlan };
});

ipcMain.handle('plan:change', (_e, payload) => {
  const comment = String(payload?.comment || '').trim();
  if (!comment) return { error: 'Enter a comment explaining what to change.' };
  if (!currentPlan) return { error: 'No active plan to change.' };
  currentPlan.status = 'change_requested';
  currentPlan.comment = comment;
  return { plan: currentPlan };
});

ipcMain.handle('check:run', (_e, script) => new Promise((resolve) => {
  const ws = collector.getState();
  const cwd = ws.folder || defaultFolder;
  const code = String(script || 'process.exit(1)');
  execFile(process.execPath, ['-e', code], { cwd, timeout: 5000, env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } }, (err, stdout, stderr) => {
    if (err) {
      const prob = recordProblem({
        title: `Check failed (exit code ${err.code ?? 1})`,
        where: cwd,
        error: (stderr || err.message || 'Unknown error').trim(),
        cause: `Node check exited with non-zero status (${err.code ?? 1}).`,
        nextStep: 'Review the stderr message, fix the underlying code, and run the check again.'
      });
      resolve({ ok: false, problem: prob, problems: problems.slice() });
      return;
    }
    resolve({ ok: true, stdout: String(stdout || '').trim(), problems: problems.slice() });
  });
}));

ipcMain.handle('connections:test', () => {
  const ws = collector.getState();
  return probeConnections(ws.folder || defaultFolder);
});

ipcMain.handle('notes:list', () => {
  const folder = collector.getState().folder || defaultFolder;
  const file = path.join(folder, 'notes.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; }
});

ipcMain.handle('notes:save', (_e, note) => {
  const text = String(note?.text || '').trim();
  if (!text) return { error: 'Enter a note before saving.' };
  const folder = collector.getState().folder || defaultFolder;
  const file = path.join(folder, 'notes.json');
  let list = [];
  try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  if (!Array.isArray(list)) list = [];
  const item = {
    id: crypto.randomUUID(),
    x: Number(note?.x ?? 50),
    y: Number(note?.y ?? 50),
    viewport: String(note?.viewport || 'desktop'),
    text,
    status: 'queued',
    time: new Date().toISOString()
  };
  list.unshift(item);
  fs.writeFileSync(file, JSON.stringify(list, null, 2), 'utf8');
  return { ok: true, note: item, notes: list };
});

ipcMain.handle('video:export', (_e, opts) => exportMp4(opts || {}));

ipcMain.handle('clipboard:write', (_e, text) => {
  clipboard.writeText(String(text || ''));
  return { ok: true };
});

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 640,
    backgroundColor: '#0A0A0A', title: 'Andromeda', autoHideMenuBar: true,
    icon: path.join(__dirname, 'renderer', 'app-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  mainWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWin.webContents.on('will-navigate', (e) => e.preventDefault());

  const shotArg = process.argv.find((a) => a.startsWith('--shot='));
  const viewArg = process.argv.find((a) => a.startsWith('--view='));
  const phase3Test = process.argv.includes('--phase3-test');
  const startLocal = process.argv.includes('--local');
  const startSplit = process.argv.includes('--split');
  const query = {};
  if (startLocal) query.local = '1';
  if (startSplit) query.split = '1';
  if (viewArg) query.view = viewArg.slice('--view='.length);
  if (phase3Test) query.phase3test = '1';

  mainWin.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query });

  if (shotArg) {
    const outPath = shotArg.slice('--shot='.length);
    mainWin.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const img = await mainWin.webContents.capturePage();
          fs.writeFileSync(outPath, img.toPNG());
        } finally {
          app.quit();
        }
      }, phase3Test ? 1800 : 800);
    });
  }
}

app.whenReady().then(() => {
  installGlobalHook();
  const saved = readConfig();
  collector.start(saved.folder || defaultFolder);
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('window-all-closed', () => {
  collector.stop();
  if (process.platform !== 'darwin') app.quit();
});
