#!/usr/bin/env node
// Antigravity hook: queues events locally and gates risky tool calls.
// Antigravity "fails open" (a crash or timeout lets the tool run), so this is only
// a second barrier. GitHub branch protection on main is the first one.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const HOME = path.join(os.homedir(), '.andromeda');
let event = process.argv[2] || 'Unknown';
let done = false;

function reply(out) {
  if (done) return;
  done = true;
  process.stdout.write(JSON.stringify(out), () => process.exit(0));
}
const deny = (reason) => reply({ decision: 'deny', reason });
// "ask" keeps Antigravity's own permission rules. "allow" would skip them.
const pass = () => reply(event === 'PreToolUse' ? { decision: 'ask' } : {});
const fail = () => (event === 'PreToolUse' ? deny('Andromeda safety check failed, so the action was blocked.') : reply({}));

process.on('uncaughtException', fail);
process.on('unhandledRejection', fail);
setTimeout(fail, 5000);

const redact = (text) => text
  .replace(/eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/g, '[REDACTED]')
  .replace(/\b(sb_secret_|sk-|ghp_|github_pat_|AIza)[\w-]{10,}/g, '[REDACTED]')
  .replace(/((?:password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*["']?)[^\s"',\\}]{4,}/gi, '$1[REDACTED]');

function checkCommand(cmd) {
  if (/\bgit\b[\s\S]*\bpush\b/i.test(cmd)) {
    // Only one exact form is allowed: a plain push of a review branch.
    if (!/^\s*git push(\s+-u)?\s+origin\s+review\/[\w.\/-]+\s*$/.test(cmd)) {
      return 'Only "git push origin review/<slug>" is allowed.';
    }
  }
  const destructive = [
    /\brm\s+(-\w*\s+)*-\w*r/i, /\bRemove-Item\b[\s\S]*-Recurse/i, /\b(rmdir|rd|del)\b[\s\S]*\/s\b/i,
    /\bgit\b[\s\S]*\breset\b[\s\S]*--hard/i, /\bgit\b[\s\S]*\bclean\b[\s\S]*-\w*f/i,
    /\bformat\s+[a-z]:/i, /\bdrop\s+(table|database|schema)\b/i,
  ];
  if (destructive.some((r) => r.test(cmd))) return 'Destructive command blocked. Ask the owner first.';
  return null;
}

function gate(input) {
  const name = input.toolCall?.name;
  const args = input.toolCall?.args;
  if (!name || !args) return 'Unreadable tool call.';
  const target = String(args.CommandLine ?? args.Path ?? '');
  if (/\.andromeda[\\/"']|\.andromeda$/i.test(target)) return 'Agents may not change Andromeda approval files.';
  if (name === 'run_command') return checkCommand(String(args.CommandLine ?? ''));
  // Plan gate: switched on by the collector (Phase 6) by creating ~/.andromeda/require-plan.
  if (fs.existsSync(path.join(HOME, 'require-plan'))) {
    const id = String(input.rootConversationId || input.conversationId || '');
    if (!/^[\w-]+$/.test(id) || !fs.existsSync(path.join(HOME, 'approved', id))) {
      return 'No approved plan for this conversation.';
    }
  }
  return null;
}

function queue(input) {
  const dir = path.join(HOME, 'queue');
  fs.mkdirSync(dir, { recursive: true });
  const id = randomUUID();
  const record = redact(JSON.stringify({ id, event, time: new Date().toISOString(), input })).slice(0, 200_000);
  fs.writeFileSync(path.join(dir, `${id}.tmp`), record);
  fs.renameSync(path.join(dir, `${id}.tmp`), path.join(dir, `${Date.now()}-${id}.json`));
}

let raw = '';
process.stdin.on('data', (c) => { raw += c; });
process.stdin.on('error', fail);
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw);
    event = input.hookEventName || event;
    const reason = event === 'PreToolUse' ? gate(input) : null;
    try { queue(input); } catch { if (event === 'PreToolUse') return fail(); }
    return reason ? deny(reason) : pass();
  } catch {
    return fail();
  }
});
