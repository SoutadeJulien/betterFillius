// Chapitre 2 — Ethernet, adresse MAC et switch
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';

const diagMac = L => svg(680, 250, `
  ${box(60, 30, 260, 120, '#166534', '#14532d', 10)}
  ${box(80, 52, 60, 46, '#1f2937', null, 4)}${txt(110, 80, 'CHIP', { size: 10, fill: '#9ca3af', weight: 700 })}
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => box(78 + i * 22, 150, 14, 18, '#eab308', null, 2)).join('')}
  ${box(250, 60, 56, 50, '#d1d5db', '#6b7280', 4)}${box(262, 74, 32, 26, '#111827', null, 2)}
  ${box(150, 108, 92, 28, '#fff', '#d1d5db', 4)}${txt(196, 126, L.sticker, { size: 10, weight: 700, mono: true })}
  ${txt(190, 196, L.card, { weight: 700, size: 13 })}
  ${txt(190, 216, '02:4b:9d:04:cf:fc', { mono: true, size: 15, weight: 700, fill: C.teal })}
  ${box(380, 34, 270, 82, '#eff6ff', '#93c5fd', 12)}${txt(515, 60, L.ipT, { weight: 700, fill: C.blue })}${txt(515, 82, L.ipD1, { size: 11.5 })}${txt(515, 100, L.ipD2, { size: 11.5, fill: C.muted })}
  ${box(380, 132, 270, 82, '#f0fdfa', '#5eead4', 12)}${txt(515, 158, L.macT, { weight: 700, fill: C.teal })}${txt(515, 180, L.macD1, { size: 11.5 })}${txt(515, 198, L.macD2, { size: 11.5, fill: C.muted })}
`);

const diagFrame = L => svg(680, 230, `
  ${box(20, 20, 640, 190, '#f1f5f9', '#94a3b8', 14)}${txt(40, 44, L.frame, { anchor: 'start', weight: 700, fill: C.slate, size: 13 })}
  ${box(40, 58, 130, 56, '#fff', '#cbd5e1', 8)}${txt(105, 80, L.dstMac, { size: 11, fill: C.muted })}${txt(105, 100, 'ff:ff:…  / 02:aa:…', { mono: true, size: 10.5 })}
  ${box(40, 126, 130, 56, '#fff', '#cbd5e1', 8)}${txt(105, 148, L.srcMac, { size: 11, fill: C.muted })}${txt(105, 168, '02:4b:9d:…', { mono: true, size: 10.5 })}
  ${box(190, 52, 450, 140, '#dbeafe', '#60a5fa', 12)}${txt(206, 74, L.packet, { anchor: 'start', weight: 700, fill: C.blue })}
  ${box(206, 86, 120, 44, '#fff', '#bfdbfe', 6)}${txt(266, 104, L.srcIp, { size: 10.5, fill: C.muted })}${txt(266, 121, '192.168.1.10', { mono: true, size: 10.5 })}
  ${box(206, 138, 120, 44, '#fff', '#bfdbfe', 6)}${txt(266, 156, L.dstIp, { size: 10.5, fill: C.muted })}${txt(266, 173, '192.168.1.20', { mono: true, size: 10.5 })}
  ${box(342, 86, 282, 96, '#dcfce7', '#86efac', 10)}${txt(483, 128, L.data, { weight: 700, fill: C.green })}${txt(483, 150, L.dataEx, { size: 11, fill: '#166534' })}
`);

const swPanel = (ox, L, learned) => `
  ${cable(ox + 70, 70, ox + 165, 140)}${cable(ox + 165, 140, ox + 270, 70)}${cable(ox + 165, 140, ox + 270, 215)}
  ${dev('pc', ox + 70, 70, 'A')}${dev('switch', ox + 165, 140)}${dev('pc', ox + 270, 70, 'B')}${dev('pc', ox + 270, 215, 'C')}
  ${arrow(ox + 82, 98, ox + 145, 132, 'orange', { dash: false })}
  ${arrow(ox + 190, 128, ox + 250, 92, 'orange', { dash: false })}
  ${learned ? '' : arrow(ox + 190, 152, ox + 250, 196, 'orange', { dash: false })}
  ${learned ? txt(ox + 265, 165, '✋', { size: 18 }) : ''}
  ${txt(ox + 165, 22, learned ? L.after : L.before, { weight: 700, size: 12.5, fill: learned ? C.green : C.orange })}
`;
const diagSwitch = L => svg(680, 270, `${swPanel(0, L, false)}<line x1="340" y1="20" x2="340" y2="250" stroke="#e2e8f0" stroke-width="2"/>${swPanel(345, L, true)}`);


// Structure d'une adresse MAC : OUI + partie unique, et les deux bits du premier octet
const diagMacStruct = L => {
  const hex = ['02', '4b', '9d', '04', 'cf', 'fc'];
  let cells = '';
  hex.forEach((v, i) => {
    const x = 60 + i * 95, col = i < 3 ? C.purple : C.teal;
    cells += `${box(x, 26, 80, 48, col + '18', col, 10)}${txt(x + 40, 59, v, { size: 24, weight: 700, mono: true, fill: col })}`;
    if (i < 5) cells += txt(x + 87, 60, ':', { size: 22, weight: 700, fill: C.muted });
  });
  const bits = ['0', '0', '0', '0', '0', '0', '1', '0'];
  let b = '';
  bits.forEach((v, i) => {
    const x = 230 + i * 30, hl = i >= 6;
    b += `${box(x, 146, 26, 28, hl ? '#fef9c3' : '#fff', hl ? C.yellow : '#cbd5e1', 5)}${txt(x + 13, 165, v, { size: 14, mono: true, weight: hl ? 700 : 400 })}`;
  });
  return svg(680, 250, `${cells}
  <path d="M60 84 v8 h270 v-8" fill="none" stroke="${C.purple}" stroke-width="2"/>${txt(195, 112, L.oui, { size: 11.5, weight: 700, fill: C.purple })}
  <path d="M345 84 v8 h270 v-8" fill="none" stroke="${C.teal}" stroke-width="2"/>${txt(480, 112, L.nic, { size: 11.5, weight: 700, fill: C.teal })}
  ${txt(215, 165, L.first, { anchor: 'end', size: 12, weight: 600, fill: C.slate })}${b}
  <line x1="423" y1="174" x2="423" y2="190" stroke="${C.slate}" stroke-width="1.5"/>${txt(423, 204, L.ul, { anchor: 'end', size: 11.5, fill: C.slate })}
  <line x1="453" y1="174" x2="453" y2="222" stroke="${C.slate}" stroke-width="1.5"/>${txt(453, 236, L.ig, { anchor: 'end', size: 11.5, fill: C.slate })}
`);
};

// Unicast, broadcast, multicast
const castPanel = (x0, title, mac, targets, group) => {
  const ys = [62, 117, 172];
  let s = `${txt(x0 + 110, 24, title, { weight: 700, size: 12.5 })}${dev('pc', x0 + 45, 117, '', '', 38)}`;
  ys.forEach((y, i) => {
    const on = targets.includes(i);
    s += dev('pc', x0 + 178, y, '', '', 34);
    if (group && group.includes(i)) s += box(x0 + 156, y - 21, 44, 42, 'none', C.purple, 8, 'stroke-dasharray="4 3"');
    if (on) s += arrow(x0 + 68, 117, x0 + 152, y, 'green', { dash: false });
    s += txt(x0 + 213, y + 5, on ? '✔' : '✘', { size: 14, weight: 700, fill: on ? C.green : '#94a3b8' });
  });
  return s + txt(x0 + 110, 214, mac, { mono: true, size: 10.5, weight: 700, fill: C.slate });
};
const diagCast = L => svg(680, 235, `
  ${castPanel(10, L.uni, '02:4b:9d:04:cf:fc', [1])}
  <line x1="232" y1="14" x2="232" y2="222" stroke="#e2e8f0" stroke-width="2"/>
  ${castPanel(235, L.bc, 'ff:ff:ff:ff:ff:ff', [0, 1, 2])}
  <line x1="457" y1="14" x2="457" y2="222" stroke="#e2e8f0" stroke-width="2"/>
  ${castPanel(460, L.multi, '01:00:5e:00:00:fb', [0, 2], [0, 2])}
`);

// Les champs de la trame Ethernet
const diagFields = L => {
  const f = [[20, 90, L.pre, L.s8, '#e2e8f0', '#94a3b8'], [110, 95, L.dst, L.s6, '#fff', C.teal], [205, 95, L.src, L.s6, '#fff', C.teal], [300, 70, 'Type', L.s2, '#fff', C.purple], [370, 210, L.data, L.sData, '#dbeafe', C.blue], [580, 80, 'FCS', L.s4, '#fee2e2', C.red]];
  return svg(680, 215, `
  ${f.map(([x, w, n, s, fill, st]) => `${box(x, 30, w, 54, fill, st, 6)}${txt(x + w / 2, 54, n, { size: 11.5, weight: 700 })}${txt(x + w / 2, 72, s, { size: 10.5, fill: C.muted })}`).join('')}
  <path d="M110 94 v8 h550 v-8" fill="none" stroke="${C.slate}" stroke-width="2"/>${txt(385, 120, L.size, { size: 12, weight: 700, fill: C.slate })}
  ${txt(20, 152, L.n1, { anchor: 'start', size: 11.5, fill: C.slate })}
  ${txt(20, 174, L.n2, { anchor: 'start', size: 11.5, fill: C.slate })}
  ${txt(20, 196, L.n3, { anchor: 'start', size: 11.5, fill: C.slate })}
`);
};

