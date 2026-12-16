// Chapitre 11 — Binaire et découpage en sous-réseaux
import { svg, txt, box, cable, dev, zone, C } from './kit.js';

// ---------- petits calculs locaux (pour générer les tableaux sans erreur) ----------
const maskOf = p => [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, p - i * 8)); return 256 - 2 ** (8 - b); }).join('.');
const fmt = (n, lang) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'fr' ? '&nbsp;' : ',');

const maskTable = (L, lang) => {
  const rows = [];
  for (let p = 8; p <= 30; p++) {
    const hb = 32 - p, strong = [8, 16, 24, 30].includes(p);
    const c = s => strong ? `<b>${s}</b>` : s;
    rows.push(`<tr><td>${c('/' + p)}</td><td><code>${maskOf(p)}</code></td><td>${hb}</td><td>${fmt(2 ** hb, lang)}</td><td>${c(fmt(2 ** hb - 2, lang))}</td></tr>`);
  }
  return `<table class="cmp"><tr><th>${L[0]}</th><th>${L[1]}</th><th>${L[2]}</th><th>${L[3]}</th><th>${L[4]}</th></tr>${rows.join('')}</table>`;
};

// ---------- schémas ----------
const diagBinary = (L, bits) => {
  const vals = [128, 64, 32, 16, 8, 4, 2, 1];
  return svg(680, 210, `
  ${txt(20, 40, L.weight, { anchor: 'start', size: 11.5, fill: C.muted, weight: 700 })}
  ${txt(20, 92, L.bit, { anchor: 'start', size: 11.5, fill: C.muted, weight: 700 })}
  ${vals.map((v, i) => { const x = 150 + i * 62, on = bits[i]; return `${txt(x + 25, 40, v, { mono: true, size: 13, weight: 700, fill: on ? C.blue : C.muted })}
    ${box(x, 62, 50, 46, on ? '#dbeafe' : '#f8fafc', on ? C.blue : '#cbd5e1', 8)}${txt(x + 25, 93, on, { mono: true, size: 22, weight: 800, fill: on ? C.blue : '#94a3b8' })}`; }).join('')}
  ${box(150, 132, 490, 56, '#eff6ff', '#93c5fd', 10)}${txt(395, 156, L.sum, { size: 14, weight: 700, fill: C.blue, mono: true })}${txt(395, 177, L.sumNote, { size: 11.5, fill: C.slate })}
`);
};

const diagHex = L => {
  const cells = Array.from({ length: 16 }, (_, i) => { const x = 20 + i * 40; return `${box(x, 26, 38, 78, i % 2 ? '#f8fafc' : '#eff6ff', '#cbd5e1', 6)}
    ${txt(x + 19, 52, i.toString(16).toUpperCase(), { mono: true, size: 17, weight: 800, fill: C.purple })}${txt(x + 19, 72, i, { size: 11, fill: C.slate })}${txt(x + 19, 94, i.toString(2).padStart(4, '0'), { mono: true, size: 10, fill: C.blue })}`; }).join('');
  return svg(680, 238, `${txt(20, 18, L.head, { anchor: 'start', size: 11, weight: 700, fill: C.muted })}${cells}
  ${box(60, 130, 120, 40, '#dbeafe', C.blue, 8)}${txt(120, 156, '1010', { mono: true, size: 16, weight: 800, fill: C.blue })}
  ${box(190, 130, 120, 40, '#dbeafe', C.blue, 8)}${txt(250, 156, '1100', { mono: true, size: 16, weight: 800, fill: C.blue })}
  ${txt(120, 192, '= A', { mono: true, size: 15, weight: 800, fill: C.purple })}${txt(250, 192, '= C', { mono: true, size: 15, weight: 800, fill: C.purple })}
  ${txt(185, 222, L.byte, { size: 11.5, fill: C.slate })}
  ${box(370, 130, 290, 82, '#faf5ff', C.purple, 10)}${txt(515, 154, L.mac, { size: 11.5, weight: 700, fill: C.purple })}
  ${txt(515, 178, '00:1A:2B:3C:4D:5E', { mono: true, size: 14, weight: 700 })}${txt(515, 200, L.macNote, { size: 11, fill: C.slate })}
`);
};

const diagMaskBits = L => svg(680, 252, `
  ${[['255.255.255.0', '/24', 24], ['255.255.255.128', '/25', 25], ['255.255.255.192', '/26', 26], ['255.255.255.224', '/27', 27]].map(([m, p, n], r) => {
    const y = 20 + r * 52;
    const cells = Array.from({ length: 32 }, (_, i) => `<rect x="${180 + i * 14 + Math.floor(i / 8) * 8}" y="${y}" width="12" height="26" rx="2" fill="${i < n ? C.blue : '#bbf7d0'}"/>`).join('');
    return `${txt(20, y + 18, m, { anchor: 'start', mono: true, size: 12.5, weight: 700 })}${txt(150, y + 18, p, { mono: true, size: 13, weight: 800, fill: C.blue })}${cells}`;
  }).join('')}
  ${txt(340, 236, L.note, { size: 11.5, fill: C.slate })}
`);

const diagAnd = L => {
  const rows = [
    [L.ip, '130', [1, 0, 0, 0, 0, 0, 1, 0], C.slate],
    [L.mask, '192', [1, 1, 0, 0, 0, 0, 0, 0], C.slate],
    [L.net, '= 128', [1, 0, 0, 0, 0, 0, 0, 0], C.blue],
    [L.bc, '= 191', [1, 0, 1, 1, 1, 1, 1, 1], C.green],
  ];
  return svg(680, 246, `
  ${box(196, 14, 2 * 44 - 4, 196, '#dbeafe', null, 6)}${box(196 + 88, 14, 6 * 44 - 4, 196, '#dcfce7', null, 6)}
  ${txt(236, 32, L.netPart, { size: 10.5, weight: 700, fill: C.blue })}${txt(196 + 88 + 130, 32, L.hostPart, { size: 10.5, weight: 700, fill: C.green })}
  ${rows.map(([name, val, bits, col], r) => { const y = 44 + r * 42 + (r >= 2 ? 10 : 0); return `${txt(20, y + 20, name, { anchor: 'start', size: 12, weight: 700, fill: col })}
    ${bits.map((b, i) => `${box(200 + i * 44, y, 36, 30, '#fff', col === C.slate ? '#94a3b8' : col, 5)}${txt(218 + i * 44, y + 21, b, { mono: true, size: 15, weight: 800, fill: col })}`).join('')}
    ${txt(560, y + 20, val, { anchor: 'start', mono: true, size: 14, weight: 800, fill: col })}`; }).join('')}
  <line x1="196" y1="${44 + 2 * 42 + 2}" x2="560" y2="${44 + 2 * 42 + 2}" stroke="#334155" stroke-width="2"/>
  ${txt(20, 236, L.foot, { anchor: 'start', size: 11.5, fill: C.slate, italic: true })}
`);
};

const diagSplit = L => {
  const rowsDef = [[1, '/24', L.h[0]], [2, '/25', L.h[1]], [4, '/26', L.h[2]], [8, '/27', L.h[3]]];
  const pal = ['#eff6ff', '#ecfdf5', '#faf5ff', '#fff7ed'], st = [C.blue, C.green, C.purple, C.orange];
  return svg(680, 248, `${rowsDef.map(([n, p, h], r) => { const y = 14 + r * 52, w = 560 / n; return `${txt(20, y + 18, p, { anchor: 'start', mono: true, size: 14, weight: 800, fill: st[r] })}${txt(20, y + 34, h, { anchor: 'start', size: 10.5, fill: C.muted })}
    ${Array.from({ length: n }, (_, i) => `${box(100 + i * w + 2, y, w - 4, 38, pal[r], st[r], 6)}${txt(100 + i * w + w / 2, y + 24, n === 1 ? '192.168.10.0' : '.' + (i * 256 / n), { mono: true, size: n === 8 ? 11.5 : 12.5, weight: 700, fill: st[r] })}`).join('')}`; }).join('')}
  ${txt(380, 236, L.foot, { size: 11.5, fill: C.slate, italic: true })}`);
};

const diagEx = L => svg(680, 220, `
  ${zone(10, 20, 300, 180, C.blue, L.compta)}${zone(370, 20, 300, 180, C.green, L.atelier)}
  ${cable(110, 120, 340, 120)}${cable(340, 120, 570, 120)}
  ${dev('pc', 110, 100, 'Compta-1', '192.168.10.10', 50)}${dev('router', 340, 120, L.router, '', 56)}${dev('pc', 570, 100, 'Atelier-1', '192.168.10.140', 50)}
  ${txt(250, 190, '.1 /25', { mono: true, size: 11, fill: C.blue, weight: 700 })}${txt(430, 190, '.129 /25', { mono: true, size: 11, fill: C.green, weight: 700 })}
`);

const diagVlsm = L => {
  const k = 600 / 256, X = a => 40 + a * k;
  const seg = [[0, 128, C.blue, L.n[0]], [128, 192, C.green, L.n[1]], [192, 224, C.purple, L.n[2]], [224, 228, C.orange, ''], [228, 232, C.orange, ''], [232, 256, C.muted, L.n[3]]];
  return svg(680, 186, `
  ${seg.map(([a, b, col, n]) => `${box(X(a), 50, (b - a) * k, 42, col + (n === L.n[3] ? '22' : '44'), col, 3)}${n ? txt((X(a) + X(b)) / 2, 76, n, { size: (b - a) < 40 ? 10.5 : 12, weight: 700, fill: col === C.muted ? C.muted : C.slate }) : ''}`).join('')}
  ${[0, 128, 192, 224, 256].map(a => txt(X(a), 40, '.' + a, { mono: true, size: 11, fill: C.slate })).join('')}
  ${txt(X(64), 112, '/25 · 126', { mono: true, size: 11, fill: C.blue, weight: 700 })}${txt(X(160), 112, '/26 · 62', { mono: true, size: 11, fill: C.green, weight: 700 })}${txt(X(208), 112, '/27 · 30', { mono: true, size: 11, fill: C.purple, weight: 700 })}
  <line x1="${X(228)}" y1="94" x2="${X(228)}" y2="124" stroke="${C.orange}" stroke-width="1.5"/>${txt(X(228), 138, L.links, { size: 11, weight: 700, fill: C.orange })}
  ${txt(340, 172, L.foot, { size: 11.5, fill: C.slate, italic: true })}
`);
};

const diagClasses = L => {
  const k = 600 / 256, X = a => 40 + a * k;
  const cl = [[0, 128, 'A', C.blue, '0…'], [128, 192, 'B', C.green, '10…'], [192, 224, 'C', C.orange, '110…'], [224, 240, 'D', C.purple, '1110'], [240, 256, 'E', C.muted, '1111']];
  return svg(680, 150, `${txt(40, 24, L.head, { anchor: 'start', size: 11, weight: 700, fill: C.muted })}
  ${cl.map(([a, b, n, col, bits]) => `${box(X(a), 34, (b - a) * k, 44, col + '2a', col, 3)}${txt((X(a) + X(b)) / 2, 62, n, { size: 16, weight: 800, fill: col })}${txt((X(a) + X(b)) / 2, 96, bits, { mono: true, size: 10.5, fill: col })}`).join('')}
  ${[0, 128, 192, 224, 255].map(a => txt(X(a === 255 ? 256 : a), 116, a, { mono: true, size: 11, fill: C.slate })).join('')}
  ${txt(340, 140, L.foot, { size: 11.5, fill: C.slate, italic: true })}`);
};

