// Point d'entrée : assemble topologie, simulation, viewport, panneaux et chat
import { Topology, TYPES } from './model.js';
import { Sim, PROTO_COLORS } from './sim.js';
import { Editor } from './editor.js';
import { iconURL } from './icons.js';
import { renderProps, DeviceWindow, Terminal, h, initTooltips } from './ui.js';
import { ChatPanel } from './chat.js';
import { buildExample } from './example.js';
import { LearnPanel } from './learn.js';
import { t, getLang, setLang, applyStatic } from './i18n.js';

const $ = id => document.getElementById(id);
const STORE = 'bf.topology';        // réseau en cours (sauvegarde automatique)
const STORE_LAST = 'bf.topology.last'; // réseau de la session précédente, proposé à l'accueil

const app = {
  topo: new Topology(),
  sim: null,
  mode: 'design',
  windows: new Map(),
  terminals: new Map(),
  $props: $('props'),
  $windows: $('windows'),

  terminal(node) {
    let term = this.terminals.get(node.id);
    if (!term) { term = new Terminal(this, node); this.terminals.set(node.id, term); }
    return term;
  },
  openDevice(node) {
    const w = this.windows.get(node.id);
    if (w) return w.front();
    this.windows.set(node.id, new DeviceWindow(this, node));
  },
  focusNode(id) {
    const n = this.topo.node(id);
    if (!n) return;
    this.editor.highlight(id);
    const r = $('viewport').getBoundingClientRect();
    const sx = n.x * this.editor.view.z + this.editor.view.x, sy = n.y * this.editor.view.z + this.editor.view.y;
    if (sx < 40 || sy < 40 || sx > r.width - 40 || sy > r.height - 40) this.editor.centerOn(n);
    if (this.mode === 'design') this.editor.select({ kind: 'node', id });
  },
  toast(msg, cls = '') {
    const el = h('div', { class: 'toast ' + cls }, msg);
    $('toasts').append(el); setTimeout(() => el.remove(), 3000);
  },
  onSelect() { renderProps(this); },
  onToolChange(tool) { document.querySelectorAll('.tool').forEach(b => b.classList.toggle('active', b.dataset.tool === tool)); },
  focusProps() { this.$props.querySelector('input:not([disabled])')?.focus(); },
  toggleChat(force) {
    const hidden = force === undefined ? !document.body.classList.contains('chat-hidden') : !force;
    document.body.classList.toggle('chat-hidden', hidden);
    localStorage.setItem('bf.chat.hidden', hidden ? '1' : '0');
  },

  setMode(mode) {
    if (mode === this.mode) return;
    this.mode = mode;
    document.body.classList.toggle('sim', mode === 'sim');
    $('mode-design').classList.toggle('active', mode === 'design');
    $('mode-sim').classList.toggle('active', mode === 'sim');
    for (const w of [...this.windows.values()]) w.close();
    this.terminals.clear();
    this.editor.setTool('select');
    if (mode === 'sim') {
      this.sim = new Sim(this.topo);
      this.sim.speed = Number($('speed').value);
      this.sim.paused = false; $('btn-pause').textContent = '⏸';
      // les hôtes en DHCP demandent leur adresse au démarrage
      this.topo.nodes.filter(n => TYPES[n.type].host && n.dhcp).forEach((n, k) => this.sim.schedule(300 + k * 250, () => this.sim.dhcpClient(n)));
      this.editor.select(null);
    } else {
      this.sim = null;
    }
    renderProps(this);
    updateWelcome();
  },

  showContextMenu(x, y, target) {
    const m = $('ctxmenu');
    m.innerHTML = '';
    const items = [];
    if (target.kind === 'node') {
      const n = this.topo.node(target.id);
      items.push(['✦ ' + t('ask'), () => this.chat.ask(t('q.node', { name: n.name }))]);
      if (this.mode === 'sim') items.push([t('open'), () => this.openDevice(n)]);
      if (this.mode === 'design') items.push([t('delete'), () => { this.topo.removeNode(n.id); this.editor.select(null); }]);
    } else {
      const [a, b] = this.topo.linkEnds(this.topo.link(target.id));
      items.push(['✦ ' + t('ask'), () => this.chat.ask(t('q.cable', { a: a.node.name, ai: a.iface.name, b: b.node.name, bi: b.iface.name }))]);
      if (this.mode === 'design') items.push([t('ctx.deleteCable'), () => { this.topo.removeLink(target.id); this.editor.select(null); }]);
    }
    for (const [label, fn] of items) m.append(h('button', { onclick: () => { this.hideContextMenu(); fn(); } }, label));
    m.style.left = x + 'px'; m.style.top = y + 'px'; m.hidden = false;
  },
  hideContextMenu() { $('ctxmenu').hidden = true; },
};
window.app = app; // pratique pour déboguer dans la console

