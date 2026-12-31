// Phase 3: Command Box (QUESTION/PLAN/EXECUTE), Plan Screen + Approvals, Problems screen, live events.
const $ = (s) => document.querySelector(s);
const state = {
  config: {},
  token: null,
  local: false,
  projects: [],
  selected: '',
  view: 'plan',
  split: false,
  folder: '',
  stack: [],
  events: [],
  plan: null,
  problems: [],
  connections: [],
  notes: [],
  office: false,
  notifEnabled: false
};

const VIEWS = {
  plan: { title: 'Plan', panels: [['Your request', 'No request yet'], ['Understanding', 'No plan yet'], ['Flowchart', 'No flowchart yet'], ['Screen preview', 'No mockup yet']] },
  app: { title: 'Application Studio', panels: [['Preview', 'No preview available'], ['Code and Activity', 'No activity yet'], ['Team and Tasks', 'No stack detected'], ['Quality Check', 'No checks yet']] },
  video: { title: 'Video Studio', panels: [['Preview', 'No preview available'], ['Scene Code and Activity', 'No activity yet'], ['Timeline and Assets', 'No scenes yet'], ['Quality and Export', 'No checks yet']] },
  quality: { title: 'Quality Review', panels: [['Checks', 'No checks yet'], ['Releases', 'No releases yet']] },
  problems: { title: 'Problems', panels: [['Active Problems', 'No problems detected']] },
  history: { title: 'History', panels: [['Session History', 'No history yet']] },
  connections: { title: 'Connections', panels: [['AI Tools and Adapters', 'Select Test connection to check tools on this computer']] }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null && text !== '') node.textContent = String(text);
  return node;
}

function renderPlanPanel(name, emptyText) {
  const p = state.plan;
  if (!p) return el('div', 'empty', emptyText);

  if (name === 'Your request') {
    const wrap = el('div', 'plan-body');
    wrap.append(
      el('div', 'feed-meta', `Plan v${p.version} · ${p.status.toUpperCase()}`),
      el('p', 'plan-quote', p.request)
    );
    const actions = el('div', 'plan-actions');
    const approveBtn = el('button', 'primary', 'Approve Plan');
    approveBtn.type = 'button';
    approveBtn.disabled = p.status === 'approved';
    approveBtn.addEventListener('click', async () => {
      const res = await window.andromeda.approvePlan(p.version);
      if (res.error) { $('#notice').textContent = res.error; return; }
      state.plan = res.plan;
      render();
    });

    const changeBtn = el('button', '', 'Request Changes');
    changeBtn.type = 'button';
    changeBtn.addEventListener('click', () => {
      const box = wrap.querySelector('.change-box');
      if (box) box.hidden = !box.hidden;
    });

    actions.append(approveBtn, changeBtn);
    wrap.append(actions);

    const changeBox = el('div', 'change-box');
    changeBox.hidden = true;
    const input = el('input', '');
    input.type = 'text';
    input.placeholder = 'Enter what should be changed (required)';
    const submitChange = el('button', 'primary', 'Send Change');
    submitChange.type = 'button';
    submitChange.addEventListener('click', async () => {
      const res = await window.andromeda.requestPlanChanges({ comment: input.value });
      if (res.error) { $('#notice').textContent = res.error; return; }
      $('#notice').textContent = '';
      state.plan = res.plan;
      render();
    });
    changeBox.append(input, submitChange);
    wrap.append(changeBox);
    if (p.comment) wrap.append(el('div', 'feed-meta', `Requested change: ${p.comment}`));
    return wrap;
  }

  if (name === 'Understanding') return el('div', 'plan-body', p.understanding);
  if (name === 'Flowchart') return el('pre', 'feed-diff', p.flowchart);
  if (name === 'Screen preview') return el('div', 'plan-body', p.mockup);
  return el('div', 'empty', emptyText);
}

