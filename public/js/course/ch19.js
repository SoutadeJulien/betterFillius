// Chapitre 19 — IPv6 : format, abréviation, préfixe, types d'adresses, SLAAC/DHCPv6, NDP, cohabitation, sécurité
import { svg, txt, box, cable, arrow, dev, bubble, zone, C } from './kit.js';

// ---------- schémas ----------

/** les 8 hextets, et le détail binaire du premier */
const diagHex = L => svg(680, 210, `
  ${['2001', '0db8', '0000', '0000', '0000', 'ff00', '0042', '8329'].map((g, i) => {
    const x = 20 + i * 80;
    return `${box(x, 40, 72, 44, i === 0 ? '#dbeafe' : '#f8fafc', i === 0 ? C.blue : '#cbd5e1', 8)}${txt(x + 36, 68, g, { mono: true, size: 15, weight: 700, fill: i === 0 ? C.blue : '#0f172a' })}${txt(x + 36, 28, String(i + 1), { size: 10.5, fill: C.muted })}`
      + (i < 7 ? txt(x + 76, 68, ':', { mono: true, size: 16, weight: 700, fill: C.muted }) : '');
  }).join('')}
  <path d="M20 92 L20 102 L92 102 L92 92" fill="none" stroke="${C.blue}" stroke-width="2"/>
  <line x1="56" y1="102" x2="56" y2="118" stroke="${C.blue}" stroke-width="2"/>
  ${txt(30, 138, L.bin, { anchor: 'start', mono: true, size: 12, weight: 700, fill: C.blue })}
  ${txt(340, 172, L.note1, { size: 11.5, fill: C.slate })}
  ${txt(340, 194, L.note2, { size: 11.5, fill: C.muted, italic: true })}
`);

const diagAddr = L => svg(680, 230, `
  ${txt(340, 34, '2001:0db8:0000:0000:0000:ff00:0042:8329', { mono: true, size: 17, weight: 700 })}
  ${txt(340, 58, L.groups, { size: 11.5, fill: C.muted })}
  ${box(60, 76, 560, 44, '#eff6ff', '#93c5fd', 10)}${txt(340, 104, '2001:db8:0:0:0:ff00:42:8329', { mono: true, size: 15, weight: 700, fill: C.blue })}
  ${txt(340, 140, L.rule1, { size: 11.5, fill: C.slate })}
  ${box(160, 156, 360, 44, '#f0fdf4', '#86efac', 10)}${txt(340, 184, '2001:db8::ff00:42:8329', { mono: true, size: 15, weight: 700, fill: C.green })}
  ${txt(340, 220, L.rule2, { size: 11.5, fill: C.slate })}
`);

const diagSplit = L => svg(680, 150, `
  ${box(20, 30, 320, 50, '#dbeafe', C.blue, 8)}${txt(180, 60, L.net, { weight: 700, fill: C.blue })}
  ${box(340, 30, 320, 50, '#dcfce7', C.green, 8)}${txt(500, 60, L.host, { weight: 700, fill: C.green })}
  ${txt(180, 104, L.netD, { size: 11.5, fill: C.slate })}${txt(500, 104, L.hostD, { size: 11.5, fill: C.slate })}
  ${txt(340, 136, L.note, { size: 11.5, fill: C.muted, italic: true })}
`);

/** structure typique : /48 du site, 16 bits de sous-réseau, 64 bits d'interface */
const diagStruct = L => svg(680, 200, `
  ${txt(140, 30, L.p1, { size: 11.5, weight: 700, fill: C.blue })}${txt(300, 30, L.p2, { size: 10.5, weight: 700, fill: C.purple })}${txt(500, 30, L.p3, { size: 11.5, weight: 700, fill: C.green })}
  ${box(20, 42, 240, 46, '#dbeafe', C.blue, 6)}${box(260, 42, 80, 46, '#f3e8ff', C.purple, 6)}${box(340, 42, 320, 46, '#dcfce7', C.green, 6)}
  ${txt(140, 70, '2001:0db8:acad', { mono: true, size: 13, weight: 700, fill: C.blue })}${txt(300, 70, '0001', { mono: true, size: 13, weight: 700, fill: C.purple })}${txt(500, 70, '0000:0000:0000:0010', { mono: true, size: 13, weight: 700, fill: C.green })}
  ${txt(140, 108, L.b1, { size: 11, fill: C.slate })}${txt(300, 108, '16 bits', { size: 11, fill: C.slate })}${txt(500, 108, L.b3, { size: 11, fill: C.slate })}
  ${txt(140, 126, L.g1, { size: 11, fill: C.muted })}${txt(300, 126, L.g2, { size: 11, fill: C.muted })}${txt(500, 126, L.g3, { size: 11, fill: C.muted })}
  <line x1="260" y1="140" x2="260" y2="156" stroke="${C.slate}" stroke-width="2"/><line x1="340" y1="140" x2="340" y2="156" stroke="${C.slate}" stroke-width="2"/>
  ${txt(260, 172, '/48', { mono: true, size: 12, weight: 700 })}${txt(340, 172, '/64', { mono: true, size: 12, weight: 700 })}
  ${txt(500, 172, L.note, { size: 11, fill: C.muted, italic: true })}
`);

/** les adresses d'une seule interface */
const diagAddrs = L => svg(680, 250, `
  ${dev('laptop', 80, 110, L.pc, 'eth0', 70)}
  ${L.rows.map(([t, a, col], i) => {
    const y = 18 + i * 44;
    return `${box(170, y, 500, 36, col + '12', col, 8)}${txt(184, y + 23, t, { anchor: 'start', size: 11.5, weight: 700, fill: col })}${txt(350, y + 23, a, { anchor: 'start', mono: true, size: 11.5 })}`;
  }).join('')}
  ${txt(420, 244, L.note, { size: 11, fill: C.muted, italic: true })}
`);

/** SLAAC : RS, RA, construction de l'adresse, DAD */
const diagSlaac = L => svg(680, 270, `
  ${cable(90, 110, 590, 110)}
  ${dev('router', 90, 110, L.r, 'fe80::1', 60)}${dev('laptop', 590, 110, 'PC', '', 60)}
  ${arrow(560, 72, 120, 72, 'blue', { dash: false })}${txt(340, 62, L.rs, { size: 11, weight: 700, fill: C.blue })}
  ${arrow(120, 150, 560, 150, 'green', { dash: false })}${txt(340, 172, L.ra, { size: 11, weight: 700, fill: C.green })}
  ${box(30, 190, 620, 34, '#f8fafc', '#cbd5e1', 8)}${txt(340, 212, L.build, { mono: true, size: 11.5, weight: 700 })}
  ${txt(340, 250, L.dad, { size: 11.5, fill: C.slate })}
`);

/** EUI-64 pas à pas */
const diagEui = L => svg(680, 230, `
  ${L.rows.map(([lab, val, col], i) => {
    const y = 34 + i * 38;
    return `${txt(24, y, lab, { anchor: 'start', size: 11.5, weight: 700, fill: col || C.slate })}${txt(330, y, val, { anchor: 'start', mono: true, size: 13, weight: 700, fill: col || '#0f172a' })}`;
  }).join('')}
  <line x1="20" y1="174" x2="660" y2="174" stroke="#cbd5e1" stroke-width="2"/>
  ${txt(340, 200, L.res, { mono: true, size: 13, weight: 700, fill: C.green })}
  ${txt(340, 222, L.note, { size: 11, fill: C.muted, italic: true })}
`);

