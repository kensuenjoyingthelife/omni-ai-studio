#!/usr/bin/env node
/**
 * Andromeda PC Collector (andromeda-studio/collector/collector.mjs)
 * - Runs on your local PC (Node.js 20+, zero npm dependencies).
 * - Reads SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from local .env (never committed).
 * - Uploads queued hook events from .agents/queue/events.jsonl to Supabase `events` table
 *   with deduplication (unique event id) and offline retry.
 * - Sends agent heartbeat every 15s (45s missing = OFFLINE on the site).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const QUEUE_FILE = path.join(REPO_ROOT, '.agents', 'queue', 'events.jsonl');
const CURSOR_FILE = path.join(REPO_ROOT, '.agents', 'queue', 'collector.cursor.json');
const ENV_FILE = path.join(__dirname, '.env');

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const val = m[2].replace(/^["']|["']$/g, '');
    if (!process.env[m[1]]) process.env[m[1]] = val;
  }
}

loadEnv(ENV_FILE);

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const AGENT_NAME = process.env.ANDROMEDA_AGENT_NAME || 'IDE-Collector';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in andromeda-studio/collector/.env');
  process.exit(1);
}

function readCursor() {
  try {
    return JSON.parse(fs.readFileSync(CURSOR_FILE, 'utf8')).offset || 0;
  } catch {
    return 0;
  }
}

function writeCursor(offset) {
  fs.mkdirSync(path.dirname(CURSOR_FILE), { recursive: true });
  fs.writeFileSync(CURSOR_FILE, JSON.stringify({ offset, updatedAt: new Date().toISOString() }), 'utf8');
}

async function sbPost(table, rows, onConflict = 'id') {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=${encodeURIComponent(onConflict)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SERVICE_KEY,
      'Authorization': `Bearer ${SERVICE_KEY}`,
      'Prefer': 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(rows)
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase ${table} ${res.status}: ${text.slice(0, 200)}`);
  }
}

async function flushQueue() {
  if (!fs.existsSync(QUEUE_FILE)) return;
  const stat = fs.statSync(QUEUE_FILE);
  let offset = readCursor();
  if (stat.size < offset) offset = 0; // file was rotated/truncated
  if (stat.size === offset) return;

  const fd = fs.openSync(QUEUE_FILE, 'r');
  const buf = Buffer.alloc(stat.size - offset);
  fs.readSync(fd, buf, 0, buf.length, offset);
  fs.closeSync(fd);

  const lines = buf.toString('utf8').split('\n').filter(Boolean);
  if (!lines.length) return;

  const rows = [];
  for (const line of lines) {
    try {
      const ev = JSON.parse(line);
      rows.push({
        id: ev.id,
        task: ev.task || null,
        agent: ev.agent || 'UNKNOWN',
        kind: ev.kind || ev.event || 'event',
        message: ev.message || '',
        file: ev.file || null,
        diff: ev.diff || null,
        output: ev.output || null,
        time: ev.time || new Date().toISOString()
      });
    } catch {
      // skip malformed partial line
    }
  }

  if (!rows.length) return;
  await sbPost('events', rows, 'id');
  writeCursor(stat.size);
  console.log(`[collector] Uploaded ${rows.length} event(s) -> Supabase`);
}

async function sendHeartbeat() {
  try {
    await sbPost('agents', [{
      name: AGENT_NAME,
      status: 'online',
      current_task: null,
      last_seen: new Date().toISOString()
    }], 'name');
  } catch (err) {
    console.warn(`[collector] Heartbeat offline/retry: ${err.message}`);
  }
}

async function tick() {
  try {
    await flushQueue();
  } catch (err) {
    console.warn(`[collector] Upload retry queued: ${err.message}`);
  }
}

console.log(`[collector] Watching ${QUEUE_FILE}`);
console.log(`[collector] Target Supabase: ${SUPABASE_URL}`);
tick();
sendHeartbeat();
setInterval(tick, 2000);
setInterval(sendHeartbeat, 15000);
