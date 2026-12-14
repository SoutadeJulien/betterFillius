// Chapitre 18 — Le routage dynamique : statique vs dynamique, métrique, distance administrative, RIP, OSPF, BGP, convergence
import { svg, txt, box, cable, arrow, dev, bubble, zone, step, C } from './kit.js';

// ---------- schémas ----------

const diagDyn = L => svg(680, 275, `
  ${cable(120, 80, 340, 80)}${cable(340, 80, 560, 80)}${cable(120, 80, 230, 200)}${cable(230, 200, 450, 200)}${cable(450, 200, 560, 80)}
  ${dev('router', 120, 80, 'R1', '', 50)}${dev('router', 340, 80, 'R2', '', 50)}${dev('router', 560, 80, 'R3', '', 50)}${dev('router', 230, 200, 'R4', '', 50)}${dev('router', 450, 200, 'R5', '', 50)}
  ${bubble(230, 26, 210, L.b1, C.blue)}${bubble(500, 26, 220, L.b2, C.green)}
  ${txt(340, 266, L.note, { size: 11.5, fill: C.slate })}
`);

/** les 4 missions d'un protocole de routage */
const diagJobs = L => svg(680, 170, `
  ${L.jobs.map((j, i) => {
    const x = 10 + i * 170, col = [C.blue, C.teal, C.purple, C.green][i];
    return `${box(x, 30, 150, 100, '#fff', col, 12)}${step(x + 75, 30, String(i + 1), col)}
      ${txt(x + 75, 66, j[0], { weight: 800, size: 13, fill: col })}${txt(x + 75, 90, j[1], { size: 11 })}${txt(x + 75, 108, j[2], { size: 11 })}`
      + (i < 3 ? arrow(x + 152, 80, x + 168, 80, 'muted', { dash: false, w: 2 }) : '');
  }).join('')}
  ${txt(340, 158, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** deux sources proposent la même route : la distance administrative tranche */
const diagAD = L => svg(680, 230, `
  ${box(8, 30, 236, 60, '#eff6ff', '#93c5fd', 10)}${txt(126, 54, L.rip1, { weight: 700, size: 12, fill: C.blue })}${txt(126, 74, L.rip2, { size: 10.5, mono: true })}
  ${box(8, 130, 236, 60, '#f0fdf4', '#86efac', 10)}${txt(126, 154, L.ospf1, { weight: 700, size: 12, fill: C.green })}${txt(126, 174, L.ospf2, { size: 10.5, mono: true })}
  ${arrow(246, 60, 304, 100, 'blue')}${arrow(246, 160, 304, 125, 'green')}
  ${dev('router', 340, 110, 'R1', '', 60)}
  ${arrow(380, 110, 440, 110, 'slate', { dash: false })}
  ${box(446, 60, 222, 100, '#fff', '#cbd5e1', 10)}${txt(557, 82, L.table, { weight: 700, size: 12 })}
  ${txt(557, 108, '10.5.0.0/16', { mono: true, size: 12, weight: 700, fill: C.green })}${txt(557, 128, L.via, { size: 11, fill: C.slate })}${txt(557, 147, L.why, { size: 11, fill: C.green, weight: 700 })}
  ${txt(340, 218, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** RIP : chaque routeur annonce sa table à ses voisins */
const diagRip = L => svg(680, 270, `
  ${zone(560, 60, 110, 100, C.orange, '')}${txt(615, 104, L.net, { weight: 700, fill: C.orange, mono: true, size: 11 })}${txt(615, 122, '10.3.0.0/16', { mono: true, size: 10.5, fill: C.orange })}
  ${cable(90, 110, 470, 110)}${cable(470, 110, 560, 110)}
  ${dev('router', 90, 110, 'R1', '', 50)}${dev('router', 280, 110, 'R2', '', 50)}${dev('router', 470, 110, 'R3', '', 50)}
  ${arrow(450, 62, 300, 62, 'orange', { bend: 18 })}${txt(375, 36, L.ann3, { size: 11, weight: 700, fill: C.orange })}
  ${arrow(260, 62, 110, 62, 'orange', { bend: 18 })}${txt(185, 36, L.ann2, { size: 11, weight: 700, fill: C.orange })}
  ${[[90, L.t1], [280, L.t2], [470, L.t3]].map(([x, s]) => `${box(x - 82, 170, 164, 44, '#fff', '#cbd5e1', 8)}${txt(x, 197, s, { mono: true, size: 11 })}`).join('')}
  ${txt(340, 250, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** la boucle de routage et le comptage à l'infini */
const diagLoop = L => svg(680, 270, `
  ${zone(560, 50, 110, 110, C.orange, '')}${txt(615, 108, 'X', { weight: 800, size: 18, fill: C.orange })}
  ${cable(120, 105, 400, 105)}
  <line x1="400" y1="105" x2="560" y2="105" stroke="#94a3b8" stroke-width="5" stroke-dasharray="8 6"/>${txt(480, 114, '✘', { size: 26, weight: 800, fill: C.red })}
  ${dev('router', 120, 105, 'R2', '', 56)}${dev('router', 400, 105, 'R3', '', 56)}
  ${arrow(150, 66, 370, 66, 'blue', { bend: 26 })}${txt(260, 30, L.a1, { size: 11, weight: 700, fill: C.blue })}
  ${arrow(370, 146, 150, 146, 'red', { bend: -26 })}${txt(260, 190, L.a2, { size: 11, weight: 700, fill: C.red })}
  ${box(20, 208, 640, 34, '#fef2f2', '#fca5a5', 8)}${txt(340, 230, L.count, { mono: true, size: 11.5, weight: 700, fill: C.red })}
  ${txt(340, 262, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** petit graphe pondéré pour OSPF / Dijkstra */
const NODES = { A: [90, 140], B: [340, 58], C: [220, 236], D: [450, 216], E: [600, 120] };
const EDGES = [['A', 'B', 10], ['A', 'C', 1], ['C', 'D', 1], ['D', 'B', 1], ['B', 'E', 1], ['D', 'E', 5]];
const graph = (L, hl = [], cut = '') => svg(680, 300, `
  ${EDGES.map(([a, b, c]) => {
    const [x1, y1] = NODES[a], [x2, y2] = NODES[b], k = a + b;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    if (k === cut) return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="4" stroke-dasharray="7 6"/>${txt(mx, my + 9, '✘', { size: 26, weight: 800, fill: C.red })}`;
    const on = hl.includes(k);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${on ? C.green : '#94a3b8'}" stroke-width="${on ? 7 : 4}" stroke-linecap="round"/>`
      + `<circle cx="${mx}" cy="${my}" r="13" fill="#fff" stroke="${on ? C.green : '#94a3b8'}" stroke-width="2"/>${txt(mx, my + 4, String(c), { size: 11.5, weight: 700, fill: on ? C.green : C.slate })}`;
  }).join('')}
  ${Object.entries(NODES).map(([n, [x, y]]) => `<circle cx="${x}" cy="${y}" r="21" fill="${n === 'A' ? C.blue : '#1e293b'}" stroke="#fff" stroke-width="3"/>${txt(x, y + 5, n, { size: 15, weight: 800, fill: '#fff' })}`).join('')}
  ${txt(340, 290, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** OSPF en 4 étapes */
const diagOspf = L => svg(680, 170, `
  ${L.steps.map((s, i) => {
    const x = 10 + i * 170, col = [C.blue, C.orange, C.purple, C.green][i];
    return `${box(x, 26, 150, 104, col + '12', col, 12)}${step(x + 75, 26, String(i + 1), col)}
      ${txt(x + 75, 62, s[0], { weight: 800, size: 13, fill: col })}${txt(x + 75, 86, s[1], { size: 11 })}${txt(x + 75, 104, s[2], { size: 11 })}`
      + (i < 3 ? arrow(x + 152, 78, x + 168, 78, 'muted', { dash: false, w: 2 }) : '');
  }).join('')}
  ${txt(340, 158, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

const diagCompare = L => svg(680, 200, `
  ${box(20, 20, 310, 160, '#eff6ff', '#93c5fd', 12)}${txt(175, 46, 'RIP', { weight: 800, fill: C.blue, size: 15 })}${txt(175, 70, L.rip1, { size: 11.5 })}${txt(175, 92, L.rip2, { size: 11.5 })}${txt(175, 114, L.rip3, { size: 11.5, fill: C.muted })}${txt(175, 150, L.ripA, { size: 11.5, weight: 700, fill: C.blue })}
  ${box(350, 20, 310, 160, '#f0fdf4', '#86efac', 12)}${txt(505, 46, 'OSPF', { weight: 800, fill: C.green, size: 15 })}${txt(505, 70, L.o1, { size: 11.5 })}${txt(505, 92, L.o2, { size: 11.5 })}${txt(505, 114, L.o3, { size: 11.5, fill: C.muted })}${txt(505, 150, L.oA, { size: 11.5, weight: 700, fill: C.green })}
`);

/** systèmes autonomes : IGP dedans, BGP entre eux */
const diagAS = L => svg(680, 250, `
  ${zone(10, 30, 200, 170, C.blue, 'AS 65001')}${zone(240, 30, 200, 170, C.purple, 'AS 65002')}${zone(470, 30, 200, 170, C.green, 'AS 65003')}
  ${cable(60, 140, 160, 140)}${cable(290, 140, 390, 140)}${cable(520, 140, 620, 140)}
  <line x1="160" y1="140" x2="290" y2="140" stroke="${C.orange}" stroke-width="5"/><line x1="390" y1="140" x2="520" y2="140" stroke="${C.orange}" stroke-width="5"/>
  ${dev('router', 60, 140, '', '', 42)}${dev('router', 160, 140, '', '', 42)}${dev('router', 290, 140, '', '', 42)}${dev('router', 390, 140, '', '', 42)}${dev('router', 520, 140, '', '', 42)}${dev('router', 620, 140, '', '', 42)}
  ${txt(110, 80, L.igp1, { size: 11, weight: 700, fill: C.blue })}${txt(340, 80, L.igp2, { size: 11, weight: 700, fill: C.purple })}${txt(570, 80, L.igp3, { size: 11, weight: 700, fill: C.green })}
  ${txt(225, 124, 'BGP', { size: 12, weight: 800, fill: C.orange })}${txt(455, 124, 'BGP', { size: 12, weight: 800, fill: C.orange })}
  ${txt(340, 228, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

/** chronologie d'une convergence OSPF */
const diagTimeline = L => svg(680, 180, `
  <line x1="40" y1="60" x2="640" y2="60" stroke="#cbd5e1" stroke-width="4"/>
  ${L.ev.map((e, i) => {
    const x = 70 + i * 135, col = i === 0 ? C.red : i === 4 ? C.green : C.orange;
    return `${step(x, 60, String(i + 1), col)}${txt(x, 36, e[0], { size: 11, weight: 700, fill: col })}${txt(x, 96, e[1], { size: 11 })}${txt(x, 114, e[2], { size: 11 })}`;
  }).join('')}
  ${txt(340, 160, L.note, { size: 11.5, fill: C.slate, italic: true })}
`);

// ---------- quiz ----------

const quizProtoFr = [
  { q: 'OSPF choisit le chemin…', a: ['avec le moins de routeurs, quel que soit le débit', 'le moins coûteux, en tenant compte du débit des liens', 'au hasard'], ok: 1, why: 'Chaque lien a un coût lié à son débit. OSPF calcule le chemin dont la somme des coûts est la plus faible, quitte à traverser plus de routeurs.' },
  { q: 'Quel protocole relie entre eux les systèmes autonomes d\'Internet ?', a: ['RIP', 'OSPF', 'BGP'], ok: 2, why: 'RIP et OSPF sont des IGP, utilisés à l\'intérieur d\'une organisation. Entre organisations, c\'est BGP, le seul EGP utilisé aujourd\'hui.' },
  { q: 'Un « système autonome », c\'est…', a: ['un routeur qui fonctionne sans configuration', 'un ensemble de réseaux géré par une même organisation, avec sa propre politique de routage', 'un réseau sans accès à Internet'], ok: 1, why: 'Un opérateur, une grande entreprise ou une université peut avoir son propre AS, identifié par un numéro (ASN).' },
];
const quizProtoEn = [
  { q: 'OSPF picks the path…', a: ['with the fewest routers, regardless of speed', 'with the lowest cost, taking link speed into account', 'at random'], ok: 1, why: 'Each link has a cost linked to its speed. OSPF computes the path whose total cost is lowest, even if it crosses more routers.' },
  { q: 'Which protocol connects the Internet\'s autonomous systems to each other?', a: ['RIP', 'OSPF', 'BGP'], ok: 2, why: 'RIP and OSPF are IGPs, used inside one organisation. Between organisations it\'s BGP, the only EGP in use today.' },
  { q: 'An “autonomous system” is…', a: ['a router that works without configuration', 'a set of networks run by a single organisation, with its own routing policy', 'a network without Internet access'], ok: 1, why: 'An operator, a large company or a university can have its own AS, identified by a number (ASN).' },
];

const quizFr = [
  { q: 'Un câble entre deux routeurs est coupé. Avec uniquement des routes statiques…', a: ['les routeurs trouvent un autre chemin tout seuls', 'il faut corriger les routes à la main'], ok: 1, why: 'Une route statique ne change jamais d\'elle-même. C\'est le principal intérêt du routage dynamique : s\'adapter aux pannes.' },
  { q: 'Un routeur apprend 10.5.0.0/16 par RIP (distance administrative 120) et par OSPF (110). Laquelle installe-t-il ?', a: ['Celle de RIP, car elle a moins de sauts', 'Celle d\'OSPF, car sa distance administrative est plus faible', 'Les deux, en alternance'], ok: 1, why: 'Les métriques de RIP et d\'OSPF ne se comparent pas. Le routeur départage les sources avec la distance administrative : la plus petite gagne.' },
  { q: 'Pour RIP, une métrique de 16 signifie…', a: ['16 routeurs à traverser', 'réseau injoignable', 'débit de 16 Mbit/s'], ok: 1, why: 'RIP s\'arrête à 15 sauts. 16 joue le rôle de l\'« infini » : c\'est ce qui met fin au comptage à l\'infini.' },
  { q: 'Que fait le split horizon ?', a: ['Il interdit de réannoncer une route par l\'interface par laquelle on l\'a apprise', 'Il partage le réseau en zones', 'Il double la vitesse des mises à jour'], ok: 0, why: 'R2 ne renvoie pas à R3 une route qu\'il tient de R3. Cela empêche la boucle la plus simple, entre deux voisins.' },
  { q: 'Après une panne, la convergence est terminée quand…', a: ['le câble est réparé', 'tous les routeurs ont de nouveau des tables cohérentes avec la nouvelle topologie', 'le premier routeur a vu la panne'], ok: 1, why: 'Tant que tous les routeurs n\'ont pas la même vision, des paquets peuvent se perdre ou tourner en boucle. Une convergence rapide limite cette période.' },
];
const quizEn = [
  { q: 'A cable between two routers is cut. With static routes only…', a: ['the routers find another path by themselves', 'you must fix the routes by hand'], ok: 1, why: 'A static route never changes by itself. That\'s the main benefit of dynamic routing: adapting to failures.' },
  { q: 'A router learns 10.5.0.0/16 through RIP (administrative distance 120) and through OSPF (110). Which one does it install?', a: ['The RIP one, because it has fewer hops', 'The OSPF one, because its administrative distance is lower', 'Both, taking turns'], ok: 1, why: 'RIP and OSPF metrics can\'t be compared. The router settles it between sources with the administrative distance: the lowest wins.' },
  { q: 'For RIP, a metric of 16 means…', a: ['16 routers to cross', 'network unreachable', '16 Mbit/s of bandwidth'], ok: 1, why: 'RIP stops at 15 hops. 16 plays the role of “infinity”: that\'s what ends the count to infinity.' },
  { q: 'What does split horizon do?', a: ['It forbids advertising a route back out of the interface it was learned on', 'It splits the network into areas', 'It doubles the update speed'], ok: 0, why: 'R2 doesn\'t send back to R3 a route it got from R3. This prevents the simplest loop, between two neighbours.' },
  { q: 'After a failure, convergence is over when…', a: ['the cable is repaired', 'every router again has tables consistent with the new topology', 'the first router has noticed the failure'], ok: 1, why: 'Until every router shares the same view, packets may be lost or loop around. Fast convergence keeps that window short.' },
];

// ---------- leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Statique ou dynamique : pourquoi laisser les routeurs décider', html: () => `
<p class="lead">Au chapitre 5, tu as écrit les routes à la main. Avec deux routeurs, ça se fait en deux minutes. Mais imagine une entreprise avec cinquante routeurs répartis sur plusieurs sites, et des liaisons qui tombent en panne de temps en temps. Qui va recalculer toutes les tables, à trois heures du matin, quand un câble est arraché par une pelleteuse ?</p>
<p>Le <b>routage dynamique</b> répond : les routeurs eux-mêmes. Au lieu de recevoir leurs routes d'un humain, ils discutent entre eux avec un <b>protocole de routage</b>, et chacun en déduit sa table.</p>
${diagDyn({ b1: 'R1 : « je connais 10.1.0.0 »', b2: 'R3 : « moi, 10.3.0.0 »', note: 'Les routeurs s\'annoncent leurs réseaux et construisent leurs tables tout seuls.' })}
<h3>Les deux approches, honnêtement comparées</h3>
<p>Le routage dynamique n'est pas « mieux » dans l'absolu. Chacun a ses forces, et les vrais réseaux mélangent presque toujours les deux.</p>
<table class="cmp">
<tr><th></th><th>Routes statiques</th><th>Routage dynamique</th></tr>
<tr><td>Mise en place</td><td class="ok">Très simple sur un petit réseau</td><td class="ko">Il faut comprendre et configurer un protocole</td></tr>
<tr><td>Quand un lien tombe</td><td class="ko">Rien ne change : il faut intervenir à la main</td><td class="ok">Les routeurs trouvent un autre chemin tout seuls</td></tr>
<tr><td>Quand le réseau grandit</td><td class="ko">Le travail explose : chaque nouveau réseau touche tous les routeurs</td><td class="ok">On déclare le réseau sur un routeur, les autres l'apprennent</td></tr>
<tr><td>Ressources</td><td class="ok">Aucune : pas de calcul, pas de trafic en plus</td><td class="ko">Du processeur, de la mémoire et un peu de bande passante pour les annonces</td></tr>
<tr><td>Sécurité, prévisibilité</td><td class="ok">Le chemin est exactement celui que tu as écrit</td><td class="ko">Un routeur mal configuré (ou malveillant) peut annoncer n'importe quoi, d'où l'authentification des annonces</td></tr>
</table>
<p>En pratique : une route statique pour la sortie unique d'un petit site (c'est exactement ce que fait ta box avec sa route par défaut), et un protocole dynamique dès qu'il y a plusieurs chemins possibles ou beaucoup de réseaux.</p>
<h3>Ce que fait concrètement un protocole de routage</h3>
<p>Quel que soit le protocole, il remplit toujours les quatre mêmes missions :</p>
${diagJobs({ jobs: [['Découvrir', 'trouver ses voisins', 'et leurs réseaux'], ['Maintenir', 'tenir la table à jour', 'au fil des changements'], ['Choisir', 'garder le meilleur', 'chemin par réseau'], ['Converger', 'se remettre d\'accord', 'après une panne']], note: 'Tout cela se passe entre routeurs, avant même qu\'un seul de tes paquets ne passe.' })}
<ol class="steps">
<li><b>Découvrir les réseaux distants.</b> Chaque routeur connaît d'office ses réseaux directement connectés. Il les annonce à ses voisins, qui les annoncent aux leurs, et ainsi de suite.</li>
<li><b>Maintenir les tables.</b> Un réseau qui apparaît, un lien qui tombe, un routeur qui redémarre : les annonces changent, et les tables suivent.</li>
<li><b>Choisir le meilleur chemin.</b> S'il y a deux façons d'atteindre un réseau, le protocole compare leur <b>métrique</b> (leçon suivante) et ne garde que la meilleure dans la table.</li>
<li><b>Converger.</b> On dit qu'un réseau a <b>convergé</b> quand tous les routeurs ont une vision cohérente de la topologie. Entre la panne et la convergence, des paquets peuvent se perdre : plus la convergence est rapide, mieux c'est.</li>
</ol>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un protocole de routage ne transporte pas tes données. Il sert seulement aux routeurs à <b>remplir leur table</b>. Le transfert des paquets fonctionne ensuite exactement comme tu l'as appris au chapitre 5.</li>
<li>Statique : simple, léger, prévisible, mais figé. Dynamique : s'adapte et passe à l'échelle, mais demande des ressources et de la rigueur.</li>
<li>On combine souvent les deux : dynamique à l'intérieur, une route par défaut statique vers la sortie.</li></ul></div>
<p class="small">Le simulateur ne gère que les routes statiques : ce chapitre est théorique. Les tables que tu as remplies à la main sont exactement ce qu'un protocole dynamique remplirait tout seul.</p>` },
    {
      id: 'metric', title: 'Métrique et distance administrative : comment le routeur choisit', html: () => `
<p class="lead">Dès qu'il y a plusieurs chemins, une question se pose : lequel prendre ? Et une autre, plus sournoise : que faire si deux sources d'information différentes proposent chacune leur route vers le même réseau ? Deux notions y répondent, et on les confond souvent.</p>
<h3>La métrique : comparer deux chemins d'un même protocole</h3>
<p>La <b>métrique</b> est une note que le protocole donne à chaque chemin. Plus elle est petite, meilleur est le chemin. Chaque protocole a sa façon de calculer :</p>
<ul>
<li><b>RIP</b> compte les <b>sauts</b>, c'est-à-dire le nombre de routeurs à traverser. Simple, mais aveugle : une liaison lente à 2 Mbit/s compte autant qu'une fibre à 10 Gbit/s.</li>
<li><b>OSPF</b> additionne un <b>coût</b> par lien, calculé à partir de la bande passante : plus le lien est rapide, plus son coût est faible.</li>
<li>D'autres protocoles, comme EIGRP chez Cisco, combinent plusieurs critères (bande passante, délai).</li>
</ul>
<p>Prenons un exemple. Pour aller vers un réseau, deux chemins : le premier traverse 2 routeurs par des liens à 10 Mbit/s, le second 4 routeurs par des liens à 1 Gbit/s. RIP choisit le premier (2 sauts contre 4). OSPF choisit très probablement le second, parce que les liens lents coûtent cher. Ni l'un ni l'autre n'a « raison » dans l'absolu : ils n'ont pas la même définition du meilleur.</p>
<p>Si deux chemins ont exactement la même métrique, beaucoup de routeurs les gardent tous les deux et répartissent le trafic entre eux : on parle d'<b>équilibrage de charge à coût égal</b> (ECMP).</p>
<h3>La distance administrative : départager des sources différentes</h3>
<p>Problème : un routeur peut faire tourner RIP et OSPF en même temps, et avoir en plus une route statique. Si RIP dit « 10.5.0.0/16, à 2 sauts » et OSPF dit « 10.5.0.0/16, coût 30 », comment comparer 2 sauts et un coût de 30 ? Impossible : ce ne sont pas les mêmes unités.</p>
<p>Le routeur utilise alors une note de <b>confiance</b> attribuée à chaque source : la <b>distance administrative</b> (DA). La plus petite gagne. Voici les valeurs par défaut chez Cisco, celles qu'on apprend en cours :</p>
<table class="cmp">
<tr><th>Source de la route</th><th>Distance administrative</th></tr>
<tr><td>Réseau directement connecté</td><td>0</td></tr>
<tr><td>Route statique</td><td>1</td></tr>
<tr><td>BGP externe (eBGP)</td><td>20</td></tr>
<tr><td>EIGRP (routes internes)</td><td>90</td></tr>
<tr><td>OSPF</td><td>110</td></tr>
<tr><td>RIP</td><td>120</td></tr>
<tr><td>EIGRP (routes externes)</td><td>170</td></tr>
<tr><td>BGP interne (iBGP)</td><td>200</td></tr>
</table>
${diagAD({ rip1: 'Annonce RIP', rip2: '10.5.0.0/16 · 2 sauts · DA 120', ospf1: 'Annonce OSPF', ospf2: '10.5.0.0/16 · coût 30 · DA 110', table: 'Table de routage de R1', via: 'apprise par OSPF', why: '110 &lt; 120 : OSPF l\'emporte', note: 'On ne compare jamais 2 sauts et un coût de 30 : on compare la confiance dans la source.' })}
<p>Sur un routeur Cisco, la ligne installée ressemble à <code>O 10.5.0.0/16 [110/30] via 10.0.0.2</code>. Lis-la de gauche à droite : <code>O</code> pour OSPF, le réseau, puis entre crochets <b>[distance administrative / métrique]</b>, et enfin le prochain saut. La route RIP n'est pas perdue : elle attend en réserve, et reviendrait si OSPF ne connaissait plus ce réseau.</p>
<div class="analogy"><b>🧭 Une astuce bien pratique : la route statique flottante</b><br>On peut donner à une route statique une distance administrative plus grande que celle du protocole, par exemple 130. Tant qu'OSPF connaît le réseau (110), la route statique reste cachée. Si OSPF le perd, elle « remonte à la surface » et sert de secours. C'est très utilisé pour une liaison de secours 4G.</div>
<h3>L'ordre complet des décisions</h3>
<div class="warn"><b>Le piège classique</b> : la distance administrative ne départage que des routes vers <b>exactement le même préfixe</b>. Si le routeur a une route vers <code>10.5.0.0/16</code> et une autre vers <code>10.5.3.0/24</code>, il n'y a rien à départager : pour un paquet destiné à <code>10.5.3.7</code>, la route la plus précise (/24) gagne toujours, quelle que soit sa source.</div>
<ol class="steps">
<li><b>Le préfixe le plus long</b> d'abord : parmi les routes qui correspondent à la destination, la plus précise (le plus grand /N) gagne. La route par défaut 0.0.0.0/0, qui correspond à tout, ne sert donc qu'en dernier recours.</li>
<li>À préfixe égal, venant de sources différentes : la plus petite <b>distance administrative</b>.</li>
<li>À l'intérieur d'un même protocole : la plus petite <b>métrique</b>.</li>
</ol>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Métrique</b> : compare les chemins proposés par un même protocole (sauts pour RIP, coût pour OSPF).</li>
<li><b>Distance administrative</b> : compare des sources différentes pour le même préfixe. Connecté 0, statique 1, OSPF 110, RIP 120.</li>
<li>Dans les deux cas, la plus petite valeur gagne.</li></ul></div>` },
    {
      id: 'rip', title: 'Le vecteur de distance : RIP et ses pièges', html: () => `
<p class="lead">Les protocoles se rangent en deux grandes familles. La première, la plus ancienne, s'appelle <b>à vecteur de distance</b>. Son représentant le plus connu est <b>RIP</b> (Routing Information Protocol). Son principe tient en une phrase : chaque routeur dit à ses voisins ce qu'il sait, et croit ce qu'ils lui disent.</p>
<h3>Le principe : du bouche-à-oreille</h3>
<p>« Vecteur de distance », ça veut dire que pour chaque réseau, le routeur ne connaît que deux choses : une <b>distance</b> (la métrique) et une <b>direction</b> (le voisin à qui envoyer). Il ne voit pas le plan du réseau. Il sait juste « 10.3.0.0, c'est à 2 sauts, par là ».</p>
${diagRip({ net: 'réseau', ann3: 'R3 : « 10.3.0.0 à 0 saut »', ann2: 'R2 : « 10.3.0.0 à 1 saut »', t1: '10.3/16 : 2 · via R2', t2: '10.3/16 : 1 · via R3', t3: '10.3/16 : 0 · direct', note: 'Chaque routeur ajoute 1 à ce que son voisin annonce, et garde la plus petite valeur.' })}
<p>Suivons-le pas à pas, en comptant comme Cisco : la métrique d'une route, c'est le nombre de routeurs à traverser après soi. (Petite précision : dans le vrai message RIP, ce « +1 » est déjà ajouté par l'émetteur, et R3 envoie donc la valeur 1. Les tables obtenues sont les mêmes.)</p>
<ol class="steps">
<li>R3 est directement connecté à <code>10.3.0.0/16</code>. Il l'annonce à R2 : « je l'atteins à 0 saut ».</li>
<li>R2 ajoute 1 (il faut passer par R3) et inscrit : <code>10.3.0.0/16</code>, métrique 1, via R3. Puis il l'annonce à R1 : « je l'atteins à 1 saut ».</li>
<li>R1 ajoute 1 et inscrit : métrique 2, via R2.</li>
<li>Si R1 apprend un jour un autre chemin avec une métrique plus petite, il le remplace. Sinon, il garde celui-là.</li>
</ol>
<h3>Les caractéristiques de RIP</h3>
<ul>
<li><b>Métrique = nombre de sauts</b>, sans tenir compte du débit.</li>
<li><b>Limite à 15 sauts.</b> Une métrique de 16 signifie « injoignable ». RIP ne convient donc qu'aux réseaux de taille modeste. On verra que cette limite a une vraie raison d'être.</li>
<li><b>Mises à jour périodiques</b> : toutes les <b>30 secondes</b>, chaque routeur envoie <b>toute sa table</b> à ses voisins, même si rien n'a changé. C'est simple, mais bavard.</li>
<li><b>Détection des pannes lente</b> : si un voisin se tait, le routeur attend par défaut 180 secondes avant de déclarer ses routes invalides. Plusieurs minutes peuvent s'écouler avant que tout le monde soit d'accord.</li>
<li><b>Deux versions</b> : RIPv1, très ancienne, ne transmet pas les masques (elle ne gère pas le découpage en sous-réseaux du chapitre 11). RIPv2 transmet les masques et envoie ses annonces en multicast vers <code>224.0.0.9</code> plutôt qu'en broadcast.</li>
</ul>
<h3>Le gros piège : la boucle de routage</h3>
<p>Accroche-toi, c'est le passage le plus subtil du chapitre, mais il explique beaucoup de choses. Reprenons R2 et R3. Le lien entre R3 et le réseau X tombe.</p>
${diagLoop({ a1: 'R2 → R3 : « X ? Je l\'ai à 1 saut ! »', a2: 'R3 → R2 : « Alors moi, je l\'ai à 2 »', count: 'R3 : 2 → R2 : 3 → R3 : 4 → R2 : 5 → … → 16 = injoignable', note: 'Pendant tout ce temps, les paquets vers X font des allers-retours entre R2 et R3.' })}
<ol class="steps">
<li>R3 constate la panne : X n'est plus joignable pour lui.</li>
<li>Mais avant que R3 n'ait prévenu qui que ce soit, R2 envoie sa mise à jour habituelle : « X, je l'atteins à 1 saut ». R2 ne sait pas que ce chemin passait justement par R3.</li>
<li>R3 se dit : « Tiens, R2 a trouvé un chemin ! » Il inscrit X à 2 sauts, via R2.</li>
<li>Maintenant, R2 envoie ses paquets vers X à R3, et R3 les renvoie à R2. C'est une <b>boucle de routage</b>. Les paquets tournent jusqu'à ce que leur TTL tombe à 0 (tu as vu ce mécanisme avec <code>traceroute</code>).</li>
<li>Pire : à chaque échange, la métrique augmente. R3 annonce 2, R2 passe à 3, R3 à 4… C'est le <b>comptage à l'infini</b>.</li>
</ol>
<p>Voilà à quoi sert la limite de 15 : sans elle, le comptage ne s'arrêterait jamais. Avec elle, dès qu'on atteint 16, tout le monde considère X comme injoignable, et la boucle cesse.</p>
<h3>Les parades</h3>
<ul>
<li><b>Split horizon</b> (horizon partagé) : un routeur ne réannonce jamais une route par l'interface par laquelle il l'a apprise. R2 tient X de R3 ? Il ne parlera jamais de X à R3. La boucle ci-dessus devient impossible.</li>
<li><b>Empoisonnement de route</b> : quand R3 perd X, il annonce aussitôt « X à 16 », plutôt que de se taire. Tout le monde apprend la panne vite.</li>
<li><b>Mises à jour déclenchées</b> : en cas de changement, on n'attend pas les 30 secondes, on prévient tout de suite.</li>
<li><b>Hold-down</b> : pendant un moment après une panne, on se méfie des « bonnes nouvelles » concernant ce réseau.</li>
</ul>
<div class="keypoint"><b>À retenir</b><ul>
<li>Vecteur de distance : chaque routeur ne connaît qu'une distance et une direction, et fait confiance à ses voisins.</li>
<li>RIP : métrique en sauts, maximum 15 (16 = injoignable), table complète envoyée toutes les 30 s.</li>
<li>Risque : boucle de routage et comptage à l'infini. Parades : split horizon, empoisonnement, mises à jour déclenchées.</li></ul></div>` },
    {
      id: 'ospf', title: 'L\'état de liens : OSPF et l\'algorithme de Dijkstra', html: () => `
<p class="lead">La seconde famille fonctionne tout autrement. Au lieu de croire ce que disent les voisins, chaque routeur reçoit une description de <b>tout</b> le réseau et calcule lui-même ses chemins. C'est l'<b>état de liens</b>, et son représentant phare, standard dans les entreprises, est <b>OSPF</b> (Open Shortest Path First).</p>
<p>Avec RIP, c'est comme demander son chemin aux passants : « la gare ? trois rues par là ». Avec OSPF, chacun a le plan complet de la ville et trace lui-même son trajet. C'est plus de travail au départ, mais on ne se fait plus balader par une rumeur périmée.</p>
${diagOspf({ steps: [['Hello', 'trouver ses voisins', 'et rester en contact'], ['LSA', 'décrire ses liens', 'et les diffuser à tous'], ['Base LSDB', 'tous ont la même', 'carte du réseau'], ['SPF', 'Dijkstra calcule', 'les meilleurs chemins']], note: 'Les étapes 1 à 3 construisent la carte. L\'étape 4 en tire la table de routage.' })}
<h3>1. Les voisins et les paquets Hello</h3>
<p>Un routeur OSPF envoie régulièrement des paquets <b>Hello</b> sur ses interfaces, à l'adresse multicast <code>224.0.0.5</code> (par défaut toutes les 10 secondes sur un réseau Ethernet). Deux routeurs qui s'entendent et ont des réglages compatibles deviennent <b>voisins</b>, puis échangent leurs informations. Si un voisin se tait pendant 40 secondes (l'intervalle « dead »), on le considère comme disparu.</p>
<h3>2. Les LSA</h3>
<p>Chaque routeur décrit ses propres liens dans des <b>LSA</b> (Link State Advertisements) : « je suis R4, j'ai un lien vers R2 de coût 1, un lien vers R5 de coût 5, et le réseau 10.4.0.0/16 ». Ces LSA sont <b>inondées</b> : chaque routeur les retransmet à ses voisins, jusqu'à ce que tout le monde les ait. Contrairement à RIP, on n'envoie pas toute la table toutes les 30 secondes : on envoie une LSA quand quelque chose change (plus un rafraîchissement toutes les 30 minutes).</p>
<h3>3. La base de topologie (LSDB)</h3>
<p>En rassemblant toutes les LSA, chaque routeur construit la même <b>base de données d'état de liens</b> (LSDB) : la carte complète, avec tous les routeurs, tous les liens et leurs coûts. Tous les routeurs d'une même zone ont exactement la même carte.</p>
<h3>4. Le calcul SPF : l'algorithme de Dijkstra</h3>
<p>Il reste à trouver le chemin le moins coûteux vers chaque destination. OSPF utilise l'algorithme <b>SPF</b> (Shortest Path First) inventé par Edsger Dijkstra. Faisons-le à la main sur un petit réseau, du point de vue du routeur A. Les nombres sont les coûts des liens.</p>
${graph({ note: 'En vert, l\'arbre des plus courts chemins calculé par A.' }, ['AC', 'CD', 'DB', 'BE'])}
<p>La règle : on part de A avec un coût 0. À chaque tour, on <b>valide</b> le routeur non encore validé qui a le plus petit coût connu, puis on regarde ses voisins : si passer par lui est moins cher que ce qu'on connaissait, on met à jour.</p>
<table class="cmp">
<tr><th>Tour</th><th>On valide</th><th>Ce qu'on découvre</th><th>Coûts connus après le tour</th></tr>
<tr><td>1</td><td>A (0)</td><td>B = 0+10 = 10, C = 0+1 = 1</td><td>B 10 · C 1 · D ∞ · E ∞</td></tr>
<tr><td>2</td><td>C (1)</td><td>D = 1+1 = 2</td><td>B 10 · D 2 · E ∞</td></tr>
<tr><td>3</td><td>D (2)</td><td>B = 2+1 = <b>3</b> (mieux que 10 !), E = 2+5 = 7</td><td>B 3 · E 7</td></tr>
<tr><td>4</td><td>B (3)</td><td>E = 3+1 = <b>4</b> (mieux que 7)</td><td>E 4</td></tr>
<tr><td>5</td><td>E (4)</td><td>plus rien à améliorer</td><td>terminé</td></tr>
</table>
<p>Résultat : pour aller en B, A passe par C puis D (coût 3), et non par le lien direct de coût 10. Pour E, le chemin A → C → D → B → E coûte 4, contre 11 par A → B → E. Dans la table de routage de A, B, D et E ont donc tous le même prochain saut : <b>C</b>. Remarque : RIP, qui compte les sauts, aurait choisi A → B → E (2 sauts), en empruntant le lien lent.</p>
<div class="warn"><b>Le routeur ne calcule que pour lui</b> : chaque routeur fait tourner Dijkstra en se mettant lui-même à la racine. B obtiendra donc un arbre différent de celui de A, à partir de la même carte.</div>
<h3>Le coût lié à la bande passante</h3>
<p>Par défaut chez Cisco, le coût d'un lien vaut <b>bande passante de référence ÷ débit du lien</b>, avec une référence de 100 Mbit/s. Un lien à 10 Mbit/s coûte 100 ÷ 10 = <b>10</b>, un lien à 100 Mbit/s coûte <b>1</b>. Problème : un lien à 1 Gbit/s donnerait 0,1, arrondi à 1, comme le 100 Mbit/s. C'est pourquoi on relève la référence sur les réseaux modernes (par exemple à 10 000 Mbit/s, sur tous les routeurs) pour que la fibre rapide soit bien préférée.</p>
<h3>Les zones, en bref</h3>
<p>Sur un très grand réseau, la carte deviendrait énorme et chaque changement ferait recalculer tout le monde. OSPF permet donc de découper le réseau en <b>zones</b> (areas). Tous les routeurs d'une zone partagent la même carte détaillée, mais ne voient qu'un résumé des autres zones. Toutes les zones se rattachent à une zone centrale, la <b>zone 0</b> (backbone). Les routeurs à la frontière s'appellent des ABR. Sur un petit réseau, on met tout en zone 0.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>État de liens : chaque routeur a la carte complète et calcule lui-même ses chemins.</li>
<li>OSPF : Hello pour les voisins, LSA pour décrire les liens, LSDB identique pour tous, SPF (Dijkstra) pour calculer.</li>
<li>Métrique : coût = référence ÷ débit. Le chemin le moins coûteux peut traverser plus de routeurs.</li>
<li>Les zones limitent la taille de la carte. La zone 0 est le cœur.</li></ul></div>` },
    {
      id: 'protocols', title: 'RIP, OSPF, et le routage entre organisations (BGP)', html: () => `
<p class="lead">Tu connais maintenant les deux grandes familles. Prenons un peu de recul : comment se comparent-elles, et comment fonctionne Internet tout entier, qui relie des dizaines de milliers d'organisations ?</p>
${diagCompare({ rip1: '« Bouche à oreille » :', rip2: 'chacun répète ce que ses voisins disent', rip3: 'meilleur chemin = le moins de routeurs', ripA: 'simple, lent à réagir, petits réseaux', o1: '« Carte complète » :', o2: 'chacun connaît le plan de tout le réseau', o3: 'meilleur chemin = le moins coûteux', oA: 'rapide et précis, le standard en entreprise' })}
<table class="cmp">
<tr><th></th><th>RIP (vecteur de distance)</th><th>OSPF (état de liens)</th></tr>
<tr><td>Ce que voit un routeur</td><td>une distance et une direction par réseau</td><td>la carte complète de sa zone</td></tr>
<tr><td>Métrique</td><td>nombre de sauts (max 15)</td><td>coût lié au débit</td></tr>
<tr><td>Mises à jour</td><td>toute la table, toutes les 30 s</td><td>une LSA quand ça change</td></tr>
<tr><td>Convergence</td><td class="ko">lente (dizaines de secondes à minutes)</td><td class="ok">rapide (souvent moins d'une seconde à quelques secondes)</td></tr>
<tr><td>Ressources</td><td class="ok">très peu</td><td class="ko">plus de mémoire et de calcul</td></tr>
<tr><td>Taille de réseau</td><td>petit</td><td>moyen à très grand (grâce aux zones)</td></tr>
</table>
<h3>Les systèmes autonomes</h3>
<p>Internet n'est pas un seul réseau géré par quelqu'un. C'est un assemblage de dizaines de milliers de réseaux indépendants : opérateurs, hébergeurs, grandes entreprises, universités. Chacun s'appelle un <b>système autonome</b> (AS, Autonomous System) : un ensemble de réseaux géré par une même organisation, avec sa propre politique de routage. Chaque AS a un numéro, l'<b>ASN</b>.</p>
${diagAS({ igp1: 'OSPF à l\'intérieur', igp2: 'IS-IS à l\'intérieur', igp3: 'OSPF à l\'intérieur', note: 'Chaque AS choisit son IGP. Entre AS, tout le monde parle BGP. (Numéros d\'AS d\'exemple, à usage privé.)' })}
<h3>IGP et EGP</h3>
<ul>
<li>Un <b>IGP</b> (Interior Gateway Protocol) sert <b>à l'intérieur</b> d'un AS : RIP, OSPF, EIGRP, IS-IS. Son but est technique : trouver le chemin le plus rapide.</li>
<li>Un <b>EGP</b> (Exterior Gateway Protocol) sert <b>entre</b> les AS. Aujourd'hui, il n'y en a qu'un : <b>BGP</b> (Border Gateway Protocol).</li>
</ul>
<h3>BGP, conceptuellement</h3>
<p>BGP n'essaie pas d'abord de trouver le chemin le plus rapide. Il répond à des questions de <b>politique</b> et de business : « par quel opérateur je préfère faire passer mon trafic ? lequel me coûte moins cher ? à qui j'accepte de servir de transit ? ». Quelques idées clés :</p>
<ul>
<li>Deux routeurs BGP voisins ouvrent une session TCP (port 179) et s'échangent des préfixes, par exemple « le préfixe 203.0.113.0/24 est joignable chez moi ».</li>
<li>Chaque annonce porte la liste des AS traversés (l'AS_PATH). On parle de protocole à <b>vecteur de chemin</b>. Un routeur qui voit son propre numéro dans la liste rejette l'annonce : c'est ainsi que BGP évite les boucles entre AS.</li>
<li>Les administrateurs ajoutent des règles pour préférer ou refuser certaines routes.</li>
<li>La table BGP d'Internet compte aujourd'hui environ un million de préfixes IPv4. Une erreur d'annonce peut rendre un service mondial injoignable : c'est déjà arrivé à de grands sites.</li>
</ul>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box ne fait tourner aucun de ces protocoles : elle a juste une route par défaut vers ton opérateur. Mais ton opérateur, lui, fait tourner un IGP dans son propre réseau, et BGP avec les autres opérateurs pour que tes paquets trouvent leur chemin jusqu'à n'importe quel site du monde.</div>
<div data-quiz></div>`, quiz: quizProtoFr },
    {
      id: 'converge', title: 'Une panne en direct : la convergence, et le bilan', html: () => `
<p class="lead">Pour finir, mettons tout ensemble. Reprenons le réseau de la leçon OSPF, et coupons le lien entre C et D. Que se passe-t-il, seconde par seconde ?</p>
<p>Avant la panne, A envoyait tout ce qui allait vers B, D et E par C (revois le tableau de Dijkstra). Le lien C–D tombe.</p>
${diagTimeline({ ev: [['t = 0', 'le lien C–D', 'est coupé'], ['détection', 'C et D voient', 'l\'interface tomber'], ['inondation', 'C et D diffusent', 'de nouvelles LSA'], ['calcul', 'chaque routeur', 'relance Dijkstra'], ['convergé', 'nouvelles tables', 'cohérentes partout']], note: 'Si la panne est vue tout de suite, OSPF fait tout cela en moins d\'une seconde à quelques secondes.' })}
<ol class="steps">
<li><b>Détection.</b> Si le câble est directement branché entre C et D, leurs interfaces passent à « down » immédiatement. Si un switch se trouve au milieu, l'interface reste allumée : il faut alors attendre que les Hello cessent pendant l'intervalle dead (40 s par défaut). C'est pour ça qu'on règle parfois des timers plus courts.</li>
<li><b>Inondation.</b> C et D émettent de nouvelles LSA : « je n'ai plus de lien vers D », « je n'ai plus de lien vers C ». Elles se propagent à tous les routeurs.</li>
<li><b>Recalcul.</b> Chaque routeur met à jour sa LSDB et relance Dijkstra. Pour A, maintenant : B coûte 10 (lien direct), D coûte 10+1 = 11 (via B), E coûte 10+1 = 11 (via B). C reste à 1.</li>
<li><b>Nouvelle table.</b> A envoie désormais vers B, D et E par le prochain saut <b>B</b>. Le réseau a convergé.</li>
</ol>
${graph({ note: 'Après la panne : A passe désormais par le lien direct vers B, plus lent mais seul disponible.' }, ['AB', 'AC', 'DB', 'BE'], 'CD')}
<h3>Et avec RIP ?</h3>
<p>Sans mises à jour déclenchées, C et D attendraient la prochaine annonce périodique (jusqu'à 30 secondes). Si un routeur ne remarque pas la panne lui-même, il attend que les routes expirent (180 secondes par défaut). Et pendant ce temps, sans split horizon, une boucle comme celle de la leçon RIP peut apparaître. Le réseau finit par converger, mais il faut parfois plusieurs minutes. Pour un appel vidéo ou un site marchand, c'est très long.</p>
<div class="warn"><b>Ce qui se passe pendant la convergence</b> : tant que tous les routeurs ne sont pas d'accord, certains paquets sont envoyés vers un chemin qui n'existe plus et se perdent, ou tournent en boucle jusqu'à expiration de leur TTL. C'est normal et temporaire. C'est pour cela qu'on juge un protocole sur la vitesse de sa convergence.</div>
<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>Statique</b> : simple et prévisible, mais ne s'adapte pas. <b>Dynamique</b> : les routeurs découvrent les réseaux, maintiennent leurs tables, choisissent le meilleur chemin et convergent après une panne.</li>
<li><b>Métrique</b> : compare les chemins d'un même protocole. <b>Distance administrative</b> : compare des sources différentes (connecté 0, statique 1, OSPF 110, RIP 120). Le préfixe le plus long passe avant tout.</li>
<li><b>RIP</b> (vecteur de distance) : sauts, maximum 15, mises à jour toutes les 30 s. Risque de boucle et de comptage à l'infini, limité par le split horizon.</li>
<li><b>OSPF</b> (état de liens) : Hello, LSA, LSDB, Dijkstra. Coût lié au débit, zones autour de la zone 0, convergence rapide.</li>
<li><b>IGP</b> dans un système autonome, <b>BGP</b> entre systèmes autonomes, avec des règles de politique.</li></ul></div>
<p class="small">Dans le simulateur, toutes les routes sont statiques. Bon exercice : sur un réseau à plusieurs routeurs, débranche mentalement un lien et demande-toi quelles routes il faudrait réécrire à la main. C'est exactement le travail qu'un protocole dynamique t'épargnerait.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'why', title: 'Static or dynamic: why let routers decide', html: () => `
<p class="lead">In chapter 5, you wrote routes by hand. With two routers, that takes two minutes. But picture a company with fifty routers spread over several sites, and links that fail now and then. Who is going to recompute every table at three in the morning when a digger tears out a cable?</p>
<p><b>Dynamic routing</b> answers: the routers themselves. Instead of getting their routes from a human, they talk to each other using a <b>routing protocol</b>, and each one derives its own table.</p>
${diagDyn({ b1: 'R1: “I know 10.1.0.0”', b2: 'R3: “I know 10.3.0.0”', note: 'Routers announce their networks to each other and build their tables by themselves.' })}
<h3>The two approaches, honestly compared</h3>
<p>Dynamic routing isn't “better” in absolute terms. Each has its strengths, and real networks almost always mix both.</p>
<table class="cmp">
<tr><th></th><th>Static routes</th><th>Dynamic routing</th></tr>
<tr><td>Setting up</td><td class="ok">Very simple on a small network</td><td class="ko">You must understand and configure a protocol</td></tr>
<tr><td>When a link fails</td><td class="ko">Nothing changes: someone must step in by hand</td><td class="ok">Routers find another path by themselves</td></tr>
<tr><td>When the network grows</td><td class="ko">Work explodes: every new network touches every router</td><td class="ok">You declare the network on one router, the others learn it</td></tr>
<tr><td>Resources</td><td class="ok">None: no computing, no extra traffic</td><td class="ko">CPU, memory and some bandwidth for the announcements</td></tr>
<tr><td>Security, predictability</td><td class="ok">The path is exactly the one you wrote</td><td class="ko">A misconfigured (or malicious) router can announce anything, hence authenticated announcements</td></tr>
</table>
<p>In practice: a static route for the single exit of a small site (exactly what your home router does with its default route), and a dynamic protocol as soon as there are several possible paths or many networks.</p>
<h3>What a routing protocol actually does</h3>
<p>Whatever the protocol, it always carries out the same four tasks:</p>
${diagJobs({ jobs: [['Discover', 'find its neighbours', 'and their networks'], ['Maintain', 'keep the table', 'up to date'], ['Choose', 'keep the best path', 'for each network'], ['Converge', 'agree again', 'after a failure']], note: 'All this happens between routers, before a single one of your packets goes through.' })}
<ol class="steps">
<li><b>Discover remote networks.</b> Each router knows its directly connected networks from the start. It announces them to its neighbours, who announce them to theirs, and so on.</li>
<li><b>Maintain the tables.</b> A network appears, a link fails, a router reboots: the announcements change, and the tables follow.</li>
<li><b>Choose the best path.</b> If there are two ways to reach a network, the protocol compares their <b>metric</b> (next lesson) and keeps only the best one in the table.</li>
<li><b>Converge.</b> A network has <b>converged</b> when every router has a consistent view of the topology. Between the failure and convergence, packets can be lost: the faster the convergence, the better.</li>
</ol>
<div class="keypoint"><b>Key points</b><ul>
<li>A routing protocol does not carry your data. It only helps routers <b>fill their table</b>. Packet forwarding then works exactly as you learned in chapter 5.</li>
<li>Static: simple, light, predictable, but frozen. Dynamic: adapts and scales, but needs resources and rigour.</li>
<li>Both are often combined: dynamic inside, a static default route towards the exit.</li></ul></div>
<p class="small">The simulator only supports static routes: this chapter is theory. The tables you filled in by hand are exactly what a dynamic protocol would fill in by itself.</p>` },
    {
      id: 'metric', title: 'Metric and administrative distance: how the router chooses', html: () => `
<p class="lead">As soon as there are several paths, a question comes up: which one to take? And a trickier one: what if two different sources of information each offer their own route to the same network? Two notions answer these, and they often get mixed up.</p>
<h3>The metric: comparing two paths from the same protocol</h3>
<p>The <b>metric</b> is a score the protocol gives each path. The smaller it is, the better the path. Each protocol computes it its own way:</p>
<ul>
<li><b>RIP</b> counts <b>hops</b>, that is the number of routers to cross. Simple but blind: a slow 2 Mbit/s link counts as much as a 10 Gbit/s fibre.</li>
<li><b>OSPF</b> adds up a <b>cost</b> per link, computed from the bandwidth: the faster the link, the lower its cost.</li>
<li>Other protocols, such as Cisco's EIGRP, combine several criteria (bandwidth, delay).</li>
</ul>
<p>An example. To reach a network, there are two paths: the first crosses 2 routers over 10 Mbit/s links, the second crosses 4 routers over 1 Gbit/s links. RIP picks the first (2 hops versus 4). OSPF very likely picks the second, because slow links are expensive. Neither is “right” in absolute terms: they simply don't define “best” the same way.</p>
<p>If two paths have exactly the same metric, many routers keep both and share the traffic between them: this is <b>equal-cost multi-path</b> load balancing (ECMP).</p>
<h3>Administrative distance: settling between different sources</h3>
<p>The problem: a router may run RIP and OSPF at the same time, and also have a static route. If RIP says “10.5.0.0/16, 2 hops away” and OSPF says “10.5.0.0/16, cost 30”, how do you compare 2 hops and a cost of 30? You can't: they're not the same units.</p>
<p>So the router uses a <b>trust</b> score given to each source: the <b>administrative distance</b> (AD). The lowest wins. Here are Cisco's default values, the ones taught in courses:</p>
<table class="cmp">
<tr><th>Route source</th><th>Administrative distance</th></tr>
<tr><td>Directly connected network</td><td>0</td></tr>
<tr><td>Static route</td><td>1</td></tr>
<tr><td>External BGP (eBGP)</td><td>20</td></tr>
<tr><td>EIGRP (internal routes)</td><td>90</td></tr>
<tr><td>OSPF</td><td>110</td></tr>
<tr><td>RIP</td><td>120</td></tr>
<tr><td>EIGRP (external routes)</td><td>170</td></tr>
<tr><td>Internal BGP (iBGP)</td><td>200</td></tr>
</table>
${diagAD({ rip1: 'RIP announcement', rip2: '10.5.0.0/16 · 2 hops · AD 120', ospf1: 'OSPF announcement', ospf2: '10.5.0.0/16 · cost 30 · AD 110', table: 'R1 routing table', via: 'learned through OSPF', why: '110 &lt; 120: OSPF wins', note: 'You never compare 2 hops with a cost of 30: you compare trust in the source.' })}
<p>On a Cisco router, the installed line looks like <code>O 10.5.0.0/16 [110/30] via 10.0.0.2</code>. Read it left to right: <code>O</code> for OSPF, the network, then in brackets <b>[administrative distance / metric]</b>, and finally the next hop. The RIP route isn't lost: it waits in reserve, and would come back if OSPF no longer knew that network.</p>
<div class="analogy"><b>🧭 A handy trick: the floating static route</b><br>You can give a static route an administrative distance higher than the protocol's, say 130. As long as OSPF knows the network (110), the static route stays hidden. If OSPF loses it, the static route “floats up” and serves as a backup. This is widely used for a 4G backup link.</div>
<h3>The full decision order</h3>
<div class="warn"><b>The classic trap</b>: administrative distance only settles between routes to <b>exactly the same prefix</b>. If the router has a route to <code>10.5.0.0/16</code> and another to <code>10.5.3.0/24</code>, there's nothing to settle: for a packet to <code>10.5.3.7</code>, the most specific route (/24) always wins, whatever its source.</div>
<ol class="steps">
<li>The <b>longest prefix</b> first: among the routes matching the destination, the most specific (the largest /N) wins. The default route 0.0.0.0/0, which matches everything, is therefore only a last resort.</li>
<li>For the same prefix from different sources: the lowest <b>administrative distance</b>.</li>
<li>Within one protocol: the lowest <b>metric</b>.</li>
</ol>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Metric</b>: compares paths offered by the same protocol (hops for RIP, cost for OSPF).</li>
<li><b>Administrative distance</b>: compares different sources for the same prefix. Connected 0, static 1, OSPF 110, RIP 120.</li>
<li>In both cases, the lowest value wins.</li></ul></div>` },
    {
      id: 'rip', title: 'Distance vector: RIP and its traps', html: () => `
<p class="lead">Routing protocols fall into two big families. The first, and oldest, is called <b>distance vector</b>. Its best-known member is <b>RIP</b> (Routing Information Protocol). Its principle fits in one sentence: each router tells its neighbours what it knows, and believes what they tell it.</p>
<h3>The principle: word of mouth</h3>
<p>“Distance vector” means that for each network, the router only knows two things: a <b>distance</b> (the metric) and a <b>direction</b> (the neighbour to send to). It doesn't see the network map. It just knows “10.3.0.0 is 2 hops away, that way”.</p>
${diagRip({ net: 'network', ann3: 'R3: “10.3.0.0 at 0 hops”', ann2: 'R2: “10.3.0.0 at 1 hop”', t1: '10.3/16: 2 · via R2', t2: '10.3/16: 1 · via R3', t3: '10.3/16: 0 · direct', note: 'Each router adds 1 to what its neighbour announces and keeps the smallest value.' })}
<p>Let's follow it step by step, counting the Cisco way: a route's metric is the number of routers to cross after yourself. (A small detail: in the real RIP message, this “+1” is already added by the sender, so R3 actually sends the value 1. The resulting tables are the same.)</p>
<ol class="steps">
<li>R3 is directly connected to <code>10.3.0.0/16</code>. It announces it to R2: “I reach it at 0 hops”.</li>
<li>R2 adds 1 (it has to go through R3) and records: <code>10.3.0.0/16</code>, metric 1, via R3. Then it announces it to R1: “I reach it at 1 hop”.</li>
<li>R1 adds 1 and records: metric 2, via R2.</li>
<li>If R1 ever learns another path with a smaller metric, it replaces this one. Otherwise, it keeps it.</li>
</ol>
<h3>RIP's characteristics</h3>
<ul>
<li><b>Metric = hop count</b>, ignoring bandwidth.</li>
<li><b>15-hop limit.</b> A metric of 16 means “unreachable”. RIP therefore only suits modest-sized networks. We'll see this limit has a real reason to exist.</li>
<li><b>Periodic updates</b>: every <b>30 seconds</b>, each router sends its <b>whole table</b> to its neighbours, even if nothing has changed. Simple, but chatty.</li>
<li><b>Slow failure detection</b>: if a neighbour goes quiet, the router waits 180 seconds by default before declaring its routes invalid. Several minutes can pass before everyone agrees.</li>
<li><b>Two versions</b>: RIPv1, very old, doesn't carry masks (it can't handle the subnetting of chapter 11). RIPv2 carries masks and sends its announcements by multicast to <code>224.0.0.9</code> instead of broadcast.</li>
</ul>
<h3>The big trap: the routing loop</h3>
<p>Hang on, this is the subtlest part of the chapter, but it explains a lot. Back to R2 and R3. The link between R3 and network X fails.</p>
${diagLoop({ a1: 'R2 → R3: “X? I have it at 1 hop!”', a2: 'R3 → R2: “Then I have it at 2”', count: 'R3: 2 → R2: 3 → R3: 4 → R2: 5 → … → 16 = unreachable', note: 'All this time, packets to X bounce back and forth between R2 and R3.' })}
<ol class="steps">
<li>R3 notices the failure: X is no longer reachable for it.</li>
<li>But before R3 has warned anyone, R2 sends its usual update: “X, I reach it at 1 hop”. R2 doesn't know that this path went precisely through R3.</li>
<li>R3 thinks: “Oh, R2 found a path!” It records X at 2 hops, via R2.</li>
<li>Now R2 sends its packets for X to R3, and R3 sends them back to R2. This is a <b>routing loop</b>. Packets go round until their TTL drops to 0 (you saw this mechanism with <code>traceroute</code>).</li>
<li>Worse: with each exchange, the metric grows. R3 announces 2, R2 goes to 3, R3 to 4… This is <b>counting to infinity</b>.</li>
</ol>
<p>That's what the 15 limit is for: without it, the counting would never stop. With it, as soon as 16 is reached, everyone considers X unreachable, and the loop ends.</p>
<h3>The countermeasures</h3>
<ul>
<li><b>Split horizon</b>: a router never advertises a route back out of the interface it learned it on. R2 got X from R3? It will never talk about X to R3. The loop above becomes impossible.</li>
<li><b>Route poisoning</b>: when R3 loses X, it immediately announces “X at 16” instead of staying silent. Everyone learns about the failure quickly.</li>
<li><b>Triggered updates</b>: when something changes, don't wait 30 seconds, warn right away.</li>
<li><b>Hold-down</b>: for a while after a failure, be wary of “good news” about that network.</li>
</ul>
<div class="keypoint"><b>Key points</b><ul>
<li>Distance vector: each router only knows a distance and a direction, and trusts its neighbours.</li>
<li>RIP: metric in hops, maximum 15 (16 = unreachable), full table sent every 30 s.</li>
<li>Risk: routing loop and counting to infinity. Countermeasures: split horizon, poisoning, triggered updates.</li></ul></div>` },
    {
      id: 'ospf', title: 'Link state: OSPF and Dijkstra\'s algorithm', html: () => `
<p class="lead">The second family works quite differently. Instead of believing what neighbours say, each router receives a description of the <b>whole</b> network and computes its paths itself. This is <b>link state</b>, and its flagship protocol, the standard in companies, is <b>OSPF</b> (Open Shortest Path First).</p>
<p>With RIP, it's like asking passers-by for directions: “the station? three streets that way”. With OSPF, everyone has the full city map and plans their own route. More work up front, but nobody gets misled by an outdated rumour.</p>
${diagOspf({ steps: [['Hello', 'find neighbours', 'and stay in touch'], ['LSA', 'describe its links', 'and flood them'], ['LSDB', 'everyone has', 'the same map'], ['SPF', 'Dijkstra computes', 'the best paths']], note: 'Steps 1 to 3 build the map. Step 4 turns it into the routing table.' })}
<h3>1. Neighbours and Hello packets</h3>
<p>An OSPF router regularly sends <b>Hello</b> packets on its interfaces, to the multicast address <code>224.0.0.5</code> (by default every 10 seconds on an Ethernet network). Two routers that hear each other and have compatible settings become <b>neighbours</b>, then exchange their information. If a neighbour stays silent for 40 seconds (the “dead” interval), it's considered gone.</p>
<h3>2. LSAs</h3>
<p>Each router describes its own links in <b>LSAs</b> (Link State Advertisements): “I'm R4, I have a link to R2 with cost 1, a link to R5 with cost 5, and network 10.4.0.0/16”. These LSAs are <b>flooded</b>: each router passes them on to its neighbours until everyone has them. Unlike RIP, you don't send the whole table every 30 seconds: you send an LSA when something changes (plus a refresh every 30 minutes).</p>
<h3>3. The topology database (LSDB)</h3>
<p>By gathering all the LSAs, each router builds the same <b>link-state database</b> (LSDB): the complete map, with every router, every link and their costs. All routers in the same area have exactly the same map.</p>
<h3>4. The SPF computation: Dijkstra's algorithm</h3>
<p>What remains is finding the cheapest path to each destination. OSPF uses the <b>SPF</b> (Shortest Path First) algorithm invented by Edsger Dijkstra. Let's run it by hand on a small network, from router A's point of view. The numbers are link costs.</p>
${graph({ note: 'In green, the shortest-path tree computed by A.' }, ['AC', 'CD', 'DB', 'BE'])}
<p>The rule: start from A with cost 0. Each round, <b>confirm</b> the not-yet-confirmed router with the smallest known cost, then look at its neighbours: if going through it is cheaper than what you knew, update.</p>
<table class="cmp">
<tr><th>Round</th><th>Confirm</th><th>What we discover</th><th>Known costs after the round</th></tr>
<tr><td>1</td><td>A (0)</td><td>B = 0+10 = 10, C = 0+1 = 1</td><td>B 10 · C 1 · D ∞ · E ∞</td></tr>
<tr><td>2</td><td>C (1)</td><td>D = 1+1 = 2</td><td>B 10 · D 2 · E ∞</td></tr>
<tr><td>3</td><td>D (2)</td><td>B = 2+1 = <b>3</b> (better than 10!), E = 2+5 = 7</td><td>B 3 · E 7</td></tr>
<tr><td>4</td><td>B (3)</td><td>E = 3+1 = <b>4</b> (better than 7)</td><td>E 4</td></tr>
<tr><td>5</td><td>E (4)</td><td>nothing left to improve</td><td>done</td></tr>
</table>
<p>Result: to reach B, A goes through C then D (cost 3), not through the direct link costing 10. For E, the path A → C → D → B → E costs 4, versus 11 via A → B → E. In A's routing table, B, D and E therefore all have the same next hop: <b>C</b>. Note: RIP, which counts hops, would have picked A → B → E (2 hops), using the slow link.</p>
<div class="warn"><b>A router only computes for itself</b>: each router runs Dijkstra with itself as the root. B will therefore get a different tree from A's, from the same map.</div>
<h3>Cost linked to bandwidth</h3>
<p>By default on Cisco, a link's cost is <b>reference bandwidth ÷ link speed</b>, with a 100 Mbit/s reference. A 10 Mbit/s link costs 100 ÷ 10 = <b>10</b>, a 100 Mbit/s link costs <b>1</b>. The catch: a 1 Gbit/s link would give 0.1, rounded up to 1, same as 100 Mbit/s. That's why the reference is raised on modern networks (for example to 10,000 Mbit/s, on every router) so that fast fibre is clearly preferred.</p>
<h3>Areas, briefly</h3>
<p>On a very large network, the map would become huge and every change would make everyone recompute. So OSPF lets you split the network into <b>areas</b>. All routers in an area share the same detailed map, but only see a summary of the other areas. Every area attaches to a central one, <b>area 0</b> (the backbone). Routers on the border are called ABRs. On a small network, everything goes in area 0.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Link state: each router has the full map and computes its own paths.</li>
<li>OSPF: Hello for neighbours, LSAs to describe links, the same LSDB for all, SPF (Dijkstra) to compute.</li>
<li>Metric: cost = reference ÷ speed. The cheapest path may cross more routers.</li>
<li>Areas limit the size of the map. Area 0 is the core.</li></ul></div>` },
    {
      id: 'protocols', title: 'RIP, OSPF, and routing between organisations (BGP)', html: () => `
<p class="lead">You now know the two big families. Let's step back: how do they compare, and how does the whole Internet work, linking tens of thousands of organisations?</p>
${diagCompare({ rip1: '“Word of mouth”:', rip2: 'each repeats what its neighbours say', rip3: 'best path = fewest routers', ripA: 'simple, slow to react, small networks', o1: '“Full map”:', o2: 'each knows the whole network\'s layout', o3: 'best path = lowest cost', oA: 'fast and precise, the company standard' })}
<table class="cmp">
<tr><th></th><th>RIP (distance vector)</th><th>OSPF (link state)</th></tr>
<tr><td>What a router sees</td><td>a distance and a direction per network</td><td>the full map of its area</td></tr>
<tr><td>Metric</td><td>hop count (max 15)</td><td>cost linked to speed</td></tr>
<tr><td>Updates</td><td>the whole table every 30 s</td><td>an LSA when something changes</td></tr>
<tr><td>Convergence</td><td class="ko">slow (tens of seconds to minutes)</td><td class="ok">fast (often under a second to a few seconds)</td></tr>
<tr><td>Resources</td><td class="ok">very few</td><td class="ko">more memory and computing</td></tr>
<tr><td>Network size</td><td>small</td><td>medium to very large (thanks to areas)</td></tr>
</table>
<h3>Autonomous systems</h3>
<p>The Internet isn't one network run by someone. It's an assembly of tens of thousands of independent networks: operators, hosting companies, large firms, universities. Each one is called an <b>autonomous system</b> (AS): a set of networks run by a single organisation, with its own routing policy. Each AS has a number, the <b>ASN</b>.</p>
${diagAS({ igp1: 'OSPF inside', igp2: 'IS-IS inside', igp3: 'OSPF inside', note: 'Each AS picks its own IGP. Between ASes, everyone speaks BGP. (Example AS numbers, for private use.)' })}
<h3>IGP and EGP</h3>
<ul>
<li>An <b>IGP</b> (Interior Gateway Protocol) works <b>inside</b> an AS: RIP, OSPF, EIGRP, IS-IS. Its goal is technical: find the fastest path.</li>
<li>An <b>EGP</b> (Exterior Gateway Protocol) works <b>between</b> ASes. Today there's only one: <b>BGP</b> (Border Gateway Protocol).</li>
</ul>
<h3>BGP, conceptually</h3>
<p>BGP doesn't primarily try to find the fastest path. It answers questions of <b>policy</b> and business: “which operator do I prefer to send my traffic through? which one costs me less? for whom do I agree to provide transit?”. A few key ideas:</p>
<ul>
<li>Two neighbouring BGP routers open a TCP session (port 179) and exchange prefixes, for example “prefix 203.0.113.0/24 can be reached through me”.</li>
<li>Each announcement carries the list of ASes crossed (the AS_PATH). It's called a <b>path vector</b> protocol. A router that sees its own number in the list rejects the announcement: that's how BGP avoids loops between ASes.</li>
<li>Administrators add rules to prefer or refuse certain routes.</li>
<li>The Internet's BGP table today holds about a million IPv4 prefixes. A wrong announcement can make a global service unreachable: it has already happened to big websites.</li>
</ul>
<div class="reallife"><b>🏡 At home</b><br>Your home router runs none of these protocols: it just has a default route to your provider. But your provider runs an IGP inside its own network, and BGP with other operators, so that your packets find their way to any site in the world.</div>
<div data-quiz></div>`, quiz: quizProtoEn },
    {
      id: 'converge', title: 'A live failure: convergence, and the wrap-up', html: () => `
<p class="lead">To finish, let's put it all together. Take the network from the OSPF lesson and cut the link between C and D. What happens, second by second?</p>
<p>Before the failure, A sent everything for B, D and E through C (look back at the Dijkstra table). The C–D link goes down.</p>
${diagTimeline({ ev: [['t = 0', 'the C–D link', 'is cut'], ['detection', 'C and D see', 'the interface drop'], ['flooding', 'C and D send', 'new LSAs'], ['computing', 'every router', 'reruns Dijkstra'], ['converged', 'new tables', 'consistent everywhere']], note: 'If the failure is seen at once, OSPF does all this in under a second to a few seconds.' })}
<ol class="steps">
<li><b>Detection.</b> If the cable runs directly between C and D, their interfaces go “down” immediately. If there's a switch in between, the interface stays up: you then have to wait for the Hellos to stop for the dead interval (40 s by default). That's why shorter timers are sometimes configured.</li>
<li><b>Flooding.</b> C and D send new LSAs: “I no longer have a link to D”, “I no longer have a link to C”. They spread to every router.</li>
<li><b>Recomputing.</b> Each router updates its LSDB and reruns Dijkstra. For A, now: B costs 10 (direct link), D costs 10+1 = 11 (via B), E costs 10+1 = 11 (via B). C stays at 1.</li>
<li><b>New table.</b> A now sends towards B, D and E via next hop <b>B</b>. The network has converged.</li>
</ol>
${graph({ note: 'After the failure: A now uses the direct link to B, slower but the only one left.' }, ['AB', 'AC', 'DB', 'BE'], 'CD')}
<h3>And with RIP?</h3>
<p>Without triggered updates, C and D would wait for the next periodic announcement (up to 30 seconds). If a router doesn't notice the failure itself, it waits for routes to expire (180 seconds by default). And meanwhile, without split horizon, a loop like the one in the RIP lesson can appear. The network does converge in the end, but it can take several minutes. For a video call or an online shop, that's a very long time.</p>
<div class="warn"><b>What happens during convergence</b>: until all routers agree, some packets are sent down a path that no longer exists and get lost, or loop until their TTL expires. That's normal and temporary. It's why a protocol is judged on how fast it converges.</div>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li><b>Static</b>: simple and predictable, but doesn't adapt. <b>Dynamic</b>: routers discover networks, maintain their tables, choose the best path and converge after a failure.</li>
<li><b>Metric</b>: compares paths from the same protocol. <b>Administrative distance</b>: compares different sources (connected 0, static 1, OSPF 110, RIP 120). The longest prefix comes before everything.</li>
<li><b>RIP</b> (distance vector): hops, maximum 15, updates every 30 s. Risk of loops and counting to infinity, limited by split horizon.</li>
<li><b>OSPF</b> (link state): Hello, LSA, LSDB, Dijkstra. Cost linked to speed, areas around area 0, fast convergence.</li>
<li><b>IGP</b> inside an autonomous system, <b>BGP</b> between autonomous systems, with policy rules.</li></ul></div>
<p class="small">In the simulator, all routes are static. A good exercise: on a network with several routers, mentally unplug a link and ask yourself which routes you'd have to rewrite by hand. That's exactly the work a dynamic protocol would save you.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'dynrouting', icon: '🗺️', part: 2,
  title: { fr: 'Le routage dynamique', en: 'Dynamic routing' },
  summary: { fr: 'Quand les routeurs construisent eux-mêmes leurs tables et contournent les pannes : métrique, distance administrative, RIP, OSPF et Dijkstra, BGP et la convergence.', en: 'When routers build their own tables and route around failures: metric, administrative distance, RIP, OSPF and Dijkstra, BGP and convergence.' },
  lessons: LESSONS,
};
