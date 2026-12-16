// Panneau de propriétés (mode conception) et fenêtres d'appareils (mode simulation)
import { TYPES } from './model.js';
import { isValidIp, isValidMask, BROADCAST_MAC } from './net.js';
import { PROTO_COLORS, icmpLabel, describe } from './sim.js';
import { t } from './i18n.js';

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

export const typeLabel = type => t('type.' + type);

/** Libellé suivi d'une icône ⓘ : explication au survol, question à Claude au clic */
export const tipIcon = (key, label) => h('span', { class: 'tip-i', 'data-tip': key, 'data-tip-label': label, tabindex: 0 }, 'i');
const L = (label, key) => h('span', { class: 'lbl' }, label, tipIcon(key, label));

export function initTooltips(app) {
  const bubble = h('div', { class: 'tip-bubble', hidden: true });
  document.body.append(bubble);
  let cur = null;
  const show = el => {
    cur = el;
    bubble.innerHTML = '';
    bubble.append(h('div', { class: 'tip-title' }, el.dataset.tipLabel), h('div', {}, t('tip.' + el.dataset.tip)), h('div', { class: 'tip-foot' }, '✦ ' + t('tip.click')));
    bubble.hidden = false;
    const r = el.getBoundingClientRect(), b = bubble.getBoundingClientRect();
    let x = r.left + r.width / 2 - b.width / 2, y = r.top - b.height - 8;
    if (y < 8) y = r.bottom + 8;
    x = Math.max(8, Math.min(x, innerWidth - b.width - 8));
    bubble.style.left = x + 'px'; bubble.style.top = y + 'px';
  };
  const hide = () => { cur = null; bubble.hidden = true; };
  document.addEventListener('mouseover', e => { const el = e.target.closest?.('.tip-i'); if (el && el !== cur) show(el); else if (!el && cur) hide(); });
  document.addEventListener('focusin', e => { if (e.target.classList?.contains('tip-i')) show(e.target); });
  document.addEventListener('focusout', e => { if (e.target.classList?.contains('tip-i')) hide(); });
  document.addEventListener('click', e => {
    const el = e.target.closest?.('.tip-i');
    if (!el) return;
    e.preventDefault(); e.stopPropagation(); hide();
    const sel = app.editor.selection, node = sel?.kind === 'node' ? app.topo.node(sel.id) : null;
    const win = el.closest('.win');
    const target = win ? [...app.windows.values()].find(w => w.el === win)?.node : node;
    app.chat.ask(t(target ? 'q.setting' : 'q.settingGeneric', { setting: el.dataset.tipLabel, name: target?.name }));
  }, true);
}
const peerLabel = (app, iface) => {
  const p = app.topo.peer(iface);
  return p ? `${p.node.name} (${p.iface.name})` : t('props.unplugged');
};