/** NDP : résolution d'adresse avec NS (multicast) et NA (unicast) */
const diagNdp = L => svg(680, 300, `
  ${dev('pc', 90, 140, 'PC1', '…:1::10', 56)}${dev('pc', 580, 60, 'PC2', '…:1::20', 50)}${dev('pc', 580, 210, 'PC3', '…:1::30', 50)}
  ${arrow(124, 122, 548, 66, 'orange', { dash: false })}${txt(300, 70, L.ns, { size: 11, weight: 700, fill: C.orange })}
  ${arrow(124, 156, 548, 206, 'muted')}${txt(400, 232, L.ignore, { size: 11, fill: C.muted, italic: true })}
  ${arrow(548, 84, 128, 140, 'green', { dash: false })}${txt(350, 136, L.na, { size: 11, weight: 700, fill: C.green })}
  ${txt(340, 290, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** double pile */
const diagDual = L => svg(680, 240, `
  ${box(20, 20, 240, 36, '#f8fafc', '#cbd5e1', 8)}${txt(140, 43, L.app, { size: 12, weight: 700 })}
  ${box(20, 62, 240, 36, '#f8fafc', '#cbd5e1', 8)}${txt(140, 85, 'TCP / UDP', { size: 12, weight: 700 })}
  ${box(20, 104, 116, 52, '#ffedd5', C.orange, 8)}${txt(78, 126, 'IPv4', { size: 12, weight: 800, fill: C.orange })}${txt(78, 144, '192.168.1.20', { mono: true, size: 10, fill: C.orange })}
  ${box(144, 104, 116, 52, '#dbeafe', C.blue, 8)}${txt(202, 126, 'IPv6', { size: 12, weight: 800, fill: C.blue })}${txt(202, 144, '2001:db8:1::20', { mono: true, size: 10, fill: C.blue })}
  ${box(20, 162, 240, 36, '#f8fafc', '#cbd5e1', 8)}${txt(140, 185, 'Ethernet / Wi-Fi', { size: 12, weight: 700 })}
  ${box(320, 30, 340, 120, '#fff', '#cbd5e1', 10)}${txt(490, 54, L.dns, { size: 12, weight: 700 })}
  ${txt(340, 82, 'A', { anchor: 'start', mono: true, size: 12, weight: 700, fill: C.orange })}${txt(400, 82, '203.0.113.80', { anchor: 'start', mono: true, size: 12 })}
  ${txt(340, 108, 'AAAA', { anchor: 'start', mono: true, size: 12, weight: 700, fill: C.blue })}${txt(400, 108, '2001:db8:80::80', { anchor: 'start', mono: true, size: 12 })}
  ${txt(490, 136, L.pref, { size: 11, fill: C.blue, weight: 700 })}
  ${arrow(262, 90, 318, 90, 'slate', { dash: false })}
  ${txt(490, 182, L.note1, { size: 11.5, fill: C.slate })}${txt(490, 202, L.note2, { size: 11.5, fill: C.slate })}
`);

/** NAT64 + DNS64 */
const diagNat64 = L => svg(680, 250, `
  ${zone(10, 50, 250, 150, C.blue, L.z6)}${zone(420, 50, 250, 150, C.orange, L.z4)}
  ${cable(90, 140, 340, 140)}${cable(340, 140, 590, 140)}
  ${dev('laptop', 90, 140, L.phone, '2001:db8:1::5', 54)}${dev('router', 340, 140, 'NAT64', '', 58)}${dev('server', 590, 140, L.srv, '192.0.2.10', 54)}
  ${arrow(120, 100, 310, 100, 'blue', { dash: false })}${txt(215, 90, '→ 64:ff9b::c000:20a', { mono: true, size: 10.5, weight: 700, fill: C.blue })}
  ${arrow(370, 100, 560, 100, 'orange', { dash: false })}${txt(465, 90, '→ 192.0.2.10', { mono: true, size: 10.5, weight: 700, fill: C.orange })}
  ${bubble(340, 30, 400, L.dns64, C.purple)}
  ${txt(340, 236, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** pare-feu sans NAT */
const diagFw = L => svg(680, 250, `
  ${zone(440, 20, 230, 190, C.green, L.lan)}
  ${cable(90, 115, 300, 115)}${cable(300, 115, 520, 70)}${cable(300, 115, 520, 170)}
  ${dev('server', 90, 115, 'Internet', '', 56)}${dev('router', 300, 115, L.fw, '', 60)}
  ${dev('pc', 560, 70, '', '2001:db8:acad:1::20', 46)}${dev('pc', 560, 170, '', '2001:db8:acad:1::30', 46)}
  ${arrow(130, 70, 262, 70, 'red', { dash: false })}${txt(190, 48, L.in, { size: 11, weight: 700, fill: C.red })}${txt(272, 76, '✘', { size: 20, weight: 800, fill: C.red })}
  ${arrow(262, 165, 130, 165, 'green', { dash: false })}${txt(196, 186, L.back, { size: 11, weight: 700, fill: C.green })}
  ${txt(340, 238, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

// ---------- quiz ----------

const quizAbbrFr = [
  { q: 'Comment abréger 2001:0db8:0000:0000:0000:0000:0000:0001 ?', a: ['2001:db8::1', '2001:db8:1', '2001::db8::1'], ok: 0, why: 'On enlève les zéros en tête de chaque groupe, puis on remplace la plus longue suite de groupes nuls par « :: ». On n\'a le droit de mettre « :: » qu\'une seule fois.' },
  { q: 'Que vaut le groupe « 0100 » une fois abrégé ?', a: ['1', '100', '01'], ok: 1, why: 'On ne supprime que les zéros de tête, jamais ceux qui suivent un autre chiffre. 0100 devient 100.' },
  { q: 'Combien de groupes nuls le « :: » remplace-t-il dans 2001:db8:a::12 ?', a: ['1', '2', '4'], ok: 2, why: 'Il reste 4 groupes écrits (2001, db8, a, 12). Comme une adresse en compte 8, le « :: » en remplace 8 − 4 = 4.' },
  { q: 'Pourquoi 2001::1::5 est-elle invalide ?', a: ['Parce qu\'elle contient trop de chiffres', 'Parce qu\'avec deux « :: » on ne peut pas savoir combien de zéros va chaque côté', 'Parce qu\'une adresse ne peut pas finir par 5'], ok: 1, why: 'Il manque 5 groupes en tout, mais rien ne dit comment les répartir entre les deux « :: ». L\'adresse serait ambiguë, donc c\'est interdit.' },
];
const quizAbbrEn = [
  { q: 'How do you shorten 2001:0db8:0000:0000:0000:0000:0000:0001?', a: ['2001:db8::1', '2001:db8:1', '2001::db8::1'], ok: 0, why: 'Drop leading zeros in each group, then replace the longest run of zero groups with “::”. You may use “::” only once.' },
  { q: 'What does the group “0100” become once shortened?', a: ['1', '100', '01'], ok: 1, why: 'Only leading zeros are dropped, never those after another digit. 0100 becomes 100.' },
  { q: 'How many zero groups does “::” stand for in 2001:db8:a::12?', a: ['1', '2', '4'], ok: 2, why: '4 groups are written (2001, db8, a, 12). Since an address has 8, “::” stands for 8 − 4 = 4.' },
  { q: 'Why is 2001::1::5 invalid?', a: ['Because it has too many digits', 'Because with two “::” you can\'t tell how many zeros go on each side', 'Because an address can\'t end in 5'], ok: 1, why: '5 groups are missing in total, but nothing says how to split them between the two “::”. The address would be ambiguous, so it\'s forbidden.' },
];

const quizTypesFr = [
  { q: 'Une adresse qui commence par fe80: est…', a: ['une adresse globale, joignable depuis Internet', 'une adresse lien-local, valable seulement sur le réseau local', 'une adresse multicast'], ok: 1, why: 'fe80::/10 est la plage lien-local. Toute interface IPv6 en a une, et les routeurs ne la transmettent jamais vers un autre réseau.' },
  { q: 'Quel est l\'équivalent IPv6 de 127.0.0.1 ?', a: ['::', '::1', 'ff02::1'], ok: 1, why: '::1 est l\'adresse de bouclage. « :: » tout court est l\'adresse non spécifiée, et ff02::1 le groupe multicast de tous les nœuds.' },
  { q: 'Comment IPv6 joint-il tous les appareils d\'un réseau local, sans broadcast ?', a: ['Il ne peut pas', 'Avec le groupe multicast ff02::1', 'Avec l\'adresse ffff:ffff:…'], ok: 1, why: 'Le broadcast n\'existe plus. Le groupe multicast ff02::1 (tous les nœuds) le remplace quand on veut vraiment parler à tout le monde.' },
];
const quizTypesEn = [
  { q: 'An address starting with fe80: is…', a: ['a global address, reachable from the Internet', 'a link-local address, valid only on the local network', 'a multicast address'], ok: 1, why: 'fe80::/10 is the link-local range. Every IPv6 interface has one, and routers never forward it to another network.' },
  { q: 'What is the IPv6 equivalent of 127.0.0.1?', a: ['::', '::1', 'ff02::1'], ok: 1, why: '::1 is the loopback address. Plain “::” is the unspecified address, and ff02::1 the all-nodes multicast group.' },
  { q: 'How does IPv6 reach every device on a local network, without broadcast?', a: ['It can\'t', 'With the multicast group ff02::1', 'With the address ffff:ffff:…'], ok: 1, why: 'Broadcast is gone. The multicast group ff02::1 (all nodes) replaces it when you really need to talk to everyone.' },
];

const quizFr = [
  { q: 'Pourquoi IPv6 rend-il le NAT inutile en principe ?', a: ['Parce qu\'il y a assez d\'adresses pour donner une adresse globale à chaque appareil', 'Parce qu\'IPv6 n\'utilise pas de routeurs', 'Parce qu\'IPv6 est chiffré'], ok: 0, why: 'Avec 2¹²⁸ adresses, plus besoin de partager une adresse publique. Le pare-feu, lui, reste indispensable.' },
  { q: 'En IPv6, qui remplace ARP pour trouver l\'adresse MAC d\'un voisin ?', a: ['DHCPv6', 'NDP, avec les messages NS et NA', 'DNS'], ok: 1, why: 'NDP joue le même rôle qu\'ARP, avec des messages ICMPv6 envoyés en multicast plutôt qu\'en broadcast.' },
  { q: 'Avec SLAAC, d\'où l\'appareil tire-t-il le préfixe de son réseau ?', a: ['D\'un serveur DHCPv6 obligatoirement', 'Du message RA envoyé par le routeur', 'De son adresse MAC'], ok: 1, why: 'Le routeur annonce le préfixe (par exemple un /64) dans ses Router Advertisements. L\'appareil y ajoute lui-même son identifiant d\'interface.' },
  { q: 'Ton réseau passe en double pile, mais tu n\'as écrit des règles de pare-feu que pour IPv4. Quel est le risque ?', a: ['Aucun, IPv6 est sûr par nature', 'Le trafic IPv6 peut passer sans filtrage', 'IPv4 cesse de fonctionner'], ok: 1, why: 'Les deux protocoles sont filtrés séparément. Oublier IPv6, c\'est laisser une porte grande ouverte à côté d\'une porte bien fermée.' },
  { q: 'Un téléphone sur un réseau uniquement IPv6 veut joindre un site qui n\'a qu\'une adresse IPv4. Quelle technique l\'aide ?', a: ['NAT64 avec DNS64', 'Le split horizon', 'L\'adresse lien-local'], ok: 0, why: 'DNS64 fabrique une adresse IPv6 qui contient l\'adresse IPv4 du site, et le routeur NAT64 traduit les paquets entre les deux mondes.' },
];
const quizEn = [
  { q: 'Why does IPv6 make NAT unnecessary in principle?', a: ['Because there are enough addresses to give every device a global one', 'Because IPv6 doesn\'t use routers', 'Because IPv6 is encrypted'], ok: 0, why: 'With 2¹²⁸ addresses there\'s no need to share a public address. A firewall, though, remains essential.' },
  { q: 'In IPv6, what replaces ARP for finding a neighbour\'s MAC address?', a: ['DHCPv6', 'NDP, with NS and NA messages', 'DNS'], ok: 1, why: 'NDP does the same job as ARP, using ICMPv6 messages sent by multicast rather than broadcast.' },
  { q: 'With SLAAC, where does a device get its network prefix from?', a: ['Necessarily from a DHCPv6 server', 'From the RA message sent by the router', 'From its MAC address'], ok: 1, why: 'The router announces the prefix (for example a /64) in its Router Advertisements. The device adds its own interface identifier.' },
  { q: 'Your network goes dual stack, but you only wrote firewall rules for IPv4. What\'s the risk?', a: ['None, IPv6 is safe by nature', 'IPv6 traffic may get through unfiltered', 'IPv4 stops working'], ok: 1, why: 'The two protocols are filtered separately. Forgetting IPv6 means leaving a door wide open next to a well-locked one.' },
  { q: 'A phone on an IPv6-only network wants to reach a site that only has an IPv4 address. Which technique helps?', a: ['NAT64 with DNS64', 'Split horizon', 'The link-local address'], ok: 0, why: 'DNS64 builds an IPv6 address containing the site\'s IPv4 address, and the NAT64 router translates packets between the two worlds.' },
];

// ---------- leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi IPv6, et à quoi ressemble une adresse', html: () => `
<p class="lead">Une adresse IPv4 fait 32 bits. Ça donne 2³², soit environ 4,3 milliards d'adresses. Au début des années 1980, quand IPv4 a été normalisé, ça paraissait inépuisable : il n'y avait que quelques centaines d'ordinateurs connectés. Aujourd'hui, il y a plus de téléphones que d'humains, sans compter les ordinateurs, les télés, les montres et les caméras connectées.</p>
<h3>L'épuisement d'IPv4</h3>
<p>Et encore, les 4,3 milliards ne sont pas tous utilisables : des plages entières sont réservées (les adresses privées, le multicast, 127.0.0.0/8…). Les adresses publiques sont distribuées par l'IANA à cinq registres régionaux, qui les distribuent aux opérateurs. L'IANA a donné ses derniers blocs en <b>2011</b>. Le registre européen, le RIPE NCC, a distribué son tout dernier bloc en <b>2019</b>. Aujourd'hui, une adresse IPv4 publique s'achète sur un marché, à plusieurs dizaines de dollars pièce.</p>
<p>Comment Internet a-t-il tenu ? Avec des rustines :</p>
<ul>
<li><b>Les adresses privées et le NAT</b> (chapitre 12) : toute ta maison partage une seule adresse publique.</li>
<li><b>Le CGNAT</b> : certains opérateurs vont plus loin et partagent une même adresse publique entre <b>plusieurs clients</b>. Ça marche, mais ça complique les jeux en ligne, l'hébergement d'un serveur chez soi, et l'identification des abus.</li>
</ul>
<p>Ces rustines cassent un principe d'origine d'Internet : que n'importe quel appareil puisse en joindre un autre directement. <b>IPv6</b>, normalisé dans les années 1990 (première version en 1995), règle le problème à la racine.</p>
<h3>128 bits : un nombre qui donne le vertige</h3>
<p>Une adresse IPv6 fait <b>128 bits</b> au lieu de 32. Attention, ça ne fait pas 4 fois plus d'adresses : chaque bit ajouté <b>double</b> le nombre de possibilités. On passe de 2³² à 2¹²⁸, soit environ 3,4 × 10³⁸ adresses, c'est-à-dire 340 milliards de milliards de milliards de milliards. Assez pour donner des milliards d'adresses à chaque être humain sans jamais en manquer.</p>
<h3>Le format : 8 hextets en hexadécimal</h3>
<p>Écrire 128 bits en décimal pointé donnerait 16 nombres, illisible. On utilise donc l'<b>hexadécimal</b> (chiffres 0 à 9 puis a à f, chaque chiffre valant 4 bits). L'adresse est découpée en <b>8 groupes de 16 bits</b>, appelés <b>hextets</b>, de 4 chiffres hexadécimaux chacun, séparés par « : ».</p>
${diagHex({ bin: '2001 = 0010 0000 0000 0001  (4 chiffres × 4 bits = 16 bits)', note1: '8 hextets × 16 bits = 128 bits. Les lettres a à f s\'écrivent de préférence en minuscules.', note2: '2001:db8::/32 est une plage réservée à la documentation : idéale pour les exemples.' })}
<p>Pour lire un hextet en binaire, on convertit chaque chiffre séparément : <code>2</code> = 0010, <code>0</code> = 0000, <code>0</code> = 0000, <code>1</code> = 0001. Et <code>d</code> = 13 = 1101, <code>b</code> = 11 = 1011, <code>8</code> = 1000, donc <code>0db8</code> = 0000 1101 1011 1000. Pas besoin de le faire tous les jours, mais savoir que <b>1 chiffre hexadécimal = 4 bits</b> te servira pour les préfixes.</p>
<table class="cmp">
<tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>Taille</td><td>32 bits</td><td>128 bits</td></tr>
<tr><td>Écriture</td><td>4 nombres décimaux : <code>192.168.1.20</code></td><td>8 hextets hexadécimaux : <code>2001:db8::20</code></td></tr>
<tr><td>Nombre d'adresses</td><td>environ 4,3 milliards</td><td>environ 3,4 × 10³⁸</td></tr>
<tr><td>Partie réseau</td><td>masque ou préfixe (/24)</td><td>préfixe uniquement (/64)</td></tr>
</table>
<p>IPv6 en a profité pour simplifier l'en-tête des paquets : il a une taille fixe de 40 octets, le champ TTL s'appelle désormais <b>Hop Limit</b> (même rôle), et les routeurs ne fragmentent plus les paquets en chemin.</p>
<div class="reallife"><b>🏡 Tu l'utilises sans doute déjà</b><br>La plupart des box et des réseaux mobiles fonctionnent en IPv6 en plus d'IPv4. Environ la moitié des utilisateurs de Google s'y connectent en IPv6, et la France fait partie des pays les plus avancés. Dans les réglages Wi‑Fi de ton téléphone, tu trouveras peut-être une adresse qui commence par <code>2a01:</code> ou <code>fe80:</code>.</div>
<p>Ces adresses ont l'air effrayantes, mais rassure-toi : tu ne les tapes presque jamais. Le DNS et la configuration automatique s'en chargent. Il faut quand même savoir les lire et les abréger, c'est l'objet de la leçon suivante.</p>` },
    {
      id: 'abbrev', title: 'Abréger une adresse IPv6 (et la reconstituer)', html: () => `
<p class="lead">Écrire <code>2001:0db8:0000:0000:0000:ff00:0042:8329</code> en entier, c'est long et on se trompe vite. Deux règles permettent de raccourcir. Elles sont simples, mais il faut les appliquer avec rigueur, et surtout savoir faire le chemin inverse.</p>
${diagAddr({ groups: '8 groupes de 4 chiffres hexadécimaux, séparés par « : »', rule1: '① on supprime les zéros en tête de chaque groupe', rule2: '② on remplace UNE suite de groupes nuls par « :: »' })}
<h3>Règle 1 : les zéros de tête</h3>
<p>Dans chaque hextet, on peut supprimer les zéros <b>du début</b>, comme on écrit 42 et pas 0042. Donc <code>0db8</code> → <code>db8</code>, <code>0042</code> → <code>42</code>, <code>0000</code> → <code>0</code>. Mais on ne touche jamais aux zéros qui suivent un autre chiffre : <code>0100</code> → <code>100</code> (et surtout pas <code>1</code>), <code>2010</code> reste <code>2010</code>.</p>
<h3>Règle 2 : le double deux-points</h3>
<p>Une suite d'un ou plusieurs hextets entièrement nuls peut être remplacée par <code>::</code>. Mais <b>une seule fois</b> par adresse. Sinon, à la lecture, on ne saurait pas combien de zéros mettre de chaque côté.</p>
<p>Les bonnes pratiques (RFC 5952), pour que tout le monde écrive la même chose :</p>
<ul>
<li>on met le <code>::</code> sur la <b>plus longue</b> suite de groupes nuls ;</li>
<li>en cas d'égalité, sur la <b>première</b> ;</li>
<li>on ne l'utilise pas pour un seul groupe nul : la forme serait comprise, mais la RFC 5952 l'interdit dans l'écriture recommandée ;</li>
<li>on écrit les lettres en minuscules.</li>
</ul>
<h3>Exemples : de la forme complète à la forme courte</h3>
<table class="cmp">
<tr><th>Forme complète</th><th>Forme courte</th><th>Remarque</th></tr>
<tr><td><code>2001:0db8:0000:0000:0000:ff00:0042:8329</code></td><td><code>2001:db8::ff00:42:8329</code></td><td>3 groupes nuls d'affilée</td></tr>
<tr><td><code>fe80:0000:0000:0000:0204:61ff:fe9d:f156</code></td><td><code>fe80::204:61ff:fe9d:f156</code></td><td>0204 → 204</td></tr>
<tr><td><code>2001:0db8:0000:0001:0000:0000:0000:0001</code></td><td><code>2001:db8:0:1::1</code></td><td>le :: va sur la suite de 3, pas sur le 0 isolé</td></tr>
<tr><td><code>2001:0db8:0000:0000:0001:0000:0000:0001</code></td><td><code>2001:db8::1:0:0:1</code></td><td>égalité 2 contre 2 : la première</td></tr>
<tr><td><code>2001:0db8:0aaa:0001:0000:0000:0000:0100</code></td><td><code>2001:db8:aaa:1::100</code></td><td>0100 → 100, pas 1</td></tr>
<tr><td><code>ff02:0000:0000:0000:0000:0000:0000:0002</code></td><td><code>ff02::2</code></td><td>tous les routeurs du lien</td></tr>
<tr><td><code>0000:0000:0000:0000:0000:0000:0000:0001</code></td><td><code>::1</code></td><td>le bouclage</td></tr>
<tr><td><code>0000:0000:0000:0000:0000:0000:0000:0000</code></td><td><code>::</code></td><td>l'adresse non spécifiée</td></tr>
</table>
<h3>Le chemin inverse : reconstituer l'adresse complète</h3>
<p>C'est là qu'on se trompe le plus. La méthode, toujours la même :</p>
<ol class="steps">
<li><b>Compter</b> les groupes écrits, de part et d'autre du <code>::</code>.</li>
<li>Le <code>::</code> remplace <b>8 moins ce nombre</b> de groupes de <code>0000</code>.</li>
<li>Remettre chaque groupe sur 4 chiffres en ajoutant des zéros <b>devant</b>.</li>
</ol>
<p>Exemple : <code>2001:db8:a::12</code>. Groupes écrits : 2001, db8, a, 12, soit 4. Le <code>::</code> vaut donc 8 − 4 = 4 groupes nuls. Résultat : <code>2001:0db8:000a:0000:0000:0000:0000:0012</code>.</p>
<p>Exemple : <code>fe80::1:2</code>. Groupes écrits : fe80, 1, 2, soit 3. Il manque 5 groupes : <code>fe80:0000:0000:0000:0000:0000:0001:0002</code>.</p>
<p>Exemple : <code>2001:db8:0:1::1</code>. Groupes écrits : 2001, db8, 0, 1, 1, soit 5. Il manque 3 groupes : <code>2001:0db8:0000:0001:0000:0000:0000:0001</code>.</p>
<div class="warn"><b>Les trois erreurs classiques</b><br>① Mettre deux <code>::</code> : <code>2001::1::5</code> est invalide, car on ne sait pas répartir les 5 groupes manquants. ② Supprimer des zéros de fin : <code>0db8</code> devient <code>db8</code>, mais <code>ab00</code> reste <code>ab00</code>. ③ Mal compter les groupes en reconstituant : vérifie toujours que tu arrives à 8.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Règle 1 : on supprime les zéros de tête de chaque hextet, jamais les autres.</li>
<li>Règle 2 : une seule suite de groupes nuls devient <code>::</code>, de préférence la plus longue.</li>
<li>Pour reconstituer : le <code>::</code> vaut 8 moins le nombre de groupes écrits.</li></ul></div>
<div data-quiz></div>`, quiz: quizAbbrFr },
    {
      id: 'diff', title: 'Le préfixe et le fameux /64', html: () => `
<p class="lead">En IPv4, tu as passé du temps avec les masques : 255.255.255.0, /24, /26… Bonne nouvelle : en IPv6, la logique est la même, mais en plus simple. Il n'y a plus de masque en décimal pointé : on écrit uniquement la <b>longueur de préfixe</b>, et dans l'immense majorité des cas, c'est <b>/64</b>.</p>
${diagSplit({ net: '64 premiers bits : le réseau', host: '64 derniers bits : l\'appareil', netD: 'donné par l\'opérateur et le routeur', hostD: 'souvent choisi par l\'appareil lui-même', note: 'On écrit le préfixe comme en IPv4 : 2001:db8:acad:1::/64' })}
<h3>Pourquoi /64 partout ?</h3>
<p>Sur un réseau local IPv6, la règle est : <b>64 bits pour le réseau, 64 bits pour l'interface</b>. Ça peut sembler du gâchis (2⁶⁴, c'est 18 milliards de milliards d'adresses pour un seul réseau local !), mais c'est voulu. La configuration automatique, qu'on verra plus loin, a besoin de ces 64 bits pour que chaque appareil fabrique lui-même son adresse sans risque de collision. Fini, donc, les calculs de sous-réseaux pour économiser trois adresses : en IPv6, on ne manque jamais d'adresses dans un réseau.</p>
<h3>La structure d'une adresse globale</h3>
<p>Une adresse globale se lit généralement en trois parties :</p>
${diagStruct({ p1: 'Préfixe de routage global', p2: 'Sous-réseau', p3: 'Identifiant d\'interface', b1: '48 bits', b3: '64 bits', g1: 'attribué par l\'opérateur au site', g2: 'choisi par toi', g3: 'l\'appareil sur le réseau', note: 'Ici : 2001:db8:acad:1::10/64' })}
<ul>
<li>Le <b>préfixe de routage global</b> est attribué par l'opérateur à ton site. Une entreprise reçoit souvent un /48. Un particulier reçoit selon les opérateurs un /56, parfois un /48 ou seulement un /64.</li>
<li>L'<b>identifiant de sous-réseau</b> est à toi : c'est lui qui distingue tes différents réseaux locaux.</li>
<li>L'<b>identifiant d'interface</b> désigne l'appareil, comme la partie hôte en IPv4.</li>
</ul>
<h3>Exemple travaillé : découper un /48</h3>
<p>Ton entreprise reçoit <code>2001:db8:acad::/48</code>. Les 48 premiers bits, c'est-à-dire les 3 premiers hextets (3 × 16 = 48), sont fixés. Le 4e hextet, 16 bits, est à toi pour numéroter tes réseaux :</p>
<ul>
<li><code>2001:db8:acad:1::/64</code> pour le réseau des bureaux ;</li>
<li><code>2001:db8:acad:2::/64</code> pour le Wi‑Fi invités ;</li>
<li><code>2001:db8:acad:10::/64</code> pour les serveurs…</li>
</ul>
<p>Avec 16 bits, tu as 2¹⁶ = <b>65 536 sous-réseaux</b> possibles, de <code>0</code> à <code>ffff</code>, chacun pouvant contenir 2⁶⁴ adresses. Compare avec IPv4, où l'on découpait un /24 en quatre /26 de 62 machines.</p>
<h3>Lire un préfixe</h3>
<p>Comme 1 chiffre hexadécimal = 4 bits, un préfixe multiple de 16 tombe pile sur un hextet : /16 = 1 hextet, /32 = 2, /48 = 3, /64 = 4. Exemple : l'adresse <code>2001:db8:acad:12:a1b2::5/64</code> appartient au réseau <code>2001:db8:acad:12::/64</code> (on garde les 4 premiers hextets, et on met le reste à zéro).</p>
<p>Et <code>2001:db8:acad:12::1/64</code> et <code>2001:db8:acad:13::1/64</code>, même réseau ? Non : leur 4e hextet diffère (12 et 13). Il leur faut un routeur pour communiquer, exactement comme deux adresses IPv4 de réseaux différents.</p>
<div class="warn"><b>Préfixe ≠ masque</b> : en IPv6, on n'écrit jamais de masque du genre <code>ffff:ffff:ffff:ffff::</code>. On note toujours <code>/64</code> derrière l'adresse ou le réseau.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un réseau local IPv6 est en /64 : 64 bits de réseau, 64 bits d'identifiant d'interface.</li>
<li>Typiquement : /48 pour le site (opérateur), 16 bits de sous-réseau (toi), 64 bits d'interface.</li>
<li>/16, /32, /48, /64 correspondent à 1, 2, 3, 4 hextets.</li></ul></div>` },
    {
      id: 'types', title: 'Les types d\'adresses IPv6', html: () => `
<p class="lead">En IPv4, un PC a en général une seule adresse. En IPv6, c'est normal qu'une même interface en ait <b>plusieurs à la fois</b>, chacune avec un rôle précis. Pour s'y retrouver, il faut savoir reconnaître les types d'adresses à leur début.</p>
<table class="cmp">
<tr><th>Type</th><th>Plage</th><th>Commence par</th><th>À quoi ça sert</th><th>Équivalent IPv4</th></tr>
<tr><td><b>Unicast globale</b></td><td><code>2000::/3</code></td><td>2 ou 3</td><td>joignable sur tout Internet</td><td>adresse publique</td></tr>
<tr><td><b>Lien-local</b></td><td><code>fe80::/10</code></td><td>fe80</td><td>communiquer sur le réseau local uniquement</td><td>un peu 169.254.x.x</td></tr>
<tr><td><b>Locale unique (ULA)</b></td><td><code>fc00::/7</code></td><td>fd (en pratique)</td><td>réseau interne, non routé sur Internet</td><td>10.0.0.0/8, 192.168.0.0/16…</td></tr>
<tr><td><b>Multicast</b></td><td><code>ff00::/8</code></td><td>ff</td><td>envoyer à un groupe d'appareils</td><td>224.0.0.0/4</td></tr>
<tr><td><b>Bouclage</b></td><td><code>::1/128</code></td><td>::1</td><td>parler à soi-même</td><td>127.0.0.1</td></tr>
<tr><td><b>Non spécifiée</b></td><td><code>::/128</code></td><td>::</td><td>« pas encore d'adresse »</td><td>0.0.0.0</td></tr>
</table>
<h3>L'unicast globale</h3>
<p>C'est l'adresse « normale », routable sur Internet. Toutes celles distribuées aujourd'hui sont dans <code>2000::/3</code> : elles commencent par 2 ou 3. Les adresses françaises commencent souvent par <code>2a01:</code>, <code>2a02:</code> ou <code>2001:</code>. Chaque appareil peut avoir la sienne, d'où la fin du NAT.</p>
<h3>Le lien-local : toujours là, et indispensable</h3>
<p>Dès qu'IPv6 est activé sur une interface, elle se fabrique une adresse en <code>fe80::</code>, sans routeur ni serveur. Elle ne sert que sur le <b>lien</b> (le réseau local) : les routeurs ne la transmettent jamais ailleurs. Contrairement à 169.254.x.x en IPv4, qui signale une panne de DHCP, l'adresse lien-local est normale et essentielle : c'est avec elle que les appareils font leurs échanges NDP, et ta <b>passerelle par défaut</b> est presque toujours l'adresse lien-local du routeur (par exemple <code>fe80::1</code>).</p>
<p class="small">Comme toutes les interfaces ont une adresse en fe80::, il faut parfois préciser laquelle utiliser : <code>ping fe80::1%eth0</code> sous Linux, ou <code>fe80::1%12</code> sous Windows (le numéro de l'interface).</p>
<h3>La locale unique (ULA)</h3>
<p>Pour un réseau purement interne (des machines qui n'ont pas besoin d'Internet, un labo), on peut utiliser <code>fc00::/7</code>. En pratique, on prend <code>fd00::/8</code> suivi de 40 bits tirés au hasard, pour que deux entreprises qui fusionnent n'aient pas les mêmes adresses. C'est l'équivalent des adresses privées, mais sans intention de NAT derrière.</p>
<h3>Le multicast remplace le broadcast</h3>
<p>Grande nouveauté : <b>il n'y a plus d'adresse de broadcast</b> en IPv6. Le broadcast dérange tous les appareils du réseau, même ceux que le message ne concerne pas : chacun doit l'ouvrir pour s'en rendre compte. Le <b>multicast</b> s'adresse à un groupe, et seuls les membres du groupe le traitent. Deux groupes à connaître :</p>
<ul>
<li><code>ff02::1</code> : tous les nœuds du lien (l'équivalent le plus proche du broadcast) ;</li>
<li><code>ff02::2</code> : tous les routeurs du lien.</li>
</ul>
<p class="small">Il existe aussi l'<b>anycast</b> : la même adresse est donnée à plusieurs serveurs, et le réseau t'envoie vers le plus proche. C'est très utilisé par les grands serveurs DNS publics.</p>
<h3>Toutes ces adresses sur une seule carte réseau</h3>
${diagAddrs({ pc: 'Portable', rows: [['Lien-local', 'fe80::9c4f:2e1a:77b0:51d3', C.teal], ['Globale (stable)', '2001:db8:acad:1:9c4f:2e1a:77b0:51d3', C.blue], ['Globale (temporaire)', '2001:db8:acad:1:5e21:a07c:3b9d:e842', C.blue], ['Locale unique', 'fd12:3456:789a:1::25', C.purple], ['Groupes écoutés', 'ff02::1 · ff02::1:ffb0:51d3 · …', C.orange]], note: 'Une seule interface, cinq lignes : c\'est tout à fait normal en IPv6.' })}
<div class="keypoint"><b>À retenir</b><ul>
<li>2 ou 3 au début : globale. fe80 : lien-local. fd : locale unique. ff : multicast. ::1 : bouclage. :: : non spécifiée.</li>
<li>Toute interface IPv6 a une adresse lien-local, et c'est normal d'en avoir plusieurs autres.</li>
<li>Plus de broadcast : le multicast (ff02::1, ff02::2…) le remplace.</li></ul></div>
<div data-quiz></div>`, quiz: quizTypesFr },
    {
      id: 'config', title: 'Obtenir une adresse : SLAAC et DHCPv6', html: () => `
<p class="lead">En IPv4, un PC obtient son adresse par DHCP (chapitre 7), ou à la main. En IPv6, il existe une troisième voie, très élégante : l'appareil <b>fabrique lui-même</b> son adresse à partir d'une information donnée par le routeur. C'est <b>SLAAC</b>, la configuration automatique sans état.</p>
<h3>SLAAC pas à pas</h3>
${diagSlaac({ r: 'Routeur', rs: '① RS vers ff02::2 : « Il y a un routeur ici ? »', ra: '② RA vers ff02::1 : « Le préfixe est 2001:db8:acad:1::/64 »', build: '③ 2001:db8:acad:1::/64 + identifiant = 2001:db8:acad:1:21a:2bff:fe3c:4d5e', dad: '④ DAD : « Quelqu\'un utilise déjà cette adresse ? » Personne ne répond : elle est à moi.' })}
<ol class="steps">
<li>Au démarrage, le PC se donne son adresse lien-local, puis envoie un <b>Router Solicitation</b> (RS) au groupe de tous les routeurs, <code>ff02::2</code>.</li>
<li>Le routeur répond par un <b>Router Advertisement</b> (RA) vers <code>ff02::1</code>. Il y annonce le préfixe du réseau (un /64), et sa propre adresse lien-local, qui deviendra la <b>passerelle par défaut</b>. Les routeurs envoient aussi des RA d'eux-mêmes, régulièrement.</li>
<li>Le PC colle au préfixe un <b>identifiant d'interface</b> de 64 bits, qu'il choisit lui-même.</li>
<li>Avant de l'utiliser, il vérifie que personne d'autre ne l'a déjà : c'est la <b>détection d'adresse dupliquée</b> (DAD), faite avec un message NDP.</li>
</ol>
<p>Pas de serveur, pas de bail à suivre : d'où le « sans état ». Le routeur ne sait même pas quelles adresses sont utilisées.</p>
<h3>L'identifiant d'interface : EUI-64 ou aléatoire</h3>
<p>Comment le PC choisit-il ses 64 bits ? Historiquement, avec la méthode <b>EUI-64</b>, qui part de l'adresse MAC (48 bits) pour en faire 64 bits. Voyons-la sur la MAC <code>00:1a:2b:3c:4d:5e</code> :</p>
${diagEui({ rows: [['Adresse MAC (48 bits)', '00:1a:2b : 3c:4d:5e'], ['① On la coupe en deux', '001a2b | 3c4d5e'], ['② On insère fffe au milieu', '001a2b fffe 3c4d5e', C.purple], ['③ On inverse le 7e bit : 00 → 02', '021a2b fffe 3c4d5e', C.orange]], res: 'Identifiant : 021a:2bff:fe3c:4d5e → s\'écrit 21a:2bff:fe3c:4d5e', note: 'Pourquoi 00 → 02 ? 00 = 0000 0000, et le 7e bit en partant de la gauche passe à 1 : 0000 0010 = 02.' })}
<p>Résultat : <code>2001:db8:acad:1:21a:2bff:fe3c:4d5e</code>. Astuce : un <code>ff:fe</code> au milieu de l'identifiant trahit presque toujours une adresse EUI-64.</p>
<p>Problème : la MAC d'une carte ne change en principe jamais. Ton téléphone aurait le même identifiant dans chaque café, chaque hôtel, chaque réseau, et les sites pourraient te suivre à la trace. C'est pourquoi les systèmes modernes (Windows, macOS, iOS, Android, la plupart des Linux) utilisent par défaut des identifiants <b>aléatoires</b> : une adresse stable mais différente sur chaque réseau, plus des <b>adresses temporaires</b> qui changent régulièrement et servent pour les connexions sortantes. EUI-64 reste courant sur les routeurs et pour l'adresse lien-local de certains équipements.</p>
<h3>DHCPv6, avec ou sans état</h3>
<p>SLAAC donne une adresse et une passerelle, et le RA peut aussi annoncer un serveur DNS (option RDNSS, ajoutée plus tard). Mais s'il faut d'autres options, ou si l'administrateur veut contrôler précisément qui a quelle adresse ? C'est là qu'intervient <b>DHCPv6</b>. Des indicateurs (drapeaux) dans le RA disent aux appareils quelle méthode utiliser :</p>
<table class="cmp">
<tr><th>Méthode</th><th>Adresse</th><th>DNS et autres options</th><th>Passerelle</th></tr>
<tr><td><b>SLAAC seul</b></td><td>fabriquée par l'appareil</td><td>annoncés dans le RA (option RDNSS)</td><td>le RA</td></tr>
<tr><td><b>SLAAC + DHCPv6 sans état</b> (drapeau O)</td><td>fabriquée par l'appareil</td><td>serveur DHCPv6</td><td>le RA</td></tr>
<tr><td><b>DHCPv6 avec état</b> (drapeau M)</td><td>attribuée par le serveur DHCPv6, qui tient la liste des baux</td><td>serveur DHCPv6</td><td>le RA</td></tr>
</table>
<div class="warn"><b>Un détail qui surprend</b> : même avec DHCPv6 avec état, la passerelle par défaut ne vient <b>jamais</b> du DHCPv6. Elle vient toujours du Router Advertisement. Pas de RA, pas de passerelle.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>SLAAC : le routeur annonce le préfixe (RA), l'appareil ajoute son identifiant d'interface et vérifie qu'il est unique (DAD).</li>
<li>Identifiant : EUI-64 (dérivé de la MAC, avec fffe au milieu) ou aléatoire (le choix par défaut aujourd'hui, pour la vie privée).</li>
<li>DHCPv6 sans état : options seulement. Avec état : il attribue aussi l'adresse. La passerelle vient toujours du RA.</li></ul></div>
<p class="small">Le simulateur ne gère que l'IPv4 : tu peux y revoir le DHCP classique (DORA) avec la commande <code>dhcp</code>, et comparer avec ce que fait SLAAC sans serveur.</p>` },
    {
      id: 'ndp', title: 'NDP, le remplaçant d\'ARP', html: () => `
<p class="lead">Tu te souviens d'ARP (chapitre 3) ? Pour envoyer une trame à une machine de son réseau, un PC doit connaître son adresse MAC, et il la demande par un broadcast : « Qui a 192.168.1.20 ? ». En IPv6, il n'y a plus de broadcast, donc plus d'ARP. C'est <b>NDP</b> (Neighbor Discovery Protocol) qui prend le relais, et il fait bien plus.</p>
<h3>Cinq messages ICMPv6</h3>
<p>NDP n'est pas un protocole à part : ce sont des messages <b>ICMPv6</b>, la version IPv6 d'ICMP (le protocole de ping).</p>
<table class="cmp">
<tr><th>Message</th><th>Qui l'envoie, vers qui</th><th>À quoi il sert</th></tr>
<tr><td><b>RS</b> Router Solicitation</td><td>un hôte → <code>ff02::2</code></td><td>« Y a-t-il un routeur ? »</td></tr>
<tr><td><b>RA</b> Router Advertisement</td><td>un routeur → <code>ff02::1</code> (ou l'hôte)</td><td>préfixe, passerelle, méthode de configuration</td></tr>
<tr><td><b>NS</b> Neighbor Solicitation</td><td>un hôte → groupe multicast ciblé</td><td>« Quelle est ta MAC ? » ; sert aussi à la DAD</td></tr>
<tr><td><b>NA</b> Neighbor Advertisement</td><td>l'hôte visé → le demandeur</td><td>« Ma MAC, c'est celle-ci »</td></tr>
<tr><td><b>Redirect</b></td><td>un routeur → un hôte</td><td>« Pour cette destination, il y a mieux que moi »</td></tr>
</table>
<p>RS et RA, tu les as vus avec SLAAC. NS et NA font le travail d'ARP.</p>
<h3>La résolution d'adresse, exemple travaillé</h3>
<p>PC1 (<code>2001:db8:acad:1::10</code>) veut envoyer un paquet à PC2 (<code>2001:db8:acad:1::20</code>), sur le même réseau. Il lui faut la MAC de PC2.</p>
${diagNdp({ ns: 'NS vers ff02::1:ff00:20 : « Ta MAC ? »', ignore: 'PC3 n\'est pas dans ce groupe : sa carte ignore la trame', na: 'NA en unicast : « Ma MAC, c\'est … »', note: 'Seul l\'appareil concerné est dérangé, contrairement au broadcast d\'ARP.' })}
<ol class="steps">
<li>Plutôt que d'envoyer à tout le monde, PC1 envoie son NS à un groupe multicast très ciblé : l'<b>adresse multicast de nœud sollicité</b>. Elle se construit avec <code>ff02::1:ff</code> suivi des <b>24 derniers bits</b> de l'adresse cherchée.</li>
<li>Pour <code>…::20</code>, les 24 derniers bits valent <code>00:0020</code>, donc le groupe est <code>ff02::1:ff00:20</code>. Au niveau Ethernet, la trame part vers la MAC multicast <code>33:33:ff:00:00:20</code>.</li>
<li>Chaque appareil s'abonne automatiquement au groupe correspondant à ses propres adresses. PC2 est dans <code>ff02::1:ff00:20</code>. PC3, dont l'adresse finit par 30, ne l'est pas : sa carte réseau jette la trame sans même déranger le système.</li>
<li>PC2 répond par un <b>NA</b> en unicast, avec sa MAC.</li>
<li>PC1 range l'information dans son <b>cache des voisins</b>, l'équivalent de la table ARP.</li>
</ol>
<p>Pour afficher ce cache : <code>netsh interface ipv6 show neighbors</code> sous Windows, ou <code>ip -6 neigh</code> sous Linux. C'est l'équivalent IPv6 de <code>arp -a</code>, que tu connais déjà.</p>
<h3>ARP et NDP côte à côte</h3>
<table class="cmp">
<tr><th></th><th>ARP (IPv4)</th><th>NDP (IPv6)</th></tr>
<tr><td>Envoi de la question</td><td>broadcast : tout le monde la reçoit</td><td>multicast ciblé : presque personne d'autre</td></tr>
<tr><td>Transport</td><td>protocole à part, directement dans Ethernet</td><td>messages ICMPv6, dans IPv6</td></tr>
<tr><td>Rôles</td><td>trouver une MAC</td><td>trouver une MAC, trouver le routeur, apprendre le préfixe, détecter les doublons, rediriger</td></tr>
<tr><td>Table</td><td>table ARP</td><td>cache des voisins</td></tr>
</table>
<div class="warn"><b>Ne bloque jamais tout ICMPv6</b> : en IPv4, certains administrateurs bloquaient ICMP « par sécurité ». En IPv6, c'est une erreur grave : sans les messages NDP, plus de résolution d'adresse, plus de routeur, plus rien. On filtre ICMPv6 finement, on ne le coupe pas.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>NDP remplace ARP, avec des messages ICMPv6 : RS et RA (routeurs), NS et NA (voisins), Redirect.</li>
<li>La question NS part vers l'adresse multicast de nœud sollicité : ff02::1:ff + les 24 derniers bits de l'adresse cherchée.</li>
<li>Le résultat va dans le cache des voisins, l'équivalent de la table ARP.</li></ul></div>
<p class="small">Dans le simulateur, l'onglet Échanges montre les requêtes ARP en broadcast. Regarde-les en te rappelant qu'en IPv6 la même question ne serait reçue que par la machine visée.</p>` },
    {
      id: 'transition', title: 'Faire cohabiter IPv4 et IPv6', html: () => `
<p class="lead">On ne peut pas éteindre IPv4 un lundi matin et allumer IPv6 à la place : des milliards d'appareils et de sites ne parlent encore qu'IPv4. Et les deux protocoles ne sont pas compatibles : un appareil qui ne parle qu'IPv6 ne peut pas joindre directement un appareil qui ne parle qu'IPv4. La transition dure donc depuis des années, avec trois grandes techniques.</p>
<h3>1. La double pile : parler les deux langues</h3>
<p>C'est la solution la plus répandue, et sans doute celle de ta box. Chaque appareil a <b>une adresse IPv4 et une adresse IPv6</b>, et utilise l'une ou l'autre selon la destination.</p>
${diagDual({ app: 'Navigateur', dns: 'Réponse DNS pour www.exemple.fr', pref: 'les deux existent : IPv6 est essayé en premier', note1: 'Le DNS a deux types d\'enregistrement : A pour IPv4, AAAA pour IPv6.', note2: 'Si IPv6 échoue ou traîne, le navigateur bascule en IPv4.' })}
<p>Comment l'appareil choisit-il ? Grâce au DNS. Tu connais les enregistrements <b>A</b> (chapitre 6), qui donnent une adresse IPv4. Il existe aussi les enregistrements <b>AAAA</b> (« quad A »), qui donnent une adresse IPv6. Si un nom a les deux, les systèmes modernes essaient IPv6 en premier. Si la connexion n'a pas abouti après un court délai (250 ms recommandées par la RFC 8305), ils lancent aussi IPv4 en parallèle, et gardent la connexion qui s'établit la première. Cette technique s'appelle <b>Happy Eyeballs</b> : elle évite qu'un IPv6 mal configuré rende un site lent.</p>
<p>Avantage : simple et robuste. Inconvénient : il faut tout gérer deux fois (adressage, routage, pare-feu), et on ne libère aucune adresse IPv4.</p>
<h3>2. Les tunnels : traverser un réseau qui ne connaît pas IPv6</h3>
<p>Imagine deux sites en IPv6, reliés par un réseau qui ne parle qu'IPv4. On peut <b>encapsuler</b> chaque paquet IPv6 dans un paquet IPv4 : le paquet IPv6 voyage comme une simple donnée, et il est déballé à l'autre bout. C'est le même principe que l'encapsulation des couches que tu connais. Il en existe plusieurs variantes (6in4, 6rd, que certains opérateurs ont utilisé pour offrir IPv6 rapidement à leurs abonnés…). Les tunnels sont pratiques pour démarrer, mais ajoutent un en-tête, donc réduisent un peu la taille utile des paquets, et compliquent le dépannage.</p>
<h3>3. NAT64 : faire parler un monde IPv6 avec un monde IPv4</h3>
<p>Certains réseaux, notamment chez plusieurs opérateurs mobiles, sont désormais <b>uniquement en IPv6</b>. Mais comment joindre un vieux site qui n'a qu'une adresse IPv4 ? Avec deux complices :</p>
${diagNat64({ z6: 'Réseau IPv6 uniquement', z4: 'Internet IPv4', phone: 'Téléphone', srv: 'Vieux site', dns64: 'DNS64 : « ce site n\'a pas d\'AAAA ? Je t\'en fabrique un »', note: 'L\'adresse IPv4 192.0.2.10 est cachée dans les 32 derniers bits : c0.00.02.0a.' })}
<ol class="steps">
<li>Le téléphone demande l'adresse du site. Le site n'a qu'un enregistrement A : <code>192.0.2.10</code>.</li>
<li>Le serveur <b>DNS64</b> fabrique alors un faux AAAA : le préfixe spécial <code>64:ff9b::/96</code> suivi de l'adresse IPv4 en hexadécimal. 192 = c0, 0 = 00, 2 = 02, 10 = 0a, ce qui donne <code>64:ff9b::c000:20a</code>.</li>
<li>Le téléphone envoie ses paquets IPv6 vers cette adresse. Ils arrivent au routeur <b>NAT64</b>, qui reconnaît le préfixe, extrait l'adresse IPv4, et traduit le paquet en IPv4 (un peu comme le NAT du chapitre 12, qui traduisait des adresses privées en publique).</li>
<li>Les réponses font le chemin inverse.</li>
</ol>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Double pile</b> : chaque appareil a les deux adresses. Le DNS (A et AAAA) aide à choisir, IPv6 en priorité.</li>
<li><b>Tunnels</b> : de l'IPv6 encapsulé dans de l'IPv4 pour traverser un réseau qui ne connaît pas IPv6.</li>
<li><b>NAT64 + DNS64</b> : un réseau 100 % IPv6 peut quand même joindre les sites IPv4.</li></ul></div>
<p class="small">Le DNS du simulateur ne gère que les enregistrements A, puisqu'il ne fait que de l'IPv4.</p>` },
    {
      id: 'secu', title: 'Sécurité sans NAT, et bilan du chapitre', html: () => `
<p class="lead">Une question revient souvent : « Si tous mes appareils ont une adresse publique, n'importe qui sur Internet peut les attaquer ? » La réponse courte : oui, si rien ne les protège. Et c'est justement le rôle du pare-feu.</p>
<h3>Le NAT n'a jamais été un dispositif de sécurité</h3>
<p>Avec IPv4, le NAT de ta box avait un effet secondaire agréable : une connexion entrante non sollicitée ne savait pas vers quel appareil aller, donc elle était abandonnée. Beaucoup de gens en ont conclu que « le NAT protège ». En réalité, c'était un hasard du mécanisme, pas une vraie protection. En IPv6, sans NAT, cet effet disparaît. La protection doit être <b>voulue</b> : c'est un <b>pare-feu à états</b>.</p>
${diagFw({ lan: 'Réseau local IPv6', fw: 'Pare-feu', in: 'connexion entrante non sollicitée', back: 'réponses aux connexions sortantes', note: 'Par défaut : tout ce qui sort est permis, et seules les réponses peuvent revenir.' })}
<p>La politique de base, celle des box grand public, ressemble à ceci :</p>
<ol class="steps">
<li>Autoriser tout le trafic sortant du réseau local.</li>
<li>Autoriser le trafic entrant qui est une <b>réponse</b> à une connexion sortante (le pare-feu s'en souvient : c'est l'« état »).</li>
<li>Autoriser les messages ICMPv6 nécessaires (NDP sur le lien, « paquet trop grand », éventuellement le ping).</li>
<li>Refuser tout le reste en entrée, sauf ce qu'on ouvre explicitement (par exemple le port 443 vers un serveur web précis).</li>
</ol>
<p>C'est exactement la logique du pare-feu à états que tu as manipulé dans le simulateur sur le routeur, appliquée à IPv6. La différence, c'est qu'il n'y a plus de redirection de port à configurer : on autorise directement l'adresse globale du serveur.</p>
<h3>Les pièges propres à IPv6</h3>
<ul>
<li><b>La double pile oubliée</b> : les règles IPv4 et IPv6 sont séparées. Un pare-feu soigné en IPv4 et ouvert en IPv6, c'est une porte blindée à côté d'une fenêtre ouverte. Et IPv6 est souvent activé par défaut sur les systèmes, même si personne ne l'a configuré.</li>
<li><b>Les faux RA</b> : n'importe quel appareil du réseau local peut envoyer un Router Advertisement et se faire passer pour le routeur, puis voir passer tout le trafic. Les switchs d'entreprise proposent une protection appelée <b>RA Guard</b>, qui n'accepte les RA que sur les ports des vrais routeurs.</li>
<li><b>ICMPv6 coupé</b> : on l'a vu, bloquer tout ICMPv6 casse IPv6.</li>
<li><b>Le traçage</b> : les identifiants EUI-64 révèlent la MAC. D'où les adresses aléatoires et temporaires.</li>
</ul>
<p>Un point rassurant : un réseau /64 contient tellement d'adresses qu'il est impossible de le balayer adresse par adresse comme on le fait en IPv4. Mais ce n'est pas une protection : les attaquants trouvent les adresses autrement (DNS, journaux, adresses prévisibles comme <code>::1</code>). Et contrairement à une idée répandue, IPv6 n'est pas chiffré par nature : IPsec existe pour IPv4 comme pour IPv6, et n'est pas activé automatiquement.</p>
<h3>Récapitulatif du chapitre</h3>
<table class="cmp">
<tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>Taille, écriture</td><td>32 bits, décimal pointé</td><td>128 bits, 8 hextets hexadécimaux, abrégeables</td></tr>
<tr><td>Réseau local</td><td>/24, /26… selon les besoins</td><td>/64 presque toujours</td></tr>
<tr><td>Diffusion</td><td>broadcast</td><td>multicast (ff02::1, ff02::2…)</td></tr>
<tr><td>Trouver une MAC</td><td>ARP</td><td>NDP (NS / NA)</td></tr>
<tr><td>Configuration</td><td>manuelle ou DHCP</td><td>manuelle, SLAAC, DHCPv6 sans ou avec état</td></tr>
<tr><td>Adresses par interface</td><td>une en général</td><td>plusieurs (lien-local, globale(s), temporaires…)</td></tr>
<tr><td>NAT</td><td>indispensable faute d'adresses</td><td>inutile en principe</td></tr>
<tr><td>Protection</td><td>pare-feu (et l'effet de bord du NAT)</td><td>pare-feu à états, indispensable</td></tr>
</table>
<div class="keypoint"><b>À retenir</b><ul>
<li>IPv4 est épuisé. IPv6 offre 2¹²⁸ adresses, écrites en 8 hextets, avec deux règles d'abréviation (zéros de tête, un seul ::).</li>
<li>Un réseau local est en /64. Types : globale (2000::/3), lien-local (fe80::/10), locale unique (fc00::/7), multicast (ff00::/8), ::1, ::. Plus de broadcast.</li>
<li>SLAAC (RS/RA + identifiant EUI-64 ou aléatoire), DHCPv6 sans ou avec état. NDP (NS/NA) remplace ARP.</li>
<li>Cohabitation : double pile, tunnels, NAT64. Sans NAT, le pare-feu à états est indispensable, en IPv4 comme en IPv6.</li></ul></div>
<p class="small">Le simulateur ne gère que l'IPv4 : ce chapitre est théorique.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'Why IPv6, and what an address looks like', html: () => `
<p class="lead">An IPv4 address is 32 bits long. That gives 2³², about 4.3 billion addresses. In the early 1980s, when IPv4 was standardised, it seemed endless: only a few hundred computers were connected. Today there are more phones than people, not counting computers, TVs, watches and connected cameras.</p>
<h3>IPv4 exhaustion</h3>
<p>And not all 4.3 billion are usable: whole ranges are reserved (private addresses, multicast, 127.0.0.0/8…). Public addresses are handed out by IANA to five regional registries, which hand them to operators. IANA gave out its last blocks in <b>2011</b>. The European registry, RIPE NCC, handed out its very last block in <b>2019</b>. Today a public IPv4 address is bought on a market, for tens of dollars each.</p>
<p>How did the Internet keep going? With patches:</p>
<ul>
<li><b>Private addresses and NAT</b> (chapter 12): your whole home shares a single public address.</li>
<li><b>CGNAT</b>: some operators go further and share one public address between <b>several customers</b>. It works, but it complicates online gaming, hosting a server at home, and tracing abuse.</li>
</ul>
<p>These patches break one of the Internet's original principles: that any device can reach any other directly. <b>IPv6</b>, standardised in the 1990s (first version in 1995), fixes the problem at its root.</p>
<h3>128 bits: a dizzying number</h3>
<p>An IPv6 address is <b>128 bits</b> instead of 32. Careful, that's not 4 times more addresses: each extra bit <b>doubles</b> the number of possibilities. We go from 2³² to 2¹²⁸, about 3.4 × 10³⁸ addresses, i.e. 340 undecillion. Enough to give billions of addresses to every human being without ever running out.</p>
<h3>The format: 8 hextets in hexadecimal</h3>
<p>Writing 128 bits in dotted decimal would give 16 numbers, unreadable. So we use <b>hexadecimal</b> (digits 0 to 9 then a to f, each digit worth 4 bits). The address is cut into <b>8 groups of 16 bits</b>, called <b>hextets</b>, of 4 hexadecimal digits each, separated by “:”.</p>
${diagHex({ bin: '2001 = 0010 0000 0000 0001  (4 digits × 4 bits = 16 bits)', note1: '8 hextets × 16 bits = 128 bits. Letters a to f are preferably written in lowercase.', note2: '2001:db8::/32 is a range reserved for documentation: ideal for examples.' })}
<p>To read a hextet in binary, convert each digit separately: <code>2</code> = 0010, <code>0</code> = 0000, <code>0</code> = 0000, <code>1</code> = 0001. And <code>d</code> = 13 = 1101, <code>b</code> = 11 = 1011, <code>8</code> = 1000, so <code>0db8</code> = 0000 1101 1011 1000. You won't do this every day, but knowing that <b>1 hex digit = 4 bits</b> will help you with prefixes.</p>
<table class="cmp">
<tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>Size</td><td>32 bits</td><td>128 bits</td></tr>
<tr><td>Notation</td><td>4 decimal numbers: <code>192.168.1.20</code></td><td>8 hexadecimal hextets: <code>2001:db8::20</code></td></tr>
<tr><td>Number of addresses</td><td>about 4.3 billion</td><td>about 3.4 × 10³⁸</td></tr>
<tr><td>Network part</td><td>mask or prefix (/24)</td><td>prefix only (/64)</td></tr>
</table>
<p>IPv6 also took the opportunity to simplify the packet header: it has a fixed size of 40 bytes, the TTL field is now called <b>Hop Limit</b> (same role), and routers no longer fragment packets along the way.</p>
<div class="reallife"><b>🏡 You're probably already using it</b><br>Most home routers and mobile networks run IPv6 alongside IPv4. About half of Google's users connect over IPv6, and France is among the most advanced countries. In your phone's Wi‑Fi settings you may find an address starting with <code>2a01:</code> or <code>fe80:</code>.</div>
<p>These addresses look scary, but don't worry: you almost never type them. DNS and automatic configuration take care of it. You still need to know how to read and shorten them, which is what the next lesson is about.</p>` },
    {
      id: 'abbrev', title: 'Shortening an IPv6 address (and expanding it back)', html: () => `
<p class="lead">Writing <code>2001:0db8:0000:0000:0000:ff00:0042:8329</code> in full is long and error-prone. Two rules let you shorten it. They're simple, but you must apply them rigorously, and above all know how to go the other way.</p>
${diagAddr({ groups: '8 groups of 4 hexadecimal digits, separated by “:”', rule1: '① drop leading zeros in each group', rule2: '② replace ONE run of zero groups with “::”' })}
<h3>Rule 1: leading zeros</h3>
<p>In each hextet you can drop the zeros <b>at the start</b>, just as you write 42 and not 0042. So <code>0db8</code> → <code>db8</code>, <code>0042</code> → <code>42</code>, <code>0000</code> → <code>0</code>. But never touch zeros that come after another digit: <code>0100</code> → <code>100</code> (certainly not <code>1</code>), <code>2010</code> stays <code>2010</code>.</p>
<h3>Rule 2: the double colon</h3>
<p>A run of one or more all-zero hextets can be replaced by <code>::</code>. But <b>only once</b> per address. Otherwise, when reading it, you couldn't tell how many zeros go on each side.</p>
<p>Good practice (RFC 5952), so that everyone writes the same thing:</p>
<ul>
<li>put the <code>::</code> on the <b>longest</b> run of zero groups;</li>
<li>if there's a tie, on the <b>first</b> one;</li>
<li>don't use it for a single zero group: it would still be understood, but RFC 5952 forbids it in the recommended form;</li>
<li>write letters in lowercase.</li>
</ul>
<h3>Examples: from full form to short form</h3>
<table class="cmp">
<tr><th>Full form</th><th>Short form</th><th>Note</th></tr>
<tr><td><code>2001:0db8:0000:0000:0000:ff00:0042:8329</code></td><td><code>2001:db8::ff00:42:8329</code></td><td>3 zero groups in a row</td></tr>
<tr><td><code>fe80:0000:0000:0000:0204:61ff:fe9d:f156</code></td><td><code>fe80::204:61ff:fe9d:f156</code></td><td>0204 → 204</td></tr>
<tr><td><code>2001:0db8:0000:0001:0000:0000:0000:0001</code></td><td><code>2001:db8:0:1::1</code></td><td>the :: goes on the run of 3, not on the lone 0</td></tr>
<tr><td><code>2001:0db8:0000:0000:0001:0000:0000:0001</code></td><td><code>2001:db8::1:0:0:1</code></td><td>2 vs 2 tie: the first one</td></tr>
<tr><td><code>2001:0db8:0aaa:0001:0000:0000:0000:0100</code></td><td><code>2001:db8:aaa:1::100</code></td><td>0100 → 100, not 1</td></tr>
<tr><td><code>ff02:0000:0000:0000:0000:0000:0000:0002</code></td><td><code>ff02::2</code></td><td>all routers on the link</td></tr>
<tr><td><code>0000:0000:0000:0000:0000:0000:0000:0001</code></td><td><code>::1</code></td><td>loopback</td></tr>
<tr><td><code>0000:0000:0000:0000:0000:0000:0000:0000</code></td><td><code>::</code></td><td>the unspecified address</td></tr>
</table>
<h3>The other way: expanding to the full address</h3>
<p>This is where people slip up most. The method is always the same:</p>
<ol class="steps">
<li><b>Count</b> the groups written on either side of the <code>::</code>.</li>
<li>The <code>::</code> stands for <b>8 minus that number</b> of <code>0000</code> groups.</li>
<li>Pad each group back to 4 digits by adding zeros <b>in front</b>.</li>
</ol>
<p>Example: <code>2001:db8:a::12</code>. Groups written: 2001, db8, a, 12, so 4. The <code>::</code> therefore stands for 8 − 4 = 4 zero groups. Result: <code>2001:0db8:000a:0000:0000:0000:0000:0012</code>.</p>
<p>Example: <code>fe80::1:2</code>. Groups written: fe80, 1, 2, so 3. 5 groups are missing: <code>fe80:0000:0000:0000:0000:0000:0001:0002</code>.</p>
<p>Example: <code>2001:db8:0:1::1</code>. Groups written: 2001, db8, 0, 1, 1, so 5. 3 groups are missing: <code>2001:0db8:0000:0001:0000:0000:0000:0001</code>.</p>
<div class="warn"><b>The three classic mistakes</b><br>① Using two <code>::</code>: <code>2001::1::5</code> is invalid, because you can't tell how to split the 5 missing groups. ② Dropping trailing zeros: <code>0db8</code> becomes <code>db8</code>, but <code>ab00</code> stays <code>ab00</code>. ③ Miscounting groups when expanding: always check you end up with 8.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Rule 1: drop the leading zeros of each hextet, never the others.</li>
<li>Rule 2: a single run of zero groups becomes <code>::</code>, preferably the longest.</li>
<li>To expand: <code>::</code> stands for 8 minus the number of groups written.</li></ul></div>
<div data-quiz></div>`, quiz: quizAbbrEn },
    {
      id: 'diff', title: 'The prefix and the famous /64', html: () => `
<p class="lead">In IPv4 you spent time with masks: 255.255.255.0, /24, /26… Good news: in IPv6 the logic is the same, but simpler. There's no dotted-decimal mask any more: you only write the <b>prefix length</b>, and in the vast majority of cases it's <b>/64</b>.</p>
${diagSplit({ net: 'First 64 bits: the network', host: 'Last 64 bits: the device', netD: 'given by the provider and the router', hostD: 'often chosen by the device itself', note: 'The prefix is written as in IPv4: 2001:db8:acad:1::/64' })}
<h3>Why /64 everywhere?</h3>
<p>On an IPv6 local network the rule is: <b>64 bits for the network, 64 bits for the interface</b>. That might look wasteful (2⁶⁴ is 18 quintillion addresses for a single local network!), but it's deliberate. Automatic configuration, which we'll see later, needs those 64 bits so that each device can build its own address with no risk of collision. So no more subnet calculations to save three addresses: in IPv6, a network never runs out of addresses.</p>
<h3>The structure of a global address</h3>
<p>A global address is usually read in three parts:</p>
${diagStruct({ p1: 'Global routing prefix', p2: 'Subnet', p3: 'Interface identifier', b1: '48 bits', b3: '64 bits', g1: 'assigned to the site by the ISP', g2: 'chosen by you', g3: 'the device on the network', note: 'Here: 2001:db8:acad:1::10/64' })}
<ul>
<li>The <b>global routing prefix</b> is assigned to your site by the provider. A company often gets a /48. A home customer gets, depending on the provider, a /56, sometimes a /48 or only a /64.</li>
<li>The <b>subnet ID</b> is yours: it's what tells your different local networks apart.</li>
<li>The <b>interface ID</b> identifies the device, like the host part in IPv4.</li>
</ul>
<h3>Worked example: splitting a /48</h3>
<p>Your company gets <code>2001:db8:acad::/48</code>. The first 48 bits, that is the first 3 hextets (3 × 16 = 48), are fixed. The 4th hextet, 16 bits, is yours to number your networks:</p>
<ul>
<li><code>2001:db8:acad:1::/64</code> for the office network;</li>
<li><code>2001:db8:acad:2::/64</code> for guest Wi‑Fi;</li>
<li><code>2001:db8:acad:10::/64</code> for the servers…</li>
</ul>
<p>With 16 bits you have 2¹⁶ = <b>65,536 possible subnets</b>, from <code>0</code> to <code>ffff</code>, each able to hold 2⁶⁴ addresses. Compare with IPv4, where you split a /24 into four /26s of 62 machines.</p>
<h3>Reading a prefix</h3>
<p>Since 1 hex digit = 4 bits, a prefix that's a multiple of 16 lands exactly on a hextet: /16 = 1 hextet, /32 = 2, /48 = 3, /64 = 4. Example: the address <code>2001:db8:acad:12:a1b2::5/64</code> belongs to the network <code>2001:db8:acad:12::/64</code> (keep the first 4 hextets and set the rest to zero).</p>
<p>And <code>2001:db8:acad:12::1/64</code> and <code>2001:db8:acad:13::1/64</code>, same network? No: their 4th hextet differs (12 and 13). They need a router to communicate, exactly like two IPv4 addresses on different networks.</p>
<div class="warn"><b>Prefix ≠ mask</b>: in IPv6 you never write a mask like <code>ffff:ffff:ffff:ffff::</code>. You always write <code>/64</code> after the address or network.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>An IPv6 local network is a /64: 64 bits of network, 64 bits of interface ID.</li>
<li>Typically: /48 for the site (provider), 16 bits of subnet (you), 64 bits of interface.</li>
<li>/16, /32, /48, /64 correspond to 1, 2, 3, 4 hextets.</li></ul></div>` },
    {
      id: 'types', title: 'IPv6 address types', html: () => `
<p class="lead">In IPv4, a PC usually has one address. In IPv6 it's normal for a single interface to have <b>several at once</b>, each with a specific role. To find your way, you need to recognise address types by how they start.</p>
<table class="cmp">
<tr><th>Type</th><th>Range</th><th>Starts with</th><th>What it's for</th><th>IPv4 equivalent</th></tr>
<tr><td><b>Global unicast</b></td><td><code>2000::/3</code></td><td>2 or 3</td><td>reachable across the Internet</td><td>public address</td></tr>
<tr><td><b>Link-local</b></td><td><code>fe80::/10</code></td><td>fe80</td><td>communicating on the local network only</td><td>a bit like 169.254.x.x</td></tr>
<tr><td><b>Unique local (ULA)</b></td><td><code>fc00::/7</code></td><td>fd (in practice)</td><td>internal network, not routed on the Internet</td><td>10.0.0.0/8, 192.168.0.0/16…</td></tr>
<tr><td><b>Multicast</b></td><td><code>ff00::/8</code></td><td>ff</td><td>sending to a group of devices</td><td>224.0.0.0/4</td></tr>
<tr><td><b>Loopback</b></td><td><code>::1/128</code></td><td>::1</td><td>talking to yourself</td><td>127.0.0.1</td></tr>
<tr><td><b>Unspecified</b></td><td><code>::/128</code></td><td>::</td><td>“no address yet”</td><td>0.0.0.0</td></tr>
</table>
<h3>Global unicast</h3>
<p>This is the “normal” address, routable on the Internet. All those handed out today are in <code>2000::/3</code>: they start with 2 or 3. French addresses often start with <code>2a01:</code>, <code>2a02:</code> or <code>2001:</code>. Each device can have its own, hence the end of NAT.</p>
<h3>Link-local: always there, and essential</h3>
<p>As soon as IPv6 is enabled on an interface, it builds itself an address in <code>fe80::</code>, with no router or server. It's only used on the <b>link</b> (the local network): routers never forward it elsewhere. Unlike 169.254.x.x in IPv4, which signals a DHCP failure, the link-local address is normal and essential: devices use it for their NDP exchanges, and your <b>default gateway</b> is almost always the router's link-local address (for example <code>fe80::1</code>).</p>
<p class="small">Since every interface has an fe80:: address, you sometimes have to say which one to use: <code>ping fe80::1%eth0</code> on Linux, or <code>fe80::1%12</code> on Windows (the interface number).</p>
<h3>Unique local (ULA)</h3>
<p>For a purely internal network (machines that don't need the Internet, a lab), you can use <code>fc00::/7</code>. In practice you take <code>fd00::/8</code> followed by 40 random bits, so that two merging companies don't end up with the same addresses. It's the equivalent of private addresses, but with no NAT intended behind it.</p>
<h3>Multicast replaces broadcast</h3>
<p>Big change: <b>there's no broadcast address any more</b> in IPv6. Broadcast disturbs every device on the network, even those the message doesn't concern: each one has to open it to find out. <b>Multicast</b> is addressed to a group, and only group members process it. Two groups to know:</p>
<ul>
<li><code>ff02::1</code>: all nodes on the link (the closest thing to broadcast);</li>
<li><code>ff02::2</code>: all routers on the link.</li>
</ul>
<p class="small">There's also <b>anycast</b>: the same address is given to several servers, and the network sends you to the nearest one. It's widely used by big public DNS servers.</p>
<h3>All these addresses on a single network card</h3>
${diagAddrs({ pc: 'Laptop', rows: [['Link-local', 'fe80::9c4f:2e1a:77b0:51d3', C.teal], ['Global (stable)', '2001:db8:acad:1:9c4f:2e1a:77b0:51d3', C.blue], ['Global (temporary)', '2001:db8:acad:1:5e21:a07c:3b9d:e842', C.blue], ['Unique local', 'fd12:3456:789a:1::25', C.purple], ['Groups joined', 'ff02::1 · ff02::1:ffb0:51d3 · …', C.orange]], note: 'One interface, five lines: perfectly normal in IPv6.' })}
<div class="keypoint"><b>Key points</b><ul>
<li>Starts with 2 or 3: global. fe80: link-local. fd: unique local. ff: multicast. ::1: loopback. ::: unspecified.</li>
<li>Every IPv6 interface has a link-local address, and having several others is normal.</li>
<li>No more broadcast: multicast (ff02::1, ff02::2…) replaces it.</li></ul></div>
<div data-quiz></div>`, quiz: quizTypesEn },
    {
      id: 'config', title: 'Getting an address: SLAAC and DHCPv6', html: () => `
<p class="lead">In IPv4, a PC gets its address via DHCP (chapter 7), or by hand. In IPv6 there's a third, very elegant way: the device <b>builds its own</b> address from information given by the router. This is <b>SLAAC</b>, stateless address autoconfiguration.</p>
<h3>SLAAC step by step</h3>
${diagSlaac({ r: 'Router', rs: '① RS to ff02::2: “Is there a router here?”', ra: '② RA to ff02::1: “The prefix is 2001:db8:acad:1::/64”', build: '③ 2001:db8:acad:1::/64 + identifier = 2001:db8:acad:1:21a:2bff:fe3c:4d5e', dad: '④ DAD: “Is anyone already using this address?” Nobody answers: it\'s mine.' })}
<ol class="steps">
<li>At startup, the PC gives itself its link-local address, then sends a <b>Router Solicitation</b> (RS) to the all-routers group, <code>ff02::2</code>.</li>
<li>The router replies with a <b>Router Advertisement</b> (RA) to <code>ff02::1</code>. It announces the network prefix (a /64) and its own link-local address, which becomes the <b>default gateway</b>. Routers also send RAs on their own, regularly.</li>
<li>The PC appends a 64-bit <b>interface identifier</b> of its own choosing to the prefix.</li>
<li>Before using it, it checks that nobody else already has it: this is <b>duplicate address detection</b> (DAD), done with an NDP message.</li>
</ol>
<p>No server, no lease to track: hence “stateless”. The router doesn't even know which addresses are in use.</p>
<h3>The interface identifier: EUI-64 or random</h3>
<p>How does the PC choose its 64 bits? Historically with the <b>EUI-64</b> method, which turns the MAC address (48 bits) into 64 bits. Let's apply it to the MAC <code>00:1a:2b:3c:4d:5e</code>:</p>
${diagEui({ rows: [['MAC address (48 bits)', '00:1a:2b : 3c:4d:5e'], ['① Cut it in half', '001a2b | 3c4d5e'], ['② Insert fffe in the middle', '001a2b fffe 3c4d5e', C.purple], ['③ Flip the 7th bit: 00 → 02', '021a2b fffe 3c4d5e', C.orange]], res: 'Identifier: 021a:2bff:fe3c:4d5e → written 21a:2bff:fe3c:4d5e', note: 'Why 00 → 02? 00 = 0000 0000, and the 7th bit from the left becomes 1: 0000 0010 = 02.' })}
<p>Result: <code>2001:db8:acad:1:21a:2bff:fe3c:4d5e</code>. Tip: an <code>ff:fe</code> in the middle of the identifier almost always gives away an EUI-64 address.</p>
<p>The problem: a card's MAC normally never changes. Your phone would have the same identifier in every café, every hotel, every network, and websites could track you. That's why modern systems (Windows, macOS, iOS, Android, most Linux) use <b>random</b> identifiers by default: a stable address that differs on each network, plus <b>temporary addresses</b> that change regularly and are used for outgoing connections. EUI-64 remains common on routers and for the link-local address of some equipment.</p>
<h3>DHCPv6, stateless or stateful</h3>
<p>SLAAC provides an address and a gateway, and the RA can also announce a DNS server (the RDNSS option, added later). But what if other options are needed, or the administrator wants precise control over who has which address? That's where <b>DHCPv6</b> comes in. Flags in the RA tell devices which method to use:</p>
<table class="cmp">
<tr><th>Method</th><th>Address</th><th>DNS and other options</th><th>Gateway</th></tr>
<tr><td><b>SLAAC only</b></td><td>built by the device</td><td>announced in the RA (RDNSS option)</td><td>the RA</td></tr>
<tr><td><b>SLAAC + stateless DHCPv6</b> (O flag)</td><td>built by the device</td><td>DHCPv6 server</td><td>the RA</td></tr>
<tr><td><b>Stateful DHCPv6</b> (M flag)</td><td>assigned by the DHCPv6 server, which keeps the lease list</td><td>DHCPv6 server</td><td>the RA</td></tr>
</table>
<div class="warn"><b>A surprising detail</b>: even with stateful DHCPv6, the default gateway <b>never</b> comes from DHCPv6. It always comes from the Router Advertisement. No RA, no gateway.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>SLAAC: the router announces the prefix (RA), the device adds its interface identifier and checks it's unique (DAD).</li>
<li>Identifier: EUI-64 (derived from the MAC, with fffe in the middle) or random (today's default, for privacy).</li>
<li>Stateless DHCPv6: options only. Stateful: it also assigns the address. The gateway always comes from the RA.</li></ul></div>
<p class="small">The simulator only supports IPv4: you can revisit classic DHCP (DORA) there with the <code>dhcp</code> command, and compare with what SLAAC does without a server.</p>` },
    {
      id: 'ndp', title: 'NDP, ARP\'s replacement', html: () => `
<p class="lead">Remember ARP (chapter 3)? To send a frame to a machine on its network, a PC needs its MAC address, and asks for it by broadcast: “Who has 192.168.1.20?”. In IPv6 there's no broadcast, so no ARP. <b>NDP</b> (Neighbor Discovery Protocol) takes over, and does much more.</p>
<h3>Five ICMPv6 messages</h3>
<p>NDP isn't a separate protocol: it's a set of <b>ICMPv6</b> messages, the IPv6 version of ICMP (the ping protocol).</p>
<table class="cmp">
<tr><th>Message</th><th>Who sends it, to whom</th><th>What it's for</th></tr>
<tr><td><b>RS</b> Router Solicitation</td><td>a host → <code>ff02::2</code></td><td>“Is there a router?”</td></tr>
<tr><td><b>RA</b> Router Advertisement</td><td>a router → <code>ff02::1</code> (or the host)</td><td>prefix, gateway, configuration method</td></tr>
<tr><td><b>NS</b> Neighbor Solicitation</td><td>a host → targeted multicast group</td><td>“What's your MAC?”; also used for DAD</td></tr>
<tr><td><b>NA</b> Neighbor Advertisement</td><td>the target host → the asker</td><td>“My MAC is this one”</td></tr>
<tr><td><b>Redirect</b></td><td>a router → a host</td><td>“For this destination, there's something better than me”</td></tr>
</table>
<p>You saw RS and RA with SLAAC. NS and NA do ARP's job.</p>
<h3>Address resolution, a worked example</h3>
<p>PC1 (<code>2001:db8:acad:1::10</code>) wants to send a packet to PC2 (<code>2001:db8:acad:1::20</code>), on the same network. It needs PC2's MAC.</p>
${diagNdp({ ns: 'NS to ff02::1:ff00:20: “Your MAC?”', ignore: 'PC3 isn\'t in this group: its card ignores the frame', na: 'Unicast NA: “My MAC is …”', note: 'Only the device concerned is disturbed, unlike ARP\'s broadcast.' })}
<ol class="steps">
<li>Instead of sending to everyone, PC1 sends its NS to a very targeted multicast group: the <b>solicited-node multicast address</b>. It's built from <code>ff02::1:ff</code> followed by the <b>last 24 bits</b> of the address being looked up.</li>
<li>For <code>…::20</code>, the last 24 bits are <code>00:0020</code>, so the group is <code>ff02::1:ff00:20</code>. At the Ethernet level, the frame goes to the multicast MAC <code>33:33:ff:00:00:20</code>.</li>
<li>Every device automatically joins the group matching its own addresses. PC2 is in <code>ff02::1:ff00:20</code>. PC3, whose address ends in 30, isn't: its network card drops the frame without even bothering the system.</li>
<li>PC2 replies with a unicast <b>NA</b> containing its MAC.</li>
<li>PC1 stores the information in its <b>neighbor cache</b>, the equivalent of the ARP table.</li>
</ol>
<p>To display this cache: <code>netsh interface ipv6 show neighbors</code> on Windows, or <code>ip -6 neigh</code> on Linux. It's the IPv6 equivalent of <code>arp -a</code>, which you already know.</p>
<h3>ARP and NDP side by side</h3>
<table class="cmp">
<tr><th></th><th>ARP (IPv4)</th><th>NDP (IPv6)</th></tr>
<tr><td>Sending the question</td><td>broadcast: everyone receives it</td><td>targeted multicast: hardly anyone else</td></tr>
<tr><td>Transport</td><td>separate protocol, directly in Ethernet</td><td>ICMPv6 messages, inside IPv6</td></tr>
<tr><td>Roles</td><td>find a MAC</td><td>find a MAC, find the router, learn the prefix, detect duplicates, redirect</td></tr>
<tr><td>Table</td><td>ARP table</td><td>neighbor cache</td></tr>
</table>
<div class="warn"><b>Never block all ICMPv6</b>: in IPv4, some administrators blocked ICMP “for security”. In IPv6 that's a serious mistake: without NDP messages, no address resolution, no router, nothing works. ICMPv6 is filtered carefully, never cut off.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>NDP replaces ARP, with ICMPv6 messages: RS and RA (routers), NS and NA (neighbours), Redirect.</li>
<li>The NS question goes to the solicited-node multicast address: ff02::1:ff + the last 24 bits of the target address.</li>
<li>The result goes into the neighbor cache, the equivalent of the ARP table.</li></ul></div>
<p class="small">In the simulator, the Exchanges tab shows ARP requests sent by broadcast. Look at them keeping in mind that in IPv6 the same question would only reach the target machine.</p>` },
    {
      id: 'transition', title: 'Making IPv4 and IPv6 coexist', html: () => `
<p class="lead">You can't switch IPv4 off one Monday morning and turn IPv6 on instead: billions of devices and sites still speak only IPv4. And the two protocols aren't compatible: a device that speaks only IPv6 can't directly reach one that speaks only IPv4. So the transition has been going on for years, with three main techniques.</p>
<h3>1. Dual stack: speaking both languages</h3>
<p>This is the most widespread solution, and probably your home router's. Each device has <b>an IPv4 address and an IPv6 address</b>, and uses one or the other depending on the destination.</p>
${diagDual({ app: 'Browser', dns: 'DNS answer for www.example.com', pref: 'both exist: IPv6 is tried first', note1: 'DNS has two record types: A for IPv4, AAAA for IPv6.', note2: 'If IPv6 fails or lags, the browser falls back to IPv4.' })}
<p>How does the device choose? Through DNS. You know <b>A</b> records (chapter 6), which give an IPv4 address. There are also <b>AAAA</b> (“quad A”) records, which give an IPv6 address. If a name has both, modern systems try IPv6 first. If the connection hasn't succeeded after a short delay (250 ms recommended by RFC 8305), they also start IPv4 in parallel, and keep whichever connection is established first. This technique is called <b>Happy Eyeballs</b>: it stops a badly configured IPv6 from making a site slow.</p>
<p>Advantage: simple and robust. Drawback: everything must be managed twice (addressing, routing, firewall), and no IPv4 address is freed.</p>
<h3>2. Tunnels: crossing a network that doesn't know IPv6</h3>
<p>Picture two IPv6 sites linked by a network that only speaks IPv4. You can <b>encapsulate</b> each IPv6 packet inside an IPv4 packet: the IPv6 packet travels as plain data and is unwrapped at the other end. It's the same principle as the layer encapsulation you already know. There are several variants (6in4, 6rd, which some operators used to offer IPv6 to their customers quickly…). Tunnels are handy to get started, but they add a header, which slightly reduces the usable packet size, and they make troubleshooting harder.</p>
<h3>3. NAT64: letting an IPv6 world talk to an IPv4 world</h3>
<p>Some networks, notably at several mobile operators, are now <b>IPv6-only</b>. But how do you reach an old site that only has an IPv4 address? With two accomplices:</p>
${diagNat64({ z6: 'IPv6-only network', z4: 'IPv4 Internet', phone: 'Phone', srv: 'Old site', dns64: 'DNS64: “this site has no AAAA? I\'ll make you one”', note: 'The IPv4 address 192.0.2.10 is hidden in the last 32 bits: c0.00.02.0a.' })}
<ol class="steps">
<li>The phone asks for the site's address. The site only has an A record: <code>192.0.2.10</code>.</li>
<li>The <b>DNS64</b> server then builds a fake AAAA: the special prefix <code>64:ff9b::/96</code> followed by the IPv4 address in hexadecimal. 192 = c0, 0 = 00, 2 = 02, 10 = 0a, which gives <code>64:ff9b::c000:20a</code>.</li>
<li>The phone sends its IPv6 packets to that address. They reach the <b>NAT64</b> router, which recognises the prefix, extracts the IPv4 address and translates the packet into IPv4 (a bit like chapter 12's NAT, which translated private addresses into a public one).</li>
<li>Replies take the reverse path.</li>
</ol>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Dual stack</b>: each device has both addresses. DNS (A and AAAA) helps choose, IPv6 first.</li>
<li><b>Tunnels</b>: IPv6 encapsulated in IPv4 to cross a network that doesn't know IPv6.</li>
<li><b>NAT64 + DNS64</b>: a 100% IPv6 network can still reach IPv4 sites.</li></ul></div>
<p class="small">The simulator's DNS only handles A records, since it only does IPv4.</p>` },
    {
      id: 'secu', title: 'Security without NAT, and chapter wrap-up', html: () => `
<p class="lead">A question comes up often: “If all my devices have a public address, can anyone on the Internet attack them?” The short answer: yes, if nothing protects them. And that's exactly the firewall's job.</p>
<h3>NAT was never a security feature</h3>
<p>With IPv4, your home router's NAT had a pleasant side effect: an unsolicited incoming connection didn't know which device to go to, so it was dropped. Many people concluded that “NAT protects”. In reality it was an accident of the mechanism, not real protection. In IPv6, without NAT, that side effect disappears. Protection has to be <b>intentional</b>: a <b>stateful firewall</b>.</p>
${diagFw({ lan: 'IPv6 local network', fw: 'Firewall', in: 'unsolicited incoming connection', back: 'replies to outgoing connections', note: 'By default: everything outgoing is allowed, and only replies can come back.' })}
<p>The basic policy, the one consumer routers use, looks like this:</p>
<ol class="steps">
<li>Allow all traffic going out of the local network.</li>
<li>Allow incoming traffic that is a <b>reply</b> to an outgoing connection (the firewall remembers: that's the “state”).</li>
<li>Allow the necessary ICMPv6 messages (NDP on the link, “packet too big”, possibly ping).</li>
<li>Refuse everything else coming in, except what you explicitly open (for example port 443 to one specific web server).</li>
</ol>
<p>It's exactly the logic of the stateful firewall you used on the router in the simulator, applied to IPv6. The difference is that there's no port forwarding to set up any more: you directly allow the server's global address.</p>
<h3>IPv6-specific traps</h3>
<ul>
<li><b>The forgotten dual stack</b>: IPv4 and IPv6 rules are separate. A firewall that's tight in IPv4 and open in IPv6 is an armoured door next to an open window. And IPv6 is often enabled by default on systems, even if nobody configured it.</li>
<li><b>Rogue RAs</b>: any device on the local network can send a Router Advertisement, pretend to be the router, and then see all the traffic. Enterprise switches offer a protection called <b>RA Guard</b>, which only accepts RAs on the real routers' ports.</li>
<li><b>ICMPv6 cut off</b>: as we saw, blocking all ICMPv6 breaks IPv6.</li>
<li><b>Tracking</b>: EUI-64 identifiers reveal the MAC. Hence random and temporary addresses.</li>
</ul>
<p>One reassuring point: a /64 network holds so many addresses that scanning it address by address, as people do in IPv4, is impossible. But that's not protection: attackers find addresses other ways (DNS, logs, predictable addresses like <code>::1</code>). And contrary to a common belief, IPv6 isn't encrypted by nature: IPsec exists for both IPv4 and IPv6, and isn't switched on automatically.</p>
<h3>Chapter summary</h3>
<table class="cmp">
<tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>Size, notation</td><td>32 bits, dotted decimal</td><td>128 bits, 8 hexadecimal hextets, can be shortened</td></tr>
<tr><td>Local network</td><td>/24, /26… as needed</td><td>/64 almost always</td></tr>
<tr><td>Sending to all</td><td>broadcast</td><td>multicast (ff02::1, ff02::2…)</td></tr>
<tr><td>Finding a MAC</td><td>ARP</td><td>NDP (NS / NA)</td></tr>
<tr><td>Configuration</td><td>manual or DHCP</td><td>manual, SLAAC, stateless or stateful DHCPv6</td></tr>
<tr><td>Addresses per interface</td><td>usually one</td><td>several (link-local, global(s), temporary…)</td></tr>
<tr><td>NAT</td><td>essential for lack of addresses</td><td>unnecessary in principle</td></tr>
<tr><td>Protection</td><td>firewall (and NAT's side effect)</td><td>stateful firewall, essential</td></tr>
</table>
<div class="keypoint"><b>Key points</b><ul>
<li>IPv4 is exhausted. IPv6 offers 2¹²⁸ addresses, written as 8 hextets, with two shortening rules (leading zeros, a single ::).</li>
<li>A local network is a /64. Types: global (2000::/3), link-local (fe80::/10), unique local (fc00::/7), multicast (ff00::/8), ::1, ::. No more broadcast.</li>
<li>SLAAC (RS/RA + EUI-64 or random identifier), stateless or stateful DHCPv6. NDP (NS/NA) replaces ARP.</li>
<li>Coexistence: dual stack, tunnels, NAT64. Without NAT, a stateful firewall is essential, in IPv4 as in IPv6.</li></ul></div>
<p class="small">The simulator only supports IPv4: this chapter is theory.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'ipv6', icon: '🔢', part: 2,
  title: { fr: 'IPv6', en: 'IPv6' },
  summary: { fr: 'La nouvelle génération d\'adresses : pourquoi elle existe, comment la lire et l\'abréger, ses types d\'adresses, SLAAC, NDP, la cohabitation avec IPv4 et la sécurité.', en: 'The new generation of addresses: why it exists, how to read and shorten it, its address types, SLAAC, NDP, coexistence with IPv4, and security.' },
  lessons: LESSONS,
};