function renderActivityBody(emptyText) {
  if (!state.events.length) return el('div', 'empty', emptyText);
  const list = el('ul', 'feed-list');
  for (const ev of state.events.slice(0, 20)) {
    const li = el('li', 'feed-item');
    const head = el('div', 'feed-head');
    const t = ev.time ? new Date(ev.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
    head.append(
      el('span', 'feed-kind', ev.kind || 'event'),
      el('span', 'feed-meta', `${ev.agent || 'Unknown'} · ${t}`)
    );
    li.append(head);
    if (ev.file) li.append(el('div', 'feed-file', ev.file));
    if (ev.message) li.append(el('div', 'feed-msg', ev.message));
    if (ev.diff) li.append(el('pre', 'feed-diff', ev.diff.slice(0, 600)));
    list.append(li);
  }
  return list;
}

function renderStackBody(emptyText) {
  if (!state.stack.length) return el('div', 'empty', emptyText);
  const list = el('ul', 'feed-list');
  for (const item of state.stack) {
    const li = el('li', 'stack-item');
    li.append(
      el('span', 'feed-meta', item.layer),
      el('span', 'feed-msg', item.value),
      el('span', 'pill-ok', item.status || 'ready')
    );
    list.append(li);
  }
  return list;
}

function renderProblemsBody(emptyText) {
  if (!state.problems.length) return el('div', 'empty', emptyText);
  const list = el('ul', 'feed-list');
  for (const prob of state.problems) {
    const li = el('li', 'feed-item problem-item');
    const head = el('div', 'feed-head');
    const t = prob.time ? new Date(prob.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
    head.append(el('span', 'pill-fail', prob.title), el('span', 'feed-meta', t));
    li.append(head);
    li.append(el('div', 'feed-file', `Where: ${prob.where}`));
    if (prob.error) li.append(el('pre', 'feed-diff prob-err', prob.error));
    if (prob.cause) li.append(el('div', 'feed-msg', `Cause (verified): ${prob.cause}`));
    if (prob.possibleCause) li.append(el('div', 'feed-meta', `Possible cause: ${prob.possibleCause}`));
    li.append(el('div', 'feed-meta', `Next step: ${prob.nextStep}`));
    const copyBtn = el('button', 'copy-ai-btn', 'Copy for AI');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', async () => {
      const txt = `Problem: ${prob.title}\nWhere: ${prob.where}\nError: ${prob.error}\nCause: ${prob.cause || prob.possibleCause || 'Unknown'}`;
      await window.andromeda.copyText(txt);
      copyBtn.textContent = 'Copied';
      setTimeout(() => { copyBtn.textContent = 'Copy for AI'; }, 1500);
    });
    li.append(copyBtn);
    list.append(li);
  }
  return list;
}

function renderConnectionsBody(emptyText) {
  const wrap = el('div', 'plan-body');
  const testBtn = el('button', 'primary', 'Test connection');
  testBtn.type = 'button';
  testBtn.style.alignSelf = 'flex-start';
  testBtn.addEventListener('click', async () => {
    testBtn.disabled = true;
    testBtn.textContent = 'Testing...';
    state.connections = await window.andromeda.testConnections();
    render();
  });
  wrap.append(testBtn);

  if (!state.connections.length) {
    wrap.append(el('div', 'empty', emptyText));
    return wrap;
  }

  const list = el('ul', 'feed-list');
  for (const c of state.connections) {
    const li = el('li', 'feed-item');
    const head = el('div', 'feed-head');
    const pillCls = c.status === 'pass' ? 'pill-ok' : (c.status === 'fail' ? 'pill-fail' : 'feed-meta');
    const label = c.status === 'pass' ? 'PASS' : (c.status === 'fail' ? 'FAIL' : 'NOT TESTED');
    head.append(el('strong', '', c.name), el('span', pillCls, label));
    li.append(head, el('div', 'feed-meta', c.level), el('div', 'feed-msg', c.note));
    list.append(li);
  }
  wrap.append(list);
  return wrap;
}

