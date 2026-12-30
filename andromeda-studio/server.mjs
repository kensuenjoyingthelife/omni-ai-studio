import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const STATE_FILE = path.join(__dirname, 'live_state.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
};

const SECURITY_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: http: https:; media-src 'self' data: blob: http: https:; frame-src 'self' http: https:; connect-src 'self' http://localhost:20128 https:; manifest-src 'self'; worker-src 'self'; frame-ancestors 'self'; base-uri 'self';",
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

const VIDEO_PIPELINE_DEFAULT = [
  { id: 'script', stage: 'SCRIPT & HOOK', detail: 'Waiting for task', status: 'Idle' },
  { id: 'voice', stage: 'VOICE-OVER', detail: 'Waiting for task', status: 'Idle' },
  { id: 'align', stage: 'FORCED ALIGN', detail: 'Waiting for task', status: 'Idle' },
  { id: 'world', stage: 'CAST & WORLD', detail: 'Waiting for task', status: 'Idle' },
  { id: 'camera', stage: 'CAMERA SHOTS', detail: 'Waiting for task', status: 'Idle' },
  { id: 'captions', stage: 'CAPTIONS', detail: 'Waiting for task', status: 'Idle' },
  { id: 'audio', stage: 'SFX / BGM MIX', detail: 'Waiting for task', status: 'Idle' },
  { id: 'sheet', stage: 'CONTACT SHEET', detail: 'Waiting for task', status: 'Idle' },
  { id: 'export', stage: 'MP4 EXPORT', detail: 'Waiting for task', status: 'Idle' }
];

const VIDEO_ROSTER_DEFAULT = [
  { id: 'v_critic', role: 'Frame, Caption & Audio QC Critic (Final Gate)', sop: 'FFprobe/LUFS + frame contact-sheet + safe-zone gate', state: 'Idle' },
  { id: 'v_director', role: 'AI Story & 2-Second Hook Director', sop: '2s visual hook + natural 85/15 Taglish beat table', state: 'Idle' },
  { id: 'v_cast', role: 'Character Rig & Pose Animator', sop: 'Consistent rig proportions, grounded poses & IK', state: 'Idle' },
  { id: 'v_world', role: '3D / 2.5D World & Prop Builder', sop: 'Zero floating props, clean silhouettes & depth', state: 'Idle' },
  { id: 'v_camera', role: 'Camera Spline & DOF Cinematographer', sop: 'Hermite/Catmull-Rom cuts + per-shot focus target', state: 'Idle' },
  { id: 'v_caption', role: 'Word-Synced Caption Lead', sop: '1-3 words synced to words.json @ y=70% / safe-zone', state: 'Idle' },
  { id: 'v_voice', role: 'Voice-Over & Forced-Alignment Lead', sop: '16kHz phrase + word alignment without drift', state: 'Idle' },
  { id: 'v_sfx', role: 'SFX & Voice-Keyed Ducking Engineer', sop: 'VO 0 dB, SFX -11 dB, ducked BGM / -14 LUFS', state: 'Idle' },
  { id: 'v_shader', role: 'Shader, Ink & Lighting Lead', sop: 'Crisp ink outline, rim light & zero black geometry blocks', state: 'Idle' },
  { id: 'v_master', role: 'Remotion / FFmpeg MP4 Master Engineer', sop: 'H.264 + AAC verified playable master under delivery cap', state: 'Idle' }
];

const APP_STACK_DEFAULT = [
  { id: 'ui', group: 'UI', layer: 'UI & UX', detail: 'Waiting for task', status: 'Idle' },
  { id: 'fe', group: 'UI', layer: 'FRONTEND', detail: 'Waiting for task', status: 'Idle' },
  { id: '3d', group: 'UI', layer: '3D & MOTION', detail: 'Waiting for task', status: 'Idle' },
  { id: 'mob', group: 'MOBILE', layer: 'MOBILE', detail: 'Waiting for task', status: 'Idle' },
  { id: 'rt', group: 'MOBILE', layer: 'REALTIME', detail: 'Waiting for task', status: 'Idle' },
  { id: 'api', group: 'BACKEND', layer: 'API', detail: 'Waiting for task', status: 'Idle' },
  { id: 'be', group: 'BACKEND', layer: 'BACKEND', detail: 'Waiting for task', status: 'Idle' },
  { id: 'db', group: 'BACKEND', layer: 'DATABASE', detail: 'Waiting for task', status: 'Idle' },
  { id: 'sec', group: 'OPS', layer: 'SECURITY', detail: 'Waiting for task', status: 'Idle' },
  { id: 'ai', group: 'OPS', layer: 'AI ROUTING', detail: 'Waiting for task', status: 'Idle' },
  { id: 'qa', group: 'OPS', layer: 'TESTING', detail: 'Waiting for task', status: 'Idle' },
  { id: 'dep', group: 'OPS', layer: 'DEPLOY', detail: 'Waiting for task', status: 'Idle' }
];

