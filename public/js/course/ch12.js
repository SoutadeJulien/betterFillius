// Chapitre 12 — Adresses privées / publiques et NAT
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { homeInternet } from './scenes.js';

// Deux maisons, les mêmes adresses privées
const diagPrivate = L => svg(680, 252, `
  ${zone(10, 20, 200, 200, C.blue, L.home1)}${zone(470, 20, 200, 200, C.green, L.home2)}
  ${dev('pc', 70, 100, '', '192.168.1.10', 44)}${dev('laptop', 150, 150, '', '192.168.1.11', 44)}
  ${dev('pc', 530, 100, '', '192.168.1.10', 44)}${dev('laptop', 610, 150, '', '192.168.1.11', 44)}
  ${box(222, 80, 236, 80, '#f8fafc', '#94a3b8', 40)}${txt(340, 116, '🌍 Internet', { weight: 800, size: 15 })}${txt(340, 138, L.pub, { size: 11, fill: C.muted })}
  ${txt(340, 242, L.same, { size: 11.5, weight: 700, fill: C.orange })}
`);

// Les trois plages de la RFC 1918
const diagRanges = L => {
  const rows = [['10.0.0.0/8', '10.0.0.0 → 10.255.255.255', '16 777 216', L.u1, C.blue],
    ['172.16.0.0/12', '172.16.0.0 → 172.31.255.255', '1 048 576', L.u2, C.purple],
    ['192.168.0.0/16', '192.168.0.0 → 192.168.255.255', '65 536', L.u3, C.green]];
  return svg(680, 230, `${rows.map(([p, r, n, u, col], i) => {
    const y = 18 + i * 66;
    return `${box(20, y, 640, 56, col + '12', col, 10)}${box(20, y, 150, 56, col, col, 10)}
    ${txt(95, y + 33, p, { mono: true, weight: 700, size: 13, fill: '#fff' })}
    ${txt(186, y + 24, r, { anchor: 'start', mono: true, size: 12, fill: C.slate })}
    ${txt(186, y + 44, u, { anchor: 'start', size: 11, fill: C.muted, italic: true })}
    ${txt(645, y + 24, n, { anchor: 'end', mono: true, weight: 700, size: 12, fill: col })}${txt(645, y + 44, L.addr, { anchor: 'end', size: 11, fill: C.muted })}`;
  }).join('')}
  ${txt(340, 222, L.note, { size: 11.5, weight: 700, fill: C.orange })}`);
};

// Le principe du NAT
const diagNat = L => svg(680, 300, `
  ${zone(8, 20, 205, 260, C.blue, L.inside)}
  ${cable(80, 150, 300, 150)}${cable(300, 150, 600, 150)}
  ${dev('pc', 80, 150, 'PC', '192.168.1.10', 52)}${dev('router', 300, 150, 'Box', '', 58)}${dev('server', 600, 150, L.server, '198.51.100.10', 52)}
  ${txt(254, 204, '192.168.1.1', { mono: true, size: 10.5, fill: C.blue })}${txt(355, 204, '203.0.113.2', { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${arrow(110, 104, 270, 104, 'blue', { dash: false })}${txt(155, 92, L.from1, { mono: true, size: 10.5, fill: C.blue })}
  ${arrow(330, 104, 570, 104, 'green', { dash: false })}${txt(450, 92, L.from2, { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${box(250, 228, 330, 56, '#fff7ed', '#fdba74', 8)}${txt(415, 249, L.table, { size: 11, weight: 700, fill: '#9a3412' })}${txt(415, 269, '192.168.1.10:49152 ⇄ 203.0.113.2:20000', { mono: true, size: 10.5, fill: '#9a3412' })}
`);

// Statique, dynamique, PAT
const diagTypes = L => {
  const panel = (x, col, title, rows, cap) => `${box(x, 14, 210, 206, col + '10', col, 12)}
    ${txt(x + 105, 38, title, { weight: 800, size: 13, fill: col })}
    ${rows.map((r, i) => txt(x + 105, 66 + i * 23, r[0], { mono: true, size: 10.5, fill: r[1] || C.slate })).join('')}
    ${txt(x + 105, 190, cap[0], { size: 11, fill: C.slate, weight: 600 })}${txt(x + 105, 206, cap[1], { size: 11, fill: C.muted })}`;
  return svg(680, 230, `
    ${panel(10, C.blue, L.t1, [['192.168.1.20 ⇄ 203.0.113.5'], ['192.168.1.21 ⇄ 203.0.113.6']], L.c1)}
    ${panel(235, C.purple, L.t2, [[L.pool, C.muted], ['192.168.1.10 → .5'], ['192.168.1.11 → .6'], ['192.168.1.12 → .7'], [L.full, C.red]], L.c2)}
    ${panel(460, C.green, L.t3, [[L.pub, C.muted], ['…1.10:49152 → :20000'], ['…1.11:49152 → :20001'], ['…1.12:50113 → :20002']], L.c3)}`);
};

// Un paquet avant / après la box, à l'aller et au retour
const diagRewrite = L => {
  const hdr = (x, y, src, dst, hot, col) => `${box(x, y, 240, 54, '#fff', col, 8)}
    ${txt(x + 12, y + 22, 'src ' + src, { anchor: 'start', mono: true, size: 11, fill: hot === 'src' ? C.orange : C.slate, weight: hot === 'src' ? 700 : 400 })}
    ${txt(x + 12, y + 42, 'dst ' + dst, { anchor: 'start', mono: true, size: 11, fill: hot === 'dst' ? C.orange : C.slate, weight: hot === 'dst' ? 700 : 400 })}`;
  return svg(680, 274, `
    ${txt(140, 22, L.inside, { weight: 700, fill: C.blue })}${txt(540, 22, L.outside, { weight: 700, fill: C.green })}
    ${dev('router', 340, 135, 'Box', '', 54)}
    ${hdr(20, 40, '192.168.1.11:49152', '198.51.100.10:80', '', C.blue)}${hdr(420, 40, '203.0.113.2:20001', '198.51.100.10:80', 'src', C.green)}
    ${arrow(265, 67, 415, 67, 'green', { dash: false })}${txt(340, 34, L.go, { size: 11, weight: 700, fill: C.green })}
    ${hdr(420, 190, '198.51.100.10:80', '203.0.113.2:20001', '', C.green)}${hdr(20, 190, '198.51.100.10:80', '192.168.1.11:49152', 'dst', C.blue)}
    ${arrow(415, 217, 265, 217, 'blue', { dash: false })}${txt(340, 264, L.back, { size: 11, weight: 700, fill: C.blue })}`);
};

// La table NAT avec trois lignes
const diagTable = L => {
  const cols = [30, 100, 290, 480];
  const rows = [['TCP', '192.168.1.10:49152', '203.0.113.2:20000', '198.51.100.10:80'],
    ['TCP', '192.168.1.11:49152', '203.0.113.2:20001', '198.51.100.10:80'],
    ['UDP', '192.168.1.10:49153', '203.0.113.2:20002', '198.51.100.53:53'],
    ['ICMP', '192.168.1.11:4711', '203.0.113.2:20003', '198.51.100.10']];
  return svg(680, 240, `
    ${box(20, 14, 640, 32, '#f1f5f9', '#cbd5e1', 6)}
    ${[L.c1, L.c2, L.c3, L.c4].map((c, i) => txt(cols[i], 35, c, { anchor: 'start', size: 11.5, weight: 700, fill: C.muted })).join('')}
    ${rows.map((r, k) => { const y = 52 + k * 36; return `${box(20, y, 640, 30, '#fff', '#e2e8f0', 6)}${r.map((c, i) => txt(cols[i], y + 20, c, { anchor: 'start', mono: true, size: 11, fill: i === 2 ? C.green : i === 1 ? C.blue : C.slate, weight: i === 2 ? 700 : 400 })).join('')}`; }).join('')}
    ${txt(340, 214, L.note1, { size: 11.5, fill: C.slate })}${txt(340, 232, L.note2, { size: 11.5, fill: C.muted, italic: true })}`);
};

// Redirection de port
const diagForward = L => svg(680, 260, `
  ${zone(380, 20, 290, 170, C.blue, L.home)}
  ${cable(80, 120, 440, 120)}${cable(440, 120, 600, 120)}
  ${dev('laptop', 80, 120, L.friend, '198.51.100.77', 50)}${dev('router', 440, 120, 'Box', '203.0.113.2', 56)}${dev('server', 600, 120, L.srv, '192.168.1.20', 50)}
  ${arrow(110, 80, 410, 80, 'orange', { dash: false })}${txt(260, 70, L.to, { mono: true, size: 11, weight: 700, fill: C.orange })}
  ${arrow(470, 80, 575, 80, 'blue', { dash: false })}${txt(522, 70, ':25565', { mono: true, size: 11, weight: 700, fill: C.blue })}
  ${box(150, 200, 380, 46, '#fff7ed', '#fdba74', 8)}${txt(340, 219, L.rule, { size: 11, weight: 700, fill: '#9a3412' })}${txt(340, 237, 'TCP 25565 → 192.168.1.20:25565', { mono: true, size: 11, fill: '#9a3412' })}
`);

