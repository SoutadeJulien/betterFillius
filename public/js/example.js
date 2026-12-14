// Réseau d'exemple : deux réseaux locaux reliés par un routeur, avec DNS, DHCP et serveur web
import { t } from './i18n.js';

export function buildExample(topo) {
  topo.load({ nodes: [], links: [], nextId: 1 });
  const add = (type, name, x, y, cfg = {}) => {
    const n = topo.addNode(type, x, y);
    n.name = name;
    if (n.ifaces[0] && cfg.ip !== undefined) { n.ifaces[0].ip = cfg.ip; n.ifaces[0].mask = '255.255.255.0'; }
    if (cfg.gateway !== undefined) n.gateway = cfg.gateway;
    if (cfg.dns !== undefined) n.dns = cfg.dns;
    if (cfg.dhcp) { n.dhcp = true; n.ifaces[0].ip = ''; }
    return n;
  };
  const sw1 = add('switch', 'Switch-A', 330, 260);
  const r = add('router', t('ex.router'), 600, 260);
  const sw2 = add('switch', 'Switch-B', 870, 260);
  const alice = add('pc', 'Alice', 150, 130, { ip: '192.168.1.10', gateway: '192.168.1.1', dns: '192.168.1.2' });
  const bob = add('laptop', 'Bob', 150, 400, { dhcp: true });
  const srvLan = add('server', t('ex.srvLan'), 330, 460, { ip: '192.168.1.2', gateway: '192.168.1.1', dns: '192.168.1.2' });
  const web = add('server', t('ex.srvWeb'), 1050, 160, { ip: '192.168.2.10', gateway: '192.168.2.1', dns: '192.168.1.2' });
  const charlie = add('pc', 'Charlie', 1050, 380, { ip: '192.168.2.11', gateway: '192.168.2.1', dns: '192.168.1.2' });

  srvLan.services.dns.enabled = true;
  srvLan.services.dns.records = [{ name: t('ex.webDomain'), ip: '192.168.2.10' }, { name: t('ex.lanDomain'), ip: '192.168.1.2' }];
  Object.assign(srvLan.services.dhcp, { enabled: true, start: '192.168.1.100', end: '192.168.1.150', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.2' });
  web.services.http.enabled = true;
  web.services.http.page = t('ex.page', { name: web.name });

  topo.connect(alice, sw1); topo.connect(bob, sw1); topo.connect(srvLan, sw1);
  topo.connect(sw1, r); topo.connect(r, sw2);
  topo.connect(web, sw2); topo.connect(charlie, sw2);
  r.ifaces[0].ip = '192.168.1.1';
  r.ifaces[1].ip = '192.168.2.1';
  topo.changed();
}
