// Chapitre 16 — La couche physique : câbles, fibre et Wi‑Fi
import { svg, txt, box, cable, arrow, dev, C } from './kit.js';

// ---------- Schémas ----------

// Les trois grandes familles de supports
const diagMedia = L => svg(680, 230, `
  ${[[L.cu, L.cuD, L.cuR, '#f97316', '⚡'], [L.fo, L.foD, L.foR, '#0ea5e9', '💡'], [L.wifi, L.wifiD, L.wifiR, '#8b5cf6', '📶']].map(([n, d, r, col, ico], i) => {
    const x = 20 + i * 220;
    return `${box(x, 20, 200, 190, col + '12', col, 14)}${txt(x + 100, 62, ico, { size: 28 })}${txt(x + 100, 96, n, { weight: 800, fill: col, size: 14 })}
      ${txt(x + 100, 122, d, { size: 11.5, fill: C.slate })}${txt(x + 100, 160, r, { size: 11.5, weight: 700, fill: C.slate })}`;
  }).join('')}
`);

// Une suite de bits transformée en signal électrique (deux niveaux)
const diagSignal = L => {
  const bits = [1, 0, 1, 1, 0, 0, 0, 1];
  const x0 = 120, w = 60, hi = 70, lo = 130;
  let d = `M${x0} ${bits[0] ? hi : lo}`;
  bits.forEach((b, i) => {
    const y = b ? hi : lo;
    d += ` L${x0 + i * w} ${y} L${x0 + (i + 1) * w} ${y}`;
  });
  return svg(680, 200, `
    ${bits.map((b, i) => txt(x0 + i * w + w / 2, 45, b, { size: 18, weight: 800, mono: true, fill: b ? C.blue : C.muted })).join('')}
    ${bits.map((_, i) => `<line x1="${x0 + i * w}" y1="58" x2="${x0 + i * w}" y2="142" stroke="#e2e8f0" stroke-width="1"/>`).join('')}
    <path d="${d}" fill="none" stroke="${C.orange}" stroke-width="3"/>
    ${txt(108, hi + 4, L.high, { anchor: 'end', size: 11, fill: C.slate })}${txt(108, lo + 4, L.low, { anchor: 'end', size: 11, fill: C.slate })}
    <path d="M362 148 v6 h176 v-6" fill="none" stroke="${C.red}" stroke-width="2"/>
    ${txt(450, 172, L.zeros, { size: 11.5, fill: C.red, weight: 700 })}
    ${txt(340, 194, L.zeros2, { size: 11, fill: C.muted })}
  `);
};

// Bande passante, débit, latence : le tuyau
const diagPipe = L => svg(680, 220, `
  ${dev('pc', 60, 100, L.src, '', 48)}${dev('server', 620, 100, L.dst, '', 48)}
  ${box(100, 60, 480, 80, '#e0f2fe', '#0ea5e9', 10)}
  ${[0, 1, 2, 3, 4].map(i => `<rect x="${130 + i * 70}" y="82" width="40" height="36" rx="5" fill="${C.blue}"/>`).join('')}
  ${[0, 1].map(i => `<rect x="${480 + i * 50}" y="82" width="34" height="36" rx="5" fill="#bae6fd" stroke="#7dd3fc"/>`).join('')}
  <path d="M590 60 v80" stroke="${C.purple}" stroke-width="2"/><path d="M586 60 h8 M586 140 h8" stroke="${C.purple}" stroke-width="2"/>
  ${txt(600, 50, L.bw, { anchor: 'end', size: 11.5, weight: 700, fill: C.purple })}
  ${arrow(100, 165, 580, 165, 'teal', { dash: false })}${txt(340, 185, L.lat, { size: 11.5, weight: 700, fill: C.teal })}
  ${txt(260, 50, L.thr, { size: 11.5, weight: 700, fill: C.blue })}
  ${txt(340, 210, L.note, { size: 11, fill: C.muted })}
`);

// Câble à paires torsadées et prise RJ45 (brochage T568B)
const diagRj45 = L => {
  const cols = [['#fff', '#f97316'], ['#f97316', '#f97316'], ['#fff', '#16a34a'], ['#2563eb', '#2563eb'], ['#fff', '#2563eb'], ['#16a34a', '#16a34a'], ['#fff', '#92400e'], ['#92400e', '#92400e']];
  const pins = cols.map(([a, b], i) => {
    const x = 400 + i * 28;
    return `<rect x="${x}" y="60" width="18" height="70" rx="3" fill="${a}" stroke="${b}" stroke-width="3"/>${txt(x + 9, 150, i + 1, { size: 11, weight: 700, mono: true })}`;
  }).join('');
  const pair = (y, col) => `<path d="M30 ${y} C 60 ${y - 12}, 80 ${y + 12}, 110 ${y} S 160 ${y - 12}, 190 ${y} S 240 ${y + 12}, 270 ${y}" fill="none" stroke="${col}" stroke-width="4"/>
    <path d="M30 ${y} C 60 ${y + 12}, 80 ${y - 12}, 110 ${y} S 160 ${y + 12}, 190 ${y} S 240 ${y - 12}, 270 ${y}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="5 4" opacity=".55"/>`;
  return svg(680, 210, `
    ${pair(55, '#f97316')}${pair(90, '#16a34a')}${pair(125, '#2563eb')}${pair(160, '#92400e')}
    ${txt(150, 25, L.pairs, { size: 12, weight: 700 })}
    ${box(385, 40, 240, 100, '#f1f5f9', '#94a3b8', 10)}${pins}
    ${txt(505, 25, L.plug, { size: 12, weight: 700 })}
    ${txt(505, 180, L.std, { size: 11, fill: C.muted })}
    ${txt(150, 195, L.twist, { size: 11, fill: C.muted })}
  `);
};

// La règle des 100 m : canal = 90 m de câble fixe + cordons
const diag100m = L => svg(680, 200, `
  ${cable(80, 90, 600, 90)}
  ${dev('switch', 80, 90, L.sw, '', 52)}
  ${box(175, 70, 60, 40, '#f1f5f9', '#94a3b8', 6)}${txt(205, 128, L.panel, { size: 11, weight: 700 })}
  ${box(475, 72, 36, 36, '#f1f5f9', '#94a3b8', 6)}${txt(493, 128, L.wall, { size: 11, weight: 700 })}
  ${dev('pc', 600, 90, 'PC', '', 50)}
  <path d="M85 150 v8 h120 v-8" fill="none" stroke="${C.orange}" stroke-width="2"/>${txt(145, 176, L.patch, { size: 11, fill: C.orange, weight: 700 })}
  <path d="M205 150 v8 h288 v-8" fill="none" stroke="${C.blue}" stroke-width="2"/>${txt(349, 176, L.fixed, { size: 11, fill: C.blue, weight: 700 })}
  <path d="M493 150 v8 h105 v-8" fill="none" stroke="${C.orange}" stroke-width="2"/>${txt(545, 176, L.patch2, { size: 11, fill: C.orange, weight: 700 })}
  ${txt(340, 28, L.total, { size: 12, weight: 700, fill: C.slate })}
`);

// Câble droit vs câble croisé
const diagCross = L => {
  const side = (x, lab, rx) => `${txt(x, 30, lab, { size: 12, weight: 700 })}${['1 TX+', '2 TX−', '3 RX+', '6 RX−'].map((p, i) => {
    const t = rx ? ['1 RX+', '2 RX−', '3 TX+', '6 TX−'][i] : p;
    return txt(x, 60 + i * 26, t, { size: 11, mono: true, fill: C.slate });
  }).join('')}`;
  const line = (x1, y1, x2, y2, col) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2.5"/>`;
  const ys = [56, 82, 108, 134];
  return svg(680, 220, `
    ${side(60, 'PC', false)}${side(270, 'Switch', true)}
    ${ys.map((y, i) => line(92, y, 236, y, i < 2 ? C.orange : C.green)).join('')}
    ${txt(165, 175, L.straight, { size: 12, weight: 700, fill: C.blue })}${txt(165, 195, L.straightD, { size: 11, fill: C.muted })}
    ${side(410, 'PC', false)}${side(620, 'PC', false)}
    ${line(442, ys[0], 586, ys[2], C.orange)}${line(442, ys[1], 586, ys[3], C.orange)}${line(442, ys[2], 586, ys[0], C.green)}${line(442, ys[3], 586, ys[1], C.green)}
    ${txt(515, 175, L.cross, { size: 12, weight: 700, fill: C.purple })}${txt(515, 195, L.crossD, { size: 11, fill: C.muted })}
  `);
};

// Fibre : multimode (rebonds) vs monomode (presque droit)
const diagFiber = L => {
  const tube = (y, core, zig, col, title, sub) => {
    let ray = '';
    if (zig) {
      let d = `M70 ${y}`; let up = true;
      for (let x = 110; x <= 590; x += 40) { d += ` L${x} ${y + (up ? -core / 2 + 3 : core / 2 - 3)}`; up = !up; }
      ray = `<path d="${d}" fill="none" stroke="${C.yellow}" stroke-width="2.5"/><path d="M70 ${y} L150 ${y - core / 2 + 3} L230 ${y + core / 2 - 3} L310 ${y - core / 2 + 3} L390 ${y + core / 2 - 3} L470 ${y - core / 2 + 3} L550 ${y + core / 2 - 3} L590 ${y}" fill="none" stroke="${C.red}" stroke-width="2" opacity=".7"/>`;
    } else ray = `<line x1="70" y1="${y}" x2="590" y2="${y}" stroke="${C.red}" stroke-width="2.5"/>`;
    return `${box(60, y - 30, 540, 60, '#e2e8f0', '#94a3b8', 30)}${box(60, y - core / 2, 540, core, '#ecfeff', col, core / 2)}${ray}
      ${txt(340, y - 40, title, { size: 12, weight: 700, fill: col })}${txt(340, y + 50, sub, { size: 11, fill: C.muted })}`;
  };
  return svg(680, 260, `
    ${tube(70, 36, true, '#0ea5e9', L.mm, L.mmD)}
    ${tube(185, 10, false, C.purple, L.sm, L.smD)}
    ${txt(625, 74, L.core, { size: 10.5, fill: C.slate, anchor: 'start' })}
    ${txt(625, 97, L.clad, { size: 10.5, fill: C.slate, anchor: 'start' })}
  `);
};

