// Chapitre 17 — Les boucles et le Spanning Tree
import { svg, txt, cable, arrow, dev, C } from './kit.js';

const diagLoop = (L, blocked) => svg(680, 250, `
  ${cable(200, 70, 480, 70)}${cable(200, 70, 340, 200)}
  ${blocked ? `<line x1="480" y1="70" x2="340" y2="200" stroke="#cbd5e1" stroke-width="5" stroke-dasharray="8 6"/>${txt(440, 150, '✋', { size: 22 })}` : cable(480, 70, 340, 200)}
  ${dev('switch', 200, 70, 'A' + (blocked ? ' 👑' : ''), '', 58)}${dev('switch', 480, 70, 'B', '', 58)}${dev('switch', 340, 200, 'C', '', 58)}
  ${blocked ? '' : `${arrow(240, 50, 440, 50, 'red', { dash: false })}${arrow(470, 100, 370, 180, 'red', { dash: false })}${arrow(310, 180, 210, 100, 'red', { dash: false })}`}
  ${txt(600, 120, blocked ? L.ok : L.storm, { size: 12, weight: 700, fill: blocked ? C.green : C.red, anchor: 'middle' })}
  ${txt(600, 140, blocked ? L.ok2 : L.storm2, { size: 11, fill: C.slate })}
`);

const quizFr = [
  { q: 'Pourquoi une boucle entre switchs est-elle si grave, alors qu\'une boucle entre routeurs l\'est moins ?', a: ['Les trames Ethernet n\'ont pas de TTL : rien ne les arrête', 'Les switchs sont plus lents', 'Les routeurs ne font jamais de boucles'], ok: 0, why: 'Un paquet IP meurt quand son TTL tombe à 0 (chapitre 4). Une trame Ethernet, elle, peut tourner indéfiniment, et chaque broadcast est recopié à chaque tour.' },
  { q: 'Que fait le Spanning Tree sur un lien en trop ?', a: ['Il le débranche physiquement', 'Il le met en attente (bloqué), prêt à prendre le relais', 'Il le transforme en trunk'], ok: 1, why: 'Le lien reste branché mais ne transmet rien. Si un autre lien tombe, le STP recalcule et le réactive.' },
];
const quizEn = [
  { q: 'Why is a loop between switches so serious, while a loop between routers is less so?', a: ['Ethernet frames have no TTL: nothing stops them', 'Switches are slower', 'Routers never loop'], ok: 0, why: 'An IP packet dies when its TTL reaches 0 (chapter 4). An Ethernet frame can circle forever, and each broadcast is copied on every lap.' },
  { q: 'What does Spanning Tree do with a redundant link?', a: ['Unplugs it physically', 'Puts it on standby (blocked), ready to take over', 'Turns it into a trunk'], ok: 1, why: 'The link stays connected but forwards nothing. If another link fails, STP recalculates and reactivates it.' },
];

const LESSONS = {
  fr: [
    {
      id: 'loop', title: 'Le danger des boucles', html: () => `
<p>Pour qu'un réseau d'entreprise survive à un câble coupé, on aimerait relier les switchs par <b>plusieurs chemins</b>. Bonne idée… qui peut paralyser tout le réseau en quelques secondes.</p>
${diagLoop({ storm: 'Tempête de broadcast', storm2: 'la trame tourne et se multiplie' }, false)}
<p>Souviens-toi : un switch qui reçoit un <b>broadcast</b> le recopie sur tous ses autres ports (chapitre 2). Avec un triangle de switchs, A l'envoie à B et C, qui le renvoient chacun à l'autre, qui le renvoie à A… et ainsi de suite, sans fin. Contrairement aux paquets IP, les trames Ethernet n'ont <b>pas de TTL</b> pour les arrêter. En quelques secondes, les câbles sont saturés : c'est la <b>tempête de broadcast</b>.</p>
<div class="reallife"><b>🏡 Ça arrive vraiment</b><br>L'accident classique : quelqu'un branche un câble entre deux prises murales du même bureau, « pour voir ». Sans protection, tout l'étage perd le réseau.</div>` },
    {
      id: 'stp', title: 'Le Spanning Tree remet de l\'ordre', html: () => `
<p>Le <b>Spanning Tree Protocol</b> (STP) permet de garder les câbles de secours sans subir les boucles. Les switchs discutent entre eux et se mettent d'accord pour <b>désactiver temporairement</b> juste assez de liens pour qu'il n'y ait plus aucune boucle.</p>
${diagLoop({ ok: 'Plus de boucle', ok2: 'le lien B–C attend en réserve' }, true)}
<ol class="steps"><li>Les switchs élisent un chef, le <b>switch racine</b> (👑), celui qui a le plus petit identifiant.</li>
<li>Chaque switch garde le meilleur chemin vers la racine.</li>
<li>Les liens en trop sont <b>bloqués</b> : branchés, mais muets.</li>
<li>Si un lien actif tombe, les switchs recalculent et réveillent un lien bloqué. Le réseau se répare tout seul en quelques secondes.</li></ol>
<p class="small">Le simulateur n'implémente pas le STP : évite d'y créer des boucles de switchs.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'loop', title: 'The danger of loops', html: () => `
<p>For a company network to survive a cut cable, you'd like to link switches by <b>several paths</b>. Good idea… which can paralyse the whole network in seconds.</p>
${diagLoop({ storm: 'Broadcast storm', storm2: 'the frame circles and multiplies' }, false)}
<p>Remember: a switch receiving a <b>broadcast</b> copies it out of all its other ports (chapter 2). With a triangle of switches, A sends it to B and C, which each send it to the other, which sends it back to A… endlessly. Unlike IP packets, Ethernet frames have <b>no TTL</b> to stop them. Within seconds the cables are saturated: a <b>broadcast storm</b>.</p>
<div class="reallife"><b>🏡 It really happens</b><br>The classic accident: someone plugs a cable between two wall sockets in the same office, “just to see”. Without protection, the whole floor loses the network.</div>` },
    {
      id: 'stp', title: 'Spanning Tree restores order', html: () => `
<p>The <b>Spanning Tree Protocol</b> (STP) lets you keep backup cables without suffering loops. Switches talk to each other and agree to <b>temporarily disable</b> just enough links that no loop remains.</p>
${diagLoop({ ok: 'No more loop', ok2: 'the B–C link waits in reserve' }, true)}
<ol class="steps"><li>The switches elect a leader, the <b>root switch</b> (👑), the one with the lowest identifier.</li>
<li>Each switch keeps its best path to the root.</li>
<li>Extra links are <b>blocked</b>: connected, but silent.</li>
<li>If an active link fails, the switches recalculate and wake a blocked link. The network heals itself in a few seconds.</li></ol>
<p class="small">The simulator does not implement STP: avoid creating switch loops in it.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'stp', icon: '🔁', part: 2,
  title: { fr: 'Boucles et Spanning Tree', en: 'Loops and Spanning Tree' },
  summary: { fr: 'Pourquoi un câble de secours peut faire tomber tout un réseau, et comment les switchs l\'évitent.', en: 'Why a backup cable can bring down a whole network, and how switches prevent it.' },
  lessons: LESSONS,
};