const LESSONS = {
  fr: [
    {
      id: 'binary', title: 'Compter en binaire', html: () => `
<p class="lead">On arrive au chapitre que beaucoup redoutent, et qui tombe à tous les examens réseau. Bonne nouvelle : il n'y a pas de maths compliquées, seulement des additions et une bonne méthode. Il faut juste prendre le temps.</p>
<p>Pour comprendre vraiment le masque, il faut regarder l'adresse comme la voit l'ordinateur : une suite de <b>0 et de 1</b>, qu'on appelle des <b>bits</b>. Une adresse IPv4 fait <b>32 bits</b>, découpés en 4 paquets de <b>8 bits</b> qu'on appelle des <b>octets</b>. Avec 8 bits, on peut former 2<sup>8</sup> = 256 combinaisons différentes : c'est pour ça que chaque nombre d'une adresse IP va de <b>0 à 255</b>, jamais plus.</p>
<h3>La valeur des cases</h3>
<p>En décimal, tu comptes en unités, dizaines, centaines : chaque position vaut 10 fois la précédente. En binaire, c'est pareil avec 2 : chaque case vaut <b>le double</b> de celle de droite. Sur un octet, de gauche à droite : 128, 64, 32, 16, 8, 4, 2, 1. Ces huit nombres, il faut les connaître par cœur ; ça vient vite.</p>
<h3>Du binaire vers le décimal : additionner</h3>
<p>Pour lire un octet, on additionne la valeur des cases qui contiennent un 1. C'est tout.</p>
${diagBinary({ weight: 'valeur', bit: 'bit', sum: '128 + 32 + 16 + 4 + 1 = 181', sumNote: 'On additionne la valeur des cases à 1 : 10110101 = 181' }, [1, 0, 1, 1, 0, 1, 0, 1])}
<p>Un deuxième pour la route : <code>01100100</code>. Les cases à 1 valent 64, 32 et 4 : 64 + 32 + 4 = <b>100</b>.</p>
<h3>Du décimal vers le binaire : soustraire</h3>
<p>Dans l'autre sens, on part de la gauche. Pour chaque case, on se demande : « est-ce que sa valeur rentre dans ce qui me reste ? » Si oui, on met un 1 et on la retire. Sinon, on met un 0 et on passe à la suivante. Exemple avec <b>172</b> :</p>
<table class="cmp"><tr><th>Case</th><th>Reste avant</th><th>Ça rentre ?</th><th>Bit</th><th>Reste après</th></tr>
<tr><td>128</td><td>172</td><td class="ok">oui</td><td><b>1</b></td><td>44</td></tr>
<tr><td>64</td><td>44</td><td class="ko">non</td><td><b>0</b></td><td>44</td></tr>
<tr><td>32</td><td>44</td><td class="ok">oui</td><td><b>1</b></td><td>12</td></tr>
<tr><td>16</td><td>12</td><td class="ko">non</td><td><b>0</b></td><td>12</td></tr>
<tr><td>8</td><td>12</td><td class="ok">oui</td><td><b>1</b></td><td>4</td></tr>
<tr><td>4</td><td>4</td><td class="ok">oui</td><td><b>1</b></td><td>0</td></tr>
<tr><td>2</td><td>0</td><td class="ko">non</td><td><b>0</b></td><td>0</td></tr>
<tr><td>1</td><td>0</td><td class="ko">non</td><td><b>0</b></td><td>0</td></tr></table>
<p>Résultat : 172 = <code>10101100</code>. Vérification : 128 + 32 + 8 + 4 = 172. Prends l'habitude de toujours vérifier en refaisant l'addition, ça prend trois secondes.</p>
<p class="small">Il existe une autre méthode, par divisions successives par 2 : on divise, on note le reste (0 ou 1), et on lit les restes de bas en haut. Pour 13 : 13 ÷ 2 = 6 reste 1 ; 6 ÷ 2 = 3 reste 0 ; 3 ÷ 2 = 1 reste 1 ; 1 ÷ 2 = 0 reste 1 → <code>1101</code>, soit <code>00001101</code> sur 8 bits. Elle marche pour n'importe quel nombre, mais pour des octets, la méthode des soustractions est plus rapide.</p>
<h3>Les valeurs à connaître</h3>
<table class="cmp"><tr><th>Décimal</th><th>Binaire</th><th>Comment</th></tr>
<tr><td>0</td><td><code>00000000</code></td><td>aucune case</td></tr>
<tr><td>128</td><td><code>10000000</code></td><td>la première case seule</td></tr>
<tr><td>192</td><td><code>11000000</code></td><td>128 + 64</td></tr>
<tr><td>224</td><td><code>11100000</code></td><td>128 + 64 + 32</td></tr>
<tr><td>240</td><td><code>11110000</code></td><td>… + 16</td></tr>
<tr><td>248</td><td><code>11111000</code></td><td>… + 8</td></tr>
<tr><td>252</td><td><code>11111100</code></td><td>… + 4</td></tr>
<tr><td>254</td><td><code>11111110</code></td><td>… + 2</td></tr>
<tr><td>255</td><td><code>11111111</code></td><td>toutes les cases : 128+64+32+16+8+4+2+1</td></tr></table>
<p>Ces neuf valeurs sont les seules qu'on trouve dans un masque, parce qu'un masque, c'est toujours des 1 collés à gauche. Tu les reconnaîtras bientôt au premier coup d'œil.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une adresse IPv4 = 32 bits = 4 octets de 8 bits, chacun de 0 à 255.</li>
<li>Valeurs des cases : 128, 64, 32, 16, 8, 4, 2, 1.</li>
<li>Binaire → décimal : additionner les cases à 1. Décimal → binaire : soustraire de gauche à droite.</li></ul></div>
<div data-quiz></div>` },
    {
      id: 'hex', title: 'L\'hexadécimal, en bref', html: () => `
<p>Le binaire, c'est parfait pour un ordinateur, mais pour un humain, <code>000000000001101000101011001111000100110101011110</code>, c'est illisible. On a donc une écriture plus compacte : l'<b>hexadécimal</b> (ou « hexa »), la base 16. Tu l'as déjà croisée sans le savoir : les adresses MAC sont écrites en hexa, et les adresses IPv6 aussi.</p>
<h3>16 chiffres</h3>
<p>En base 16, il faut 16 chiffres. On prend 0 à 9, puis on continue avec des lettres : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Et voici la magie : 16 = 2<sup>4</sup>, donc <b>un chiffre hexa correspond exactement à 4 bits</b>. Pas d'approximation, pas de calcul compliqué : il suffit de connaître ce petit tableau.</p>
${diagHex({ head: 'hexa · décimal · binaire', byte: 'Un octet = 2 chiffres hexa : 10101100 = AC = 172', mac: 'Une adresse MAC = 6 octets', macNote: '12 chiffres hexa = 48 bits' })}
<h3>Convertir un octet</h3>
<p><b>Binaire → hexa</b> : on coupe l'octet en deux moitiés de 4 bits, et on traduit chaque moitié avec le tableau. <code>10101100</code> → <code>1010</code> | <code>1100</code> → A | C → <b>AC</b>.</p>
<p><b>Hexa → décimal</b> : le chiffre de gauche vaut 16 fois sa valeur, celui de droite vaut sa valeur. <code>AC</code> = 10 × 16 + 12 = 160 + 12 = <b>172</b>. Autre exemple : <code>3F</code> = 3 × 16 + 15 = <b>63</b>. Et <code>FF</code> = 15 × 16 + 15 = <b>255</b>, l'octet où tous les bits sont à 1.</p>
<p>Pour éviter de confondre « 10 » en décimal et « 10 » en hexa (qui vaut 16), on écrit souvent les nombres hexa avec le préfixe <code>0x</code> : <code>0x10</code> = 16, <code>0xFF</code> = 255.</p>
<h3>Où le rencontre-t-on en réseau ?</h3>
<ul>
<li><b>Les adresses MAC</b> (chapitre 2) : 48 bits, écrits en 6 octets hexa, par exemple <code>00:1A:2B:3C:4D:5E</code>. Les trois premiers octets identifient en général le fabricant de la carte. Et la MAC de broadcast, <code>FF:FF:FF:FF:FF:FF</code>, c'est tout simplement « les 48 bits à 1 ».</li>
<li><b>Les adresses IPv6</b> (chapitre 20) : 128 bits, écrits en 8 groupes de 4 chiffres hexa séparés par des deux-points, par exemple <code>2001:0db8:0000:0000:0000:0000:0000:0001</code>, qu'on a le droit d'abréger en <code>2001:db8::1</code>. Sans l'hexa, une adresse IPv6 ferait 128 chiffres binaires !</li>
<li><b>Le détail des trames</b> dans les outils d'analyse : le champ « type » d'une trame Ethernet vaut <code>0x0800</code> pour IPv4 et <code>0x0806</code> pour ARP.</li>
</ul>
<p class="small">Pour les adresses IPv4 et les masques, on reste en décimal pointé. Mais tu pourrais écrire 255.255.255.192 en hexa : <code>FF.FF.FF.C0</code>. Ça ne se fait pas en pratique, c'est juste pour voir que c'est la même information.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Hexa = base 16 : 0-9 puis A (10) à F (15).</li>
<li>1 chiffre hexa = 4 bits ; 1 octet = 2 chiffres hexa ; <code>FF</code> = 255.</li>
<li>MAC (48 bits) et IPv6 (128 bits) s'écrivent en hexa.</li></ul></div>` },
    {
      id: 'cidr', title: 'Le masque en binaire et la notation CIDR', html: () => `
<p>Vu en binaire, un masque, c'est toujours <b>une suite de 1, puis une suite de 0</b>, jamais mélangés. Les 1 marquent la partie <b>réseau</b> de l'adresse (« la rue »), les 0 la partie <b>hôte</b> (« le numéro dans la rue »). Le <b>/24</b> qu'on écrit après une adresse, c'est simplement le <b>nombre de 1</b> du masque. Cette écriture s'appelle la notation <b>CIDR</b> (Classless Inter-Domain Routing, on verra d'où vient ce nom à la fin du chapitre).</p>
${diagMaskBits({ note: 'Chaque bit de plus pour le réseau, c\'est deux fois moins de place pour les machines.' })}
<h3>Passer d'une écriture à l'autre</h3>
<p><b>Du préfixe vers le masque</b> : découpe le préfixe en paquets de 8. Exemple /26 : 26 = 8 + 8 + 8 + 2. Les trois premiers octets sont pleins (255), le quatrième a 2 bits à 1 : 128 + 64 = 192. Donc /26 = <code>255.255.255.192</code>. Autre exemple, /20 : 20 = 8 + 8 + 4 → 255.255.(128+64+32+16).0 = <code>255.255.240.0</code>.</p>
<p><b>Du masque vers le préfixe</b> : compte les 1. <code>255.255.248.0</code> : 8 + 8 + 5 (248 = <code>11111000</code>) + 0 = <b>/21</b>.</p>
<div class="warn"><b>Masque impossible</b> : <code>255.255.255.100</code> n'est pas un masque valide, car 100 = <code>01100100</code> : les 1 ne sont pas collés à gauche. Un octet de masque ne peut valoir que 0, 128, 192, 224, 240, 248, 252, 254 ou 255. Le simulateur affiche d'ailleurs un masque invalide en rouge, et l'interface ne fonctionne pas tant qu'il n'est pas corrigé.</div>
<h3>Combien de machines ?</h3>
<p>Avec <i>n</i> bits hôte, on a 2<sup>n</sup> adresses en tout. Mais deux d'entre elles sont réservées et ne se donnent jamais à un appareil :</p>
<ul>
<li>l'<b>adresse du réseau</b>, où tous les bits hôte sont à 0 : c'est le nom de la rue, celui qu'on écrit dans les tables de routage ;</li>
<li>l'<b>adresse de broadcast</b>, où tous les bits hôte sont à 1 : un message envoyé là est reçu par toutes les machines du réseau.</li>
</ul>
<p>D'où la formule à retenir : <b>nombre d'hôtes = 2<sup>n</sup> − 2</b>. En /24 : 8 bits hôte → 256 − 2 = <b>254</b>. En /26 : 6 bits → 64 − 2 = <b>62</b>. En /30 : 2 bits → 4 − 2 = <b>2</b>, juste assez pour relier deux routeurs entre eux.</p>
<h3>Le tableau des masques courants</h3>
<p>Pas besoin d'apprendre ce tableau par cœur : il se reconstruit avec la méthode. Mais les lignes en gras sont à connaître, et le reste deviendra familier à force de pratique.</p>
${maskTable(['Préfixe', 'Masque', 'Bits hôte', 'Adresses', 'Hôtes utilisables'], 'fr')}
<p class="small">Au-delà de /30 : un /32 désigne une seule machine (on l'utilise par exemple pour une route vers un hôte précis), et un /31 est un cas spécial prévu pour les liaisons point à point entre deux routeurs (RFC 3021, en 2000) : ses deux adresses sont utilisables, sans adresse de réseau ni de broadcast.</p>
<div class="tryit"><b>🧮 Calculateur</b><p>Change le préfixe et regarde la frontière bleu/vert se déplacer : les bits bleus sont la partie réseau, les verts la partie hôte. Observe comment l'adresse du réseau (bits verts à 0) et le broadcast (bits verts à 1) changent.</p><div data-calc data-ip="192.168.1.130" data-prefix="26"></div></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Masque = des 1 (réseau) puis des 0 (hôte). /n = nombre de 1.</li>
<li>Adresse du réseau = bits hôte à 0 ; broadcast = bits hôte à 1 ; aucune des deux pour un appareil.</li>
<li>Nombre d'hôtes = 2<sup>bits hôte</sup> − 2.</li></ul></div>` },
    {
      id: 'netcalc', title: 'Calculer réseau, broadcast et plage', html: () => `
<p>Voici le calcul que tu feras le plus souvent : à partir d'une adresse et de son masque, trouver <b>l'adresse du réseau</b>, <b>l'adresse de broadcast</b>, la <b>plage d'adresses utilisables</b> et le <b>nombre d'hôtes</b>. C'est ce que fait chaque ordinateur, des milliers de fois par seconde, pour décider si une destination est dans sa rue.</p>
<h3>L'outil : le ET logique</h3>
<p>Le ET logique (AND) compare deux bits et donne 1 <b>seulement si les deux valent 1</b> : 1 ET 1 = 1 ; 1 ET 0 = 0 ; 0 ET 1 = 0 ; 0 ET 0 = 0. Appliqué bit à bit entre une adresse et son masque, il a un effet très simple : là où le masque a des 1 (partie réseau), les bits de l'adresse sont <b>recopiés</b> ; là où il a des 0 (partie hôte), ils sont <b>mis à 0</b>. Le résultat, c'est exactement l'adresse du réseau.</p>
<h3>Exemple 1 : 192.168.1.130/26, bit à bit</h3>
<p>Le masque /26 vaut <code>255.255.255.192</code>. Les trois premiers octets du masque valent 255 : l'adresse y est recopiée telle quelle (192.168.1). Tout se joue dans le <b>dernier octet</b>, qu'on appelle l'octet « intéressant » :</p>
${diagAnd({ ip: 'Adresse', mask: 'Masque', net: 'Réseau (ET)', bc: 'Broadcast', netPart: 'réseau', hostPart: 'hôte', foot: 'Broadcast : on garde les bits réseau et on met tous les bits hôte à 1.' })}
<ol class="steps">
<li><b>Réseau</b> : 130 ET 192 = <code>10000000</code> = 128 → <code>192.168.1.128</code>.</li>
<li><b>Broadcast</b> : on reprend les 2 bits réseau (<code>10</code>) et on met les 6 bits hôte à 1 : <code>10111111</code> = 191 → <code>192.168.1.191</code>.</li>
<li><b>Plage utilisable</b> : de réseau + 1 à broadcast − 1, soit <code>192.168.1.129</code> à <code>192.168.1.190</code>.</li>
<li><b>Nombre d'hôtes</b> : 6 bits hôte → 2<sup>6</sup> − 2 = <b>62</b>. Vérification : de 129 à 190, il y a bien 62 adresses.</li>
</ol>
<h3>Exemple 2 : 172.16.45.200/20, quand l'octet intéressant n'est pas le dernier</h3>
<p>/20 = <code>255.255.240.0</code>. Les deux premiers octets sont recopiés (172.16), le dernier octet du masque vaut 0, donc l'octet intéressant est le <b>troisième</b> :</p>
<table class="cmp"><tr><th></th><th>3e octet</th><th>4e octet</th></tr>
<tr><td>Adresse</td><td><code>00101101</code> (45)</td><td><code>11001000</code> (200)</td></tr>
<tr><td>Masque</td><td><code>11110000</code> (240)</td><td><code>00000000</code> (0)</td></tr>
<tr><td class="ok">Réseau (ET)</td><td><code>00100000</code> (32)</td><td><code>00000000</code> (0)</td></tr>
<tr><td class="ok">Broadcast</td><td><code>00101111</code> (47)</td><td><code>11111111</code> (255)</td></tr></table>
<p>Réseau <code>172.16.32.0</code>, broadcast <code>172.16.47.255</code>, plage <code>172.16.32.1</code> à <code>172.16.47.254</code>, et 12 bits hôte (4 dans le 3e octet + 8 dans le 4e) → 2<sup>12</sup> − 2 = <b>4 094</b> hôtes. Remarque au passage : <code>172.16.40.0</code> ou <code>172.16.47.0</code> sont ici des adresses d'hôte tout à fait valides, même si elles finissent par 0 !</p>
<h3>Le raccourci : le « pas »</h3>
<p>Une fois la logique comprise, on va beaucoup plus vite avec le <b>pas</b> (on dit aussi « nombre magique ») : <b>pas = 256 − valeur de l'octet intéressant du masque</b>. Les réseaux commencent toujours à un multiple du pas.</p>
<p><b>Exemple 3 : 10.20.30.40/27.</b> /27 = <code>255.255.255.224</code>. Pas = 256 − 224 = <b>32</b>. Les réseaux possibles dans le dernier octet : 0, 32, 64, 96… 40 tombe entre 32 et 63. Donc réseau <code>10.20.30.32</code>, broadcast <code>10.20.30.63</code> (juste avant le réseau suivant, 64), plage <code>.33</code> à <code>.62</code>, 30 hôtes. Avec le pas, l'exemple 2 se refait en dix secondes : pas = 256 − 240 = 16, et 45 tombe entre 32 et 47.</p>
<div class="warn"><b>Erreurs classiques</b> : oublier le « − 2 » dans le nombre d'hôtes ; appliquer le pas au mauvais octet (il s'applique à l'octet où le masque n'est ni 255 ni 0) ; ou donner l'adresse du réseau ou du broadcast à un PC : la configuration a l'air normale, mais les communications se passent mal, et c'est une panne difficile à repérer.</div>
<div class="tryit"><b>🧮 À toi</b><p>Le calculateur est réglé sur l'exemple 2. Refais le calcul à la main, puis vérifie. Essaie ensuite tes propres adresses.</p><div data-calc data-ip="172.16.45.200" data-prefix="20"></div></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Réseau = adresse ET masque (bits hôte à 0). Broadcast = bits hôte à 1.</li>
<li>Plage = réseau + 1 → broadcast − 1. Hôtes = 2<sup>n</sup> − 2.</li>
<li>Pas = 256 − octet intéressant du masque ; les réseaux démarrent à un multiple du pas.</li></ul></div>
<div data-quiz></div>` },
    {
      id: 'split', title: 'Découper un réseau en sous-réseaux', html: () => `
<p>Imagine une petite entreprise qui a reçu <code>192.168.10.0/24</code>. Pour l'instant, tout le monde est dans la même rue : 254 adresses possibles, la compta, l'atelier, les invités, les imprimantes… Ça marche, mais ce n'est pas idéal.</p>
<h3>Pourquoi découper ?</h3>
<ul>
<li><b>Limiter les broadcasts</b> : une requête ARP ou DHCP en broadcast est reçue par toutes les machines de la rue. Plus la rue est grande, plus il y a de bruit.</li>
<li><b>La sécurité</b> : entre deux sous-réseaux, le trafic passe par un routeur, où l'on peut filtrer (chapitre 13). Les invités n'ont pas à voir les serveurs de la compta.</li>
<li><b>L'organisation</b> : un sous-réseau par service ou par étage, c'est plus clair pour dépanner et pour faire évoluer le réseau.</li>
</ul>
<p>Plutôt que de demander d'autres plages d'adresses, on découpe celle qu'on a : on <b>emprunte des bits</b> à la partie hôte pour les donner à la partie réseau. Chaque bit emprunté <b>double</b> le nombre de sous-réseaux et <b>divise par deux</b> leur taille.</p>
${diagSplit({ h: ['254 hôtes', '2 × 126', '4 × 62', '8 × 30'], foot: 'Chaque bit emprunté double le nombre de sous-réseaux.' })}
<h3>Exemple en /25 : couper en deux</h3>
<p>On emprunte <b>1 bit</b> : /24 → /25, masque <code>255.255.255.128</code>, pas = 256 − 128 = <b>128</b>. On obtient 2<sup>1</sup> = 2 sous-réseaux de 2<sup>7</sup> − 2 = 126 hôtes :</p>
<table class="cmp"><tr><th>Sous-réseau</th><th>Réseau</th><th>Plage utilisable</th><th>Broadcast</th></tr>
<tr><td>1 (compta)</td><td>192.168.10.0/25</td><td>.1 à .126</td><td>.127</td></tr>
<tr><td>2 (atelier)</td><td>192.168.10.128/25</td><td>.129 à .254</td><td>.255</td></tr></table>
<h3>Exemple en /26 : quatre sous-réseaux</h3>
<p>On emprunte <b>2 bits</b> : /26, masque <code>255.255.255.192</code>, pas = 256 − 192 = <b>64</b>. 2<sup>2</sup> = 4 sous-réseaux de 2<sup>6</sup> − 2 = 62 hôtes. Les réseaux sont les multiples de 64 :</p>
<table class="cmp"><tr><th>Sous-réseau</th><th>Réseau</th><th>Plage utilisable</th><th>Broadcast</th></tr>
<tr><td>1</td><td>192.168.10.0/26</td><td>.1 à .62</td><td>.63</td></tr>
<tr><td>2</td><td>192.168.10.64/26</td><td>.65 à .126</td><td>.127</td></tr>
<tr><td>3</td><td>192.168.10.128/26</td><td>.129 à .190</td><td>.191</td></tr>
<tr><td>4</td><td>192.168.10.192/26</td><td>.193 à .254</td><td>.255</td></tr></table>
<h3>Exemple en /27 : huit sous-réseaux</h3>
<p><b>3 bits</b> empruntés : /27, masque <code>255.255.255.224</code>, pas = <b>32</b>. 2<sup>3</sup> = 8 sous-réseaux de 2<sup>5</sup> − 2 = 30 hôtes :</p>
<table class="cmp"><tr><th>Réseau</th><th>Plage</th><th>Broadcast</th><th>Réseau</th><th>Plage</th><th>Broadcast</th></tr>
<tr><td>.0</td><td>.1 – .30</td><td>.31</td><td>.128</td><td>.129 – .158</td><td>.159</td></tr>
<tr><td>.32</td><td>.33 – .62</td><td>.63</td><td>.160</td><td>.161 – .190</td><td>.191</td></tr>
<tr><td>.64</td><td>.65 – .94</td><td>.95</td><td>.192</td><td>.193 – .222</td><td>.223</td></tr>
<tr><td>.96</td><td>.97 – .126</td><td>.127</td><td>.224</td><td>.225 – .254</td><td>.255</td></tr></table>
<p>Tu vois le motif ? Le broadcast d'un sous-réseau est toujours <b>juste avant</b> le réseau suivant. Avec le pas, tu peux écrire ce genre de tableau en une minute, sans aucune conversion binaire.</p>
<h3>Choisir le bon masque</h3>
<p>Dans la vraie vie, la question est posée à l'envers : « il me faut X machines » ou « il me faut Y sous-réseaux ».</p>
<ul>
<li><b>Selon le nombre d'hôtes</b> : on cherche le plus petit nombre de bits hôte <i>n</i> tel que 2<sup>n</sup> − 2 ≥ besoin. Pour 50 machines : 2<sup>5</sup> − 2 = 30, trop peu ; 2<sup>6</sup> − 2 = 62, ça passe → 6 bits hôte → <b>/26</b>. Pour 20 machines → 5 bits (30) → <b>/27</b>. Pour 100 → 7 bits (126) → <b>/25</b>. Pour une liaison entre deux routeurs (2 adresses) → 2 bits → <b>/30</b>.</li>
<li><b>Selon le nombre de sous-réseaux</b> : on cherche le plus petit nombre de bits empruntés <i>b</i> tel que 2<sup>b</sup> ≥ besoin. Pour 5 sous-réseaux : 2<sup>2</sup> = 4, trop peu ; 2<sup>3</sup> = 8 → 3 bits → à partir d'un /24, <b>/27</b>.</li>
</ul>
<p class="small">Pense aussi à l'avenir : un service de 28 personnes tient dans un /27 (30 hôtes), mais il n'y a presque plus de marge. Un /26 serait plus prudent s'il doit grandir. Et n'oublie pas que le routeur lui-même prend une adresse dans chaque sous-réseau (la passerelle).</p>
<div class="warn"><b>L'erreur classique</b> : découper le réseau sur le routeur mais oublier de changer le masque sur les PC. Un PC resté en /24 croit que toute la plage <code>192.168.10.0</code> à <code>.255</code> est dans sa rue. Pour joindre une machine de l'autre moitié, il fait directement un ARP… que personne n'entend de l'autre côté du routeur. Il n'utilise jamais sa passerelle. (Certains vrais routeurs ont une option, le « proxy ARP », qui répond à la place de la machine lointaine et masque la panne ; le simulateur ne le fait pas.)<br>Dans le terminal, le ping de Compta-1 vers <code>192.168.10.140</code> affiche alors <code>Reply from 192.168.10.10: Destination host unreachable.</code> (« réponse de 192.168.10.10 : hôte de destination injoignable »). Regarde bien l'adresse : c'est <b>Compta-1 lui-même</b> qui répond, parce que son ARP est resté sans réponse. Et attention au piège de Windows : les statistiques comptent ces messages comme reçus (<code>Received = 4, Lost = 0 (0% loss)</code>), alors qu'Atelier-1 n'a jamais répondu.</div>
${diagEx({ compta: 'Compta 192.168.10.0/25', atelier: 'Atelier 192.168.10.128/25', router: 'Routeur' })}
<div class="tryit"><b>🎯 Exercice</b><p>C'est exactement la panne de ce schéma : le routeur est découpé en deux /25, mais les PC ont gardé un masque /24. À toi de la trouver et de la corriger.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Emprunter <i>b</i> bits → 2<sup>b</sup> sous-réseaux ; il reste <i>n</i> bits hôte → 2<sup>n</sup> − 2 hôtes chacun.</li>
<li>Pas = 256 − octet du masque ; réseaux = multiples du pas ; broadcast = réseau suivant − 1.</li>
<li>Choisir le masque : le plus petit bloc qui contient le besoin (plus la passerelle et une marge).</li></ul></div>` },
    {
      id: 'vlsm', title: 'Des sous-réseaux de tailles différentes (VLSM)', html: () => `
<p>Dans la leçon précédente, tous les sous-réseaux avaient la même taille. Mais les besoins réels sont rarement aussi réguliers. Reprenons notre entreprise avec <code>192.168.10.0/24</code>, et ses vrais besoins :</p>
<ul><li>l'atelier : <b>100</b> machines ;</li><li>la compta : <b>50</b> machines ;</li><li>la direction : <b>20</b> machines ;</li><li><b>2 liaisons</b> entre routeurs, de 2 adresses chacune.</li></ul>
<p>Avec un masque unique, ça ne marche pas : pour loger l'atelier, il faut des /25, et un /24 ne contient que deux /25. Il nous faut 5 sous-réseaux. Et avec des /27 (8 sous-réseaux), l'atelier ne tient pas dans 30 adresses.</p>
<p>La solution s'appelle le <b>VLSM</b> (Variable Length Subnet Mask, « masque de longueur variable ») : on donne à chaque sous-réseau <b>le masque adapté à sa taille</b>, en découpant à nouveau les morceaux restants.</p>
<h3>La méthode</h3>
<ol class="steps">
<li><b>Trier les besoins du plus grand au plus petit.</b> C'est essentiel : on place d'abord les gros blocs, qui ont besoin d'être alignés sur de grandes frontières, et les petits se glissent dans les trous.</li>
<li><b>Pour chaque besoin, choisir le masque</b> avec la règle 2<sup>n</sup> − 2 ≥ besoin.</li>
<li><b>Attribuer le bloc à la première adresse libre</b>, qui doit être un multiple de la taille du bloc.</li>
<li><b>Recommencer</b> avec le besoin suivant, juste après le bloc précédent.</li>
</ol>
<h3>Le calcul</h3>
<table class="cmp"><tr><th>Besoin</th><th>Masque</th><th>Taille du bloc</th><th>Réseau</th><th>Plage utilisable</th><th>Broadcast</th></tr>
<tr><td>Atelier (100)</td><td>/25</td><td>128</td><td>192.168.10.0</td><td>.1 – .126</td><td>.127</td></tr>
<tr><td>Compta (50)</td><td>/26</td><td>64</td><td>192.168.10.128</td><td>.129 – .190</td><td>.191</td></tr>
<tr><td>Direction (20)</td><td>/27</td><td>32</td><td>192.168.10.192</td><td>.193 – .222</td><td>.223</td></tr>
<tr><td>Liaison 1 (2)</td><td>/30</td><td>4</td><td>192.168.10.224</td><td>.225 – .226</td><td>.227</td></tr>
<tr><td>Liaison 2 (2)</td><td>/30</td><td>4</td><td>192.168.10.228</td><td>.229 – .230</td><td>.231</td></tr>
<tr><td class="ok">Libre</td><td colspan="5">de .232 à .255, réutilisable plus tard (par exemple un /29 et un /28)</td></tr></table>
${diagVlsm({ n: ['Atelier', 'Compta', 'Direction', 'libre'], links: '2 liaisons /30', foot: 'Un seul /24, cinq sous-réseaux de tailles différentes, aucun chevauchement.' })}
<p>Regarde comme les blocs s'alignent naturellement : le /26 commence à 128 (multiple de 64), le /27 à 192 (multiple de 32), les /30 à 224 et 228 (multiples de 4). C'est grâce au tri : si on avait placé les liaisons en premier, à .0 et .4, l'atelier n'aurait plus pu commencer à .0 : il aurait fallu le repousser à .128, et en continuant « à la suite », la compta n'aurait plus trouvé de place après lui.</p>
<div class="warn"><b>Le piège du chevauchement</b> : deux sous-réseaux ne doivent jamais partager d'adresses. Si tu attribues <code>192.168.10.128/26</code> à la compta puis <code>192.168.10.160/27</code> à la direction, ce dernier est <i>à l'intérieur</i> du premier (128 à 191). Les routeurs ne sauraient plus où envoyer les paquets. Vérifie toujours que chaque nouveau bloc commence après le broadcast du précédent.</div>
<p>Le VLSM est la façon normale de concevoir un plan d'adressage aujourd'hui. Il demande juste un peu de rigueur, et un tableau comme celui ci-dessus. Il a aussi une conséquence pour le routage : chaque sous-réseau apparaît dans les tables de routage avec <b>son propre masque</b>. Le simulateur accepte n'importe quel masque valide, sur les interfaces comme dans les routes statiques.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>VLSM = un masque différent par sous-réseau, selon sa taille.</li>
<li>Méthode : trier du plus grand au plus petit, puis attribuer chaque bloc à la suite, aligné sur un multiple de sa taille.</li>
<li>Aucun chevauchement : chaque bloc commence après le broadcast du précédent.</li></ul></div><div class="tryit"><b>🛠️ À toi de jouer : le plan d'adressage complet</b><p>Tu as la méthode, passe à la pratique sur un vrai réseau : un routeur, trois services de tailles différentes, et tout est à configurer. Fais ton plan sur papier d'abord (ou avec le calculateur), puis applique-le. Si deux réseaux se chevauchent, le routeur te le fera vite comprendre.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
` },
    {
      id: 'classes', title: 'Les classes d\'adresses (histoire) et bilan', html: () => `
<p>En lisant de la documentation ou en discutant avec des techniciens, tu entendras parler de « classe A », « classe B » ou « une classe C ». C'est un système d'avant le CIDR, abandonné depuis longtemps, mais son vocabulaire a survécu. Voyons-le rapidement, pour le comprendre… et pour savoir pourquoi on ne l'utilise plus.</p>
<h3>Le système des classes</h3>
<p>Au début d'Internet, il n'y avait pas de masque à configurer : la taille du réseau se déduisait des <b>premiers bits</b> de l'adresse.</p>
${diagClasses({ head: 'valeur du premier octet', foot: 'La classe se lisait directement dans les premiers bits de l\'adresse.' })}
<table class="cmp"><tr><th>Classe</th><th>Premiers bits</th><th>Premier octet</th><th>Masque implicite</th><th>Usage</th></tr>
<tr><td><b>A</b></td><td><code>0</code></td><td>1 à 126</td><td>/8 (255.0.0.0)</td><td>126 réseaux géants de 16 millions d'hôtes</td></tr>
<tr><td><b>B</b></td><td><code>10</code></td><td>128 à 191</td><td>/16 (255.255.0.0)</td><td>~16 000 réseaux de 65 534 hôtes</td></tr>
<tr><td><b>C</b></td><td><code>110</code></td><td>192 à 223</td><td>/24 (255.255.255.0)</td><td>~2 millions de réseaux de 254 hôtes</td></tr>
<tr><td><b>D</b></td><td><code>1110</code></td><td>224 à 239</td><td>aucun</td><td>multicast (diffusion à un groupe)</td></tr>
<tr><td><b>E</b></td><td><code>1111</code></td><td>240 à 255</td><td>aucun</td><td>réservé, expérimental</td></tr></table>
<p class="small">Le premier octet 0 est réservé, et 127 est réservé à la boucle locale : <code>127.0.0.1</code> désigne toujours « moi-même ». C'est pour ça que la classe A s'arrête à 126.</p>
<h3>Pourquoi on a abandonné les classes</h3>
<p>Le problème, c'est le <b>gaspillage</b>. Avec les classes, il n'y avait que trois tailles possibles : 254, 65 534 ou 16 millions d'hôtes. Une entreprise de 300 machines ? Une classe C était trop petite. On lui donnait donc une classe B… et plus de 65 000 adresses restaient inutilisées. À ce rythme, les adresses IPv4 s'épuisaient à toute vitesse, et les tables de routage d'Internet explosaient.</p>
<p>En 1993, le <b>CIDR</b> (Classless Inter-Domain Routing, « routage inter-domaines <b>sans classes</b> ») a remplacé ce système : le masque est désormais <b>explicite</b>, et il peut avoir n'importe quelle longueur. On peut donner un /23 (510 hôtes) à l'entreprise de 300 machines. C'est exactement la notation /n que tu utilises depuis le début de ce chapitre. Le découpage en sous-réseaux (1985) et le VLSM (1987) existaient déjà, mais seulement à l'intérieur d'un réseau de classe : le CIDR a étendu cette liberté à tout Internet.</p>
<div class="warn"><b>Ne te fie plus aux classes</b> : <code>10.1.2.3/24</code> est un réseau parfaitement normal, même si 10 était « de classe A ». Seul le masque compte. Quand quelqu'un dit « une classe C » aujourd'hui, il veut presque toujours dire « un /24 ».</div>
<p>Un reste visible des classes : les plages d'adresses <b>privées</b> (chapitre suivant) ont été choisies une par ancienne classe : <code>10.0.0.0/8</code> (dans la A), <code>172.16.0.0/12</code> (dans la B), <code>192.168.0.0/16</code> (dans la C).</p>
<h3>Le bilan du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Binaire : cases 128, 64, 32, 16, 8, 4, 2, 1 ; on additionne pour lire, on soustrait pour écrire.</li>
<li>Hexa : 1 chiffre = 4 bits, utilisé pour les MAC et l'IPv6.</li>
<li>Masque = des 1 puis des 0 ; /n = nombre de 1 ; hôtes = 2<sup>bits hôte</sup> − 2.</li>
<li>Réseau = adresse ET masque ; broadcast = bits hôte à 1 ; plage entre les deux.</li>
<li>Pas = 256 − octet intéressant du masque ; les sous-réseaux démarrent aux multiples du pas.</li>
<li>VLSM : un masque par besoin, du plus grand au plus petit, sans chevauchement.</li>
<li>Les classes A/B/C sont historiques : depuis le CIDR, seul le masque compte.</li></ul></div>
<div data-quiz></div>` },
  ],
  en: [
    {
      id: 'binary', title: 'Counting in binary', html: () => `
<p class="lead">Here's the chapter many people dread, and which comes up in every networking exam. Good news: there's no complicated maths, only additions and a good method. You just need to take your time.</p>
<p>To really understand the mask, you need to look at the address the way the computer does: a string of <b>0s and 1s</b>, called <b>bits</b>. An IPv4 address is <b>32 bits</b>, cut into 4 groups of <b>8 bits</b> called <b>bytes</b> (or octets). With 8 bits you can make 2<sup>8</sup> = 256 different combinations: that's why each number in an IP address goes from <b>0 to 255</b>, never more.</p>
<h3>The value of each box</h3>
<p>In decimal, you count in units, tens, hundreds: each position is worth 10 times the previous one. In binary it's the same with 2: each box is worth <b>double</b> the one on its right. On a byte, from left to right: 128, 64, 32, 16, 8, 4, 2, 1. You need to know these eight numbers by heart; it comes quickly.</p>
<h3>Binary to decimal: add up</h3>
<p>To read a byte, add up the values of the boxes holding a 1. That's all.</p>
${diagBinary({ weight: 'value', bit: 'bit', sum: '128 + 32 + 16 + 4 + 1 = 181', sumNote: 'Add up the values of the boxes set to 1: 10110101 = 181' }, [1, 0, 1, 1, 0, 1, 0, 1])}
<p>One more for the road: <code>01100100</code>. The boxes set to 1 are worth 64, 32 and 4: 64 + 32 + 4 = <b>100</b>.</p>
<h3>Decimal to binary: subtract</h3>
<p>The other way round, you start from the left. For each box, ask yourself: “does its value fit in what I have left?” If yes, write a 1 and subtract it. If not, write a 0 and move on. Example with <b>172</b>:</p>
<table class="cmp"><tr><th>Box</th><th>Left before</th><th>Does it fit?</th><th>Bit</th><th>Left after</th></tr>
<tr><td>128</td><td>172</td><td class="ok">yes</td><td><b>1</b></td><td>44</td></tr>
<tr><td>64</td><td>44</td><td class="ko">no</td><td><b>0</b></td><td>44</td></tr>
<tr><td>32</td><td>44</td><td class="ok">yes</td><td><b>1</b></td><td>12</td></tr>
<tr><td>16</td><td>12</td><td class="ko">no</td><td><b>0</b></td><td>12</td></tr>
<tr><td>8</td><td>12</td><td class="ok">yes</td><td><b>1</b></td><td>4</td></tr>
<tr><td>4</td><td>4</td><td class="ok">yes</td><td><b>1</b></td><td>0</td></tr>
<tr><td>2</td><td>0</td><td class="ko">no</td><td><b>0</b></td><td>0</td></tr>
<tr><td>1</td><td>0</td><td class="ko">no</td><td><b>0</b></td><td>0</td></tr></table>
<p>Result: 172 = <code>10101100</code>. Check: 128 + 32 + 8 + 4 = 172. Get into the habit of always checking by redoing the addition; it takes three seconds.</p>
<p class="small">There's another method, by repeated division by 2: divide, write down the remainder (0 or 1), and read the remainders from bottom to top. For 13: 13 ÷ 2 = 6 remainder 1; 6 ÷ 2 = 3 remainder 0; 3 ÷ 2 = 1 remainder 1; 1 ÷ 2 = 0 remainder 1 → <code>1101</code>, i.e. <code>00001101</code> on 8 bits. It works for any number, but for bytes the subtraction method is faster.</p>
<h3>The values to know</h3>
<table class="cmp"><tr><th>Decimal</th><th>Binary</th><th>How</th></tr>
<tr><td>0</td><td><code>00000000</code></td><td>no box</td></tr>
<tr><td>128</td><td><code>10000000</code></td><td>the first box alone</td></tr>
<tr><td>192</td><td><code>11000000</code></td><td>128 + 64</td></tr>
<tr><td>224</td><td><code>11100000</code></td><td>128 + 64 + 32</td></tr>
<tr><td>240</td><td><code>11110000</code></td><td>… + 16</td></tr>
<tr><td>248</td><td><code>11111000</code></td><td>… + 8</td></tr>
<tr><td>252</td><td><code>11111100</code></td><td>… + 4</td></tr>
<tr><td>254</td><td><code>11111110</code></td><td>… + 2</td></tr>
<tr><td>255</td><td><code>11111111</code></td><td>every box: 128+64+32+16+8+4+2+1</td></tr></table>
<p>These nine values are the only ones you'll find in a mask, because a mask is always 1s packed to the left. You'll soon recognise them at a glance.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>An IPv4 address = 32 bits = 4 bytes of 8 bits, each from 0 to 255.</li>
<li>Box values: 128, 64, 32, 16, 8, 4, 2, 1.</li>
<li>Binary → decimal: add up the boxes set to 1. Decimal → binary: subtract from left to right.</li></ul></div>
<div data-quiz></div>` },
    {
      id: 'hex', title: 'Hexadecimal, briefly', html: () => `
<p>Binary is perfect for a computer, but for a human, <code>000000000001101000101011001111000100110101011110</code> is unreadable. So there's a more compact way of writing: <b>hexadecimal</b> (or “hex”), base 16. You've already met it without knowing: MAC addresses are written in hex, and so are IPv6 addresses.</p>
<h3>16 digits</h3>
<p>Base 16 needs 16 digits. We take 0 to 9, then carry on with letters: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. And here's the magic: 16 = 2<sup>4</sup>, so <b>one hex digit matches exactly 4 bits</b>. No approximation, no complicated calculation: you just need to know this little table.</p>
${diagHex({ head: 'hex · decimal · binary', byte: 'One byte = 2 hex digits: 10101100 = AC = 172', mac: 'A MAC address = 6 bytes', macNote: '12 hex digits = 48 bits' })}
<h3>Converting a byte</h3>
<p><b>Binary → hex</b>: cut the byte into two halves of 4 bits, and translate each half with the table. <code>10101100</code> → <code>1010</code> | <code>1100</code> → A | C → <b>AC</b>.</p>
<p><b>Hex → decimal</b>: the left digit is worth 16 times its value, the right one is worth its value. <code>AC</code> = 10 × 16 + 12 = 160 + 12 = <b>172</b>. Another example: <code>3F</code> = 3 × 16 + 15 = <b>63</b>. And <code>FF</code> = 15 × 16 + 15 = <b>255</b>, the byte with every bit at 1.</p>
<p>To avoid mixing up “10” in decimal and “10” in hex (which is 16), hex numbers are often written with the <code>0x</code> prefix: <code>0x10</code> = 16, <code>0xFF</code> = 255.</p>
<h3>Where do you meet it in networking?</h3>
<ul>
<li><b>MAC addresses</b> (chapter 2): 48 bits, written as 6 hex bytes, for example <code>00:1A:2B:3C:4D:5E</code>. The first three bytes usually identify the card's manufacturer. And the broadcast MAC, <code>FF:FF:FF:FF:FF:FF</code>, is simply “all 48 bits at 1”.</li>
<li><b>IPv6 addresses</b> (chapter 20): 128 bits, written as 8 groups of 4 hex digits separated by colons, for example <code>2001:0db8:0000:0000:0000:0000:0000:0001</code>, which you're allowed to shorten to <code>2001:db8::1</code>. Without hex, an IPv6 address would be 128 binary digits!</li>
<li><b>Frame details</b> in analysis tools: the “type” field of an Ethernet frame is <code>0x0800</code> for IPv4 and <code>0x0806</code> for ARP.</li>
</ul>
<p class="small">For IPv4 addresses and masks, we stick to dotted decimal. But you could write 255.255.255.192 in hex: <code>FF.FF.FF.C0</code>. Nobody does it in practice; it's just to show it's the same information.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Hex = base 16: 0-9 then A (10) to F (15).</li>
<li>1 hex digit = 4 bits; 1 byte = 2 hex digits; <code>FF</code> = 255.</li>
<li>MAC (48 bits) and IPv6 (128 bits) are written in hex.</li></ul></div>` },
    {
      id: 'cidr', title: 'The mask in binary and CIDR notation', html: () => `
<p>In binary, a mask is always <b>a run of 1s followed by a run of 0s</b>, never mixed. The 1s mark the <b>network</b> part of the address (“the street”), the 0s the <b>host</b> part (“the number in the street”). The <b>/24</b> written after an address is simply the <b>number of 1s</b> in the mask. This notation is called <b>CIDR</b> (Classless Inter-Domain Routing; we'll see where that name comes from at the end of the chapter).</p>
${diagMaskBits({ note: 'Each extra bit for the network halves the room left for hosts.' })}
<h3>Switching between the two notations</h3>
<p><b>From prefix to mask</b>: split the prefix into groups of 8. Example /26: 26 = 8 + 8 + 8 + 2. The first three bytes are full (255), the fourth has 2 bits at 1: 128 + 64 = 192. So /26 = <code>255.255.255.192</code>. Another example, /20: 20 = 8 + 8 + 4 → 255.255.(128+64+32+16).0 = <code>255.255.240.0</code>.</p>
<p><b>From mask to prefix</b>: count the 1s. <code>255.255.248.0</code>: 8 + 8 + 5 (248 = <code>11111000</code>) + 0 = <b>/21</b>.</p>
<div class="warn"><b>Impossible mask</b>: <code>255.255.255.100</code> isn't a valid mask, because 100 = <code>01100100</code>: the 1s aren't packed to the left. A mask byte can only be 0, 128, 192, 224, 240, 248, 252, 254 or 255. The simulator shows an invalid mask in red, by the way, and the interface won't work until it's fixed.</div>
<h3>How many machines?</h3>
<p>With <i>n</i> host bits, you get 2<sup>n</sup> addresses in total. But two of them are reserved and never given to a device:</p>
<ul>
<li>the <b>network address</b>, where all host bits are 0: it's the street's name, the one written in routing tables;</li>
<li>the <b>broadcast address</b>, where all host bits are 1: a message sent there is received by every machine on the network.</li>
</ul>
<p>Hence the formula to remember: <b>number of hosts = 2<sup>n</sup> − 2</b>. /24: 8 host bits → 256 − 2 = <b>254</b>. /26: 6 bits → 64 − 2 = <b>62</b>. /30: 2 bits → 4 − 2 = <b>2</b>, just enough to link two routers together.</p>
<h3>The table of common masks</h3>
<p>No need to learn this table by heart: it can be rebuilt with the method. But the lines in bold are worth knowing, and the rest will become familiar with practice.</p>
${maskTable(['Prefix', 'Mask', 'Host bits', 'Addresses', 'Usable hosts'], 'en')}
<p class="small">Beyond /30: a /32 means a single machine (used for example for a route to one specific host), and a /31 is a special case meant for point-to-point links between two routers (RFC 3021, in 2000): both of its addresses are usable, with no network or broadcast address.</p>
<div class="tryit"><b>🧮 Calculator</b><p>Change the prefix and watch the blue/green boundary move: blue bits are the network part, green bits the host part. See how the network address (green bits at 0) and the broadcast (green bits at 1) change.</p><div data-calc data-ip="192.168.1.130" data-prefix="26"></div></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Mask = 1s (network) then 0s (host). /n = number of 1s.</li>
<li>Network address = host bits at 0; broadcast = host bits at 1; neither goes to a device.</li>
<li>Number of hosts = 2<sup>host bits</sup> − 2.</li></ul></div>` },
    {
      id: 'netcalc', title: 'Working out network, broadcast and range', html: () => `
<p>Here's the calculation you'll do most often: from an address and its mask, find the <b>network address</b>, the <b>broadcast address</b>, the <b>range of usable addresses</b> and the <b>number of hosts</b>. It's what every computer does, thousands of times a second, to decide whether a destination is on its street.</p>
<h3>The tool: logical AND</h3>
<p>Logical AND compares two bits and gives 1 <b>only if both are 1</b>: 1 AND 1 = 1; 1 AND 0 = 0; 0 AND 1 = 0; 0 AND 0 = 0. Applied bit by bit between an address and its mask, it has a very simple effect: where the mask has 1s (network part), the address bits are <b>copied</b>; where it has 0s (host part), they are <b>set to 0</b>. The result is exactly the network address.</p>
<h3>Example 1: 192.168.1.130/26, bit by bit</h3>
<p>The /26 mask is <code>255.255.255.192</code>. The first three mask bytes are 255: the address is copied as is (192.168.1). Everything happens in the <b>last byte</b>, called the “interesting” byte:</p>
${diagAnd({ ip: 'Address', mask: 'Mask', net: 'Network (AND)', bc: 'Broadcast', netPart: 'network', hostPart: 'host', foot: 'Broadcast: keep the network bits and set every host bit to 1.' })}
<ol class="steps">
<li><b>Network</b>: 130 AND 192 = <code>10000000</code> = 128 → <code>192.168.1.128</code>.</li>
<li><b>Broadcast</b>: take the 2 network bits (<code>10</code>) and set the 6 host bits to 1: <code>10111111</code> = 191 → <code>192.168.1.191</code>.</li>
<li><b>Usable range</b>: from network + 1 to broadcast − 1, i.e. <code>192.168.1.129</code> to <code>192.168.1.190</code>.</li>
<li><b>Number of hosts</b>: 6 host bits → 2<sup>6</sup> − 2 = <b>62</b>. Check: from 129 to 190 there are indeed 62 addresses.</li>
</ol>
<h3>Example 2: 172.16.45.200/20, when the interesting byte isn't the last one</h3>
<p>/20 = <code>255.255.240.0</code>. The first two bytes are copied (172.16), the last mask byte is 0, so the interesting byte is the <b>third</b>:</p>
<table class="cmp"><tr><th></th><th>3rd byte</th><th>4th byte</th></tr>
<tr><td>Address</td><td><code>00101101</code> (45)</td><td><code>11001000</code> (200)</td></tr>
<tr><td>Mask</td><td><code>11110000</code> (240)</td><td><code>00000000</code> (0)</td></tr>
<tr><td class="ok">Network (AND)</td><td><code>00100000</code> (32)</td><td><code>00000000</code> (0)</td></tr>
<tr><td class="ok">Broadcast</td><td><code>00101111</code> (47)</td><td><code>11111111</code> (255)</td></tr></table>
<p>Network <code>172.16.32.0</code>, broadcast <code>172.16.47.255</code>, range <code>172.16.32.1</code> to <code>172.16.47.254</code>, and 12 host bits (4 in the 3rd byte + 8 in the 4th) → 2<sup>12</sup> − 2 = <b>4,094</b> hosts. Note in passing: <code>172.16.40.0</code> or <code>172.16.47.0</code> are perfectly valid host addresses here, even though they end in 0!</p>
<h3>The shortcut: the “block size”</h3>
<p>Once the logic is clear, you go much faster with the <b>block size</b> (also called the “magic number”): <b>block size = 256 − value of the mask's interesting byte</b>. Networks always start at a multiple of the block size.</p>
<p><b>Example 3: 10.20.30.40/27.</b> /27 = <code>255.255.255.224</code>. Block size = 256 − 224 = <b>32</b>. Possible networks in the last byte: 0, 32, 64, 96… 40 falls between 32 and 63. So network <code>10.20.30.32</code>, broadcast <code>10.20.30.63</code> (just before the next network, 64), range <code>.33</code> to <code>.62</code>, 30 hosts. With the block size, example 2 takes ten seconds: 256 − 240 = 16, and 45 falls between 32 and 47.</p>
<div class="warn"><b>Classic mistakes</b>: forgetting the “− 2” in the number of hosts; applying the block size to the wrong byte (it applies to the byte where the mask is neither 255 nor 0); or giving the network or broadcast address to a PC: the configuration looks normal, but communication goes wrong, and it's a hard fault to spot.</div>
<div class="tryit"><b>🧮 Your turn</b><p>The calculator is set to example 2. Redo the calculation by hand, then check. Then try your own addresses.</p><div data-calc data-ip="172.16.45.200" data-prefix="20"></div></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Network = address AND mask (host bits at 0). Broadcast = host bits at 1.</li>
<li>Range = network + 1 → broadcast − 1. Hosts = 2<sup>n</sup> − 2.</li>
<li>Block size = 256 − interesting mask byte; networks start at a multiple of it.</li></ul></div>
<div data-quiz></div>` },
    {
      id: 'split', title: 'Splitting a network into subnets', html: () => `
<p>Picture a small company that was given <code>192.168.10.0/24</code>. For now, everyone is on the same street: 254 possible addresses, accounting, the workshop, guests, printers… It works, but it's not ideal.</p>
<h3>Why split?</h3>
<ul>
<li><b>Fewer broadcasts</b>: an ARP or DHCP broadcast is received by every machine on the street. The bigger the street, the more noise.</li>
<li><b>Security</b>: between two subnets, traffic goes through a router, where it can be filtered (chapter 13). Guests have no business seeing accounting's servers.</li>
<li><b>Organisation</b>: one subnet per department or floor is clearer for troubleshooting and for growing the network.</li>
</ul>
<p>Rather than asking for more address ranges, we split the one we have: we <b>borrow bits</b> from the host part and give them to the network part. Each borrowed bit <b>doubles</b> the number of subnets and <b>halves</b> their size.</p>
${diagSplit({ h: ['254 hosts', '2 × 126', '4 × 62', '8 × 30'], foot: 'Each borrowed bit doubles the number of subnets.' })}
<h3>/25 example: cutting in two</h3>
<p>We borrow <b>1 bit</b>: /24 → /25, mask <code>255.255.255.128</code>, block size = 256 − 128 = <b>128</b>. We get 2<sup>1</sup> = 2 subnets of 2<sup>7</sup> − 2 = 126 hosts:</p>
<table class="cmp"><tr><th>Subnet</th><th>Network</th><th>Usable range</th><th>Broadcast</th></tr>
<tr><td>1 (accounting)</td><td>192.168.10.0/25</td><td>.1 to .126</td><td>.127</td></tr>
<tr><td>2 (workshop)</td><td>192.168.10.128/25</td><td>.129 to .254</td><td>.255</td></tr></table>
<h3>/26 example: four subnets</h3>
<p>We borrow <b>2 bits</b>: /26, mask <code>255.255.255.192</code>, block size = 256 − 192 = <b>64</b>. 2<sup>2</sup> = 4 subnets of 2<sup>6</sup> − 2 = 62 hosts. The networks are the multiples of 64:</p>
<table class="cmp"><tr><th>Subnet</th><th>Network</th><th>Usable range</th><th>Broadcast</th></tr>
<tr><td>1</td><td>192.168.10.0/26</td><td>.1 to .62</td><td>.63</td></tr>
<tr><td>2</td><td>192.168.10.64/26</td><td>.65 to .126</td><td>.127</td></tr>
<tr><td>3</td><td>192.168.10.128/26</td><td>.129 to .190</td><td>.191</td></tr>
<tr><td>4</td><td>192.168.10.192/26</td><td>.193 to .254</td><td>.255</td></tr></table>
<h3>/27 example: eight subnets</h3>
<p><b>3 bits</b> borrowed: /27, mask <code>255.255.255.224</code>, block size = <b>32</b>. 2<sup>3</sup> = 8 subnets of 2<sup>5</sup> − 2 = 30 hosts:</p>
<table class="cmp"><tr><th>Network</th><th>Range</th><th>Broadcast</th><th>Network</th><th>Range</th><th>Broadcast</th></tr>
<tr><td>.0</td><td>.1 – .30</td><td>.31</td><td>.128</td><td>.129 – .158</td><td>.159</td></tr>
<tr><td>.32</td><td>.33 – .62</td><td>.63</td><td>.160</td><td>.161 – .190</td><td>.191</td></tr>
<tr><td>.64</td><td>.65 – .94</td><td>.95</td><td>.192</td><td>.193 – .222</td><td>.223</td></tr>
<tr><td>.96</td><td>.97 – .126</td><td>.127</td><td>.224</td><td>.225 – .254</td><td>.255</td></tr></table>
<p>See the pattern? A subnet's broadcast is always <b>just before</b> the next network. With the block size, you can write this kind of table in a minute, without any binary conversion.</p>
<h3>Choosing the right mask</h3>
<p>In real life, the question is asked the other way round: “I need X machines” or “I need Y subnets”.</p>
<ul>
<li><b>By number of hosts</b>: find the smallest number of host bits <i>n</i> such that 2<sup>n</sup> − 2 ≥ the need. For 50 machines: 2<sup>5</sup> − 2 = 30, too few; 2<sup>6</sup> − 2 = 62, fits → 6 host bits → <b>/26</b>. For 20 machines → 5 bits (30) → <b>/27</b>. For 100 → 7 bits (126) → <b>/25</b>. For a link between two routers (2 addresses) → 2 bits → <b>/30</b>.</li>
<li><b>By number of subnets</b>: find the smallest number of borrowed bits <i>b</i> such that 2<sup>b</sup> ≥ the need. For 5 subnets: 2<sup>2</sup> = 4, too few; 2<sup>3</sup> = 8 → 3 bits → starting from a /24, <b>/27</b>.</li>
</ul>
<p class="small">Think ahead too: a 28-person department fits in a /27 (30 hosts), but there's hardly any room left. A /26 would be safer if it's going to grow. And don't forget the router itself takes one address in each subnet (the gateway).</p>
<div class="warn"><b>The classic mistake</b>: splitting the network on the router but forgetting to change the mask on the PCs. A PC left at /24 believes the whole <code>192.168.10.0</code> to <code>.255</code> range is on its street. To reach a machine in the other half, it does an ARP directly… which nobody on the other side of the router hears. It never uses its gateway. (Some real routers have an option, “proxy ARP”, that answers on behalf of the distant machine and hides the fault; the simulator doesn't do it.)<br>In the terminal, Compta-1's ping to <code>192.168.10.140</code> then shows <code>Reply from 192.168.10.10: Destination host unreachable.</code> Look closely at the address: it's <b>Compta-1 itself</b> answering, because its ARP got no reply. And beware the Windows trap: the statistics count these messages as received (<code>Received = 4, Lost = 0 (0% loss)</code>), even though Atelier-1 never answered.</div>
${diagEx({ compta: 'Accounting 192.168.10.0/25', atelier: 'Workshop 192.168.10.128/25', router: 'Router' })}
<div class="tryit"><b>🎯 Exercise</b><p>That's exactly the fault in this diagram: the router is split into two /25s, but the PCs kept a /24 mask. Find it and fix it.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Borrow <i>b</i> bits → 2<sup>b</sup> subnets; <i>n</i> host bits left → 2<sup>n</sup> − 2 hosts each.</li>
<li>Block size = 256 − mask byte; networks = multiples of it; broadcast = next network − 1.</li>
<li>Choosing the mask: the smallest block that holds the need (plus the gateway and some margin).</li></ul></div>` },
    {
      id: 'vlsm', title: 'Subnets of different sizes (VLSM)', html: () => `
<p>In the previous lesson, all subnets were the same size. But real needs are rarely that regular. Let's go back to our company with <code>192.168.10.0/24</code>, and its real needs:</p>
<ul><li>the workshop: <b>100</b> machines;</li><li>accounting: <b>50</b> machines;</li><li>management: <b>20</b> machines;</li><li><b>2 links</b> between routers, 2 addresses each.</li></ul>
<p>With a single mask, it doesn't work: to fit the workshop you need /25s, and a /24 only holds two /25s. We need 5 subnets. And with /27s (8 subnets), the workshop doesn't fit in 30 addresses.</p>
<p>The solution is called <b>VLSM</b> (Variable Length Subnet Mask): each subnet gets <b>the mask that suits its size</b>, by splitting the remaining pieces again.</p>
<h3>The method</h3>
<ol class="steps">
<li><b>Sort the needs from largest to smallest.</b> This is essential: you place the big blocks first, which need to be aligned on large boundaries, and the small ones slip into the gaps.</li>
<li><b>For each need, choose the mask</b> with the rule 2<sup>n</sup> − 2 ≥ need.</li>
<li><b>Assign the block to the first free address</b>, which must be a multiple of the block size.</li>
<li><b>Repeat</b> with the next need, right after the previous block.</li>
</ol>
<h3>The calculation</h3>
<table class="cmp"><tr><th>Need</th><th>Mask</th><th>Block size</th><th>Network</th><th>Usable range</th><th>Broadcast</th></tr>
<tr><td>Workshop (100)</td><td>/25</td><td>128</td><td>192.168.10.0</td><td>.1 – .126</td><td>.127</td></tr>
<tr><td>Accounting (50)</td><td>/26</td><td>64</td><td>192.168.10.128</td><td>.129 – .190</td><td>.191</td></tr>
<tr><td>Management (20)</td><td>/27</td><td>32</td><td>192.168.10.192</td><td>.193 – .222</td><td>.223</td></tr>
<tr><td>Link 1 (2)</td><td>/30</td><td>4</td><td>192.168.10.224</td><td>.225 – .226</td><td>.227</td></tr>
<tr><td>Link 2 (2)</td><td>/30</td><td>4</td><td>192.168.10.228</td><td>.229 – .230</td><td>.231</td></tr>
<tr><td class="ok">Free</td><td colspan="5">from .232 to .255, reusable later (for example a /29 and a /28)</td></tr></table>
${diagVlsm({ n: ['Workshop', 'Accounting', 'Mgmt', 'free'], links: '2 links /30', foot: 'One single /24, five subnets of different sizes, no overlap.' })}
<p>Look how naturally the blocks line up: the /26 starts at 128 (a multiple of 64), the /27 at 192 (a multiple of 32), the /30s at 224 and 228 (multiples of 4). That's thanks to the sorting: had we placed the links first, at .0 and .4, the workshop could no longer start at .0: it would have had to move to .128, and carrying on “right after”, accounting would have found no room left after it.</p>
<div class="warn"><b>The overlap trap</b>: two subnets must never share addresses. If you assign <code>192.168.10.128/26</code> to accounting and then <code>192.168.10.160/27</code> to management, the latter is <i>inside</i> the former (128 to 191). Routers would no longer know where to send packets. Always check that each new block starts after the previous one's broadcast.</div>
<p>VLSM is the normal way to design an addressing plan today. It just takes a bit of rigour, and a table like the one above. It also has a consequence for routing: each subnet appears in routing tables with <b>its own mask</b>. The simulator accepts any valid mask, on interfaces as well as in static routes.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>VLSM = a different mask for each subnet, depending on its size.</li>
<li>Method: sort from largest to smallest, then assign each block in turn, aligned on a multiple of its size.</li>
<li>No overlap: each block starts after the previous one's broadcast.</li></ul></div><div class="tryit"><b>🛠️ Your turn: the full addressing plan</b><p>You have the method, now practise on a real network: a router, three departments of different sizes, and everything to configure. Make your plan on paper first (or with the calculator), then apply it. If two networks overlap, the router will soon let you know.</p><button class="primary" data-ex="2">Load the exercise</button></div>
` },
    {
      id: 'classes', title: 'Address classes (history) and summary', html: () => `
<p>When reading documentation or chatting with technicians, you'll hear about “class A”, “class B” or “a class C”. It's a pre-CIDR system, abandoned long ago, but its vocabulary has survived. Let's look at it quickly, to understand it… and to know why it's no longer used.</p>
<h3>The class system</h3>
<p>In the early Internet, there was no mask to configure: the size of the network was deduced from the <b>first bits</b> of the address.</p>
${diagClasses({ head: 'value of the first byte', foot: 'The class could be read straight from the first bits of the address.' })}
<table class="cmp"><tr><th>Class</th><th>First bits</th><th>First byte</th><th>Implicit mask</th><th>Use</th></tr>
<tr><td><b>A</b></td><td><code>0</code></td><td>1 to 126</td><td>/8 (255.0.0.0)</td><td>126 giant networks of 16 million hosts</td></tr>
<tr><td><b>B</b></td><td><code>10</code></td><td>128 to 191</td><td>/16 (255.255.0.0)</td><td>~16,000 networks of 65,534 hosts</td></tr>
<tr><td><b>C</b></td><td><code>110</code></td><td>192 to 223</td><td>/24 (255.255.255.0)</td><td>~2 million networks of 254 hosts</td></tr>
<tr><td><b>D</b></td><td><code>1110</code></td><td>224 to 239</td><td>none</td><td>multicast (sending to a group)</td></tr>
<tr><td><b>E</b></td><td><code>1111</code></td><td>240 to 255</td><td>none</td><td>reserved, experimental</td></tr></table>
<p class="small">First byte 0 is reserved, and 127 is reserved for the loopback: <code>127.0.0.1</code> always means “myself”. That's why class A stops at 126.</p>
<h3>Why classes were abandoned</h3>
<p>The problem is <b>waste</b>. With classes, there were only three possible sizes: 254, 65,534 or 16 million hosts. A company with 300 machines? A class C was too small. So it got a class B… and over 65,000 addresses went unused. At that rate, IPv4 addresses were running out fast, and the Internet's routing tables were exploding.</p>
<p>In 1993, <b>CIDR</b> (Classless Inter-Domain Routing) replaced that system: the mask is now <b>explicit</b>, and it can be any length. The 300-machine company can be given a /23 (510 hosts). That's exactly the /n notation you've been using since the start of this chapter. Subnetting (1985) and VLSM (1987) already existed, but only inside a classful network: CIDR extended that freedom to the whole Internet.</p>
<div class="warn"><b>Don't rely on classes any more</b>: <code>10.1.2.3/24</code> is a perfectly normal network, even though 10 was “class A”. Only the mask counts. When someone says “a class C” today, they almost always mean “a /24”.</div>
<p>One visible leftover of classes: the <b>private</b> address ranges (next chapter) were chosen one per former class: <code>10.0.0.0/8</code> (in A), <code>172.16.0.0/12</code> (in B), <code>192.168.0.0/16</code> (in C).</p>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>Binary: boxes 128, 64, 32, 16, 8, 4, 2, 1; add to read, subtract to write.</li>
<li>Hex: 1 digit = 4 bits, used for MACs and IPv6.</li>
<li>Mask = 1s then 0s; /n = number of 1s; hosts = 2<sup>host bits</sup> − 2.</li>
<li>Network = address AND mask; broadcast = host bits at 1; range in between.</li>
<li>Block size = 256 − interesting mask byte; subnets start at multiples of it.</li>
<li>VLSM: one mask per need, largest to smallest, no overlap.</li>
<li>Classes A/B/C are history: since CIDR, only the mask counts.</li></ul></div>
<div data-quiz></div>` },
  ],
};

