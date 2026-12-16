// Moteur de simulation à événements discrets : Ethernet, ARP, IPv4, ICMP, UDP, DNS, DHCP, TCP (simplifié), HTTP
import { BROADCAST_MAC, isValidIp, isValidMask, ipToInt, intToIp, and, prefixOf, networkOf, broadcastOf, sameSubnet } from './net.js';
import { TYPES } from './model.js';
import { t } from './i18n.js';

export const LINK_DELAY = 400;   // ms de temps simulé pour traverser un câble
const ARP_TIMEOUT = 3000;
const LOG_MAX = 3000;

export const PROTO_COLORS = { ARP: '#eab308', ICMP: '#3b82f6', DNS: '#a855f7', DHCP: '#f97316', TCP: '#10b981', HTTP: '#059669', UDP: '#64748b' };

export function protoOf(frame) {
  if (frame.type === 'ARP') return 'ARP';
  const p = frame.payload;
  if (p.proto === 'ICMP') return 'ICMP';
  if (p.proto === 'UDP') {
    const u = p.payload;
    if (u.dstPort === 53 || u.srcPort === 53) return 'DNS';
    if (u.dstPort === 67 || u.dstPort === 68) return 'DHCP';
    return 'UDP';
  }
  if (p.proto === 'TCP') return p.payload.data ? 'HTTP' : 'TCP';
  return '?';
}

export const icmpLabel = type => t('icmp.' + type);

export function describe(frame) {
  if (frame.type === 'ARP') {
    const a = frame.payload;
    return {
      layer: t('layer.2'), src: frame.src, dst: frame.dst === BROADCAST_MAC ? 'Broadcast' : frame.dst,
      info: a.op === 'request' ? t('d.arpReq', { target: a.targetIp, sender: a.senderIp }) : t('d.arpRep', { ip: a.senderIp, mac: a.senderMac }),
    };
  }
  const p = frame.payload;
  const base = { src: p.src, dst: p.dst };
  if (p.proto === 'ICMP') {
    const m = p.payload;
    let info = `ICMP ${icmpLabel(m.type)}`;
    if (m.seq !== undefined) info += ` seq=${m.seq}`;
    info += ` TTL=${p.ttl}`;
    return { ...base, layer: t('layer.3'), info };
  }
  if (p.proto === 'UDP') {
    const u = p.payload, d = u.data || {};
    const proto = protoOf(frame);
    if (proto === 'DNS') {
      const info = u.dstPort === 53 ? t('d.dnsQ', { name: d.qname }) : t('d.dnsR', { name: d.qname, answer: d.answer || t('d.nx') });
      return { ...base, layer: t('layer.7'), info };
    }
    if (proto === 'DHCP') {
      let info = `DHCP ${d.op}`;
      if (d.yiaddr) info += ' ' + t('d.dhcpAddr', { ip: d.yiaddr });
      return { ...base, layer: t('layer.7'), info };
    }
    return { ...base, layer: t('layer.4'), info: `UDP ${u.srcPort} → ${u.dstPort}` };
  }
  if (p.proto === 'TCP') {
    const s = p.payload;
    let info = `TCP [${s.flags}] ${s.srcPort} → ${s.dstPort} seq=${s.seq} ack=${s.ack}`;
    if (s.data) info = `HTTP ${s.data.split('\n')[0].trim()}  ·  ` + info;
    return { ...base, layer: s.data ? t('layer.7') : t('layer.4'), info };
  }
  return { ...base, layer: '?', info: '' };
}

