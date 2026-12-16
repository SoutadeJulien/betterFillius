// Chapitre 5 — Le routage : décision, table de routage, plus long préfixe, routes statiques, route de retour, route par défaut
import { svg, txt, box, cable, arrow, dev, zone, step, C } from './kit.js';
import { threeNetworks } from './scenes.js';

/** petit terminal : lines = [texte, couleur?] */
const term = (x, y, w, lines, lh = 17) => box(x, y, w, 22 + lines.length * lh, '#0b1220', null, 10)
  + lines.map(([s, col], i) => txt(x + 12, y + 22 + i * lh, s.replace(/ /g, '\u00a0'), { anchor: 'start', mono: true, size: 10, fill: col || '#e2e8f0' })).join('');

/** tableau : cols = positions x (début de colonne), rows[0] = en-tête ; chaque cellule = texte ou [texte, couleur] */
const grid = (x, y, w, cols, rows, title, col = '#cbd5e1') => {
  const top = title ? 30 : 8;
  let out = box(x, y, w, top + 26 + (rows.length - 1) * 24 + 8, '#fff', col, 10);
  if (title) out += txt(x + w / 2, y + 20, title, { weight: 700, size: 12 });
  out += box(x + 8, y + top, w - 16, 24, '#f1f5f9', null, 4);
  rows.forEach((r, i) => r.forEach((c, j) => {
    const [s, fill] = Array.isArray(c) ? c : [c, i ? '#0f172a' : C.muted];
    out += txt(x + cols[j], y + top + 16 + i * 24 + (i ? 2 : 0), s, i ? { anchor: 'start', mono: true, size: 10.5, fill } : { anchor: 'start', size: 10.5, weight: 700, fill });
  }));
  return out;
};

// La décision du routeur, étape par étape
const diagDecision = L => {
  const b = (x, y, n, lines, col = C.blue) => `${box(x, y, 210, 74, col + '12', col, 10)}${step(x + 18, y + 19, n, col)}${txt(x + 36, y + 23, lines[0], { anchor: 'start', weight: 700, size: 11.5, fill: col })}${txt(x + 12, y + 44, lines[1], { anchor: 'start', size: 10.5, fill: C.slate })}${txt(x + 12, y + 62, lines[2], { anchor: 'start', size: 10.5, fill: lines[3] ? C.red : C.slate })}`;
  return svg(680, 210, `
  ${b(8, 14, '1', L.s1, C.blue)}${b(235, 14, '2', L.s2, C.blue)}${b(462, 14, '3', L.s3.slice(0, 3).concat(true), C.orange)}
  ${b(462, 122, '4', L.s4.concat(true), C.orange)}${b(235, 122, '5', L.s5, C.green)}${b(8, 122, '6', L.s6, C.green)}
  ${arrow(219, 51, 233, 51, 'slate', { dash: false, w: 2 })}${arrow(446, 51, 460, 51, 'slate', { dash: false, w: 2 })}
  ${arrow(567, 89, 567, 120, 'slate', { dash: false, w: 2 })}${arrow(460, 159, 446, 159, 'slate', { dash: false, w: 2 })}${arrow(233, 159, 219, 159, 'slate', { dash: false, w: 2 })}
`);
};

// La table de routage de R1 (réseau à trois rues), telle que l'affiche « route print »
const RP_LINE = '='.repeat(72);
const rp = (d, m, g, i) => d.padStart(19) + m.padStart(17) + g.padStart(18) + i.padStart(17);
const RP_HEAD = rp('Network Destination', 'Netmask', 'Gateway', 'Interface');
const diagTable = L => svg(680, 350, `
  ${zone(8, 10, 190, 92, C.blue, '192.168.1.0/24')}${zone(245, 10, 190, 92, C.purple, '10.0.0.0/24')}${zone(482, 10, 190, 92, C.green, '192.168.3.0/24')}
  ${cable(90, 64, 220, 64)}${cable(220, 64, 460, 64)}${cable(460, 64, 590, 64)}
  ${dev('pc', 90, 62, '', '', 40)}${dev('router', 220, 64, '', '', 44)}${dev('router', 460, 64, '', '', 44)}${dev('pc', 590, 62, '', '', 40)}
  ${txt(90, 96, 'PC-A', { weight: 700, size: 11 })}${txt(220, 98, 'R1', { weight: 700, size: 11 })}${txt(460, 98, 'R2', { weight: 700, size: 11 })}${txt(590, 96, 'PC-C', { weight: 700, size: 11 })}
  ${txt(178, 52, '.1', { mono: true, size: 10, fill: C.blue, weight: 700 })}${txt(262, 52, '.1', { mono: true, size: 10, fill: C.purple, weight: 700 })}${txt(418, 52, '.2', { mono: true, size: 10, fill: C.purple, weight: 700 })}${txt(502, 52, '.1', { mono: true, size: 10, fill: C.green, weight: 700 })}
  ${term(8, 116, 456, [
    ['R1>route print', '#ffffff'], [RP_LINE, '#64748b'], ['IPv4 Route Table', '#cbd5e1'], [RP_LINE, '#64748b'], ['Active Routes:', '#cbd5e1'],
    [RP_HEAD, '#94a3b8'],
    [rp('192.168.1.0', '255.255.255.0', 'On-link', '192.168.1.1'), '#93c5fd'],
    [rp('10.0.0.0', '255.255.255.0', 'On-link', '10.0.0.1'), '#c4b5fd'],
    [rp('192.168.3.0', '255.255.255.0', '10.0.0.2', '10.0.0.1'), '#fbbf24'],
    [RP_LINE, '#64748b'],
  ])}
  ${txt(476, 240, L.conn1, { anchor: 'start', size: 11, fill: C.blue, weight: 600 })}${txt(476, 257, L.conn2, { anchor: 'start', size: 11, fill: C.purple, weight: 600 })}${txt(476, 274, L.stat, { anchor: 'start', size: 11, fill: C.orange, weight: 700 })}
  ${txt(340, 336, L.note, { size: 11, fill: C.slate })}
`);

// La correspondance la plus longue
const diagLpm = L => {
  const rows = [['0.0.0.0/0', 0, L.isp, true], ['10.0.0.0/8', 8, 'R2', true], ['10.1.0.0/16', 16, 'R3', true], ['10.1.2.0/24', 24, 'R4', true], ['10.1.3.0/24', 24, 'R5', false]];
  const cell = 7;
  return svg(680, 250, `
  ${txt(14, 26, L.dst, { anchor: 'start', weight: 700, size: 12, fill: C.slate })}${txt(200, 26, '10.1.2.77', { anchor: 'start', mono: true, weight: 700, size: 13, fill: C.blue })}
  ${rows.map(([r, len, via, ok], i) => {
    const y = 50 + i * 36, win = i === 3;
    let bar = '';
    for (let k = 0; k < 32; k++) bar += `<rect x="${200 + k * cell}" y="${y}" width="${cell - 1}" height="18" rx="1.5" fill="${k < len ? (ok ? (win ? C.green : '#86efac') : (k === len - 1 ? C.red : '#86efac')) : '#e2e8f0'}"/>`;
    return `${win ? box(8, y - 8, 664, 34, '#dcfce7', C.green, 8) : ''}${txt(16, y + 14, r, { anchor: 'start', mono: true, size: 11, weight: win ? 700 : 400 })}${txt(120, y + 14, '→ ' + via, { anchor: 'start', size: 11, fill: C.slate })}${bar}${txt(436, y + 14, ok ? '✔ ' + L.match + ' (' + len + ' bits)' : '✘ ' + L.nomatch, { anchor: 'start', size: 11, weight: 600, fill: ok ? C.green : C.red })}${win ? txt(664, y + 14, L.win, { anchor: 'end', size: 11, weight: 700, fill: C.green }) : ''}`;
  }).join('')}
  ${txt(340, 240, L.note, { size: 11, fill: C.slate })}
`);
};

// Route statique : il manque un réseau à R1
const diagStatic = L => svg(680, 260, `
  ${zone(8, 30, 170, 170, C.blue, '192.168.1.0')}${zone(255, 30, 170, 170, C.purple, '10.0.0.0')}${zone(502, 30, 170, 170, C.green, '192.168.3.0')}
  ${cable(90, 120, 215, 120)}${cable(215, 120, 465, 120)}${cable(465, 120, 590, 120)}
  ${dev('pc', 90, 120, 'PC-A', '', 50)}${dev('router', 215, 120, 'R1', '', 54)}${dev('router', 465, 120, 'R2', '', 54)}${dev('pc', 590, 120, 'PC-C', '', 50)}
  ${txt(215, 82, '?', { size: 26, weight: 800, fill: C.red })}
  ${box(80, 212, 520, 38, '#fff7ed', '#fdba74', 10)}${txt(340, 236, L.route, { mono: true, size: 12, weight: 700, fill: '#9a3412' })}
`);

// Prochain saut → interface de sortie
const diagNextHop = L => svg(680, 150, `
  ${box(10, 30, 200, 70, '#fff7ed', C.orange, 10)}${txt(110, 54, L.b1a, { size: 11, weight: 700, fill: '#9a3412' })}${txt(110, 74, '192.168.3.0/24', { mono: true, size: 10.5 })}${txt(110, 90, L.b1b, { mono: true, size: 10.5 })}
  ${arrow(212, 65, 238, 65, 'slate', { dash: false, w: 2 })}
  ${box(240, 30, 200, 70, '#f5f3ff', C.purple, 10)}${txt(340, 54, L.b2a, { size: 11, weight: 700, fill: C.purple })}${txt(340, 74, L.b2b, { size: 10.5, fill: C.slate })}${txt(340, 90, '10.0.0.0/24 → eth1', { mono: true, size: 10.5 })}
  ${arrow(442, 65, 468, 65, 'slate', { dash: false, w: 2 })}
  ${box(470, 30, 200, 70, '#ecfdf5', C.green, 10)}${txt(570, 54, L.b3a, { size: 11, weight: 700, fill: C.green })}${txt(570, 74, L.b3b, { size: 10.5, fill: C.slate })}${txt(570, 90, L.b3c, { size: 10.5, fill: C.slate })}
  ${txt(340, 132, L.note, { size: 11, fill: C.slate })}
`);