LESSONS.fr[0].quiz = [
  { q: 'Combien vaut 11100000 en décimal ?', a: ['192', '224', '240', '112'], ok: 1, why: '128 + 64 + 32 = 224.' },
  { q: 'Comment s\'écrit 200 en binaire ?', a: ['11001000', '11000100', '10101000', '11100000'], ok: 0, why: '200 − 128 = 72 ; 72 − 64 = 8 ; 8 − 8 = 0 → cases 128, 64 et 8 : 11001000.' },
  { q: 'Pourquoi un nombre d\'adresse IPv4 ne dépasse-t-il jamais 255 ?', a: ['C\'est une convention arbitraire', 'Il tient sur 8 bits, soit 256 valeurs (0 à 255)', 'Au-delà, les routeurs saturent', 'À cause du masque'], ok: 1, why: '8 bits donnent 2⁸ = 256 combinaisons, de 0 à 255.' },
];
LESSONS.en[0].quiz = [
  { q: 'What is 11100000 in decimal?', a: ['192', '224', '240', '112'], ok: 1, why: '128 + 64 + 32 = 224.' },
  { q: 'How is 200 written in binary?', a: ['11001000', '11000100', '10101000', '11100000'], ok: 0, why: '200 − 128 = 72; 72 − 64 = 8; 8 − 8 = 0 → boxes 128, 64 and 8: 11001000.' },
  { q: 'Why does a number in an IPv4 address never go above 255?', a: ['It\'s an arbitrary convention', 'It fits in 8 bits, i.e. 256 values (0 to 255)', 'Beyond that, routers overload', 'Because of the mask'], ok: 1, why: '8 bits give 2⁸ = 256 combinations, from 0 to 255.' },
];
LESSONS.fr[3].quiz = [
  { q: 'Quelle est l\'adresse du réseau de 192.168.5.77/27 ?', a: ['192.168.5.0', '192.168.5.64', '192.168.5.72', '192.168.5.96'], ok: 1, why: 'Pas = 256 − 224 = 32 ; 77 est entre 64 et 95 → réseau 192.168.5.64.' },
  { q: 'Quelle est l\'adresse de broadcast de 10.1.1.100/26 ?', a: ['10.1.1.255', '10.1.1.63', '10.1.1.127', '10.1.1.128'], ok: 2, why: 'Pas = 64 ; 100 est entre 64 et 127 → broadcast 10.1.1.127.' },
  { q: '192.168.1.60/26 et 192.168.1.70/26 sont-ils dans le même réseau ?', a: ['Oui', 'Non'], ok: 1, why: 'Pas = 64 : 60 est dans 0-63, 70 dans 64-127. Deux réseaux différents.' },
];
LESSONS.en[3].quiz = [
  { q: 'What is the network address of 192.168.5.77/27?', a: ['192.168.5.0', '192.168.5.64', '192.168.5.72', '192.168.5.96'], ok: 1, why: 'Block size = 256 − 224 = 32; 77 is between 64 and 95 → network 192.168.5.64.' },
  { q: 'What is the broadcast address of 10.1.1.100/26?', a: ['10.1.1.255', '10.1.1.63', '10.1.1.127', '10.1.1.128'], ok: 2, why: 'Block size = 64; 100 is between 64 and 127 → broadcast 10.1.1.127.' },
  { q: 'Are 192.168.1.60/26 and 192.168.1.70/26 on the same network?', a: ['Yes', 'No'], ok: 1, why: 'Block size = 64: 60 is in 0-63, 70 in 64-127. Two different networks.' },
];
LESSONS.fr[6].quiz = [
  { q: 'Quel masque correspond à /21 ?', a: ['255.255.240.0', '255.255.248.0', '255.255.252.0', '255.255.255.248'], ok: 1, why: '21 = 8 + 8 + 5 : le 3e octet a 5 bits à 1, soit 128+64+32+16+8 = 248.' },
  { q: 'Il te faut un sous-réseau pour 60 machines. Quel est le plus petit préfixe qui convient ?', a: ['/25', '/26', '/27', '/28'], ok: 1, why: '/26 laisse 6 bits hôte : 2⁶ − 2 = 62 ≥ 60. Un /27 n\'en offre que 30.' },
  { q: 'Tu découpes 192.168.10.0/24 en /27. Quelle est l\'adresse du 3e sous-réseau ?', a: ['192.168.10.32', '192.168.10.64', '192.168.10.96', '192.168.10.128'], ok: 1, why: 'Pas = 32 : sous-réseaux .0, .32, .64… Le 3e commence à .64.' },
  { q: 'En VLSM, pourquoi trie-t-on les besoins du plus grand au plus petit ?', a: ['Pour aller plus vite', 'Pour que les gros blocs restent alignés et éviter le gaspillage', 'Parce que les routeurs l\'exigent', 'Pour avoir moins de broadcasts'], ok: 1, why: 'Un bloc doit commencer à un multiple de sa taille : placer les gros d\'abord évite de laisser des trous inutilisables.' },
  { q: 'Que veut dire « une classe C » aujourd\'hui, dans la bouche d\'un technicien ?', a: ['Un réseau de mauvaise qualité', 'En pratique, un /24', 'Un réseau public obligatoirement', 'Un réseau multicast'], ok: 1, why: 'Les classes sont abandonnées depuis le CIDR, mais l\'expression est restée pour désigner un /24.' },
];
LESSONS.en[6].quiz = [
  { q: 'Which mask matches /21?', a: ['255.255.240.0', '255.255.248.0', '255.255.252.0', '255.255.255.248'], ok: 1, why: '21 = 8 + 8 + 5: the 3rd byte has 5 bits at 1, i.e. 128+64+32+16+8 = 248.' },
  { q: 'You need a subnet for 60 machines. What is the smallest prefix that fits?', a: ['/25', '/26', '/27', '/28'], ok: 1, why: '/26 leaves 6 host bits: 2⁶ − 2 = 62 ≥ 60. A /27 only offers 30.' },
  { q: 'You split 192.168.10.0/24 into /27s. What is the address of the 3rd subnet?', a: ['192.168.10.32', '192.168.10.64', '192.168.10.96', '192.168.10.128'], ok: 1, why: 'Block size = 32: subnets .0, .32, .64… The 3rd starts at .64.' },
  { q: 'In VLSM, why do you sort the needs from largest to smallest?', a: ['To go faster', 'So the big blocks stay aligned and nothing is wasted', 'Because routers require it', 'To get fewer broadcasts'], ok: 1, why: 'A block must start at a multiple of its size: placing the big ones first avoids leaving unusable gaps.' },
  { q: 'What does “a class C” mean today, when a technician says it?', a: ['A poor-quality network', 'In practice, a /24', 'Necessarily a public network', 'A multicast network'], ok: 1, why: 'Classes were abandoned with CIDR, but the phrase stuck to mean a /24.' },
];

