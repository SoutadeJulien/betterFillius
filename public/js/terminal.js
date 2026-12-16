// Terminal d'un appareil, façon invite de commandes Windows (messages en anglais, comme sur un vrai PC).
// Commandes : help, cls/clear, hostname, ipconfig [/all|/release|/renew], ping [-n N|-t], tracert/traceroute,
// arp -a / -d, route [print], nslookup, dhcp.
import { TYPES } from './model.js';
import { isValidIp, sameSubnet } from './net.js';

const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
const winMac = mac => String(mac || '').replace(/:/g, '-').toLowerCase();
/** « IPv4 Address. . . . . . . . . . . : » comme ipconfig */
const dots = label => {
  let s = '   ' + label;
  while (s.length < 38) s += s.length % 2 ? '.' : ' ';
  return s + ' : ';
};
const msTxt = v => (v < 1 ? '<1 ms' : `${Math.round(v)} ms`);

const ICMP_EN = {
  'net-unreachable': 'Destination net unreachable.',
  'host-unreachable': 'Destination host unreachable.',
  'port-unreachable': 'Destination port unreachable.',
  'time-exceeded': 'TTL expired in transit.',
};

const HELP = `For more information on a specific command, type the command name.

ARP          Displays and modifies the IP-to-Physical address translation tables.
               arp -a              show the ARP cache
               arp -d              delete all entries
CLS          Clears the screen.
DHCP         Requests an IP address from a DHCP server, step by step
             (same as ipconfig /renew, but shows the DORA exchange).
HOSTNAME     Prints the name of the current host.
IPCONFIG     Displays the IP configuration.
               ipconfig /all       full details (MAC address, DHCP, DNS)
               ipconfig /release   releases the DHCP address
               ipconfig /renew     asks the DHCP server for an address
NSLOOKUP     Queries the DNS server.          nslookup <name>
PING         Tests whether a host answers.    ping [-n count] [-t] <host>
ROUTE        Displays the routing table.      route print
TRACERT      Traces the route to a host.      tracert <host>   (alias: traceroute)

Up / Down arrows recall previous commands. Ctrl+C stops a running command.`;

export class Terminal {
  constructor(app, node) {
    this.app = app; this.node = node;
    this.lines = [];
    this.busy = false;
    this.abort = null;
    this.listeners = new Set();
    // l'historique survit aux allers-retours Conception ↔ Simulation
    app.termHistory ??= new Map();
    if (!app.termHistory.has(node.id)) app.termHistory.set(node.id, []);
    this.history = app.termHistory.get(node.id);
    this.banner();
  }
  banner() {
    this.print('BetterFilius Command Prompt [simulated Windows shell]', 'muted');
    this.print('Type "help" for the list of commands.\n', 'muted');
  }
  /** famille de terminal : « windows » ici, « linux » pour les serveurs (linux.js) */
  get shell() { return 'windows'; }
  get sim() { return this.app.sim; }
  report(ev) { this.app.report?.({ from: this.node, ...ev }); }
  get host() { return TYPES[this.node.type].host; }
  get prompt() { return this.host ? `C:\\Users\\${this.node.name}>` : `${this.node.name}>`; }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  print(text, cls = '') {
    for (const l of String(text).split('\n')) this.lines.push({ text: l, cls });
    if (this.lines.length > 800) this.lines.splice(0, this.lines.length - 800);
    for (const fn of this.listeners) fn();
  }
  clear() { this.lines = []; for (const fn of this.listeners) fn(); }
  done() {
    this.busy = false; this.abort = null;
    if (this.lines.length && this.lines[this.lines.length - 1].text !== '') this.print('');
    for (const fn of this.listeners) fn();
  }
  interrupt() {
    if (!this.abort) return;
    const a = this.abort; this.abort = null;
    a();
    this.print('Control-C\n^C', 'muted');
    this.done();
  }