// Le point d'accès et le SSID
const diagWifi = L => svg(680, 240, `
  <circle cx="340" cy="110" r="95" fill="#8b5cf611" stroke="#8b5cf6" stroke-dasharray="6 5"/><circle cx="340" cy="110" r="60" fill="#8b5cf611" stroke="#8b5cf6" stroke-dasharray="6 5"/>
  ${dev('router', 340, 110, L.ap, '', 54)}${dev('laptop', 150, 70, '', '', 46)}${dev('pc', 540, 70, '', '', 46)}${txt(560, 190, '📱', { size: 26 })}
  ${box(20, 190, 280, 40, '#f5f3ff', '#c4b5fd', 8)}${txt(160, 215, L.ssid, { size: 11.5, weight: 700, fill: '#5b21b6' })}
  ${txt(150, 118, L.same, { size: 11, fill: C.muted })}
`);

// Les canaux de la bande 2,4 GHz : seuls 1, 6 et 11 ne se chevauchent pas
const diagChannels = L => {
  const cx = n => 100 + (n - 1) * 40;
  const hump = (n, col, op, sw) => `<path d="M${cx(n) - 80} 160 Q ${cx(n)} 20 ${cx(n) + 80} 160" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="${sw}"/>`;
  const free = [1, 6, 11];
  return svg(680, 220, `
    ${[2, 3, 4, 5, 7, 8, 9, 10, 12, 13].map(n => hump(n, '#94a3b8', 0.05, 1)).join('')}
    ${hump(1, C.blue, 0.15, 2.5)}${hump(6, C.green, 0.15, 2.5)}${hump(11, C.orange, 0.15, 2.5)}
    <line x1="20" y1="160" x2="660" y2="160" stroke="${C.slate}" stroke-width="1.5"/>
    ${Array.from({ length: 13 }, (_, i) => i + 1).map(n => txt(cx(n), 180, n, { size: 11.5, mono: true, weight: free.includes(n) ? 800 : 400, fill: free.includes(n) ? C.slate : C.muted })).join('')}
    ${txt(340, 205, L.caption, { size: 11.5, fill: C.slate })}
  `);
};

// CSMA/CA : écouter, attendre, parler, être acquitté
const diagCsma = L => {
  const seg = (x, w, col, lab, y = 70) => `${box(x, y, w, 40, col + '22', col, 6)}${txt(x + w / 2, y + 25, lab, { size: 11, weight: 700, fill: col })}`;
  return svg(680, 190, `
    ${txt(72, 95, L.air, { anchor: 'end', size: 11, weight: 700 })}
    ${seg(80, 120, C.muted, L.busy)}${seg(205, 50, C.slate, 'DIFS')}${seg(260, 140, C.yellow, L.wait)}${seg(405, 150, C.blue, L.data)}${seg(560, 30, C.slate, '')}${seg(595, 60, C.green, 'ACK')}
    ${arrow(80, 140, 670, 140, 'slate', { dash: false, w: 1.5 })}${txt(660, 160, L.time, { anchor: 'end', size: 11, fill: C.muted })}
    ${txt(140, 55, L.s1, { size: 11, fill: C.slate })}${txt(330, 55, L.s2, { size: 11, fill: C.slate })}${txt(480, 55, L.s3, { size: 11, fill: C.slate })}${txt(625, 55, L.s4, { size: 11, fill: C.slate })}
    ${txt(340, 182, L.note, { size: 11, fill: C.muted })}
  `);
};

// Chronologie de la sécurité Wi‑Fi
const diagSec = L => {
  const items = [['WEP', '1997', C.red, L.wep], ['WPA', '2003', C.orange, L.wpa], ['WPA2', '2004', C.green, L.wpa2], ['WPA3', '2018', C.teal, L.wpa3]];
  return svg(680, 170, `
    <line x1="60" y1="70" x2="620" y2="70" stroke="#cbd5e1" stroke-width="4"/>
    ${items.map(([n, y, col, d], i) => {
      const x = 95 + i * 163;
      return `<circle cx="${x}" cy="70" r="12" fill="${col}"/>${txt(x, 40, n, { size: 15, weight: 800, fill: col })}${txt(x, 104, y, { size: 11.5, mono: true, fill: C.slate })}${txt(x, 130, d, { size: 11, fill: C.slate })}`;
    }).join('')}
  `);
};

// ---------- Quiz ----------

const quizBitsFr = [
  { q: 'Ta box annonce 500 Mbit/s. Combien de temps, au minimum, pour télécharger un fichier de 1 Go ?', a: ['2 secondes', 'Environ 16 secondes', 'Environ 2 minutes'], ok: 1, why: '1 Go = 8 Gbit = 8 000 Mbit. 8 000 ÷ 500 = 16 secondes. En pratique un peu plus, car le débit réel est toujours inférieur au débit annoncé.' },
  { q: 'Tu passes d\'une offre à 100 Mbit/s à une offre à 1 Gbit/s. Ton ping vers un serveur de jeu à l\'autre bout du monde…', a: ['est divisé par 10', 'ne change presque pas', 'double'], ok: 1, why: 'La latence dépend surtout de la distance (la vitesse de la lumière dans la fibre) et des équipements traversés, pas de la largeur du tuyau. Un débit plus élevé fait passer plus de bits par seconde, il ne les fait pas arriver plus tôt.' },
];
const quizBitsEn = [
  { q: 'Your box advertises 500 Mbit/s. What is the minimum time to download a 1 GB file?', a: ['2 seconds', 'About 16 seconds', 'About 2 minutes'], ok: 1, why: '1 GB = 8 Gbit = 8,000 Mbit. 8,000 ÷ 500 = 16 seconds. In practice a bit more, because real throughput is always below the advertised rate.' },
  { q: 'You switch from a 100 Mbit/s plan to a 1 Gbit/s plan. Your ping to a game server on the other side of the world…', a: ['is divided by 10', 'barely changes', 'doubles'], ok: 1, why: 'Latency depends mostly on distance (the speed of light in fibre) and on the equipment crossed, not on the width of the pipe. A higher rate pushes more bits per second, it doesn\'t make them arrive sooner.' },
];

