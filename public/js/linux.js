// Terminal Linux des serveurs (référence : Debian 13 — iproute2, iputils, curl 8.14, BIND 9.20, systemd).
// Commandes : ip addr/route/neigh/link, ping, traceroute, ss, dig, nslookup, curl, systemctl,
// cat et écriture de /etc/resolv.conf, hostname, clear, help, dhcp (propre au simulateur).
import { Terminal } from './terminal.js';
import { isValidIp, isValidMask, ipToInt, intToIp, prefixOf, networkOf, broadcastOf, sameSubnet } from './net.js';

const USER = 'admin';
const maskOf = len => intToIp(len === 0 ? 0 : (0xFFFFFFFF << (32 - len)) >>> 0);
const ready = i => isValidIp(i.ip) && isValidMask(i.mask);

/** services du simulateur → unités systemd et programmes qui écoutent */
const UNITS = {
  nginx: { svc: 'http', desc: 'nginx.service - A high performance web server and a reverse proxy server', pid: 812 },
  named: { svc: 'dns', desc: 'named.service - BIND Domain Name Server', pid: 745 },
  'kea-dhcp4-server': { svc: 'dhcp', desc: 'kea-dhcp4-server.service - Kea IPv4 DHCP daemon', pid: 768 },
};
const unitName = s => { const u = String(s || '').replace(/\.service$/, ''); return { bind9: 'named' }[u] || u; };

/** réflexes Windows ou anciens outils → équivalent à proposer */
const HINTS = {
  ipconfig: 'ip addr', ifconfig: 'ip addr', tracert: 'traceroute', route: 'ip route', arp: 'ip neigh',
  netstat: 'ss -tuln', cls: 'clear', dir: 'ls (not available in this simulator)',
};

const ICMP_PING = {
  'net-unreachable': 'Destination Net Unreachable', 'host-unreachable': 'Destination Host Unreachable',
  'port-unreachable': 'Destination Port Unreachable', 'time-exceeded': 'Time to live exceeded',
};
const ICMP_TRACE = { 'net-unreachable': ' !N', 'host-unreachable': ' !H' };

const HELP = `Network commands of this simulated Debian server ("sudo" = run as administrator):

  ip addr                                  addresses of the interfaces (short: ip a)
  sudo ip addr add 192.168.1.5/24 dev eth0      add an address
  sudo ip addr del 192.168.1.5/24 dev eth0      remove an address
  ip route                                 routing table (short: ip r)
  sudo ip route add default via 192.168.1.1     add the default gateway
  sudo ip route del default                     remove it
  ip neigh                                 neighbour table, i.e. ARP (short: ip n)
  ping -c 4 <host>                         4 pings (without -c: endless, Ctrl+C to stop)
  traceroute <host>                        routers along the path
  ss -tln / ss -uln                        listening TCP / UDP ports (sudo ss -tlnp: programs)
  dig <name> [@server] [+short]            detailed DNS query
  nslookup <name>                          simple DNS query
  curl [-I] [-v] <url>                     HTTP request without a browser
  systemctl status|start|stop <service>    services: nginx (web), named (DNS), kea-dhcp4-server
  cat /etc/resolv.conf                     DNS server in use
  echo "nameserver 192.168.1.2" | sudo tee /etc/resolv.conf     change it
  dhcp                                     (simulator only) ask a DHCP server for an address
  hostname, history, clear, help

Up / Down arrows recall previous commands. Ctrl+C stops a running command.`;

export class LinuxTerminal extends Terminal {
  get shell() { return 'linux'; }
  get prompt() { return `${USER}@${this.node.name}:~$ `; }
  get iface() { return this.node.ifaces[0]; }
  banner() {
    this.print('Debian GNU/Linux 13 [simulated Linux shell]', 'muted');
    this.print('Type "help" for the list of commands.\n', 'muted');
  }
  // sous Linux, l'invite revient tout de suite : pas de ligne vide ajoutée
  done() { this.busy = false; this.abort = null; for (const fn of this.listeners) fn(); }
  interrupt() {
    if (!this.abort) return;
    const a = this.abort; this.abort = null;
    this.print('^C');
    a();
    this.done();
  }
  end(text, cls = 'err') { if (text) this.print(text, cls); this.done(); }

