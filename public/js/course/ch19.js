// Chapitre 19 — IPv6
import { svg, txt, box, C } from './kit.js';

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

const quizFr = [
  { q: 'Comment abréger 2001:0db8:0000:0000:0000:0000:0000:0001 ?', a: ['2001:db8::1', '2001:db8:1', '2001::db8::1'], ok: 0, why: 'On enlève les zéros en tête de chaque groupe, puis on remplace la plus longue suite de groupes nuls par « :: ». On n\'a le droit de mettre « :: » qu\'une seule fois.' },
  { q: 'Pourquoi IPv6 rend-il le NAT inutile en principe ?', a: ['Parce qu\'il y a assez d\'adresses pour donner une adresse publique à chaque appareil', 'Parce qu\'IPv6 n\'utilise pas de routeurs', 'Parce qu\'IPv6 est chiffré'], ok: 0, why: 'Avec 2¹²⁸ adresses, plus besoin de partager une adresse publique. Le pare-feu, lui, reste indispensable.' },
  { q: 'En IPv6, qui remplace ARP pour trouver l\'adresse MAC d\'un voisin ?', a: ['DHCP', 'NDP (Neighbor Discovery)', 'DNS'], ok: 1, why: 'NDP joue le même rôle qu\'ARP, mais avec des messages ICMPv6 envoyés en multicast plutôt qu\'en broadcast.' },
];
const quizEn = [
  { q: 'How do you shorten 2001:0db8:0000:0000:0000:0000:0000:0001?', a: ['2001:db8::1', '2001:db8:1', '2001::db8::1'], ok: 0, why: 'Drop leading zeros in each group, then replace the longest run of zero groups with “::”. You may use “::” only once.' },
  { q: 'Why does IPv6 make NAT unnecessary in principle?', a: ['Because there are enough addresses to give every device a public one', 'Because IPv6 doesn\'t use routers', 'Because IPv6 is encrypted'], ok: 0, why: 'With 2¹²⁸ addresses there\'s no need to share a public address. A firewall, though, remains essential.' },
  { q: 'In IPv6, what replaces ARP for finding a neighbour\'s MAC address?', a: ['DHCP', 'NDP (Neighbor Discovery)', 'DNS'], ok: 1, why: 'NDP does the same job as ARP, using ICMPv6 messages sent by multicast rather than broadcast.' },
];

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi IPv6, et à quoi ça ressemble', html: () => `
<p>IPv4 offre environ 4 milliards d'adresses. Ça semblait énorme dans les années 80. Aujourd'hui, entre les téléphones, les ordinateurs, les télés et les objets connectés, il n'en reste plus : on a tenu grâce au NAT (chapitre 12). <b>IPv6</b> règle le problème une bonne fois pour toutes : ses adresses font <b>128 bits</b> au lieu de 32, soit plus de 340 milliards de milliards de milliards de milliards d'adresses.</p>
${diagAddr({ groups: '8 groupes de 4 chiffres hexadécimaux, séparés par « : »', rule1: '① on supprime les zéros en tête de chaque groupe', rule2: '② on remplace UNE suite de groupes nuls par « :: »' })}
<p>Ça a l'air effrayant, mais tu ne les tapes presque jamais : le DNS et la configuration automatique s'en chargent.</p>
<div class="reallife"><b>🏡 Tu l'utilises peut-être déjà</b><br>La plupart des box et des réseaux mobiles fonctionnent en IPv6 en plus d'IPv4. Dans les réglages Wi‑Fi de ton téléphone, tu trouveras peut-être une adresse qui commence par <code>2a01:</code> ou <code>fe80:</code>.</div>` },
    {
      id: 'diff', title: 'Ce qui change vraiment', html: () => `
<p>La logique reste celle que tu connais : une partie réseau, une partie machine, des routeurs, des passerelles. Mais plusieurs habitudes changent.</p>
${diagSplit({ net: '64 premiers bits : le réseau', host: '64 derniers bits : l\'appareil', netD: 'donné par le fournisseur ou le routeur', hostD: 'souvent choisi par l\'appareil lui-même', note: 'On écrit le préfixe comme en IPv4 : 2001:db8:1:2::/64' })}
<ul><li><b>Configuration automatique (SLAAC)</b> : le routeur annonce le préfixe du réseau, et chaque appareil fabrique tout seul la partie machine de son adresse. Le DHCP devient optionnel.</li>
<li><b>Plus de NAT nécessaire</b> : chaque appareil peut avoir une adresse publique. La protection repose donc sur le <b>pare-feu</b>, plus que jamais.</li>
<li><b>Plus de broadcast</b> : on utilise le <b>multicast</b> (envoyer à un groupe précis), et ARP est remplacé par <b>NDP</b>.</li>
<li><b>Plusieurs adresses par appareil</b> : une adresse « lien local » en <code>fe80::</code>, utilisable seulement dans la rue, et une ou plusieurs adresses globales.</li>
<li><b>Les deux cohabitent</b> : la plupart des réseaux font tourner IPv4 et IPv6 en même temps (« double pile »).</li></ul>
<p class="small">Le simulateur ne gère que l'IPv4.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'Why IPv6, and what it looks like', html: () => `
<p>IPv4 offers about 4 billion addresses. That seemed huge in the 1980s. Today, between phones, computers, TVs and connected devices, there are none left: NAT kept us going (chapter 12). <b>IPv6</b> fixes this for good: its addresses are <b>128 bits</b> instead of 32, more than 340 undecillion addresses.</p>
${diagAddr({ groups: '8 groups of 4 hexadecimal digits, separated by “:”', rule1: '① drop leading zeros in each group', rule2: '② replace ONE run of zero groups with “::”' })}
<p>It looks scary, but you almost never type them: DNS and automatic configuration take care of it.</p>
<div class="reallife"><b>🏡 You may already be using it</b><br>Most home routers and mobile networks run IPv6 alongside IPv4. In your phone's Wi‑Fi settings you may find an address starting with <code>2a01:</code> or <code>fe80:</code>.</div>` },
    {
      id: 'diff', title: 'What really changes', html: () => `
<p>The logic is the one you know: a network part, a host part, routers, gateways. But several habits change.</p>
${diagSplit({ net: 'First 64 bits: the network', host: 'Last 64 bits: the device', netD: 'given by the provider or the router', hostD: 'often chosen by the device itself', note: 'The prefix is written as in IPv4: 2001:db8:1:2::/64' })}
<ul><li><b>Automatic configuration (SLAAC)</b>: the router announces the network prefix and each device builds the host part of its address by itself. DHCP becomes optional.</li>
<li><b>No NAT needed</b>: each device can have a public address. Protection therefore relies on the <b>firewall</b>, more than ever.</li>
<li><b>No more broadcast</b>: <b>multicast</b> (sending to a specific group) is used, and ARP is replaced by <b>NDP</b>.</li>
<li><b>Several addresses per device</b>: a “link-local” address in <code>fe80::</code>, usable only on the street, and one or more global addresses.</li>
<li><b>Both coexist</b>: most networks run IPv4 and IPv6 at the same time (“dual stack”).</li></ul>
<p class="small">The simulator only supports IPv4.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'ipv6', icon: '🔢', part: 2,
  title: { fr: 'IPv6', en: 'IPv6' },
  summary: { fr: 'La nouvelle génération d\'adresses : pourquoi elle existe, comment la lire, et ce qu\'elle change.', en: 'The new generation of addresses: why it exists, how to read it, and what it changes.' },
  lessons: LESSONS,
};
