// Réseaux des exercices du chapitre Linux (ch15)
import { buildExample } from '../example.js';

const isEn = t => t('ex.router') === 'Router';
const add = (topo, type, name, x, y, ip, cfg = {}) => {
  const n = topo.addNode(type, x, y);
  n.name = name;
  if (ip !== undefined && n.ifaces[0]) n.ifaces[0].ip = ip;
  return Object.assign(n, cfg);
};

/** 1. Le réseau d'exemple, mais le serveur web (nginx) est arrêté */
export function portsNet(topo, t) {
  buildExample(topo);
  topo.nodes.find(n => n.name === t('ex.srvWeb')).services.http.enabled = false;
}

/** 2. Un serveur d'administration sans écran, un serveur web qui marche, un serveur de fichiers sans service web */
export function curlNet(topo, t) {
  const en = isEn(t);
  const sw = topo.addNode('switch', 560, 300); sw.name = 'Switch1';
  const admin = add(topo, 'server', en ? 'Admin-Server' : 'Serveur-Admin', 270, 300, '192.168.1.5', { dns: '192.168.1.2' });
  const dns = add(topo, 'server', en ? 'DNS-Server' : 'Serveur-DNS', 560, 120, '192.168.1.2');
  const web = add(topo, 'server', en ? 'Web-Server' : 'Serveur-Web', 850, 200, '192.168.1.30');
  const files = add(topo, 'server', en ? 'File-Server' : 'Serveur-Fichiers', 850, 420, '192.168.1.40');
  dns.services.dns.enabled = true;
  dns.services.dns.records = [{ name: t('ex.webDomain'), ip: '192.168.1.30' }];
  web.services.http.enabled = true;
  web.services.http.page = en ? '<h1>Welcome to the school</h1>\n<p>The web server works.</p>' : '<h1>Bienvenue a l\'ecole</h1>\n<p>Le serveur web fonctionne.</p>';
  for (const n of [admin, dns, web, files]) topo.connect(n, sw);
}

/** 3. Deux serveurs DNS qui ne disent pas la même chose : le site a déménagé de .30 à .31, DNS2 est resté sur l'ancienne adresse */
export function digNet(topo, t) {
  const en = isEn(t), name = t('ex.webDomain');
  const sw = topo.addNode('switch', 560, 300); sw.name = 'Switch1';
  const admin = add(topo, 'server', en ? 'Admin-Server' : 'Serveur-Admin', 270, 300, '192.168.1.5', { dns: '192.168.1.3' });
  const d1 = add(topo, 'server', 'DNS1', 450, 110, '192.168.1.2');
  const d2 = add(topo, 'server', 'DNS2', 690, 110, '192.168.1.3');
  const web = add(topo, 'server', en ? 'Web-Server' : 'Serveur-Web', 850, 330, '192.168.1.31');
  for (const [d, ip] of [[d1, '192.168.1.31'], [d2, '192.168.1.30']]) { d.services.dns.enabled = true; d.services.dns.records = [{ name, ip }]; }
  web.services.http.enabled = true;
  web.services.http.page = en ? '<h1>New server</h1>\n<p>We have moved to 192.168.1.31.</p>' : '<h1>Nouveau serveur</h1>\n<p>Nous avons demenage sur 192.168.1.31.</p>';
  for (const n of [admin, d1, d2, web]) topo.connect(n, sw);
}

/** 4. Un serveur à réparer au clavier : mauvaise adresse, pas de passerelle, nginx arrêté */
export function repairNet(topo, t) {
  const en = isEn(t);
  const sw1 = topo.addNode('switch', 330, 300); sw1.name = 'Switch1';
  const r = topo.addNode('router', 560, 300); r.name = t('ex.router');
  const sw2 = topo.addNode('switch', 790, 300); sw2.name = 'Switch2';
  const pc = add(topo, 'pc', 'Alice', 150, 200, '192.168.10.10', { gateway: '192.168.10.1' });
  const web = add(topo, 'server', en ? 'Web-Server' : 'Serveur-Web', 980, 200, '192.168.2.10');
  topo.connect(pc, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(web, sw2);
  r.ifaces[0].ip = '192.168.10.1'; r.ifaces[1].ip = '192.168.20.1';
  web.services.http.page = en ? '<h1>Repaired!</h1><p>You configured this server entirely from the keyboard.</p>' : '<h1>Réparé !</h1><p>Tu as configuré ce serveur entièrement au clavier.</p>';
}
