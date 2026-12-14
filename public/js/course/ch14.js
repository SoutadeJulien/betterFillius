// Chapitre 14 — La méthode de dépannage
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { buildExample } from '../example.js';

// L'échelle : on monte d'un étage quand le précédent est validé
const diagLadder = L => {
  const rows = [[L.l1, L.q1, C.muted], [L.l2, L.q2, C.slate], [L.l3, L.q3, C.blue], [L.l4, L.q4, C.purple], [L.l5, L.q5, C.green]];
  return svg(680, 300, `${rows.map(([n, q, col], i) => { const y = 250 - i * 54; return `${box(20, y, 640, 44, col + '14', col, 10)}
    <circle cx="48" cy="${y + 22}" r="15" fill="${col}"/>${txt(48, y + 27, i + 1, { weight: 800, fill: '#fff' })}
    ${txt(76, y + 19, n, { anchor: 'start', weight: 700, fill: col, size: 13 })}${txt(76, y + 36, q, { anchor: 'start', size: 11.5, fill: C.slate })}`; }).join('')}
  ${txt(670, 16, L.up, { anchor: 'end', size: 11, fill: C.muted, italic: true })}`);
};

// Trois approches : ascendante, descendante, diviser pour régner
const diagApproaches = L => {
  const layers = L.layers; // du haut (application) vers le bas (physique)
  const col = (x0, title, key, mode, cap) => {
    const color = C[key];
    return `${txt(x0 + 90, 28, title, { weight: 800, size: 13, fill: color })}
    ${layers.map(([n, tool], i) => { const y = 44 + i * 38, hot = i === 2 && mode === 'mid'; return `${box(x0, y, 180, 32, hot ? color + '22' : '#fff', hot ? color : '#cbd5e1', 6)}${txt(x0 + 10, y + 21, n, { anchor: 'start', weight: 700, size: 11.5, fill: C.slate })}${txt(x0 + 172, y + 21, tool, { anchor: 'end', size: 10, fill: C.muted })}`; }).join('')}
    ${mode === 'up' ? arrow(x0 + 194, 222, x0 + 194, 50, key, { dash: false }) : ''}
    ${mode === 'down' ? arrow(x0 + 194, 50, x0 + 194, 222, key, { dash: false }) : ''}
    ${mode === 'mid' ? arrow(x0 + 194, 136, x0 + 194, 52, key, { dash: false }) + arrow(x0 + 194, 136, x0 + 194, 220, key, { dash: false }) : ''}
    ${txt(x0 + 90, 250, cap[0], { size: 11, fill: C.slate, weight: 600 })}${txt(x0 + 90, 266, cap[1], { size: 11, fill: C.muted })}`;
  };
  return svg(680, 280, `${col(15, L.t1, 'blue', 'up', L.c1)}${col(245, L.t2, 'purple', 'down', L.c2)}${col(475, L.t3, 'green', 'mid', L.c3)}`);
};

// Le cycle du dépannage
const diagCycle = L => {
  const pts = [[340, 45], [539, 92], [539, 188], [340, 235], [141, 188], [141, 92]];
  const cols = [C.blue, C.purple, C.orange, C.red, C.green, C.teal];
  const arrows = pts.map((p, k) => { const q = pts[(k + 1) % 6]; const a = (t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]; const [x1, y1] = a(0.36), [x2, y2] = a(0.64); return arrow(Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2), 'slate', { dash: false, w: 2 }); }).join('');
  return svg(680, 280, `${arrows}${pts.map(([x, y], k) => `${box(x - 66, y - 18, 132, 36, cols[k] + '18', cols[k], 18)}${txt(x, y + 5, (k + 1) + '. ' + L.s[k], { weight: 700, size: 12, fill: cols[k] })}`).join('')}
    ${txt(340, 136, L.center1, { size: 12, weight: 700, fill: C.slate })}${txt(340, 154, L.center2, { size: 11, fill: C.muted })}`);
};

// Jusqu'où ça va ?
const diagHowFar = L => svg(680, 230, `
  ${cable(60, 110, 620, 110)}
  ${dev('pc', 60, 110, 'PC', '', 46)}${dev('switch', 180, 110, 'Switch', '', 44)}${dev('router', 300, 110, 'R1', '', 48)}${dev('router', 430, 110, 'R2', '', 48)}${dev('server', 620, 110, L.srv, '', 46)}
  ${txt(300, 70, '✔', { size: 20, weight: 800, fill: C.green })}${txt(430, 70, '✔', { size: 20, weight: 800, fill: C.green })}${txt(525, 70, '✘', { size: 20, weight: 800, fill: C.red })}
  ${txt(300, 34, L.h1, { size: 10.5, fill: C.green, mono: true })}${txt(430, 34, L.h2, { size: 10.5, fill: C.green, mono: true })}${txt(560, 34, L.h3, { size: 10.5, fill: C.red, mono: true })}
  ${box(470, 80, 110, 60, C.red + '10', C.red, 10, 'stroke-dasharray="5 4"')}
  ${txt(340, 198, L.note1, { size: 11.5, weight: 700, fill: C.red })}${txt(340, 218, L.note2, { size: 11, fill: C.muted })}
`);

// Étude de cas 1 : le masque
const diagCase1 = L => svg(680, 250, `
  ${zone(8, 20, 380, 200, C.blue, '172.16.1.0/24')}${zone(470, 20, 202, 200, C.green, '172.16.2.0/24')}
  ${cable(90, 120, 280, 120)}${cable(280, 120, 430, 120)}${cable(430, 120, 570, 120)}
  ${dev('pc', 90, 120, 'Dave', '172.16.1.20 /16', 50)}${dev('switch', 280, 120, '', '', 44)}${dev('router', 430, 120, '', '172.16.1.1', 50)}${dev('server', 570, 120, '', '172.16.2.10', 50)}
  ${arrow(120, 74, 260, 74, 'orange', { dash: true })}${txt(190, 62, L.arp, { size: 11, weight: 700, fill: C.orange })}
  ${txt(190, 100, L.nobody, { size: 11, fill: C.red, weight: 700 })}
  ${txt(340, 240, L.note, { size: 11.5, fill: C.slate })}
`);

// Étude de cas 3 : le DHCP derrière un routeur
const diagCase3 = L => svg(680, 240, `
  ${zone(8, 20, 300, 190, C.blue, L.floor)}${zone(400, 20, 272, 190, C.green, L.room)}
  ${cable(80, 115, 230, 115)}${cable(230, 115, 355, 115)}${cable(355, 115, 560, 115)}
  ${dev('laptop', 80, 115, L.lap, L.noip, 50)}${dev('switch', 230, 115, '', '', 44)}${dev('router', 355, 115, '', '', 52)}${dev('server', 560, 115, L.dhcp, '192.168.10.5', 50)}
  ${arrow(105, 70, 330, 70, 'orange', { dash: true })}${txt(196, 58, 'DHCP DISCOVER → 255.255.255.255', { mono: true, size: 10.5, weight: 700, fill: C.orange })}
  ${txt(355, 76, '✘', { size: 22, weight: 800, fill: C.red })}
  ${txt(340, 230, L.note, { size: 11.5, fill: C.slate })}
`);