const quizFr = [
  { q: 'Tu veux relier deux bâtiments à 2 km. Quel support ?', a: ['Câble cuivre Cat6a', 'Fibre optique monomode', 'Wi‑Fi 6'], ok: 1, why: 'Le cuivre est limité à 100 m, le Wi‑Fi à quelques dizaines de mètres. La fibre monomode va jusqu\'à des dizaines de kilomètres, et elle ne conduit pas l\'électricité entre les deux bâtiments.' },
  { q: 'Tu branches deux PC directement avec un câble droit, et ça marche. Pourquoi ?', a: ['Les câbles droits et croisés sont identiques', 'Les cartes réseau font de l\'auto MDI-X : elles inversent elles-mêmes émission et réception', 'Les PC utilisent le Wi‑Fi en secours'], ok: 1, why: 'Sans auto MDI-X, il faudrait un câble croisé entre deux appareils du même type. Presque tout le matériel récent détecte la situation et s\'adapte.' },
  { q: 'Dans la bande 2,4 GHz, quels canaux choisir pour trois points d\'accès voisins ?', a: ['1, 2 et 3', '1, 6 et 11', '6, 6 et 6'], ok: 1, why: 'Un canal fait 20 MHz de large mais les canaux ne sont espacés que de 5 MHz : des canaux proches se chevauchent et se brouillent. 1, 6 et 11 sont assez éloignés pour ne pas se gêner.' },
  { q: 'Pourquoi le Wi‑Fi utilise-t-il CSMA/CA (éviter les collisions) plutôt que de détecter les collisions comme l\'ancien Ethernet ?', a: ['Parce qu\'une antenne qui émet n\'entend pas les autres pendant ce temps', 'Parce que les ondes radio ne se percutent jamais', 'Parce que le Wi‑Fi n\'a pas d\'adresses MAC'], ok: 0, why: 'Le signal qu\'une station émet couvre largement les signaux faibles qui arrivent de loin : elle ne peut pas détecter une collision en direct. Elle attend donc un temps aléatoire avant de parler, et compte sur un accusé de réception (ACK) pour savoir si la trame est passée.' },
  { q: 'Quel protocole de sécurité ne doit plus jamais être utilisé ?', a: ['WEP', 'WPA2', 'WPA3'], ok: 0, why: 'WEP réutilise des vecteurs d\'initialisation trop courts (24 bits) avec RC4 : en capturant assez de trafic, on retrouve la clé en quelques minutes. WPA2 avec un mot de passe solide reste correct, WPA3 est le meilleur choix aujourd\'hui.' },
];
const quizEn = [
  { q: 'You want to connect two buildings 2 km apart. Which medium?', a: ['Cat6a copper cable', 'Single-mode optical fibre', 'Wi‑Fi 6'], ok: 1, why: 'Copper is limited to 100 m, Wi‑Fi to a few dozen metres. Single-mode fibre reaches tens of kilometres, and it doesn\'t conduct electricity between the two buildings.' },
  { q: 'You connect two PCs directly with a straight-through cable, and it works. Why?', a: ['Straight and crossover cables are identical', 'The network cards do auto MDI-X: they swap transmit and receive themselves', 'The PCs fall back to Wi‑Fi'], ok: 1, why: 'Without auto MDI-X, you would need a crossover cable between two devices of the same type. Almost all recent hardware detects the situation and adapts.' },
  { q: 'In the 2.4 GHz band, which channels should three neighbouring access points use?', a: ['1, 2 and 3', '1, 6 and 11', '6, 6 and 6'], ok: 1, why: 'A channel is 20 MHz wide but channels are only 5 MHz apart: nearby channels overlap and interfere. 1, 6 and 11 are far enough apart not to disturb each other.' },
  { q: 'Why does Wi‑Fi use CSMA/CA (avoiding collisions) instead of detecting collisions like old Ethernet?', a: ['Because an antenna that is transmitting can\'t hear the others at the same time', 'Because radio waves never collide', 'Because Wi‑Fi has no MAC addresses'], ok: 0, why: 'The signal a station transmits drowns out the weak signals arriving from far away: it can\'t detect a collision live. So it waits a random time before talking, and relies on an acknowledgement (ACK) to know the frame got through.' },
  { q: 'Which security protocol must never be used again?', a: ['WEP', 'WPA2', 'WPA3'], ok: 0, why: 'WEP reuses initialisation vectors that are too short (24 bits) with RC4: by capturing enough traffic, the key can be recovered in minutes. WPA2 with a strong password is still acceptable; WPA3 is the best choice today.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'layer1', title: 'La couche physique : des bits aux signaux', html: () => `
<p class="lead">Depuis le début du cours, on parle d'adresses, de trames, de paquets. Mais au fond, sur le câble, il n'y a ni adresse ni paquet : il n'y a que de l'électricité, de la lumière ou des ondes radio. Ce chapitre descend tout en bas de la pile, à la <b>couche 1</b>, la couche physique.</p>
<p>Son rôle tient en une phrase : <b>transformer une suite de bits en un signal qui peut voyager, et retransformer ce signal en bits à l'arrivée</b>. Elle ne sait pas ce qu'est une adresse MAC, encore moins une adresse IP. Elle reçoit des 0 et des 1 de la couche 2, et elle les envoie, c'est tout. Mais pour le faire, elle doit tout définir : la forme des prises, le type de câble, les tensions électriques, les couleurs de lumière, les fréquences radio, la vitesse.</p>
${diagMedia({ cu: 'Cuivre (RJ45)', cuD: 'impulsions électriques', cuR: 'jusqu\'à 100 m', fo: 'Fibre optique', foD: 'impulsions de lumière', foR: 'jusqu\'à des dizaines de km', wifi: 'Wi‑Fi', wifiD: 'ondes radio', wifiR: 'quelques dizaines de m' })}
<p>Il existe trois grandes familles de supports, et on va les voir une par une dans ce chapitre : le <b>cuivre</b> (le câble réseau classique), la <b>fibre optique</b> et le <b>sans-fil</b>. Le simulateur, lui, résume tout ça à « un câble » qui marche toujours : c'est voulu, pour qu'on puisse se concentrer sur les couches du dessus. Dans la vraie vie, la plupart des pannes réseau commencent ici : un câble abîmé, une prise mal sertie, un Wi‑Fi saturé.</p>

<h3>Coder un bit : plus subtil qu'il n'y paraît</h3>
<p>L'idée la plus simple serait : une tension haute pour 1, une tension basse pour 0. C'est le principe, et le schéma le montre pour la suite <code>10110001</code>.</p>
${diagSignal({ high: 'tension haute', low: 'tension basse', zeros: 'trois 0 : le signal reste plat', zeros2: 'Combien de 0 exactement ? Le récepteur doit compter avec une horloge parfaitement réglée.' })}
<p>Le problème apparaît dès qu'il y a une longue série de bits identiques : le signal reste plat. Le récepteur doit alors deviner combien de bits sont passés, en se fiant à sa propre horloge. Si les deux horloges dérivent un tout petit peu, il compte un bit de trop ou de moins, et toute la trame est fausse. Les vrais codages règlent ce problème en garantissant des <b>transitions régulières</b> dans le signal, qui servent de repère au récepteur pour rester synchronisé. L'Ethernet à 10 Mbit/s (10BASE-T, que la plupart des cartes réseau savent encore parler) utilise par exemple le codage <b>Manchester</b>, où chaque bit est représenté par un changement de niveau au milieu de son intervalle (montée ou descente).</p>
<p>Plus on monte en vitesse, plus les codages deviennent astucieux : au lieu de deux niveaux, on en utilise plusieurs, pour transporter plusieurs bits à chaque « symbole » envoyé. Sur la fibre, on joue sur la lumière. En Wi‑Fi, on modifie l'amplitude et la phase d'une onde radio. Tu n'as pas besoin de connaître ces codages par cœur : retiens simplement qu'il y a toujours une <b>convention</b> entre émetteur et récepteur, définie par la norme, et que c'est elle qui fixe la vitesse maximale.</p>

<h3>Bande passante, débit réel et latence</h3>
<p>Trois mots reviennent sans cesse, et on les confond facilement.</p>
${diagPipe({ src: 'Émetteur', dst: 'Récepteur', bw: 'bande passante', thr: 'débit réel : ce qui passe vraiment', lat: 'latence : le temps du trajet d\'un bout à l\'autre', note: 'Un tuyau peut être très large (gros débit) et très long (forte latence) en même temps.' })}
<ul>
<li><b>La bande passante</b> (ou débit théorique) : la capacité maximale du lien, en bits par seconde. Un port « Gigabit » a une bande passante de 1 Gbit/s.</li>
<li><b>Le débit réel</b> : ce que tu obtiens vraiment. Il est toujours plus faible, parce qu'une partie des bits sert aux en-têtes (Ethernet, IP, TCP), parce que le lien est partagé, et parce que l'appareil le plus lent du chemin fixe la limite. Sur un lien Gigabit, un transfert de fichier plafonne en général autour de 940 Mbit/s.</li>
<li><b>La latence</b> : le temps que met un bit pour aller d'un bout à l'autre. Elle se mesure en millisecondes. C'est elle que tu vois dans le « temps » (<code>time=</code>) affiché par un <code>ping</code> (qui mesure en fait l'aller-retour).</li>
</ul>
<div class="warn"><b>Le piège des bits et des octets</b><br>Les débits réseau s'expriment en <b>bits</b> par seconde (Mbit/s, petit b), les tailles de fichiers en <b>octets</b> (Mo, Go). Un octet = 8 bits. Un téléchargement à 100 Mbit/s fait donc passer environ 12,5 Mo par seconde, pas 100.</div>
<p><b>Exemple travaillé.</b> Tu télécharges un jeu de 2 Go avec une fibre à 1 Gbit/s.</p>
<ol class="steps">
<li>On convertit la taille en bits : 2 Go × 8 = 16 Gbit.</li>
<li>Temps théorique : 16 Gbit ÷ 1 Gbit/s = 16 secondes.</li>
<li>Avec un débit réel de 900 Mbit/s : 16 000 ÷ 900 ≈ 18 secondes. En Wi‑Fi à 300 Mbit/s réels : 16 000 ÷ 300 ≈ 53 secondes.</li>
</ol>
<p><b>Et la latence ?</b> La lumière dans une fibre (et le signal dans un câble cuivre) avance à environ 200 000 km/s, soit <b>1 ms tous les 200 km</b>. Paris – New York, c'est environ 5 800 km à vol d'oiseau : au moins 29 ms pour l'aller, donc 58 ms pour un aller-retour, même avec un lien infiniment large. En réalité on mesure plutôt 70 à 80 ms, car les câbles ne vont pas en ligne droite et chaque routeur traversé ajoute un peu d'attente. Voilà pourquoi augmenter ton débit ne réduit pas ton ping.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>La couche 1 transforme les bits en signaux (électriques, lumineux, radio) et inversement. Elle ignore les adresses.</li>
<li>Un codage garantit des transitions régulières pour que le récepteur reste synchronisé.</li>
<li>Bande passante = capacité, débit réel = ce qui passe, latence = durée du trajet. Débit en bits, fichiers en octets : facteur 8.</li></ul></div>
<div data-quiz></div>`, quiz: quizBitsFr },
    {
      id: 'cables', title: 'Le cuivre : paires torsadées et RJ45', html: () => `
<p>Le câble que tu branches entre ton ordinateur et ta box, ou entre un PC et une prise murale au bureau, s'appelle un câble à <b>paires torsadées</b>. C'est de loin le support le plus répandu dans les réseaux locaux. Ouvrons-le.</p>
${diagRj45({ pairs: '4 paires de fils de cuivre, torsadées', plug: 'Prise RJ45 : 8 contacts', std: 'Ordre des couleurs selon la norme T568B', twist: 'Chaque paire est enroulée sur elle-même' })}
<p>À l'intérieur, il y a <b>8 fils</b> de cuivre, regroupés en <b>4 paires</b> de couleur (orange, vert, bleu, marron), chaque fil coloré étant accompagné d'un fil blanc rayé de la même couleur. Au bout, la prise s'appelle <b>RJ45</b> (son nom technique exact est 8P8C, mais tout le monde dit RJ45). L'ordre des fils dans la prise est fixé par une norme, très souvent <b>T568B</b> (il existe aussi T568A, qui échange les paires orange et verte).</p>

<h3>Pourquoi torsader les fils ?</h3>
<p>Un câble qui transporte un signal électrique se comporte un peu comme une antenne : il capte les champs électromagnétiques autour de lui (un moteur, un néon, un câble électrique qui passe à côté) et il en émet lui-même. Ces <b>perturbations électromagnétiques</b> (on dit aussi interférences, ou EMI) déforment le signal. Il y a aussi la <b>diaphonie</b> : une paire qui « bave » sur sa voisine dans le même câble.</p>
<p>L'astuce : sur chaque paire, le signal est envoyé sur les deux fils en même temps, mais à l'envers (l'un en positif, l'autre en négatif). Le récepteur regarde la <b>différence</b> entre les deux. Une perturbation extérieure frappe les deux fils de la même façon, puisqu'ils sont enroulés l'un autour de l'autre : elle s'ajoute aux deux, et disparaît quand on fait la différence. Plus la torsade est serrée et régulière, meilleure est la protection. Pour les environnements très perturbés (usines), on ajoute un <b>blindage</b> métallique autour des paires (câbles FTP, STP). Les câbles sans blindage s'appellent UTP.</p>

<h3>Les catégories</h3>
<p>Tous les câbles à paires torsadées ne se valent pas. On les classe en <b>catégories</b>, selon la fréquence maximale qu'ils supportent, donc le débit qu'ils permettent.</p>
<table class="cmp">
<tr><th>Catégorie</th><th>Fréquence</th><th>Débit typique sur 100 m</th><th>Usage</th></tr>
<tr><td><b>Cat5e</b></td><td>100 MHz</td><td>1 Gbit/s</td><td>Encore très courant, suffisant à la maison</td></tr>
<tr><td><b>Cat6</b></td><td>250 MHz</td><td>1 Gbit/s (10 Gbit/s jusqu'à environ 55 m)</td><td>Standard des installations récentes</td></tr>
<tr><td><b>Cat6a</b></td><td>500 MHz</td><td>10 Gbit/s</td><td>Bureaux neufs, liaisons vers les serveurs</td></tr>
</table>
<p class="small">Les catégories plus anciennes (Cat3, Cat5) ne sont plus installées. Il existe aussi des catégories supérieures (Cat7, Cat8), pour des usages spécifiques en salle serveur.</p>
<p>Un câble Cat6 branché sur une carte réseau à 100 Mbit/s ne fera pas mieux que 100 Mbit/s : comme toujours, c'est l'élément le plus lent qui fixe le débit. Et un bon câble mal serti ou écrasé sous un pied de bureau perd ses qualités.</p>

<h3>La limite des 100 mètres</h3>
<p>Le signal électrique s'affaiblit avec la distance (on parle d'<b>atténuation</b>) et se déforme. La norme Ethernet sur cuivre garantit le fonctionnement jusqu'à <b>100 m</b> entre deux équipements actifs. Au-delà, il faut un switch intermédiaire, ou passer à la fibre.</p>
${diag100m({ sw: 'Switch', panel: 'Baie de brassage', wall: 'Prise', patch: 'cordon ≤ 5 m', fixed: 'câble fixe dans les murs ≤ 90 m', patch2: 'cordon ≤ 5 m', total: 'Total du canal : 100 m maximum' })}
<p>Dans un bâtiment, on câble en général ainsi : un câble fixe d'au plus <b>90 m</b> court dans les murs, de la baie de brassage (dans le local technique) jusqu'à la prise murale. On ajoute de chaque côté un cordon de brassage court. Le total ne doit pas dépasser 100 m.</p>

<h3>Câble droit, câble croisé et auto MDI-X</h3>
<p>En Fast Ethernet (100 Mbit/s), seules deux paires servent : une pour émettre, une pour recevoir. Un PC émet sur les broches 1 et 2 et reçoit sur 3 et 6. Un switch fait l'inverse. Avec un câble <b>droit</b> (même ordre des fils aux deux bouts), l'émission du PC arrive bien sur la réception du switch.</p>
${diagCross({ straight: 'Câble droit', straightD: 'appareils de types différents', cross: 'Câble croisé', crossD: 'appareils du même type' })}
<p>Mais si tu relies <b>deux PC</b> (ou deux switchs), les deux émettent sur 1-2 et écoutent sur 3-6 : émission contre émission, rien ne passe. Il fallait alors un câble <b>croisé</b>, qui inverse les paires. Pendant des années, les techniciens ont gardé les deux types de câbles dans leur sacoche.</p>
<p>Aujourd'hui, c'est presque fini grâce à l'<b>auto MDI-X</b> : la carte réseau détecte toute seule de quel côté arrive le signal et inverse émission et réception si nécessaire. Presque tout le matériel récent le fait, donc un câble droit marche partout. En Gigabit, les quatre paires servent dans les deux sens à la fois, et la question ne se pose plus de la même façon. Il reste utile de connaître la différence : tu la croiseras dans les cours, les examens, et sur du vieux matériel.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Regarde les petites LED à côté de la prise réseau de ta box ou de ton PC : en général, une lumière indique que le lien est établi, et un clignotement qu'il y a du trafic. Pas de lumière du tout ? C'est un problème de couche 1 : câble débranché, abîmé ou mal enfoncé.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>4 paires torsadées, prise RJ45 à 8 contacts. La torsade et la transmission différentielle protègent des perturbations.</li>
<li>Cat5e : 1 Gbit/s. Cat6 : 1 Gbit/s (10 Gbit/s sur courte distance). Cat6a : 10 Gbit/s sur 100 m.</li>
<li>100 m maximum entre deux équipements actifs (90 m de câble fixe + cordons).</li>
<li>Droit entre types différents, croisé entre types identiques, mais l'auto MDI-X rend la question presque obsolète.</li></ul></div>` },
    {
      id: 'fiber', title: 'La fibre optique', html: () => `
<p>Quand il faut aller plus loin que 100 m, plus vite, ou traverser un environnement électriquement hostile, on passe à la <b>fibre optique</b>. Ici, plus d'électricité : les bits voyagent sous forme d'<b>impulsions de lumière</b> dans un fil de verre plus fin qu'un cheveu.</p>

<h3>Comment la lumière reste dans le fil</h3>
<p>Une fibre est faite de deux couches de verre : au centre, le <b>cœur</b>, où circule la lumière, et autour, la <b>gaine optique</b>, un verre légèrement différent. La différence entre les deux fait que la lumière qui touche la paroi avec un angle rasant est entièrement renvoyée vers le cœur : c'est la <b>réflexion totale interne</b>. La lumière rebondit ainsi tout le long du fil, même s'il fait des courbes (pas trop serrées : une fibre pliée à angle vif laisse fuir la lumière, ou casse). Le tout est protégé par un revêtement plastique.</p>
<p>À un bout, un émetteur (une LED ou un laser) allume et éteint la lumière très vite, ou fait varier son intensité. À l'autre bout, une photodiode transforme la lumière reçue en signal électrique. En général, il faut <b>deux fibres</b> pour un lien : une pour chaque sens.</p>
${diagFiber({ mm: 'Multimode : cœur large (50 ou 62,5 µm)', mmD: 'la lumière suit plusieurs chemins de longueurs différentes : elle s\'étale', sm: 'Monomode : cœur très fin (environ 9 µm)', smD: 'un seul chemin, presque en ligne droite : très longues distances', core: 'cœur', clad: 'gaine' })}

<h3>Multimode et monomode</h3>
<p>Il existe deux grandes familles, et la différence tient à la taille du cœur.</p>
<ul>
<li><b>La fibre multimode</b> a un cœur relativement large. La lumière peut y emprunter plusieurs chemins (plusieurs « modes ») : certains rayons vont presque tout droit, d'autres rebondissent beaucoup et font donc un trajet plus long. Résultat : une impulsion de lumière s'étale au fil de la distance, et au bout d'un moment les impulsions voisines se mélangent. On l'utilise sur des distances courtes, de quelques centaines de mètres : à l'intérieur d'un bâtiment, dans une salle serveur. Les émetteurs sont moins chers.</li>
<li><b>La fibre monomode</b> a un cœur si fin que la lumière n'a pratiquement qu'un seul chemin possible. L'impulsion reste nette sur de très longues distances : de quelques kilomètres à plusieurs dizaines de kilomètres sans répéteur. Elle demande un laser, plus précis et plus cher. C'est elle qu'utilisent les opérateurs, les liaisons entre bâtiments éloignés, et la fibre qui arrive chez toi.</li>
</ul>
<table class="cmp">
<tr><th></th><th>Multimode</th><th>Monomode</th></tr>
<tr><td>Cœur</td><td>50 ou 62,5 µm</td><td>environ 9 µm</td></tr>
<tr><td>Source de lumière</td><td>LED ou laser simple</td><td>laser</td></tr>
<tr><td>Distance typique</td><td>quelques centaines de mètres</td><td>jusqu'à des dizaines de km</td></tr>
<tr><td>Usage</td><td>dans un bâtiment, salle serveur</td><td>entre bâtiments, opérateurs, fibre à la maison</td></tr>
</table>

<h3>Pourquoi la fibre ?</h3>
<table class="cmp">
<tr><th>Critère</th><th>Fibre</th><th>Cuivre</th></tr>
<tr><td>Distance</td><td class="ok">km, voire dizaines de km</td><td class="ko">100 m</td></tr>
<tr><td>Perturbations électromagnétiques</td><td class="ok">totalement insensible (c'est de la lumière)</td><td class="ko">sensible, d'où les torsades et blindages</td></tr>
<tr><td>Liaison entre deux bâtiments</td><td class="ok">isole électriquement (pas de courant, pas de risque avec la foudre)</td><td class="ko">risque de différences de potentiel</td></tr>
<tr><td>Débit</td><td class="ok">très élevé, et évolutif en changeant les émetteurs</td><td>jusqu'à 10 Gbit/s en usage courant</td></tr>
<tr><td>Coût, installation</td><td class="ko">connecteurs délicats, soudure spécialisée, équipements plus chers</td><td class="ok">bon marché, se sertit facilement</td></tr>
<tr><td>Fragilité</td><td class="ko">n'aime pas les pliures serrées</td><td class="ok">robuste</td></tr>
</table>
<p>Un point important : un switch a en général des ports RJ45 pour le cuivre, et parfois des emplacements pour de petits modules amovibles, les <b>SFP</b>, qui transforment le signal électrique en lumière. On choisit le module selon le type de fibre et la distance. C'est comme ça qu'on relie deux switchs de bâtiments différents.</p>
<div class="warn"><b>Ne regarde jamais dans une fibre</b><br>Les lasers utilisés sont souvent invisibles (infrarouge) mais peuvent abîmer l'œil. Une fibre « éteinte » en apparence peut très bien être allumée.</div>
<div class="reallife"><b>🏡 La fibre chez toi</b><br>La fibre optique qui arrive dans ton logement (FTTH, « fibre jusqu'à l'abonné ») est une fibre monomode. Elle se termine sur un petit boîtier au mur (la prise optique), puis un cordon fibre va jusqu'à la box, qui convertit la lumière en signaux électriques pour ton réseau local. Derrière la box, tout redevient du cuivre ou du Wi‑Fi.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>La fibre transporte de la lumière dans un cœur de verre, guidée par réflexion totale interne. Deux fibres par lien, une par sens.</li>
<li>Multimode : cœur large, courtes distances, moins cher. Monomode : cœur fin, laser, longues distances.</li>
<li>Avantages : distance, débit, insensibilité aux perturbations, isolation électrique. Inconvénients : coût et fragilité.</li></ul></div>` },
    {
      id: 'wifi', title: 'Le Wi‑Fi : normes, bandes et canaux', html: () => `
<p>Le Wi‑Fi, c'est un réseau local comme les autres, sauf que le câble est remplacé par des <b>ondes radio</b>. Du point de vue des couches du dessus, rien ne change : les appareils ont une adresse MAC, une adresse IP, ils font de l'ARP, du DHCP, comme sur un câble. Ce qui change, c'est tout ce qui se passe en couche 1 et 2 : le support est partagé, invisible et ouvert à tous ceux qui sont à portée.</p>

<h3>Le point d'accès et le SSID</h3>
${diagWifi({ ap: 'Point d\'accès', ssid: 'SSID = le nom du réseau, ex. « Maison-5G »', same: 'même réseau local' })}
<p>Le <b>point d'accès</b> (AP, pour Access Point) est l'équipement qui émet le Wi‑Fi. Il joue le rôle d'un <b>switch sans fil</b> : il relie les appareils sans fil entre eux et au réseau câblé, dans le même réseau local. Il ne route pas : un PC en Wi‑Fi et un PC branché sur la même box sont dans le même sous-réseau IP. Dans une box, le point d'accès est simplement intégré à côté du routeur et du petit switch.</p>
<p>Chaque réseau Wi‑Fi a un nom, le <b>SSID</b> : c'est ce qui apparaît dans la liste quand tu cherches un réseau. Le point d'accès l'annonce plusieurs fois par seconde dans de petites trames appelées <b>balises</b> (beacons). Pour rejoindre le réseau, ton appareil s'<b>associe</b> au point d'accès, puis s'authentifie (avec le mot de passe, on y revient dans la leçon suivante). Dans une entreprise, plusieurs points d'accès diffusent le même SSID : ton portable passe de l'un à l'autre quand tu te déplaces, c'est l'<b>itinérance</b> (roaming).</p>

<h3>Les normes : 802.11 et les noms « Wi‑Fi 4, 5, 6 »</h3>
<p>Le Wi‑Fi est défini par la famille de normes <b>IEEE 802.11</b> (Ethernet, c'est 802.3). Chaque génération a ajouté une lettre, et comme personne ne s'y retrouvait, l'industrie leur a donné des numéros plus simples.</p>
<table class="cmp">
<tr><th>Norme</th><th>Nom commercial</th><th>Année</th><th>Bandes</th><th>Débit théorique max</th></tr>
<tr><td>802.11n</td><td><b>Wi‑Fi 4</b></td><td>2009</td><td>2,4 et 5 GHz</td><td>600 Mbit/s</td></tr>
<tr><td>802.11ac</td><td><b>Wi‑Fi 5</b></td><td>2013</td><td>5 GHz</td><td>plusieurs Gbit/s</td></tr>
<tr><td>802.11ax</td><td><b>Wi‑Fi 6</b> / <b>6E</b></td><td>2019 / 2020</td><td>2,4 et 5 GHz (+ 6 GHz pour le 6E)</td><td>environ 9,6 Gbit/s</td></tr>
</table>
<p class="small">Les normes plus anciennes (802.11b, a, g) ne sont plus vendues. La génération suivante, 802.11be, s'appelle Wi‑Fi 7.</p>
<p>Attention, ces débits sont théoriques : ils supposent les meilleures conditions, plusieurs antennes de chaque côté et un appareil seul à côté du point d'accès. Le débit réel est souvent <b>deux à trois fois plus faible</b>, et il est partagé entre tous les appareils. Les progrès de chaque génération portent moins sur le débit maximum que sur la capacité à servir <b>beaucoup d'appareils à la fois</b>, ce qui est l'objectif principal du Wi‑Fi 6.</p>

<h3>Les bandes de fréquence</h3>
<p>Le Wi‑Fi utilise trois bandes de fréquences radio, libres d'usage (sans licence), avec un compromis toujours le même : <b>plus la fréquence est haute, plus le débit possible est élevé, mais moins le signal porte loin et traverse les murs</b>.</p>
<ul>
<li><b>2,4 GHz</b> : bonne portée, traverse bien les murs, mais peu de place (seulement 3 canaux qui ne se chevauchent pas) et très encombrée : Wi‑Fi des voisins, Bluetooth, et même les fours à micro-ondes, qui chauffent l'eau à cette fréquence.</li>
<li><b>5 GHz</b> : beaucoup plus de canaux, donc moins d'embouteillages et plus de débit, mais une portée plus courte.</li>
<li><b>6 GHz</b> (Wi‑Fi 6E et 7) : une bande toute neuve, très large et encore peu occupée, mais la portée la plus faible.</li>
</ul>

<h3>Les canaux</h3>
<p>Chaque bande est découpée en <b>canaux</b>. Un point d'accès émet sur un canal donné. En 2,4 GHz, il y a 13 canaux en Europe, espacés de 5 MHz, mais chaque canal fait environ <b>20 MHz de large</b> : un canal déborde donc sur ses voisins.</p>
${diagChannels({ caption: 'Bande 2,4 GHz : chaque canal déborde sur ses voisins. Seuls 1, 6 et 11 ne se chevauchent pas.' })}
<p>Deux points d'accès sur des canaux qui se chevauchent se brouillent mutuellement, ce qui est encore pire que d'être sur le même canal. La règle classique est donc d'utiliser les canaux <b>1, 6 et 11</b>. En 5 GHz, il y a une vingtaine de canaux de 20 MHz qui ne se chevauchent pas (le nombre exact dépend du pays), et on peut même en coller plusieurs ensemble (40, 80, 160 MHz) pour aller plus vite : c'est une grosse partie du gain du Wi‑Fi 5.</p>

<h3>Le partage du support : CSMA/CA</h3>
<p>Voici la grande différence avec un switch. Sur un câble moderne, chaque appareil a son propre lien avec le switch, et il peut émettre et recevoir en même temps (full duplex). En Wi‑Fi, <b>tous les appareils d'un même canal partagent le même « air »</b>. Si deux appareils émettent en même temps, leurs signaux se mélangent et les deux trames sont perdues. Il faut donc parler <b>chacun son tour</b>.</p>
<p>Le Wi‑Fi utilise pour cela une méthode appelée <b>CSMA/CA</b> (accès multiple avec écoute de la porteuse et évitement des collisions). Dans les grandes lignes :</p>
${diagCsma({ air: 'Le canal', busy: 'occupé', wait: 'attente aléatoire', data: 'trame de données', time: 'temps', s1: '1. j\'écoute', s2: '2. j\'attends', s3: '3. je parle', s4: '4. accusé', note: 'Si l\'ACK n\'arrive pas, l\'émetteur suppose une collision et recommence, avec une attente plus longue.' })}
<ol class="steps">
<li>L'appareil <b>écoute</b> le canal. Si quelqu'un parle, il attend que ce soit fini.</li>
<li>Quand le canal devient libre, il attend encore un court délai fixe, puis un <b>délai aléatoire</b>. Ce hasard est la clé : si deux appareils attendaient la même chose, ils ne partiraient pas exactement en même temps.</li>
<li>Si le canal est toujours libre à la fin de son attente, il <b>émet</b> sa trame.</li>
<li>Le destinataire renvoie un <b>accusé de réception</b> (ACK). Pas d'ACK ? L'émetteur considère que la trame est perdue et recommence.</li>
</ol>
<p>Pourquoi « éviter » les collisions au lieu de les détecter, comme le faisait l'ancien Ethernet sur câble partagé ? Parce qu'une antenne qui émet est « assourdie » par son propre signal : elle ne peut pas entendre en même temps un autre appareil plus lointain. Elle ne sait donc qu'après coup, grâce à l'ACK, si tout s'est bien passé.</p>
<p>Conséquence pratique : tout ce temps d'écoute, d'attente et d'accusés réduit le débit utile. Et plus il y a d'appareils (et de voisins sur le même canal), plus chacun attend. Un appareil lent, loin du point d'accès, occupe aussi l'air plus longtemps pour envoyer la même quantité de données, et ralentit tout le monde.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box affiche peut-être deux réseaux, du genre « Maison » et « Maison-5G » : c'est le même point d'accès qui émet sur deux bandes. Près de la box, préfère le 5 GHz (plus rapide). À l'autre bout de la maison, le 2,4 GHz passera peut-être mieux. Et pour un ordinateur fixe ou une console, un câble reste imbattable : pas de partage, pas d'attente.</div>
<p class="small">Le simulateur ne gère pas le Wi‑Fi : tous les liens y sont des câbles. Ce que tu y apprends sur IP, ARP ou DHCP s'applique pourtant tel quel à un réseau Wi‑Fi.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le point d'accès est un switch sans fil ; le SSID est le nom du réseau.</li>
<li>802.11n = Wi‑Fi 4, 802.11ac = Wi‑Fi 5, 802.11ax = Wi‑Fi 6. Débits théoriques, partagés entre les appareils.</li>
<li>2,4 GHz : portée, mais encombré (canaux 1, 6, 11). 5 et 6 GHz : plus de canaux et de débit, moins de portée.</li>
<li>Le support est partagé : CSMA/CA fait parler les appareils chacun leur tour, avec attente aléatoire et accusés de réception.</li></ul></div>` },
    {
      id: 'wifisec', title: 'Sécuriser le Wi‑Fi, quiz et récapitulatif', html: () => `
<p>Avec un câble, pour écouter le trafic, il faut se brancher physiquement : entrer dans le bâtiment, trouver une prise. Avec le Wi‑Fi, les ondes traversent les murs et débordent dans la rue. <b>N'importe qui à portée peut capter toutes les trames</b>, sans que personne ne s'en aperçoive. La seule protection possible, c'est de <b>chiffrer</b> ce qui passe dans l'air, et de ne laisser entrer que ceux qui ont la bonne clé.</p>
${diagSec({ wep: 'cassé', wpa: 'transition', wpa2: 'AES, encore très utilisé', wpa3: 'recommandé' })}

<h3>WEP : l'histoire d'un échec</h3>
<p>Le premier protocole de sécurité du Wi‑Fi s'appelait <b>WEP</b> (Wired Equivalent Privacy, « confidentialité équivalente au filaire »). Le nom était ambitieux. Le résultat beaucoup moins.</p>
<p>WEP chiffre chaque trame avec l'algorithme RC4, à partir de la clé du réseau combinée à un petit nombre qui change à chaque trame, le <b>vecteur d'initialisation</b> (IV). Le problème : cet IV ne fait que <b>24 bits</b>, soit environ 16 millions de valeurs. Ça paraît beaucoup, mais un réseau chargé envoie des milliers de trames par seconde : les mêmes IV reviennent forcément, et vite. Or réutiliser la même combinaison clé + IV pour chiffrer deux messages différents est une faute grave en cryptographie : en comparant les deux, on apprend des choses sur le contenu. De plus, l'IV circule en clair, et certaines valeurs font fuiter des informations sur la clé elle-même.</p>
<p>Dès 2001, des chercheurs ont montré comment retrouver la clé en accumulant assez de trames. Les attaques se sont ensuite améliorées : aujourd'hui, des outils libres cassent une clé WEP en <b>quelques minutes</b>, quelle que soit sa complexité. Un mot de passe plus long n'y change rien, car c'est la conception qui est fautive. WEP doit être considéré comme équivalent à un réseau ouvert.</p>

<h3>WPA, puis WPA2</h3>
<p>En urgence, l'industrie a publié <b>WPA</b> (2003), une solution de transition qui pouvait tourner sur le matériel existant, avant la vraie correction : <b>WPA2</b> (2004). WPA2 utilise le chiffrement <b>AES</b>, solide et toujours considéré comme sûr. Il existe en deux versions :</p>
<ul>
<li><b>WPA2-Personnel</b> (ou PSK, clé pré-partagée) : un seul mot de passe pour tout le monde. C'est ce que tu as à la maison.</li>
<li><b>WPA2-Entreprise</b> : chaque utilisateur se connecte avec ses propres identifiants, vérifiés par un serveur d'authentification (norme 802.1X, souvent avec un serveur RADIUS). Quand quelqu'un quitte l'entreprise, on désactive son compte, sans changer le mot de passe de tous les autres.</li>
</ul>
<p>Le point faible de WPA2-Personnel : un attaquant qui capture le court échange de connexion d'un appareil (la « poignée de main ») peut ensuite, tranquillement chez lui, essayer des millions de mots de passe par seconde pour trouver celui qui correspond. Avec un mot de passe court ou courant (« motdepasse123 »), c'est rapide. Avec une longue phrase aléatoire, c'est hors de portée.</p>

<h3>WPA3</h3>
<p><b>WPA3</b> (2018) corrige ce point faible. En mode Personnel, il remplace la clé pré-partagée par un échange appelé <b>SAE</b>, conçu pour qu'une capture ne permette plus d'essayer des mots de passe hors ligne : chaque essai demande d'interagir avec le point d'accès. Il apporte aussi la <b>confidentialité persistante</b> : même si le mot de passe fuit plus tard, le trafic enregistré auparavant reste illisible. Si tous tes appareils le supportent, c'est le choix à faire.</p>
<div class="warn"><b>Le Wi‑Fi public</b><br>Un réseau ouvert (sans mot de passe), comme dans un café ou une gare, n'est en général pas chiffré : les autres clients peuvent voir passer ce qui n'est pas protégé par ailleurs. Heureusement, la plupart des sites utilisent aujourd'hui HTTPS, qui chiffre au niveau de l'application. Mais méfie-toi aussi des faux points d'accès qui portent le nom du café.</div>
<div class="reallife"><b>🏡 Chez toi</b><br>Dans l'interface de ta box, vérifie le mode de sécurité : WPA2 (AES) au minimum, WPA3 ou « WPA2/WPA3 » si c'est proposé. Choisis un mot de passe long. Et si un vieil appareil n'accepte que WEP, ce n'est pas une raison pour baisser la sécurité de tout le réseau : il est temps de le remplacer.</div>

<h3>Récapitulatif du chapitre</h3>
<table class="cmp">
<tr><th></th><th>Cuivre</th><th>Fibre</th><th>Wi‑Fi</th></tr>
<tr><td>Signal</td><td>électrique</td><td>lumière</td><td>ondes radio</td></tr>
<tr><td>Distance</td><td>100 m</td><td>centaines de m (multimode) à dizaines de km (monomode)</td><td>quelques dizaines de m</td></tr>
<tr><td>Débit courant</td><td>1 à 10 Gbit/s</td><td>10 Gbit/s et plus</td><td>quelques centaines de Mbit/s réels, partagés</td></tr>
<tr><td>Point fort</td><td>bon marché, simple</td><td>distance, insensible aux perturbations</td><td>mobilité</td></tr>
<tr><td>Point faible</td><td>distance, perturbations</td><td>coût, fragilité</td><td>support partagé, sécurité à soigner</td></tr>
</table>
<div class="keypoint"><b>À retenir</b><ul>
<li>La couche 1 transporte des bits sous forme de signaux. Bande passante, débit réel et latence sont trois choses différentes.</li>
<li>Cuivre : paires torsadées, RJ45, Cat5e / Cat6 / Cat6a, 100 m max, auto MDI-X.</li>
<li>Fibre : multimode pour le court, monomode pour le long.</li>
<li>Wi‑Fi : point d'accès et SSID, Wi‑Fi 4/5/6, bandes 2,4 / 5 / 6 GHz, canaux 1-6-11, CSMA/CA.</li>
<li>Sécurité : jamais WEP, au moins WPA2 avec un mot de passe solide, WPA3 si possible.</li></ul></div>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'layer1', title: 'The physical layer: from bits to signals', html: () => `
<p class="lead">Since the start of this course we've talked about addresses, frames and packets. But deep down, on the cable, there are no addresses and no packets: there is only electricity, light or radio waves. This chapter goes all the way down the stack, to <b>layer 1</b>, the physical layer.</p>
<p>Its role fits in one sentence: <b>turn a sequence of bits into a signal that can travel, and turn that signal back into bits on arrival</b>. It doesn't know what a MAC address is, let alone an IP address. It receives 0s and 1s from layer 2 and sends them, that's all. But to do that it has to define everything: the shape of the plugs, the type of cable, the voltages, the colours of light, the radio frequencies, the speed.</p>
${diagMedia({ cu: 'Copper (RJ45)', cuD: 'electrical pulses', cuR: 'up to 100 m', fo: 'Optical fibre', foD: 'pulses of light', foR: 'up to tens of km', wifi: 'Wi‑Fi', wifiD: 'radio waves', wifiR: 'a few dozen m' })}
<p>There are three big families of media, and we'll look at them one by one in this chapter: <b>copper</b> (the classic network cable), <b>optical fibre</b> and <b>wireless</b>. The simulator sums all this up as “a cable” that always works: that's deliberate, so we can focus on the layers above. In real life, most network faults start here: a damaged cable, a badly crimped plug, a saturated Wi‑Fi.</p>

<h3>Encoding a bit: subtler than it looks</h3>
<p>The simplest idea would be: a high voltage for 1, a low voltage for 0. That's the principle, and the diagram shows it for the sequence <code>10110001</code>.</p>
${diagSignal({ high: 'high voltage', low: 'low voltage', zeros: 'three 0s: the signal stays flat', zeros2: 'Exactly how many 0s? The receiver must count with a perfectly tuned clock.' })}
<p>The problem shows up as soon as there's a long run of identical bits: the signal stays flat. The receiver then has to guess how many bits went by, relying on its own clock. If the two clocks drift even slightly, it counts one bit too many or too few, and the whole frame is wrong. Real encodings solve this by guaranteeing <b>regular transitions</b> in the signal, which the receiver uses as markers to stay synchronised. 10 Mbit/s Ethernet (10BASE-T, which most network cards can still speak), for example, uses <b>Manchester</b> encoding, where each bit is represented by a change of level in the middle of its time slot (rising or falling).</p>
<p>The faster you go, the cleverer the encodings get: instead of two levels, several are used, to carry several bits in each “symbol” sent. On fibre, it's done with light. In Wi‑Fi, the amplitude and phase of a radio wave are changed. You don't need to know these encodings by heart: just remember that there is always a <b>convention</b> between sender and receiver, defined by the standard, and that it sets the maximum speed.</p>

<h3>Bandwidth, real throughput and latency</h3>
<p>Three words come up all the time, and they're easy to mix up.</p>
${diagPipe({ src: 'Sender', dst: 'Receiver', bw: 'bandwidth', thr: 'real throughput: what actually gets through', lat: 'latency: the time to travel from one end to the other', note: 'A pipe can be very wide (high throughput) and very long (high latency) at the same time.' })}
<ul>
<li><b>Bandwidth</b> (or theoretical rate): the maximum capacity of the link, in bits per second. A “Gigabit” port has a bandwidth of 1 Gbit/s.</li>
<li><b>Real throughput</b>: what you actually get. It's always lower, because some of the bits are used by headers (Ethernet, IP, TCP), because the link is shared, and because the slowest device on the path sets the limit. On a Gigabit link, a file transfer usually tops out around 940 Mbit/s.</li>
<li><b>Latency</b>: the time a bit takes to get from one end to the other. It's measured in milliseconds. It's what you see in the “time” (<code>time=</code>) shown by a <code>ping</code> (which actually measures the round trip).</li>
</ul>
<div class="warn"><b>The bits-versus-bytes trap</b><br>Network rates are expressed in <b>bits</b> per second (Mbit/s, small b), file sizes in <b>bytes</b> (MB, GB). One byte = 8 bits. A 100 Mbit/s download therefore moves about 12.5 MB per second, not 100.</div>
<p><b>Worked example.</b> You download a 2 GB game over a 1 Gbit/s fibre line.</p>
<ol class="steps">
<li>Convert the size to bits: 2 GB × 8 = 16 Gbit.</li>
<li>Theoretical time: 16 Gbit ÷ 1 Gbit/s = 16 seconds.</li>
<li>With a real throughput of 900 Mbit/s: 16,000 ÷ 900 ≈ 18 seconds. Over Wi‑Fi at a real 300 Mbit/s: 16,000 ÷ 300 ≈ 53 seconds.</li>
</ol>
<p><b>And latency?</b> Light in a fibre (and the signal in a copper cable) travels at about 200,000 km/s, that is <b>1 ms every 200 km</b>. Paris to New York is about 5,800 km as the crow flies: at least 29 ms one way, so 58 ms for a round trip, even with an infinitely wide link. In reality you measure more like 70 to 80 ms, because cables don't run in a straight line and each router crossed adds a little waiting. That's why a faster plan doesn't lower your ping.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Layer 1 turns bits into signals (electrical, light, radio) and back. It ignores addresses.</li>
<li>An encoding guarantees regular transitions so the receiver stays synchronised.</li>
<li>Bandwidth = capacity, real throughput = what gets through, latency = travel time. Rates in bits, files in bytes: a factor of 8.</li></ul></div>
<div data-quiz></div>`, quiz: quizBitsEn },
    {
      id: 'cables', title: 'Copper: twisted pairs and RJ45', html: () => `
<p>The cable you plug between your computer and your box, or between a PC and a wall socket at the office, is called a <b>twisted-pair</b> cable. It's by far the most common medium in local networks. Let's open it up.</p>
${diagRj45({ pairs: '4 pairs of copper wires, twisted', plug: 'RJ45 plug: 8 contacts', std: 'Colour order per the T568B standard', twist: 'Each pair is wound around itself' })}
<p>Inside there are <b>8 copper wires</b>, grouped into <b>4 coloured pairs</b> (orange, green, blue, brown), each coloured wire paired with a white wire striped in the same colour. At the end, the plug is called <b>RJ45</b> (its exact technical name is 8P8C, but everyone says RJ45). The order of the wires in the plug is set by a standard, very often <b>T568B</b> (there's also T568A, which swaps the orange and green pairs).</p>

<h3>Why twist the wires?</h3>
<p>A cable carrying an electrical signal behaves a bit like an antenna: it picks up the electromagnetic fields around it (a motor, a fluorescent light, a power cable running alongside) and emits some itself. This <b>electromagnetic interference</b> (EMI) distorts the signal. There's also <b>crosstalk</b>: one pair “bleeding” onto its neighbour in the same cable.</p>
<p>The trick: on each pair, the signal is sent on both wires at once, but inverted (one positive, the other negative). The receiver looks at the <b>difference</b> between the two. Outside interference hits both wires the same way, since they're wound around each other: it's added to both, and vanishes when the difference is taken. The tighter and more regular the twist, the better the protection. For very noisy environments (factories), a metal <b>shield</b> is added around the pairs (FTP, STP cables). Unshielded cables are called UTP.</p>

<h3>Categories</h3>
<p>Not all twisted-pair cables are equal. They're classified into <b>categories</b> according to the maximum frequency they support, and therefore the rate they allow.</p>
<table class="cmp">
<tr><th>Category</th><th>Frequency</th><th>Typical rate over 100 m</th><th>Use</th></tr>
<tr><td><b>Cat5e</b></td><td>100 MHz</td><td>1 Gbit/s</td><td>Still very common, enough at home</td></tr>
<tr><td><b>Cat6</b></td><td>250 MHz</td><td>1 Gbit/s (10 Gbit/s up to about 55 m)</td><td>Standard for recent installations</td></tr>
<tr><td><b>Cat6a</b></td><td>500 MHz</td><td>10 Gbit/s</td><td>New offices, links to servers</td></tr>
</table>
<p class="small">Older categories (Cat3, Cat5) are no longer installed. Higher categories also exist (Cat7, Cat8), for specific uses in server rooms.</p>
<p>A Cat6 cable plugged into a 100 Mbit/s network card won't do better than 100 Mbit/s: as always, the slowest element sets the rate. And a good cable that's badly crimped or crushed under a desk leg loses its qualities.</p>

<h3>The 100-metre limit</h3>
<p>The electrical signal weakens with distance (this is called <b>attenuation</b>) and gets distorted. The copper Ethernet standard guarantees operation up to <b>100 m</b> between two active devices. Beyond that, you need a switch in between, or you move to fibre.</p>
${diag100m({ sw: 'Switch', panel: 'Patch panel', wall: 'Socket', patch: 'patch cord ≤ 5 m', fixed: 'fixed cable in the walls ≤ 90 m', patch2: 'patch cord ≤ 5 m', total: 'Total channel length: 100 m maximum' })}
<p>In a building, cabling is usually done like this: a fixed cable of at most <b>90 m</b> runs through the walls, from the patch panel (in the wiring closet) to the wall socket. A short patch cord is added at each end. The total must not exceed 100 m.</p>

<h3>Straight-through, crossover and auto MDI-X</h3>
<p>In Fast Ethernet (100 Mbit/s), only two pairs are used: one to transmit, one to receive. A PC transmits on pins 1 and 2 and receives on 3 and 6. A switch does the opposite. With a <b>straight-through</b> cable (same wire order at both ends), the PC's transmit lands on the switch's receive.</p>
${diagCross({ straight: 'Straight-through cable', straightD: 'devices of different types', cross: 'Crossover cable', crossD: 'devices of the same type' })}
<p>But if you connect <b>two PCs</b> (or two switches), both transmit on 1-2 and listen on 3-6: transmit against transmit, nothing gets through. You then needed a <b>crossover</b> cable, which swaps the pairs. For years, technicians kept both kinds of cable in their bag.</p>
<p>Today that's almost over thanks to <b>auto MDI-X</b>: the network card detects on its own which side the signal is coming from and swaps transmit and receive if needed. Almost all recent hardware does this, so a straight-through cable works everywhere. In Gigabit, all four pairs are used in both directions at once, and the question no longer arises in the same way. It's still worth knowing the difference: you'll meet it in courses, exams, and on old hardware.</p>
<div class="reallife"><b>🏡 At home</b><br>Look at the small LEDs next to the network port on your box or PC: usually one light means the link is up, and blinking means there's traffic. No light at all? That's a layer 1 problem: cable unplugged, damaged or not pushed all the way in.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>4 twisted pairs, 8-contact RJ45 plug. Twisting and differential transmission protect against interference.</li>
<li>Cat5e: 1 Gbit/s. Cat6: 1 Gbit/s (10 Gbit/s over short distances). Cat6a: 10 Gbit/s over 100 m.</li>
<li>100 m maximum between two active devices (90 m of fixed cable + patch cords).</li>
<li>Straight-through between different types, crossover between identical types, but auto MDI-X makes the question nearly obsolete.</li></ul></div>` },
    {
      id: 'fiber', title: 'Optical fibre', html: () => `
<p>When you need to go further than 100 m, faster, or through an electrically hostile environment, you switch to <b>optical fibre</b>. No more electricity here: bits travel as <b>pulses of light</b> in a glass thread thinner than a hair.</p>

<h3>How light stays in the thread</h3>
<p>A fibre is made of two layers of glass: in the centre, the <b>core</b>, where light travels, and around it the <b>cladding</b>, a slightly different glass. The difference between the two means that light hitting the boundary at a grazing angle is completely sent back into the core: this is <b>total internal reflection</b>. Light thus bounces along the whole thread, even around bends (not too tight: a fibre bent sharply leaks light, or breaks). The whole thing is protected by a plastic coating.</p>
<p>At one end, a transmitter (an LED or a laser) switches the light on and off very fast, or varies its intensity. At the other end, a photodiode turns the received light into an electrical signal. A link usually needs <b>two fibres</b>: one for each direction.</p>
${diagFiber({ mm: 'Multimode: wide core (50 or 62.5 µm)', mmD: 'light follows several paths of different lengths: it spreads out', sm: 'Single-mode: very thin core (about 9 µm)', smD: 'a single path, almost straight: very long distances', core: 'core', clad: 'cladding' })}

<h3>Multimode and single-mode</h3>
<p>There are two big families, and the difference comes down to the size of the core.</p>
<ul>
<li><b>Multimode fibre</b> has a relatively wide core. Light can take several paths (several “modes”) through it: some rays go almost straight, others bounce a lot and so travel further. Result: a pulse of light spreads out over distance, and after a while neighbouring pulses blur together. It's used over short distances, a few hundred metres: inside a building, in a server room. The transmitters are cheaper.</li>
<li><b>Single-mode fibre</b> has a core so thin that light has practically only one possible path. The pulse stays sharp over very long distances: from a few kilometres to several tens of kilometres without a repeater. It needs a laser, which is more precise and more expensive. It's what operators use, along with links between distant buildings and the fibre that reaches your home.</li>
</ul>
<table class="cmp">
<tr><th></th><th>Multimode</th><th>Single-mode</th></tr>
<tr><td>Core</td><td>50 or 62.5 µm</td><td>about 9 µm</td></tr>
<tr><td>Light source</td><td>LED or simple laser</td><td>laser</td></tr>
<tr><td>Typical distance</td><td>a few hundred metres</td><td>up to tens of km</td></tr>
<tr><td>Use</td><td>inside a building, server room</td><td>between buildings, operators, fibre to the home</td></tr>
</table>

<h3>Why fibre?</h3>
<table class="cmp">
<tr><th>Criterion</th><th>Fibre</th><th>Copper</th></tr>
<tr><td>Distance</td><td class="ok">km, even tens of km</td><td class="ko">100 m</td></tr>
<tr><td>Electromagnetic interference</td><td class="ok">completely immune (it's light)</td><td class="ko">sensitive, hence twisting and shielding</td></tr>
<tr><td>Link between two buildings</td><td class="ok">electrically isolating (no current, no lightning risk)</td><td class="ko">risk of potential differences</td></tr>
<tr><td>Rate</td><td class="ok">very high, and upgradable by changing the transmitters</td><td>up to 10 Gbit/s in everyday use</td></tr>
<tr><td>Cost, installation</td><td class="ko">delicate connectors, specialised splicing, pricier equipment</td><td class="ok">cheap, easy to crimp</td></tr>
<tr><td>Fragility</td><td class="ko">doesn't like tight bends</td><td class="ok">robust</td></tr>
</table>
<p>One important point: a switch usually has RJ45 ports for copper, and sometimes slots for small removable modules, <b>SFPs</b>, which convert the electrical signal into light. You choose the module according to the fibre type and the distance. That's how two switches in different buildings are linked.</p>
<div class="warn"><b>Never look into a fibre</b><br>The lasers used are often invisible (infrared) but can damage your eyes. A fibre that looks “off” may well be lit.</div>
<div class="reallife"><b>🏡 Fibre at home</b><br>The optical fibre that reaches your home (FTTH, “fibre to the home”) is single-mode fibre. It ends at a small box on the wall (the optical outlet), then a fibre cord runs to your box, which converts the light into electrical signals for your local network. Behind the box, everything is copper or Wi‑Fi again.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Fibre carries light in a glass core, guided by total internal reflection. Two fibres per link, one per direction.</li>
<li>Multimode: wide core, short distances, cheaper. Single-mode: thin core, laser, long distances.</li>
<li>Advantages: distance, rate, immunity to interference, electrical isolation. Drawbacks: cost and fragility.</li></ul></div>` },
    {
      id: 'wifi', title: 'Wi‑Fi: standards, bands and channels', html: () => `
<p>Wi‑Fi is a local network like any other, except the cable is replaced by <b>radio waves</b>. From the point of view of the layers above, nothing changes: devices have a MAC address and an IP address, they do ARP and DHCP, just as on a cable. What changes is everything that happens at layers 1 and 2: the medium is shared, invisible and open to anyone in range.</p>

<h3>The access point and the SSID</h3>
${diagWifi({ ap: 'Access point', ssid: 'SSID = the network name, e.g. “Home-5G”', same: 'same local network' })}
<p>The <b>access point</b> (AP) is the device that broadcasts the Wi‑Fi. It acts as a <b>wireless switch</b>: it connects wireless devices to each other and to the wired network, in the same local network. It doesn't route: a PC on Wi‑Fi and a PC plugged into the same box are in the same IP subnet. In a home box, the access point is simply built in next to the router and the small switch.</p>
<p>Each Wi‑Fi network has a name, the <b>SSID</b>: it's what appears in the list when you look for a network. The access point announces it several times a second in small frames called <b>beacons</b>. To join the network, your device <b>associates</b> with the access point, then authenticates (with the password, more on that in the next lesson). In a company, several access points broadcast the same SSID: your laptop moves from one to the next as you walk around, which is called <b>roaming</b>.</p>

<h3>The standards: 802.11 and the names “Wi‑Fi 4, 5, 6”</h3>
<p>Wi‑Fi is defined by the <b>IEEE 802.11</b> family of standards (Ethernet is 802.3). Each generation added a letter, and since nobody could keep track, the industry gave them simpler numbers.</p>
<table class="cmp">
<tr><th>Standard</th><th>Marketing name</th><th>Year</th><th>Bands</th><th>Max theoretical rate</th></tr>
<tr><td>802.11n</td><td><b>Wi‑Fi 4</b></td><td>2009</td><td>2.4 and 5 GHz</td><td>600 Mbit/s</td></tr>
<tr><td>802.11ac</td><td><b>Wi‑Fi 5</b></td><td>2013</td><td>5 GHz</td><td>several Gbit/s</td></tr>
<tr><td>802.11ax</td><td><b>Wi‑Fi 6</b> / <b>6E</b></td><td>2019 / 2020</td><td>2.4 and 5 GHz (+ 6 GHz for 6E)</td><td>about 9.6 Gbit/s</td></tr>
</table>
<p class="small">Older standards (802.11b, a, g) are no longer sold. The next generation, 802.11be, is called Wi‑Fi 7.</p>
<p>Careful, these rates are theoretical: they assume the best conditions, several antennas on each side and a single device right next to the access point. Real throughput is often <b>two to three times lower</b>, and it's shared between all devices. Each generation's progress is less about peak rate than about the ability to serve <b>many devices at once</b>, which is the main goal of Wi‑Fi 6.</p>

<h3>Frequency bands</h3>
<p>Wi‑Fi uses three radio frequency bands that are free to use (no licence), always with the same trade-off: <b>the higher the frequency, the higher the possible rate, but the shorter the range and the worse it goes through walls</b>.</p>
<ul>
<li><b>2.4 GHz</b>: good range, goes through walls well, but little room (only 3 non-overlapping channels) and very crowded: neighbours' Wi‑Fi, Bluetooth, and even microwave ovens, which heat water at this frequency.</li>
<li><b>5 GHz</b>: many more channels, so fewer traffic jams and more throughput, but shorter range.</li>
<li><b>6 GHz</b> (Wi‑Fi 6E and 7): a brand-new band, very wide and still lightly used, but with the shortest range.</li>
</ul>

<h3>Channels</h3>
<p>Each band is divided into <b>channels</b>. An access point transmits on a given channel. At 2.4 GHz there are 13 channels in Europe, spaced 5 MHz apart, but each channel is about <b>20 MHz wide</b>: a channel therefore spills over onto its neighbours.</p>
${diagChannels({ caption: '2.4 GHz band: each channel spills onto its neighbours. Only 1, 6 and 11 don\'t overlap.' })}
<p>Two access points on overlapping channels interfere with each other, which is even worse than sharing the same channel. The classic rule is therefore to use channels <b>1, 6 and 11</b>. At 5 GHz there are around twenty non-overlapping 20 MHz channels (the exact number depends on the country), and several can even be bonded together (40, 80, 160 MHz) to go faster: that's a large part of Wi‑Fi 5's gain.</p>

<h3>Sharing the medium: CSMA/CA</h3>
<p>Here is the big difference from a switch. On a modern cable, each device has its own link to the switch, and it can send and receive at the same time (full duplex). In Wi‑Fi, <b>all the devices on a channel share the same “air”</b>. If two devices transmit at once, their signals mix and both frames are lost. So they must <b>take turns</b>.</p>
<p>Wi‑Fi uses a method called <b>CSMA/CA</b> (carrier sense multiple access with collision avoidance). In broad strokes:</p>
${diagCsma({ air: 'Channel', busy: 'busy', wait: 'random wait', data: 'data frame', time: 'time', s1: '1. listen', s2: '2. wait', s3: '3. talk', s4: '4. ack', note: 'If the ACK doesn\'t arrive, the sender assumes a collision and tries again, with a longer wait.' })}
<ol class="steps">
<li>The device <b>listens</b> to the channel. If someone is talking, it waits until they're done.</li>
<li>When the channel becomes free, it waits a short fixed delay, then a <b>random delay</b>. This randomness is the key: if two devices were waiting for the same thing, they won't start at exactly the same moment.</li>
<li>If the channel is still free at the end of its wait, it <b>transmits</b> its frame.</li>
<li>The recipient sends back an <b>acknowledgement</b> (ACK). No ACK? The sender considers the frame lost and tries again.</li>
</ol>
<p>Why “avoid” collisions instead of detecting them, as old Ethernet did on a shared cable? Because a transmitting antenna is “deafened” by its own signal: it can't hear another, more distant device at the same time. It only finds out afterwards, thanks to the ACK, whether everything went well.</p>
<p>Practical consequence: all that listening, waiting and acknowledging reduces the useful throughput. And the more devices there are (and neighbours on the same channel), the longer each one waits. A slow device far from the access point also occupies the air longer to send the same amount of data, and slows everyone down.</p>
<div class="reallife"><b>🏡 At home</b><br>Your box may show two networks, something like “Home” and “Home-5G”: it's the same access point broadcasting on two bands. Close to the box, prefer 5 GHz (faster). At the other end of the house, 2.4 GHz may get through better. And for a desktop computer or a games console, a cable is still unbeatable: no sharing, no waiting.</div>
<p class="small">The simulator doesn't support Wi‑Fi: all links there are cables. What you learn there about IP, ARP or DHCP applies unchanged to a Wi‑Fi network, though.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>The access point is a wireless switch; the SSID is the network name.</li>
<li>802.11n = Wi‑Fi 4, 802.11ac = Wi‑Fi 5, 802.11ax = Wi‑Fi 6. Theoretical rates, shared between devices.</li>
<li>2.4 GHz: range, but crowded (channels 1, 6, 11). 5 and 6 GHz: more channels and throughput, less range.</li>
<li>The medium is shared: CSMA/CA makes devices take turns, with random waits and acknowledgements.</li></ul></div>` },
    {
      id: 'wifisec', title: 'Securing Wi‑Fi, quiz and recap', html: () => `
<p>With a cable, to eavesdrop on traffic you have to plug in physically: get into the building, find a socket. With Wi‑Fi, the waves go through walls and spill into the street. <b>Anyone in range can pick up every frame</b>, without anyone noticing. The only possible protection is to <b>encrypt</b> what travels through the air, and only let in those who have the right key.</p>
${diagSec({ wep: 'broken', wpa: 'stopgap', wpa2: 'AES, still widely used', wpa3: 'recommended' })}

<h3>WEP: the story of a failure</h3>
<p>Wi‑Fi's first security protocol was called <b>WEP</b> (Wired Equivalent Privacy). The name was ambitious. The result much less so.</p>
<p>WEP encrypts each frame with the RC4 algorithm, using the network key combined with a small number that changes with each frame, the <b>initialisation vector</b> (IV). The problem: this IV is only <b>24 bits</b>, about 16 million values. That sounds like a lot, but a busy network sends thousands of frames per second: the same IVs inevitably come back, and quickly. And reusing the same key + IV combination to encrypt two different messages is a serious mistake in cryptography: comparing them reveals things about the content. On top of that, the IV travels in clear, and some values leak information about the key itself.</p>
<p>As early as 2001, researchers showed how to recover the key by collecting enough frames. The attacks then improved: today, free tools crack a WEP key in <b>a few minutes</b>, however complex it is. A longer password changes nothing, because the design itself is at fault. WEP should be treated as equivalent to an open network.</p>

<h3>WPA, then WPA2</h3>
<p>In a hurry, the industry released <b>WPA</b> (2003), a stopgap that could run on existing hardware, before the real fix: <b>WPA2</b> (2004). WPA2 uses <b>AES</b> encryption, which is strong and still considered secure. It comes in two flavours:</p>
<ul>
<li><b>WPA2-Personal</b> (or PSK, pre-shared key): one password for everyone. That's what you have at home.</li>
<li><b>WPA2-Enterprise</b>: each user logs in with their own credentials, checked by an authentication server (the 802.1X standard, often with a RADIUS server). When someone leaves the company, their account is disabled, without changing everyone else's password.</li>
</ul>
<p>WPA2-Personal's weak spot: an attacker who captures a device's short connection exchange (the “handshake”) can then, quietly at home, try millions of passwords per second to find the one that matches. With a short or common password (“password123”), it's quick. With a long random phrase, it's out of reach.</p>

<h3>WPA3</h3>
<p><b>WPA3</b> (2018) fixes that weak spot. In Personal mode, it replaces the pre-shared key with an exchange called <b>SAE</b>, designed so that a capture no longer allows passwords to be tried offline: each attempt requires interacting with the access point. It also brings <b>forward secrecy</b>: even if the password leaks later, previously recorded traffic stays unreadable. If all your devices support it, it's the one to choose.</p>
<div class="warn"><b>Public Wi‑Fi</b><br>An open network (no password), as in a café or a station, is generally not encrypted: other customers can see whatever isn't protected some other way. Fortunately, most websites now use HTTPS, which encrypts at the application level. But also beware of fake access points carrying the café's name.</div>
<div class="reallife"><b>🏡 At home</b><br>In your box's interface, check the security mode: WPA2 (AES) at least, WPA3 or “WPA2/WPA3” if offered. Choose a long password. And if an old device only accepts WEP, that's no reason to lower the security of the whole network: it's time to replace it.</div>

<h3>Chapter recap</h3>
<table class="cmp">
<tr><th></th><th>Copper</th><th>Fibre</th><th>Wi‑Fi</th></tr>
<tr><td>Signal</td><td>electrical</td><td>light</td><td>radio waves</td></tr>
<tr><td>Distance</td><td>100 m</td><td>hundreds of m (multimode) to tens of km (single-mode)</td><td>a few dozen m</td></tr>
<tr><td>Common rate</td><td>1 to 10 Gbit/s</td><td>10 Gbit/s and more</td><td>a few hundred Mbit/s real, shared</td></tr>
<tr><td>Strength</td><td>cheap, simple</td><td>distance, immune to interference</td><td>mobility</td></tr>
<tr><td>Weakness</td><td>distance, interference</td><td>cost, fragility</td><td>shared medium, security needs care</td></tr>
</table>
<div class="keypoint"><b>Key points</b><ul>
<li>Layer 1 carries bits as signals. Bandwidth, real throughput and latency are three different things.</li>
<li>Copper: twisted pairs, RJ45, Cat5e / Cat6 / Cat6a, 100 m max, auto MDI-X.</li>
<li>Fibre: multimode for short runs, single-mode for long ones.</li>
<li>Wi‑Fi: access point and SSID, Wi‑Fi 4/5/6, 2.4 / 5 / 6 GHz bands, channels 1-6-11, CSMA/CA.</li>
<li>Security: never WEP, at least WPA2 with a strong password, WPA3 if possible.</li></ul></div>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'physical', icon: '📶', part: 2,
  title: { fr: 'Câbles, fibre et Wi‑Fi', en: 'Cables, fibre and Wi‑Fi' },
  summary: { fr: 'La couche la plus concrète : comment les bits voyagent vraiment sur le cuivre, la fibre et les ondes, et ce qui change avec le sans-fil.', en: 'The most concrete layer: how bits really travel over copper, fibre and radio, and what changes with wireless.' },
  lessons: LESSONS,
};
