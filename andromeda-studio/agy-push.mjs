#!/usr/bin/env node
/**
 * agy-push.mjs — Antigravity -> Andromeda Real-Live Event Bridge CLI
 * Usage:
 *   node agy-push.mjs '{"studio":"video","status":"running","task":"...","activeAgent":"v_director"}'
 *   node agy-push.mjs reset
 */
const endpoint = process.env.ANDROMEDA_URL || 'http://127.0.0.1:4173/api/event';
const arg = process.argv[2] || '{}';
const payload = arg === 'reset' ? { action: 'reset' } : JSON.parse(arg);

const res = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload)
});
const out = await res.json();
if (!res.ok) {
  console.error('Andromeda bridge error:', out);
  process.exit(1);
}
console.log('Andromeda synced:', JSON.stringify(out));