// La route de retour
const diagReturn = L => svg(680, 240, `
  ${cable(70, 110, 610, 110)}
  ${dev('pc', 70, 110, 'PC-A', '', 50)}${dev('router', 250, 110, 'R1', '', 54)}${dev('router', 430, 110, 'R2', '', 54)}${dev('pc', 610, 110, 'PC-C', '', 50)}
  ${arrow(90, 66, 590, 66, 'green', { dash: false })}${txt(340, 54, L.go, { size: 11.5, weight: 700, fill: C.green })}
  ${arrow(590, 158, 450, 158, 'red', { dash: false })}${txt(446, 167, '✘', { size: 18, weight: 800, fill: C.red, anchor: 'end' })}
  ${txt(340, 192, L.back, { size: 11.5, weight: 700, fill: C.red })}${txt(340, 216, L.fix, { size: 11.5, fill: C.slate })}
`);

// Les deux tables avant correction (colonnes de « route print », en notation /24 pour faire court)
const diagTwoTables = L => svg(680, 170, `
  ${grid(8, 10, 326, [12, 136, 230], [['Network Destination', 'Gateway', 'Interface'], ['192.168.1.0/24', 'On-link', '192.168.1.1'], ['10.0.0.0/24', 'On-link', '10.0.0.1'], [['192.168.3.0/24', C.green], ['10.0.0.2', C.green], ['10.0.0.1', C.green]]], L.r1, C.green)}
  ${grid(346, 10, 326, [12, 136, 230], [['Network Destination', 'Gateway', 'Interface'], ['10.0.0.0/24', 'On-link', '10.0.0.2'], ['192.168.3.0/24', 'On-link', '192.168.3.1'], [[L.missing, C.red], ['', C.red], ['', C.red]]], L.r2, C.red)}
`);

// Route par défaut : chez toi et en entreprise
const diagDefault = L => svg(680, 300, `
  ${txt(14, 22, L.home, { anchor: 'start', weight: 700, size: 12, fill: C.blue })}
  ${cable(60, 70, 230, 70)}${cable(230, 70, 420, 70)}${cable(420, 70, 600, 70)}
  ${dev('laptop', 60, 66, 'PC', '', 44)}${dev('router', 230, 70, L.box, '', 44)}${dev('router', 420, 70, L.isp, '', 44)}${dev('server', 600, 66, 'Internet', '', 44)}
  ${arrow(84, 46, 206, 46, 'orange', { dash: false, w: 2 })}${txt(145, 38, '0.0.0.0/0', { mono: true, size: 10, fill: C.orange, weight: 700 })}
  ${arrow(254, 46, 396, 46, 'orange', { dash: false, w: 2 })}${txt(325, 38, '0.0.0.0/0', { mono: true, size: 10, fill: C.orange, weight: 700 })}
  ${txt(420, 128, L.full, { size: 10.5, fill: C.muted, italic: true })}
  <line x1="14" y1="146" x2="666" y2="146" stroke="#e2e8f0" stroke-width="2"/>
  ${txt(14, 170, L.corp, { anchor: 'start', weight: 700, size: 12, fill: C.purple })}
  ${cable(80, 205, 260, 240)}${cable(80, 275, 260, 240)}${cable(260, 240, 440, 240)}${cable(440, 240, 600, 240)}
  ${dev('router', 80, 205, '', '', 36)}${dev('router', 80, 275, '', '', 36)}${dev('router', 260, 240, '', '', 40)}${dev('router', 440, 240, '', '', 40)}${dev('server', 600, 240, '', '', 40)}
  ${txt(120, 192, L.site1, { anchor: 'start', size: 10.5, weight: 700 })}${txt(120, 296, L.site2, { anchor: 'start', size: 10.5, weight: 700 })}
  ${txt(260, 280, L.core, { size: 10.5, weight: 700 })}${txt(440, 280, L.edge, { size: 10.5, weight: 700 })}${txt(600, 280, L.isp, { size: 10.5, weight: 700 })}
  ${arrow(110, 202, 228, 225, 'orange', { dash: false, w: 2 })}${arrow(110, 262, 228, 239, 'orange', { dash: false, w: 2 })}
  ${arrow(290, 222, 410, 222, 'orange', { dash: false, w: 2 })}${txt(350, 214, '0.0.0.0/0', { mono: true, size: 10, fill: C.orange, weight: 700 })}
  ${arrow(470, 222, 570, 222, 'orange', { dash: false, w: 2 })}${txt(520, 214, '0.0.0.0/0', { mono: true, size: 10, fill: C.orange, weight: 700 })}
`);

// La table de routage d'un PC : « route print » sur PC-A
const diagPcRoute = L => svg(680, 226, `
  ${term(14, 10, 456, [
    ['C:\\Users\\PC-A>route print', '#ffffff'], [RP_LINE, '#64748b'], ['IPv4 Route Table', '#cbd5e1'], [RP_LINE, '#64748b'], ['Active Routes:', '#cbd5e1'],
    [RP_HEAD, '#94a3b8'],
    [rp('192.168.1.0', '255.255.255.0', 'On-link', '192.168.1.10'), '#e2e8f0'],
    [rp('0.0.0.0', '0.0.0.0', '192.168.1.1', '192.168.1.10'), '#fbbf24'],
    [RP_LINE, '#64748b'],
  ])}
  ${txt(482, 134, L.l1, { anchor: 'start', size: 11, fill: C.slate, weight: 600 })}${txt(482, 151, L.l2, { anchor: 'start', size: 11, fill: '#b45309', weight: 700 })}
  ${txt(340, 212, L.note, { size: 11, fill: C.slate })}
`);

// L'agrégation de routes
const diagAgg = L => svg(680, 230, `
  ${['192.168.0.0/24', '192.168.1.0/24', '192.168.2.0/24', '192.168.3.0/24'].map((n, i) => `${box(470, 14 + i * 40, 196, 32, C.green + '18', C.green, 8)}${txt(568, 35 + i * 40, n, { mono: true, size: 10.5, fill: '#065f46' })}`).join('')}
  ${cable(150, 90, 330, 90)}${cable(330, 90, 466, 30)}${cable(330, 90, 466, 70)}${cable(330, 90, 466, 110)}${cable(330, 90, 466, 150)}
  ${dev('router', 150, 90, 'R1', '', 50)}${dev('router', 330, 90, 'R2', '', 50)}
  ${box(14, 180, 652, 40, '#fff7ed', '#fdba74', 10)}${txt(340, 205, L.route, { mono: true, size: 11.5, weight: 700, fill: '#9a3412' })}
  ${txt(150, 150, L.r1, { size: 10.5, fill: C.slate })}
`);