const APP_ROSTER_DEFAULT = [
  { id: 'a_critic', role: 'Customer POV Critic (Hardest Final Gate)', sop: 'Playwright DOM 4px grid, card height delta <=1px, 0 overflow, WCAG >=4.5:1', state: 'Idle' },
  { id: 'a_ui', role: 'Senior Frontend UI & UX Architect', sop: 'DESIGN.md tokens, zero AI-slop, 3-second hierarchy', state: 'Idle' },
  { id: 'a_mob', role: 'Mobile & PWA Lead', sop: '>=44px touch targets, safe areas, offline manifest/SW', state: 'Idle' },
  { id: 'a_be', role: 'Senior Backend Engineer', sop: 'Clean endpoints, strict error handling, Ponytail YAGNI', state: 'Idle' },
  { id: 'a_db', role: 'Senior Database Architect', sop: 'ACID schemas, indexes, Row-Level Security (RLS)', state: 'Idle' },
  { id: 'a_sec', role: 'Cybersecurity Senior Lead', sop: 'OWASP ASVS, CSP/HSTS, RBAC, Zod, parameterized SQL', state: 'Idle' },
  { id: 'a_arch', role: 'Chief System Architect', sop: 'Token-lean modular architecture & live SSE state', state: 'Idle' },
  { id: 'a_se', role: 'Senior Software Engineer', sop: 'Zero console errors, deterministic state & types', state: 'Idle' },
  { id: 'a_qa', role: 'Senior QA Automation Tester', sop: 'End-to-end Playwright verification across viewports', state: 'Idle' },
  { id: 'a_sre', role: 'DevOps & Reliability SRE', sop: 'Health checks, daemon stability & clean git commits', state: 'Idle' }
];

function createBlankState() {
  return {
    version: '4.0-live',
    updatedAt: null,
    status: 'idle', // 'idle' | 'running' | 'rejected' | 'done'
    activeStudio: null, // null | 'video' | 'app'
    task: null,
    activeAgent: null,
    engineOrTarget: null,
    video: {
      status: 'idle',
      task: null,
      engine: null,
      activeAgent: null,
      preview: null, // { kind: 'video'|'image'|'iframe', url: string, label?: string }
      scriptBeats: [],
      filesChanged: {}, // { filename: contentOrDiff }
      terminal: [], // [{ ts, agent, line }]
      pipeline: structuredClone(VIDEO_PIPELINE_DEFAULT),
      roster: structuredClone(VIDEO_ROSTER_DEFAULT),
      critic: { status: 'idle', summary: 'IDLE — Waiting for Antigravity video render', metrics: 'No render audited yet', issues: [] },
      notes: [] // [{ id, ts, studio:'video', xPct, yPct, timeSec, comment, resolved }]
    },
    app: {
      status: 'idle',
      task: null,
      target: null,
      activeAgent: null,
      preview: null, // { kind: 'iframe'|'image', url: string, label?: string }
      filesChanged: {},
      terminal: [],
      securityChecks: [], // [{ name, status }]
      checklist: structuredClone(APP_STACK_DEFAULT),
      roster: structuredClone(APP_ROSTER_DEFAULT),
      critic: { status: 'idle', summary: 'IDLE — Waiting for Antigravity app build', metrics: 'No DOM audited yet', issues: [] },
      notes: []
    },
    tokenLedger: {
      priorBaseline: 0,
      savedTotal: 0,
      daily: {}
    },
    models: [
      { id: 'antigravity', name: 'Antigravity Active Session', daily: 0, weekly: 0 },
      { id: 'gemini', name: 'Gemini 3.1 Pro', daily: 0, weekly: 0 },
      { id: 'claude', name: 'Claude Opus / Sonnet', daily: 0, weekly: 0 },
      { id: 'omniroute', name: 'OmniRoute Fallback', daily: 0, weekly: 0 }
    ]
  };
}

