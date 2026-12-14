// Chapitre 15 — La couche physique : câbles, fibre et Wi‑Fi
import { svg, txt, box, dev, C } from './kit.js';

const diagMedia = L => svg(680, 230, `
  ${[[L.cu, L.cuD, L.cuR, '#f97316', '⚡'], [L.fo, L.foD, L.foR, '#0ea5e9', '💡'], [L.wifi, L.wifiD, L.wifiR, '#8b5cf6', '📶']].map(([n, d, r, col, ico], i) => {
    const x = 20 + i * 220;
    return `${box(x, 20, 200, 190, col + '12', col, 14)}${txt(x + 100, 62, ico, { size: 28 })}${txt(x + 100, 96, n, { weight: 800, fill: col, size: 14 })}
      ${txt(x + 100, 122, d, { size: 11.5, fill: C.slate })}${txt(x + 100, 160, r, { size: 11.5, weight: 700, fill: C.slate })}`;
  }).join('')}
`);

const diagWifi = L => svg(680, 240, `
  <circle cx="340" cy="110" r="95" fill="#8b5cf611" stroke="#8b5cf6" stroke-dasharray="6 5"/><circle cx="340" cy="110" r="60" fill="#8b5cf611" stroke="#8b5cf6" stroke-dasharray="6 5"/>
  ${dev('router', 340, 110, L.ap, '', 54)}${dev('laptop', 150, 70, '', '', 46)}${dev('pc', 540, 70, '', '', 46)}${txt(560, 190, '📱', { size: 26 })}
  ${box(20, 190, 280, 40, '#f5f3ff', '#c4b5fd', 8)}${txt(160, 215, L.ssid, { size: 11.5, weight: 700, fill: '#5b21b6' })}
  ${txt(150, 118, L.same, { size: 11, fill: C.muted })}
`);

const quizFr = [
  { q: 'Tu veux relier deux bâtiments à 2 km. Quel support ?', a: ['Câble cuivre', 'Fibre optique', 'Wi‑Fi'], ok: 1, why: 'Le cuivre est limité à environ 100 m, le Wi‑Fi à quelques dizaines de mètres. La fibre va jusqu\'à plusieurs dizaines de kilomètres.' },
  { q: 'Pourquoi le Wi‑Fi est-il souvent plus lent qu\'un câble, même avec une « bonne » box ?', a: ['Parce que les appareils partagent le même canal radio et se gênent', 'Parce que le Wi‑Fi n\'utilise pas d\'adresses IP', 'Parce que les ondes sont plus lentes que l\'électricité'], ok: 0, why: 'Tous les appareils d\'un même canal parlent à tour de rôle, les murs affaiblissent le signal, et les voisins utilisent parfois le même canal.' },
  { q: 'Pour ton réseau, un point d\'accès Wi‑Fi joue le rôle…', a: ['d\'un routeur', 'd\'un switch sans fil', 'd\'un serveur DNS'], ok: 1, why: 'Il relie les appareils sans fil au même réseau local, comme un switch. Dans une box, il est simplement intégré à côté du routeur.' },
];
const quizEn = [
  { q: 'You want to connect two buildings 2 km apart. Which medium?', a: ['Copper cable', 'Optical fibre', 'Wi‑Fi'], ok: 1, why: 'Copper is limited to about 100 m, Wi‑Fi to a few dozen metres. Fibre reaches tens of kilometres.' },
  { q: 'Why is Wi‑Fi often slower than a cable, even with a “good” box?', a: ['Because devices share the same radio channel and get in each other\'s way', 'Because Wi‑Fi doesn\'t use IP addresses', 'Because radio waves are slower than electricity'], ok: 0, why: 'All devices on a channel take turns, walls weaken the signal, and neighbours sometimes use the same channel.' },
  { q: 'For your network, a Wi‑Fi access point acts as…', a: ['a router', 'a wireless switch', 'a DNS server'], ok: 1, why: 'It connects wireless devices to the same local network, like a switch. In a box, it\'s simply built in next to the router.' },
];

