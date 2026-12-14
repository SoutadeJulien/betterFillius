// Chapitre 2 — Ethernet, adresse MAC et switch
import { svg, txt, box, cable, arrow, dev, C } from './kit.js';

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

const LESSONS = {
  fr: [
    {
      id: 'mac', title: 'L\'adresse MAC', html: () => `
<p>On vient de passer un chapitre entier sur l'adresse IP… et voilà qu'il en existe une deuxième. Chaque carte réseau possède aussi une <b>adresse MAC</b> : un identifiant <b>attribué à la fabrication</b>, écrit en 6 paires de caractères hexadécimaux (0-9 et a-f). Pourquoi deux adresses ? Parce qu'elles ne servent pas à la même chose.</p>
${diagMac({ sticker: 'MAC', card: 'Une carte réseau', ipT: 'Adresse IP', ipD1: 'adresse postale de l\'appareil', ipD2: 'elle change si tu déménages (autre réseau)', macT: 'Adresse MAC', macD1: 'identité de la carte réseau', macD2: 'fixée en usine, ne change pas' })}
<div class="analogy"><b>🚗 L'adresse et la plaque</b><br>L'adresse IP, c'est <b>l'adresse où tu habites</b> : elle dépend de l'endroit. L'adresse MAC, c'est <b>la plaque d'immatriculation de ta voiture</b> : elle te suit partout. Pour livrer un colis dans la rue, le livreur a besoin des deux : l'adresse pour savoir où aller, la plaque pour reconnaître le bon véhicule.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>L'IP sert à trouver le chemin entre réseaux (<b>couche 3</b>), la MAC sert à livrer <b>dans le réseau local</b> (<b>couche 2</b>).</li>
<li>Dans le simulateur, tu vois la MAC de chaque appareil dans son panneau de configuration et avec la commande <code>ipconfig</code>.</li></ul></div>
<p class="small">Petite nuance : sur les téléphones récents, la MAC utilisée en Wi‑Fi est souvent tirée au hasard pour chaque réseau, pour qu'on ne puisse pas te suivre de magasin en magasin. L'idée ne change pas : c'est l'identifiant de l'appareil dans le réseau local.</p>` },
    {
      id: 'frame', title: 'La trame Ethernet', html: () => `
<p>Sur un câble, les paquets IP ne voyagent pas « nus » : ils sont glissés dans une <b>trame Ethernet</b>, qui ajoute les adresses MAC de l'émetteur et du destinataire. Ça a l'air d'un détail technique, mais ça explique énormément de choses pour la suite.</p>
${diagFrame({ frame: 'Trame Ethernet (couche 2)', dstMac: 'MAC destination', srcMac: 'MAC source', packet: 'Paquet IP (couche 3)', srcIp: 'IP source', dstIp: 'IP destination', data: 'Données', dataEx: 'un ping, une page web…' })}
<div class="analogy"><b>✉️ Une enveloppe dans une enveloppe</b><br>Le paquet IP, c'est la lettre avec l'adresse finale. La trame, c'est une <b>enveloppe extérieure</b> qui dit seulement « de la maison n°10 à la maison n°20 de cette rue ». À chaque fois que le courrier change de rue (passage par un routeur), on <b>change l'enveloppe extérieure</b>, mais la lettre à l'intérieur reste la même.</div>
<div class="keypoint"><b>Le broadcast</b><br>L'adresse MAC spéciale <code>ff:ff:ff:ff:ff:ff</code> veut dire « <b>à tout le monde dans le réseau local</b> ». C'est un haut-parleur dans la rue : tout le monde entend. Les routeurs, eux, ne laissent jamais passer un broadcast vers une autre rue.</div>` },
    {
      id: 'switch', title: 'Le switch', html: () => `
<p>Le <b>switch</b> relie les appareils d'un même réseau local. Il lit l'adresse MAC de destination de chaque trame et l'envoie uniquement sur le bon port. Mais comment sait-il qui est où ? <b>Il l'apprend tout seul.</b></p>
${diagSwitch({ before: '1re fois : il ne connaît pas B → il envoie partout', after: 'Ensuite : il a appris → seulement vers B' })}
<ol class="steps"><li>Quand une trame arrive, le switch note : « la MAC source se trouve derrière ce port ». C'est sa <b>table MAC</b>.</li>
<li>Si la destination est connue, il envoie la trame <b>sur ce seul port</b>.</li>
<li>Si elle est inconnue (ou si c'est un broadcast), il l'envoie <b>sur tous les ports</b> sauf celui d'arrivée : c'est l'<b>inondation</b>.</li></ol>
<div class="analogy"><b>🛎️ Comme un nouveau gardien d'immeuble</b><br>Un nouveau gardien ne connaît personne. Pour un colis destiné à « M. B », il frappe à toutes les portes. Mais chaque fois que quelqu'un lui confie un colis, il retient dans quel appartement il habite. Au bout de quelques jours, il livre directement à la bonne porte.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Observe un switch remplir sa table MAC en direct.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'mac', title: 'The MAC address', html: () => `
<p>We just spent a whole chapter on the IP address… and now there's a second one. Every network card also has a <b>MAC address</b>: an identifier <b>assigned at the factory</b>, written as 6 pairs of hexadecimal characters (0-9 and a-f). Why two addresses? Because they don't do the same job.</p>
${diagMac({ sticker: 'MAC', card: 'A network card', ipT: 'IP address', ipD1: 'the device\'s postal address', ipD2: 'it changes if you move (other network)', macT: 'MAC address', macD1: 'identity of the network card', macD2: 'set at the factory, never changes' })}
<div class="analogy"><b>🚗 The address and the plate</b><br>The IP address is <b>where you live</b>: it depends on the place. The MAC address is <b>your car's licence plate</b>: it follows you everywhere. To deliver a parcel on the street, the courier needs both: the address to know where to go, the plate to recognise the right vehicle.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The IP finds the way between networks (<b>layer 3</b>); the MAC delivers <b>inside the local network</b> (<b>layer 2</b>).</li>
<li>In the simulator, you can see each device's MAC in its settings panel and with the <code>ipconfig</code> command.</li></ul></div>
<p class="small">A small nuance: recent phones often use a random Wi‑Fi MAC for each network, so you can't be tracked from shop to shop. The idea stays the same: it identifies the device on the local network.</p>` },
    {
      id: 'frame', title: 'The Ethernet frame', html: () => `
<p>On a cable, IP packets do not travel “naked”: they are slipped into an <b>Ethernet frame</b>, which adds the sender's and recipient's MAC addresses. It looks like a technical detail, but it explains a lot of what comes next.</p>
${diagFrame({ frame: 'Ethernet frame (layer 2)', dstMac: 'Destination MAC', srcMac: 'Source MAC', packet: 'IP packet (layer 3)', srcIp: 'Source IP', dstIp: 'Destination IP', data: 'Data', dataEx: 'a ping, a web page…' })}
<div class="analogy"><b>✉️ An envelope inside an envelope</b><br>The IP packet is the letter with the final address. The frame is an <b>outer envelope</b> that only says “from house no. 10 to house no. 20 on this street”. Each time the mail changes street (through a router), the <b>outer envelope is replaced</b>, but the letter inside stays the same.</div>
<div class="keypoint"><b>Broadcast</b><br>The special MAC address <code>ff:ff:ff:ff:ff:ff</code> means “<b>to everyone on the local network</b>”. It is a loudspeaker in the street: everybody hears it. Routers never let a broadcast through to another street.</div>` },
    {
      id: 'switch', title: 'The switch', html: () => `
<p>The <b>switch</b> connects devices of the same local network. It reads the destination MAC address of each frame and sends it only out of the right port. But how does it know who is where? <b>It learns by itself.</b></p>
${diagSwitch({ before: 'First time: B unknown → sends everywhere', after: 'Then: it has learned → only to B' })}
<ol class="steps"><li>When a frame arrives, the switch notes: “this source MAC is behind this port”. That is its <b>MAC table</b>.</li>
<li>If the destination is known, it sends the frame <b>out of that port only</b>.</li>
<li>If it is unknown (or a broadcast), it sends it <b>out of every port</b> except the incoming one: this is <b>flooding</b>.</li></ol>
<div class="analogy"><b>🛎️ Like a new building concierge</b><br>A new concierge knows nobody. For a parcel addressed to “Mr B”, he knocks on every door. But each time someone hands him a parcel, he remembers which flat they live in. After a few days, he delivers straight to the right door.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Watch a switch fill its MAC table live.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'ethernet', icon: '🔌',
  title: { fr: 'Ethernet, adresse MAC et switch', en: 'Ethernet, MAC address and switch' },
  summary: { fr: 'Comment les appareils d\'un même réseau local se reconnaissent et comment le switch apprend qui est où.', en: 'How devices on the same local network recognise each other, and how the switch learns who is where.' },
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
