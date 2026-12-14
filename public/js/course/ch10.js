// Chapitre 10 — Le modèle en couches : la vue d'ensemble
import { svg, txt, box, C } from './kit.js';
import { buildExample } from '../example.js';

const diagLayers = L => {
  const rows = [
    ['7', L.app, 'HTTP · DNS · DHCP', L.appEx, '#059669'],
    ['4', L.tr, 'TCP · UDP', L.trEx, C.green],
    ['3', L.net, 'IP · ICMP', L.netEx, C.blue],
    ['2', L.link, 'Ethernet · ARP', L.linkEx, C.muted],
  ];
  return svg(680, 290, `${txt(52, 22, L.layer, { size: 11, weight: 700, fill: C.muted })}${txt(250, 22, L.protos, { size: 11, weight: 700, fill: C.muted })}${txt(520, 22, L.analogy, { size: 11, weight: 700, fill: C.muted })}
  ${rows.map(([n, name, p, ex, col], i) => { const y = 34 + i * 62; return `${box(20, y, 640, 54, col + '18', col, 10)}
    <circle cx="52" cy="${y + 27}" r="17" fill="${col}"/>${txt(52, y + 32, n, { weight: 800, fill: '#fff', size: 14 })}
    ${txt(84, y + 23, name, { anchor: 'start', weight: 700, size: 13, fill: col })}${txt(84, y + 42, p, { anchor: 'start', size: 11, mono: true, fill: C.slate })}
    ${txt(520, y + 32, ex, { size: 11.5, fill: C.slate })}`; }).join('')}
  ${txt(340, 286, L.foot, { size: 11, fill: C.muted, italic: true })}`);
};

const diagEncap = L => svg(680, 250, `
  ${box(20, 30, 640, 120, '#f1f5f9', '#94a3b8', 12)}${txt(36, 52, 'Ethernet (2)', { anchor: 'start', weight: 700, fill: C.slate })}${txt(36, 70, 'MAC src / dst', { anchor: 'start', size: 10.5, mono: true, fill: C.muted })}
  ${box(150, 42, 500, 98, '#dbeafe', '#60a5fa', 10)}${txt(164, 62, 'IP (3)', { anchor: 'start', weight: 700, fill: C.blue })}${txt(164, 80, 'IP src / dst · TTL', { anchor: 'start', size: 10.5, mono: true, fill: C.muted })}
  ${box(300, 54, 340, 76, '#dcfce7', '#86efac', 9)}${txt(314, 74, 'TCP (4)', { anchor: 'start', weight: 700, fill: C.green })}${txt(314, 92, L.ports, { anchor: 'start', size: 10.5, mono: true, fill: C.muted })}
  ${box(450, 66, 180, 52, '#fef9c3', '#facc15', 8)}${txt(540, 88, 'HTTP (7)', { weight: 700, fill: '#a16207' })}${txt(540, 106, 'GET /', { size: 10.5, mono: true, fill: '#a16207' })}
  ${txt(120, 186, L.sw, { size: 11.5, weight: 700, fill: C.slate })}${txt(120, 204, L.swD, { size: 11, fill: C.muted })}
  ${txt(340, 186, L.rt, { size: 11.5, weight: 700, fill: C.blue })}${txt(340, 204, L.rtD, { size: 11, fill: C.muted })}
  ${txt(560, 186, L.pc, { size: 11.5, weight: 700, fill: '#a16207' })}${txt(560, 204, L.pcD, { size: 11, fill: C.muted })}
`);