const LESSONS = {
  fr: [
    {
      id: 'cables', title: 'Des bits sur des fils', html: () => `
<p>Tout en bas de la pile, il y a la question la plus concrète : comment un 0 ou un 1 traverse-t-il physiquement la pièce ? C'est la <b>couche 1</b>, la couche physique. Le simulateur la résume à « un câble », mais dans la réalité il y a trois grandes familles.</p>
${diagMedia({ cu: 'Cuivre (RJ45)', cuD: 'impulsions électriques', cuR: 'jusqu\'à ~100 m', fo: 'Fibre optique', foD: 'impulsions de lumière', foR: 'jusqu\'à des dizaines de km', wifi: 'Wi‑Fi', wifiD: 'ondes radio', wifiR: 'quelques dizaines de m' })}
<p>Ce qui les distingue : la <b>distance</b>, le <b>débit</b> (combien de bits par seconde : 1 Gbit/s est courant aujourd'hui sur un câble) et la sensibilité aux perturbations. Le câble cuivre est le standard dans les bureaux, la fibre relie les bâtiments et arrive jusque chez toi, le Wi‑Fi apporte la mobilité.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Le câble jaune ou gris entre la box et ton ordinateur, c'est du cuivre à paires torsadées avec une prise RJ45. Si tu as « la fibre », c'est une vraie fibre de verre qui arrive dans un boîtier au mur, puis dans la box.</div>` },
    {
      id: 'wifi', title: 'Le Wi‑Fi', html: () => `
<p>Le Wi‑Fi, c'est un réseau local comme les autres, sauf que le câble est remplacé par des ondes radio. Le <b>point d'accès</b> joue le rôle d'un switch sans fil : il relie les appareils au même réseau, avec les mêmes adresses IP, le même ARP, le même DHCP.</p>
${diagWifi({ ap: 'Point d\'accès', ssid: 'SSID = le nom du réseau, ex. « Maison-5G »', same: 'même réseau local' })}
<ul><li><b>Le SSID</b> : le nom du réseau que tu vois dans la liste.</li>
<li><b>Les bandes</b> : 2,4 GHz porte plus loin et traverse mieux les murs ; 5 GHz (et 6 GHz) est plus rapide mais porte moins loin. C'est pour ça que ta box affiche parfois deux réseaux.</li>
<li><b>La sécurité</b> : sans câble, n'importe qui à portée peut capter les ondes. On chiffre donc la liaison avec <b>WPA2</b> ou <b>WPA3</b>, protégés par le mot de passe du Wi‑Fi.</li>
<li><b>Le partage</b> : sur un même canal, les appareils parlent à tour de rôle. Plus il y a d'appareils (et de voisins sur le même canal), plus chacun attend.</li></ul>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'cables', title: 'Bits on wires', html: () => `
<p>At the very bottom of the stack sits the most concrete question: how does a 0 or a 1 physically cross the room? That's <b>layer 1</b>, the physical layer. The simulator sums it up as “a cable”, but in reality there are three big families.</p>
${diagMedia({ cu: 'Copper (RJ45)', cuD: 'electrical pulses', cuR: 'up to ~100 m', fo: 'Optical fibre', foD: 'pulses of light', foR: 'up to tens of km', wifi: 'Wi‑Fi', wifiD: 'radio waves', wifiR: 'a few dozen m' })}
<p>What sets them apart: <b>distance</b>, <b>speed</b> (bits per second: 1 Gbit/s is common on a cable today) and sensitivity to interference. Copper is the office standard, fibre links buildings and reaches your home, Wi‑Fi brings mobility.</p>
<div class="reallife"><b>🏡 At home</b><br>The yellow or grey cable between the box and your computer is twisted-pair copper with an RJ45 plug. If you have “fibre”, it's a real glass fibre that comes into a wall box, then into your router.</div>` },
    {
      id: 'wifi', title: 'Wi‑Fi', html: () => `
<p>Wi‑Fi is a local network like any other, except the cable is replaced by radio waves. The <b>access point</b> acts as a wireless switch: it connects devices to the same network, with the same IP addresses, the same ARP, the same DHCP.</p>
${diagWifi({ ap: 'Access point', ssid: 'SSID = the network name, e.g. “Home-5G”', same: 'same local network' })}
<ul><li><b>The SSID</b>: the network name you see in the list.</li>
<li><b>Bands</b>: 2.4 GHz reaches further and goes through walls better; 5 GHz (and 6 GHz) is faster but shorter-range. That's why your box sometimes shows two networks.</li>
<li><b>Security</b>: without a cable, anyone in range can pick up the waves. So the link is encrypted with <b>WPA2</b> or <b>WPA3</b>, protected by the Wi‑Fi password.</li>
<li><b>Sharing</b>: on a given channel, devices take turns. The more devices (and neighbours on the same channel), the longer each one waits.</li></ul>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'physical', icon: '📶', part: 2,
  title: { fr: 'Câbles, fibre et Wi‑Fi', en: 'Cables, fibre and Wi‑Fi' },
  summary: { fr: 'La couche la plus concrète : comment les bits voyagent vraiment, et ce qui change avec le sans-fil.', en: 'The most concrete layer: how bits really travel, and what changes with wireless.' },
  lessons: LESSONS,
};
