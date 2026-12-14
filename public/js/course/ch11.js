// Chapitre 11 — Binaire et découpage en sous-réseaux
import { svg, txt, box, cable, dev, zone, C } from './kit.js';

const diagBinary = L => {
  const vals = [128, 64, 32, 16, 8, 4, 2, 1], bits = [1, 1, 0, 0, 0, 0, 0, 0];
  return svg(680, 210, `
  ${txt(20, 40, L.weight, { anchor: 'start', size: 11.5, fill: C.muted, weight: 700 })}
  ${txt(20, 92, L.bit, { anchor: 'start', size: 11.5, fill: C.muted, weight: 700 })}
  ${vals.map((v, i) => { const x = 150 + i * 62, on = bits[i]; return `${txt(x + 25, 40, v, { mono: true, size: 13, weight: 700, fill: on ? C.blue : C.muted })}
    ${box(x, 62, 50, 46, on ? '#dbeafe' : '#f8fafc', on ? C.blue : '#cbd5e1', 8)}${txt(x + 25, 93, on, { mono: true, size: 22, weight: 800, fill: on ? C.blue : '#94a3b8' })}`; }).join('')}
  ${box(150, 132, 490, 56, '#eff6ff', '#93c5fd', 10)}${txt(395, 156, L.sum, { size: 14, weight: 700, fill: C.blue, mono: true })}${txt(395, 177, L.sumNote, { size: 11.5, fill: C.slate })}
`);
};

const diagMaskBits = L => svg(680, 200, `
  ${[['255.255.255.0', '/24', 24], ['255.255.255.128', '/25', 25], ['255.255.255.192', '/26', 26]].map(([m, p, n], r) => {
    const y = 26 + r * 56;
    const cells = Array.from({ length: 32 }, (_, i) => `<rect x="${180 + i * 14 + Math.floor(i / 8) * 8}" y="${y}" width="12" height="26" rx="2" fill="${i < n ? C.blue : '#bbf7d0'}"/>`).join('');
    return `${txt(20, y + 18, m, { anchor: 'start', mono: true, size: 12.5, weight: 700 })}${txt(150, y + 18, p, { mono: true, size: 13, weight: 800, fill: C.blue })}${cells}`;
  }).join('')}
  ${txt(340, 192, L.note, { size: 11.5, fill: C.slate })}
`);

const diagSplit = L => svg(680, 250, `
  ${box(20, 20, 640, 40, '#f1f5f9', '#94a3b8', 8)}${txt(340, 46, L.whole, { mono: true, weight: 700 })}
  ${box(20, 74, 316, 40, '#dbeafe', C.blue, 8)}${txt(178, 100, '192.168.10.0 /25', { mono: true, weight: 700, fill: C.blue })}
  ${box(344, 74, 316, 40, '#dcfce7', C.green, 8)}${txt(502, 100, '192.168.10.128 /25', { mono: true, weight: 700, fill: C.green })}
  ${txt(178, 134, L.r1, { size: 11.5, fill: C.slate })}${txt(502, 134, L.r2, { size: 11.5, fill: C.slate })}
  ${[0, 1, 2, 3].map(i => box(20 + i * 160, 160, 152, 34, ['#eff6ff', '#e0e7ff', '#ecfdf5', '#f0fdf4'][i], ['#60a5fa', '#818cf8', '#34d399', '#4ade80'][i], 7) + txt(96 + i * 160, 182, `.${i * 64} /26`, { mono: true, size: 12, weight: 700 })).join('')}
  ${txt(340, 222, L.q, { size: 11.5, fill: C.slate })}
`);

const diagEx = L => svg(680, 220, `
  ${zone(10, 20, 300, 180, C.blue, L.compta)}${zone(370, 20, 300, 180, C.green, L.atelier)}
  ${cable(110, 120, 340, 120)}${cable(340, 120, 570, 120)}
  ${dev('pc', 110, 100, 'Compta-1', '192.168.10.10', 50)}${dev('router', 340, 120, L.router, '', 56)}${dev('pc', 570, 100, 'Atelier-1', '192.168.10.140', 50)}
  ${txt(250, 190, '.1 /25', { mono: true, size: 11, fill: C.blue, weight: 700 })}${txt(430, 190, '.129 /25', { mono: true, size: 11, fill: C.green, weight: 700 })}
`);

