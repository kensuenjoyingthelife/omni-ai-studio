const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createCollector } = require('./collector');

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

let mainWin = null;
const defaultFolder = path.resolve(__dirname, '..');
const collector = createCollector({
  onEvent: (ev) => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send('collector:event', ev);
    }
  }
});

ipcMain.handle('config:get', () => ({ ...readConfig(), device: os.hostname() }));
ipcMain.handle('config:save', (_e, input) => saveConfig(input));
ipcMain.handle('workspace:get', () => collector.getState());
ipcMain.handle('workspace:choose', async () => {
  if (!mainWin) return collector.getState();
  const res = await dialog.showOpenDialog(mainWin, { properties: ['openDirectory'] });
  if (res.canceled || !res.filePaths[0]) return collector.getState();
  const folder = res.filePaths[0];
  const current = readConfig();
  try { fs.writeFileSync(configFile(), JSON.stringify({ ...current, folder })); } catch {}
  return collector.watchFolder(folder);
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
  const editTestArg = process.argv.find((a) => a.startsWith('--edit-test='));
  const startLocal = process.argv.includes('--local');
  const query = {};
  if (startLocal) query.local = '1';
  if (viewArg) query.view = viewArg.slice('--view='.length);

  mainWin.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query });

  if (shotArg) {
    const outPath = shotArg.slice('--shot='.length);
    mainWin.webContents.once('did-finish-load', () => {
      setTimeout(() => {
        if (editTestArg) {
          const target = editTestArg.slice('--edit-test='.length);
          try { fs.appendFileSync(target, `\n// Phase 2 live edit test ${new Date().toISOString()}\n`); } catch {}
        }
        setTimeout(async () => {
          try {
            const img = await mainWin.webContents.capturePage();
            fs.writeFileSync(outPath, img.toPNG());
          } finally {
            app.quit();
          }
        }, editTestArg ? 1200 : 800);
      }, 600);
    });
  }
}

app.whenReady().then(() => {
  const saved = readConfig();
  collector.start(saved.folder || defaultFolder);
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});

app.on('window-all-closed', () => {
  collector.stop();
  if (process.platform !== 'darwin') app.quit();
});