const LESSONS = {
  fr: [
    {
      id: 'decision', title: 'Le routeur et sa décision, pas à pas', html: () => `
<p class="lead">Jusqu'ici, le routeur faisait un peu figure de boîte magique : Alice lui confie un paquet, il se débrouille. Il est temps d'ouvrir la boîte. Ce qui se passe à l'intérieur est étonnamment simple, et c'est ce qui permet à Internet de fonctionner avec des milliers de routeurs qui ne se connaissent pas tous.</p>
<p>Un <b>routeur</b> est un appareil qui relie <b>plusieurs réseaux</b> (au moins deux) et qui fait passer les paquets de l'un à l'autre. Il a une interface, avec une adresse IP, dans chacun des réseaux qu'il relie. Sa seule question, pour chaque paquet, est : « <b>par où dois-je le faire sortir, et à qui dois-je le confier ?</b> ». Il ne connaît pas le chemin complet jusqu'à la destination : il connaît seulement le <b>prochain saut</b>. Le routeur suivant fera la même chose, et ainsi de suite. C'est ce qu'on appelle le routage <b>saut par saut</b>.</p>
<p>Voici ce que fait un routeur, dans l'ordre, chaque fois qu'une trame arrive sur une de ses interfaces :</p>
${diagDecision({ s1: ['Reçoit la trame', 'MAC destination = la sienne ?', 'sinon, il l\'ignore'], s2: ['Ouvre l\'enveloppe', 'retire l\'en-tête Ethernet,', 'lit l\'IP de destination'], s3: ['Vérifie le TTL', 'le TTL est-il supérieur à 1 ?', 'sinon : jeté + « TTL dépassé »'], s4: ['Consulte sa table', 'cherche la route la plus précise', 'aucune : jeté + « injoignable »'], s5: ['Retire 1 au TTL', 'et met à jour', 'l\'en-tête IP'], s6: ['Réemballe et envoie', 'ARP du prochain saut, puis', 'nouvelle trame en sortie'] })}
<ol class="steps">
<li><b>Il reçoit la trame.</b> Si elle est adressée à sa MAC (ou en broadcast), il la prend ; sinon, il l'ignore. Tu as vu au chapitre 3 pourquoi elle lui est adressée : l'expéditeur a fait un ARP pour sa passerelle.</li>
<li><b>Il ouvre l'enveloppe.</b> L'en-tête Ethernet a fini son travail, il est retiré. Le routeur lit l'<b>IP de destination</b> du paquet. Si c'est une de ses propres adresses, le paquet est pour lui (par exemple un ping vers le routeur) : il le traite lui-même et s'arrête là.</li>
<li><b>Il vérifie le TTL.</b> Si le paquet ne peut plus faire un saut de plus, il est jeté et l'expéditeur reçoit un « TTL dépassé » (chapitre 4).</li>
<li><b>Il consulte sa table de routage</b> pour trouver la meilleure route vers l'IP de destination. Cette table, c'est le cœur du chapitre. Si aucune route ne correspond, le paquet est jeté et l'expéditeur reçoit un « réseau de destination injoignable » (si c'était un ping, son terminal affiche <code>Reply from …: Destination net unreachable.</code>, avec l'adresse du routeur).</li>
<li><b>Il retire 1 au TTL</b> et met à jour l'en-tête IP en conséquence.</li>
<li><b>Il réemballe et envoie.</b> La route lui a donné une interface de sortie et, éventuellement, l'IP d'un routeur voisin (le prochain saut). Il fait un ARP pour trouver la MAC de ce prochain saut (ou de la destination elle-même si elle est dans un réseau qui lui est directement connecté), fabrique une trame neuve avec sa propre MAC en source, et l'envoie.</li>
</ol>
<p>Remarque ce qui ne change pas : les adresses IP source et destination. Le routeur ne les touche pas (sauf cas particulier du NAT, que tu verras au chapitre 12). Il ne modifie que le TTL, et il change complètement l'en-tête Ethernet.</p>
<div class="warn"><b>Un routeur ne transmet pas les broadcasts</b><br>Une trame envoyée à tout le monde (<code>ff:ff:ff:ff:ff:ff</code>), comme une requête ARP, s'arrête au routeur. C'est même une de ses fonctions essentielles : il découpe le réseau en zones plus petites, pour que le bavardage d'un réseau ne déborde pas sur les autres.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un routeur relie plusieurs réseaux, avec une interface et une IP dans chacun.</li>
<li>Il décide <b>saut par saut</b> : il ne connaît que la sortie et le prochain routeur, pas le chemin complet.</li>
<li>Pour chaque paquet : lire l'IP de destination, vérifier le TTL, consulter la table, décrémenter le TTL, réemballer dans une nouvelle trame.</li>
<li>Pas de route = paquet jeté + « réseau injoignable ».</li></ul></div>` },
    {
      id: 'table', title: 'La table de routage', html: () => `
<p>La table de routage, c'est la liste de tout ce que le routeur sait sur le monde. Chaque ligne, qu'on appelle une <b>route</b>, dit en substance : « pour aller vers <b>tel réseau</b>, sors par <b>telle interface</b>, et confie le paquet à <b>tel voisin</b> ». Prenons R1, dans le réseau à trois rues que tu retrouveras dans l'exercice.</p>
${diagTable({ conn1: '← connectée (On-link)', conn2: '← connectée (On-link)', stat: '← statique (via R2)', note: 'Une ligne = une route. Le routeur cherche la ligne qui correspond à l\'IP de destination du paquet.' })}
<p>C'est ce qu'affiche la commande <code>route print</code> (ou simplement <code>route</code>) dans le terminal de R1. Comme le reste du terminal, elle imite Windows : les titres sont en anglais. <i>IPv4 Route Table</i> veut dire « table de routage IPv4 », et <i>Active Routes</i> « routes actives ».</p>
<h3>Les colonnes, une par une</h3>
<ul>
<li><b>Network Destination</b> (réseau de destination) : l'adresse du réseau que la route permet de joindre, par exemple <code>192.168.3.0</code>. Attention, c'est une adresse de <b>réseau</b>, pas de machine.</li>
<li><b>Netmask</b> (le <b>masque</b>, ou <b>préfixe</b>) : indique quelle partie de l'adresse est la partie réseau, exactement comme au chapitre 1. <code>255.255.255.0</code> s'écrit aussi <code>/24</code> : les 24 premiers bits sont fixes. Ensemble, destination et masque désignent tout un bloc d'adresses : ici, de <code>192.168.3.0</code> à <code>192.168.3.255</code>.</li>
<li><b>Gateway</b> (la <b>passerelle</b>, ou <b>prochain saut</b>, <i>next hop</i>) : l'IP du routeur voisin à qui confier le paquet. Pour un réseau directement connecté, il n'y a pas de voisin à qui le confier : le routeur livre lui-même à la destination. La table affiche alors <code>On-link</code> (« sur le lien »).</li>
<li><b>Interface</b> : la porte de sortie, désignée par <b>sa propre adresse IP</b>. <code>10.0.0.1</code>, c'est l'interface de R1 branchée sur le réseau <code>10.0.0.0</code> (son <code>eth1</code>). Pour la route vers <code>192.168.3.0</code>, le paquet sort donc par <code>10.0.0.1</code> et part vers <code>10.0.0.2</code>.</li>
</ul>
<p>Il n'y a pas de colonne qui dit d'où vient la route, mais tu sais la deviner : une ligne <code>On-link</code> est un réseau <b>directement connecté</b> ; une ligne avec une adresse de passerelle a été apprise autrement (ici, écrite à la main).</p>
<h3>D'où viennent les routes ?</h3>
<p>Un routeur peut apprendre ses routes de quatre façons :</p>
<table class="cmp">
<tr><th>Source</th><th>Comment elle apparaît</th><th>Exemple</th></tr>
<tr><td><b>Connectée</b></td><td>Automatiquement, dès qu'une interface a une IP et un masque (et un câble branché). Le routeur sait qu'il est lui-même dans ce réseau.</td><td>R1 a <code>192.168.1.1/24</code> sur <code>eth0</code> → route vers <code>192.168.1.0/24</code> par <code>eth0</code>.</td></tr>
<tr><td><b>Statique</b></td><td>Écrite à la main par l'administrateur.</td><td>« <code>192.168.3.0/24</code> via <code>10.0.0.2</code> ».</td></tr>
<tr><td><b>Par défaut</b></td><td>Une route statique particulière, <code>0.0.0.0/0</code>, qui veut dire « tout le reste ». On lui consacre la dernière leçon.</td><td>« Tout le reste via la box ».</td></tr>
<tr><td><b>Dynamique</b></td><td>Apprise automatiquement : les routeurs discutent entre eux avec un protocole de routage (RIP, OSPF, BGP…) et s'échangent les réseaux qu'ils connaissent.</td><td>R2 annonce à R1 qu'il connaît <code>192.168.3.0/24</code>.</td></tr>
</table>
<p>Les routes connectées sont gratuites, mais elles ne suffisent jamais dès qu'il y a plus d'un routeur : R1 ne peut pas deviner qu'un réseau <code>192.168.3.0</code> existe derrière R2. Dans ce chapitre, on écrit les autres routes à la main (routes statiques). Le routage dynamique, indispensable dans les grands réseaux, fait l'objet du <b>chapitre 19</b> ; le simulateur, lui, ne le propose pas.</p>
<p class="small">Sur du vrai matériel, chaque ligne de la table commence souvent par une lettre qui indique sa source. Sur un routeur Cisco, par exemple, <code>C</code> veut dire connectée, <code>S</code> statique, <code>O</code> apprise par OSPF. Et si deux sources proposent une route vers le même réseau, le routeur fait confiance à la plus fiable selon un classement interne (on en reparle au chapitre 19).</p>
<div class="tryit"><b>🔎 Dans le simulateur</b><p>Ouvre la fenêtre d'un routeur, onglet <b>Tables</b>, pour voir sa table de routage. Ou tape <code>route print</code> dans son terminal : tu obtiens exactement la sortie ci-dessus. Change l'IP d'une interface et regarde la route connectée changer toute seule.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une route = <b>destination + masque</b> (un bloc d'adresses) → <b>passerelle</b> (prochain saut) et <b>interface</b> de sortie.</li>
<li>Routes <b>connectées</b> : automatiques, pour les réseaux où le routeur a une interface.</li>
<li>Routes <b>statiques</b> (à la main), <b>par défaut</b> (tout le reste), <b>dynamiques</b> (apprises par un protocole, chapitre 19).</li></ul></div>` },
    {
      id: 'lpm', title: 'La correspondance la plus longue', html: () => `
<p>Dans une vraie table, il arrive très souvent que <b>plusieurs routes correspondent</b> à la même destination. Par exemple, une route pour tout <code>10.0.0.0/8</code> et une autre, plus précise, pour <code>10.1.2.0/24</code>. Laquelle choisir ? La règle est universelle, tous les routeurs du monde l'appliquent : on prend la route la <b>plus précise</b>, c'est-à-dire celle qui a le <b>préfixe le plus long</b>. En anglais : <i>longest prefix match</i>.</p>
<h3>Quand une route « correspond-elle » ?</h3>
<p>Une route correspond à une IP si cette IP fait partie du bloc d'adresses de la route. Pour le vérifier, on applique le masque de la route à l'IP (comme au chapitre 1, on garde la partie réseau et on met le reste à zéro) et on compare avec la destination de la route.</p>
<p>Exemple avec l'IP <code>10.1.2.77</code> et la route <code>10.1.2.0/24</code> : on garde les 24 premiers bits, soit les trois premiers octets, ce qui donne <code>10.1.2.0</code>. C'est égal à la destination de la route : elle correspond. Avec la route <code>10.1.3.0/24</code> : on obtient toujours <code>10.1.2.0</code>, qui est différent de <code>10.1.3.0</code> : elle ne correspond pas.</p>
<h3>Un exemple complet</h3>
<p>Voici la table d'un routeur d'entreprise (les prochains sauts sont simplifiés en noms de routeurs). Un paquet arrive pour <code>10.1.2.77</code>. Testons chaque route :</p>
${diagLpm({ dst: 'Destination du paquet :', isp: 'FAI', match: 'correspond', nomatch: 'ne correspond pas', win: 'gagnante', note: 'Une case = un bit qui doit correspondre (rouge : le bit qui diffère). Barre longue = route précise.' })}
<ul>
<li><code>0.0.0.0/0</code> : masque de 0 bit, on ne garde rien. Toute adresse correspond. C'est la route par défaut.</li>
<li><code>10.0.0.0/8</code> : on garde le 1er octet : <code>10.0.0.0</code>. Correspond (8 bits).</li>
<li><code>10.1.0.0/16</code> : on garde 2 octets : <code>10.1.0.0</code>. Correspond (16 bits).</li>
<li><code>10.1.2.0/24</code> : on garde 3 octets : <code>10.1.2.0</code>. Correspond (24 bits).</li>
<li><code>10.1.3.0/24</code> : <code>10.1.2.0</code> ≠ <code>10.1.3.0</code>. Ne correspond pas.</li>
</ul>
<p>Quatre routes correspondent. La plus longue est le <code>/24</code> : le paquet part vers <b>R4</b>. Les autres routes ne sont pas fausses, elles sont juste moins précises.</p>
<p>Essaie maintenant de deviner toi-même, avec la même table :</p>
<table class="cmp">
<tr><th>Destination</th><th>Routes qui correspondent</th><th>Gagnante</th></tr>
<tr><td><code>10.1.9.4</code></td><td>/0, /8, /16</td><td class="ok"><code>10.1.0.0/16</code> → R3</td></tr>
<tr><td><code>10.1.3.200</code></td><td>/0, /8, /16, <code>10.1.3.0/24</code></td><td class="ok"><code>10.1.3.0/24</code> → R5</td></tr>
<tr><td><code>10.200.0.1</code></td><td>/0, /8</td><td class="ok"><code>10.0.0.0/8</code> → R2</td></tr>
<tr><td><code>172.16.5.5</code></td><td>/0 seulement</td><td class="ok"><code>0.0.0.0/0</code> → FAI</td></tr>
</table>
<h3>Pourquoi cette règle est logique</h3>
<p>Une route plus précise est une exception à une règle plus générale. « Tout ce qui commence par <code>10.</code> est chez R2, <b>sauf</b> <code>10.1.x.x</code> qui est chez R3, <b>sauf</b> <code>10.1.2.x</code> qui est chez R4. » Ça permet d'écrire des tables courtes : une route large pour le cas général, quelques routes précises pour les exceptions. Et c'est aussi ce qui fait marcher la route par défaut : comme son préfixe fait 0 bit, elle perd toujours face à n'importe quelle autre route qui correspond. Elle ne sert que quand il n'y a rien d'autre.</p>
<p>Le même principe vaut pour un PC : sa route vers son propre réseau (un <code>/24</code>, par exemple) l'emporte sur sa route par défaut (<code>/0</code>) pour les voisins de sa rue. C'est exactement la décision « même rue ou pas ? » du chapitre 1, formulée en table de routage.</p>
<div class="warn"><b>Ce n'est pas l'ordre des lignes qui compte</b><br>Un débutant croit souvent que le routeur prend la première ligne qui correspond. Non : il prend la plus <b>précise</b>, où qu'elle soit dans la table. Le simulateur applique cette règle, comme les vrais routeurs.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une route correspond si (IP ET masque de la route) = destination de la route.</li>
<li>Si plusieurs routes correspondent, on prend celle au <b>préfixe le plus long</b> (la plus précise).</li>
<li>La route par défaut (<code>/0</code>) correspond à tout mais perd contre toutes les autres.</li></ul></div>` },
    {
      id: 'static', title: 'Routes statiques : prochain saut et interface de sortie', html: () => `
<p>Ajoutons un troisième réseau. <b>R1</b> connaît <code>192.168.1.0</code> et <code>10.0.0.0</code> (ses deux interfaces lui donnent ces routes connectées), mais il n'a <b>aucune idée</b> que <code>192.168.3.0</code> existe derrière R2. Si PC-A envoie un paquet à PC-C, R1 cherchera dans sa table, ne trouvera rien, jettera le paquet et répondra « réseau de destination injoignable ». Dans le terminal de PC-A, ça donne <code>Reply from 192.168.1.1: Destination net unreachable.</code> (« réponse de 192.168.1.1 : réseau de destination injoignable »).</p>
${diagStatic({ route: 'Sur R1 : 192.168.3.0 / 255.255.255.0 → via 10.0.0.2' })}
<p>On lui ajoute donc une <b>route statique</b> : « pour aller vers <code>192.168.3.0/24</code>, confie le paquet à <code>10.0.0.2</code> ». <code>10.0.0.2</code>, c'est l'adresse de R2 <b>dans le réseau que R1 et R2 partagent</b>.</p>
<div class="keypoint"><b>Une route statique = 3 informations</b><ul>
<li><b>Réseau de destination</b> : <code>192.168.3.0</code></li>
<li><b>Masque</b> : <code>255.255.255.0</code></li>
<li><b>Prochain saut</b> : l'IP du routeur voisin, qui doit se trouver dans un réseau <b>directement connecté</b> (ici <code>10.0.0.2</code>, dans <code>10.0.0.0/24</code>).</li></ul></div>
<h3>Prochain saut et interface de sortie</h3>
<p>Tu remarques qu'on n'a pas indiqué d'interface. Le routeur la déduit lui-même, avec un raisonnement en deux temps :</p>
${diagNextHop({ b1a: 'Route statique', b1b: 'via 10.0.0.2', b2a: 'Où est 10.0.0.2 ?', b2b: 'route connectée :', b3a: 'Résultat', b3b: 'sortir par eth1, trame', b3c: 'vers la MAC de 10.0.0.2', note: 'Le prochain saut dit « à qui » ; l\'interface de sortie dit « par où ». L\'un découle de l\'autre.' })}
<ol class="steps">
<li>La route dit : le prochain saut est <code>10.0.0.2</code>.</li>
<li>Le routeur se demande : « Et <code>10.0.0.2</code>, comment je le joins ? ». Il regarde ses routes connectées : <code>10.0.0.2</code> est dans <code>10.0.0.0/24</code>, branché sur <code>eth1</code>.</li>
<li>Donc le paquet sortira par <code>eth1</code>, dans une trame adressée à la MAC de <code>10.0.0.2</code> (qu'il trouvera par ARP).</li>
</ol>
<p>Voilà pourquoi le prochain saut <b>doit</b> être dans un réseau directement connecté. Si tu écrivais « via <code>192.168.3.1</code> » sur R1 (l'autre interface de R2), R1 serait bien embêté : il ne sait pas joindre <code>192.168.3.1</code>, c'est justement le réseau qu'il cherche à atteindre ! Dans le simulateur, une route dont le prochain saut n'est dans aucun réseau connecté est tout simplement ignorée : elle n'apparaît pas quand tu tapes <code>route print</code>.</p>
<div class="warn"><b>Erreurs classiques en écrivant une route</b><ul>
<li>Mettre l'adresse d'une <b>machine</b> en destination (<code>192.168.3.10</code>) au lieu de celle du <b>réseau</b> (<code>192.168.3.0</code>). Une route désigne un bloc d'adresses.</li>
<li>Mettre en prochain saut une adresse du routeur lui-même (<code>10.0.0.1</code> sur R1) : il se confierait le paquet à lui-même.</li>
<li>Mettre en prochain saut une adresse qui n'est pas dans un réseau voisin (voir ci-dessus).</li></ul></div>
<h3>Avantages et limites des routes statiques</h3>
<p>Les routes statiques sont simples, prévisibles, ne consomment rien et ne révèlent rien du réseau à l'extérieur. Pour un petit réseau ou une route par défaut, c'est parfait. Mais elles ne s'adaptent pas : si un lien tombe, la route reste là, pointant vers un voisin injoignable, jusqu'à ce qu'un humain la corrige. Et dans un réseau de 50 routeurs, les écrire et les maintenir à la main deviendrait vite un cauchemar. C'est là qu'interviennent les protocoles de routage dynamique (chapitre 19).</p>
<p class="small">Dans le simulateur : sélectionne le routeur en mode Conception, section « Routes statiques », bouton « + Ajouter une route », puis remplis destination, masque et passerelle.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une route statique : destination + masque + prochain saut.</li>
<li>Le <b>prochain saut</b> doit être une IP d'un voisin, dans un réseau directement connecté.</li>
<li>L'<b>interface de sortie</b> se déduit de la route connectée qui contient le prochain saut.</li></ul></div>` },
    {
      id: 'return', title: 'La route de retour : le piège', html: () => `
<p>Tu as ajouté la route sur R1. Fier de toi, tu lances <code>ping 192.168.3.10</code> depuis PC-A et… quatre fois <code>Request timed out.</code> (« la demande a expiré » : aucune réponse n'est revenue à temps). Pourtant la route est juste ! C'est le piège n°1 du routage, celui où tout le monde tombe au moins une fois : <b>un ping est un aller-retour</b>.</p>
${diagReturn({ go: 'Aller : R1 a une route vers 192.168.3.0 ✔', back: 'Retour : R2 ne connaît pas 192.168.1.0 → réponse jetée', fix: 'Solution : sur R2, route 192.168.1.0/24 via 10.0.0.1' })}
<h3>Suivons le paquet</h3>
<ol class="steps">
<li>PC-A envoie l'echo request à sa passerelle R1. Destination <code>192.168.3.10</code>.</li>
<li>R1 consulte sa table : <code>192.168.3.0/24</code> via <code>10.0.0.2</code>. Il transmet à R2.</li>
<li>R2 consulte sa table : <code>192.168.3.0/24</code> est directement connecté. Il livre à PC-C. <b>L'aller a réussi.</b></li>
<li>PC-C répond. Sa réponse a pour destination <code>192.168.1.10</code>, qui n'est pas dans sa rue : il l'envoie à sa passerelle, R2.</li>
<li>R2 consulte sa table pour <code>192.168.1.10</code>… et ne trouve rien. Il ne connaît que ses deux réseaux connectés. La réponse est jetée.</li>
<li>PC-A attend, ne reçoit rien, et finit par afficher <code>Request timed out.</code> pour chaque requête, puis <code>Lost = 4 (100% loss)</code> dans les statistiques.</li>
</ol>
${diagTwoTables({ r1: 'Table de R1', r2: 'Table de R2', missing: '192.168.1.0/24 ?' })}
<p>Le détail cruel : R2 envoie bien un message ICMP « réseau de destination injoignable » (celui que Windows affiche <code>Destination net unreachable.</code>)… mais à l'expéditeur du paquet qu'il a jeté, c'est-à-dire <b>PC-C</b>, qui n'a lancé aucun ping et n'affiche rien. PC-A, lui, n'en sait rien : il ne reçoit ni réponse ni message d'erreur. Vu de PC-A, c'est un silence complet, exactement comme si PC-C était éteint. Et c'est pour ça que le piège est sournois.</p>
<h3>La correction</h3>
<p>Il faut ajouter, sur R2, la route inverse : « <code>192.168.1.0/24</code> via <code>10.0.0.1</code> » (l'adresse de R1 dans le réseau partagé). Chaque routeur doit connaître le chemin vers <b>tous</b> les réseaux avec lesquels il doit échanger, dans les deux sens.</p>
<div class="keypoint"><b>Le réflexe à prendre</b><ul>
<li>Chaque fois que tu écris une route « vers là-bas », demande-toi : « et le routeur d'en face, sait-il <b>revenir</b> ? »</li>
<li>Pour le vérifier, pars de la destination et refais le chemin à l'envers, routeur par routeur, en lisant chaque table.</li>
<li>Un ping qui échoue avec <code>Request timed out.</code> alors que l'aller semble bon : soupçonne d'abord le retour. (Un <code>Destination net unreachable.</code>, lui, désigne le routeur qui a répondu.)</li></ul></div>
<p>Un outil t'aide beaucoup ici : l'onglet <b>Échanges</b> de chaque appareil. Si tu vois l'echo request arriver chez PC-C et la réponse repartir vers R2, mais rien sortir de R2 vers R1, tu sais exactement quel routeur a un problème.</p>
<div class="tryit"><b>🎯 Exercice</b><p>Trois réseaux, deux routeurs, aucune route statique : à toi d'ajouter la route sur Routeur1 <b>et</b> celle de retour sur Routeur2, pour que PC-A et PC-C se pingent. Pour bien sentir le piège, essaie de pinger après avoir ajouté seulement la première.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'default', title: 'La route par défaut, la table d\'un PC et l\'agrégation', html: () => `
<p>Imagine que R1 doive connaître une route pour chaque réseau d'Internet. Il y en a près d'un million. Impossible à écrire à la main, et inutile : R1 n'a de toute façon qu'une seule sortie vers Internet. C'est là qu'intervient la <b>route par défaut</b>.</p>
<h3>La route par défaut</h3>
<p>C'est une route avec la destination <code>0.0.0.0</code> et le masque <code>0.0.0.0</code> (soit <code>0.0.0.0/0</code>). Avec un masque de 0 bit, <b>toutes</b> les adresses correspondent. Et comme son préfixe est le plus court possible, elle perd face à n'importe quelle autre route. Résultat : elle veut dire « <b>pour tout ce que je ne connais pas mieux, va par là</b> ».</p>
${diagDefault({ home: 'Chez toi', box: 'Box', isp: 'FAI', full: 'Le FAI connaît beaucoup de routes précises', corp: 'En entreprise', site1: 'Routeur site A', site2: 'Routeur site B', core: 'Cœur', edge: 'Pare-feu' })}
<p><b>Chez toi</b>, la chaîne est très simple. Ton PC a une route par défaut vers la box (c'est sa « passerelle »). La box a une route par défaut vers le routeur de ton fournisseur d'accès, qu'elle reçoit automatiquement au moment où elle se connecte. Ce n'est qu'au niveau du FAI qu'on trouve des routeurs qui connaissent vraiment beaucoup de réseaux précis.</p>
<p><b>En entreprise</b>, c'est la même idée en plus grand. Les routeurs des sites ou des étages connaissent les réseaux internes, et ont une route par défaut vers le cœur du réseau. Le cœur a une route par défaut vers l'équipement de bordure (souvent un pare-feu), qui a lui-même une route par défaut vers le FAI. Tout ce qui n'est pas interne remonte ainsi, de route par défaut en route par défaut, vers la sortie.</p>
<p class="small">Tout en haut de la chaîne, les grands routeurs d'Internet n'ont pas de route par défaut : ils connaissent explicitement tous les réseaux publics, appris dynamiquement avec le protocole BGP.</p>
<h3>La table de routage d'un PC</h3>
<p>Un PC aussi a une table de routage. Elle est minuscule, et maintenant tu peux la lire entièrement. Voici ce qu'affiche <code>route print</code> sur PC-A (<code>192.168.1.10/24</code>, passerelle <code>192.168.1.1</code>) :</p>
${diagPcRoute({ l1: '← ma rue (connectée)', l2: '← route par défaut', note: 'Deux lignes : « ma rue → je livre moi-même », « tout le reste → ma passerelle ».' })}
<p>La première ligne est la route connectée (<code>On-link</code>), créée à partir de l'IP et du masque. La deuxième est la route par défaut, créée à partir du champ « passerelle ». Dans les deux cas, la colonne <code>Interface</code> donne <code>192.168.1.10</code> : l'IP de la seule carte réseau de PC-A. Et la décision « même rue ou pas ? » du chapitre 1, c'est simplement la correspondance la plus longue appliquée à ces deux lignes. Pour <code>192.168.1.20</code>, les deux correspondent, la <code>/24</code> gagne : livraison directe. Pour <code>192.168.3.10</code>, seule la <code>/0</code> correspond : direction la passerelle.</p>
<p>Ça explique aussi un message que tu as déjà vu : si la passerelle n'est pas configurée, la deuxième ligne n'existe pas, et un ping vers une autre rue donne <code>PING: transmit failed. General failure.</code> (« échec de l'envoi, erreur générale » : le PC n'a aucune route pour ce paquet). Pareil si la passerelle n'est pas dans le réseau du PC (une faute de frappe dans le 3e octet, par exemple) : le simulateur ne crée pas la route par défaut, puisque le PC ne saurait pas joindre cette passerelle.</p>
<div class="reallife"><b>🏡 Sur ton ordinateur</b><br>Tape <code>route print</code> sous Windows, ou <code>ip route</code> sous Linux. La liste est plus longue (adresses de bouclage, multicast…), mais tu y retrouveras une ligne <code>0.0.0.0</code> (sous Linux, elle commence par <code>default</code>) qui pointe vers ta box : ta route par défaut.</div>
<h3>L'agrégation de routes, en bref</h3>
<p>Dernière idée pour garder des tables courtes. Suppose que derrière R2 se trouvent quatre réseaux : <code>192.168.0.0/24</code>, <code>192.168.1.0/24</code>, <code>192.168.2.0/24</code> et <code>192.168.3.0/24</code>. Sur R1, tu pourrais écrire quatre routes. Mais ces quatre réseaux sont consécutifs et forment ensemble un bloc plus grand, <code>192.168.0.0/22</code> (de <code>192.168.0.0</code> à <code>192.168.3.255</code>). Une seule route suffit :</p>
${diagAgg({ route: 'Sur R1 : 192.168.0.0/22 via R2   (au lieu de 4 routes en /24)', r1: '1 seule ligne dans sa table' })}
<p>C'est ce qu'on appelle l'<b>agrégation</b> (ou le <b>résumé</b>) de routes. Pour que ça marche, les réseaux doivent être contigus et former un bloc « aligné » : en binaire, ils doivent partager les mêmes premiers bits. Ici, le 3e octet vaut 0, 1, 2 ou 3, soit <code>000000</code><b>00</b> à <code>000000</code><b>11</b> : les 6 premiers bits sont communs, ce qui fait 8 + 8 + 6 = 22 bits. Tu sauras faire ce calcul après le chapitre 11. Les fournisseurs d'accès l'utilisent massivement : sans agrégation, les tables des routeurs d'Internet seraient bien plus énormes encore.</p>
<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un routeur décide <b>saut par saut</b> : IP de destination → table de routage → interface de sortie et prochain saut → nouvelle trame.</li>
<li>Une route = destination + masque → passerelle + interface. Sources : <b>connectées</b>, <b>statiques</b>, <b>par défaut</b>, <b>dynamiques</b> (chapitre 19).</li>
<li>Plusieurs routes correspondent ? La plus <b>longue</b> (la plus précise) gagne.</li>
<li>Le prochain saut doit être dans un réseau directement connecté.</li>
<li>Un ping est un aller-retour : pense toujours à la <b>route de retour</b>.</li>
<li><code>0.0.0.0/0</code> = route par défaut (« tout le reste ») ; c'est la passerelle d'un PC.</li></ul></div>
<div class="tryit"><b>🛠️ À toi de jouer : la route par défaut</b><p>Derrière Routeur2, il y a maintenant deux réseaux. Tu pourrais écrire une route pour chacun sur Routeur1… ou une seule qui dit « tout le reste, c'est par là ». Fais-le avec une route par défaut, sans oublier le chemin du retour.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'Un routeur a ces routes : 0.0.0.0/0 via R9, 172.16.0.0/16 via R2, 172.16.4.0/24 via R3. Un paquet arrive pour 172.16.4.9. Où part-il ?', a: ['R9, la route par défaut', 'R2', 'R3', 'Nulle part, il y a un conflit'], ok: 2, why: 'Les trois routes correspondent, mais 172.16.4.0/24 a le préfixe le plus long : c\'est la plus précise qui gagne.' },
        { q: 'Sur R1 (interfaces 192.168.1.1/24 et 10.0.0.1/24), quel prochain saut est valide pour une route vers 192.168.3.0/24 ?', a: ['192.168.3.1', '10.0.0.2', '192.168.3.0', '10.0.0.1'], ok: 1, why: 'Le prochain saut doit être un voisin dans un réseau directement connecté. 10.0.0.2 est dans 10.0.0.0/24, branché sur R1. 10.0.0.1, c\'est R1 lui-même.' },
        { q: 'PC-A pingue PC-C : R1 a une route vers le réseau de PC-C, mais R2 n\'a aucune route vers celui de PC-A. Que voit PC-A ?', a: ['Les réponses normalement', '« Reply from 192.168.1.1: Destination net unreachable. »', '« Request timed out. »', '« TTL expired in transit. »'], ok: 2, why: 'L\'aller réussit, mais R2 jette la réponse. Son message d\'erreur part vers PC-C, l\'expéditeur de la réponse. PC-A ne reçoit rien : Request timed out. (la demande a expiré).' },
        { q: 'Que veut dire une route 0.0.0.0 / 0.0.0.0 ?', a: ['Une route invalide, à supprimer', 'Tout le reste : à utiliser quand aucune route plus précise ne correspond', 'Le réseau local du routeur', 'Bloquer tout le trafic'], ok: 1, why: 'Avec un masque de 0 bit, toute adresse correspond, mais c\'est le préfixe le plus court : elle ne sert que si rien de plus précis ne correspond.' },
        { q: 'Comment un routeur obtient-il la route vers un réseau sur lequel une de ses interfaces est configurée ?', a: ['Il faut l\'écrire à la main', 'Automatiquement : c\'est une route connectée', 'Il la demande au PC', 'Par la route par défaut'], ok: 1, why: 'Dès qu\'une interface a une IP et un masque, le routeur sait qu\'il est dans ce réseau et crée la route connectée tout seul.' },
      ] },
  ],
  en: [
    {
      id: 'decision', title: 'The router and its decision, step by step', html: () => `
<p class="lead">So far the router has been a bit of a magic box: Alice hands it a packet and it sorts things out. Time to open the box. What happens inside is surprisingly simple, and it's what lets the Internet work with thousands of routers that don't all know each other.</p>
<p>A <b>router</b> is a device that connects <b>several networks</b> (at least two) and passes packets from one to another. It has an interface, with an IP address, on each network it connects. Its only question, for each packet, is: “<b>which way should it go out, and who should I hand it to?</b>”. It doesn't know the full path to the destination: it only knows the <b>next hop</b>. The next router will do the same, and so on. This is called <b>hop-by-hop</b> routing.</p>
<p>Here's what a router does, in order, every time a frame arrives on one of its interfaces:</p>
${diagDecision({ s1: ['Receives the frame', 'destination MAC = its own?', 'otherwise, it ignores it'], s2: ['Opens the envelope', 'strips the Ethernet header,', 'reads the destination IP'], s3: ['Checks the TTL', 'is the TTL greater than 1?', 'no: dropped + “TTL exceeded”'], s4: ['Looks up its table', 'finds the most specific route', 'none: dropped + “unreachable”'], s5: ['Takes 1 off the TTL', 'and updates', 'the IP header'], s6: ['Repacks and sends', 'ARP for the next hop, then', 'a new frame out'] })}
<ol class="steps">
<li><b>It receives the frame.</b> If it's addressed to its MAC (or broadcast), it takes it; otherwise, it ignores it. You saw in chapter 3 why it's addressed to it: the sender did an ARP for its gateway.</li>
<li><b>It opens the envelope.</b> The Ethernet header has done its job, it's stripped. The router reads the packet's <b>destination IP</b>. If it's one of its own addresses, the packet is for the router itself (a ping to the router, for example): it handles it and stops there.</li>
<li><b>It checks the TTL.</b> If the packet can't make one more hop, it's dropped and the sender gets a “TTL exceeded” (chapter 4).</li>
<li><b>It looks up its routing table</b> to find the best route to the destination IP. That table is the heart of this chapter. If no route matches, the packet is dropped and the sender gets a “destination network unreachable” (if it was a ping, its terminal shows <code>Reply from …: Destination net unreachable.</code>, with the router's address).</li>
<li><b>It takes 1 off the TTL</b> and updates the IP header accordingly.</li>
<li><b>It repacks and sends.</b> The route gave it an outgoing interface and possibly the IP of a neighbouring router (the next hop). It does an ARP to find that next hop's MAC (or the destination's own MAC if it's on a directly connected network), builds a new frame with its own MAC as source, and sends it.</li>
</ol>
<p>Notice what doesn't change: the source and destination IP addresses. The router doesn't touch them (except in the special case of NAT, which you'll see in chapter 12). It only changes the TTL, and it completely replaces the Ethernet header.</p>
<div class="warn"><b>A router doesn't forward broadcasts</b><br>A frame sent to everyone (<code>ff:ff:ff:ff:ff:ff</code>), like an ARP request, stops at the router. That's actually one of its key functions: it splits the network into smaller zones, so that one network's chatter doesn't spill over into the others.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>A router connects several networks, with an interface and an IP on each.</li>
<li>It decides <b>hop by hop</b>: it only knows the exit and the next router, not the full path.</li>
<li>For each packet: read the destination IP, check the TTL, look up the table, decrement the TTL, repack into a new frame.</li>
<li>No route = packet dropped + “network unreachable”.</li></ul></div>` },
    {
      id: 'table', title: 'The routing table', html: () => `
<p>The routing table is the list of everything the router knows about the world. Each line, called a <b>route</b>, essentially says: “to reach <b>this network</b>, go out of <b>this interface</b>, and hand the packet to <b>this neighbour</b>”. Let's take R1, in the three-street network you'll find in the exercise.</p>
${diagTable({ conn1: '← connected (On-link)', conn2: '← connected (On-link)', stat: '← static (via R2)', note: 'One line = one route. The router looks for the line that matches the packet\'s destination IP.' })}
<p>That's what the <code>route print</code> command (or just <code>route</code>) shows in R1's terminal. Like the rest of the terminal, it imitates Windows.</p>
<h3>The columns, one by one</h3>
<ul>
<li><b>Network Destination</b>: the address of the network the route lets you reach, for example <code>192.168.3.0</code>. Careful, it's a <b>network</b> address, not a machine's.</li>
<li><b>Netmask</b> (the <b>mask</b>, or <b>prefix</b>): says which part of the address is the network part, exactly as in chapter 1. <code>255.255.255.0</code> is also written <code>/24</code>: the first 24 bits are fixed. Together, destination and mask designate a whole block of addresses: here, from <code>192.168.3.0</code> to <code>192.168.3.255</code>.</li>
<li><b>Gateway</b> (or <b>next hop</b>): the IP of the neighbouring router to hand the packet to. For a directly connected network there's no neighbour to hand it to: the router delivers to the destination itself. The table then shows <code>On-link</code>.</li>
<li><b>Interface</b>: the exit door, identified by <b>its own IP address</b>. <code>10.0.0.1</code> is R1's interface plugged into the <code>10.0.0.0</code> network (its <code>eth1</code>). For the route to <code>192.168.3.0</code>, the packet therefore goes out through <code>10.0.0.1</code> towards <code>10.0.0.2</code>.</li>
</ul>
<p>No column says where a route comes from, but you can tell: an <code>On-link</code> line is a <b>directly connected</b> network; a line with a gateway address was learned some other way (here, written by hand).</p>
<h3>Where do routes come from?</h3>
<p>A router can learn its routes in four ways:</p>
<table class="cmp">
<tr><th>Source</th><th>How it appears</th><th>Example</th></tr>
<tr><td><b>Connected</b></td><td>Automatically, as soon as an interface has an IP and a mask (and a cable plugged in). The router knows it's on that network itself.</td><td>R1 has <code>192.168.1.1/24</code> on <code>eth0</code> → route to <code>192.168.1.0/24</code> via <code>eth0</code>.</td></tr>
<tr><td><b>Static</b></td><td>Written by hand by the administrator.</td><td>“<code>192.168.3.0/24</code> via <code>10.0.0.2</code>”.</td></tr>
<tr><td><b>Default</b></td><td>A special static route, <code>0.0.0.0/0</code>, meaning “everything else”. The last lesson is devoted to it.</td><td>“Everything else via the home router”.</td></tr>
<tr><td><b>Dynamic</b></td><td>Learned automatically: routers talk to each other with a routing protocol (RIP, OSPF, BGP…) and exchange the networks they know.</td><td>R2 tells R1 it knows <code>192.168.3.0/24</code>.</td></tr>
</table>
<p>Connected routes come for free, but they're never enough as soon as there's more than one router: R1 can't guess that a <code>192.168.3.0</code> network exists behind R2. In this chapter we write the other routes by hand (static routes). Dynamic routing, essential in large networks, is the subject of <b>chapter 19</b>; the simulator doesn't offer it.</p>
<p class="small">On real equipment, each line of the table often starts with a letter showing its source. On a Cisco router, for example, <code>C</code> means connected, <code>S</code> static, <code>O</code> learned through OSPF. And if two sources offer a route to the same network, the router trusts the more reliable one according to an internal ranking (more on that in chapter 19).</p>
<div class="tryit"><b>🔎 In the simulator</b><p>Open a router's window, <b>Tables</b> tab, to see its routing table. Or type <code>route print</code> in its terminal: you get exactly the output above. Change an interface's IP and watch the connected route change by itself.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li>A route = <b>destination + mask</b> (a block of addresses) → <b>gateway</b> (next hop) and outgoing <b>interface</b>.</li>
<li><b>Connected</b> routes: automatic, for networks where the router has an interface.</li>
<li><b>Static</b> routes (by hand), <b>default</b> (everything else), <b>dynamic</b> (learned through a protocol, chapter 19).</li></ul></div>` },
    {
      id: 'lpm', title: 'Longest prefix match', html: () => `
<p>In a real table, it very often happens that <b>several routes match</b> the same destination. For example, one route for all of <code>10.0.0.0/8</code> and another, more specific one for <code>10.1.2.0/24</code>. Which one to choose? The rule is universal, every router in the world applies it: take the <b>most specific</b> route, the one with the <b>longest prefix</b>. This is called <i>longest prefix match</i>.</p>
<h3>When does a route “match”?</h3>
<p>A route matches an IP if that IP is part of the route's block of addresses. To check, you apply the route's mask to the IP (as in chapter 1, keep the network part and set the rest to zero) and compare with the route's destination.</p>
<p>Example with the IP <code>10.1.2.77</code> and the route <code>10.1.2.0/24</code>: keep the first 24 bits, that is the first three bytes, which gives <code>10.1.2.0</code>. That equals the route's destination: it matches. With the route <code>10.1.3.0/24</code>: you still get <code>10.1.2.0</code>, which differs from <code>10.1.3.0</code>: it doesn't match.</p>
<h3>A complete example</h3>
<p>Here's the table of a company router (next hops are simplified to router names). A packet arrives for <code>10.1.2.77</code>. Let's test each route:</p>
${diagLpm({ dst: 'Packet destination:', isp: 'ISP', match: 'matches', nomatch: 'no match', win: 'winner', note: 'One cell = one bit that must match (red: the bit that differs). Longer bar = more specific route.' })}
<ul>
<li><code>0.0.0.0/0</code>: 0-bit mask, keep nothing. Every address matches. It's the default route.</li>
<li><code>10.0.0.0/8</code>: keep the 1st byte: <code>10.0.0.0</code>. Matches (8 bits).</li>
<li><code>10.1.0.0/16</code>: keep 2 bytes: <code>10.1.0.0</code>. Matches (16 bits).</li>
<li><code>10.1.2.0/24</code>: keep 3 bytes: <code>10.1.2.0</code>. Matches (24 bits).</li>
<li><code>10.1.3.0/24</code>: <code>10.1.2.0</code> ≠ <code>10.1.3.0</code>. No match.</li>
</ul>
<p>Four routes match. The longest is the <code>/24</code>: the packet goes to <b>R4</b>. The other routes aren't wrong, they're just less specific.</p>
<p>Now try guessing yourself, with the same table:</p>
<table class="cmp">
<tr><th>Destination</th><th>Matching routes</th><th>Winner</th></tr>
<tr><td><code>10.1.9.4</code></td><td>/0, /8, /16</td><td class="ok"><code>10.1.0.0/16</code> → R3</td></tr>
<tr><td><code>10.1.3.200</code></td><td>/0, /8, /16, <code>10.1.3.0/24</code></td><td class="ok"><code>10.1.3.0/24</code> → R5</td></tr>
<tr><td><code>10.200.0.1</code></td><td>/0, /8</td><td class="ok"><code>10.0.0.0/8</code> → R2</td></tr>
<tr><td><code>172.16.5.5</code></td><td>/0 only</td><td class="ok"><code>0.0.0.0/0</code> → ISP</td></tr>
</table>
<h3>Why this rule makes sense</h3>
<p>A more specific route is an exception to a more general rule. “Everything starting with <code>10.</code> is at R2, <b>except</b> <code>10.1.x.x</code> which is at R3, <b>except</b> <code>10.1.2.x</code> which is at R4.” That lets you write short tables: one broad route for the general case, a few specific routes for the exceptions. And it's also what makes the default route work: since its prefix is 0 bits long, it always loses to any other matching route. It's only used when there's nothing else.</p>
<p>The same principle applies to a PC: its route to its own network (a <code>/24</code>, say) beats its default route (<code>/0</code>) for the neighbours on its street. That's exactly the “same street or not?” decision from chapter 1, expressed as a routing table.</p>
<div class="warn"><b>The order of the lines doesn't matter</b><br>Beginners often think the router takes the first matching line. No: it takes the most <b>specific</b> one, wherever it is in the table. The simulator applies this rule, just like real routers.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>A route matches if (IP AND route mask) = route destination.</li>
<li>If several routes match, take the one with the <b>longest prefix</b> (the most specific).</li>
<li>The default route (<code>/0</code>) matches everything but loses to all the others.</li></ul></div>` },
    {
      id: 'static', title: 'Static routes: next hop and outgoing interface', html: () => `
<p>Let's add a third network. <b>R1</b> knows <code>192.168.1.0</code> and <code>10.0.0.0</code> (its two interfaces give it those connected routes), but has <b>no idea</b> that <code>192.168.3.0</code> exists behind R2. If PC-A sends a packet to PC-C, R1 will search its table, find nothing, drop the packet and reply “destination network unreachable”. In PC-A's terminal, that gives <code>Reply from 192.168.1.1: Destination net unreachable.</code></p>
${diagStatic({ route: 'On R1: 192.168.3.0 / 255.255.255.0 → via 10.0.0.2' })}
<p>So we add a <b>static route</b>: “to reach <code>192.168.3.0/24</code>, hand the packet to <code>10.0.0.2</code>”. <code>10.0.0.2</code> is R2's address <b>on the network R1 and R2 share</b>.</p>
<div class="keypoint"><b>A static route = 3 pieces of information</b><ul>
<li><b>Destination network</b>: <code>192.168.3.0</code></li>
<li><b>Mask</b>: <code>255.255.255.0</code></li>
<li><b>Next hop</b>: the neighbouring router's IP, which must be on a <b>directly connected</b> network (here <code>10.0.0.2</code>, on <code>10.0.0.0/24</code>).</li></ul></div>
<h3>Next hop and outgoing interface</h3>
<p>You'll notice we didn't give an interface. The router works it out itself, in two steps:</p>
${diagNextHop({ b1a: 'Static route', b1b: 'via 10.0.0.2', b2a: 'Where is 10.0.0.2?', b2b: 'connected route:', b3a: 'Result', b3b: 'go out of eth1, frame', b3c: 'to the MAC of 10.0.0.2', note: 'The next hop says “to whom”; the outgoing interface says “which way”. One follows from the other.' })}
<ol class="steps">
<li>The route says: the next hop is <code>10.0.0.2</code>.</li>
<li>The router asks itself: “And <code>10.0.0.2</code>, how do I reach it?”. It looks at its connected routes: <code>10.0.0.2</code> is on <code>10.0.0.0/24</code>, connected to <code>eth1</code>.</li>
<li>So the packet will go out of <code>eth1</code>, in a frame addressed to the MAC of <code>10.0.0.2</code> (which it will find through ARP).</li>
</ol>
<p>That's why the next hop <b>must</b> be on a directly connected network. If you wrote “via <code>192.168.3.1</code>” on R1 (R2's other interface), R1 would be stuck: it doesn't know how to reach <code>192.168.3.1</code>, that's precisely the network it's trying to reach! In the simulator, a route whose next hop isn't on any connected network is simply ignored: it doesn't show up when you type <code>route print</code>.</p>
<div class="warn"><b>Classic mistakes when writing a route</b><ul>
<li>Putting a <b>machine's</b> address as the destination (<code>192.168.3.10</code>) instead of the <b>network's</b> (<code>192.168.3.0</code>). A route designates a block of addresses.</li>
<li>Putting one of the router's own addresses as the next hop (<code>10.0.0.1</code> on R1): it would hand the packet to itself.</li>
<li>Putting a next hop that isn't on a neighbouring network (see above).</li></ul></div>
<h3>Pros and cons of static routes</h3>
<p>Static routes are simple, predictable, cost nothing and reveal nothing about the network to the outside. For a small network or a default route, they're perfect. But they don't adapt: if a link goes down, the route stays there, pointing at an unreachable neighbour, until a human fixes it. And in a network of 50 routers, writing and maintaining them by hand would quickly become a nightmare. That's where dynamic routing protocols come in (chapter 19).</p>
<p class="small">In the simulator: select the router in Design mode, “Static routes” section, “+ Add a route” button, then fill in destination, mask and gateway.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A static route: destination + mask + next hop.</li>
<li>The <b>next hop</b> must be a neighbour's IP, on a directly connected network.</li>
<li>The <b>outgoing interface</b> follows from the connected route that contains the next hop.</li></ul></div>` },
    {
      id: 'return', title: 'The return route: the trap', html: () => `
<p>You've added the route on R1. Proud of yourself, you run <code>ping 192.168.3.10</code> from PC-A and… four times <code>Request timed out.</code> Yet the route is correct! This is routing trap number one, the one everybody falls into at least once: <b>a ping is a round trip</b>.</p>
${diagReturn({ go: 'Way there: R1 has a route to 192.168.3.0 ✔', back: 'Way back: R2 doesn\'t know 192.168.1.0 → reply dropped', fix: 'Fix: on R2, route 192.168.1.0/24 via 10.0.0.1' })}
<h3>Let's follow the packet</h3>
<ol class="steps">
<li>PC-A sends the echo request to its gateway R1. Destination <code>192.168.3.10</code>.</li>
<li>R1 looks up its table: <code>192.168.3.0/24</code> via <code>10.0.0.2</code>. It forwards to R2.</li>
<li>R2 looks up its table: <code>192.168.3.0/24</code> is directly connected. It delivers to PC-C. <b>The way there worked.</b></li>
<li>PC-C replies. Its reply is addressed to <code>192.168.1.10</code>, which isn't on its street: it sends it to its gateway, R2.</li>
<li>R2 looks up its table for <code>192.168.1.10</code>… and finds nothing. It only knows its two connected networks. The reply is dropped.</li>
<li>PC-A waits, receives nothing, and ends up showing <code>Request timed out.</code> for each request, then <code>Lost = 4 (100% loss)</code> in the statistics.</li>
</ol>
${diagTwoTables({ r1: 'R1\'s table', r2: 'R2\'s table', missing: '192.168.1.0/24 ?' })}
<p>The cruel detail: R2 does send an ICMP “destination network unreachable” message (the one Windows shows as <code>Destination net unreachable.</code>)… but to the sender of the packet it dropped, that is <b>PC-C</b>, which didn't run any ping and shows nothing. PC-A knows nothing about it: it gets neither a reply nor an error message. Seen from PC-A, it's total silence, exactly as if PC-C were switched off. That's why this trap is so sneaky.</p>
<h3>The fix</h3>
<p>You need to add the reverse route on R2: “<code>192.168.1.0/24</code> via <code>10.0.0.1</code>” (R1's address on the shared network). Every router must know the way to <b>all</b> the networks it has to exchange with, in both directions.</p>
<div class="keypoint"><b>The reflex to build</b><ul>
<li>Every time you write a route “to over there”, ask yourself: “and does the router on the other side know how to <b>come back</b>?”</li>
<li>To check, start from the destination and walk the path backwards, router by router, reading each table.</li>
<li>A ping failing with <code>Request timed out.</code> when the way there looks fine: suspect the way back first. (A <code>Destination net unreachable.</code>, on the other hand, names the router that answered.)</li></ul></div>
<p>One tool helps a lot here: each device's <b>Exchanges</b> tab. If you see the echo request arrive at PC-C and the reply go back to R2, but nothing leave R2 towards R1, you know exactly which router has a problem.</p>
<div class="tryit"><b>🎯 Exercise</b><p>Three networks, two routers, no static routes: add the route on Router1 <b>and</b> the return route on Router2 so that PC-A and PC-C can ping each other. To really feel the trap, try pinging after adding only the first one.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'default', title: 'The default route, a PC\'s table and route aggregation', html: () => `
<p>Imagine R1 had to know a route for every network on the Internet. There are nearly a million. Impossible to write by hand, and pointless: R1 only has one way out to the Internet anyway. That's where the <b>default route</b> comes in.</p>
<h3>The default route</h3>
<p>It's a route with destination <code>0.0.0.0</code> and mask <code>0.0.0.0</code> (that is, <code>0.0.0.0/0</code>). With a 0-bit mask, <b>every</b> address matches. And since its prefix is the shortest possible, it loses to any other route. Result: it means “<b>for anything I don't know better, go that way</b>”.</p>
${diagDefault({ home: 'At home', box: 'Home router', isp: 'ISP', full: 'The ISP knows many specific routes', corp: 'In a company', site1: 'Site A router', site2: 'Site B router', core: 'Core', edge: 'Firewall' })}
<p><b>At home</b>, the chain is very simple. Your PC has a default route to the home router (that's its “gateway”). The home router has a default route to your internet provider's router, which it receives automatically when it connects. Only at the ISP level do you find routers that really know lots of specific networks.</p>
<p><b>In a company</b>, it's the same idea on a bigger scale. The routers of each site or floor know the internal networks, and have a default route to the network core. The core has a default route to the edge device (often a firewall), which itself has a default route to the ISP. Everything that isn't internal climbs up this way, from default route to default route, towards the exit.</p>
<p class="small">At the very top of the chain, the big Internet routers have no default route: they explicitly know every public network, learned dynamically with the BGP protocol.</p>
<h3>A PC's routing table</h3>
<p>A PC has a routing table too. It's tiny, and now you can read all of it. Here's what <code>route print</code> shows on PC-A (<code>192.168.1.10/24</code>, gateway <code>192.168.1.1</code>):</p>
${diagPcRoute({ l1: '← my street (connected)', l2: '← default route', note: 'Two lines: “my street → I deliver myself”, “everything else → my gateway”.' })}
<p>The first line is the connected route (<code>On-link</code>), created from the IP and mask. The second is the default route, created from the “gateway” field. In both cases the <code>Interface</code> column shows <code>192.168.1.10</code>: the IP of PC-A's only network card. And the “same street or not?” decision from chapter 1 is simply longest prefix match applied to these two lines. For <code>192.168.1.20</code>, both match, the <code>/24</code> wins: direct delivery. For <code>192.168.3.10</code>, only the <code>/0</code> matches: off to the gateway.</p>
<p>It also explains a message you've already seen: if the gateway isn't configured, the second line doesn't exist, and a ping to another street gives <code>PING: transmit failed. General failure.</code> (the PC has no route for that packet). Same if the gateway isn't on the PC's network (a typo in the 3rd byte, for example): the simulator doesn't create the default route, since the PC wouldn't know how to reach that gateway.</p>
<div class="reallife"><b>🏡 On your computer</b><br>Type <code>route print</code> on Windows, or <code>ip route</code> on Linux. The list is longer (loopback addresses, multicast…), but you'll find a <code>0.0.0.0</code> line (on Linux it starts with <code>default</code>) pointing to your home router: your default route.</div>
<h3>Route aggregation, in brief</h3>
<p>One last idea to keep tables short. Suppose four networks sit behind R2: <code>192.168.0.0/24</code>, <code>192.168.1.0/24</code>, <code>192.168.2.0/24</code> and <code>192.168.3.0/24</code>. On R1, you could write four routes. But these four networks are consecutive and together form a bigger block, <code>192.168.0.0/22</code> (from <code>192.168.0.0</code> to <code>192.168.3.255</code>). One route is enough:</p>
${diagAgg({ route: 'On R1: 192.168.0.0/22 via R2   (instead of 4 /24 routes)', r1: 'just 1 line in its table' })}
<p>This is called route <b>aggregation</b> (or <b>summarisation</b>). For it to work, the networks must be contiguous and form an “aligned” block: in binary, they must share the same first bits. Here, the 3rd byte is 0, 1, 2 or 3, that is <code>000000</code><b>00</b> to <code>000000</code><b>11</b>: the first 6 bits are shared, which makes 8 + 8 + 6 = 22 bits. You'll be able to do this calculation after chapter 11. Internet providers use it massively: without aggregation, the tables of Internet routers would be even more enormous.</p>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>A router decides <b>hop by hop</b>: destination IP → routing table → outgoing interface and next hop → new frame.</li>
<li>A route = destination + mask → gateway + interface. Sources: <b>connected</b>, <b>static</b>, <b>default</b>, <b>dynamic</b> (chapter 19).</li>
<li>Several routes match? The <b>longest</b> (most specific) wins.</li>
<li>The next hop must be on a directly connected network.</li>
<li>A ping is a round trip: always think about the <b>return route</b>.</li>
<li><code>0.0.0.0/0</code> = default route (“everything else”); it's a PC's gateway.</li></ul></div>
<div class="tryit"><b>🛠️ Your turn: the default route</b><p>Behind Router2 there are now two networks. You could write a route for each on Router1… or a single one that says "everything else, that way". Do it with a default route, without forgetting the way back.</p><button class="primary" data-ex="2">Load the exercise</button></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'A router has these routes: 0.0.0.0/0 via R9, 172.16.0.0/16 via R2, 172.16.4.0/24 via R3. A packet arrives for 172.16.4.9. Where does it go?', a: ['R9, the default route', 'R2', 'R3', 'Nowhere, there\'s a conflict'], ok: 2, why: 'All three routes match, but 172.16.4.0/24 has the longest prefix: the most specific one wins.' },
        { q: 'On R1 (interfaces 192.168.1.1/24 and 10.0.0.1/24), which next hop is valid for a route to 192.168.3.0/24?', a: ['192.168.3.1', '10.0.0.2', '192.168.3.0', '10.0.0.1'], ok: 1, why: 'The next hop must be a neighbour on a directly connected network. 10.0.0.2 is on 10.0.0.0/24, connected to R1. 10.0.0.1 is R1 itself.' },
        { q: 'PC-A pings PC-C: R1 has a route to PC-C\'s network, but R2 has no route to PC-A\'s. What does PC-A see?', a: ['Normal replies', '“Reply from 192.168.1.1: Destination net unreachable.”', '“Request timed out.”', '“TTL expired in transit.”'], ok: 2, why: 'The way there works, but R2 drops the reply. Its error message goes to PC-C, the reply\'s sender. PC-A receives nothing: Request timed out.' },
        { q: 'What does a 0.0.0.0 / 0.0.0.0 route mean?', a: ['An invalid route, to be deleted', 'Everything else: used when no more specific route matches', 'The router\'s local network', 'Block all traffic'], ok: 1, why: 'With a 0-bit mask every address matches, but it\'s the shortest prefix: it\'s only used if nothing more specific matches.' },
        { q: 'How does a router get the route to a network one of its interfaces is configured on?', a: ['It must be written by hand', 'Automatically: it\'s a connected route', 'It asks the PC', 'Through the default route'], ok: 1, why: 'As soon as an interface has an IP and a mask, the router knows it\'s on that network and creates the connected route by itself.' },
      ] },
  ],
};