// =====================================================================
//  Panneau de propriétés
// =====================================================================
export function renderProps(app) {
  const el = app.$props;
  el.innerHTML = '';
  el.className = 'props';
  const sel = app.editor.selection;
  const node = sel?.kind === 'node' ? app.topo.node(sel.id) : null;
  const link = sel?.kind === 'link' ? app.topo.link(sel.id) : null;
  if (!node && !link) {
    el.classList.add('empty');
    el.append(app.mode === 'sim' ? t('props.emptySim') : t('props.empty'));
    return;
  }
  const locked = app.mode === 'sim';
  const changed = () => app.topo.changed();

  const field = (obj, key, kind = 'text', opts = {}) => {
    const inp = h('input', { value: obj[key] ?? '', class: kind !== 'text' && kind !== 'name' ? 'mono' : '', disabled: locked || opts.disabled, placeholder: opts.placeholder || '' });
    const validate = () => {
      const v = inp.value.trim();
      const ok = kind === 'ip' ? (v === '' || isValidIp(v)) : kind === 'mask' ? (v === '' || isValidMask(v)) : true;
      inp.classList.toggle('invalid', !ok);
      return ok;
    };
    validate();
    inp.addEventListener('input', () => {
      if (kind === 'name') {
        const v = inp.value.trim();
        if (!v || app.topo.nodes.some(n => n !== obj && n.name === v)) { inp.classList.add('invalid'); return; }
        inp.classList.remove('invalid'); obj[key] = v; return changed();
      }
      validate(); obj[key] = inp.value.trim(); changed();
    });
    return inp;
  };
  const row = (label, input) => [h('label', {}, label), input];
  const askBtn = q => h('button', { onclick: () => app.chat.ask(q) }, '✦ ' + t('ask'));

  if (link) {
    const [a, b] = app.topo.linkEnds(link);
    const vars = { a: a.node.name, ai: a.iface.name, b: b.node.name, bi: b.iface.name };
    el.append(
      h('div', { class: 'props-head' }, h('h3', {}, t('props.cable')), h('span', { class: 'type' }, 'Ethernet'),
        h('div', { class: 'actions' },
          askBtn(t('q.cable', vars)),
          !locked && h('button', { class: 'danger', onclick: () => { app.topo.removeLink(link.id); app.editor.select(null); } }, t('delete')))),
      h('div', {}, t('props.cableDesc', vars)),
    );
    return;
  }

  const tp = TYPES[node.type];
  el.append(h('div', { class: 'props-head' },
    h('h3', {}, node.name), h('span', { class: 'type' }, typeLabel(node.type)),
    locked && h('span', { class: 'lock-note' }, '🔒 ' + t('props.locked')),
    h('div', { class: 'actions' },
      askBtn(t('q.node', { name: node.name })),
      !locked && h('button', { class: 'danger', onclick: () => { app.topo.removeNode(node.id); app.editor.select(null); } }, t('delete')))));
  const body = h('div', { class: 'props-body' });
  el.append(body);

  if (tp.host) {
    const ifc = node.ifaces[0];
    const dhcpBox = h('input', { type: 'checkbox', checked: node.dhcp, disabled: locked, onchange: e => { node.dhcp = e.target.checked; changed(); renderProps(app); } });
    body.append(h('div', { class: 'fgroup' },
      row(L(t('f.name'), 'name'), field(node, 'name', 'name')),
      row(L(t('f.config'), 'dhcpClient'), h('label', { class: 'chk' }, dhcpBox, t('f.useDhcp'))),
      row(L(t('f.ip'), 'ip'), field(ifc, 'ip', 'ip', { disabled: node.dhcp, placeholder: node.dhcp ? t('f.viaDhcp') : '192.168.0.10' })),
      row(L(t('f.mask'), 'mask'), field(ifc, 'mask', 'mask', { disabled: node.dhcp })),
      row(L(t('f.gw'), 'gateway'), field(node, 'gateway', 'ip', { disabled: node.dhcp, placeholder: t('f.eg') + ' 192.168.0.1' })),
      row(L(t('f.dns'), 'dns'), field(node, 'dns', 'ip', { disabled: node.dhcp })),
      row(L('MAC', 'mac'), h('span', { class: 'mono' }, ifc.mac)),
      row(L(t('f.plugged'), 'plugged'), h('span', {}, peerLabel(app, ifc))),
    ));
    body.append(servicesSection(app, node, locked, changed));
  } else if (tp.router) {
    body.append(h('div', { class: 'fgroup' }, row(L(t('f.name'), 'name'), field(node, 'name', 'name'))));
    const tbl = h('table', { class: 'grid' }, h('tr', {}, [[t('col.iface'), 'routerIface'], [t('col.linked'), 'plugged'], [t('f.ip'), 'routerIp'], [t('f.mask'), 'mask'], ['NAT', 'nat'], ['MAC', 'mac']].map(([c, k]) => h('th', {}, L(c, k)))));
    for (const i of node.ifaces) tbl.append(h('tr', {}, h('td', {}, i.name), h('td', {}, peerLabel(app, i)), h('td', {}, field(i, 'ip', 'ip', { placeholder: t('f.toConfigure') })), h('td', {}, field(i, 'mask', 'mask')),
      h('td', {}, h('label', { class: 'chk', title: t('f.natTitle') }, h('input', { type: 'checkbox', checked: !!i.nat, disabled: locked, onchange: e => { i.nat = e.target.checked; changed(); } }), t('f.natOut'))),
      h('td', { class: 'mono' }, i.mac)));
    if (!node.ifaces.length) tbl.append(h('tr', {}, h('td', { colspan: 6, style: 'color:var(--muted)' }, t('props.routerNoIf'))));
    body.append(h('div', { class: 'section' }, h('h4', {}, L(t('props.ifaces'), 'routerIfaces')), tbl));
    body.append(routesSection(app, node, locked, changed));
    body.append(firewallSection(app, node, locked, changed));
  } else {
    body.append(h('div', { class: 'fgroup' }, row(L(t('f.name'), 'name'), field(node, 'name', 'name'))));
    const tbl = h('table', { class: 'grid' }, h('tr', {}, h('th', {}, L(t('col.port'), 'switchPort')), h('th', {}, L(t('col.linked'), 'plugged'))));
    for (const i of node.ifaces) tbl.append(h('tr', {}, h('td', {}, i.name), h('td', {}, peerLabel(app, i))));
    if (!node.ifaces.length) tbl.append(h('tr', {}, h('td', { colspan: 2, style: 'color:var(--muted)' }, t('props.noPorts'))));
    body.append(h('div', { class: 'section' }, h('h4', {}, L(t('props.ports'), 'switchPorts')), tbl));
  }
}

