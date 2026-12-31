// Runs one Antigravity CLI turn and reports OK only when there is proof.
// Exit code 0 is not proof: headless mode can deny an action and still exit 0.
import { spawn } from 'node:child_process';

export function judge({ code, stdout, stderr }) {
  const lines = stdout.split('\n').filter(Boolean);
  let result = null;
  for (const line of lines) {
    try {
      const msg = JSON.parse(line);
      if (msg.type === 'result' || msg.event === 'result') result = msg;
    } catch { /* not a JSON line */ }
  }
  if (code !== 0) return { ok: false, reason: `agy exited with code ${code}: ${stderr.trim().slice(0, 500)}` };
  if (/den(y|ied)|permission|not allowed/i.test(stderr)) return { ok: false, reason: `Action denied: ${stderr.trim().slice(0, 500)}` };
  if (!result) return { ok: false, reason: 'No result event from agy.' };
  if (/error|fail/i.test(String(result.status ?? ''))) return { ok: false, reason: `agy reported ${result.status}` };
  return { ok: true, result };
}

export function runAgy({ prompt, cwd, conversationId, mode = 'plan', timeoutMs = 30 * 60_000, bin = 'agy', binArgs = [] }) {
  const args = [...binArgs, '-p', prompt, '--output-format', 'stream-json', '--mode', mode];
  if (conversationId) args.push('--conversation', conversationId);
  return new Promise((resolve) => {
    let stdout = '', stderr = '', timedOut = false;
    const child = spawn(bin, args, { cwd, shell: false, stdio: ['ignore', 'pipe', 'pipe'] });
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ ok: false, reason: `Cannot start agy: ${e.message}` }); });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve(timedOut ? { ok: false, reason: 'Time limit reached.' } : judge({ code, stdout, stderr }));
    });
  });
}
