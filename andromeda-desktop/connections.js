// Phase 4: Tool detection and honest connection testing (Antigravity, Claude Code, VS Code, MCP)
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

function findBin(name) {
  const cmd = process.platform === 'win32' ? 'where' : 'which';
  try {
    const out = execFileSync(cmd, [name], { encoding: 'utf8', timeout: 2000, stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split(/\r?\n/)[0].trim() || null;
  } catch {
    return null;
  }
}

function testMcpServer() {
  const serverPath = path.join(__dirname, 'mcp-server.js');
  if (!fs.existsSync(serverPath)) {
    return { status: 'fail', note: 'mcp-server.js missing' };
  }
  const input = [
    JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }),
    JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} })
  ].join('\n') + '\n';

  const res = spawnSync(process.execPath, [serverPath], {
    input,
    encoding: 'utf8',
    timeout: 4000,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
  });
  if (res.status !== 0) {
    return { status: 'fail', note: `Exit ${res.status}: ${(res.stderr || '').slice(0, 120)}` };
  }
  const lines = String(res.stdout || '').trim().split('\n').filter(Boolean);
  try {
    const init = JSON.parse(lines[0] || '{}');
    const tools = JSON.parse(lines[1] || '{}');
    const names = (tools.result?.tools || []).map((t) => t.name);
    if (init.result?.serverInfo?.name === 'andromeda-mcp' && names.includes('report_task')) {
      return { status: 'pass', note: `Handshake OK · tools: ${names.join(', ')}` };
    }
    return { status: 'fail', note: 'Unexpected MCP response' };
  } catch (e) {
    return { status: 'fail', note: `Invalid JSON: ${e.message}` };
  }
}

const { getGlobalHookStatus } = require('./global-hook');

function probeConnections(workspaceFolder) {
  const agyBin = findBin('agy');
  const claudeBin = findBin('claude');
  const codeBin = findBin('code');
  const hasHooks = Boolean(workspaceFolder && fs.existsSync(path.join(workspaceFolder, '.agents', 'hooks.json')));
  const hasAgentsMd = Boolean(workspaceFolder && fs.existsSync(path.join(workspaceFolder, 'AGENTS.md')));
  const globalHook = getGlobalHookStatus();
  const mcp = testMcpServer();

  return [
    {
      name: 'Global Antigravity Hook',
      level: 'Level 4 (All Folders Auto-Detect)',
      detected: globalHook.installed,
      status: globalHook.installed ? 'pass' : 'fail',
      note: globalHook.installed
        ? `Installed at ${globalHook.hooksFile}`
        : `Not installed at ${globalHook.hooksFile}`
    },
    {
      name: 'Antigravity',
      level: hasHooks ? 'Level 4 (Hooks + File Watcher)' : 'Level 1 (File Watcher)',
      detected: Boolean(agyBin || hasHooks),
      status: agyBin ? 'pass' : (hasHooks ? 'not_tested' : 'fail'),
      note: agyBin
        ? `CLI found at ${agyBin}`
        : (hasHooks ? 'Hooks configured (.agents/hooks.json); agy CLI not on PATH on this machine' : 'agy CLI not found on PATH')
    },
    {
      name: 'Claude Code',
      level: claudeBin ? 'Level 4 (CLI + Hooks)' : 'Level 1 (File Watcher)',
      detected: Boolean(claudeBin),
      status: claudeBin ? 'pass' : 'not_tested',
      note: claudeBin ? `CLI found at ${claudeBin}` : 'claude CLI not installed on this machine (Not tested)'
    },
    {
      name: 'VS Code',
      level: hasAgentsMd ? 'Level 2 (File Watcher + AGENTS.md)' : 'Level 1 (File Watcher)',
      detected: Boolean(codeBin),
      status: codeBin ? 'pass' : 'not_tested',
      note: codeBin ? `CLI found at ${codeBin}` : 'code CLI not installed on this machine (Not tested)'
    },
    {
      name: 'Andromeda MCP Server',
      level: 'Level 3 (Local MCP: report_task, report_check, read_notes)',
      detected: true,
      status: mcp.status,
      note: mcp.note
    }
  ];
}

module.exports = { probeConnections, testMcpServer };