function renderPreviewBody(emptyText) {
  const wrap = el('div', 'plan-body');
  const urlRow = el('div', 'change-box');
  const urlInput = el('input', '');
  urlInput.type = 'text';
  urlInput.placeholder = 'http://localhost:3000 (live dev server URL)';
  urlInput.value = state.previewUrl || '';
  const loadBtn = el('button', 'primary', 'Load');
  loadBtn.type = 'button';
  loadBtn.addEventListener('click', () => {
    const u = urlInput.value.trim();
    if (u && !/^https?:\/\//i.test(u)) { $('#notice').textContent = 'Enter a URL starting with http:// or https://'; return; }
    $('#notice').textContent = '';
    state.previewUrl = u;
    render();
  });
  urlRow.append(urlInput, loadBtn);
  wrap.append(urlRow);

  const actions = el('div', 'plan-actions');
  const pinBtn = el('button', '', 'Pin Note');
  pinBtn.type = 'button';
  const copyBtn = el('button', '', 'Copy Prompt');
  copyBtn.type = 'button';
  copyBtn.disabled = state.notes.length === 0;
  copyBtn.addEventListener('click', async () => {
    const prompt = state.notes.map((n, i) => `${i + 1}. [${n.viewport} x:${n.x}% y:${n.y}%] ${n.text}`).join('\n');
    await window.andromeda.copyText(prompt);
    copyBtn.textContent = 'Copied';
    setTimeout(() => { copyBtn.textContent = 'Copy Prompt'; }, 1500);
  });
  actions.append(pinBtn, copyBtn);
  wrap.append(actions);

  const noteBox = el('div', 'note-box');
  noteBox.hidden = true;
  const noteInput = el('input', '');
  noteInput.type = 'text';
  noteInput.placeholder = 'Describe what needs to be fixed...';
  const noteBtns = el('div', 'plan-actions');
  const saveBtn = el('button', 'primary', 'Save');
  saveBtn.type = 'button';
  const cancelBtn = el('button', '', 'Cancel');
  cancelBtn.type = 'button';
  saveBtn.addEventListener('click', async () => {
    const res = await window.andromeda.saveNote({ x: 50, y: 50, viewport: 'desktop', text: noteInput.value });
    if (res.error) { $('#notice').textContent = res.error; return; }
    $('#notice').textContent = '';
    state.notes = res.notes || [];
    noteInput.value = '';
    noteBox.hidden = true;
    render();
  });
  cancelBtn.addEventListener('click', () => { noteBox.hidden = true; });
  noteBtns.append(saveBtn, cancelBtn);
  noteBox.append(noteInput, noteBtns);
  pinBtn.addEventListener('click', () => { noteBox.hidden = !noteBox.hidden; });
  wrap.append(noteBox);

  if (state.previewUrl) {
    const frame = el('iframe', '');
    frame.title = 'Live Preview';
    frame.src = state.previewUrl;
    frame.style.width = '100%';
    frame.style.height = '320px';
    frame.style.border = '1px solid #2E2E2E';
    frame.style.borderRadius = '6px';
    frame.style.background = '#0A0A0A';
    wrap.append(frame);
  } else if (state.notes.length) {
    const ul = el('ul', 'feed-list');
    for (const n of state.notes.slice(0, 10)) {
      const li = el('li', 'feed-item');
      li.append(el('div', 'feed-meta', `${n.viewport} (${n.x}%, ${n.y}%) · ${n.status}`), el('div', 'feed-msg', n.text));
      ul.append(li);
    }
    wrap.append(ul);
  } else {
    wrap.append(el('div', 'empty', emptyText));
  }
  return wrap;
}

function renderHistoryBody(emptyText) {
  const items = [];
  if (state.plan) items.push({ kind: `Plan v${state.plan.version}`, msg: `${state.plan.request} (${state.plan.status})`, time: '' });
  for (const ev of state.events.slice(0, 15)) items.push({ kind: ev.kind, msg: ev.message, time: ev.time });
  if (!items.length) return el('div', 'empty', emptyText);
  const ul = el('ul', 'feed-list');
  for (const it of items) {
    const li = el('li', 'feed-item');
    li.append(el('div', 'feed-kind', it.kind), el('div', 'feed-msg', it.msg));
    ul.append(li);
  }
  return ul;
}

function renderOfficeView() {
  const wrap = el('div', 'office-grid');
  const desks = [
    { name: 'PM / Orchestrator', status: state.plan ? 'Active' : 'Idle', last: state.plan ? `Plan v${state.plan.version} (${state.plan.status})` : 'Waiting for request' },
    { name: 'Engineering', status: state.events.length ? 'Active' : 'Idle', last: state.events[0]?.message || 'No activity yet' },
    { name: 'QA', status: state.problems.length ? 'Failed' : 'Idle', last: state.problems[0]?.title || 'No checks yet' },
    { name: 'Unknown', status: state.events.some((e) => e.agent === 'Unknown') ? 'Active' : 'Idle', last: state.events.find((e) => e.agent === 'Unknown')?.file || 'No unattributed edits' }
  ];
  for (const d of desks) {
    const card = el('section', 'desk-card');
    const head = el('div', 'desk-head');
    const pillCls = d.status === 'Active' ? 'pill-ok' : (d.status === 'Failed' ? 'pill-fail' : 'feed-meta');
    head.append(el('strong', '', d.name), el('span', pillCls, d.status));
    card.append(head, el('div', 'feed-meta', d.last));
    wrap.append(card);
  }
  return wrap;
}

function renderVideoPreviewBody() {
  const wrap = el('div', 'plan-body');
  const canvas = el('canvas', '');
  canvas.width = 480;
  canvas.height = 270;
  canvas.style.width = '100%';
  canvas.style.border = '1px solid #2E2E2E';
  canvas.style.borderRadius = '6px';
  canvas.style.background = '#0A0A0A';

  let frame = state.videoFrame || 0;
  const totalFrames = 300; // 10s @ 30fps
  const ctx = canvas.getContext('2d');

  function drawFrame(f) {
    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#2E2E2E';
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);
    ctx.fillStyle = '#8AB4F8';
    const progress = f / totalFrames;
    ctx.fillRect(24, canvas.height - 32, Math.round((canvas.width - 48) * progress), 8);
    ctx.fillStyle = '#F5F5F5';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('Andromeda Video Canvas', 24, 52);
    ctx.fillStyle = '#ABABAB';
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillText(`Frame ${f} / ${totalFrames}  (${(f / 30).toFixed(2)}s / 10.00s)`, 24, 80);
  }
  drawFrame(frame);

  const statusLine = el('div', 'feed-meta', `Frame ${frame} / ${totalFrames} · 30fps`);
  const controls = el('div', 'plan-actions');
  const playBtn = el('button', 'primary', 'Play');
  playBtn.type = 'button';
  const prevBtn = el('button', '', '-1f');
  prevBtn.type = 'button';
  const nextBtn = el('button', '', '+1f');
  nextBtn.type = 'button';
  const exp720 = el('button', '', 'Export 720p');
  exp720.type = 'button';
  const exp1080 = el('button', '', 'Export 1080p');
  exp1080.type = 'button';

  let timer = null;
  playBtn.addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play'; return; }
    playBtn.textContent = 'Pause';
    timer = setInterval(() => {
      frame = (frame + 1) % totalFrames;
      state.videoFrame = frame;
      drawFrame(frame);
      statusLine.textContent = `Frame ${frame} / ${totalFrames} · 30fps`;
    }, 33);
  });
  prevBtn.addEventListener('click', () => {
    frame = Math.max(0, frame - 1);
    state.videoFrame = frame;
    drawFrame(frame);
    statusLine.textContent = `Frame ${frame} / ${totalFrames} · 30fps`;
  });
  nextBtn.addEventListener('click', () => {
    frame = Math.min(totalFrames, frame + 1);
    state.videoFrame = frame;
    drawFrame(frame);
    statusLine.textContent = `Frame ${frame} / ${totalFrames} · 30fps`;
  });

  async function runExport(resLabel, btn) {
    btn.disabled = true;
    statusLine.textContent = `Exporting ${resLabel} H.264 MP4...`;
    const res = await window.andromeda.exportVideo({ resolution: resLabel, durationSec: 10 });
    btn.disabled = false;
    if (!res.ok) {
      statusLine.textContent = `Export failed: ${res.error}`;
      return;
    }
    statusLine.textContent = `Exported ${resLabel} (${(res.sizeBytes / 1024).toFixed(1)} KB) -> ${res.outputPath}`;
  }
  exp720.addEventListener('click', () => runExport('720p', exp720));
  exp1080.addEventListener('click', () => runExport('1080p', exp1080));

  controls.append(playBtn, prevBtn, nextBtn, exp720, exp1080);
  wrap.append(canvas, controls, statusLine);
  return wrap;
}