function routesSection(app, node, locked, changed) {
  const sec = h('div', { class: 'section' });
  const draw = () => {
    sec.innerHTML = '';
    sec.append(h('h4', {}, L(t('props.routes'), 'routes')));
    const tbl = h('table', { class: 'grid' }, h('tr', {}, h('th', {}, L(t('col.destNet'), 'routeDest')), h('th', {}, L(t('f.mask'), 'routeMask')), h('th', {}, L(t('col.nextHop'), 'routeGw')), h('th', {})));
    node.routes.forEach((r, k) => {
      const inp = (key, kind) => {
        const i = h('input', { value: r[key], disabled: locked });
        const val = () => i.classList.toggle('invalid', !(kind === 'mask' ? isValidMask(i.value.trim()) : isValidIp(i.value.trim())));
        val(); i.addEventListener('input', () => { r[key] = i.value.trim(); val(); changed(); });
        return i;
      };
      tbl.append(h('tr', {}, h('td', {}, inp('dest', 'ip')), h('td', {}, inp('mask', 'mask')), h('td', {}, inp('gw', 'ip')),
        h('td', {}, !locked && h('button', { class: 'icon-btn danger', title: t('delete'), onclick: () => { node.routes.splice(k, 1); changed(); draw(); } }, '✕'))));
    });
    sec.append(tbl,
      h('div', { style: 'display:flex;gap:8px;align-items:center;margin-top:6px' },
        !locked && h('button', { onclick: () => { node.routes.push({ dest: '', mask: '255.255.255.0', gw: '' }); changed(); draw(); } }, '+ ' + t('props.addRoute')),
        h('span', { style: 'color:var(--muted);font-size:11px' }, t('props.routesHint'))));
  };
  draw();
  return sec;
}

function firewallSection(app, node, locked, changed) {
  const fw = node.firewall;
  const sec = h('div', { class: 'section' });
  const draw = () => {
    sec.innerHTML = '';
    sec.append(h('h4', {},
      h('input', { type: 'checkbox', checked: fw.enabled, disabled: locked, onchange: e => { fw.enabled = e.target.checked; changed(); draw(); } }),
      ' ', L(t('props.firewall'), 'firewall')));
    if (!fw.enabled) { sec.append(h('div', { style: 'color:var(--muted);font-size:12px' }, t('fw.off'))); return; }
    const sel = (obj, key, opts) => {
      const s = h('select', { disabled: locked, onchange: e => { obj[key] = e.target.value; changed(); } }, opts.map(([v, l]) => h('option', { value: v, selected: obj[key] === v }, l)));
      return s;
    };
    const actions = [['allow', t('fw.allow')], ['deny', t('fw.deny')]];
    sec.append(h('div', { class: 'fgroup' }, h('label', {}, L(t('fw.default'), 'fwDefault')), sel(fw, 'defaultAction', actions)));
    const tbl = h('table', { class: 'grid' }, h('tr', {}, [[t('col.action'), 'fwRule'], [t('col.proto'), 'fwRule'], [t('col.src'), 'fwRule'], [t('col.dst'), 'fwRule'], [t('col.dport'), 'fwRule'], ['', '']].map(([c, k]) => h('th', {}, c && L(c, k)))));
    fw.rules.forEach((r, k) => {
      const inp = (key, ph) => { const i = h('input', { value: r[key] ?? '', placeholder: ph, disabled: locked, style: 'width:110px' }); i.addEventListener('input', () => { r[key] = i.value.trim(); changed(); }); return i; };
      tbl.append(h('tr', {}, h('td', {}, sel(r, 'action', actions)), h('td', {}, sel(r, 'proto', [['any', t('fw.any')], ['ICMP', 'ICMP'], ['TCP', 'TCP'], ['UDP', 'UDP']])),
        h('td', {}, inp('src', t('fw.any'))), h('td', {}, inp('dst', t('fw.any'))), h('td', {}, inp('port', t('fw.any'))),
        h('td', {}, !locked && h('button', { class: 'icon-btn danger', title: t('delete'), onclick: () => { fw.rules.splice(k, 1); changed(); draw(); } }, '✕'))));
    });
    sec.append(tbl, h('div', { style: 'display:flex;gap:8px;align-items:center;margin-top:6px' },
      !locked && h('button', { onclick: () => { fw.rules.push({ action: 'deny', proto: 'any', src: '', dst: '', port: '' }); changed(); draw(); } }, '+ ' + t('props.addRule')),
      h('span', { style: 'color:var(--muted);font-size:11px' }, t('fw.hint'))));
  };
  draw();
  return sec;
}

