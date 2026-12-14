// Objectifs vérifiés automatiquement pour chaque exercice (clé : « idChapitre/numéro »).
// test(ev, c) reçoit un évènement signalé par le terminal, le navigateur, le simulateur ou une fenêtre :
//   { type: 'ping', from, target, name, ok }        { type: 'traceroute', from, target, ok }
//   { type: 'nslookup', from, name, ip, ok }         { type: 'http', from, url, ok, status, error }
//   { type: 'dhcp', from, ok, ip }                   { type: 'cmd', from, cmd, args }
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

export const GOALS = {
  'basics/1': [G('Réussir un ping entre PC-A et PC-B', 'Get a ping through between PC-A and PC-B', pingBetween('PC-A', 'PC-B'))],
  'basics/2': [G('Réussir un ping entre Alice et Charlie', 'Get a ping through between Alice and Charlie', pingBetween('Alice', 'Charlie'))],
  'ethernet/1': [
    G('Ouvrir la table MAC de Switch1', 'Open Switch1\'s MAC table', tabOn('Switch1', 'mac')),
    G('Pinger PC2 depuis PC1', 'Ping PC2 from PC1', pingBetween('PC1', 'PC2')),
  ],
  'arp/1': [
    G('Pinger Bob depuis Alice', 'Ping Bob from Alice', pingTo('Alice', '192.168.1.20')),
    G('Pinger Charlie depuis Alice', 'Ping Charlie from Alice', pingTo('Alice', '192.168.2.20')),
    G('Afficher la table ARP d\'Alice (arp -a)', 'Show Alice\'s ARP table (arp -a)', (ev, c) => ev.type === 'cmd' && ev.cmd === 'arp' && ev.args[0] !== '-d' && c.is(ev.from, 'Alice')),
  ],
  'icmp/1': [
    G('Pinger 192.168.3.10 depuis PC-A', 'Ping 192.168.3.10 from PC-A', pingTo('PC-A', '192.168.3.10')),
    G('Lancer un traceroute jusqu\'à 192.168.3.10', 'Run a traceroute to 192.168.3.10', (ev, c) => ev.type === 'traceroute' && ev.ok && c.is(ev.from, 'PC-A') && ev.target === '192.168.3.10'),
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
  'troubleshoot/1': [G('Ouvrir le site de l\'école depuis Alice (réseau réparé)', 'Open the school site from Alice (network repaired)', httpOk('Alice', byName))],
};
