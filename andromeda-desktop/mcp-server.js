#!/usr/bin/env node
/**
 * Andromeda Local MCP Server (stdio JSON-RPC 2.0, zero dependencies)
 * Tools: report_task, report_check, read_notes
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const readline = require('node:readline');

const QUEUE_DIR = path.join(os.homedir(), '.andromeda', 'queue');

const TOOLS = [
  {
    name: 'report_task',
    description: 'Report real task progress from any MCP-capable AI tool into Andromeda.',
    inputSchema: {
      type: 'object',
      properties: {
        agent: { type: 'string' },
        title: { type: 'string' },
        status: { type: 'string', enum: ['queued', 'working', 'review', 'done', 'failed', 'stopped'] },
        message: { type: 'string' }
      },
      required: ['title', 'status']
    }
  },
  {
    name: 'report_check',
    description: 'Report a real QA or security check result with evidence.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        status: { type: 'string', enum: ['pass', 'fail', 'not_tested'] },
        note: { type: 'string' }
      },
      required: ['name', 'status']
    }
  },
  {
    name: 'read_notes',
    description: 'Read queued Pin Notes from notes.json in the project folder.',
    inputSchema: {
      type: 'object',
      properties: {
        folder: { type: 'string' }
      }
    }
  }
];

function enqueue(event, payload) {
  fs.mkdirSync(QUEUE_DIR, { recursive: true });
  const id = crypto.randomUUID();
  const record = JSON.stringify({ id, event, time: new Date().toISOString(), input: payload });
  const tmp = path.join(QUEUE_DIR, `${id}.tmp`);
  const final = path.join(QUEUE_DIR, `${Date.now()}-${id}.json`);
  fs.writeFileSync(tmp, record, 'utf8');
  fs.renameSync(tmp, final);
  return id;
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

function handle(req) {
  const { id, method, params } = req;
  if (method === 'initialize') {
    return send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'andromeda-mcp', version: '0.1.0' }
      }
    });
  }
  if (method === 'notifications/initialized') return;
  if (method === 'tools/list') {
    return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  }
  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    if (name === 'report_task') {
      const evId = enqueue('MCP:report_task', { toolCall: { name: 'report_task', args } });
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: `Queued task event ${evId}` }] } });
    }
    if (name === 'report_check') {
      const evId = enqueue('MCP:report_check', { toolCall: { name: 'report_check', args } });
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: `Queued check event ${evId}` }] } });
    }
    if (name === 'read_notes') {
      const folder = args.folder || process.cwd();
      const notesFile = path.join(folder, 'notes.json');
      let notes = [];
      try { notes = JSON.parse(fs.readFileSync(notesFile, 'utf8')); } catch {}
      return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(notes) }] } });
    }
    return send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } });
  }
  if (id != null) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try { handle(JSON.parse(trimmed)); } catch {}
});