function servicesSection(app, node, locked, changed) {
  const s = node.services;
  const wrap = h('div', { style: 'display:flex;gap:12px;flex-wrap:wrap' });
  const toggle = (svc, label, color, key) => h('h4', {},
    h('input', { type: 'checkbox', checked: svc.enabled, disabled: locked, onchange: e => { svc.enabled = e.target.checked; changed(); renderProps(app); } }),
    h('span', { class: 'badge', style: `background:${color}` }, label), tipIcon(key, label));

  const dns = h('div', { class: 'section' }, toggle(s.dns, t('svc.dns'), PROTO_COLORS.DNS, 'svcDns'));
  if (s.dns.enabled) {
    const draw = () => {
      dns.querySelector('table')?.remove(); dns.querySelector('.addrow')?.remove();
      const tbl = h('table', { class: 'grid' }, h('tr', {}, h('th', {}, L(t('col.domain'), 'dnsName')), h('th', {}, L(t('f.ip'), 'dnsIp')), h('th', {})));
      s.dns.records.forEach((r, k) => {
        const nm = h('input', { value: r.name, disabled: locked, placeholder: 'www.example.com', oninput: e => { r.name = e.target.value.trim(); changed(); } });
        const ip = h('input', { value: r.ip, disabled: locked, oninput: e => { r.ip = e.target.value.trim(); e.target.classList.toggle('invalid', !isValidIp(r.ip)); changed(); } });
        tbl.append(h('tr', {}, h('td', {}, nm), h('td', {}, ip), h('td', {}, !locked && h('button', { class: 'icon-btn danger', onclick: () => { s.dns.records.splice(k, 1); changed(); draw(); } }, '✕'))));
      });
      dns.append(tbl, h('div', { class: 'addrow', style: 'margin-top:6px' }, !locked && h('button', { onclick: () => { s.dns.records.push({ name: '', ip: '' }); changed(); draw(); } }, '+ ' + t('svc.addRecord'))));
    };
    draw();
  }
  const web = h('div', { class: 'section' }, toggle(s.http, t('svc.web'), PROTO_COLORS.HTTP, 'svcWeb'));
  if (s.http.enabled) web.append(h('textarea', { class: 'page', disabled: locked, value: s.http.page, oninput: e => { s.http.page = e.target.value; changed(); } }));
  const dh = h('div', { class: 'section' }, toggle(s.dhcp, t('svc.dhcp'), PROTO_COLORS.DHCP, 'svcDhcp'));
  if (s.dhcp.enabled) {
    const f = (key, kind) => {
      const i = h('input', { value: s.dhcp[key], class: 'mono', disabled: locked });
      const val = () => i.classList.toggle('invalid', !(i.value.trim() === '' && (key === 'gateway' || key === 'dns')) && !(kind === 'mask' ? isValidMask(i.value.trim()) : isValidIp(i.value.trim())));
      val(); i.addEventListener('input', () => { s.dhcp[key] = i.value.trim(); val(); changed(); });
      return i;
    };
    dh.append(h('div', { class: 'fgroup' },
      h('label', {}, L(t('svc.start'), 'dhcpStart')), f('start', 'ip'), h('label', {}, L(t('svc.end'), 'dhcpEnd')), f('end', 'ip'),
      h('label', {}, L(t('f.mask'), 'dhcpMask')), f('mask', 'mask'), h('label', {}, L(t('f.gw'), 'dhcpGw')), f('gateway', 'ip'), h('label', {}, L('DNS', 'dhcpDns')), f('dns', 'ip')));
  }
  wrap.append(dns, web, dh);
  return h('div', { class: 'section', style: 'border:none;padding:0' }, h('h4', {}, L(t('svc.title'), 'services')), wrap);
}

// =====================================================================
//  Fenêtres d'appareils (simulation)
// =====================================================================
let zTop = 20, cascade = 0;