function panel([name, empty], studioId) {
  const box = el('section', 'card panel');
  box.append(el('h2', '', name));
  if (state.view === 'plan' && !state.split) {
    box.append(renderPlanPanel(name, empty));
  } else if (name === 'Preview' && (studioId === 'video' || (!state.split && state.view === 'video'))) {
    box.append(renderVideoPreviewBody());
  } else if (name === 'Preview') {
    box.append(renderPreviewBody(empty));
  } else if (name === 'Code and Activity' || name === 'Scene Code and Activity') {
    box.append(renderActivityBody(empty));
  } else if (name === 'Team and Tasks') {
    box.append(renderStackBody(empty));
  } else if (name === 'Active Problems') {
    box.append(renderProblemsBody(empty));
  } else if (name === 'Session History') {
    box.append(renderHistoryBody(empty));
  } else if (name === 'AI Tools and Adapters') {
    box.append(renderConnectionsBody(empty));
  } else {
    box.append(el('div', 'empty', empty));
  }
  return box;
}

function render() {
  $('#title').textContent = state.office ? 'Office View' : (state.split ? 'Application and Video' : VIEWS[state.view].title);
  $('#split').setAttribute('aria-pressed', String(state.split));
  $('#officeBtn').setAttribute('aria-pressed', String(state.office));
  document.querySelectorAll('[data-view]').forEach((b) =>
    b.toggleAttribute('aria-current', false) || (!state.split && !state.office && b.dataset.view === state.view && b.setAttribute('aria-current', 'page')));

  const badge = $('#probCount');
  badge.textContent = String(state.problems.length);
  badge.hidden = state.problems.length === 0;

  if (state.office) {
    $('#content').replaceChildren(renderOfficeView());
  } else {
    const grid = el('div', 'grid');
    if (state.split) {
      for (const id of ['app', 'video']) {
        const column = el('div', 'studio');
        column.append(el('h2', '', VIEWS[id].title), ...VIEWS[id].panels.slice(0, 2).map(panel));
        grid.append(column);
      }
    } else grid.append(...VIEWS[state.view].panels.map(panel));
    $('#content').replaceChildren(grid);
  }

  const select = $('#project');
  if (state.local && state.folder) {
    const folderName = state.folder.split(/[\\/]/).filter(Boolean).pop() || state.folder;
    select.replaceChildren(new Option(`${folderName} (Local)`, state.folder));
  } else {
    select.replaceChildren(...(state.projects.length
      ? state.projects.map((p) => new Option(p.title, p.id))
      : [new Option('No active project', '')]));
    select.value = state.selected || state.projects[0]?.id || '';
  }

  const devSelect = $('#targetDevice');
  if (devSelect) {
    const devId = state.config.deviceId || 'local';
    const devName = state.config.device || 'This computer';
    devSelect.replaceChildren(new Option(`Run on: ${devName}`, devId));
    devSelect.value = devId;
  }

  if (state.problems.length) {
    $('#next').textContent = `${state.problems.length} problem${state.problems.length === 1 ? '' : 's'} to review`;
  } else if (state.plan && state.plan.status === 'pending') {
    $('#next').textContent = `Review Plan v${state.plan.version} and select Approve Plan`;
  } else if (state.events.length) {
    $('#next').textContent = `Watching live (${state.events.length} event${state.events.length === 1 ? '' : 's'})`;
  } else {
    $('#next').textContent = state.local ? 'Ask a question or enter a request above' : 'No project yet';
  }
}

