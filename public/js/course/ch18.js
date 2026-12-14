// Chapitre 18 — Le routage dynamique
import { svg, txt, box, cable, dev, bubble, C } from './kit.js';

const diagDyn = L => svg(680, 260, `
  ${cable(120, 80, 340, 80)}${cable(340, 80, 560, 80)}${cable(120, 80, 230, 200)}${cable(230, 200, 450, 200)}${cable(450, 200, 560, 80)}
  ${dev('router', 120, 80, 'R1', '', 50)}${dev('router', 340, 80, 'R2', '', 50)}${dev('router', 560, 80, 'R3', '', 50)}${dev('router', 230, 200, 'R4', '', 50)}${dev('router', 450, 200, 'R5', '', 50)}
  ${bubble(230, 26, 210, L.b1, C.blue)}${bubble(500, 26, 220, L.b2, C.green)}
  ${txt(340, 250, L.note, { size: 11.5, fill: C.slate })}
`);

const diagCompare = L => svg(680, 200, `
  ${box(20, 20, 310, 160, '#eff6ff', '#93c5fd', 12)}${txt(175, 46, 'RIP', { weight: 800, fill: C.blue, size: 15 })}${txt(175, 70, L.rip1, { size: 11.5 })}${txt(175, 92, L.rip2, { size: 11.5 })}${txt(175, 114, L.rip3, { size: 11.5, fill: C.muted })}${txt(175, 150, L.ripA, { size: 11.5, weight: 700, fill: C.blue })}
  ${box(350, 20, 310, 160, '#f0fdf4', '#86efac', 12)}${txt(505, 46, 'OSPF', { weight: 800, fill: C.green, size: 15 })}${txt(505, 70, L.o1, { size: 11.5 })}${txt(505, 92, L.o2, { size: 11.5 })}${txt(505, 114, L.o3, { size: 11.5, fill: C.muted })}${txt(505, 150, L.oA, { size: 11.5, weight: 700, fill: C.green })}
`);