export class DeviceWindow {
  constructor(app, node) {
    this.app = app; this.node = node; this.cleanup = [];
    const tp = TYPES[node.type];
    this.tabs = tp.host ? ['terminal', 'browser', 'exchanges', 'tables']
      : tp.router ? ['terminal', 'tables', 'exchanges']
      : ['mac'];
    this.el = h('div', { class: 'win' });
    const vp = app.$windows.parentElement.getBoundingClientRect();
    const off = (cascade++ % 6) * 28;
    const w = Math.min(node.type === 'switch' ? 440 : 640, vp.width - 20), hgt = Math.min(node.type === 'switch' ? 300 : 400, vp.height - 50);
    this.el.style.width = w + 'px'; this.el.style.height = hgt + 'px';
    this.el.style.left = Math.max(10, Math.min(40 + off, vp.width - w - 10)) + 'px';
    this.el.style.top = Math.max(40, Math.min(44 + off, vp.height - hgt - 10)) + 'px';
    this.title = h('div', { class: 'win-title' });
    this.tabBar = h('div', { class: 'tabs' });
    this.body = h('div', { class: 'win-body' });
    this.el.append(this.title, this.tabBar, this.body);
    this.el.addEventListener('mousedown', () => this.front());
    dragBy(this.title, this.el);
    app.$windows.append(this.el);
    this.show(this.tabs[0]);
    this.front();
  }
  drawTitle() {
    this.title.innerHTML = '';
    this.title.append(h('span', {}, this.node.name), h('span', { style: 'color:var(--muted);font-weight:400' }, typeLabel(this.node.type)),
      h('button', { class: 'ask', onclick: () => this.app.chat.ask(t('q.window', { name: this.node.name, tab: t('tab.' + this.tab) })) }, '✦ ' + t('ask')),
      h('button', { class: 'x', title: t('close'), onclick: () => this.close() }, '✕'));
  }
  front() { this.el.style.zIndex = ++zTop; }
  close() { this.teardown(); this.el.remove(); this.app.windows.delete(this.node.id); }
  teardown() { for (const f of this.cleanup) f(); this.cleanup = []; }
  show(tab) {
    this.tab = tab;
    this.app.report?.({ type: 'tab', node: this.node, tab });
    this.teardown();
    this.drawTitle();
    this.tabBar.innerHTML = '';
    if (this.tabs.length > 1) for (const k of this.tabs) this.tabBar.append(h('button', { class: k === tab ? 'active' : '', onclick: () => this.show(k) }, t('tab.' + k)));
    this.body.innerHTML = '';
    ({ terminal: () => this.terminal(), browser: () => this.browser(), exchanges: () => this.exchanges(), tables: () => this.tables(), mac: () => this.tables() })[tab]();
  }