// CGNAT : deux étages de NAT
const diagCgnat = L => svg(680, 232, `
  ${zone(8, 20, 200, 180, C.blue, L.home)}${zone(222, 20, 230, 180, C.purple, L.isp)}
  ${cable(70, 110, 610, 110)}
  ${dev('pc', 70, 110, '', '192.168.1.10', 46)}${dev('router', 175, 110, 'Box', '', 50)}${dev('router', 400, 110, 'CGNAT', '', 50)}
  ${box(545, 75, 125, 70, '#f8fafc', '#94a3b8', 35)}${txt(607, 108, '🌍 Internet', { weight: 800, size: 13 })}
  ${txt(290, 96, '100.64.12.34', { mono: true, size: 10.5, fill: C.purple, weight: 700 })}${txt(500, 96, '203.0.113.50', { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${txt(175, 172, 'NAT 1', { weight: 800, size: 12, fill: C.orange })}${txt(400, 172, 'NAT 2', { weight: 800, size: 12, fill: C.orange })}
  ${txt(340, 224, L.note, { size: 11.5, fill: C.slate })}
`);

// Un paquet non sollicité qui arrive de l'extérieur
const diagInbound = L => svg(680, 210, `
  ${zone(8, 20, 230, 160, C.blue, L.inside)}
  ${cable(90, 110, 340, 110)}${cable(340, 110, 600, 110)}
  ${dev('pc', 90, 110, 'PC', '192.168.1.10', 50)}${dev('router', 340, 110, 'Box', '203.0.113.2', 56)}${dev('laptop', 600, 110, '?', '198.51.100.66', 50)}
  ${arrow(575, 66, 375, 66, 'red', { dash: false })}${txt(475, 56, '→ 203.0.113.2:3389', { mono: true, size: 11, weight: 700, fill: C.red })}
  ${txt(340, 52, '✘', { size: 22, weight: 800, fill: C.red })}
  ${txt(340, 200, L.drop, { size: 11.5, weight: 700, fill: C.red })}
`);

const quizFr = [
  { q: 'Laquelle de ces adresses est privée ?', a: ['172.32.4.1', '172.20.4.1', '192.169.1.1', '11.0.0.1'], ok: 1, why: 'La plage 172.16.0.0/12 va de 172.16.0.0 à 172.31.255.255 : 172.20 est dedans, 172.32 n\'y est pas. 192.169 et 11 sont des adresses publiques.' },
  { q: 'Un site web reçoit la requête de ton PC (192.168.1.10) qui passe par ta box (203.0.113.2). Quelle adresse source voit-il ?', a: ['192.168.1.10', '203.0.113.2', 'L\'adresse MAC de ton PC', 'Les deux adresses'], ok: 1, why: 'La box a remplacé l\'adresse source privée par son adresse publique. Le site ne voit jamais ton adresse privée.' },
  { q: 'Ton PC et ton portable ouvrent tous les deux une connexion depuis le port 49152 vers le même serveur. Comment la box distingue-t-elle les réponses ?', a: ['Elle ne peut pas, l\'une des deux échoue', 'Elle donne un port public différent à chaque connexion et le note dans sa table NAT', 'Elle regarde l\'adresse MAC dans la réponse', 'Elle envoie la réponse aux deux'], ok: 1, why: 'C\'est le PAT : chaque connexion reçoit son propre port côté public (20000, 20001…). La réponse arrive sur ce port, et la table dit à qui elle revient.' },
  { q: 'Tu veux héberger un serveur de jeu sur ton PC. Que faut-il configurer sur la box ?', a: ['Une route statique', 'Une redirection de port vers l\'adresse privée du PC', 'Le DHCP', 'Rien, le NAT s\'en occupe'], ok: 1, why: 'Sans redirection de port, une connexion qui arrive de l\'extérieur ne correspond à aucune ligne de la table NAT : la box la jette.' },
  { q: 'Vrai ou faux : comme le NAT bloque les connexions entrantes, un pare-feu devient inutile.', a: ['Vrai', 'Faux'], ok: 1, why: 'Faux. Le NAT ne filtre rien de ce qui sort, n\'applique aucune règle, et une redirection de port laisse tout passer vers l\'appareil visé. C\'est le rôle du pare-feu, au chapitre suivant.' },
];
const quizEn = [
  { q: 'Which of these addresses is private?', a: ['172.32.4.1', '172.20.4.1', '192.169.1.1', '11.0.0.1'], ok: 1, why: 'The 172.16.0.0/12 range runs from 172.16.0.0 to 172.31.255.255: 172.20 is inside, 172.32 is not. 192.169 and 11 are public addresses.' },
  { q: 'A website receives a request from your PC (192.168.1.10) going through your box (203.0.113.2). Which source address does it see?', a: ['192.168.1.10', '203.0.113.2', 'Your PC\'s MAC address', 'Both addresses'], ok: 1, why: 'The box replaced the private source address with its public address. The site never sees your private address.' },
  { q: 'Your PC and your laptop both open a connection from port 49152 to the same server. How does the box tell the replies apart?', a: ['It can\'t, one of them fails', 'It gives each connection a different public port and records it in its NAT table', 'It looks at the MAC address in the reply', 'It sends the reply to both'], ok: 1, why: 'That\'s PAT: each connection gets its own port on the public side (20000, 20001…). The reply arrives on that port, and the table says who it belongs to.' },
  { q: 'You want to host a game server on your PC. What do you need to configure on the box?', a: ['A static route', 'A port forward to the PC\'s private address', 'DHCP', 'Nothing, NAT handles it'], ok: 1, why: 'Without a port forward, a connection arriving from outside matches no line in the NAT table: the box drops it.' },
  { q: 'True or false: since NAT blocks incoming connections, a firewall becomes pointless.', a: ['True', 'False'], ok: 1, why: 'False. NAT filters nothing going out, applies no rules, and a port forward lets everything through to the target device. That\'s the firewall\'s job, in the next chapter.' },
];

