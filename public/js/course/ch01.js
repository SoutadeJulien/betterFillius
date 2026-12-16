// Chapitre 1 — Les bases : réseau, adresse IP, masque, passerelle
import { img, svg, txt, box, cable, arrow, dev, zone, envelope, step, C } from './kit.js';

function diagNetwork(L) {
  return `<svg viewBox="0 0 640 190" class="diag">
  <line x1="100" y1="80" x2="320" y2="80" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
  <line x1="320" y1="80" x2="540" y2="80" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
  ${img('pc', 60, 40, 80)}${img('switch', 280, 40, 80)}${img('pc', 500, 40, 80)}
  ${envelope(210, 80)}
  ${txt(210, 58, L.packet, { size: 12, weight: 600, fill: '#2563eb' })}
  ${txt(100, 145, 'Alice', { weight: 700 })}${txt(100, 163, '192.168.1.10', { mono: true, size: 11, fill: '#475569' })}
  ${txt(320, 145, 'Switch', { weight: 700 })}${txt(320, 163, L.switchRole, { size: 11, fill: '#475569' })}
  ${txt(540, 145, 'Bob', { weight: 700 })}${txt(540, 163, '192.168.1.20', { mono: true, size: 11, fill: '#475569' })}
  ${txt(210, 110, L.cable, { size: 11, fill: '#64748b' })}
</svg>`;
}

function diagIp(L) {
  const box = (x, v, col) => `<rect x="${x}" y="18" width="96" height="52" rx="10" fill="${col}22" stroke="${col}" stroke-width="2"/>${txt(x + 48, 53, v, { size: 26, weight: 700, mono: true, fill: col })}`;
  const house = (x, n) => `<g transform="translate(${x} 92)">
    <path d="M0 40 L40 8 L80 40 Z" fill="#f97316"/><rect x="8" y="40" width="64" height="44" fill="#fff7ed" stroke="#fdba74" stroke-width="2"/>
    <rect x="30" y="58" width="20" height="26" fill="#9a3412"/><rect x="26" y="44" width="28" height="13" rx="3" fill="#16a34a"/>${txt(40, 54.5, n, { size: 11, weight: 700, fill: '#fff', mono: true })}</g>`;
  return `<svg viewBox="0 0 640 250" class="diag">
  ${box(70, '192', '#2563eb')}${txt(174, 58, '.', { size: 28, weight: 700 })}${box(180, '168', '#2563eb')}${txt(284, 58, '.', { size: 28, weight: 700 })}
  ${box(290, '1', '#2563eb')}${txt(394, 58, '.', { size: 28, weight: 700 })}${box(400, '10', '#16a34a')}
  <path d="M74 80 v8 h312 v-8" fill="none" stroke="#2563eb" stroke-width="2"/>${txt(230, 104, L.netPart, { weight: 700, fill: '#2563eb' })}
  <path d="M404 80 v8 h88 v-8" fill="none" stroke="#16a34a" stroke-width="2"/>${txt(448, 104, L.hostPart, { weight: 700, fill: '#16a34a' })}
  ${house(70, '10')}${house(250, '11')}${house(430, '20')}
  <rect x="30" y="178" width="580" height="30" rx="6" fill="#64748b"/>
  <path d="M40 193 H600" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/>
  ${txt(320, 232, L.street, { weight: 700, size: 13, fill: '#334155' })}
</svg>`;
}

function diagMask(L) {
  const cols = [180, 290, 400, 510];
  const ip = ['192', '168', '1', '10'], mask = ['255', '255', '255', '0'];
  let cells = '';
  cols.forEach((x, i) => {
    const net = i < 3, col = net ? '#2563eb' : '#16a34a';
    cells += `<rect x="${x - 48}" y="20" width="96" height="40" rx="8" fill="#fff" stroke="#cbd5e1"/>${txt(x, 47, ip[i], { size: 20, weight: 700, mono: true })}`;
    cells += `<rect x="${x - 48}" y="72" width="96" height="40" rx="8" fill="${col}18" stroke="${col}"/>${txt(x, 99, mask[i], { size: 20, weight: 700, mono: true, fill: col })}`;
  });
  return `<svg viewBox="0 0 640 210" class="diag">
  ${txt(115, 46, L.ip, { anchor: 'end', weight: 600, fill: '#475569' })}${txt(115, 98, L.mask, { anchor: 'end', weight: 600, fill: '#475569' })}
  ${cells}
  <rect x="132" y="128" width="316" height="34" rx="8" fill="#2563eb"/>${txt(290, 150, L.fixed, { weight: 700, fill: '#fff' })}
  <rect x="462" y="128" width="96" height="34" rx="8" fill="#16a34a"/>${txt(510, 150, L.free, { weight: 700, fill: '#fff' })}
  ${txt(290, 190, L.street, { size: 12, fill: '#2563eb' })}${txt(510, 190, L.number, { size: 12, fill: '#16a34a' })}
</svg>`;
}

function diagGateway(L) {
  return `<svg viewBox="0 0 680 270" class="diag">
  <rect x="10" y="20" width="270" height="215" rx="16" fill="#eff6ff" stroke="#93c5fd" stroke-width="2" stroke-dasharray="7 5"/>
  <rect x="400" y="20" width="270" height="215" rx="16" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="2" stroke-dasharray="7 5"/>
  ${txt(24, 226, L.net1, { anchor: 'start', weight: 700, fill: '#1d4ed8', size: 12 })}
  ${txt(656, 226, L.net2, { anchor: 'end', weight: 700, fill: '#047857', size: 12 })}
  <g stroke="#334155" stroke-width="5" stroke-linecap="round">
    <line x1="80" y1="95" x2="182" y2="160"/><line x1="182" y1="160" x2="340" y2="160"/><line x1="340" y1="160" x2="498" y2="160"/><line x1="498" y1="160" x2="600" y2="95"/>
  </g>
  ${img('pc', 48, 58, 64)}${img('switch', 150, 128, 64)}${img('router', 308, 128, 64)}${img('switch', 466, 128, 64)}${img('pc', 568, 58, 64)}
  ${txt(80, 136, 'Alice', { weight: 700 })}${txt(80, 152, '192.168.1.10', { mono: true, size: 10.5, fill: '#475569' })}
  ${txt(600, 136, 'Charlie', { weight: 700 })}${txt(600, 152, '192.168.2.20', { mono: true, size: 10.5, fill: '#475569' })}
  ${txt(340, 212, L.router, { weight: 700 })}
  <rect x="236" y="220" width="96" height="20" rx="5" fill="#2563eb"/>${txt(284, 234, '192.168.1.1', { mono: true, size: 10.5, fill: '#fff' })}
  <rect x="348" y="220" width="96" height="20" rx="5" fill="#059669"/>${txt(396, 234, '192.168.2.1', { mono: true, size: 10.5, fill: '#fff' })}
  <path d="M90 60 C 200 10, 300 70, 335 118" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arr)"/>
  <path d="M348 118 C 390 60, 500 10, 590 58" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arr)"/>
  <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#f97316"/></marker></defs>
  ${step(150, 44, 1)}${step(340, 104, 2)}${step(500, 40, 3)}
  ${txt(340, 260, L.gwNote, { size: 11.5, fill: '#9a3412', weight: 600 })}
</svg>`;
}


// LAN, WAN, Internet
const diagLanWan = L => svg(680, 250, `
  ${zone(10, 30, 230, 185, C.blue, L.lan1)}${zone(440, 30, 230, 185, C.green, L.lan2)}
  ${cable(60, 100, 190, 170)}${cable(145, 100, 190, 170)}${cable(190, 170, 263, 128)}
  ${cable(490, 170, 417, 128)}${cable(490, 170, 530, 100)}${cable(490, 170, 615, 100)}
  ${dev('pc', 60, 100, '', '', 46)}${dev('laptop', 145, 100, '', '', 46)}${dev('router', 190, 170, L.box, '', 46)}
  ${dev('server', 530, 100, '', '', 46)}${dev('pc', 615, 100, '', '', 46)}${dev('router', 490, 170, L.router, '', 46)}
  ${txt(60, 70, 'PC', { weight: 700 })}${txt(145, 70, L.laptop, { weight: 700 })}${txt(530, 70, L.server, { weight: 700 })}${txt(615, 70, 'PC', { weight: 700 })}
  <ellipse cx="340" cy="128" rx="78" ry="52" fill="#f8fafc" stroke="${C.purple}" stroke-width="2" stroke-dasharray="6 4"/>
  ${txt(340, 121, L.wan, { weight: 700, fill: C.purple, size: 13 })}${txt(340, 139, L.wanSub, { size: 10.5, fill: C.muted })}
  ${txt(340, 240, L.caption, { size: 11.5, fill: C.slate, weight: 600 })}
`);

// Terminaux / intermédiaires et client / serveur
const diagRoles = L => svg(680, 235, `
  ${box(30, 34, 100, 112, '#f0fdf4', '#86efac', 12)}${box(550, 34, 100, 112, '#f0fdf4', '#86efac', 12)}
  ${box(180, 34, 320, 112, '#fff7ed', '#fdba74', 12)}
  ${txt(80, 26, L.end, { size: 11, weight: 700, fill: C.green })}${txt(600, 26, L.end, { size: 11, weight: 700, fill: C.green })}
  ${txt(340, 26, L.mid, { size: 11, weight: 700, fill: C.orange })}
  ${cable(80, 82, 260, 82)}${cable(260, 82, 420, 82)}${cable(420, 82, 600, 82)}
  ${dev('pc', 80, 82, L.client, '', 52)}${dev('switch', 260, 82, 'Switch', '', 52)}${dev('router', 420, 82, L.router, '', 52)}${dev('server', 600, 82, L.server, '', 52)}
  ${arrow(110, 175, 570, 175, 'blue', { dash: false })}${txt(340, 168, L.req, { size: 11.5, weight: 600, fill: C.blue })}
  ${arrow(570, 212, 110, 212, 'green', { dash: false })}${txt(340, 205, L.resp, { size: 11.5, weight: 600, fill: C.green })}
`);

// 32 bits = 4 octets
const diagOctets = L => {
  const dec = ['192', '168', '1', '10'], bin = ['11000000', '10101000', '00000001', '00001010'];
  let cells = '';
  dec.forEach((d, i) => {
    const x = 40 + i * 155;
    cells += `${box(x, 26, 130, 50, '#eff6ff', C.blue, 10)}${txt(x + 65, 60, d, { size: 24, weight: 700, mono: true, fill: C.blue })}`;
    cells += `${box(x, 86, 130, 30, '#fff', '#cbd5e1', 6)}${txt(x + 65, 106, bin[i], { size: 13, mono: true, fill: C.slate })}`;
    cells += txt(x + 65, 136, L.octet + ' ' + (i + 1), { size: 11, fill: C.muted });
    if (i < 3) cells += txt(x + 142, 64, '.', { size: 28, weight: 700 });
  });
  return svg(680, 200, `${cells}
  <path d="M40 150 v8 h595 v-8" fill="none" stroke="${C.slate}" stroke-width="2"/>
  ${txt(340, 182, L.total, { weight: 700, size: 13, fill: C.slate })}`);
};