  terminal() {
    const term = this.app.terminal(this.node);
    const out = h('div', { class: 'term-out' });
    const promptEl = h('span', {}, term.prompt);
    const input = h('input', { spellcheck: 'false', autocomplete: 'off' });
    let hist = term.history.length;
    const draw = () => {
      out.innerHTML = '';
      for (const l of term.lines) out.append(h('div', { class: l.cls }, l.text || ' '));
      out.scrollTop = out.scrollHeight;
      promptEl.textContent = term.busy ? '' : term.prompt;
      input.placeholder = term.busy ? t('term.busy') : '';
    };
    input.addEventListener('keydown', e => {
      if (e.ctrlKey && e.key === 'c' && term.busy) { term.interrupt(); e.preventDefault(); return; }
      if (term.busy) { if (e.key === 'Enter') e.preventDefault(); return; }
      if (e.key === 'Enter') { const v = input.value; input.value = ''; term.run(v); hist = term.history.length; draw(); }
      else if (e.key === 'ArrowUp') { hist = Math.max(0, hist - 1); input.value = term.history[hist] || ''; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { hist = Math.min(term.history.length, hist + 1); input.value = term.history[hist] || ''; e.preventDefault(); }
    });
    this.cleanup.push(term.onChange(draw));
    out.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
    // aide-mémoire des commandes, affiché seulement à la demande
    const cheats = h('div', { class: 'term-cheats', hidden: true },
      h('div', { class: 'term-cheats-head' }, t('cheat.head')),
      (term.shell === 'linux' ? CHEATS_LINUX : CHEATS).map(([syntax, key, fill]) => h('button', { class: 'cheat', onclick: () => { input.value = fill; cheats.hidden = true; cheatBtn.classList.remove('active'); input.focus({ preventScroll: true }); } },
        h('code', {}, syntax), h('span', {}, t('cheat.' + key)))));
    const cheatBtn = h('button', { class: 'cheat-btn', title: t('cheat.tip'), onclick: () => { cheats.hidden = !cheats.hidden; cheatBtn.classList.toggle('active', !cheats.hidden); } }, '📋 ' + t('cheat.btn'));
    this.body.append(h('div', { class: 'term ' + term.shell }, out, cheats, h('div', { class: 'term-in' }, promptEl, input, cheatBtn)));
    draw();
    input.focus({ preventScroll: true });
  }

  browser() {
    const url = h('input', { value: this.lastUrl || 'http://' });
    const status = h('div', { class: 'browser-status' }, t('br.hint'));
    const frame = h('iframe', { sandbox: '' });
    const go = () => {
      if (!this.app.sim) return;
      this.lastUrl = url.value;
      status.textContent = '…';
      frame.srcdoc = `<p style="font-family:sans-serif;color:#64748b">${t('br.loading')}</p>`;
      this.app.sim.httpGet(this.node, url.value, r => {
        if (r.error) { status.textContent = '❌ ' + r.error; frame.srcdoc = `<div style="font-family:sans-serif;padding:20px"><h2>${t('br.error')}</h2><p>${escapeHtml(r.error)}</p></div>`; return; }
        status.textContent = `✔ ${r.status} — ${t('br.from')} ${r.ip}`;
        frame.srcdoc = r.html;
      }, msg => { status.textContent = msg; });
    };
    url.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    this.body.append(h('div', { class: 'browser' }, h('div', { class: 'browser-bar' }, url, h('button', { class: 'primary', onclick: go }, t('br.go'))), status, frame));
    url.focus({ preventScroll: true });
  }

  exchanges() {
    const sim = this.app.sim;
    const tbody = h('tbody');
    const wrap = h('div', { class: 'logview' },
      h('table', {}, h('thead', {}, h('tr', {}, [t('col.time'), '', t('col.src'), t('col.dst'), t('col.proto'), t('col.layer'), t('col.info')].map(c => h('th', {}, c)))), tbody));
    const empty = h('div', { class: 'pane empty' }, t('log.empty'));
    const add = e => {
      if (e.nodeId !== this.node.id) return;
      empty.remove();
      const d = describe(e.frame); // décrit dans la langue courante
      const atBottom = this.body.scrollTop + this.body.clientHeight >= this.body.scrollHeight - 30;
      const tr = h('tr', { class: 'row', title: t('log.clickDetail') },
        h('td', { class: 'mono' }, (e.t / 1000).toFixed(2) + ' s'),
        h('td', { title: e.dir === 'drop' ? t('fw.dropped') : e.dir === 'out' ? t('log.sent') : t('log.received') }, e.dir === 'drop' ? '⛔' : e.dir === 'out' ? '⬆' : '⬇'),
        h('td', { class: 'mono' }, d.src), h('td', { class: 'mono' }, d.dst),
        h('td', {}, h('span', { class: 'pchip', style: `background:${PROTO_COLORS[e.proto] || '#64748b'}` }, e.proto)),
        h('td', {}, d.layer), h('td', { class: 'info' }, `${e.iface} · ${e.note ? e.note + ' · ' : ''}${d.info}`));
      tr.addEventListener('click', () => {
        if (tr.nextSibling?.classList?.contains('detail')) return tr.nextSibling.remove();
        tr.after(h('tr', { class: 'detail' }, h('td', { colspan: 7 }, packetDetail(this.app, e))));
      });
      tbody.append(tr);
      if (atBottom) this.body.scrollTop = this.body.scrollHeight;
    };
    this.body.append(wrap, empty);
    if (sim) { for (const e of sim.log) add(e); this.cleanup.push(sim.onLog(add)); }
    this.body.scrollTop = this.body.scrollHeight;
  }

  tables() {
    const pane = h('div', { class: 'pane' });
    this.body.append(pane);
    const H4 = (txt, first, key) => h('h4', { style: `margin:${first ? 0 : 12}px 0 6px` }, key ? L(txt, key) : txt);
    const draw = () => {
      const sim = this.app.sim; if (!sim) return;
      const rt = sim.runtime(this.node);
      pane.innerHTML = '';
      const tp = TYPES[this.node.type];
      if (this.node.type === 'switch') {
        pane.append(H4(t('tbl.mac'), true, 'macTable'));
        if (!rt.mac.size) pane.append(h('div', { class: 'empty' }, t('tbl.macEmpty')));
        else {
          const tbl = h('table', { class: 'grid' }, h('tr', {}, [t('col.mac'), t('col.port'), t('col.device'), t('col.age')].map(c => h('th', {}, c))));
          for (const [mac, e] of rt.mac) {
            const port = this.node.ifaces.find(i => i.id === e.port);
            const owner = this.app.topo.nodes.find(n => n.ifaces.some(i => i.mac === mac));
            tbl.append(h('tr', {}, h('td', { class: 'mono' }, mac), h('td', {}, port?.name || '?'), h('td', {}, owner?.name || '?'), h('td', {}, ((sim.time - e.t) / 1000).toFixed(1) + ' s')));
          }
          pane.append(tbl);
        }
        return;
      }
      pane.append(H4(t('tbl.arp'), true, 'arpTable'));
      if (!rt.arp.size) pane.append(h('div', { class: 'empty' }, t('tbl.empty')));
      else {
        const tbl = h('table', { class: 'grid' }, h('tr', {}, [t('col.ip'), t('col.mac'), t('col.device')].map(c => h('th', {}, c))));
        for (const [ip, e] of rt.arp) {
          const owner = this.app.topo.nodes.find(n => n.ifaces.some(i => i.mac === e.mac));
          tbl.append(h('tr', {}, h('td', { class: 'mono' }, ip), h('td', { class: 'mono' }, e.mac), h('td', {}, owner?.name || '?')));
        }
        pane.append(tbl);
      }
      pane.append(H4(t('tbl.routing'), false, 'routingTable'));
      const rows = sim.routingTable(this.node);
      if (!rows.length) pane.append(h('div', { class: 'empty' }, t('route.empty')));
      else {
        const tbl = h('table', { class: 'grid' }, h('tr', {}, [t('col.dest'), t('col.mask'), t('col.gw'), t('col.iface'), t('col.type')].map(c => h('th', {}, c))));
        for (const r of rows) tbl.append(h('tr', {}, h('td', { class: 'mono' }, r.dest), h('td', { class: 'mono' }, r.mask), h('td', { class: 'mono' }, r.gw || t('route.onlink')), h('td', {}, r.iface.name), h('td', {}, t('route.' + r.kind))));
        pane.append(tbl);
      }
      if (tp.router && this.node.ifaces.some(i => i.nat)) {
        pane.append(H4(t('tbl.nat'), false, 'natTable'));
        const nat = sim.natTable(this.node);
        if (!nat.length) pane.append(h('div', { class: 'empty' }, t('tbl.empty')));
        else {
          const tbl = h('table', { class: 'grid' }, h('tr', {}, [t('col.proto'), t('col.natIn'), t('col.natOutside')].map(c => h('th', {}, c))));
          for (const r of nat) tbl.append(h('tr', {}, h('td', {}, r.proto), h('td', { class: 'mono' }, r.inside), h('td', { class: 'mono' }, r.outside)));
          pane.append(tbl);
        }
      }
      if (tp.host && this.node.services?.dhcp?.enabled) {
        pane.append(H4(t('tbl.leases'), false, 'leases'));
        if (!rt.leases.size) pane.append(h('div', { class: 'empty' }, t('tbl.empty')));
        else {
          const tbl = h('table', { class: 'grid' }, h('tr', {}, h('th', {}, t('col.clientMac')), h('th', {}, t('col.assignedIp'))));
          for (const [mac, ip] of rt.leases) tbl.append(h('tr', {}, h('td', { class: 'mono' }, mac), h('td', { class: 'mono' }, ip)));
          pane.append(tbl);
        }
      }
    };
    draw();
    const timer = setInterval(draw, 500);
    this.cleanup.push(() => clearInterval(timer));
  }
}

// [syntaxe affichée, clé de description, texte placé dans la ligne de commande]
const CHEATS_LINUX = [
  ['ip addr', 'lxAddr', 'ip addr'],
  ['sudo ip addr add <ip>/24 dev eth0', 'lxAddrAdd', 'sudo ip addr add '],
  ['sudo ip addr del <ip>/24 dev eth0', 'lxAddrDel', 'sudo ip addr del '],
  ['ip route', 'lxRoute', 'ip route'],
  ['sudo ip route add default via <ip>', 'lxRouteAdd', 'sudo ip route add default via '],
  ['ip neigh', 'lxNeigh', 'ip neigh'],
  ['ping -c 4 <ip|nom>', 'ping', 'ping -c 4 '],
  ['traceroute <ip|nom>', 'lxTrace', 'traceroute '],
  ['ss -tln', 'lxSs', 'ss -tln'],
  ['sudo ss -tulnp', 'lxSsP', 'sudo ss -tulnp'],
  ['dig <nom>', 'lxDig', 'dig '],
  ['dig @<serveur> <nom>', 'lxDigAt', 'dig @'],
  ['curl http://<ip|nom>', 'lxCurl', 'curl http://'],
  ['curl -I http://<ip|nom>', 'lxCurlI', 'curl -I http://'],
  ['systemctl status nginx', 'lxStatus', 'systemctl status nginx'],
  ['sudo systemctl start nginx', 'lxStart', 'sudo systemctl start nginx'],
  ['cat /etc/resolv.conf', 'lxResolv', 'cat /etc/resolv.conf'],
  ['clear', 'clear', 'clear'],
  ['↑ / ↓', 'history', ''],
  ['Ctrl+C', 'ctrlc', ''],
];
const CHEATS = [
  ['ipconfig', 'ipconfig', 'ipconfig'],
  ['ipconfig /all', 'ipconfigAll', 'ipconfig /all'],
  ['ping <ip|nom>', 'ping', 'ping '],
  ['ping -n 10 <ip|nom>', 'pingN', 'ping -n 10 '],
  ['ping -t <ip|nom>', 'pingT', 'ping -t '],
  ['tracert <ip|nom>', 'traceroute', 'tracert '],
  ['arp -a', 'arp', 'arp -a'],
  ['arp -d', 'arpd', 'arp -d'],
  ['route print', 'route', 'route print'],
  ['nslookup <nom>', 'nslookup', 'nslookup '],
  ['ipconfig /renew', 'renew', 'ipconfig /renew'],
  ['ipconfig /release', 'release', 'ipconfig /release'],
  ['dhcp', 'dhcp', 'dhcp'],
  ['hostname', 'hostname', 'hostname'],
  ['cls', 'clear', 'cls'],
  ['↑ / ↓', 'history', ''],
  ['Ctrl+C', 'ctrlc', ''],
];

export function packetLayers(frame) {
  const L = [];
  const bc = frame.dst === BROADCAST_MAC;
  L.push({ name: t('pk.eth'), c: '#64748b', text: `${t('pk.srcMac')} : ${frame.src}\n${t('pk.dstMac')} : ${frame.dst}${bc ? '  ' + t('pk.bcast') : ''}\nType : ${frame.type === 'ARP' ? 'ARP (0x0806)' : 'IPv4 (0x0800)'}` });
  if (frame.type === 'ARP') {
    const a = frame.payload;
    L.push({ name: 'ARP', c: PROTO_COLORS.ARP, text: `${t('pk.op')} : ${a.op === 'request' ? t('pk.request') + ' (1)' : t('pk.reply') + ' (2)'}\n${t('pk.sender')} : ${a.senderIp} / ${a.senderMac}\n${t('pk.target')} : ${a.targetIp} / ${a.targetMac}` });
    return L;
  }
  const p = frame.payload;
  L.push({ name: t('pk.ip'), c: '#0ea5e9', text: `${t('pk.srcIp')} : ${p.src}\n${t('pk.dstIp')} : ${p.dst}\nTTL : ${p.ttl}\n${t('pk.proto')} : ${p.proto}` });
  if (p.proto === 'ICMP') {
    const m = p.payload;
    let text = `Type : ${icmpLabel(m.type)}`;
    if (m.id !== undefined) text += `\n${t('pk.id')} : ${m.id}   ${t('pk.seq')} : ${m.seq}`;
    if (m.orig) text += `\n${t('pk.orig')} : ${m.orig.src} → ${m.orig.dst} (${m.orig.proto})`;
    L.push({ name: 'ICMP', c: PROTO_COLORS.ICMP, text });
  } else if (p.proto === 'UDP') {
    const u = p.payload;
    L.push({ name: t('pk.udp'), c: PROTO_COLORS.UDP, text: `${t('pk.srcPort')} : ${u.srcPort}\n${t('pk.dstPort')} : ${u.dstPort}` });
    const d = u.data || {};
    if (u.dstPort === 53 || u.srcPort === 53) L.push({ name: t('pk.dns'), c: PROTO_COLORS.DNS, text: u.dstPort === 53 ? `${t('pk.query')} #${d.qid}\n${t('pk.question')} : ${d.qname} (A)` : `${t('pk.answerN')} #${d.qid}\n${t('pk.question')} : ${d.qname}\n${t('pk.answer')} : ${d.answer || t('d.nx')}` });
    else if (u.dstPort === 67 || u.dstPort === 68) {
      const offerLike = d.op === 'OFFER' || d.op === 'ACK';
      L.push({ name: t('pk.dhcp'), c: PROTO_COLORS.DHCP, text: [['Message', d.op], ['xid', d.xid], [t('pk.clientMac'), d.chaddr], [t('pk.offeredIp'), d.yiaddr], [t('f.mask'), offerLike ? d.mask : undefined], [t('f.gw'), offerLike ? d.gateway || '—' : undefined], ['DNS', offerLike ? d.dns || '—' : undefined], [t('pk.server'), d.server]].filter(([, v]) => v !== undefined).map(([k, v]) => `${k} : ${v}`).join('\n') });
    }
  } else if (p.proto === 'TCP') {
    const s = p.payload;
    L.push({ name: t('pk.tcp'), c: PROTO_COLORS.TCP, text: `${t('pk.srcPort')} : ${s.srcPort}   ${t('pk.dstPort')} : ${s.dstPort}\nFlags : ${s.flags}\nSeq : ${s.seq}   Ack : ${s.ack}` });
    if (s.data) L.push({ name: t('pk.http'), c: PROTO_COLORS.HTTP, text: s.data.length > 600 ? s.data.slice(0, 600) + '…' : s.data });
  }
  return L;
}

function packetDetail(app, e) {
  const box = h('div', { class: 'layers' });
  for (const l of packetLayers(e.frame)) box.append(h('div', { class: 'layer', style: `--c:${l.c}` }, h('b', {}, l.name), '\n' + l.text));
  box.append(h('div', {}, h('button', { class: 'ask', style: 'color:var(--claude);border-color:#f3c3b0;font-size:11px', onclick: ev => {
    ev.stopPropagation();
    const txt = packetLayers(e.frame).map(l => `[${l.name}]\n${l.text}`).join('\n');
    app.chat.ask(t('q.packet', { dir: e.dir === 'out' ? t('log.sent') : t('log.received'), node: e.node, iface: e.iface, t: (e.t / 1000).toFixed(2) }) + '\n\n' + txt);
  } }, '✦ ' + t('log.explain'))));
  return box;
}

function dragBy(handle, el) {
  handle.addEventListener('mousedown', e => {
    if (e.target.closest('button')) return;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    const mv = ev => { el.style.left = Math.max(0, ox + ev.clientX - sx) + 'px'; el.style.top = Math.max(0, oy + ev.clientY - sy) + 'px'; };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
    e.preventDefault();
  });
}

export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

