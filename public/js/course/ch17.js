// Chapitre 17 — Les boucles et le Spanning Tree
import { svg, txt, box, cable, arrow, envelope, dev, C } from './kit.js';

// ---------- Petits outils locaux ----------
const badge = (x, y, s, col) => `<circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="2"/>${txt(x, y + 4, s, { size: 11, weight: 800, fill: '#fff' })}`;
const dashed = (x1, y1, x2, y2, col = '#cbd5e1') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round"/>`;
const cross = (x, y) => `<path d="M${x - 10} ${y - 10} L${x + 10} ${y + 10} M${x + 10} ${y - 10} L${x - 10} ${y + 10}" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`;

// ---------- Schémas ----------

// Pourquoi la redondance : un arbre simple vs un triangle
const diagRedundancy = L => {
  const panel = (ox, title, extra) => `
    ${txt(ox + 165, 22, title, { size: 12, weight: 700, fill: extra ? C.green : C.red })}
    ${cable(ox + 165, 70, ox + 80, 180)}${extra ? cable(ox + 80, 180, ox + 250, 180) : ''}${dashed(ox + 165, 70, ox + 250, 180, C.red)}
    ${cross(ox + 207, 125)}
    ${dev('switch', ox + 165, 65, 'A', '', 48)}${dev('switch', ox + 80, 180, 'B', '', 48)}${dev('switch', ox + 250, 180, 'C', '', 48)}
    ${extra ? arrow(ox + 230, 205, ox + 100, 205, 'green', { dash: false }) + arrow(ox + 72, 150, ox + 140, 80, 'green', { dash: false }) : ''}
    ${txt(ox + 165, 248, extra ? L.ok : L.ko, { size: 11.5, fill: extra ? C.green : C.red, weight: 700 })}`;
  return svg(680, 260, `${panel(0, L.t1, false)}<line x1="340" y1="10" x2="340" y2="250" stroke="#e2e8f0" stroke-width="2"/>${panel(340, L.t2, true)}`);
};

// La tempête de broadcast (boucle) ou le réseau apaisé (lien bloqué)
const diagLoop = (L, blocked) => svg(680, 250, `
  ${cable(200, 70, 480, 70)}${cable(200, 70, 340, 200)}
  ${blocked ? `${dashed(480, 70, 340, 200)}${txt(440, 150, '✋', { size: 22 })}` : cable(480, 70, 340, 200)}
  ${dev('switch', 200, 70, 'A' + (blocked ? ' 👑' : ''), '', 58)}${dev('switch', 480, 70, 'B', '', 58)}${dev('switch', 340, 200, 'C', '', 58)}
  ${blocked ? '' : `${arrow(240, 50, 440, 50, 'red', { dash: false })}${arrow(470, 100, 370, 180, 'red', { dash: false })}${arrow(310, 180, 210, 100, 'red', { dash: false })}`}
  ${txt(590, 120, blocked ? L.ok : L.storm, { size: 12, weight: 700, fill: blocked ? C.green : C.red })}
  ${txt(590, 140, blocked ? L.ok2 : L.storm2, { size: 11, fill: C.slate })}
`);

// L'instabilité de la table MAC
const diagFlap = L => svg(680, 290, `
  ${cable(90, 70, 200, 70)}${cable(200, 70, 480, 70)}${cable(200, 70, 340, 200)}${cable(480, 70, 340, 200)}
  ${dev('pc', 90, 70, 'X', '', 44)}
  ${dev('switch', 200, 70, 'A', '', 54)}${dev('switch', 480, 70, 'B', '', 54)}${dev('switch', 340, 200, 'C', '', 54)}
  ${txt(280, 160, 'port 1', { size: 11, mono: true, fill: C.slate, anchor: 'end' })}${txt(400, 160, 'port 2', { size: 11, mono: true, fill: C.slate, anchor: 'start' })}
  ${envelope(260, 125, C.red)}${envelope(420, 125, C.red)}
  ${box(490, 160, 180, 96, '#fff', '#cbd5e1', 10)}${txt(580, 180, L.table, { size: 11.5, weight: 700 })}
  ${txt(504, 202, 'X → port 1', { anchor: 'start', mono: true, size: 11, fill: C.slate })}
  ${txt(504, 222, 'X → port 2  ⚠', { anchor: 'start', mono: true, size: 11, fill: C.red })}
  ${txt(504, 242, 'X → port 1  ⚠', { anchor: 'start', mono: true, size: 11, fill: C.red })}
  ${txt(340, 282, L.caption, { size: 11, fill: C.muted })}
`);

// L'élection du pont racine
const diagElection = (L, prios) => {
  const sw = [['SW1', 120, '00:1A:2B:00:00:0C'], ['SW2', 340, '00:1A:2B:00:00:05'], ['SW3', 560, '00:1A:2B:00:00:21']];
  const bid = sw.map(([, , m], i) => [prios[i], m]);
  let win = 0;
  bid.forEach((b, i) => { if (b[0] < bid[win][0] || (b[0] === bid[win][0] && b[1] < bid[win][1])) win = i; });
  return svg(680, 210, `
    ${sw.map(([n, x, m], i) => `${dev('switch', x, 60, n + (i === win ? ' 👑' : ''), '', 52)}
      ${box(x - 95, 112, 190, 54, i === win ? '#dcfce7' : '#f8fafc', i === win ? C.green : '#cbd5e1', 8)}
      ${txt(x, 133, L.prio + ' ' + prios[i], { size: 11, weight: 700, fill: prios[i] !== 32768 ? C.purple : C.slate })}
      ${txt(x, 153, 'MAC ' + m, { size: 10.5, mono: true, fill: C.slate })}`).join('')}
    ${txt(340, 195, L.caption, { size: 11.5, weight: 700, fill: C.green })}
  `);
};

// La propagation des BPDU et du coût
const diagBpdu = L => svg(680, 200, `
  ${cable(100, 130, 580, 130)}
  ${dev('switch', 100, 130, 'SW1 👑', '', 52)}${dev('switch', 340, 130, 'SW2', '', 52)}${dev('switch', 580, 130, 'SW3', '', 52)}
  ${box(130, 22, 180, 52, '#ede9fe', C.purple, 8)}${txt(220, 42, L.b1a, { size: 11, weight: 700, fill: C.purple })}${txt(220, 62, L.b1b, { size: 11, fill: C.slate })}
  ${box(370, 22, 180, 52, '#ede9fe', C.purple, 8)}${txt(460, 42, L.b2a, { size: 11, weight: 700, fill: C.purple })}${txt(460, 62, L.b2b, { size: 11, fill: C.slate })}
  ${arrow(140, 100, 300, 100, 'purple', { dash: false })}${arrow(380, 100, 540, 100, 'purple', { dash: false })}
  ${txt(220, 150, L.c, { size: 10.5, fill: C.muted })}${txt(460, 150, L.c, { size: 10.5, fill: C.muted })}
`);

// L'exemple chiffré : coûts et rôles des ports (normal ou après panne de SW1–SW2)
const diagCost = (L, failed) => {
  const A = [170, 70], B = [510, 70], S = [340, 210];
  return svg(680, 300, `
    ${failed ? dashed(...A, ...B, '#fca5a5') + cross(340, 70) : cable(...A, ...B)}
    ${cable(...B, ...S)}
    ${failed ? cable(...A, ...S) : dashed(...A, ...S)}
    ${dev('switch', ...A, 'SW1 👑', '', 56)}${dev('switch', ...B, 'SW2', '', 56)}${dev('switch', ...S, 'SW3', '', 56)}
    ${txt(340, 96, '1 Gbit/s · ' + L.cost + ' 4', { size: 11, fill: C.slate })}
    ${txt(452, 172, '1 Gbit/s · ' + L.cost + ' 4', { size: 11, fill: C.slate, anchor: 'start' })}
    ${txt(228, 172, '100 Mbit/s · ' + L.cost + ' 19', { size: 11, fill: C.slate, anchor: 'end' })}
    ${failed ? '' : badge(235, 52, 'D', C.blue) + badge(445, 52, 'R', C.green)}
    ${badge(468, 130, failed ? 'R' : 'D', failed ? C.green : C.blue)}${badge(395, 190, failed ? 'D' : 'R', failed ? C.blue : C.green)}
    ${badge(212, 131, 'D', C.blue)}${badge(285, 190, failed ? 'R' : 'B', failed ? C.green : C.red)}
    ${txt(620, 210, failed ? L.c2f : L.c2, { size: 11, fill: C.slate, anchor: 'middle' })}
    ${txt(620, 228, failed ? L.c3f : L.c3, { size: 11, fill: C.slate, anchor: 'middle' })}
    ${txt(340, 290, L.legend, { size: 11, fill: C.muted })}
  `);
};

