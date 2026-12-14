// Chapitre 16 — Les VLAN
import { svg, txt, box, cable, arrow, envelope, step, dev, C } from './kit.js';

// ---------- Petits outils locaux ----------
const wire = (x1, y1, x2, y2, col, w = 4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
const tag = (x, y, s, col, fill) => `${box(x - 34, y - 13, 68, 24, fill, col, 6)}${txt(x, y + 4, s, { mono: true, size: 11, weight: 700, fill: col })}`;

// ---------- Schémas ----------

// Un réseau « à plat » : un broadcast atteint tout le monde
const diagFlat = L => {
  const xs = [70, 180, 290, 390, 500, 610];
  return svg(680, 270, `
    ${xs.map(x => cable(340, 70, x, 175)).join('')}
    ${dev('switch', 340, 60, '', '', 58)}
    ${xs.map((x, i) => dev(i === 5 ? 'laptop' : 'pc', x, 190, L.names[i], '', 42)).join('')}
    ${xs.slice(1).map(x => envelope(340 + (x - 340) * 0.6, 70 + 105 * 0.6, C.red)).join('')}
    ${txt(70, 140, L.src, { size: 11, weight: 700, fill: C.red })}
    ${txt(340, 18, L.title, { size: 12, weight: 700, fill: C.slate })}
    ${txt(340, 260, L.caption, { size: 11, fill: C.muted })}
  `);
};

// Un switch, deux VLAN
const diagVlan = L => svg(680, 260, `
  ${wire(340, 130, 120, 60, C.blue)}${wire(340, 130, 120, 200, C.blue)}${wire(340, 130, 560, 60, C.orange)}${wire(340, 130, 560, 200, C.orange)}
  ${dev('switch', 340, 130, L.sw, '', 64)}
  ${dev('pc', 120, 60, L.c1, '', 44)}${dev('pc', 120, 200, L.c2, '', 44)}${dev('pc', 560, 60, L.g1, '', 44)}${dev('laptop', 560, 200, L.g2, '', 44)}
  ${box(30, 228, 200, 26, '#dbeafe', C.blue, 6)}${txt(130, 246, 'VLAN 10 · ' + L.compta, { size: 11.5, weight: 700, fill: C.blue })}
  ${box(450, 228, 200, 26, '#ffedd5', C.orange, 6)}${txt(550, 246, 'VLAN 20 · ' + L.guests, { size: 11.5, weight: 700, fill: C.orange })}
  <circle cx="300" cy="112" r="6" fill="${C.blue}"/><circle cx="300" cy="150" r="6" fill="${C.blue}"/><circle cx="380" cy="112" r="6" fill="${C.orange}"/><circle cx="380" cy="150" r="6" fill="${C.orange}"/>
  ${txt(340, 20, L.one, { size: 11.5, fill: C.slate })}
`);

// Le trajet d'une trame à travers un trunk
const diagTrunk = L => svg(680, 300, `
  ${wire(200, 90, 480, 90, C.purple, 7)}
  ${wire(200, 90, 110, 200, C.blue)}${wire(200, 90, 270, 200, C.orange)}${wire(480, 90, 410, 200, C.blue)}${wire(480, 90, 570, 200, C.orange)}
  ${dev('switch', 200, 90, '', '', 58)}${dev('switch', 480, 90, '', '', 58)}${txt(200, 46, L.sw1, { weight: 700 })}${txt(480, 46, L.sw2, { weight: 700 })}
  ${dev('pc', 110, 210, 'A', 'VLAN 10', 42)}${dev('pc', 270, 210, 'B', 'VLAN 20', 42)}${dev('pc', 410, 210, 'C', 'VLAN 10', 42)}${dev('pc', 570, 210, 'D', 'VLAN 20', 42)}
  ${step(155, 145, '1', C.blue)}${txt(138, 132, L.s1, { size: 10.5, fill: C.blue, anchor: 'end' })}
  ${tag(350, 68, 'tag 10', C.blue, '#dbeafe')}${step(300, 68, '2', C.blue)}
  ${step(445, 145, '3', C.blue)}${txt(428, 160, L.s3, { size: 10.5, fill: C.blue, anchor: 'end' })}
  ${txt(340, 120, L.trunk, { size: 12, weight: 700, fill: C.purple })}
  ${txt(340, 284, L.caption, { size: 11, fill: C.muted })}
`);

// L'étiquette 802.1Q dans la trame Ethernet
const diagTag = L => {
  const f = [[30, 100, 'MAC dest.', '6'], [130, 100, 'MAC source', '6'], [230, 90, '802.1Q', '4'], [320, 60, 'Type', '2'], [380, 210, L.data, '46 – 1500'], [590, 60, 'FCS', '4']];
  const t = [[40, 240, 'TPID = 0x8100', '16 bits'], [280, 60, 'PCP', '3 bits'], [340, 40, 'DEI', '1'], [380, 260, L.vid, L.vidD]];
  return svg(680, 260, `
    ${f.map(([x, w, n, b], i) => `${box(x, 40, w, 50, i === 2 ? '#ede9fe' : '#f8fafc', i === 2 ? C.purple : '#94a3b8', 4)}${txt(x + w / 2, 62, n, { size: 11, weight: 700, fill: i === 2 ? C.purple : C.slate })}${txt(x + w / 2, 80, b + ' ' + L.bytes, { size: 10, fill: C.muted })}`).join('')}
    ${txt(340, 24, L.frame, { size: 12, weight: 700 })}
    <path d="M230 92 L40 148 M320 92 L640 148" stroke="${C.purple}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>
    ${t.map(([x, w, n, b], i) => `${box(x, 150, w, 54, i === 3 ? '#ede9fe' : '#fff', C.purple, 4)}${txt(x + w / 2, 172, n, { size: 11, weight: 700, fill: C.purple, mono: i === 0 })}${txt(x + w / 2, 192, b, { size: 10, fill: C.slate })}`).join('')}
    ${txt(340, 236, L.caption, { size: 11, fill: C.muted })}
  `);
};

// Router-on-a-stick : un seul câble, des sous-interfaces
const diagRoas = L => svg(680, 310, `
  ${wire(340, 60, 340, 160, C.purple, 7)}
  ${wire(340, 160, 150, 240, C.blue)}${wire(340, 160, 530, 240, C.orange)}
  ${dev('router', 340, 52, '', '', 56)}${dev('switch', 340, 165, '', '', 56)}
  ${txt(400, 34, 'G0/0.10 → 192.168.10.1', { anchor: 'start', mono: true, size: 11, fill: C.blue, weight: 700 })}
  ${txt(400, 54, 'G0/0.20 → 192.168.20.1', { anchor: 'start', mono: true, size: 11, fill: C.orange, weight: 700 })}
  ${txt(400, 74, L.sub, { anchor: 'start', size: 10.5, fill: C.muted })}
  ${txt(280, 34, L.router, { anchor: 'end', size: 12, weight: 700 })}${txt(280, 175, L.sw, { anchor: 'end', size: 12, weight: 700 })}
  ${arrow(305, 140, 305, 90, 'blue', { dash: false })}${txt(293, 120, 'tag 10', { anchor: 'end', mono: true, size: 11, fill: C.blue })}
  ${arrow(375, 90, 375, 140, 'orange', { dash: false })}${txt(387, 120, 'tag 20', { anchor: 'start', mono: true, size: 11, fill: C.orange })}
  ${dev('pc', 150, 250, 'PC1', '192.168.10.11', 44)}${dev('pc', 530, 250, 'PC2', '192.168.20.12', 44)}
  ${txt(150, 212, 'VLAN 10', { size: 11, weight: 700, fill: C.blue })}${txt(530, 212, 'VLAN 20', { size: 11, weight: 700, fill: C.orange })}
`);

// Switch de niveau 3 avec ses SVI
const diagL3 = L => svg(680, 250, `
  ${wire(340, 130, 150, 200, C.blue)}${wire(340, 130, 530, 200, C.orange)}
  ${box(220, 70, 240, 110, '#f8fafc', '#94a3b8', 14)}
  ${dev('switch', 340, 140, '', '', 52)}
  ${txt(340, 92, L.l3, { size: 12, weight: 700 })}
  ${box(20, 30, 190, 40, '#dbeafe', C.blue, 8)}${txt(115, 48, 'interface vlan 10', { mono: true, size: 11, weight: 700, fill: C.blue })}${txt(115, 63, '192.168.10.1', { mono: true, size: 10.5, fill: C.slate })}
  ${box(470, 30, 190, 40, '#ffedd5', C.orange, 8)}${txt(565, 48, 'interface vlan 20', { mono: true, size: 11, weight: 700, fill: C.orange })}${txt(565, 63, '192.168.20.1', { mono: true, size: 10.5, fill: C.slate })}
  ${arrow(210, 60, 240, 100, 'blue', { dash: true })}${arrow(470, 60, 440, 100, 'orange', { dash: true })}
  ${dev('pc', 150, 205, '', '', 40)}${dev('pc', 530, 205, '', '', 40)}
  ${txt(150, 245, 'VLAN 10', { size: 11, weight: 700, fill: C.blue })}${txt(530, 245, 'VLAN 20', { size: 11, weight: 700, fill: C.orange })}
  ${txt(340, 215, L.inside, { size: 11, fill: C.muted })}
`);

// Réseau d'entreprise complet
const diagCompany = L => {
  const dots = (x, y, list) => list.map(([c, n], i) => `<circle cx="${x - (list.length - 1) * 22 + i * 44}" cy="${y}" r="13" fill="${c}"/>${txt(x - (list.length - 1) * 22 + i * 44, y + 4, n, { size: 10, weight: 700, fill: '#fff' })}`).join('');
  const V = { 10: C.blue, 20: C.green, 30: C.yellow, 40: C.orange, 50: C.purple, 99: C.slate };
  return svg(680, 330, `
    ${wire(340, 50, 340, 140, C.slate)}
    ${wire(340, 140, 140, 230, C.purple, 6)}${wire(340, 140, 340, 230, C.purple, 6)}${wire(340, 140, 540, 230, C.purple, 6)}
    ${dev('router', 340, 45, '', '', 48)}${txt(380, 38, L.router, { anchor: 'start', size: 11.5, weight: 700 })}${txt(380, 54, L.routerD, { anchor: 'start', size: 10.5, fill: C.muted })}
    ${dev('switch', 340, 140, '', '', 56)}${txt(384, 136, L.core, { anchor: 'start', size: 11.5, weight: 700 })}${txt(384, 152, L.coreD, { anchor: 'start', size: 10.5, fill: C.muted })}
    ${dev('switch', 140, 235, L.f1, '', 50)}${dev('switch', 340, 235, L.f2, '', 50)}${dev('server', 540, 235, L.srv, '', 50)}
    ${dots(140, 300, [[V[10], '10'], [V[20], '20'], [V[40], '40']])}
    ${dots(340, 300, [[V[30], '30'], [V[40], '40']])}
    ${dots(540, 300, [[V[50], '50']])}
    ${txt(230, 185, L.trunks, { size: 11, fill: C.purple, weight: 700, anchor: 'end' })}
  `);
};

// ---------- Quiz ----------

const quizFr = [
  { q: 'Deux PC sont branchés sur le même switch, mais dans des VLAN différents. Peuvent-ils se pinger directement ?', a: ['Oui, ils sont sur le même switch', 'Non, il faut passer par un routeur ou un switch de niveau 3'], ok: 1, why: 'Chaque VLAN est un réseau local séparé, avec son propre sous-réseau IP. Le switch ne fait jamais passer une trame d\'un VLAN à l\'autre : il faut router.' },
  { q: 'Le numéro de VLAN est codé sur 12 bits dans l\'étiquette 802.1Q. Combien de VLAN peut-on utiliser ?', a: ['256', '4094', '65 536'], ok: 1, why: '12 bits donnent 2¹² = 4096 valeurs. Les valeurs 0 et 4095 sont réservées, il reste donc les VLAN 1 à 4094.' },
  { q: 'Un PC branché sur un port d\'accès du VLAN 20 envoie une trame. Comment arrive-t-elle au switch ?', a: ['Sans étiquette : c\'est le switch qui sait que ce port est dans le VLAN 20', 'Avec une étiquette 802.1Q 20 ajoutée par le PC', 'Avec une étiquette 1, le VLAN par défaut'], ok: 0, why: 'Sur un port d\'accès, le PC ne sait même pas que les VLAN existent. L\'étiquette n\'apparaît que sur les liens trunk.' },
  { q: 'En router-on-a-stick, quelle commande indique qu\'une sous-interface traite le VLAN 30 ?', a: ['ip address 192.168.30.1 255.255.255.0', 'encapsulation dot1Q 30', 'switchport access vlan 30'], ok: 1, why: 'encapsulation dot1Q 30 dit à la sous-interface : « les trames étiquetées 30 sont pour moi, et j\'étiquette 30 celles que j\'envoie ». L\'adresse IP en fait ensuite la passerelle du VLAN.' },
  { q: 'Quelle est une bonne pratique de sécurité pour le VLAN natif d\'un trunk ?', a: ['Le laisser en VLAN 1 et y mettre les utilisateurs', 'Le changer pour un VLAN inutilisé, identique aux deux bouts du trunk', 'Le supprimer, il ne sert à rien'], ok: 1, why: 'Un VLAN natif dédié et vide empêche l\'attaque par double étiquetage et évite de mélanger des trames non étiquetées avec le trafic des utilisateurs. Il doit être le même des deux côtés.' },
];
const quizEn = [
  { q: 'Two PCs are on the same switch but in different VLANs. Can they ping each other directly?', a: ['Yes, they\'re on the same switch', 'No, traffic must go through a router or a layer 3 switch'], ok: 1, why: 'Each VLAN is a separate local network, with its own IP subnet. The switch never passes a frame from one VLAN to another: routing is required.' },
  { q: 'The VLAN number is coded on 12 bits in the 802.1Q tag. How many VLANs can be used?', a: ['256', '4094', '65,536'], ok: 1, why: '12 bits give 2¹² = 4096 values. Values 0 and 4095 are reserved, which leaves VLANs 1 to 4094.' },
  { q: 'A PC plugged into a VLAN 20 access port sends a frame. How does it reach the switch?', a: ['Untagged: the switch knows this port belongs to VLAN 20', 'With an 802.1Q tag 20 added by the PC', 'With tag 1, the default VLAN'], ok: 0, why: 'On an access port, the PC doesn\'t even know VLANs exist. Tags only appear on trunk links.' },
  { q: 'In router-on-a-stick, which command tells a sub-interface to handle VLAN 30?', a: ['ip address 192.168.30.1 255.255.255.0', 'encapsulation dot1Q 30', 'switchport access vlan 30'], ok: 1, why: 'encapsulation dot1Q 30 tells the sub-interface: “frames tagged 30 are for me, and I tag 30 the ones I send”. The IP address then makes it the VLAN\'s gateway.' },
  { q: 'What is a good security practice for a trunk\'s native VLAN?', a: ['Leave it as VLAN 1 and put users in it', 'Change it to an unused VLAN, identical at both ends of the trunk', 'Delete it, it\'s useless'], ok: 1, why: 'A dedicated, empty native VLAN blocks the double-tagging attack and avoids mixing untagged frames with user traffic. It must be the same on both sides.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Le problème : un grand réseau à plat', html: () => `
<p class="lead">Imagine une petite entreprise de 80 personnes. Au début, quelqu'un a branché tous les ordinateurs sur des switchs reliés entre eux, avec un seul réseau IP, disons <code>192.168.1.0/24</code>. Ça marche. Tout le monde se voit, tout le monde a Internet. Où est le problème ?</p>
<p>Il y en a trois, et ils grossissent avec la taille du réseau.</p>

<h3>1. Un seul domaine de broadcast</h3>
<p>Souviens-toi : quand un switch reçoit une trame de <b>broadcast</b> (adresse de destination <code>FF:FF:FF:FF:FF:FF</code>), il la recopie sur <b>tous</b> ses autres ports. Si plusieurs switchs sont reliés, chacun fait pareil. Seul un <b>routeur</b> arrête un broadcast : il ne le fait jamais passer d'un réseau à un autre. L'ensemble des machines atteintes par un broadcast s'appelle un <b>domaine de broadcast</b>. Dans notre entreprise, il n'y en a qu'un, et il contient tout le monde.</p>
${diagFlat({ names: ['Compta', 'Compta', 'Direction', 'Technique', 'Technique', 'Invité'], src: 'émetteur', title: 'Un seul réseau : la requête ARP d\'un PC arrive sur toutes les machines', caption: 'Chaque machine doit recevoir la trame, la lire, et constater qu\'elle ne la concerne pas.' })}
<p>Or les broadcasts sont fréquents : chaque requête ARP (« qui a l'adresse 192.168.1.42 ? »), chaque demande DHCP, et bien des annonces de services en envoient. Chaque machine du domaine doit recevoir la trame, l'examiner et la jeter si elle ne la concerne pas. Avec 10 machines, c'est négligeable. Avec 500, ça commence à faire du bruit permanent sur tous les câbles, et un incident (une carte réseau qui s'emballe, une boucle, on en reparle au chapitre suivant) touche absolument tout le monde en même temps.</p>

<h3>2. La sécurité</h3>
<p>Dans un réseau à plat, le portable d'un visiteur est dans le même réseau que le serveur de paie. Il peut le joindre directement, sans passer par aucun point de contrôle : le trafic va de switch en switch sans jamais traverser un routeur, donc sans jamais passer par un pare-feu. Il reçoit aussi tous les broadcasts, ce qui lui donne une jolie liste des machines présentes. Et certaines attaques, comme l'usurpation ARP (se faire passer pour la passerelle en répondant à sa place), ne marchent justement qu'entre machines d'un même réseau local.</p>

<h3>3. L'organisation</h3>
<p>On aimerait appliquer des règles par groupe : « la compta accède au serveur de paie, les techniciens non », « les invités n'ont qu'Internet ». Pour ça, il faut que chaque groupe soit dans son propre réseau IP, pour pouvoir filtrer entre eux. Mais les gens ne sont pas rangés par étage selon leur service : un comptable travaille au 1er, un autre au 2e, et la salle de réunion accueille tout le monde.</p>

<h3>La solution « à l'ancienne »</h3>
<p>Avant les VLAN, la réponse était physique : un switch par groupe, et un routeur entre les groupes. C'est exactement ce que tu sais faire dans le simulateur : deux réseaux, deux switchs, un routeur au milieu. Ça fonctionne parfaitement, mais :</p>
<ul>
<li>il faut acheter un switch par groupe et par étage, même s'il n'y a que trois personnes du groupe à cet étage ;</li>
<li>il faut tirer un câble par groupe entre les étages ;</li>
<li>quand quelqu'un change de service, il faut aller dans le local technique déplacer son câble d'un switch à l'autre.</li>
</ul>
<p>Ce qu'on voudrait, c'est garder le même matériel et le même câblage, mais <b>découper logiquement</b> le réseau en plusieurs domaines de broadcast. C'est précisément ce que font les VLAN, et c'est l'objet de ce chapitre.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un switch propage les broadcasts partout ; seul un routeur les arrête. Un domaine de broadcast = tout ce qu'un broadcast atteint.</li>
<li>Un grand réseau à plat pose trois problèmes : trop de broadcasts, aucune séparation de sécurité, impossible de filtrer par groupe.</li>
<li>Séparer physiquement (un switch par groupe + un routeur) marche, mais coûte cher et manque de souplesse.</li></ul></div>` },
    {
      id: 'vlan', title: 'Le VLAN : plusieurs réseaux sur un même switch', html: () => `
<p>Un <b>VLAN</b> (Virtual LAN, réseau local virtuel) est un groupe de ports d'un switch qui forment ensemble un réseau local à part. On configure le switch en lui disant, par exemple : « les ports 1 à 12 sont dans le VLAN 10, les ports 13 à 24 dans le VLAN 20 ». À partir de là, il se comporte comme <b>deux switchs séparés</b> rangés dans le même boîtier.</p>
${diagVlan({ sw: 'Switch', c1: 'Compta-1', c2: 'Compta-2', g1: 'Visiteur-1', g2: 'Visiteur-2', compta: 'Compta', guests: 'Visiteurs', one: 'Un seul switch physique, deux réseaux qui s\'ignorent complètement' })}
<p>Concrètement, qu'est-ce qui change dans le fonctionnement du switch ?</p>
<ul>
<li><b>Les broadcasts restent dans leur VLAN.</b> Un broadcast reçu sur un port du VLAN 10 n'est recopié que sur les autres ports du VLAN 10. Chaque VLAN est un domaine de broadcast distinct.</li>
<li><b>La table MAC est séparée par VLAN.</b> Le switch apprend « telle adresse MAC, sur tel port, dans tel VLAN ». Quand une trame arrive du VLAN 20, il ne cherche sa destination que parmi les adresses du VLAN 20.</li>
<li><b>Aucune trame ne passe d'un VLAN à l'autre.</b> Même si un visiteur connaît l'adresse MAC du PC de la compta et lui envoie une trame directement, le switch ne la fera pas sortir par un port du VLAN 10. Pour lui, cette adresse n'existe tout simplement pas dans le VLAN 20.</li>
</ul>
<div class="analogy"><b>🏢 Des cloisons amovibles</b><br>Un grand open space qu'on divise en bureaux avec des cloisons : même bâtiment, même électricité, mais on ne s'entend plus d'un bureau à l'autre. Et on peut déplacer les cloisons sans refaire les murs : changer un port de VLAN, c'est une ligne de configuration, pas un déménagement de câble.</div>

<h3>Un VLAN = un sous-réseau IP</h3>
<p>Puisque chaque VLAN est un réseau local séparé, on lui donne en général son <b>propre sous-réseau IP</b>. C'est la règle à suivre presque toujours : un VLAN, un sous-réseau, un domaine de broadcast. Par exemple :</p>
<table class="cmp">
<tr><th>VLAN</th><th>Nom</th><th>Sous-réseau</th><th>Passerelle</th></tr>
<tr><td>10</td><td>Compta</td><td><code>192.168.10.0/24</code></td><td><code>192.168.10.1</code></td></tr>
<tr><td>20</td><td>Visiteurs</td><td><code>192.168.20.0/24</code></td><td><code>192.168.20.1</code></td></tr>
</table>
<p>Faire correspondre le numéro de VLAN et le troisième octet de l'adresse, comme ici, n'est pas obligatoire, mais c'est une habitude très pratique : en voyant <code>192.168.20.37</code>, on sait tout de suite qu'il s'agit d'un visiteur.</p>

<h3>Les ports d'accès</h3>
<p>Un port relié à un appareil final (PC, imprimante, téléphone) est configuré en <b>port d'accès</b> (access port). Il appartient à <b>un seul VLAN</b>. Les trames y circulent normalement, sans aucune information de VLAN : le PC ne sait même pas que les VLAN existent. C'est le switch qui sait que « tout ce qui arrive par le port 3 appartient au VLAN 10 », et qui ne fera ressortir par ce port que des trames du VLAN 10.</p>
<p>Pour te donner une idée, voici à quoi ressemble cette configuration sur un switch Cisco (les autres marques ont des commandes différentes mais la même logique) :</p>
<table class="cmp">
<tr><th>Commande</th><th>Ce qu'elle fait</th></tr>
<tr><td><code>vlan 10</code> puis <code>name Compta</code></td><td>crée le VLAN 10 et lui donne un nom</td></tr>
<tr><td><code>interface fa0/3</code></td><td>sélectionne le port 3</td></tr>
<tr><td><code>switchport mode access</code></td><td>en fait un port d'accès</td></tr>
<tr><td><code>switchport access vlan 10</code></td><td>le place dans le VLAN 10</td></tr>
</table>
<p>Par défaut, sur la plupart des switchs, <b>tous les ports sont dans le VLAN 1</b>. C'est pour ça qu'un switch neuf, sorti du carton, se comporte comme un seul grand réseau : tout le monde est dans le même VLAN.</p>

<h3>Suivons une trame</h3>
<ol class="steps">
<li>Compta-1 (<code>192.168.10.11</code>) veut joindre Compta-2 (<code>192.168.10.12</code>). Il ne connaît pas son adresse MAC : il envoie une requête ARP en broadcast.</li>
<li>Le switch la reçoit sur un port du VLAN 10. Il note la MAC de Compta-1 dans sa table, <b>pour le VLAN 10</b>.</li>
<li>Il recopie le broadcast sur les autres ports du VLAN 10 seulement. Les visiteurs ne le voient pas.</li>
<li>Compta-2 répond. La suite est identique à ce que tu connais déjà, mais tout se passe à l'intérieur du VLAN 10.</li>
</ol>
<div class="warn"><b>Piège classique</b><br>Changer le VLAN d'un port sans changer l'adresse IP du PC qui y est branché : le PC se retrouve dans un VLAN dont il n'a pas le bon sous-réseau, et plus rien ne marche (pas de réponse ARP de la passerelle, pas de DHCP adapté). VLAN et adressage IP vont toujours ensemble.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un VLAN découpe un switch en plusieurs réseaux locaux indépendants : broadcasts, table MAC et trafic restent dans leur VLAN.</li>
<li>Un VLAN = un sous-réseau IP = un domaine de broadcast.</li>
<li>Un port d'accès appartient à un seul VLAN, et l'appareil branché n'en sait rien. Par défaut, tout est dans le VLAN 1.</li></ul></div>` },
    {
      id: 'trunk', title: 'Les trunks et l\'étiquette 802.1Q', html: () => `
<p>Un VLAN sur un seul switch, c'est bien. Mais notre comptabilité est répartie sur deux étages, chacun avec son switch. Comment faire pour que Compta-1, au 1er, et Compta-3, au 2e, soient dans le même VLAN ?</p>
<p>Première idée : relier les deux switchs par un câble branché sur un port du VLAN 10, et par un autre câble pour le VLAN 20. Ça marche, mais avec 8 VLAN, il faut 8 câbles entre chaque paire de switchs, et 8 ports gaspillés de chaque côté. On fait autrement : un seul câble, qui transporte <b>tous les VLAN</b> à la fois. C'est un lien <b>trunk</b>.</p>

<h3>Le problème à résoudre</h3>
<p>Si les trames de tous les VLAN passent par le même câble, le switch d'en face doit pouvoir savoir à quel VLAN appartient chacune d'elles. Une trame Ethernet normale ne contient aucune information de ce genre. Solution : sur un trunk, on ajoute dans chaque trame une petite <b>étiquette</b> (tag) qui porte le numéro de VLAN. La norme qui définit cette étiquette s'appelle <b>IEEE 802.1Q</b> (on dit souvent « dot1Q »).</p>
${diagTrunk({ sw1: 'Switch étage 1', sw2: 'Switch étage 2', s1: 'trame normale', s3: 'étiquette retirée', trunk: 'Lien trunk : tous les VLAN', caption: 'A parle à C : l\'étiquette n\'existe que sur le trunk. Les PC ne la voient jamais.' })}
<ol class="steps">
<li>A (VLAN 10) envoie une trame normale, sans étiquette, sur son port d'accès.</li>
<li>Le switch de l'étage 1 doit la faire passer par le trunk. Il <b>ajoute l'étiquette 10</b> avant de l'envoyer.</li>
<li>Le switch de l'étage 2 lit l'étiquette : VLAN 10. Il la <b>retire</b> et remet la trame, redevenue normale, uniquement sur les ports du VLAN 10, donc à C. D, dans le VLAN 20, ne la voit jamais.</li>
</ol>

<h3>Ce que contient l'étiquette 802.1Q</h3>
<p>L'étiquette fait <b>4 octets</b>. Elle s'insère dans la trame juste après l'adresse MAC source, avant le champ Type.</p>
${diagTag({ data: 'Données', bytes: 'o', frame: 'Trame Ethernet étiquetée (tailles en octets)', vid: 'VID : numéro de VLAN', vidD: '12 bits → VLAN 1 à 4094', caption: 'La trame grossit de 4 octets, et le FCS est recalculé.' })}
<ul>
<li><b>TPID</b> (16 bits) : toujours la valeur <code>0x8100</code>. Elle est placée exactement là où se trouve d'habitude le champ Type. En la lisant, le switch sait : « attention, ceci est une trame étiquetée, le vrai Type arrive 4 octets plus loin ».</li>
<li><b>PCP</b> (3 bits) : une priorité de 0 à 7, utilisée pour la qualité de service (par exemple pour faire passer la voix sur IP avant un téléchargement).</li>
<li><b>DEI</b> (1 bit) : indique si la trame peut être jetée en priorité en cas d'encombrement.</li>
<li><b>VID</b> (12 bits) : le <b>numéro de VLAN</b>. C'est le champ qui nous intéresse.</li>
</ul>
<p><b>Combien de VLAN possibles ?</b> Faisons le calcul : 12 bits donnent 2¹² = <b>4096</b> valeurs, de 0 à 4095. Les deux extrêmes sont réservés (0 signifie « pas de VLAN, juste une priorité », 4095 est réservé par la norme). Il reste donc les VLAN <b>1 à 4094</b>. Largement assez pour une entreprise.</p>
<p>Comme on ajoute 4 octets, la trame grossit : sa taille maximale passe de 1518 à 1522 octets. Et comme le contenu a changé, le switch doit recalculer le <b>FCS</b>, le code de contrôle en fin de trame.</p>

<h3>Le VLAN natif, en bref</h3>
<p>Sur un trunk, il existe une exception : <b>un</b> VLAN dont les trames circulent <b>sans étiquette</b>. C'est le <b>VLAN natif</b> (par défaut, le VLAN 1). Toute trame reçue sans étiquette sur un trunk est considérée comme appartenant au VLAN natif. Cela servait à l'origine à garder la compatibilité avec des équipements qui ne comprenaient pas les étiquettes.</p>
<p>Deux règles à retenir : le VLAN natif doit être <b>le même aux deux bouts</b> du trunk (sinon, les trames non étiquetées changent de VLAN en traversant le lien, et deux réseaux censés être séparés se retrouvent mélangés), et pour des raisons de sécurité on le remplace en général par un VLAN <b>inutilisé</b>. On verra pourquoi dans la dernière leçon.</p>

<h3>Configurer un trunk</h3>
<table class="cmp">
<tr><th>Commande (Cisco)</th><th>Ce qu'elle fait</th></tr>
<tr><td><code>interface gi0/1</code></td><td>sélectionne le port qui relie les deux switchs</td></tr>
<tr><td><code>switchport mode trunk</code></td><td>en fait un trunk 802.1Q (sur certains modèles qui connaissent aussi l'ancien ISL, il faut d'abord taper <code>switchport trunk encapsulation dot1q</code>)</td></tr>
<tr><td><code>switchport trunk native vlan 999</code></td><td>change le VLAN natif</td></tr>
<tr><td><code>switchport trunk allowed vlan 10,20,30</code></td><td>limite les VLAN autorisés à passer</td></tr>
</table>
<p>Un trunk ne relie pas forcément deux switchs. On en utilise aussi vers un routeur (leçon suivante), vers un serveur qui doit être présent dans plusieurs VLAN, ou vers un <b>point d'accès Wi‑Fi</b> : un même point d'accès peut diffuser le SSID « Personnel », associé au VLAN 10, et le SSID « Invités », associé au VLAN 40. Il étiquette chaque trame selon le SSID par lequel elle est arrivée.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un trunk transporte plusieurs VLAN sur un seul câble. Chaque trame y porte une étiquette 802.1Q de 4 octets.</li>
<li>Le numéro de VLAN (VID) est sur 12 bits : VLAN 1 à 4094.</li>
<li>L'étiquette est ajoutée en entrant sur le trunk et retirée en sortant : les PC ne la voient jamais.</li>
<li>Le VLAN natif circule sans étiquette sur le trunk ; il doit être identique aux deux bouts.</li></ul></div>` },
    {
      id: 'intervlan', title: 'Le routage entre VLAN', html: () => `
<p>Les VLAN séparent les groupes, c'est leur rôle. Mais la compta doit quand même pouvoir imprimer sur l'imprimante partagée, ou joindre le serveur de fichiers, qui est dans un autre VLAN. Comment faire communiquer deux VLAN, <b>quand on le décide</b> ?</p>
<p>Tu connais déjà la réponse, depuis le chapitre 1 : deux VLAN sont deux réseaux IP différents, et pour passer d'un réseau à un autre, il faut un <b>routeur</b>. Le PC voit que la destination n'est pas dans son réseau, il envoie le paquet à sa <b>passerelle</b>, et c'est elle qui le fait passer de l'autre côté. Il n'y a rien de nouveau dans le principe. La seule question est : où mettre ce routeur, et comment le relier aux VLAN ?</p>

<h3>Première solution : une interface de routeur par VLAN</h3>
<p>On peut relier le routeur au switch avec un câble par VLAN, chacun branché sur un port d'accès du bon VLAN. C'est simple à comprendre, mais on retombe dans le problème des câbles : 10 VLAN, 10 câbles, et un routeur avec 10 interfaces. On ne le fait que pour 2 ou 3 VLAN.</p>

<h3>Deuxième solution : le router-on-a-stick</h3>
<p>Puisqu'un trunk transporte tous les VLAN sur un seul câble, pourquoi ne pas relier le routeur au switch par un trunk ? C'est le <b>router-on-a-stick</b> (« routeur sur un bâton », à cause du schéma : un routeur posé au bout d'un seul câble).</p>
${diagRoas({ router: 'Routeur', sw: 'Switch', sub: 'deux sous-interfaces, un seul port physique' })}
<p>L'interface physique du routeur est découpée en <b>sous-interfaces</b>, une par VLAN. Chacune se comporte comme une interface à part entière, avec sa propre adresse IP : celle de la passerelle du VLAN.</p>
<table class="cmp">
<tr><th>Commande (Cisco)</th><th>Ce qu'elle fait</th></tr>
<tr><td><code>interface g0/0.10</code></td><td>crée la sous-interface numéro 10 sur le port G0/0</td></tr>
<tr><td><code>encapsulation dot1Q 10</code></td><td>l'associe au VLAN 10 : elle reçoit les trames étiquetées 10 et étiquette 10 ce qu'elle envoie</td></tr>
<tr><td><code>ip address 192.168.10.1 255.255.255.0</code></td><td>lui donne l'adresse de passerelle du VLAN 10</td></tr>
<tr><td><code>interface g0/0.20</code> …</td><td>même chose pour le VLAN 20, avec <code>192.168.20.1</code></td></tr>
</table>
<p class="small">Le numéro après le point (.10) est libre ; c'est la commande encapsulation qui fixe vraiment le VLAN. On prend le même numéro pour s'y retrouver.</p>
<p><b>Suivons un ping</b> de PC1 (<code>192.168.10.11</code>, VLAN 10) vers PC2 (<code>192.168.20.12</code>, VLAN 20) :</p>
<ol class="steps">
<li>PC1 compare : <code>192.168.20.12</code> n'est pas dans son réseau <code>192.168.10.0/24</code>. Il doit passer par sa passerelle <code>192.168.10.1</code>. Il fait un ARP pour trouver la MAC de la passerelle, dans le VLAN 10.</li>
<li>Il envoie le paquet dans une trame adressée à la MAC du routeur. Le switch la fait monter sur le trunk avec l'<b>étiquette 10</b>.</li>
<li>Le routeur la reçoit sur <code>g0/0.10</code>. Il consulte sa table de routage : <code>192.168.20.0/24</code> est directement connecté via <code>g0/0.20</code>.</li>
<li>Il fait (si besoin) un ARP dans le VLAN 20 pour trouver la MAC de PC2, puis renvoie la trame sur le même câble, avec l'<b>étiquette 20</b>.</li>
<li>Le switch retire l'étiquette et délivre la trame à PC2. La réponse fait le chemin inverse.</li>
</ol>
<p>Le paquet a donc traversé le même câble <b>deux fois</b> : une fois en montant, une fois en redescendant. C'est la limite du router-on-a-stick : tout le trafic entre VLAN se partage un seul lien, et passe par le processeur du routeur. Parfait pour une petite structure, insuffisant quand le trafic entre VLAN est important.</p>

<h3>Troisième solution : le switch de niveau 3</h3>
<p>Un <b>switch de niveau 3</b> (ou switch multicouche) est un switch qui sait aussi router. On lui crée une interface virtuelle par VLAN, appelée <b>SVI</b> (Switch Virtual Interface), qui porte l'adresse de passerelle du VLAN.</p>
${diagL3({ l3: 'Switch de niveau 3', inside: 'le routage se fait à l\'intérieur du switch' })}
<table class="cmp">
<tr><th>Commande (Cisco)</th><th>Ce qu'elle fait</th></tr>
<tr><td><code>ip routing</code></td><td>active la fonction de routage du switch</td></tr>
<tr><td><code>interface vlan 10</code></td><td>crée la SVI du VLAN 10</td></tr>
<tr><td><code>ip address 192.168.10.1 255.255.255.0</code></td><td>lui donne l'adresse de passerelle</td></tr>
</table>
<p>Le routage se fait directement dans le switch, par des circuits électroniques spécialisés, à la vitesse des ports. Plus de câble partagé, plus de détour. C'est la solution standard dans les réseaux d'entreprise de taille moyenne et grande. On garde quand même un routeur (ou un pare-feu) vers Internet.</p>
<table class="cmp">
<tr><th></th><th>Router-on-a-stick</th><th>Switch de niveau 3</th></tr>
<tr><td>Matériel</td><td>un routeur + un switch ordinaire</td><td>un switch plus cher</td></tr>
<tr><td>Performance</td><td class="ko">un seul lien partagé, routage par le processeur</td><td class="ok">routage matériel, à la vitesse des ports</td></tr>
<tr><td>Usage typique</td><td>petite entreprise, laboratoire</td><td>cœur de réseau d'entreprise</td></tr>
</table>

<h3>Un point de contrôle</h3>
<p>Le grand avantage de faire passer le trafic par un routeur, c'est qu'on peut y <b>filtrer</b>. Sur le routeur ou le switch de niveau 3, on ajoute des règles (des listes de contrôle d'accès, ou un vrai pare-feu) : « les visiteurs vont vers Internet, jamais vers la compta », « seule la compta joint le serveur de paie ». C'est là que la séparation en VLAN prend tout son sens.</p>
<div class="warn"><b>Et le DHCP ?</b><br>Une demande DHCP est un broadcast : elle ne sort pas de son VLAN. Si le serveur DHCP est dans un autre VLAN, il ne l'entend pas. Il faut alors configurer un <b>relais DHCP</b> sur la passerelle de chaque VLAN : elle récupère la demande et la transmet au serveur en unicast. Le simulateur ne gère pas le relais : son serveur DHCP doit être dans le même réseau que ses clients.</div>
<div class="tryit"><b>🧪 Dans le simulateur</b><br>Le simulateur ne gère pas les VLAN, mais tu peux reproduire exactement la logique du routage inter-VLAN : deux switchs (un par « VLAN »), un routeur avec une interface dans chaque réseau, des passerelles bien configurées sur les PC. Ajoute ensuite une règle de pare-feu sur le routeur pour bloquer un sens, et observe dans l'onglet Échanges que le paquet passe bien par la passerelle.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Passer d'un VLAN à un autre = changer de réseau IP = passer par une passerelle qui route.</li>
<li>Router-on-a-stick : un trunk vers le routeur, une sous-interface par VLAN (<code>encapsulation dot1Q</code> + adresse IP).</li>
<li>Switch de niveau 3 : une SVI par VLAN, routage matériel, la solution des réseaux d'entreprise.</li>
<li>Ce passage obligé est l'endroit idéal pour filtrer le trafic entre groupes.</li></ul></div>` },
    {
      id: 'design', title: 'Bonnes pratiques, exemple complet, quiz et récapitulatif', html: () => `
<p>Tu as maintenant toutes les pièces. Voyons comment on les assemble proprement dans une vraie entreprise, et quels réglages éviter.</p>

<h3>Un exemple complet</h3>
<p>Reprenons notre entreprise de 80 personnes, sur deux étages, avec une petite salle serveur. Voici un plan possible.</p>
${diagCompany({ router: 'Routeur / pare-feu', routerD: 'vers Internet', core: 'Switch de niveau 3', coreD: 'passerelle de tous les VLAN', f1: 'Étage 1', f2: 'Étage 2', srv: 'Serveurs', trunks: 'trunks 802.1Q' })}
<table class="cmp">
<tr><th>VLAN</th><th>Usage</th><th>Sous-réseau</th><th>Passerelle (SVI)</th></tr>
<tr><td>10</td><td>Direction</td><td><code>192.168.10.0/24</code></td><td><code>192.168.10.1</code></td></tr>
<tr><td>20</td><td>Comptabilité</td><td><code>192.168.20.0/24</code></td><td><code>192.168.20.1</code></td></tr>
<tr><td>30</td><td>Technique</td><td><code>192.168.30.0/24</code></td><td><code>192.168.30.1</code></td></tr>
<tr><td>40</td><td>Wi‑Fi invités</td><td><code>192.168.40.0/24</code></td><td><code>192.168.40.1</code></td></tr>
<tr><td>50</td><td>Serveurs</td><td><code>192.168.50.0/24</code></td><td><code>192.168.50.1</code></td></tr>
<tr><td>99</td><td>Administration des équipements</td><td><code>192.168.99.0/24</code></td><td><code>192.168.99.1</code></td></tr>
<tr><td>998</td><td>Parking (ports inutilisés)</td><td colspan="2">aucune adresse</td></tr>
<tr><td>999</td><td>VLAN natif des trunks</td><td colspan="2">aucune adresse, aucun appareil</td></tr>
</table>
<p>Comment lire ce plan :</p>
<ul>
<li>Les switchs d'étage ne portent que les VLAN dont ils ont besoin : l'étage 1 a la direction, la compta et des points d'accès Wi‑Fi (VLAN 40) ; l'étage 2, la technique et le Wi‑Fi.</li>
<li>Tous les switchs d'étage remontent par un <b>trunk</b> vers le switch de niveau 3 central, qui porte une SVI par VLAN et route entre eux.</li>
<li>Le switch central envoie le trafic destiné à Internet vers le routeur / pare-feu, par une route par défaut.</li>
<li>Les règles de filtrage traduisent la politique de l'entreprise : le VLAN 40 (invités) ne va que vers Internet ; seuls la direction et la compta joignent le serveur de paie du VLAN 50 ; seul le VLAN 99 peut se connecter à l'interface d'administration des switchs.</li>
<li>Le serveur DHCP est dans le VLAN 50, et la passerelle de chaque VLAN sert de relais DHCP.</li>
</ul>
<p><b>Exemple de raisonnement.</b> Un nouveau comptable s'installe au 2e étage, port 14. Que faut-il faire ? Simplement passer le port 14 du switch de l'étage 2 en accès dans le VLAN 20, et ajouter le VLAN 20 à la liste des VLAN autorisés sur le trunk de l'étage 2. Son PC obtient une adresse en <code>192.168.20.x</code> par DHCP, et il a exactement les mêmes droits que ses collègues du 1er. Aucun câble déplacé.</p>

<h3>Les bonnes pratiques</h3>
<ul>
<li><b>Un VLAN = un sous-réseau</b>, et une numérotation parlante (VLAN 20 ↔ <code>192.168.20.0/24</code>).</li>
<li><b>Ne laisse pas les utilisateurs dans le VLAN 1.</b> C'est le VLAN par défaut de tous les ports et de beaucoup de protocoles de gestion : tout ce qui n'a pas été configuré s'y retrouve.</li>
<li><b>Un VLAN dédié à l'administration</b> des équipements (ici le 99), auquel seuls les administrateurs ont accès.</li>
<li><b>Change le VLAN natif</b> pour un VLAN inutilisé (ici le 999), le même aux deux bouts de chaque trunk.</li>
<li><b>Désactive les ports inutilisés</b> et range-les dans un VLAN « parking » vide : quelqu'un qui branche un câble dans une prise libre n'obtient rien.</li>
<li><b>Configure les trunks explicitement</b> et désactive la négociation automatique du mode trunk (sur Cisco, le protocole DTP) sur les ports d'accès.</li>
<li><b>Limite les VLAN autorisés</b> sur chaque trunk à ceux qui sont vraiment nécessaires.</li>
</ul>

<h3>Pourquoi ces règles ? Le saut de VLAN</h3>
<p>Plusieurs de ces règles protègent contre une famille d'attaques appelée <b>saut de VLAN</b> (VLAN hopping), dont le but est d'atteindre un VLAN où l'on n'a pas le droit d'être.</p>
<ul>
<li><b>L'usurpation de switch.</b> Si un port d'accès accepte de négocier automatiquement un trunk, un attaquant peut faire croire à son portable qu'il est un switch, obtenir un trunk… et accéder à tous les VLAN. Parade : ports d'accès configurés en dur, négociation désactivée.</li>
<li><b>Le double étiquetage.</b> L'attaquant, placé dans le VLAN natif, envoie une trame avec <b>deux</b> étiquettes : la première porte le numéro du VLAN natif, la seconde celui de la victime. Le premier switch retire la première (normal : le VLAN natif circule sans étiquette sur le trunk) et transmet la trame… qui porte encore la seconde. Le switch suivant la lit et livre la trame dans le VLAN de la victime. L'attaque ne marche que dans un sens, mais elle suffit pour envoyer des paquets malveillants. Parade : un VLAN natif où personne n'est branché.</li>
</ul>
<div class="warn"><b>Les VLAN ne remplacent pas un pare-feu</b><br>Les VLAN séparent les réseaux, mais dès qu'on route entre eux, tout passe, sauf si on a ajouté des règles de filtrage. Un VLAN invités sans règle sur la passerelle peut joindre la compta comme avant.</div>

<h3>Récapitulatif du chapitre</h3>
<table class="cmp">
<tr><th>Notion</th><th>En une phrase</th></tr>
<tr><td>VLAN</td><td>un réseau local logique : un domaine de broadcast, un sous-réseau IP</td></tr>
<tr><td>Port d'accès</td><td>un seul VLAN, trames sans étiquette, l'appareil branché n'en sait rien</td></tr>
<tr><td>Trunk</td><td>plusieurs VLAN sur un câble, chaque trame étiquetée</td></tr>
<tr><td>802.1Q</td><td>étiquette de 4 octets, dont le VID sur 12 bits (VLAN 1 à 4094)</td></tr>
<tr><td>VLAN natif</td><td>circule sans étiquette sur le trunk ; à changer pour un VLAN inutilisé</td></tr>
<tr><td>Routage inter-VLAN</td><td>router-on-a-stick (sous-interfaces) ou switch de niveau 3 (SVI)</td></tr>
</table>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les VLAN découpent logiquement un réseau sans changer le câblage : moins de broadcasts, plus de sécurité, une organisation souple.</li>
<li>Passer d'un VLAN à l'autre exige un routage, et c'est là qu'on filtre.</li>
<li>Bonnes pratiques : pas d'utilisateurs dans le VLAN 1, VLAN natif inutilisé, ports libres désactivés, trunks configurés en dur.</li></ul></div>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'The problem: one big flat network', html: () => `
<p class="lead">Picture a small company of 80 people. At first, someone plugged all the computers into switches linked together, with a single IP network, say <code>192.168.1.0/24</code>. It works. Everyone can see everyone, everyone has the Internet. So what's the problem?</p>
<p>There are three, and they grow with the size of the network.</p>

<h3>1. A single broadcast domain</h3>
<p>Remember: when a switch receives a <b>broadcast</b> frame (destination address <code>FF:FF:FF:FF:FF:FF</code>), it copies it out of <b>all</b> its other ports. If several switches are linked, each does the same. Only a <b>router</b> stops a broadcast: it never passes it from one network to another. The set of machines reached by a broadcast is called a <b>broadcast domain</b>. In our company there is only one, and it contains everybody.</p>
${diagFlat({ names: ['Acct', 'Acct', 'Mgmt', 'Tech', 'Tech', 'Guest'], src: 'sender', title: 'A single network: one PC\'s ARP request reaches every machine', caption: 'Every machine must receive the frame, read it, and notice it isn\'t for them.' })}
<p>And broadcasts are frequent: every ARP request (“who has 192.168.1.42?”), every DHCP request, and many service announcements send them. Every machine in the domain has to receive the frame, examine it and drop it if it isn't concerned. With 10 machines, that's negligible. With 500, it starts to create constant noise on every cable, and an incident (a network card going haywire, a loop, more on that in the next chapter) hits absolutely everyone at once.</p>

<h3>2. Security</h3>
<p>In a flat network, a visitor's laptop is in the same network as the payroll server. It can reach it directly, without going through any checkpoint: traffic goes from switch to switch without ever crossing a router, so without ever going through a firewall. It also receives every broadcast, which gives it a nice list of the machines present. And some attacks, like ARP spoofing (pretending to be the gateway by answering in its place), only work between machines on the same local network.</p>

<h3>3. Organisation</h3>
<p>We'd like to apply rules per group: “accounting can reach the payroll server, technicians can't”, “guests only get the Internet”. For that, each group needs its own IP network, so traffic between them can be filtered. But people aren't arranged by floor according to their department: one accountant works on the 1st floor, another on the 2nd, and the meeting room hosts everyone.</p>

<h3>The “old-school” solution</h3>
<p>Before VLANs, the answer was physical: one switch per group, and a router between groups. That's exactly what you know how to do in the simulator: two networks, two switches, a router in the middle. It works perfectly, but:</p>
<ul>
<li>you have to buy a switch per group and per floor, even if there are only three people from that group on that floor;</li>
<li>you have to run one cable per group between floors;</li>
<li>when someone changes department, someone has to go to the wiring closet and move their cable from one switch to another.</li>
</ul>
<p>What we want is to keep the same hardware and the same cabling, but <b>logically split</b> the network into several broadcast domains. That's exactly what VLANs do, and it's the subject of this chapter.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A switch spreads broadcasts everywhere; only a router stops them. A broadcast domain = everything a broadcast reaches.</li>
<li>A big flat network has three problems: too many broadcasts, no security separation, no way to filter per group.</li>
<li>Separating physically (one switch per group + a router) works, but is expensive and inflexible.</li></ul></div>` },
    {
      id: 'vlan', title: 'The VLAN: several networks on one switch', html: () => `
<p>A <b>VLAN</b> (Virtual LAN) is a group of switch ports that together form a separate local network. You configure the switch by telling it, for example: “ports 1 to 12 are in VLAN 10, ports 13 to 24 in VLAN 20”. From then on it behaves like <b>two separate switches</b> sharing the same box.</p>
${diagVlan({ sw: 'Switch', c1: 'Acct-1', c2: 'Acct-2', g1: 'Guest-1', g2: 'Guest-2', compta: 'Accounting', guests: 'Guests', one: 'One physical switch, two networks completely unaware of each other' })}
<p>In practice, what changes in the way the switch works?</p>
<ul>
<li><b>Broadcasts stay in their VLAN.</b> A broadcast received on a VLAN 10 port is only copied to the other VLAN 10 ports. Each VLAN is a distinct broadcast domain.</li>
<li><b>The MAC table is separated per VLAN.</b> The switch learns “this MAC address, on this port, in this VLAN”. When a frame arrives from VLAN 20, it only looks up the destination among VLAN 20 addresses.</li>
<li><b>No frame goes from one VLAN to another.</b> Even if a guest knows the MAC address of the accounting PC and sends it a frame directly, the switch won't send it out of a VLAN 10 port. As far as it's concerned, that address simply doesn't exist in VLAN 20.</li>
</ul>
<div class="analogy"><b>🏢 Movable partitions</b><br>A big open-plan office split into rooms with partitions: same building, same power, but you no longer hear one room from the next. And the partitions can be moved without rebuilding walls: moving a port to another VLAN is one line of configuration, not a cable move.</div>

<h3>One VLAN = one IP subnet</h3>
<p>Since each VLAN is a separate local network, it's usually given its <b>own IP subnet</b>. That's the rule to follow almost every time: one VLAN, one subnet, one broadcast domain. For example:</p>
<table class="cmp">
<tr><th>VLAN</th><th>Name</th><th>Subnet</th><th>Gateway</th></tr>
<tr><td>10</td><td>Accounting</td><td><code>192.168.10.0/24</code></td><td><code>192.168.10.1</code></td></tr>
<tr><td>20</td><td>Guests</td><td><code>192.168.20.0/24</code></td><td><code>192.168.20.1</code></td></tr>
</table>
<p>Matching the VLAN number with the third byte of the address, as here, isn't mandatory, but it's a very handy habit: when you see <code>192.168.20.37</code>, you immediately know it's a guest.</p>

<h3>Access ports</h3>
<p>A port connected to an end device (PC, printer, phone) is configured as an <b>access port</b>. It belongs to <b>a single VLAN</b>. Frames travel through it normally, with no VLAN information at all: the PC doesn't even know VLANs exist. It's the switch that knows “everything arriving on port 3 belongs to VLAN 10”, and that will only send VLAN 10 frames out of that port.</p>
<p>To give you an idea, here's what this configuration looks like on a Cisco switch (other brands have different commands but the same logic):</p>
<table class="cmp">
<tr><th>Command</th><th>What it does</th></tr>
<tr><td><code>vlan 10</code> then <code>name Accounting</code></td><td>creates VLAN 10 and names it</td></tr>
<tr><td><code>interface fa0/3</code></td><td>selects port 3</td></tr>
<tr><td><code>switchport mode access</code></td><td>makes it an access port</td></tr>
<tr><td><code>switchport access vlan 10</code></td><td>puts it in VLAN 10</td></tr>
</table>
<p>By default, on most switches, <b>all ports are in VLAN 1</b>. That's why a brand-new switch, straight out of the box, behaves like one big network: everyone is in the same VLAN.</p>

<h3>Let's follow a frame</h3>
<ol class="steps">
<li>Acct-1 (<code>192.168.10.11</code>) wants to reach Acct-2 (<code>192.168.10.12</code>). It doesn't know its MAC address: it sends a broadcast ARP request.</li>
<li>The switch receives it on a VLAN 10 port. It records Acct-1's MAC in its table, <b>for VLAN 10</b>.</li>
<li>It copies the broadcast out of the other VLAN 10 ports only. The guests never see it.</li>
<li>Acct-2 replies. The rest is identical to what you already know, but it all happens inside VLAN 10.</li>
</ol>
<div class="warn"><b>Classic trap</b><br>Changing a port's VLAN without changing the IP address of the PC plugged into it: the PC ends up in a VLAN whose subnet it doesn't have, and nothing works any more (no ARP reply from the gateway, no suitable DHCP). VLANs and IP addressing always go together.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>A VLAN splits a switch into several independent local networks: broadcasts, MAC table and traffic stay within their VLAN.</li>
<li>One VLAN = one IP subnet = one broadcast domain.</li>
<li>An access port belongs to a single VLAN, and the connected device knows nothing about it. By default, everything is in VLAN 1.</li></ul></div>` },
    {
      id: 'trunk', title: 'Trunks and the 802.1Q tag', html: () => `
<p>A VLAN on a single switch is fine. But our accounting team is spread over two floors, each with its own switch. How do we get Acct-1, on the 1st floor, and Acct-3, on the 2nd, into the same VLAN?</p>
<p>First idea: link the two switches with one cable plugged into a VLAN 10 port, and another cable for VLAN 20. That works, but with 8 VLANs you need 8 cables between each pair of switches, and 8 wasted ports on each side. We do it differently: a single cable that carries <b>all the VLANs</b> at once. That's a <b>trunk</b> link.</p>

<h3>The problem to solve</h3>
<p>If frames from every VLAN go over the same cable, the switch at the other end must be able to tell which VLAN each one belongs to. A normal Ethernet frame contains no such information. The solution: on a trunk, a small <b>tag</b> carrying the VLAN number is added to each frame. The standard that defines this tag is called <b>IEEE 802.1Q</b> (often “dot1Q”).</p>
${diagTrunk({ sw1: 'Floor 1 switch', sw2: 'Floor 2 switch', s1: 'normal frame', s3: 'tag removed', trunk: 'Trunk link: all VLANs', caption: 'A talks to C: the tag only exists on the trunk. The PCs never see it.' })}
<ol class="steps">
<li>A (VLAN 10) sends a normal, untagged frame on its access port.</li>
<li>The floor 1 switch has to send it over the trunk. It <b>adds tag 10</b> before sending it.</li>
<li>The floor 2 switch reads the tag: VLAN 10. It <b>removes</b> it and delivers the frame, normal again, only on VLAN 10 ports, so to C. D, in VLAN 20, never sees it.</li>
</ol>

<h3>What the 802.1Q tag contains</h3>
<p>The tag is <b>4 bytes</b> long. It's inserted into the frame right after the source MAC address, before the Type field.</p>
${diagTag({ data: 'Data', bytes: 'B', frame: 'Tagged Ethernet frame (sizes in bytes)', vid: 'VID: VLAN number', vidD: '12 bits → VLAN 1 to 4094', caption: 'The frame grows by 4 bytes, and the FCS is recomputed.' })}
<ul>
<li><b>TPID</b> (16 bits): always the value <code>0x8100</code>. It sits exactly where the Type field normally is. Reading it, the switch knows: “careful, this is a tagged frame, the real Type comes 4 bytes later”.</li>
<li><b>PCP</b> (3 bits): a priority from 0 to 7, used for quality of service (for example to let voice over IP go ahead of a download).</li>
<li><b>DEI</b> (1 bit): says whether the frame may be dropped first when there's congestion.</li>
<li><b>VID</b> (12 bits): the <b>VLAN number</b>. That's the field we care about.</li>
</ul>
<p><b>How many VLANs are possible?</b> Let's work it out: 12 bits give 2¹² = <b>4096</b> values, from 0 to 4095. The two extremes are reserved (0 means “no VLAN, just a priority”, 4095 is reserved by the standard). That leaves VLANs <b>1 to 4094</b>. Plenty for a company.</p>
<p>Since 4 bytes are added, the frame gets bigger: its maximum size goes from 1518 to 1522 bytes. And since the content has changed, the switch has to recompute the <b>FCS</b>, the check code at the end of the frame.</p>

<h3>The native VLAN, briefly</h3>
<p>On a trunk there's one exception: <b>one</b> VLAN whose frames travel <b>untagged</b>. That's the <b>native VLAN</b> (VLAN 1 by default). Any frame received without a tag on a trunk is considered to belong to the native VLAN. Originally this was for compatibility with equipment that didn't understand tags.</p>
<p>Two rules to remember: the native VLAN must be <b>the same at both ends</b> of the trunk (otherwise untagged frames change VLAN as they cross the link, and two networks that should be separate get mixed), and for security reasons it's usually replaced with an <b>unused</b> VLAN. We'll see why in the last lesson.</p>

<h3>Configuring a trunk</h3>
<table class="cmp">
<tr><th>Command (Cisco)</th><th>What it does</th></tr>
<tr><td><code>interface gi0/1</code></td><td>selects the port linking the two switches</td></tr>
<tr><td><code>switchport mode trunk</code></td><td>makes it an 802.1Q trunk (on some models that also support the old ISL, you must first enter <code>switchport trunk encapsulation dot1q</code>)</td></tr>
<tr><td><code>switchport trunk native vlan 999</code></td><td>changes the native VLAN</td></tr>
<tr><td><code>switchport trunk allowed vlan 10,20,30</code></td><td>limits which VLANs may cross</td></tr>
</table>
<p>A trunk doesn't necessarily link two switches. It's also used towards a router (next lesson), towards a server that must be present in several VLANs, or towards a <b>Wi‑Fi access point</b>: a single access point can broadcast the SSID “Staff”, tied to VLAN 10, and the SSID “Guests”, tied to VLAN 40. It tags each frame according to the SSID it arrived through.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A trunk carries several VLANs over a single cable. Each frame on it carries a 4-byte 802.1Q tag.</li>
<li>The VLAN number (VID) is 12 bits: VLAN 1 to 4094.</li>
<li>The tag is added when entering the trunk and removed when leaving: PCs never see it.</li>
<li>The native VLAN travels untagged on the trunk; it must be identical at both ends.</li></ul></div>` },
    {
      id: 'intervlan', title: 'Routing between VLANs', html: () => `
<p>VLANs separate groups, that's their job. But accounting still needs to print on the shared printer, or reach the file server, which is in another VLAN. How do you let two VLANs talk, <b>when you decide to</b>?</p>
<p>You already know the answer, since chapter 1: two VLANs are two different IP networks, and to go from one network to another you need a <b>router</b>. The PC sees that the destination isn't in its network, it sends the packet to its <b>gateway</b>, and the gateway passes it to the other side. Nothing new in principle. The only question is: where do you put that router, and how do you connect it to the VLANs?</p>

<h3>First solution: one router interface per VLAN</h3>
<p>You can link the router to the switch with one cable per VLAN, each plugged into an access port in the right VLAN. It's simple to understand, but we're back to the cable problem: 10 VLANs, 10 cables, and a router with 10 interfaces. It's only done for 2 or 3 VLANs.</p>

<h3>Second solution: router-on-a-stick</h3>
<p>Since a trunk carries every VLAN over a single cable, why not link the router to the switch with a trunk? That's <b>router-on-a-stick</b> (named after the diagram: a router perched at the end of a single cable).</p>
${diagRoas({ router: 'Router', sw: 'Switch', sub: 'two sub-interfaces, one physical port' })}
<p>The router's physical interface is split into <b>sub-interfaces</b>, one per VLAN. Each behaves like a full interface, with its own IP address: the VLAN's gateway address.</p>
<table class="cmp">
<tr><th>Command (Cisco)</th><th>What it does</th></tr>
<tr><td><code>interface g0/0.10</code></td><td>creates sub-interface number 10 on port G0/0</td></tr>
<tr><td><code>encapsulation dot1Q 10</code></td><td>ties it to VLAN 10: it receives frames tagged 10 and tags 10 what it sends</td></tr>
<tr><td><code>ip address 192.168.10.1 255.255.255.0</code></td><td>gives it VLAN 10's gateway address</td></tr>
<tr><td><code>interface g0/0.20</code> …</td><td>same for VLAN 20, with <code>192.168.20.1</code></td></tr>
</table>
<p class="small">The number after the dot (.10) is free; it's the encapsulation command that actually sets the VLAN. The same number is used to keep things readable.</p>
<p><b>Let's follow a ping</b> from PC1 (<code>192.168.10.11</code>, VLAN 10) to PC2 (<code>192.168.20.12</code>, VLAN 20):</p>
<ol class="steps">
<li>PC1 compares: <code>192.168.20.12</code> isn't in its network <code>192.168.10.0/24</code>. It must go through its gateway <code>192.168.10.1</code>. It does an ARP to find the gateway's MAC, in VLAN 10.</li>
<li>It sends the packet in a frame addressed to the router's MAC. The switch sends it up the trunk with <b>tag 10</b>.</li>
<li>The router receives it on <code>g0/0.10</code>. It checks its routing table: <code>192.168.20.0/24</code> is directly connected via <code>g0/0.20</code>.</li>
<li>It does (if needed) an ARP in VLAN 20 to find PC2's MAC, then sends the frame back down the same cable, with <b>tag 20</b>.</li>
<li>The switch removes the tag and delivers the frame to PC2. The reply takes the reverse path.</li>
</ol>
<p>So the packet crossed the same cable <b>twice</b>: once going up, once coming down. That's router-on-a-stick's limit: all inter-VLAN traffic shares a single link and goes through the router's processor. Perfect for a small organisation, not enough when there's heavy traffic between VLANs.</p>

<h3>Third solution: the layer 3 switch</h3>
<p>A <b>layer 3 switch</b> (or multilayer switch) is a switch that can also route. You create one virtual interface per VLAN on it, called an <b>SVI</b> (Switch Virtual Interface), which holds the VLAN's gateway address.</p>
${diagL3({ l3: 'Layer 3 switch', inside: 'routing happens inside the switch' })}
<table class="cmp">
<tr><th>Command (Cisco)</th><th>What it does</th></tr>
<tr><td><code>ip routing</code></td><td>turns on the switch's routing function</td></tr>
<tr><td><code>interface vlan 10</code></td><td>creates VLAN 10's SVI</td></tr>
<tr><td><code>ip address 192.168.10.1 255.255.255.0</code></td><td>gives it the gateway address</td></tr>
</table>
<p>Routing happens directly inside the switch, in specialised electronic circuits, at port speed. No more shared cable, no more detour. It's the standard solution in medium and large company networks. A router (or firewall) is still kept towards the Internet.</p>
<table class="cmp">
<tr><th></th><th>Router-on-a-stick</th><th>Layer 3 switch</th></tr>
<tr><td>Hardware</td><td>a router + an ordinary switch</td><td>a pricier switch</td></tr>
<tr><td>Performance</td><td class="ko">a single shared link, routing by the processor</td><td class="ok">hardware routing, at port speed</td></tr>
<tr><td>Typical use</td><td>small company, lab</td><td>core of a company network</td></tr>
</table>

<h3>A checkpoint</h3>
<p>The big advantage of sending traffic through a router is that you can <b>filter</b> it there. On the router or layer 3 switch, you add rules (access control lists, or a real firewall): “guests go to the Internet, never to accounting”, “only accounting reaches the payroll server”. That's where splitting into VLANs really pays off.</p>
<div class="warn"><b>What about DHCP?</b><br>A DHCP request is a broadcast: it doesn't leave its VLAN. If the DHCP server is in another VLAN, it doesn't hear it. You then configure a <b>DHCP relay</b> on each VLAN's gateway: it picks up the request and forwards it to the server as unicast. The simulator doesn't support relaying: its DHCP server must be in the same network as its clients.</div>
<div class="tryit"><b>🧪 In the simulator</b><br>The simulator doesn't support VLANs, but you can reproduce the inter-VLAN routing logic exactly: two switches (one per “VLAN”), a router with an interface in each network, gateways correctly set on the PCs. Then add a firewall rule on the router to block one direction, and check in the Exchanges tab that the packet really goes through the gateway.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Going from one VLAN to another = changing IP network = going through a gateway that routes.</li>
<li>Router-on-a-stick: a trunk to the router, one sub-interface per VLAN (<code>encapsulation dot1Q</code> + IP address).</li>
<li>Layer 3 switch: one SVI per VLAN, hardware routing, the solution for company networks.</li>
<li>This mandatory crossing point is the ideal place to filter traffic between groups.</li></ul></div>` },
    {
      id: 'design', title: 'Best practices, full example, quiz and recap', html: () => `
<p>You now have all the pieces. Let's see how they're assembled cleanly in a real company, and which settings to avoid.</p>

<h3>A complete example</h3>
<p>Back to our 80-person company, on two floors, with a small server room. Here's one possible plan.</p>
${diagCompany({ router: 'Router / firewall', routerD: 'to the Internet', core: 'Layer 3 switch', coreD: 'gateway for every VLAN', f1: 'Floor 1', f2: 'Floor 2', srv: 'Servers', trunks: '802.1Q trunks' })}
<table class="cmp">
<tr><th>VLAN</th><th>Use</th><th>Subnet</th><th>Gateway (SVI)</th></tr>
<tr><td>10</td><td>Management</td><td><code>192.168.10.0/24</code></td><td><code>192.168.10.1</code></td></tr>
<tr><td>20</td><td>Accounting</td><td><code>192.168.20.0/24</code></td><td><code>192.168.20.1</code></td></tr>
<tr><td>30</td><td>Technical</td><td><code>192.168.30.0/24</code></td><td><code>192.168.30.1</code></td></tr>
<tr><td>40</td><td>Guest Wi‑Fi</td><td><code>192.168.40.0/24</code></td><td><code>192.168.40.1</code></td></tr>
<tr><td>50</td><td>Servers</td><td><code>192.168.50.0/24</code></td><td><code>192.168.50.1</code></td></tr>
<tr><td>99</td><td>Device administration</td><td><code>192.168.99.0/24</code></td><td><code>192.168.99.1</code></td></tr>
<tr><td>998</td><td>Parking (unused ports)</td><td colspan="2">no address</td></tr>
<tr><td>999</td><td>Trunks' native VLAN</td><td colspan="2">no address, no devices</td></tr>
</table>
<p>How to read this plan:</p>
<ul>
<li>The floor switches only carry the VLANs they need: floor 1 has management, accounting and Wi‑Fi access points (VLAN 40); floor 2, technical and Wi‑Fi.</li>
<li>All floor switches connect up via a <b>trunk</b> to the central layer 3 switch, which has one SVI per VLAN and routes between them.</li>
<li>The central switch sends Internet-bound traffic to the router / firewall, via a default route.</li>
<li>The filtering rules express company policy: VLAN 40 (guests) only goes to the Internet; only management and accounting reach the payroll server in VLAN 50; only VLAN 99 can connect to the switches' administration interface.</li>
<li>The DHCP server is in VLAN 50, and each VLAN's gateway acts as a DHCP relay.</li>
</ul>
<p><b>Example of reasoning.</b> A new accountant sets up on the 2nd floor, port 14. What needs doing? Simply set port 14 on the floor 2 switch to access mode in VLAN 20, and add VLAN 20 to the list of allowed VLANs on the floor 2 trunk. Their PC gets a <code>192.168.20.x</code> address by DHCP, and has exactly the same rights as their colleagues on the 1st floor. No cable moved.</p>

<h3>Best practices</h3>
<ul>
<li><b>One VLAN = one subnet</b>, with meaningful numbering (VLAN 20 ↔ <code>192.168.20.0/24</code>).</li>
<li><b>Don't leave users in VLAN 1.</b> It's the default VLAN of every port and of many management protocols: anything not configured ends up there.</li>
<li><b>A dedicated VLAN for device administration</b> (here 99), which only administrators can reach.</li>
<li><b>Change the native VLAN</b> to an unused VLAN (here 999), the same at both ends of every trunk.</li>
<li><b>Disable unused ports</b> and put them in an empty “parking” VLAN: someone plugging a cable into a free socket gets nothing.</li>
<li><b>Configure trunks explicitly</b> and disable automatic trunk negotiation (on Cisco, the DTP protocol) on access ports.</li>
<li><b>Limit the allowed VLANs</b> on each trunk to those really needed.</li>
</ul>

<h3>Why these rules? VLAN hopping</h3>
<p>Several of these rules protect against a family of attacks called <b>VLAN hopping</b>, whose goal is to reach a VLAN you're not allowed to be in.</p>
<ul>
<li><b>Switch spoofing.</b> If an access port is willing to negotiate a trunk automatically, an attacker can make their laptop pretend to be a switch, get a trunk… and access every VLAN. Countermeasure: access ports configured statically, negotiation disabled.</li>
<li><b>Double tagging.</b> The attacker, sitting in the native VLAN, sends a frame with <b>two</b> tags: the first carries the native VLAN number, the second the victim's. The first switch removes the first tag (normal: the native VLAN travels untagged on the trunk) and forwards the frame… which still carries the second. The next switch reads it and delivers the frame into the victim's VLAN. The attack only works one way, but that's enough to send malicious packets. Countermeasure: a native VLAN where nobody is plugged in.</li>
</ul>
<div class="warn"><b>VLANs don't replace a firewall</b><br>VLANs separate networks, but as soon as you route between them, everything gets through unless you've added filtering rules. A guest VLAN with no rule on the gateway can reach accounting just as before.</div>

<h3>Chapter recap</h3>
<table class="cmp">
<tr><th>Concept</th><th>In one sentence</th></tr>
<tr><td>VLAN</td><td>a logical local network: one broadcast domain, one IP subnet</td></tr>
<tr><td>Access port</td><td>a single VLAN, untagged frames, the connected device knows nothing</td></tr>
<tr><td>Trunk</td><td>several VLANs on one cable, each frame tagged</td></tr>
<tr><td>802.1Q</td><td>a 4-byte tag, including the 12-bit VID (VLAN 1 to 4094)</td></tr>
<tr><td>Native VLAN</td><td>travels untagged on the trunk; change it to an unused VLAN</td></tr>
<tr><td>Inter-VLAN routing</td><td>router-on-a-stick (sub-interfaces) or layer 3 switch (SVIs)</td></tr>
</table>
<div class="keypoint"><b>Key points</b><ul>
<li>VLANs split a network logically without changing the cabling: fewer broadcasts, more security, flexible organisation.</li>
<li>Going from one VLAN to another requires routing, and that's where you filter.</li>
<li>Best practices: no users in VLAN 1, unused native VLAN, free ports disabled, trunks configured statically.</li></ul></div>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'vlan', icon: '🧩', part: 2,
  title: { fr: 'Les VLAN', en: 'VLANs' },
  summary: { fr: 'Découper un même réseau en plusieurs réseaux séparés, transporter les VLAN entre switchs avec 802.1Q, et les faire communiquer quand on le décide.', en: 'Splitting one network into several separate networks, carrying VLANs between switches with 802.1Q, and letting them talk only when you decide.' },
  lessons: LESSONS,
};
