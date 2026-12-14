// Chapitre 5 — Le routage : tables de routage, routes statiques, route de retour, route par défaut
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { threeNetworks } from './scenes.js';

const diagTable = L => svg(680, 250, `
  ${zone(10, 20, 200, 210, C.blue, '192.168.1.0/24')}${zone(470, 20, 200, 210, C.green, '192.168.2.0/24')}
  ${cable(110, 150, 340, 150)}${cable(340, 150, 570, 150)}
  ${dev('pc', 110, 110, 'PC', '', 50)}${dev('router', 340, 150, L.router, '', 60)}${dev('pc', 570, 110, 'PC', '', 50)}
  ${txt(275, 140, 'eth0', { size: 11, fill: C.blue, weight: 700 })}${txt(405, 140, 'eth1', { size: 11, fill: C.green, weight: 700 })}
  ${box(220, 22, 240, 78, '#fff', '#cbd5e1', 10)}${txt(340, 42, L.table, { weight: 700, size: 12 })}
  ${txt(232, 64, '192.168.1.0/24 → eth0', { anchor: 'start', mono: true, size: 11, fill: C.blue })}${txt(232, 86, '192.168.2.0/24 → eth1', { anchor: 'start', mono: true, size: 11, fill: C.green })}
  ${txt(340, 222, L.auto, { size: 11.5, fill: C.slate })}
`);

const diagStatic = L => svg(680, 260, `
  ${zone(8, 30, 170, 170, C.blue, '192.168.1.0')}${zone(255, 30, 170, 170, C.purple, '10.0.0.0')}${zone(502, 30, 170, 170, C.green, '192.168.3.0')}
  ${cable(90, 120, 215, 120)}${cable(215, 120, 465, 120)}${cable(465, 120, 590, 120)}
  ${dev('pc', 90, 120, 'PC-A', '', 50)}${dev('router', 215, 120, 'R1', '', 54)}${dev('router', 465, 120, 'R2', '', 54)}${dev('pc', 590, 120, 'PC-C', '', 50)}
  ${txt(215, 82, '?', { size: 26, weight: 800, fill: C.red })}
  ${box(80, 212, 520, 38, '#fff7ed', '#fdba74', 10)}${txt(340, 236, L.route, { mono: true, size: 12, weight: 700, fill: '#9a3412' })}
`);

const diagReturn = L => svg(680, 240, `
  ${cable(70, 110, 610, 110)}
  ${dev('pc', 70, 110, 'PC-A', '', 50)}${dev('router', 250, 110, 'R1', '', 54)}${dev('router', 430, 110, 'R2', '', 54)}${dev('pc', 610, 110, 'PC-C', '', 50)}
  ${arrow(90, 66, 590, 66, 'green', { dash: false })}${txt(340, 54, L.go, { size: 11.5, weight: 700, fill: C.green })}
  ${arrow(590, 158, 450, 158, 'red', { dash: false })}${txt(452, 152, '✘', { size: 18, weight: 800, fill: C.red, anchor: 'end' })}
  ${txt(340, 192, L.back, { size: 11.5, weight: 700, fill: C.red })}${txt(340, 216, L.fix, { size: 11.5, fill: C.slate })}
`);