  exec(line) {
    this.busy = true;
    // seule écriture de fichier possible : echo "nameserver X" | sudo tee /etc/resolv.conf
    const tee = line.match(/^echo\s+(["']?)(.*?)\1\s*\|\s*(sudo\s+)?tee\s+\/etc\/resolv\.conf$/);
    if (tee) return this.writeResolv(tee[2].trim(), !!tee[3]);
    if (/^(sudo\s+)?echo\b.*>\s*\/etc\/resolv\.conf$/.test(line)) return this.end('-bash: /etc/resolv.conf: Permission denied\n(tip: the redirection is done without sudo; use: echo "nameserver ..." | sudo tee /etc/resolv.conf)');
    if (/[|><;&]/.test(line)) return this.end('(simulator) pipes, redirections and command lists are not available here.');
    let words = line.split(/\s+/), root = false;
    if (words[0] === 'sudo') { root = true; words = words.slice(1); if (!words.length) return this.end('usage: sudo command'); }
    const [cmd, ...args] = words;
    const fn = Object.hasOwn(COMMANDS, cmd) && COMMANDS[cmd];
    if (!fn) {
      this.print(root ? `sudo: ${cmd}: command not found` : `-bash: ${cmd}: command not found`, 'err');
      const hint = Object.hasOwn(HINTS, cmd.toLowerCase()) && HINTS[cmd.toLowerCase()];
      if (hint) this.print(`(this server runs Linux; try: ${hint})`, 'muted');
      return this.done();
    }
    this.root = root;
    this.report({ type: 'cmd', cmd, args, root });
    try { fn.call(this, args); } catch (e) { console.error(e); this.end(`Error: ${e.message}`); }
  }

  writeResolv(text, root) {
    if (!root) return this.end('tee: /etc/resolv.conf: Permission denied');
    const m = text.match(/^nameserver\s+(\S+)$/);
    this.node.dns = m && isValidIp(m[1]) ? m[1] : '';
    this.app.topo.changed();
    this.report({ type: 'net', what: 'dns', ok: !!this.node.dns });
    this.print(text);
    if (!this.node.dns) this.print('(simulator) no valid "nameserver <address>" line: names can no longer be resolved.', 'muted');
    this.done();
  }
  /** réseau modifié en ligne de commande */
  changed(what) { this.app.topo.changed(); this.report({ type: 'net', what, ok: true }); this.done(); }
}

export const createTerminal = (app, node) => (node.type === 'server' ? new LinuxTerminal(app, node) : new Terminal(app, node));

// ---------- ip ----------
const isCmd = (word, full, min = 1) => word !== undefined && word.length >= min && full.startsWith(word);
const IP_USAGE = 'Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n       (here OBJECT := { address | route | neigh | link })';

/** lit « ADRESSE/préfixe » ; sans préfixe, Linux prend /32 (la machine seule) */
function parsePrefix(s) {
  const [ip, len] = String(s ?? '').split('/');
  const n = len === undefined ? 32 : /^\d+$/.test(len) ? Number(len) : -1;
  return isValidIp(ip) && n >= 0 && n <= 32 ? { ip: intToIp(ipToInt(ip)), len: n } : null;
}
const after = (args, ...words) => { const i = args.findIndex(a => words.includes(a)); return i >= 0 ? args[i + 1] : undefined; };

function ipAddr(term, args, brief) {
  const { node, iface } = term;
  const sub = args[0];
  const EPERM = 'RTNETLINK answers: Operation not permitted';
  if (!sub || isCmd(sub, 'show') || isCmd(sub, 'list')) {
    const dev = after(args, 'dev') || (args[1] && args[1] !== 'dev' ? args[1] : sub && !isCmd(sub, 'show') && !isCmd(sub, 'list') ? sub : undefined);
    if (dev && dev !== 'lo' && !node.ifaces.some(i => i.name === dev)) return term.end(`Device "${dev}" does not exist.`);
    const out = [];
    const up = i => (i.linkId ? 'UP' : 'DOWN');
    if (brief) {
      if (!dev || dev === 'lo') out.push('lo               UNKNOWN        127.0.0.1/8');
      for (const i of node.ifaces) if (!dev || dev === i.name) out.push(`${i.name.padEnd(16)} ${up(i).padEnd(14)} ${ready(i) ? `${i.ip}/${prefixOf(i.mask)}` : ''}`);
    } else {
      if (!dev || dev === 'lo') out.push('1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000', '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00', '    inet 127.0.0.1/8 scope host lo', '       valid_lft forever preferred_lft forever');
      node.ifaces.forEach((i, k) => {
        if (dev && dev !== i.name) return;
        out.push(`${k + 2}: ${i.name}: <${i.linkId ? 'BROADCAST,MULTICAST,UP,LOWER_UP' : 'NO-CARRIER,BROADCAST,MULTICAST,UP'}> mtu 1500 qdisc fq_codel state ${up(i)} group default qlen 1000`, `    link/ether ${i.mac} brd ff:ff:ff:ff:ff:ff`);
        if (ready(i)) {
          const len = prefixOf(i.mask);
          out.push(`    inet ${i.ip}/${len}${len < 31 ? ` brd ${broadcastOf(i.ip, i.mask)}` : ''} scope global ${node.dhcp ? 'dynamic ' : ''}${i.name}`, '       valid_lft forever preferred_lft forever');
        }
      });
    }
    return term.end(out.join('\n'), '');
  }
  const isAdd = isCmd(sub, 'add'), isDel = isCmd(sub, 'delete'), isFlush = isCmd(sub, 'flush');
  if (!isAdd && !isDel && !isFlush) return term.end(`Command "${sub}" is unknown, try "ip address help".`);
  const dev = after(args, 'dev') || (isFlush ? args[1] : undefined);
  const dropAll = () => { iface.ip = ''; node.gateway = ''; node.routes = []; }; // plus d'adresse : le noyau retire aussi les routes de l'interface
  if (isFlush) {
    if (!dev) return term.end('Flush requires arguments.');
    if (dev !== iface.name) return term.end(`Device "${dev}" does not exist.`);
    if (!term.root) return term.end(EPERM);
    dropAll();
    return term.changed('addr-del');
  }
  const spec = args[1] === 'dev' ? args[3] : args[1];
  const p = parsePrefix(spec);
  if (!p) return term.end(`Error: any valid prefix is expected rather than "${spec ?? ''}".`);
  if (!dev) return term.end('Not enough information: "dev" argument is required.');
  if (dev !== iface.name) return term.end(`Cannot find device "${dev}"`);
  if (!term.root) return term.end(EPERM);
  const same = ready(iface) && iface.ip === p.ip && prefixOf(iface.mask) === p.len;
  if (isDel) {
    if (!same) return term.end('Error: ipv4: Address not found.');
    dropAll();
    return term.changed('addr-del');
  }
  if (same) return term.end('Error: ipv4: Address already assigned.');
  if (ready(iface)) return term.end(`(simulator) a real Linux accepts several addresses on one interface; here, only one.\nRemove the current one first: sudo ip addr del ${iface.ip}/${prefixOf(iface.mask)} dev ${iface.name}`);
  iface.ip = p.ip; iface.mask = maskOf(p.len); node.dhcp = false;
  term.sim.runtime(node).arp.clear();
  if (p.len === 32) term.print('(simulator) no /prefix given: Linux assumes /32, the machine is alone in its network.', 'muted');
  return term.changed('addr-add');
}

const routeLine = (r, node) => {
  const dest = r.mask === '0.0.0.0' ? 'default' : `${r.dest}/${prefixOf(r.mask)}`;
  if (r.gw) return `${dest} via ${r.gw} dev ${r.iface.name}${r.kind === 'default' && node.dhcp ? ` proto dhcp src ${r.iface.ip}` : ''}`;
  return `${dest} dev ${r.iface.name} proto kernel scope link src ${r.iface.ip}`;
};

function ipRoute(term, args) {
  const { node, sim } = term;
  const sub = args[0];
  if (!sub || isCmd(sub, 'show') || isCmd(sub, 'list')) {
    // Linux n'affiche pas la route d'une adresse en /32 : c'est la machine elle-même
    const rows = sim.routingTable(node).filter(r => r.gw || r.mask !== '255.255.255.255').sort((a, b) => prefixOf(a.mask) - prefixOf(b.mask));
    return term.end(rows.map(r => routeLine(r, node)).join('\n'), '');
  }
  if (isCmd(sub, 'get')) {
    const dst = args[1];
    if (!isValidIp(dst)) return term.end(`Error: any valid prefix is expected rather than "${dst ?? ''}".`);
    if (sim.isOwnIp(node, dst)) return term.end(`local ${dst} dev lo src ${dst} uid 1000\n    cache <local>`, '');
    const r = sim.lookup(node, dst);
    if (!r) return term.end('RTNETLINK answers: Network is unreachable');
    return term.end(`${dst}${r.route.gw ? ` via ${r.route.gw}` : ''} dev ${r.iface.name} src ${r.iface.ip} uid 1000\n    cache`, '');
  }
  const isAdd = isCmd(sub, 'add'), isDel = isCmd(sub, 'delete'), isRep = isCmd(sub, 'replace', 2);
  if (!isAdd && !isDel && !isRep) return term.end(`Command "${sub}" is unknown, try "ip route help".`);
  const dst = args[1], via = after(args, 'via'), dev = after(args, 'dev');
  const def = dst === 'default' || dst === '0.0.0.0/0';
  const p = def ? { ip: '0.0.0.0', len: 0 } : parsePrefix(dst);
  if (!p) return term.end(`Error: any valid prefix is expected rather than "${dst ?? ''}".`);
  if (via !== undefined && !isValidIp(via)) return term.end(`Error: inet address is expected rather than "${via}".`);
  if (dev && !node.ifaces.some(i => i.name === dev)) return term.end(`Cannot find device "${dev}"`);
  if (!term.root) return term.end('RTNETLINK answers: Operation not permitted');
  const mask = maskOf(p.len);
  if (!def && networkOf(p.ip, mask) !== p.ip) return term.end('Error: Invalid prefix for given prefix length.');
  const same = r => r.dest === p.ip && r.mask === mask && (!via || r.gw === via);
  node.routes ||= [];
  const exists = def ? sim.routingTable(node).some(r => r.mask === '0.0.0.0') : node.routes.some(r => r.dest === p.ip && r.mask === mask);
  const remove = () => {
    if (def) { node.gateway = ''; node.routes = node.routes.filter(r => r.mask !== '0.0.0.0'); } else node.routes = node.routes.filter(r => !same(r));
  };
  if (isDel) {
    const found = def ? exists && (!via || node.gateway === via) : node.routes.some(same);
    if (!found) return term.end('RTNETLINK answers: No such process');
    remove();
    return term.changed('route-del');
  }
  if (!via) return term.end('(simulator) give the gateway: ip route add <network> via <gateway>');
  if (isAdd && exists) return term.end('RTNETLINK answers: File exists');
  if (!node.ifaces.some(i => ready(i) && sameSubnet(via, i.ip, i.mask) && via !== i.ip)) return term.end('Error: Nexthop has invalid gateway.');
  if (isRep) node.routes = node.routes.filter(r => !(r.dest === p.ip && r.mask === mask));
  if (def) node.gateway = via; else node.routes.push({ dest: p.ip, mask, gw: via });
  return term.changed('route-add');
}

function ipNeigh(term, args) {
  const { node, sim } = term, rt = sim.runtime(node);
  if (isCmd(args[0], 'flush')) {
    if (!term.root) return term.end('RTNETLINK answers: Operation not permitted');
    rt.arp.clear();
    return term.done();
  }
  const out = [...rt.arp].map(([ip, e]) => {
    const i = node.ifaces.find(x => ready(x) && sameSubnet(ip, x.ip, x.mask)) || node.ifaces[0];
    return `${ip} dev ${i.name} lladdr ${e.mac} ${sim.time - e.t < 30000 ? 'REACHABLE' : 'STALE'}`;
  });
  for (const ip of rt.pending.keys()) out.push(`${ip} dev ${node.ifaces[0].name} INCOMPLETE`);
  term.end(out.join('\n'), '');
}

function ipLink(term, args) {
  if (isCmd(args[0], 'set', 3)) return term.end('(simulator) interfaces are always up here; unplug the cable in Design mode to cut the link.', 'muted');
  const out = ['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000', '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00'];
  term.node.ifaces.forEach((i, k) => out.push(`${k + 2}: ${i.name}: <${i.linkId ? 'BROADCAST,MULTICAST,UP,LOWER_UP' : 'NO-CARRIER,BROADCAST,MULTICAST,UP'}> mtu 1500 qdisc fq_codel state ${i.linkId ? 'UP' : 'DOWN'} mode DEFAULT group default qlen 1000`, `    link/ether ${i.mac} brd ff:ff:ff:ff:ff:ff`));
  term.end(out.join('\n'), '');
}

// ---------- ss ----------
const PORT_NAMES = { 80: 'http', 53: 'domain', 67: 'bootps' };
function sockets(term) {
  const { node } = term, s = node.services, ip = term.iface.ip, rows = [];
  if (s.dns?.enabled) for (const a of [ip, '127.0.0.1'].filter(Boolean)) rows.push({ proto: 'udp', state: 'UNCONN', sq: 0, addr: a, port: 53, peer: '0.0.0.0:*', prog: 'named', pid: UNITS.named.pid, fd: 25 });
  if (s.dhcp?.enabled) rows.push({ proto: 'udp', state: 'UNCONN', sq: 0, addr: ip || '0.0.0.0', port: 67, peer: '0.0.0.0:*', prog: 'kea-dhcp4', pid: UNITS['kea-dhcp4-server'].pid, fd: 14 });
  if (s.http?.enabled) rows.push({ proto: 'tcp', state: 'LISTEN', sq: 511, addr: '0.0.0.0', port: 80, peer: '0.0.0.0:*', prog: 'nginx', pid: UNITS.nginx.pid, fd: 6 });
  for (const peer of term.sim.runtime(node).tcpServer.keys()) rows.push({ proto: 'tcp', state: 'ESTAB', sq: 0, addr: ip, port: 80, peer, prog: 'nginx', pid: UNITS.nginx.pid, fd: 9 });
  return rows;
}

// ---------- HTTP ----------
function curl(term, args) {
  let head = false, verbose = false, url = null;
  for (let k = 0; k < args.length; k++) {
    const a = args[k];
    if (a === '--head') head = true;
    else if (a === '--verbose') verbose = true;
    else if (/^-[IvsS]+$/.test(a)) { head ||= a.includes('I'); verbose ||= a.includes('v'); }
    else if (a.startsWith('-')) return term.end(`(simulator) option ${a} is not available here: use -I (headers only) or -v (details).`);
    else url ??= a.replace(/^(["'])(.*)\1$/, '$2');
  }
  if (!url) return term.end("curl: try 'curl --help' or 'curl --manual' for more information");
  const m = url.match(/^(?:(https?):\/\/)?([^/:]+)(?::(\d+))?(\/.*)?$/i);
  if (!m) return term.end('curl: (3) URL rejected: Malformed input to a URL function');
  const port = m[3] ? Number(m[3]) : m[1]?.toLowerCase() === 'https' ? 443 : 80, host = m[2], path = m[4] || '/';
  const t0 = term.sim.time;
  let cancelled = false;
  term.abort = () => { cancelled = true; };
  term.sim.httpGet(term.node, host + path, r => {
    if (cancelled) return;
    const took = Math.round(term.sim.time - t0);
    if (r.error) {
      if (r.code === 'dns') return term.end(`curl: (6) Could not resolve host: ${host}`);
      if (verbose) term.print(`* Trying ${r.ip}:${port}...`, 'muted');
      return term.end(`curl: (${r.code === 'timeout' ? 28 : 7}) Failed to connect to ${host} port ${port} after ${took} ms: Could not connect to server`);
    }
    if (verbose) {
      term.print(`* Trying ${r.ip}:${port}...\n* Connected to ${host} (${r.ip}) port ${port}`, 'muted');
      term.print(`> ${head ? 'HEAD' : 'GET'} ${path} HTTP/1.1\n> Host: ${host}${port === 80 ? '' : ':' + port}\n> User-Agent: curl/8.14.1\n> Accept: */*\n>`);
      term.print(r.head.split('\n').map(l => '< ' + l).join('\n') + '\n<');
    } else if (head) term.print(r.head + '\n');
    if (!head) term.print(r.html);
    term.done();
  }, () => {}, { port, method: head ? 'HEAD' : 'GET' });
}

// ---------- DNS ----------
function dig(term, args) {
  let name = null, server = term.node.dns, short = false;
  for (const a of args) {
    if (a.startsWith('@')) server = a.slice(1);
    else if (a === '+short') short = true;
    else if (a.startsWith('-') || a.startsWith('+')) return term.end(`(simulator) option ${a} is not available here.`);
    else if (/^(a|in)$/i.test(a)) continue;
    else if (/^(aaaa|mx|ns|txt|cname|soa|ptr|any)$/i.test(a)) return term.end(`(simulator) this DNS server only holds A records, not ${a.toUpperCase()}.`);
    else name ??= a;
  }
  if (!name) return term.end('(simulator) usage: dig <name> [@server] [+short]');
  const q = name.replace(/\.$/, '');
  const banner = `\n; <<>> DiG 9.20.30-1~deb13u1-Debian <<>> ${args.join(' ')}\n;; global options: +cmd`;
  const t0 = term.sim.time;
  let cancelled = false;
  term.abort = () => { cancelled = true; };
  const report = (ip, code) => term.report({ type: 'nslookup', tool: 'dig', name: q, ip, ok: !!ip, code, server });
  // sans serveur configuré, dig interroge la machine locale
  const target = isValidIp(server) ? server : '127.0.0.1';
  const fail = why => {
    if (!short) term.print(`\n; <<>> DiG 9.20.30-1~deb13u1-Debian <<>> ${args.join(' ')}\n;; global options: +cmd`);
    term.print(Array(3).fill(`;; communications error to ${target}#53: ${why}`).join('\n') + '\n;; no servers could be reached', 'err');
    report(null, 'timeout');
    term.done();
  };
  if (term.sim.isOwnIp(term.node, target) && !term.node.services.dns?.enabled) return fail('connection refused');
  if (isValidIp(q)) return term.end('(simulator) dig expects a name here, not an IP address.');
  term.sim.resolveName(term.node, q, (ip, err, code) => {
    if (cancelled) return;
    if (!ip && code !== 'nx') return fail('timed out');
    report(ip, code);
    if (short) return ip ? term.end(ip, 'ok') : term.done();
    const size = 12 + q.length + 2 + 4 + 11 + (ip ? 16 : 0);
    term.print(`${banner}
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: ${ip ? 'NOERROR' : 'NXDOMAIN'}, id: ${Math.floor(Math.random() * 65535)}
;; flags: qr aa rd; QUERY: 1, ANSWER: ${ip ? 1 : 0}, AUTHORITY: 0, ADDITIONAL: 1
;; WARNING: recursion requested but not available

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;${(q + '.').padEnd(30)} IN      A
`);
    if (ip) { term.print(';; ANSWER SECTION:'); term.print(`${(q + '.').padEnd(23)} 3600    IN      A       ${ip}\n`, 'ok'); }
    term.print(`;; Query time: ${Math.round(term.sim.time - t0)} msec\n;; SERVER: ${target}#53(${target}) (UDP)\n;; WHEN: ${new Date().toString().slice(0, 24)}\n;; MSG SIZE  rcvd: ${size}\n`);
    term.done();
  }, target);
}

// ---------- commandes ----------
const COMMANDS = {
  help() { this.end(HELP, ''); },
  clear() { this.clear(); this.done(); },
  hostname() { this.end(this.node.name, ''); },
  whoami() { this.end(this.root ? 'root' : USER, ''); },
  history() { this.end(this.history.map((l, k) => `${String(k + 1).padStart(5)}  ${l}`).join('\n'), ''); },

  ip(args) {
    let brief = false;
    while (args[0]?.startsWith('-')) {
      const o = args.shift();
      if (/^-br(ief)?$/.test(o)) brief = true;
      else if (o !== '-4' && o !== '-c') return this.end(`Option "${o}" is unknown, try "ip -help".`);
    }
    const [obj, ...rest] = args;
    if (isCmd(obj, 'address')) return ipAddr(this, rest, brief);
    if (isCmd(obj, 'route')) return ipRoute(this, rest);
    if (isCmd(obj, 'neighbour') || isCmd(obj, 'neighbor')) return ipNeigh(this, rest);
    if (isCmd(obj, 'link')) return ipLink(this, rest);
    this.end(obj && obj !== 'help' ? `Object "${obj}" is unknown, try "ip help".` : IP_USAGE);
  },

  ss(args) {
    const o = args.filter(a => /^-[a-z]+$/.test(a)).join('');
    const f = { t: o.includes('t'), u: o.includes('u'), l: o.includes('l'), a: o.includes('a'), n: o.includes('n'), p: o.includes('p') };
    if (args.some(a => !/^-[tulanp]+$/.test(a))) return this.end('(simulator) options available: -t (TCP) -u (UDP) -l (listening) -a (all) -n (numbers) -p (programs)');
    const both = f.t === f.u;
    const rows = sockets(this).filter(r => (both || (r.proto === 'tcp') === f.t) && (f.a || (f.l ? r.state !== 'ESTAB' : r.state === 'ESTAB')));
    const port = p => (f.n ? p : PORT_NAMES[p] || p);
    const line = (net, st, rq, sq, local, peer, prog) => `${both ? net.padEnd(7) : ''}${st.padEnd(9)}${String(rq).padEnd(8)}${String(sq).padEnd(8)}${local.padStart(22)}${peer.padStart(22)}  ${prog}`.trimEnd();
    this.print(line('Netid', 'State', 'Recv-Q', 'Send-Q', 'Local Address:Port', 'Peer Address:Port', f.p ? 'Process' : ''));
    for (const r of rows) this.print(line(r.proto, r.state, 0, r.sq, `${r.addr}:${port(r.port)}`, r.peer, f.p && this.root ? `users:(("${r.prog}",pid=${r.pid},fd=${r.fd}))` : ''));
    this.done();
  },

  systemctl(args) {
    const [verb, arg] = args.filter(a => !a.startsWith('-'));
    const name = unitName(arg), unit = Object.hasOwn(UNITS, name) && UNITS[name];
    if (!['status', 'start', 'stop', 'restart', 'is-active', 'enable', 'disable'].includes(verb)) return this.end('(simulator) usage: systemctl status|start|stop|restart|is-active <service>\nservices: nginx, named, kea-dhcp4-server');
    if (!arg) return this.end('Too few arguments.');
    const svc = unit && this.node.services[unit.svc];
    if (verb === 'is-active') return this.end(svc?.enabled ? 'active' : 'inactive', '');
    if (verb === 'status') {
      if (!unit) return this.end(`Unit ${name}.service could not be found.`);
      const on = svc.enabled;
      this.print(`${on ? '●' : '○'} ${unit.desc}`, on ? 'ok' : '');
      this.print(`     Loaded: loaded (/usr/lib/systemd/system/${name}.service; ${on ? 'enabled' : 'disabled'}; preset: enabled)`);
      this.print(`     Active: ${on ? 'active (running)' : 'inactive (dead)'}`, on ? 'ok' : '');
      if (on) this.print(`   Main PID: ${unit.pid} (${name === 'kea-dhcp4-server' ? 'kea-dhcp4' : name})`);
      return this.done();
    }
    if (!unit) return this.end(`Failed to ${verb} ${name}.service: Unit ${name}.service not found.`);
    if (!this.root) return this.end(`Failed to ${verb} ${name}.service: Interactive authentication required.\nSee system logs and 'systemctl status ${name}.service' for details.`);
    if (verb === 'enable' || verb === 'disable') return this.end('(simulator) nothing to do: these machines never reboot.', 'muted');
    svc.enabled = verb !== 'stop';
    this.app.topo.changed();
    this.report({ type: 'service', unit: name, on: svc.enabled });
    this.done(); // comme le vrai systemctl : silence = réussite
  },

  cat(args) {
    if (args[0] !== '/etc/resolv.conf') return this.end(args[0] ? `cat: ${args[0]}: No such file or directory\n(simulator) only /etc/resolv.conf exists here.` : '(simulator) usage: cat /etc/resolv.conf');
    this.end(this.node.dns ? `nameserver ${this.node.dns}` : '', '');
  },
  echo(args) { this.end(args.join(' ').replace(/^(["'])(.*)\1$/, '$2'), ''); },

  nslookup(args) {
    const name = args[0], server = args[1] || this.node.dns;
    if (!name) return this.end('(simulator) usage: nslookup <name> [server]');
    const dns = isValidIp(server) ? server : '127.0.0.1';
    const fail = () => { this.report({ type: 'nslookup', name, ip: null, ok: false }); this.done(); };
    const dead = why => { this.print(Array(3).fill(`;; communications error to ${dns}#53: ${why}`).join('\n') + '\n;; no servers could be reached\n', 'err'); fail(); };
    if (isValidIp(name)) return this.end('(simulator) nslookup expects a name here, not an IP address.');
    if (this.sim.isOwnIp(this.node, dns) && !this.node.services.dns?.enabled) return dead('connection refused');
    let cancelled = false;
    this.abort = () => { cancelled = true; };
    this.sim.resolveName(this.node, name, (ip, err, code) => {
      if (cancelled) return;
      if (!ip && code !== 'nx') return dead('timed out');
      this.print(`Server:         ${dns}\nAddress:        ${dns}#53\n`);
      if (!ip) { this.print(`** server can't find ${name}: NXDOMAIN\n`, 'err'); return fail(); }
      this.print(`Name:   ${name}\nAddress: ${ip}\n`, 'ok');
      this.report({ type: 'nslookup', name, ip, ok: true });
      this.done();
    }, dns);
  },

  curl(args) { curl(this, args); },
  dig(args) { dig(this, args); },

  dhcp() {
    const { node } = this;
    this.print('(simulator) asking a DHCP server for an address...', 'muted');
    this.sim.dhcpClient(node, (msg, info) => {
      if (info?.k === 'discover') this.print(`DHCPDISCOVER on ${this.iface.name} to 255.255.255.255 port 67`);
      if (info?.k === 'offer') this.print(`DHCPOFFER of ${info.ip} from ${info.server}\nDHCPREQUEST for ${info.ip} on ${this.iface.name} to 255.255.255.255 port 67`);
      if (info?.k === 'ack') this.print(`DHCPACK of ${info.ip} from ${info.server}`);
    }, ok => this.end(ok ? `bound to ${this.iface.ip}` : 'No DHCPOFFERS received.', ok ? 'ok' : 'err'));
  },

  ping(args) {
    let count = Infinity, target = null;
    for (let k = 0; k < args.length; k++) {
      if (args[k] === '-c') {
        const v = args[++k];
        if (!/^[1-9]\d*$/.test(v ?? '')) return this.end(v === undefined ? "ping: option requires an argument -- 'c'" : `ping: invalid argument: '${v}'`);
        count = Number(v);
      } else if (/^-c\d+$/.test(args[k])) count = Number(args[k].slice(2)) || 1;
      else if (args[k] === '-n' || args[k] === '-4') continue; // -n : pas de recherche de noms (rien à voir avec Windows)
      else if (args[k].startsWith('-')) return this.end(`(simulator) option ${args[k]} is not available here: use -c <count>.`);
      else target = args[k];
    }
    if (!target) return this.end('ping: usage error: Destination address required');
    const { sim, node } = this, rt = sim.runtime(node);
    const pending = new Map(), rtts = [];
    let cancelled = false, stats = null, listener = () => {};
    this.abort = () => {
      cancelled = true; rt.icmp.delete(listener);
      for (const p of pending.values()) sim.cancel(p.timer);
      stats?.();
    };
    sim.resolveName(node, target, (ip, err, code) => {
      if (cancelled) return;
      if (!ip) return this.end(`ping: ${target}: ${code === 'nx' ? 'Name or service not known' : 'Temporary failure in name resolution'}`);
      if (!sim.isOwnIp(node, ip) && !sim.lookup(node, ip)) {
        this.report({ type: 'ping', target: ip, name: target, ok: false });
        return this.end('ping: connect: Network is unreachable');
      }
      this.print(`PING ${target} (${ip}) 56(84) bytes of data.`);
      const id = Math.floor(Math.random() * 65535), t0 = sim.time;
      let seq = 0, errors = 0, ok = false, lastSent = t0;
      stats = () => {
        stats = null; rt.icmp.delete(listener);
        if (!ok) this.report({ type: 'ping', target: ip, name: target, ok: false });
        const n = rtts.length;
        this.print(`${cancelled ? '' : '\n'}--- ${target} ping statistics ---\n${seq} packets transmitted, ${n} received${errors ? `, +${errors} errors` : ''}, ${Math.floor((seq - n) * 100 / seq)}% packet loss, time ${Math.round(lastSent - t0)}ms`);
        if (!n) return this.print('');
        const avg = rtts.reduce((a, b) => a + b, 0) / n, mdev = Math.sqrt(rtts.reduce((a, b) => a + (b - avg) ** 2, 0) / n);
        this.print(`rtt min/avg/max/mdev = ${[Math.min(...rtts), avg, Math.max(...rtts), mdev].map(v => v.toFixed(3)).join('/')} ms`);
      };
      const settle = (s, text, cls) => {
        const p = pending.get(s);
        if (!p || cancelled) return;
        sim.cancel(p.timer); pending.delete(s);
        if (text) this.print(text, cls);
        if (seq >= count && !pending.size) { stats?.(); this.done(); }
      };
      listener = pkt => {
        const m = pkt.payload;
        if (m.type === 'echo-reply' && m.id === id && pending.has(m.seq)) {
          const rtt = sim.time - pending.get(m.seq).t;
          rtts.push(rtt);
          if (!ok) { ok = true; this.report({ type: 'ping', target: ip, name: target, ok: true, ttl: pkt.ttl }); }
          settle(m.seq, `64 bytes from ${pkt.src}: icmp_seq=${m.seq} ttl=${pkt.ttl} time=${rtt >= 100 ? Math.round(rtt) : rtt.toFixed(2)} ms`, 'ok');
        } else if (m.orig?.id === id && pending.has(m.orig.seq)) {
          errors++;
          settle(m.orig.seq, `From ${pkt.src} icmp_seq=${m.orig.seq} ${ICMP_PING[m.type] || m.type}`, 'err');
        }
      };
      rt.icmp.add(listener);
      const sendOne = () => {
        if (cancelled) return;
        const s = ++seq;
        lastSent = sim.time;
        // pas de réponse : le ping de Linux ne dit rien, le paquet manquera simplement dans les statistiques
        pending.set(s, { t: sim.time, timer: sim.schedule(12000, () => settle(s)) });
        sim.sendIp(node, { dst: ip, proto: 'ICMP', payload: { type: 'echo-request', id, seq: s } }, (e, c) => {
          if (!pending.has(s)) return;
          errors++;
          settle(s, c === 'noArp' ? `From ${this.iface.ip} icmp_seq=${s} Destination Host Unreachable` : 'ping: sendmsg: Network is unreachable', 'err');
        });
        if (seq < count) sim.schedule(1000, sendOne);
      };
      sendOne();
    });
  },

  traceroute(args) {
    const icmp = args.includes('-I'), target = args.find(a => !a.startsWith('-'));
    const bad = args.find(a => a.startsWith('-') && !['-I', '-n'].includes(a));
    if (bad) return this.end(`(simulator) option ${bad} is not available here: use -I (ICMP probes) or -n (no names).`);
    if (!target) return this.end('Usage:\n  traceroute [ -I ] [ -n ] host');
    const numeric = args.includes('-n');
    const { sim, node } = this, rt = sim.runtime(node), MAX = 30;
    let cancelled = false, hop = null, listener = () => {};
    const stopHop = () => { hop?.probes.forEach(p => sim.cancel(p.timer)); hop = null; };
    this.abort = () => { cancelled = true; rt.icmp.delete(listener); stopHop(); };
    sim.resolveName(node, target, (ip, err, code) => {
      if (cancelled) return;
      if (!ip) return this.end(`${target}: ${code === 'nx' ? 'Name or service not known' : 'Temporary failure in name resolution'}\nCannot handle "host" cmdline arg \`${target}' on position 1 (argc ${args.indexOf(target) + 1})`);
      this.print(`traceroute to ${target} (${ip}), ${MAX} hops max, 60 byte packets`);
      if (!sim.isOwnIp(node, ip) && !sim.lookup(node, ip)) return this.end('connect: Network is unreachable');
      const id = Math.floor(Math.random() * 65535), srcPort = sim.ephemeralPort(node);
      let ttl = 0, probe = 0;
      const end = ok => { rt.icmp.delete(listener); if (ok) this.report({ type: 'traceroute', target: ip, ok: true, hops: ttl }); this.done(); };
      const finishHop = () => {
        const h = hop; hop = null;
        const src = h.probes.find(p => p.src)?.src, kind = h.probes.find(p => p.kind)?.kind, n = String(ttl).padStart(2);
        if (!src) { this.print(`${n}  * * *`, 'err'); return ttl >= MAX ? end(false) : next(); }
        const note = ICMP_TRACE[kind] || '';
        const arrived = kind === 'echo-reply' || kind === 'port-unreachable';
        this.print(`${n}  ${numeric ? src : `${src} (${src})`}  ${h.probes.map(p => (p.rtt == null ? '*' : `${p.rtt.toFixed(3)} ms${note}`)).join('  ')}`, arrived ? 'ok' : note ? 'err' : '');
        if (arrived) return end(true);
        return note || ttl >= MAX ? end(false) : next();
      };
      const settle = (p, rtt, src, kind) => {
        if (cancelled || !hop?.probes.includes(p) || p.settled) return;
        sim.cancel(p.timer);
        Object.assign(p, { settled: true, rtt, src, kind });
        if (hop.probes.every(q => q.settled)) finishHop();
      };
      listener = pkt => {
        const m = pkt.payload, o = m.orig;
        const key = m.type === 'echo-reply' ? (m.id === id ? m.seq : null) : !o ? null : o.proto === 'UDP' ? o.dstPort : o.id === id ? o.seq : null;
        const p = key != null && hop?.probes.find(q => q.key === key);
        if (p) settle(p, sim.time - p.t, pkt.src, m.type);
      };
      rt.icmp.add(listener);
      const next = () => {
        if (cancelled) return;
        ttl++;
        const h = hop = { probes: [] };
        for (let k = 0; k < 3; k++) {
          const p = { key: 33434 + probe++, t: sim.time };
          p.timer = sim.schedule(12000, () => settle(p, null, null, null));
          h.probes.push(p);
        }
        for (const p of h.probes) {
          sim.sendIp(node, icmp ? { dst: ip, proto: 'ICMP', ttl, payload: { type: 'echo-request', id, seq: p.key } } : { dst: ip, proto: 'UDP', ttl, payload: { srcPort, dstPort: p.key } },
            () => settle(p, 3000, this.iface.ip, 'host-unreachable'));
        }
      };
      next();
    });
  },
};