// Les états d'un port en STP classique
const diagStates = L => {
  const seg = (x, w, col, n, d) => `${box(x, 50, w, 56, col + '22', col, 6)}${txt(x + w / 2, 74, n, { size: 12, weight: 700, fill: col })}${txt(x + w / 2, 94, d, { size: 11, fill: C.slate })}`;
  return svg(680, 190, `
    ${seg(30, 180, C.red, L.blk, 'max age : 20 s')}${seg(215, 135, C.orange, L.lis, '15 s')}${seg(355, 135, C.yellow, L.lrn, '15 s')}${seg(495, 155, C.green, L.fwd, L.fwdD)}
    <path d="M30 118 v8 h460 v-8" fill="none" stroke="${C.slate}" stroke-width="2"/>
    ${txt(260, 144, L.total, { size: 11.5, weight: 700, fill: C.slate })}
    ${txt(340, 30, L.title, { size: 12, weight: 700 })}
    ${txt(340, 175, L.note, { size: 11, fill: C.muted })}
  `);
};

// ---------- Quiz ----------

const quizLoopFr = [
  { q: 'Pourquoi une boucle entre switchs est-elle si grave, alors qu\'une boucle entre routeurs l\'est moins ?', a: ['Les trames Ethernet n\'ont pas de TTL : rien ne les arrête', 'Les switchs sont plus lents', 'Les routeurs ne font jamais de boucles'], ok: 0, why: 'Un paquet IP meurt quand son TTL tombe à 0 (chapitre 4). Une trame Ethernet, elle, peut tourner indéfiniment, et chaque broadcast est recopié à chaque tour.' },
  { q: 'Dans une boucle, le switch C voit arriver les trames de X tantôt par le port 1, tantôt par le port 2. Quel problème cela crée-t-il ?', a: ['La table MAC change sans arrêt et les trames vers X partent du mauvais côté', 'X change d\'adresse IP', 'Aucun, le switch choisit le port le plus rapide'], ok: 0, why: 'Le switch apprend l\'adresse source de chaque trame reçue. Si les copies arrivent par deux ports, il réécrit son entrée en permanence : c\'est l\'instabilité de la table MAC.' },
];
const quizLoopEn = [
  { q: 'Why is a loop between switches so serious, while a loop between routers is less so?', a: ['Ethernet frames have no TTL: nothing stops them', 'Switches are slower', 'Routers never loop'], ok: 0, why: 'An IP packet dies when its TTL reaches 0 (chapter 4). An Ethernet frame can circle forever, and each broadcast is copied on every lap.' },
  { q: 'In a loop, switch C sees X\'s frames arrive sometimes on port 1, sometimes on port 2. What problem does that cause?', a: ['The MAC table keeps changing and frames for X go out the wrong side', 'X changes its IP address', 'None, the switch picks the fastest port'], ok: 0, why: 'The switch learns the source address of every frame it receives. If copies arrive on two ports, it keeps rewriting its entry: that\'s MAC table instability.' },
];