app.editor = new Editor($('canvas'), app);
app.chat = new ChatPanel(app);
app.learn = new LearnPanel(app);
app.showMission = (title, text) => {
  $('mission-title').textContent = title; $('mission-text').textContent = text; $('mission').hidden = false;
  app.mission = { title, text };
};
$('mission-close').onclick = () => { $('mission').hidden = true; app.mission = null; };
$('mission-hint').onclick = () => app.mission && app.chat.ask(t('mission.hintQ', { title: app.mission.title, text: app.mission.text }));
$('mission-course').onclick = () => app.learn.open();
$('btn-learn').onclick = () => app.learn.open();

// ---------- démarrage : canvas vide, l'ancien réseau est proposé à l'accueil ----------
{
  const prev = localStorage.getItem(STORE);
  try { if (prev && JSON.parse(prev).nodes?.length) localStorage.setItem(STORE_LAST, prev); } catch { /* ignoré */ }
}
let saveTimer;
app.topo.onChange(() => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => localStorage.setItem(STORE, JSON.stringify(app.topo)), 300);
  // ne pas reconstruire le panneau pendant que l'utilisateur tape dedans
  if (!app.$props.contains(document.activeElement)) renderProps(app);
  const sel = app.editor.selection;
  if (sel && !(sel.kind === 'node' ? app.topo.node(sel.id) : app.topo.link(sel.id))) app.editor.select(null);
  updateWelcome();
});

function lastSession() {
  try { const d = JSON.parse(localStorage.getItem(STORE_LAST) || 'null'); return d?.nodes?.length ? d : null; } catch { return null; }
}
function updateWelcome() {
  $('welcome').hidden = app.topo.nodes.length > 0 || app.mode !== 'design';
  const last = lastSession(), btn = $('wel-resume');
  btn.hidden = !last;
  if (last) btn.textContent = t('wel.resume', { n: last.nodes.length });
}
function loadTopology(fn) { app.setMode('design'); fn(); app.editor.select(null); app.editor.fit(); }
$('wel-resume').onclick = () => { const last = lastSession(); if (last) loadTopology(() => app.topo.load(last)); };
$('wel-example').onclick = () => loadTopology(() => buildExample(app.topo));
$('welcome-icons').append(...Object.keys(TYPES).map(k => h('img', { src: iconURL(k), alt: '' })));

// ---------- langue ----------
function applyLanguage() {
  document.documentElement.lang = getLang();
  applyStatic();
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('active', b.dataset.lang === getLang()));
  renderProps(app);
  for (const w of app.windows.values()) w.show(w.tab);
  app.chat.relabel();
  app.learn.relabel();
  updateWelcome();
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.lang); applyLanguage(); }));

// ---------- barre d'outils ----------
$('mode-design').onclick = () => app.setMode('design');
$('mode-sim').onclick = () => app.setMode('sim');
$('btn-pause').onclick = () => { if (!app.sim) return; app.sim.paused = !app.sim.paused; $('btn-pause').textContent = app.sim.paused ? '▶' : '⏸'; };
$('speed').oninput = e => { const v = Number(e.target.value); $('speed-val').textContent = v + '×'; if (app.sim) app.sim.speed = v; };
$('btn-fit').onclick = () => app.editor.fit();
$('btn-chat-toggle').onclick = () => app.toggleChat();
if (localStorage.getItem('bf.chat.hidden') === '1') document.body.classList.add('chat-hidden');
$('btn-new').onclick = () => {
  if (app.topo.nodes.length && !confirm(t('confirm.new'))) return;
  loadTopology(() => app.topo.load({ nodes: [], links: [], nextId: 1 }));
};
$('btn-example').onclick = () => {
  if (app.topo.nodes.length && !confirm(t('confirm.example'))) return;
  loadTopology(() => buildExample(app.topo));
};
$('btn-save').onclick = () => {
  const blob = new Blob([JSON.stringify(app.topo, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: t('file.name') });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('btn-open').onclick = () => $('file-input').click();
$('file-input').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const data = JSON.parse(await f.text()); loadTopology(() => app.topo.load(data)); }
  catch (err) { app.toast(t('file.invalid', { msg: err.message }), 'err'); }
  e.target.value = '';
};

