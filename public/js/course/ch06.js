// Chapitre 6 — DNS : traduire les noms en adresses IP
import { svg, txt, box, cable, arrow, dev, step, bubble, C } from './kit.js';

const diagTree = L => svg(680, 260, `
  ${box(280, 16, 120, 36, '#f5f3ff', C.purple, 18)}${txt(340, 39, L.root, { weight: 700, fill: C.purple })}
  ${[['.fr', 150], ['.com', 340], ['.org', 530]].map(([n, x]) => `<line x1="340" y1="52" x2="${x}" y2="96" stroke="#c4b5fd" stroke-width="2"/>${box(x - 50, 96, 100, 32, '#faf5ff', '#c4b5fd', 8)}${txt(x, 117, n, { mono: true, weight: 700 })}`).join('')}
  <line x1="150" y1="128" x2="150" y2="170" stroke="#c4b5fd" stroke-width="2"/>${box(80, 170, 140, 32, '#fff', '#c4b5fd', 8)}${txt(150, 191, 'monsite.fr', { mono: true, weight: 700 })}
  <line x1="150" y1="202" x2="150" y2="222" stroke="#c4b5fd" stroke-width="2"/>${txt(150, 240, 'www.monsite.fr → 192.168.1.30', { mono: true, size: 11, fill: C.purple })}
  ${box(400, 160, 260, 84, '#f8fafc', '#cbd5e1', 10)}${txt(530, 184, L.resolver, { weight: 700, size: 12 })}${txt(530, 206, L.r1, { size: 11, fill: C.slate })}${txt(530, 226, L.r2, { size: 11, fill: C.slate })}
`);

const quizFr = [
  { q: 'Quel type d\'enregistrement indique où envoyer les e-mails d\'un domaine ?', a: ['A', 'CNAME', 'MX'], ok: 2, why: 'MX = « Mail eXchanger » : il donne le nom du serveur de messagerie du domaine.' },
  { q: 'Tu changes l\'IP d\'un site, mais certains visiteurs arrivent encore sur l\'ancienne pendant quelques heures. Pourquoi ?', a: ['Le DNS est en panne', 'Les résolveurs ont gardé l\'ancienne réponse en cache, jusqu\'à la fin de son TTL', 'Le site a deux adresses'], ok: 1, why: 'Chaque réponse DNS a une durée de vie. Tant qu\'elle n\'est pas expirée, les résolveurs la resservent sans redemander.' },
];
const quizEn = [
  { q: 'Which record type says where to send a domain\'s e-mail?', a: ['A', 'CNAME', 'MX'], ok: 2, why: 'MX = “Mail eXchanger”: it gives the name of the domain\'s mail server.' },
  { q: 'You change a site\'s IP, but some visitors still reach the old one for a few hours. Why?', a: ['DNS is down', 'Resolvers kept the old answer in cache until its TTL ran out', 'The site has two addresses'], ok: 1, why: 'Every DNS answer has a lifetime. Until it expires, resolvers serve it again without asking.' },
];

const diagDns = L => svg(680, 280, `
  ${cable(110, 150, 340, 150)}${cable(340, 150, 570, 70)}${cable(340, 150, 570, 230)}
  ${dev('pc', 110, 150, 'Alice', '192.168.1.10')}${dev('switch', 340, 150)}${dev('server', 570, 70, L.dns, '192.168.1.2')}${dev('server', 570, 230, L.web, '192.168.1.30')}
  ${arrow(140, 120, 530, 62, 'purple', { bend: 60 })}${step(250, 66, 1, C.purple)}${bubble(330, 34, 230, L.q, C.purple)}
  ${arrow(530, 92, 150, 132, 'purple', { bend: -10, dash: false })}${step(390, 106, 2, C.purple)}${txt(430, 132, L.a, { size: 11, weight: 700, fill: C.purple, anchor: 'start' })}
  ${arrow(150, 178, 530, 236, 'green', { bend: -40 })}${step(330, 230, 3, C.green)}${txt(330, 268, L.connect, { size: 11, weight: 700, fill: C.green })}
`);