// Hub (un domaine de collision) et switch (un par port)
const diagHubSwitch = L => {
  const side = (cx, hub) => {
    const pcs = [[cx - 100, 75], [cx + 100, 75], [cx - 100, 205], [cx + 100, 205]];
    let s = pcs.map(([x, y]) => cable(x, y, cx, 140)).join('');
    if (hub) s += `<ellipse cx="${cx}" cy="140" rx="150" ry="100" fill="${C.red}10" stroke="${C.red}" stroke-width="2" stroke-dasharray="7 5"/>`;
    else s += pcs.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="32" fill="none" stroke="${[C.blue, C.green, C.purple, C.orange][i]}" stroke-width="2" stroke-dasharray="5 4"/>`).join('');
    s += pcs.map(([x, y]) => dev('pc', x, y, '', '', 42)).join('');
    s += dev('switch', cx, 140, '', '', 54) + txt(cx, 182, hub ? 'Hub' : 'Switch', { weight: 700 });
    return s;
  };
  return svg(680, 275, `
  ${side(170, true)}<line x1="340" y1="14" x2="340" y2="262" stroke="#e2e8f0" stroke-width="2"/>${side(510, false)}
  ${txt(170, 22, L.hubT, { weight: 700, size: 12, fill: C.red })}${txt(510, 22, L.swT, { weight: 700, size: 12, fill: C.green })}
  ${txt(170, 264, L.hubB, { size: 11.5, fill: C.slate })}${txt(510, 264, L.swB, { size: 11.5, fill: C.slate })}
`);
};

// Domaines de broadcast : le switch propage, le routeur arrête
const diagBcastDomain = L => svg(680, 245, `
  ${zone(10, 30, 298, 175, C.blue, L.d1)}${zone(372, 30, 298, 175, C.green, L.d2)}
  ${cable(70, 90, 200, 125)}${cable(70, 170, 200, 125)}${cable(200, 125, 340, 125)}
  ${cable(340, 125, 480, 125)}${cable(480, 125, 610, 90)}${cable(480, 125, 610, 170)}
  ${dev('pc', 70, 90, '', '', 40)}${dev('pc', 70, 170, '', '', 40)}${dev('switch', 200, 125, '', '', 48)}
  ${dev('router', 340, 125, '', '', 50)}${dev('switch', 480, 125, '', '', 48)}${dev('pc', 610, 90, '', '', 40)}${dev('pc', 610, 170, '', '', 40)}
  ${arrow(92, 96, 176, 118, 'orange', { dash: false })}${arrow(178, 136, 96, 164, 'orange', { dash: false })}${arrow(226, 116, 312, 116, 'orange', { dash: false })}
  ${txt(340, 90, '✋', { size: 20 })}
  ${txt(340, 232, L.caption, { size: 11.5, weight: 600, fill: C.slate })}
`);

// Ce qu'affiche l'onglet Table MAC du switch dans le simulateur
const diagMacTab = L => svg(680, 165, `
  ${box(20, 10, 640, 145, '#fff', '#cbd5e1', 10)}
  ${box(20, 10, 640, 30, '#f1f5f9', '#cbd5e1', 10)}${txt(36, 30, L.win, { anchor: 'start', weight: 700, size: 12 })}
  ${[[40, L.cMac], [270, 'Port'], [390, L.cDev], [530, L.cAge]].map(([x, s]) => txt(x, 64, s, { anchor: 'start', weight: 700, size: 11.5, fill: C.slate })).join('')}
  <line x1="36" y1="72" x2="644" y2="72" stroke="#e2e8f0" stroke-width="1.5"/>
  ${txt(40, 94, '02:3f:a1:7c:10:5e', { anchor: 'start', mono: true, size: 11.5 })}${txt(270, 94, 'port1', { anchor: 'start', size: 11.5 })}${txt(390, 94, 'PC1', { anchor: 'start', size: 11.5 })}${txt(530, 94, '3.1 s', { anchor: 'start', size: 11.5 })}
  ${txt(40, 118, '02:c8:05:e2:9b:44', { anchor: 'start', mono: true, size: 11.5 })}${txt(270, 118, 'port2', { anchor: 'start', size: 11.5 })}${txt(390, 118, 'PC2', { anchor: 'start', size: 11.5 })}${txt(530, 118, '3.0 s', { anchor: 'start', size: 11.5 })}
  ${txt(340, 144, L.note, { size: 10.5, fill: C.muted, italic: true })}
`);

const QUIZ = {
  fr: [
    { q: 'Dans l\'adresse MAC 3c:22:fb:61:a0:07, que représentent les trois premiers octets (3c:22:fb) ?', a: ['Le réseau auquel appartient l\'appareil', 'L\'OUI : l\'identifiant du constructeur de la carte', 'Le numéro de port du switch'], ok: 1, why: 'Les 3 premiers octets forment l\'OUI attribué au fabricant par l\'IEEE. Une adresse MAC n\'a pas de partie « réseau » : c\'est l\'IP qui joue ce rôle.' },
    { q: 'Un switch reçoit sur son port 3 une trame dont la MAC source est X et la MAC de destination Y, qu\'il ne connaît pas. Que fait-il ?', a: ['Il jette la trame', 'Il note « X est sur le port 3 » et envoie la trame sur tous les ports sauf le 3', 'Il note « Y est sur le port 3 » et renvoie la trame sur le port 3', 'Il demande à un routeur où se trouve Y'], ok: 1, why: 'Il apprend avec la source (X derrière le port 3) et, la destination étant inconnue, il inonde sur tous les autres ports.' },
    { q: 'À l\'arrivée, le FCS calculé par le récepteur ne correspond pas à celui de la trame. Que se passe-t-il ?', a: ['La trame est jetée', 'La carte corrige les bits erronés', 'Ethernet renvoie automatiquement la trame', 'La trame est transmise avec un avertissement'], ok: 0, why: 'Le FCS permet de détecter une erreur, pas de la corriger. La trame abîmée est simplement jetée ; ce sont les couches supérieures (TCP par exemple) qui redemanderont les données si besoin.' },
    { q: 'Six PC sont branchés sur un même switch, sans routeur. Combien y a-t-il de domaines de broadcast ?', a: ['6', '1', '0', '12'], ok: 1, why: 'Le switch inonde les broadcasts sur tous ses ports : les six PC forment un seul domaine de broadcast. (Il y a en revanche 6 domaines de collision.) Seul un routeur découpe les domaines de broadcast.' },
    { q: 'Un paquet part de PC-A, traverse un routeur, puis arrive à PC-C dans un autre réseau. Qu\'est-ce qui reste identique du début à la fin ?', a: ['Les adresses MAC source et destination', 'Les adresses IP source et destination', 'Tout : rien n\'est modifié en route', 'Rien du tout'], ok: 1, why: 'Le routeur retire la trame et en crée une nouvelle, avec de nouvelles adresses MAC. Le paquet IP qu\'elle transporte garde ses adresses IP de bout en bout.' },
  ],
  en: [
    { q: 'In the MAC address 3c:22:fb:61:a0:07, what do the first three bytes (3c:22:fb) represent?', a: ['The network the device belongs to', 'The OUI: the identifier of the card\'s manufacturer', 'The switch port number'], ok: 1, why: 'The first 3 bytes form the OUI assigned to the manufacturer by the IEEE. A MAC address has no “network” part: that is the IP\'s job.' },
    { q: 'A switch receives on its port 3 a frame with source MAC X and destination MAC Y, which it does not know. What does it do?', a: ['It drops the frame', 'It notes “X is on port 3” and sends the frame out of every port except 3', 'It notes “Y is on port 3” and sends the frame back out of port 3', 'It asks a router where Y is'], ok: 1, why: 'It learns from the source (X behind port 3) and, since the destination is unknown, it floods out of all the other ports.' },
    { q: 'On arrival, the FCS computed by the receiver does not match the frame\'s. What happens?', a: ['The frame is dropped', 'The card corrects the wrong bits', 'Ethernet automatically resends the frame', 'The frame is passed on with a warning'], ok: 0, why: 'The FCS detects an error; it does not correct it. The damaged frame is simply dropped; higher layers (TCP for example) will ask for the data again if needed.' },
    { q: 'Six PCs are plugged into the same switch, with no router. How many broadcast domains are there?', a: ['6', '1', '0', '12'], ok: 1, why: 'The switch floods broadcasts out of all its ports: the six PCs form a single broadcast domain. (There are, however, 6 collision domains.) Only a router splits broadcast domains.' },
    { q: 'A packet leaves PC-A, crosses a router, then reaches PC-C on another network. What stays the same from start to finish?', a: ['The source and destination MAC addresses', 'The source and destination IP addresses', 'Everything: nothing is changed on the way', 'Nothing at all'], ok: 1, why: 'The router removes the frame and builds a new one, with new MAC addresses. The IP packet it carries keeps its IP addresses end to end.' },
  ],
};

const LESSONS = {
  fr: [
    {
      id: 'mac', title: 'L\'adresse MAC', html: () => `
<p class="lead">On vient de passer un chapitre entier sur l'adresse IP… et voilà qu'il en existe une deuxième. Chaque carte réseau possède aussi une <b>adresse MAC</b>. Pourquoi deux adresses ? C'est la première vraie question de ce chapitre, et la réponse éclaire tout le reste du cours.</p>
${diagMac({ sticker: 'MAC', card: 'Une carte réseau', ipT: 'Adresse IP', ipD1: 'adresse de l\'appareil dans un réseau IP', ipD2: 'elle change si tu changes de réseau', macT: 'Adresse MAC', macD1: 'identité de la carte réseau', macD2: 'gravée en usine, suit la carte partout' })}

<h3>Deux adresses, deux métiers</h3>
<p>Souviens-toi du chapitre 1 : l'adresse IP a une partie réseau et une partie hôte. Elle dit <b>où</b> se trouve l'appareil, et elle dépend du réseau où il est branché. Si tu emportes ton portable du bureau à la maison, il change d'adresse IP. C'est grâce à cette structure que les routeurs savent acheminer un paquet d'un réseau à l'autre, à travers le monde.</p>
<p>Mais une fois arrivé dans le bon réseau local, il faut encore remettre physiquement les données à la bonne carte réseau, sur le câble. Ça, c'est le travail d'<b>Ethernet</b>, la technologie qui fait fonctionner presque tous les réseaux locaux filaires. Et Ethernet ne connaît pas les adresses IP : il utilise les adresses MAC. On dit qu'Ethernet travaille à la <b>couche 2</b> (la couche « liaison »), alors qu'IP travaille à la <b>couche 3</b> (la couche « réseau »). Le chapitre 10 présente ce modèle en couches en détail ; pour l'instant, retiens que chaque couche a sa propre adresse et son propre rôle.</p>
<p>Pourquoi ne pas tout faire avec l'IP ? Historiquement, Ethernet existait avant qu'IP domine, et il sait transporter d'autres protocoles. Surtout, séparer les deux rôles rend le système souple : un switch n'a pas besoin de comprendre l'IP pour faire son travail, et un même paquet IP peut traverser des liaisons de natures différentes (Ethernet, Wi‑Fi, fibre d'opérateur…), chacune avec ses propres adresses locales.</p>

<h3>Comment elle est faite</h3>
<p>Une adresse MAC fait <b>48 bits</b>, soit <b>6 octets</b>. On l'écrit en <b>hexadécimal</b> : un système de comptage en base 16, qui utilise les chiffres 0 à 9 puis les lettres a à f (a = 10, b = 11… f = 15). Pourquoi l'hexadécimal ? Parce qu'un chiffre hexadécimal représente exactement 4 bits, donc un octet s'écrit toujours avec deux caractères, de <code>00</code> à <code>ff</code> (255). C'est bien plus compact que le binaire, et plus pratique que le décimal pour ce genre d'identifiant.</p>
<p>Les 6 octets sont séparés par des deux-points ou des tirets selon les systèmes : <code>02:4b:9d:04:cf:fc</code>, <code>02-4B-9D-04-CF-FC</code> sous Windows, ou encore <code>024b.9d04.cffc</code> sur le matériel Cisco. C'est la même adresse, écrite trois fois ; les majuscules et minuscules ne comptent pas.</p>
${diagMacStruct({ oui: 'OUI : le constructeur (attribué par l\'IEEE)', nic: 'numéro unique choisi par le constructeur', first: 'premier octet 02 =', ul: 'bit U/L = 1 : adresse administrée localement', ig: 'bit I/G = 0 : unicast (un seul destinataire)' })}
<ul>
<li>Les <b>3 premiers octets</b> forment l'<b>OUI</b> (<i>Organizationally Unique Identifier</i>). C'est un préfixe que l'organisme IEEE attribue à chaque fabricant de cartes réseau. Rien qu'en lisant l'OUI, on peut souvent deviner la marque d'un appareil (des sites publics permettent de le chercher).</li>
<li>Les <b>3 derniers octets</b> sont choisis par le fabricant, qui s'engage à ne jamais donner deux fois le même numéro. Avec 24 bits, il dispose d'environ 16,7 millions de numéros par OUI ; quand il les a épuisés, il demande un nouvel OUI.</li>
</ul>
<p>Résultat : en principe, chaque carte réseau au monde a une adresse MAC unique, inscrite dans sa mémoire à la fabrication (on parle d'adresse « gravée »). Dans la pratique, le système d'exploitation peut en utiliser une autre, configurée par logiciel, et c'est là qu'interviennent deux bits particuliers du premier octet :</p>
<ul>
<li>le bit <b>I/G</b> (le dernier bit du premier octet) indique si l'adresse désigne <b>une seule</b> carte (0) ou un <b>groupe</b> (1). On y revient dans la leçon suivante ;</li>
<li>le bit <b>U/L</b> (l'avant-dernier) indique si l'adresse est <b>universelle</b>, attribuée par le constructeur (0), ou <b>administrée localement</b>, choisie par logiciel (1).</li>
</ul>
<p>Tu remarqueras que dans le simulateur, toutes les adresses MAC commencent par <code>02</code>. Ce n'est pas un hasard : <code>02</code> en binaire s'écrit <code>00000010</code>, soit le bit U/L à 1 et le bit I/G à 0. Ce sont donc des adresses unicast « administrées localement », tirées au hasard par le simulateur, ce qui évite de faire semblant d'être un vrai constructeur.</p>
<div class="reallife"><b>🏡 Sur ton téléphone</b><br>Les téléphones et ordinateurs récents utilisent souvent, en Wi‑Fi, une adresse MAC aléatoire différente pour chaque réseau (option « adresse privée » ou « MAC aléatoire »). Le but : qu'on ne puisse pas te suivre de magasin en magasin grâce à l'identifiant de ta carte. Ces adresses ont justement le bit U/L à 1.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>L'IP sert à trouver le chemin entre réseaux (<b>couche 3</b>) ; la MAC sert à livrer <b>dans le réseau local</b> (<b>couche 2</b>).</li>
<li>Une MAC = <b>48 bits</b> = 6 octets, écrits en hexadécimal.</li>
<li>3 premiers octets = <b>OUI</b> du constructeur ; 3 derniers = numéro unique de la carte.</li>
<li>Dans le simulateur, tu vois la MAC de chaque appareil dans son panneau de configuration et avec la commande <code>ipconfig /all</code> (le <code>/all</code> est indispensable : sans lui, <code>ipconfig</code> n'affiche pas la MAC).</li></ul></div>` },
    {
      id: 'mactypes', title: 'Unicast, broadcast et multicast', html: () => `
<p>Une trame Ethernet porte une adresse MAC de destination. Mais cette destination n'est pas forcément une seule carte réseau : on peut aussi s'adresser à tout le monde, ou à un groupe. Il existe donc trois sortes d'adresses de destination.</p>
${diagCast({ uni: 'Unicast : une carte', bc: 'Broadcast : tout le monde', multi: 'Multicast : un groupe' })}

<h3>Unicast : un seul destinataire</h3>
<p>C'est le cas normal : l'adresse de destination est celle d'une carte réseau précise, comme <code>02:4b:9d:04:cf:fc</code>. Le premier octet est <b>pair</b> (son dernier bit, le bit I/G, vaut 0). La grande majorité du trafic est en unicast : ton PC qui parle à la box, la box qui répond à ton PC.</p>

<h3>Broadcast : tout le réseau local</h3>
<p>L'adresse <code>ff:ff:ff:ff:ff:ff</code> (les 48 bits à 1) veut dire « <b>à toutes les cartes du réseau local</b> ». Toutes les cartes qui reçoivent une telle trame la lisent et la passent à leur système.</p>
<p>À quoi ça sert ? À parler à quelqu'un dont on ne connaît pas encore l'adresse MAC. Le meilleur exemple, que tu verras au chapitre 3, c'est ARP : « qui a l'adresse IP 192.168.1.20 ? Réponds-moi ». Le DHCP (chapitre 7) commence aussi par un broadcast, puisque l'appareil qui arrive ne connaît encore personne.</p>
<p>Le broadcast a un coût : chaque appareil du réseau doit recevoir et examiner la trame, même si elle ne le concerne pas. Quelques broadcasts de temps en temps, ce n'est rien. Mais dans un très grand réseau local, avec des centaines d'appareils qui crient chacun à leur tour, ça finit par encombrer. On verra dans la leçon sur les domaines que c'est une des raisons de découper les réseaux.</p>

<h3>Multicast : un groupe (aperçu)</h3>
<p>Entre les deux, le <b>multicast</b> s'adresse à un <b>groupe</b> d'appareils qui se sont déclarés intéressés. On le reconnaît à son premier octet <b>impair</b> (bit I/G à 1), sans que ce soit le broadcast. Par exemple, les adresses qui commencent par <code>01:00:5e</code> correspondent au multicast IPv4, et celles en <code>33:33</code> au multicast IPv6. On s'en sert pour la télévision sur IP, la découverte d'appareils sur le réseau local (imprimantes, enceintes…) ou certains protocoles de routage. Le simulateur ne gère pas le multicast : retiens simplement qu'il existe.</p>

<h3>Ce que fait la carte réseau à la réception</h3>
<p>Quand une trame arrive sur une carte réseau, celle-ci regarde immédiatement l'adresse de destination :</p>
<ol class="steps">
<li>si c'est <b>sa propre</b> adresse MAC, elle garde la trame et la transmet au système ;</li>
<li>si c'est le <b>broadcast</b>, elle la garde aussi ;</li>
<li>si c'est un <b>multicast</b> d'un groupe auquel l'appareil est abonné, elle la garde ;</li>
<li>sinon, elle l'<b>ignore</b> purement et simplement, sans même la regarder plus loin.</li></ol>
<p>Ce dernier point compte pour la suite : même si une trame arrive par erreur sur ta prise (on verra que le switch le fait parfois), ta carte la jette si elle ne t'est pas destinée. C'est aussi ce que fait le simulateur : l'onglet <b>Échanges</b> d'un PC montre les trames qu'il envoie et, parmi celles qui arrivent, seulement celles qui lui étaient adressées, directement ou en broadcast.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Unicast</b> : une seule carte (premier octet pair).</li>
<li><b>Broadcast</b> : <code>ff:ff:ff:ff:ff:ff</code>, toutes les cartes du réseau local.</li>
<li><b>Multicast</b> : un groupe abonné (premier octet impair).</li>
<li>Une carte réseau <b>ignore</b> les trames unicast qui ne portent pas son adresse.</li></ul></div>` },
    {
      id: 'frame', title: 'La trame Ethernet', html: () => `
<p>Sur un câble, les paquets IP ne voyagent pas « nus » : ils sont glissés dans une <b>trame Ethernet</b>, qui ajoute les adresses MAC de l'émetteur et du destinataire, et quelques autres informations. Ça a l'air d'un détail technique, mais ça explique énormément de choses pour la suite.</p>
${diagFrame({ frame: 'Trame Ethernet (couche 2)', dstMac: 'MAC destination', srcMac: 'MAC source', packet: 'Paquet IP (couche 3)', srcIp: 'IP source', dstIp: 'IP destination', data: 'Données', dataEx: 'un ping, une page web…' })}
<p>Cette façon de ranger un paquet dans une trame s'appelle l'<b>encapsulation</b>. Le paquet IP, avec ses adresses IP, est la « lettre » ; la trame est l'enveloppe qui permet de la transporter sur un câble précis, d'une carte réseau à une autre du même réseau local.</p>

<h3>Les champs, un par un</h3>
<p>Une trame Ethernet (dans sa forme la plus courante, appelée Ethernet II) est une suite de champs, toujours dans le même ordre :</p>
${diagFields({ pre: 'Préambule', dst: 'MAC dest.', src: 'MAC source', data: 'Données (paquet IP…)', s8: '8 octets', s6: '6 octets', s2: '2 octets', sData: '46 à 1500 octets', s4: '4 octets', size: 'la trame : de 64 à 1518 octets', n1: '• Préambule : 7 octets 10101010 puis 1 octet de début de trame, pour se synchroniser', n2: '• Type : ce que contient la trame. 0x0800 = IPv4, 0x0806 = ARP, 0x86DD = IPv6', n3: '• FCS : un code de contrôle calculé sur toute la trame, pour détecter les erreurs' })}
<ul>
<li><b>Préambule</b> (8 octets) : une suite de bits alternés 1010… qui permet à la carte qui reçoit de caler son horloge sur celle de l'émetteur, suivie d'un octet qui signale « la trame commence maintenant ». C'est un simple signal de départ : on ne le compte généralement pas dans la taille de la trame.</li>
<li><b>MAC de destination</b> (6 octets) : à qui est destinée la trame. Elle est placée <b>en premier</b>, et ce n'est pas un hasard : dès les premiers octets reçus, une carte sait si la trame la concerne, et un switch peut commencer à décider où l'envoyer.</li>
<li><b>MAC source</b> (6 octets) : qui l'a envoyée. C'est ce champ que le switch utilise pour apprendre qui est où.</li>
<li><b>Type</b> (2 octets, aussi appelé EtherType) : ce que transporte la trame, pour que le système de l'appareil qui la reçoit sache à quel protocole la remettre. <code>0x0800</code> signifie IPv4, <code>0x0806</code> signifie ARP.</li>
<li><b>Données</b> (46 à 1500 octets) : le contenu, en général un paquet IP. Le maximum de 1500 octets s'appelle la <b>MTU</b> d'Ethernet ; un paquet plus gros doit être découpé. Si les données font moins de 46 octets, on complète avec du remplissage pour que la trame atteigne la taille minimale de 64 octets.</li>
<li><b>FCS</b> (4 octets, <i>Frame Check Sequence</i>) : un code de contrôle d'erreur, placé à la fin.</li></ul>

<h3>Le FCS : à quoi bon un contrôle d'erreur ?</h3>
<p>Un câble n'est pas parfait. Un moteur électrique à côté, un câble abîmé ou trop long, une prise mal sertie : il suffit d'une perturbation pour qu'un bit 0 soit lu comme un 1. Sans contrôle, la carte réseau transmettrait des données corrompues sans le savoir.</p>
<p>Avant d'envoyer la trame, l'émetteur fait un calcul mathématique sur tout son contenu (un calcul appelé CRC) et range le résultat dans le FCS. À l'arrivée, le récepteur refait exactement le même calcul sur ce qu'il a reçu. Si son résultat est identique au FCS, la trame est intacte. S'il est différent, au moins un bit a été abîmé en route, et la trame est <b>jetée</b>, sans plus de cérémonie.</p>
<p>Ethernet ne prévient personne et ne renvoie rien : il détecte, il ne corrige pas. Si les données perdues étaient importantes, ce sont les couches supérieures qui s'en apercevront et redemanderont l'envoi (TCP sait le faire, on le verra au chapitre 8). Sur un vrai matériel, un compteur d'erreurs CRC qui grimpe est d'ailleurs un indice classique de câble défectueux.</p>
<p class="small">Le simulateur ne perd ni n'abîme jamais de trame : l'onglet Échanges affiche donc les adresses MAC et le type, mais pas le préambule ni le FCS, qui n'auraient rien d'intéressant à montrer.</p>

<h3>On change d'enveloppe à chaque routeur</h3>
<p>Voici le point qui surprend le plus au début. Une trame Ethernet ne voyage que <b>dans un seul réseau local</b>, d'une carte à une autre. Quand un paquet doit traverser un routeur, celui-ci <b>retire la trame</b> qui l'a apporté, lit le paquet IP, puis le met dans une <b>nouvelle trame</b>, avec de nouvelles adresses MAC (la sienne comme source, celle du prochain appareil comme destination). Le paquet IP, lui, garde ses adresses IP source et destination d'un bout à l'autre du trajet (sauf NAT, qu'on verra au chapitre 12).</p>
<div class="analogy"><b>✉️ Une enveloppe dans une enveloppe</b><br>Le paquet IP, c'est la lettre avec l'adresse finale. La trame, c'est une <b>enveloppe extérieure</b> qui dit seulement « de la maison n°10 à la maison n°20 de cette rue ». À chaque fois que le courrier change de rue (passage par un routeur), on <b>change l'enveloppe extérieure</b>, mais la lettre à l'intérieur reste la même.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Trame = <b>destination</b>, <b>source</b>, <b>type</b>, <b>données</b>, <b>FCS</b> (précédée d'un préambule).</li>
<li>Le <b>FCS</b> permet de détecter une trame abîmée, qui est alors jetée.</li>
<li>Les adresses MAC changent à chaque routeur ; les adresses IP restent les mêmes de bout en bout.</li></ul></div>` },
    {
      id: 'switch', title: 'Le switch : apprendre, filtrer, inonder', html: () => `
<p>Le <b>switch</b> (ou commutateur) relie les appareils d'un même réseau local. Son travail tient en une phrase : pour chaque trame reçue, l'envoyer uniquement là où se trouve son destinataire. Pour ça, il lit l'adresse MAC de destination… mais comment sait-il qui est branché où ? Personne ne le lui dit : <b>il l'apprend tout seul</b>, en observant le trafic.</p>
${diagSwitch({ before: '1re fois : il ne connaît pas B → il envoie partout', after: 'Ensuite : il a appris → seulement vers B' })}

<h3>La table MAC</h3>
<p>Le switch tient à jour une <b>table d'adresses MAC</b> : pour chaque adresse qu'il a vue passer, le port derrière lequel elle se trouve. Au démarrage, cette table est vide. Pour chaque trame qui arrive, il fait toujours les mêmes opérations, dans cet ordre :</p>
<ol class="steps">
<li><b>Apprentissage</b> : il lit la MAC <b>source</b> et note « cette adresse se trouve derrière le port par lequel la trame vient d'arriver ». Si l'adresse était déjà connue, il rafraîchit l'entrée (et met à jour le port si l'appareil a changé de prise).</li>
<li>Il lit la MAC de <b>destination</b> et cherche dans sa table :
<ul><li><b>Transmission</b> : la destination est connue, derrière un autre port → il envoie la trame sur <b>ce seul port</b>.</li>
<li><b>Filtrage</b> : la destination est connue, mais derrière le port d'arrivée → elle a déjà reçu la trame, il ne la renvoie nulle part.</li>
<li><b>Inondation</b> : la destination est inconnue, ou c'est un broadcast → il envoie la trame sur <b>tous les ports sauf celui d'arrivée</b>.</li></ul></li></ol>
<p>Remarque bien l'asymétrie : le switch <b>apprend</b> avec l'adresse source, et <b>décide</b> avec l'adresse de destination.</p>

<h3>Exemple pas à pas</h3>
<p>Un switch neuf, trois PC : A sur le port 1, B sur le port 2, C sur le port 3. Suivons quatre trames :</p>
<table class="cmp"><tr><th>Trame</th><th>Ce que le switch apprend</th><th>Décision</th><th>Table après</th></tr>
<tr><td>A → B</td><td>A est sur le port 1</td><td class="ko">B inconnu : inondation vers les ports 2 et 3</td><td>A : 1</td></tr>
<tr><td>B → A</td><td>B est sur le port 2</td><td class="ok">A connu : envoi sur le port 1 seulement</td><td>A : 1, B : 2</td></tr>
<tr><td>A → B</td><td>A est sur le port 1 (rafraîchi)</td><td class="ok">B connu : envoi sur le port 2 seulement</td><td>A : 1, B : 2</td></tr>
<tr><td>C → broadcast</td><td>C est sur le port 3</td><td class="ko">broadcast : inondation vers les ports 1 et 2</td><td>A : 1, B : 2, C : 3</td></tr></table>
<p>Lors de la première trame, C a donc reçu une trame qui ne lui était pas destinée. Pas de drame : sa carte réseau voit que l'adresse de destination n'est pas la sienne et l'ignore. Et dès que B a répondu, le switch sait où il se trouve : l'inondation ne se reproduira plus pour lui.</p>
<p class="small">Le filtrage se produit quand plusieurs appareils sont joignables par le même port : par exemple quand un deuxième switch, avec plusieurs PC, est branché sur ce port. Si deux de ces PC se parlent, la trame arrive par le port de liaison, et la destination est connue derrière ce même port : le premier switch n'a rien à faire.</p>

<h3>Le vieillissement des entrées</h3>
<p>Les appareils bougent : on débranche un portable, on le rebranche ailleurs, on remplace un PC. Une table qui garderait tout éternellement finirait remplie d'informations fausses. Les switchs réels oublient donc une entrée quand ils n'ont plus vu passer de trame venant de cette adresse depuis un certain temps : c'est le <b>vieillissement</b> (<i>aging</i>). Sur beaucoup de switchs, ce délai est de 300 secondes par défaut. Chaque nouvelle trame de l'appareil remet son compteur à zéro. Si l'entrée a expiré, rien de grave : la prochaine trame vers cet appareil sera inondée, il répondra, et le switch le réapprendra.</p>
<p>Dans le simulateur, la colonne <b>Âge</b> de la table MAC indique depuis combien de temps chaque adresse a été vue pour la dernière fois : tu peux la voir repartir de zéro à chaque nouvelle trame. Pour rester simple, le simulateur, lui, n'efface jamais les entrées.</p>

<h3>Un switch n'a pas besoin d'adresse IP</h3>
<p>Tout ce travail se fait avec les adresses MAC, en couche 2. Le switch n'ouvre jamais le paquet IP, et il n'a pas besoin d'adresse IP pour fonctionner : c'est pour ça qu'il n'y a pas de case IP sur un switch dans le simulateur. (Les switchs professionnels « administrables » ont parfois une IP, mais uniquement pour qu'un administrateur puisse s'y connecter et les configurer, pas pour faire circuler les trames.)</p>
<div class="analogy"><b>🛎️ Comme un nouveau gardien d'immeuble</b><br>Un nouveau gardien ne connaît personne. Pour un colis destiné à « M. B », il frappe à toutes les portes. Mais chaque fois que quelqu'un lui confie un colis, il retient dans quel appartement il habite. Au bout de quelques jours, il livre directement à la bonne porte. Et s'il ne voit plus quelqu'un pendant des semaines, il finit par l'oublier.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le switch <b>apprend</b> avec la MAC <b>source</b>, <b>décide</b> avec la MAC de <b>destination</b>.</li>
<li>Destination connue → un seul port. Inconnue ou broadcast → <b>inondation</b>. Même port → <b>filtrage</b>.</li>
<li>Les entrées <b>vieillissent</b> et disparaissent si l'appareil se tait trop longtemps.</li></ul></div>` },
    {
      id: 'domains', title: 'Hub, switch, collisions et domaines de broadcast', html: () => `
<p>Pourquoi le switch est-il si malin, alors qu'il serait plus simple d'envoyer chaque trame partout ? Pour le comprendre, il faut faire un petit détour par son ancêtre, le <b>hub</b>, et par deux notions que tu croiseras dans tous les cours de réseau : le <b>domaine de collision</b> et le <b>domaine de broadcast</b>. C'est un peu abstrait ; prends le temps de bien regarder les schémas.</p>

<h3>Le hub : tout le monde entend tout</h3>
<p>Un <b>hub</b> (ou concentrateur) est un appareil très simple, qui travaille à la couche 1 (physique) : il ne lit aucune adresse. Tout signal reçu sur un port est recopié, tel quel, sur tous les autres ports. C'est comme si tous les appareils étaient branchés sur un même fil.</p>
<p>Conséquence : si deux appareils parlent en même temps, leurs signaux se mélangent sur le fil et deviennent illisibles. C'est une <b>collision</b>. Pour vivre avec, l'Ethernet d'origine utilise une règle de politesse appelée <b>CSMA/CD</b> : on écoute avant de parler ; si quelqu'un parle déjà, on attend ; si une collision se produit quand même (deux appareils ont commencé au même moment), chacun s'arrête, attend un délai tiré au hasard, puis réessaie. Ça marche, mais plus il y a d'appareils, plus les collisions sont fréquentes, et plus le réseau ralentit.</p>
<p>L'ensemble des appareils dont les trames peuvent entrer en collision forme un <b>domaine de collision</b>. Avec un hub, tous ses ports partagent un seul et même domaine.</p>
${diagHubSwitch({ hubT: 'Hub : un seul domaine de collision', swT: 'Switch : un domaine de collision par port', hubB: 'half duplex : chacun son tour', swB: 'full duplex : plus de collision' })}

<h3>Le switch découpe les domaines de collision</h3>
<p>Le switch, lui, reçoit en général chaque trame en entier, la garde un instant en mémoire et ne la renvoie que sur le bon port. Deux PC peuvent donc envoyer en même temps sur deux ports différents : leurs trames ne se croisent jamais sur le même fil. Chaque port du switch forme son propre domaine de collision.</p>

<h3>Half duplex et full duplex</h3>
<ul>
<li>En <b>half duplex</b> (semi-duplex), un appareil peut envoyer <b>ou</b> recevoir, mais pas les deux en même temps, comme avec un talkie-walkie. C'est obligatoire avec un hub, où le fil est partagé.</li>
<li>En <b>full duplex</b> (duplex intégral), il peut envoyer <b>et</b> recevoir en même temps, comme au téléphone. C'est possible entre un appareil et un port de switch, car le câble relie seulement ces deux appareils et peut transporter les deux sens à la fois : en 10 et 100 Mb/s, une paire de fils est dédiée à chaque sens ; en gigabit, les deux sens circulent en même temps sur les mêmes paires, et l'électronique sait les séparer. Il n'y a alors plus aucune collision possible, et CSMA/CD ne sert plus.</li></ul>
<p>Aujourd'hui, les hubs ont pratiquement disparu et pratiquement tous les liens vers un switch fonctionnent en full duplex : les collisions sont devenues une notion surtout historique, mais elle reste au programme parce qu'elle explique pourquoi le switch a remplacé le hub. Le simulateur ne propose d'ailleurs pas de hub.</p>
<p class="small">Les deux extrémités d'un câble doivent être d'accord sur le mode. Si l'une est en full duplex et l'autre en half duplex (on parle de « duplex mismatch »), le lien fonctionne, mais lentement et avec beaucoup d'erreurs : un classique du dépannage sur du vrai matériel.</p>

<h3>Le domaine de broadcast</h3>
<p>Le switch découpe les collisions, mais il ne découpe <b>pas</b> les broadcasts : une trame vers <code>ff:ff:ff:ff:ff:ff</code> est inondée sur tous ses ports. Et si plusieurs switchs sont reliés entre eux, elle traverse tous les switchs. L'ensemble des appareils atteints par un broadcast s'appelle un <b>domaine de broadcast</b>. En pratique, c'est exactement ce qu'on appelait un « réseau local » au chapitre 1.</p>
<p>Ce qui arrête un broadcast, c'est le <b>routeur</b>. Il ne fait jamais suivre une trame de broadcast vers un autre réseau. Chaque interface d'un routeur délimite donc un domaine de broadcast distinct.</p>
${diagBcastDomain({ d1: 'Domaine de broadcast 1', d2: 'Domaine de broadcast 2', caption: 'Le switch propage les broadcasts, le routeur les arrête' })}
<p>Pourquoi s'en soucier ? Parce que chaque broadcast dérange tous les appareils du domaine. Dans un réseau de quelques dizaines de machines, c'est négligeable. Dans un domaine de plusieurs centaines ou milliers d'appareils, le bruit de fond des broadcasts devient gênant, et une panne ou une boucle peut tout paralyser d'un coup. C'est pour ça qu'on découpe les grands réseaux en plusieurs petits, reliés par des routeurs, ou en VLAN (chapitre 17).</p>

<h3>Savoir compter les domaines</h3>
<table class="cmp"><tr><th>Situation</th><th>Domaines de collision</th><th>Domaines de broadcast</th></tr>
<tr><td>4 PC sur un hub</td><td>1</td><td>1</td></tr>
<tr><td>4 PC sur un switch</td><td>4 (un par port utilisé)</td><td>1</td></tr>
<tr><td>2 switchs de 3 PC chacun, reliés par un routeur</td><td>8 (6 liens PC-switch + 2 liens switch-routeur)</td><td>2 (un par interface du routeur)</td></tr></table>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Hub</b> : recopie tout partout, un seul domaine de collision, half duplex.</li>
<li><b>Switch</b> : un domaine de collision par port, full duplex, mais un seul domaine de broadcast.</li>
<li><b>Routeur</b> : arrête les broadcasts ; chaque interface = un domaine de broadcast.</li></ul></div>` },
    {
      id: 'observe', title: 'Observer dans le simulateur, quiz et récap', html: () => `
<p>Assez de théorie : tout ce qu'on vient de voir est observable dans le simulateur. Voici où regarder, et ce que tu dois t'attendre à voir.</p>

<h3>Où regarder</h3>
<ul>
<li><b>La MAC d'un appareil</b> : dans son panneau de configuration en mode Conception, ou avec la commande <code>ipconfig /all</code> dans son terminal : c'est la ligne <code>Physical Address</code> (« adresse physique », le nom que Windows donne à la MAC), quelques lignes au-dessus de l'IP. Windows l'écrit avec des tirets, par exemple <code>02-15-12-e6-14-4c</code>. Un simple <code>ipconfig</code>, sans <code>/all</code>, ne la montre pas.</li>
<li><b>La table MAC d'un switch</b> : en mode Simulation, ouvre la fenêtre du switch. Elle n'a qu'un onglet, <b>Table MAC</b>, avec quatre colonnes : l'adresse MAC, le port où elle a été vue, l'appareil correspondant et l'âge de l'entrée.</li>
<li><b>Les trames reçues et envoyées</b> : dans la fenêtre d'un PC, l'onglet <b>Échanges</b> liste chaque trame. Clique sur une ligne pour voir le détail par couche : la partie Ethernet montre la MAC source, la MAC de destination (avec la mention broadcast le cas échéant) et le type, <code>0x0806</code> pour ARP ou <code>0x0800</code> pour IPv4.</li>
<li>Pour un PC ou un routeur, l'onglet <b>Tables</b> montre d'autres tables (ARP, routage…), qu'on étudiera aux chapitres suivants.</li></ul>
${diagMacTab({ win: 'Switch1 — Table MAC', cMac: 'Adresse MAC', cDev: 'Appareil', cAge: 'Âge', note: 'Exemple : tes adresses MAC seront différentes (elles sont tirées au hasard).' })}

<h3>Ce qui se passe pendant un ping, trame par trame</h3>
<p>Prenons trois PC sur un switch neuf : PC1, PC2 et PC3. Depuis PC1, on fait <code>ping 192.168.1.12</code> (l'IP de PC2). Voici ce qui se passe, avec un petit avant-goût du chapitre 3 :</p>
<ol class="steps">
<li>PC1 connaît l'IP de PC2 mais pas sa MAC. Il envoie une <b>requête ARP en broadcast</b>. Le switch apprend la MAC de PC1, puis inonde la trame : PC2 <b>et PC3</b> la reçoivent.</li>
<li>PC2 répond en <b>unicast</b> à PC1. Le switch apprend la MAC de PC2 et, comme il connaît déjà PC1, n'envoie la réponse que sur son port.</li>
<li>Les pings (demandes et réponses ICMP) circulent ensuite en unicast entre PC1 et PC2. PC3 ne voit plus rien passer.</li></ol>
<p>À la fin, la table MAC contient PC1 et PC2, mais <b>pas PC3</b> : il n'a jamais rien envoyé, donc le switch n'a jamais vu son adresse en source. C'est la meilleure preuve que le switch apprend uniquement avec l'adresse source.</p>
<div class="tryit"><b>🎯 Exercice : le switch apprend</b><p>Le réseau de l'exercice contient exactement ces trois PC. Ouvre la table MAC de Switch1 (vide au départ), lance <code>ping 192.168.1.12</code> depuis PC1 et regarde la table se remplir. Puis vérifie dans les Échanges de PC3 : a-t-il reçu le ping ? Et la toute première trame, la requête ARP ?</p><button class="primary" data-ex="1">Charger l'exercice</button></div>

<div class="keypoint"><b>Récapitulatif du chapitre</b><ul>
<li>L'<b>adresse MAC</b> (48 bits, hexadécimal, OUI + numéro unique) identifie une carte réseau ; elle sert à livrer <b>dans le réseau local</b>.</li>
<li>Destinations : <b>unicast</b> (une carte), <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code> (tout le réseau local), <b>multicast</b> (un groupe).</li>
<li>La <b>trame Ethernet</b> : préambule, MAC destination, MAC source, type, données, FCS. Le FCS détecte les trames abîmées.</li>
<li>Le <b>switch</b> apprend avec la source, décide avec la destination : transmission, filtrage ou inondation. Ses entrées vieillissent.</li>
<li>Hub = un domaine de collision ; switch = un par port. Le domaine de broadcast s'arrête au <b>routeur</b>.</li></ul></div>
<div data-quiz></div>`, quiz: QUIZ.fr },
  ],

  en: [
    {
      id: 'mac', title: 'The MAC address', html: () => `
<p class="lead">We just spent a whole chapter on the IP address… and now there's a second one. Every network card also has a <b>MAC address</b>. Why two addresses? That is the first real question of this chapter, and the answer sheds light on the rest of the course.</p>
${diagMac({ sticker: 'MAC', card: 'A network card', ipT: 'IP address', ipD1: 'the device\'s address on an IP network', ipD2: 'it changes if you change network', macT: 'MAC address', macD1: 'identity of the network card', macD2: 'burned in at the factory, follows the card' })}

<h3>Two addresses, two jobs</h3>
<p>Remember chapter 1: the IP address has a network part and a host part. It says <b>where</b> the device is, and it depends on the network it is plugged into. If you carry your laptop from the office to your home, its IP address changes. Thanks to this structure, routers know how to carry a packet from one network to another, across the world.</p>
<p>But once it reaches the right local network, the data still has to be physically handed to the right network card, on the cable. That is the job of <b>Ethernet</b>, the technology that runs almost all wired local networks. And Ethernet knows nothing about IP addresses: it uses MAC addresses. We say Ethernet works at <b>layer 2</b> (the “data link” layer), while IP works at <b>layer 3</b> (the “network” layer). Chapter 10 presents this layered model in detail; for now, just remember that each layer has its own address and its own role.</p>
<p>Why not do everything with IP? Historically, Ethernet existed before IP became dominant, and it can carry other protocols. Above all, separating the two roles makes the system flexible: a switch doesn't need to understand IP to do its job, and the same IP packet can cross links of different kinds (Ethernet, Wi‑Fi, carrier fibre…), each with its own local addresses.</p>

<h3>How it is built</h3>
<p>A MAC address is <b>48 bits</b> long, i.e. <b>6 bytes</b>. It is written in <b>hexadecimal</b>: a base-16 counting system that uses the digits 0 to 9 and then the letters a to f (a = 10, b = 11… f = 15). Why hexadecimal? Because one hex digit stands for exactly 4 bits, so a byte is always written with two characters, from <code>00</code> to <code>ff</code> (255). It is far more compact than binary, and handier than decimal for this kind of identifier.</p>
<p>The 6 bytes are separated by colons or dashes depending on the system: <code>02:4b:9d:04:cf:fc</code>, <code>02-4B-9D-04-CF-FC</code> on Windows, or <code>024b.9d04.cffc</code> on Cisco equipment. It is the same address written three ways; upper or lower case doesn't matter.</p>
${diagMacStruct({ oui: 'OUI: the manufacturer (assigned by the IEEE)', nic: 'unique number chosen by the manufacturer', first: 'first byte 02 =', ul: 'U/L bit = 1: locally administered address', ig: 'I/G bit = 0: unicast (a single recipient)' })}
<ul>
<li>The <b>first 3 bytes</b> form the <b>OUI</b> (Organizationally Unique Identifier). It is a prefix that the IEEE assigns to each network card manufacturer. Just by reading the OUI, you can often guess a device's brand (public websites let you look it up).</li>
<li>The <b>last 3 bytes</b> are chosen by the manufacturer, who commits to never giving the same number twice. With 24 bits, it has about 16.7 million numbers per OUI; once they run out, it asks for a new OUI.</li>
</ul>
<p>The result: in principle, every network card in the world has a unique MAC address, stored in its memory at manufacture (a “burned-in” address). In practice, the operating system can use another one, set by software, and that's where two special bits of the first byte come in:</p>
<ul>
<li>the <b>I/G</b> bit (the last bit of the first byte) says whether the address designates <b>a single</b> card (0) or a <b>group</b> (1). We'll come back to this in the next lesson;</li>
<li>the <b>U/L</b> bit (the second-to-last) says whether the address is <b>universal</b>, assigned by the manufacturer (0), or <b>locally administered</b>, chosen by software (1).</li>
</ul>
<p>You'll notice that in the simulator, every MAC address starts with <code>02</code>. That's no accident: <code>02</code> in binary is <code>00000010</code>, i.e. the U/L bit set to 1 and the I/G bit set to 0. These are “locally administered” unicast addresses, picked at random by the simulator, which avoids pretending to be a real manufacturer.</p>
<div class="reallife"><b>🏡 On your phone</b><br>Recent phones and computers often use, on Wi‑Fi, a random MAC address that differs for each network (the “private address” or “random MAC” option). The goal: to stop anyone from tracking you from shop to shop through your card's identifier. These addresses have precisely the U/L bit set to 1.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The IP finds the way between networks (<b>layer 3</b>); the MAC delivers <b>inside the local network</b> (<b>layer 2</b>).</li>
<li>A MAC = <b>48 bits</b> = 6 bytes, written in hexadecimal.</li>
<li>First 3 bytes = the manufacturer's <b>OUI</b>; last 3 = the card's unique number.</li>
<li>In the simulator, you can see each device's MAC in its settings panel and with the <code>ipconfig /all</code> command (the <code>/all</code> matters: without it, <code>ipconfig</code> doesn't show the MAC).</li></ul></div>` },
    {
      id: 'mactypes', title: 'Unicast, broadcast and multicast', html: () => `
<p>An Ethernet frame carries a destination MAC address. But that destination is not necessarily a single network card: you can also address everyone, or a group. So there are three kinds of destination addresses.</p>
${diagCast({ uni: 'Unicast: one card', bc: 'Broadcast: everyone', multi: 'Multicast: a group' })}

<h3>Unicast: a single recipient</h3>
<p>This is the normal case: the destination address is that of one specific network card, such as <code>02:4b:9d:04:cf:fc</code>. The first byte is <b>even</b> (its last bit, the I/G bit, is 0). The vast majority of traffic is unicast: your PC talking to the box, the box answering your PC.</p>

<h3>Broadcast: the whole local network</h3>
<p>The address <code>ff:ff:ff:ff:ff:ff</code> (all 48 bits set to 1) means “<b>to every card on the local network</b>”. Every card that receives such a frame reads it and passes it up to its system.</p>
<p>What is it for? Talking to someone whose MAC address you don't know yet. The best example, which you'll see in chapter 3, is ARP: “who has IP address 192.168.1.20? Answer me”. DHCP (chapter 7) also starts with a broadcast, since a newly arrived device doesn't know anyone yet.</p>
<p>Broadcast has a cost: every device on the network has to receive and examine the frame, even if it doesn't concern it. A few broadcasts now and then are nothing. But in a very large local network, with hundreds of devices each shouting in turn, it ends up cluttering things. We'll see in the lesson on domains that this is one of the reasons for splitting networks.</p>

<h3>Multicast: a group (overview)</h3>
<p>In between, <b>multicast</b> addresses a <b>group</b> of devices that have said they are interested. You recognise it by its <b>odd</b> first byte (I/G bit set to 1), without it being the broadcast. For example, addresses starting with <code>01:00:5e</code> correspond to IPv4 multicast, and those starting with <code>33:33</code> to IPv6 multicast. It's used for IP television, discovering devices on the local network (printers, speakers…) or some routing protocols. The simulator doesn't handle multicast: just remember that it exists.</p>

<h3>What the network card does on reception</h3>
<p>When a frame arrives at a network card, the card immediately looks at the destination address:</p>
<ol class="steps">
<li>if it is <b>its own</b> MAC address, it keeps the frame and passes it to the system;</li>
<li>if it is the <b>broadcast</b>, it keeps it too;</li>
<li>if it is a <b>multicast</b> for a group the device has joined, it keeps it;</li>
<li>otherwise, it simply <b>ignores</b> it, without looking any further.</li></ol>
<p>That last point matters for what follows: even if a frame reaches your port by mistake (we'll see the switch sometimes does this), your card throws it away if it isn't meant for you. The simulator does the same: a PC's <b>Exchanges</b> tab shows the frames it sends and, among those that arrive, only the ones addressed to it, directly or by broadcast.</p>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Unicast</b>: a single card (even first byte).</li>
<li><b>Broadcast</b>: <code>ff:ff:ff:ff:ff:ff</code>, every card on the local network.</li>
<li><b>Multicast</b>: a subscribed group (odd first byte).</li>
<li>A network card <b>ignores</b> unicast frames that don't carry its address.</li></ul></div>` },
    {
      id: 'frame', title: 'The Ethernet frame', html: () => `
<p>On a cable, IP packets do not travel “naked”: they are slipped into an <b>Ethernet frame</b>, which adds the sender's and recipient's MAC addresses, plus a few other pieces of information. It looks like a technical detail, but it explains a lot of what comes next.</p>
${diagFrame({ frame: 'Ethernet frame (layer 2)', dstMac: 'Destination MAC', srcMac: 'Source MAC', packet: 'IP packet (layer 3)', srcIp: 'Source IP', dstIp: 'Destination IP', data: 'Data', dataEx: 'a ping, a web page…' })}
<p>This way of putting a packet inside a frame is called <b>encapsulation</b>. The IP packet, with its IP addresses, is the “letter”; the frame is the envelope that lets it travel on one particular cable, from one network card to another on the same local network.</p>

<h3>The fields, one by one</h3>
<p>An Ethernet frame (in its most common form, called Ethernet II) is a series of fields, always in the same order:</p>
${diagFields({ pre: 'Preamble', dst: 'Dest. MAC', src: 'Source MAC', data: 'Data (IP packet…)', s8: '8 bytes', s6: '6 bytes', s2: '2 bytes', sData: '46 to 1500 bytes', s4: '4 bytes', size: 'the frame: from 64 to 1518 bytes', n1: '• Preamble: 7 bytes 10101010 then 1 start-of-frame byte, to synchronise', n2: '• Type: what the frame contains. 0x0800 = IPv4, 0x0806 = ARP, 0x86DD = IPv6', n3: '• FCS: a check code computed over the whole frame, to detect errors' })}
<ul>
<li><b>Preamble</b> (8 bytes): a series of alternating bits 1010… that lets the receiving card lock its clock onto the sender's, followed by a byte that signals “the frame starts now”. It is just a starting signal: it is usually not counted in the frame size.</li>
<li><b>Destination MAC</b> (6 bytes): who the frame is for. It comes <b>first</b>, and that's no accident: from the very first bytes received, a card knows whether the frame concerns it, and a switch can start deciding where to send it.</li>
<li><b>Source MAC</b> (6 bytes): who sent it. This is the field the switch uses to learn who is where.</li>
<li><b>Type</b> (2 bytes, also called EtherType): what the frame carries, so the receiving device's system knows which protocol to hand it to. <code>0x0800</code> means IPv4, <code>0x0806</code> means ARP.</li>
<li><b>Data</b> (46 to 1500 bytes): the content, usually an IP packet. The 1500-byte maximum is called Ethernet's <b>MTU</b>; a bigger packet must be split. If the data is shorter than 46 bytes, padding is added so the frame reaches the minimum size of 64 bytes.</li>
<li><b>FCS</b> (4 bytes, Frame Check Sequence): an error-check code, placed at the end.</li></ul>

<h3>The FCS: why bother with an error check?</h3>
<p>A cable is not perfect. An electric motor nearby, a damaged or overly long cable, a badly crimped plug: a single disturbance is enough for a 0 bit to be read as a 1. Without a check, the network card would pass on corrupted data without knowing it.</p>
<p>Before sending the frame, the sender runs a mathematical calculation over its entire content (a calculation called CRC) and stores the result in the FCS. On arrival, the receiver runs exactly the same calculation on what it received. If its result matches the FCS, the frame is intact. If it differs, at least one bit was damaged on the way, and the frame is <b>dropped</b>, without further ado.</p>
<p>Ethernet doesn't warn anyone and doesn't resend anything: it detects, it doesn't correct. If the lost data mattered, the upper layers will notice and ask for it again (TCP can do this, as we'll see in chapter 8). On real equipment, a rising CRC error counter is a classic sign of a faulty cable.</p>
<p class="small">The simulator never loses or damages a frame: the Exchanges tab therefore shows the MAC addresses and the type, but not the preamble or the FCS, which would have nothing interesting to show.</p>

<h3>A new envelope at every router</h3>
<p>Here is the point that surprises people most at first. An Ethernet frame only travels <b>within a single local network</b>, from one card to another. When a packet has to cross a router, the router <b>removes the frame</b> that brought it, reads the IP packet, then puts it into a <b>new frame</b>, with new MAC addresses (its own as the source, the next device's as the destination). The IP packet, meanwhile, keeps its source and destination IP addresses from one end of the journey to the other (except with NAT, which we'll see in chapter 12).</p>
<div class="analogy"><b>✉️ An envelope inside an envelope</b><br>The IP packet is the letter with the final address. The frame is an <b>outer envelope</b> that only says “from house no. 10 to house no. 20 on this street”. Each time the mail changes street (through a router), the <b>outer envelope is replaced</b>, but the letter inside stays the same.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Frame = <b>destination</b>, <b>source</b>, <b>type</b>, <b>data</b>, <b>FCS</b> (preceded by a preamble).</li>
<li>The <b>FCS</b> detects a damaged frame, which is then dropped.</li>
<li>MAC addresses change at every router; IP addresses stay the same end to end.</li></ul></div>` },
    {
      id: 'switch', title: 'The switch: learning, filtering, flooding', html: () => `
<p>The <b>switch</b> connects devices on the same local network. Its job fits in one sentence: for each frame received, send it only where its recipient is. To do that, it reads the destination MAC address… but how does it know who is plugged in where? Nobody tells it: <b>it learns by itself</b>, by watching the traffic.</p>
${diagSwitch({ before: 'First time: B unknown → sends everywhere', after: 'Then: it has learned → only to B' })}

<h3>The MAC table</h3>
<p>The switch keeps a <b>MAC address table</b> up to date: for each address it has seen, the port behind which it sits. At start-up, this table is empty. For every frame that arrives, it always performs the same operations, in this order:</p>
<ol class="steps">
<li><b>Learning</b>: it reads the <b>source</b> MAC and notes “this address is behind the port the frame just came in on”. If the address was already known, it refreshes the entry (and updates the port if the device has moved to another socket).</li>
<li>It reads the <b>destination</b> MAC and looks it up in its table:
<ul><li><b>Forwarding</b>: the destination is known, behind another port → it sends the frame out of <b>that port only</b>.</li>
<li><b>Filtering</b>: the destination is known, but behind the incoming port → it has already received the frame, so the switch sends it nowhere.</li>
<li><b>Flooding</b>: the destination is unknown, or it's a broadcast → it sends the frame out of <b>every port except the incoming one</b>.</li></ul></li></ol>
<p>Note the asymmetry: the switch <b>learns</b> from the source address and <b>decides</b> from the destination address.</p>

<h3>Step-by-step example</h3>
<p>A brand-new switch, three PCs: A on port 1, B on port 2, C on port 3. Let's follow four frames:</p>
<table class="cmp"><tr><th>Frame</th><th>What the switch learns</th><th>Decision</th><th>Table afterwards</th></tr>
<tr><td>A → B</td><td>A is on port 1</td><td class="ko">B unknown: flood to ports 2 and 3</td><td>A: 1</td></tr>
<tr><td>B → A</td><td>B is on port 2</td><td class="ok">A known: send out of port 1 only</td><td>A: 1, B: 2</td></tr>
<tr><td>A → B</td><td>A is on port 1 (refreshed)</td><td class="ok">B known: send out of port 2 only</td><td>A: 1, B: 2</td></tr>
<tr><td>C → broadcast</td><td>C is on port 3</td><td class="ko">broadcast: flood to ports 1 and 2</td><td>A: 1, B: 2, C: 3</td></tr></table>
<p>During the first frame, C therefore received a frame that wasn't meant for it. No big deal: its network card sees that the destination address is not its own and ignores it. And as soon as B has replied, the switch knows where it is: flooding won't happen again for B.</p>
<p class="small">Filtering happens when several devices are reachable through the same port: for example when a second switch, with several PCs, is plugged into that port. If two of those PCs talk to each other, the frame arrives through the uplink port, and the destination is known behind that same port: the first switch has nothing to do.</p>

<h3>Ageing of entries</h3>
<p>Devices move: you unplug a laptop, plug it in elsewhere, replace a PC. A table that kept everything forever would end up full of wrong information. Real switches therefore forget an entry when they haven't seen a frame from that address for a certain time: this is <b>ageing</b>. On many switches the default is 300 seconds. Each new frame from the device resets its timer. If the entry has expired, no harm done: the next frame to that device will be flooded, it will reply, and the switch will learn it again.</p>
<p>In the simulator, the <b>Age</b> column of the MAC table shows how long ago each address was last seen: you can watch it reset to zero with every new frame. To keep things simple, the simulator itself never removes entries.</p>

<h3>A switch doesn't need an IP address</h3>
<p>All this work is done with MAC addresses, at layer 2. The switch never opens the IP packet, and it needs no IP address to work: that's why there is no IP box on a switch in the simulator. (Professional “managed” switches sometimes have an IP, but only so an administrator can connect to them and configure them, not to move frames along.)</p>
<div class="analogy"><b>🛎️ Like a new building concierge</b><br>A new concierge knows nobody. For a parcel addressed to “Mr B”, he knocks on every door. But each time someone hands him a parcel, he remembers which flat they live in. After a few days, he delivers straight to the right door. And if he doesn't see someone for weeks, he ends up forgetting them.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The switch <b>learns</b> from the <b>source</b> MAC and <b>decides</b> from the <b>destination</b> MAC.</li>
<li>Known destination → one port. Unknown or broadcast → <b>flooding</b>. Same port → <b>filtering</b>.</li>
<li>Entries <b>age</b> and disappear if the device stays silent too long.</li></ul></div>` },
    {
      id: 'domains', title: 'Hub, switch, collisions and broadcast domains', html: () => `
<p>Why is the switch so clever, when it would be simpler to send every frame everywhere? To understand, we need a short detour through its ancestor, the <b>hub</b>, and through two notions you'll meet in every networking course: the <b>collision domain</b> and the <b>broadcast domain</b>. It's a bit abstract; take the time to look closely at the diagrams.</p>

<h3>The hub: everyone hears everything</h3>
<p>A <b>hub</b> is a very simple device that works at layer 1 (physical): it reads no addresses at all. Any signal received on one port is copied, as is, to all the other ports. It is as if every device were plugged into the same wire.</p>
<p>The consequence: if two devices talk at the same time, their signals mix on the wire and become unreadable. That's a <b>collision</b>. To live with it, original Ethernet uses a politeness rule called <b>CSMA/CD</b>: listen before talking; if someone is already talking, wait; if a collision happens anyway (two devices started at the same moment), each one stops, waits a random delay, then tries again. It works, but the more devices there are, the more frequent the collisions, and the slower the network.</p>
<p>The set of devices whose frames can collide forms a <b>collision domain</b>. With a hub, all its ports share one single domain.</p>
${diagHubSwitch({ hubT: 'Hub: a single collision domain', swT: 'Switch: one collision domain per port', hubB: 'half duplex: one at a time', swB: 'full duplex: no more collisions' })}

<h3>The switch splits collision domains</h3>
<p>The switch, on the other hand, usually receives each frame in full, holds it in memory for a moment and sends it out of the right port only. Two PCs can therefore send at the same time on two different ports: their frames never meet on the same wire. Each switch port forms its own collision domain.</p>

<h3>Half duplex and full duplex</h3>
<ul>
<li>In <b>half duplex</b>, a device can send <b>or</b> receive, but not both at once, like with a walkie-talkie. It's mandatory with a hub, where the wire is shared.</li>
<li>In <b>full duplex</b>, it can send <b>and</b> receive at the same time, like on the phone. That's possible between a device and a switch port, because the cable joins only those two devices and can carry both directions at once: at 10 and 100 Mb/s, one pair of wires is dedicated to each direction; at gigabit speed, both directions travel at the same time over the same pairs, and the electronics can tell them apart. There can then be no collision at all, and CSMA/CD is no longer needed.</li></ul>
<p>Today, hubs have practically disappeared and practically all links to a switch run in full duplex: collisions have become mostly a historical notion, but they're still on the syllabus because they explain why the switch replaced the hub. The simulator doesn't offer a hub, by the way.</p>
<p class="small">Both ends of a cable must agree on the mode. If one is in full duplex and the other in half duplex (a “duplex mismatch”), the link works, but slowly and with lots of errors: a troubleshooting classic on real equipment.</p>

<h3>The broadcast domain</h3>
<p>The switch splits collisions, but it does <b>not</b> split broadcasts: a frame to <code>ff:ff:ff:ff:ff:ff</code> is flooded out of all its ports. And if several switches are connected together, it crosses every switch. The set of devices reached by a broadcast is called a <b>broadcast domain</b>. In practice, it is exactly what chapter 1 called a “local network”.</p>
<p>What stops a broadcast is the <b>router</b>. It never forwards a broadcast frame to another network. Each router interface therefore bounds a separate broadcast domain.</p>
${diagBcastDomain({ d1: 'Broadcast domain 1', d2: 'Broadcast domain 2', caption: 'The switch spreads broadcasts, the router stops them' })}
<p>Why care? Because every broadcast disturbs every device in the domain. In a network of a few dozen machines, it's negligible. In a domain of several hundred or thousand devices, the background noise of broadcasts becomes a nuisance, and a fault or a loop can paralyse everything at once. That's why large networks are split into several small ones, connected by routers, or into VLANs (chapter 17).</p>

<h3>Counting domains</h3>
<table class="cmp"><tr><th>Situation</th><th>Collision domains</th><th>Broadcast domains</th></tr>
<tr><td>4 PCs on a hub</td><td>1</td><td>1</td></tr>
<tr><td>4 PCs on a switch</td><td>4 (one per port in use)</td><td>1</td></tr>
<tr><td>2 switches with 3 PCs each, joined by a router</td><td>8 (6 PC-switch links + 2 switch-router links)</td><td>2 (one per router interface)</td></tr></table>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Hub</b>: copies everything everywhere, a single collision domain, half duplex.</li>
<li><b>Switch</b>: one collision domain per port, full duplex, but a single broadcast domain.</li>
<li><b>Router</b>: stops broadcasts; each interface = one broadcast domain.</li></ul></div>` },
    {
      id: 'observe', title: 'Watching it in the simulator, quiz and recap', html: () => `
<p>Enough theory: everything we've just seen can be observed in the simulator. Here is where to look, and what to expect.</p>

<h3>Where to look</h3>
<ul>
<li><b>A device's MAC</b>: in its settings panel in Design mode, or with the <code>ipconfig /all</code> command in its terminal: it's the <code>Physical Address</code> line (Windows' name for the MAC), a few lines above the IP. Windows writes it with dashes, for example <code>02-15-12-e6-14-4c</code>. A plain <code>ipconfig</code>, without <code>/all</code>, doesn't show it.</li>
<li><b>A switch's MAC table</b>: in Simulation mode, open the switch's window. It has a single tab, <b>MAC table</b>, with four columns: the MAC address, the port it was seen on, the matching device and the age of the entry.</li>
<li><b>Frames received and sent</b>: in a PC's window, the <b>Exchanges</b> tab lists every frame. Click a line to see the details layer by layer: the Ethernet part shows the source MAC, the destination MAC (marked broadcast where relevant) and the type, <code>0x0806</code> for ARP or <code>0x0800</code> for IPv4.</li>
<li>For a PC or a router, the <b>Tables</b> tab shows other tables (ARP, routing…), which we'll study in the next chapters.</li></ul>
${diagMacTab({ win: 'Switch1 — MAC table', cMac: 'MAC address', cDev: 'Device', cAge: 'Age', note: 'Example: your MAC addresses will be different (they are picked at random).' })}

<h3>What happens during a ping, frame by frame</h3>
<p>Take three PCs on a brand-new switch: PC1, PC2 and PC3. From PC1, run <code>ping 192.168.1.12</code> (PC2's IP). Here's what happens, with a little preview of chapter 3:</p>
<ol class="steps">
<li>PC1 knows PC2's IP but not its MAC. It sends an <b>ARP request by broadcast</b>. The switch learns PC1's MAC, then floods the frame: PC2 <b>and PC3</b> receive it.</li>
<li>PC2 answers PC1 by <b>unicast</b>. The switch learns PC2's MAC and, since it already knows PC1, sends the reply out of PC1's port only.</li>
<li>The pings (ICMP requests and replies) then travel by unicast between PC1 and PC2. PC3 sees nothing more.</li></ol>
<p>At the end, the MAC table contains PC1 and PC2, but <b>not PC3</b>: it never sent anything, so the switch never saw its address as a source. That's the best proof that the switch learns only from the source address.</p>
<div class="tryit"><b>🎯 Exercise: the switch learns</b><p>The exercise network contains exactly these three PCs. Open Switch1's MAC table (empty at first), run <code>ping 192.168.1.12</code> from PC1 and watch the table fill up. Then check PC3's Exchanges: did it receive the ping? And the very first frame, the ARP request?</p><button class="primary" data-ex="1">Load the exercise</button></div>

<div class="keypoint"><b>Chapter recap</b><ul>
<li>The <b>MAC address</b> (48 bits, hexadecimal, OUI + unique number) identifies a network card; it is used to deliver <b>within the local network</b>.</li>
<li>Destinations: <b>unicast</b> (one card), <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code> (the whole local network), <b>multicast</b> (a group).</li>
<li>The <b>Ethernet frame</b>: preamble, destination MAC, source MAC, type, data, FCS. The FCS detects damaged frames.</li>
<li>The <b>switch</b> learns from the source, decides from the destination: forwarding, filtering or flooding. Its entries age.</li>
<li>Hub = one collision domain; switch = one per port. The broadcast domain ends at the <b>router</b>.</li></ul></div>
<div data-quiz></div>`, quiz: QUIZ.en },
  ],
};

export default {
  id: 'ethernet', icon: '🔌',
  title: { fr: 'Ethernet, adresse MAC et switch', en: 'Ethernet, MAC address and switch' },
  summary: { fr: 'L\'adresse MAC, la trame Ethernet et son contrôle d\'erreur, le switch qui apprend qui est où, et les domaines de collision et de broadcast.', en: 'The MAC address, the Ethernet frame and its error check, the switch that learns who is where, and collision and broadcast domains.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : le switch apprend', en: 'Exercise: the switch learns' },
      text: { fr: 'Passe en Simulation et ouvre la fenêtre de Switch1 (onglet Table MAC) : elle est vide. Depuis le terminal de PC1, fais « ping 192.168.1.12 ». Regarde la table se remplir. Question : PC3 a-t-il reçu le ping ? Et la toute première trame (ARP) ? Vérifie dans les Échanges de PC3.', en: 'Go to Simulation and open Switch1\'s window (MAC table tab): it is empty. From PC1\'s terminal, run “ping 192.168.1.12”. Watch the table fill up. Question: did PC3 receive the ping? And the very first frame (ARP)? Check PC3\'s Exchanges.' },
      build: topo => {
        const sw = topo.addNode('switch', 450, 270); sw.name = 'Switch1';
        const pcs = [['PC1', 220, 130, '192.168.1.11'], ['PC2', 680, 130, '192.168.1.12'], ['PC3', 450, 470, '192.168.1.13']];
        for (const [n, x, y, ip] of pcs) { const p = topo.addNode('pc', x, y); p.name = n; p.ifaces[0].ip = ip; topo.connect(p, sw); }
      },
    },
  },
};