  run(line) {
    if (this.busy) return;
    line = line.trim();
    this.print(this.prompt + line, 'cmd');
    if (!line) return;
    if (this.history[this.history.length - 1] !== line) this.history.push(line);
    if (this.history.length > 200) this.history.splice(0, this.history.length - 200);
    if (!this.sim) { this.print('The network is not running: switch to Simulation mode to use the terminal.\n', 'err'); return; }
    this.exec(line);
  }
  exec(line) {
    const [raw, ...args] = line.split(/\s+/);
    const cmd = raw.toLowerCase().replace(/\.exe$/, '');
    const fn = COMMANDS[cmd];
    if (!fn) { this.print(`'${raw}' is not recognized as an internal or external command,\noperable program or batch file.\n`, 'err'); return; }
    this.busy = true;
    this.report({ type: 'cmd', cmd, args });
    try { fn.call(this, args); } catch (e) { console.error(e); this.print(`Error: ${e.message}`, 'err'); this.done(); }
  }

  /** résolution de nom ; en cas d'échec, affiche le message Windows donné */
  resolve(target, onOk, failMsg) {
    this.sim.resolveName(this.node, target, (ip, err, code) => {
      if (ip) return onOk(ip);
      this.print(failMsg(code), 'err');
      this.done();
    });
  }
}

function opt(args, names, def) {
  const i = args.findIndex(a => names.includes(a.toLowerCase()));
  if (i >= 0 && args[i + 1]) { const v = Number(args[i + 1]); args.splice(i, 2); return Number.isFinite(v) && v > 0 ? Math.floor(v) : def; }
  return def;
}
function flag(args, names) {
  const i = args.findIndex(a => names.includes(a.toLowerCase()));
  if (i >= 0) { args.splice(i, 1); return true; }
  return false;
}

function ipconfigText(node, all) {
  const host = TYPES[node.type].host;
  const out = ['', 'Windows IP Configuration', ''];
  if (all) out.push(dots('Host Name') + node.name, '');
  node.ifaces.forEach((i, k) => {
    out.push(`Ethernet adapter ${i.name}:`, '');
    if (!i.linkId) {
      out.push(dots('Media State') + 'Media disconnected');
      if (all) out.push(dots('Physical Address') + winMac(i.mac));
      out.push('');
      return;
    }
    out.push(dots('Connection-specific DNS Suffix'));
    if (all) {
      out.push(dots('Physical Address') + winMac(i.mac));
      if (host) out.push(dots('DHCP Enabled') + (node.dhcp ? 'Yes' : 'No'));
    }
    if (i.ip) {
      out.push(dots('IPv4 Address') + i.ip);
      out.push(dots('Subnet Mask') + (i.mask || ''));
    }
    if (host && k === 0) {
      out.push(dots('Default Gateway') + (node.gateway || ''));
      if (all) {
        if (node.dhcp && i.ip && node.dhcpServer) out.push(dots('DHCP Server') + node.dhcpServer);
        out.push(dots('DNS Servers') + (node.dns || ''));
      }
    }
    out.push('');
  });
  return out.join('\n');
}

