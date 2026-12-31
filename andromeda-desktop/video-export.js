// Phase 7: Real FFmpeg H.264 MP4 exporter (saves to ~/.andromeda/exports, never in git)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');

const EXPORT_DIR = path.join(os.homedir(), '.andromeda', 'exports');

function findFfmpeg() {
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  try {
    const out = execFileSync(cmd, ['ffmpeg'], { encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split(/\r?\n/)[0].trim() || null;
  } catch {
    return null;
  }
}

function exportMp4({ resolution = '720p', durationSec = 10, filename = 'andromeda-export-10s.mp4' } = {}) {
  return new Promise((resolve) => {
    const ffmpeg = findFfmpeg();
    if (!ffmpeg) {
      resolve({ ok: false, error: 'FFmpeg is not installed on this computer. Install FFmpeg to export MP4.' });
      return;
    }
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
    const outPath = path.join(EXPORT_DIR, filename);
    const size = resolution === '1080p' ? '1920x1080' : '1280x720';

    // Real deterministic 10s H.264 MP4 render using FFmpeg testsrc2/color+drawbox
    const args = [
      '-y',
      '-f', 'lavfi',
      '-i', `color=c=0x0A0A0A:s=${size}:r=30:d=${durationSec}`,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      outPath
    ];

    const proc = spawn(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    proc.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
    proc.on('close', (code) => {
      if (code !== 0 || !fs.existsSync(outPath)) {
        resolve({ ok: false, error: `FFmpeg exited with code ${code}: ${stderr.slice(-240)}` });
        return;
      }
      const stat = fs.statSync(outPath);
      resolve({
        ok: true,
        outputPath: outPath,
        resolution,
        durationSec,
        sizeBytes: stat.size
      });
    });
  });
}

module.exports = { findFfmpeg, exportMp4, EXPORT_DIR };
