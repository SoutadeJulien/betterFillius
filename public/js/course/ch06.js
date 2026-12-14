// Chapitre 6 — DNS : traduire les noms en adresses IP
import { svg, txt, box, cable, arrow, dev, step, bubble, C } from './kit.js';

// ---------- Schémas ----------

const diagDns = L => svg(680, 296, `
  ${cable(110, 150, 340, 150)}${cable(340, 150, 570, 70)}${cable(340, 150, 570, 230)}
  ${dev('pc', 110, 150, 'Alice', '192.168.1.10')}${dev('switch', 340, 150)}${dev('server', 570, 70, L.dns, '192.168.1.2')}${dev('server', 570, 230, L.web, '192.168.1.30')}
  ${arrow(140, 120, 530, 62, 'purple', { bend: 60 })}${step(250, 66, 1, C.purple)}${bubble(330, 34, 230, L.q, C.purple)}
  ${arrow(530, 92, 150, 132, 'purple', { bend: -10, dash: false })}${step(390, 106, 2, C.purple)}${txt(430, 132, L.a, { size: 11, weight: 700, fill: C.purple, anchor: 'start' })}
  ${arrow(150, 178, 530, 236, 'green', { bend: -40 })}${step(330, 230, 3, C.green)}${txt(330, 268, L.connect, { size: 11, weight: 700, fill: C.green })}
`);

const diagHosts = L => svg(680, 220, `
  ${box(20, 20, 330, 186, '#f8fafc', '#cbd5e1', 12)}${txt(185, 44, L.file, { weight: 700 })}
  ${box(36, 56, 298, 100, '#0f172a', null, 6)}
  ${txt(48, 78, L.comment, { anchor: 'start', mono: true, size: 11, fill: '#94a3b8' })}
  ${txt(48, 100, '127.0.0.1      localhost', { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(48, 120, '192.168.1.30   ' + L.www, { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(48, 140, '192.168.1.31   ' + L.mail, { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(185, 178, 'Windows : C:\\Windows\\System32\\drivers\\etc\\hosts', { size: 10, mono: true, fill: C.muted })}
  ${txt(185, 196, 'Linux, macOS : /etc/hosts', { size: 10, mono: true, fill: C.muted })}
  ${box(370, 20, 290, 186, '#fef2f2', '#fca5a5', 12)}${txt(515, 44, L.problem, { weight: 700, fill: C.red })}
  ${[L.p1, L.p2, L.p3, L.p4].map((s, i) => txt(386, 74 + i * 22, s, { anchor: 'start', size: 11.5, fill: C.slate })).join('')}
  ${txt(515, 180, L.birth, { weight: 700, size: 12.5, fill: C.red })}
`);

const diagSetup = L => svg(680, 220, `
  ${box(20, 20, 300, 180, '#faf5ff', '#d8b4fe', 12)}${txt(170, 44, L.server, { weight: 700, fill: C.purple })}
  ${box(36, 58, 268, 24, '#f3e8ff', null, 4)}${txt(110, 75, L.name, { size: 11, weight: 700, fill: C.muted })}${txt(240, 75, 'IP', { size: 11, weight: 700, fill: C.muted })}
  ${txt(110, 104, L.www, { mono: true, size: 11.5 })}${txt(240, 104, '192.168.1.30', { mono: true, size: 11.5 })}
  ${txt(110, 130, L.mail, { mono: true, size: 11.5 })}${txt(240, 130, '192.168.1.31', { mono: true, size: 11.5 })}
  ${txt(170, 180, L.records, { size: 11, fill: C.muted })}
  ${box(360, 20, 300, 180, '#eff6ff', '#93c5fd', 12)}${txt(510, 44, L.client, { weight: 700, fill: C.blue })}
  ${txt(380, 84, L.dnsField, { anchor: 'start', size: 12, fill: C.slate })}${box(380, 94, 160, 26, '#fff', '#93c5fd', 5)}${txt(390, 112, '192.168.1.2', { anchor: 'start', mono: true, size: 12 })}
  ${txt(510, 160, L.clientNote1, { size: 11, fill: C.muted })}${txt(510, 178, L.clientNote2, { size: 11, fill: C.muted })}
`);

const diagNslookup = L => svg(680, 186, `
  ${box(20, 16, 400, 156, '#0f172a', null, 10)}
  ${txt(36, 42, 'C:\\Users\\Alice>nslookup ' + L.www, { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(36, 70, 'Server:\u00a0 UnKnown', { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(36, 88, 'Address:\u00a0 192.168.1.2', { anchor: 'start', mono: true, size: 11, fill: '#e2e8f0' })}
  ${txt(36, 122, 'Name:\u00a0\u00a0\u00a0 ' + L.www, { anchor: 'start', mono: true, size: 11, fill: '#86efac' })}
  ${txt(36, 146, 'Address:\u00a0 192.168.1.30', { anchor: 'start', mono: true, size: 11, fill: '#86efac' })}
  ${step(442, 75, 1, C.purple)}${txt(462, 79, L.a1, { anchor: 'start', size: 11.5, fill: C.slate })}
  ${step(442, 118, 2, C.purple)}${txt(462, 122, L.a2, { anchor: 'start', size: 11.5, fill: C.slate })}
  ${step(442, 142, 3, C.green)}${txt(462, 146, L.a3, { anchor: 'start', size: 11.5, fill: C.slate })}
`);

const diagName = L => {
  const part = (x, w, s, col) => `${box(x, 44, w, 44, col + '1a', col, 8)}${txt(x + w / 2, 72, s, { mono: true, size: 18, weight: 700, fill: col })}`;
  const lab = (x, a, b) => `${txt(x, 112, a, { weight: 700, size: 12 })}${txt(x, 130, b, { size: 11, fill: C.muted })}`;
  return svg(680, 200, `
  ${txt(340, 26, L.fqdn, { size: 12.5, weight: 700, fill: C.slate })}
  ${part(50, 100, 'www', C.teal)}${txt(172, 76, '.', { size: 24, weight: 800, fill: C.muted })}
  ${part(195, 150, L.dom, C.blue)}${txt(372, 76, '.', { size: 24, weight: 800, fill: C.muted })}
  ${part(400, 80, L.tld, C.orange)}
  ${part(560, 60, '.', C.purple)}
  ${lab(100, L.l1a, L.l1b)}${lab(270, L.l2a, L.l2b)}${lab(440, L.l3a, L.l3b)}${lab(590, L.l4a, L.l4b)}
  ${arrow(630, 158, 50, 158, 'purple', { dash: false })}${txt(340, 184, L.read, { size: 11.5, fill: C.purple, weight: 600 })}
`);
};

const diagTree = L => svg(680, 260, `
  ${box(280, 16, 120, 36, '#f5f3ff', C.purple, 18)}${txt(340, 39, L.root, { weight: 700, fill: C.purple })}
  ${[['.fr', 150], ['.com', 340], ['.org', 530]].map(([n, x]) => `<line x1="340" y1="52" x2="${x}" y2="96" stroke="#c4b5fd" stroke-width="2"/>${box(x - 50, 96, 100, 32, '#faf5ff', '#c4b5fd', 8)}${txt(x, 117, n, { mono: true, weight: 700 })}`).join('')}
  <line x1="150" y1="128" x2="150" y2="170" stroke="#c4b5fd" stroke-width="2"/>${box(80, 170, 140, 32, '#fff', '#c4b5fd', 8)}${txt(150, 191, L.dom, { mono: true, weight: 700 })}
  <line x1="150" y1="202" x2="150" y2="222" stroke="#c4b5fd" stroke-width="2"/>${txt(150, 240, L.www + ' → 192.168.1.30', { mono: true, size: 11, fill: C.purple })}
  ${box(400, 160, 260, 84, '#f8fafc', '#cbd5e1', 10)}${txt(530, 184, L.resolver, { weight: 700, size: 12 })}${txt(530, 206, L.r1, { size: 11, fill: C.slate })}${txt(530, 226, L.r2, { size: 11, fill: C.slate })}
`);

const diagResolve = L => svg(680, 300, `
  ${dev('pc', 70, 150, 'Alice', '', 50)}${dev('server', 270, 150, L.resolver, L.cache, 54)}
  ${dev('server', 590, 50, L.root, '', 44)}${dev('server', 590, 150, L.tld, '', 44)}${dev('server', 590, 250, L.auth, '', 44)}
  ${arrow(98, 140, 238, 140, 'blue', { dash: false })}${txt(168, 130, '1', { size: 12, weight: 800, fill: C.blue })}
  ${arrow(238, 162, 98, 162, 'blue')}${txt(168, 182, '8', { size: 12, weight: 800, fill: C.blue })}
  ${arrow(302, 132, 562, 56, 'purple', { dash: false })}${arrow(562, 68, 306, 144, 'purple')}${txt(420, 86, '2 · 3', { size: 12, weight: 800, fill: C.purple })}
  ${arrow(306, 146, 562, 146, 'purple', { dash: false })}${arrow(562, 158, 306, 158, 'purple')}${txt(434, 138, '4 · 5', { size: 12, weight: 800, fill: C.purple })}
  ${arrow(302, 168, 562, 244, 'purple', { dash: false })}${arrow(562, 256, 300, 180, 'purple')}${txt(420, 234, '6 · 7', { size: 12, weight: 800, fill: C.purple })}
  ${txt(168, 238, L.rec, { size: 11, weight: 700, fill: C.blue })}${txt(168, 254, L.rec2, { size: 11, fill: C.blue })}
`);

const diagZone = L => {
  const cols = [40, 210, 268, 344];
  const row = (y, cells, col) => cells.map((c, i) => txt(cols[i], y, c, { anchor: 'start', mono: true, size: 11.5, fill: i === 2 ? col : '#e2e8f0', weight: i === 2 ? 700 : 400 })).join('');
  return svg(680, 210, `
  ${box(20, 16, 640, 184, '#0f172a', null, 10)}
  ${txt(40, 40, L.title, { anchor: 'start', mono: true, size: 11.5, fill: '#94a3b8' })}
  ${[[L.nameH, 'TTL', 'Type', L.valH]].map(c => c.map((s, i) => txt(cols[i], 62, s, { anchor: 'start', size: 11, weight: 700, fill: '#94a3b8' })).join('')).join('')}
  ${row(84, [L.dom + '.', '3600', 'NS', 'ns1.' + L.dom + '.'], '#fbbf24')}
  ${row(104, [L.dom + '.', '3600', 'MX', '10 mail.' + L.dom + '.'], '#fb923c')}
  ${row(124, ['www', '3600', 'A', '192.168.1.30'], '#86efac')}
  ${row(144, ['www', '3600', 'AAAA', '2001:db8::30'], '#86efac')}
  ${row(164, ['blog', '3600', 'CNAME', 'www.' + L.dom + '.'], '#c4b5fd')}
  ${row(184, ['mail', '3600', 'A', '192.168.1.31'], '#86efac')}
`);
};