// Plage d'adresses d'un /24
const diagRange = L => svg(680, 150, `
  ${txt(340, 22, L.title, { weight: 700, size: 13, fill: C.slate })}
  ${box(40, 36, 100, 44, '#fee2e2', C.red, 8)}${box(140, 36, 400, 44, '#dcfce7', C.green, 8)}${box(540, 36, 100, 44, '#ffedd5', C.orange, 8)}
  ${txt(90, 63, L.a0, { mono: true, size: 10.5, weight: 700, fill: C.red })}
  ${txt(340, 63, L.a1, { mono: true, size: 11, weight: 700, fill: C.green })}
  ${txt(590, 63, L.a255, { mono: true, size: 10.5, weight: 700, fill: C.orange })}
  ${txt(90, 102, L.net, { size: 11.5, weight: 700, fill: C.red })}${txt(90, 120, L.netSub, { size: 10.5, fill: C.muted })}
  ${txt(340, 102, L.hosts, { size: 11.5, weight: 700, fill: C.green })}${txt(340, 120, L.hostsSub, { size: 10.5, fill: C.muted })}
  ${txt(590, 102, L.bc, { size: 11.5, weight: 700, fill: C.orange })}${txt(590, 120, L.bcSub, { size: 10.5, fill: C.muted })}
`);

// Algorithme : même réseau ou passerelle ?
const diagDecide = L => svg(680, 295, `
  ${box(170, 12, 340, 34, '#f1f5f9', '#94a3b8', 8)}${txt(340, 34, L.start, { weight: 700, size: 12.5 })}
  ${arrow(340, 46, 340, 64, 'slate', { dash: false })}
  ${box(90, 66, 500, 54, '#eff6ff', '#93c5fd', 10)}${txt(340, 88, L.calc1, { size: 12 })}${txt(340, 108, L.calc2, { size: 12 })}
  ${arrow(340, 120, 340, 138, 'slate', { dash: false })}
  <polygon points="340,140 430,172 340,204 250,172" fill="#fefce8" stroke="${C.yellow}" stroke-width="2"/>
  ${txt(340, 177, L.same, { weight: 700, size: 12.5 })}
  ${arrow(280, 192, 180, 226, 'green', { dash: false })}${arrow(400, 192, 500, 226, 'orange', { dash: false })}
  ${txt(212, 198, L.yes, { size: 11.5, weight: 700, fill: C.green })}${txt(468, 198, L.no, { size: 11.5, weight: 700, fill: C.orange })}
  ${box(20, 228, 310, 58, '#f0fdf4', '#86efac', 10)}${txt(175, 251, L.direct1, { weight: 700, size: 12, fill: C.green })}${txt(175, 272, L.direct2, { size: 11.5 })}
  ${box(350, 228, 310, 58, '#fff7ed', '#fdba74', 10)}${txt(505, 251, L.gw1, { weight: 700, size: 12, fill: '#c2410c' })}${txt(505, 272, L.gw2, { size: 11.5 })}
`);

const QUIZ = {
  fr: [
    { q: 'Un PC a l\'adresse 192.168.5.37 avec le masque 255.255.255.0. Quelle est l\'adresse de son réseau ?', a: ['192.168.5.37', '192.168.5.0', '192.168.0.0', '192.168.5.255'], ok: 1, why: 'En /24, on garde les trois premiers nombres et on met la partie hôte à 0 : 192.168.5.0. L\'adresse en .255 est le broadcast.' },
    { q: 'Combien d\'adresses peut-on donner à des appareils dans un réseau /24 ?', a: ['256', '255', '254', '24'], ok: 2, why: '256 adresses au total, moins l\'adresse de réseau (.0) et l\'adresse de broadcast (.255) : il en reste 254.' },
    { q: 'Alice (192.168.1.10/24) veut joindre 192.168.10.5. Que fait-elle ?', a: ['Elle l\'envoie directement : l\'adresse commence aussi par 192.168.1', 'Elle l\'envoie à sa passerelle : 192.168.10.0 n\'est pas son réseau 192.168.1.0', 'Elle l\'envoie en broadcast à tout le réseau'], ok: 1, why: 'On compare des nombres entiers : le troisième vaut 1 chez Alice et 10 chez la destination. Réseaux différents, donc passerelle.' },
    { q: 'Un PC a l\'adresse 10.0.0.25/24. Laquelle de ces passerelles est correcte ?', a: ['10.0.1.1', '10.0.0.1', '10.0.0.255', '192.168.1.1'], ok: 1, why: 'La passerelle doit être une adresse d\'hôte dans le même réseau que le PC (10.0.0.0/24). 10.0.0.255 est le broadcast, les autres sont dans d\'autres réseaux.' },
    { q: 'Pourquoi le routeur du schéma a-t-il deux adresses IP ?', a: ['Pour avoir une adresse de secours', 'Parce qu\'il a une interface dans chacun des deux réseaux qu\'il relie', 'Parce qu\'une adresse sert à l\'aller et l\'autre au retour'], ok: 1, why: 'Chaque interface d\'un routeur est branchée sur un réseau et porte une IP de ce réseau. C\'est ce qui lui permet d\'être la passerelle de chacun.' },
  ],
  en: [
    { q: 'A PC has address 192.168.5.37 with mask 255.255.255.0. What is its network address?', a: ['192.168.5.37', '192.168.5.0', '192.168.0.0', '192.168.5.255'], ok: 1, why: 'In /24, keep the first three numbers and set the host part to 0: 192.168.5.0. The .255 address is the broadcast.' },
    { q: 'How many addresses can be given to devices in a /24 network?', a: ['256', '255', '254', '24'], ok: 2, why: '256 addresses in total, minus the network address (.0) and the broadcast address (.255): 254 are left.' },
    { q: 'Alice (192.168.1.10/24) wants to reach 192.168.10.5. What does she do?', a: ['She sends it directly: the address also starts with 192.168.1', 'She sends it to her gateway: 192.168.10.0 is not her network 192.168.1.0', 'She broadcasts it to the whole network'], ok: 1, why: 'We compare whole numbers: the third one is 1 for Alice and 10 for the destination. Different networks, so gateway.' },
    { q: 'A PC has address 10.0.0.25/24. Which of these gateways is correct?', a: ['10.0.1.1', '10.0.0.1', '10.0.0.255', '192.168.1.1'], ok: 1, why: 'The gateway must be a host address in the same network as the PC (10.0.0.0/24). 10.0.0.255 is the broadcast; the others are in other networks.' },
    { q: 'Why does the router in the diagram have two IP addresses?', a: ['To have a backup address', 'Because it has an interface in each of the two networks it connects', 'Because one address is for going out and the other for coming back'], ok: 1, why: 'Each router interface is plugged into a network and carries an IP from that network. That is what lets it be the gateway of each one.' },
  ],
};

