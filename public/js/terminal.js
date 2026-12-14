// Terminal d'un appareil : ipconfig, ping, traceroute, arp, route, nslookup, dhcp…
import { TYPES } from './model.js';
import { icmpLabel } from './sim.js';
import { prefixOf } from './net.js';
import { t } from './i18n.js';

const pad = (s, n) => String(s).padEnd(n);

export class Terminal {
  constructor(app, node) {
    this.app = app; this.node = node;
    this.lines = [];
    this.busy = false;
    this.abort = null;
    this.listeners = new Set();
    this.history = [];
    this.print(t('term.welcome', { name: node.name }), 'muted');
  }
  get sim() { return this.app.sim; }
  report(ev) { this.app.report?.({ from: this.node, ...ev }); }
  get prompt() { return `${this.node.name}> `; }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  print(text, cls = '') {
    for (const l of String(text).split('\n')) this.lines.push({ text: l, cls });
    if (this.lines.length > 500) this.lines.splice(0, this.lines.length - 500);
    for (const fn of this.listeners) fn();
  }
  clear() { this.lines = []; for (const fn of this.listeners) fn(); }
  done() { this.busy = false; this.abort = null; for (const fn of this.listeners) fn(); }
  interrupt() { if (this.abort) { this.abort(); this.print('^C', 'muted'); this.done(); } }

  run(line) {
    line = line.trim();
    this.print(this.prompt + line, 'cmd');
    if (!line) return;
    this.history.push(line);
    if (!this.sim) { this.print(t('term.noSim'), 'err'); return; }
    const [cmd, ...args] = line.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (!fn) { this.print(t('term.unknown', { cmd }), 'err'); return; }
    this.busy = true;
    this.report({ type: 'cmd', cmd: cmd.toLowerCase(), args });
    try { fn.call(this, args); } catch (e) { console.error(e); this.print(t('term.error', { msg: e.message }), 'err'); this.done(); }
  }
}

function opt(args, names, def) {
  const i = args.findIndex(a => names.includes(a));
  if (i >= 0 && args[i + 1]) { const v = Number(args[i + 1]); args.splice(i, 2); return Number.isFinite(v) ? v : def; }
  return def;
}