const LESSONS = {
  fr: [
    {
      id: 'layers', title: 'Les couches du réseau', html: () => `
<p>Prends un peu de recul : tu as croisé une dizaine de protocoles, et ça peut ressembler à un sacré fouillis. En réalité, tout s'organise en <b>couches</b>. Chaque couche a un seul rôle et s'appuie sur celle du dessous, sans se soucier de ses détails.</p>
${diagLayers({ layer: 'Couche', protos: 'Protocoles (dans le simulateur)', analogy: 'Dans la poste…', app: 'Application', appEx: 'le contenu de la lettre', tr: 'Transport', trEx: 'le n° d\'appartement (port)', net: 'Réseau', netEx: 'l\'adresse complète, la ville', link: 'Liaison', linkEx: 'le camion de la tournée locale', foot: 'Le modèle OSI officiel a 7 couches ; les couches 1, 5 et 6 ne sont pas simulées ici.' })}
<div class="keypoint"><b>Les appareils et leurs couches</b><ul>
<li>Le <b>switch</b> travaille en couche <b>2</b> : il ne regarde que les adresses MAC.</li>
<li>Le <b>routeur</b> travaille en couche <b>3</b> : il regarde les adresses IP.</li>
<li>Les <b>PC et serveurs</b> utilisent toutes les couches, jusqu'à l'application.</li></ul></div>` },
    {
      id: 'encap', title: 'L\'encapsulation', html: () => `
<p>Quand un message part, chaque couche l'emballe dans sa propre enveloppe en ajoutant ses informations (un « en-tête »). C'est l'<b>encapsulation</b>. À l'arrivée, on déballe dans l'ordre inverse.</p>
${diagEncap({ ports: 'ports · SYN/ACK', sw: 'Le switch', swD: 'ouvre seulement l\'enveloppe grise', rt: 'Le routeur', rtD: 'ouvre jusqu\'à l\'enveloppe bleue', pc: 'Le PC de destination', pcD: 'ouvre tout, jusqu\'à la page' })}
<div class="analogy"><b>🪆 Des poupées russes</b><br>La page web est la plus petite poupée. On la met dans la poupée TCP, elle-même dans la poupée IP, elle-même dans la poupée Ethernet. Le routeur ouvre jusqu'à IP pour lire l'adresse, change la poupée Ethernet, et referme.</div>
<div class="keypoint"><b>Tu l'as déjà vu !</b> Dans l'onglet <b>Échanges</b> d'un appareil, clique sur une ligne : le détail affiche exactement ces enveloppes, couche par couche.</div>
<p>Si tu es arrivé jusqu'ici, bravo : tu as les bases qu'on voit au début d'un cursus réseau. Tout ce qui vient après (VLAN, NAT, IPv6, sécurité…) s'appuie sur ce que tu viens d'apprendre.</p>
<div class="tryit"><b>🎯 Exercice final</b><p>Déballe un vrai paquet HTTP, couche par couche.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'layers', title: 'Network layers', html: () => `
<p>Step back for a moment: you've met a dozen protocols, and it can look like quite a mess. In fact, everything fits into <b>layers</b>. Each layer has a single job and relies on the one below, without worrying about its details.</p>
${diagLayers({ layer: 'Layer', protos: 'Protocols (in the simulator)', analogy: 'At the post office…', app: 'Application', appEx: 'the content of the letter', tr: 'Transport', trEx: 'the flat number (port)', net: 'Network', netEx: 'the full address, the city', link: 'Data link', linkEx: 'the local delivery van', foot: 'The official OSI model has 7 layers; layers 1, 5 and 6 are not simulated here.' })}
<div class="keypoint"><b>Devices and their layers</b><ul>
<li>The <b>switch</b> works at layer <b>2</b>: it only looks at MAC addresses.</li>
<li>The <b>router</b> works at layer <b>3</b>: it looks at IP addresses.</li>
<li><b>PCs and servers</b> use every layer, up to the application.</li></ul></div>` },
    {
      id: 'encap', title: 'Encapsulation', html: () => `
<p>When a message leaves, each layer wraps it in its own envelope, adding its information (a “header”). This is <b>encapsulation</b>. On arrival, it is unwrapped in reverse order.</p>
${diagEncap({ ports: 'ports · SYN/ACK', sw: 'The switch', swD: 'only opens the grey envelope', rt: 'The router', rtD: 'opens up to the blue envelope', pc: 'The destination PC', pcD: 'opens everything, up to the page' })}
<div class="analogy"><b>🪆 Russian dolls</b><br>The web page is the smallest doll. It goes inside the TCP doll, itself inside the IP doll, itself inside the Ethernet doll. The router opens up to IP to read the address, swaps the Ethernet doll, and closes it again.</div>
<div class="keypoint"><b>You have already seen it!</b> In a device's <b>Exchanges</b> tab, click a line: the details show exactly these envelopes, layer by layer.</div>
<p>If you've made it this far, well done: you have the basics taught at the start of a networking course. Everything that comes next (VLANs, NAT, IPv6, security…) builds on what you've just learned.</p>
<div class="tryit"><b>🎯 Final exercise</b><p>Unwrap a real HTTP packet, layer by layer.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'layers', icon: '🪆',
  title: { fr: 'Le modèle en couches', en: 'The layered model' },
  summary: { fr: 'La vue d\'ensemble : comment tout ce que tu as appris s\'empile, des câbles jusqu\'à la page web.', en: 'The big picture: how everything you learned stacks up, from cables to the web page.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : déballer un paquet', en: 'Exercise: unwrapping a packet' },
      text: { fr: 'Passe en Simulation et charge http://www.ecole.fr dans le navigateur d\'Alice. Dans ses Échanges, clique sur la ligne « HTTP GET » : nomme chaque enveloppe et sa couche. Compare avec la même requête vue par Serveur-Web : quelles adresses ont changé en traversant le routeur, et lesquelles sont restées identiques ?', en: 'Go to Simulation and load http://www.school.edu in Alice\'s browser. In her Exchanges, click the “HTTP GET” line: name each envelope and its layer. Compare with the same request seen by Server-Web: which addresses changed when crossing the router, and which stayed the same?' },
      build: topo => buildExample(topo),
    },
  },
};