// ---------- palette ----------
document.querySelectorAll('.tool').forEach(b => {
  b.addEventListener('click', () => app.editor.setTool(app.editor.tool === b.dataset.tool ? 'select' : b.dataset.tool));
  if (b.dataset.device) {
    b.querySelector('img').src = iconURL(b.dataset.device);
    b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/x-device', b.dataset.device); e.dataTransfer.effectAllowed = 'copy'; });
  }
});
$('legend').append(...Object.entries(PROTO_COLORS).filter(([k]) => k !== 'UDP').map(([k, c]) => h('span', { style: `--c:${c}` }, k)));

// ---------- clavier ----------
window.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, select')) return;
  if (e.key === 'Escape') { app.editor.setTool('select'); app.hideContextMenu(); }
  if (app.mode !== 'design') return;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    const s = app.editor.selection; if (!s) return;
    if (s.kind === 'node') app.topo.removeNode(s.id); else app.topo.removeLink(s.id);
    app.editor.select(null);
  }
  if (e.key === 'c' || e.key === 'C') app.editor.setTool('cable');
});
window.addEventListener('mousedown', e => { if (!e.target.closest('#ctxmenu')) app.hideContextMenu(); });

// ---------- redimensionnement du panneau Claude ----------
{
  const rz = $('resizer');
  const w = localStorage.getItem('bf.chat.width');
  if (w) document.documentElement.style.setProperty('--chat-w', w);
  rz.addEventListener('mousedown', e => {
    e.preventDefault(); rz.classList.add('drag');
    const mv = ev => {
      const v = Math.min(window.innerWidth * 0.7, Math.max(280, window.innerWidth - ev.clientX)) + 'px';
      document.documentElement.style.setProperty('--chat-w', v); localStorage.setItem('bf.chat.width', v);
    };
    const up = () => { rz.classList.remove('drag'); window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  });
}

// ---------- redimensionnement du panneau de configuration ----------
{
  const rz = $('props-resizer'), props = app.$props, DEFAULT = 230;
  const maxH = () => $('viewport').parentElement.getBoundingClientRect().height - 120;
  const setH = px => {
    const v = Math.round(Math.max(60, Math.min(maxH(), px)));
    document.documentElement.style.setProperty('--props-h', v + 'px');
    localStorage.setItem('bf.props.h', v);
  };
  const saved = Number(localStorage.getItem('bf.props.h'));
  if (saved) setH(saved);
  rz.addEventListener('mousedown', e => {
    e.preventDefault(); rz.classList.add('drag');
    const sy = e.clientY, sh = props.getBoundingClientRect().height;
    const mv = ev => setH(sh + sy - ev.clientY);
    const up = () => { rz.classList.remove('drag'); window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  });
  // double-clic : ajuste la hauteur pour tout voir, ou revient à la taille par défaut
  rz.addEventListener('dblclick', () => {
    const cur = props.getBoundingClientRect().height;
    const style = getComputedStyle(props);
    const pad = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    const content = [...props.children].reduce((s, c) => s + c.getBoundingClientRect().height + parseFloat(getComputedStyle(c).marginBottom || 0), 0) + pad + 4;
    setH(Math.abs(cur - Math.min(content, maxH())) < 8 ? DEFAULT : content);
  });
}

initTooltips(app);
applyLanguage();
app.editor.fit();

// ---------- boucle principale ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last); last = now;
  if (app.sim) { app.sim.advance(dt); $('clock').textContent = `t = ${(app.sim.time / 1000).toFixed(1)} s`; }
  app.editor.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