const COMMANDS = {
  help() { this.print(HELP); this.done(); },
  cls() { this.clear(); this.busy = false; this.abort = null; for (const fn of this.listeners) fn(); },
  clear() { COMMANDS.cls.call(this); },
  hostname() { this.print(this.node.name); this.done(); },

  ipconfig(args) {
    const a = args.map(x => x.toLowerCase());
    const release = a.includes('/release'), renew = a.includes('/renew');
    if (release || renew) {
      if (!this.host) { this.print('The operation failed: this device has no DHCP client.', 'err'); return this.done(); }
      if (!this.node.dhcp) {
        this.print(`\nWindows IP Configuration\n\nThe operation failed as no adapter is in the state permissible for\nthis operation (DHCP is not enabled on ${this.node.ifaces[0].name}).`, 'err');
        return this.done();
      }
    }
    if (release) {
      const i = this.node.ifaces[0];
      i.ip = ''; this.node.gateway = ''; this.node.dns = ''; this.app.topo.changed();
      this.print(ipconfigText(this.node, false));
      return this.done();
    }
    if (renew) return COMMANDS.dhcp.call(this, [], true);
    this.print(ipconfigText(this.node, a.includes('/all')));
    this.done();
  },
  ifconfig(a) { COMMANDS.ipconfig.call(this, a); },

  arp(args) {
    const a = args[0]?.toLowerCase();
    const rt = this.sim.runtime(this.node);
    if (a === '-d' || a === '/d') { rt.arp.clear(); return this.done(); }
    if (a !== '-a' && a !== '/a' && a !== '-g') {
      this.print('\nDisplays and modifies the IP-to-Physical address translation tables used by\naddress resolution protocol (ARP).\n\nARP -a        Displays current ARP entries.\nARP -d        Deletes all entries.');
      return this.done();
    }
    if (!rt.arp.size) { this.print('No ARP Entries Found.'); return this.done(); }
    this.node.ifaces.forEach((i, k) => {
      if (!i.ip || !i.mask) return;
      const rows = [...rt.arp].filter(([ip]) => sameSubnet(ip, i.ip, i.mask));
      if (!rows.length) return;
      this.print(`\nInterface: ${i.ip} --- 0x${(k + 2).toString(16)}`);
      this.print('  ' + pad('Internet Address', 22) + pad('Physical Address', 22) + 'Type');
      for (const [ip, e] of rows) this.print('  ' + pad(ip, 22) + pad(winMac(e.mac), 22) + 'dynamic');
    });
    this.done();
  },

  route(args) {
    const sub = args[0]?.toLowerCase();
    if (sub && sub !== 'print') { this.print('Only "route print" is available in this simulator.', 'err'); return this.done(); }
    const rows = this.sim.routingTable(this.node);
    const line = '='.repeat(72);
    this.print(line + '\nIPv4 Route Table\n' + line + '\nActive Routes:');
    this.print(lpad('Network Destination', 19) + lpad('Netmask', 17) + lpad('Gateway', 18) + lpad('Interface', 17));
    for (const r of rows) this.print(lpad(r.dest, 19) + lpad(r.mask, 17) + lpad(r.gw || 'On-link', 18) + lpad(r.iface.ip || r.iface.name, 17));
    if (!rows.length) this.print('  None');
    this.print(line);
    this.done();
  },

  nslookup(args) {
    const name = args[0];
    if (!name) { this.print('Usage: nslookup <name>   (example: nslookup www.example.com)', 'err'); return this.done(); }
    const dns = this.node.dns;
    const fail = () => { this.report({ type: 'nslookup', name, ip: null, ok: false }); this.done(); };
    if (!isValidIp(dns)) { this.print('*** Default servers are not available', 'err'); return fail(); }
    this.print(`Server:  UnKnown\nAddress:  ${dns}\n`);
    if (isValidIp(name)) { this.print(`*** UnKnown can't find ${name}: Non-existent domain`, 'err'); return fail(); }
    this.sim.resolveName(this.node, name, (ip, err, code) => {
      if (ip) this.print(`Name:    ${name}\nAddress:  ${ip}`, 'ok');
      else if (code === 'nx') this.print(`*** UnKnown can't find ${name}: Non-existent domain`, 'err');
      else this.print('DNS request timed out.\n    timeout was 6 seconds.\n*** Request to UnKnown timed-out', 'err');
      this.report({ type: 'nslookup', name, ip, ok: !!ip });
      this.done();
    });
  },

  dhcp(args, renew = false) {
    if (!this.host) { this.print('This device has no DHCP client.', 'err'); return this.done(); }
    const node = this.node;
    if (!renew) this.print('Requesting an IP address from a DHCP server...');
    this.sim.dhcpClient(node, (msg, info) => {
      if (!info) return;
      if (info.k === 'ack') node.dhcpServer = info.server;
      if (renew) return;
      if (info.k === 'discover') this.print('  DHCPDISCOVER sent      (broadcast to 255.255.255.255)');
      if (info.k === 'offer') { this.print(`  DHCPOFFER   received   from ${info.server}: ${info.ip}`); this.print(`  DHCPREQUEST sent       (broadcast) for ${info.ip}`); }
      if (info.k === 'ack') this.print(`  DHCPACK     received   from ${info.server}`);
    }, ok => {
      if (ok) this.print(ipconfigText(node, false));
      else this.print(`\nAn error occurred while renewing interface ${node.ifaces[0].name} : unable to contact\nyour DHCP server. Request has timed out.`, 'err');
      this.done();
    });
  },

  ping(args) {
    args = [...args];
    const forever = flag(args, ['-t', '/t']);
    const count = forever ? Infinity : opt(args, ['-n', '/n', '-c'], 4);
    const target = args.find(a => !a.startsWith('-') && !a.startsWith('/'));
    if (!target) {
      this.print('\nUsage: ping [-t] [-n count] target_name\n\nOptions:\n    -t             Ping the specified host until stopped (Ctrl+C).\n    -n count       Number of echo requests to send.', 'err');
      return this.done();
    }
    const sim = this.sim, node = this.node, rt = sim.runtime(node);
    const pending = new Map();
    let cancelled = false, listener = () => {}, stats = null;
    this.abort = () => {
      cancelled = true; rt.icmp.delete(listener);
      for (const p of pending.values()) sim.cancel(p.timer);
      pending.clear();
      stats?.();
    };
    this.resolve(target, ip => {
      if (cancelled) return;
      this.print(`\nPinging ${target !== ip ? `${target} [${ip}]` : ip} with 32 bytes of data:`);
      const id = Math.floor(Math.random() * 65535);
      let seq = 0, sent = 0, received = 0, reported = false;
      const rtts = [];
      stats = () => {
        stats = null;
        rt.icmp.delete(listener);
        if (!reported) { reported = true; this.report({ type: 'ping', target: ip, name: target, ok: false }); }
        const lost = sent - received;
        this.print(`\nPing statistics for ${ip}:\n    Packets: Sent = ${sent}, Received = ${received}, Lost = ${lost} (${sent ? Math.round(lost / sent * 100) : 0}% loss),`);
        if (rtts.length) this.print(`Approximate round trip times in milli-seconds:\n    Minimum = ${Math.round(Math.min(...rtts))}ms, Maximum = ${Math.round(Math.max(...rtts))}ms, Average = ${Math.round(rtts.reduce((a, b) => a + b, 0) / rtts.length)}ms`);
      };
      const check = () => { if (sent < count || pending.size) return; stats?.(); this.done(); };
      // countsAsReply : comme le vrai Windows, « Destination host unreachable » compte dans « Received »
      const settle = (s, text, cls, countsAsReply) => {
        const p = pending.get(s);
        if (!p || cancelled) return;
        sim.cancel(p.timer); pending.delete(s);
        if (countsAsReply) received++;
        this.print(text, cls); check();
      };
      listener = pkt => {
        const m = pkt.payload;
        if (m.type === 'echo-reply' && m.id === id && pending.has(m.seq)) {
          const rtt = sim.time - pending.get(m.seq).t;
          rtts.push(rtt);
          if (!reported) { reported = true; this.report({ type: 'ping', target: ip, name: target, ok: true, ttl: pkt.ttl }); }
          settle(m.seq, `Reply from ${pkt.src}: bytes=32 time${rtt < 1 ? '<1ms' : '=' + Math.round(rtt) + 'ms'} TTL=${pkt.ttl}`, 'ok', true);
        } else if (m.orig && m.orig.id === id && pending.has(m.orig.seq)) {
          settle(m.orig.seq, `Reply from ${pkt.src}: ${ICMP_EN[m.type] || m.type}`, 'err', true);
        }
      };
      rt.icmp.add(listener);
      const ownIp = node.ifaces.find(i => i.ip)?.ip || '0.0.0.0';
      const sendOne = () => {
        if (cancelled) return;
        const s = ++seq; sent++;
        pending.set(s, { t: sim.time, timer: sim.schedule(12000, () => settle(s, 'Request timed out.', 'err', false)) });
        sim.sendIp(node, { dst: ip, proto: 'ICMP', payload: { type: 'echo-request', id, seq: s } }, (e, code) => {
          if (code === 'noArp') settle(s, `Reply from ${ownIp}: Destination host unreachable.`, 'err', true);
          else settle(s, 'PING: transmit failed. General failure.', 'err', false);
        });
        if (seq < count) sim.schedule(1000, sendOne);
      };
      sendOne();
    }, () => `Ping request could not find host ${target}. Please check the name and try again.`);
  },

  tracert(args) {
    const target = args.find(a => !a.startsWith('-') && !a.startsWith('/'));
    if (!target) { this.print('\nUsage: tracert target_name', 'err'); return this.done(); }
    const sim = this.sim, node = this.node, rt = sim.runtime(node);
    const MAX = 30, PROBES = 3;
    let cancelled = false, listener = () => {}, hop = null;
    this.abort = () => { cancelled = true; rt.icmp.delete(listener); if (hop) hop.probes.forEach(p => sim.cancel(p.timer)); hop = null; };
    this.resolve(target, ip => {
      if (cancelled) return;
      this.print(`\nTracing route to ${target !== ip ? `${target} [${ip}]` : ip}\nover a maximum of ${MAX} hops:\n`);
      const id = Math.floor(Math.random() * 65535);
      let ttl = 0;
      const end = (msg, ok) => {
        rt.icmp.delete(listener);
        if (ok) this.report({ type: 'traceroute', target: ip, ok: true, hops: ttl });
        this.print(msg ?? '\nTrace complete.');
        this.done();
      };
      const finishHop = () => {
        const h = hop; hop = null;
        const cols = h.probes.map(p => (p.rtt == null ? '*' : msTxt(p.rtt)).padStart(8) + ' ').join('');
        const src = h.probes.find(p => p.src)?.src;
        const kind = h.probes.find(p => p.kind)?.kind;
        if (!src) { this.print(`${lpad(ttl, 3)} ${cols} Request timed out.`, 'err'); return ttl >= MAX ? end() : next(); }
        if (kind === 'echo-reply') { this.print(`${lpad(ttl, 3)} ${cols} ${src}`, 'ok'); return end(undefined, true); }
        if (kind === 'time-exceeded') { this.print(`${lpad(ttl, 3)} ${cols} ${src}`); return ttl >= MAX ? end() : next(); }
        this.print(`${lpad(ttl, 3)}  ${src}  reports: ${ICMP_EN[kind] || kind}`, 'err');
        end();
      };
      const settle = (p, rtt, src, kind) => {
        if (cancelled || !hop || !hop.probes.includes(p) || p.settled) return;
        p.settled = true; sim.cancel(p.timer);
        Object.assign(p, { rtt, src, kind });
        if (hop.probes.every(q => q.settled)) finishHop();
      };
      listener = pkt => {
        if (!hop) return;
        const m = pkt.payload;
        const s = m.type === 'echo-reply' ? (m.id === id ? m.seq : null) : (m.orig?.id === id ? m.orig.seq : null);
        const p = hop.probes.find(q => q.seq === s);
        if (p) settle(p, sim.time - p.t, pkt.src, m.type);
      };
      rt.icmp.add(listener);
      const next = () => {
        if (cancelled) return;
        ttl++;
        const h = hop = { probes: [] };
        for (let k = 0; k < PROBES; k++) {
          const p = { seq: ttl * 10 + k, t: sim.time };
          p.timer = sim.schedule(12000, () => settle(p, null, null, null));
          h.probes.push(p);
        }
        for (const p of h.probes) {
          sim.sendIp(node, { dst: ip, proto: 'ICMP', ttl, payload: { type: 'echo-request', id, seq: p.seq } }, (e, code) => {
            if (hop !== h) return;
            h.probes.forEach(q => sim.cancel(q.timer)); hop = null;
            end(code === 'noArp'
              ? `${lpad(ttl, 3)}  ${node.ifaces.find(i => i.ip)?.ip || ''}  reports: Destination host unreachable.\n\nTrace complete.`
              : 'Unable to contact IP driver. General failure.');
          });
        }
      };
      next();
    }, () => `Unable to resolve target system name ${target}.`);
  },
  traceroute(a) { COMMANDS.tracert.call(this, a); },
};