export default {
  id: 'subnets', icon: '🧮', part: 2,
  title: { fr: 'Binaire et sous-réseaux', en: 'Binary and subnets' },
  summary: { fr: 'Binaire, hexadécimal, masque et notation /n, calcul du réseau et du broadcast, découpage en sous-réseaux et VLSM : le gros morceau des examens.', en: 'Binary, hex, masks and /n notation, working out network and broadcast, subnetting and VLSM: the big exam topic.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : ton plan d\'adressage VLSM', en: 'Exercise: your VLSM addressing plan' },
      text: { fr: 'Tu disposes du bloc 192.168.10.0/24. Ventes a besoin de 100 adresses, Compta de 50, Direction de 20. Fais le plan VLSM (du plus grand au plus petit, chaque réseau avec le plus petit masque qui suffit), configure les 3 interfaces du routeur et le PC de chaque réseau (IP, masque, passerelle), puis fais communiquer les PC entre eux (vérifie avec ping, et avec tracert pour voir le passage par le routeur).', en: 'You have the block 192.168.10.0/24. Sales needs 100 addresses, Accounting 50, Management 20. Make the VLSM plan (largest first, each network with the smallest mask that fits), configure the router\'s 3 interfaces and each network\'s PC (IP, mask, gateway), then get the PCs talking to each other (check with ping, and with tracert to see the hop through the router).' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const r = topo.addNode('router', 520, 330); r.name = t('ex.router');
        const nets = en ? ['Sales', 'Accounting', 'Management'] : ['Ventes', 'Compta', 'Direction'];
        [[200, 150], [840, 150], [520, 560]].forEach(([x, y], i) => {
          const sw = topo.addNode('switch', (x + 520) / 2, (y + 330) / 2); sw.name = 'Switch-' + nets[i];
          const p = topo.addNode('pc', x, y); p.name = 'PC-' + nets[i]; p.ifaces[0].ip = ''; p.ifaces[0].mask = '';
          topo.connect(p, sw); topo.connect(sw, r);
        });
        r.ifaces.forEach(i => { i.ip = ''; i.mask = ''; });
      },
    },
    1: {
      title: { fr: 'Exercice : la moitié oubliée', en: 'Exercise: the forgotten half' },
      text: { fr: 'Le réseau 192.168.10.0/24 a été coupé en deux /25 sur le routeur, mais Compta-1 ne joint pas Atelier-1 (ping 192.168.10.140 : « Destination host unreachable. », hôte injoignable). Regarde les masques des deux PC, corrige-les (255.255.255.128), puis reteste. Bonus : explique pourquoi le ping échouait avant, avec le mot « ARP ».', en: 'Network 192.168.10.0/24 was split into two /25s on the router, but Compta-1 can\'t reach Atelier-1 (ping 192.168.10.140: “Destination host unreachable.”). Check both PCs\' masks, fix them (255.255.255.128), then test again. Bonus: explain why the ping failed before, using the word “ARP”.' },
      build: (topo, t) => {
        const sw1 = topo.addNode('switch', 260, 300); sw1.name = 'Switch-Compta';
        const r = topo.addNode('router', 500, 300); r.name = t('ex.router');
        const sw2 = topo.addNode('switch', 740, 300); sw2.name = 'Switch-Atelier';
        const a = topo.addNode('pc', 120, 160); a.name = 'Compta-1'; a.ifaces[0].ip = '192.168.10.10'; a.ifaces[0].mask = '255.255.255.0'; a.gateway = '192.168.10.1';
        const b = topo.addNode('pc', 880, 160); b.name = 'Atelier-1'; b.ifaces[0].ip = '192.168.10.140'; b.ifaces[0].mask = '255.255.255.0'; b.gateway = '192.168.10.129';
        topo.connect(a, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(b, sw2);
        Object.assign(r.ifaces[0], { ip: '192.168.10.1', mask: '255.255.255.128' });
        Object.assign(r.ifaces[1], { ip: '192.168.10.129', mask: '255.255.255.128' });
      },
    },
  },
};