const diagPoison = L => svg(680, 250, `
  ${dev('pc', 70, 125, L.victim, '', 50)}${dev('server', 300, 125, L.resolver, L.bad, 54)}
  ${dev('server', 590, 60, L.real, '', 44)}${dev('laptop', 590, 196, L.attacker, '', 44)}
  ${arrow(330, 110, 562, 64, 'purple', { dash: false })}${txt(430, 74, L.s1, { size: 11, weight: 700, fill: C.purple })}
  ${arrow(562, 192, 332, 142, 'red', { dash: false })}${txt(430, 202, L.s2, { size: 11, weight: 700, fill: C.red })}
  ${arrow(562, 76, 334, 124, 'slate')}${txt(462, 122, L.s3, { anchor: 'start', size: 11, fill: C.muted })}
  ${arrow(270, 125, 102, 125, 'red', { dash: false })}${txt(186, 112, L.s4, { size: 11, weight: 700, fill: C.red })}
`);

// ---------- Quiz ----------

const quizWorldFr = [
  { q: 'Tu changes l\'IP d\'un site, mais certains visiteurs arrivent encore sur l\'ancienne pendant quelques heures. Pourquoi ?', a: ['Le DNS est en panne', 'Les résolveurs ont gardé l\'ancienne réponse en cache, jusqu\'à la fin de son TTL', 'Le site a deux adresses'], ok: 1, why: 'Chaque réponse DNS a une durée de vie. Tant qu\'elle n\'est pas expirée, les résolveurs la resservent sans redemander.' },
  { q: 'Qui fait le « tour » racine → TLD → domaine pour trouver une adresse ?', a: ['Ton ordinateur, à chaque fois', 'Le résolveur (celui de ta box ou de ton FAI)', 'Le serveur racine'], ok: 1, why: 'Ton ordinateur pose une question récursive au résolveur. C\'est lui qui interroge, de façon itérative, la racine, puis le TLD, puis le serveur du domaine.' },
  { q: 'Le serveur racine connaît-il l\'adresse IP de www.monsite.fr ?', a: ['Oui, il connaît tous les noms', 'Non, il sait seulement quels serveurs gèrent .fr', 'Seulement si le site est populaire'], ok: 1, why: 'La racine ne fait que déléguer : elle répond « demande aux serveurs de .fr ». C\'est ce qui permet au système de tenir à l\'échelle d\'Internet.' },
];
const quizWorldEn = [
  { q: 'You change a site\'s IP, but some visitors still reach the old one for a few hours. Why?', a: ['DNS is down', 'Resolvers kept the old answer in cache until its TTL ran out', 'The site has two addresses'], ok: 1, why: 'Every DNS answer has a lifetime. Until it expires, resolvers serve it again without asking.' },
  { q: 'Who makes the root → TLD → domain “tour” to find an address?', a: ['Your computer, every time', 'The resolver (your box\'s or your ISP\'s)', 'The root server'], ok: 1, why: 'Your computer asks the resolver a recursive question. The resolver is the one that queries, iteratively, the root, then the TLD, then the domain\'s server.' },
  { q: 'Does the root server know the IP address of www.mysite.com?', a: ['Yes, it knows every name', 'No, it only knows which servers handle .com', 'Only if the site is popular'], ok: 1, why: 'The root only delegates: it answers “ask the .com servers”. That is what lets the system scale to the whole Internet.' },
];