const LESSONS = {
  fr: [
    {
      id: 'network', title: 'Un réseau, c\'est quoi ?', html: () => `
<p class="lead">Avant de parler d'adresses et de masques, posons le décor : qu'est-ce qu'on appelle exactement un « réseau », et comment ton téléphone arrive-t-il à afficher une page hébergée à l'autre bout du monde ?</p>
<p>Un <b>réseau informatique</b>, c'est simplement un ensemble d'appareils reliés entre eux pour échanger des informations. Deux ordinateurs reliés par un câble forment déjà un réseau. Ta maison, avec sa box, ton téléphone, ton ordinateur et ta télé, en est un autre. Et Internet, on va le voir, c'est un réseau un peu particulier.</p>
<p>Les informations ne voyagent pas d'un bloc. Une vidéo, un message ou une page web sont découpés en petits morceaux appelés <b>paquets</b>. Chaque paquet porte, un peu comme une lettre, l'adresse de l'expéditeur et celle du destinataire. Pourquoi découper ? Parce que ça permet à plusieurs conversations de partager le même câble en même temps (les paquets de chacun s'intercalent), et parce que si un morceau se perd, on n'a pas besoin de tout renvoyer.</p>
${diagNetwork({ packet: 'un paquet', switchRole: 'distribue les paquets', cable: 'câble réseau' })}
<p>Pour que des machines de marques différentes, avec des systèmes différents, se comprennent, tout le monde suit les mêmes règles écrites à l'avance : les <b>protocoles</b>. Ethernet, IP, TCP, HTTP… tu vas les rencontrer un par un dans ce cours. Un protocole, c'est un accord sur la forme des messages et sur la façon de répondre.</p>

<h3>LAN, WAN et Internet</h3>
<p>On classe souvent les réseaux selon leur taille et selon qui les gère :</p>
<ul>
<li>Un <b>LAN</b> (<i>Local Area Network</i>, réseau local) couvre une zone limitée : une maison, une salle de classe, un étage de bureaux, un bâtiment. Il appartient à celui qui l'utilise (toi, l'école, l'entreprise), qui l'installe et le gère. Les débits y sont élevés et le matériel est à portée de main.</li>
<li>Un <b>WAN</b> (<i>Wide Area Network</i>, réseau étendu) relie des lieux éloignés : deux sites d'une entreprise dans deux villes, ou ta maison et le reste du monde. Ces liaisons longue distance sont presque toujours fournies par un <b>opérateur</b> (ton fournisseur d'accès, par exemple), à qui l'on paie un abonnement.</li>
<li><b>Internet</b> n'est pas un réseau unique appartenant à quelqu'un : c'est un <b>réseau de réseaux</b>. Des millions de LAN (maisons, entreprises, universités) sont reliés aux réseaux des opérateurs, eux-mêmes reliés entre eux. Ce sont des <b>routeurs</b> qui font la jonction à chaque frontière.</li>
</ul>
${diagLanWan({ lan1: 'LAN : ta maison', lan2: 'LAN : une entreprise', laptop: 'Portable', box: 'Box', server: 'Serveur', router: 'Routeur', wan: 'WAN / Internet', wanSub: 'réseaux des opérateurs', caption: 'Internet = des réseaux locaux reliés entre eux, de routeur en routeur' })}
<p>Retiens bien cette image, parce que tout le cours en découle. À l'intérieur d'un LAN, les appareils se parlent directement. Pour sortir du LAN, il faut passer par un routeur. Ce chapitre t'apprend justement comment un appareil sait s'il peut parler directement à quelqu'un, ou s'il doit passer par le routeur.</p>

<h3>Les trois réglages</h3>
<p>Pour participer à un réseau IP, chaque appareil a besoin de <b>trois réglages</b>, qu'on va voir un par un :</p>
<ol><li><b>l'adresse IP</b> : son adresse, unique sur le réseau ;</li><li><b>le masque</b> : pour savoir quelle partie de cette adresse désigne son réseau, et donc qui sont ses voisins directs ;</li><li><b>la passerelle</b> : le routeur à qui confier tout ce qui part vers un autre réseau.</li></ol>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta <b>box internet</b> est un petit concentré de tout ce chapitre. Elle joue le rôle du switch (elle relie ton téléphone, ton ordinateur, ta télé), celui du routeur (elle relie ton LAN au réseau de l'opérateur) et même celui de borne Wi‑Fi. Chacun de tes appareils a bien ses trois réglages : simplement, c'est la box qui les lui donne automatiquement. On verra comment au chapitre 7 (DHCP).</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les données voyagent en <b>paquets</b>, qui portent l'adresse de l'expéditeur et du destinataire.</li>
<li><b>LAN</b> = réseau local, géré par son propriétaire. <b>WAN</b> = liaisons longue distance, fournies par un opérateur.</li>
<li><b>Internet</b> = un réseau de réseaux, reliés par des routeurs.</li></ul></div>` },
    {
      id: 'devices', title: 'Qui parle à qui : appareils, clients et serveurs', html: () => `
<p>Dans un réseau, tous les appareils ne jouent pas le même rôle. Certains sont là pour <b>utiliser</b> le réseau, d'autres pour le <b>faire fonctionner</b>. Faire la différence t'évitera bien des confusions, notamment quand on parlera d'adresses : on ne règle pas un switch comme un PC.</p>

<h3>Appareils terminaux et appareils intermédiaires</h3>
<p>Les <b>appareils terminaux</b> (on dit aussi <b>hôtes</b>) sont au bout de la chaîne : ce sont eux qui créent les données ou qui les reçoivent au final. Ton ordinateur, ton téléphone, une imprimante réseau, une caméra IP, un serveur web : tous des terminaux. Chacun a une adresse IP, car c'est à lui qu'on veut parler.</p>
<p>Les <b>appareils intermédiaires</b> sont au milieu. Ils ne sont ni l'origine ni la destination finale des données : ils les font avancer. Le <b>switch</b> relie les appareils d'un même réseau local. Le <b>routeur</b> relie des réseaux différents entre eux. On trouve aussi les bornes Wi‑Fi et les pare-feu. Ils lisent les adresses des paquets pour décider où les envoyer, un peu comme un centre de tri postal lit les enveloppes sans ouvrir les lettres.</p>
${diagRoles({ end: 'terminal', mid: 'appareils intermédiaires', client: 'PC (client)', router: 'Routeur', server: 'Serveur web', req: 'requête : « envoie-moi la page d\'accueil »', resp: 'réponse : la page demandée' })}
<p>Dans le simulateur, tu retrouves exactement ces familles : PC, portable et serveur sont des terminaux ; switch et routeur sont des intermédiaires. Tu verras d'ailleurs qu'un switch n'a même pas de case « adresse IP » à remplir dans le simulateur : il fait son travail sans en avoir besoin (le chapitre 2 explique pourquoi).</p>

<h3>Le modèle client/serveur</h3>
<p>Quand tu ouvres un site web, ton navigateur envoie une <b>requête</b> (« donne-moi cette page ») à une machine qui attend ce genre de demande, et celle-ci renvoie une <b>réponse</b> (la page). Celui qui demande est le <b>client</b>, celui qui répond est le <b>serveur</b>. Ce schéma est partout : le web, la messagerie, le DNS qui traduit les noms en adresses, le DHCP qui distribue les réglages…</p>
<p>Attention à un piège de vocabulaire : « serveur » désigne d'abord un <b>rôle</b>, tenu par un logiciel, et pas forcément une grosse machine dans une salle climatisée. Un même ordinateur peut être client pour une chose et serveur pour une autre. Dans le simulateur, un simple PC peut d'ailleurs faire tourner un service web ou DNS.</p>
<p>Pourquoi ce modèle domine-t-il ? Parce qu'il est simple à gérer : les données sont au même endroit, on sait qui contacter, on peut sécuriser et sauvegarder un point central. Son point faible, c'est justement cette centralisation : si le serveur tombe ou est saturé, plus personne n'est servi.</p>

<h3>Le pair-à-pair, en bref</h3>
<p>Dans un réseau <b>pair-à-pair</b> (<i>peer-to-peer</i>, P2P), il n'y a pas de serveur central : chaque machine est à la fois cliente et serveuse. Le partage de fichiers par torrent en est l'exemple le plus connu : tu télécharges des morceaux d'un fichier chez plusieurs personnes, et en même temps tu en envoies à d'autres. C'est robuste (pas de point unique de panne) et ça se répartit bien, mais c'est plus difficile à contrôler et à sécuriser. Dans ce cours, on travaillera surtout en client/serveur.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Terminaux</b> (hôtes) : la source ou la destination des données (PC, téléphone, serveur…).</li>
<li><b>Intermédiaires</b> : ils font circuler les données (switch dans le réseau local, routeur entre réseaux).</li>
<li><b>Client/serveur</b> : le client demande, le serveur répond. C'est un rôle logiciel, pas un type de machine.</li>
<li><b>Pair-à-pair</b> : chaque machine est à la fois cliente et serveuse.</li></ul></div>` },
    {
      id: 'ip', title: 'L\'adresse IP', html: () => `
<p>L'<b>adresse IP</b> identifie un appareil (plus précisément une interface réseau) sur un réseau IP. C'est grâce à elle qu'un paquet sait où aller. Il en existe deux versions : <b>IPv4</b>, la plus répandue, qu'on étudie ici, et <b>IPv6</b>, plus récente, qu'on verra au chapitre 20.</p>

<h3>Comment elle est faite</h3>
<p>Une adresse IPv4 s'écrit avec <b>4 nombres de 0 à 255</b> séparés par des points, par exemple <code>192.168.1.10</code>. Cette écriture s'appelle la <b>notation décimale pointée</b>. Mais pour l'ordinateur, une adresse IPv4 n'est qu'une suite de <b>32 bits</b> (des 0 et des 1). On la découpe en <b>4 octets</b> de 8 bits pour qu'elle soit lisible par un humain, et on écrit chaque octet en décimal.</p>
${diagOctets({ octet: 'octet', total: '32 bits = 4 octets de 8 bits' })}
<p>Pourquoi chaque nombre va-t-il de 0 à 255 ? Parce qu'avec 8 bits, on peut former 2<sup>8</sup> = <b>256</b> combinaisons différentes : de <code>00000000</code> (0) à <code>11111111</code> (255). Une adresse comme <code>192.168.1.300</code> est donc impossible : 300 ne tient pas dans un octet. Avec 32 bits, on obtient au total 2<sup>32</sup>, soit un peu plus de <b>4,29 milliards</b> d'adresses. Ça paraît énorme, mais c'est moins que le nombre d'appareils connectés sur Terre, et c'est une des raisons de l'existence des adresses privées (chapitre 12) et d'IPv6.</p>
<p class="small">Tu n'as pas besoin de savoir convertir en binaire pour l'instant. Le chapitre 11 t'apprend à le faire pas à pas ; dans celui-ci, on se contente du décimal.</p>

<h3>Une partie réseau, une partie hôte</h3>
<p>Une adresse IP n'est pas un simple numéro de série : elle a une structure. Le début désigne le <b>réseau</b> auquel l'appareil appartient, la fin désigne l'<b>hôte</b> (l'appareil) dans ce réseau. C'est exactement comme une adresse postale : le nom de la rue d'un côté, le numéro de la maison de l'autre.</p>
${diagIp({ netPart: 'partie réseau = le nom de la rue', hostPart: 'partie hôte = le n°', street: 'Rue « 192.168.1 »' })}
<p>Dans l'exemple le plus courant, <code>192.168.1.10</code> se lit « l'hôte <b>10</b> du réseau <b>192.168.1</b> ». Ses voisins s'appellent <code>192.168.1.11</code>, <code>192.168.1.20</code>, <code>192.168.1.254</code>… Tous partagent le même début ; seul le dernier nombre change.</p>
<p>Pourquoi cette organisation ? Pour que les routeurs n'aient pas à connaître chaque appareil de la planète. Un routeur raisonne par réseaux entiers : « tout ce qui commence par 192.168.1, c'est par là ». C'est ce qui permet à Internet de fonctionner à grande échelle.</p>
<p>Mais où s'arrête exactement la partie réseau ? Après trois nombres ? Deux ? Rien dans l'adresse elle-même ne le dit. C'est le rôle du <b>masque</b>, qu'on voit dans la leçon suivante.</p>

<h3>À qui s'adresse un paquet : unicast et broadcast</h3>
<ul>
<li>Un paquet <b>unicast</b> va à <b>un seul</b> destinataire. C'est le cas le plus fréquent : ton PC qui parle à un serveur web, un ping vers une machine précise.</li>
<li>Un paquet <b>broadcast</b> (diffusion) va à <b>tous les appareils du réseau local</b> à la fois. On l'utilise quand on ne sait pas encore à qui s'adresser, par exemple pour crier « y a-t-il un serveur DHCP ici ? ». Il existe une adresse de broadcast propre à chaque réseau (on va apprendre à la calculer), et l'adresse spéciale <code>255.255.255.255</code>, qui veut dire « tout le monde sur mon réseau local ». Un routeur ne laisse <b>pas</b> passer les broadcasts vers les autres réseaux : sinon, chaque cri ferait le tour d'Internet.</li>
</ul>
<p class="small">Il existe aussi le <b>multicast</b> (adresses de <code>224.0.0.0</code> à <code>239.255.255.255</code>) : un envoi vers un groupe d'appareils abonnés, utilisé par exemple pour la télévision sur IP ou certains protocoles de routage. Tu n'en auras pas besoin dans le simulateur.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>IPv4 = <b>32 bits</b>, écrits en <b>4 octets</b> de 0 à 255 séparés par des points.</li>
<li>Une adresse = une <b>partie réseau</b> (commune aux voisins) + une <b>partie hôte</b> (propre à chaque appareil).</li>
<li>Deux appareils d'un même réseau ne doivent <b>jamais</b> avoir la même IP.</li>
<li><b>Unicast</b> : un destinataire. <b>Broadcast</b> : tout le réseau local, sans franchir les routeurs.</li></ul></div>
<div class="reallife"><b>🏡 Va voir sur ton téléphone</b><br>Dans les réglages Wi‑Fi, touche ton réseau : tu verras sans doute une adresse du genre <code>192.168.1.x</code> ou <code>192.168.0.x</code>. Ce sont des adresses « de maison », que des millions de foyers utilisent en même temps sans se gêner. Comment c'est possible ? Réponse au chapitre 12.</div>` },
    {
      id: 'mask', title: 'Le masque, l\'adresse de réseau et le broadcast', html: () => `
<p>C'est le réglage qui fait décrocher le plus de débutants, alors on y va doucement. Dans <code>192.168.1.10</code>, où s'arrête le nom de la rue et où commence le numéro ? Rien dans l'adresse ne le dit : c'est le <b>masque de sous-réseau</b> qui s'en charge. Il accompagne toujours l'adresse IP, et l'un sans l'autre ne veut rien dire.</p>
${diagMask({ ip: 'Adresse IP', mask: 'Masque', fixed: '255 = partie réseau : identique pour tous', free: '0 = hôte', street: 'la rue', number: 'le numéro' })}
<p>Le masque se pose sur l'adresse, nombre par nombre. Là où le masque vaut <b>255</b>, le nombre de l'adresse fait partie du <b>réseau</b> : il doit être identique chez tous les voisins. Là où il vaut <b>0</b>, c'est la <b>partie hôte</b> : elle change d'un appareil à l'autre.</p>

<h3>Le /24, ou 255.255.255.0</h3>
<p>Le masque le plus courant est <code>255.255.255.0</code>. Tu le verras aussi écrit <code>/24</code> : c'est la <b>notation CIDR</b>, qui compte simplement le nombre de bits à 1 dans le masque. En binaire, <code>255.255.255.0</code> s'écrit 24 fois « 1 » suivis de 8 fois « 0 » : les 24 premiers bits de l'adresse désignent le réseau, les 8 derniers l'hôte. On écrit donc souvent l'adresse et son masque ensemble : <code>192.168.1.10/24</code>.</p>
<p>D'autres masques existent. Avec <code>255.255.0.0</code> (<code>/16</code>), seuls les deux premiers nombres désignent le réseau, et l'hôte dispose des deux derniers : le réseau est beaucoup plus grand. Il existe aussi des masques « au milieu d'un octet », comme <code>/26</code> (<code>255.255.255.192</code>) : ceux-là demandent le binaire, et on les traitera au chapitre 11. Dans ce chapitre, on reste en /24, ce qui couvre l'immense majorité des petits réseaux.</p>

<h3>L'adresse de réseau et l'adresse de broadcast</h3>
<p>Dans un réseau /24, la partie hôte est le dernier nombre, qui peut aller de 0 à 255. Ça fait 256 adresses. Mais deux d'entre elles sont réservées et ne peuvent pas être données à un appareil :</p>
<ul>
<li>l'<b>adresse de réseau</b> : partie hôte entièrement à 0, soit <code>.0</code> en /24. Ce n'est pas une machine, c'est le <b>nom du réseau</b> lui-même. On l'utilise pour parler du réseau, par exemple dans une table de routage : « le réseau <code>192.168.1.0/24</code> est par là ».</li>
<li>l'<b>adresse de broadcast</b> : partie hôte entièrement à 1, soit <code>.255</code> en /24. Un paquet envoyé à cette adresse est destiné à <b>tous</b> les hôtes du réseau.</li>
</ul>
<p>Il reste donc 256 − 2 = <b>254 adresses utilisables</b> pour les appareils, de <code>.1</code> à <code>.254</code>.</p>
${diagRange({ title: 'Réseau 192.168.1.0/24 : 256 adresses', a0: '192.168.1.0', a1: '192.168.1.1  →  192.168.1.254', a255: '192.168.1.255', net: 'réseau', netSub: 'nom du réseau', hosts: 'hôtes : 254 adresses', hostsSub: 'à donner aux appareils (PC, routeur…)', bc: 'broadcast', bcSub: 'tout le monde' })}

<h3>Exemples travaillés</h3>
<p>La méthode, en /24 : on garde les trois premiers nombres (la partie réseau) et on remplace le dernier par 0 pour l'adresse de réseau, par 255 pour le broadcast.</p>
<table class="cmp"><tr><th>Adresse /24</th><th>Adresse de réseau</th><th>Broadcast</th><th>Plage utilisable</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.0</code></td><td><code>192.168.1.255</code></td><td><code>192.168.1.1</code> à <code>.254</code></td></tr>
<tr><td><code>10.0.5.77</code></td><td><code>10.0.5.0</code></td><td><code>10.0.5.255</code></td><td><code>10.0.5.1</code> à <code>.254</code></td></tr>
<tr><td><code>172.16.40.200</code></td><td><code>172.16.40.0</code></td><td><code>172.16.40.255</code></td><td><code>172.16.40.1</code> à <code>.254</code></td></tr></table>
<p>Pour comparer, prenons la même adresse <code>172.16.40.200</code> avec un masque <code>/16</code> (<code>255.255.0.0</code>) : la partie réseau n'est plus que <code>172.16</code>. L'adresse de réseau devient <code>172.16.0.0</code>, le broadcast <code>172.16.255.255</code>, et le réseau contient 65 536 − 2 = 65 534 adresses utilisables. Même IP, masque différent : réseau complètement différent. C'est pour ça qu'on ne donne jamais une IP sans son masque.</p>
<div class="warn"><b>Un masque n'est pas n'importe quelle suite de nombres.</b> Les bits à 1 sont toujours à gauche, les bits à 0 à droite, sans mélange. <code>255.255.255.0</code> et <code>255.255.0.0</code> sont valides ; <code>255.0.255.0</code> ou <code>255.255.0.255</code> n'existent pas.</div>

<h3>À quoi ça sert ?</h3>
<p>Avant d'envoyer un paquet, l'appareil utilise son masque pour comparer le réseau de la destination avec le sien :</p>
<table class="cmp"><tr><th>Moi</th><th>Destination</th><th>Masque /24</th><th>Résultat</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.20</code></td><td>réseaux 192.168.1 = 192.168.1</td><td class="ok">✔ Même réseau : envoi direct</td></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.2.20</code></td><td>réseaux 192.168.1 ≠ 192.168.2</td><td class="ko">✘ Autre réseau : il faut la passerelle</td></tr></table>
<p>La leçon suivante détaille ce raisonnement étape par étape. En attendant, teste toi-même : saisis deux adresses et un masque, et regarde si elles sont dans la même rue. Essaie aussi <code>172.16.40.200</code> et <code>172.16.7.1</code>, d'abord avec <code>255.255.255.0</code>, puis avec <code>255.255.0.0</code>.</p>
<div class="tryit"><b>🧪 Essaie toi-même</b><div class="checker" data-checker></div></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le masque indique quelle partie de l'IP est le <b>réseau</b>. <code>255.255.255.0</code> = <code>/24</code> = trois premiers nombres.</li>
<li><b>Adresse de réseau</b> : partie hôte à 0 (<code>.0</code> en /24). <b>Broadcast</b> : partie hôte à 1 (<code>.255</code> en /24).</li>
<li>Un /24 offre <b>254</b> adresses utilisables.</li></ul></div><div class="tryit"><b>🛠️ À toi de jouer : configurer deux PC</b><p>Rien ne vaut la pratique : deux PC tout neufs, sans adresse ni masque, branchés sur un switch. Choisis toi-même leurs adresses pour qu'ils soient dans le même réseau, puis vérifie avec un ping. Essaie aussi, pour voir, de mettre un masque différent sur chacun.</p><button class="primary" data-ex="3">Charger l'exercice</button></div>
` },
    {
      id: 'decide', title: 'Même réseau ou passerelle ? Le raisonnement pas à pas', html: () => `
<p>Voici la question que tout appareil se pose avant d'envoyer le moindre paquet : « est-ce que le destinataire est sur <b>mon</b> réseau, ou est-ce qu'il est ailleurs ? » La réponse décide de tout : soit il le livre lui-même, soit il le confie au routeur. Si tu comprends bien ce raisonnement, une bonne moitié des pannes réseau deviennent faciles à diagnostiquer.</p>
${diagDecide({ start: 'Je dois envoyer un paquet à D', calc1: 'Je calcule mon réseau (mon IP + mon masque)', calc2: 'et le réseau de D (IP de D + MON masque)', same: 'Identiques ?', yes: 'oui', no: 'non', direct1: 'D est sur mon réseau', direct2: 'je lui envoie le paquet directement', gw1: 'D est sur un autre réseau', gw2: 'je confie le paquet à ma passerelle' })}

<h3>L'algorithme</h3>
<ol class="steps">
<li>L'appareil applique <b>son masque</b> à <b>sa propre IP</b> : il obtient l'adresse de son réseau.</li>
<li>Il applique <b>le même masque</b> (le sien, il ne connaît pas celui de l'autre) à l'IP de destination.</li>
<li>Il compare les deux résultats. S'ils sont identiques, la destination est <b>locale</b> : il lui envoie le paquet directement, à travers le switch.</li>
<li>Sinon, la destination est <b>distante</b> : il envoie le paquet à sa <b>passerelle</b>, qui se chargera de le faire suivre. S'il n'a pas de passerelle, il abandonne.</li></ol>
<p>« Appliquer le masque », en /24, revient à garder les trois premiers nombres et à mettre le dernier à 0. Techniquement, c'est une opération binaire appelée ET logique, que tu découvriras au chapitre 11 ; pour un /24, le raccourci suffit.</p>

<h3>Exemple 1 : le voisin</h3>
<p>Alice a l'adresse <code>192.168.1.10/24</code> et veut joindre <code>192.168.1.20</code>.</p>
<ul><li>Son réseau : <code>192.168.1.10</code> avec <code>/24</code> → <code>192.168.1.0</code>.</li>
<li>Réseau de la destination, avec le masque d'Alice : <code>192.168.1.20</code> → <code>192.168.1.0</code>.</li>
<li>Identiques : <b>envoi direct</b>. Alice n'a même pas besoin de passerelle pour ça.</li></ul>

<h3>Exemple 2 : la rue d'à côté</h3>
<p>Alice veut maintenant joindre <code>192.168.2.20</code>.</p>
<ul><li>Son réseau : <code>192.168.1.0</code>.</li>
<li>Réseau de la destination : <code>192.168.2.0</code>.</li>
<li>Différents : le paquet part vers la <b>passerelle</b> d'Alice, par exemple <code>192.168.1.1</code>. Point important : l'adresse IP de destination inscrite dans le paquet reste <code>192.168.2.20</code>. Alice ne change pas le destinataire, elle confie simplement la livraison au routeur. On verra aux chapitres 2 et 3 comment elle s'y prend concrètement.</li></ul>

<h3>Exemple 3 : Internet</h3>
<p>Alice veut joindre <code>8.8.8.8</code>, un serveur sur Internet. Son réseau est <code>192.168.1.0</code>, celui de la destination (avec son masque) est <code>8.8.8.0</code>. Différents : direction la passerelle. Sans surprise, tout ce qui est sur Internet est « ailleurs ».</p>

<h3>Exemple 4 : le piège du début qui se ressemble</h3>
<p>Alice veut joindre <code>192.168.10.5</code>. Ça commence par « 192.168.1 »… donc même réseau ? <b>Non.</b> On compare des nombres entiers, pas des caractères : le troisième nombre vaut 1 chez Alice et 10 chez la destination. Réseaux <code>192.168.1.0</code> et <code>192.168.10.0</code> : différents, passerelle.</p>

<div class="warn"><b>Chacun décide avec son propre masque.</b> Si deux voisins ont des masques différents, ils peuvent arriver à des conclusions différentes : l'un pense que l'autre est local, l'autre pense le contraire. Résultat : des communications qui marchent dans un sens et pas dans l'autre, très déroutantes à dépanner. Dans un même réseau, tout le monde doit avoir le <b>même masque</b>.</div>

<h3>Ce que tu verras dans le simulateur</h3>
<p>Le simulateur applique exactement cet algorithme. Tu peux d'ailleurs le voir avec la commande <code>route print</code> dans le terminal d'un PC (le terminal imite l'invite de commandes de Windows, ses messages sont donc en anglais, comme sur un vrai PC). Sa table de routage (colonnes <code>Network Destination</code>, <code>Netmask</code>, <code>Gateway</code>, <code>Interface</code>) tient en deux lignes : celle de son réseau, par exemple <code>192.168.1.0</code>, avec <code>On-link</code> dans la colonne Gateway (« en direct » : joignable sans intermédiaire) et, s'il a une passerelle, la ligne <code>0.0.0.0</code> (« tout le reste »), dont la colonne Gateway donne l'IP de la passerelle, par exemple <code>192.168.1.1</code>.</p>
<p>Et quand le ping échoue, le message te dit à quelle étape :</p>
<table class="cmp"><tr><th>Message</th><th>Ce qu'il signifie</th></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>« échec de l'envoi, erreur générale » : le PC n'a même pas pu envoyer le paquet, car il n'a <b>aucune route</b>. La destination n'est pas sur son réseau et il n'a <b>pas de passerelle</b> (ou son IP/masque est faux)</td></tr>
<tr><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>« hôte de destination injoignable ». Attention, ce « Reply from » vient du PC <b>lui-même</b> (c'est sa propre IP) : il a essayé de joindre directement la destination (ou sa passerelle), mais <b>personne n'a répondu</b> à sa requête ARP sur son réseau</td></tr></table>
<p class="small">Piège classique de Windows, reproduit exprès : dans les statistiques en fin de ping, ces réponses « Destination host unreachable » sont comptées comme reçues (<code>Received = 4, Lost = 0 (0% loss)</code>), alors que personne n'a répondu. Lis toujours les lignes, pas seulement le pourcentage.</p>
<div class="tryit"><b>🎯 Exercice 1 : voisins fâchés</b><p>PC-A (<code>192.168.1.10</code>) et PC-B sont branchés sur le même switch, mais leur ping échoue. Lance le ping depuis PC-A et lis bien le message d'erreur (en anglais, à comparer avec le tableau ci-dessus) : avec l'algorithme ci-dessus, tu sauras pourquoi PC-A ne tente même pas de joindre PC-B directement. Corrige ensuite l'IP de PC-B pour qu'il soit dans le même réseau que PC-A.</p><button class="primary" data-ex="1">Charger l'exercice 1</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Même réseau (avec <b>mon</b> masque) → envoi <b>direct</b>. Réseau différent → envoi à la <b>passerelle</b>.</li>
<li>L'IP de destination du paquet ne change pas quand on passe par la passerelle.</li>
<li>Tous les appareils d'un même réseau doivent avoir le même masque.</li></ul></div>` },
    {
      id: 'gateway', title: 'La passerelle et le routeur', html: () => `
<p>On sait maintenant quand un appareil doit passer par la <b>passerelle</b>. Reste à comprendre ce qu'elle est vraiment. La passerelle (ou <b>passerelle par défaut</b>), c'est l'adresse IP du <b>routeur</b> de ton réseau : la porte de sortie vers tous les autres réseaux.</p>
${diagGateway({ net1: 'Réseau 192.168.1.0 /24', net2: 'Réseau 192.168.2.0 /24', router: 'Routeur', gwNote: 'La passerelle d\'Alice = 192.168.1.1 (l\'IP du routeur dans SON réseau)' })}
<ol class="steps"><li><b>Alice</b> (<code>192.168.1.10</code>) veut joindre <code>192.168.2.20</code>. Avec son masque, elle voit que ce n'est pas son réseau.</li>
<li>Elle envoie donc le paquet à sa <b>passerelle</b>, <code>192.168.1.1</code>. Le <b>routeur</b> le reçoit, lit l'IP de destination et constate qu'il est lui-même branché sur le réseau <code>192.168.2.0</code>.</li>
<li>Le routeur remet le paquet à <b>Charlie</b>. Pour la réponse, Charlie fait le même raisonnement dans l'autre sens et utilise <b>sa</b> passerelle, <code>192.168.2.1</code>.</li></ol>

<h3>Un routeur a une adresse par réseau</h3>
<p>Regarde bien le schéma : le routeur a <b>deux</b> adresses IP. C'est normal, et c'est même sa définition. Un routeur possède plusieurs <b>interfaces</b> (des prises réseau), et chacune est branchée sur un réseau différent. Chaque interface a une IP <b>appartenant au réseau sur lequel elle est branchée</b> : <code>192.168.1.1</code> côté gauche, <code>192.168.2.1</code> côté droit.</p>
<p>Pourquoi ? Parce que pour qu'Alice puisse lui confier un paquet, le routeur doit être son <b>voisin direct</b>, donc avoir une adresse dans son réseau. Souviens-toi de l'algorithme : Alice ne sait livrer elle-même qu'aux adresses de son propre réseau. Une passerelle située dans un autre réseau serait aussi injoignable que la destination finale.</p>
<p>Le routeur connaît automatiquement les réseaux sur lesquels il a une interface configurée : c'est pour ça qu'ici, sans autre réglage, il sait relier les deux. Quand il y aura plusieurs routeurs à la suite, il faudra lui indiquer les réseaux plus lointains : c'est le sujet du chapitre 5 (le routage).</p>
<p class="small">Par habitude, on donne souvent au routeur la première (<code>.1</code>) ou la dernière (<code>.254</code>) adresse utilisable du réseau. Ce n'est qu'une convention, pas une obligation : ce qui compte, c'est que la passerelle configurée sur les PC corresponde à l'adresse réelle du routeur.</p>

<h3>Le rôle du routeur, en résumé</h3>
<ul>
<li>Il <b>relie des réseaux différents</b> (là où le switch relie les appareils d'un même réseau).</li>
<li>Pour chaque paquet reçu, il regarde l'<b>IP de destination</b> et choisit par quelle interface le renvoyer.</li>
<li>Il <b>arrête les broadcasts</b> : un cri lancé dans un réseau ne passe pas dans l'autre.</li>
<li>Il n'est pas la destination des paquets qu'il fait suivre : il les transmet sans changer l'IP source ni l'IP destination (sauf s'il fait du NAT, comme ta box : on le verra au chapitre 12).</li></ul>
<div class="analogy"><b>🏤 Le bureau de poste du quartier</b><br>Pour une lettre à ton voisin, tu la glisses toi-même dans sa boîte. Pour une lettre vers une autre ville, tu la déposes au bureau de poste <b>de ton quartier</b>, pas à celui d'une autre ville où tu ne peux pas aller à pied. La passerelle, c'est l'adresse de ce bureau de poste de proximité.</div>
<div class="warn"><b>Erreurs fréquentes avec la passerelle</b><ul>
<li><b>Passerelle oubliée</b> : l'appareil parle à son réseau, mais à rien d'autre (<code>PING: transmit failed. General failure.</code> dans le simulateur).</li>
<li><b>Passerelle hors du réseau</b> : PC en <code>192.168.1.10/24</code> avec une passerelle <code>192.168.2.1</code>. Elle est injoignable.</li>
<li><b>Passerelle qui n'existe pas</b> : une adresse du bon réseau, mais qu'aucun routeur ne porte (<code>Reply from</code> suivi de la propre IP du PC, puis <code>Destination host unreachable.</code>).</li></ul></div>
<div class="reallife"><b>🏡 Chez toi</b><br>La passerelle de tous tes appareils, c'est ta box. C'est pour ça que, quand sa connexion Internet tombe, tu peux encore imprimer sur l'imprimante du salon (elle est dans ton réseau) mais plus ouvrir un site (il faut en sortir).</div>
<div class="tryit"><b>🎯 Exercice 2 : la porte de sortie</b><p>Alice et Charlie sont dans deux réseaux reliés par un routeur déjà configuré, mais personne ne sort de son réseau. Donne à chacun la bonne passerelle (l'IP du routeur dans <b>son</b> réseau), puis vérifie avec un ping en mode Simulation.</p><button class="primary" data-ex="2">Charger l'exercice 2</button></div>` },
    {
      id: 'recap', title: 'Erreurs classiques, adresses spéciales et récap', html: () => `
<p>Tu as maintenant tous les outils pour configurer et dépanner un petit réseau IP. Avant de passer au chapitre suivant, faisons le tour des erreurs qu'on rencontre le plus souvent, puis de quelques adresses à reconnaître au premier coup d'œil.</p>

<h3>Les pièges dans lesquels presque tout le monde tombe</h3>
<table class="cmp"><tr><th>Erreur</th><th>Exemple</th><th>Symptôme</th></tr>
<tr><td>Deux appareils avec la <b>même IP</b></td><td>deux PC en <code>192.168.1.10</code></td><td>communications erratiques : les réponses arrivent tantôt à l'un, tantôt à l'autre</td></tr>
<tr><td>Voisins dans des <b>réseaux différents</b></td><td><code>192.168.1.10</code> et <code>192.168.0.20</code> sur le même switch</td><td>ils ne se joignent pas, alors qu'ils sont branchés ensemble</td></tr>
<tr><td><b>Masques différents</b> dans un même réseau</td><td>un PC en /24, l'autre en /16</td><td>ça marche dans un sens et pas dans l'autre, ou pour certaines adresses seulement</td></tr>
<tr><td><b>Passerelle oubliée</b> ou hors du réseau</td><td>PC <code>192.168.1.10/24</code>, passerelle <code>192.168.2.1</code></td><td>le réseau local marche, rien au-delà</td></tr>
<tr><td>Adresse <b>réservée</b> donnée à un appareil</td><td>PC en <code>192.168.1.0</code> ou <code>192.168.1.255</code> (en /24)</td><td>c'est l'adresse du réseau ou du broadcast, pas celle d'un hôte</td></tr>
<tr><td><b>Masque invalide</b></td><td><code>255.255.0.255</code></td><td>refusé, ou comportement imprévisible</td></tr></table>
<p>Une bonne méthode quand « ça ne marche pas » : vérifie dans l'ordre l'<b>IP</b> (unique, bon réseau), le <b>masque</b> (le même que les voisins), puis la <b>passerelle</b> (dans le réseau, et c'est bien l'IP du routeur). Dans le simulateur, <code>ipconfig</code> affiche ces trois réglages d'un coup (lignes <code>IPv4 Address</code>, <code>Subnet Mask</code> et <code>Default Gateway</code>). Le chapitre 14 approfondit cette méthode de dépannage.</p>

<h3>Quelques adresses à reconnaître</h3>
<table class="cmp"><tr><th>Adresse</th><th>Ce qu'elle veut dire</th></tr>
<tr><td><code>127.0.0.1</code></td><td>« moi-même » (boucle locale) : un appareil qui se parle à lui-même, pratique pour tester (en fait, tout le bloc <code>127.x.x.x</code> est réservé à cet usage)</td></tr>
<tr><td><code>169.254.x.x</code></td><td>en général, l'appareil voulait une adresse par DHCP et <b>personne n'a répondu</b> : il s'en est inventé une. Si tu vois ça, cherche du côté du DHCP</td></tr>
<tr><td><code>x.x.x.0</code> (en /24)</td><td>l'adresse du réseau lui-même, pas celle d'un appareil</td></tr>
<tr><td><code>x.x.x.255</code> (en /24)</td><td>« tout le monde dans le réseau » (broadcast)</td></tr>
<tr><td><code>255.255.255.255</code></td><td>broadcast « tout le monde sur mon réseau local », quelle que soit son adresse</td></tr>
<tr><td><code>0.0.0.0</code></td><td>« aucune adresse » ou « n'importe laquelle », selon le contexte (dans une route : « tout le reste »)</td></tr>
<tr><td><code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code></td><td>adresses <b>privées</b>, réservées aux réseaux internes (on verra pourquoi au chapitre 12)</td></tr></table>

<div class="keypoint"><b>Récapitulatif du chapitre</b><ul>
<li>Un <b>réseau</b> relie des appareils qui échangent des <b>paquets</b>. LAN = local, WAN = longue distance, Internet = réseau de réseaux.</li>
<li><b>Terminaux</b> (PC, serveurs…) et <b>intermédiaires</b> (switch, routeur). Le client demande, le serveur répond.</li>
<li><b>Adresse IP</b> : 32 bits, 4 octets, une partie réseau et une partie hôte. Unique dans le réseau.</li>
<li><b>Masque</b> : sépare les deux parties. En /24 : réseau <code>.0</code>, broadcast <code>.255</code>, 254 hôtes.</li>
<li><b>Décision</b> : même réseau (avec mon masque) → direct ; sinon → passerelle.</li>
<li><b>Passerelle</b> : l'IP du routeur <b>dans mon réseau</b>. Un routeur a une IP par réseau qu'il relie.</li></ul></div>
<div data-quiz></div>`, quiz: QUIZ.fr },
  ],

  en: [
    {
      id: 'network', title: 'What is a network?', html: () => `
<p class="lead">Before talking about addresses and masks, let's set the scene: what exactly do we call a “network”, and how does your phone manage to display a page hosted on the other side of the world?</p>
<p>A <b>computer network</b> is simply a set of devices connected together to exchange information. Two computers joined by a cable already form a network. Your home, with its internet box, your phone, your computer and your TV, is another. And the Internet, as we'll see, is a rather special network.</p>
<p>Information does not travel in one block. A video, a message or a web page is cut into small pieces called <b>packets</b>. Each packet carries, a bit like a letter, the sender's address and the recipient's address. Why cut things up? Because it lets several conversations share the same cable at the same time (everyone's packets are interleaved), and because if one piece gets lost, there's no need to resend everything.</p>
${diagNetwork({ packet: 'a packet', switchRole: 'distributes packets', cable: 'network cable' })}
<p>For machines from different makers, running different systems, to understand each other, everyone follows the same rules written in advance: <b>protocols</b>. Ethernet, IP, TCP, HTTP… you'll meet them one by one in this course. A protocol is an agreement on what messages look like and how to answer them.</p>

<h3>LAN, WAN and the Internet</h3>
<p>Networks are often classified by their size and by who runs them:</p>
<ul>
<li>A <b>LAN</b> (Local Area Network) covers a limited area: a home, a classroom, an office floor, a building. It belongs to whoever uses it (you, the school, the company), who installs and manages it. Speeds are high and the equipment is within reach.</li>
<li>A <b>WAN</b> (Wide Area Network) connects distant places: two sites of a company in two cities, or your home and the rest of the world. These long-distance links are almost always provided by a <b>carrier</b> (your internet provider, for example), paid for with a subscription.</li>
<li>The <b>Internet</b> is not a single network owned by someone: it is a <b>network of networks</b>. Millions of LANs (homes, companies, universities) are connected to the carriers' networks, which are themselves connected to each other. <b>Routers</b> make the connection at every border.</li>
</ul>
${diagLanWan({ lan1: 'LAN: your home', lan2: 'LAN: a company', laptop: 'Laptop', box: 'Box', server: 'Server', router: 'Router', wan: 'WAN / Internet', wanSub: 'carrier networks', caption: 'Internet = local networks linked together, from router to router' })}
<p>Keep this picture in mind, because the whole course follows from it. Inside a LAN, devices talk to each other directly. To leave the LAN, you have to go through a router. This chapter teaches you precisely how a device knows whether it can talk to someone directly, or whether it must go through the router.</p>

<h3>The three settings</h3>
<p>To take part in an IP network, every device needs <b>three settings</b>, which we'll see one by one:</p>
<ol><li><b>the IP address</b>: its address, unique on the network;</li><li><b>the subnet mask</b>: to know which part of that address identifies its network, and so who its direct neighbours are;</li><li><b>the gateway</b>: the router to hand everything going to another network.</li></ol>
<div class="reallife"><b>🏡 At home</b><br>Your <b>internet box</b> packs this whole chapter into one device. It acts as the switch (connecting your phone, computer and TV), as the router (connecting your LAN to the carrier's network) and even as the Wi‑Fi access point. Each of your devices does have its three settings: the box simply hands them out automatically. We'll see how in chapter 7 (DHCP).</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Data travels in <b>packets</b>, which carry the sender's and the recipient's address.</li>
<li><b>LAN</b> = local network, run by its owner. <b>WAN</b> = long-distance links, provided by a carrier.</li>
<li>The <b>Internet</b> = a network of networks, connected by routers.</li></ul></div>` },
    {
      id: 'devices', title: 'Who talks to whom: devices, clients and servers', html: () => `
<p>In a network, not all devices play the same role. Some are there to <b>use</b> the network, others to <b>make it work</b>. Telling them apart will save you a lot of confusion, especially when we talk about addresses: you don't configure a switch the way you configure a PC.</p>

<h3>End devices and intermediary devices</h3>
<p><b>End devices</b> (also called <b>hosts</b>) sit at the ends of the chain: they create the data or ultimately receive it. Your computer, your phone, a network printer, an IP camera, a web server: all end devices. Each has an IP address, because it is the one we want to talk to.</p>
<p><b>Intermediary devices</b> sit in the middle. They are neither the origin nor the final destination of the data: they move it along. The <b>switch</b> connects devices on the same local network. The <b>router</b> connects different networks together. There are also Wi‑Fi access points and firewalls. They read packet addresses to decide where to send them, a bit like a mail sorting centre reads envelopes without opening the letters.</p>
${diagRoles({ end: 'end device', mid: 'intermediary devices', client: 'PC (client)', router: 'Router', server: 'Web server', req: 'request: “send me the home page”', resp: 'response: the requested page' })}
<p>In the simulator you'll find exactly these families: PC, laptop and server are end devices; switch and router are intermediaries. You'll also notice that a switch doesn't even have an “IP address” box to fill in the simulator: it does its job without one (chapter 2 explains why).</p>

<h3>The client/server model</h3>
<p>When you open a website, your browser sends a <b>request</b> (“give me this page”) to a machine waiting for that kind of request, and that machine sends back a <b>response</b> (the page). The one asking is the <b>client</b>; the one answering is the <b>server</b>. This pattern is everywhere: the web, email, DNS which translates names into addresses, DHCP which hands out settings…</p>
<p>Watch out for a vocabulary trap: “server” first means a <b>role</b>, played by a piece of software, not necessarily a big machine in an air-conditioned room. The same computer can be a client for one thing and a server for another. In the simulator, a plain PC can even run a web or DNS service.</p>
<p>Why does this model dominate? Because it is easy to manage: the data is in one place, you know whom to contact, and you can secure and back up a central point. Its weakness is that very centralisation: if the server goes down or is overloaded, nobody gets served.</p>

<h3>Peer-to-peer, briefly</h3>
<p>In a <b>peer-to-peer</b> (P2P) network, there is no central server: every machine is both client and server. Torrent file sharing is the best-known example: you download pieces of a file from several people, and at the same time you send pieces to others. It is robust (no single point of failure) and spreads the load well, but it is harder to control and secure. In this course we'll mostly work with client/server.</p>
<div class="keypoint"><b>Key points</b><ul>
<li><b>End devices</b> (hosts): the source or destination of data (PC, phone, server…).</li>
<li><b>Intermediaries</b>: they move data along (switch within the local network, router between networks).</li>
<li><b>Client/server</b>: the client asks, the server answers. It is a software role, not a type of machine.</li>
<li><b>Peer-to-peer</b>: every machine is both client and server.</li></ul></div>` },
    {
      id: 'ip', title: 'The IP address', html: () => `
<p>The <b>IP address</b> identifies a device (more precisely, a network interface) on an IP network. It is what tells a packet where to go. There are two versions: <b>IPv4</b>, the most widespread, which we study here, and <b>IPv6</b>, more recent, which we'll see in chapter 20.</p>

<h3>How it is built</h3>
<p>An IPv4 address is written as <b>4 numbers from 0 to 255</b> separated by dots, for example <code>192.168.1.10</code>. This is called <b>dotted decimal notation</b>. But to the computer, an IPv4 address is just a string of <b>32 bits</b> (0s and 1s). We cut it into <b>4 bytes</b> (octets) of 8 bits so humans can read it, and write each byte in decimal.</p>
${diagOctets({ octet: 'byte', total: '32 bits = 4 bytes of 8 bits' })}
<p>Why does each number go from 0 to 255? Because 8 bits give 2<sup>8</sup> = <b>256</b> different combinations: from <code>00000000</code> (0) to <code>11111111</code> (255). An address like <code>192.168.1.300</code> is therefore impossible: 300 doesn't fit in a byte. With 32 bits you get 2<sup>32</sup> in total, a little over <b>4.29 billion</b> addresses. That sounds huge, but it is fewer than the number of connected devices on Earth, which is one of the reasons private addresses (chapter 12) and IPv6 exist.</p>
<p class="small">You don't need to convert to binary for now. Chapter 11 teaches you how, step by step; in this one, decimal is enough.</p>

<h3>A network part and a host part</h3>
<p>An IP address is not just a serial number: it has a structure. The beginning identifies the <b>network</b> the device belongs to; the end identifies the <b>host</b> (the device) within that network. It's exactly like a postal address: the street name on one side, the house number on the other.</p>
${diagIp({ netPart: 'network part = the street name', hostPart: 'host part = the no.', street: '“192.168.1” Street' })}
<p>In the most common case, <code>192.168.1.10</code> reads as “host <b>10</b> on network <b>192.168.1</b>”. Its neighbours are <code>192.168.1.11</code>, <code>192.168.1.20</code>, <code>192.168.1.254</code>… All share the same beginning; only the last number changes.</p>
<p>Why organise things this way? So routers don't have to know every device on the planet. A router thinks in whole networks: “everything starting with 192.168.1 goes that way”. That is what lets the Internet work at large scale.</p>
<p>But where exactly does the network part end? After three numbers? Two? Nothing in the address itself says so. That is the job of the <b>mask</b>, which we cover in the next lesson.</p>

<h3>Who a packet is for: unicast and broadcast</h3>
<ul>
<li>A <b>unicast</b> packet goes to <b>a single</b> recipient. This is the most common case: your PC talking to a web server, a ping to one specific machine.</li>
<li>A <b>broadcast</b> packet goes to <b>every device on the local network</b> at once. It is used when you don't yet know whom to address, for example to shout “is there a DHCP server here?”. Each network has its own broadcast address (we'll learn to work it out), and there is the special address <code>255.255.255.255</code>, which means “everyone on my local network”. A router does <b>not</b> let broadcasts through to other networks: otherwise every shout would travel around the Internet.</li>
</ul>
<p class="small">There is also <b>multicast</b> (addresses from <code>224.0.0.0</code> to <code>239.255.255.255</code>): sending to a group of subscribed devices, used for example for IP television or some routing protocols. You won't need it in the simulator.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>IPv4 = <b>32 bits</b>, written as <b>4 bytes</b> from 0 to 255 separated by dots.</li>
<li>An address = a <b>network part</b> (shared by neighbours) + a <b>host part</b> (unique to each device).</li>
<li>Two devices on the same network must <b>never</b> have the same IP.</li>
<li><b>Unicast</b>: one recipient. <b>Broadcast</b>: the whole local network, without crossing routers.</li></ul></div>
<div class="reallife"><b>🏡 Check your phone</b><br>In the Wi‑Fi settings, tap your network: you'll probably see an address like <code>192.168.1.x</code> or <code>192.168.0.x</code>. These are “home” addresses, used by millions of households at the same time without clashing. How is that possible? The answer is in chapter 12.</div>` },
    {
      id: 'mask', title: 'The mask, the network address and the broadcast', html: () => `
<p>This is the setting where most beginners get lost, so let's go slowly. In <code>192.168.1.10</code>, where does the street name end and the house number begin? Nothing in the address says so: the <b>subnet mask</b> does. It always goes with the IP address, and one without the other means nothing.</p>
${diagMask({ ip: 'IP address', mask: 'Mask', fixed: '255 = network part: same for everyone', free: '0 = host', street: 'the street', number: 'the number' })}
<p>The mask is laid over the address, number by number. Where the mask is <b>255</b>, the address number belongs to the <b>network</b>: it must be identical for all neighbours. Where it is <b>0</b>, it is the <b>host part</b>: it changes from one device to the next.</p>

<h3>The /24, or 255.255.255.0</h3>
<p>The most common mask is <code>255.255.255.0</code>. You'll also see it written <code>/24</code>: this is <b>CIDR notation</b>, which simply counts the number of bits set to 1 in the mask. In binary, <code>255.255.255.0</code> is twenty-four 1s followed by eight 0s: the first 24 bits of the address identify the network, the last 8 the host. So the address and its mask are often written together: <code>192.168.1.10/24</code>.</p>
<p>Other masks exist. With <code>255.255.0.0</code> (<code>/16</code>), only the first two numbers identify the network, and the host gets the last two: the network is much larger. There are also masks that split “in the middle of a byte”, such as <code>/26</code> (<code>255.255.255.192</code>): those need binary, and we'll cover them in chapter 11. In this chapter we stick to /24, which covers the vast majority of small networks.</p>

<h3>The network address and the broadcast address</h3>
<p>In a /24 network, the host part is the last number, which can go from 0 to 255. That makes 256 addresses. But two of them are reserved and cannot be given to a device:</p>
<ul>
<li>the <b>network address</b>: host part all 0s, i.e. <code>.0</code> in /24. It is not a machine, it is the <b>name of the network</b> itself. It's used to talk about the network, for example in a routing table: “network <code>192.168.1.0/24</code> is that way”.</li>
<li>the <b>broadcast address</b>: host part all 1s, i.e. <code>.255</code> in /24. A packet sent to this address is meant for <b>all</b> hosts on the network.</li>
</ul>
<p>That leaves 256 − 2 = <b>254 usable addresses</b> for devices, from <code>.1</code> to <code>.254</code>.</p>
${diagRange({ title: 'Network 192.168.1.0/24: 256 addresses', a0: '192.168.1.0', a1: '192.168.1.1  →  192.168.1.254', a255: '192.168.1.255', net: 'network', netSub: 'network name', hosts: 'hosts: 254 addresses', hostsSub: 'to give to devices (PCs, router…)', bc: 'broadcast', bcSub: 'everyone' })}

<h3>Worked examples</h3>
<p>The method, in /24: keep the first three numbers (the network part) and replace the last one with 0 for the network address, with 255 for the broadcast.</p>
<table class="cmp"><tr><th>/24 address</th><th>Network address</th><th>Broadcast</th><th>Usable range</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.0</code></td><td><code>192.168.1.255</code></td><td><code>192.168.1.1</code> to <code>.254</code></td></tr>
<tr><td><code>10.0.5.77</code></td><td><code>10.0.5.0</code></td><td><code>10.0.5.255</code></td><td><code>10.0.5.1</code> to <code>.254</code></td></tr>
<tr><td><code>172.16.40.200</code></td><td><code>172.16.40.0</code></td><td><code>172.16.40.255</code></td><td><code>172.16.40.1</code> to <code>.254</code></td></tr></table>
<p>For comparison, take the same address <code>172.16.40.200</code> with a <code>/16</code> mask (<code>255.255.0.0</code>): the network part is now only <code>172.16</code>. The network address becomes <code>172.16.0.0</code>, the broadcast <code>172.16.255.255</code>, and the network holds 65,536 − 2 = 65,534 usable addresses. Same IP, different mask: a completely different network. That's why you never give an IP without its mask.</p>
<div class="warn"><b>A mask is not just any string of numbers.</b> The 1 bits are always on the left and the 0 bits on the right, never mixed. <code>255.255.255.0</code> and <code>255.255.0.0</code> are valid; <code>255.0.255.0</code> or <code>255.255.0.255</code> do not exist.</div>

<h3>What is it for?</h3>
<p>Before sending a packet, the device uses its mask to compare the destination's network with its own:</p>
<table class="cmp"><tr><th>Me</th><th>Destination</th><th>Mask /24</th><th>Result</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.20</code></td><td>networks 192.168.1 = 192.168.1</td><td class="ok">✔ Same network: direct delivery</td></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.2.20</code></td><td>networks 192.168.1 ≠ 192.168.2</td><td class="ko">✘ Other network: use the gateway</td></tr></table>
<p>The next lesson walks through this reasoning step by step. In the meantime, try it yourself: enter two addresses and a mask, and see whether they are on the same street. Also try <code>172.16.40.200</code> and <code>172.16.7.1</code>, first with <code>255.255.255.0</code>, then with <code>255.255.0.0</code>.</p>
<div class="tryit"><b>🧪 Try it yourself</b><div class="checker" data-checker></div></div>
<div class="keypoint"><b>Key points</b><ul>
<li>The mask tells which part of the IP is the <b>network</b>. <code>255.255.255.0</code> = <code>/24</code> = first three numbers.</li>
<li><b>Network address</b>: host part all 0s (<code>.0</code> in /24). <b>Broadcast</b>: host part all 1s (<code>.255</code> in /24).</li>
<li>A /24 offers <b>254</b> usable addresses.</li></ul></div><div class="tryit"><b>🛠️ Your turn: configure two PCs</b><p>Nothing beats practice: two brand-new PCs, with no address and no mask, plugged into a switch. Pick their addresses yourself so they are on the same network, then check with a ping. For fun, also try giving each one a different mask.</p><button class="primary" data-ex="3">Load the exercise</button></div>
` },
    {
      id: 'decide', title: 'Same network or gateway? The reasoning step by step', html: () => `
<p>Here is the question every device asks itself before sending a single packet: “is the recipient on <b>my</b> network, or is it somewhere else?” The answer decides everything: either it delivers the packet itself, or it hands it to the router. Once you really understand this reasoning, a good half of network faults become easy to diagnose.</p>
${diagDecide({ start: 'I must send a packet to D', calc1: 'I work out my network (my IP + my mask)', calc2: 'and D\'s network (D\'s IP + MY mask)', same: 'Identical?', yes: 'yes', no: 'no', direct1: 'D is on my network', direct2: 'I send the packet to it directly', gw1: 'D is on another network', gw2: 'I hand the packet to my gateway' })}

<h3>The algorithm</h3>
<ol class="steps">
<li>The device applies <b>its mask</b> to <b>its own IP</b>: this gives its network address.</li>
<li>It applies <b>the same mask</b> (its own; it doesn't know the other's) to the destination IP.</li>
<li>It compares the two results. If they are identical, the destination is <b>local</b>: it sends the packet straight to it, through the switch.</li>
<li>Otherwise the destination is <b>remote</b>: it sends the packet to its <b>gateway</b>, which will forward it. If it has no gateway, it gives up.</li></ol>
<p>“Applying the mask”, in /24, means keeping the first three numbers and setting the last to 0. Technically it is a binary operation called logical AND, which you'll discover in chapter 11; for a /24, the shortcut is enough.</p>

<h3>Example 1: the neighbour</h3>
<p>Alice has address <code>192.168.1.10/24</code> and wants to reach <code>192.168.1.20</code>.</p>
<ul><li>Her network: <code>192.168.1.10</code> with <code>/24</code> → <code>192.168.1.0</code>.</li>
<li>Destination's network, with Alice's mask: <code>192.168.1.20</code> → <code>192.168.1.0</code>.</li>
<li>Identical: <b>direct delivery</b>. Alice doesn't even need a gateway for this.</li></ul>

<h3>Example 2: the next street</h3>
<p>Now Alice wants to reach <code>192.168.2.20</code>.</p>
<ul><li>Her network: <code>192.168.1.0</code>.</li>
<li>Destination's network: <code>192.168.2.0</code>.</li>
<li>Different: the packet goes to Alice's <b>gateway</b>, for example <code>192.168.1.1</code>. Important point: the destination IP written in the packet stays <code>192.168.2.20</code>. Alice doesn't change the recipient; she simply entrusts delivery to the router. We'll see in chapters 2 and 3 how she actually does it.</li></ul>

<h3>Example 3: the Internet</h3>
<p>Alice wants to reach <code>8.8.8.8</code>, a server on the Internet. Her network is <code>192.168.1.0</code>; the destination's (with her mask) is <code>8.8.8.0</code>. Different: off to the gateway. Unsurprisingly, everything on the Internet is “somewhere else”.</p>

<h3>Example 4: the look-alike trap</h3>
<p>Alice wants to reach <code>192.168.10.5</code>. It starts with “192.168.1”… so same network? <b>No.</b> We compare whole numbers, not characters: the third number is 1 for Alice and 10 for the destination. Networks <code>192.168.1.0</code> and <code>192.168.10.0</code>: different, gateway.</p>

<div class="warn"><b>Each device decides with its own mask.</b> If two neighbours have different masks, they can reach different conclusions: one thinks the other is local, the other thinks the opposite. The result: communication that works in one direction but not the other, very confusing to troubleshoot. Within one network, everyone must have the <b>same mask</b>.</div>

<h3>What you'll see in the simulator</h3>
<p>The simulator applies exactly this algorithm. You can see it with the <code>route print</code> command in a PC's terminal (the terminal mimics the Windows command prompt, so you see the same messages as on a real PC). Its routing table (columns <code>Network Destination</code>, <code>Netmask</code>, <code>Gateway</code>, <code>Interface</code>) fits in two lines: its own network, for example <code>192.168.1.0</code>, with <code>On-link</code> in the Gateway column (“direct”: reachable with no intermediary) and, if it has a gateway, the <code>0.0.0.0</code> line (“everything else”), whose Gateway column gives the gateway's IP, for example <code>192.168.1.1</code>.</p>
<p>And when a ping fails, the message tells you at which step:</p>
<table class="cmp"><tr><th>Message</th><th>What it means</th></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>the PC couldn't even send the packet because it has <b>no route</b>: the destination is not on its network and it has <b>no gateway</b> (or its IP/mask is wrong)</td></tr>
<tr><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>careful, this “Reply from” comes from the PC <b>itself</b> (it's its own IP): it tried to reach the destination (or its gateway) directly, but <b>nobody answered</b> its ARP request on its network</td></tr></table>
<p class="small">A classic Windows trap, reproduced on purpose: in the statistics at the end of the ping, these “Destination host unreachable” replies are counted as received (<code>Received = 4, Lost = 0 (0% loss)</code>), even though nobody answered. Always read the lines, not just the percentage.</p>
<div class="tryit"><b>🎯 Exercise 1: neighbours not talking</b><p>PC-A (<code>192.168.1.10</code>) and PC-B are plugged into the same switch, but their ping fails. Run the ping from PC-A and read the error message carefully (compare it with the table above): with the algorithm above, you'll know why PC-A doesn't even try to reach PC-B directly. Then fix PC-B's IP so it is on the same network as PC-A.</p><button class="primary" data-ex="1">Load exercise 1</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Same network (with <b>my</b> mask) → <b>direct</b> delivery. Different network → send to the <b>gateway</b>.</li>
<li>The packet's destination IP does not change when it goes through the gateway.</li>
<li>All devices on the same network must have the same mask.</li></ul></div>` },
    {
      id: 'gateway', title: 'The gateway and the router', html: () => `
<p>We now know when a device must go through the <b>gateway</b>. What's left is to understand what it really is. The gateway (or <b>default gateway</b>) is the IP address of your network's <b>router</b>: the exit door to every other network.</p>
${diagGateway({ net1: 'Network 192.168.1.0 /24', net2: 'Network 192.168.2.0 /24', router: 'Router', gwNote: 'Alice\'s gateway = 192.168.1.1 (the router\'s IP on HER network)' })}
<ol class="steps"><li><b>Alice</b> (<code>192.168.1.10</code>) wants to reach <code>192.168.2.20</code>. Using her mask, she sees it is not her network.</li>
<li>So she sends the packet to her <b>gateway</b>, <code>192.168.1.1</code>. The <b>router</b> receives it, reads the destination IP and sees that it is itself connected to network <code>192.168.2.0</code>.</li>
<li>The router delivers the packet to <b>Charlie</b>. For the reply, Charlie runs the same reasoning the other way and uses <b>his</b> gateway, <code>192.168.2.1</code>.</li></ol>

<h3>A router has one address per network</h3>
<p>Look closely at the diagram: the router has <b>two</b> IP addresses. That's normal; it's actually what defines a router. A router has several <b>interfaces</b> (network ports), each plugged into a different network. Each interface has an IP <b>belonging to the network it is plugged into</b>: <code>192.168.1.1</code> on the left, <code>192.168.2.1</code> on the right.</p>
<p>Why? Because for Alice to hand it a packet, the router must be her <b>direct neighbour</b>, so it must have an address on her network. Remember the algorithm: Alice can only deliver by herself to addresses on her own network. A gateway located on another network would be just as unreachable as the final destination.</p>
<p>The router automatically knows the networks on which it has a configured interface: that's why here, with no other setting, it can join the two. When there are several routers in a row, you'll have to tell it about the more distant networks: that's the topic of chapter 5 (routing).</p>
<p class="small">By habit, the router is often given the first (<code>.1</code>) or last (<code>.254</code>) usable address of the network. It's only a convention, not a rule: what matters is that the gateway configured on the PCs matches the router's actual address.</p>

<h3>The router's role, in short</h3>
<ul>
<li>It <b>connects different networks</b> (whereas the switch connects devices on the same network).</li>
<li>For each packet received, it looks at the <b>destination IP</b> and chooses which interface to send it out of.</li>
<li>It <b>stops broadcasts</b>: a shout on one network does not cross into the other.</li>
<li>It is not the destination of the packets it forwards: it passes them on without changing the source or destination IP (unless it does NAT, like your box: we'll see that in chapter 12).</li></ul>
<div class="analogy"><b>🏤 The neighbourhood post office</b><br>For a letter to your neighbour, you drop it in their mailbox yourself. For a letter to another city, you take it to the post office <b>in your neighbourhood</b>, not to one in another city you can't walk to. The gateway is the address of that local post office.</div>
<div class="warn"><b>Common gateway mistakes</b><ul>
<li><b>Forgotten gateway</b>: the device talks to its network, but to nothing else (<code>PING: transmit failed. General failure.</code> in the simulator).</li>
<li><b>Gateway outside the network</b>: a PC at <code>192.168.1.10/24</code> with gateway <code>192.168.2.1</code>. It is unreachable.</li>
<li><b>Gateway that doesn't exist</b>: an address on the right network, but no router has it (<code>Reply from</code> followed by the PC's own IP, then <code>Destination host unreachable.</code>).</li></ul></div>
<div class="reallife"><b>🏡 At home</b><br>The gateway of all your devices is your box. That's why, when its Internet connection drops, you can still print on the living-room printer (it's on your network) but can no longer open a website (that means leaving it).</div>
<div class="tryit"><b>🎯 Exercise 2: the way out</b><p>Alice and Charlie are on two networks joined by an already configured router, but nobody can leave their network. Give each of them the right gateway (the router's IP on <b>their</b> network), then check with a ping in Simulation mode.</p><button class="primary" data-ex="2">Load exercise 2</button></div>` },
    {
      id: 'recap', title: 'Classic mistakes, special addresses and recap', html: () => `
<p>You now have all the tools to configure and troubleshoot a small IP network. Before moving on to the next chapter, let's go over the most common mistakes, then a few addresses to recognise at a glance.</p>

<h3>The traps almost everyone falls into</h3>
<table class="cmp"><tr><th>Mistake</th><th>Example</th><th>Symptom</th></tr>
<tr><td>Two devices with the <b>same IP</b></td><td>two PCs at <code>192.168.1.10</code></td><td>erratic communication: replies reach sometimes one, sometimes the other</td></tr>
<tr><td>Neighbours on <b>different networks</b></td><td><code>192.168.1.10</code> and <code>192.168.0.20</code> on the same switch</td><td>they can't reach each other, even though they're plugged together</td></tr>
<tr><td><b>Different masks</b> on one network</td><td>one PC in /24, the other in /16</td><td>works in one direction and not the other, or only for some addresses</td></tr>
<tr><td><b>Forgotten gateway</b> or outside the network</td><td>PC <code>192.168.1.10/24</code>, gateway <code>192.168.2.1</code></td><td>the local network works, nothing beyond</td></tr>
<tr><td><b>Reserved address</b> given to a device</td><td>PC at <code>192.168.1.0</code> or <code>192.168.1.255</code> (in /24)</td><td>that's the network or broadcast address, not a host's</td></tr>
<tr><td><b>Invalid mask</b></td><td><code>255.255.0.255</code></td><td>rejected, or unpredictable behaviour</td></tr></table>
<p>A good method when “it doesn't work”: check, in order, the <b>IP</b> (unique, right network), the <b>mask</b> (same as the neighbours), then the <b>gateway</b> (on the network, and really the router's IP). In the simulator, <code>ipconfig</code> shows all three settings at once (lines <code>IPv4 Address</code>, <code>Subnet Mask</code> and <code>Default Gateway</code>). Chapter 14 goes deeper into this troubleshooting method.</p>

<h3>A few addresses to recognise</h3>
<table class="cmp"><tr><th>Address</th><th>What it means</th></tr>
<tr><td><code>127.0.0.1</code></td><td>“myself” (loopback): a device talking to itself, handy for testing (in fact, the whole <code>127.x.x.x</code> block is reserved for this)</td></tr>
<tr><td><code>169.254.x.x</code></td><td>usually, the device wanted an address by DHCP and <b>nobody answered</b>: it made one up. If you see this, look at DHCP</td></tr>
<tr><td><code>x.x.x.0</code> (in /24)</td><td>the address of the network itself, not of a device</td></tr>
<tr><td><code>x.x.x.255</code> (in /24)</td><td>“everyone on the network” (broadcast)</td></tr>
<tr><td><code>255.255.255.255</code></td><td>broadcast “everyone on my local network”, whatever its address</td></tr>
<tr><td><code>0.0.0.0</code></td><td>“no address” or “any”, depending on context (in a route: “everything else”)</td></tr>
<tr><td><code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code></td><td><b>private</b> addresses, reserved for internal networks (see why in chapter 12)</td></tr></table>

<div class="keypoint"><b>Chapter recap</b><ul>
<li>A <b>network</b> connects devices that exchange <b>packets</b>. LAN = local, WAN = long distance, Internet = network of networks.</li>
<li><b>End devices</b> (PCs, servers…) and <b>intermediaries</b> (switch, router). The client asks, the server answers.</li>
<li><b>IP address</b>: 32 bits, 4 bytes, a network part and a host part. Unique on the network.</li>
<li><b>Mask</b>: separates the two parts. In /24: network <code>.0</code>, broadcast <code>.255</code>, 254 hosts.</li>
<li><b>Decision</b>: same network (with my mask) → direct; otherwise → gateway.</li>
<li><b>Gateway</b>: the router's IP <b>on my network</b>. A router has one IP per network it connects.</li></ul></div>
<div data-quiz></div>`, quiz: QUIZ.en },
  ],
};