const COMMANDS = {
  help() { this.print(t('term.help')); this.done(); },
  clear() { this.clear(); this.done(); },
  hostname() { this.print(this.node.name); this.done(); },

  ipconfig() {
    const n = this.node;
    for (const i of n.ifaces) {
      this.print(`\n${t('ip.iface')} ${i.name}${i.linkId ? '' : '  ' + t('ip.unplugged')}`);
      this.print(`   ${t('ip.mac')} : ${i.mac}`);
      this.print(`   ${t('ip.ip')} : ${i.ip || t('ip.none')}`);
      this.print(`   ${t('ip.mask')} : ${i.mask || t('ip.none')}${i.mask ? `  (/${prefixOf(i.mask)})` : ''}`);
    }
    if (TYPES[n.type].host) {
      this.print(`   ${t('ip.gw')} : ${n.gateway || t('ip.none')}`);
      this.print(`   ${t('ip.dns')} : ${n.dns || t('ip.none')}`);
      this.print(`   ${t('ip.dhcp')} : ${n.dhcp ? t('yes') : t('no')}`);
    }
    this.done();
  },
  ifconfig(a) { COMMANDS.ipconfig.call(this, a); },

  arp(args) {
    const rt = this.sim.runtime(this.node);
    if (args[0] === '-d') { rt.arp.clear(); this.print(t('arp.cleared')); return this.done(); }
    if (!rt.arp.size) { this.print(t('arp.empty')); return this.done(); }
    this.print(pad(t('col.ip'), 18) + pad(t('col.mac'), 20) + t('col.age'));
    for (const [ip, e] of rt.arp) this.print(pad(ip, 18) + pad(e.mac, 20) + `${((this.sim.time - e.t) / 1000).toFixed(1)} s`);
    this.done();
  },

  route() {
    const rows = this.sim.routingTable(this.node);
    if (!rows.length) { this.print(t('route.empty')); return this.done(); }
    this.print(pad(t('col.dest'), 17) + pad(t('col.mask'), 17) + pad(t('col.gw'), 16) + pad(t('col.iface'), 11) + t('col.type'));
    for (const r of rows) this.print(pad(r.dest, 17) + pad(r.mask, 17) + pad(r.gw || t('route.onlink'), 16) + pad(r.iface.name, 11) + t('route.' + r.kind));
    this.done();
  },

  nslookup(args) {
    if (!args[0]) { this.print(t('usage.nslookup'), 'err'); return this.done(); }
    this.print(`${t('ns.server')} : ${this.node.dns || t('ip.none')}`);
    this.sim.resolveName(this.node, args[0], (ip, err) => {
      if (ip) this.print(`${t('ns.name')} : ${args[0]}\n${t('ns.addr')} : ${ip}`, 'ok'); else this.print(err, 'err');
      this.report({ type: 'nslookup', name: args[0], ip, ok: !!ip });
      this.done();
    });
  },

  dhcp() {
    if (!TYPES[this.node.type].host) { this.print(t('dhcp.hostsOnly'), 'err'); return this.done(); }
    this.sim.dhcpClient(this.node, msg => this.print(msg), ok => { this.print(ok ? t('dhcp.ok') : t('dhcp.fail'), ok ? 'ok' : 'err'); this.done(); });
  },

  ping(args) {
    const count = opt(args, ['-n', '-c'], 4);
    const target = args[0];
    if (!target) { this.print(t('usage.ping'), 'err'); return this.done(); }
    const sim = this.sim, node = this.node, rt = sim.runtime(node);
    let cancelled = false;
    let listener = () => {};
    this.abort = () => { cancelled = true; rt.icmp.delete(listener); };
    sim.resolveName(node, target, (ip, err) => {
      if (cancelled) return;
      if (!ip) { this.print(`Ping : ${err}`, 'err'); return this.done(); }
      this.print(t('ping.start', { count, target: target + (target !== ip ? ` [${ip}]` : '') }));
      const id = Math.floor(Math.random() * 65535);
      const pending = new Map();
      let seq = 0, sent = 0, received = 0;
      const rtts = [];
      const check = () => {
        if (sent < count || pending.size) return;
        rt.icmp.delete(listener);
        if (!received) this.report({ type: 'ping', target: ip, name: target, ok: false });
        const lost = sent - received;
        this.print('\n' + t('ping.stats', { sent, received, lost, pct: Math.round(lost / sent * 100) }));
        if (rtts.length) this.print(t('ping.rtt', { min: Math.min(...rtts), max: Math.max(...rtts), avg: Math.round(rtts.reduce((a, b) => a + b, 0) / rtts.length) }));
        this.done();
      };
      const settle = (s, text, cls) => {
        const p = pending.get(s);
        if (!p) return;
        sim.cancel(p.timer); pending.delete(s);
        this.print(text, cls); check();
      };
      listener = pkt => {
        const m = pkt.payload;
        if (m.type === 'echo-reply' && m.id === id && pending.has(m.seq)) {
          const rtt = Math.round(sim.time - pending.get(m.seq).t);
          received++; rtts.push(rtt);
          if (received === 1) this.report({ type: 'ping', target: ip, name: target, ok: true, ttl: pkt.ttl });
          settle(m.seq, t('ping.reply', { src: pkt.src, seq: m.seq, ttl: pkt.ttl, rtt }), 'ok');
        } else if (m.orig && m.orig.id === id && pending.has(m.orig.seq)) {
          settle(m.orig.seq, t('ping.replyErr', { src: pkt.src, msg: icmpLabel(m.type) }), 'err');
        }
      };
      rt.icmp.add(listener);
      const sendOne = () => {
        if (cancelled) return;
        const s = ++seq; sent++;
        pending.set(s, { t: sim.time, timer: sim.schedule(12000, () => settle(s, t('ping.timeout'), 'err')) });
        sim.sendIp(node, { dst: ip, proto: 'ICMP', payload: { type: 'echo-request', id, seq: s } }, e => settle(s, t('fail', { msg: e }), 'err'));
        if (seq < count) sim.schedule(1000, sendOne);
      };
      sendOne();
    });
  },

  traceroute(args) {
    const target = args[0];
    if (!target) { this.print(t('usage.traceroute'), 'err'); return this.done(); }
    const sim = this.sim, node = this.node, rt = sim.runtime(node);
    let cancelled = false, listener = () => {};
    this.abort = () => { cancelled = true; rt.icmp.delete(listener); };
    sim.resolveName(node, target, (ip, err) => {
      if (cancelled) return;
      if (!ip) { this.print(`Traceroute : ${err}`, 'err'); return this.done(); }
      this.print(t('tr.start', { target: target + (target !== ip ? ` [${ip}]` : '') }));
      const id = Math.floor(Math.random() * 65535);
      let ttl = 0, cur = null;
      const end = msg => { rt.icmp.delete(listener); if (msg) this.print(msg); this.done(); };
      listener = pkt => {
        const m = pkt.payload;
        const s = m.type === 'echo-reply' ? (m.id === id ? m.seq : null) : (m.orig?.id === id ? m.orig.seq : null);
        if (!cur || s !== cur.seq) return;
        sim.cancel(cur.timer);
        const ms = Math.round(sim.time - cur.t);
        if (m.type === 'echo-reply') { this.print(`${pad(ttl, 4)}${pad(ms + ' ms', 10)}${pkt.src}`, 'ok'); cur = null; this.report({ type: 'traceroute', target: ip, ok: true, hops: ttl }); return end(t('tr.done')); }
        if (m.type === 'time-exceeded') { this.print(`${pad(ttl, 4)}${pad(ms + ' ms', 10)}${pkt.src}`); cur = null; return next(); }
        this.print(`${pad(ttl, 4)}${pad(ms + ' ms', 10)}${pkt.src}  ${icmpLabel(m.type)}`, 'err'); cur = null; end();
      };
      rt.icmp.add(listener);
      const next = () => {
        if (cancelled) return;
        if (ttl >= 15) return end(t('tr.max'));
        ttl++;
        const probe = { seq: ttl, t: sim.time };
        probe.timer = sim.schedule(12000, () => { if (cur !== probe) return; this.print(`${pad(ttl, 4)}*         ${t('tr.timeout')}`, 'err'); cur = null; next(); });
        cur = probe;
        sim.sendIp(node, { dst: ip, proto: 'ICMP', ttl, payload: { type: 'echo-request', id, seq: ttl } }, e => { if (cur !== probe) return; sim.cancel(probe.timer); cur = null; end(t('fail', { msg: e })); });
      };
      next();
    });
  },
  tracert(a) { COMMANDS.traceroute.call(this, a); },
};
