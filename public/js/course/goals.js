// Objectifs vérifiés automatiquement pour chaque exercice (clé : « idChapitre/numéro »).
// test(ev, c) reçoit un évènement signalé par le terminal, le navigateur, le simulateur ou une fenêtre :
//   { type: 'ping', from, target, name, ok }        { type: 'traceroute', from, target, ok }
//   { type: 'nslookup', from, name, ip, ok }         { type: 'http', from, url, ok, status, error }
//   { type: 'dhcp', from, ok, ip }                   { type: 'cmd', from, cmd, args }
//   { type: 'service', from, unit, on }              { type: 'net', from, what }  (what = addr-add | addr-del | route-add | route-del | dns)
//   { type: 'tab', node, tab }  (tab = terminal | browser | exchanges | tables | mac)
// et c = { topo, t, node(nom), byIp(ip), is(noeud, nom) }.

const en = c => c.t('ex.router') === 'Router';
const loc = (c, fr, eng) => (en(c) ? eng : fr);

/** ping réussi entre deux appareils, dans un sens ou dans l'autre */
const pingBetween = (a, b) => (ev, c) => {
  if (ev.type !== 'ping' || !ev.ok) return false;
  const A = typeof a === 'function' ? a(c) : a, B = typeof b === 'function' ? b(c) : b;
  const dst = c.byIp(ev.target);
  return (c.is(ev.from, A) && c.is(dst, B)) || (c.is(ev.from, B) && c.is(dst, A));
};
const pingTo = (from, ip) => (ev, c) => ev.type === 'ping' && ev.ok && c.is(ev.from, typeof from === 'function' ? from(c) : from) && ev.target === ip;
const tabOn = (name, tab) => (ev, c) => ev.type === 'tab' && ev.tab === tab && c.is(ev.node, typeof name === 'function' ? name(c) : name);
const httpOk = (from, check = () => true) => (ev, c) => ev.type === 'http' && ev.ok && c.is(ev.from, typeof from === 'function' ? from(c) : from) && check(ev, c);
const byName = ev => /[a-z]/i.test(ev.url.replace(/^https?:\/\//i, '').split(/[/:]/)[0]);

const G = (fr, enLabel, test) => ({ label: { fr, en: enLabel }, test });
const home = c => loc(c, 'PC-Maison', 'Home-PC');
const webSrv = c => c.t('ex.srvWeb');
const adminSrv = c => loc(c, 'Serveur-Admin', 'Admin-Server');
const repairSrv = c => loc(c, 'Serveur-Web', 'Web-Server');

const fwOn = c => { const f = c.node(loc(c, 'Pare-feu', 'Firewall'))?.firewall; return !!f?.enabled && f.defaultAction === 'deny'; };
const vlsmOk = c => {
  const want = { 128: loc(c, 'Ventes', 'Sales'), 192: loc(c, 'Compta', 'Accounting'), 224: loc(c, 'Direction', 'Management') };
  return Object.entries(want).every(([m, n]) => { const i = c.node('PC-' + n)?.ifaces[0]; return i && i.mask === '255.255.255.' + m && i.ip.startsWith('192.168.10.'); });
};
const vlsmPc = k => c => 'PC-' + loc(c, ['Ventes', 'Compta', 'Direction'][k], ['Sales', 'Accounting', 'Management'][k]);

export const GOALS = {
  'basics/3': [
    G('Réussir un ping entre PC1 et PC2', 'Get a ping through between PC1 and PC2', pingBetween('PC1', 'PC2')),
    G('Vérifier la configuration avec ipconfig', 'Check the configuration with ipconfig', (ev, c) => ev.type === 'cmd' && ev.cmd === 'ipconfig' && ['PC1', 'PC2'].some(n => c.is(ev.from, n))),
  ],
  'icmp/2': [
    G('Pinger l\'adresse de bouclage (127.0.0.1)', 'Ping the loopback address (127.0.0.1)', pingTo('PC-A', '127.0.0.1')),
    G('Lire la configuration de PC-A (ipconfig)', 'Read PC-A\'s configuration (ipconfig)', (ev, c) => ev.type === 'cmd' && ev.cmd === 'ipconfig' && c.is(ev.from, 'PC-A')),
    G('Pinger sa propre adresse (192.168.1.10)', 'Ping its own address (192.168.1.10)', pingTo('PC-A', '192.168.1.10')),
    G('Réussir le ping vers PC-C (192.168.3.10)', 'Get the ping to PC-C (192.168.3.10) through', pingTo('PC-A', '192.168.3.10')),
  ],
  'routing/2': [
    G('Routeur1 a une route par défaut (0.0.0.0 / 0.0.0.0)', 'Router1 has a default route (0.0.0.0 / 0.0.0.0)', (ev, c) => !!c.node(c.t('ex.router') + '1')?.routes.some(r => r.dest.trim() === '0.0.0.0' && r.mask.trim() === '0.0.0.0')),
    G('Réussir un ping entre PC-A et PC-C', 'Get a ping through between PC-A and PC-C', pingBetween('PC-A', 'PC-C')),
    G('Réussir un ping entre PC-A et PC-D', 'Get a ping through between PC-A and PC-D', pingBetween('PC-A', 'PC-D')),
  ],
  'dns/2': [
    G('nslookup depuis Alice donne l\'adresse du serveur web', 'nslookup from Alice returns the web server\'s address', (ev, c) => ev.type === 'nslookup' && ev.ok && c.is(ev.from, 'Alice') && ev.ip === c.node(loc(c, 'Serveur-Web', 'Web-Server'))?.ifaces[0].ip),
    G('Ouvrir le site par son nom dans le navigateur d\'Alice', 'Open the site by name in Alice\'s browser', httpOk('Alice', byName)),
  ],
  'dhcp/2': [
    G('Redemander une adresse (dhcp ou ipconfig /renew) sur le portable', 'Ask for an address again (dhcp or ipconfig /renew) on the laptop', ev => ev.type === 'cmd' && ev.from?.type === 'laptop' && (ev.cmd === 'dhcp' || (ev.cmd === 'ipconfig' && ev.args.some(a => a.toLowerCase() === '/renew')))),
    G('Ouvrir l\'onglet Échanges du portable', 'Open the laptop\'s Exchanges tab', (ev, c) => ev.type === 'tab' && ev.tab === 'exchanges' && ev.node?.type === 'laptop'),
    G('Voir le bail dans l\'onglet Tables du serveur', 'See the lease in the server\'s Tables tab', (ev, c) => ev.type === 'tab' && ev.tab === 'tables' && c.is(ev.node, loc(c, 'Serveur', 'Server'))),
  ],
  'web/2': [
    G('Obtenir une page (200)', 'Get a page (200)', httpOk('Alice')),
    G('Obtenir une page introuvable (404)', 'Get a page not found (404)', (ev, c) => ev.type === 'http' && c.is(ev.from, 'Alice') && /404/.test(ev.status || '')),
    G('Obtenir une connexion refusée', 'Get a refused connection', (ev, c) => ev.type === 'http' && c.is(ev.from, 'Alice') && !!ev.error && ev.error === c.t('http.refused', { ip: '192.168.1.40' })),
  ],
  'subnets/2': [
    G('Chaque PC a le bon masque, dans 192.168.10.0/24', 'Each PC has the right mask, within 192.168.10.0/24', (ev, c) => vlsmOk(c)),
    G('Réussir un ping entre Ventes et Compta', 'Get a ping through between Sales and Accounting', (ev, c) => vlsmOk(c) && pingBetween(vlsmPc(0), vlsmPc(1))(ev, c)),
    G('Réussir un ping entre Ventes et Direction', 'Get a ping through between Sales and Management', (ev, c) => vlsmOk(c) && pingBetween(vlsmPc(0), vlsmPc(2))(ev, c)),
  ],
  'firewall/2': [
    G('Internet ouvre le site de la DMZ (pare-feu actif, bloquer par défaut)', 'The Internet opens the DMZ site (firewall on, block by default)', (ev, c) => fwOn(c) && httpOk('PC-Internet')(ev, c)),
    G('Le PC interne ouvre aussi le site', 'The internal PC opens the site too', (ev, c) => fwOn(c) && httpOk(c2 => loc(c2, 'PC-Interne', 'Internal-PC'))(ev, c)),
    G('Le ping d\'Internet vers le PC interne est bloqué', 'A ping from the Internet to the internal PC is blocked', (ev, c) => fwOn(c) && ev.type === 'ping' && !ev.ok && c.is(ev.from, 'PC-Internet') && ev.target === '192.168.1.10'),
  ],
  'basics/1': [G('Réussir un ping entre PC-A et PC-B', 'Get a ping through between PC-A and PC-B', pingBetween('PC-A', 'PC-B'))],
  'basics/2': [G('Réussir un ping entre Alice et Charlie', 'Get a ping through between Alice and Charlie', pingBetween('Alice', 'Charlie'))],
  'ethernet/1': [
    G('Ouvrir la table MAC de Switch1', 'Open Switch1\'s MAC table', tabOn('Switch1', 'mac')),
    G('Pinger PC2 depuis PC1', 'Ping PC2 from PC1', pingBetween('PC1', 'PC2')),
  ],
  'arp/1': [
    G('Pinger Bob depuis Alice', 'Ping Bob from Alice', pingTo('Alice', '192.168.1.20')),
    G('Pinger Charlie depuis Alice', 'Ping Charlie from Alice', pingTo('Alice', '192.168.2.20')),
    G('Afficher la table ARP d\'Alice (arp -a)', 'Show Alice\'s ARP table (arp -a)', (ev, c) => ev.type === 'cmd' && ev.cmd === 'arp' && ['-a', '/a', '-g'].includes((ev.args[0] || '').toLowerCase()) && c.is(ev.from, 'Alice')),
  ],
  'icmp/1': [
    G('Pinger 192.168.3.10 depuis PC-A', 'Ping 192.168.3.10 from PC-A', pingTo('PC-A', '192.168.3.10')),
    G('Lancer tracert 192.168.3.10', 'Run tracert 192.168.3.10', (ev, c) => ev.type === 'traceroute' && ev.ok && c.is(ev.from, 'PC-A') && ev.target === '192.168.3.10'),
  ],
  'routing/1': [G('Réussir un ping entre PC-A et PC-C', 'Get a ping through between PC-A and PC-C', pingBetween('PC-A', 'PC-C'))],
  'dns/1': [G('Ouvrir le site par son nom dans le navigateur d\'Alice', 'Open the site by its name in Alice\'s browser', httpOk('Alice', byName))],
  'dhcp/1': [
    G('Un portable obtient une adresse par DHCP', 'A laptop gets an address via DHCP', ev => ev.type === 'dhcp' && ev.ok && ev.from?.type === 'laptop'),
    G('Vérifier avec ipconfig sur un portable', 'Check with ipconfig on a laptop', ev => ev.type === 'cmd' && ev.cmd === 'ipconfig' && ev.from?.type === 'laptop' && !!ev.from.ifaces[0]?.ip),
  ],
  'transport/1': [
    G('Charger la page depuis le navigateur d\'Alice', 'Load the page from Alice\'s browser', httpOk('Alice')),
    G('Constater le refus quand le service web est arrêté', 'See the refusal once the web service is stopped', (ev, c) => ev.type === 'http' && !ev.ok && c.is(ev.from, 'Alice') && c.node(loc(c, 'Serveur-Web', 'Web-Server'))?.services?.http?.enabled === false),
  ],
  'web/1': [
    G('Ouvrir le site de l\'école depuis Alice', 'Open the school site from Alice', httpOk('Alice', byName)),
    G('Ouvrir l\'onglet Échanges d\'Alice', 'Open Alice\'s Exchanges tab', tabOn('Alice', 'exchanges')),
  ],
  'layers/1': [
    G('Ouvrir le site de l\'école depuis Alice', 'Open the school site from Alice', httpOk('Alice', byName)),
    G('Regarder les Échanges d\'Alice', 'Look at Alice\'s Exchanges', tabOn('Alice', 'exchanges')),
    G('Comparer avec les Échanges du serveur web', 'Compare with the web server\'s Exchanges', tabOn(webSrv, 'exchanges')),
  ],
  'subnets/1': [G('Réussir un ping entre Compta-1 et Atelier-1', 'Get a ping through between Compta-1 and Atelier-1', pingBetween('Compta-1', 'Atelier-1'))],
  'nat/1': [
    G('Pinger 198.51.100.10 depuis la maison', 'Ping 198.51.100.10 from home', pingTo(home, '198.51.100.10')),
    G('Ouvrir le site dans le navigateur', 'Open the site in the browser', (ev, c) => ev.type === 'http' && ev.ok && ['pc', 'laptop'].includes(ev.from?.type)),
    G('Regarder la table NAT de la Box (onglet Tables)', 'Look at the Box\'s NAT table (Tables tab)', tabOn('Box', 'tables')),
  ],
  'firewall/1': [
    G('Le site s\'ouvre avec le pare-feu actif (par défaut : bloquer)', 'The site opens with the firewall on (default: block)', (ev, c) => {
      const fw = c.node('Box')?.firewall;
      return ev.type === 'http' && ev.ok && c.is(ev.from, home(c)) && fw?.enabled && fw.defaultAction === 'deny';
    }),
    G('Le ping vers Internet est bloqué', 'Ping to the Internet is blocked', (ev, c) => ev.type === 'ping' && !ev.ok && c.is(ev.from, home(c)) && ev.target === '198.51.100.10' && c.node('Box')?.firewall?.enabled),
  ],
  'linux/1': [
    G('Lister les ports en écoute du serveur web (ss -tln)', 'List the web server\'s listening ports (ss -tln)', (ev, c) => ev.type === 'cmd' && ev.cmd === 'ss' && ev.args.some(x => /^-\w*l/.test(x)) && c.is(ev.from, webSrv(c))),
    G('Démarrer nginx depuis le terminal', 'Start nginx from the terminal', (ev, c) => ev.type === 'service' && ev.unit === 'nginx' && ev.on && c.is(ev.from, webSrv(c))),
    G('Ouvrir le site depuis Alice', 'Open the site from Alice', httpOk('Alice')),
  ],
  'linux/2': [
    G('Afficher la page avec curl', 'Display the page with curl', (ev, c) => httpOk(adminSrv)(ev, c) && ev.method === 'GET'),
    G('Obtenir seulement les en-têtes (curl -I)', 'Get only the headers (curl -I)', (ev, c) => httpOk(adminSrv)(ev, c) && ev.method === 'HEAD'),
    G('Provoquer un 404', 'Trigger a 404', (ev, c) => ev.type === 'http' && c.is(ev.from, adminSrv(c)) && /404/.test(ev.status || '')),
    G('Provoquer une connexion impossible (erreur 7)', 'Trigger a failed connection (error 7)', (ev, c) => ev.type === 'http' && c.is(ev.from, adminSrv(c)) && ['refused', 'noArp'].includes(ev.code)),
  ],
  'linux/3': [
    G('Interroger DNS1 avec dig @192.168.1.2', 'Query DNS1 with dig @192.168.1.2', (ev, c) => ev.type === 'nslookup' && ev.tool === 'dig' && ev.ok && ev.server === '192.168.1.2' && c.is(ev.from, adminSrv(c))),
    G('Interroger DNS2 (192.168.1.3) avec dig', 'Query DNS2 (192.168.1.3) with dig', (ev, c) => ev.type === 'nslookup' && ev.tool === 'dig' && ev.ok && ev.server === '192.168.1.3' && c.is(ev.from, adminSrv(c))),
    G('Faire utiliser le bon DNS au serveur (/etc/resolv.conf)', 'Make the server use the right DNS (/etc/resolv.conf)', (ev, c) => ev.type === 'net' && ev.what === 'dns' && c.is(ev.from, adminSrv(c)) && ev.from.dns === '192.168.1.2'),
    G('Ouvrir le site par son nom avec curl', 'Open the site by name with curl', (ev, c) => httpOk(adminSrv, byName)(ev, c)),
  ],
  'linux/4': [
    G('Donner l\'adresse 192.168.20.10/24 au serveur (ip addr)', 'Give the server the address 192.168.20.10/24 (ip addr)', (ev, c) => ev.type === 'net' && ev.what === 'addr-add' && c.is(ev.from, repairSrv(c)) && ev.from.ifaces[0].ip === '192.168.20.10' && ev.from.ifaces[0].mask === '255.255.255.0'),
    G('Ajouter la passerelle 192.168.20.1 (ip route)', 'Add the gateway 192.168.20.1 (ip route)', (ev, c) => ev.type === 'net' && ev.what === 'route-add' && c.is(ev.from, repairSrv(c)) && ev.from.gateway === '192.168.20.1'),
    G('Démarrer nginx (systemctl)', 'Start nginx (systemctl)', (ev, c) => ev.type === 'service' && ev.unit === 'nginx' && ev.on && c.is(ev.from, repairSrv(c))),
    G('Alice ouvre http://192.168.20.10', 'Alice opens http://192.168.20.10', httpOk('Alice')),
  ],
  'troubleshoot/1': [G('Ouvrir le site de l\'école depuis Alice (réseau réparé)', 'Open the school site from Alice (network repaired)', httpOk('Alice', byName))],
};