function show(screen) {
  $('#gate').hidden = screen === 'app';
  $('#app').hidden = screen !== 'app';
  $('#setup').hidden = screen !== 'setup';
  $('#login').hidden = screen !== 'login';
}

async function api(path, options = {}) {
  const res = await fetch(state.config.url + path, {
    ...options,
    headers: { apikey: state.config.key, 'Content-Type': 'application/json', ...(state.token && { Authorization: `Bearer ${state.token}` }) }
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error_description || body.msg || body.message || `Error ${res.status}`), { status: res.status });
  return body;
}

async function loadWorkspace() {
  if (!window.andromeda?.getWorkspace) return;
  const ws = await window.andromeda.getWorkspace();
  state.folder = ws.folder || '';
  state.stack = Array.isArray(ws.stack) ? ws.stack : [];
  state.events = Array.isArray(ws.events) ? ws.events : [];
  state.plan = ws.plan || null;
  state.problems = Array.isArray(ws.problems) ? ws.problems : [];
}

async function enterLocalMode() {
  Object.assign(state, { local: true, token: null, projects: [], selected: '' });
  $('#device').textContent = `${state.config.device || 'This computer'} · Local Mode`;
  $('#logout').textContent = 'Connect Supabase';
  await loadWorkspace();
  show('app');
  render();
}

function logout(message = '') {
  if (state.local) {
    state.local = false;
    $('#logout').textContent = 'Log out';
    $('#device').textContent = state.config.device || '';
    show(state.config.url ? 'login' : 'setup');
    return;
  }
  Object.assign(state, { token: null, projects: [], selected: '' });
  show('login');
  $('#login .error').textContent = message;
}

async function refresh() {
  $('#notice').textContent = '';
  await loadWorkspace();
  if (state.local) {
    render();
    return;
  }
  try {
    state.projects = await api('/rest/v1/projects?select=id,title&order=updated_at.desc');
  } catch (e) {
    if (e.status === 401) return logout('Your session ended. Log in again.');
    $('#notice').textContent = `Could not load projects: ${e.message}. Check your connection, then select Refresh.`;
  }
  render();
}