export default {
  id: 'routing', icon: '🪧',
  title: { fr: 'Le routage', en: 'Routing' },
  summary: { fr: 'Comment les routeurs décident où envoyer les paquets : table de routage, correspondance la plus longue, routes statiques, le piège de la route de retour et la route par défaut.', en: 'How routers decide where to send packets: routing table, longest prefix match, static routes, the return-route trap and the default route.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : une seule route pour tout le reste', en: 'Exercise: one route for everything else' },
      text: { fr: 'Routeur1 est au bout du réseau : tout ce qui n\'est pas chez lui passe par Routeur2 (10.0.0.2). Plutôt qu\'une route par réseau, donne-lui UNE route par défaut (destination 0.0.0.0, masque 0.0.0.0). Routeur2, lui, a besoin d\'une route vers 192.168.1.0/24. Vérifie en pingant PC-C (192.168.3.10) et PC-D (192.168.4.10) depuis PC-A.', en: 'Router1 sits at the edge: everything that isn\'t local goes through Router2 (10.0.0.2). Rather than one route per network, give it ONE default route (destination 0.0.0.0, mask 0.0.0.0). Router2 needs a route back to 192.168.1.0/24. Check by pinging PC-C (192.168.3.10) and PC-D (192.168.4.10) from PC-A.' },
      build: (topo, t) => {
        const { r2 } = threeNetworks(topo, t, false);
        const sw4 = topo.addNode('switch', 930, 480); sw4.name = 'Switch4';
        const d = topo.addNode('pc', 1050, 560); d.name = 'PC-D'; d.ifaces[0].ip = '192.168.4.10'; d.gateway = '192.168.4.1';
        topo.connect(r2, sw4); topo.connect(d, sw4);
        r2.ifaces[2].ip = '192.168.4.1';
      },
    },
    1: {
      title: { fr: 'Exercice : tracer la route', en: 'Exercise: building the route' },
      text: { fr: 'PC-A (192.168.1.10) et PC-C (192.168.3.10) ne peuvent pas se joindre : les routeurs ne connaissent pas le réseau de l\'autre côté. Ajoute une route statique sur Routeur1 ET sur Routeur2 (pense au retour !), puis vérifie avec « ping 192.168.3.10 » depuis PC-A.', en: 'PC-A (192.168.1.10) and PC-C (192.168.3.10) cannot reach each other: the routers don\'t know the network on the other side. Add a static route on Router1 AND on Router2 (think about the way back!), then check with “ping 192.168.3.10” from PC-A.' },
      build: (topo, t) => threeNetworks(topo, t, false),
    },
  },
};