const quizFr = [
  { q: 'Le ping de la passerelle fonctionne, mais pas celui d\'un serveur situé sur un autre réseau. Que peux-tu déjà éliminer ?', a: ['Rien du tout', 'Le câble et la configuration IP de base du PC, au moins pour le réseau local', 'Le routage', 'Le DNS'], ok: 1, why: 'Si la passerelle répond, le PC a un lien qui marche et une adresse cohérente avec son réseau. Le problème se situe au-delà : routage, chemin du retour, ou la machine distante elle-même.' },
  { q: 'Le ping de 192.168.2.10 marche, mais « ping www.exemple.fr » répond que le nom est introuvable. Quel est le suspect principal ?', a: ['Le câble', 'La passerelle', 'Le DNS', 'Le serveur web'], ok: 2, why: 'Le réseau fonctionne jusqu\'à l\'adresse IP : seule la traduction du nom échoue. On vérifie le champ DNS du PC, puis on interroge le serveur avec nslookup.' },
  { q: 'Le navigateur affiche « connexion refusée ». Qu\'est-ce que ça t\'apprend ?', a: ['Le paquet n\'est jamais arrivé', 'La machine distante a répondu, mais aucun service n\'écoute sur ce port', 'Un pare-feu a bloqué la connexion sans rien dire', 'Le nom ne se traduit pas'], ok: 1, why: 'Un refus, c\'est une réponse (le RST de TCP) : le chemin aller-retour marche. Un pare-feu qui bloque, lui, ne répond en général rien : on obtient un délai dépassé (certains sont réglés pour imiter un refus, mais c\'est le cas le moins courant).' },
  { q: 'Tu as modifié trois réglages d\'un coup et maintenant ça marche. Quel est le problème ?', a: ['Aucun, tant que ça marche', 'Tu ne sais pas lequel était la vraie cause, et les deux autres ont peut-être créé une nouvelle panne', 'Il fallait redémarrer'], ok: 1, why: 'Un seul changement à la fois, et on reteste après chacun. Sinon on ne sait pas ce qui a réparé, et on ne peut pas revenir en arrière proprement.' },
  { q: 'Seuls les PC en DHCP d\'un étage n\'ont pas d\'adresse ; ceux en adresse fixe marchent. Où chercher en premier ?', a: ['Les câbles de tout l\'étage', 'Le serveur DHCP et le chemin de ses messages', 'Le DNS', 'Le pare-feu de la box'], ok: 1, why: 'Les PC en adresse fixe prouvent que le réseau fonctionne. Ce qui distingue les autres, c\'est le DHCP : le serveur est-il actif, et ses broadcasts peuvent-ils l\'atteindre ?' },
];
const quizEn = [
  { q: 'Pinging the gateway works, but pinging a server on another network doesn\'t. What can you already rule out?', a: ['Nothing at all', 'The cable and the PC\'s basic IP configuration, at least for the local network', 'Routing', 'DNS'], ok: 1, why: 'If the gateway answers, the PC has a working link and an address consistent with its network. The problem lies further on: routing, the way back, or the remote machine itself.' },
  { q: 'Pinging 192.168.2.10 works, but “ping www.example.com” says the name can\'t be found. What\'s the main suspect?', a: ['The cable', 'The gateway', 'DNS', 'The web server'], ok: 2, why: 'The network works as far as the IP address: only name resolution fails. Check the PC\'s DNS field, then query the server with nslookup.' },
  { q: 'The browser shows “connection refused”. What does that tell you?', a: ['The packet never arrived', 'The remote machine answered, but no service is listening on that port', 'A firewall silently blocked the connection', 'The name doesn\'t resolve'], ok: 1, why: 'A refusal is an answer (TCP\'s RST): the round trip works. A blocking firewall usually says nothing: you get a timeout (some are set to mimic a refusal, but that\'s the less common case).' },
  { q: 'You changed three settings at once and now it works. What\'s the problem?', a: ['None, as long as it works', 'You don\'t know which one was the real cause, and the other two may have created a new fault', 'You should have rebooted'], ok: 1, why: 'One change at a time, and retest after each. Otherwise you don\'t know what fixed it, and you can\'t cleanly roll back.' },
  { q: 'Only the DHCP PCs on one floor have no address; the fixed-address ones work. Where do you look first?', a: ['The cables on the whole floor', 'The DHCP server and the path its messages take', 'DNS', 'The box\'s firewall'], ok: 1, why: 'The fixed-address PCs prove the network works. What sets the others apart is DHCP: is the server running, and can its broadcasts reach it?' },
];

const ladderFr = { l1: 'Physique', q1: 'Le câble est-il branché ? Le bon port ? (« non branché » dans le panneau)', l2: 'Configuration locale', q2: 'IP, masque, passerelle, DNS : cohérents ? (ipconfig /all)', l3: 'Réseau local', q3: 'Est-ce que je joins ma passerelle ? (ping de la passerelle)', l4: 'Au-delà du routeur', q4: 'Est-ce que je joins une IP distante ? Par où ça passe ? (ping, tracert)', l5: 'Noms et services', q5: 'Le nom se traduit-il ? Le service répond-il ? (nslookup, navigateur)', up: 'on monte d\'un étage seulement quand le précédent est validé ↑' };
const ladderEn = { l1: 'Physical', q1: 'Is the cable plugged in? Right port? (“not connected” in the panel)', l2: 'Local configuration', q2: 'IP, mask, gateway, DNS: consistent? (ipconfig /all)', l3: 'Local network', q3: 'Can I reach my gateway? (ping the gateway)', l4: 'Beyond the router', q4: 'Can I reach a remote IP? Which way does it go? (ping, tracert)', l5: 'Names and services', q5: 'Does the name resolve? Does the service answer? (nslookup, browser)', up: 'move up a floor only once the one below is validated ↑' };