export default {
  id: 'basics', icon: '🏠',
  title: { fr: 'Les bases : IP, masque, passerelle', en: 'Basics: IP, mask, gateway' },
  summary: { fr: 'Ce qu\'est un réseau, puis les trois réglages indispensables de tout appareil (adresse IP, masque, passerelle) et la façon dont il décide de passer ou non par le routeur.', en: 'What a network is, then the three settings every device needs (IP address, mask, gateway) and how it decides whether to go through the router.' },
  lessons: LESSONS,
  exercises: {
    3: {
      title: { fr: 'Exercice : à toi de configurer', en: 'Exercise: your turn to configure' },
      text: { fr: 'PC1 et PC2 sortent du carton : ni adresse IP, ni masque. Donne-leur une adresse dans un même réseau (par exemple 192.168.5.x avec le masque 255.255.255.0), puis fais un ping de l\'un vers l\'autre en mode Simulation.', en: 'PC1 and PC2 are fresh out of the box: no IP address, no mask. Give them addresses on the same network (for example 192.168.5.x with mask 255.255.255.0), then ping one from the other in Simulation mode.' },
      build: topo => {
        const sw = topo.addNode('switch', 450, 300); sw.name = 'Switch1';
        [[200, 150], [700, 150]].forEach(([x, y], i) => {
          const p = topo.addNode('pc', x, y); p.name = 'PC' + (i + 1); p.ifaces[0].ip = ''; p.ifaces[0].mask = '';
          topo.connect(p, sw);
        });
      },
    },
    1: {
      title: { fr: 'Exercice : voisins fâchés', en: 'Exercise: neighbours not talking' },
      text: { fr: 'PC-A et PC-B sont branchés sur le même switch, mais leur ping échoue. Passe en Simulation, fais « ping 192.168.2.20 » depuis PC-A, puis repasse en Conception et corrige l\'IP de PC-B pour qu\'il habite dans la même rue que PC-A.', en: 'PC-A and PC-B are on the same switch, but their ping fails. Go to Simulation, run “ping 192.168.2.20” from PC-A, then go back to Design and fix PC-B\'s IP so it lives on the same street as PC-A.' },
      build: (topo) => {
        const sw = topo.addNode('switch', 400, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 140); a.name = 'PC-A'; a.ifaces[0].ip = '192.168.1.10';
        const b = topo.addNode('pc', 600, 140); b.name = 'PC-B'; b.ifaces[0].ip = '192.168.2.20';
        topo.connect(a, sw); topo.connect(b, sw);
      },
    },
    2: {
      title: { fr: 'Exercice : la porte de sortie', en: 'Exercise: the way out' },
      text: { fr: 'Alice et Charlie sont dans deux réseaux reliés par un routeur déjà configuré, mais le ping entre eux échoue. Donne à chacun la bonne passerelle (l\'IP du routeur dans SA rue), puis teste avec ping en mode Simulation.', en: 'Alice and Charlie are on two networks joined by an already configured router, but their ping fails. Give each of them the right gateway (the router\'s IP on THEIR street), then test with ping in Simulation mode.' },
      build: (topo, t) => {
        const sw1 = topo.addNode('switch', 260, 280); sw1.name = 'Switch1';
        const sw2 = topo.addNode('switch', 740, 280); sw2.name = 'Switch2';
        const r = topo.addNode('router', 500, 280); r.name = t('ex.router');
        const a = topo.addNode('pc', 120, 140); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const c = topo.addNode('pc', 880, 140); c.name = 'Charlie'; c.ifaces[0].ip = '192.168.2.20';
        topo.connect(a, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(c, sw2);
        r.ifaces[0].ip = '192.168.1.1'; r.ifaces[1].ip = '192.168.2.1';
      },
    },
  },
};