const diagSetup = L => svg(680, 220, `
  ${box(20, 20, 300, 180, '#faf5ff', '#d8b4fe', 12)}${txt(170, 44, L.server, { weight: 700, fill: C.purple })}
  ${box(36, 58, 268, 24, '#f3e8ff', null, 4)}${txt(110, 75, L.name, { size: 11, weight: 700, fill: C.muted })}${txt(240, 75, 'IP', { size: 11, weight: 700, fill: C.muted })}
  ${txt(110, 104, 'www.monsite.fr', { mono: true, size: 11.5 })}${txt(240, 104, '192.168.1.30', { mono: true, size: 11.5 })}
  ${txt(110, 130, 'mail.monsite.fr', { mono: true, size: 11.5 })}${txt(240, 130, '192.168.1.31', { mono: true, size: 11.5 })}
  ${txt(170, 180, L.records, { size: 11, fill: C.muted })}
  ${box(360, 20, 300, 180, '#eff6ff', '#93c5fd', 12)}${txt(510, 44, L.client, { weight: 700, fill: C.blue })}
  ${txt(380, 84, L.dnsField, { anchor: 'start', size: 12, fill: C.slate })}${box(380, 94, 160, 26, '#fff', '#93c5fd', 5)}${txt(390, 112, '192.168.1.2', { anchor: 'start', mono: true, size: 12 })}
  ${txt(510, 160, L.clientNote1, { size: 11, fill: C.muted })}${txt(510, 178, L.clientNote2, { size: 11, fill: C.muted })}
`);

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi le DNS ?', html: () => `
<p>Tu n'as jamais tapé une suite de chiffres pour aller sur un site, et heureusement. Pourtant les ordinateurs, eux, ne parlent qu'en <b>adresses IP</b>. Le <b>DNS</b> (Domain Name System) fait le lien entre les <b>noms</b> que retiennent les humains, comme <code>www.monsite.fr</code>, et les adresses qu'utilisent les machines.</p>
${diagDns({ dns: 'Serveur DNS', web: 'Serveur Web', q: 'Quelle est l\'IP de www.monsite.fr ?', a: '« 192.168.1.30 »', connect: 'Alice se connecte enfin à 192.168.1.30' })}
<ol class="steps"><li>Alice demande au <b>serveur DNS</b> l'adresse IP de <code>www.monsite.fr</code>.</li>
<li>Le serveur DNS cherche dans sa liste et répond <code>192.168.1.30</code>.</li>
<li>Alice contacte le serveur web à cette adresse, comme si tu avais tapé l'IP toi-même.</li></ol>
<div class="analogy"><b>📇 Comme les contacts de ton téléphone</b><br>Honnêtement, tu connais combien de numéros par cœur ? Tu touches « Maman » et le téléphone compose le <b>numéro</b> à ta place. Le DNS, c'est le carnet de contacts d'Internet : on lui donne un nom, il rend un numéro (une IP).</div>
<p class="small">Dans le simulateur, les échanges DNS sont les enveloppes <b style="color:#a855f7">violettes</b>.</p>` },
    {
      id: 'setup', title: 'Mettre en place un DNS', html: () => `