const LESSONS = {
  fr: [
    {
      id: 'method', title: 'Une méthode plutôt que de la chance', html: () => `
<p>« Ça ne marche pas. » Tout le monde a déjà vécu ce moment devant un réseau. Le réflexe naturel, c'est de changer des réglages un peu au hasard, de redémarrer, de rebrancher, en espérant que ça reparte. Parfois ça marche, et on ne sait pas pourquoi. Souvent ça ne marche pas, et on a ajouté deux nouveaux problèmes au premier.</p>
<p>Le réflexe de l'informaticien est différent : il suit une <b>méthode</b>. Ce n'est pas qu'il soit plus malin, c'est qu'il sait que le réseau est construit en couches (chapitre 10), et que chaque couche dépend de celles du dessous. Une panne a donc toujours un « étage ». Le travail consiste à trouver lequel, en éliminant les suspects un par un.</p>
<h3>L'échelle du dépannage</h3>
<p>Voici la version pratique des couches, avec la question à se poser à chaque étage et l'outil qui y répond. C'est le fil conducteur de tout ce chapitre.</p>
${diagLadder(ladderFr)}
<p>Pourquoi cet ordre ? Parce qu'un étage ne peut pas marcher si celui du dessous est cassé. Inutile de chercher une erreur de DNS si le câble est débranché : le DNS échouera, mais ce n'est qu'un symptôme. Inversement, si un étage est validé, tous ceux du dessous le sont aussi : si le ping d'un serveur distant fonctionne, inutile de vérifier le câble.</p>
<h3>Trois façons de parcourir l'échelle</h3>
<p>Les cursus réseau (le CCNA de Cisco notamment) décrivent trois grandes approches. Elles parcourent les mêmes étages, mais pas dans le même ordre.</p>
${diagApproaches({ layers: [['Application', 'navigateur'], ['Transport', 'port, service'], ['Réseau', 'ping, route'], ['Liaison', 'ARP, switch'], ['Physique', 'câble, voyant']], t1: 'Ascendante', t2: 'Descendante', t3: 'Diviser pour régner', c1: ['du câble vers l\'appli', 'sûre, mais lente'], c2: ['de l\'appli vers le câble', 'si on soupçonne l\'appli'], c3: ['on commence au milieu', 'puis on monte ou on descend'] })}
<p><b>L'approche ascendante</b> (<i>bottom-up</i>) part du bas : câble, puis configuration, puis réseau, et ainsi de suite. Elle est méthodique et ne rate rien, ce qui en fait la meilleure méthode quand on débute ou quand on n'a aucune idée de l'origine du problème. Son défaut : si la panne est tout en haut, on vérifie beaucoup de choses qui allaient bien.</p>
<p><b>L'approche descendante</b> (<i>top-down</i>) part de l'application : le site s'affiche-t-il ? le nom se traduit-il ? et on descend. Elle est intéressante quand on soupçonne fortement l'application elle-même, par exemple si un seul site pose problème alors que tout le reste fonctionne.</p>
<p><b>Diviser pour régner</b> (<i>divide and conquer</i>) commence au milieu, en général par un <b>ping</b> vers la destination, qui teste d'un coup toute la partie basse. S'il réussit, les couches physique, liaison et réseau sont bonnes sur tout le chemin : on monte. S'il échoue, on descend. Un seul test coupe le problème en deux. C'est l'approche des techniciens expérimentés, parce qu'elle est la plus rapide en moyenne.</p>
<div class="keypoint"><b>La question magique</b> : « <b>jusqu'où ça va ?</b> ». Si le ping de la passerelle marche mais pas celui du serveur distant, le problème est forcément au-delà de la passerelle. Chaque test réussi élimine toute une partie des suspects, et chaque test raté indique où creuser.</div>
<div class="reallife"><b>🏡 Chez toi, la même méthode</b><br>Internet coupé ? Regarde les voyants de la box (physique), vérifie que ton appareil est bien connecté au Wi‑Fi (local), essaie un autre appareil (est-ce toi ou tout le monde ?), puis teste une appli plutôt qu'un site (DNS ?). Sans le savoir, tu viens de faire un dépannage par couches.</div>` },
    {
      id: 'symptoms', title: 'Recueillir les symptômes et isoler le problème', html: () => `
<p>Avant même de toucher à un câble ou de taper une commande, il y a une étape que les débutants sautent presque toujours : <b>comprendre ce qui se passe exactement</b>. « Internet ne marche pas » n'est pas un symptôme, c'est un ressenti. Derrière cette phrase, il peut y avoir un câble arraché, un site en panne à l'autre bout du monde, ou un utilisateur qui tape mal l'adresse.</p>
<h3>Les bonnes questions</h3>
<p>Que ce soit à un collègue, à un client ou à toi-même, pose ces questions avant tout :</p>
<ul><li><b>Qu'est-ce qui ne marche pas, précisément ?</b> Un site, tous les sites, l'impression, la messagerie ? Quel message d'erreur, mot pour mot ?</li>
<li><b>Qui est touché ?</b> Une seule personne, un bureau, un étage, tout le monde ? C'est la question la plus utile de toutes.</li>
<li><b>Depuis quand ?</b> Et est-ce que ça a déjà marché ? Une installation neuve qui n'a jamais fonctionné n'a pas les mêmes causes qu'une panne soudaine.</li>
<li><b>Qu'est-ce qui a changé ?</b> Un nouveau matériel, une mise à jour, un déménagement de bureau, un réglage modifié « juste pour essayer ». Dans une grande partie des pannes, la cause est le dernier changement.</li>
<li><b>Est-ce reproductible ?</b> Tout le temps, ou de temps en temps ? Une panne intermittente se traque autrement qu'une panne franche.</li></ul>
<div class="warn"><b>Croire, mais vérifier.</b> Les gens répondent de bonne foi, mais pas toujours exactement. « Je n'ai rien touché » veut souvent dire « je n'ai rien touché que je crois important ». Le message d'erreur exact, lui, ne ment pas : demande-le, ou va le lire toi-même.</div>
<h3>Isoler : réduire le terrain</h3>
<p>Les réponses permettent de délimiter la zone de la panne. Quelques raisonnements classiques :</p>
<ul><li>Une seule machine touchée, ses voisines vont bien → le problème est sur cette machine ou sur son câble. Le reste du réseau est hors de cause.</li>
<li>Tout un réseau touché → on regarde ce que ces machines ont en commun : le switch, la passerelle, le serveur DHCP ou DNS.</li>
<li>Un seul site injoignable, les autres marchent → ton réseau va bien ; le problème est du côté de ce site, ou dans la traduction de son nom.</li>
<li>Ça marche par adresse IP mais pas par nom → c'est le DNS, presque à coup sûr.</li></ul>
<p>Une technique très efficace consiste à <b>comparer</b> avec quelque chose qui marche. Le PC de gauche joint le serveur, celui de droite non ? Compare leurs <code>ipconfig</code> ligne par ligne. La différence saute souvent aux yeux.</p>
<h3>Le cycle du dépannage</h3>
<p>Une fois les symptômes recueillis, on entre dans une boucle, qu'on répète jusqu'à la solution :</p>
${diagCycle({ s: ['Observer', 'Hypothèse', 'Tester', 'Corriger', 'Vérifier', 'Documenter'], center1: 'Un seul changement', center2: 'à la fois' })}
<ol class="steps"><li><b>Observer</b> : rassembler les faits (symptômes, messages, résultats des premières commandes).</li>
<li><b>Formuler une hypothèse</b> : « je pense que la passerelle du PC est fausse ». Une hypothèse doit pouvoir être vérifiée.</li>
<li><b>Tester l'hypothèse</b> avant de toucher à quoi que ce soit : <code>ipconfig</code> confirme-t-il ? Si non, on revient à l'étape 1 avec un fait de plus.</li>
<li><b>Corriger</b>, en ne changeant qu'une chose.</li>
<li><b>Vérifier</b> que le symptôme de départ a disparu, et que rien d'autre n'a été cassé.</li>
<li><b>Documenter</b> ce qui a été trouvé et fait (on y revient dans la dernière leçon).</li></ol>
<p>Le point le plus important du cycle est l'étape 3. Tester avant de corriger évite de « réparer » quelque chose qui n'était pas cassé. Si tu changes la passerelle alors qu'elle était bonne, tu crées une nouvelle panne, et tu as maintenant deux problèmes au lieu d'un.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Avant d'agir : quoi, qui, depuis quand, qu'est-ce qui a changé, est-ce reproductible.</li>
<li>Isoler : une machine, un réseau, un service ? Comparer avec ce qui marche.</li>
<li>Observer, supposer, tester, corriger, vérifier, documenter.</li></ul></div>` },
    {
      id: 'tools', title: 'Les outils et ce que chaque résultat t\'apprend', html: () => `
<p>Tu as déjà tous les outils : tu les as utilisés tout au long du cours. Ce qui change maintenant, c'est la façon de lire leurs résultats. Chaque commande répond à une question précise, et chaque réponse, y compris un échec, est une information.</p>
<h3><code>ipconfig</code> : ma configuration est-elle cohérente ?</h3>
<p>C'est toujours la première commande. <code>ipconfig</code> affiche l'adresse IP (<code>IPv4 Address</code>), le masque (<code>Subnet Mask</code>) et la passerelle (<code>Default Gateway</code>) de la machine ; <code>ipconfig /all</code> ajoute l'adresse MAC (<code>Physical Address</code>), le DHCP et les serveurs DNS (<code>DNS Servers</code>). Si le câble est débranché, la ligne <code>Media State</code> indique <code>Media disconnected</code> (« support déconnecté »). On ne se contente pas de regarder qu'il y a des valeurs : on vérifie qu'elles sont <b>cohérentes entre elles</b>.</p>
<ul><li>L'adresse est-elle dans le bon réseau, celui des voisins ?</li>
<li>Le masque est-il le même que celui des autres machines du réseau ?</li>
<li>La passerelle est-elle dans le même réseau que l'adresse (même « rue », chapitre 1) ? Est-ce bien l'adresse du routeur ?</li>
<li>Le champ DNS est-il rempli, avec l'adresse d'un vrai serveur DNS ?</li>
<li>Et pour un PC en DHCP : a-t-il obtenu une adresse ? Si le champ est vide, <code>ipconfig /renew</code> relance la demande. La commande <code>dhcp</code> (propre au simulateur) fait la même chose en montrant chaque étape du DORA : tu vois tout de suite si un serveur a répondu.</li></ul>
<h3><code>ping</code> : est-ce que j'arrive jusque-là, et est-ce que ça revient ?</h3>
<p>Le ping est un aller-retour. Comme sur un vrai PC Windows, ses messages sont en anglais. Voici comment les lire, ici pour un PC <code>192.168.1.10</code> dont la passerelle est <code>192.168.1.1</code> :</p>
<table class="cmp"><tr><th>Résultat</th><th>Ce qu'il t'apprend</th></tr>
<tr><td class="ok"><code>Reply from 192.168.2.10: bytes=32 time=2400ms TTL=62</code> (par exemple)</td><td>« réponse de 192.168.2.10 » : l'aller et le retour fonctionnent, toutes les couches basses sont bonnes sur tout le chemin</td></tr>
<tr><td class="ko"><code>Request timed out.</code></td><td>« la demande a expiré » : rien n'est revenu à temps. Le paquet s'est perdu à l'aller, <b>ou au retour</b>, ou un pare-feu l'a jeté. Le plus vague des résultats : il faut creuser</td></tr>
<tr><td class="ko"><code>Reply from 192.168.1.1: Destination net unreachable.</code></td><td>« réseau de destination injoignable » : un routeur (ici 192.168.1.1) a reçu le paquet mais n'a pas de route vers la destination : on sait exactement où chercher</td></tr>
<tr><td class="ko"><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>« hôte de destination injoignable ». Regarde l'adresse : c'est <b>ton propre PC</b> qui répond. Il croit la destination (ou sa passerelle) dans son réseau local, la demande par ARP, mais personne ne répond (machine absente ou éteinte). Si l'adresse est celle d'un routeur, c'est lui qui n'a pas trouvé la destination finale sur son réseau</td></tr>
<tr><td class="ko"><code>Reply from …: TTL expired in transit.</code></td><td>« TTL expiré en transit » : le paquet a traversé trop de routeurs, souvent parce qu'il tourne en rond (boucle de routage)</td></tr>
<tr><td class="ko"><code>PING: transmit failed. General failure.</code></td><td>« échec de l'envoi, erreur générale » : le PC lui-même ne sait pas où envoyer le paquet. Pas de passerelle (ou interface non configurée) et une destination hors de son réseau</td></tr>
<tr><td class="ko"><code>Ping request could not find host www.ecole.fr. Please check the name and try again.</code></td><td>« impossible de trouver l'hôte » : la traduction du nom a échoué. Ce n'est pas le réseau, c'est le DNS</td></tr></table>
<div class="warn"><b>Le piège des statistiques.</b> Sous la liste, Windows résume : <code>Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)</code> (« envoyés, reçus, perdus »). Or les lignes <code>Destination … unreachable</code> sont comptées comme <b>reçues</b> : tu peux lire « 0% loss » alors que la machine n'a jamais répondu ! Les vrais utilisateurs de Windows s'y font souvent prendre. Lis toujours les lignes une par une, pas seulement le bilan.</div>
<h3><code>tracert</code> : par où ça passe, et où ça s'arrête ?</h3>
<p>Quand un ping vers un réseau lointain échoue, <code>tracert</code> montre jusqu'où le paquet est allé (<code>traceroute</code> marche aussi : c'est le nom de la commande sous Linux et macOS). Chaque routeur traversé répond à son tour (grâce au TTL, chapitre 4). Pour chaque saut, trois sondes partent, d'où trois temps par ligne, jusqu'à 30 sauts au maximum (<code>over a maximum of 30 hops</code>). Quand la destination répond, la sortie se termine par <code>Trace complete.</code> (« suivi terminé »). La dernière ligne qui répond indique le dernier point où tout allait bien.</p>
${diagHowFar({ srv: 'Serveur', h1: '1  R1', h2: '2  R2', h3: '3  *  *  *  Request timed out.', note1: 'Tout va bien jusqu\'à R2 : la panne est au-delà, ou sur le chemin du retour.', note2: 'Des étoiles = aucune réponse pour ce saut.' })}
<p>Un saut muet s'affiche <code>  3        *        *        *  Request timed out.</code> : chaque étoile est une sonde restée sans réponse. Attention à un piège : une ligne d'étoiles ne veut pas forcément dire que le paquet n'est pas arrivé à ce saut. Elle veut dire qu'<b>aucune réponse n'est revenue</b>. Si le routeur suivant n'a pas de route pour revenir vers toi, il reçoit bien le paquet, mais sa réponse se perd. Certains routeurs sont aussi réglés pour ne pas répondre à <code>tracert</code>, alors que le trafic les traverse normalement. Pense toujours au retour.</p>
<p>Deux autres fins possibles : <code>  2  192.168.1.1  reports: Destination net unreachable.</code> (« 192.168.1.1 signale : réseau de destination injoignable »), suivi de <code>Trace complete.</code> : le routeur indiqué n'a pas de route, c'est là qu'il faut chercher. Et <code>Unable to contact IP driver. General failure.</code> (« impossible de contacter le pilote IP ») : comme pour le ping, ton PC n'a aucune route.</p>
<h3><code>arp -a</code> et <code>route print</code> : ce que la machine a dans la tête</h3>
<p><code>arp -a</code> montre les adresses MAC que la machine a apprises (colonnes <code>Internet Address</code>, <code>Physical Address</code>, <code>Type</code>). Si la passerelle n'y apparaît pas après un ping, ou si la commande répond <code>No ARP Entries Found.</code> (« aucune entrée ARP »), c'est que le dialogue de base sur le réseau local n'a pas eu lieu. <code>route print</code> affiche la table de routage du PC : on y voit quel réseau il considère comme local (calculé à partir de l'adresse et du masque), marqué <code>On-link</code> (« sur le lien », directement connecté), et où il envoie le reste : la ligne <code>0.0.0.0</code>, avec l'adresse de la passerelle dans la colonne <code>Gateway</code>. S'il n'y a pas de ligne <code>0.0.0.0</code>, le PC n'a pas de passerelle.</p>
<h3><code>nslookup</code> : le nom se traduit-il, et en quoi ?</h3>
<p>Une réponse réussie se termine par <code>Name:</code> et <code>Address:</code>, l'adresse trouvée. (Le <code>Server:  UnKnown</code> du début est normal : nslookup cherche le nom du serveur DNS lui-même, et le serveur du simulateur ne sait pas le donner, comme beaucoup de box.) Les échecs, eux, sont bien différents :</p>
<ul><li><code>*** Default servers are not available</code> (« aucun serveur par défaut disponible ») : aucun serveur DNS n'est configuré sur le PC.</li>
<li><code>DNS request timed out.</code> puis <code>*** Request to UnKnown timed-out</code> (« la requête a expiré ») : un serveur est configuré, mais il est injoignable ou muet.</li>
<li><code>*** UnKnown can't find www.inconnu.fr: Non-existent domain</code> (« impossible de trouver ce nom : domaine inexistant ») : le serveur fonctionne, mais il ne connaît pas ce nom.</li></ul>
<p>Et un dernier cas, plus sournois : il répond, mais avec <b>une adresse fausse</b>. Compare toujours l'adresse obtenue avec celle que tu attends.</p>
<h3>Le navigateur et l'onglet Échanges</h3>
<p>Tout en haut, le navigateur distingue quatre situations : la page s'affiche ; « 404 », le serveur répond mais la page demandée n'existe pas ; « connexion refusée », la machine a répondu par un RST, donc aucun service web n'y tourne ; « ne répond pas », rien n'est revenu (chemin coupé ou pare-feu). Enfin, l'onglet <b>Échanges</b> de chaque appareil est ton microscope : il montre chaque trame, envoyée ou reçue, avec ses couches. Une ligne ⛔ dans celui d'un routeur signale un paquet bloqué par son pare-feu.</p>
<h3>Le tableau symptômes → causes</h3>
<table class="cmp"><tr><th>Symptôme</th><th>Causes probables</th><th>Où regarder</th></tr>
<tr><td>« non branché », aucune trame ne part</td><td>câble absent ou mauvais port</td><td>le panneau de l'appareil</td></tr>
<tr><td>Pas d'adresse IP (PC en DHCP), <code>unable to contact your DHCP server</code></td><td>serveur DHCP arrêté, injoignable, ou plage épuisée</td><td><code>dhcp</code>, Échanges du serveur</td></tr>
<tr><td>Le ping d'un voisin échoue</td><td>IP dans un autre réseau, masque différent, IP en double</td><td><code>ipconfig</code> sur les deux</td></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>passerelle absente ou hors du réseau</td><td>le champ passerelle, <code>route print</code></td></tr>
<tr><td><code>Destination host unreachable.</code> renvoyé par ta propre adresse</td><td>machine éteinte ou débranchée, ou masque trop large</td><td><code>ipconfig</code>, <code>arp -a</code></td></tr>
<tr><td><code>Request timed out.</code> vers un autre réseau</td><td>route manquante, souvent <b>au retour</b> ; pare-feu</td><td><code>tracert</code>, tables de routage, Échanges (⛔)</td></tr>
<tr><td><code>Destination net unreachable.</code></td><td>route manquante sur le routeur qui répond</td><td>sa table de routage (<code>route print</code>)</td></tr>
<tr><td>Le ping de l'IP marche, pas le nom (<code>could not find host</code>)</td><td>DNS : champ vide, mauvais serveur, enregistrement faux</td><td><code>ipconfig /all</code>, <code>nslookup</code></td></tr>
<tr><td>Le nom marche, pas la page</td><td>service arrêté (refusé), pare-feu (ne répond pas), mauvaise page (404)</td><td>le navigateur, les Échanges</td></tr></table>
<div class="keypoint"><b>À retenir</b><ul>
<li>Chaque résultat est une information, y compris un échec : lis le message exact.</li>
<li><code>Request timed out.</code> est vague (aller, retour ou pare-feu) ; <code>unreachable</code> dans le terminal, ou « refusée » dans le navigateur, sont des réponses précises.</li>
<li>Un « 0% loss » ne prouve rien si les lignes disent <code>unreachable</code>.</li>
<li>Pense toujours au chemin du retour.</li></ul></div>` },
    {
      id: 'cases', title: 'Études de cas', html: () => `
<p>La méthode, c'est bien en théorie. Voyons-la en action sur trois pannes réelles, racontées comme elles se dépannent : on part d'un symptôme, et on avance d'un test à l'autre jusqu'à la cause. À chaque étape, essaie de deviner le test suivant avant de lire la suite.</p>
<h3>Cas 1 : « Je joins l'imprimante, mais pas le serveur »</h3>
<p>Une entreprise a deux réseaux : les bureaux en <code>172.16.1.0/24</code> et les serveurs en <code>172.16.2.0/24</code>, reliés par un routeur (<code>172.16.1.1</code> côté bureaux). Dave, qui vient de recevoir un PC neuf, appelle : il imprime sans problème, mais l'application de gestion, sur le serveur <code>172.16.2.10</code>, est injoignable. Ses collègues, eux, n'ont aucun souci.</p>
<ol class="steps"><li><b>Isoler.</b> Une seule machine touchée, et c'est la nouvelle. Le serveur et le routeur fonctionnent, puisque les collègues y accèdent. Le suspect principal est le PC de Dave.</li>
<li><b>Physique.</b> Il imprime, donc son câble et son switch marchent. Étage validé.</li>
<li><b>Configuration.</b> <code>ipconfig /all</code> : adresse <code>172.16.1.20</code>, passerelle <code>172.16.1.1</code>, DNS rempli. Tout semble bon… jusqu'au masque : <code>255.255.0.0</code>. On compare avec un collègue : <code>255.255.255.0</code>. Voilà une différence.</li>
<li><b>Hypothèse et test.</b> Avec un masque /16, le PC de Dave croit que son réseau est <code>172.16.0.0/16</code>, qui contient <code>172.16.2.10</code>. Il pense donc le serveur <b>dans sa propre rue</b>, et ne passe pas par sa passerelle. Le ping le confirme : <code>Reply from 172.16.1.20: Destination host unreachable.</code> Regarde bien l'adresse : c'est le PC de Dave <b>lui-même</b> qui répond « hôte injoignable », parce que sa demande ARP est restée sans réponse. (Et le bilan affiche quand même <code>Received = 4</code> : le piège des statistiques.) Le PC crie sa question ARP sur son réseau local ; le serveur, de l'autre côté du routeur, ne l'entend jamais. (Certains routeurs répondent à la place du serveur grâce au « proxy ARP », ce qui masque l'erreur ; ce n'est pas le cas ici, ni dans le simulateur.)</li>
<li><b>Correction et vérification.</b> On remet le masque à <code>255.255.255.0</code>. Le ping répond, l'application s'ouvre, et l'imprimante marche toujours.</li></ol>
${diagCase1({ arp: 'ARP : qui a 172.16.2.10 ?', nobody: 'personne ne répond', note: 'Avec un masque trop large, le PC cherche le serveur dans son propre réseau, sans passer par la passerelle.' })}
<p class="small">La leçon : une valeur qui « a l'air bonne » peut être fausse. Un <code>Destination host unreachable.</code> renvoyé par ta propre adresse, pour une machine d'un autre réseau, est la signature d'un masque incorrect : le PC ne devrait même pas faire d'ARP pour elle, seulement pour sa passerelle.</p>
<h3>Cas 2 : « Le site interne ne s'ouvre plus depuis ce matin »</h3>
<p>Même entreprise. Ce matin, plus personne du réseau des bureaux n'arrive à ouvrir le site interne, hébergé sur <code>172.16.2.10</code>. Hier soir, ça marchait.</p>
<ol class="steps"><li><b>Isoler.</b> Tout le monde est touché, et seulement pour ce site. Ce n'est donc pas un PC en particulier. La question « qu'est-ce qui a changé ? » donne une piste : hier soir, un collègue a « renforcé la sécurité » du routeur.</li>
<li><b>Diviser pour régner.</b> On commence au milieu : <code>ping 172.16.2.10</code>. Ça répond : quatre lignes <code>Reply from 172.16.2.10: bytes=32 …</code>. Toutes les couches basses sont bonnes, à l'aller comme au retour. On monte.</li>
<li><b>Noms.</b> <code>nslookup</code> du nom du site donne bien <code>172.16.2.10</code>. Étage validé.</li>
<li><b>Service.</b> Le navigateur affiche « ne répond pas sur le port 80 ». Ce n'est pas « connexion refusée » : le serveur n'a même pas répondu par un RST. Quelque chose a avalé la demande en chemin. Hypothèse : un pare-feu.</li>
<li><b>Test.</b> Dans les Échanges du routeur, une ligne ⛔ « Bloqué par le pare-feu » apparaît à chaque tentative. Dans ses règles, on trouve « Bloquer, TCP, port 80 » ajoutée hier soir pour un autre besoin, mais écrite trop largement. Le ping passait parce qu'il est en ICMP.</li>
<li><b>Correction et vérification.</b> On restreint la règle à ce qu'elle devait vraiment bloquer, on reteste depuis deux PC différents : le site s'ouvre.</li></ol>
<p class="small">La leçon : lire le message exact du navigateur fait gagner un temps fou. « Refusée » aurait envoyé vers le serveur (service arrêté) ; « ne répond pas », alors que le ping passe, pointe vers un filtrage. Et le dernier changement est souvent le coupable.</p>
<h3>Cas 3 : « Les nouveaux portables n'ont pas d'adresse »</h3>
<p>Une école a réorganisé son réseau pendant les vacances. Le serveur DHCP a déménagé dans la nouvelle salle serveurs, sur le réseau <code>192.168.10.0/24</code>, derrière un routeur. À la rentrée, les portables du 2e étage, configurés en DHCP, n'obtiennent pas d'adresse. Les PC fixes de la salle des profs, en adresse fixe sur le même étage, fonctionnent.</p>
<ol class="steps"><li><b>Isoler.</b> Même étage, même switch : les machines en adresse fixe marchent, celles en DHCP non. Le réseau lui-même va bien ; la différence, c'est le DHCP.</li>
<li><b>Configuration.</b> <code>ipconfig</code> sur un portable : pas d'adresse. La commande <code>dhcp</code> affiche <code>DHCPDISCOVER sent (broadcast to 255.255.255.255)</code> (« DISCOVER envoyé en broadcast »), puis <code>An error occurred while renewing interface eth0 : unable to contact your DHCP server. Request has timed out.</code> : « impossible de contacter ton serveur DHCP, la demande a expiré ».</li>
<li><b>Hypothèse.</b> Le serveur est-il arrêté ? On vérifie : il tourne, et il a même une plage prévue pour le 2e étage. Alors ses messages ne l'atteignent pas. Rappel du chapitre 7 : le DISCOVER est un <b>broadcast</b>, envoyé à <code>255.255.255.255</code>. Et un routeur ne transmet jamais les broadcasts d'un réseau à l'autre.</li>
<li><b>Test.</b> Dans les Échanges du serveur DHCP : aucun DISCOVER n'arrive. Dans ceux du portable : des DISCOVER partent, sans OFFER en retour. L'hypothèse est confirmée.</li>
<li><b>Correction.</b> Dans un vrai réseau, on configure sur le routeur un <b>relais DHCP</b> : il capte le broadcast et le retransmet au serveur en message normal. Le simulateur n'a pas de relais : on y installerait plutôt un serveur DHCP dans le réseau du 2e étage.</li></ol>
${diagCase3({ floor: '2e étage', room: 'Salle serveurs', lap: 'Portable', noip: 'pas d\'adresse', dhcp: 'Serveur DHCP', note: 'Le broadcast s\'arrête au routeur : le serveur DHCP ne l\'entend jamais.' })}
<p class="small">La leçon : comparer ce qui marche avec ce qui ne marche pas (fixe contre DHCP) a désigné le coupable en une minute. Et la panne ne venait d'aucun réglage faux, mais d'un changement d'architecture dont on n'avait pas mesuré les conséquences.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Chaque cas commence par isoler (qui est touché ?) et par chercher ce qui a changé.</li>
<li>On teste chaque hypothèse avant de corriger, et on vérifie après.</li>
<li>Les messages exacts (<code>Destination host unreachable.</code>, « ne répond pas » dans le navigateur, <code>unable to contact your DHCP server</code>) mènent droit à l'étage fautif.</li></ul></div>` },
    {
      id: 'habits', title: 'Les bonnes habitudes, et l\'exercice final', html: () => `
<p>Trouver la panne, c'est la moitié du travail. L'autre moitié, c'est de la réparer sans en créer de nouvelles, et de faire en sorte que la prochaine personne (ou toi, dans six mois) gagne du temps. Deux habitudes font toute la différence.</p>
<h3>Ne changer qu'une chose à la fois</h3>
<p>Imagine que tu modifies la passerelle, le DNS et une route en même temps, et que ça se mette à marcher. Lequel des trois était le vrai problème ? Tu n'en sais rien. Pire : les deux autres changements n'étaient peut-être pas nécessaires, et l'un d'eux va peut-être causer une autre panne demain, ailleurs. Et si rien ne marche après tes trois changements, tu ne sais pas non plus lequel défaire.</p>
<p>La règle est donc simple, même si elle demande de la patience : <b>un changement, un test</b>. Si le test ne montre aucune amélioration, on <b>annule</b> le changement avant d'essayer autre chose. On revient ainsi toujours à une situation connue.</p>
<h3>Documenter</h3>
<p>Documenter, ça paraît ennuyeux. En réalité, c'est ce qui distingue un professionnel. Pendant le dépannage, on note au fur et à mesure ce qu'on a observé, testé et changé. À la fin, on garde une trace qui ressemble à ceci :</p>
<table class="cmp"><tr><th>Quand</th><th>Symptôme</th><th>Cause trouvée</th><th>Ce qui a été changé</th><th>Vérifié par</th></tr>
<tr><td>lundi 9 h 10</td><td>Dave ne joint pas 172.16.2.10</td><td>masque 255.255.0.0 sur son PC</td><td>masque → 255.255.255.0</td><td>ping et application OK</td></tr>
<tr><td>mardi 8 h 40</td><td>site interne injoignable pour tous</td><td>règle de pare-feu trop large sur le routeur</td><td>règle restreinte à l'usage prévu</td><td>site OK depuis 2 PC</td></tr></table>
<p>Ce journal sert à plusieurs choses. Il permet de revenir en arrière si une modification pose problème plus tard. Il fait gagner un temps précieux quand la même panne revient. Et il met en évidence les problèmes récurrents : si le même masque erroné revient sur chaque PC neuf, c'est la procédure d'installation qu'il faut corriger, pas les PC un par un.</p>
<p>La documentation, c'est aussi celle du réseau lui-même : un schéma à jour, la liste des adresses et de leur rôle, les règles de pare-feu commentées. Dépanner un réseau dont on n'a pas le plan, c'est chercher une fuite dans une maison sans savoir où passent les tuyaux.</p>
<div class="warn"><b>Les erreurs qui coûtent cher</b><ul>
<li>Corriger sans avoir confirmé l'hypothèse.</li>
<li>S'arrêter au premier symptôme corrigé : une panne peut en cacher une autre, à l'étage suivant.</li>
<li>Oublier le chemin du retour.</li>
<li>Ne pas vérifier depuis le poste de l'utilisateur, qui est le seul juge final.</li></ul></div>
<h3>L'exercice final</h3>
<p>À toi de jouer. Le réseau d'exemple du simulateur (deux réseaux reliés par un routeur, avec un serveur qui fait DNS et DHCP, et un serveur web) a été <b>saboté</b>. Il contient <b>4 pannes cachées</b>, à des étages différents. Ton objectif : depuis Alice, ouvrir <code>http://www.ecole.fr</code>.</p>
<p>Applique la méthode à la lettre : monte les étages un par un (câbles, <code>ipconfig</code>, ping de la passerelle, ping de <code>192.168.2.10</code>, <code>nslookup</code>, navigateur). Quand un test échoue, formule une hypothèse, vérifie-la, corrige une seule chose, puis reteste. Et surtout, ne t'arrête pas à la première panne trouvée : il y en a quatre. Pense à noter au fur et à mesure ce que tu trouves.</p>
<div class="tryit"><b>🎯 Exercice final de dépannage</b><p>Le réseau d'exemple a été saboté : 4 pannes, à des étages différents. Trouve-les avec la méthode, et corrige chacune avant de passer à la suivante. Si tu bloques, demande un indice à Claude plutôt que la solution.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div class="keypoint"><b>Récapitulatif du chapitre</b><ul>
<li>Le réseau est en couches, chaque panne a un étage : on le trouve par élimination.</li>
<li>Trois approches : ascendante (sûre), descendante (si on soupçonne l'appli), diviser pour régner (on commence par un ping).</li>
<li>D'abord les symptômes : quoi, qui, depuis quand, qu'est-ce qui a changé. Puis isoler, en comparant avec ce qui marche.</li>
<li>Chaque outil répond à une question ; chaque message, même d'échec, est une information.</li>
<li>Un seul changement à la fois, tester, vérifier, documenter.</li></ul></div>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'method', title: 'A method rather than luck', html: () => `
<p>“It doesn't work.” Everyone has been there in front of a network. The natural reflex is to change settings somewhat at random, reboot, replug, hoping it'll start working again. Sometimes it does, and you don't know why. Often it doesn't, and you've added two new problems to the first.</p>
<p>The IT reflex is different: follow a <b>method</b>. It isn't that IT people are cleverer; they know the network is built in layers (chapter 10), and that each layer depends on those below. So a fault always has a “floor”. The job is to find which one, by ruling out suspects one by one.</p>
<h3>The troubleshooting ladder</h3>
<p>Here's the practical version of the layers, with the question to ask on each floor and the tool that answers it. It's the thread running through this whole chapter.</p>
${diagLadder(ladderEn)}
<p>Why this order? Because a floor can't work if the one below is broken. No point hunting a DNS error if the cable is unplugged: DNS will fail, but that's only a symptom. Conversely, once a floor is validated, all the ones below are too: if pinging a remote server works, there's no need to check the cable.</p>
<h3>Three ways to climb the ladder</h3>
<p>Networking courses (Cisco's CCNA in particular) describe three main approaches. They go through the same floors, but not in the same order.</p>
${diagApproaches({ layers: [['Application', 'browser'], ['Transport', 'port, service'], ['Network', 'ping, route'], ['Data link', 'ARP, switch'], ['Physical', 'cable, LED']], t1: 'Bottom-up', t2: 'Top-down', t3: 'Divide and conquer', c1: ['from cable to app', 'thorough but slow'], c2: ['from app to cable', 'if the app is suspect'], c3: ['start in the middle', 'then go up or down'] })}
<p>The <b>bottom-up</b> approach starts at the bottom: cable, then configuration, then network, and so on. It's methodical and misses nothing, which makes it the best method when you're starting out or have no idea where the problem comes from. Its drawback: if the fault is right at the top, you check lots of things that were fine.</p>
<p>The <b>top-down</b> approach starts from the application: does the site show? does the name resolve? and works down. It's useful when you strongly suspect the application itself, for example when a single site misbehaves while everything else works.</p>
<p><b>Divide and conquer</b> starts in the middle, usually with a <b>ping</b> to the destination, which tests the whole lower part in one go. If it succeeds, the physical, data link and network layers are fine along the whole path: go up. If it fails, go down. A single test cuts the problem in half. It's the approach experienced technicians use, because it's the fastest on average.</p>
<div class="keypoint"><b>The magic question</b>: “<b>how far does it get?</b>”. If pinging the gateway works but the remote server doesn't, the problem must lie beyond the gateway. Every successful test rules out a whole set of suspects, and every failed test shows where to dig.</div>
<div class="reallife"><b>🏡 Same method at home</b><br>Internet down? Check the box's lights (physical), check your device is connected to the Wi‑Fi (local), try another device (is it you or everyone?), then try an app rather than a website (DNS?). Without knowing it, you've just done layered troubleshooting.</div>` },
    {
      id: 'symptoms', title: 'Gathering symptoms and isolating the problem', html: () => `
<p>Before you even touch a cable or type a command, there's a step beginners almost always skip: <b>understanding exactly what's happening</b>. “The Internet doesn't work” isn't a symptom, it's a feeling. Behind that sentence there might be a yanked cable, a site down on the other side of the world, or a user mistyping the address.</p>
<h3>The right questions</h3>
<p>Whether you're asking a colleague, a customer or yourself, ask these first:</p>
<ul><li><b>What exactly doesn't work?</b> One site, all sites, printing, e-mail? What error message, word for word?</li>
<li><b>Who is affected?</b> One person, an office, a floor, everyone? This is the most useful question of all.</li>
<li><b>Since when?</b> And has it ever worked? A brand-new installation that never worked has different causes from a sudden failure.</li>
<li><b>What has changed?</b> New hardware, an update, an office move, a setting changed “just to try”. In a large share of faults, the cause is the latest change.</li>
<li><b>Is it reproducible?</b> All the time, or now and then? An intermittent fault is tracked down differently from a solid one.</li></ul>
<div class="warn"><b>Trust, but verify.</b> People answer in good faith, but not always accurately. “I didn't touch anything” often means “I didn't touch anything I thought mattered”. The exact error message doesn't lie: ask for it, or go and read it yourself.</div>
<h3>Isolate: narrow down the area</h3>
<p>The answers let you mark out where the fault lies. A few classic lines of reasoning:</p>
<ul><li>Only one machine affected, its neighbours are fine → the problem is on that machine or its cable. The rest of the network is cleared.</li>
<li>A whole network affected → look at what those machines have in common: the switch, the gateway, the DHCP or DNS server.</li>
<li>One site unreachable, the others work → your network is fine; the problem is on that site's side, or in resolving its name.</li>
<li>Works by IP address but not by name → it's DNS, almost certainly.</li></ul>
<p>A very effective technique is to <b>compare</b> with something that works. The PC on the left reaches the server, the one on the right doesn't? Compare their <code>ipconfig</code> output line by line. The difference often jumps out.</p>
<h3>The troubleshooting cycle</h3>
<p>Once the symptoms are gathered, you enter a loop, repeated until you reach the solution:</p>
${diagCycle({ s: ['Observe', 'Hypothesis', 'Test', 'Fix', 'Verify', 'Document'], center1: 'One change', center2: 'at a time' })}
<ol class="steps"><li><b>Observe</b>: gather the facts (symptoms, messages, results of the first commands).</li>
<li><b>Form a hypothesis</b>: “I think the PC's gateway is wrong”. A hypothesis must be checkable.</li>
<li><b>Test the hypothesis</b> before touching anything: does <code>ipconfig</code> confirm it? If not, go back to step 1 with one more fact.</li>
<li><b>Fix</b>, changing only one thing.</li>
<li><b>Verify</b> that the original symptom has gone, and that nothing else has broken.</li>
<li><b>Document</b> what was found and done (more on this in the last lesson).</li></ol>
<p>The most important point in the cycle is step 3. Testing before fixing stops you from “repairing” something that wasn't broken. If you change the gateway when it was fine, you create a new fault, and now you have two problems instead of one.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Before acting: what, who, since when, what changed, is it reproducible.</li>
<li>Isolate: one machine, one network, one service? Compare with what works.</li>
<li>Observe, hypothesise, test, fix, verify, document.</li></ul></div>` },
    {
      id: 'tools', title: 'The tools and what each result tells you', html: () => `
<p>You already have all the tools: you've used them throughout the course. What changes now is how you read their results. Each command answers a specific question, and every answer, failures included, is information.</p>
<h3><code>ipconfig</code>: is my configuration consistent?</h3>
<p>Always the first command. <code>ipconfig</code> shows the machine's IP address (<code>IPv4 Address</code>), mask (<code>Subnet Mask</code>) and gateway (<code>Default Gateway</code>); <code>ipconfig /all</code> adds the MAC address (<code>Physical Address</code>), DHCP and the DNS servers (<code>DNS Servers</code>). If the cable is unplugged, the <code>Media State</code> line says <code>Media disconnected</code>. Don't just check that there are values: check that they're <b>consistent with each other</b>.</p>
<ul><li>Is the address on the right network, the neighbours' one?</li>
<li>Is the mask the same as the other machines on the network?</li>
<li>Is the gateway on the same network as the address (same “street”, chapter 1)? Is it really the router's address?</li>
<li>Is the DNS field filled in, with the address of a real DNS server?</li>
<li>And for a DHCP PC: did it get an address? If the field is empty, <code>ipconfig /renew</code> retries the request. The <code>dhcp</code> command (specific to the simulator) does the same while showing each DORA step: you see straight away whether a server answered.</li></ul>
<h3><code>ping</code>: do I get that far, and does it come back?</h3>
<p>A ping is a round trip. Its messages are those of a real Windows PC. Here's how to read them, for a PC <code>192.168.1.10</code> whose gateway is <code>192.168.1.1</code>:</p>
<table class="cmp"><tr><th>Result</th><th>What it tells you</th></tr>
<tr><td class="ok"><code>Reply from 192.168.2.10: bytes=32 time=2400ms TTL=62</code> (for example)</td><td>the way there and back both work; all lower layers are fine along the whole path</td></tr>
<tr><td class="ko"><code>Request timed out.</code></td><td>nothing came back in time: the packet was lost on the way there, <b>or on the way back</b>, or a firewall dropped it. The vaguest result: dig deeper</td></tr>
<tr><td class="ko"><code>Reply from 192.168.1.1: Destination net unreachable.</code></td><td>a router (here 192.168.1.1) received the packet but has no route to the destination: you know exactly where to look</td></tr>
<tr><td class="ko"><code>Reply from 192.168.1.10: Destination host unreachable.</code></td><td>look at the address: it's <b>your own PC</b> answering. It thinks the destination (or its gateway) is on its local network, asks for it with ARP, but nobody answers (machine missing or switched off). If the address is a router's, that router couldn't find the final destination on its network</td></tr>
<tr><td class="ko"><code>Reply from …: TTL expired in transit.</code></td><td>the packet crossed too many routers, often because it's going round in circles (routing loop)</td></tr>
<tr><td class="ko"><code>PING: transmit failed. General failure.</code></td><td>the PC itself doesn't know where to send the packet: no gateway (or unconfigured interface) and a destination outside its network</td></tr>
<tr><td class="ko"><code>Ping request could not find host www.school.edu. Please check the name and try again.</code></td><td>name resolution failed. It isn't the network, it's DNS</td></tr></table>
<div class="warn"><b>The statistics trap.</b> Below the list, Windows sums up: <code>Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)</code>. But <code>Destination … unreachable</code> lines are counted as <b>received</b>: you can read “0% loss” when the machine never answered! Real Windows users often fall for it. Always read the lines one by one, not just the summary.</div>
<h3><code>tracert</code>: which way does it go, and where does it stop?</h3>
<p>When a ping to a distant network fails, <code>tracert</code> shows how far the packet got (<code>traceroute</code> works too: that's the command's name on Linux and macOS). Each router crossed answers in turn (thanks to the TTL, chapter 4). For each hop, three probes go out, hence three times per line, up to 30 hops (<code>over a maximum of 30 hops</code>). When the destination answers, the output ends with <code>Trace complete.</code> The last line that answers shows the last point where everything was fine.</p>
${diagHowFar({ srv: 'Server', h1: '1  R1', h2: '2  R2', h3: '3  *  *  *  Request timed out.', note1: 'Fine as far as R2: the fault lies beyond it, or on the way back.', note2: 'Stars = no reply for this hop.' })}
<p>A silent hop shows as <code>  3        *        *        *  Request timed out.</code>: each star is a probe that got no reply. Watch out for a trap: a line of stars doesn't necessarily mean the packet didn't reach that hop. It means <b>no reply came back</b>. If the next router has no route back to you, it does receive the packet, but its reply gets lost. Some routers are also set not to answer <code>tracert</code>, even though traffic crosses them normally. Always think about the way back.</p>
<p>Two other possible endings: <code>  2  192.168.1.1  reports: Destination net unreachable.</code> followed by <code>Trace complete.</code>: the router shown has no route, that's where to look. And <code>Unable to contact IP driver. General failure.</code>: as with ping, your PC has no route at all.</p>
<h3><code>arp -a</code> and <code>route print</code>: what the machine has in mind</h3>
<p><code>arp -a</code> shows the MAC addresses the machine has learned (columns <code>Internet Address</code>, <code>Physical Address</code>, <code>Type</code>). If the gateway isn't listed after a ping, or the command answers <code>No ARP Entries Found.</code>, the basic conversation on the local network never happened. <code>route print</code> shows the PC's routing table: you can see which network it considers local (worked out from the address and mask), marked <code>On-link</code> (directly connected), and where it sends everything else: the <code>0.0.0.0</code> line, with the gateway's address in the <code>Gateway</code> column. If there's no <code>0.0.0.0</code> line, the PC has no gateway.</p>
<h3><code>nslookup</code>: does the name resolve, and to what?</h3>
<p>A successful answer ends with <code>Name:</code> and <code>Address:</code>, the address found. (The <code>Server:  UnKnown</code> at the top is normal: nslookup looks up the DNS server's own name, and the simulator's server can't provide it, like many home routers.) The failures are quite different from each other:</p>
<ul><li><code>*** Default servers are not available</code>: no DNS server is configured on the PC.</li>
<li><code>DNS request timed out.</code> then <code>*** Request to UnKnown timed-out</code>: a server is configured, but it's unreachable or silent.</li>
<li><code>*** UnKnown can't find www.unknown.com: Non-existent domain</code>: the server works, but it doesn't know that name.</li></ul>
<p>And one last, sneakier case: it answers, but with <b>a wrong address</b>. Always compare the address you get with the one you expect.</p>
<h3>The browser and the Exchanges tab</h3>
<p>At the top, the browser tells several situations apart: the page displays; “404”, the server answers but the requested page doesn't exist; “connection refused”, the machine answered with an RST, so no web service is running there; “does not respond”, nothing came back (path broken or firewall). Finally, every device's <b>Exchanges</b> tab is your microscope: it shows each frame sent or received, with its layers. A ⛔ line in a router's tab flags a packet blocked by its firewall.</p>
<h3>The symptoms → causes table</h3>
<table class="cmp"><tr><th>Symptom</th><th>Likely causes</th><th>Where to look</th></tr>
<tr><td>“not connected”, no frame leaves</td><td>missing cable or wrong port</td><td>the device's panel</td></tr>
<tr><td>No IP address (DHCP PC), <code>unable to contact your DHCP server</code></td><td>DHCP server stopped, unreachable, or pool exhausted</td><td><code>dhcp</code>, the server's Exchanges</td></tr>
<tr><td>Pinging a neighbour fails</td><td>IP on another network, different mask, duplicate IP</td><td><code>ipconfig</code> on both</td></tr>
<tr><td><code>PING: transmit failed. General failure.</code></td><td>gateway missing or off the network</td><td>the gateway field, <code>route print</code></td></tr>
<tr><td><code>Destination host unreachable.</code> sent by your own address</td><td>machine off or unplugged, or mask too wide</td><td><code>ipconfig</code>, <code>arp -a</code></td></tr>
<tr><td><code>Request timed out.</code> towards another network</td><td>missing route, often <b>on the way back</b>; firewall</td><td><code>tracert</code>, routing tables, Exchanges (⛔)</td></tr>
<tr><td><code>Destination net unreachable.</code></td><td>missing route on the router that answers</td><td>its routing table (<code>route print</code>)</td></tr>
<tr><td>Pinging the IP works, the name doesn't (<code>could not find host</code>)</td><td>DNS: empty field, wrong server, wrong record</td><td><code>ipconfig /all</code>, <code>nslookup</code></td></tr>
<tr><td>The name works, the page doesn't</td><td>service stopped (refused), firewall (no response), wrong page (404)</td><td>the browser, the Exchanges</td></tr></table>
<div class="keypoint"><b>Key points</b><ul>
<li>Every result is information, failures included: read the exact message.</li>
<li><code>Request timed out.</code> is vague (way there, way back or firewall); <code>unreachable</code> in the terminal, or “refused” in the browser, are precise answers.</li>
<li>“0% loss” proves nothing if the lines say <code>unreachable</code>.</li>
<li>Always think about the way back.</li></ul></div>` },
    {
      id: 'cases', title: 'Case studies', html: () => `
<p>The method is all very well in theory. Let's watch it in action on three real faults, told the way they get solved: we start from a symptom and move from test to test until we reach the cause. At each step, try to guess the next test before reading on.</p>
<h3>Case 1: “I can reach the printer, but not the server”</h3>
<p>A company has two networks: offices on <code>172.16.1.0/24</code> and servers on <code>172.16.2.0/24</code>, linked by a router (<code>172.16.1.1</code> on the office side). Dave, who has just been given a new PC, calls: he can print without trouble, but the business application, on server <code>172.16.2.10</code>, is unreachable. His colleagues have no problem at all.</p>
<ol class="steps"><li><b>Isolate.</b> Only one machine is affected, and it's the new one. The server and the router work, since colleagues can use them. The main suspect is Dave's PC.</li>
<li><b>Physical.</b> He can print, so his cable and switch work. Floor validated.</li>
<li><b>Configuration.</b> <code>ipconfig /all</code>: address <code>172.16.1.20</code>, gateway <code>172.16.1.1</code>, DNS filled in. All looks fine… until the mask: <code>255.255.0.0</code>. Compare with a colleague: <code>255.255.255.0</code>. There's a difference.</li>
<li><b>Hypothesis and test.</b> With a /16 mask, Dave's PC thinks its network is <code>172.16.0.0/16</code>, which includes <code>172.16.2.10</code>. So it believes the server is <b>on its own street</b>, and doesn't use its gateway. The ping confirms it: <code>Reply from 172.16.1.20: Destination host unreachable.</code> Look closely at the address: it's Dave's PC <b>itself</b> answering “host unreachable”, because its ARP request got no reply. (And the summary still shows <code>Received = 4</code>: the statistics trap.) The PC shouts its ARP question on its local network; the server, on the other side of the router, never hears it. (Some routers answer on the server's behalf using “proxy ARP”, which hides the mistake; that isn't the case here, nor in the simulator.)</li>
<li><b>Fix and verify.</b> Set the mask back to <code>255.255.255.0</code>. The ping answers, the application opens, and the printer still works.</li></ol>
${diagCase1({ arp: 'ARP: who has 172.16.2.10?', nobody: 'nobody answers', note: 'With a mask that\'s too wide, the PC looks for the server on its own network instead of using the gateway.' })}
<p class="small">The lesson: a value that “looks right” can be wrong. A <code>Destination host unreachable.</code> sent by your own address, for a machine on another network, is the signature of a wrong mask: the PC shouldn't even be doing ARP for it, only for its gateway.</p>
<h3>Case 2: “The internal site won't open since this morning”</h3>
<p>Same company. This morning, nobody on the office network can open the internal site, hosted on <code>172.16.2.10</code>. Last night it worked.</p>
<ol class="steps"><li><b>Isolate.</b> Everyone is affected, and only for this site. So it isn't one particular PC. The question “what changed?” gives a lead: last night a colleague “tightened security” on the router.</li>
<li><b>Divide and conquer.</b> Start in the middle: <code>ping 172.16.2.10</code>. It answers: four <code>Reply from 172.16.2.10: bytes=32 …</code> lines. All lower layers are fine, both ways. Go up.</li>
<li><b>Names.</b> <code>nslookup</code> of the site's name does give <code>172.16.2.10</code>. Floor validated.</li>
<li><b>Service.</b> The browser shows “does not respond on port 80”. Not “connection refused”: the server didn't even reply with an RST. Something swallowed the request on the way. Hypothesis: a firewall.</li>
<li><b>Test.</b> In the router's Exchanges, a ⛔ “Blocked by the firewall” line appears at every attempt. In its rules there's “Block, TCP, port 80”, added last night for another purpose but written too broadly. Ping got through because it's ICMP.</li>
<li><b>Fix and verify.</b> Narrow the rule down to what it was really meant to block, retest from two different PCs: the site opens.</li></ol>
<p class="small">The lesson: reading the browser's exact message saves a huge amount of time. “Refused” would have pointed at the server (service stopped); “does not respond” while ping works points at filtering. And the latest change is often the culprit.</p>
<h3>Case 3: “The new laptops have no address”</h3>
<p>A school reorganised its network over the holidays. The DHCP server moved to the new server room, on network <code>192.168.10.0/24</code>, behind a router. When term starts, the 2nd-floor laptops, set to DHCP, get no address. The staff-room desktops on the same floor, with fixed addresses, work.</p>
<ol class="steps"><li><b>Isolate.</b> Same floor, same switch: fixed-address machines work, DHCP ones don't. The network itself is fine; the difference is DHCP.</li>
<li><b>Configuration.</b> <code>ipconfig</code> on a laptop: no address. The <code>dhcp</code> command shows <code>DHCPDISCOVER sent (broadcast to 255.255.255.255)</code>, then <code>An error occurred while renewing interface eth0 : unable to contact your DHCP server. Request has timed out.</code></li>
<li><b>Hypothesis.</b> Is the server stopped? Check: it's running, and it even has a pool set up for the 2nd floor. So its messages aren't reaching it. Remember chapter 7: DISCOVER is a <b>broadcast</b>, sent to <code>255.255.255.255</code>. And a router never forwards broadcasts from one network to another.</li>
<li><b>Test.</b> In the DHCP server's Exchanges: no DISCOVER arrives. In the laptop's: DISCOVERs go out, with no OFFER back. Hypothesis confirmed.</li>
<li><b>Fix.</b> In a real network, you configure a <b>DHCP relay</b> on the router: it catches the broadcast and passes it on to the server as a normal message. The simulator has no relay: there you'd put a DHCP server on the 2nd-floor network instead.</li></ol>
${diagCase3({ floor: '2nd floor', room: 'Server room', lap: 'Laptop', noip: 'no address', dhcp: 'DHCP server', note: 'The broadcast stops at the router: the DHCP server never hears it.' })}
<p class="small">The lesson: comparing what works with what doesn't (fixed vs DHCP) pointed at the culprit in a minute. And the fault came from no wrong setting, but from an architecture change whose consequences hadn't been thought through.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Every case starts by isolating (who is affected?) and looking for what changed.</li>
<li>Test each hypothesis before fixing, and verify afterwards.</li>
<li>Exact messages (<code>Destination host unreachable.</code>, “does not respond” in the browser, <code>unable to contact your DHCP server</code>) lead straight to the faulty floor.</li></ul></div>` },
    {
      id: 'habits', title: 'Good habits, and the final exercise', html: () => `
<p>Finding the fault is half the job. The other half is fixing it without creating new ones, and making sure the next person (or you, in six months) saves time. Two habits make all the difference.</p>
<h3>Change only one thing at a time</h3>
<p>Imagine you change the gateway, the DNS and a route at the same time, and it starts working. Which of the three was the real problem? You have no idea. Worse: the other two changes may not have been needed, and one of them may cause another fault tomorrow, somewhere else. And if nothing works after your three changes, you don't know which one to undo either.</p>
<p>So the rule is simple, even if it takes patience: <b>one change, one test</b>. If the test shows no improvement, <b>undo</b> the change before trying anything else. That way you always return to a known situation.</p>
<h3>Document</h3>
<p>Documenting sounds boring. In fact, it's what marks out a professional. During troubleshooting, write down what you observe, test and change as you go. At the end, keep a record that looks like this:</p>
<table class="cmp"><tr><th>When</th><th>Symptom</th><th>Cause found</th><th>What was changed</th><th>Verified by</th></tr>
<tr><td>Mon 9:10</td><td>Dave can't reach 172.16.2.10</td><td>mask 255.255.0.0 on his PC</td><td>mask → 255.255.255.0</td><td>ping and application OK</td></tr>
<tr><td>Tue 8:40</td><td>internal site unreachable for all</td><td>firewall rule too broad on the router</td><td>rule narrowed to its intended use</td><td>site OK from 2 PCs</td></tr></table>
<p>This log serves several purposes. It lets you roll back if a change causes trouble later. It saves precious time when the same fault comes back. And it brings recurring problems to light: if the same wrong mask shows up on every new PC, it's the installation procedure that needs fixing, not the PCs one by one.</p>
<p>Documentation also means documenting the network itself: an up-to-date diagram, the list of addresses and what they're for, commented firewall rules. Troubleshooting a network you have no map of is like looking for a leak in a house without knowing where the pipes run.</p>
<div class="warn"><b>Costly mistakes</b><ul>
<li>Fixing without confirming the hypothesis.</li>
<li>Stopping at the first symptom fixed: one fault can hide another, on the next floor up.</li>
<li>Forgetting the way back.</li>
<li>Not checking from the user's machine, the only final judge.</li></ul></div>
<h3>The final exercise</h3>
<p>Your turn. The simulator's example network (two networks linked by a router, with a server doing DNS and DHCP, and a web server) has been <b>sabotaged</b>. It contains <b>4 hidden faults</b>, on different floors. Your goal: from Alice, open <code>http://www.school.edu</code>.</p>
<p>Apply the method to the letter: climb the floors one by one (cables, <code>ipconfig</code>, ping the gateway, ping <code>192.168.2.10</code>, <code>nslookup</code>, browser). When a test fails, form a hypothesis, check it, fix one thing only, then retest. Above all, don't stop at the first fault you find: there are four. Remember to write down what you find as you go.</p>
<div class="tryit"><b>🎯 Final troubleshooting exercise</b><p>The example network has been sabotaged: 4 faults, on different floors. Find them with the method, and fix each one before moving to the next. If you get stuck, ask Claude for a hint rather than the answer.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div class="keypoint"><b>Chapter summary</b><ul>
<li>The network is layered, every fault has a floor: you find it by elimination.</li>
<li>Three approaches: bottom-up (thorough), top-down (if the app is suspect), divide and conquer (start with a ping).</li>
<li>Symptoms first: what, who, since when, what changed. Then isolate, comparing with what works.</li>
<li>Each tool answers a question; every message, even a failure, is information.</li>
<li>One change at a time, test, verify, document.</li></ul></div>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'troubleshoot', icon: '🔎', part: 2,
  title: { fr: 'La méthode de dépannage', en: 'The troubleshooting method' },
  summary: { fr: 'Trouver une panne sans tâtonner : recueillir les symptômes, isoler, parcourir les couches avec les bons outils, et ne changer qu\'une chose à la fois.', en: 'Finding a fault without guesswork: gather symptoms, isolate, work through the layers with the right tools, and change only one thing at a time.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : le réseau saboté', en: 'Exercise: the sabotaged network' },
      text: { fr: 'Objectif : depuis Alice, ouvrir http://www.ecole.fr. Il y a 4 pannes cachées, à des étages différents. Monte les étages un par un (câbles, ipconfig, ping de la passerelle, ping de 192.168.2.10, nslookup, navigateur) et corrige chaque panne avant de passer à la suivante. Si tu bloques, demande un indice à Claude.', en: 'Goal: from Alice, open http://www.school.edu. There are 4 hidden faults, on different floors. Climb the floors one by one (cables, ipconfig, ping the gateway, ping 192.168.2.10, nslookup, browser) and fix each fault before moving to the next. If you get stuck, ask Claude for a hint.' },
      build: (topo, t) => {
        buildExample(topo);
        const N = n => topo.nodes.find(x => x.name === n);
        const web = N(t('ex.srvWeb')), lan = N(t('ex.srvLan'));
        const link = topo.links.find(l => topo.linkEnds(l).some(e => e.node === web));
        if (link) topo.removeLink(link.id);                                       // 1. physique : câble débranché
        N('Alice').gateway = '192.168.1.254';                                     // 2. config locale : mauvaise passerelle
        web.gateway = '';                                                         // 3. pas de chemin retour
        lan.services.dns.records.find(r => r.name === t('ex.webDomain')).ip = '192.168.2.100'; // 4. DNS faux
      },
    },
  },
};
