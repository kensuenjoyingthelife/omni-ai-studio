#!/usr/bin/env node
/**
 * Andromeda Synchronous Hook Runner (.agents/scripts/andromeda-hook.mjs)
 * - Fast & synchronous: appends event to .agents/queue/events.jsonl and exits 0.
 * - Redacts tokens, keys, passwords, and .env content before queueing.
 * - Enforces Git Safety (denies git push to main, force push, destructive commands).
 * - Enforces Stop flag (.agents/queue/stop.flag) on PreToolUse.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AGENTS_DIR = path.resolve(__dirname, '..');
const QUEUE_DIR = path.join(AGENTS_DIR, 'queue');
const QUEUE_FILE = path.join(QUEUE_DIR, 'events.jsonl');
const STOP_FLAG = path.join(QUEUE_DIR, 'stop.flag');

const SECRET_PATTERNS = [
  /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/g, // JWT / Supabase keys
  /(?:sk|pk|ghp|gho|ghu|ghs|ghr|AIza)[A-Za-z0-9_-]{16,}/g,           // API keys & tokens
  /((?:SECRET|TOKEN|PASSWORD|PASSWD|API_KEY|SERVICE_ROLE_KEY|ANON_KEY|PRIVATE_KEY)\s*[:=]\s*["']?)[^\s"'\n\r]+/gi,
  /(Bearer\s+)[A-Za-z0-9._~+/=-]{12,}/gi
];

function redact(val) {
  if (val == null) return '';
  let s = typeof val === 'string' ? val : JSON.stringify(val);
  for (const re of SECRET_PATTERNS) {
    s = s.replace(re, (m, p1) => (p1 ? `${p1}[REDACTED]` : '[REDACTED]'));
  }
  return s;
}

function isSensitiveFile(filePath) {
  if (!filePath) return false;
  const base = path.basename(String(filePath)).toLowerCase();
  return base === '.env' || base.startsWith('.env.') && base !== '.env.example' || base.endsWith('.pem') || base.endsWith('.key');
}

function checkGitSafety(cmd) {
  const c = String(cmd || '');
  const rules = [
    { re: /\bgit\s+push\b[^\n]*\b(main|master)\b/i, reason: 'Blocked: direct git push to main/master is not allowed.' },
    { re: /\bgit\s+push\b[^\n]*(--force\b|-f\b|--force-with-lease\b)/i, reason: 'Blocked: force push is not allowed.' },
    { re: /\bgit\s+reset\s+--hard\b/i, reason: 'Blocked: git reset --hard is not allowed.' },
    { re: /\brm\s+-rf\s+(\/|~|\$HOME|\.git\b)/i, reason: 'Blocked: destructive rm -rf command.' }
  ];
  for (const r of rules) {
    if (r.re.test(c)) return r.reason;
  }
  return null;
}

function extractFile(toolName, args) {
  if (!args || typeof args !== 'object') return null;
  const candidates = [args.TargetFile, args.Path, args.AbsolutePath, args.path, args.file];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return null;
}

function extractDiff(toolName, filePath, cwd) {
  const editTools = new Set(['write_file', 'edit_file', 'write_to_file', 'replace_file_content', 'multi_replace_file_content']);
  if (!editTools.has(toolName) || !filePath || isSensitiveFile(filePath)) return '';
  try {
    const out = execSync(`git diff -- "${filePath}"`, {
      cwd: cwd || process.cwd(),
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return redact(out).slice(0, 6000);
  } catch {
    return '';
  }
}

let raw = '';
try {
  raw = fs.readFileSync(0, 'utf8');
} catch {
  raw = '';
}

let payload = {};
try {
  payload = raw ? JSON.parse(raw) : {};
} catch {
  payload = {};
}

const eventName = payload.hookEventName || process.argv[2] || 'Unknown';
const toolCall = payload.toolCall || {};
const toolName = toolCall.name || '';
const toolArgs = toolCall.args || {};
const filePath = extractFile(toolName, toolArgs);

// 1. PreToolUse safety & Stop flag check (MUST exit 0 with {"decision":"deny"} to block)
if (eventName === 'PreToolUse') {
  if (fs.existsSync(STOP_FLAG)) {
    const reason = (fs.readFileSync(STOP_FLAG, 'utf8').trim() || 'Stopped by Andromeda Stop command.');
    console.log(JSON.stringify({ decision: 'deny', reason }));
    process.exit(0);
  }
  if (toolName === 'run_command') {
    const blocked = checkGitSafety(toolArgs.CommandLine || toolArgs.command || '');
    if (blocked) {
      console.log(JSON.stringify({ decision: 'deny', reason: blocked }));
      process.exit(0);
    }
  }
}

// 2. Append event to local queue (fast, synchronous, never crashes agent loop)
try {
  fs.mkdirSync(QUEUE_DIR, { recursive: true });
  const eventRecord = {
    id: crypto.randomUUID(),
    time: new Date().toISOString(),
    event: eventName,
    conversation_id: payload.conversationId || null,
    transcript_path: payload.transcriptPath || null,
    agent: 'UNKNOWN', // Resolved by collector from transcript.jsonl when provable
    kind: toolName ? `${eventName}:${toolName}` : eventName,
    message: redact(
      toolName === 'run_command'
        ? (toolArgs.CommandLine || toolArgs.command || toolName)
        : (toolArgs.Description || toolArgs.Instruction || toolName || eventName)
    ).slice(0, 500),
    file: filePath ? (isSensitiveFile(filePath) ? '[REDACTED_SENSITIVE_FILE]' : filePath) : null,
    diff: eventName === 'PostToolUse' ? extractDiff(toolName, filePath, payload.cwd) : '',
    output: payload.error ? redact(payload.error).slice(0, 1000) : ''
  };
  fs.appendFileSync(QUEUE_FILE, JSON.stringify(eventRecord) + '\n', 'utf8');
} catch {
  // Fail open on telemetry write error so we never break the agent
}

// 3. Emit valid empty JSON response for Antigravity protojson parser
if (eventName === 'Stop') {
  console.log(JSON.stringify({ decision: 'stop' }));
} else {
  console.log(JSON.stringify({}));
}
process.exit(0);
