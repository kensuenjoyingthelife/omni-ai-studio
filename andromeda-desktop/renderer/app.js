// Phase 2: connection, login, Local Mode, live file watcher & hook events.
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
  events: []
};

const VIEWS = {
  plan: { title: 'Plan', panels: [['Your request', 'No request yet'], ['Understanding', 'No plan yet'], ['Flowchart', 'No flowchart yet'], ['Screen preview', 'No mockup yet']] },
  app: { title: 'Application Studio', panels: [['Preview', 'No preview available'], ['Code and Activity', 'No activity yet'], ['Team and Tasks', 'No stack detected'], ['Quality Check', 'No checks yet']] },
  video: { title: 'Video Studio', panels: [['Preview', 'No preview available'], ['Scene Code and Activity', 'No activity yet'], ['Timeline and Assets', 'No scenes yet'], ['Quality and Export', 'No checks yet']] },
  quality: { title: 'Quality Review', panels: [['Checks', 'No checks yet'], ['Releases', 'No releases yet']] }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null && text !== '') node.textContent = String(text);
  return node;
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
    if (ev.diff) {
      const pre = el('pre', 'feed-diff', ev.diff.slice(0, 600));
      li.append(pre);
    }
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

function panel([name, empty]) {
  const box = el('section', 'card panel');
  box.append(el('h2', '', name));
  if (name === 'Code and Activity' || name === 'Scene Code and Activity') {
    box.append(renderActivityBody(empty));
  } else if (name === 'Team and Tasks') {
    box.append(renderStackBody(empty));
  } else {
    box.append(el('div', 'empty', empty));
  }
  return box;
}

function render() {
  $('#title').textContent = state.split ? 'Application and Video' : VIEWS[state.view].title;
  $('#split').setAttribute('aria-pressed', String(state.split));
  document.querySelectorAll('[data-view]').forEach((b) =>
    b.toggleAttribute('aria-current', false) || (!state.split && b.dataset.view === state.view && b.setAttribute('aria-current', 'page')));

  const grid = el('div', 'grid');
  if (state.split) {
    for (const id of ['app', 'video']) {
      const column = el('div', 'studio');
      column.append(el('h2', '', VIEWS[id].title), ...VIEWS[id].panels.slice(0, 2).map(panel));
      grid.append(column);
    }
  } else grid.append(...VIEWS[state.view].panels.map(panel));
  $('#content').replaceChildren(grid);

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

  $('#next').textContent = state.events.length
    ? `Watching live (${state.events.length} event${state.events.length === 1 ? '' : 's'})`
    : (state.local ? 'Edit a file in your project folder to see live activity' : (state.projects.length ? 'Select a view to inspect live work' : 'No project yet'));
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
$('#split').addEventListener('click', () => { state.split = !state.split; render(); });
document.querySelectorAll('[data-view]').forEach((b) =>
  b.addEventListener('click', () => { state.view = b.dataset.view; state.split = false; render(); }));

if (window.andromeda?.onEvent) {
  window.andromeda.onEvent((ev) => {
    state.events.unshift(ev);
    if (state.events.length > 50) state.events.length = 50;
    render();
  });
}

async function start() {
  state.config = await window.andromeda.getConfig();
  $('#device').textContent = state.config.device;
  const params = new URLSearchParams(location.search);
  const v = params.get('view');
  if (v && VIEWS[v]) state.view = v;
  if (params.get('local') === '1') {
    await enterLocalMode();
    return;
  }
  show(state.config.url ? 'login' : 'setup');
}
start();