const quizFinalFr = [
  { q: 'Quel type d\'enregistrement indique où envoyer les e-mails d\'un domaine ?', a: ['A', 'CNAME', 'MX'], ok: 2, why: 'MX = « Mail eXchanger » : il donne le nom du serveur de messagerie du domaine.' },
  { q: 'nslookup répond « *** UnKnown can\'t find www.monsite.fr: Non-existent domain ». Que sais-tu ?', a: ['Le serveur DNS est injoignable', 'Le serveur DNS a bien répondu, mais il n\'a pas ce nom dans ses enregistrements', 'Le champ DNS d\'Alice est vide'], ok: 1, why: 'Pour dire « ce nom n\'existe pas » (NXDOMAIN), il faut que le serveur ait reçu la question et répondu : le réseau marche. Le problème est dans les enregistrements (nom absent, faute de frappe).' },
  { q: 'Le ping vers 192.168.1.30 marche, mais pas le ping vers www.monsite.fr. Où chercher ?', a: ['Le câble', 'La passerelle', 'Le DNS : champ du client, serveur, enregistrement'], ok: 2, why: 'Si l\'IP répond, le réseau est bon jusqu\'à la cible. Seule la traduction du nom pose problème : c\'est le DNS.' },
  { q: 'Dans le champ « Serveur DNS » d\'un client, que faut-il mettre ?', a: ['L\'IP du site web à visiter', 'L\'IP du serveur DNS', 'Le nom du site'], ok: 1, why: 'Le client doit savoir à qui poser ses questions. L\'IP du site, c\'est justement ce que le DNS va lui donner.' },
  { q: 'Qu\'est-ce que l\'empoisonnement de cache DNS ?', a: ['Un serveur DNS trop lent', 'Faire stocker une fausse réponse à un résolveur, qui la ressert ensuite à tous ses clients', 'Un TTL trop long'], ok: 1, why: 'Le pirate glisse une fausse réponse dans le cache du résolveur. Pendant tout le TTL, chaque client qui demande ce nom est envoyé vers la mauvaise adresse.' },
];
const quizFinalEn = [
  { q: 'Which record type says where to send a domain\'s e-mail?', a: ['A', 'CNAME', 'MX'], ok: 2, why: 'MX = “Mail eXchanger”: it gives the name of the domain\'s mail server.' },
  { q: 'nslookup says “*** UnKnown can\'t find www.mysite.com: Non-existent domain”. What do you know?', a: ['The DNS server is unreachable', 'The DNS server did answer, but that name isn\'t in its records', 'Alice\'s DNS field is empty'], ok: 1, why: 'To say “this name doesn\'t exist” (NXDOMAIN), the server must have received the question and replied: the network works. The problem is in the records (missing name, typo).' },
  { q: 'Pinging 192.168.1.30 works, but pinging www.mysite.com doesn\'t. Where do you look?', a: ['The cable', 'The gateway', 'DNS: client field, server, record'], ok: 2, why: 'If the IP answers, the network is fine all the way to the target. Only the name translation fails: that\'s DNS.' },
  { q: 'What goes in a client\'s “DNS server” field?', a: ['The IP of the website to visit', 'The IP of the DNS server', 'The site\'s name'], ok: 1, why: 'The client must know whom to ask. The site\'s IP is precisely what DNS will give it.' },
  { q: 'What is DNS cache poisoning?', a: ['A DNS server that is too slow', 'Getting a resolver to store a fake answer, which it then serves to all its clients', 'A TTL that is too long'], ok: 1, why: 'The attacker slips a fake answer into the resolver\'s cache. For the whole TTL, every client asking for that name is sent to the wrong address.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi le DNS ?', html: () => `
<p class="lead">Tu n'as jamais tapé une suite de chiffres pour aller sur un site, et heureusement. Pourtant, tout ce qu'on a vu jusqu'ici repose sur des <b>adresses IP</b> : un paquet ne part nulle part sans adresse de destination. Il faut donc, quelque part, quelqu'un qui transforme <code>www.monsite.fr</code> en <code>192.168.1.30</code>.</p>
<p>Ce quelqu'un, c'est le <b>DNS</b> (Domain Name System, « système de noms de domaine »). Son travail tient en une phrase : on lui donne un <b>nom</b>, il rend une <b>adresse IP</b>. Cette opération s'appelle la <b>résolution de nom</b>.</p>
${diagDns({ dns: 'Serveur DNS', web: 'Serveur Web', q: 'Quelle est l\'IP de www.monsite.fr ?', a: '« 192.168.1.30 »', connect: 'Alice se connecte enfin à 192.168.1.30' })}
<ol class="steps"><li>Alice veut ouvrir <code>www.monsite.fr</code>. Avant tout, elle demande au <b>serveur DNS</b> : « quelle est l'IP de ce nom ? »</li>
<li>Le serveur DNS cherche dans ses enregistrements et répond <code>192.168.1.30</code>.</li>
<li>Alice contacte le serveur web à cette adresse, exactement comme si tu avais tapé l'IP toi-même.</li></ol>
<p>Note bien l'ordre : la question DNS passe <b>avant</b> tout le reste. Si elle échoue, Alice ne sait même pas à qui envoyer sa demande de page, et rien ne part vers le serveur web.</p>

<h3>Pourquoi ne pas utiliser directement les IP ?</h3>
<p>On pourrait, et ça marche : tape <code>http://192.168.1.30</code> dans le navigateur du simulateur, tu verras. Mais il y a trois bonnes raisons d'avoir des noms :</p>
<ul><li><b>Les humains retiennent mal les chiffres.</b> <code>wikipedia.org</code> se retient, une adresse IP beaucoup moins.</li>
<li><b>Les adresses changent.</b> Un site déménage chez un autre hébergeur, son IP change. Si tout le monde utilisait l'IP, tous les liens casseraient. Avec un nom, il suffit de mettre à jour l'enregistrement DNS : les visiteurs ne voient rien.</li>
<li><b>Un nom peut cacher plusieurs machines.</b> Les gros sites répondent avec des adresses différentes selon le pays ou la charge. Le nom reste le même pour tout le monde.</li></ul>

<h3>L'ancêtre : le fichier hosts</h3>
<p>Le besoin est apparu dès les débuts d'Internet (le réseau ARPANET, dans les années 1970). À l'époque, la solution était toute simple : un fichier texte, une ligne par machine, « adresse, puis nom ». Chaque ordinateur en gardait une copie.</p>
${diagHosts({ file: 'Le fichier hosts', comment: '# IP           nom', www: 'www.monsite.fr', mail: 'mail.monsite.fr', problem: 'Pourquoi ça n\'a pas tenu', p1: 'Un seul fichier pour tout le réseau,', p2: 'recopié régulièrement partout.', p3: 'Des milliers de machines plus tard :', p4: 'énorme, et jamais à jour.', birth: '1983 : naissance du DNS' })}
<p>Ce fichier était tenu à jour par un seul organisme, et chaque machine devait le retélécharger régulièrement. Avec quelques centaines d'ordinateurs, ça passait. Avec des milliers, puis des millions, c'était intenable : le fichier grossissait sans cesse, il y avait des conflits de noms, et les copies étaient toujours en retard. Le DNS a été conçu pour remplacer ce fichier unique par un <b>annuaire réparti</b> entre des milliers de serveurs, chacun responsable d'un petit morceau.</p>
<p>Le fichier hosts n'a pas disparu pour autant : il existe encore sur ton ordinateur, et il est en général consulté <b>avant</b> le DNS. On s'en sert pour des tests (forcer un nom vers une machine de développement), et certains logiciels malveillants le modifient pour détourner des sites. La ligne <code>127.0.0.1 localhost</code> en est l'exemple classique : <code>localhost</code> désigne toujours ta propre machine. Le simulateur connaît d'ailleurs ce nom sans rien demander à personne : essaie <code>ping localhost</code>.</p>

<div class="keypoint"><b>À retenir</b><ul>
<li>Le DNS traduit un <b>nom</b> en <b>adresse IP</b> : c'est la résolution de nom.</li>
<li>La question DNS passe <b>avant</b> la connexion au site. Pas de réponse, pas de connexion.</li>
<li>Avant le DNS, un simple fichier <b>hosts</b> faisait ce travail. Il existe toujours et passe en général en premier.</li></ul></div>
<p class="small">Dans le simulateur, les échanges DNS sont les enveloppes <b style="color:#a855f7">violettes</b>.</p>` },
    {
      id: 'setup', title: 'Mettre en place un DNS', html: () => `
<p>Passons à la pratique. Pour que le nom <code>www.monsite.fr</code> fonctionne sur un petit réseau, il faut deux choses : <b>un serveur DNS</b> qui connaît ce nom, et des <b>clients</b> qui savent à qui poser la question.</p>
${diagSetup({ server: 'Côté serveur DNS', name: 'Nom', www: 'www.monsite.fr', mail: 'mail.monsite.fr', records: 'Ses « enregistrements A » : nom → IP', client: 'Côté chaque client', dnsField: 'Champ « Serveur DNS » :', clientNote1: 'l\'IP du serveur DNS', clientNote2: '(pas celle du site web !)' })}

<h3>Côté serveur : les enregistrements</h3>
<p>Un serveur DNS, c'est d'abord une liste. Chaque ligne s'appelle un <b>enregistrement</b> (en anglais <i>record</i>). Le type le plus courant est l'enregistrement <b>A</b> (pour <i>Address</i>) : il associe un nom à une adresse IPv4. C'est le seul type que gère le simulateur, et c'est déjà l'essentiel. On verra les autres types un peu plus loin.</p>
<p>Le serveur DNS est une machine comme une autre : il a sa propre adresse IP (ici <code>192.168.1.2</code>), et il écoute les questions sur le <b>port 53</b>, en UDP (et parfois en TCP, on le verra au chapitre 8). Ne t'inquiète pas pour ces deux mots, le chapitre 8 les explique : retiens juste que « port 53 » veut dire « le service DNS de cette machine ».</p>

<h3>Côté client : le champ « Serveur DNS »</h3>
<p>Chaque client a un réglage de plus que les trois que tu connais (IP, masque, passerelle) : l'adresse du <b>serveur DNS</b> à interroger. C'est le quatrième réglage réseau indispensable d'un poste.</p>
<div class="warn"><b>La confusion n°1</b><br>Dans le champ DNS du client, on met l'IP du <b>serveur DNS</b> (<code>192.168.1.2</code>), pas celle du site web (<code>192.168.1.30</code>). Le client ne connaît pas encore l'IP du site : c'est justement ce qu'il va demander au DNS.</div>
<p>Et si le serveur DNS est dans un autre réseau (c'est le cas chez toi : le DNS de ton fournisseur est loin sur Internet) ? Aucun problème, la question DNS est un paquet comme un autre : elle passe par la <b>passerelle</b> et les routeurs. Mais cela veut dire qu'une passerelle mal réglée casse aussi le DNS.</p>

<h3>Ce qui circule vraiment</h3>
<p>Quand Alice ouvre <code>http://www.monsite.fr</code>, l'onglet Échanges montre, dans l'ordre :</p>
<ol class="steps"><li>Un <b>ARP</b> pour trouver la MAC du serveur DNS (s'il n'est pas déjà dans la table ARP).</li>
<li>La <b>requête DNS</b> : « DNS requête A « www.monsite.fr » », d'Alice vers 192.168.1.2.</li>
<li>La <b>réponse DNS</b> : « DNS réponse « www.monsite.fr » → 192.168.1.30 ».</li>
<li>Un nouvel <b>ARP</b>, cette fois pour la MAC du serveur web.</li>
<li>Enfin la connexion au site (TCP puis HTTP, chapitres 8 et 9).</li></ol>
<p>Une page web demande donc au moins deux conversations avec deux serveurs différents. C'est pour ça que, quand « un site ne marche pas », il faut savoir distinguer « le nom n'est pas traduit » de « le site ne répond pas ».</p>
<div class="reallife"><b>🏡 Chez toi</b><br>C'est ta box qui sert de DNS à tes appareils : elle relaie les questions vers les serveurs de ton fournisseur d'accès. Le jour où « plus aucun site ne marche » alors que les applis de messagerie tournent encore, le DNS fait partie des premiers suspects.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Un serveur DNS sans enregistrement, un client sans DNS : ajoute l'enregistrement A de www.monsite.fr, renseigne le champ DNS d'Alice, puis ouvre le site dans son navigateur. Regarde ensuite l'ordre des échanges.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'nslookup', title: 'nslookup et les erreurs classiques', html: () => `
<p>Quand un site ne s'ouvre pas, le navigateur mélange tout : DNS, connexion, serveur web. Pour tester <b>seulement</b> la traduction du nom, il existe un outil dédié, présent sur tous les systèmes et dans le simulateur : <code>nslookup</code> (<i>name server lookup</i>, « interroger le serveur de noms »).</p>

<h3>Lire une réponse qui marche</h3>
${diagNslookup({ www: 'www.monsite.fr', a1: 'le serveur interrogé (nom, IP)', a2: 'le nom demandé', a3: 'la réponse : son IP' })}
<p>Comme tout le terminal du simulateur, <code>nslookup</code> répond en anglais, exactement comme sur un PC Windows : autant t'habituer tout de suite aux vrais messages.</p>
<ol class="steps"><li>Les lignes <code>Server:</code> et <code>Address:</code> du haut te disent <b>à qui</b> la question a été posée : le nom du serveur DNS, puis son adresse IP. Cette adresse, c'est la valeur du champ DNS de la machine. Si ce n'est pas celle que tu attendais, tu as déjà trouvé ton problème.</li>
<li>Ensuite, <code>Name:</code> rappelle le nom tel qu'il a été demandé. Vérifie-le : une lettre en trop ou en moins et c'est un autre nom.</li>
<li>Enfin, la seconde ligne <code>Address:</code> donne l'adresse IP obtenue. Compare-la à l'IP réelle du serveur : un enregistrement peut exister mais être faux (une IP mal recopiée, par exemple).</li></ol>
<h3>Pourquoi « Server: UnKnown » ?</h3>
<p>Ce <code>UnKnown</code> (« inconnu ») inquiète souvent les débutants, à tort. Pour afficher un joli nom de serveur, <code>nslookup</code> fait d'abord une <b>recherche inverse</b> : il demande au serveur DNS « quel est le nom de l'adresse 192.168.1.2 ? » (un enregistrement de type PTR, on en reparle plus loin). Le serveur du simulateur ne gère pas ces recherches inverses, comme beaucoup de box internet. <code>nslookup</code> écrit alors <code>UnKnown</code> à la place du nom. Ce n'est pas une erreur : ce qui compte, c'est l'adresse juste en dessous, et la réponse qui suit.</p>
<p>Sur un vrai ordinateur, tu verras aussi souvent la mention <code>Non-authoritative answer:</code> (« réponse ne faisant pas autorité ») juste avant <code>Name:</code>. Pas de panique : cela veut seulement dire que la réponse vient d'un résolveur (souvent de son cache), et pas directement du serveur officiel du domaine. C'est le cas le plus courant, et c'est normal. Dans le simulateur, elle n'apparaît pas : le serveur DNS y fait lui-même autorité pour ses propres enregistrements.</p>

<h3>Les trois erreurs classiques</h3>
<p>Chaque message correspond à une situation précise. Apprends à les distinguer, ça fait gagner beaucoup de temps.</p>
<table class="cmp"><tr><th>Message de nslookup</th><th>Ce qui s'est passé</th><th>Dans les Échanges</th><th>Que vérifier</th></tr>
<tr><td><code>*** Default servers are not available</code><br><span class="small">« aucun serveur par défaut disponible »</span></td><td>Le client ne sait pas à qui demander</td><td>rien du tout : aucune requête ne part</td><td>le champ « Serveur DNS » du client</td></tr>
<tr><td><code>*** UnKnown can't find www.monsite.fr: Non-existent domain</code><br><span class="small">« UnKnown (le serveur) ne trouve pas ce nom : domaine inexistant » (NXDOMAIN)</span></td><td>Le serveur a reçu la question et a répondu : « ce nom n'existe pas chez moi »</td><td>une requête violette, puis une réponse</td><td>l'orthographe du nom, les enregistrements du serveur</td></tr>
<tr><td><code>DNS request timed out.</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;timeout was 6 seconds.</code><br><code>*** Request to UnKnown timed-out</code><br><span class="small">« la requête DNS a expiré, après 6 secondes d'attente »</span></td><td>La question est partie, aucune réponse n'est revenue</td><td>une requête, puis le silence</td><td>l'IP du serveur DNS, son service DNS activé, la route</td></tr></table>
<p><b>NXDOMAIN</b> signifie <i>Non-eXistent DOMAIN</i>, « domaine inexistant » : c'est exactement le <code>Non-existent domain</code> de la deuxième ligne. C'est une erreur « rassurante » d'une certaine façon : elle prouve que le réseau fonctionne jusqu'au serveur DNS, puisqu'il a répondu. Le problème est dans le contenu.</p>
<p>Le cas <code>timed out</code> (« délai dépassé »), au contraire, est un problème de réseau ou de service : le client a mis la bonne adresse… ou pas. Si l'adresse indiquée n'est attribuée à personne dans le réseau local, le message est le même, mais les Échanges te mettent sur la piste : tu n'y vois que des requêtes ARP restées sans réponse, la question DNS n'est même pas partie. Si la machine existe mais que son service DNS est désactivé, la question arrive et personne ne l'écoute : silence, puis délai dépassé.</p>
<h3>Et le ping, avec un nom qui ne se traduit pas ?</h3>
<p><code>ping</code> et <code>tracert</code> passent eux aussi par le DNS quand tu leur donnes un nom. Si la traduction échoue (champ DNS vide, nom inexistant ou serveur muet), ils n'envoient aucun paquet et s'arrêtent tout de suite :</p>
<p><code>Ping request could not find host www.monsite.fr. Please check the name and try again.</code><br><span class="small">« la requête ping n'a pas trouvé l'hôte www.monsite.fr. Vérifie le nom et réessaie. »</span></p>
<p><code>Unable to resolve target system name www.monsite.fr.</code> <span class="small">(avec <code>tracert</code> : « impossible de traduire le nom du système cible »)</span></p>
<p>Ce message ne dit pas <b>pourquoi</b> la traduction a échoué : c'est <code>nslookup</code> qui te le dira.</p>

<h3>Un exemple de dépannage, pas à pas</h3>
<p>Alice ne peut pas ouvrir <code>www.monsite.fr</code>. Voici la démarche :</p>
<ol class="steps"><li><code>ping 192.168.1.30</code> : ça répond. Le réseau jusqu'au serveur web est bon.</li>
<li><code>ping www.monsite.fr</code> : <code>Ping request could not find host www.monsite.fr. Please check the name and try again.</code> Donc le problème vient de la traduction du nom.</li>
<li><code>nslookup www.monsite.fr</code> : <code>Server:  UnKnown</code>, <code>Address:  192.168.1.20</code>, puis <code>DNS request timed out.</code> Le serveur interrogé ne répond pas.</li>
<li>Le serveur DNS est en <code>192.168.1.2</code>, pas <code>.20</code> : faute de frappe dans le champ DNS d'Alice. On corrige, on relance : tout marche.</li></ol>
<div class="keypoint"><b>À retenir</b><ul>
<li>« Le ping par IP marche, pas par le nom » : c'est le DNS, à coup sûr.</li>
<li><code>nslookup</code> montre le serveur interrogé (<code>Server</code>/<code>Address</code>), le nom (<code>Name</code>) et la réponse (<code>Address</code>) : vérifie les trois. <code>UnKnown</code> n'est pas une erreur.</li>
<li><code>Non-existent domain</code> (NXDOMAIN) = le serveur a répondu « je ne connais pas » ; <code>DNS request timed out.</code> = la question s'est perdue ; <code>Default servers are not available</code> = champ DNS vide.</li></ul></div><div class="tryit"><b>🛠️ À toi de jouer : l'enquête</b><p>Cette fois, le DNS est en place… mais le site ne s'ouvre pas, et deux erreurs se cachent. Ne touche à rien avant d'avoir interrogé le DNS avec <code>nslookup</code> : chaque message te dit à quelle étape ça casse.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
` },
    {
      id: 'names', title: 'Des noms rangés en arbre', html: () => `
<p>Dans le simulateur, tu peux mettre n'importe quel nom dans un serveur DNS, même <code>toto</code>. Sur Internet, en revanche, les noms suivent une organisation stricte. C'est elle qui permet à des milliers de serveurs de se partager le travail sans jamais se marcher dessus.</p>

<h3>Un nom se lit de droite à gauche</h3>
<p>Prenons <code>www.monsite.fr</code>. Les points séparent des <b>étiquettes</b>, et chaque étiquette à gauche est « à l'intérieur » de celle de droite. C'est l'inverse d'une adresse postale française, où on va du plus précis (le nom) au plus général (la ville). Ici, le plus général est à droite.</p>
${diagName({ fqdn: 'Le nom complet (FQDN) : www.monsite.fr.', dom: 'monsite', tld: 'fr', l1a: 'sous-domaine', l1b: 'ici, le nom d\'hôte', l2a: 'domaine', l2b: '2e niveau, réservé', l3a: 'TLD', l3b: 'domaine de 1er niveau', l4a: 'racine', l4b: 'le point final', read: 'Lecture DNS : de droite à gauche, du plus général au plus précis' })}
<ul><li><b>La racine</b> est tout en haut de l'arbre. Elle n'a pas de nom : on la note par un simple point « . ». On l'écrit rarement, mais elle est toujours là.</li>
<li><b>Les TLD</b> (<i>Top-Level Domains</i>, domaines de premier niveau) sont juste sous la racine. Il en existe deux grandes familles : les TLD <b>nationaux</b>, de deux lettres (<code>.fr</code>, <code>.be</code>, <code>.ch</code>, <code>.ca</code>), et les TLD <b>génériques</b> (<code>.com</code>, <code>.org</code>, <code>.net</code>, et des plus récents comme <code>.paris</code> ou <code>.bzh</code>).</li>
<li><b>Le domaine de second niveau</b> (<code>monsite</code>) est celui qu'on « achète ». En réalité on le loue, à l'année, auprès d'un bureau d'enregistrement (<i>registrar</i>), qui le déclare auprès de l'organisme gérant le TLD. Pour <code>.fr</code>, c'est l'AFNIC.</li>
<li><b>Les sous-domaines</b> (<code>www</code>, <code>mail</code>, <code>blog</code>…) sont créés librement par le propriétaire du domaine, sans rien demander à personne. Il peut même en empiler : <code>intranet.paris.monsite.fr</code>.</li></ul>

<h3>Le FQDN : le nom complet</h3>
<p>Un <b>FQDN</b> (<i>Fully Qualified Domain Name</i>, nom de domaine pleinement qualifié) est un nom écrit en entier, de l'hôte jusqu'à la racine : <code>www.monsite.fr.</code> avec le point final. Il désigne une machine sans aucune ambiguïté, où que tu sois.</p>
<p>Pourquoi préciser « complet » ? Parce qu'en entreprise, on tape souvent des noms courts. Sur le réseau de <code>monsite.fr</code>, taper <code>intranet</code> suffit souvent : l'ordinateur complète tout seul avec un suffixe configuré et essaie <code>intranet.monsite.fr</code>. Le nom court n'a de sens qu'à l'intérieur de l'entreprise ; le FQDN, lui, a le même sens partout.</p>
<p>Dans la vie courante, on omet le point final : <code>www.monsite.fr</code> est compris comme <code>www.monsite.fr.</code> Mais dans la configuration d'un serveur DNS, ce point compte vraiment : sans lui, le serveur peut ajouter le nom du domaine à la suite, et <code>www.monsite.fr</code> deviendrait <code>www.monsite.fr.monsite.fr</code>. C'est une erreur réelle et fréquente chez les débutants qui configurent leur première zone.</p>

<h3>Quelques règles sur les noms</h3>
<ul><li>Les majuscules ne comptent pas : <code>WWW.MonSite.FR</code> et <code>www.monsite.fr</code> sont le même nom.</li>
<li>Une étiquette fait au maximum 63 caractères ; elle contient des lettres, des chiffres et des tirets (pas d'espace, pas de tiret au début ni à la fin).</li>
<li><code>www</code> n'a rien d'obligatoire : c'est une simple habitude historique. <code>monsite.fr</code> et <code>www.monsite.fr</code> sont deux noms différents, qui peuvent pointer vers la même machine… ou pas.</li></ul>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un nom DNS se lit de <b>droite à gauche</b> : racine « . », TLD, domaine, sous-domaine.</li>
<li>Le <b>FQDN</b> est le nom complet jusqu'à la racine, point final compris.</li>
<li>Chaque niveau est géré par quelqu'un de différent : c'est ce qui rend le système <b>réparti</b>.</li></ul></div>` },
    {
      id: 'world', title: 'Le DNS à l\'échelle d\'Internet', html: () => `
<p>Dans le simulateur, un seul serveur connaît tous les noms. Sur Internet, il y a des centaines de millions de noms de domaine, qui changent en permanence : aucun serveur ne pourrait tous les retenir. L'arbre de la leçon précédente sert justement à découper le travail.</p>
${diagTree({ root: 'racine « . »', dom: 'monsite.fr', www: 'www.monsite.fr', resolver: 'Le résolveur (ta box, ton FAI)', r1: 'interroge la racine, puis .fr, puis monsite.fr', r2: 'et garde la réponse en cache' })}
<p>Chaque nœud de l'arbre ne connaît que ses enfants directs. On dit qu'il leur <b>délègue</b> la suite :</p>
<ol class="steps"><li>Les serveurs <b>racine</b> savent quels serveurs gèrent <code>.fr</code>, <code>.com</code>, etc. Il en existe 13 « identités » (de <code>a.root-servers.net</code> à <code>m.root-servers.net</code>), recopiées en plus de 2 000 exemplaires dans le monde : chaque identité garde la même adresse partout, et ta question part vers l'exemplaire le plus proche (une technique appelée <i>anycast</i>).</li>
<li>Les serveurs de <code>.fr</code> savent quels serveurs gèrent <code>monsite.fr</code>. Ils ne connaissent pas <code>www.monsite.fr</code>.</li>
<li>Les serveurs de <code>monsite.fr</code> connaissent enfin l'adresse de <code>www.monsite.fr</code>. On dit qu'ils font <b>autorité</b> sur ce domaine : ce sont eux qui ont la réponse officielle.</li></ol>

<h3>Le résolveur : celui qui fait le tour pour toi</h3>
<p>Ton ordinateur ne fait pas ce parcours lui-même. Il pose sa question à un <b>résolveur</b> : un serveur DNS dont le métier est d'aller chercher les réponses. C'est celui de ta box, de ton fournisseur, ou un résolveur public. Voici toute l'histoire, sans cache :</p>
${diagResolve({ resolver: 'Résolveur', cache: 'avec un cache', root: 'Racine', tld: 'Serveur .fr', auth: 'monsite.fr', rec: 'récursive :', rec2: '« donne-moi la réponse »' })}
<ol class="steps"><li>Alice demande au résolveur : « IP de <code>www.monsite.fr</code> ? »</li>
<li>Le résolveur pose la question à un serveur racine…</li>
<li>… qui répond : « je ne sais pas, mais voici les serveurs de <code>.fr</code> ».</li>
<li>Le résolveur demande aux serveurs de <code>.fr</code>…</li>
<li>… qui répondent : « voici les serveurs de <code>monsite.fr</code> ».</li>
<li>Le résolveur demande aux serveurs de <code>monsite.fr</code>…</li>
<li>… qui répondent enfin : « <code>192.168.1.30</code> ».</li>
<li>Le résolveur transmet la réponse à Alice, et la garde en mémoire.</li></ol>
<p>Deux façons de poser une question apparaissent ici, et c'est un classique des examens :</p>
<ul><li>La question d'Alice au résolveur est <b>récursive</b> : « débrouille-toi, et rapporte-moi la réponse finale ». Alice envoie une question et attend une seule réponse.</li>
<li>Les questions du résolveur aux autres serveurs sont <b>itératives</b> : chacun répond ce qu'il sait, souvent un simple renvoi (« va voir là-bas »), et c'est au résolveur de poursuivre.</li></ul>
<p>Pourquoi ne pas tout faire en récursif ? Parce que les serveurs racine et ceux des TLD seraient écrasés s'ils devaient mener l'enquête pour toute la planète. En se contentant de renvoyer vers le niveau suivant, ils restent rapides et simples.</p>

<h3>Le cache et le TTL</h3>
<p>Huit messages pour une seule adresse, ce serait lent s'il fallait recommencer à chaque clic. Heureusement, le résolveur garde chaque réponse dans son <b>cache</b>. Si ton voisin demande le même nom une minute après toi, il obtient la réponse immédiatement, sans un seul message vers la racine. Le résolveur garde aussi en cache les adresses des serveurs de <code>.fr</code> : la prochaine fois qu'on lui demande un autre nom en <code>.fr</code>, il saute la racine.</p>
<p>Combien de temps garder une réponse ? C'est le propriétaire du domaine qui décide, avec le <b>TTL</b> (<i>Time To Live</i>, durée de vie) inscrit dans chaque enregistrement, en secondes. Attention, ce TTL n'a rien à voir avec celui des paquets IP du chapitre 4 : même nom, idée voisine (« combien de temps ça vit »), mais c'est un autre champ.</p>
<p><b>Exemple chiffré.</b> L'enregistrement de <code>www.monsite.fr</code> a un TTL de <code>3600</code> secondes, soit 1 heure. À 10 h 00, un résolveur récupère la réponse. Jusqu'à 11 h 00, il la ressert sans redemander. À 10 h 30, le propriétaire change l'IP du site. Les clients de ce résolveur verront l'ancienne adresse jusqu'à 11 h 00 au pire. D'où le conseil des administrateurs : avant un déménagement de serveur, baisser le TTL (à 300 secondes, par exemple) quelques jours à l'avance, pour que le changement se propage vite.</p>
<p>Ton ordinateur a lui aussi un petit cache DNS. Sous Windows, <code>ipconfig /displaydns</code> l'affiche et <code>ipconfig /flushdns</code> le vide : c'est utile quand un site a changé d'adresse et que ta machine s'accroche à l'ancienne. (Ces deux options n'existent pas dans le simulateur, qui n'a pas de cache DNS.)</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>L'arbre DNS délègue : racine → TLD → domaine. Seul le serveur du domaine fait <b>autorité</b>.</li>
<li>Client → résolveur : question <b>récursive</b>. Résolveur → serveurs : questions <b>itératives</b>.</li>
<li>Le <b>cache</b> évite de refaire le tour ; le <b>TTL</b> fixe combien de temps une réponse est gardée.</li></ul></div>
<div data-quiz></div>`, quiz: quizWorldFr },
    {
      id: 'records', title: 'Les types d\'enregistrements', html: () => `
<p>Jusqu'ici, on n'a utilisé que des enregistrements <b>A</b> : un nom, une adresse IPv4. Mais un serveur DNS sait répondre à bien d'autres questions : « où envoyer le courrier de ce domaine ? », « qui gère ce domaine ? », « quel est le nom de cette adresse IP ? ». Chaque type de question a son type d'enregistrement.</p>
<p>Voici à quoi ressemble la <b>zone</b> d'un domaine, c'est-à-dire l'ensemble de ses enregistrements, telle qu'on l'écrit sur un serveur DNS classique :</p>
${diagZone({ title: '; zone monsite.fr', nameH: 'Nom', valH: 'Valeur', dom: 'monsite.fr' })}
<p>Chaque ligne contient un nom, un TTL (ici 3600 secondes partout), un type et une valeur. Passons les types en revue.</p>
<table class="cmp"><tr><th>Type</th><th>Sert à</th><th>Exemple</th></tr>
<tr><td><b>A</b></td><td>nom → adresse IPv4 (le seul type du simulateur)</td><td><code>www → 192.168.1.30</code></td></tr>
<tr><td><b>AAAA</b></td><td>nom → adresse IPv6 (quatre A, car une IPv6 est quatre fois plus longue)</td><td><code>www → 2001:db8::30</code></td></tr>
<tr><td><b>CNAME</b></td><td>un alias : « ce nom est un autre nom pour… »</td><td><code>blog → www.monsite.fr</code></td></tr>
<tr><td><b>MX</b></td><td>le serveur qui reçoit les e-mails du domaine, avec une priorité</td><td><code>monsite.fr → 10 mail.monsite.fr</code></td></tr>
<tr><td><b>NS</b></td><td>les serveurs DNS qui font autorité sur le domaine</td><td><code>monsite.fr → ns1.monsite.fr</code></td></tr>
<tr><td><b>PTR</b></td><td>le chemin inverse : adresse IP → nom</td><td><code>192.168.1.30 → www.monsite.fr</code></td></tr></table>

<h3>Quelques précisions utiles</h3>
<p><b>CNAME.</b> Quand un résolveur demande <code>blog.monsite.fr</code>, le serveur répond « c'est un alias de <code>www.monsite.fr</code> », et la recherche continue sur ce nouveau nom jusqu'à trouver un enregistrement A. L'intérêt : si l'IP du serveur change, on ne modifie qu'une seule ligne (celle de <code>www</code>), et tous les alias suivent.</p>
<p><b>MX.</b> Quand quelqu'un écrit à <code>contact@monsite.fr</code>, son serveur de messagerie demande au DNS « quel est le MX de <code>monsite.fr</code> ? ». Le nombre devant le nom (10) est une <b>priorité</b> : s'il y a plusieurs MX, on essaie d'abord celui qui a le plus petit nombre. Un MX désigne un <b>nom</b>, jamais directement une IP : il faut ensuite un enregistrement A (ou AAAA) pour ce nom.</p>
<p><b>NS.</b> Ce sont eux qui réalisent la délégation vue à la leçon précédente. Les serveurs de <code>.fr</code> gardent des enregistrements NS pour <code>monsite.fr</code> : c'est leur façon de dire « pour ce domaine, va voir ces serveurs-là ».</p>
<p><b>PTR.</b> La résolution <b>inverse</b> sert surtout aux outils et aux journaux : un serveur qui voit arriver une connexion depuis une IP peut demander « à quel nom correspond-elle ? ». Petite curiosité : pour rester dans la logique « de droite à gauche », l'adresse est écrite à l'envers, dans un domaine spécial : <code>30.1.168.192.in-addr.arpa</code>. Les serveurs de messagerie s'en servent aussi pour repérer les expéditeurs douteux.</p>
<div class="warn"><b>Le simulateur ne gère que les enregistrements A</b><br>Ses requêtes s'affichent « DNS requête A ». Les autres types sont à connaître pour la culture réseau et les examens, mais tu ne pourras pas les créer dans le simulateur.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>A</b> / <b>AAAA</b> : nom → IPv4 / IPv6. <b>CNAME</b> : alias. <b>MX</b> : courrier. <b>NS</b> : serveurs du domaine. <b>PTR</b> : IP → nom.</li>
<li>Chaque enregistrement porte son propre <b>TTL</b>.</li></ul></div>` },
    {
      id: 'security', title: 'DNS et sécurité, récapitulatif', html: () => `
<p>Le DNS a été conçu en 1983, dans un Internet où tout le monde se connaissait. Il n'a été prévu ni pour vérifier que les réponses sont authentiques, ni pour les cacher. Or toute ta navigation commence par une question DNS. Celui qui contrôle les réponses contrôle donc où tu vas. Voici les idées principales, sans entrer dans la technique.</p>

<h3>L'empoisonnement de cache</h3>
<p>Souviens-toi : le résolveur garde les réponses en cache et les ressert à tous ses clients. Un pirate peut essayer d'y glisser une <b>fausse réponse</b>.</p>
${diagPoison({ victim: 'Clients', resolver: 'Résolveur', bad: 'cache : www → IP du pirate', real: 'Vrai serveur', attacker: 'Pirate', s1: '1. question', s2: '2. fausse réponse, plus rapide', s3: '3. vraie réponse : trop tard', s4: 'IP du pirate' })}
<ol class="steps"><li>Le résolveur pose une question au vrai serveur du domaine.</li>
<li>Avant que la vraie réponse arrive, le pirate envoie au résolveur une réponse fabriquée, qui fait croire qu'elle vient du vrai serveur. Les requêtes DNS circulent en UDP, sans connexion préalable, ce qui rend la chose possible.</li>
<li>Le résolveur accepte la première réponse qui semble correspondre. La vraie arrive trop tard et est ignorée.</li>
<li>Pendant tout le TTL, chaque client qui demande ce nom est envoyé vers la machine du pirate, qui peut imiter le vrai site.</li></ol>
<p>Pour que sa fausse réponse soit acceptée, le pirate doit deviner certains détails de la question, notamment son <b>numéro d'identification</b> (dans le simulateur, regarde le détail d'une requête DNS : tu verras un numéro « #… ») et le port utilisé. Les résolveurs modernes tirent ces valeurs au hasard pour rendre la devinette quasi impossible. La protection de fond s'appelle <b>DNSSEC</b> : les réponses sont <b>signées</b> par le propriétaire du domaine, et un résolveur peut vérifier la signature. Une réponse fabriquée n'a pas de signature valide.</p>

<h3>Le détournement de la configuration</h3>
<p>Plus simple encore : au lieu de tromper le résolveur, on change le résolveur. Un logiciel malveillant peut modifier le champ DNS de ton ordinateur, ou le fichier hosts. Un faux serveur DHCP (chapitre suivant) peut distribuer l'adresse d'un DNS pirate à tout un réseau. Tes questions partent alors directement chez l'attaquant.</p>

<h3>Le DNS chiffré</h3>
<p>Par défaut, les questions DNS voyagent <b>en clair</b> : n'importe qui sur le trajet (le Wi-Fi public d'un café, par exemple) peut voir la liste des sites que tu consultes, même si les pages elles-mêmes sont chiffrées. Deux techniques récentes chiffrent les échanges entre ton appareil et le résolveur :</p>
<ul><li><b>DoT</b> (<i>DNS over TLS</i>) : le DNS dans un tunnel chiffré, sur un port dédié (853).</li>
<li><b>DoH</b> (<i>DNS over HTTPS</i>) : le DNS caché dans du trafic web chiffré ordinaire, sur le port 443 du HTTPS. Les navigateurs récents le proposent dans leurs réglages.</li></ul>
<p>Attention à ne pas confondre : le chiffrement protège la <b>confidentialité</b> du trajet (personne ne lit tes questions), DNSSEC protège l'<b>authenticité</b> des réponses (personne ne les falsifie). Ce sont deux protections complémentaires.</p>

<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le DNS traduit les <b>noms</b> en <b>adresses IP</b>. Le fichier <b>hosts</b> en est l'ancêtre, et il est en général consulté en premier.</li>
<li>Un client a besoin de l'IP de son <b>serveur DNS</b> (pas celle du site). Le serveur répond grâce à ses <b>enregistrements</b> ; dans le simulateur, des enregistrements <b>A</b>, sur le port 53.</li>
<li><code>nslookup</code> teste la traduction seule. Champ vide (<code>Default servers are not available</code>), <b>NXDOMAIN</b> (<code>Non-existent domain</code>) et <code>DNS request timed out.</code> sont trois pannes différentes.</li>
<li>Les noms forment un <b>arbre</b> lu de droite à gauche : racine, TLD, domaine, sous-domaine. Le <b>FQDN</b> est le nom complet.</li>
<li>Le <b>résolveur</b> reçoit une question <b>récursive</b> et mène l'enquête par questions <b>itératives</b>. Il garde les réponses en <b>cache</b> pendant leur <b>TTL</b>.</li>
<li>Types courants : A, AAAA, CNAME, MX, NS, PTR.</li>
<li>Sécurité : empoisonnement de cache (contré par l'aléa et DNSSEC), DNS chiffré (DoT, DoH) pour la confidentialité.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinalFr },
  ],
  en: [
    {
      id: 'why', title: 'Why DNS?', html: () => `
<p class="lead">You have never typed a string of numbers to visit a website, and thank goodness. Yet everything we've seen so far relies on <b>IP addresses</b>: a packet goes nowhere without a destination address. So somewhere, someone has to turn <code>www.mysite.com</code> into <code>192.168.1.30</code>.</p>
<p>That someone is <b>DNS</b> (the Domain Name System). Its job fits in one sentence: you give it a <b>name</b>, it gives back an <b>IP address</b>. This operation is called <b>name resolution</b>.</p>
${diagDns({ dns: 'DNS server', web: 'Web server', q: 'What is the IP of www.mysite.com?', a: '“192.168.1.30”', connect: 'Alice finally connects to 192.168.1.30' })}
<ol class="steps"><li>Alice wants to open <code>www.mysite.com</code>. First of all, she asks the <b>DNS server</b>: “what is this name's IP?”</li>
<li>The DNS server looks in its records and answers <code>192.168.1.30</code>.</li>
<li>Alice contacts the web server at that address, exactly as if you had typed the IP yourself.</li></ol>
<p>Note the order: the DNS question comes <b>before</b> everything else. If it fails, Alice doesn't even know where to send her page request, and nothing goes to the web server.</p>

<h3>Why not just use IPs?</h3>
<p>You could, and it works: type <code>http://192.168.1.30</code> in the simulator's browser and see. But there are three good reasons to have names:</p>
<ul><li><b>Humans are bad at remembering numbers.</b> <code>wikipedia.org</code> sticks; an IP address much less so.</li>
<li><b>Addresses change.</b> A site moves to another host and its IP changes. If everyone used the IP, every link would break. With a name, you just update the DNS record: visitors notice nothing.</li>
<li><b>One name can hide several machines.</b> Big sites answer with different addresses depending on the country or the load. The name stays the same for everyone.</li></ul>

<h3>The ancestor: the hosts file</h3>
<p>The need appeared in the early days of the Internet (the ARPANET network, in the 1970s). Back then the solution was very simple: a text file, one line per machine, “address, then name”. Every computer kept a copy.</p>
${diagHosts({ file: 'The hosts file', comment: '# IP           name', www: 'www.mysite.com', mail: 'mail.mysite.com', problem: 'Why it didn\'t last', p1: 'A single file for the whole network,', p2: 'copied everywhere, again and again.', p3: 'Thousands of machines later:', p4: 'huge, and never up to date.', birth: '1983: DNS is born' })}
<p>This file was maintained by a single organisation, and every machine had to download it again regularly. With a few hundred computers, it worked. With thousands, then millions, it was unmanageable: the file kept growing, names clashed, and copies were always out of date. DNS was designed to replace that single file with a <b>distributed directory</b> spread over thousands of servers, each responsible for a small piece.</p>
<p>The hosts file hasn't disappeared, though: it still exists on your computer, and it is usually checked <b>before</b> DNS. People use it for testing (forcing a name to a development machine), and some malware edits it to hijack websites. The line <code>127.0.0.1 localhost</code> is the classic example: <code>localhost</code> always means your own machine. The simulator knows that name too without asking anyone: try <code>ping localhost</code>.</p>

<div class="keypoint"><b>Key points</b><ul>
<li>DNS translates a <b>name</b> into an <b>IP address</b>: that's name resolution.</li>
<li>The DNS question comes <b>before</b> connecting to the site. No answer, no connection.</li>
<li>Before DNS, a simple <b>hosts</b> file did the job. It still exists and is usually checked first.</li></ul></div>
<p class="small">In the simulator, DNS exchanges are the <b style="color:#a855f7">purple</b> envelopes.</p>` },
    {
      id: 'setup', title: 'Setting up DNS', html: () => `
<p>Let's get practical. For the name <code>www.mysite.com</code> to work on a small network, you need two things: <b>a DNS server</b> that knows the name, and <b>clients</b> that know whom to ask.</p>
${diagSetup({ server: 'DNS server side', name: 'Name', www: 'www.mysite.com', mail: 'mail.mysite.com', records: 'Its “A records”: name → IP', client: 'Each client side', dnsField: '“DNS server” field:', clientNote1: 'the DNS server\'s IP', clientNote2: '(not the website\'s!)' })}

<h3>Server side: records</h3>
<p>A DNS server is first of all a list. Each line is called a <b>record</b>. The most common type is the <b>A</b> record (for <i>Address</i>): it links a name to an IPv4 address. It's the only type the simulator handles, and it's already the essential one. We'll see the other types a bit later.</p>
<p>The DNS server is a machine like any other: it has its own IP address (here <code>192.168.1.2</code>), and it listens for questions on <b>port 53</b>, over UDP (and sometimes TCP, as chapter 8 shows). Don't worry about those two words, chapter 8 explains them: just remember that “port 53” means “this machine's DNS service”.</p>

<h3>Client side: the “DNS server” field</h3>
<p>Each client has one more setting than the three you know (IP, mask, gateway): the address of the <b>DNS server</b> to ask. It's the fourth essential network setting of a computer.</p>
<div class="warn"><b>Mix-up no. 1</b><br>In the client's DNS field, you put the IP of the <b>DNS server</b> (<code>192.168.1.2</code>), not that of the website (<code>192.168.1.30</code>). The client doesn't know the site's IP yet: that's precisely what it will ask DNS for.</div>
<p>And if the DNS server is on another network (that's the case at home: your provider's DNS is far away on the Internet)? No problem, the DNS question is a packet like any other: it goes through the <b>gateway</b> and the routers. But that also means a badly set gateway breaks DNS too.</p>

<h3>What actually travels</h3>
<p>When Alice opens <code>http://www.mysite.com</code>, the Exchanges tab shows, in order:</p>
<ol class="steps"><li>An <b>ARP</b> to find the DNS server's MAC (if it isn't already in the ARP table).</li>
<li>The <b>DNS query</b>: “DNS query A “www.mysite.com””, from Alice to 192.168.1.2.</li>
<li>The <b>DNS response</b>: “DNS response “www.mysite.com” → 192.168.1.30”.</li>
<li>Another <b>ARP</b>, this time for the web server's MAC.</li>
<li>Finally the connection to the site (TCP then HTTP, chapters 8 and 9).</li></ol>
<p>So a web page takes at least two conversations with two different servers. That's why, when “a site doesn't work”, you need to tell “the name isn't translated” apart from “the site doesn't answer”.</p>
<div class="reallife"><b>🏡 At home</b><br>Your box acts as DNS for your devices: it relays the questions to your internet provider's servers. The day “no website works” while messaging apps still do, DNS is one of the first suspects.</div>
<div class="tryit"><b>🎯 Exercise</b><p>A DNS server with no records, a client with no DNS: add the A record for www.mysite.com, fill in Alice's DNS field, then open the site in her browser. Then look at the order of the exchanges.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'nslookup', title: 'nslookup and the classic errors', html: () => `
<p>When a site won't open, the browser lumps everything together: DNS, connection, web server. To test <b>only</b> the name translation, there's a dedicated tool, available on every system and in the simulator: <code>nslookup</code> (<i>name server lookup</i>).</p>

<h3>Reading an answer that works</h3>
${diagNslookup({ www: 'www.mysite.com', a1: 'the server asked (name, IP)', a2: 'the name requested', a3: 'the answer: its IP' })}
<p>Like the whole simulator terminal, <code>nslookup</code> answers exactly as on a Windows PC: these are the real messages you'll meet on the job.</p>
<ol class="steps"><li>The <code>Server:</code> and <code>Address:</code> lines at the top tell you <b>whom</b> the question was asked: the DNS server's name, then its IP address. That address is the value of the machine's DNS field. If it isn't the one you expected, you've already found your problem.</li>
<li>Next, <code>Name:</code> repeats the name as it was requested. Check it: one letter too many or too few and it's a different name.</li>
<li>Finally, the second <code>Address:</code> line gives the IP address obtained. Compare it with the server's real IP: a record can exist and still be wrong (a mistyped IP, for example).</li></ol>
<h3>Why “Server: UnKnown”?</h3>
<p>That <code>UnKnown</code> often worries beginners, for no reason. To display a nice server name, <code>nslookup</code> first does a <b>reverse lookup</b>: it asks the DNS server “what is the name of address 192.168.1.2?” (a PTR record, more on that later). The simulator's server doesn't handle reverse lookups, like many home routers. So <code>nslookup</code> writes <code>UnKnown</code> instead of the name. It isn't an error: what matters is the address just below, and the answer that follows.</p>
<p>On a real computer, you'll also often see <code>Non-authoritative answer:</code> just before <code>Name:</code>. Don't panic: it only means the answer came from a resolver (often from its cache), not directly from the domain's official server. That's the most common case, and it's normal. In the simulator it doesn't appear: the DNS server is itself authoritative for its own records.</p>

<h3>The three classic errors</h3>
<p>Each message matches a precise situation. Learn to tell them apart: it saves a lot of time.</p>
<table class="cmp"><tr><th>nslookup message</th><th>What happened</th><th>In the Exchanges</th><th>What to check</th></tr>
<tr><td><code>*** Default servers are not available</code></td><td>The client doesn't know whom to ask</td><td>nothing at all: no query leaves</td><td>the client's “DNS server” field</td></tr>
<tr><td><code>*** UnKnown can't find www.mysite.com: Non-existent domain</code> (NXDOMAIN)</td><td>The server received the question and replied: “this name doesn't exist here”</td><td>a purple query, then a response</td><td>the spelling of the name, the server's records</td></tr>
<tr><td><code>DNS request timed out.</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;timeout was 6 seconds.</code><br><code>*** Request to UnKnown timed-out</code></td><td>The question left, no answer came back</td><td>a query, then silence</td><td>the DNS server's IP, its DNS service enabled, the route</td></tr></table>
<p><b>NXDOMAIN</b> stands for <i>Non-eXistent DOMAIN</i>: that's exactly the <code>Non-existent domain</code> in the second row. In a way it's a “reassuring” error: it proves the network works all the way to the DNS server, since it answered. The problem is in the content.</p>
<p>The <code>timed out</code> case, on the contrary, is a network or service problem: the client has the right address… or not. If the address isn't assigned to anyone on the local network, the message is the same, but the Exchanges put you on the trail: you only see ARP requests left unanswered, the DNS question never even left. If the machine exists but its DNS service is disabled, the question arrives and nobody is listening: silence, then a timeout.</p>
<h3>And ping, with a name that can't be translated?</h3>
<p><code>ping</code> and <code>tracert</code> also go through DNS when you give them a name. If the translation fails (empty DNS field, non-existent name or silent server), they send no packet at all and stop right away:</p>
<p><code>Ping request could not find host www.mysite.com. Please check the name and try again.</code></p>
<p><code>Unable to resolve target system name www.mysite.com.</code> <span class="small">(with <code>tracert</code>)</span></p>
<p>This message doesn't say <b>why</b> the translation failed: <code>nslookup</code> will tell you.</p>

<h3>A troubleshooting example, step by step</h3>
<p>Alice can't open <code>www.mysite.com</code>. Here's the method:</p>
<ol class="steps"><li><code>ping 192.168.1.30</code>: it answers. The network up to the web server is fine.</li>
<li><code>ping www.mysite.com</code>: <code>Ping request could not find host www.mysite.com. Please check the name and try again.</code> So the problem lies in translating the name.</li>
<li><code>nslookup www.mysite.com</code>: <code>Server:  UnKnown</code>, <code>Address:  192.168.1.20</code>, then <code>DNS request timed out.</code> The server asked doesn't answer.</li>
<li>The DNS server is at <code>192.168.1.2</code>, not <code>.20</code>: a typo in Alice's DNS field. Fix it, try again: everything works.</li></ol>
<div class="keypoint"><b>Key points</b><ul>
<li>“Ping by IP works, by name doesn't”: it's DNS, for sure.</li>
<li><code>nslookup</code> shows the server asked (<code>Server</code>/<code>Address</code>), the name (<code>Name</code>) and the answer (<code>Address</code>): check all three. <code>UnKnown</code> is not an error.</li>
<li><code>Non-existent domain</code> (NXDOMAIN) = the server replied “I don't know it”; <code>DNS request timed out.</code> = the question got lost; <code>Default servers are not available</code> = empty DNS field.</li></ul></div><div class="tryit"><b>🛠️ Your turn: the investigation</b><p>This time DNS is set up… but the site won't open, and two mistakes are hiding. Don't touch anything until you've queried DNS with <code>nslookup</code>: each message tells you at which step it breaks.</p><button class="primary" data-ex="2">Load the exercise</button></div>
` },
    {
      id: 'names', title: 'Names arranged in a tree', html: () => `
<p>In the simulator you can put any name in a DNS server, even <code>foo</code>. On the Internet, however, names follow a strict organisation. That's what lets thousands of servers share the work without ever stepping on each other's toes.</p>

<h3>A name reads from right to left</h3>
<p>Take <code>www.mysite.com</code>. The dots separate <b>labels</b>, and each label on the left is “inside” the one on its right. It's like a postal address read backwards: the most general part (the country, the city) is on the right, the most specific on the left.</p>
${diagName({ fqdn: 'The full name (FQDN): www.mysite.com.', dom: 'mysite', tld: 'com', l1a: 'subdomain', l1b: 'here, the host name', l2a: 'domain', l2b: '2nd level, registered', l3a: 'TLD', l3b: 'top-level domain', l4a: 'root', l4b: 'the final dot', read: 'DNS reading order: right to left, from general to specific' })}
<ul><li><b>The root</b> is at the very top of the tree. It has no name: it's written as a single dot “.”. It's rarely written, but it's always there.</li>
<li><b>TLDs</b> (<i>Top-Level Domains</i>) sit just below the root. There are two big families: <b>country-code</b> TLDs, two letters long (<code>.fr</code>, <code>.uk</code>, <code>.de</code>, <code>.ca</code>), and <b>generic</b> TLDs (<code>.com</code>, <code>.org</code>, <code>.net</code>, and newer ones like <code>.paris</code> or <code>.app</code>).</li>
<li><b>The second-level domain</b> (<code>mysite</code>) is the one you “buy”. In reality you rent it, yearly, from a <b>registrar</b>, who declares it to the organisation running the TLD (the <i>registry</i>).</li>
<li><b>Subdomains</b> (<code>www</code>, <code>mail</code>, <code>blog</code>…) are created freely by the domain owner, without asking anyone. They can even be stacked: <code>intranet.paris.mysite.com</code>.</li></ul>

<h3>The FQDN: the full name</h3>
<p>An <b>FQDN</b> (<i>Fully Qualified Domain Name</i>) is a name written in full, from the host up to the root: <code>www.mysite.com.</code> with the final dot. It identifies a machine with no ambiguity, wherever you are.</p>
<p>Why insist on “full”? Because in companies people often type short names. On the <code>mysite.com</code> network, typing <code>intranet</code> is often enough: the computer automatically appends a configured suffix and tries <code>intranet.mysite.com</code>. The short name only makes sense inside the company; the FQDN means the same thing everywhere.</p>
<p>In everyday life the final dot is left out: <code>www.mysite.com</code> is understood as <code>www.mysite.com.</code> But in a DNS server's configuration that dot really matters: without it, the server may append the domain name, and <code>www.mysite.com</code> would become <code>www.mysite.com.mysite.com</code>. It's a real and common mistake for beginners setting up their first zone.</p>

<h3>A few rules about names</h3>
<ul><li>Case doesn't matter: <code>WWW.MySite.COM</code> and <code>www.mysite.com</code> are the same name.</li>
<li>A label is at most 63 characters long; it contains letters, digits and hyphens (no spaces, no hyphen at the start or end).</li>
<li><code>www</code> is not mandatory at all: it's just a historical habit. <code>mysite.com</code> and <code>www.mysite.com</code> are two different names, which may point to the same machine… or not.</li></ul>
<div class="keypoint"><b>Key points</b><ul>
<li>A DNS name reads <b>right to left</b>: root “.”, TLD, domain, subdomain.</li>
<li>The <b>FQDN</b> is the full name up to the root, final dot included.</li>
<li>Each level is managed by someone different: that's what makes the system <b>distributed</b>.</li></ul></div>` },
    {
      id: 'world', title: 'DNS at Internet scale', html: () => `
<p>In the simulator, a single server knows every name. On the Internet there are hundreds of millions of domain names, constantly changing: no server could remember them all. The tree from the previous lesson is exactly what splits up the work.</p>
${diagTree({ root: 'root “.”', dom: 'mysite.com', www: 'www.mysite.com', resolver: 'The resolver (your box, your ISP)', r1: 'asks the root, then .com, then mysite.com', r2: 'and keeps the answer in cache' })}
<p>Each node of the tree only knows its direct children. We say it <b>delegates</b> the rest to them:</p>
<ol class="steps"><li>The <b>root</b> servers know which servers handle <code>.fr</code>, <code>.com</code>, etc. There are 13 root “identities” (from <code>a.root-servers.net</code> to <code>m.root-servers.net</code>), copied in more than 2,000 places around the world: each identity keeps the same address everywhere, and your question goes to the nearest copy (a technique called <i>anycast</i>).</li>
<li>The <code>.com</code> servers know which servers handle <code>mysite.com</code>. They don't know <code>www.mysite.com</code>.</li>
<li>The <code>mysite.com</code> servers finally know the address of <code>www.mysite.com</code>. They are said to be <b>authoritative</b> for that domain: they hold the official answer.</li></ol>

<h3>The resolver: the one who does the rounds for you</h3>
<p>Your computer doesn't make that trip itself. It asks a <b>resolver</b>: a DNS server whose job is to go and fetch answers. It's your box's, your provider's, or a public resolver. Here's the whole story, without any cache:</p>
${diagResolve({ resolver: 'Resolver', cache: 'with a cache', root: 'Root', tld: '.com server', auth: 'mysite.com', rec: 'recursive:', rec2: '“give me the answer”' })}
<ol class="steps"><li>Alice asks the resolver: “IP of <code>www.mysite.com</code>?”</li>
<li>The resolver asks a root server…</li>
<li>… which answers: “I don't know, but here are the <code>.com</code> servers”.</li>
<li>The resolver asks the <code>.com</code> servers…</li>
<li>… which answer: “here are the <code>mysite.com</code> servers”.</li>
<li>The resolver asks the <code>mysite.com</code> servers…</li>
<li>… which finally answer: “<code>192.168.1.30</code>”.</li>
<li>The resolver passes the answer on to Alice, and remembers it.</li></ol>
<p>Two ways of asking a question appear here, and it's an exam classic:</p>
<ul><li>Alice's question to the resolver is <b>recursive</b>: “sort it out and bring me the final answer”. Alice sends one question and waits for one answer.</li>
<li>The resolver's questions to the other servers are <b>iterative</b>: each one answers what it knows, often just a referral (“go and ask over there”), and it's up to the resolver to carry on.</li></ul>
<p>Why not do everything recursively? Because the root and TLD servers would be crushed if they had to run the investigation for the whole planet. By just pointing to the next level, they stay fast and simple.</p>

<h3>Cache and TTL</h3>
<p>Eight messages for a single address would be slow if it had to be redone on every click. Fortunately, the resolver keeps every answer in its <b>cache</b>. If your neighbour asks for the same name a minute after you, they get the answer instantly, without a single message to the root. The resolver also caches the addresses of the <code>.com</code> servers: next time it's asked another <code>.com</code> name, it skips the root.</p>
<p>How long should an answer be kept? The domain owner decides, with the <b>TTL</b> (<i>Time To Live</i>) written in every record, in seconds. Careful: this TTL has nothing to do with the IP packet TTL from chapter 4. Same name, related idea (“how long it lives”), but it's a different field.</p>
<p><b>Worked example.</b> The record for <code>www.mysite.com</code> has a TTL of <code>3600</code> seconds, i.e. 1 hour. At 10:00, a resolver fetches the answer. Until 11:00, it serves it again without asking. At 10:30, the owner changes the site's IP. That resolver's clients will see the old address until 11:00 at worst. Hence the administrators' tip: before moving a server, lower the TTL (to 300 seconds, for example) a few days in advance, so the change spreads quickly.</p>
<p>Your computer also has a small DNS cache. On Windows, <code>ipconfig /displaydns</code> shows it and <code>ipconfig /flushdns</code> clears it: handy when a site has changed address and your machine clings to the old one. (Those two options don't exist in the simulator, which has no DNS cache.)</p>
<div class="keypoint"><b>Key points</b><ul>
<li>The DNS tree delegates: root → TLD → domain. Only the domain's server is <b>authoritative</b>.</li>
<li>Client → resolver: <b>recursive</b> question. Resolver → servers: <b>iterative</b> questions.</li>
<li>The <b>cache</b> avoids redoing the rounds; the <b>TTL</b> sets how long an answer is kept.</li></ul></div>
<div data-quiz></div>`, quiz: quizWorldEn },
    {
      id: 'records', title: 'Record types', html: () => `
<p>So far we've only used <b>A</b> records: a name, an IPv4 address. But a DNS server can answer many other questions: “where should this domain's mail go?”, “who runs this domain?”, “what is the name of this IP address?”. Each kind of question has its record type.</p>
<p>Here is what a domain's <b>zone</b>, the set of its records, looks like as written on a classic DNS server:</p>
${diagZone({ title: '; zone mysite.com', nameH: 'Name', valH: 'Value', dom: 'mysite.com' })}
<p>Each line contains a name, a TTL (3600 seconds everywhere here), a type and a value. Let's go through the types.</p>
<table class="cmp"><tr><th>Type</th><th>Used for</th><th>Example</th></tr>
<tr><td><b>A</b></td><td>name → IPv4 address (the simulator's only type)</td><td><code>www → 192.168.1.30</code></td></tr>
<tr><td><b>AAAA</b></td><td>name → IPv6 address (four A's, since an IPv6 address is four times longer)</td><td><code>www → 2001:db8::30</code></td></tr>
<tr><td><b>CNAME</b></td><td>an alias: “this name is another name for…”</td><td><code>blog → www.mysite.com</code></td></tr>
<tr><td><b>MX</b></td><td>the server receiving the domain's e-mail, with a priority</td><td><code>mysite.com → 10 mail.mysite.com</code></td></tr>
<tr><td><b>NS</b></td><td>the DNS servers that are authoritative for the domain</td><td><code>mysite.com → ns1.mysite.com</code></td></tr>
<tr><td><b>PTR</b></td><td>the reverse path: IP address → name</td><td><code>192.168.1.30 → www.mysite.com</code></td></tr></table>

<h3>A few useful details</h3>
<p><b>CNAME.</b> When a resolver asks for <code>blog.mysite.com</code>, the server answers “it's an alias of <code>www.mysite.com</code>”, and the lookup carries on with that new name until it finds an A record. The benefit: if the server's IP changes, you only edit one line (the <code>www</code> one), and all the aliases follow.</p>
<p><b>MX.</b> When someone writes to <code>contact@mysite.com</code>, their mail server asks DNS “what is the MX of <code>mysite.com</code>?”. The number in front of the name (10) is a <b>priority</b>: with several MX records, the one with the smallest number is tried first. An MX points to a <b>name</b>, never directly to an IP: that name then needs an A (or AAAA) record.</p>
<p><b>NS.</b> These are what perform the delegation seen in the previous lesson. The <code>.com</code> servers keep NS records for <code>mysite.com</code>: that's their way of saying “for this domain, go and ask those servers”.</p>
<p><b>PTR.</b> <b>Reverse</b> resolution is mainly used by tools and logs: a server seeing a connection from an IP can ask “which name matches it?”. A small curiosity: to stay with the “right to left” logic, the address is written backwards, in a special domain: <code>30.1.168.192.in-addr.arpa</code>. Mail servers also use it to spot dubious senders.</p>
<div class="warn"><b>The simulator only handles A records</b><br>Its queries show up as “DNS query A”. The other types are worth knowing for general networking knowledge and exams, but you can't create them in the simulator.</div>
<div class="keypoint"><b>Key points</b><ul>
<li><b>A</b> / <b>AAAA</b>: name → IPv4 / IPv6. <b>CNAME</b>: alias. <b>MX</b>: mail. <b>NS</b>: the domain's servers. <b>PTR</b>: IP → name.</li>
<li>Each record carries its own <b>TTL</b>.</li></ul></div>` },
    {
      id: 'security', title: 'DNS and security, summary', html: () => `
<p>DNS was designed in 1983, in an Internet where everybody knew each other. It was built neither to check that answers are genuine nor to hide them. Yet all your browsing starts with a DNS question. Whoever controls the answers controls where you go. Here are the main ideas, without going into the technical details.</p>

<h3>Cache poisoning</h3>
<p>Remember: the resolver keeps answers in its cache and serves them again to all its clients. An attacker can try to slip a <b>fake answer</b> into it.</p>
${diagPoison({ victim: 'Clients', resolver: 'Resolver', bad: 'cache: www → attacker IP', real: 'Real server', attacker: 'Attacker', s1: '1. question', s2: '2. fake answer, faster', s3: '3. real answer: too late', s4: 'attacker\'s IP' })}
<ol class="steps"><li>The resolver asks the domain's real server a question.</li>
<li>Before the real answer arrives, the attacker sends the resolver a forged answer, pretending to come from the real server. DNS queries travel over UDP, without any prior connection, which makes this possible.</li>
<li>The resolver accepts the first answer that seems to match. The real one arrives too late and is ignored.</li>
<li>For the whole TTL, every client asking for that name is sent to the attacker's machine, which can imitate the real site.</li></ol>
<p>For the fake answer to be accepted, the attacker must guess some details of the question, notably its <b>identification number</b> (in the simulator, look at the details of a DNS query: you'll see a “#…” number) and the port used. Modern resolvers pick these values at random to make guessing nearly impossible. The fundamental protection is called <b>DNSSEC</b>: answers are <b>signed</b> by the domain owner, and a resolver can check the signature. A forged answer has no valid signature.</p>

<h3>Hijacking the configuration</h3>
<p>Even simpler: instead of fooling the resolver, change the resolver. Malware can modify your computer's DNS field, or the hosts file. A rogue DHCP server (next chapter) can hand out the address of a malicious DNS to a whole network. Your questions then go straight to the attacker.</p>

<h3>Encrypted DNS</h3>
<p>By default, DNS questions travel <b>in clear text</b>: anyone along the path (a café's public Wi-Fi, for example) can see the list of sites you visit, even if the pages themselves are encrypted. Two recent techniques encrypt the exchanges between your device and the resolver:</p>
<ul><li><b>DoT</b> (<i>DNS over TLS</i>): DNS inside an encrypted tunnel, on a dedicated port (853).</li>
<li><b>DoH</b> (<i>DNS over HTTPS</i>): DNS hidden inside ordinary encrypted web traffic, on HTTPS port 443. Recent browsers offer it in their settings.</li></ul>
<p>Don't mix them up: encryption protects the <b>confidentiality</b> of the trip (nobody reads your questions), DNSSEC protects the <b>authenticity</b> of the answers (nobody forges them). They are two complementary protections.</p>

<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>DNS translates <b>names</b> into <b>IP addresses</b>. The <b>hosts</b> file is its ancestor, and it's usually checked first.</li>
<li>A client needs the IP of its <b>DNS server</b> (not the site's). The server answers from its <b>records</b>; in the simulator, <b>A</b> records, on port 53.</li>
<li><code>nslookup</code> tests the translation alone. Empty field (<code>Default servers are not available</code>), <b>NXDOMAIN</b> (<code>Non-existent domain</code>) and <code>DNS request timed out.</code> are three different faults.</li>
<li>Names form a <b>tree</b> read right to left: root, TLD, domain, subdomain. The <b>FQDN</b> is the full name.</li>
<li>The <b>resolver</b> receives a <b>recursive</b> question and investigates with <b>iterative</b> questions. It keeps answers in <b>cache</b> for their <b>TTL</b>.</li>
<li>Common types: A, AAAA, CNAME, MX, NS, PTR.</li>
<li>Security: cache poisoning (countered by randomness and DNSSEC), encrypted DNS (DoT, DoH) for confidentiality.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinalEn },
  ],
};

export default {
  id: 'dns', icon: '📇',
  title: { fr: 'Le DNS', en: 'DNS' },
  summary: { fr: 'Le carnet d\'adresses du réseau : comment un nom comme www.monsite.fr devient une adresse IP, de ton poste jusqu\'aux serveurs racine.', en: 'The network\'s address book: how a name like www.mysite.com becomes an IP address, from your computer up to the root servers.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : enquête avec nslookup', en: 'Exercise: investigating with nslookup' },
      text: { fr: 'Alice n\'arrive pas à ouvrir http://www.monsite.fr. Il y a DEUX erreurs. Utilise nslookup www.monsite.fr depuis son terminal et lis chaque ligne : à qui la question est posée (Server, Address), puis ce qui revient. Les messages sont en anglais, comme sur un vrai PC Windows (« timed out » = délai dépassé). Corrige ce qui doit l\'être (configuration d\'Alice, enregistrement du serveur DNS), puis ouvre le site par son nom.', en: 'Alice cannot open http://www.mysite.com. There are TWO mistakes. Use nslookup www.mysite.com from her terminal and read every line: whom the question is asked (Server, Address), then what comes back. Fix what needs fixing (Alice\'s settings, the DNS server\'s record), then open the site by name.' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router', host = en ? 'www.mysite.com' : 'www.monsite.fr';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 280); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10'; a.dns = '192.168.1.3';
        const d = topo.addNode('server', 700, 140); d.name = en ? 'DNS-Server' : 'Serveur-DNS'; d.ifaces[0].ip = '192.168.1.2'; d.services.dns.enabled = true;
        d.services.dns.records = [{ name: host, ip: '192.168.1.31' }];
        const w = topo.addNode('server', 700, 420); w.name = en ? 'Web-Server' : 'Serveur-Web'; w.ifaces[0].ip = '192.168.1.30'; w.services.http.enabled = true;
        w.services.http.page = en ? '<h1>Case closed 🔎</h1><p>The name now leads to the right server.</p>' : '<h1>Enquête résolue 🔎</h1><p>Le nom mène enfin au bon serveur.</p>';
        topo.connect(a, sw); topo.connect(d, sw); topo.connect(w, sw);
      },
    },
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
