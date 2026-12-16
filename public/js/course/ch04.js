// Chapitre 4 — Ping, ICMP, TTL et traceroute
import { svg, txt, box, cable, arrow, dev, envelope, step, C } from './kit.js';
import { threeNetworks } from './scenes.js';

/** petit terminal : lines = [texte, couleur?] */
const term = (x, y, w, lines, lh = 17) => box(x, y, w, 22 + lines.length * lh, '#0b1220', null, 10)
  + lines.map(([s, col], i) => txt(x + 12, y + 22 + i * lh, s.replace(/ /g, '\u00a0'), { anchor: 'start', mono: true, size: 10, fill: col || '#e2e8f0' })).join('');

// ICMP voyage dans un paquet IP, lui-même dans une trame Ethernet
const diagIcmp = L => svg(680, 200, `
  ${box(14, 20, 652, 110, '#fef3c7', '#eab308', 12)}${txt(28, 42, L.eth, { anchor: 'start', weight: 700, size: 12, fill: '#a16207' })}
  ${box(120, 52, 534, 66, '#dbeafe', '#2563eb', 10)}${txt(134, 74, L.ip, { anchor: 'start', weight: 700, size: 12, fill: C.blue })}${txt(134, 96, L.proto, { anchor: 'start', mono: true, size: 10.5, fill: C.blue })}
  ${box(330, 62, 312, 46, '#fee2e2', '#dc2626', 8)}${txt(486, 82, 'ICMP', { weight: 700, size: 12, fill: C.red })}${txt(486, 99, L.type, { mono: true, size: 10.5, fill: C.red })}
  ${txt(340, 160, L.note1, { size: 11.5, fill: C.slate })}
  ${txt(340, 182, L.note2, { size: 11.5, fill: C.slate })}
`);

// Qui envoie quel message ICMP
const diagWho = L => svg(680, 250, `
  ${cable(70, 110, 610, 110)}
  ${dev('pc', 70, 110, 'PC-A', '', 50)}${dev('router', 250, 110, 'R1', '', 50)}${dev('router', 430, 110, 'R2', '', 50)}${dev('pc', 610, 110, 'PC-C', '', 50)}
  ${arrow(95, 62, 585, 62, 'blue', { dash: false })}${txt(340, 50, L.req, { size: 11, weight: 700, fill: C.blue })}
  ${arrow(585, 76, 95, 76, 'green', { dash: false })}${txt(340, 94, L.rep, { size: 11, weight: 700, fill: C.green })}
  ${arrow(250, 170, 95, 170, 'red', { dash: false })}${txt(260, 174, L.unreach, { anchor: 'start', size: 11, weight: 700, fill: C.red })}
  ${arrow(430, 206, 95, 206, 'orange', { dash: false })}${txt(440, 210, L.ttl, { anchor: 'start', size: 11, weight: 700, fill: C.orange })}
  ${txt(340, 240, L.note, { size: 11, fill: C.muted, italic: true })}
`);

// Lecture d'un résultat de ping (format Windows, comme le simulateur)
const PING_REPLY = t => 'Reply from 192.168.1.20: bytes=32 time=' + t + 'ms TTL=64';
const diagPing = L => svg(680, 280, `
  ${term(14, 14, 372, [
    ['C:\\Users\\PC-A>ping 192.168.1.20', '#ffffff'],
    ['', ''],
    ['Pinging 192.168.1.20 with 32 bytes of data:', '#cbd5e1'],
    [PING_REPLY(3200), '#86efac'], [PING_REPLY(2200), '#86efac'], [PING_REPLY(1600), '#86efac'], [PING_REPLY(1600), '#86efac'],
    ['', ''],
    ['Ping statistics for 192.168.1.20:', '#bfdbfe'],
    ['    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),', '#bfdbfe'],
    ['Approximate round trip times in milli-seconds:', '#bfdbfe'],
    ['    Minimum = 1600ms, Maximum = 3200ms, Average = 2150ms', '#bfdbfe'],
  ])}
  ${step(404, 32, '1')}${step(404, 66, '2')}${step(404, 83, '3')}${step(404, 185, '4')}${step(404, 219, '5')}
  ${txt(422, 36, L.a1, { anchor: 'start', size: 11, fill: C.slate })}${txt(422, 70, L.a2, { anchor: 'start', size: 11, fill: C.slate })}${txt(422, 87, L.a3, { anchor: 'start', size: 11, fill: C.slate })}
  ${txt(422, 189, L.a4, { anchor: 'start', size: 11, fill: C.slate })}${txt(422, 223, L.a5, { anchor: 'start', size: 11, fill: C.slate })}
  ${txt(340, 266, L.note, { size: 11.5, fill: '#9a3412', weight: 600 })}
`);

// Le piège Windows : des « unreachable » comptés comme reçus
const diagTrap = L => svg(680, 240, `
  ${term(14, 14, 352, [
    ['C:\\Users\\PC-A>ping 192.168.1.50', '#ffffff'],
    ['', ''],
    ['Pinging 192.168.1.50 with 32 bytes of data:', '#cbd5e1'],
    ...Array(4).fill(['Reply from 192.168.1.10: Destination host unreachable.', '#fca5a5']),
    ['', ''],
    ['Ping statistics for 192.168.1.50:', '#bfdbfe'],
    ['    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),', '#fbbf24'],
  ])}
  ${txt(382, 87, L.a1, { anchor: 'start', size: 11, fill: C.red, weight: 600 })}${txt(382, 104, L.a2, { anchor: 'start', size: 11, fill: C.slate })}
  ${txt(382, 189, L.a3, { anchor: 'start', size: 11, fill: '#9a3412', weight: 700 })}${txt(382, 206, L.a4, { anchor: 'start', size: 11, fill: C.slate })}
  ${txt(340, 230, L.note, { size: 11.5, fill: C.slate })}
`);

// Le TTL diminue à chaque routeur
const diagTtl = L => svg(680, 230, `
  ${cable(60, 110, 620, 110)}
  ${dev('pc', 60, 110, 'A')}${dev('router', 245, 110, 'R1')}${dev('router', 435, 110, 'R2')}${dev('pc', 620, 110, 'C')}
  ${envelope(150, 110, C.blue, 'TTL 64')}${envelope(340, 110, C.blue, 'TTL 63')}${envelope(530, 110, C.blue, 'TTL 62')}
  ${txt(245, 176, '−1', { weight: 700, fill: C.red, size: 14 })}${txt(435, 176, '−1', { weight: 700, fill: C.red, size: 14 })}
  ${txt(340, 214, L.note, { size: 11.5, fill: C.slate })}
`);

// Une boucle de routage : sans TTL, le paquet tournerait pour toujours
const diagLoop = L => svg(680, 200, `
  ${cable(200, 90, 480, 90)}
  ${dev('router', 200, 90, 'R1', '', 54)}${dev('router', 480, 90, 'R2', '', 54)}
  ${arrow(232, 70, 448, 70, 'orange', { bend: 30, dash: false })}${arrow(448, 112, 232, 112, 'orange', { bend: -30, dash: false })}
  ${txt(340, 40, L.toR2, { size: 11, fill: '#9a3412', weight: 600 })}${txt(340, 150, L.toR1, { size: 11, fill: '#9a3412', weight: 600 })}
  ${txt(90, 80, 'TTL 64, 63,', { mono: true, size: 10.5, fill: C.muted })}${txt(90, 96, '62, 61…', { mono: true, size: 10.5, fill: C.muted })}
  ${txt(590, 80, '… 2, 1, 0', { mono: true, size: 10.5, fill: C.red, weight: 700 })}${txt(590, 96, L.drop, { size: 11, fill: C.red, weight: 700 })}
  ${txt(340, 186, L.note, { size: 11.5, fill: C.slate })}
`);

// Traceroute : TTL 1, 2, 3…
const diagTrace = L => {
  const row = (y, reach, label, col) => `${arrow(70, y, reach, y, col, { dash: false })}${txt(reach + 10, y + 4, label, { anchor: 'start', size: 11, weight: 600, fill: col === 'green' ? C.green : C.red })}`;
  return svg(680, 260, `
  ${dev('pc', 50, 40, '', '', 40)}${dev('router', 250, 40, 'R1', '', 40)}${dev('router', 420, 40, 'R2', '', 40)}${dev('pc', 600, 40, 'PC-C', '', 40)}
  <line x1="250" y1="80" x2="250" y2="250" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/><line x1="420" y1="80" x2="420" y2="250" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/><line x1="600" y1="80" x2="600" y2="250" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/>
  ${txt(30, 124, 'TTL=1', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(140, 240, L.r1, 'red')}
  ${txt(30, 174, 'TTL=2', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(190, 410, L.r2, 'red')}
  ${txt(30, 224, 'TTL=3', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(240, 590, '', 'green')}${txt(500, 228, L.c, { size: 11, weight: 600, fill: C.green })}
`);
};

// Sortie de tracert dans le simulateur (format Windows)
const diagTraceOut = L => svg(680, 250, `
  ${term(14, 14, 300, [
    ['C:\\Users\\PC-A>tracert 192.168.3.10', '#ffffff'],
    ['', ''],
    ['Tracing route to 192.168.3.10', '#cbd5e1'],
    ['over a maximum of 30 hops:', '#cbd5e1'],
    ['', ''],
    ['  1  1600 ms  1600 ms  1600 ms  192.168.1.1', '#e2e8f0'],
    ['  2  2400 ms  2400 ms  2400 ms  10.0.0.2', '#e2e8f0'],
    ['  3  4000 ms  4000 ms  4000 ms  192.168.3.10', '#86efac'],
    ['', ''],
    ['Trace complete.', '#cbd5e1'],
  ])}
  ${txt(330, 87, L.l0, { anchor: 'start', size: 11, fill: C.slate })}
  ${txt(330, 121, L.l1, { anchor: 'start', size: 11, fill: C.slate })}${txt(330, 138, L.l2, { anchor: 'start', size: 11, fill: C.slate })}${txt(330, 155, L.l3, { anchor: 'start', size: 11, fill: C.green, weight: 600 })}
  ${txt(14, 236, L.cols, { anchor: 'start', size: 11, fill: C.slate })}
`);