const LESSONS = {
  fr: [
    {
      id: 'private', title: 'Adresses privées et adresses publiques', html: () => `
<p>Au chapitre 1, ton téléphone avait une adresse en <code>192.168.1.x</code>. Celui de ton voisin aussi, très probablement. Et celui de millions d'autres foyers dans le monde. Pourtant, on t'a expliqué qu'une adresse IP devait être unique pour qu'un paquet arrive au bon endroit. Alors comment Internet s'y retrouve ? La réponse tient en une phrase : <b>ces adresses-là ne vont jamais sur Internet</b>. Pour comprendre pourquoi on en est arrivé là, il faut faire un petit détour par l'histoire.</p>
${diagPrivate({ home1: 'Chez toi', home2: 'Chez ton voisin', pub: 'adresses publiques, uniques au monde', same: 'Les mêmes adresses privées des deux côtés : aucun problème, elles restent à la maison.' })}
<h3>Il n'y a pas assez d'adresses IPv4</h3>
<p>Une adresse IPv4 fait 32 bits (tu l'as vu au chapitre 11). Ça donne 2<sup>32</sup> combinaisons, soit <b>4 294 967 296</b> adresses. Quand IPv4 a été conçu, à la fin des années 1970, ce chiffre paraissait immense : Internet reliait quelques centaines de machines dans des universités et des laboratoires.</p>
<p>Fais le calcul aujourd'hui : plus de 8 milliards d'humains, et beaucoup ont un téléphone, un ordinateur, une console, une télé connectée, parfois une montre… Et sur les 4,3 milliards, il faut en retirer beaucoup qui sont réservées à des usages particuliers (on y revient plus bas). Le compte n'y est pas, et de loin.</p>
<p>Les adresses publiques sont distribuées par un organisme mondial, l'<b>IANA</b>, à cinq registres régionaux, qui les redistribuent aux fournisseurs d'accès et aux entreprises. En 2011, l'IANA a donné ses derniers blocs. En 2019, le registre européen (RIPE NCC) a annoncé qu'il n'avait plus de stock. Aujourd'hui, une adresse IPv4 publique s'achète et se revend entre entreprises, comme un bien rare.</p>
<p>Deux idées ont permis à Internet de continuer à grandir malgré tout : les <b>adresses privées</b> et le <b>NAT</b>, qui vont presque toujours ensemble. La solution de fond, elle, s'appelle IPv6 (chapitre 20).</p>
<h3>Les trois plages privées (RFC 1918)</h3>
<p>En 1996, un document de référence, la <b>RFC 1918</b>, a mis de côté trois blocs d'adresses pour les réseaux internes. N'importe qui peut les utiliser chez soi ou dans son entreprise, sans rien demander à personne. En contrepartie, ces adresses n'ont aucune valeur sur Internet.</p>
${diagRanges({ u1: 'grandes entreprises, opérateurs, réseaux de serveurs', u2: 'entreprises moyennes, certains réseaux de conteneurs', u3: 'les box et les petits réseaux (souvent 192.168.0.x ou 1.x)', addr: 'adresses', note: 'À connaître par cœur : c\'est une question classique d\'examen.' })}
<p>La plage du milieu est celle qui piège tout le monde. <code>172.16.0.0/12</code> ne veut pas dire « tout ce qui commence par 172 ». Le préfixe /12 fixe les 8 bits du premier octet et les 4 premiers bits du deuxième. Le deuxième octet s'écrit donc <code>0001xxxx</code> en binaire, c'est-à-dire de 16 (<code>00010000</code>) à 31 (<code>00011111</code>). Quelques exemples :</p>
<ul><li><code>172.16.5.1</code> → privée (16 est entre 16 et 31).</li>
<li><code>172.31.255.254</code> → privée (31, dernière valeur de la plage).</li>
<li><code>172.32.0.1</code> → <b>publique</b> (32 sort de la plage).</li>
<li><code>192.169.1.1</code> → <b>publique</b> : seule <code>192.168</code> est privée.</li>
<li><code>10.200.3.4</code> → privée : tout ce qui commence par 10.</li></ul>
<h3>Pourquoi elles ne sont pas routées sur Internet</h3>
<p>Imagine qu'un routeur d'Internet accepte une route vers <code>192.168.1.0/24</code>. Vers quelle maison devrait-il envoyer le paquet ? Il y en a des millions avec ce réseau. La destination n'a tout simplement pas de sens à l'échelle de la planète. C'est pourquoi la règle est stricte : les opérateurs <b>ne publient jamais de route vers une plage privée</b>, et la plupart filtrent les paquets qui en portent une.</p>
<p>Le problème se pose aussi dans l'autre sens. Si ton PC envoyait un paquet vers un serveur avec <code>192.168.1.10</code> comme adresse source, et qu'il arrivait quand même à destination, le serveur répondrait à <code>192.168.1.10</code>… c'est-à-dire à une adresse que son propre opérateur ne sait pas joindre. La réponse se perdrait. C'est exactement ce que tu vas constater dans l'exercice de ce chapitre.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Publique</b> : unique au monde, attribuée par un registre, joignable depuis Internet.</li>
<li><b>Privée</b> : <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>. Réutilisable par tous, jamais routée sur Internet.</li>
<li>Un appareil qui n'a qu'une adresse privée a besoin d'un intermédiaire pour sortir : c'est le NAT.</li></ul></div>
<h3>D'autres adresses spéciales à reconnaître</h3>
<p>Elles ne sont pas « privées » au sens de la RFC 1918, mais elles ne circulent pas non plus sur Internet. Tu les croiseras tôt ou tard :</p>
<table class="cmp"><tr><th>Plage</th><th>À quoi elle sert</th></tr>
<tr><td><code>127.0.0.0/8</code></td><td>la boucle locale : <code>127.0.0.1</code> désigne la machine elle-même</td></tr>
<tr><td><code>169.254.0.0/16</code></td><td>adresse que Windows ou macOS se donnent quand le DHCP ne répond pas : si tu la vois, le DHCP a échoué</td></tr>
<tr><td><code>100.64.0.0/10</code></td><td>réservée aux opérateurs pour le CGNAT (on en parle plus loin)</td></tr>
<tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>réservées à la documentation et aux exemples</td></tr></table>
<p class="small">Voilà pourquoi les exercices du simulateur utilisent <code>203.0.113.2</code> pour la box et <code>198.51.100.10</code> pour le serveur : ces adresses jouent le rôle d'adresses publiques, sans risque de tomber sur la vraie adresse de quelqu'un.</p>` },
    {
      id: 'nat', title: 'Le NAT : principe et variantes', html: () => `
<p>Ta box n'a qu'<b>une seule adresse publique</b>, donnée par ton fournisseur d'accès. Derrière elle, tu as peut-être dix appareils, tous en <code>192.168.1.x</code>. Ils vont pourtant tous sur Internet en même temps, et chacun reçoit bien ses propres réponses. Le mécanisme qui rend ça possible s'appelle le <b>NAT</b>, pour <i>Network Address Translation</i> : la traduction d'adresses.</p>
${diagNat({ inside: 'Réseau privé', server: 'Serveur', from1: 'de 192.168.1.10', from2: 'de 203.0.113.2', table: 'La box note dans sa table NAT :' })}
<h3>Le principe en trois étapes</h3>
<ol class="steps"><li>Ton PC envoie un paquet vers le serveur <code>198.51.100.10</code>. Il met sa propre adresse comme source : <code>192.168.1.10</code>. Pour lui, rien de spécial, il passe par sa passerelle comme d'habitude.</li>
<li>Le paquet arrive à la box, qui va le faire sortir par son interface côté Internet. Au passage, elle <b>remplace l'adresse source</b> privée par son adresse publique <code>203.0.113.2</code>. Elle change aussi le port source si besoin, et elle <b>note la correspondance</b> dans une table : la table NAT.</li>
<li>Le serveur répond à l'adresse qu'il a vue, donc à <code>203.0.113.2</code>. La box reçoit la réponse, consulte sa table, retrouve que cet échange appartient à ton PC, remet <code>192.168.1.10</code> comme destination et transmet le paquet sur le réseau local.</li></ol>
<p>Ton PC ne se rend compte de rien : il a envoyé un paquet au serveur, il reçoit une réponse du serveur. Le serveur non plus : il a parlé à <code>203.0.113.2</code> et ne saura jamais qu'il y avait un PC derrière. Tout le travail se fait dans la box, qui modifie les en-têtes IP et TCP/UDP à la volée (et recalcule au passage les sommes de contrôle, puisque le contenu de l'en-tête a changé).</p>
<div class="warn"><b>Le NAT se fait sur un routeur.</b> Ce n'est pas le PC qui traduit son adresse : c'est l'équipement placé à la frontière entre le réseau privé et Internet. Il doit donc savoir quelle interface est « dedans » et laquelle est « dehors ». Tout ce qui passe de dedans vers dehors est traduit.</div>
<h3>Trois variantes</h3>
<p>Le mot « NAT » recouvre en fait plusieurs façons de faire. Les cursus réseau en distinguent trois, et il est utile de savoir les reconnaître :</p>
${diagTypes({ t1: 'NAT statique', t2: 'NAT dynamique', t3: 'PAT (surcharge)', pool: 'réserve : .5 à .7', full: '192.168.1.13 → ✘', pub: 'une seule : 203.0.113.2', c1: ['1 privée = 1 publique', 'fixe, dans les deux sens'], c2: ['prise dans une réserve', 'le temps de l\'échange'], c3: ['tout le monde sur 1 adresse', 'distingués par le port'] })}
<p><b>Le NAT statique</b> associe une adresse privée à une adresse publique, de façon permanente. <code>192.168.1.20</code> sort toujours avec <code>203.0.113.5</code>, et tout ce qui arrive sur <code>203.0.113.5</code> est envoyé à <code>192.168.1.20</code>. Ça marche dans les deux sens, ce qui le rend utile pour un serveur qui doit être joignable depuis Internet. En revanche, il n'économise rien : il faut une adresse publique par machine.</p>
<p><b>Le NAT dynamique</b> dispose d'une <b>réserve</b> (un <i>pool</i>) d'adresses publiques. Quand un appareil veut sortir, le routeur lui en prête une libre, et la reprend quand elle ne sert plus (après un délai d'inactivité). Sur le schéma, la réserve contient trois adresses (.5, .6 et .7) : les trois premiers appareils sortent, le quatrième ne peut pas sortir tant qu'une adresse ne s'est pas libérée. C'est mieux que le statique, mais on reste limité par la taille de la réserve.</p>
<p><b>Le PAT</b> (<i>Port Address Translation</i>), qu'on appelle aussi <b>NAT avec surcharge</b> (<i>overload</i>) ou NAPT, fait sortir <b>tous</b> les appareils avec <b>une seule</b> adresse publique. Comment la box s'y retrouve-t-elle au retour ? Grâce aux <b>ports</b> que tu as découverts au chapitre 8 : chaque connexion reçoit un numéro de port différent côté public, et c'est ce numéro qui permet de savoir à qui revient chaque réponse.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box fait du PAT. Quand on dit « le NAT de la box », c'est de ça qu'on parle, et c'est aussi ce que fait le simulateur. Les entreprises utilisent souvent un mélange : du PAT pour que les employés sortent, et quelques traductions statiques (ou des redirections de port) pour leurs serveurs publics.</div>
<h3>Un peu de vocabulaire</h3>
<p>Dans la documentation Cisco, tu croiseras des termes qui paraissent compliqués mais désignent des choses simples. L'adresse <b>locale interne</b> (<i>inside local</i>) est l'adresse privée de ton PC, <code>192.168.1.10</code>. L'adresse <b>globale interne</b> (<i>inside global</i>) est l'adresse publique qui le représente dehors, <code>203.0.113.2</code>. L'adresse <b>globale externe</b> (<i>outside global</i>) est celle du serveur distant, <code>198.51.100.10</code>.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le NAT réécrit l'adresse source des paquets qui sortent, et l'adresse destination des réponses qui reviennent.</li>
<li>Il se fait sur le routeur à la frontière, qui garde une table de correspondances.</li>
<li>Statique : 1 pour 1, permanent. Dynamique : une réserve partagée. PAT : une seule adresse, les ports font la différence.</li></ul></div>` },
    {
      id: 'table', title: 'La table NAT pas à pas', html: () => `
<p>C'est le cœur du chapitre, alors prenons le temps. On va suivre une box qui fait du PAT pendant quelques secondes de la vie d'une maison, et regarder sa table se remplir ligne par ligne. Le décor : la box a l'adresse publique <code>203.0.113.2</code>. Le PC est en <code>192.168.1.10</code>, le portable en <code>192.168.1.11</code>. Sur Internet, un serveur web en <code>198.51.100.10</code> et un serveur DNS en <code>198.51.100.53</code>.</p>
<p>Un rappel du chapitre 8 avant de commencer : quand un appareil ouvre une connexion, il choisit lui-même un <b>port source</b> temporaire, souvent à partir de 49152. Le port de destination, lui, désigne le service (80 pour le web, 53 pour le DNS).</p>
<h3>Étape 1 : le PC ouvre une page web</h3>
<p>Le PC envoie un segment TCP de <code>192.168.1.10:49152</code> vers <code>198.51.100.10:80</code>. La box n'a encore aucune ligne pour lui. Elle choisit un port public libre, disons 20000, et écrit :</p>
<p><code>TCP 192.168.1.10:49152 ⇄ 203.0.113.2:20000</code></p>
<p>Le paquet sort avec la source <code>203.0.113.2:20000</code>.</p>
<h3>Étape 2 : le portable ouvre la même page, au même moment</h3>
<p>Le portable, de son côté, a aussi choisi le port 49152. C'est normal : chaque appareil numérote ses ports tout seul, sans savoir ce que font les autres. Si la box se contentait de changer l'adresse, les deux connexions sortiraient avec <b>exactement</b> la même identité : <code>203.0.113.2:49152</code> vers <code>198.51.100.10:80</code>. Au retour, impossible de savoir à qui donner quoi.</p>
<p>C'est précisément pour ça que le PAT change aussi le port. La box donne 20001 au portable :</p>
<p><code>TCP 192.168.1.11:49152 ⇄ 203.0.113.2:20001</code></p>
${diagRewrite({ inside: 'Côté privé', outside: 'Côté Internet', go: 'aller : la source change', back: 'retour : la destination est remise à l\'adresse privée' })}
<h3>Étape 3 : le PC fait une requête DNS</h3>
<p>Le PC veut traduire un nom. Il envoie un datagramme UDP depuis son port 49153 vers <code>198.51.100.53:53</code>. Nouvelle connexion, nouvelle ligne : la box lui attribue 20002. Le même appareil peut donc avoir plusieurs lignes, une par échange.</p>
<h3>Étape 4 : le portable lance un ping</h3>
<p>Le ping utilise ICMP, qui n'a pas de ports. Pour s'en sortir, la box se sert de l'<b>identifiant</b> que contient chaque message d'écho ICMP, et le traite comme un port. Cet identifiant, choisi par la commande ping (disons 4711), est remplacé par un numéro de la box, ici 20003.</p>
${diagTable({ c1: 'Proto', c2: 'Intérieur (privé)', c3: 'Extérieur (public)', c4: 'Vers', note1: 'Une ligne par échange. Même adresse publique partout : seul le port change.', note2: 'La colonne « Vers » est là pour t\'aider ; le simulateur n\'affiche que les trois premières.' })}
<h3>Étape 5 : les réponses reviennent</h3>
<p>Le serveur web répond à la deuxième connexion. Son paquet a pour destination <code>203.0.113.2:20001</code>. La box cherche 20001 en TCP dans sa table, trouve <code>192.168.1.11:49152</code>, réécrit la destination et envoie le paquet au portable. Pour la réponse DNS, arrivée sur le port 20002 en UDP, elle trouve le PC. Chaque réponse retrouve son propriétaire, alors que vu d'Internet, il n'y a qu'une seule machine : <code>203.0.113.2</code>.</p>
<p>Et si un paquet arrive sur <code>203.0.113.2:20050</code>, un port qui n'apparaît dans aucune ligne ? La box ne sait pas à qui il est destiné. Elle le jette. Garde cette idée en tête, on y revient dans la dernière leçon.</p>
<div class="warn"><b>Les numéros changent d'une box à l'autre.</b> Le simulateur numérote les ports publics à partir de 20000, dans l'ordre, pour que tu les repères facilement. Une vraie box choisit souvent un numéro au hasard, ou garde le port d'origine s'il est libre. Elle efface aussi les lignes inutilisées au bout d'un moment (de quelques dizaines de secondes à quelques minutes pour de l'UDP, bien plus pour une connexion TCP ouverte). Le principe, lui, ne change pas.</div>
<p>Combien d'appareils peut-on cacher derrière une seule adresse ? Les numéros de port vont de 0 à 65 535, donc une box peut suivre plusieurs dizaines de milliers d'échanges en même temps par protocole. Pour une maison, c'est largement suffisant. Pour un opérateur qui voudrait mettre des milliers de clients derrière une seule adresse, ça devient juste, comme on le verra avec le CGNAT.</p>
<h3>Le voir dans le simulateur</h3>
<p>Dans le simulateur, le NAT se configure sur un routeur, interface par interface. Dans la fenêtre du routeur, la liste des interfaces a une colonne <b>NAT</b> avec une case « <b>côté Internet</b> ». On la coche sur l'interface qui mène vers l'extérieur, et seulement sur celle-là. Tout ce qui sort par cette interface en venant d'une autre prend alors son adresse.</p>
<p>Pour observer le résultat, tu as trois endroits :</p>
<ul><li>l'onglet <b>Tables</b> de la box, qui affiche une <b>Table NAT</b> avec trois colonnes : protocole, intérieur (privé), extérieur (public) ;</li>
<li>l'onglet <b>Échanges</b> du serveur, où l'adresse IP source des paquets reçus est <code>203.0.113.2</code>, jamais <code>192.168.1.x</code> ;</li>
<li>l'onglet <b>Échanges</b> de la box elle-même, où tu peux comparer le même paquet avant et après la traduction.</li></ul>
<div class="tryit"><b>🎯 Exercice</b><p>Une maison (un PC et un portable derrière une box) et un serveur web « sur Internet ». Au départ, le NAT est désactivé : le ping vers le serveur échoue (il affiche <code>Request timed out.</code>, « la demande a expiré » : aucune réponse n'est revenue), parce que le routeur du fournisseur ne sait pas renvoyer les réponses vers <code>192.168.1.x</code>. Coche « côté Internet » sur l'interface <code>eth1</code> de la box (<code>203.0.113.2</code>), reteste, ouvre le site dans le navigateur, puis va lire la table NAT de la box et l'adresse source vue par le serveur.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<p class="small">Pour voir plusieurs lignes, fais un ping depuis le PC <b>et</b> depuis le portable, puis ouvre le site depuis les deux : tu retrouveras le scénario de cette leçon.</p>` },
    {
      id: 'forward', title: 'Redirection de port et CGNAT', html: () => `
<p>Jusqu'ici, toutes les connexions partaient de l'intérieur. Mais parfois, on veut l'inverse : que quelqu'un sur Internet puisse joindre un appareil chez toi. Un serveur de jeu pour tes amis, un petit site perso, l'accès à distance à une caméra ou à un NAS… Avec le PAT seul, c'est impossible : un paquet qui arrive de l'extérieur sans avoir été demandé ne correspond à aucune ligne, et la box le jette.</p>
<h3>La redirection de port</h3>
<p>La solution consiste à écrire <b>à la main</b> une ligne permanente dans la table : « tout ce qui arrive sur tel port de mon adresse publique, envoie-le à tel appareil intérieur ». C'est la <b>redirection de port</b> (<i>port forwarding</i>), qu'on appelle aussi parfois NAT de destination, ou « ouvrir un port ».</p>
${diagForward({ home: 'Chez toi', friend: 'Un ami', srv: 'Serveur de jeu', to: '→ 203.0.113.2:25565', rule: 'Règle de redirection sur la box :' })}
<p>Suivons un exemple. Tu héberges un serveur de jeu sur un PC en <code>192.168.1.20</code>, qui écoute sur le port TCP 25565. Dans l'interface de ta box, tu crées la règle « TCP 25565 → 192.168.1.20:25565 ». Ton ami, dont l'adresse est <code>198.51.100.77</code>, se connecte à <code>203.0.113.2:25565</code> :</p>
<ol class="steps"><li>Le paquet arrive à la box avec la destination <code>203.0.113.2:25565</code>.</li>
<li>La box trouve la règle et remplace la destination par <code>192.168.1.20:25565</code>.</li>
<li>Le serveur répond à <code>198.51.100.77</code>. La box remet sa propre adresse publique comme source, et ton ami reçoit une réponse qui semble venir de <code>203.0.113.2:25565</code>, exactement l'adresse qu'il a contactée.</li></ol>
<p>Le port public et le port intérieur ne sont pas forcément les mêmes. Tu peux très bien rediriger le port public 8080 vers le port 80 d'un autre PC, <code>192.168.1.30</code>. En revanche, un port public donné ne peut mener qu'à <b>un seul</b> appareil : si deux PC de la maison veulent héberger un serveur sur le port 25565, il faudra donner un autre port public à l'un des deux.</p>
<div class="warn"><b>Le piège classique : l'adresse qui change.</b> La règle pointe vers <code>192.168.1.20</code>. Si ce PC reçoit son adresse par DHCP (chapitre 7), il peut en obtenir une autre après un redémarrage, et la redirection pointe alors dans le vide. Il faut donc donner au serveur une adresse fixe, ou faire une <b>réservation DHCP</b> sur la box (toujours la même adresse pour cette adresse MAC).</div>
<p>Deux remarques encore. D'abord, ton adresse publique elle-même peut changer, selon ton fournisseur : des services de « DNS dynamique » maintiennent un nom à jour pour que tes amis n'aient pas à retenir l'adresse. Ensuite, certaines applications demandent elles-mêmes à la box d'ouvrir des ports, grâce à un protocole appelé <b>UPnP</b>. C'est pratique, mais ça veut dire que n'importe quel programme de ton réseau, y compris un programme malveillant, peut ouvrir une porte vers l'extérieur. Beaucoup de gens préfèrent le désactiver.</p>
<p class="small">Le simulateur ne propose pas de redirection de port : cette partie est théorique. Tu peux en revanche faire une expérience dans l'exercice : depuis le terminal du serveur (sous Linux), tape <code>ping -c 4 203.0.113.2</code>. C'est la box elle-même qui répond, et aucun nouveau paquet n'apparaît dans les Échanges du PC : rien n'est transmis à l'intérieur sans ligne dans la table.</p>
<h3>Le CGNAT : quand l'opérateur fait aussi du NAT</h3>
<p>Le NAT de la box ne suffit plus à certains opérateurs. Ils n'ont pas assez d'adresses publiques pour en donner une à chaque client. Leur solution : ajouter un <b>deuxième étage de NAT</b> dans leur propre réseau. C'est le <b>CGNAT</b> (<i>Carrier-Grade NAT</i>, le NAT « à l'échelle d'un opérateur »).</p>
${diagCgnat({ home: 'Chez toi', isp: 'Réseau de l\'opérateur', note: 'Ta box reçoit une adresse non publique ; l\'adresse publique est partagée avec d\'autres clients.' })}
<p>Ta box ne reçoit plus une adresse publique, mais une adresse de la plage <code>100.64.0.0/10</code>, réservée exactement à cet usage. Un équipement de l'opérateur fait ensuite sortir des centaines, voire des milliers de clients avec un petit nombre d'adresses publiques. Ton paquet est donc traduit deux fois : par ta box, puis par l'opérateur.</p>
<p>Pour naviguer, regarder des vidéos ou utiliser une messagerie, ça ne change rien. Les conséquences apparaissent ailleurs :</p>
<ul><li><b>Pas de redirection de port possible</b> : tu peux configurer ta box comme tu veux, le second NAT, chez l'opérateur, ne connaît pas ta règle. Héberger un serveur devient impossible sans passer par un service extérieur.</li>
<li><b>Une adresse partagée</b> : si un autre client qui partage ton adresse se fait bannir d'un site, tu peux être bloqué avec lui.</li>
<li><b>Certains jeux en ligne et appels vidéo</b> ont plus de mal à établir des liaisons directes entre joueurs.</li></ul>
<div class="reallife"><b>🏡 Chez toi</b><br>Ton téléphone, en 4G ou 5G, est presque toujours derrière un CGNAT pour son trafic IPv4. Pour le savoir sur une box, compare l'adresse « WAN » affichée dans son interface avec l'adresse publique que donnent les sites du type « quelle est mon IP ». Si elles diffèrent, ou si celle de la box commence par <code>100.64</code> à <code>100.127</code>, il y a un NAT en plus chez l'opérateur. Certains proposent de t'en sortir sur simple demande.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Redirection de port : une ligne permanente « port public → appareil intérieur », créée à la main, qui permet les connexions entrantes.</li>
<li>Le serveur visé doit garder une adresse fixe.</li>
<li>CGNAT : un second NAT chez l'opérateur ; adresse en <code>100.64.0.0/10</code> sur la box ; plus de redirection de port possible.</li></ul></div>` },
    {
      id: 'limits', title: 'Ce que le NAT change (et ce qu\'il ne fait pas)', html: () => `
<p>Le NAT a sauvé IPv4, mais il n'est pas gratuit. Il casse une idée de départ d'Internet : chaque machine pouvait en joindre n'importe quelle autre, directement. Avec le NAT, il y a un intermédiaire au milieu qui réécrit les paquets, et ça a des conséquences que tout le monde finit par rencontrer.</p>
<h3>Ça ne marche que dans un sens</h3>
${diagInbound({ inside: 'Réseau privé', drop: 'Aucune ligne dans la table NAT pour ce port : la box ne sait pas à qui le donner, elle le jette.' })}
<p>Une connexion qui part de chez toi crée une ligne dans la table, et la réponse revient. Mais un paquet qui arrive d'Internet sans avoir été demandé ne correspond à aucune ligne. Ce n'est pas que la box l'interdit : elle ne sait littéralement pas à quel appareil il est destiné, puisque l'adresse <code>203.0.113.2</code> représente toute la maison.</p>
<p>Conséquence pratique : pour qu'un appareil de chez toi soit joignable depuis l'extérieur, il faut une redirection de port (leçon précédente). Les applications qui veulent relier deux appareils situés chacun derrière un NAT (appel vidéo, jeu en réseau, partage de fichiers en pair à pair) doivent ruser. Elles passent souvent par un serveur intermédiaire qui aide les deux côtés à découvrir leur adresse publique et à ouvrir chacun une ligne dans leur table au même moment. Quand ça échoue, le trafic transite par un relais, ce qui marche, mais avec plus de délai.</p>
<h3>Les protocoles qui écrivent des adresses dans leurs données</h3>
<p>La box réécrit les en-têtes IP, TCP et UDP. Elle ne touche pas aux <b>données</b> transportées. Or certains protocoles anciens ou particuliers mettent une adresse IP dans leurs données : « rappelle-moi sur 192.168.1.10, port 5000 ». L'autre côté reçoit une adresse privée qui ne lui sert à rien. C'est le cas du FTP en mode actif ou de certains protocoles de téléphonie sur IP. Pour les faire passer, les routeurs embarquent des modules spécialisés (des « ALG ») qui savent lire et corriger ces données, protocole par protocole.</p>
<p>De même, certains protocoles de sécurité vérifient que l'en-tête IP n'a pas été modifié en route. Pour eux, une traduction ressemble à une attaque. Il existe des contournements, mais retiens l'idée : le NAT peut gêner tout protocole qui suppose que les adresses arrivent intactes.</p>
<h3>Qui a fait quoi ?</h3>
<p>Vu de l'extérieur, toute la maison (ou tous les clients d'un CGNAT) a la même adresse. Pour retrouver l'auteur d'une connexion, il faut les journaux du NAT, avec l'heure et le port exacts. C'est d'ailleurs pour ça que les opérateurs qui font du CGNAT conservent ces journaux.</p>
<h3>NAT et pare-feu : ne pas confondre</h3>
<p>Comme le NAT jette les paquets entrants non sollicités, on entend souvent dire qu'« il protège ». C'est vrai en partie, mais c'est un effet de bord, pas son rôle. La différence est importante :</p>
<table class="cmp"><tr><th></th><th>NAT</th><th>Pare-feu</th></tr>
<tr><td>Son but</td><td>économiser des adresses publiques</td><td>décider ce qui a le droit de passer</td></tr>
<tr><td>Ce qu'il fait</td><td>réécrit les adresses et les ports</td><td>compare chaque paquet à des règles, laisse passer ou bloque</td></tr>
<tr><td>Trafic sortant</td><td class="ko">tout passe, il ne filtre rien</td><td class="ok">peut bloquer (un service, un appareil…)</td></tr>
<tr><td>Trafic entrant non sollicité</td><td>jeté, mais seulement parce qu'aucune ligne ne correspond</td><td class="ok">bloqué ou autorisé selon les règles</td></tr>
<tr><td>Avec une redirection de port</td><td class="ko">tout ce qui arrive sur ce port passe</td><td class="ok">peut limiter les sources autorisées</td></tr></table>
<p>Un logiciel malveillant installé sur ton PC peut se connecter vers l'extérieur sans aucune difficulté : le NAT lui crée même gentiment sa ligne dans la table. Et avec IPv6, où chaque appareil a sa propre adresse publique et où le NAT disparaît en général, il ne reste plus que le pare-feu pour faire le tri. C'est le sujet du chapitre suivant.</p>
<div class="keypoint"><b>Récapitulatif du chapitre</b><ul>
<li>IPv4 n'a que 4,3 milliards d'adresses, et le stock de publiques est épuisé.</li>
<li>Plages privées (RFC 1918) : <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> (172.16 à 172.31), <code>192.168.0.0/16</code>. Jamais routées sur Internet.</li>
<li>Le NAT, sur le routeur de bordure, remplace l'adresse source privée par une adresse publique et retient la correspondance dans sa table.</li>
<li>Statique (1 pour 1), dynamique (une réserve), PAT (une adresse, des ports différents : le cas de la box).</li>
<li>Les connexions entrantes demandent une redirection de port ; le CGNAT les rend impossibles.</li>
<li>Le NAT n'est pas un pare-feu.</li></ul></div>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'private', title: 'Private and public addresses', html: () => `
<p>In chapter 1, your phone had a <code>192.168.1.x</code> address. So does your neighbour's, most likely. And so do millions of other households' around the world. Yet you were told an IP address had to be unique for a packet to reach the right place. So how does the Internet cope? The answer fits in one sentence: <b>those addresses never go on the Internet</b>. To understand how we got here, we need a short detour through history.</p>
${diagPrivate({ home1: 'Your home', home2: 'Your neighbour\'s', pub: 'public addresses, unique worldwide', same: 'The same private addresses on both sides: no problem, they stay at home.' })}
<h3>There aren't enough IPv4 addresses</h3>
<p>An IPv4 address is 32 bits long (you saw this in chapter 11). That gives 2<sup>32</sup> combinations, or <b>4,294,967,296</b> addresses. When IPv4 was designed, at the end of the 1970s, that number looked huge: the Internet linked a few hundred machines in universities and labs.</p>
<p>Do the maths today: more than 8 billion people, and many have a phone, a computer, a console, a smart TV, sometimes a watch… And out of the 4.3 billion, many are reserved for special uses (more on that below). The numbers don't add up, not even close.</p>
<p>Public addresses are handed out by a worldwide body, <b>IANA</b>, to five regional registries, which pass them on to internet providers and companies. In 2011, IANA gave away its last blocks. In 2019, the European registry (RIPE NCC) announced it had run out. Today, a public IPv4 address is bought and sold between companies, like any scarce good.</p>
<p>Two ideas let the Internet keep growing anyway: <b>private addresses</b> and <b>NAT</b>, which almost always go together. The real long-term fix is called IPv6 (chapter 20).</p>
<h3>The three private ranges (RFC 1918)</h3>
<p>In 1996, a reference document, <b>RFC 1918</b>, set aside three address blocks for internal networks. Anyone can use them at home or at work without asking anybody. The flip side: these addresses mean nothing on the Internet.</p>
${diagRanges({ u1: 'large companies, ISPs, server networks', u2: 'medium-sized companies, some container networks', u3: 'home boxes and small networks (often 192.168.0.x or 1.x)', addr: 'addresses', note: 'Learn these by heart: it\'s a classic exam question.' })}
<p>The middle range is the one that trips everyone up. <code>172.16.0.0/12</code> does not mean “everything starting with 172”. The /12 prefix fixes the 8 bits of the first byte and the first 4 bits of the second. So the second byte is <code>0001xxxx</code> in binary, which is 16 (<code>00010000</code>) to 31 (<code>00011111</code>). A few examples:</p>
<ul><li><code>172.16.5.1</code> → private (16 is between 16 and 31).</li>
<li><code>172.31.255.254</code> → private (31, the last value of the range).</li>
<li><code>172.32.0.1</code> → <b>public</b> (32 is outside the range).</li>
<li><code>192.169.1.1</code> → <b>public</b>: only <code>192.168</code> is private.</li>
<li><code>10.200.3.4</code> → private: anything starting with 10.</li></ul>
<h3>Why they aren't routed on the Internet</h3>
<p>Imagine an Internet router accepting a route to <code>192.168.1.0/24</code>. Which home should it send the packet to? Millions of them use that network. The destination simply makes no sense at the scale of the planet. That's why the rule is strict: providers <b>never advertise a route to a private range</b>, and most filter packets that carry one.</p>
<p>The problem exists the other way round too. If your PC sent a packet to a server with <code>192.168.1.10</code> as the source address, and it somehow arrived, the server would reply to <code>192.168.1.10</code>… an address its own provider has no way to reach. The reply would be lost. That's exactly what you'll see in this chapter's exercise.</p>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Public</b>: unique worldwide, assigned by a registry, reachable from the Internet.</li>
<li><b>Private</b>: <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code>, <code>192.168.0.0/16</code>. Reusable by everyone, never routed on the Internet.</li>
<li>A device with only a private address needs a go-between to get out: that's NAT.</li></ul></div>
<h3>Other special addresses worth recognising</h3>
<p>They aren't “private” in the RFC 1918 sense, but they don't travel on the Internet either. You'll run into them sooner or later:</p>
<table class="cmp"><tr><th>Range</th><th>What it's for</th></tr>
<tr><td><code>127.0.0.0/8</code></td><td>loopback: <code>127.0.0.1</code> means the machine itself</td></tr>
<tr><td><code>169.254.0.0/16</code></td><td>the address Windows or macOS give themselves when DHCP doesn't answer: if you see it, DHCP has failed</td></tr>
<tr><td><code>100.64.0.0/10</code></td><td>reserved for providers doing CGNAT (more on that later)</td></tr>
<tr><td><code>192.0.2.0/24</code>, <code>198.51.100.0/24</code>, <code>203.0.113.0/24</code></td><td>reserved for documentation and examples</td></tr></table>
<p class="small">That's why the simulator's exercises use <code>203.0.113.2</code> for the box and <code>198.51.100.10</code> for the server: these addresses play the part of public addresses with no risk of landing on someone's real one.</p>` },
    {
      id: 'nat', title: 'NAT: the principle and its variants', html: () => `
<p>Your box has <b>a single public address</b>, given by your internet provider. Behind it you may have ten devices, all in <code>192.168.1.x</code>. Yet they all use the Internet at the same time, and each gets its own replies. The mechanism that makes this possible is called <b>NAT</b>, for <i>Network Address Translation</i>.</p>
${diagNat({ inside: 'Private network', server: 'Server', from1: 'from 192.168.1.10', from2: 'from 203.0.113.2', table: 'The box writes in its NAT table:' })}
<h3>The principle in three steps</h3>
<ol class="steps"><li>Your PC sends a packet to the server <code>198.51.100.10</code>. It puts its own address as the source: <code>192.168.1.10</code>. Nothing special for the PC: it goes through its gateway as usual.</li>
<li>The packet reaches the box, which is about to send it out of its Internet-side interface. On the way, it <b>replaces the private source address</b> with its public address <code>203.0.113.2</code>. It also changes the source port if needed, and <b>records the mapping</b> in a table: the NAT table.</li>
<li>The server replies to the address it saw, so to <code>203.0.113.2</code>. The box receives the reply, looks up its table, finds that this exchange belongs to your PC, puts <code>192.168.1.10</code> back as the destination and forwards the packet on the local network.</li></ol>
<p>Your PC notices nothing: it sent a packet to the server and gets a reply from the server. Neither does the server: it talked to <code>203.0.113.2</code> and will never know there was a PC behind it. All the work happens in the box, which rewrites the IP and TCP/UDP headers on the fly (and recalculates the checksums along the way, since the header contents changed).</p>
<div class="warn"><b>NAT happens on a router.</b> It isn't the PC that translates its own address: it's the device sitting on the border between the private network and the Internet. So it must know which interface is “inside” and which is “outside”. Everything going from inside to outside gets translated.</div>
<h3>Three variants</h3>
<p>The word “NAT” actually covers several ways of doing things. Networking courses distinguish three, and it helps to recognise them:</p>
${diagTypes({ t1: 'Static NAT', t2: 'Dynamic NAT', t3: 'PAT (overload)', pool: 'pool: .5 to .7', full: '192.168.1.13 → ✘', pub: 'just one: 203.0.113.2', c1: ['1 private = 1 public', 'fixed, both ways'], c2: ['taken from a pool', 'for the exchange'], c3: ['everyone on 1 address', 'told apart by port'] })}
<p><b>Static NAT</b> ties one private address to one public address, permanently. <code>192.168.1.20</code> always goes out as <code>203.0.113.5</code>, and anything arriving on <code>203.0.113.5</code> is sent to <code>192.168.1.20</code>. It works both ways, which makes it useful for a server that must be reachable from the Internet. On the other hand, it saves nothing: you need one public address per machine.</p>
<p><b>Dynamic NAT</b> has a <b>pool</b> of public addresses. When a device wants to go out, the router lends it a free one and takes it back once it's no longer used (after an idle timeout). In the diagram, the pool holds three addresses (.5, .6 and .7): the first three devices get out, the fourth can't get out until an address is released. Better than static, but still limited by the size of the pool.</p>
<p><b>PAT</b> (<i>Port Address Translation</i>), also called <b>NAT overload</b> or NAPT, lets <b>all</b> devices out with <b>a single</b> public address. How does the box find its way on the return trip? Thanks to the <b>ports</b> you discovered in chapter 8: each connection gets a different port number on the public side, and that number tells the box who each reply belongs to.</p>
<div class="reallife"><b>🏡 At home</b><br>Your box does PAT. When people say “the box's NAT”, that's what they mean, and it's also what the simulator does. Companies often use a mix: PAT so staff can get out, and a few static translations (or port forwards) for their public servers.</div>
<h3>A bit of vocabulary</h3>
<p>In Cisco documentation you'll come across terms that sound complicated but name simple things. The <b>inside local</b> address is your PC's private address, <code>192.168.1.10</code>. The <b>inside global</b> address is the public address that represents it outside, <code>203.0.113.2</code>. The <b>outside global</b> address is the remote server's, <code>198.51.100.10</code>.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>NAT rewrites the source address of outgoing packets, and the destination address of the replies coming back.</li>
<li>It happens on the border router, which keeps a mapping table.</li>
<li>Static: 1 to 1, permanent. Dynamic: a shared pool. PAT: a single address, ports make the difference.</li></ul></div>` },
    {
      id: 'table', title: 'The NAT table step by step', html: () => `
<p>This is the heart of the chapter, so let's take our time. We'll follow a box doing PAT for a few seconds in the life of a household and watch its table fill up line by line. The setting: the box has the public address <code>203.0.113.2</code>. The PC is <code>192.168.1.10</code>, the laptop <code>192.168.1.11</code>. On the Internet, a web server at <code>198.51.100.10</code> and a DNS server at <code>198.51.100.53</code>.</p>
<p>A reminder from chapter 8 before we start: when a device opens a connection, it picks a temporary <b>source port</b> itself, often starting at 49152. The destination port names the service (80 for the web, 53 for DNS).</p>
<h3>Step 1: the PC opens a web page</h3>
<p>The PC sends a TCP segment from <code>192.168.1.10:49152</code> to <code>198.51.100.10:80</code>. The box has no line for it yet. It picks a free public port, say 20000, and writes:</p>
<p><code>TCP 192.168.1.10:49152 ⇄ 203.0.113.2:20000</code></p>
<p>The packet leaves with the source <code>203.0.113.2:20000</code>.</p>
<h3>Step 2: the laptop opens the same page, at the same moment</h3>
<p>The laptop has also picked port 49152. That's normal: each device numbers its ports on its own, without knowing what the others are doing. If the box only changed the address, both connections would leave with <b>exactly</b> the same identity: <code>203.0.113.2:49152</code> to <code>198.51.100.10:80</code>. On the way back, there'd be no way to tell who gets what.</p>
<p>That's precisely why PAT changes the port too. The box gives 20001 to the laptop:</p>
<p><code>TCP 192.168.1.11:49152 ⇄ 203.0.113.2:20001</code></p>
${diagRewrite({ inside: 'Private side', outside: 'Internet side', go: 'outbound: the source changes', back: 'return: the destination is set back to the private address' })}
<h3>Step 3: the PC makes a DNS request</h3>
<p>The PC wants to resolve a name. It sends a UDP datagram from its port 49153 to <code>198.51.100.53:53</code>. New exchange, new line: the box assigns 20002. So the same device can have several lines, one per exchange.</p>
<h3>Step 4: the laptop runs a ping</h3>
<p>Ping uses ICMP, which has no ports. To cope, the box uses the <b>identifier</b> carried by every ICMP echo message and treats it like a port. That identifier, chosen by the ping command (say 4711), is replaced by a number of the box's own, here 20003.</p>
${diagTable({ c1: 'Proto', c2: 'Inside (private)', c3: 'Outside (public)', c4: 'To', note1: 'One line per exchange. Same public address everywhere: only the port changes.', note2: 'The “To” column is there to help you; the simulator only shows the first three.' })}
<h3>Step 5: the replies come back</h3>
<p>The web server replies to the second connection. Its packet's destination is <code>203.0.113.2:20001</code>. The box looks up 20001 for TCP in its table, finds <code>192.168.1.11:49152</code>, rewrites the destination and sends the packet to the laptop. For the DNS reply, arriving on UDP port 20002, it finds the PC. Every reply finds its owner, even though from the Internet there's only one machine: <code>203.0.113.2</code>.</p>
<p>And if a packet arrives on <code>203.0.113.2:20050</code>, a port that appears in no line? The box doesn't know who it's for. It drops it. Keep that in mind; we'll come back to it in the last lesson.</p>
<div class="warn"><b>The numbers vary from box to box.</b> The simulator numbers public ports from 20000 upwards, in order, so you can spot them easily. A real box often picks a random number, or keeps the original port if it's free. It also clears unused lines after a while (from a few tens of seconds to a few minutes for UDP, much longer for an open TCP connection). The principle stays the same.</div>
<p>How many devices can hide behind one address? Port numbers go from 0 to 65,535, so a box can track tens of thousands of exchanges at once per protocol. For a household, that's plenty. For a provider wanting to put thousands of customers behind a single address, it gets tight, as we'll see with CGNAT.</p>
<h3>Seeing it in the simulator</h3>
<p>In the simulator, NAT is configured on a router, interface by interface. In the router's window, the interface list has a <b>NAT</b> column with an “<b>Internet side</b>” box. You tick it on the interface leading outside, and only that one. Anything leaving through that interface from another one then takes its address.</p>
<p>To observe the result, you have three places to look:</p>
<ul><li>the box's <b>Tables</b> tab, which shows a <b>NAT table</b> with three columns: protocol, inside (private), outside (public);</li>
<li>the server's <b>Exchanges</b> tab, where the source IP of received packets is <code>203.0.113.2</code>, never <code>192.168.1.x</code>;</li>
<li>the box's own <b>Exchanges</b> tab, where you can compare the same packet before and after translation.</li></ul>
<div class="tryit"><b>🎯 Exercise</b><p>A home (a PC and a laptop behind a box) and a web server “on the Internet”. At first NAT is disabled: pinging the server fails (it shows <code>Request timed out.</code>: no reply came back), because the provider's router can't send the replies back to <code>192.168.1.x</code>. Tick “Internet side” on the box's <code>eth1</code> interface (<code>203.0.113.2</code>), test again, open the site in the browser, then read the box's NAT table and the source address seen by the server.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<p class="small">To see several lines, ping from the PC <b>and</b> from the laptop, then open the site from both: you'll recreate this lesson's scenario.</p>` },
    {
      id: 'forward', title: 'Port forwarding and CGNAT', html: () => `
<p>So far, every connection started from the inside. But sometimes you want the opposite: someone on the Internet reaching a device in your home. A game server for your friends, a small personal site, remote access to a camera or a NAS… With PAT alone, that's impossible: a packet arriving from outside unrequested matches no line, and the box drops it.</p>
<h3>Port forwarding</h3>
<p>The fix is to write a permanent line into the table <b>by hand</b>: “anything arriving on this port of my public address, send it to this inside device”. That's <b>port forwarding</b>, sometimes also called destination NAT, or “opening a port”.</p>
${diagForward({ home: 'Your home', friend: 'A friend', srv: 'Game server', to: '→ 203.0.113.2:25565', rule: 'Forwarding rule on the box:' })}
<p>Let's follow an example. You host a game server on a PC at <code>192.168.1.20</code>, listening on TCP port 25565. In your box's interface, you create the rule “TCP 25565 → 192.168.1.20:25565”. Your friend, whose address is <code>198.51.100.77</code>, connects to <code>203.0.113.2:25565</code>:</p>
<ol class="steps"><li>The packet reaches the box with the destination <code>203.0.113.2:25565</code>.</li>
<li>The box finds the rule and replaces the destination with <code>192.168.1.20:25565</code>.</li>
<li>The server replies to <code>198.51.100.77</code>. The box puts its own public address back as the source, and your friend gets a reply that seems to come from <code>203.0.113.2:25565</code>, exactly the address they contacted.</li></ol>
<p>The public port and the inside port don't have to match. You can perfectly well forward public port 8080 to port 80 on another PC, <code>192.168.1.30</code>. However, a given public port can lead to <b>only one</b> device: if two PCs in the house want to host a server on port 25565, one of them needs a different public port.</p>
<div class="warn"><b>The classic trap: the address that changes.</b> The rule points to <code>192.168.1.20</code>. If that PC gets its address via DHCP (chapter 7), it may get a different one after a reboot, and the forward then points at nothing. So give the server a fixed address, or set up a <b>DHCP reservation</b> on the box (always the same address for that MAC address).</div>
<p>Two more remarks. First, your public address itself may change, depending on your provider: “dynamic DNS” services keep a name up to date so your friends don't have to remember the address. Second, some applications ask the box to open ports themselves, using a protocol called <b>UPnP</b>. Handy, but it means any program on your network, malicious ones included, can open a door to the outside. Many people prefer to turn it off.</p>
<p class="small">The simulator has no port forwarding: this part is theory. You can still try an experiment in the exercise: in the server's terminal (it runs Linux), type <code>ping -c 4 203.0.113.2</code>. The box itself answers, and no new packet shows up in the PC's Exchanges: nothing is passed inside without a line in the table.</p>
<h3>CGNAT: when the provider does NAT too</h3>
<p>The box's NAT is no longer enough for some providers. They don't have enough public addresses to give one to every customer. Their fix: add a <b>second layer of NAT</b> inside their own network. That's <b>CGNAT</b> (<i>Carrier-Grade NAT</i>).</p>
${diagCgnat({ home: 'Your home', isp: 'Provider\'s network', note: 'Your box gets a non-public address; the public address is shared with other customers.' })}
<p>Your box no longer gets a public address, but one from the <code>100.64.0.0/10</code> range, reserved for exactly this purpose. A provider device then lets hundreds or even thousands of customers out with a small number of public addresses. So your packet is translated twice: by your box, then by the provider.</p>
<p>For browsing, watching videos or messaging, nothing changes. The consequences show up elsewhere:</p>
<ul><li><b>No port forwarding</b>: configure your box however you like, the second NAT, at the provider, doesn't know your rule. Hosting a server becomes impossible without going through an outside service.</li>
<li><b>A shared address</b>: if another customer sharing your address gets banned from a site, you may be blocked along with them.</li>
<li><b>Some online games and video calls</b> struggle more to set up direct links between players.</li></ul>
<div class="reallife"><b>🏡 At home</b><br>Your phone, on 4G or 5G, is almost always behind a CGNAT for its IPv4 traffic. To check on a box, compare the “WAN” address shown in its interface with the public address reported by “what is my IP” sites. If they differ, or if the box's starts with <code>100.64</code> to <code>100.127</code>, there's an extra NAT at the provider. Some will take you off it if you ask.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Port forwarding: a permanent “public port → inside device” line, created by hand, which allows incoming connections.</li>
<li>The target server must keep a fixed address.</li>
<li>CGNAT: a second NAT at the provider; a <code>100.64.0.0/10</code> address on the box; no more port forwarding.</li></ul></div>` },
    {
      id: 'limits', title: 'What NAT changes (and what it doesn\'t do)', html: () => `
<p>NAT saved IPv4, but it isn't free. It breaks one of the Internet's founding ideas: any machine could reach any other, directly. With NAT, there's a go-between in the middle rewriting packets, and that has consequences everyone eventually runs into.</p>
<h3>It only works one way</h3>
${diagInbound({ inside: 'Private network', drop: 'No line in the NAT table for this port: the box doesn\'t know who it\'s for, so it drops it.' })}
<p>A connection started from your home creates a line in the table, and the reply comes back. But a packet arriving from the Internet unrequested matches no line. It isn't that the box forbids it: it literally doesn't know which device it's for, since the address <code>203.0.113.2</code> stands for the whole house.</p>
<p>In practice: for a device in your home to be reachable from outside, you need a port forward (previous lesson). Applications that want to connect two devices each sitting behind a NAT (video calls, online games, peer-to-peer file sharing) have to be clever. They often use a helper server that lets both sides discover their public address and open a line in their own table at the same moment. When that fails, the traffic goes through a relay, which works, but with more delay.</p>
<h3>Protocols that write addresses into their data</h3>
<p>The box rewrites the IP, TCP and UDP headers. It doesn't touch the <b>data</b> being carried. But some old or unusual protocols put an IP address inside their data: “call me back on 192.168.1.10, port 5000”. The other side receives a private address that's no use to it. That's the case for FTP in active mode and some voice-over-IP protocols. To get them through, routers include specialised modules (“ALGs”) that can read and fix that data, protocol by protocol.</p>
<p>Likewise, some security protocols check that the IP header wasn't modified on the way. To them, a translation looks like an attack. Workarounds exist, but remember the idea: NAT can get in the way of any protocol that assumes addresses arrive intact.</p>
<h3>Who did what?</h3>
<p>From outside, the whole house (or every customer of a CGNAT) has the same address. To find who made a connection, you need the NAT logs, with the exact time and port. That's also why providers running CGNAT keep those logs.</p>
<h3>NAT and firewall: don't mix them up</h3>
<p>Since NAT drops unrequested incoming packets, you often hear that “it protects you”. Partly true, but it's a side effect, not its job. The difference matters:</p>
<table class="cmp"><tr><th></th><th>NAT</th><th>Firewall</th></tr>
<tr><td>Its goal</td><td>saving public addresses</td><td>deciding what is allowed through</td></tr>
<tr><td>What it does</td><td>rewrites addresses and ports</td><td>compares each packet with rules, allows or blocks</td></tr>
<tr><td>Outgoing traffic</td><td class="ko">everything passes, it filters nothing</td><td class="ok">can block (a service, a device…)</td></tr>
<tr><td>Unrequested incoming traffic</td><td>dropped, but only because no line matches</td><td class="ok">blocked or allowed according to the rules</td></tr>
<tr><td>With a port forward</td><td class="ko">anything arriving on that port gets through</td><td class="ok">can restrict the allowed sources</td></tr></table>
<p>Malware installed on your PC can connect outward without any trouble: NAT even kindly creates its line in the table. And with IPv6, where every device has its own public address and NAT usually goes away, only the firewall is left to sort things out. That's the topic of the next chapter.</p>
<div class="keypoint"><b>Chapter summary</b><ul>
<li>IPv4 only has 4.3 billion addresses, and the stock of public ones has run out.</li>
<li>Private ranges (RFC 1918): <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> (172.16 to 172.31), <code>192.168.0.0/16</code>. Never routed on the Internet.</li>
<li>NAT, on the border router, replaces the private source address with a public one and remembers the mapping in its table.</li>
<li>Static (1 to 1), dynamic (a pool), PAT (one address, different ports: what your box does).</li>
<li>Incoming connections need a port forward; CGNAT makes them impossible.</li>
<li>NAT is not a firewall.</li></ul></div>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'nat', icon: '🏢', part: 2,
  title: { fr: 'Adresses privées et NAT', en: 'Private addresses and NAT' },
  summary: { fr: 'Pourquoi les adresses IPv4 manquent, les plages privées, et comment le NAT fait sortir toute la maison avec une seule adresse (sans laisser Internet entrer sans invitation).', en: 'Why IPv4 addresses ran out, the private ranges, and how NAT lets the whole house out with one address (without letting the Internet in uninvited).' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : faire sortir la maison', en: 'Exercise: letting the house out' },
      text: { fr: 'Depuis PC-Maison, « ping 198.51.100.10 » échoue : le routeur du fournisseur ne sait pas renvoyer vers 192.168.1.x. Sur la Box, coche « côté Internet » dans la colonne NAT de l\'interface eth1 (203.0.113.2). Reteste, ouvre le site dans le navigateur, puis regarde la table NAT de la Box (onglet Tables) et l\'adresse source vue par Serveur-Web dans ses Échanges.', en: 'From Home-PC, “ping 198.51.100.10” fails: the ISP router can\'t send replies back to 192.168.1.x. On the Box, tick “Internet side” in the NAT column of interface eth1 (203.0.113.2). Test again, open the site in the browser, then look at the Box\'s NAT table (Tables tab) and the source address Web-Server sees in its Exchanges.' },
      build: (topo, t) => homeInternet(topo, t, { nat: false }),
    },
  },
};