const quizFr = [
  { q: 'Trois switchs : SW-A (priorité 32768, MAC …:0A), SW-B (32768, …:05), SW-C (28672, …:FF). Lequel devient pont racine ?', a: ['SW-A', 'SW-B, il a la plus petite MAC', 'SW-C, il a la plus petite priorité'], ok: 2, why: 'On compare d\'abord la priorité : 28672 est plus petit que 32768, SW-C gagne. La MAC ne sert qu\'à départager des priorités égales.' },
  { q: 'Pour atteindre la racine, SW3 a deux chemins : un lien direct à 100 Mbit/s (coût 19), ou deux liens à 1 Gbit/s via SW2 (coût 4 chacun). Quel est son port racine ?', a: ['Le lien direct : un seul saut', 'Le port vers SW2 : coût total 8, plus petit que 19'], ok: 1, why: 'STP ne compte pas les sauts mais additionne les coûts : 4 + 4 = 8 contre 19. Le chemin le plus rapide gagne, même s\'il est plus long.' },
  { q: 'Sur un segment entre deux switchs, quel port est « désigné » ?', a: ['Celui du switch qui a le plus petit coût vers la racine', 'Celui qui a le plus grand numéro', 'Les deux'], ok: 0, why: 'Chaque segment a un seul port désigné : celui qui offre le meilleur chemin vers la racine. Tous les ports du pont racine sont désignés.' },
  { q: 'Un port bloqué par STP…', a: ['ne reçoit plus rien du tout', 'continue d\'écouter les BPDU, mais ne transmet aucune trame de données', 'est éteint électriquement'], ok: 1, why: 'Il reste à l\'écoute des BPDU pour savoir si la topologie change. C\'est ce qui lui permet de prendre le relais si un lien actif tombe.' },
  { q: 'Pourquoi RSTP converge-t-il bien plus vite que le STP classique ?', a: ['Parce qu\'il désactive la redondance', 'Parce que les switchs négocient directement avec leurs voisins et qu\'un port alterné est prêt à prendre le relais, au lieu d\'attendre des minuteries', 'Parce qu\'il envoie les BPDU plus fort'], ok: 1, why: 'Le STP classique attend des temporisations (jusqu\'à 50 s). RSTP s\'appuie sur un échange proposition / accord entre voisins et sur des ports alternés pré-calculés : une seconde ou deux suffisent en général.' },
];
const quizEn = [
  { q: 'Three switches: SW-A (priority 32768, MAC …:0A), SW-B (32768, …:05), SW-C (28672, …:FF). Which becomes root bridge?', a: ['SW-A', 'SW-B, it has the lowest MAC', 'SW-C, it has the lowest priority'], ok: 2, why: 'Priority is compared first: 28672 is lower than 32768, so SW-C wins. The MAC only breaks ties between equal priorities.' },
  { q: 'To reach the root, SW3 has two paths: a direct 100 Mbit/s link (cost 19), or two 1 Gbit/s links via SW2 (cost 4 each). Which is its root port?', a: ['The direct link: a single hop', 'The port towards SW2: total cost 8, lower than 19'], ok: 1, why: 'STP doesn\'t count hops, it adds up costs: 4 + 4 = 8 versus 19. The fastest path wins, even if it\'s longer.' },
  { q: 'On a segment between two switches, which port is “designated”?', a: ['The one on the switch with the lowest cost to the root', 'The one with the highest number', 'Both'], ok: 0, why: 'Each segment has exactly one designated port: the one offering the best path to the root. All the root bridge\'s ports are designated.' },
  { q: 'A port blocked by STP…', a: ['receives nothing at all any more', 'keeps listening to BPDUs, but forwards no data frames', 'is electrically switched off'], ok: 1, why: 'It keeps listening to BPDUs to know whether the topology changes. That\'s what lets it take over if an active link fails.' },
  { q: 'Why does RSTP converge much faster than classic STP?', a: ['Because it disables redundancy', 'Because switches negotiate directly with their neighbours and an alternate port is ready to take over, instead of waiting for timers', 'Because it sends BPDUs louder'], ok: 1, why: 'Classic STP waits for timers (up to 50 s). RSTP relies on a proposal / agreement exchange between neighbours and on precomputed alternate ports: a second or two is usually enough.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'loop', title: 'La redondance et le danger des boucles', html: () => `
<p class="lead">Dans une entreprise, une heure sans réseau, c'est une heure où personne ne travaille. Et un réseau, ça casse : un câble arraché pendant des travaux, un port qui grille, un switch qui redémarre. Alors on veut de la <b>redondance</b>.</p>

<h3>Pourquoi la redondance ?</h3>
<p>Regarde le schéma de gauche. Les switchs B et C sont chacun reliés au switch A par un seul câble. Si le câble A–C est coupé, tout ce qui est branché sur C est isolé : on dit que ce câble est un <b>point unique de défaillance</b>. À droite, on a ajouté un lien entre B et C. Si A–C tombe, le trafic de C peut passer par B pour rejoindre A.</p>
${diagRedundancy({ t1: 'Sans redondance', t2: 'Avec un lien de secours', ko: 'A–C coupé : C est isolé', ok: 'A–C coupé : C passe par B' })}
<p>Dans les vrais réseaux d'entreprise, on fait systématiquement ça : chaque switch d'étage est relié par <b>deux</b> câbles à deux switchs différents du cœur de réseau, et les switchs du cœur sont reliés entre eux. Aucun câble, aucun switch ne doit pouvoir à lui seul couper un étage.</p>
<p>Sauf que… en ajoutant le lien B–C, on a créé un <b>cycle</b> : A, B et C forment un triangle. Il existe maintenant deux chemins entre chaque paire de switchs. Pour des routeurs, ce serait parfait. Pour des switchs, c'est une catastrophe, et voici pourquoi.</p>

<h3>Problème n°1 : la tempête de broadcast</h3>
${diagLoop({ storm: 'Tempête de broadcast', storm2: 'la trame tourne sans fin' }, false)}
<p>Souviens-toi : un switch qui reçoit un <b>broadcast</b> le recopie sur tous ses autres ports. Suivons une seule requête ARP envoyée par un PC branché sur A :</p>
<ol class="steps">
<li>A reçoit le broadcast et le recopie vers B et vers C.</li>
<li>B reçoit sa copie et la recopie vers C (et vers ses PC). C reçoit la sienne et la recopie vers B.</li>
<li>B reçoit la copie venue de C et la renvoie vers A. C reçoit celle venue de B et la renvoie vers A.</li>
<li>A reçoit deux copies et les recopie chacune vers B et C… et on repart pour un tour. Pour toujours.</li>
</ol>
<p>Rien n'arrête ces trames. Un paquet IP a un <b>TTL</b>, décrémenté à chaque routeur, qui finit par le tuer (chapitre 4). Une trame Ethernet <b>n'a pas de TTL</b> : elle peut tourner indéfiniment. Et chaque nouveau broadcast émis par un PC s'ajoute aux précédents. En quelques secondes, les liens sont saturés, les switchs sont débordés, et chaque PC reçoit des milliers de copies par seconde qu'il doit toutes examiner. Le réseau est inutilisable, et la seule façon d'arrêter la tempête est de débrancher un câble de la boucle.</p>

<h3>Problème n°2 : l'instabilité de la table MAC</h3>
<p>Un switch apprend, pour chaque trame reçue, « l'adresse source X se trouve derrière tel port ». Dans une boucle, les copies d'une même trame de X arrivent à C tantôt directement par A (port 1), tantôt via B (port 2).</p>
${diagFlap({ table: 'Table MAC de C', caption: 'Les copies arrivent par deux côtés : C réécrit sans arrêt son entrée pour X.' })}
<p>C réécrit donc son entrée pour X en permanence. Quand une trame destinée à X arrive, elle part par le port qu'il a noté à cet instant, qui n'est pas forcément le bon. Le switch passe son temps à corriger sa table, et le trafic part un coup à gauche, un coup à droite.</p>

<h3>Problème n°3 : les trames dupliquées</h3>
<p>Même sans broadcast, une boucle crée des doublons. Quand un switch ne connaît pas encore l'adresse MAC de destination d'une trame, il l'inonde sur tous ses ports, comme un broadcast. Dans un triangle, la trame atteint alors sa destination <b>par deux chemins</b> : le destinataire reçoit deux exemplaires du même message. Beaucoup de protocoles supportent mal de recevoir des données en double.</p>
<div class="reallife"><b>🏢 Ça arrive vraiment</b><br>L'accident classique : quelqu'un trouve un câble qui traîne et le branche entre deux prises murales du même bureau, « pour voir », ou branche un petit switch de bureau deux fois sur le réseau. Sans protection, tout l'étage perd le réseau en quelques secondes. C'est arrivé dans un nombre incalculable d'entreprises et d'écoles.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>On veut des liens redondants pour qu'un câble ou un switch en panne ne coupe pas le réseau.</li>
<li>Mais des liens redondants entre switchs créent des boucles de niveau 2.</li>
<li>Trois problèmes : tempête de broadcast (pas de TTL en Ethernet), instabilité de la table MAC, trames dupliquées.</li></ul></div>
<p class="small">Le simulateur n'implémente pas de protection contre les boucles : évite d'y relier des switchs en boucle.</p>
<div data-quiz></div>`, quiz: quizLoopFr },
    {
      id: 'stp', title: 'Le Spanning Tree : BPDU, pont racine et coût', html: () => `
<p>On veut donc deux choses contradictoires : des câbles de secours, et aucune boucle. La solution s'appelle le <b>Spanning Tree Protocol</b> (STP, norme IEEE 802.1D), inventé dans les années 1980. L'idée : les switchs discutent entre eux et se mettent d'accord pour <b>bloquer</b> juste assez de ports pour qu'il ne reste aucune boucle, tout en continuant à joindre tous les switchs.</p>
${diagLoop({ ok: 'Plus de boucle', ok2: 'le lien B–C attend en réserve' }, true)}
<p>Le nom vient des mathématiques : un <b>arbre couvrant</b> (spanning tree) est un ensemble de liens qui relie tous les points d'un réseau sans former aucun cycle. Les câbles bloqués restent branchés, mais ne transmettent aucune donnée. Si un lien actif tombe, STP recalcule l'arbre et réactive un lien bloqué.</p>

<h3>Les BPDU : comment les switchs discutent</h3>
<p>Pour se mettre d'accord, les switchs échangent de petits messages appelés <b>BPDU</b> (Bridge Protocol Data Units). Ils sont envoyés à une adresse MAC multicast spéciale, que seuls les switchs écoutent, et ne sont jamais retransmis tels quels : chaque switch lit ceux qu'il reçoit et envoie les siens. Un BPDU contient principalement :</p>
<ul>
<li>l'identifiant du switch que l'émetteur considère comme <b>racine</b> ;</li>
<li>le <b>coût</b> du chemin entre l'émetteur et cette racine ;</li>
<li>l'identifiant de l'émetteur lui-même, et le numéro du port par lequel il l'envoie ;</li>
<li>quelques temporisations.</li>
</ul>
<p>Une fois l'arbre établi, le pont racine envoie un BPDU <b>toutes les 2 secondes</b>, et ces BPDU descendent l'arbre de proche en proche. Tant qu'ils arrivent, tout va bien. S'ils s'arrêtent, c'est qu'un lien est tombé quelque part.</p>
<p class="small">« Pont » (bridge) est l'ancien nom des switchs : on parle donc de « pont racine » ou de « switch racine », c'est la même chose.</p>

<h3>Étape 1 : élire le pont racine</h3>
<p>Un arbre a besoin d'un point de départ. Les switchs commencent donc par élire un <b>pont racine</b> (root bridge). Chaque switch a un <b>identifiant de pont</b> (Bridge ID, ou BID), formé de deux parties :</p>
<ul>
<li>une <b>priorité</b>, un nombre réglable par l'administrateur, qui vaut <b>32768</b> par défaut ;</li>
<li>son <b>adresse MAC</b>, unique, qui sert à départager les égalités.</li>
</ul>
<p>La règle : <b>le plus petit BID gagne</b>. On compare d'abord les priorités ; seulement en cas d'égalité, on compare les adresses MAC. Au démarrage, chaque switch se proclame racine et envoie des BPDU qui le disent. Dès qu'il reçoit un BPDU annonçant une racine meilleure que lui, il s'incline, et relaie désormais cette racine-là. Au bout de quelques secondes, tout le monde est d'accord.</p>
<p><b>Exemple chiffré.</b> Trois switchs, tous avec la priorité par défaut :</p>
${diagElection({ prio: 'Priorité', caption: 'Priorités égales : la plus petite MAC gagne, SW2 devient racine.' }, [32768, 32768, 32768])}
<ol class="steps">
<li>Les trois priorités sont égales (32768) : on ne peut pas départager avec elles.</li>
<li>On compare les MAC : <code>…:00:05</code> &lt; <code>…:00:0C</code> &lt; <code>…:00:21</code>.</li>
<li>SW2 a la plus petite MAC : il devient pont racine.</li>
</ol>
<p>Problème : la plus petite MAC est souvent celle du switch le plus <b>ancien</b>, pas forcément le mieux placé ni le plus puissant. Le pont racine doit être un switch central, au cœur du réseau, puisque tout le trafic va s'organiser autour de lui. L'administrateur choisit donc lui-même en baissant la priorité du switch voulu. Mettons SW1 à <b>4096</b> :</p>
${diagElection({ prio: 'Priorité', caption: 'SW1 a la plus petite priorité : il gagne, quelle que soit sa MAC.' }, [4096, 32768, 32768])}
<p>Maintenant, la comparaison s'arrête dès la priorité : 4096 &lt; 32768, SW1 est racine. Sa MAC ne compte plus.</p>
<p class="small">Sur la plupart des switchs actuels, la priorité se règle par pas de 4096 (0, 4096, 8192… 61440), car une partie du champ sert à indiquer le numéro de VLAN. C'est pour ça qu'un switch Cisco affiche souvent une priorité de 32769 dans le VLAN 1 : 32768 + 1.</p>

<h3>Étape 2 : calculer le coût vers la racine</h3>
<p>Chaque switch cherche ensuite son <b>meilleur chemin vers la racine</b>. « Meilleur » ne veut pas dire « le moins de sauts », mais « le plus petit <b>coût</b> total ». Chaque lien a un coût qui dépend de sa vitesse : plus il est rapide, moins il coûte.</p>
<table class="cmp">
<tr><th>Vitesse du lien</th><th>Coût STP (échelle courte, 802.1D-1998)</th></tr>
<tr><td>10 Mbit/s</td><td>100</td></tr>
<tr><td>100 Mbit/s</td><td>19</td></tr>
<tr><td>1 Gbit/s</td><td>4</td></tr>
<tr><td>10 Gbit/s</td><td>2</td></tr>
</table>
<p class="small">Il existe aussi une échelle « longue », introduite par 802.1t (2001) et reprise par RSTP, avec des valeurs bien plus grandes (par exemple 20 000 pour 1 Gbit/s, 2 000 pour 10 Gbit/s) pour distinguer les liens très rapides. Les switchs Cisco gardent en général l'échelle courte par défaut. Le principe est le même.</p>
<p>Le coût se propage grâce aux BPDU. La racine annonce un coût de 0. Chaque switch qui reçoit un BPDU ajoute le coût du port par lequel il l'a reçu, et annonce ce nouveau total à ses voisins.</p>
${diagBpdu({ b1a: 'racine = SW1', b1b: 'coût annoncé : 0', b2a: 'racine = SW1', b2b: 'coût annoncé : 0 + 4 = 4', c: 'lien 1 Gbit/s : coût 4' })}
<p>Ici, SW2 reçoit « coût 0 » sur un lien à 1 Gbit/s : son coût vers la racine est 0 + 4 = 4. Il annonce 4 à SW3, qui calcule 4 + 4 = 8. Si un switch reçoit des BPDU par plusieurs ports, il les compare et garde celui qui donne le plus petit total. On voit cela en détail dans la leçon suivante.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>STP bloque juste assez de ports pour supprimer toutes les boucles, en gardant tous les switchs joignables.</li>
<li>Les switchs échangent des BPDU ; la racine en émet toutes les 2 secondes.</li>
<li>Pont racine = plus petit BID (priorité d'abord, puis MAC). L'administrateur fixe la priorité pour choisir.</li>
<li>Le meilleur chemin vers la racine est celui de plus petit coût total, pas celui qui a le moins de sauts.</li></ul></div>` },
    {
      id: 'roles', title: 'Les rôles et les états des ports', html: () => `
<p>Le pont racine est élu, chaque switch connaît son coût vers lui. Reste à décider, port par port, qui transmet et qui se tait. STP donne à chaque port un <b>rôle</b>.</p>

<h3>Les trois rôles</h3>
<ul>
<li><b>Port racine</b> (root port, R) : sur chaque switch <b>sauf la racine</b>, le port qui mène à la racine par le chemin le moins coûteux. Il y en a exactement un par switch.</li>
<li><b>Port désigné</b> (designated port, D) : sur chaque <b>segment</b> (chaque câble entre deux switchs), le port qui offre le meilleur chemin vers la racine. Il y en a exactement un par segment. C'est lui qui est chargé de transmettre sur ce câble. Tous les ports du pont racine sont désignés, puisque leur coût vers la racine est 0.</li>
<li><b>Port bloqué</b> (B), appelé <b>port alterné</b> dans les versions récentes : tous les autres. Il reçoit et écoute les BPDU, mais ne transmet aucune trame de données. C'est lui qui casse la boucle.</li>
</ul>

<h3>Exemple complet, pas à pas</h3>
<p>Prenons trois switchs en triangle. SW1 est la racine (priorité 4096). SW1–SW2 et SW2–SW3 sont des liens à 1 Gbit/s (coût 4). SW1–SW3 est un vieux lien à 100 Mbit/s (coût 19). Et rappelons que SW2 a une plus petite MAC que SW3.</p>
${diagCost({ cost: 'coût', c2: 'SW3 passe par SW2 :', c3: '4 + 4 = 8 &lt; 19', legend: 'R = port racine · D = port désigné · B = port bloqué (alterné)' }, false)}
<ol class="steps">
<li><b>La racine.</b> SW1 est racine : ses deux ports sont <b>désignés</b> (D).</li>
<li><b>Port racine de SW2.</b> Par le lien direct : 0 + 4 = <b>4</b>. Par SW3 : 4 (lien SW2–SW3) + 19 (lien SW3–SW1) = 23. (Le coût 8 de SW3 ne compte pas ici : il passe justement par SW2.) Le port vers SW1 est son <b>port racine</b> (R).</li>
<li><b>Port racine de SW3.</b> Par le lien direct à 100 Mbit/s : 0 + 19 = <b>19</b>. Par SW2 : 4 (coût de SW2) + 4 = <b>8</b>. 8 &lt; 19 : son port racine est celui vers <b>SW2</b>, même si ça fait un saut de plus. Le chemin le plus rapide gagne.</li>
<li><b>Segment SW2–SW3.</b> Qui est désigné ? Celui des deux qui a le plus petit coût vers la racine : SW2 (4) contre SW3 (8). Le port de SW2 est <b>désigné</b>. (Côté SW3, c'est son port racine.)</li>
<li><b>Segment SW1–SW3.</b> Côté SW1, port désigné (c'est la racine). Côté SW3, le port n'est ni racine ni désigné : il est <b>bloqué</b> (B).</li>
</ol>
<p>Résultat : c'est le lien lent, à 100 Mbit/s, qui est mis en réserve. Tout le trafic passe par les liens à 1 Gbit/s. Et il n'y a plus de boucle : de SW3, on ne peut joindre SW1 que par SW2.</p>
<div class="warn"><b>Et en cas d'égalité ?</b><br>Si deux chemins ont exactement le même coût, STP départage dans cet ordre : le plus petit BID de l'émetteur du BPDU, puis le plus petit identifiant de port de l'émetteur. Par exemple, dans un triangle où tous les liens ont le même coût, sur le segment entre les deux switchs non racines, c'est le switch au plus petit BID qui obtient le port désigné, et l'autre bloque son port.</div>

<h3>Les états d'un port</h3>
<p>Un port ne passe pas instantanément de « bloqué » à « transmet ». S'il le faisait, pendant le court instant où les switchs ne sont pas encore tous d'accord, une boucle pourrait apparaître. Le STP classique fait donc passer le port par plusieurs <b>états</b>, avec des temporisations prudentes.</p>
${diagStates({ title: 'D\'un port bloqué à un port qui transmet (STP classique)', blk: 'Blocage', lis: 'Écoute', lrn: 'Apprentissage', fwd: 'Transmission', fwdD: 'trafic normal', total: 'jusqu\'à 50 s sans transmettre de données', note: 'Les 20 s de blocage ne s\'appliquent que si le switch doit attendre l\'expiration des anciennes informations.' })}
<table class="cmp">
<tr><th>État</th><th>Écoute les BPDU</th><th>Apprend les MAC</th><th>Transmet les données</th></tr>
<tr><td><b>Blocage</b> (blocking)</td><td class="ok">oui</td><td class="ko">non</td><td class="ko">non</td></tr>
<tr><td><b>Écoute</b> (listening), 15 s</td><td class="ok">oui, et en envoie</td><td class="ko">non</td><td class="ko">non</td></tr>
<tr><td><b>Apprentissage</b> (learning), 15 s</td><td class="ok">oui</td><td class="ok">oui</td><td class="ko">non</td></tr>
<tr><td><b>Transmission</b> (forwarding)</td><td class="ok">oui</td><td class="ok">oui</td><td class="ok">oui</td></tr>
<tr><td><b>Désactivé</b> (disabled)</td><td colspan="3">port éteint par l'administrateur : ne participe pas</td></tr>
</table>
<ul>
<li><b>L'écoute</b> laisse le temps aux BPDU de circuler dans tout le réseau, pour que tous les switchs aient la même vision avant que quiconque n'ouvre un port.</li>
<li><b>L'apprentissage</b> permet de remplir la table MAC avant de transmettre, pour éviter d'inonder le réseau de trames vers des destinations inconnues au moment de l'ouverture.</li>
</ul>
<p>Ces délais (15 s par défaut, la « forward delay ») sont volontairement prudents : STP préfère couper le trafic quelques secondes de trop plutôt que de risquer une tempête.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un port racine par switch non racine (meilleur chemin vers la racine).</li>
<li>Un port désigné par segment (celui du switch le plus proche de la racine). Tous les ports de la racine sont désignés.</li>
<li>Les autres ports sont bloqués : ils écoutent les BPDU, mais ne transmettent rien.</li>
<li>États du STP classique : blocage → écoute (15 s) → apprentissage (15 s) → transmission.</li></ul></div>` },
    {
      id: 'converge', title: 'Reconvergence, RSTP, quiz et récapitulatif', html: () => `
<p>Tout l'intérêt de STP, c'est de garder un lien en réserve. Voyons ce qui se passe quand un lien actif tombe : c'est la <b>reconvergence</b>.</p>

<h3>Panne du lien SW1–SW2</h3>
<p>Reprenons notre triangle. Un câble est arraché : le lien SW1–SW2 est coupé.</p>
${diagCost({ cost: 'coût', c2f: 'SW2 passe par SW3 :', c3f: '19 + 4 = 23', legend: 'R = port racine · D = port désigné · plus aucun port bloqué : il n\'y a plus de boucle' }, true)}
<ol class="steps">
<li><b>Détection.</b> SW2 voit son port racine passer hors ligne (plus de signal sur le câble). Il a perdu son seul chemin connu vers la racine : il se proclame lui-même racine et l'annonce à SW3.</li>
<li><b>Recalcul chez SW3.</b> Par SW2, SW3 n'entend plus parler de SW1 avec un coût de 4, mais d'une racine SW2, moins bonne. Or son port bloqué, lui, n'a jamais cessé d'écouter : il reçoit toujours toutes les 2 secondes les BPDU de SW1, coût 0, sur le lien à 100 Mbit/s. Son meilleur chemin est maintenant celui-là : 0 + 19 = <b>19</b>. Ce port devient son <b>port racine</b>.</li>
<li><b>Recalcul chez SW2.</b> SW3 annonce désormais « racine SW1, coût 19 » à SW2. SW2 calcule 19 + 4 = <b>23</b> : son port vers SW3 devient son port racine. Sur le segment SW2–SW3, c'est maintenant SW3 (19 &lt; 23) qui a le port désigné.</li>
<li><b>Ouverture prudente.</b> L'ancien port bloqué de SW3 passe par l'écoute (15 s) puis l'apprentissage (15 s) avant de transmettre. Dans ce scénario, il faut donc environ <b>30 secondes</b> avant que le trafic reprenne.</li>
</ol>
<p>Si la panne n'est pas visible directement (par exemple, un switch intermédiaire qui plante sans couper le signal électrique), il faut en plus attendre que les anciennes informations expirent, faute de BPDU : c'est le délai « max age », 20 s par défaut. La reconvergence peut alors prendre jusqu'à <b>50 secondes</b>.</p>
<p>Il y a aussi un effet de bord : après un changement de topologie, les tables MAC des switchs sont fausses (des adresses notées « derrière tel port » sont maintenant ailleurs). STP prévient donc tous les switchs du changement, et ils vident leurs tables plus vite que d'habitude pour les réapprendre.</p>
<p>30 à 50 secondes de coupure, c'était acceptable dans les années 1990. Aujourd'hui, pour la voix sur IP, la vidéo ou une application métier, c'est beaucoup trop long. D'où une version améliorée.</p>

<h3>RSTP, en bref</h3>
<p>Le <b>Rapid Spanning Tree Protocol</b> (RSTP, norme 802.1w, aujourd'hui intégrée à 802.1Q) garde la même logique : élection de la racine, coûts, port racine, port désigné. Mais il change la façon de converger.</p>
<ul>
<li><b>Des rôles plus fins.</b> Un port bloqué qui offre un chemin de secours vers la racine s'appelle un port <b>alterné</b>. Il est calculé à l'avance : si le port racine tombe, le port alterné prend le relais <b>immédiatement</b>, sans repasser par l'écoute et l'apprentissage. (Il existe aussi un rôle « backup », rare.)</li>
<li><b>Moins d'états.</b> Blocage et écoute sont fusionnés en un seul état, <b>rejet</b> (discarding). Restent apprentissage et transmission.</li>
<li><b>Une négociation directe.</b> Au lieu d'attendre des minuteries, deux switchs voisins s'échangent une proposition et un accord pour ouvrir un lien en toute sécurité, en quelques millisecondes.</li>
<li><b>Les ports de bordure.</b> Un port relié à un PC ne peut pas créer de boucle. On le déclare « port de bordure » (edge port ; sur Cisco, on parle de <b>PortFast</b>) : il passe directement en transmission dès qu'on branche le câble, au lieu de faire attendre le PC 30 secondes.</li>
</ul>
<p>Résultat : une reconvergence en général <b>inférieure à une seconde ou deux</b>. RSTP reste compatible avec les vieux switchs STP. C'est le mode utilisé par défaut, ou recommandé, sur la plupart des switchs actuels. Dans un réseau avec des VLAN, on utilise souvent une variante qui calcule un arbre par VLAN (ou par groupe de VLAN) : on peut ainsi choisir une racine différente selon le VLAN, pour que les liens bloqués pour certains VLAN servent aux autres.</p>
<div class="warn"><b>Protéger les ports de bordure</b><br>Un port de bordure ne devrait jamais recevoir de BPDU, puisqu'il est censé être relié à un PC. On active donc souvent une protection (sur Cisco, <b>BPDU Guard</b>) qui coupe le port dès qu'un BPDU y arrive : quelqu'un vient d'y brancher un switch. C'est exactement ce qui protège contre le câble branché « pour voir » entre deux prises.</div>

<h3>Récapitulatif du chapitre</h3>
<table class="cmp">
<tr><th>Notion</th><th>En une phrase</th></tr>
<tr><td>Redondance</td><td>des liens de secours pour survivre à une panne, mais qui créent des boucles</td></tr>
<tr><td>Boucle de niveau 2</td><td>tempête de broadcast, table MAC instable, trames dupliquées (pas de TTL en Ethernet)</td></tr>
<tr><td>BPDU</td><td>message entre switchs : racine, coût, émetteur ; envoyé toutes les 2 s</td></tr>
<tr><td>Pont racine</td><td>plus petit BID : priorité (32768 par défaut), puis MAC</td></tr>
<tr><td>Coût</td><td>dépend de la vitesse (1 Gbit/s = 4, 100 Mbit/s = 19) ; on additionne jusqu'à la racine</td></tr>
<tr><td>Rôles</td><td>racine (un par switch), désigné (un par segment), bloqué / alterné (les autres)</td></tr>
<tr><td>États</td><td>blocage → écoute → apprentissage → transmission ; 30 à 50 s en STP classique</td></tr>
<tr><td>RSTP</td><td>même logique, ports alternés prêts, négociation directe : convergence en une à deux secondes</td></tr>
</table>
<div class="keypoint"><b>À retenir</b><ul>
<li>STP permet d'avoir des liens redondants sans boucle, en bloquant les ports en trop.</li>
<li>Pour comprendre une topologie STP : élire la racine, calculer les coûts, trouver les ports racines, puis les ports désignés ; le reste est bloqué.</li>
<li>Choisis toi-même le pont racine en réglant sa priorité.</li>
<li>Aujourd'hui, on utilise RSTP, avec des ports de bordure protégés pour les PC.</li></ul></div>
<p class="small">Le simulateur n'implémente pas le Spanning Tree : évite d'y créer des boucles de switchs.</p>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'loop', title: 'Redundancy and the danger of loops', html: () => `
<p class="lead">In a company, an hour without the network is an hour when nobody works. And networks break: a cable torn out during building work, a port that burns out, a switch that reboots. So we want <b>redundancy</b>.</p>

<h3>Why redundancy?</h3>
<p>Look at the left-hand diagram. Switches B and C are each linked to switch A by a single cable. If the A–C cable is cut, everything plugged into C is isolated: that cable is a <b>single point of failure</b>. On the right, a link between B and C has been added. If A–C fails, C's traffic can go through B to reach A.</p>
${diagRedundancy({ t1: 'Without redundancy', t2: 'With a backup link', ko: 'A–C cut: C is isolated', ok: 'A–C cut: C goes via B' })}
<p>In real company networks this is done systematically: each floor switch is linked by <b>two</b> cables to two different core switches, and the core switches are linked to each other. No single cable or switch should be able to cut off a floor.</p>
<p>Except… by adding the B–C link, we've created a <b>cycle</b>: A, B and C form a triangle. There are now two paths between every pair of switches. For routers, that would be perfect. For switches, it's a disaster, and here's why.</p>

<h3>Problem 1: the broadcast storm</h3>
${diagLoop({ storm: 'Broadcast storm', storm2: 'the frame circles endlessly' }, false)}
<p>Remember: a switch receiving a <b>broadcast</b> copies it out of all its other ports. Let's follow a single ARP request sent by a PC plugged into A:</p>
<ol class="steps">
<li>A receives the broadcast and copies it to B and to C.</li>
<li>B receives its copy and copies it to C (and to its PCs). C receives its own and copies it to B.</li>
<li>B receives the copy from C and sends it back to A. C receives the one from B and sends it back to A.</li>
<li>A receives two copies and copies each to B and C… and round we go again. Forever.</li>
</ol>
<p>Nothing stops these frames. An IP packet has a <b>TTL</b>, decremented at each router, which eventually kills it (chapter 4). An Ethernet frame has <b>no TTL</b>: it can circle forever. And every new broadcast sent by a PC adds to the previous ones. Within seconds, links are saturated, switches are overwhelmed, and every PC receives thousands of copies per second that it has to examine. The network is unusable, and the only way to stop the storm is to unplug a cable in the loop.</p>

<h3>Problem 2: MAC table instability</h3>
<p>For every frame it receives, a switch learns “source address X is behind this port”. In a loop, copies of the same frame from X reach C sometimes directly from A (port 1), sometimes via B (port 2).</p>
${diagFlap({ table: 'C\'s MAC table', caption: 'Copies arrive from two sides: C keeps rewriting its entry for X.' })}
<p>So C keeps rewriting its entry for X. When a frame for X arrives, it goes out of whichever port is recorded at that moment, which isn't necessarily the right one. The switch spends its time correcting its table, and traffic goes left one moment, right the next.</p>

<h3>Problem 3: duplicate frames</h3>
<p>Even without broadcasts, a loop creates duplicates. When a switch doesn't yet know a frame's destination MAC address, it floods it out of all its ports, like a broadcast. In a triangle, the frame then reaches its destination <b>by two paths</b>: the recipient gets two copies of the same message. Many protocols cope badly with receiving data twice.</p>
<div class="reallife"><b>🏢 It really happens</b><br>The classic accident: someone finds a spare cable and plugs it between two wall sockets in the same office, “just to see”, or plugs a small desk switch into the network twice. Without protection, the whole floor loses the network within seconds. It has happened in countless companies and schools.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>We want redundant links so that a failed cable or switch doesn't cut the network.</li>
<li>But redundant links between switches create layer 2 loops.</li>
<li>Three problems: broadcast storm (no TTL in Ethernet), MAC table instability, duplicate frames.</li></ul></div>
<p class="small">The simulator has no loop protection: avoid connecting switches in a loop there.</p>
<div data-quiz></div>`, quiz: quizLoopEn },
    {
      id: 'stp', title: 'Spanning Tree: BPDUs, root bridge and cost', html: () => `
<p>So we want two contradictory things: backup cables, and no loops. The solution is called the <b>Spanning Tree Protocol</b> (STP, IEEE 802.1D), invented in the 1980s. The idea: switches talk to each other and agree to <b>block</b> just enough ports that no loop remains, while every switch stays reachable.</p>
${diagLoop({ ok: 'No more loop', ok2: 'the B–C link waits in reserve' }, true)}
<p>The name comes from mathematics: a <b>spanning tree</b> is a set of links that connects every point in a network without forming any cycle. Blocked cables stay plugged in but carry no data. If an active link fails, STP recalculates the tree and reactivates a blocked link.</p>

<h3>BPDUs: how switches talk</h3>
<p>To reach agreement, switches exchange small messages called <b>BPDUs</b> (Bridge Protocol Data Units). They're sent to a special multicast MAC address that only switches listen to, and are never forwarded as-is: each switch reads the ones it receives and sends its own. A BPDU mainly contains:</p>
<ul>
<li>the identifier of the switch the sender considers to be the <b>root</b>;</li>
<li>the <b>cost</b> of the path between the sender and that root;</li>
<li>the sender's own identifier, and the number of the port it's sending from;</li>
<li>a few timers.</li>
</ul>
<p>Once the tree is established, the root bridge sends a BPDU <b>every 2 seconds</b>, and those BPDUs travel down the tree hop by hop. As long as they keep arriving, all is well. If they stop, a link has failed somewhere.</p>
<p class="small">“Bridge” is the old name for switches: so “root bridge” and “root switch” mean the same thing.</p>

<h3>Step 1: electing the root bridge</h3>
<p>A tree needs a starting point. So the switches first elect a <b>root bridge</b>. Each switch has a <b>Bridge ID</b> (BID), made of two parts:</p>
<ul>
<li>a <b>priority</b>, a number the administrator can set, which defaults to <b>32768</b>;</li>
<li>its <b>MAC address</b>, unique, used to break ties.</li>
</ul>
<p>The rule: <b>the lowest BID wins</b>. Priorities are compared first; only if they're equal are MAC addresses compared. At start-up, each switch declares itself root and sends BPDUs saying so. As soon as it receives a BPDU announcing a better root than itself, it gives way, and from then on relays that root. After a few seconds, everyone agrees.</p>
<p><b>Worked example.</b> Three switches, all with the default priority:</p>
${diagElection({ prio: 'Priority', caption: 'Equal priorities: the lowest MAC wins, SW2 becomes root.' }, [32768, 32768, 32768])}
<ol class="steps">
<li>All three priorities are equal (32768): they can't break the tie.</li>
<li>Compare the MACs: <code>…:00:05</code> &lt; <code>…:00:0C</code> &lt; <code>…:00:21</code>.</li>
<li>SW2 has the lowest MAC: it becomes root bridge.</li>
</ol>
<p>Problem: the lowest MAC often belongs to the <b>oldest</b> switch, not necessarily the best placed or most powerful. The root bridge should be a central switch, at the core of the network, since all traffic will be organised around it. So the administrator chooses by lowering the priority of the desired switch. Let's set SW1 to <b>4096</b>:</p>
${diagElection({ prio: 'Priority', caption: 'SW1 has the lowest priority: it wins, whatever its MAC.' }, [4096, 32768, 32768])}
<p>Now the comparison stops at the priority: 4096 &lt; 32768, SW1 is root. Its MAC no longer matters.</p>
<p class="small">On most current switches, priority is set in steps of 4096 (0, 4096, 8192… 61440), because part of the field is used for the VLAN number. That's why a Cisco switch often shows a priority of 32769 in VLAN 1: 32768 + 1.</p>

<h3>Step 2: calculating the cost to the root</h3>
<p>Each switch then looks for its <b>best path to the root</b>. “Best” doesn't mean “fewest hops”, but “lowest total <b>cost</b>”. Each link has a cost that depends on its speed: the faster it is, the less it costs.</p>
<table class="cmp">
<tr><th>Link speed</th><th>STP cost (short scale, 802.1D-1998)</th></tr>
<tr><td>10 Mbit/s</td><td>100</td></tr>
<tr><td>100 Mbit/s</td><td>19</td></tr>
<tr><td>1 Gbit/s</td><td>4</td></tr>
<tr><td>10 Gbit/s</td><td>2</td></tr>
</table>
<p class="small">There's also a “long” scale, introduced by 802.1t (2001) and adopted by RSTP, with much larger values (for example 20,000 for 1 Gbit/s, 2,000 for 10 Gbit/s) to tell very fast links apart. Cisco switches generally keep the short scale by default. The principle is the same.</p>
<p>Cost spreads through BPDUs. The root announces a cost of 0. Each switch receiving a BPDU adds the cost of the port it arrived on, and announces this new total to its neighbours.</p>
${diagBpdu({ b1a: 'root = SW1', b1b: 'announced cost: 0', b2a: 'root = SW1', b2b: 'announced cost: 0 + 4 = 4', c: '1 Gbit/s link: cost 4' })}
<p>Here, SW2 receives “cost 0” on a 1 Gbit/s link: its cost to the root is 0 + 4 = 4. It announces 4 to SW3, which computes 4 + 4 = 8. If a switch receives BPDUs on several ports, it compares them and keeps the one giving the lowest total. We'll look at this in detail in the next lesson.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>STP blocks just enough ports to remove every loop, while keeping all switches reachable.</li>
<li>Switches exchange BPDUs; the root sends one every 2 seconds.</li>
<li>Root bridge = lowest BID (priority first, then MAC). The administrator sets the priority to choose.</li>
<li>The best path to the root is the one with the lowest total cost, not the fewest hops.</li></ul></div>` },
    {
      id: 'roles', title: 'Port roles and states', html: () => `
<p>The root bridge is elected, and each switch knows its cost to it. It remains to decide, port by port, who forwards and who stays quiet. STP gives each port a <b>role</b>.</p>

<h3>The three roles</h3>
<ul>
<li><b>Root port</b> (R): on every switch <b>except the root</b>, the port leading to the root by the cheapest path. There's exactly one per switch.</li>
<li><b>Designated port</b> (D): on each <b>segment</b> (each cable between two switches), the port offering the best path to the root. There's exactly one per segment. It's the one responsible for forwarding on that cable. All the root bridge's ports are designated, since their cost to the root is 0.</li>
<li><b>Blocked port</b> (B), called an <b>alternate port</b> in recent versions: all the others. It receives and listens to BPDUs, but forwards no data frames. It's what breaks the loop.</li>
</ul>

<h3>A full example, step by step</h3>
<p>Take three switches in a triangle. SW1 is the root (priority 4096). SW1–SW2 and SW2–SW3 are 1 Gbit/s links (cost 4). SW1–SW3 is an old 100 Mbit/s link (cost 19). And remember that SW2 has a lower MAC than SW3.</p>
${diagCost({ cost: 'cost', c2: 'SW3 goes via SW2:', c3: '4 + 4 = 8 &lt; 19', legend: 'R = root port · D = designated port · B = blocked (alternate) port' }, false)}
<ol class="steps">
<li><b>The root.</b> SW1 is root: both its ports are <b>designated</b> (D).</li>
<li><b>SW2's root port.</b> Via the direct link: 0 + 4 = <b>4</b>. Via SW3: 4 (SW2–SW3 link) + 19 (SW3–SW1 link) = 23. (SW3's cost of 8 doesn't count here: it goes through SW2 itself.) The port towards SW1 is its <b>root port</b> (R).</li>
<li><b>SW3's root port.</b> Via the direct 100 Mbit/s link: 0 + 19 = <b>19</b>. Via SW2: 4 (SW2's cost) + 4 = <b>8</b>. 8 &lt; 19: its root port is the one towards <b>SW2</b>, even though it's one hop more. The fastest path wins.</li>
<li><b>Segment SW2–SW3.</b> Which is designated? Whichever of the two has the lower cost to the root: SW2 (4) versus SW3 (8). SW2's port is <b>designated</b>. (On SW3's side, it's its root port.)</li>
<li><b>Segment SW1–SW3.</b> On SW1's side, designated port (it's the root). On SW3's side, the port is neither root nor designated: it's <b>blocked</b> (B).</li>
</ol>
<p>Result: it's the slow 100 Mbit/s link that's held in reserve. All traffic goes over the 1 Gbit/s links. And there's no loop any more: from SW3, SW1 can only be reached via SW2.</p>
<div class="warn"><b>And if there's a tie?</b><br>If two paths have exactly the same cost, STP breaks the tie in this order: the lowest BID of the BPDU's sender, then the sender's lowest port identifier. For example, in a triangle where all links have the same cost, on the segment between the two non-root switches, the switch with the lower BID gets the designated port, and the other blocks its port.</div>

<h3>Port states</h3>
<p>A port doesn't go instantly from “blocked” to “forwarding”. If it did, during the brief moment when the switches don't all agree yet, a loop could appear. Classic STP therefore takes the port through several <b>states</b>, with cautious timers.</p>
${diagStates({ title: 'From a blocked port to a forwarding port (classic STP)', blk: 'Blocking', lis: 'Listening', lrn: 'Learning', fwd: 'Forwarding', fwdD: 'normal traffic', total: 'up to 50 s without forwarding data', note: 'The 20 s of blocking only apply if the switch has to wait for old information to expire.' })}
<table class="cmp">
<tr><th>State</th><th>Listens to BPDUs</th><th>Learns MACs</th><th>Forwards data</th></tr>
<tr><td><b>Blocking</b></td><td class="ok">yes</td><td class="ko">no</td><td class="ko">no</td></tr>
<tr><td><b>Listening</b>, 15 s</td><td class="ok">yes, and sends them</td><td class="ko">no</td><td class="ko">no</td></tr>
<tr><td><b>Learning</b>, 15 s</td><td class="ok">yes</td><td class="ok">yes</td><td class="ko">no</td></tr>
<tr><td><b>Forwarding</b></td><td class="ok">yes</td><td class="ok">yes</td><td class="ok">yes</td></tr>
<tr><td><b>Disabled</b></td><td colspan="3">port shut down by the administrator: doesn't take part</td></tr>
</table>
<ul>
<li><b>Listening</b> gives BPDUs time to travel across the whole network, so all switches share the same view before anyone opens a port.</li>
<li><b>Learning</b> fills the MAC table before forwarding, to avoid flooding the network with frames to unknown destinations at the moment the port opens.</li>
</ul>
<p>These delays (15 s by default, the “forward delay”) are deliberately cautious: STP would rather cut traffic a few seconds too long than risk a storm.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>One root port per non-root switch (best path to the root).</li>
<li>One designated port per segment (on the switch closest to the root). All the root's ports are designated.</li>
<li>The other ports are blocked: they listen to BPDUs but forward nothing.</li>
<li>Classic STP states: blocking → listening (15 s) → learning (15 s) → forwarding.</li></ul></div>` },
    {
      id: 'converge', title: 'Reconvergence, RSTP, quiz and recap', html: () => `
<p>The whole point of STP is to keep a link in reserve. Let's see what happens when an active link fails: that's <b>reconvergence</b>.</p>

<h3>The SW1–SW2 link fails</h3>
<p>Back to our triangle. A cable is torn out: the SW1–SW2 link is cut.</p>
${diagCost({ cost: 'cost', c2f: 'SW2 goes via SW3:', c3f: '19 + 4 = 23', legend: 'R = root port · D = designated port · no blocked port left: there\'s no loop any more' }, true)}
<ol class="steps">
<li><b>Detection.</b> SW2 sees its root port go down (no more signal on the cable). It has lost its only known path to the root: it declares itself root and announces this to SW3.</li>
<li><b>SW3 recalculates.</b> Via SW2, SW3 no longer hears about SW1 at cost 4, but about a root SW2, which is worse. Yet its blocked port never stopped listening: every 2 seconds it still receives SW1's BPDUs, cost 0, on the 100 Mbit/s link. Its best path is now that one: 0 + 19 = <b>19</b>. That port becomes its <b>root port</b>.</li>
<li><b>SW2 recalculates.</b> SW3 now announces “root SW1, cost 19” to SW2. SW2 computes 19 + 4 = <b>23</b>: its port towards SW3 becomes its root port. On the SW2–SW3 segment, it's now SW3 (19 &lt; 23) that has the designated port.</li>
<li><b>Cautious opening.</b> SW3's former blocked port goes through listening (15 s) then learning (15 s) before forwarding. In this scenario, it therefore takes about <b>30 seconds</b> before traffic resumes.</li>
</ol>
<p>If the failure isn't directly visible (for example, an intermediate switch that crashes without cutting the electrical signal), you also have to wait for the old information to expire for lack of BPDUs: that's the “max age” delay, 20 s by default. Reconvergence can then take up to <b>50 seconds</b>.</p>
<p>There's also a side effect: after a topology change, the switches' MAC tables are wrong (addresses recorded as “behind this port” are now elsewhere). So STP notifies all switches of the change, and they flush their tables faster than usual to relearn them.</p>
<p>30 to 50 seconds of outage was acceptable in the 1990s. Today, for voice over IP, video or a business application, it's far too long. Hence an improved version.</p>

<h3>RSTP, briefly</h3>
<p>The <b>Rapid Spanning Tree Protocol</b> (RSTP, 802.1w, now part of 802.1Q) keeps the same logic: root election, costs, root port, designated port. But it changes how convergence happens.</p>
<ul>
<li><b>Finer roles.</b> A blocked port offering a backup path to the root is called an <b>alternate</b> port. It's computed in advance: if the root port fails, the alternate port takes over <b>immediately</b>, without going through listening and learning again. (There's also a rare “backup” role.)</li>
<li><b>Fewer states.</b> Blocking and listening are merged into a single state, <b>discarding</b>. Learning and forwarding remain.</li>
<li><b>Direct negotiation.</b> Instead of waiting for timers, two neighbouring switches exchange a proposal and an agreement to open a link safely, in a few milliseconds.</li>
<li><b>Edge ports.</b> A port connected to a PC can't create a loop. It's declared an “edge port” (on Cisco, <b>PortFast</b>): it goes straight to forwarding as soon as the cable is plugged in, instead of making the PC wait 30 seconds.</li>
</ul>
<p>Result: reconvergence usually <b>under a second or two</b>. RSTP remains compatible with old STP switches. It's the default, or recommended, mode on most current switches. In a network with VLANs, a variant that computes one tree per VLAN (or per group of VLANs) is often used: you can then pick a different root per VLAN, so that links blocked for some VLANs are used by others.</p>
<div class="warn"><b>Protecting edge ports</b><br>An edge port should never receive a BPDU, since it's supposed to be connected to a PC. So a protection is often enabled (on Cisco, <b>BPDU Guard</b>) that shuts the port down as soon as a BPDU arrives: someone has just plugged a switch into it. That's exactly what protects against the cable plugged “just to see” between two sockets.</div>

<h3>Chapter recap</h3>
<table class="cmp">
<tr><th>Concept</th><th>In one sentence</th></tr>
<tr><td>Redundancy</td><td>backup links to survive a failure, but they create loops</td></tr>
<tr><td>Layer 2 loop</td><td>broadcast storm, unstable MAC table, duplicate frames (no TTL in Ethernet)</td></tr>
<tr><td>BPDU</td><td>message between switches: root, cost, sender; sent every 2 s</td></tr>
<tr><td>Root bridge</td><td>lowest BID: priority (32768 by default), then MAC</td></tr>
<tr><td>Cost</td><td>depends on speed (1 Gbit/s = 4, 100 Mbit/s = 19); added up to the root</td></tr>
<tr><td>Roles</td><td>root (one per switch), designated (one per segment), blocked / alternate (the rest)</td></tr>
<tr><td>States</td><td>blocking → listening → learning → forwarding; 30 to 50 s in classic STP</td></tr>
<tr><td>RSTP</td><td>same logic, alternate ports ready, direct negotiation: convergence in a second or two</td></tr>
</table>
<div class="keypoint"><b>Key points</b><ul>
<li>STP allows redundant links without loops, by blocking the extra ports.</li>
<li>To work out an STP topology: elect the root, compute costs, find the root ports, then the designated ports; the rest is blocked.</li>
<li>Choose the root bridge yourself by setting its priority.</li>
<li>Today, RSTP is used, with protected edge ports for PCs.</li></ul></div>
<p class="small">The simulator does not implement Spanning Tree: avoid creating switch loops in it.</p>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'stp', icon: '🔁', part: 2,
  title: { fr: 'Boucles et Spanning Tree', en: 'Loops and Spanning Tree' },
  summary: { fr: 'Pourquoi un câble de secours peut faire tomber tout un réseau, et comment le Spanning Tree élit une racine, calcule les chemins et bloque les liens en trop.', en: 'Why a backup cable can bring down a whole network, and how Spanning Tree elects a root, computes paths and blocks the extra links.' },
  lessons: LESSONS,
};