function loadState() {
  if (fs.existsSync(STATE_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      if (parsed && parsed.version === '4.0-live') return parsed;
    } catch {}
  }
  const fresh = createBlankState();
  fs.writeFileSync(STATE_FILE, JSON.stringify(fresh, null, 2), 'utf8');
  return fresh;
}

let liveState = loadState();
const sseClients = new Set();

function persistAndBroadcast() {
  liveState.updatedAt = new Date().toISOString();
  fs.writeFileSync(STATE_FILE, JSON.stringify(liveState, null, 2), 'utf8');
  const payload = `data: ${JSON.stringify(liveState)}\n\n`;
  for (const client of sseClients) {
    try { client.write(payload); } catch { sseClients.delete(client); }
  }
}

function nowHHMMSS() {
  return new Date().toTimeString().slice(0, 8);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

// Convert local absolute workspace/artifact path into a safe /api/media?path=... URL
function normalizePreview(preview) {
  if (!preview) return null;
  if (typeof preview === 'string') {
    const isFsPath = ALLOWED_MEDIA_ROOTS.some(root => preview.startsWith(root + path.sep));
    if (!isFsPath && (preview.startsWith('http://') || preview.startsWith('https://') || preview.startsWith('/'))) {
      const lower = preview.toLowerCase();
      const kind = lower.endsWith('.mp4') || lower.endsWith('.webm') ? 'video'
        : (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp') ? 'image' : 'iframe');
      return { kind, url: preview, label: preview };
    }
    const ext = path.extname(preview).toLowerCase();
    const kind = (ext === '.mp4' || ext === '.webm') ? 'video'
      : (['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(ext) ? 'image' : 'iframe');
    return { kind, url: `/api/media?path=${encodeURIComponent(preview)}&t=${Date.now()}`, label: path.basename(preview) };
  }
  if (preview.filePath) {
    const ext = path.extname(preview.filePath).toLowerCase();
    const kind = preview.kind || ((ext === '.mp4' || ext === '.webm') ? 'video'
      : (['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(ext) ? 'image' : 'iframe'));
    return {
      kind,
      url: `/api/media?path=${encodeURIComponent(preview.filePath)}&t=${Date.now()}`,
      label: preview.label || path.basename(preview.filePath)
    };
  }
  return preview;
}

function applyEvent(ev) {
  if (ev.action === 'reset') {
    const keepTokens = liveState.tokenLedger;
    const keepModels = liveState.models;
    liveState = createBlankState();
    if (!ev.wipeTokens) {
      liveState.tokenLedger = keepTokens;
      liveState.models = keepModels;
    }
    persistAndBroadcast();
    return liveState;
  }

  const studioKey = ev.studio === 'video' ? 'video' : (ev.studio === 'app' ? 'app' : (liveState.activeStudio || 'app'));
  const target = liveState[studioKey];

  liveState.activeStudio = studioKey;
  if (ev.status) {
    liveState.status = ev.status;
    target.status = ev.status;
  }
  if (ev.task !== undefined) {
    liveState.task = ev.task;
    target.task = ev.task;
  }
  if (ev.engine && studioKey === 'video') {
    target.engine = ev.engine;
    liveState.engineOrTarget = ev.engine;
  }
  if (ev.target && studioKey === 'app') {
    target.target = ev.target;
    liveState.engineOrTarget = ev.target;
  }

  if (ev.activeAgent !== undefined) {
    liveState.activeAgent = ev.activeAgent;
    target.activeAgent = ev.activeAgent;
    target.roster.forEach(r => {
      if (ev.activeAgent && (r.id === ev.activeAgent || r.role.toLowerCase().includes(String(ev.activeAgent).toLowerCase()))) {
        r.state = ev.status === 'done' ? 'Signed off' : 'Working live';
      } else if (r.state === 'Working live') {
        r.state = 'Signed off';
      }
    });
  }

  if (Array.isArray(ev.rosterUpdates)) {
    for (const u of ev.rosterUpdates) {
      const row = target.roster.find(r => r.id === u.id || r.role.toLowerCase().includes(String(u.id || u.role || '').toLowerCase()));
      if (row && u.state) row.state = u.state;
    }
  }

  if (ev.status === 'done') {
    target.roster.forEach(r => {
      if (r.state === 'Working live') r.state = 'Signed off';
    });
  }

  if (ev.terminalLine || ev.actionText) {
    target.terminal.push({
      ts: nowHHMMSS(),
      agent: ev.activeAgent || ev.agent || 'antigravity',
      line: String(ev.terminalLine || ev.actionText)
    });
    target.terminal = target.terminal.slice(-60);
  }

  if (Array.isArray(ev.terminalTail)) {
    for (const line of ev.terminalTail) {
      target.terminal.push({
        ts: nowHHMMSS(),
        agent: ev.activeAgent || ev.agent || 'shell',
        line: String(line)
      });
    }
    target.terminal = target.terminal.slice(-60);
  }

  if (ev.filesChanged && typeof ev.filesChanged === 'object') {
    for (const [fn, content] of Object.entries(ev.filesChanged)) {
      target.filesChanged[fn] = String(content);
    }
  }

  if (ev.readFiles && Array.isArray(ev.readFiles)) {
    for (const fp of ev.readFiles) {
      try {
        if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
          const raw = fs.readFileSync(fp, 'utf8').slice(0, 16000);
          target.filesChanged[path.basename(fp)] = raw;
        }
      } catch {}
    }
  }

  if (ev.preview !== undefined || ev.previewUrlOrAsset !== undefined) {
    target.preview = normalizePreview(ev.preview !== undefined ? ev.preview : ev.previewUrlOrAsset);
  }

  if (studioKey === 'video' && Array.isArray(ev.scriptBeats)) {
    target.scriptBeats = ev.scriptBeats;
  }

  if (studioKey === 'app' && Array.isArray(ev.securityChecks)) {
    target.securityChecks = ev.securityChecks;
  }

  if (Array.isArray(ev.checklistUpdates)) {
    const list = studioKey === 'video' ? target.pipeline : target.checklist;
    for (const u of ev.checklistUpdates) {
      const key = String(u.id || u.stage || u.layer || '').toLowerCase();
      const item = list.find(i => i.id.toLowerCase() === key || (i.stage || i.layer).toLowerCase() === key);
      if (item) {
        if (u.detail !== undefined) item.detail = u.detail;
        if (u.status !== undefined) item.status = u.status;
      } else if (u.layer || u.stage) {
        list.unshift({
          id: u.id || `step_${Date.now()}`,
          group: u.group || 'UI',
          stage: u.stage || u.layer,
          layer: u.layer || u.stage,
          detail: u.detail || 'Updated by Antigravity',
          status: u.status || 'Verified'
        });
      }
    }
  }

  if (ev.critic && typeof ev.critic === 'object') {
    target.critic = {
      status: ev.critic.status || (Array.isArray(ev.critic.issues) && ev.critic.issues.length > 0 ? 'rejected' : 'passed'),
      summary: ev.critic.summary || (Array.isArray(ev.critic.issues) && ev.critic.issues.length > 0 ? `${ev.critic.issues.length} issues rejected` : 'Signed off — 0 issues'),
      metrics: ev.critic.metrics || '',
      issues: Array.isArray(ev.critic.issues) ? ev.critic.issues : []
    };
    const criticRole = target.roster[0];
    if (criticRole) {
      criticRole.state = target.critic.status === 'rejected' ? 'Rejected' : (target.critic.status === 'passed' ? 'Signed off' : 'Auditing');
    }
    if (target.critic.status === 'rejected') {
      liveState.status = 'rejected';
      target.status = 'rejected';
    }
  }

  if (typeof ev.tokensUsed === 'number' && ev.tokensUsed > 0) {
    const k = todayKey();
    liveState.tokenLedger.daily[k] = (liveState.tokenLedger.daily[k] || 0) + Math.round(ev.tokensUsed);
    if (typeof ev.tokensSaved === 'number') {
      liveState.tokenLedger.savedTotal = (liveState.tokenLedger.savedTotal || 0) + Math.round(ev.tokensSaved);
    }
  }

  persistAndBroadcast();
  return liveState;
}

// Also watch STATE_FILE in case Antigravity writes atomic JSON updates directly
let watchDebounce = null;
fs.watchFile(STATE_FILE, { interval: 600 }, () => {
  if (watchDebounce) clearTimeout(watchDebounce);
  watchDebounce = setTimeout(() => {
    try {
      const disk = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      if (disk && disk.updatedAt !== liveState.updatedAt) {
        liveState = disk;
        const payload = `data: ${JSON.stringify(liveState)}\n\n`;
        for (const client of sseClients) {
          try { client.write(payload); } catch { sseClients.delete(client); }
        }
      }
    } catch {}
  }, 120);
});

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > 512_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

const ALLOWED_MEDIA_ROOTS = [
  '/home/antigravity',
  '/tmp'
];

http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const urlPath = parsedUrl.pathname;

  if (urlPath === '/api/health') {
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      ok: true,
      studio: 'Andromeda v4.0 Real-Live Bridge',
      sseClients: sseClients.size,
      status: liveState.status,
      activeStudio: liveState.activeStudio
    }));
  }

  // Real-time Server-Sent Events stream for Desktop & Phone browsers
  if (urlPath === '/api/stream' && req.method === 'GET') {
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive'
    });
    res.write(`data: ${JSON.stringify(liveState)}\n\n`);
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }

  // Snapshot state GET + Quota/Token settings update
  if (urlPath === '/api/state') {
    if (req.method === 'GET') {
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(liveState));
    }
    if (req.method === 'POST') {
      try {
        const patch = JSON.parse(await readBody(req));
        if (patch.tokenLedger && typeof patch.tokenLedger === 'object') {
          liveState.tokenLedger = {
            ...liveState.tokenLedger,
            ...patch.tokenLedger,
            daily: { ...liveState.tokenLedger.daily, ...(patch.tokenLedger.daily || {}) }
          };
        }
        if (Array.isArray(patch.models)) liveState.models = patch.models;
        persistAndBroadcast();
        res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ saved: true }));
      } catch {
        res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }
    }
  }

  // Primary Antigravity -> Andromeda Live Execution Bridge
  if (urlPath === '/api/event' && req.method === 'POST') {
    try {
      const ev = JSON.parse(await readBody(req));
      const next = applyEvent(ev);
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, status: next.status, activeStudio: next.activeStudio }));
    } catch (err) {
      res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: String(err.message || err) }));
    }
  }

  // Click-to-Pin Note (KapeCut review concept: user pins a real coordinate/frame note on live preview)
  if (urlPath === '/api/note' && req.method === 'POST') {
    try {
      const body = JSON.parse(await readBody(req));
      const studioKey = body.studio === 'video' ? 'video' : 'app';
      const target = liveState[studioKey];
      if (body.action === 'clear') {
        target.notes = [];
      } else if (body.action === 'resolve' && body.id) {
        const n = target.notes.find(x => x.id === body.id);
        if (n) n.resolved = true;
      } else {
        const note = {
          id: `N${target.notes.length + 1}`,
          ts: nowHHMMSS(),
          studio: studioKey,
          xPct: Math.round((Number(body.xPct) || 50) * 10) / 10,
          yPct: Math.round((Number(body.yPct) || 50) * 10) / 10,
          timeSec: body.timeSec !== undefined ? Math.round(Number(body.timeSec) * 100) / 100 : null,
          comment: String(body.comment || '').trim().slice(0, 400),
          resolved: false
        };
        if (note.comment) target.notes.push(note);
      }
      persistAndBroadcast();
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, notes: target.notes }));
    } catch {
      res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Invalid note payload' }));
    }
  }

  // Serve real rendered MP4s, contact sheets, screenshots, or HTML stages from workspace/artifacts
  if (urlPath === '/api/media' && (req.method === 'GET' || req.method === 'HEAD')) {
    const rawPath = parsedUrl.searchParams.get('path') || '';
    const resolved = path.resolve(rawPath);
    const allowed = ALLOWED_MEDIA_ROOTS.some(root => resolved.startsWith(root + path.sep)) && !resolved.includes('/tokens/');
    if (!allowed || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
      return res.end('Media not found');
    }
    const stat = fs.statSync(resolved);
    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.webm')) {
      const m = /bytes=(\d+)-(\d*)/.exec(range);
      const start = m ? parseInt(m[1], 10) : 0;
      const end = m && m[2] ? parseInt(m[2], 10) : stat.size - 1;
      res.writeHead(206, {
        ...SECURITY_HEADERS,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': contentType
      });
      return fs.createReadStream(resolved, { start, end }).pipe(res);
    }
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType
    });
    return fs.createReadStream(resolved).pipe(res);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
    return res.end('Method Not Allowed');
  }

  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const safePath = path.resolve(__dirname, rel);
  if (!safePath.startsWith(__dirname) || !fs.existsSync(safePath) || fs.statSync(safePath).isDirectory()) {
    res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain' });
    return res.end('Not Found');
  }
  const ext = path.extname(safePath).toLowerCase();
  res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': MIME[ext] || 'application/octet-stream' });
  res.end(fs.readFileSync(safePath));
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Andromeda v4.0 Real-Live Bridge running at http://127.0.0.1:${PORT}`);
});
