// Chapitre 16 — Les VLAN
import { svg, txt, box, cable, dev, C } from './kit.js';

const diagVlan = L => svg(680, 260, `
  ${cable(340, 130, 120, 60)}${cable(340, 130, 120, 200)}${cable(340, 130, 560, 60)}${cable(340, 130, 560, 200)}
  ${dev('switch', 340, 130, L.sw, '', 64)}
  ${dev('pc', 120, 60, L.c1, '', 44)}${dev('pc', 120, 200, L.c2, '', 44)}${dev('pc', 560, 60, L.g1, '', 44)}${dev('laptop', 560, 200, L.g2, '', 44)}
  ${box(30, 228, 200, 26, '#dbeafe', C.blue, 6)}${txt(130, 246, 'VLAN 10 · ' + L.compta, { size: 11.5, weight: 700, fill: C.blue })}
  ${box(450, 228, 200, 26, '#ffedd5', C.orange, 6)}${txt(550, 246, 'VLAN 20 · ' + L.guests, { size: 11.5, weight: 700, fill: C.orange })}
  <circle cx="300" cy="112" r="6" fill="${C.blue}"/><circle cx="300" cy="150" r="6" fill="${C.blue}"/><circle cx="380" cy="112" r="6" fill="${C.orange}"/><circle cx="380" cy="150" r="6" fill="${C.orange}"/>
  ${txt(340, 20, L.one, { size: 11.5, fill: C.slate })}
`);

const diagTrunk = L => svg(680, 220, `
  ${cable(150, 110, 530, 110)}
  ${dev('switch', 150, 110, L.sw1, '', 60)}${dev('switch', 530, 110, L.sw2, '', 60)}
  ${box(250, 70, 76, 30, '#dbeafe', C.blue, 6)}${txt(288, 90, 'tag 10', { mono: true, size: 11, weight: 700, fill: C.blue })}
  ${box(354, 70, 76, 30, '#ffedd5', C.orange, 6)}${txt(392, 90, 'tag 20', { mono: true, size: 11, weight: 700, fill: C.orange })}
  ${txt(340, 150, L.trunk, { size: 12, weight: 700 })}${txt(340, 172, L.trunkD, { size: 11.5, fill: C.slate })}
  ${txt(340, 204, L.router, { size: 11.5, fill: C.muted, italic: true })}
`);

const quizFr = [
  { q: 'Deux PC sont branchés sur le même switch, mais dans des VLAN différents. Peuvent-ils se pinger directement ?', a: ['Oui, ils sont sur le même switch', 'Non, il faut passer par un routeur'], ok: 1, why: 'Chaque VLAN est un réseau local séparé (et en général un sous-réseau IP différent). Pour aller de l\'un à l\'autre, il faut router.' },
  { q: 'À quoi sert un lien « trunk » ?', a: ['À transporter plusieurs VLAN sur un seul câble entre deux switchs', 'À accélérer Internet', 'À relier un PC à deux VLAN à la fois'], ok: 0, why: 'Chaque trame y porte une étiquette (802.1Q) qui dit à quel VLAN elle appartient.' },
  { q: 'Un broadcast envoyé dans le VLAN 20…', a: ['est reçu par tous les ports du switch', 'n\'est reçu que par les ports du VLAN 20'], ok: 1, why: 'C\'est un des grands intérêts des VLAN : limiter la portée des broadcasts (ARP, DHCP…) et isoler les groupes.' },
];
const quizEn = [
  { q: 'Two PCs are on the same switch but in different VLANs. Can they ping each other directly?', a: ['Yes, they\'re on the same switch', 'No, traffic must go through a router'], ok: 1, why: 'Each VLAN is a separate local network (usually a different IP subnet). Going from one to the other requires routing.' },
  { q: 'What is a “trunk” link for?', a: ['Carrying several VLANs over a single cable between two switches', 'Speeding up the Internet', 'Connecting a PC to two VLANs at once'], ok: 0, why: 'Each frame carries a tag (802.1Q) saying which VLAN it belongs to.' },
  { q: 'A broadcast sent in VLAN 20…', a: ['reaches every port of the switch', 'only reaches the VLAN 20 ports'], ok: 1, why: 'That\'s a big benefit of VLANs: limiting broadcasts (ARP, DHCP…) and isolating groups.' },
];

