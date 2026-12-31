const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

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
  fs.writeFileSync(configFile(), JSON.stringify({ url, key }));
  return {};
}

ipcMain.handle('config:get', () => ({ ...readConfig(), device: os.hostname() }));
ipcMain.handle('config:save', (_e, input) => saveConfig(input));

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 640,
    backgroundColor: '#0A0A0A', title: 'Andromeda', autoHideMenuBar: true,
    icon: path.join(__dirname, 'renderer', 'app-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  const shotArg = process.argv.find((a) => a.startsWith('--shot='));
  const startLocal = process.argv.includes('--local');
  const query = startLocal ? { local: '1' } : {};
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'), { query });
  if (shotArg) {
    const outPath = shotArg.slice('--shot='.length);
    win.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const img = await win.webContents.capturePage();
          fs.writeFileSync(outPath, img.toPNG());
        } finally {
          app.quit();
        }
      }, 800);
    });
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