// La méthode de test progressive
const diagMethod = L => {
  const items = [['127.0.0.1', L.t1, C.purple], [L.own, L.t2, C.blue], [L.gw, L.t3, C.teal], [L.far, L.t4, C.green], [L.name, L.t5, C.orange]];
  return svg(680, 250, items.map(([cmd, what, col], i) => {
    const x = 14 + i * 132, y = 170 - i * 34;
    return `${box(x, y, 124, 60, col + '18', col, 10)}${step(x + 16, y + 16, String(i + 1), col)}${txt(x + 70, y + 21, cmd, { mono: true, size: 10.5, weight: 700, fill: col })}${txt(x + 62, y + 40, what[0], { size: 10.5, fill: C.slate })}${txt(x + 62, y + 53, what[1], { size: 10.5, fill: C.slate })}`;
  }).join('') + `${txt(20, 30, L.up, { anchor: 'start', size: 11.5, weight: 700, fill: C.slate })}`);
};

const LESSONS = {
  fr: [
    {
      id: 'icmp', title: 'ICMP : les messages de service du réseau', html: () => `
<p class="lead">Quand un paquet n'arrive pas, comment l'expéditeur peut-il le savoir ? IP, à lui seul, ne prévient personne : il transporte des paquets « au mieux », sans garantie et sans accusé de réception. Pour que les machines puissent se signaler des problèmes ou se tester, il existe un protocole compagnon : <b>ICMP</b>.</p>
<p><b>ICMP</b> (<i>Internet Control Message Protocol</i>, protocole de messages de contrôle d'Internet) sert à échanger de petits <b>messages de service</b> : « je suis là », « je n'arrive pas à joindre ce réseau », « ton paquet a fait trop de sauts, je l'ai jeté »… Il ne transporte pas tes données (ta page web, ton message) : il transporte des informations <b>sur</b> le réseau lui-même. C'est le protocole qu'utilisent <code>ping</code> et <code>traceroute</code>, les deux outils de diagnostic que tu vas utiliser le plus souvent.</p>
${diagIcmp({ eth: 'Trame Ethernet', ip: 'Paquet IP', proto: 'protocole = 1 (ICMP)', type: 'type 8, code 0 = echo request', note1: 'ICMP est transporté directement dans un paquet IP. Pas de TCP, pas d\'UDP,', note2: 'et donc pas de numéro de port : on ne « pingue » pas un port, on pingue une adresse IP.' })}
<p>Un message ICMP voyage à l'intérieur d'un paquet IP ordinaire, avec ses adresses source et destination, son TTL, et un champ « protocole » qui vaut <code>1</code> pour dire « ce que je transporte, c'est de l'ICMP ». Le message lui-même commence par deux nombres : un <b>type</b> (la grande famille du message) et un <b>code</b> (la précision).</p>
<h3>Les messages que tu dois connaître</h3>
<table class="cmp">
<tr><th>Type</th><th>Nom</th><th>Qui l'envoie, et quand ?</th></tr>
<tr><td><code>8</code></td><td><b>Echo request</b> (demande d'écho)</td><td>Celui qui lance un <code>ping</code>. « Tu m'entends ? »</td></tr>
<tr><td><code>0</code></td><td><b>Echo reply</b> (réponse d'écho)</td><td>La machine pinguée, si elle reçoit la demande. « Oui, je t'entends. »</td></tr>
<tr><td><code>3</code></td><td><b>Destination injoignable</b></td><td>Un routeur (ou la destination) qui ne peut pas livrer le paquet. Le code dit pourquoi (voir ci-dessous).</td></tr>
<tr><td><code>11</code></td><td><b>TTL dépassé</b> (<i>Time Exceeded</i>)</td><td>Un routeur qui a dû jeter un paquet parce que son TTL est tombé à zéro. C'est la base de traceroute.</td></tr>
</table>
<p>Le message « destination injoignable » a plusieurs variantes, selon son code. Les trois principales :</p>
<ul>
<li><b>Réseau injoignable</b> (code 0) : un routeur a reçu le paquet mais n'a <b>aucune route</b> vers le réseau de destination. Il ne sait pas par où l'envoyer.</li>
<li><b>Hôte injoignable</b> (code 1) : le routeur connaît le réseau, il est même directement branché dessus, mais la machine ne répond pas (souvent, sa requête ARP est restée sans réponse : machine éteinte ou IP inexistante).</li>
<li><b>Port injoignable</b> (code 3) : le paquet est bien arrivé sur la machine, mais aucun programme n'écoute sur le port demandé (on verra les ports au chapitre 8). Ce message est envoyé par la destination elle-même.</li>
</ul>
<p>Ce qui est précieux, c'est que ces messages disent <b>qui</b> a eu le problème : l'adresse source du message d'erreur est celle de l'appareil qui l'a envoyé. Dans le terminal, ça donne par exemple <code>Reply from 10.0.0.2: Destination net unreachable.</code> (« réponse de 10.0.0.2 : réseau de destination injoignable »). Ça veut dire : « ton paquet est allé jusqu'à 10.0.0.2, et c'est là qu'il s'est perdu ». Comme sur un vrai PC Windows, le terminal des PC du simulateur affiche ces messages en anglais : autant apprendre à les lire tout de suite. C'est souvent la moitié du dépannage.</p>
${diagWho({ req: 'echo request (type 8)', rep: 'echo reply (type 0)', unreach: 'R1 : « réseau injoignable » (type 3)', ttl: 'R2 : « TTL dépassé » (type 11)', note: 'Les messages d\'erreur reviennent toujours vers l\'expéditeur du paquet d\'origine.' })}
<p class="small">Une règle de bon sens : un appareil n'envoie jamais de message d'erreur ICMP à propos d'un autre message d'erreur ICMP. Sinon, deux erreurs pourraient se répondre à l'infini.</p>
<div class="tryit"><b>🔎 Dans le simulateur</b><p>Le simulateur gère les echo request / reply, le TTL dépassé, et les messages « réseau injoignable » et « hôte injoignable ». Dans l'onglet <b>Échanges</b>, clique sur un paquet ICMP pour voir son type en clair.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>ICMP</b> transporte des messages de service sur le réseau ; il voyage dans un paquet IP (protocole 1), sans port.</li>
<li>Echo request (8) / echo reply (0) : c'est le ping.</li>
<li>Destination injoignable (3) : réseau (pas de route), hôte (machine absente), port (aucun programme).</li>
<li>TTL dépassé (11) : un routeur a jeté un paquet en fin de vie.</li></ul></div>` },
    {
      id: 'ping', title: 'Ping : lire un résultat ligne par ligne', html: () => `
<p>Quand « Internet ne marche pas », le premier réflexe de n'importe quel technicien, c'est un <b>ping</b>. Le nom vient du « ping » sonore des sonars : on envoie un son, on attend l'écho. Ici, la commande envoie des <b>echo request</b> ICMP à une adresse et attend les <b>echo reply</b>. Simple. Mais le résultat contient bien plus d'informations qu'un simple « oui / non », à condition de savoir le lire.</p>
${diagPing({ a1: 'la commande', a2: 'l\'annonce', a3: 'une ligne par réponse', a4: 'le bilan des pertes', a5: 'les temps', note: 'Le premier temps est plus long : c\'est l\'échange ARP du chapitre 3 !' })}
<p>Le terminal des PC du simulateur imite l'invite de commandes de <b>Windows</b> (celui des serveurs est sous Linux, on y vient au chapitre 15) : les messages sont en anglais, exactement comme ceux que tu verras sur un vrai PC. Pas de panique, on les traduit au fur et à mesure.</p>
<h3>Ligne par ligne</h3>
<ol class="steps">
<li><b>La commande</b> : <code>ping 192.168.1.20</code>. Tu peux aussi donner un nom (<code>ping serveur.lan</code>), il sera alors traduit en IP par le DNS avant l'envoi. L'option <code>-n 10</code> demande 10 pings au lieu de 4 ; l'option <code>-t</code> pingue sans s'arrêter, jusqu'à ce que tu fasses <b>Ctrl+C</b> (les statistiques s'affichent alors).</li>
<li><b>L'annonce</b> : <code>Pinging 192.168.1.20 with 32 bytes of data:</code> (« envoi d'un ping à 192.168.1.20 avec 32 octets de données »). Si tu as donné un nom, l'IP trouvée s'affiche entre crochets, par exemple <code>Pinging serveur.lan [192.168.1.20] with 32 bytes of data:</code>. C'est déjà une information utile : le DNS marche, et voici l'adresse qu'il a donnée.</li>
<li><b>Une ligne par réponse</b>. Décortiquons <code>Reply from 192.168.1.20: bytes=32 time=3200ms TTL=64</code> :
<ul>
<li><code>Reply from 192.168.1.20</code> (« réponse de 192.168.1.20 ») : <b>qui</b> a répondu. Ici c'est bien la machine visée : succès. Attention, si c'est une autre adresse suivie d'un message d'erreur (par exemple un routeur qui dit <code>Destination net unreachable.</code>), ce n'est <b>pas</b> un succès !</li>
<li><code>bytes=32</code> : la taille des données transportées dans l'echo (32 octets, la valeur par défaut de Windows). La réponse renvoie les mêmes données.</li>
<li><code>time=3200ms</code> : le <b>temps aller-retour</b> (RTT, <i>round-trip time</i>), entre l'envoi de la requête et l'arrivée de la réponse. Pas l'aller seul : l'aller <b>et</b> le retour.</li>
<li><code>TTL=64</code> : le TTL du paquet de <b>réponse</b> au moment où il est arrivé. On va voir dans la leçon suivante qu'on peut en déduire le nombre de routeurs traversés.</li>
</ul></li>
<li><b>Les statistiques</b> : <code>Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)</code>, soit « paquets : envoyés 4, reçus 4, perdus 0 (0 % de perte) ». 0 % : tout va bien. 100 % : rien ne passe. Entre les deux (par exemple 25 %), la liaison est instable : câble abîmé, Wi‑Fi faible, équipement saturé. Mais attention au piège expliqué plus bas !</li>
<li><b>Les temps</b> : <code>Approximate round trip times in milli-seconds</code> (« temps aller-retour approximatifs, en millisecondes ») : <code>Minimum</code>, <code>Maximum</code> et <code>Average</code> (la moyenne). Un maximum très supérieur à la moyenne signale des à-coups.</li>
</ol>
<p>Remarque le premier temps, deux fois plus long que les deux derniers. Tu sais pourquoi : avant le tout premier echo, PC-A a dû faire son échange ARP. Le deuxième, parti pendant que l'ARP était encore en cours, a lui aussi un peu attendu. Les suivants profitent du cache.</p>
<div class="warn"><b>Les temps du simulateur ne sont pas réalistes</b><br>Le simulateur ralentit volontairement tout pour que tu puisses voir les paquets circuler (environ 400 ms par câble traversé). Sur un vrai réseau local, un ping fait généralement moins d'une milliseconde (Windows affiche alors <code>time&lt;1ms</code>) ; vers un serveur en France depuis une connexion fibre, quelques millisecondes à quelques dizaines ; vers l'autre bout du monde, une à quelques centaines. Retiens les ordres de grandeur, pas les chiffres du simulateur.</div>
<h3>Quand ça ne répond pas</h3>
<p>Les messages d'échec sont tout aussi parlants, et ils ne veulent pas dire la même chose :</p>
<table class="cmp">
<tr><th>Message</th><th>Ce que ça veut dire</th></tr>
<tr><td><code>Request timed out.</code></td><td>« La demande a expiré » : aucune réponse n'est revenue à temps. Le problème peut être à l'aller <b>ou</b> au retour (une route de retour manquante, une machine qui ne répond pas, un pare-feu qui jette les paquets). C'est le message le moins précis.</td></tr>
<tr><td><code>Reply from 192.168.1.1: Destination net unreachable.</code></td><td>« Réseau de destination injoignable » : un routeur (ici 192.168.1.1, la passerelle de PC-A, qui répond avec son interface tournée vers toi) n'a pas de route vers le réseau de destination. Va regarder sa table de routage.</td></tr>
<tr><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>« Hôte de destination injoignable ». Regarde bien l'adresse : 192.168.1.10, c'est <b>PC-A lui-même</b> ! Sa requête ARP est restée sans réponse : la machine visée (si elle est dans ta rue) ou ta passerelle (sinon) est absente, éteinte, ou a une autre IP. Si l'adresse est celle d'un routeur (par exemple <code>Reply from 10.0.0.2: Destination host unreachable.</code>), c'est ce routeur dont l'ARP a échoué vers la machine finale.</td></tr>
<tr><td><code>Reply from 10.0.0.1: TTL expired in transit.</code></td><td>« TTL expiré en transit » : le TTL du paquet est tombé à zéro dans ce routeur (voir la leçon suivante). Souvent le signe d'une boucle de routage.</td></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>« Échec de l'envoi, erreur générale » : le paquet n'est même pas parti, ta propre machine n'a <b>aucune route</b> pour l'envoyer. Très souvent : pas de passerelle configurée (et une destination hors de ta rue), ou une interface sans IP.</td></tr>
<tr><td><code>Ping request could not find host serveur.lan. Please check the name and try again.</code></td><td>« Impossible de trouver l'hôte serveur.lan, vérifie le nom » : la traduction du nom en IP a échoué (pas de DNS configuré, nom inconnu, serveur DNS muet). Le réseau n'est pas en cause, c'est le DNS (chapitre 6).</td></tr>
</table>
<h3>Le piège des « unreachable » comptés comme reçus</h3>
${diagTrap({ a1: '← 192.168.1.10, c\'est PC-A lui-même :', a2: 'son ARP vers .50 n\'a eu aucune réponse', a3: '← « 0 % de perte » ?! Faux ami !', a4: 'personne n\'a répondu au ping', note: 'Windows compte les messages d\'erreur dans « Received ». Le simulateur fait pareil, exprès.' })}
<p>Voici un piège dans lequel tombent même des habitués de Windows. Quand un message <code>Destination net unreachable.</code> ou <code>Destination host unreachable.</code> revient, Windows le compte comme une <b>réponse reçue</b> : les statistiques affichent alors <code>Received = 4, Lost = 0 (0% loss)</code>, alors que la machine visée n'a <b>jamais</b> répondu. Le simulateur reproduit volontairement ce comportement, pour que tu prennes le bon réflexe dès maintenant :</p>
<div class="warn"><b>Ne te fie pas seulement au bilan</b><br>Lis toujours les lignes de réponse. Un ping n'a réussi que si tu vois <code>Reply from</code> + <b>l'adresse visée</b> + <code>bytes=32 time=… TTL=…</code>. Une ligne « Reply from » suivie d'un message <code>… unreachable.</code> est un <b>échec</b>, même si les statistiques disent 0 % de perte. Seul <code>Request timed out.</code> est compté comme perdu.</div>
<div class="reallife"><b>🏡 Sur ton ordinateur</b><br>Sous Windows, tu retrouveras exactement ce format : <code>Reply from 142.250.75.238: bytes=32 time=12ms TTL=117</code>, 4 pings puis les statistiques (en français si ton Windows est en français : « Réponse de … : octets=32 temps=12 ms TTL=117 »). Sous Linux et macOS, la présentation change : <code>64 bytes from 142.250.75.238: icmp_seq=1 ttl=117 time=12.3 ms</code>. Le ping continue alors jusqu'à ce que tu fasses <b>Ctrl+C</b> (comme <code>ping -t</code> sous Windows), et chaque ligne porte un numéro de séquence (<code>icmp_seq</code>), ce qui permet de repérer exactement quelles requêtes sont restées sans réponse ; Windows ne l'affiche pas. Même information pour l'essentiel, présentation différente.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li><code>Reply from</code> + l'IP visée + un temps = la machine est joignable <b>dans les deux sens</b>.</li>
<li><code>time</code> = durée de l'<b>aller-retour</b> ; <code>bytes</code> = taille des données ; <code>TTL</code> = TTL de la réponse à l'arrivée.</li>
<li>Les statistiques donnent le taux de perte ; une perte partielle signale une liaison instable. Mais les <code>… unreachable.</code> y sont comptés comme reçus : lis les lignes !</li>
<li>Chaque message d'échec pointe vers un endroit différent : apprends à les distinguer.</li></ul></div>` },
    {
      id: 'ttl', title: 'Le TTL : durée de vie et compteur de sauts', html: () => `
<p>Chaque paquet IP contient un petit compteur appelé <b>TTL</b> (<i>Time To Live</i>, durée de vie). L'émetteur lui donne une valeur de départ. Chaque <b>routeur</b> qui fait suivre le paquet lui retire <b>1</b>. Les switchs, eux, n'y touchent pas : ils ne lisent pas l'en-tête IP.</p>
${diagTtl({ note: 'Le paquet arrive chez C avec TTL = 62 : il a traversé 2 routeurs.' })}
<p>Si un routeur reçoit un paquet dont le TTL arriverait à <b>0</b>, il ne le fait pas suivre : il le <b>jette</b> et renvoie à l'expéditeur un message ICMP « <b>TTL dépassé</b> ». Si c'était un ping, le terminal affiche alors <code>Reply from 10.0.0.1: TTL expired in transit.</code> (« TTL expiré en transit »), avec l'adresse du routeur qui a jeté le paquet.</p>
<h3>Pourquoi tuer des paquets ?</h3>
<p>Ça peut sembler brutal. Mais imagine une erreur de configuration : R1 croit que le chemin vers un réseau passe par R2, et R2 croit qu'il passe par R1. C'est une <b>boucle de routage</b>, et ça arrive plus souvent qu'on ne le croit, surtout pendant qu'on modifie des routes.</p>
${diagLoop({ toR2: 'R1 : « c\'est par R2 »', toR1: 'R2 : « c\'est par R1 »', drop: 'jeté !', note: 'Sans TTL, ce paquet ferait des allers-retours pour toujours et saturerait le lien.' })}
<p>Sans TTL, chaque paquet pris dans la boucle tournerait éternellement, et les paquets s'accumuleraient jusqu'à saturer complètement le lien. Avec le TTL, chaque paquet meurt au bout d'au plus 64 (ou 128, ou 255) passages. La boucle reste un problème à corriger, mais elle ne fait plus tomber tout le réseau. Malgré son nom, le TTL ne mesure donc pas du temps : c'est un <b>nombre maximum de sauts</b>.</p>
<h3>Les valeurs de départ</h3>
<p>Chaque système d'exploitation choisit sa valeur de départ. Les plus courantes :</p>
<table class="cmp">
<tr><th>Système</th><th>TTL de départ habituel</th></tr>
<tr><td>Linux, Android, macOS, iOS</td><td><code>64</code></td></tr>
<tr><td>Windows</td><td><code>128</code></td></tr>
<tr><td>Beaucoup de routeurs et d'équipements réseau</td><td><code>255</code></td></tr>
</table>
<p class="small">Ces valeurs se changent dans la configuration, donc ce sont des habitudes, pas des lois. Dans le simulateur, tous les appareils partent de 64.</p>
<h3>Déduire le nombre de sauts</h3>
<p>Voilà où ça devient pratique. Le TTL affiché dans une réponse de ping est le TTL du paquet de <b>réponse</b>, à son arrivée chez toi. La machine distante l'a mis à sa valeur de départ, et chaque routeur sur le chemin du retour a retiré 1. Donc :</p>
<p><b>nombre de routeurs ≈ valeur de départ − TTL reçu</b></p>
<p>Mais quelle valeur de départ ? On ne la connaît pas, on la <b>devine</b> : c'est presque toujours la valeur courante (64, 128 ou 255) juste au-dessus du TTL reçu, parce qu'un chemin sur Internet dépasse rarement une trentaine de routeurs. Trois exemples :</p>
<ul>
<li>Tu reçois <code>TTL=117</code>. La valeur juste au-dessus est 128 : la machine est peut-être sous Windows (mais certains serveurs et équipements partent aussi de 128), et il y a <b>128 − 117 = 11</b> routeurs entre vous.</li>
<li>Tu reçois <code>TTL=53</code>. Valeur juste au-dessus : 64. C'est probablement un Linux (beaucoup de serveurs web le sont), à <b>64 − 53 = 11</b> routeurs.</li>
<li>Tu reçois <code>TTL=64</code>. Personne n'a décrémenté : la machine est <b>dans ton réseau local</b>, aucun routeur entre vous.</li>
</ul>
<p>Dans le simulateur, puisque tout le monde part de 64, c'est encore plus simple : <code>TTL=63</code> veut dire un routeur entre vous, <code>TTL=62</code> deux routeurs, etc.</p>
<div class="warn"><b>Une nuance</b><br>Ce calcul compte les routeurs du chemin <b>retour</b>. Sur Internet, l'aller et le retour ne prennent pas toujours le même chemin, donc le nombre peut légèrement différer de celui que montrerait un traceroute (qui, lui, mesure l'aller).</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le <b>TTL</b> diminue de 1 à chaque routeur ; à 0, le paquet est jeté et un « TTL dépassé » part vers l'expéditeur.</li>
<li>Il protège le réseau des <b>boucles de routage</b> ; c'est un nombre de sauts, pas un temps.</li>
<li>Départs courants : <b>64</b> (Linux, macOS), <b>128</b> (Windows), 255 (équipements réseau).</li>
<li>Sauts ≈ départ deviné − TTL reçu.</li></ul></div>` },
    {
      id: 'traceroute', title: 'Traceroute : suivre le chemin', html: () => `
<p>Le ping te dit si une machine répond. Mais si elle ne répond pas, ou si c'est lent, tu voudrais savoir <b>par où passent</b> tes paquets, et <b>où</b> ils se perdent. C'est le travail de <b>traceroute</b>. Sous Windows, la commande s'appelle <code>tracert</code> : c'est elle que tu taperas dans le simulateur (<code>traceroute</code> y marche aussi, c'est le nom de la commande sous Linux et macOS). Et son fonctionnement est une petite merveille d'astuce : il détourne le TTL et le message « TTL dépassé ».</p>
${diagTrace({ r1: 'R1 jette le paquet → « TTL dépassé »', r2: 'R2 jette le paquet → « TTL dépassé »', c: 'PC-C répond : arrivé !' })}
<h3>Le principe, pas à pas</h3>
<ol class="steps">
<li>Traceroute envoie vers la destination des paquets de test (des <b>sondes</b>, trois à chaque fois) avec un <b>TTL de 1</b>. Le premier routeur les reçoit, retire 1, tombe à 0 : il les jette et renvoie « TTL dépassé ». Ce message vient de <b>lui</b>, donc traceroute connaît maintenant l'adresse du premier routeur, et le temps qu'il a fallu pour l'atteindre.</li>
<li>Nouvelles sondes, <b>TTL de 2</b>. Le premier routeur les fait suivre (TTL 1), le deuxième les jette et répond. Voilà le deuxième saut.</li>
<li>Et ainsi de suite, en augmentant le TTL de 1 à chaque fois, jusqu'à 30 sauts au maximum.</li>
<li>Quand le TTL est enfin assez grand, les sondes atteignent la destination, qui répond normalement (un echo reply, puisque <code>tracert</code> envoie des echo request, comme un ping). Traceroute s'arrête : le chemin complet est connu.</li>
</ol>
<p>Personne n'a été conçu pour « répondre à traceroute » : les routeurs font simplement leur travail normal (jeter les paquets trop vieux et prévenir l'expéditeur). Traceroute se contente de provoquer ces messages exprès, un saut après l'autre.</p>
<h3>Lire le résultat</h3>
<p>Voici ce que donne <code>tracert 192.168.3.10</code> de PC-A vers PC-C dans le réseau à trois rues de l'exercice (PC-A en <code>192.168.1.0/24</code>, un réseau <code>10.0.0.0/24</code> entre les deux routeurs, PC-C en <code>192.168.3.0/24</code>) :</p>
${diagTraceOut({ l0: '← 30 sauts au maximum', l1: '← R1, vu depuis le côté de PC-A', l2: '← R2, son interface vers R1', l3: '← la destination elle-même', cols: 'Chaque ligne : numéro du saut · trois temps (un par sonde) · adresse qui a répondu.' })}
<ul>
<li><code>Tracing route to 192.168.3.10 over a maximum of 30 hops:</code> : « recherche de l'itinéraire vers 192.168.3.10, en 30 sauts au maximum ».</li>
<li>Chaque ligne suivante est un <b>saut</b> : son numéro (c'est aussi le TTL utilisé), puis <b>trois temps</b> aller-retour, un par sonde, puis l'adresse qui a répondu. Dans le simulateur, les trois sondes partent en même temps et font exactement le même chemin, d'où trois temps identiques ; sur un vrai réseau, ils varient un peu, et c'est justement ce qui permet de voir si la liaison est stable.</li>
<li><code>Trace complete.</code> : « itinéraire terminé », la destination a répondu.</li>
</ul>
<p>Remarque un détail important : pour R1, on voit <code>192.168.1.1</code> et pas <code>10.0.0.1</code>. En général, un routeur répond avec l'adresse de l'interface <b>par laquelle le paquet est entré</b>, donc celle qui est tournée vers toi. Un routeur a autant d'adresses que d'interfaces, et traceroute n'en montre qu'une.</p>
<h3>Quand le chemin s'arrête</h3>
<table class="cmp">
<tr><th>Ce que tu lis</th><th>Ce que ça veut dire</th></tr>
<tr><td><code>&nbsp;&nbsp;2&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;Request timed out.</code></td><td>Les étoiles : aucune des trois sondes n'a eu de réponse à temps pour ce saut (« la demande a expiré »). Voir plus bas.</td></tr>
<tr><td><code>&nbsp;&nbsp;2&nbsp;&nbsp;192.168.1.1&nbsp;&nbsp;reports: Destination net unreachable.</code></td><td>« 192.168.1.1 signale : réseau de destination injoignable ». Ce routeur n'a pas de route vers la destination : le chemin s'arrête chez lui, et <code>tracert</code> affiche aussitôt <code>Trace complete.</code></td></tr>
<tr><td><code>Unable to contact IP driver. General failure.</code></td><td>« Impossible de contacter le pilote IP, erreur générale » : comme le <code>General failure</code> du ping, ton PC n'a <b>aucune route</b> pour envoyer les sondes (souvent : pas de passerelle).</td></tr>
<tr><td><code>Unable to resolve target system name www.x.fr.</code></td><td>« Impossible de résoudre le nom www.x.fr » : le DNS n'a pas su traduire le nom en adresse.</td></tr>
</table>
<h3>Les différences dans la vraie vie</h3>
<ul>
<li><b>Trois essais par saut</b>, comme dans le simulateur. Le vrai <code>tracert</code> envoie ses trois sondes l'une après l'autre, le simulateur les envoie en même temps : c'est pour ça que ses trois temps sont identiques.</li>
<li><b>Des noms en plus.</b> Le vrai <code>tracert</code> essaie aussi de trouver le <b>nom</b> de chaque routeur (par une recherche DNS inverse) et l'affiche à côté de son adresse. C'est souvent instructif (le nom contient parfois la ville), mais lent : <code>tracert -d</code> s'en passe. Le simulateur n'affiche que les adresses.</li>
<li><b>Pas toujours de l'ICMP.</b> <code>tracert</code> sous Windows envoie des echo request ICMP, comme le simulateur. Le <code>traceroute</code> de Linux envoie par défaut des paquets <b>UDP</b> vers des ports improbables ; la destination, qui n'a aucun programme sur ces ports, répond « port injoignable », et c'est ce qui signale l'arrivée. Le principe du TTL croissant est le même.</li>
<li><b>Les étoiles.</b> Une ligne d'étoiles suivie de <code>Request timed out.</code> veut dire qu'aucune réponse n'est arrivée pour ce saut dans le délai. Souvent, c'est un routeur réglé pour ne pas envoyer de « TTL dépassé », ou qui limite ses réponses ; si les lignes suivantes répondent, le chemin fonctionne. Si en revanche toutes les lignes après un certain saut ne sont que des étoiles, c'est probablement là que ça coince (et <code>tracert</code> continuera ainsi jusqu'au 30<sup>e</sup> saut : <b>Ctrl+C</b> l'arrête).</li>
<li><b>Un nombre de sauts maximal</b> : 30 par défaut, sur les vrais systèmes comme dans le simulateur.</li>
</ul>
<div class="reallife"><b>🏡 Essaie sur ton ordinateur</b><br>Sous Windows, ouvre l'invite de commandes et tape <code>tracert google.com</code> (sous Linux ou macOS : <code>traceroute google.com</code>). Tu verras d'abord ta box, puis les routeurs de ton fournisseur d'accès, puis ceux du réseau de Google. Les premiers sauts ont des temps de quelques millisecondes ; si un saut fait soudain un bond de 80 ms, c'est souvent un câble qui traverse un océan.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Le réseau à trois rues est déjà configuré. Depuis PC-A, fais d'abord un ping vers PC-C et regarde le TTL des réponses : combien de routeurs peux-tu en déduire ? Puis lance <code>tracert 192.168.3.10</code> et associe chaque ligne à un appareil du schéma.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Traceroute (<code>tracert</code> sous Windows) envoie des sondes avec un TTL de 1, 2, 3… ; chaque routeur qui les jette se dévoile par un « TTL dépassé ».</li>
<li>Chaque ligne = un saut : numéro, trois temps aller-retour (trois sondes), adresse de l'interface qui a répondu.</li>
<li>Des étoiles isolées ne sont pas une panne ; des étoiles jusqu'à la fin indiquent où le chemin s'arrête.</li></ul></div>` },
    {
      id: 'method', title: 'Tester pas à pas, et les limites du ping', html: () => `
<p>Tu sais maintenant lire un ping et un traceroute. Reste à t'en servir avec méthode. Quand « rien ne marche », le pire est de tester au hasard. La bonne approche consiste à partir de ta propre machine et à <b>t'éloigner un cran à la fois</b>. Le premier test qui échoue te dit où chercher.</p>
${diagMethod({ up: 'On s\'éloigne un cran à chaque test ↗', own: 'ma propre IP', gw: 'passerelle', far: 'IP distante', name: 'un nom', t1: ['la pile réseau', 'du système'], t2: ['ma carte et', 'ma config IP'], t3: ['mon réseau', 'local'], t4: ['le routage', 'et le retour'], t5: ['le DNS', ''] })}
<ol class="steps">
<li><b><code>ping 127.0.0.1</code></b>, l'adresse de <b>bouclage</b> (<i>loopback</i>, aussi appelée <code>localhost</code>). Le paquet ne sort même pas de la machine : il fait demi-tour à l'intérieur. Tu dois lire <code>Reply from 127.0.0.1: bytes=32 time=… TTL=64</code>. Si ça échoue, c'est le système lui-même qui a un problème. C'est rarissime, mais ça prend une seconde à vérifier.</li>
<li><b>Ta propre IP</b> (par exemple <code>ping 192.168.1.10</code>). Ça confirme que l'adresse est bien configurée sur ta carte. Avant ce test, fais un <code>ipconfig</code> (ou <code>ipconfig /all</code> pour le détail) : une ligne <code>IPv4 Address</code> vide, une faute de frappe ou un mauvais <code>Subnet Mask</code> se voient tout de suite. Si l'interface n'a pas d'IP, le ping répond <code>PING: transmit failed. General failure.</code></li>
<li><b>La passerelle</b> (<code>ping 192.168.1.1</code>). Cette fois, le paquet sort vraiment sur le câble, traverse le switch et revient. Si ça échoue : câble, switch, IP ou masque incohérent avec celui de la passerelle, ou adresse de passerelle erronée. Le message typique est <code>Reply from 192.168.1.10: Destination host unreachable.</code> : c'est ton PC lui-même qui répond, son ARP vers la passerelle est resté sans réponse (et souviens-toi du piège : les statistiques afficheront quand même <code>Received = 4</code>). Un <code>arp -a</code> te le confirmera : la passerelle n'y figure pas, ou tu lis <code>No ARP Entries Found.</code> (« aucune entrée ARP trouvée »).</li>
<li><b>Une IP distante</b>, au-delà du routeur (par exemple <code>ping 192.168.3.10</code>). Ça teste le routage, à l'aller <b>et au retour</b>. Si ça échoue alors que la passerelle répond, c'est un problème de routes (chapitre suivant) : <code>Reply from 192.168.1.1: Destination net unreachable.</code> si un routeur n'a pas de route à l'aller, <code>Request timed out.</code> si c'est plutôt le retour qui manque. Un <code>tracert 192.168.3.10</code> te montrera jusqu'où ça va.</li>
<li><b>Un nom</b> (par exemple <code>ping serveur.lan</code>). Ça ajoute la résolution DNS (chapitre 6). Si l'IP distante répond mais que tu lis <code>Ping request could not find host serveur.lan. Please check the name and try again.</code>, inutile de chercher dans le routage : c'est le DNS.</li>
</ol>
<table class="cmp">
<tr><th>Marche</th><th>Ça marche si tu lis…</th><th>Échec typique</th><th>Où chercher</th></tr>
<tr><td>1. <code>ping 127.0.0.1</code></td><td><code>Reply from 127.0.0.1: bytes=32 …</code></td><td>(rarissime)</td><td>Le système</td></tr>
<tr><td>2. <code>ipconfig</code>, puis ta propre IP</td><td>ton IP, ton masque, ta passerelle ; puis <code>Reply from 192.168.1.10: bytes=32 …</code></td><td><code>PING: transmit failed. General failure.</code></td><td>La configuration IP du PC</td></tr>
<tr><td>3. Ta passerelle</td><td><code>Reply from 192.168.1.1: bytes=32 …</code></td><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>Câble, switch, adresse de passerelle, masque ; <code>arp -a</code></td></tr>
<tr><td>4. Une IP distante</td><td><code>Reply from 192.168.3.10: bytes=32 … TTL=62</code></td><td><code>Reply from 192.168.1.1: Destination net unreachable.</code> ou <code>Request timed out.</code></td><td>Les tables de routage (aller et retour) ; <code>tracert</code></td></tr>
<tr><td>5. Un nom</td><td><code>Pinging serveur.lan [192.168.3.10] …</code></td><td><code>Ping request could not find host serveur.lan. …</code></td><td>Le DNS</td></tr>
</table>
<p>Cette méthode suit d'ailleurs l'ordre des couches : d'abord ta machine, puis le réseau local, puis le routage, puis les services. Tu retrouveras la même logique, plus complète, au chapitre 14 sur le dépannage.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>« Internet ne marche plus » ? Ping ta box (souvent <code>192.168.1.1</code> ou <code>192.168.1.254</code>). Si elle répond, ta connexion à la maison est bonne. Puis <code>ping 8.8.8.8</code> (un serveur public bien connu). S'il répond, Internet fonctionne. Puis <code>ping google.com</code>. Si seul ce dernier échoue, c'est un problème de DNS, pas de connexion.</div>
<h3>Les limites du ping</h3>
<p>Le ping est un outil formidable, mais il faut savoir ce qu'il ne dit <b>pas</b>.</p>
<div class="warn"><b>Pas de réponse ne veut pas dire « éteinte »</b><br>Beaucoup de machines et de réseaux <b>bloquent ICMP</b> avec un pare-feu. Le pare-feu de Windows, par exemple, refuse souvent par défaut les pings entrants. De nombreux serveurs sur Internet font pareil. La machine est bien allumée et ses services fonctionnent, elle refuse juste de répondre au ping. Un ping qui échoue est un indice, pas une preuve.</div>
<ul>
<li><b>Une réponse ne veut pas dire « le service marche ».</b> Un serveur web peut répondre au ping alors que le site est en panne : le ping teste la couche réseau, pas le programme qui sert les pages. Pour tester un service, il faut l'interroger directement (ouvrir la page dans un navigateur, par exemple).</li>
<li><b>Le délai d'attente ne dit pas où est le problème.</b> Un <code>Request timed out.</code> peut venir de l'aller comme du retour. C'est là que <code>tracert</code>, les tables de routage et l'onglet Échanges deviennent indispensables.</li>
<li><b>Les temps sont indicatifs.</b> Les routeurs traitent les pings qui leur sont adressés avec une faible priorité : un temps élevé vers un routeur intermédiaire ne veut pas forcément dire que le trafic normal est ralenti.</li>
</ul>
<p class="small">Au chapitre 13, tu pourras écrire toi-même une règle de pare-feu qui bloque ICMP sur un routeur du simulateur, et constater qu'un ping échoue alors que la machine est bien là.</p>
<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li><b>ICMP</b> transporte les messages de service : echo request / reply (ping), destination injoignable (réseau, hôte, port), TTL dépassé.</li>
<li>Un résultat de ping se lit ligne par ligne : qui répond (<code>Reply from</code>), temps aller-retour (<code>time</code>), <code>TTL</code>, puis le bilan des pertes, sans oublier que les <code>… unreachable.</code> y sont comptés comme reçus.</li>
<li>Le <b>TTL</b> baisse de 1 par routeur ; avec les départs courants (64, 128, 255), on en déduit le nombre de sauts.</li>
<li><b>Traceroute</b> (<code>tracert</code> sous Windows) utilise des TTL croissants pour faire se dévoiler chaque routeur du chemin.</li>
<li>On teste du plus proche au plus lointain : 127.0.0.1, sa propre IP, la passerelle, une IP distante, un nom. Et un ping bloqué ne prouve pas qu'une machine est éteinte.</li></ul></div>
<div class="tryit"><b>🛠️ À toi de jouer : la méthode en vrai</b><p>Un réseau qui marche presque. PC-A n'arrive pas à joindre PC-C, et c'est à toi de trouver pourquoi <b>en suivant l'échelle</b>, sans deviner : bouclage, configuration, ta propre adresse, ta passerelle, puis la machine distante. La première marche qui casse te dit où chercher.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'Un routeur reçoit un paquet pour un réseau qu\'il ne connaît pas du tout. Quel message ICMP renvoie-t-il à l\'expéditeur ?', a: ['Echo reply', 'TTL dépassé', 'Destination injoignable : réseau', 'Aucun, il garde le paquet en attente'], ok: 2, why: 'Sans route vers ce réseau, le routeur jette le paquet et prévient l\'expéditeur avec un « réseau de destination injoignable » (type 3, code 0).' },
        { q: 'Tu pingues un serveur et tu lis « TTL=118 ». Quelle est l\'interprétation la plus probable ?', a: ['Il est à 118 routeurs de toi', 'C\'est probablement un Windows (départ 128), à environ 10 routeurs', 'C\'est un Linux dans ton réseau local', 'Le ping a mis 118 ms'], ok: 1, why: 'La valeur courante juste au-dessus de 118 est 128, le départ habituel de Windows : 128 − 118 = 10 routeurs sur le chemin du retour.' },
        { q: 'Comment traceroute découvre-t-il le deuxième routeur du chemin ?', a: ['Il lui demande sa table de routage', 'Il envoie un paquet avec TTL = 2 ; ce routeur le jette et répond « TTL dépassé »', 'Il lit l\'adresse dans la réponse ARP', 'Le premier routeur lui envoie la liste'], ok: 1, why: 'Avec un TTL de 2, le premier routeur fait suivre (TTL 1), le deuxième tombe à 0, jette le paquet et se dévoile en renvoyant « TTL dépassé ».' },
        { q: 'Ta passerelle répond au ping, une IP distante aussi, mais « ping serveur.lan » échoue. Où chercher en priorité ?', a: ['Le câble', 'Le masque', 'Le DNS', 'La table de routage'], ok: 2, why: 'Si les IP répondent, le réseau et le routage fonctionnent. Seule l\'étape en plus, la traduction du nom en IP, pose problème : c\'est le DNS.' },
        { q: 'Un ping vers un serveur web donne « Request timed out. », mais le site s\'affiche dans le navigateur. Comment est-ce possible ?', a: ['C\'est impossible', 'Le serveur (ou un pare-feu) bloque ICMP, mais laisse passer le web', 'Le navigateur utilise un autre câble', 'Le TTL du ping était trop grand'], ok: 1, why: 'Bloquer ICMP est courant. Le ping échoue, mais le service web, qui utilise un autre protocole, fonctionne. Un ping bloqué n\'est pas une preuve de panne.' },
      ] },
  ],
  en: [
    {
      id: 'icmp', title: 'ICMP: the network\'s service messages', html: () => `
<p class="lead">When a packet doesn't arrive, how can the sender find out? IP on its own tells nobody: it carries packets on a “best effort” basis, with no guarantee and no acknowledgement. So that machines can report problems to each other or test each other, there's a companion protocol: <b>ICMP</b>.</p>
<p><b>ICMP</b> (<i>Internet Control Message Protocol</i>) is used to exchange small <b>service messages</b>: “I'm here”, “I can't reach that network”, “your packet made too many hops, I dropped it”… It doesn't carry your data (your web page, your message): it carries information <b>about</b> the network itself. It's the protocol used by <code>ping</code> and <code>traceroute</code>, the two diagnostic tools you'll use most often.</p>
${diagIcmp({ eth: 'Ethernet frame', ip: 'IP packet', proto: 'protocol = 1 (ICMP)', type: 'type 8, code 0 = echo request', note1: 'ICMP is carried directly inside an IP packet. No TCP, no UDP,', note2: 'and therefore no port number: you don\'t “ping” a port, you ping an IP address.' })}
<p>An ICMP message travels inside an ordinary IP packet, with its source and destination addresses, its TTL, and a “protocol” field set to <code>1</code> to say “what I carry is ICMP”. The message itself starts with two numbers: a <b>type</b> (the broad family of the message) and a <b>code</b> (the detail).</p>
<h3>The messages you need to know</h3>
<table class="cmp">
<tr><th>Type</th><th>Name</th><th>Who sends it, and when?</th></tr>
<tr><td><code>8</code></td><td><b>Echo request</b></td><td>Whoever runs a <code>ping</code>. “Can you hear me?”</td></tr>
<tr><td><code>0</code></td><td><b>Echo reply</b></td><td>The pinged machine, if it receives the request. “Yes, I hear you.”</td></tr>
<tr><td><code>3</code></td><td><b>Destination unreachable</b></td><td>A router (or the destination) that cannot deliver the packet. The code says why (see below).</td></tr>
<tr><td><code>11</code></td><td><b>TTL exceeded</b> (<i>Time Exceeded</i>)</td><td>A router that had to drop a packet because its TTL reached zero. It's the basis of traceroute.</td></tr>
</table>
<p>The “destination unreachable” message comes in several variants, depending on its code. The three main ones:</p>
<ul>
<li><b>Network unreachable</b> (code 0): a router received the packet but has <b>no route</b> to the destination network. It doesn't know where to send it.</li>
<li><b>Host unreachable</b> (code 1): the router knows the network, it's even directly connected to it, but the machine doesn't answer (often its ARP request got no reply: machine off or non-existent IP).</li>
<li><b>Port unreachable</b> (code 3): the packet did reach the machine, but no program is listening on the requested port (we'll see ports in chapter 8). This message is sent by the destination itself.</li>
</ul>
<p>What makes them precious is that these messages say <b>who</b> had the problem: the source address of the error message is that of the device that sent it. In the terminal it looks like <code>Reply from 10.0.0.2: Destination net unreachable.</code>, which means “your packet got as far as 10.0.0.2, and that's where it got lost”. That's often half of the troubleshooting.</p>
${diagWho({ req: 'echo request (type 8)', rep: 'echo reply (type 0)', unreach: 'R1: “network unreachable” (type 3)', ttl: 'R2: “TTL exceeded” (type 11)', note: 'Error messages always go back to the sender of the original packet.' })}
<p class="small">A common-sense rule: a device never sends an ICMP error message about another ICMP error message. Otherwise two errors could answer each other forever.</p>
<div class="tryit"><b>🔎 In the simulator</b><p>The simulator handles echo request / reply, TTL exceeded, and the “network unreachable” and “host unreachable” messages. In the <b>Exchanges</b> tab, click an ICMP packet to see its type in plain words.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li><b>ICMP</b> carries service messages about the network; it travels inside an IP packet (protocol 1), with no port.</li>
<li>Echo request (8) / echo reply (0): that's ping.</li>
<li>Destination unreachable (3): network (no route), host (machine absent), port (no program).</li>
<li>TTL exceeded (11): a router dropped a packet at the end of its life.</li></ul></div>` },
    {
      id: 'ping', title: 'Ping: reading a result line by line', html: () => `
<p>When “the Internet doesn't work”, any technician's first reflex is a <b>ping</b>. The name comes from the “ping” of sonar: send a sound, wait for the echo. Here, the command sends ICMP <b>echo requests</b> to an address and waits for the <b>echo replies</b>. Simple. But the result holds much more information than a plain “yes / no”, as long as you know how to read it.</p>
${diagPing({ a1: 'the command', a2: 'the announcement', a3: 'one line per reply', a4: 'the loss summary', a5: 'the times', note: 'The first time is longer: that\'s the ARP exchange from chapter 3!' })}
<p>The terminal of the simulator's PCs imitates the Windows <b>command prompt</b> (servers run Linux, which chapter 15 covers): the messages are exactly the ones you'll see on a real PC.</p>
<h3>Line by line</h3>
<ol class="steps">
<li><b>The command</b>: <code>ping 192.168.1.20</code>. You can also give a name (<code>ping server.lan</code>); it will then be translated into an IP by DNS before sending. The <code>-n 10</code> option asks for 10 pings instead of 4; the <code>-t</code> option pings non-stop until you press <b>Ctrl+C</b> (the statistics are shown then).</li>
<li><b>The announcement</b>: <code>Pinging 192.168.1.20 with 32 bytes of data:</code>. If you gave a name, the IP found is shown in brackets, for example <code>Pinging server.lan [192.168.1.20] with 32 bytes of data:</code>. That's already useful information: DNS works, and here's the address it gave.</li>
<li><b>One line per reply</b>. Let's take apart <code>Reply from 192.168.1.20: bytes=32 time=3200ms TTL=64</code>:
<ul>
<li><code>Reply from 192.168.1.20</code>: <b>who</b> answered. Here it's the targeted machine: success. Careful, if it's a different address followed by an error message (for example a router saying <code>Destination net unreachable.</code>), it's <b>not</b> a success!</li>
<li><code>bytes=32</code>: the size of the data carried in the echo (32 bytes, Windows's default). The reply sends the same data back.</li>
<li><code>time=3200ms</code>: the <b>round-trip time</b> (RTT), between sending the request and receiving the reply. Not just the way there: there <b>and</b> back.</li>
<li><code>TTL=64</code>: the TTL of the <b>reply</b> packet when it arrived. We'll see in the next lesson that you can work out the number of routers crossed from it.</li>
</ul></li>
<li><b>The statistics</b>: <code>Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)</code>. 0 %: all is well. 100 %: nothing gets through. In between (say 25 %), the link is unstable: damaged cable, weak Wi‑Fi, overloaded device. But watch out for the trap explained below!</li>
<li><b>The times</b>: <code>Approximate round trip times in milli-seconds</code>: <code>Minimum</code>, <code>Maximum</code> and <code>Average</code>. A maximum far above the average signals hiccups.</li>
</ol>
<p>Notice the first time, twice as long as the last two. You know why: before the very first echo, PC-A had to do its ARP exchange. The second one, sent while ARP was still in progress, also waited a little. The following ones benefit from the cache.</p>
<div class="warn"><b>The simulator's times are not realistic</b><br>The simulator deliberately slows everything down so you can watch packets move (about 400 ms per cable crossed). On a real local network, a ping usually takes less than a millisecond (Windows then shows <code>time&lt;1ms</code>); to a server in your own country over fibre, a few milliseconds to a few tens; to the other side of the world, one to a few hundred. Remember the orders of magnitude, not the simulator's figures.</div>
<h3>When it doesn't answer</h3>
<p>Failure messages are just as telling, and they don't mean the same thing:</p>
<table class="cmp">
<tr><th>Message</th><th>What it means</th></tr>
<tr><td><code>Request timed out.</code></td><td>No reply came back in time. The problem can be on the way there <b>or</b> back (a missing return route, a machine that doesn't answer, a firewall dropping packets). It's the least precise message.</td></tr>
<tr><td><code>Reply from 192.168.1.1: Destination net unreachable.</code></td><td>A router (here 192.168.1.1, PC-A's gateway, answering with its interface facing you) has no route to the destination network. Go and look at its routing table.</td></tr>
<tr><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>Look closely at the address: 192.168.1.10 is <b>PC-A itself</b>! Its ARP request got no answer: the target machine (if it's on your street) or your gateway (otherwise) is absent, switched off, or has a different IP. If the address is a router's (for example <code>Reply from 10.0.0.2: Destination host unreachable.</code>), it's that router whose ARP failed towards the final machine.</td></tr>
<tr><td><code>Reply from 10.0.0.1: TTL expired in transit.</code></td><td>The packet's TTL reached zero in that router (see the next lesson). Often the sign of a routing loop.</td></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>The packet didn't even leave: your own machine has <b>no route</b> to send it. Very often: no gateway configured (and a destination off your street), or an interface without an IP.</td></tr>
<tr><td><code>Ping request could not find host server.lan. Please check the name and try again.</code></td><td>Translating the name into an IP failed (no DNS configured, unknown name, silent DNS server). The network isn't to blame, DNS is (chapter 6).</td></tr>
</table>
<h3>The trap: “unreachable” counted as received</h3>
${diagTrap({ a1: '← 192.168.1.10 is PC-A itself:', a2: 'its ARP for .50 got no answer', a3: '← “0% loss”?! Don\'t be fooled!', a4: 'nobody answered the ping', note: 'Windows counts error messages under “Received”. The simulator does the same, on purpose.' })}
<p>Here's a trap that catches even seasoned Windows users. When a <code>Destination net unreachable.</code> or <code>Destination host unreachable.</code> message comes back, Windows counts it as a <b>received reply</b>: the statistics then show <code>Received = 4, Lost = 0 (0% loss)</code>, even though the target machine <b>never</b> answered. The simulator reproduces this behaviour on purpose, so you build the right reflex now:</p>
<div class="warn"><b>Don't rely on the summary alone</b><br>Always read the reply lines. A ping only succeeded if you see <code>Reply from</code> + <b>the targeted address</b> + <code>bytes=32 time=… TTL=…</code>. A “Reply from” line followed by a <code>… unreachable.</code> message is a <b>failure</b>, even if the statistics say 0% loss. Only <code>Request timed out.</code> is counted as lost.</div>
<div class="reallife"><b>🏡 On your computer</b><br>On Windows you'll find exactly this format: <code>Reply from 142.250.75.238: bytes=32 time=12ms TTL=117</code>, 4 pings and then the statistics. On Linux and macOS the layout changes: <code>64 bytes from 142.250.75.238: icmp_seq=1 ttl=117 time=12.3 ms</code>. Ping then keeps going until you press <b>Ctrl+C</b> (like <code>ping -t</code> on Windows), and each line carries a sequence number (<code>icmp_seq</code>), which lets you spot exactly which requests went unanswered; Windows doesn't show it. Essentially the same information, different layout.</div>
<div class="keypoint"><b>Key points</b><ul>
<li><code>Reply from</code> + the targeted IP + a time = the machine is reachable <b>both ways</b>.</li>
<li><code>time</code> = <b>round-trip</b> duration; <code>bytes</code> = data size; <code>TTL</code> = the reply's TTL on arrival.</li>
<li>The statistics give the loss rate; partial loss signals an unstable link. But <code>… unreachable.</code> replies are counted as received: read the lines!</li>
<li>Each failure message points to a different place: learn to tell them apart.</li></ul></div>` },
    {
      id: 'ttl', title: 'TTL: lifetime and hop counter', html: () => `
<p>Every IP packet carries a small counter called <b>TTL</b> (<i>Time To Live</i>). The sender gives it a starting value. Every <b>router</b> that forwards the packet takes <b>1</b> off. Switches don't touch it: they don't read the IP header.</p>
${diagTtl({ note: 'The packet reaches C with TTL = 62: it crossed 2 routers.' })}
<p>If a router receives a packet whose TTL would reach <b>0</b>, it doesn't forward it: it <b>drops</b> it and sends the sender an ICMP “<b>TTL exceeded</b>” message. If it was a ping, the terminal then shows <code>Reply from 10.0.0.1: TTL expired in transit.</code>, with the address of the router that dropped the packet.</p>
<h3>Why kill packets?</h3>
<p>It may sound harsh. But imagine a configuration mistake: R1 thinks the way to some network goes through R2, and R2 thinks it goes through R1. That's a <b>routing loop</b>, and it happens more often than you'd think, especially while routes are being changed.</p>
${diagLoop({ toR2: 'R1: “it\'s via R2”', toR1: 'R2: “it\'s via R1”', drop: 'dropped!', note: 'Without a TTL, this packet would bounce back and forth forever and saturate the link.' })}
<p>Without a TTL, every packet caught in the loop would circle forever, and packets would pile up until the link was completely saturated. With the TTL, each packet dies after at most 64 (or 128, or 255) passes. The loop is still a problem to fix, but it no longer brings down the whole network. Despite its name, the TTL doesn't measure time: it's a <b>maximum number of hops</b>.</p>
<h3>Starting values</h3>
<p>Each operating system picks its own starting value. The most common:</p>
<table class="cmp">
<tr><th>System</th><th>Usual starting TTL</th></tr>
<tr><td>Linux, Android, macOS, iOS</td><td><code>64</code></td></tr>
<tr><td>Windows</td><td><code>128</code></td></tr>
<tr><td>Many routers and network devices</td><td><code>255</code></td></tr>
</table>
<p class="small">These values can be changed in the configuration, so they're habits, not laws. In the simulator, every device starts at 64.</p>
<h3>Working out the number of hops</h3>
<p>This is where it gets handy. The TTL shown in a ping reply is the TTL of the <b>reply</b> packet when it reached you. The remote machine set it to its starting value, and each router on the way back took 1 off. So:</p>
<p><b>number of routers ≈ starting value − TTL received</b></p>
<p>But which starting value? We don't know it, we <b>guess</b> it: it's almost always the common value (64, 128 or 255) just above the TTL received, because a path across the Internet rarely goes beyond thirty or so routers. Three examples:</p>
<ul>
<li>You receive <code>TTL=117</code>. The value just above is 128: the machine may be running Windows (though some servers and devices also start at 128), and there are <b>128 − 117 = 11</b> routers between you.</li>
<li>You receive <code>TTL=53</code>. Value just above: 64. Probably a Linux machine (many web servers are), <b>64 − 53 = 11</b> routers away.</li>
<li>You receive <code>TTL=64</code>. Nobody decremented it: the machine is <b>on your local network</b>, no router between you.</li>
</ul>
<p>In the simulator, since everyone starts at 64, it's even simpler: <code>TTL=63</code> means one router between you, <code>TTL=62</code> two routers, and so on.</p>
<div class="warn"><b>One nuance</b><br>This calculation counts the routers on the <b>return</b> path. On the Internet, the way there and the way back don't always take the same path, so the number may differ slightly from what a traceroute would show (traceroute measures the way there).</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The <b>TTL</b> goes down by 1 at each router; at 0, the packet is dropped and a “TTL exceeded” goes back to the sender.</li>
<li>It protects the network from <b>routing loops</b>; it's a hop count, not a time.</li>
<li>Common starting values: <b>64</b> (Linux, macOS), <b>128</b> (Windows), 255 (network devices).</li>
<li>Hops ≈ guessed starting value − TTL received.</li></ul></div>` },
    {
      id: 'traceroute', title: 'Traceroute: following the path', html: () => `
<p>Ping tells you whether a machine answers. But if it doesn't, or if it's slow, you'd like to know <b>which way</b> your packets go, and <b>where</b> they get lost. That's the job of <b>traceroute</b>. On Windows the command is called <code>tracert</code>: that's what you'll type in the simulator (<code>traceroute</code> works there too; it's the command's name on Linux and macOS). And the way it works is a little gem of cleverness: it hijacks the TTL and the “TTL exceeded” message.</p>
${diagTrace({ r1: 'R1 drops it → “TTL exceeded”', r2: 'R2 drops it → “TTL exceeded”', c: 'PC-C replies: arrived!' })}
<h3>The principle, step by step</h3>
<ol class="steps">
<li>Traceroute sends test packets (<b>probes</b>, three at a time) towards the destination with a <b>TTL of 1</b>. The first router receives them, takes 1 off, hits 0: it drops them and sends back “TTL exceeded”. That message comes from <b>it</b>, so traceroute now knows the first router's address, and how long it took to reach it.</li>
<li>New probes, <b>TTL of 2</b>. The first router forwards them (TTL 1), the second drops them and replies. There's the second hop.</li>
<li>And so on, increasing the TTL by 1 each time, up to 30 hops at most.</li>
<li>When the TTL is finally big enough, the probes reach the destination, which answers normally (an echo reply, since <code>tracert</code> sends echo requests, like ping). Traceroute stops: the whole path is known.</li>
</ol>
<p>Nobody was designed to “answer traceroute”: routers simply do their normal job (drop packets that are too old and tell the sender). Traceroute just triggers those messages on purpose, one hop after another.</p>
<h3>Reading the result</h3>
<p>Here's what <code>tracert 192.168.3.10</code> gives from PC-A to PC-C in the exercise's three-street network (PC-A on <code>192.168.1.0/24</code>, a <code>10.0.0.0/24</code> network between the two routers, PC-C on <code>192.168.3.0/24</code>):</p>
${diagTraceOut({ l0: '← 30 hops at most', l1: '← R1, seen from PC-A\'s side', l2: '← R2, its interface facing R1', l3: '← the destination itself', cols: 'Each line: hop number · three times (one per probe) · address that answered.' })}
<p>Each hop line gives its number (which is also the TTL used), then <b>three</b> round-trip times, one per probe, then the address that answered. In the simulator the three probes leave at the same time and take exactly the same path, hence three identical times; on a real network they vary a little, and that's precisely what shows whether the link is stable. <code>Trace complete.</code> means the destination answered.</p>
<p>Notice an important detail: for R1 we see <code>192.168.1.1</code>, not <code>10.0.0.1</code>. Generally, a router answers with the address of the interface <b>the packet came in through</b>, so the one facing you. A router has as many addresses as interfaces, and traceroute only shows one.</p>
<h3>When the path stops</h3>
<table class="cmp">
<tr><th>What you read</th><th>What it means</th></tr>
<tr><td><code>&nbsp;&nbsp;2&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;*&nbsp;&nbsp;Request timed out.</code></td><td>The stars: none of the three probes got an answer in time for this hop. See below.</td></tr>
<tr><td><code>&nbsp;&nbsp;2&nbsp;&nbsp;192.168.1.1&nbsp;&nbsp;reports: Destination net unreachable.</code></td><td>That router has no route to the destination: the path stops there, and <code>tracert</code> immediately shows <code>Trace complete.</code></td></tr>
<tr><td><code>Unable to contact IP driver. General failure.</code></td><td>Like ping's <code>General failure</code>: your PC has <b>no route</b> to send the probes (often: no gateway).</td></tr>
<tr><td><code>Unable to resolve target system name www.x.fr.</code></td><td>DNS couldn't translate the name into an address.</td></tr>
</table>
<h3>Differences in real life</h3>
<ul>
<li><b>Three tries per hop</b>, as in the simulator. The real <code>tracert</code> sends its three probes one after the other, the simulator sends them at the same time: that's why its three times are identical.</li>
<li><b>Names as well.</b> The real <code>tracert</code> also tries to find each router's <b>name</b> (through a reverse DNS lookup) and shows it next to its address. It's often instructive (the name sometimes contains the city), but slow: <code>tracert -d</code> skips it. The simulator only shows addresses.</li>
<li><b>Not always ICMP.</b> <code>tracert</code> on Windows sends ICMP echo requests, like the simulator. Linux's <code>traceroute</code> sends <b>UDP</b> packets to unlikely ports by default; the destination, which has no program on those ports, answers “port unreachable”, and that's what signals arrival. The rising-TTL principle is the same.</li>
<li><b>The stars.</b> A line of stars followed by <code>Request timed out.</code> means no reply arrived for that hop in time. Often it's a router set not to send “TTL exceeded”, or that rate-limits its replies; if the following lines answer, the path works. If, on the other hand, every line after a certain hop is just stars, that's probably where things get stuck (and <code>tracert</code> will keep going like that up to hop 30: <b>Ctrl+C</b> stops it).</li>
<li><b>A maximum number of hops</b>: 30 by default, on real systems as in the simulator.</li>
</ul>
<div class="reallife"><b>🏡 Try it on your computer</b><br>On Windows, open the command prompt and type <code>tracert google.com</code> (on Linux or macOS: <code>traceroute google.com</code>). You'll first see your home router, then your internet provider's routers, then those of Google's network. The first hops take a few milliseconds; if one hop suddenly jumps by 80 ms, it's often a cable crossing an ocean.</div>
<div class="tryit"><b>🎯 Exercise</b><p>The three-street network is already configured. From PC-A, first ping PC-C and look at the TTL in the replies: how many routers can you deduce? Then run <code>tracert 192.168.3.10</code> and match each line to a device in the diagram.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Traceroute (<code>tracert</code> on Windows) sends probes with a TTL of 1, 2, 3…; each router that drops them reveals itself with a “TTL exceeded”.</li>
<li>Each line = one hop: number, three round-trip times (three probes), address of the interface that answered.</li>
<li>Isolated stars are not a fault; stars all the way to the end show where the path stops.</li></ul></div>` },
    {
      id: 'method', title: 'Testing step by step, and the limits of ping', html: () => `
<p>You can now read a ping and a traceroute. What's left is to use them methodically. When “nothing works”, the worst thing is to test at random. The right approach is to start from your own machine and <b>move one step further at a time</b>. The first test that fails tells you where to look.</p>
${diagMethod({ up: 'Each test goes one step further ↗', own: 'my own IP', gw: 'gateway', far: 'remote IP', name: 'a name', t1: ['the system\'s', 'network stack'], t2: ['my card and', 'IP config'], t3: ['my local', 'network'], t4: ['routing and', 'the way back'], t5: ['DNS', ''] })}
<ol class="steps">
<li><b><code>ping 127.0.0.1</code></b>, the <b>loopback</b> address (also called <code>localhost</code>). The packet doesn't even leave the machine: it turns around inside. You should read <code>Reply from 127.0.0.1: bytes=32 time=… TTL=64</code>. If it fails, the system itself has a problem. That's extremely rare, but it takes one second to check.</li>
<li><b>Your own IP</b> (for example <code>ping 192.168.1.10</code>). This confirms the address is properly configured on your card. Before this test, run <code>ipconfig</code> (or <code>ipconfig /all</code> for the details): an empty <code>IPv4 Address</code> line, a typo or a wrong <code>Subnet Mask</code> show up immediately. If the interface has no IP, ping answers <code>PING: transmit failed. General failure.</code></li>
<li><b>The gateway</b> (<code>ping 192.168.1.1</code>). This time the packet really goes out on the cable, through the switch and back. If it fails: cable, switch, IP or mask inconsistent with the gateway's, or a wrong gateway address. The typical message is <code>Reply from 192.168.1.10: Destination host unreachable.</code>: your PC itself is answering, its ARP for the gateway got no reply (and remember the trap: the statistics will still say <code>Received = 4</code>). An <code>arp -a</code> will confirm it: the gateway isn't listed, or you read <code>No ARP Entries Found.</code></li>
<li><b>A remote IP</b>, beyond the router (for example <code>ping 192.168.3.10</code>). This tests routing, there <b>and back</b>. If it fails while the gateway answers, it's a routing problem (next chapter): <code>Reply from 192.168.1.1: Destination net unreachable.</code> if a router has no route on the way there, <code>Request timed out.</code> if it's rather the way back that's missing. A <code>tracert 192.168.3.10</code> will show you how far it gets.</li>
<li><b>A name</b> (for example <code>ping server.lan</code>). This adds DNS resolution (chapter 6). If the remote IP answers but you read <code>Ping request could not find host server.lan. Please check the name and try again.</code>, don't bother looking at routing: it's DNS.</li>
</ol>
<table class="cmp">
<tr><th>Rung</th><th>It works if you read…</th><th>Typical failure</th><th>Where to look</th></tr>
<tr><td>1. <code>ping 127.0.0.1</code></td><td><code>Reply from 127.0.0.1: bytes=32 …</code></td><td>(extremely rare)</td><td>The system</td></tr>
<tr><td>2. <code>ipconfig</code>, then your own IP</td><td>your IP, mask and gateway; then <code>Reply from 192.168.1.10: bytes=32 …</code></td><td><code>PING: transmit failed. General failure.</code></td><td>The PC's IP configuration</td></tr>
<tr><td>3. Your gateway</td><td><code>Reply from 192.168.1.1: bytes=32 …</code></td><td><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>Cable, switch, gateway address, mask; <code>arp -a</code></td></tr>
<tr><td>4. A remote IP</td><td><code>Reply from 192.168.3.10: bytes=32 … TTL=62</code></td><td><code>Reply from 192.168.1.1: Destination net unreachable.</code> or <code>Request timed out.</code></td><td>The routing tables (there and back); <code>tracert</code></td></tr>
<tr><td>5. A name</td><td><code>Pinging server.lan [192.168.3.10] …</code></td><td><code>Ping request could not find host server.lan. …</code></td><td>DNS</td></tr>
</table>
<p>This method actually follows the order of the layers: first your machine, then the local network, then routing, then services. You'll find the same logic, more complete, in chapter 14 on troubleshooting.</p>
<div class="reallife"><b>🏡 At home</b><br>“The Internet stopped working”? Ping your home router (often <code>192.168.1.1</code> or <code>192.168.1.254</code>). If it answers, your connection inside the house is fine. Then <code>ping 8.8.8.8</code> (a well-known public server). If it answers, the Internet works. Then <code>ping google.com</code>. If only that last one fails, it's a DNS problem, not a connection problem.</div>
<h3>The limits of ping</h3>
<p>Ping is a wonderful tool, but you need to know what it does <b>not</b> tell you.</p>
<div class="warn"><b>No reply doesn't mean “switched off”</b><br>Many machines and networks <b>block ICMP</b> with a firewall. The Windows firewall, for instance, often refuses incoming pings by default. Many servers on the Internet do the same. The machine is on and its services work, it just refuses to answer ping. A failed ping is a clue, not proof.</div>
<ul>
<li><b>A reply doesn't mean “the service works”.</b> A web server can answer ping while the site is down: ping tests the network layer, not the program serving the pages. To test a service, you have to query it directly (open the page in a browser, for example).</li>
<li><b>A timeout doesn't say where the problem is.</b> A <code>Request timed out.</code> can come from the way there as well as the way back. That's where <code>tracert</code>, routing tables and the Exchanges tab become essential.</li>
<li><b>Times are only indicative.</b> Routers handle pings addressed to them with low priority: a high time to an intermediate router doesn't necessarily mean normal traffic is slowed down.</li>
</ul>
<p class="small">In chapter 13 you'll be able to write a firewall rule yourself that blocks ICMP on a router in the simulator, and see a ping fail while the machine is definitely there.</p>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li><b>ICMP</b> carries service messages: echo request / reply (ping), destination unreachable (network, host, port), TTL exceeded.</li>
<li>A ping result is read line by line: who answers (<code>Reply from</code>), round-trip time (<code>time</code>), <code>TTL</code>, then the loss summary, remembering that <code>… unreachable.</code> replies are counted as received.</li>
<li>The <b>TTL</b> drops by 1 per router; with the common starting values (64, 128, 255), you can work out the number of hops.</li>
<li><b>Traceroute</b> (<code>tracert</code> on Windows) uses rising TTLs to make each router on the path reveal itself.</li>
<li>Test from nearest to farthest: 127.0.0.1, your own IP, the gateway, a remote IP, a name. And a blocked ping doesn't prove a machine is off.</li></ul></div>
<div class="tryit"><b>🛠️ Your turn: the method for real</b><p>A network that almost works. PC-A cannot reach PC-C, and it's up to you to find out why <b>by climbing the ladder</b>, without guessing: loopback, configuration, your own address, your gateway, then the remote machine. The first rung that breaks tells you where to look.</p><button class="primary" data-ex="2">Load the exercise</button></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'A router receives a packet for a network it doesn\'t know at all. Which ICMP message does it send back to the sender?', a: ['Echo reply', 'TTL exceeded', 'Destination unreachable: network', 'None, it holds the packet'], ok: 2, why: 'With no route to that network, the router drops the packet and tells the sender with a “destination network unreachable” (type 3, code 0).' },
        { q: 'You ping a server and read “TTL=118”. What is the most likely interpretation?', a: ['It\'s 118 routers away', 'It\'s probably Windows (start 128), about 10 routers away', 'It\'s a Linux machine on your local network', 'The ping took 118 ms'], ok: 1, why: 'The common value just above 118 is 128, Windows\'s usual start: 128 − 118 = 10 routers on the way back.' },
        { q: 'How does traceroute discover the second router on the path?', a: ['It asks for its routing table', 'It sends a packet with TTL = 2; that router drops it and replies “TTL exceeded”', 'It reads the address in the ARP reply', 'The first router sends it the list'], ok: 1, why: 'With a TTL of 2, the first router forwards it (TTL 1), the second hits 0, drops the packet and reveals itself by sending back “TTL exceeded”.' },
        { q: 'Your gateway answers ping, a remote IP does too, but “ping server.lan” fails. Where should you look first?', a: ['The cable', 'The mask', 'DNS', 'The routing table'], ok: 2, why: 'If the IPs answer, the network and routing work. Only the extra step, translating the name into an IP, fails: it\'s DNS.' },
        { q: 'A ping to a web server gives “Request timed out”, but the site loads in the browser. How is that possible?', a: ['It\'s impossible', 'The server (or a firewall) blocks ICMP but lets web traffic through', 'The browser uses another cable', 'The ping\'s TTL was too big'], ok: 1, why: 'Blocking ICMP is common. Ping fails, but the web service, which uses another protocol, works. A blocked ping is not proof of a fault.' },
      ] },
  ],
};

export default {
  id: 'icmp', icon: '📡',
  title: { fr: 'Ping, ICMP, TTL et traceroute', en: 'Ping, ICMP, TTL and traceroute' },
  summary: { fr: 'Les outils pour tester un réseau : les messages ICMP, lire un ping, déduire le nombre de routeurs avec le TTL, suivre le chemin avec traceroute, et tester avec méthode.', en: 'The tools to test a network: ICMP messages, reading a ping, working out the number of routers from the TTL, following the path with traceroute, and testing methodically.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : diagnostic pas à pas', en: 'Exercise: step-by-step diagnosis' },
      text: { fr: 'PC-A n\'arrive pas à joindre PC-C (192.168.3.10). Applique la méthode depuis le terminal de PC-A : ping 127.0.0.1, ipconfig, ping de ta propre adresse, ping de ta passerelle, arp -a… Lis bien chaque message (et méfie-toi des « Destination host unreachable. » comptés dans Received). Trouve l\'étape qui casse, corrige-la, puis réussis le ping vers PC-C.', en: 'PC-A cannot reach PC-C (192.168.3.10). Apply the method from PC-A\'s terminal: ping 127.0.0.1, ipconfig, ping your own address, ping your gateway, arp -a… Read each message carefully (and beware of “Destination host unreachable.” counted under Received). Find the step that breaks, fix it, then get the ping to PC-C through.' },
      build: (topo, t) => { const { a } = threeNetworks(topo, t, true); a.gateway = '192.168.1.254'; },
    },
    1: {
      title: { fr: 'Exercice : sur la piste du paquet', en: 'Exercise: tracking the packet' },
      text: { fr: 'Le réseau est déjà fonctionnel. Passe en Simulation. Depuis PC-A, fais « ping 192.168.3.10 » : quel TTL vois-tu dans les réponses, et qu\'est-ce que ça t\'apprend ? Puis lance « tracert 192.168.3.10 » (traceroute marche aussi) et associe chaque ligne à un appareil du schéma.', en: 'The network already works. Go to Simulation. From PC-A, run “ping 192.168.3.10”: what TTL do you see in the replies, and what does it tell you? Then run “tracert 192.168.3.10” (traceroute works too) and match each line to a device in the diagram.' },
      build: (topo, t) => threeNetworks(topo, t, true),
    },
  },
};