<p>Il faut deux choses : <b>un serveur DNS</b> qui connaît les noms, et des <b>clients</b> qui savent à qui poser la question.</p>
${diagSetup({ server: 'Côté serveur DNS', name: 'Nom', records: 'Ses « enregistrements A » : nom → IP', client: 'Côté chaque client', dnsField: 'Champ « Serveur DNS » :', clientNote1: 'l\'IP du serveur DNS', clientNote2: '(pas celle du site web !)' })}
<div class="warn"><b>Les 3 erreurs classiques</b><ul>
<li><b>« aucun serveur DNS configuré »</b> : le champ DNS du client est vide.</li>
<li><b>« introuvable (NXDOMAIN) »</b> : le serveur répond, mais ce nom n'est pas dans sa liste (faute de frappe ?).</li>
<li><b>« le serveur DNS ne répond pas »</b> : mauvaise IP de serveur, ou serveur injoignable (passerelle, route…).</li></ul></div>
<p>Pour tester juste la traduction, sans rien d'autre : <code>nslookup www.monsite.fr</code> dans un terminal.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>C'est ta box qui sert de DNS à tes appareils : elle relaie les questions vers les serveurs de ton fournisseur d'accès. Le jour où « plus aucun site ne marche » alors que les applis de messagerie tournent encore, le DNS fait partie des premiers suspects.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Un serveur DNS sans enregistrement, un client sans DNS : fais fonctionner l'adresse www.monsite.fr dans le navigateur.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'world', title: 'Le DNS à l\'échelle d\'Internet', html: () => `
<p>Dans le simulateur, un seul serveur connaît tous les noms. Sur Internet, aucun serveur ne pourrait tous les retenir. Le DNS est donc organisé comme un <b>arbre</b>, lu de droite à gauche : <code>www.monsite.fr<b>.</b></code></p>
${diagTree({ root: 'racine « . »', resolver: 'Le résolveur (ta box, ton FAI)', r1: 'interroge la racine, puis .fr, puis monsite.fr', r2: 'et garde la réponse en cache' })}
<ol class="steps"><li>Les serveurs <b>racine</b> savent qui gère <code>.fr</code>, <code>.com</code>…</li>
<li>Les serveurs de <code>.fr</code> savent qui gère <code>monsite.fr</code>.</li>
<li>Le serveur de <code>monsite.fr</code> connaît enfin l'adresse de <code>www.monsite.fr</code>.</li></ol>
<p>Ton ordinateur ne fait pas ce parcours lui-même : il demande à un <b>résolveur</b> (celui de ta box ou de ton fournisseur), qui fait le tour pour lui et <b>garde la réponse en cache</b> pendant une durée fixée par le domaine (le TTL DNS). La prochaine fois, la réponse est immédiate.</p>
<table class="cmp"><tr><th>Type</th><th>Sert à</th><th>Exemple</th></tr>
<tr><td><b>A</b></td><td>nom → adresse IPv4 (celui du simulateur)</td><td><code>www → 192.168.1.30</code></td></tr>
<tr><td><b>AAAA</b></td><td>nom → adresse IPv6</td><td><code>www → 2001:db8::30</code></td></tr>
<tr><td><b>CNAME</b></td><td>un alias vers un autre nom</td><td><code>blog → www.monsite.fr</code></td></tr>
<tr><td><b>MX</b></td><td>le serveur qui reçoit les e-mails du domaine</td><td><code>monsite.fr → mail.monsite.fr</code></td></tr></table>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'Why DNS?', html: () => `
<p>You have never typed a string of numbers to visit a website, and thank goodness. Yet computers only speak in <b>IP addresses</b>. <b>DNS</b> (Domain Name System) links the <b>names</b> humans remember, like <code>www.mysite.com</code>, to the addresses machines use.</p>
${diagDns({ dns: 'DNS server', web: 'Web server', q: 'What is the IP of www.mysite.com?', a: '“192.168.1.30”', connect: 'Alice finally connects to 192.168.1.30' })}
<ol class="steps"><li>Alice asks the <b>DNS server</b> for the IP address of <code>www.mysite.com</code>.</li>
<li>The DNS server looks it up in its list and answers <code>192.168.1.30</code>.</li>
<li>Alice contacts the web server at that address, as if you had typed the IP yourself.</li></ol>
<div class="analogy"><b>📇 Like your phone's contacts</b><br>Honestly, how many numbers do you know by heart? You tap “Mum” and the phone dials the <b>number</b> for you. DNS is the Internet's contact list: you give it a name, it gives back a number (an IP).</div>
<p class="small">In the simulator, DNS exchanges are the <b style="color:#a855f7">purple</b> envelopes.</p>` },
    {
      id: 'setup', title: 'Setting up DNS', html: () => `
