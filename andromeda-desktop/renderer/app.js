// Phase 1: connection, login, and navigation. Every panel shows real data or an empty state.
const $ = (s) => document.querySelector(s);
const state = { config: {}, token: null, local: false, projects: [], selected: '', view: 'plan', split: false };

const VIEWS = {
  plan: { title: 'Plan', panels: [['Your request', 'No request yet'], ['Understanding', 'No plan yet'], ['Flowchart', 'No flowchart yet'], ['Screen preview', 'No mockup yet']] },
  app: { title: 'Application Studio', panels: [['Preview', 'No preview available'], ['Code and Activity', 'No activity yet'], ['Team and Tasks', 'No tasks yet'], ['Quality Check', 'No checks yet']] },
  video: { title: 'Video Studio', panels: [['Preview', 'No preview available'], ['Scene Code and Activity', 'No activity yet'], ['Timeline and Assets', 'No scenes yet'], ['Quality and Export', 'No checks yet']] },
  quality: { title: 'Quality Review', panels: [['Checks', 'No checks yet'], ['Releases', 'No releases yet']] }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function panel([name, empty]) {
  const box = el('section', 'card panel');
  box.append(el('h2', '', name), el('div', 'empty', empty));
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
  select.replaceChildren(...(state.projects.length
    ? state.projects.map((p) => new Option(p.title, p.id))
    : [new Option('No active project', '')]));
  select.value = state.selected || state.projects[0]?.id || '';
  $('#next').textContent = state.projects.length
    ? 'Watching work arrives in the next version'
    : 'No project yet';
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

function enterLocalMode() {
  Object.assign(state, { local: true, token: null, projects: [], selected: '' });
  $('#device').textContent = `${state.config.device || 'This computer'} · Local Mode`;
  $('#logout').textContent = 'Connect Supabase';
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

async function start() {
  state.config = await window.andromeda.getConfig();
  $('#device').textContent = state.config.device;
  if (new URLSearchParams(location.search).get('local') === '1') {
    enterLocalMode();
    return;
  }
  show(state.config.url ? 'login' : 'setup');
}
start();