/** Une adresse correspond-elle au filtre : vide / « any » = tout, « 1.2.3.4 » ou « 10.0.0.0/8 » ? */
export function ipMatches(ip, spec) {
  spec = String(spec || '').trim().toLowerCase();
  if (!spec || spec === 'any' || spec === '*') return true;
  const [net, len] = spec.split('/');
  const a = ipToInt(ip), n = ipToInt(net);
  if (a === null || n === null) return false;
  const l = len === undefined ? 32 : Number(len);
  if (!(l >= 0 && l <= 32)) return false;
  const m = l === 0 ? 0 : (0xFFFFFFFF << (32 - l)) >>> 0;
  return and(a, m) === and(n, m);
}
/** ports source / destination d'un paquet (l'identifiant pour un ping ICMP) */
const portsOf = pkt => { const p = pkt.payload || {}; return pkt.proto === 'ICMP' ? [p.id ?? 0, p.id ?? 0] : [p.srcPort, p.dstPort]; };

const ifaceReady = i => isValidIp(i.ip) && i.ip !== '0.0.0.0' && isValidMask(i.mask);

export class Sim {
  constructor(topo) {
    this.topo = topo;
    this.time = 0;
    this.queue = [];
    this.inflight = [];
    this.log = [];
    this.speed = 1;
    this.paused = false;
    this.rt = new Map();
    this.logListeners = new Set();
    this.seq = 0;
    this.frameSeq = 0;
  }

  /** signale un évènement utile à la validation des exercices */
  report(ev) { try { this.onReport?.(ev); } catch (e) { console.warn(e); } }

  runtime(node) {
    let r = this.rt.get(node.id);
    if (!r) {
      r = { arp: new Map(), mac: new Map(), pending: new Map(), icmp: new Set(), udp: new Map(), tcpClients: new Map(), tcpServer: new Map(), leases: new Map(), nextPort: 49152 };
      this.rt.set(node.id, r);
    }
    return r;
  }
  ephemeralPort(node) { const r = this.runtime(node); return r.nextPort++; }