const LESSONS = {
  fr: [
    {
      id: 'table', title: 'La table de routage', html: () => `
<p>Jusqu'ici, le routeur faisait un peu figure de boîte magique : on lui confie un paquet, il se débrouille. Ouvrons la boîte. Pour chaque paquet, il consulte sa <b>table de routage</b> : une liste « pour aller vers tel réseau, sors par telle interface ».</p>
${diagTable({ router: 'Routeur', table: 'Table de routage', auto: 'Ces deux lignes sont créées automatiquement : ce sont ses réseaux « directement connectés ».' })}
<div class="analogy"><b>🪧 Comme les panneaux d'un carrefour</b><br>À un carrefour, des panneaux indiquent « Ville A ← », « Ville B → ». Le routeur est ce carrefour, et sa table de routage ce sont les panneaux. Il ne connaît pas le chemin complet : il sait juste vers quelle sortie envoyer le paquet.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un routeur connaît automatiquement les réseaux sur lesquels il a une interface configurée.</li>
<li>Pour les autres, il faut le lui dire : ce sont les <b>routes</b>.</li>
<li>Les PC aussi ont une table de routage, très simple : « ma rue → direct », « tout le reste → passerelle ». Essaie <code>route</code> dans un terminal.</li></ul></div>` },
    {
      id: 'static', title: 'Les routes statiques', html: () => `
<p>Ajoutons un troisième réseau. <b>R1</b> connaît <code>192.168.1.0</code> et <code>10.0.0.0</code> (ses interfaces), mais il n'a <b>aucune idée</b> de l'existence de <code>192.168.3.0</code>, qui est derrière R2.</p>
${diagStatic({ route: 'Sur R1 : 192.168.3.0 / 255.255.255.0 → via 10.0.0.2' })}
<p>On lui ajoute une <b>route statique</b> : « pour aller vers <code>192.168.3.0/24</code>, donne le paquet à <code>10.0.0.2</code> » (l'adresse de R2 dans le réseau qu'ils partagent).</p>
<div class="keypoint"><b>Une route = 3 informations</b><ul>
<li><b>Réseau destination</b> : <code>192.168.3.0</code></li><li><b>Masque</b> : <code>255.255.255.0</code></li>
<li><b>Prochain saut</b> : l'IP du routeur voisin, qui doit être dans un réseau <b>directement connecté</b> (ici <code>10.0.0.2</code>).</li></ul></div>
<p class="small">Dans le simulateur : sélectionne le routeur en mode Conception, section « Routes statiques », bouton « + Ajouter une route ».</p>` },
    {
      id: 'return', title: 'La route de retour et la route par défaut', html: () => `
<p>Le piège n°1 du routage : <b>un ping est un aller-retour</b>. Si R1 sait aller vers PC-C mais que <b>R2 ne sait pas revenir</b> vers PC-A, la réponse est perdue, et le ping échoue quand même. Tu tomberas dedans, c'est presque un passage obligé : l'important est de savoir y penser.</p>
${diagReturn({ go: 'Aller : R1 a une route vers 192.168.3.0 ✔', back: 'Retour : R2 ne connaît pas 192.168.1.0 → réponse jetée', fix: 'Solution : sur R2, route 192.168.1.0/24 via 10.0.0.1' })}
<div class="keypoint"><b>La route par défaut</b><br>Une route avec destination <code>0.0.0.0</code> et masque <code>0.0.0.0</code> veut dire « <b>pour tout le reste</b> ». Le routeur l'utilise quand aucune autre route ne correspond. C'est exactement ce qu'est la « passerelle » d'un PC.</div>
<div class="analogy"><b>🛣️ « Toutes directions »</b><br>Les panneaux indiquent quelques villes proches, et un dernier panneau dit « <b>Toutes directions</b> ». Si ta destination n'est sur aucun panneau, tu suis celui-là.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Trois réseaux, deux routeurs, aucune route : à toi de les ajouter pour que PC-A et PC-C se pingent.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'table', title: 'The routing table', html: () => `
<p>So far the router has been a bit of a magic box: you hand it a packet and it sorts things out. Let's open the box. For each packet, it looks up its <b>routing table</b>: a list saying “to reach this network, go out of this interface”.</p>
${diagTable({ router: 'Router', table: 'Routing table', auto: 'These two lines are created automatically: they are its “directly connected” networks.' })}
<div class="analogy"><b>🪧 Like signposts at a crossroads</b><br>At a crossroads, signs say “Town A ←”, “Town B →”. The router is the crossroads and its routing table is the signs. It does not know the whole route: it only knows which exit to send the packet to.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>A router automatically knows the networks on which it has a configured interface.</li>
<li>For the others, you have to tell it: these are <b>routes</b>.</li>
<li>PCs have a routing table too, a very simple one: “my street → direct”, “everything else → gateway”. Try <code>route</code> in a terminal.</li></ul></div>` },
    {
      id: 'static', title: 'Static routes', html: () => `
<p>Let's add a third network. <b>R1</b> knows <code>192.168.1.0</code> and <code>10.0.0.0</code> (its interfaces), but has <b>no idea</b> that <code>192.168.3.0</code>, behind R2, exists.</p>
${diagStatic({ route: 'On R1: 192.168.3.0 / 255.255.255.0 → via 10.0.0.2' })}
<p>We add a <b>static route</b>: “to reach <code>192.168.3.0/24</code>, hand the packet to <code>10.0.0.2</code>” (R2's address on the network they share).</p>
<div class="keypoint"><b>A route = 3 pieces of information</b><ul>
<li><b>Destination network</b>: <code>192.168.3.0</code></li><li><b>Mask</b>: <code>255.255.255.0</code></li>
<li><b>Next hop</b>: the neighbouring router's IP, which must be on a <b>directly connected</b> network (here <code>10.0.0.2</code>).</li></ul></div>
<p class="small">In the simulator: select the router in Design mode, “Static routes” section, “+ Add a route” button.</p>` },
    {
      id: 'return', title: 'The return route and the default route', html: () => `
<p>Routing trap number one: <b>a ping is a round trip</b>. If R1 knows how to reach PC-C but <b>R2 does not know the way back</b> to PC-A, the reply is lost and the ping still fails. You will fall into this one, it's almost a rite of passage: what matters is learning to think of it.</p>
${diagReturn({ go: 'Way there: R1 has a route to 192.168.3.0 ✔', back: 'Way back: R2 doesn\'t know 192.168.1.0 → reply dropped', fix: 'Fix: on R2, route 192.168.1.0/24 via 10.0.0.1' })}
<div class="keypoint"><b>The default route</b><br>A route with destination <code>0.0.0.0</code> and mask <code>0.0.0.0</code> means “<b>for everything else</b>”. The router uses it when no other route matches. That is exactly what a PC's “gateway” is.</div>
<div class="analogy"><b>🛣️ “All directions”</b><br>Signs list a few nearby towns, and one last sign says “<b>All directions</b>”. If your destination is on no sign, you follow that one.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Three networks, two routers, no routes: add them so that PC-A and PC-C can ping each other.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'routing', icon: '🪧',
  title: { fr: 'Le routage', en: 'Routing' },
  summary: { fr: 'Comment les routeurs savent où envoyer les paquets : tables de routage, routes statiques et le piège de la route de retour.', en: 'How routers know where to send packets: routing tables, static routes and the return-route trap.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : tracer la route', en: 'Exercise: building the route' },
      text: { fr: 'PC-A (192.168.1.10) et PC-C (192.168.3.10) ne peuvent pas se joindre : les routeurs ne connaissent pas le réseau de l\'autre côté. Ajoute une route statique sur Routeur1 ET sur Routeur2 (pense au retour !), puis vérifie avec « ping 192.168.3.10 » depuis PC-A.', en: 'PC-A (192.168.1.10) and PC-C (192.168.3.10) cannot reach each other: the routers don\'t know the network on the other side. Add a static route on Router1 AND on Router2 (think about the way back!), then check with “ping 192.168.3.10” from PC-A.' },
      build: (topo, t) => threeNetworks(topo, t, false),
    },
  },
};
