// Viewport : dessin du réseau sur canvas + interactions (placer, câbler, déplacer, zoomer)
import { TYPES } from './model.js';
import { PROTO_COLORS } from './sim.js';
import { drawIcon } from './icons.js';
import { t } from './i18n.js';
const t_noIp = () => t('node.noIp');
export { drawIcon };

const R = 36; // rayon de sélection d'un appareil

export class Editor {
  constructor(canvas, app) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.app = app;
    this.view = { x: 0, y: 0, z: 1 };
    this.tool = 'select';       // select | cable | place:<type>
    this.selection = null;      // { kind: 'node'|'link', id }
    this.cableStart = null;
    this.mouse = { x: 0, y: 0 };
    this.drag = null;
    this.highlights = new Map(); // nodeId -> instant de fin
    this.dpr = 1;
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
    this.bind();
    this.resize();
  }

  get topo() { return this.app.topo; }
  resize() {
    const r = this.cv.parentElement.getBoundingClientRect();
    this.dpr = window.devicePixelRatio || 1;
    this.cv.width = Math.max(1, r.width * this.dpr); this.cv.height = Math.max(1, r.height * this.dpr);
    this.cv.style.width = r.width + 'px'; this.cv.style.height = r.height + 'px';
  }
  toWorld(sx, sy) { return { x: (sx - this.view.x) / this.view.z, y: (sy - this.view.y) / this.view.z }; }
  evPos(e) { const r = this.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  nodeAt(w) {
    for (let i = this.topo.nodes.length - 1; i >= 0; i--) {
      const n = this.topo.nodes[i];
      if (Math.abs(w.x - n.x) < R && Math.abs(w.y - n.y) < R) return n;
    }
    return null;
  }
  linkAt(w) {
    for (const l of this.topo.links) {
      const [a, b] = this.topo.linkEnds(l);
      if (!a || !b) continue;
      if (distSeg(w, a.node, b.node) < 6 / this.view.z + 2) return l;
    }
    return null;
  }

  setTool(t) {
    this.tool = t; this.cableStart = null;
    this.cv.style.cursor = t === 'select' ? 'default' : 'crosshair';
    this.app.onToolChange?.(t);
  }
  select(sel) { this.selection = sel; this.app.onSelect?.(sel); }
  highlight(nodeId, ms = 2500) { this.highlights.set(nodeId, performance.now() + ms); }
  centerOn(node) {
    const r = this.cv.parentElement.getBoundingClientRect();
    this.view.x = r.width / 2 - node.x * this.view.z; this.view.y = r.height / 2 - node.y * this.view.z;
  }
  fit() {
    const ns = this.topo.nodes;
    const r = this.cv.parentElement.getBoundingClientRect();
    if (!ns.length) { this.view = { x: r.width / 2, y: r.height / 2, z: 1 }; return; }
    const xs = ns.map(n => n.x), ys = ns.map(n => n.y);
    const minX = Math.min(...xs) - 80, maxX = Math.max(...xs) + 80, minY = Math.min(...ys) - 70, maxY = Math.max(...ys) + 90;
    const z = Math.min(1.4, Math.max(0.3, Math.min(r.width / (maxX - minX), r.height / (maxY - minY))));
    this.view = { z, x: r.width / 2 - (minX + maxX) / 2 * z, y: r.height / 2 - (minY + maxY) / 2 * z };
  }

  bind() {
    const cv = this.cv;
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('mousedown', e => {
      const s = this.evPos(e), w = this.toWorld(s.x, s.y);
      this.app.hideContextMenu?.();
      if (e.button === 1 || (e.button === 0 && e.altKey)) { this.drag = { kind: 'pan', sx: s.x, sy: s.y, vx: this.view.x, vy: this.view.y }; return; }
      if (e.button === 2) {
        const n = this.nodeAt(w), l = n ? null : this.linkAt(w);
        if (n) this.select({ kind: 'node', id: n.id }); else if (l) this.select({ kind: 'link', id: l.id });
        if (n || l) this.app.showContextMenu?.(e.clientX, e.clientY, n ? { kind: 'node', id: n.id } : { kind: 'link', id: l.id });
        return;
      }
      if (e.button !== 0) return;
      const design = this.app.mode === 'design';
      if (design && this.tool.startsWith('place:')) {
        const n = this.topo.addNode(this.tool.slice(6), w.x, w.y);
        this.select({ kind: 'node', id: n.id });
        if (!e.shiftKey) this.setTool('select');
        return;
      }
      const n = this.nodeAt(w);
      if (design && this.tool === 'cable') {
        if (!n) { this.cableStart = null; return; }
        if (!this.cableStart) { this.cableStart = n; return; }
        const res = this.topo.connect(this.cableStart, n);
        if (res.error) this.app.toast(res.error, 'err');
        this.cableStart = e.shiftKey ? n : null;
        return;
      }
      if (n) {
        this.drag = { kind: 'node', node: n, ox: w.x - n.x, oy: w.y - n.y, sx: s.x, sy: s.y, moved: false };
        if (design) this.select({ kind: 'node', id: n.id });
        return;
      }
      const l = this.linkAt(w);
      if (l && design) { this.select({ kind: 'link', id: l.id }); return; }
      if (design) this.select(null);
      this.drag = { kind: 'pan', sx: s.x, sy: s.y, vx: this.view.x, vy: this.view.y };
    });
    window.addEventListener('mousemove', e => {
      const s = this.evPos(e); this.mouse = this.toWorld(s.x, s.y);
      const d = this.drag;
      if (!d) return;
      if (d.kind === 'pan') { this.view.x = d.vx + s.x - d.sx; this.view.y = d.vy + s.y - d.sy; }
      if (d.kind === 'node') {
        if (Math.hypot(s.x - d.sx, s.y - d.sy) > 4) d.moved = true;
        if (d.moved) { d.node.x = Math.round(this.mouse.x - d.ox); d.node.y = Math.round(this.mouse.y - d.oy); }
      }
    });
    window.addEventListener('mouseup', () => {
      const d = this.drag; this.drag = null;
      if (!d || d.kind !== 'node') return;
      if (d.moved) this.topo.changed();
      else if (this.app.mode === 'sim') this.app.openDevice(d.node);
    });
    cv.addEventListener('dblclick', e => {
      const s = this.evPos(e), n = this.nodeAt(this.toWorld(s.x, s.y));
      if (n && this.app.mode === 'design') this.app.focusProps?.();
    });
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const s = this.evPos(e), w = this.toWorld(s.x, s.y);
      const z = Math.min(3, Math.max(0.25, this.view.z * Math.exp(-e.deltaY * 0.0015)));
      this.view.z = z; this.view.x = s.x - w.x * z; this.view.y = s.y - w.y * z;
    }, { passive: false });
    // glisser-déposer depuis la palette
    cv.addEventListener('dragover', e => { if (this.app.mode === 'design') e.preventDefault(); });
    cv.addEventListener('drop', e => {
      e.preventDefault();
      const type = e.dataTransfer.getData('text/x-device');
      if (!type || !TYPES[type]) return;
      const s = this.evPos(e), w = this.toWorld(s.x, s.y);
      const n = this.topo.addNode(type, w.x, w.y);
      this.select({ kind: 'node', id: n.id });
    });
  }

  // ---------- rendu ----------
  render() {
    const { ctx, view } = this, dpr = this.dpr;
    const W = this.cv.width / dpr, H = this.cv.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75);
    if (this.app.mode === 'sim') { bg.addColorStop(0, '#f6fffb'); bg.addColorStop(1, '#e3f3ec'); }
    else { bg.addColorStop(0, '#fbfcfe'); bg.addColorStop(1, '#e8edf4'); }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // grille
    const step = 40 * view.z;
    if (step > 12) {
      ctx.fillStyle = this.app.mode === 'sim' ? 'rgba(16,185,129,.18)' : 'rgba(100,116,139,.22)';
      for (let x = ((view.x % step) + step) % step; x < W; x += step)
        for (let y = ((view.y % step) + step) % step; y < H; y += step) ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    ctx.setTransform(dpr * view.z, 0, 0, dpr * view.z, dpr * view.x, dpr * view.y);

    // câbles
    for (const l of this.topo.links) {
      const [a, b] = this.topo.linkEnds(l);
      if (!a || !b) continue;
      const sel = this.selection?.kind === 'link' && this.selection.id === l.id;
      const busy = this.app.sim?.inflight.find(f => f.linkId === l.id);
      ctx.lineCap = 'round';
      if (sel || busy) { // halo
        ctx.strokeStyle = sel ? 'rgba(37,99,235,.28)' : hexA(PROTO_COLORS[busy.proto] || '#64748b', 0.22);
        ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(a.node.x, a.node.y); ctx.lineTo(b.node.x, b.node.y); ctx.stroke();
      }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.5; // gaine
      ctx.beginPath(); ctx.moveTo(a.node.x, a.node.y); ctx.lineTo(b.node.x, b.node.y); ctx.stroke();
      ctx.strokeStyle = sel ? '#60a5fa' : '#94a3b8'; ctx.lineWidth = 1.6; // reflet
      ctx.beginPath(); ctx.moveTo(a.node.x, a.node.y); ctx.lineTo(b.node.x, b.node.y); ctx.stroke();
      if (view.z > 0.6) { this.portLabel(a, b); this.portLabel(b, a); }
    }
    // aperçu de câble
    if (this.cableStart) {
      ctx.setLineDash([6, 5]); ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(this.cableStart.x, this.cableStart.y); ctx.lineTo(this.mouse.x, this.mouse.y); ctx.stroke();
      ctx.setLineDash([]);
    }
    // appareils
    const now = performance.now();
    for (const n of this.topo.nodes) this.drawNode(n, now);
    // paquets en transit
    const sim = this.app.sim;
    if (sim) {
      for (const f of sim.inflight) {
        const a = this.topo.node(f.from), b = this.topo.node(f.to);
        if (!a || !b) continue;
        const p = Math.min(1, Math.max(0, (sim.time - f.t0) / (f.t1 - f.t0)));
        const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
        const col = PROTO_COLORS[f.proto] || '#64748b';
        ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        roundRect(ctx, x - 9, y - 6.5, 18, 13, 3); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x - 7, y - 4.5); ctx.lineTo(x, y + 1); ctx.lineTo(x + 7, y - 4.5); ctx.stroke();
        if (view.z > 0.7) {
          ctx.font = '600 9px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
          ctx.fillText(f.proto, x, y - 10);
        }
      }
    }
    // indication de placement
    if (this.app.mode === 'design' && this.tool.startsWith('place:')) {
      ctx.globalAlpha = 0.45; drawIcon(ctx, this.tool.slice(6), this.mouse.x, this.mouse.y); ctx.globalAlpha = 1;
    }
  }

  portLabel(end, other) {
    const ctx = this.ctx;
    const dx = other.node.x - end.node.x, dy = other.node.y - end.node.y, len = Math.hypot(dx, dy) || 1;
    if (len < 110) return;
    const x = end.node.x + dx / len * 52, y = end.node.y + dy / len * 52;
    const txt = end.iface.name;
    ctx.font = '10px Inter, system-ui, sans-serif';
    const w = ctx.measureText(txt).width + 8;
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
    roundRect(ctx, x - w / 2, y - 7, w, 14, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, x, y + 0.5); ctx.textBaseline = 'alphabetic';
  }

  drawNode(n, now) {
    const ctx = this.ctx;
    const sel = this.selection?.kind === 'node' && this.selection.id === n.id;
    const hl = (this.highlights.get(n.id) || 0) > now;
    // plateau sous l'appareil
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.arc(n.x, n.y, 38, 0, Math.PI * 2); ctx.fill();
    if (sel || hl || this.cableStart === n) {
      ctx.fillStyle = hl ? 'rgba(234,179,8,.22)' : 'rgba(37,99,235,.12)';
      ctx.strokeStyle = hl ? '#eab308' : '#2563eb'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(n.x, n.y, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    drawIcon(ctx, n.type, n.x, n.y, 72);
    // voyant d'activité réseau
    const sim = this.app.sim;
    if (sim) {
      const act = sim.inflight.find(f => (f.from === n.id && sim.time - f.t0 < 220) || (f.to === n.id && f.t1 - sim.time < 220));
      ctx.fillStyle = act ? (PROTO_COLORS[act.proto] || '#22c55e') : 'rgba(148,163,184,.6)';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(n.x - 30, n.y - 26, act ? 5 : 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // libellés en pastille
    const t = TYPES[n.type];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    const nw = ctx.measureText(n.name).width + 14;
    ctx.fillStyle = sel ? '#2563eb' : '#0f172a';
    roundRect(ctx, n.x - nw / 2, n.y + 39, nw, 18, 9); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(n.name, n.x, n.y + 48.5);
    let sub = '', warn = false;
    if (t.host) { sub = n.ifaces[0]?.ip ? n.ifaces[0].ip : (n.dhcp ? 'DHCP' : t_noIp()); warn = !n.ifaces[0]?.ip && !n.dhcp; }
    else if (t.router) sub = n.ifaces.filter(i => i.ip).map(i => i.ip).join(' · ');
    if (sub) {
      ctx.font = '11px "JetBrains Mono", Consolas, monospace';
      const sw = ctx.measureText(sub).width + 10;
      ctx.fillStyle = warn ? 'rgba(254,226,226,.95)' : 'rgba(255,255,255,.92)'; ctx.strokeStyle = warn ? '#fca5a5' : '#e2e8f0'; ctx.lineWidth = 1;
      roundRect(ctx, n.x - sw / 2, n.y + 60, sw, 16, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = warn ? '#b91c1c' : '#475569'; ctx.fillText(sub, n.x, n.y + 68.5);
    }
    ctx.textBaseline = 'alphabetic';
    // badges de services
    if (t.host) {
      const b = [];
      if (n.services?.dns?.enabled) b.push(['DNS', PROTO_COLORS.DNS]);
      if (n.services?.http?.enabled) b.push(['WEB', PROTO_COLORS.HTTP]);
      if (n.services?.dhcp?.enabled) b.push(['DHCP', PROTO_COLORS.DHCP]);
      const x = n.x + 30;
      ctx.font = '700 8px Inter, system-ui, sans-serif';
      b.forEach(([txt, col], k) => {
        const w = ctx.measureText(txt).width + 7, y = n.y - 32 + k * 13;
        ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2;
        roundRect(ctx, x - 2, y, w, 11, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 1.5, y + 8.5);
      });
      ctx.textAlign = 'center';
    }
  }

  /** Capture du viewport en JPEG (pour Claude) */
  snapshot(maxW = 1400) {
    const scale = Math.min(1, maxW / this.cv.width);
    const c = document.createElement('canvas');
    c.width = Math.round(this.cv.width * scale); c.height = Math.round(this.cv.height * scale);
    c.getContext('2d').drawImage(this.cv, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.85);
  }
}

function distSeg(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