const LESSONS = {
  fr: [
    {
      id: 'binary', title: 'Compter en binaire (juste ce qu\'il faut)', html: () => `
<p>Promis, pas de maths compliquées. Mais pour comprendre vraiment le masque, il faut regarder l'adresse comme la voit l'ordinateur : une suite de <b>0 et de 1</b>. Chacun des 4 nombres d'une adresse IP tient sur <b>8 bits</b> (un « octet »), c'est pour ça qu'il va de 0 à 255.</p>
${diagBinary({ weight: 'valeur', bit: 'bit', sum: '128 + 64 = 192', sumNote: 'On additionne la valeur des cases qui valent 1 : 11000000 = 192' })}
<p>La méthode : chaque case a une valeur (128, 64, 32, 16, 8, 4, 2, 1). Pour lire un octet, on additionne les cases à 1. Pour écrire un nombre, on part de la gauche et on prend la plus grande valeur qui rentre.</p>
<table class="cmp"><tr><th>Décimal</th><th>Binaire</th><th>Comment</th></tr>
<tr><td>255</td><td><code>11111111</code></td><td>toutes les cases : 128+64+32+16+8+4+2+1</td></tr>
<tr><td>192</td><td><code>11000000</code></td><td>128 + 64</td></tr>
<tr><td>128</td><td><code>10000000</code></td><td>la première case seule</td></tr>
<tr><td>10</td><td><code>00001010</code></td><td>8 + 2</td></tr></table>
<div class="keypoint"><b>À retenir</b> : une adresse IP = 32 bits. Tu n'auras presque jamais à convertir de tête autre chose que les valeurs de masque : 128, 192, 224, 240, 248, 252, 254, 255.</div>` },
    {
      id: 'cidr', title: 'Le masque en binaire et la notation /24', html: () => `
<p>Vu en binaire, un masque, c'est toujours <b>une suite de 1, puis une suite de 0</b>. Les 1 marquent la partie « rue » (le réseau), les 0 la partie « numéro » (la machine). Le <b>/24</b> qu'on écrit après une adresse, c'est simplement le nombre de 1.</p>
${diagMaskBits({ note: 'Chaque bit de plus pour le réseau, c\'est deux fois moins de place pour les machines.' })}
<p>Le calcul du nombre d'appareils : avec <i>n</i> bits « machine », on a 2<sup>n</sup> adresses, moins 2 réservées (l'adresse du réseau, tout à 0, et le broadcast, tout à 1). En /24 : 8 bits machine → 256 − 2 = <b>254</b>. En /26 : 6 bits → 64 − 2 = <b>62</b>.</p>
<p>Joue avec le calculateur : change le préfixe et regarde la frontière bleu/vert se déplacer.</p>
<div class="tryit"><b>🧮 Calculateur</b><div data-calc data-ip="192.168.1.130" data-prefix="26"></div></div>
<div class="keypoint"><b>À retenir</b><ul><li>Adresse du réseau = tous les bits machine à 0 ; broadcast = tous à 1. Aucune des deux ne se donne à un appareil.</li>
<li>Deux machines sont dans la même rue si leurs bits <b>bleus</b> sont identiques.</li></ul></div>` },
    {
      id: 'split', title: 'Découper un réseau en sous-réseaux', html: () => `
<p>Imagine une petite entreprise qui a reçu <code>192.168.10.0/24</code> et veut séparer la compta de l'atelier, pour que les deux ne soient pas dans la même rue (sécurité, broadcasts…). Plutôt que de prendre une deuxième plage, on <b>emprunte un bit</b> à la partie machine.</p>
${diagSplit({ whole: '192.168.10.0 /24 — 254 appareils', r1: 'compta : .1 à .126 (126 appareils)', r2: 'atelier : .129 à .254 (126 appareils)', q: 'Avec 2 bits empruntés (/26), on obtient 4 sous-réseaux de 62 appareils.' })}
<p>La recette, toujours la même : 1) combien de sous-réseaux ou d'appareils me faut-il ? 2) combien de bits emprunter ? 3) le « pas » entre deux sous-réseaux, c'est 256 − la valeur du dernier octet du masque (en /25 : 256 − 128 = 128 ; en /26 : 256 − 192 = 64).</p>
<div class="warn"><b>L'erreur classique</b> : découper le réseau sur le routeur mais oublier de changer le masque sur les PC. Un PC resté en /24 croit que toute la plage est dans sa rue, et n'utilise jamais sa passerelle pour joindre l'autre moitié.</div>
${diagEx({ compta: 'Compta 192.168.10.0/25', atelier: 'Atelier 192.168.10.128/25', router: 'Routeur' })}
<div class="tryit"><b>🎯 Exercice</b><p>C'est exactement la panne de ce schéma : à toi de la trouver et de la corriger.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'binary', title: 'Counting in binary (just enough)', html: () => `
<p>No complicated maths, promise. But to really understand the mask, you need to look at the address the way the computer does: a string of <b>0s and 1s</b>. Each of the 4 numbers in an IP address takes <b>8 bits</b> (a “byte”), which is why it goes from 0 to 255.</p>
${diagBinary({ weight: 'value', bit: 'bit', sum: '128 + 64 = 192', sumNote: 'Add up the values of the boxes set to 1: 11000000 = 192' })}
<p>The method: each box has a value (128, 64, 32, 16, 8, 4, 2, 1). To read a byte, add the boxes set to 1. To write a number, start from the left and take the largest value that fits.</p>
<table class="cmp"><tr><th>Decimal</th><th>Binary</th><th>How</th></tr>
<tr><td>255</td><td><code>11111111</code></td><td>every box: 128+64+32+16+8+4+2+1</td></tr>
<tr><td>192</td><td><code>11000000</code></td><td>128 + 64</td></tr>
<tr><td>128</td><td><code>10000000</code></td><td>the first box alone</td></tr>
<tr><td>10</td><td><code>00001010</code></td><td>8 + 2</td></tr></table>
<div class="keypoint"><b>Key point</b>: an IP address = 32 bits. You'll almost never need to convert anything in your head except the mask values: 128, 192, 224, 240, 248, 252, 254, 255.</div>` },
    {
      id: 'cidr', title: 'The mask in binary and the /24 notation', html: () => `
<p>In binary, a mask is always <b>a run of 1s followed by a run of 0s</b>. The 1s mark the “street” part (the network), the 0s the “number” part (the host). The <b>/24</b> written after an address is simply the number of 1s.</p>
${diagMaskBits({ note: 'Each extra bit for the network halves the room left for hosts.' })}
<p>Counting devices: with <i>n</i> host bits you get 2<sup>n</sup> addresses, minus 2 reserved ones (the network address, all 0s, and the broadcast, all 1s). /24: 8 host bits → 256 − 2 = <b>254</b>. /26: 6 bits → 64 − 2 = <b>62</b>.</p>
<p>Play with the calculator: change the prefix and watch the blue/green boundary move.</p>
<div class="tryit"><b>🧮 Calculator</b><div data-calc data-ip="192.168.1.130" data-prefix="26"></div></div>
<div class="keypoint"><b>Key points</b><ul><li>Network address = all host bits at 0; broadcast = all at 1. Neither is given to a device.</li>
<li>Two machines are on the same street if their <b>blue</b> bits are identical.</li></ul></div>` },
    {
      id: 'split', title: 'Splitting a network into subnets', html: () => `
<p>Picture a small company that was given <code>192.168.10.0/24</code> and wants to separate accounting from the workshop, so they're not on the same street (security, broadcasts…). Rather than taking a second range, we <b>borrow a bit</b> from the host part.</p>
${diagSplit({ whole: '192.168.10.0 /24 — 254 devices', r1: 'accounting: .1 to .126 (126 devices)', r2: 'workshop: .129 to .254 (126 devices)', q: 'Borrowing 2 bits (/26) gives 4 subnets of 62 devices.' })}
<p>The recipe is always the same: 1) how many subnets or devices do I need? 2) how many bits must I borrow? 3) the “step” between two subnets is 256 − the last byte of the mask (/25: 256 − 128 = 128; /26: 256 − 192 = 64).</p>
<div class="warn"><b>The classic mistake</b>: splitting the network on the router but forgetting to change the mask on the PCs. A PC left at /24 believes the whole range is on its street, and never uses its gateway to reach the other half.</div>
${diagEx({ compta: 'Accounting 192.168.10.0/25', atelier: 'Workshop 192.168.10.128/25', router: 'Router' })}
<div class="tryit"><b>🎯 Exercise</b><p>That's exactly the fault in this diagram: find it and fix it.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'subnets', icon: '🧮', part: 2,
  title: { fr: 'Binaire et sous-réseaux', en: 'Binary and subnets' },
  summary: { fr: 'Lire une adresse en binaire, comprendre /24 ou /26, et découper un réseau : le gros morceau des examens.', en: 'Read an address in binary, understand /24 or /26, and split a network: the big exam topic.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : la moitié oubliée', en: 'Exercise: the forgotten half' },
      text: { fr: 'Le réseau 192.168.10.0/24 a été coupé en deux /25 sur le routeur, mais Compta-1 ne joint pas Atelier-1 (ping 192.168.10.140). Regarde les masques des deux PC, corrige-les (255.255.255.128), puis reteste. Bonus : explique pourquoi le ping échouait avant, avec le mot « ARP ».', en: 'Network 192.168.10.0/24 was split into two /25s on the router, but Compta-1 can\'t reach Atelier-1 (ping 192.168.10.140). Check both PCs\' masks, fix them (255.255.255.128), then test again. Bonus: explain why the ping failed before, using the word “ARP”.' },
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