  // ---------- horloge ----------
  schedule(dt, fn) {
    const ev = { t: this.time + dt, fn, s: this.seq++ };
    let lo = 0, hi = this.queue.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; const q = this.queue[mid]; if (q.t < ev.t || (q.t === ev.t && q.s < ev.s)) lo = mid + 1; else hi = mid; }
    this.queue.splice(lo, 0, ev);
    return ev;
  }
  cancel(ev) { if (ev) ev.cancelled = true; }
  advance(realDt) {
    if (this.paused) return;
    const target = this.time + realDt * this.speed;
    while (this.queue.length && this.queue[0].t <= target) {
      const ev = this.queue.shift();
      this.time = ev.t;
      if (!ev.cancelled) { try { ev.fn(); } catch (e) { console.error(e); } }
    }
    this.time = target;
  }

  // ---------- journal ----------
  onLog(fn) { this.logListeners.add(fn); return () => this.logListeners.delete(fn); }
  logFrame(node, iface, frame, dir, note) {
    if (node.type === 'switch') return;
    const d = describe(frame);
    const entry = { t: this.time, nodeId: node.id, node: node.name, iface: iface.name, dir, proto: protoOf(frame), ...d, frame };
    if (note) { entry.note = note; entry.info = `${note} · ${entry.info}`; }
    this.log.push(entry);
    if (this.log.length > LOG_MAX) this.log.shift();
    for (const fn of this.logListeners) fn(entry);
  }

  // ---------- couche physique ----------
  transmit(node, iface, frame) {
    frame.id ??= ++this.frameSeq;
    this.logFrame(node, iface, frame, 'out');
    const peer = this.topo.peer(iface);
    if (!peer) return;
    const linkId = iface.linkId;
    const fl = { frame, linkId, from: node.id, to: peer.node.id, t0: this.time, t1: this.time + LINK_DELAY, proto: protoOf(frame) };
    this.inflight.push(fl);
    this.schedule(LINK_DELAY, () => {
      this.inflight.splice(this.inflight.indexOf(fl), 1);
      if (!this.topo.link(linkId)) return; // câble retiré pendant le transit
      this.receive(peer.node, peer.iface, frame);
    });
  }

  receive(node, iface, frame) {
    if (node.type === 'switch') return this.switchReceive(node, iface, frame);
    if (frame.dst !== iface.mac && frame.dst !== BROADCAST_MAC) return; // la carte réseau ignore les trames qui ne lui sont pas destinées
    this.logFrame(node, iface, frame, 'in');
    if (frame.type === 'ARP') return this.handleArp(node, iface, frame.payload);
    if (frame.type === 'IPv4') return this.handleIp(node, iface, frame.payload);
  }

  // ---------- switch ----------
  switchReceive(node, inIf, frame) {
    const rt = this.runtime(node);
    rt.mac.set(frame.src, { port: inIf.id, t: this.time });
    const known = frame.dst !== BROADCAST_MAC && rt.mac.get(frame.dst);
    if (known) {
      if (known.port === inIf.id) return;
      const out = node.ifaces.find(i => i.id === known.port);
      if (out && out.linkId) return this.transmit(node, out, frame);
    }
    for (const out of node.ifaces) if (out !== inIf && out.linkId) this.transmit(node, out, frame); // inondation
  }

  // ---------- ARP ----------
  handleArp(node, iface, a) {
    const rt = this.runtime(node);
    const forMe = iface.ip && a.targetIp === iface.ip;
    if (forMe || rt.arp.has(a.senderIp)) this.arpLearn(node, a.senderIp, a.senderMac);
    if (a.op === 'request' && forMe) {
      this.transmit(node, iface, {
        type: 'ARP', src: iface.mac, dst: a.senderMac,
        payload: { op: 'reply', senderIp: iface.ip, senderMac: iface.mac, targetIp: a.senderIp, targetMac: a.senderMac },
      });
    }
  }
  arpLearn(node, ip, mac) {
    if (!isValidIp(ip) || ip === '0.0.0.0') return;
    const rt = this.runtime(node);
    rt.arp.set(ip, { mac, t: this.time });
    const p = rt.pending.get(ip);
    if (p) { this.cancel(p.timer); rt.pending.delete(ip); for (const w of p.waiters) w.ok(mac); }
  }
  resolve(node, iface, ip, ok, fail) {
    const rt = this.runtime(node);
    const e = rt.arp.get(ip);
    if (e) return ok(e.mac);
    let p = rt.pending.get(ip);
    if (!p) {
      p = { waiters: [] };
      rt.pending.set(ip, p);
      p.timer = this.schedule(ARP_TIMEOUT, () => { rt.pending.delete(ip); for (const w of p.waiters) w.fail?.(); });
      this.transmit(node, iface, {
        type: 'ARP', src: iface.mac, dst: BROADCAST_MAC,
        payload: { op: 'request', senderIp: iface.ip, senderMac: iface.mac, targetIp: ip, targetMac: '00:00:00:00:00:00' },
      });
    }
    p.waiters.push({ ok, fail });
  }

  // ---------- IP ----------
  routingTable(node) {
    const rows = [];
    const ready = node.ifaces.filter(ifaceReady);
    for (const i of ready) rows.push({ dest: networkOf(i.ip, i.mask), mask: i.mask, gw: '', iface: i, kind: 'connected' });
    const via = gw => ready.find(i => sameSubnet(gw, i.ip, i.mask));
    if (TYPES[node.type].host && isValidIp(node.gateway)) {
      const i = via(node.gateway);
      if (i) rows.push({ dest: '0.0.0.0', mask: '0.0.0.0', gw: node.gateway, iface: i, kind: 'default' });
    }
    for (const r of node.routes || []) {
      if (!isValidIp(r.dest) || !isValidMask(r.mask) || !isValidIp(r.gw)) continue;
      const i = via(r.gw);
      if (i) rows.push({ dest: networkOf(r.dest, r.mask), mask: r.mask, gw: r.gw, iface: i, kind: 'static' });
    }
    return rows;
  }
  lookup(node, dst) {
    const d = ipToInt(dst);
    if (d === null) return null;
    let best = null, bestLen = -1;
    for (const r of this.routingTable(node)) {
      const m = ipToInt(r.mask);
      if (and(d, m) === ipToInt(r.dest)) { const len = prefixOf(r.mask); if (len > bestLen) { best = r; bestLen = len; } }
    }
    return best && { iface: best.iface, nextHop: best.gw || dst, route: best };
  }
  isOwnIp(node, ip) { return ip === '127.0.0.1' || node.ifaces.some(i => i.ip && i.ip === ip); }
  isBroadcastFor(node, ip) {
    return ip === '255.255.255.255' || node.ifaces.some(i => ifaceReady(i) && ip === broadcastOf(i.ip, i.mask));
  }

  /** Envoie un paquet IP depuis `node`. onFail(message) si impossible (pas de route, ARP sans réponse). */
  sendIp(node, pkt, onFail) {
    pkt = { ttl: 64, ...pkt };
    if (this.isOwnIp(node, pkt.dst)) { // boucle locale
      const iface = node.ifaces.find(i => i.ip === pkt.dst) || node.ifaces[0];
      pkt.src ||= pkt.dst;
      this.schedule(5, () => this.deliverLocal(node, iface, pkt));
      return true;
    }
    let iface, nextHop, bcast = false;
    if (pkt.dst === '255.255.255.255') {
      iface = node.ifaces.find(i => i.linkId) || node.ifaces[0];
      bcast = true;
    } else {
      const r = this.lookup(node, pkt.dst);
      if (!r) { onFail?.(t('e.noRoute', { ip: pkt.dst }), 'noRoute'); return false; }
      iface = r.iface; nextHop = r.nextHop;
      if (pkt.dst === broadcastOf(iface.ip, iface.mask)) bcast = true;
    }
    if (!iface) { onFail?.(t('e.noIface'), 'noIface'); return false; }
    pkt.src ||= (isValidIp(iface.ip) ? iface.ip : '0.0.0.0');
    const send = mac => this.transmit(node, iface, { type: 'IPv4', src: iface.mac, dst: mac, payload: pkt });
    if (bcast) send(BROADCAST_MAC);
    else this.resolve(node, iface, nextHop, send, () => onFail?.(t('e.noArp', { ip: nextHop }), 'noArp'));
    return true;
  }

  handleIp(node, iface, pkt) {
    if (TYPES[node.type].router) { const back = this.natIn(node, iface, pkt); if (back) return this.forward(node, iface, back); }
    if (this.isOwnIp(node, pkt.dst) || this.isBroadcastFor(node, pkt.dst)) return this.deliverLocal(node, iface, pkt);
    if (TYPES[node.type].router) return this.forward(node, iface, pkt);
    // un hôte qui reçoit un paquet qui n'est pas pour lui l'ignore
  }

  forward(node, inIf, pkt) {
    if (pkt.ttl <= 1) return this.icmpError(node, inIf, pkt, 'time-exceeded');
    const r = this.lookup(node, pkt.dst);
    if (!r) return this.icmpError(node, inIf, pkt, 'net-unreachable');
    if (!this.firewallAllows(node, pkt)) {
      this.logFrame(node, inIf, { type: 'IPv4', src: inIf.mac, dst: inIf.mac, payload: pkt }, 'drop', t('fw.dropped'));
      return;
    }
    const out = this.natOut(node, inIf, r.iface, { ...pkt, ttl: pkt.ttl - 1 });
    this.resolve(node, r.iface, r.nextHop,
      mac => this.transmit(node, r.iface, { type: 'IPv4', src: r.iface.mac, dst: mac, payload: out }),
      () => this.icmpError(node, inIf, pkt, 'host-unreachable'));
  }

  // ---------- pare-feu (avec suivi des connexions : les réponses à un échange autorisé passent) ----------
  firewallAllows(node, pkt) {
    const fw = node.firewall;
    if (!fw?.enabled) return true;
    const rt = this.runtime(node);
    rt.fwState ||= new Set();
    const [sp, dp] = portsOf(pkt);
    if (rt.fwState.has(`${pkt.proto}|${pkt.src}:${sp}|${pkt.dst}:${dp}`)) return true;
    let action = fw.defaultAction || 'allow';
    for (const r of fw.rules || []) {
      if (r.proto && r.proto !== 'any' && r.proto !== pkt.proto) continue;
      if (!ipMatches(pkt.src, r.src) || !ipMatches(pkt.dst, r.dst)) continue;
      const port = String(r.port ?? '').trim();
      if (port && (pkt.proto === 'ICMP' || Number(port) !== dp)) continue;
      action = r.action; break;
    }
    if (action !== 'allow') return false;
    rt.fwState.add(`${pkt.proto}|${pkt.dst}:${dp}|${pkt.src}:${sp}`);
    return true;
  }

  // ---------- NAT : l'interface marquée « nat » est le côté Internet ; tout ce qui sort par là prend son adresse ----------
  natOut(node, inIf, outIf, pkt) {
    if (!outIf.nat || inIf.nat || !ifaceReady(outIf)) return pkt;
    const p = pkt.payload || {};
    if (pkt.proto === 'ICMP' && p.type !== 'echo-request') return { ...pkt, src: outIf.ip };
    const rt = this.runtime(node);
    rt.nat ||= { out: new Map(), in: new Map(), next: 20000 };
    const inner = pkt.proto === 'ICMP' ? p.id : p.srcPort;
    const k = `${pkt.proto}|${pkt.src}|${inner}`;
    let pub = rt.nat.out.get(k);
    if (pub === undefined) { pub = rt.nat.next++; rt.nat.out.set(k, pub); rt.nat.in.set(`${pkt.proto}|${pub}`, { ip: pkt.src, port: inner }); }
    return { ...pkt, src: outIf.ip, payload: pkt.proto === 'ICMP' ? { ...p, id: pub } : { ...p, srcPort: pub } };
  }
  natIn(node, iface, pkt) {
    if (!iface.nat || pkt.dst !== iface.ip) return null;
    const tbl = this.runtime(node).nat;
    if (!tbl) return null;
    const p = pkt.payload || {};
    if (pkt.proto === 'ICMP') {
      if (p.type === 'echo-reply') { const m = tbl.in.get(`ICMP|${p.id}`); return m ? { ...pkt, dst: m.ip, payload: { ...p, id: m.port } } : null; }
      if (p.orig) {
        const o = p.orig, m = tbl.in.get(`${o.proto}|${o.proto === 'ICMP' ? o.id : o.srcPort}`);
        return m ? { ...pkt, dst: m.ip, payload: { ...p, orig: { ...o, src: m.ip, ...(o.proto === 'ICMP' ? { id: m.port } : { srcPort: m.port }) } } } : null;
      }
      return null;
    }
    const m = tbl.in.get(`${pkt.proto}|${p.dstPort}`);
    return m ? { ...pkt, dst: m.ip, payload: { ...p, dstPort: m.port } } : null;
  }
  /** table NAT lisible (pour l'onglet Tables et pour Claude) */
  natTable(node) {
    const tbl = this.runtime(node).nat;
    if (!tbl) return [];
    const outIf = node.ifaces.find(i => i.nat);
    return [...tbl.in].map(([k, v]) => { const [proto, pub] = k.split('|'); return { proto, inside: `${v.ip}:${v.port}`, outside: `${outIf?.ip || '?'}:${pub}` }; });
  }

  icmpError(node, inIf, pkt, kind) {
    if (pkt.proto === 'ICMP' && !['echo-request', 'echo-reply'].includes(pkt.payload.type)) return; // pas d'erreur sur une erreur
    if (!isValidIp(pkt.src) || pkt.src === '0.0.0.0' || !ifaceReady(inIf)) return;
    const o = pkt.payload || {};
    this.sendIp(node, { src: inIf.ip, dst: pkt.src, proto: 'ICMP', payload: { type: kind, orig: { src: pkt.src, dst: pkt.dst, proto: pkt.proto, id: o.id, seq: o.seq, srcPort: o.srcPort, dstPort: o.dstPort } } });
  }

  deliverLocal(node, iface, pkt) {
    const rt = this.runtime(node);
    if (pkt.proto === 'ICMP') {
      const m = pkt.payload;
      if (m.type === 'echo-request') {
        const src = this.isOwnIp(node, pkt.dst) ? pkt.dst : iface.ip;
        this.sendIp(node, { src, dst: pkt.src, proto: 'ICMP', payload: { type: 'echo-reply', id: m.id, seq: m.seq } });
        return;
      }
      for (const l of [...rt.icmp]) l(pkt);
      return;
    }
    if (pkt.proto === 'UDP') {
      const u = pkt.payload;
      const svc = node.services || {};
      if (u.dstPort === 53 && svc.dns?.enabled) return this.dnsServe(node, pkt);
      if (u.dstPort === 67 && svc.dhcp?.enabled) return this.dhcpServe(node, iface, pkt);
      const l = rt.udp.get(u.dstPort);
      if (l) return l(pkt);
      // port UDP fermé : réponse « port unreachable », limitée aux sondes de traceroute (ports 33434 et plus)
      if (u.dstPort >= 33434 && u.dstPort < 33600 && !this.isBroadcastFor(node, pkt.dst)) this.icmpError(node, iface, pkt, 'port-unreachable');
      return;
    }
    if (pkt.proto === 'TCP') {
      const s = pkt.payload;
      const client = rt.tcpClients.get(s.dstPort);
      if (client) return client(pkt);
      if (s.dstPort === 80 && node.services?.http?.enabled) return this.httpServe(node, pkt);
      if (!s.flags.includes('RST')) this.tcpSend(node, pkt.dst, pkt.src, s.dstPort, s.srcPort, 'RST,ACK', 0, s.seq + 1); // port fermé
    }
  }

  tcpSend(node, src, dst, srcPort, dstPort, flags, seq, ack, data, onFail) {
    const payload = { srcPort, dstPort, flags, seq, ack };
    if (data) payload.data = data;
    return this.sendIp(node, { src, dst, proto: 'TCP', payload }, onFail);
  }

  // ---------- DNS ----------
  dnsServe(node, pkt) {
    const u = pkt.payload, q = u.data || {};
    const name = String(q.qname || '').toLowerCase().replace(/\.$/, '');
    const rec = node.services.dns.records.find(r => r.name.trim().toLowerCase().replace(/\.$/, '') === name);
    this.sendIp(node, { src: pkt.dst, dst: pkt.src, proto: 'UDP', payload: { srcPort: 53, dstPort: u.srcPort, data: { qid: q.qid, qname: q.qname, answer: rec ? rec.ip.trim() : null } } });
  }

  /** Résout un nom (ou renvoie directement une IP). cb(ip, erreur) */
  resolveName(node, name, cb, server = node.dns) {
    name = String(name || '').trim();
    if (isValidIp(name)) return cb(name);
    if (name.toLowerCase() === 'localhost') return cb('127.0.0.1');
    if (!isValidIp(server)) return cb(null, t('e.noDns', { name }), 'noDns');
    const rt = this.runtime(node);
    const port = this.ephemeralPort(node), qid = Math.floor(Math.random() * 65535);
    let done = false;
    const finish = (ip, err, code) => { if (done) return; done = true; rt.udp.delete(port); this.cancel(timer); cb(ip, err, code); };
    const timer = this.schedule(6000, () => finish(null, t('e.dnsTimeout', { ip: server }), 'timeout'));
    rt.udp.set(port, pkt => {
      const d = pkt.payload.data;
      if (d.qid !== qid) return;
      finish(d.answer, d.answer ? null : t('e.dnsNx', { name, ip: server }), d.answer ? null : 'nx');
    });
    this.sendIp(node, { dst: server, proto: 'UDP', payload: { srcPort: port, dstPort: 53, data: { qid, qname: name, qtype: 'A' } } }, err => finish(null, t('e.dnsFail', { err }), 'timeout'));
  }

  // ---------- DHCP ----------
  dhcpServe(node, iface, pkt) {
    const cfg = node.services.dhcp, d = pkt.payload.data || {}, rt = this.runtime(node);
    if (!ifaceReady(iface)) return;
    const reply = (op, ip) => this.sendIp(node, {
      src: iface.ip, dst: '255.255.255.255', proto: 'UDP',
      payload: { srcPort: 67, dstPort: 68, data: { op, xid: d.xid, chaddr: d.chaddr, yiaddr: ip, mask: cfg.mask, gateway: cfg.gateway, dns: cfg.dns, server: iface.ip } },
    });
    if (d.op === 'DISCOVER') {
      const ip = rt.leases.get(d.chaddr) || this.dhcpAlloc(node);
      if (!ip) return;
      rt.leases.set(d.chaddr, ip);
      reply('OFFER', ip);
    } else if (d.op === 'REQUEST' && d.server === iface.ip) {
      const ip = rt.leases.get(d.chaddr);
      if (ip === d.yiaddr) reply('ACK', ip);
    }
  }
  dhcpAlloc(node) {
    const cfg = node.services.dhcp, rt = this.runtime(node);
    const a = ipToInt(cfg.start), b = ipToInt(cfg.end);
    if (a === null || b === null) return null;
    const used = new Set([...rt.leases.values()]);
    for (const n of this.topo.nodes) for (const i of n.ifaces) if (i.ip) used.add(i.ip);
    for (let x = a; x <= b; x++) { const ip = intToIp(x); if (!used.has(ip)) return ip; }
    return null;
  }

  /** Client DHCP : DISCOVER → OFFER → REQUEST → ACK. log(msg) pour la progression, done(ok) */
  dhcpClient(node, log = () => {}, done = () => {}) {
    const iface = node.ifaces[0], rt = this.runtime(node);
    if (!iface) return done(false);
    const xid = Math.floor(Math.random() * 0xffffffff);
    iface.ip = '';
    let finished = false;
    const finish = ok => { if (finished) return; finished = true; rt.udp.delete(68); this.cancel(timer); this.topo.changed(); this.report({ type: 'dhcp', from: node, ok, ip: iface.ip }); done(ok); };
    const timer = this.schedule(8000, () => { log(t('dhcp.none'), { k: 'none' }); finish(false); });
    const bcast = data => this.sendIp(node, { src: '0.0.0.0', dst: '255.255.255.255', proto: 'UDP', payload: { srcPort: 68, dstPort: 67, data: { xid, chaddr: iface.mac, ...data } } });
    rt.udp.set(68, pkt => {
      const d = pkt.payload.data;
      if (d.xid !== xid || d.chaddr !== iface.mac) return;
      if (d.op === 'OFFER') { log(t('dhcp.offer', { server: d.server, ip: d.yiaddr }), { k: 'offer', server: d.server, ip: d.yiaddr }); bcast({ op: 'REQUEST', yiaddr: d.yiaddr, server: d.server }); }
      if (d.op === 'ACK') {
        iface.ip = d.yiaddr; iface.mask = d.mask || iface.mask;
        node.gateway = d.gateway || ''; node.dns = d.dns || '';
        log(t('dhcp.lease', { ip: d.yiaddr, mask: iface.mask, gw: node.gateway || '—', dns: node.dns || '—' }), { k: 'ack', server: d.server, ip: d.yiaddr });
        finish(true);
      }
    });
    log(t('dhcp.discover'), { k: 'discover' });
    bcast({ op: 'DISCOVER' });
  }

  // ---------- HTTP (TCP simplifié) ----------
  httpServe(node, pkt) {
    const s = pkt.payload, rt = this.runtime(node);
    const key = `${pkt.src}:${s.srcPort}`;
    let c = rt.tcpServer.get(key);
    const send = (flags, data) => this.tcpSend(node, pkt.dst, pkt.src, 80, s.srcPort, flags, c.seq, c.ack, data);
    if (s.flags === 'SYN') {
      c = { seq: 5000 + Math.floor(Math.random() * 1000), ack: s.seq + 1 };
      rt.tcpServer.set(key, c);
      send('SYN,ACK'); c.seq++;
      return;
    }
    if (!c) return;
    if (s.data) {
      c.ack = s.seq + s.data.length;
      const path = (s.data.match(/^(?:GET|HEAD)\s+(\S+)/) || [])[1] || '/';
      const ok = ['/', '/index.html'].includes(path);
      const body = ok ? node.services.http.page : `<h1>404</h1><p>${t('http.404', { path, node: node.name })}</p>`;
      const resp = `HTTP/1.1 ${ok ? '200 OK' : '404 Not Found'}\nContent-Type: text/html\nContent-Length: ${body.length}\n\n${s.data.startsWith('HEAD') ? '' : body}`;
      send('PSH,ACK', resp); c.seq += resp.length;
      return;
    }
    if (s.flags.includes('FIN')) { c.ack = s.seq + 1; send('FIN,ACK'); rt.tcpServer.delete(key); }
  }

  /**
   * Navigateur et curl : DNS puis connexion TCP. cb({status, html, head} | {error, code}), log(msg)
   * code d'erreur : dns | refused | noRoute | noArp | timeout ; opts : { port, method }
   */
  httpGet(node, url, cb0, log = () => {}, { port: dstPort = 80, method = 'GET' } = {}) {
    const cb = r => { this.report({ type: 'http', from: node, url: String(url), ok: !r.error && /\b200\b/.test(r.status || ''), status: r.status, error: r.error, code: r.code, ip: r.ip, port: dstPort, method }); cb0(r); };
    const m = String(url).trim().replace(/^https?:\/\//i, '').match(/^([^/:]+)(\/.*)?$/);
    if (!m) return cb({ error: t('http.badUrl') });
    const host = m[1], path = m[2] || '/';
    log(isValidIp(host) ? t('http.connecting', { host }) : t('http.resolving', { host }));
    this.resolveName(node, host, (ip, err) => {
      if (!ip) return cb({ error: err, code: 'dns' });
      const rt = this.runtime(node), port = this.ephemeralPort(node);
      let seq = 1000 + Math.floor(Math.random() * 1000), ack = 0, state = 'syn-sent', done = false;
      const finish = r => { if (done) return; done = true; this.cancel(timer); cb(r); };
      const cleanup = () => rt.tcpClients.delete(port);
      const fail = (e, code = 'refused') => { cleanup(); finish({ error: e, code, ip }); };
      const timer = this.schedule(10000, () => fail(t('http.timeout', { host, ip }), 'timeout'));
      const send = (flags, data) => this.tcpSend(node, null, ip, port, dstPort, flags, seq, ack, data, fail);
      rt.tcpClients.set(port, pkt => {
        const s = pkt.payload;
        if (s.flags.includes('RST')) return fail(t('http.refused', { ip }));
        if (state === 'syn-sent' && s.flags === 'SYN,ACK') {
          ack = s.seq + 1; seq++;
          send('ACK'); state = 'established';
          log(t('http.established'));
          const req = `${method} ${path} HTTP/1.1\nHost: ${host}\n`;
          this.schedule(120, () => { send('PSH,ACK', req); seq += req.length; });
          return;
        }
        if (state === 'established' && s.data) {
          ack = s.seq + s.data.length;
          const [head, ...rest] = s.data.split('\n\n');
          const status = head.split('\n')[0];
          finish({ status, head, html: rest.join('\n\n'), ip });
          state = 'fin-wait';
          this.schedule(120, () => send('FIN,ACK'));
          return;
        }
        if (state === 'fin-wait' && s.flags.includes('FIN')) { ack = s.seq + 1; seq++; send('ACK'); cleanup(); }
      });
      log(t('http.opening', { ip }));
      send('SYN');
    });
  }
}