const LESSONS = {
  fr: [
    {
      id: 'vlan', title: 'Plusieurs réseaux sur un même switch', html: () => `
<p>Dans une entreprise, on ne veut pas que le Wi‑Fi des visiteurs soit dans la même rue que les ordinateurs de la comptabilité. La solution évidente : un switch par groupe. Mais si les deux groupes sont dans le même couloir, on va acheter et câbler des switchs en double ? Non : on crée des <b>VLAN</b> (réseaux locaux virtuels).</p>
${diagVlan({ sw: 'Switch', c1: 'Compta-1', c2: 'Compta-2', g1: 'Visiteur-1', g2: 'Visiteur-2', compta: 'Compta', guests: 'Visiteurs', one: 'Un seul switch physique, deux réseaux qui s\'ignorent complètement' })}
<p>On configure le switch en disant « les ports 1 à 12 sont dans le VLAN 10, les ports 13 à 24 dans le VLAN 20 ». À partir de là, il se comporte comme <b>deux switchs séparés</b> : une trame du VLAN 10 ne sort jamais par un port du VLAN 20, broadcasts compris.</p>
<div class="analogy"><b>🏢 Comme des cloisons amovibles</b><br>Un grand open space qu'on divise en bureaux avec des cloisons : même bâtiment, même électricité, mais on ne s'entend plus d'un bureau à l'autre. Et on peut déplacer les cloisons sans refaire les murs.</div>` },
    {
      id: 'trunk', title: 'Trunk et routage entre VLAN', html: () => `
<p>Deux questions arrivent vite : comment étendre un VLAN sur plusieurs switchs, et comment faire communiquer deux VLAN quand on le veut ?</p>
${diagTrunk({ sw1: 'Switch étage 1', sw2: 'Switch étage 2', trunk: 'Lien « trunk » (802.1Q)', trunkD: 'un seul câble, chaque trame porte une étiquette avec son numéro de VLAN', router: 'Pour passer d\'un VLAN à l\'autre : un routeur (ou un switch « niveau 3 »), comme entre deux rues.' })}
<ul><li>Entre deux switchs, on utilise un port <b>trunk</b> : les trames y circulent avec une petite <b>étiquette</b> (norme 802.1Q) qui indique leur VLAN. Le switch d'en face sait ainsi dans quel VLAN les remettre.</li>
<li>Chaque VLAN a en général son propre <b>sous-réseau IP</b> (ex. VLAN 10 = 192.168.10.0/24, VLAN 20 = 192.168.20.0/24). Pour aller de l'un à l'autre, il faut donc un <b>routeur</b>, exactement comme au chapitre 1. C'est le « routage inter-VLAN ».</li>
<li>Et puisque le trafic passe par un routeur, on peut y mettre un <b>pare-feu</b> : les visiteurs vont sur Internet, mais jamais vers la compta.</li></ul>
<div class="reallife"><b>🏡 Tu l'as peut-être déjà</b><br>Le « réseau invité » que proposent beaucoup de box, c'est exactement ça : un réseau séparé du tien, qui a accès à Internet mais pas à tes appareils.</div>
<p class="small">Le simulateur ne gère pas les VLAN : tu peux reproduire l'idée avec deux switchs séparés et un routeur.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'vlan', title: 'Several networks on one switch', html: () => `
<p>In a company, you don't want the visitors' Wi‑Fi on the same street as the accounting computers. The obvious fix: one switch per group. But if both groups share the same corridor, do we buy and cable duplicate switches? No: we create <b>VLANs</b> (virtual local networks).</p>
${diagVlan({ sw: 'Switch', c1: 'Acct-1', c2: 'Acct-2', g1: 'Guest-1', g2: 'Guest-2', compta: 'Accounting', guests: 'Guests', one: 'One physical switch, two networks completely unaware of each other' })}
<p>The switch is configured with “ports 1 to 12 are in VLAN 10, ports 13 to 24 in VLAN 20”. From then on it behaves like <b>two separate switches</b>: a VLAN 10 frame never leaves through a VLAN 20 port, broadcasts included.</p>
<div class="analogy"><b>🏢 Like movable partitions</b><br>A big open-plan office split into rooms with partitions: same building, same power, but you no longer hear one room from the next. And the partitions can be moved without rebuilding walls.</div>` },
    {
      id: 'trunk', title: 'Trunks and routing between VLANs', html: () => `
<p>Two questions come up quickly: how do you stretch a VLAN across several switches, and how do you let two VLANs talk when you want them to?</p>
${diagTrunk({ sw1: 'Floor 1 switch', sw2: 'Floor 2 switch', trunk: '“Trunk” link (802.1Q)', trunkD: 'a single cable, each frame carries a tag with its VLAN number', router: 'To go from one VLAN to another: a router (or a “layer 3” switch), as between two streets.' })}
<ul><li>Between two switches, you use a <b>trunk</b> port: frames travel with a small <b>tag</b> (802.1Q standard) giving their VLAN. The switch on the other end knows which VLAN to put them back in.</li>
<li>Each VLAN usually has its own <b>IP subnet</b> (e.g. VLAN 10 = 192.168.10.0/24, VLAN 20 = 192.168.20.0/24). Going from one to the other therefore needs a <b>router</b>, exactly as in chapter 1. That's “inter-VLAN routing”.</li>
<li>And since traffic goes through a router, you can put a <b>firewall</b> there: guests reach the Internet, but never accounting.</li></ul>
<div class="reallife"><b>🏡 You may already have one</b><br>The “guest network” many boxes offer is exactly this: a network separate from yours, with Internet access but no access to your devices.</div>
<p class="small">The simulator doesn't support VLANs: you can reproduce the idea with two separate switches and a router.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'vlan', icon: '🧩', part: 2,
  title: { fr: 'Les VLAN', en: 'VLANs' },
  summary: { fr: 'Découper un même switch en plusieurs réseaux séparés, et les faire communiquer quand on le décide.', en: 'Splitting one switch into several separate networks, and letting them talk only when you decide.' },
  lessons: LESSONS,
};