$('#cmdInput').addEventListener('input', (e) => {
  $('#cmdSend').disabled = !e.target.value.trim();
});

$('#cmdForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('#cmdInput').value.trim();
  if (!text) return;
  $('#notice').textContent = '';
  const targetDevice = $('#targetDevice')?.value || null;
  const res = await window.andromeda.sendPrompt({ text, targetDevice });
  if (res.error) { $('#notice').textContent = res.error; return; }
  $('#cmdInput').value = '';
  $('#cmdSend').disabled = true;
  if (res.kind === 'question' || res.kind === 'queued_remote') {
    $('#cmdReply').textContent = res.reply;
    $('#cmdReply').hidden = false;
    return;
  }
  $('#cmdReply').hidden = true;
  state.plan = res.plan;
  state.view = 'plan';
  state.split = false;
  render();
});

$('#setup').addEventListener('submit', async (e) => {
  e.preventDefault();
  const result = await window.andromeda.saveConfig(Object.fromEntries(new FormData(e.target)));
  if (result.error) { $('#setup .error').textContent = result.error; return; }
  start();
});
$('#login').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#login .error').textContent = '';
  try {
    const data = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
    state.token = data.access_token;
    state.local = false;
    $('#logout').textContent = 'Log out';
    e.target.reset();
    show('app');
    await refresh();
  } catch (err) { $('#login .error').textContent = `Could not log in: ${err.message}`; }
});
$('#change').addEventListener('click', () => show('setup'));
$('#localBtn').addEventListener('click', enterLocalMode);
$('#localBtn2').addEventListener('click', enterLocalMode);
$('#logout').addEventListener('click', () => logout());
$('#refresh').addEventListener('click', refresh);
$('#project').addEventListener('change', (e) => { state.selected = e.target.value; });
$('#split').addEventListener('click', () => { state.split = !state.split; state.office = false; render(); });
$('#officeBtn').addEventListener('click', () => { state.office = !state.office; state.split = false; render(); });
$('#notifBtn').addEventListener('click', async () => {
  if (!('Notification' in window)) { $('#notifBtn').textContent = 'Notifications: Unsupported'; return; }
  if (Notification.permission === 'denied') { $('#notifBtn').textContent = 'Notifications: Blocked'; return; }
  if (!state.notifEnabled) {
    const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    state.notifEnabled = perm === 'granted';
    $('#notifBtn').textContent = perm === 'granted' ? 'Notifications: On' : 'Notifications: Blocked';
  } else {
    state.notifEnabled = false;
    $('#notifBtn').textContent = 'Notifications: Off';
  }
  $('#notifBtn').setAttribute('aria-pressed', String(state.notifEnabled));
});
document.querySelectorAll('[data-view]').forEach((b) =>
  b.addEventListener('click', () => { state.view = b.dataset.view; state.split = false; state.office = false; render(); }));

if (window.andromeda?.onEvent) {
  window.andromeda.onEvent((ev) => {
    state.events.unshift(ev);
    if (state.events.length > 50) state.events.length = 50;
    render();
  });
}

if (window.andromeda?.onWorkspaceChange) {
  window.andromeda.onWorkspaceChange((ws) => {
    state.folder = ws.folder || state.folder;
    state.stack = Array.isArray(ws.stack) ? ws.stack : state.stack;
    render();
  });
}

async function start() {
  state.config = await window.andromeda.getConfig();
  $('#device').textContent = state.config.device;
  const params = new URLSearchParams(location.search);
  const v = params.get('view');
  if (v && VIEWS[v]) state.view = v;
  if (params.get('split') === '1') state.split = true;
  if (params.get('local') === '1') {
    await enterLocalMode();
    if (state.view === 'connections' && window.andromeda?.testConnections) {
      state.connections = await window.andromeda.testConnections();
      render();
    }
    if (params.get('phase3test') === '1') {
      const q = await window.andromeda.sendPrompt('What is the active project folder?');
      if (q.reply) { $('#cmdReply').textContent = q.reply; $('#cmdReply').hidden = false; }
      const chk = await window.andromeda.runCheck('console.error("Intentional Phase 3 test error: missing config"); process.exit(1);');
      state.problems = chk.problems || [];
      state.view = 'problems';
      render();
    }
    return;
  }
  show(state.config.url ? 'login' : 'setup');
}
start();