const quizFr = [
  { q: 'Un câble entre deux routeurs est coupé. Avec des routes statiques…', a: ['les routeurs trouvent un autre chemin tout seuls', 'il faut corriger les routes à la main'], ok: 1, why: 'Une route statique ne change jamais d\'elle-même. C\'est le principal intérêt du routage dynamique : s\'adapter aux pannes.' },
  { q: 'OSPF choisit le chemin…', a: ['avec le moins de routeurs, quel que soit le débit', 'le plus rapide, en tenant compte du débit des liens', 'au hasard'], ok: 1, why: 'Chaque lien a un « coût » lié à son débit. OSPF calcule le chemin le moins coûteux, quitte à traverser plus de routeurs.' },
  { q: 'Dans quel cas les routes statiques restent-elles le bon choix ?', a: ['Un petit réseau avec un seul chemin possible', 'Un réseau d\'opérateur avec des centaines de routeurs'], ok: 0, why: 'Simples et prévisibles, elles conviennent très bien quand il n\'y a qu\'une sortie, comme la route par défaut de ta box.' },
];
const quizEn = [
  { q: 'A cable between two routers is cut. With static routes…', a: ['the routers find another path by themselves', 'you must fix the routes by hand'], ok: 1, why: 'A static route never changes by itself. That\'s the main benefit of dynamic routing: adapting to failures.' },
  { q: 'OSPF picks the path…', a: ['with the fewest routers, regardless of speed', 'that is fastest, taking link speed into account', 'at random'], ok: 1, why: 'Each link has a “cost” linked to its speed. OSPF computes the cheapest path, even if it crosses more routers.' },
  { q: 'When are static routes still the right choice?', a: ['A small network with only one possible path', 'An operator network with hundreds of routers'], ok: 0, why: 'Simple and predictable, they fit well when there\'s a single way out, like your box\'s default route.' },
];

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Quand les routes statiques ne suffisent plus', html: () => `
<p>Au chapitre 5, tu as écrit les routes à la main. Avec 2 routeurs, ça va. Avec 50, et des câbles qui tombent en panne de temps en temps, c'est intenable : il faudrait tout recalculer à chaque changement. Le <b>routage dynamique</b> confie ce travail aux routeurs eux-mêmes.</p>
${diagDyn({ b1: 'R1 : « je connais 10.1.0.0 »', b2: 'R3 : « moi, 10.3.0.0 »', note: 'Les routeurs s\'annoncent leurs réseaux et construisent leurs tables tout seuls.' })}
<p>Le principe : chaque routeur parle régulièrement à ses voisins avec un <b>protocole de routage</b>. Il annonce les réseaux qu'il connaît, écoute ce que les autres annoncent, et en déduit sa table de routage. Si un lien tombe, les annonces changent et les tables se mettent à jour d'elles-mêmes, en quelques secondes.</p>
<div class="keypoint"><b>À retenir</b> : un protocole de routage ne transporte pas tes données. Il sert seulement aux routeurs à <b>remplir leur table</b>. Le transfert des paquets fonctionne ensuite exactement comme tu l'as appris.</div>` },
    {
      id: 'protocols', title: 'RIP et OSPF', html: () => `
<p>Deux familles de protocoles se partagent les réseaux d'entreprise, avec deux philosophies différentes.</p>
${diagCompare({ rip1: '« Bouche à oreille » :', rip2: 'chacun répète ce que ses voisins disent', rip3: 'meilleur chemin = le moins de routeurs', ripA: 'simple, lent à réagir, petits réseaux', o1: '« Carte complète » :', o2: 'chacun connaît le plan de tout le réseau', o3: 'meilleur chemin = le plus rapide (coût)', oA: 'rapide et précis, le standard en entreprise' })}
<div class="analogy"><b>🗺️ Deux façons de trouver son chemin</b><br>RIP, c'est demander aux passants : « La gare ? C'est à 3 rues par là. » Tu fais confiance sans voir la carte. OSPF, c'est avoir le plan complet de la ville et calculer soi-même le meilleur trajet, en évitant l'avenue embouteillée même si elle est plus courte.</div>
<p>Et Internet dans son ensemble ? Entre les grands opérateurs, c'est encore un autre protocole, <b>BGP</b>, qui échange des routes entre organisations, avec des règles commerciales en plus des règles techniques.</p>
<p class="small">Le simulateur ne propose que des routes statiques.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'When static routes are no longer enough', html: () => `
<p>In chapter 5, you wrote routes by hand. With 2 routers, fine. With 50, and cables failing now and then, it's unmanageable: you'd have to recompute everything on every change. <b>Dynamic routing</b> hands that job to the routers themselves.</p>
${diagDyn({ b1: 'R1: “I know 10.1.0.0”', b2: 'R3: “I know 10.3.0.0”', note: 'Routers announce their networks to each other and build their tables by themselves.' })}
<p>The idea: each router regularly talks to its neighbours using a <b>routing protocol</b>. It announces the networks it knows, listens to what the others announce, and derives its routing table. If a link fails, the announcements change and the tables update themselves within seconds.</p>
<div class="keypoint"><b>Key point</b>: a routing protocol does not carry your data. It only helps routers <b>fill their table</b>. Packet forwarding then works exactly as you learned.</div>` },
    {
      id: 'protocols', title: 'RIP and OSPF', html: () => `
<p>Two families of protocols share company networks, with two different philosophies.</p>
${diagCompare({ rip1: '“Word of mouth”:', rip2: 'each repeats what its neighbours say', rip3: 'best path = fewest routers', ripA: 'simple, slow to react, small networks', o1: '“Full map”:', o2: 'each knows the whole network\'s layout', o3: 'best path = fastest (cost)', oA: 'fast and precise, the company standard' })}
<div class="analogy"><b>🗺️ Two ways to find your way</b><br>RIP is asking passers-by: “The station? Three streets that way.” You trust them without seeing the map. OSPF is having the full city map and computing the best route yourself, avoiding the jammed avenue even if it's shorter.</div>
<p>And the Internet as a whole? Between big operators, yet another protocol, <b>BGP</b>, exchanges routes between organisations, with business rules on top of technical ones.</p>
<p class="small">The simulator only offers static routes.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'dynrouting', icon: '🗺️', part: 2,
  title: { fr: 'Le routage dynamique', en: 'Dynamic routing' },
  summary: { fr: 'Quand les routeurs construisent eux-mêmes leurs tables et contournent les pannes : RIP, OSPF, et un mot sur BGP.', en: 'When routers build their own tables and route around failures: RIP, OSPF, and a word on BGP.' },
  lessons: LESSONS,
};