<p>You need two things: <b>a DNS server</b> that knows the names, and <b>clients</b> that know whom to ask.</p>
${diagSetup({ server: 'DNS server side', name: 'Name', records: 'Its “A records”: name → IP', client: 'Each client side', dnsField: '“DNS server” field:', clientNote1: 'the DNS server\'s IP', clientNote2: '(not the website\'s!)' })}
<div class="warn"><b>The 3 classic mistakes</b><ul>
<li><b>“no DNS server configured”</b>: the client's DNS field is empty.</li>
<li><b>“not found (NXDOMAIN)”</b>: the server answers, but that name is not in its list (typo?).</li>
<li><b>“DNS server does not respond”</b>: wrong server IP, or server unreachable (gateway, route…).</li></ul></div>
<p>To test only the translation: <code>nslookup www.mysite.com</code> in a terminal.</p>
<div class="reallife"><b>🏡 At home</b><br>Your box acts as DNS for your devices: it relays the questions to your internet provider's servers. The day “no website works” while messaging apps still do, DNS is one of the first suspects.</div>
<div class="tryit"><b>🎯 Exercise</b><p>A DNS server with no records, a client with no DNS: make www.mysite.com work in the browser.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'world', title: 'DNS at Internet scale', html: () => `
<p>In the simulator, a single server knows every name. On the Internet, no server could remember them all. So DNS is organised as a <b>tree</b>, read right to left: <code>www.mysite.com<b>.</b></code></p>
${diagTree({ root: 'root “.”', resolver: 'The resolver (your box, your ISP)', r1: 'asks the root, then .com, then mysite.com', r2: 'and keeps the answer in cache' })}
<ol class="steps"><li>The <b>root</b> servers know who runs <code>.fr</code>, <code>.com</code>…</li>
<li>The <code>.com</code> servers know who runs <code>mysite.com</code>.</li>
<li>The <code>mysite.com</code> server finally knows the address of <code>www.mysite.com</code>.</li></ol>
<p>Your computer doesn't make that trip itself: it asks a <b>resolver</b> (your box's or your provider's), which goes round for it and <b>keeps the answer in cache</b> for a time set by the domain (the DNS TTL). Next time, the answer is instant.</p>
<table class="cmp"><tr><th>Type</th><th>Used for</th><th>Example</th></tr>
<tr><td><b>A</b></td><td>name → IPv4 address (the simulator's kind)</td><td><code>www → 192.168.1.30</code></td></tr>
<tr><td><b>AAAA</b></td><td>name → IPv6 address</td><td><code>www → 2001:db8::30</code></td></tr>
<tr><td><b>CNAME</b></td><td>an alias for another name</td><td><code>blog → www.mysite.com</code></td></tr>
<tr><td><b>MX</b></td><td>the server receiving the domain's e-mail</td><td><code>mysite.com → mail.mysite.com</code></td></tr></table>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'dns', icon: '📇',
  title: { fr: 'Le DNS', en: 'DNS' },
  summary: { fr: 'Le carnet d\'adresses du réseau : comment un nom comme www.monsite.fr devient une adresse IP.', en: 'The network\'s address book: how a name like www.mysite.com becomes an IP address.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : donner un nom au site', en: 'Exercise: giving the site a name' },
      text: { fr: '1) Sur Serveur-DNS, ajoute un enregistrement A : www.monsite.fr → 192.168.1.30 (l\'IP de Serveur-Web). 2) Sur Alice, renseigne le champ « Serveur DNS ». 3) En Simulation, ouvre le navigateur d\'Alice et va sur http://www.monsite.fr. Bonus : regarde l\'ordre des échanges dans l\'onglet Échanges.', en: '1) On DNS-Server, add an A record: www.mysite.com → 192.168.1.30 (Web-Server\'s IP). 2) On Alice, fill in the “DNS server” field. 3) In Simulation, open Alice\'s browser and go to http://www.mysite.com. Bonus: look at the order of the exchanges in the Exchanges tab.' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 280); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const d = topo.addNode('server', 700, 140); d.name = en ? 'DNS-Server' : 'Serveur-DNS'; d.ifaces[0].ip = '192.168.1.2'; d.services.dns.enabled = true;
        const w = topo.addNode('server', 700, 420); w.name = en ? 'Web-Server' : 'Serveur-Web'; w.ifaces[0].ip = '192.168.1.30'; w.services.http.enabled = true;
        w.services.http.page = en ? '<h1>Well done! 🎉</h1><p>You reached this site by its <b>name</b>, thanks to DNS.</p>' : '<h1>Bravo ! 🎉</h1><p>Tu as atteint ce site grâce à son <b>nom</b>, traduit par le DNS.</p>';
        topo.connect(a, sw); topo.connect(d, sw); topo.connect(w, sw);
      },
    },
  },
};
