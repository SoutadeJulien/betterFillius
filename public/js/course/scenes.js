// Réseaux d'exercice partagés entre plusieurs chapitres
/**
 * 3 réseaux, 2 routeurs :  PC-A — Switch1 — R1 ==(10.0.0.0/24)== R2 — Switch3 — PC-C
 * withRoutes : ajoute les routes statiques nécessaires sur R1 et R2
 */
export function threeNetworks(topo, t, withRoutes) {
  const sw1 = topo.addNode('switch', 220, 300); sw1.name = 'Switch1';
  const r1 = topo.addNode('router', 450, 300); r1.name = t('ex.router') + '1';
  const r2 = topo.addNode('router', 700, 300); r2.name = t('ex.router') + '2';
  const sw3 = topo.addNode('switch', 930, 300); sw3.name = 'Switch3';
  const a = topo.addNode('pc', 100, 150); a.name = 'PC-A'; a.ifaces[0].ip = '192.168.1.10'; a.gateway = '192.168.1.1';
  const c = topo.addNode('pc', 1050, 150); c.name = 'PC-C'; c.ifaces[0].ip = '192.168.3.10'; c.gateway = '192.168.3.1';
  topo.connect(a, sw1); topo.connect(sw1, r1); topo.connect(r1, r2); topo.connect(r2, sw3); topo.connect(c, sw3);
  r1.ifaces[0].ip = '192.168.1.1'; r1.ifaces[1].ip = '10.0.0.1';
  r2.ifaces[0].ip = '10.0.0.2'; r2.ifaces[1].ip = '192.168.3.1';
  if (withRoutes) {
    r1.routes.push({ dest: '192.168.3.0', mask: '255.255.255.0', gw: '10.0.0.2' });
    r2.routes.push({ dest: '192.168.1.0', mask: '255.255.255.0', gw: '10.0.0.1' });
  }
  return { a, c, r1, r2 };
}

/**
 * Une maison et « Internet » :
 *  PC-Maison, Portable — Switch — Box ==(203.0.113.0/24)== Routeur-FAI — Serveur-Web 198.51.100.10
 * Le routeur du FAI ne connaît pas les adresses privées (192.168.x.x) : sans NAT, les réponses se perdent.
 */
export function homeInternet(topo, t, { nat = false } = {}) {
  const en = t('ex.router') === 'Router';
  const sw = topo.addNode('switch', 260, 300); sw.name = 'Switch';
  const box = topo.addNode('router', 480, 300); box.name = 'Box';
  const isp = topo.addNode('router', 730, 300); isp.name = en ? 'ISP-Router' : 'Routeur-FAI';
  const web = topo.addNode('server', 960, 300); web.name = en ? 'Web-Server' : 'Serveur-Web';
  const pc = topo.addNode('pc', 100, 170); pc.name = en ? 'Home-PC' : 'PC-Maison';
  const lap = topo.addNode('laptop', 100, 430); lap.name = en ? 'Laptop' : 'Portable';
  for (const [n, ip] of [[pc, '192.168.1.10'], [lap, '192.168.1.11']]) { n.ifaces[0].ip = ip; n.gateway = '192.168.1.1'; }
  web.ifaces[0].ip = '198.51.100.10'; web.gateway = '198.51.100.1'; web.services.http.enabled = true;
  web.services.http.page = en ? '<h1>Hello from the Internet 🌍</h1><p>This server only ever saw the <b>box\'s public address</b>.</p>' : '<h1>Bonjour depuis Internet 🌍</h1><p>Ce serveur n\'a jamais vu que <b>l\'adresse publique de la box</b>.</p>';
  topo.connect(pc, sw); topo.connect(lap, sw); topo.connect(sw, box); topo.connect(box, isp); topo.connect(isp, web);
  box.ifaces[0].ip = '192.168.1.1'; box.ifaces[1].ip = '203.0.113.2';
  isp.ifaces[0].ip = '203.0.113.1'; isp.ifaces[1].ip = '198.51.100.1';
  box.routes.push({ dest: '0.0.0.0', mask: '0.0.0.0', gw: '203.0.113.1' });
  if (nat) box.ifaces[1].nat = true;
  return { pc, lap, box, isp, web };
}
