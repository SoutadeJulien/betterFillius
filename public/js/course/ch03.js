// Chapitre 3 — ARP : de l'adresse IP à l'adresse MAC
import { svg, txt, box, cable, arrow, dev, bubble, zone, C } from './kit.js';

// Adresses MAC fictives utilisées dans tout le chapitre (faciles à lire)
const MAC = { a: '02:00:00:00:00:0a', b: '02:00:00:00:00:0b', c: '02:00:00:00:00:0c', r0: '02:00:00:00:01:01', r1: '02:00:00:00:01:02', evil: '02:00:00:00:06:66' };

/** lignes de terminal en monospace (espaces conservés) */
const termBlock = lines => '<p>' + lines.map(l => '<code>' + l.replace(/ /g, '&nbsp;') + '</code>').join('<br>') + '</p>';
// Sortie de « arp -a » d'Alice, au format Windows du simulateur (MAC avec des tirets)
const arpRow = (ip, mac, type) => '  ' + ip.padEnd(22) + mac.replace(/:/g, '-').padEnd(22) + type;
const ARP_OUT = () => termBlock([
  'C:\\Users\\Alice&gt;arp -a',
  'Interface: 192.168.1.10 --- 0x2',
  '  Internet Address      Physical Address      Type',
  arpRow('192.168.1.20', MAC.b, 'dynamic'),
  arpRow('192.168.1.1', MAC.r0, 'dynamic'),
]);

/** fiche d'en-têtes : rows = [libellé, valeur, couleur?] ou ['§', titre de section] */
const card = (x, y, w, title, rows, col) => {
  let out = box(x, y, w, 38 + rows.length * 20, '#fff', col, 10) + txt(x + w / 2, y + 21, title, { weight: 700, size: 12, fill: col });
  rows.forEach((r, i) => {
    const yy = y + 46 + i * 20;
    if (r[0] === '§') out += txt(x + 12, yy, r[1], { anchor: 'start', size: 10.5, weight: 700, fill: C.muted });
    else out += txt(x + 12, yy, r[0], { anchor: 'start', size: 11, fill: C.slate }) + txt(x + w - 12, yy, r[1], { anchor: 'end', mono: true, size: 10.5, weight: r[2] ? 700 : 400, fill: r[2] || '#0f172a' });
  });
  return out;
};

// La trame qu'Alice voudrait construire : il manque la MAC de destination
const diagWhy = L => svg(680, 210, `
  ${box(20, 30, 270, 92, '#fef3c7', '#eab308', 10)}${txt(155, 52, L.eth, { weight: 700, size: 12, fill: '#a16207' })}
  ${txt(34, 78, L.dstMac, { anchor: 'start', size: 11, fill: C.slate })}${txt(276, 78, '? ? ?', { anchor: 'end', mono: true, size: 13, weight: 800, fill: C.red })}
  ${txt(34, 104, L.srcMac, { anchor: 'start', size: 11, fill: C.slate })}${txt(276, 104, MAC.a, { anchor: 'end', mono: true, size: 10.5 })}
  ${box(300, 30, 250, 92, '#dbeafe', '#2563eb', 10)}${txt(425, 52, L.ip, { weight: 700, size: 12, fill: C.blue })}
  ${txt(314, 78, L.srcIp, { anchor: 'start', size: 11, fill: C.slate })}${txt(536, 78, '192.168.1.10', { anchor: 'end', mono: true, size: 10.5 })}
  ${txt(314, 104, L.dstIp, { anchor: 'start', size: 11, fill: C.slate })}${txt(536, 104, '192.168.1.20', { anchor: 'end', mono: true, size: 10.5, weight: 700, fill: C.blue })}
  ${box(560, 30, 100, 92, '#f1f5f9', '#94a3b8', 10)}${txt(610, 81, L.data, { size: 11.5, fill: C.slate })}
  ${arrow(425, 140, 240, 140, 'orange', { bend: -30 })}
  ${txt(340, 186, L.note, { size: 11.5, weight: 600, fill: '#9a3412' })}
`);

// Requête en broadcast, réponse en unicast
const diagArp = L => svg(680, 330, `
  ${cable(110, 160, 340, 160)}${cable(340, 160, 560, 70)}${cable(340, 160, 560, 250)}
  ${dev('pc', 110, 160, 'Alice', '192.168.1.10')}${dev('switch', 340, 160)}${dev('pc', 560, 70, 'Bob', '192.168.1.20')}${dev('pc', 560, 250, 'Charlie', '192.168.1.30')}
  ${bubble(240, 240, 250, L.ask, C.orange)}
  ${arrow(150, 145, 310, 150, 'orange')}${arrow(370, 145, 530, 85, 'orange')}${arrow(370, 172, 530, 238, 'orange')}
  ${bubble(450, 22, 220, L.reply, C.green)}
  ${arrow(530, 58, 140, 136, 'green', { bend: 70, dash: false })}
  ${txt(670, 324, L.ignore, { anchor: 'end', size: 11, fill: C.muted, italic: true })}
`);

// Les champs de la requête et de la réponse
const diagFields = L => svg(680, 250, `
  ${card(14, 14, 318, L.req, [['§', 'Ethernet'], [L.ethDst, 'ff:ff:ff:ff:ff:ff', C.orange], [L.ethSrc, MAC.a], ['§', 'ARP'], [L.op, L.op1], [L.sMac, MAC.a], [L.sIp, '192.168.1.10'], [L.tMac, '00:00:00:00:00:00', C.muted], [L.tIp, '192.168.1.20', C.orange]], C.orange)}
  ${card(348, 14, 318, L.rep, [['§', 'Ethernet'], [L.ethDst, MAC.a, C.green], [L.ethSrc, MAC.b], ['§', 'ARP'], [L.op, L.op2], [L.sMac, MAC.b, C.green], [L.sIp, '192.168.1.20'], [L.tMac, MAC.a], [L.tIp, '192.168.1.10']], C.green)}
`);

// Table ARP et chronologie du premier ping
const diagTable = L => svg(680, 250, `
  ${box(14, 20, 330, 132, '#fff', '#cbd5e1', 12)}${txt(179, 44, L.table, { weight: 700 })}
  ${box(28, 56, 302, 26, '#f1f5f9', null, 4)}
  ${txt(38, 74, L.ip, { anchor: 'start', size: 11, weight: 700, fill: C.muted })}${txt(150, 74, 'MAC', { anchor: 'start', size: 11, weight: 700, fill: C.muted })}${txt(320, 74, L.type, { anchor: 'end', size: 11, weight: 700, fill: C.muted })}
  ${txt(38, 104, '192.168.1.20', { anchor: 'start', mono: true, size: 10.5 })}${txt(150, 104, MAC.b, { anchor: 'start', mono: true, size: 10.5 })}${txt(320, 104, L.dyn, { anchor: 'end', size: 10.5 })}
  ${txt(38, 132, '192.168.1.1', { anchor: 'start', mono: true, size: 10.5 })}${txt(150, 132, MAC.r0, { anchor: 'start', mono: true, size: 10.5 })}${txt(320, 132, L.dyn, { anchor: 'end', size: 10.5 })}
  ${txt(370, 40, L.first, { anchor: 'start', size: 11.5, weight: 700, fill: C.slate })}
  ${box(370, 50, 80, 24, C.orange, null, 5)}${txt(410, 66, L.arpReq, { size: 10.5, weight: 700, fill: '#fff' })}
  ${box(452, 50, 80, 24, C.green, null, 5)}${txt(492, 66, L.arpRep, { size: 10.5, weight: 700, fill: '#fff' })}
  ${box(534, 50, 126, 24, C.blue, null, 5)}${txt(597, 66, 'echo', { size: 10.5, weight: 700, fill: '#fff' })}
  ${txt(370, 110, L.next, { anchor: 'start', size: 11.5, weight: 700, fill: C.slate })}
  ${box(370, 120, 126, 24, C.blue, null, 5)}${txt(433, 136, 'echo', { size: 10.5, weight: 700, fill: '#fff' })}
  ${txt(510, 137, L.direct, { anchor: 'start', size: 11, fill: C.muted, italic: true })}
  ${txt(340, 190, L.cache, { size: 11.5, fill: C.slate })}
  ${txt(340, 214, L.cache2, { size: 11.5, fill: C.slate })}
`);

// Le voyage complet vers une autre rue : la MAC change, l'IP reste
const diagJourney = L => svg(680, 350, `
  ${zone(10, 12, 300, 108, C.blue, '192.168.1.0/24')}${zone(370, 12, 300, 108, C.green, '192.168.2.0/24')}
  ${cable(90, 66, 340, 66)}${cable(340, 66, 590, 66)}
  ${dev('pc', 90, 62, 'Alice', '', 46)}${dev('router', 340, 66, '', '', 50)}${dev('pc', 590, 62, 'Charlie', '', 46)}
  ${txt(250, 58, 'eth0 .1.1', { mono: true, size: 10.5, fill: C.blue, weight: 700 })}${txt(430, 58, 'eth1 .2.1', { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${txt(340, 112, L.router, { weight: 700, size: 11.5 })}
  ${card(14, 134, 318, L.hop1, [['§', 'Ethernet'], [L.dstMac, MAC.r0, C.orange], [L.srcMac, MAC.a, C.orange], ['§', 'IP'], [L.srcIp, '192.168.1.10', C.blue], [L.dstIp, '192.168.2.20', C.blue], ['TTL', '64']], C.blue)}
  ${card(348, 134, 318, L.hop2, [['§', 'Ethernet'], [L.dstMac, MAC.c, C.orange], [L.srcMac, MAC.r1, C.orange], ['§', 'IP'], [L.srcIp, '192.168.1.10', C.blue], [L.dstIp, '192.168.2.20', C.blue], ['TTL', '63']], C.green)}
  ${txt(340, 342, L.note, { size: 11.5, weight: 600, fill: C.slate })}
`);

// L'usurpation ARP : le pirate se fait passer pour la passerelle
const diagSpoof = L => svg(680, 280, `
  ${cable(100, 80, 340, 80)}${cable(340, 80, 580, 80)}${cable(340, 80, 340, 200)}
  ${dev('pc', 100, 80, 'Alice', '192.168.1.10', 50)}${dev('switch', 340, 80, '', '', 50)}${dev('router', 580, 80, L.gw, '192.168.1.1', 50)}${dev('laptop', 340, 205, L.evil, MAC.evil, 50)}
  ${bubble(170, 210, 250, L.lie, C.red)}
  ${arrow(125, 115, 308, 186, 'red', { dash: false })}${arrow(375, 190, 552, 100, 'red', { dash: false })}
  ${txt(340, 30, L.should, { size: 11, fill: C.muted, italic: true })}
  ${txt(520, 200, L.relay, { anchor: 'start', size: 11, fill: C.red, weight: 600 })}
`);

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi a-t-on besoin d\'ARP ?', html: () => `
<p class="lead">Dans les deux premiers chapitres, tu as rencontré deux sortes d'adresses : l'<b>adresse IP</b> (qui dit dans quel réseau se trouve un appareil) et l'<b>adresse MAC</b> (l'identifiant de sa carte réseau, celle que lit le switch). C'est le moment de poser la question qui fâche : pourquoi deux adresses, et comment passe-t-on de l'une à l'autre ?</p>
<p>Reprenons Alice (<code>192.168.1.10</code>) qui veut pinger Bob (<code>192.168.1.20</code>). Elle connaît l'IP de Bob : c'est toi qui l'as tapée dans la commande <code>ping</code>, ou bien le DNS l'a trouvée pour elle (on verra ça au chapitre 6). Elle fabrique donc un <b>paquet IP</b> : IP source <code>192.168.1.10</code>, IP destination <code>192.168.1.20</code>. Jusque-là, tout va bien.</p>
<p>Mais un paquet IP ne peut pas partir tout seul sur le câble. Il doit être glissé dans une <b>trame Ethernet</b>, et une trame a besoin d'une <b>MAC de destination</b>. C'est la seule chose que regarde le switch pour savoir sur quel port envoyer la trame, et c'est ce que regarde la carte réseau de Bob pour savoir si la trame est pour elle. Or Alice ne connaît pas la MAC de Bob. Il y a un trou dans sa trame.</p>
${diagWhy({ eth: 'En-tête Ethernet (couche 2)', dstMac: 'MAC destination', srcMac: 'MAC source', ip: 'En-tête IP (couche 3)', srcIp: 'IP source', dstIp: 'IP destination', data: 'données', note: 'Alice connaît l\'IP de Bob, mais pas sa MAC : c\'est ce trou que bouche ARP.' })}
<p>Ce trou, c'est exactement le rôle d'<b>ARP</b> (<i>Address Resolution Protocol</i>, protocole de résolution d'adresse) : à partir d'une adresse IP du réseau local, trouver l'adresse MAC correspondante. On dit qu'ARP fait le lien entre la <b>couche 3</b> (IP, le réseau) et la <b>couche 2</b> (Ethernet, la liaison). Tu verras ces numéros de couches en détail au chapitre 10 ; pour l'instant, retiens juste que la couche 3 décide <i>vers qui</i> on va, et que la couche 2 s'occupe de livrer la trame <i>sur le câble d'à côté</i>.</p>
<h3>Mais pourquoi ne pas garder une seule adresse ?</h3>
<p>C'est une très bonne question, et elle a deux réponses.</p>
<ul>
<li><b>La MAC seule ne suffit pas.</b> Une MAC est fixée par le fabricant de la carte, sans aucun lien avec l'endroit où l'appareil est branché. Deux ordinateurs voisins peuvent avoir des MAC qui n'ont rien à voir. Impossible donc d'écrire une règle du genre « toutes les adresses qui commencent par… sont par là-bas ». Un routeur d'Internet devrait connaître individuellement des milliards d'appareils. L'IP, elle, est <b>organisée</b> : la partie réseau dit dans quelle rue on se trouve, et c'est ce qui rend le routage possible.</li>
<li><b>L'IP seule ne suffit pas non plus.</b> Ethernet est né indépendamment d'IP, et il sait transporter d'autres protocoles. Le switch ne comprend rien aux IP : il ne lit que des MAC. Et surtout, chaque couche fait son travail sans dépendre de l'autre. Si demain tu remplaces ton câble par du Wi‑Fi, IP ne change pas d'un octet.</li>
</ul>
<p>Le monde réseau a donc choisi de garder les deux, et d'ajouter un petit protocole de traduction entre elles. C'est ARP.</p>
<h3>Deux détails importants</h3>
<p>D'abord, ARP ne fonctionne <b>que dans le réseau local</b>, c'est-à-dire entre appareils reliés par des switchs, sans routeur au milieu. On verra dans la 4e leçon ce que ça implique quand Bob est dans une autre rue (spoiler : Alice ne demandera pas la MAC de Bob).</p>
<p>Ensuite, ARP n'est pas transporté dans un paquet IP : un message ARP est mis <b>directement dans une trame Ethernet</b>. C'est logique, puisqu'on l'utilise justement avant de pouvoir envoyer des paquets IP. Un champ de l'en-tête Ethernet (le « type », qui vaut <code>0x0806</code> pour ARP et <code>0x0800</code> pour IPv4) indique au destinataire ce que contient la trame.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Pour envoyer un paquet IP sur un réseau Ethernet, il faut connaître la <b>MAC</b> du prochain appareil.</li>
<li><b>ARP</b> trouve la MAC qui correspond à une IP, dans le réseau local uniquement.</li>
<li>L'IP sert à <b>trouver le chemin</b> (elle est organisée en réseaux), la MAC sert à <b>livrer sur le câble</b>.</li>
<li>Un message ARP voyage directement dans une trame Ethernet, sans en-tête IP.</li></ul></div>` },
    {
      id: 'arp', title: 'La requête et la réponse ARP', html: () => `
<p>Alice ne connaît pas la MAC de Bob. Elle ne sait même pas où il est branché. Alors elle fait la chose la plus simple qui soit : elle <b>demande à tout le monde</b>.</p>
${diagArp({ ask: '📢 Qui a 192.168.1.20 ? (à tous)', reply: '« C\'est moi : 02:00:00:00:00:0b »', ignore: 'Charlie : « pas mon IP », il ignore la requête' })}
<ol class="steps">
<li>Alice envoie une <b>requête ARP</b> en <b>broadcast</b> : la MAC de destination de la trame est <code>ff:ff:ff:ff:ff:ff</code>, l'adresse qui veut dire « tout le monde ». Le switch, comme tu l'as vu au chapitre 2, envoie une trame broadcast sur <b>tous ses ports</b> (sauf celui d'où elle vient). Bob et Charlie la reçoivent tous les deux.</li>
<li>Chacun lit la question : « Qui a <code>192.168.1.20</code> ? ». Charlie compare avec sa propre IP, ce n'est pas lui : il ignore la requête. Bob, lui, se reconnaît.</li>
<li>Bob envoie une <b>réponse ARP</b> en <b>unicast</b>, c'est-à-dire directement à Alice, avec sa MAC dedans. Le switch a appris au passage sur quel port se trouve Alice, il ne transmet donc la réponse que sur ce port.</li>
<li>Alice range l'information dans sa <b>table ARP</b> (prochaine leçon), bouche le trou de sa trame, et envoie enfin son ping.</li></ol>
<h3>Pourquoi le broadcast à l'aller et l'unicast au retour ?</h3>
<p>À l'aller, Alice n'a pas le choix : elle ignore justement la MAC de celui qu'elle cherche, elle ne peut pas lui écrire directement. Au retour, Bob, lui, connaît la MAC d'Alice : elle l'a écrite dans sa requête. Il n'a aucune raison de déranger tout le réseau, il répond seulement à elle. C'est plus discret et ça économise du travail à tous les autres appareils.</p>
<h3>Ce qu'il y a dans les messages</h3>
<p>Un message ARP est petit (28 octets en IPv4), et il contient toujours les quatre mêmes informations : l'IP et la MAC de l'<b>émetteur</b> (celui qui envoie le message), et l'IP et la MAC de la <b>cible</b> (celui qui est concerné). Plus un code d'opération : <code>1</code> pour une requête, <code>2</code> pour une réponse.</p>
${diagFields({ req: 'Requête (Alice → tous)', rep: 'Réponse (Bob → Alice)', ethDst: 'MAC destination', ethSrc: 'MAC source', op: 'Opération', op1: '1 (requête)', op2: '2 (réponse)', sMac: 'MAC émetteur', sIp: 'IP émetteur', tMac: 'MAC cible', tIp: 'IP cible' })}
<p>Prends le temps de lire les deux fiches champ par champ, c'est là que tout se joue :</p>
<ul>
<li>Dans la <b>requête</b>, la MAC cible est remplie de zéros : c'est précisément l'information qu'Alice cherche. Elle ne connaît que l'IP cible.</li>
<li>Dans la <b>réponse</b>, les rôles s'inversent : Bob devient l'émetteur, et le champ « MAC émetteur » contient la réponse tant attendue, <code>02:00:00:00:00:0b</code>.</li>
<li>L'en-tête Ethernet et le message ARP répètent en partie les mêmes MAC. Ce n'est pas une erreur : l'en-tête Ethernet sert au switch pour acheminer la trame, le message ARP sert aux machines pour apprendre l'association IP ↔ MAC.</li>
</ul>
<p>Un petit bonus d'efficacité : en recevant la requête, Bob voit qu'elle vient de <code>192.168.1.10</code> avec la MAC <code>02:00:00:00:00:0a</code>. Il note cette association dans sa propre table. Et c'est bien vu, parce que dans une seconde il devra répondre au ping d'Alice : il n'aura pas besoin de faire sa propre requête ARP. Charlie, lui, n'étant pas concerné, n'ajoute rien.</p>
<h3>Et si personne ne répond ?</h3>
<p>Si l'IP demandée n'existe pas sur le réseau (machine éteinte, faute de frappe, câble débranché), aucune réponse n'arrive. Alice réessaie un peu, puis abandonne : le paquet n'est jamais envoyé. Dans le simulateur, comme sur un PC Windows, le ping d'Alice affiche alors <code>Reply from 192.168.1.10: Destination host unreachable.</code>, c'est-à-dire « réponse de 192.168.1.10 : hôte de destination injoignable ». Surprise : l'IP qui « répond », c'est celle d'Alice elle-même ! C'est son propre système qui signale qu'il n'a pas trouvé la MAC. Et méfie-toi des statistiques en fin de ping : Windows compte ces lignes comme des réponses reçues (<code>Received = 4, Lost = 0 (0% loss)</code>), alors que Bob n'a jamais répondu. C'est un indice précieux en dépannage : le problème n'est pas une route ou un pare-feu, c'est que personne dans ta rue n'a cette adresse.</p>
<div class="tryit"><b>🔎 Observer dans le simulateur</b><p>Les messages ARP sont les petites enveloppes <b style="color:#ca8a04">jaunes</b>. Ouvre l'onglet <b>Échanges</b> d'un PC : la requête apparaît comme « ARP : Qui a 192.168.1.20 ? Répondre à 192.168.1.10 » et la réponse comme « ARP : 192.168.1.20 est à … ». Clique sur une ligne pour voir le détail des champs.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Requête ARP : en <b>broadcast</b> (<code>ff:ff:ff:ff:ff:ff</code>), tout le réseau local la reçoit.</li>
<li>Réponse ARP : en <b>unicast</b>, seulement à celui qui a demandé.</li>
<li>Chaque message contient IP + MAC de l'émetteur et IP + MAC de la cible ; dans la requête, la MAC cible est inconnue (zéros).</li>
<li>Pas de réponse = personne n'a cette IP dans le réseau local.</li></ul></div>` },
    {
      id: 'table', title: 'La table ARP : un cache', html: () => `
<p>Imagine qu'Alice envoie 4 pings à Bob. Si elle devait refaire une requête ARP avant chacun, elle ferait 4 broadcasts qui dérangent tout le réseau, pour obtenir 4 fois la même réponse. Ce serait absurde. Alors chaque appareil garde les réponses qu'il obtient dans une <b>table ARP</b>, qu'on appelle aussi le <b>cache ARP</b>.</p>
${diagTable({ table: 'Table ARP d\'Alice', ip: 'IP', type: 'Type', dyn: 'dynamique', first: '1er ping vers Bob', arpReq: 'requête', arpRep: 'réponse', next: 'Pings suivants', direct: 'MAC déjà en cache', cache: 'Le 1er ping doit attendre l\'échange ARP ;', cache2: 'les suivants trouvent la MAC dans la table et partent tout de suite.' })}
<h3>Comment Alice utilise sa table</h3>
<p>Avant d'envoyer une trame, Alice regarde dans sa table : « Est-ce que je connais déjà la MAC de <code>192.168.1.20</code> ? ». Si oui, elle s'en sert immédiatement. Sinon seulement, elle lance une requête ARP et met son paquet en attente le temps d'avoir la réponse.</p>
<h3>Pourquoi le premier ping est plus lent</h3>
<p>C'est une conséquence directe. Lors du tout premier ping vers une machine, Alice doit d'abord faire l'aller-retour ARP (requête puis réponse), et seulement ensuite envoyer l'echo. Le temps affiché pour ce premier ping inclut donc l'attente ARP. Pour les suivants, la MAC est en cache : l'echo part tout de suite. Sur un vrai réseau local, la différence se compte en fractions de milliseconde, mais elle se voit. Parfois, sur certains systèmes, le premier ping est même carrément perdu le temps que l'ARP aboutisse. Si tu vois ça, ce n'est pas une panne.</p>
<h3>Une entrée ne dure pas éternellement</h3>
<p>Sur un vrai système, chaque entrée a une <b>durée de vie</b> limitée : de quelques dizaines de secondes (Windows, Linux) à une vingtaine de minutes (macOS) selon le système d'exploitation, et souvent plusieurs heures sur les routeurs. Passé ce délai, si l'entrée n'a pas été confirmée, elle disparaît (ou, sur certains systèmes, elle est revérifiée), et la prochaine communication refera une requête ARP.</p>
<p>Pourquoi oublier une information qui marchait ? Parce que le réseau change. Si Bob remplace sa carte réseau, ou si l'adresse <code>192.168.1.20</code> est attribuée demain à un autre appareil, la vieille association IP ↔ MAC devient fausse. Avec un cache éternel, Alice enverrait ses trames à une MAC qui n'existe plus, sans comprendre pourquoi plus rien ne passe. La durée de vie limitée est un compromis : assez longue pour éviter les broadcasts inutiles, assez courte pour se corriger seule.</p>
<h3>Les commandes : arp -a et arp -d</h3>
<p>Dans le terminal du simulateur, qui imite l'invite de commandes de Windows (tu retrouveras donc le même affichage, en anglais, sur un PC Windows) :</p>
<ul>
<li><code>arp -a</code> affiche la table ARP. Les entrées sont regroupées sous une ligne <code>Interface:</code> qui donne l'IP de la carte réseau concernée (un routeur affiche un bloc par interface). Pour chaque entrée : l'adresse IP (colonne <code>Internet Address</code>), l'adresse MAC (colonne <code>Physical Address</code>, « adresse physique », écrite avec des tirets comme sous Windows) et le type (<code>dynamic</code> : apprise par ARP). Si la table est vide, tu lis <code>No ARP Entries Found.</code> (« aucune entrée ARP trouvée »).</li>
<li><code>arp -d</code> vide la table. Comme sous Windows, elle n'affiche rien quand tout s'est bien passé : vérifie avec <code>arp -a</code>. C'est très pratique pour revoir un échange ARP depuis le début : vide la table, relance un ping, et observe les enveloppes jaunes repasser.</li>
</ul>
<p>Voilà à quoi peut ressembler la sortie dans le simulateur après avoir pingé Bob puis la passerelle :</p>
${ARP_OUT()}
<p class="small">Les MAC exactes changent d'une topologie à l'autre : le simulateur en attribue une à chaque interface.</p>
<div class="warn"><b>Piège classique</b><br>Une table ARP ne contient <b>que des appareils du réseau local</b>. Tu n'y verras jamais l'IP d'un site web ou d'une machine située derrière un routeur. Si tu cherches l'IP de google.com dans ton <code>arp -a</code>, tu ne la trouveras pas, et c'est normal : la leçon suivante explique pourquoi.</div>
<div class="reallife"><b>🏡 Chez toi</b><br>Ouvre une invite de commandes sur ton ordinateur et tape <code>arp -a</code>. Tu verras presque toujours l'adresse de ta box (souvent <code>192.168.1.1</code> ou <code>192.168.1.254</code>), puisque tout ton trafic vers Internet passe par elle, et peut-être celles d'autres appareils de la maison (imprimante, téléphone…). Windows y ajoute aussi quelques adresses spéciales de multicast et de broadcast : ignore-les pour l'instant.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>La <b>table ARP</b> est un cache des associations IP ↔ MAC déjà apprises.</li>
<li>Le <b>1er ping</b> est plus lent (voire perdu) parce qu'il attend l'échange ARP ; les suivants utilisent le cache.</li>
<li>Les entrées <b>expirent</b> au bout d'un moment, pour suivre les changements du réseau.</li>
<li><code>arp -a</code> affiche la table, <code>arp -d</code> la vide.</li></ul></div>` },
    {
      id: 'gateway', title: 'ARP vers la passerelle : un voyage complet', html: () => `
<p>Jusqu'ici, Bob était dans la même rue qu'Alice. Mais que se passe-t-il quand Alice veut joindre Charlie, <code>192.168.2.20</code>, qui est <b>dans un autre réseau</b>, derrière un routeur ? C'est le point de ce chapitre qui surprend le plus de monde, alors on va le suivre pas à pas, en regardant ce que contiennent les en-têtes à chaque étape.</p>
<p>Le décor : Alice (<code>192.168.1.10</code>, masque <code>255.255.255.0</code>, passerelle <code>192.168.1.1</code>) est dans le réseau <code>192.168.1.0/24</code>. Charlie (<code>192.168.2.20</code>) est dans <code>192.168.2.0/24</code>. Entre les deux, un routeur avec deux interfaces : <code>eth0</code> = <code>192.168.1.1</code> côté Alice, <code>eth1</code> = <code>192.168.2.1</code> côté Charlie.</p>
${diagJourney({ router: 'Routeur', hop1: 'Saut 1 : Alice → routeur', hop2: 'Saut 2 : routeur → Charlie', dstMac: 'MAC destination', srcMac: 'MAC source', srcIp: 'IP source', dstIp: 'IP destination', note: 'Les MAC (orange) changent à chaque saut ; les IP (bleu) restent les mêmes de bout en bout.' })}
<h3>Étape 1 : Alice se pose la bonne question</h3>
<p>Avant toute chose, Alice compare l'IP de destination avec son propre réseau, grâce à son masque (exactement le calcul du chapitre 1). <code>192.168.2.20</code> avec le masque <code>255.255.255.0</code> donne le réseau <code>192.168.2.0</code>. Le sien est <code>192.168.1.0</code>. Ce n'est <b>pas</b> la même rue.</p>
<h3>Étape 2 : Alice fait un ARP… pour la passerelle</h3>
<p>Et voilà le point clé. Alice ne demande <b>pas</b> « Qui a <code>192.168.2.20</code> ? ». Pourquoi ? Parce que sa requête serait un broadcast, et un broadcast <b>ne traverse jamais un routeur</b>. Charlie ne l'entendrait pas, personne ne répondrait. Alice demande donc : « Qui a <code>192.168.1.1</code> ? », l'adresse de sa passerelle. Le routeur répond avec la MAC de son interface <code>eth0</code> : <code>02:00:00:00:01:01</code>.</p>
<h3>Étape 3 : le premier saut</h3>
<p>Alice construit sa trame. Regarde bien la fiche de gauche : dans l'<b>en-tête IP</b>, la destination est Charlie (<code>192.168.2.20</code>), parce que c'est à lui que le paquet est destiné au final. Mais dans l'<b>en-tête Ethernet</b>, la MAC de destination est celle du <b>routeur</b>. Alice dit en somme au routeur : « Tiens, ce paquet est pour Charlie, occupe-t'en. » Le TTL vaut 64 (on en parle au chapitre suivant).</p>
<h3>Étape 4 : le routeur fait son travail</h3>
<p>Le routeur reçoit la trame (elle est adressée à sa MAC, il la garde). Il retire l'en-tête Ethernet, qui a fini son travail, et lit l'IP de destination : <code>192.168.2.20</code>. Il consulte sa table de routage (chapitre 5) : ce réseau est directement branché sur son interface <code>eth1</code>. Il diminue le TTL de 1.</p>
<h3>Étape 5 : le routeur fait son propre ARP</h3>
<p>Pour livrer le paquet sur le réseau <code>192.168.2.0</code>, le routeur a besoin de la MAC de Charlie. Il regarde sa propre table ARP ; s'il ne la connaît pas, il envoie, sur <code>eth1</code> seulement, une requête « Qui a <code>192.168.2.20</code> ? ». Charlie répond.</p>
<h3>Étape 6 : le deuxième saut</h3>
<p>Le routeur fabrique une <b>trame toute neuve</b> (fiche de droite) : MAC source = la sienne côté <code>eth1</code>, MAC destination = celle de Charlie. À l'intérieur, le paquet IP est le même : toujours <code>192.168.1.10</code> → <code>192.168.2.20</code>, avec un TTL de 63.</p>
<p>Et pour la réponse de Charlie, c'est symétrique : Charlie voit qu'Alice n'est pas dans son réseau, il envoie sa réponse à <b>sa</b> passerelle (<code>192.168.2.1</code>), qui la fait suivre à Alice.</p>
<div class="keypoint"><b>La règle d'or</b><ul>
<li>Les <b>adresses IP</b> source et destination restent les mêmes <b>de bout en bout</b> : elles désignent l'expéditeur et le destinataire final.</li>
<li>Les <b>adresses MAC</b> changent <b>à chaque saut</b> : elles désignent seulement l'appareil d'avant et l'appareil d'après, sur le câble actuel.</li>
<li>Destination dans ma rue : ARP pour la destination. Destination ailleurs : ARP pour la <b>passerelle</b>.</li></ul></div>
<p>Conséquence pratique : dans la table ARP d'Alice, tu trouveras la MAC du routeur, mais jamais celle de Charlie. Et si la passerelle configurée sur Alice est fausse (une IP où personne ne répond), l'ARP échoue (le ping affiche <code>Reply from 192.168.1.10: Destination host unreachable.</code>) et rien ne sort du réseau, même si tout le reste est parfait.</p>
<div class="tryit"><b>🎯 Exercice</b><p>Alice pingue Bob (même rue), puis Charlie (autre rue), et tu regardes avec <code>arp -a</code> quelles IP elle a apprises. Avant de lancer, essaie de prédire le résultat.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'security', title: 'ARP gratuit, usurpation ARP et bilan', html: () => `
<p>Pour finir ce chapitre, deux sujets qui découlent directement de la façon dont ARP fonctionne : une petite astuce utile, et une faiblesse de sécurité célèbre.</p>
<h3>L'ARP gratuit (gratuitous ARP)</h3>
<p>Un <b>ARP gratuit</b> est un message ARP qu'un appareil envoie <b>sans que personne ne lui ait rien demandé</b>, en broadcast, pour annoncer sa propre association : « <code>192.168.1.20</code>, c'est moi, et ma MAC est … ». Dans ce message, l'IP de l'émetteur et l'IP cible sont la même : la sienne.</p>
<p>À quoi ça sert ?</p>
<ul>
<li><b>Détecter un conflit d'adresse</b> : au démarrage ou quand on change son IP, l'appareil fait une annonce (ou une sonde) pour son adresse. Si quelqu'un d'autre répond, c'est que l'IP est déjà prise. C'est ce qui permet à ton ordinateur d'afficher « conflit d'adresse IP détecté ».</li>
<li><b>Mettre à jour les caches des voisins</b> : si une machine change de carte réseau, ou si un équipement de secours reprend l'IP d'un équipement tombé en panne, une annonce gratuite corrige tout de suite les tables ARP des voisins, sans attendre que leurs entrées expirent.</li>
</ul>
<p class="small">Le simulateur n'envoie pas d'ARP gratuit : c'est une notion à connaître pour la culture réseau.</p>
<h3>La faiblesse d'ARP : il croit tout ce qu'on lui dit</h3>
<p>Relis la leçon sur la requête et la réponse : à aucun moment Alice ne vérifie que la réponse vient vraiment du propriétaire de l'IP. ARP a été conçu au début des années 1980, pour des réseaux où tout le monde se faisait confiance. Il n'y a <b>aucune authentification</b>. Et l'ARP gratuit montre qu'on peut même envoyer des réponses que personne n'a demandées, et qu'elles sont prises en compte.</p>
<p>Un attaquant branché sur le même réseau local peut en profiter : c'est l'<b>usurpation ARP</b> (<i>ARP spoofing</i>, ou empoisonnement de cache ARP).</p>
${diagSpoof({ gw: 'Passerelle', evil: 'Pirate', lie: '« 192.168.1.1, c\'est 02:…:06:66 » ✘', should: 'Chemin normal : Alice → switch → passerelle', relay: 'il relaie (et lit) tout' })}
<ol class="steps">
<li>Le pirate envoie régulièrement à Alice de fausses réponses ARP : « <code>192.168.1.1</code> (la passerelle) est à <b>ma</b> MAC ».</li>
<li>Alice met à jour sa table ARP. À partir de là, toutes les trames qu'elle croit envoyer à la passerelle partent en réalité vers le pirate. Les IP dans les paquets n'ont pas changé, seule la MAC de destination est fausse : rien ne paraît anormal à Alice.</li>
<li>Le pirate fait souvent la même chose à la passerelle (en se faisant passer pour Alice), et relaie le trafic dans les deux sens pour que tout continue de fonctionner. Il est désormais <b>au milieu</b> de la conversation : il peut lire ce qui n'est pas chiffré, le modifier, ou tout bloquer.</li>
</ol>
<p>On appelle ce genre de position une attaque de l'<b>homme du milieu</b> (<i>man-in-the-middle</i>). Note bien la limite : il faut être <b>dans le même réseau local</b> que la victime, puisque ARP ne traverse pas les routeurs. C'est pour ça que les Wi‑Fi publics sont des endroits à risque : n'importe qui peut s'y connecter à côté de toi.</p>
<p>Comment s'en protège-t-on ? On en reparlera au chapitre sur la sécurité, mais voici les grandes idées :</p>
<ul>
<li><b>Chiffrer</b> les communications (HTTPS, VPN) : même au milieu, le pirate ne peut pas lire ni modifier le contenu sans que ça se voie.</li>
<li>Dans les entreprises, des switchs dits « administrables » peuvent <b>vérifier les messages ARP</b> et rejeter ceux qui ne correspondent pas aux adresses attribuées (la fonction s'appelle souvent <i>Dynamic ARP Inspection</i>).</li>
<li>Pour quelques équipements critiques, on peut écrire des <b>entrées ARP statiques</b>, que les réponses reçues ne peuvent pas remplacer. C'est lourd à maintenir, donc réservé à des cas précis.</li>
</ul>
<div class="warn"><b>Attention</b><br>Tester une usurpation ARP sur un réseau qui ne t'appartient pas (celui de ton école, de ton travail, d'un café) est illégal. Ce qu'on vient de voir sert à comprendre et à se défendre.</div>
<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une trame Ethernet a besoin d'une MAC de destination ; <b>ARP</b> trouve la MAC qui correspond à une IP du réseau local.</li>
<li><b>Requête</b> en broadcast (« Qui a … ? »), <b>réponse</b> en unicast (« C'est moi, ma MAC est … »). Chaque message porte IP et MAC de l'émetteur et de la cible.</li>
<li>La <b>table ARP</b> met les réponses en cache pour un temps limité ; <code>arp -a</code> l'affiche, <code>arp -d</code> la vide. D'où un 1er ping plus lent.</li>
<li>Destination dans une autre rue : on fait un ARP pour la <b>passerelle</b>. Les MAC changent à chaque saut, les IP restent.</li>
<li>L'<b>ARP gratuit</b> annonce sa propre adresse ; l'<b>usurpation ARP</b> exploite l'absence de vérification d'ARP.</li></ul></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'Alice (192.168.1.10/24) veut joindre 192.168.1.20 dont elle ne connaît pas la MAC. Quelle est la MAC de destination de sa requête ARP ?', a: ['00:00:00:00:00:00', 'ff:ff:ff:ff:ff:ff', 'La MAC de sa passerelle', 'La MAC de 192.168.1.20'], ok: 1, why: 'La requête est un broadcast : la trame est adressée à ff:ff:ff:ff:ff:ff pour que tout le réseau local la reçoive. Les zéros, eux, sont dans le champ « MAC cible » du message ARP.' },
        { q: 'Comment la réponse ARP est-elle envoyée ?', a: ['En broadcast, pour que tout le monde mette sa table à jour', 'En unicast, directement à celui qui a posé la question', 'Elle passe par le routeur', 'Elle n\'est pas envoyée : le switch répond à la place'], ok: 1, why: 'Celui qui répond connaît la MAC du demandeur (elle était dans la requête), il lui répond donc directement.' },
        { q: 'Alice (192.168.1.10/24, passerelle 192.168.1.1) pingue 8.8.8.8 pour la première fois. Pour quelle IP fait-elle une requête ARP ?', a: ['8.8.8.8', '192.168.1.1', '255.255.255.255', 'Aucune, ARP ne sert qu\'en local'], ok: 1, why: '8.8.8.8 n\'est pas dans son réseau : elle confie la trame à sa passerelle, et c\'est donc la MAC de 192.168.1.1 qu\'elle doit connaître.' },
        { q: 'Un paquet va d\'Alice à Charlie en traversant un routeur. Qu\'est-ce qui change entre le premier et le deuxième saut ?', a: ['Les IP source et destination', 'Les MAC source et destination', 'Tout change', 'Rien ne change'], ok: 1, why: 'Le routeur fabrique une nouvelle trame avec ses propres MAC. Les IP, elles, désignent toujours l\'expéditeur et le destinataire final (seul le TTL diminue).' },
        { q: 'Pourquoi le premier ping vers une machine est-il souvent plus lent que les suivants ?', a: ['Parce que la machine distante se réveille', 'Parce qu\'il faut d\'abord résoudre la MAC avec ARP', 'Parce que le TTL est plus grand', 'Parce que le switch est plus lent la première fois'], ok: 1, why: 'Le premier ping attend l\'échange ARP. Ensuite, la MAC est dans le cache et les pings partent immédiatement.' },
      ] },
  ],
  en: [
    {
      id: 'why', title: 'Why do we need ARP?', html: () => `
<p class="lead">In the first two chapters you met two kinds of addresses: the <b>IP address</b> (which says which network a device is on) and the <b>MAC address</b> (the identifier of its network card, the one the switch reads). Time to ask the awkward question: why two addresses, and how do you get from one to the other?</p>
<p>Let's go back to Alice (<code>192.168.1.10</code>), who wants to ping Bob (<code>192.168.1.20</code>). She knows Bob's IP: you typed it into the <code>ping</code> command, or DNS found it for her (we'll see that in chapter 6). So she builds an <b>IP packet</b>: source IP <code>192.168.1.10</code>, destination IP <code>192.168.1.20</code>. So far, so good.</p>
<p>But an IP packet cannot go out on the cable on its own. It has to be slipped into an <b>Ethernet frame</b>, and a frame needs a <b>destination MAC</b>. It's the only thing the switch looks at to decide which port to send the frame out of, and it's what Bob's network card looks at to know whether the frame is for it. But Alice doesn't know Bob's MAC. There's a hole in her frame.</p>
${diagWhy({ eth: 'Ethernet header (layer 2)', dstMac: 'Destination MAC', srcMac: 'Source MAC', ip: 'IP header (layer 3)', srcIp: 'Source IP', dstIp: 'Destination IP', data: 'data', note: 'Alice knows Bob\'s IP but not his MAC: that is the hole ARP fills.' })}
<p>Filling that hole is exactly the job of <b>ARP</b> (<i>Address Resolution Protocol</i>): given an IP address on the local network, find the matching MAC address. We say ARP links <b>layer 3</b> (IP, the network) and <b>layer 2</b> (Ethernet, the link). You'll see these layer numbers in detail in chapter 10; for now, just remember that layer 3 decides <i>who</i> we're going to, and layer 2 takes care of delivering the frame <i>on the cable next door</i>.</p>
<h3>But why not keep just one address?</h3>
<p>That's a very good question, and it has two answers.</p>
<ul>
<li><b>The MAC alone is not enough.</b> A MAC is set by the card's manufacturer, with no link to where the device is plugged in. Two neighbouring computers can have completely unrelated MACs. So you can't write a rule like “every address starting with… is over there”. An Internet router would have to know billions of devices one by one. The IP, on the other hand, is <b>organised</b>: the network part says which street you're on, and that is what makes routing possible.</li>
<li><b>The IP alone is not enough either.</b> Ethernet was born independently of IP, and it can carry other protocols. The switch understands nothing about IPs: it only reads MACs. Above all, each layer does its job without depending on the other. If tomorrow you replace your cable with Wi‑Fi, IP doesn't change by a single byte.</li>
</ul>
<p>So the networking world chose to keep both, and to add a small translation protocol between them. That's ARP.</p>
<h3>Two important details</h3>
<p>First, ARP works <b>only on the local network</b>, that is, between devices connected through switches, with no router in between. In the 4th lesson we'll see what that means when Bob is on another street (spoiler: Alice won't ask for Bob's MAC).</p>
<p>Second, ARP is not carried inside an IP packet: an ARP message is placed <b>directly in an Ethernet frame</b>. That makes sense, since we use it precisely before we can send IP packets. A field in the Ethernet header (the “type”, which is <code>0x0806</code> for ARP and <code>0x0800</code> for IPv4) tells the receiver what the frame contains.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>To send an IP packet over Ethernet, you need the <b>MAC</b> of the next device.</li>
<li><b>ARP</b> finds the MAC that matches an IP, on the local network only.</li>
<li>The IP is used to <b>find the path</b> (it's organised into networks), the MAC is used to <b>deliver on the cable</b>.</li>
<li>An ARP message travels directly in an Ethernet frame, with no IP header.</li></ul></div>` },
    {
      id: 'arp', title: 'The ARP request and reply', html: () => `
<p>Alice doesn't know Bob's MAC. She doesn't even know where he's plugged in. So she does the simplest thing possible: she <b>asks everyone</b>.</p>
${diagArp({ ask: '📢 Who has 192.168.1.20? (to all)', reply: '“That\'s me: 02:00:00:00:00:0b”', ignore: 'Charlie: “not my IP”, ignores the request' })}
<ol class="steps">
<li>Alice sends an <b>ARP request</b> as a <b>broadcast</b>: the frame's destination MAC is <code>ff:ff:ff:ff:ff:ff</code>, the address that means “everyone”. As you saw in chapter 2, the switch sends a broadcast frame out of <b>all its ports</b> (except the one it came from). Bob and Charlie both receive it.</li>
<li>Each of them reads the question: “Who has <code>192.168.1.20</code>?”. Charlie compares it with his own IP, it's not him: he ignores the request. Bob recognises himself.</li>
<li>Bob sends an <b>ARP reply</b> as <b>unicast</b>, that is, directly to Alice, with his MAC inside. Along the way the switch has learned which port Alice is on, so it only forwards the reply out of that port.</li>
<li>Alice stores the information in her <b>ARP table</b> (next lesson), fills the hole in her frame, and finally sends her ping.</li></ol>
<h3>Why broadcast on the way there and unicast on the way back?</h3>
<p>On the way there, Alice has no choice: she doesn't know the MAC of the one she's looking for, so she can't write to him directly. On the way back, Bob does know Alice's MAC: she wrote it in her request. He has no reason to disturb the whole network, he only answers her. It's more discreet and saves work for every other device.</p>
<h3>What's inside the messages</h3>
<p>An ARP message is small (28 bytes for IPv4), and it always carries the same four pieces of information: the IP and MAC of the <b>sender</b> (the one sending the message), and the IP and MAC of the <b>target</b> (the one concerned). Plus an operation code: <code>1</code> for a request, <code>2</code> for a reply.</p>
${diagFields({ req: 'Request (Alice → everyone)', rep: 'Reply (Bob → Alice)', ethDst: 'Destination MAC', ethSrc: 'Source MAC', op: 'Operation', op1: '1 (request)', op2: '2 (reply)', sMac: 'Sender MAC', sIp: 'Sender IP', tMac: 'Target MAC', tIp: 'Target IP' })}
<p>Take the time to read both cards field by field, that's where it all happens:</p>
<ul>
<li>In the <b>request</b>, the target MAC is filled with zeros: that's precisely the information Alice is looking for. She only knows the target IP.</li>
<li>In the <b>reply</b>, the roles are swapped: Bob becomes the sender, and the “Sender MAC” field holds the long-awaited answer, <code>02:00:00:00:00:0b</code>.</li>
<li>The Ethernet header and the ARP message partly repeat the same MACs. That's not a mistake: the Ethernet header is used by the switch to carry the frame, the ARP message is used by the machines to learn the IP ↔ MAC pairing.</li>
</ul>
<p>A small efficiency bonus: when Bob receives the request, he sees it comes from <code>192.168.1.10</code> with MAC <code>02:00:00:00:00:0a</code>. He writes that pairing into his own table. Smart move, because in a second he'll have to answer Alice's ping: he won't need his own ARP request. Charlie, who isn't concerned, adds nothing.</p>
<h3>What if nobody answers?</h3>
<p>If the requested IP doesn't exist on the network (machine off, typo, unplugged cable), no reply arrives. Alice retries a little, then gives up: the packet is never sent. In the simulator, just like on a Windows PC, Alice's ping then shows <code>Reply from 192.168.1.10: Destination host unreachable.</code> Surprise: the IP that “replies” is Alice's own! It's her own system reporting that it couldn't find the MAC. And beware of the statistics at the end of the ping: Windows counts these lines as received replies (<code>Received = 4, Lost = 0 (0% loss)</code>), even though Bob never answered. It's a precious clue when troubleshooting: the problem isn't a route or a firewall, it's that nobody on your street has that address.</p>
<div class="tryit"><b>🔎 Watch it in the simulator</b><p>ARP messages are the small <b style="color:#ca8a04">yellow</b> envelopes. Open a PC's <b>Exchanges</b> tab: the request shows up as “ARP: Who has 192.168.1.20? Tell 192.168.1.10” and the reply as “ARP: 192.168.1.20 is at …”. Click a line to see the fields in detail.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li>ARP request: <b>broadcast</b> (<code>ff:ff:ff:ff:ff:ff</code>), the whole local network receives it.</li>
<li>ARP reply: <b>unicast</b>, only to the one who asked.</li>
<li>Each message carries the sender's IP + MAC and the target's IP + MAC; in the request, the target MAC is unknown (zeros).</li>
<li>No reply = nobody on the local network has that IP.</li></ul></div>` },
    {
      id: 'table', title: 'The ARP table: a cache', html: () => `
<p>Imagine Alice sends 4 pings to Bob. If she had to redo an ARP request before each one, she'd send 4 broadcasts disturbing the whole network, to get the same answer 4 times. That would be absurd. So every device keeps the answers it gets in an <b>ARP table</b>, also called the <b>ARP cache</b>.</p>
${diagTable({ table: 'Alice\'s ARP table', ip: 'IP', type: 'Type', dyn: 'dynamic', first: '1st ping to Bob', arpReq: 'request', arpRep: 'reply', next: 'Following pings', direct: 'MAC already cached', cache: 'The 1st ping has to wait for the ARP exchange;', cache2: 'the next ones find the MAC in the table and leave right away.' })}
<h3>How Alice uses her table</h3>
<p>Before sending a frame, Alice looks in her table: “Do I already know the MAC of <code>192.168.1.20</code>?”. If so, she uses it straight away. Only if not does she send an ARP request, holding her packet while she waits for the answer.</p>
<h3>Why the first ping is slower</h3>
<p>This follows directly. For the very first ping to a machine, Alice must first do the ARP round trip (request then reply), and only then send the echo. The time shown for that first ping therefore includes the ARP wait. For the following ones, the MAC is cached: the echo leaves immediately. On a real local network the difference is a fraction of a millisecond, but you can see it. On some systems the first ping is even lost outright while ARP completes. If you see that, it's not a fault.</p>
<h3>An entry doesn't last forever</h3>
<p>On a real system, each entry has a limited <b>lifetime</b>: from a few tens of seconds (Windows, Linux) to around twenty minutes (macOS) depending on the operating system, and often several hours on routers. After that, if the entry hasn't been confirmed, it disappears (or, on some systems, gets re-checked), and the next communication will do a new ARP request.</p>
<p>Why forget something that worked? Because networks change. If Bob replaces his network card, or if the address <code>192.168.1.20</code> is given to another device tomorrow, the old IP ↔ MAC pairing becomes wrong. With an eternal cache, Alice would keep sending her frames to a MAC that no longer exists, without understanding why nothing gets through. The limited lifetime is a compromise: long enough to avoid needless broadcasts, short enough to fix itself.</p>
<h3>The commands: arp -a and arp -d</h3>
<p>In the simulator's terminal, which mimics the Windows command prompt (so you'll see the same display on a Windows PC):</p>
<ul>
<li><code>arp -a</code> shows the ARP table. Entries are grouped under an <code>Interface:</code> line giving the IP of the network card concerned (a router shows one block per interface). For each entry: the IP address (<code>Internet Address</code> column), the MAC address (<code>Physical Address</code> column, written with dashes as on Windows) and the type (<code>dynamic</code>: learned through ARP). If the table is empty, you get <code>No ARP Entries Found.</code></li>
<li><code>arp -d</code> clears the table. As on Windows, it prints nothing when it succeeds: check with <code>arp -a</code>. It's very handy for watching an ARP exchange from the start again: clear the table, ping again, and watch the yellow envelopes go by.</li>
</ul>
<p>Here's what the output can look like in the simulator after pinging Bob and then the gateway:</p>
${ARP_OUT()}
<p class="small">The exact MACs change from one topology to another: the simulator assigns one to each interface.</p>
<div class="warn"><b>Classic trap</b><br>An ARP table <b>only contains devices on the local network</b>. You'll never see the IP of a website or of a machine behind a router in it. If you look for google.com's IP in your <code>arp -a</code>, you won't find it, and that's normal: the next lesson explains why.</div>
<div class="reallife"><b>🏡 At home</b><br>Open a command prompt on your computer and type <code>arp -a</code>. You'll almost always see your home router's address (often <code>192.168.1.1</code> or <code>192.168.1.254</code>), since all your Internet traffic goes through it, and maybe those of other devices in the house (printer, phone…). Windows also adds a few special multicast and broadcast addresses: ignore them for now.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The <b>ARP table</b> is a cache of IP ↔ MAC pairings already learned.</li>
<li>The <b>1st ping</b> is slower (or even lost) because it waits for the ARP exchange; the next ones use the cache.</li>
<li>Entries <b>expire</b> after a while, to keep up with changes in the network.</li>
<li><code>arp -a</code> shows the table, <code>arp -d</code> clears it.</li></ul></div>` },
    {
      id: 'gateway', title: 'ARP to the gateway: a complete journey', html: () => `
<p>So far, Bob was on the same street as Alice. But what happens when Alice wants to reach Charlie, <code>192.168.2.20</code>, who is <b>on another network</b>, behind a router? This is the point of the chapter that surprises the most people, so we'll follow it step by step, looking at what the headers contain at each stage.</p>
<p>The setting: Alice (<code>192.168.1.10</code>, mask <code>255.255.255.0</code>, gateway <code>192.168.1.1</code>) is on the <code>192.168.1.0/24</code> network. Charlie (<code>192.168.2.20</code>) is on <code>192.168.2.0/24</code>. Between them, a router with two interfaces: <code>eth0</code> = <code>192.168.1.1</code> on Alice's side, <code>eth1</code> = <code>192.168.2.1</code> on Charlie's side.</p>
${diagJourney({ router: 'Router', hop1: 'Hop 1: Alice → router', hop2: 'Hop 2: router → Charlie', dstMac: 'Destination MAC', srcMac: 'Source MAC', srcIp: 'Source IP', dstIp: 'Destination IP', note: 'The MACs (orange) change at every hop; the IPs (blue) stay the same end to end.' })}
<h3>Step 1: Alice asks herself the right question</h3>
<p>First of all, Alice compares the destination IP with her own network, using her mask (exactly the calculation from chapter 1). <code>192.168.2.20</code> with the mask <code>255.255.255.0</code> gives the network <code>192.168.2.0</code>. Hers is <code>192.168.1.0</code>. It's <b>not</b> the same street.</p>
<h3>Step 2: Alice does an ARP… for the gateway</h3>
<p>Here's the key point. Alice does <b>not</b> ask “Who has <code>192.168.2.20</code>?”. Why? Because her request would be a broadcast, and a broadcast <b>never crosses a router</b>. Charlie wouldn't hear it, nobody would answer. So Alice asks: “Who has <code>192.168.1.1</code>?”, her gateway's address. The router answers with the MAC of its <code>eth0</code> interface: <code>02:00:00:00:01:01</code>.</p>
<h3>Step 3: the first hop</h3>
<p>Alice builds her frame. Look closely at the left card: in the <b>IP header</b>, the destination is Charlie (<code>192.168.2.20</code>), because he's the one the packet is ultimately for. But in the <b>Ethernet header</b>, the destination MAC is the <b>router's</b>. In effect Alice tells the router: “Here, this packet is for Charlie, take care of it.” The TTL is 64 (more on that in the next chapter).</p>
<h3>Step 4: the router does its job</h3>
<p>The router receives the frame (it's addressed to its MAC, so it keeps it). It strips the Ethernet header, which has done its job, and reads the destination IP: <code>192.168.2.20</code>. It looks up its routing table (chapter 5): that network is directly connected to its <code>eth1</code> interface. It decreases the TTL by 1.</p>
<h3>Step 5: the router does its own ARP</h3>
<p>To deliver the packet on the <code>192.168.2.0</code> network, the router needs Charlie's MAC. It checks its own ARP table; if it doesn't know it, it sends, on <code>eth1</code> only, a “Who has <code>192.168.2.20</code>?” request. Charlie answers.</p>
<h3>Step 6: the second hop</h3>
<p>The router builds a <b>brand-new frame</b> (right card): source MAC = its own on the <code>eth1</code> side, destination MAC = Charlie's. Inside, the IP packet is the same: still <code>192.168.1.10</code> → <code>192.168.2.20</code>, with a TTL of 63.</p>
<p>Charlie's reply works symmetrically: Charlie sees that Alice isn't on his network, so he sends his reply to <b>his</b> gateway (<code>192.168.2.1</code>), which forwards it to Alice.</p>
<div class="keypoint"><b>The golden rule</b><ul>
<li>The source and destination <b>IP addresses</b> stay the same <b>end to end</b>: they identify the original sender and the final recipient.</li>
<li>The <b>MAC addresses</b> change <b>at every hop</b>: they only identify the device before and the device after, on the current cable.</li>
<li>Destination on my street: ARP for the destination. Destination elsewhere: ARP for the <b>gateway</b>.</li></ul></div>
<p>Practical consequence: in Alice's ARP table you'll find the router's MAC, but never Charlie's. And if the gateway configured on Alice is wrong (an IP where nobody answers), ARP fails (the ping shows <code>Reply from 192.168.1.10: Destination host unreachable.</code>) and nothing leaves the network, even if everything else is perfect.</p>
<div class="tryit"><b>🎯 Exercise</b><p>Alice pings Bob (same street), then Charlie (another street), and you check with <code>arp -a</code> which IPs she has learned. Before running it, try to predict the result.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'security', title: 'Gratuitous ARP, ARP spoofing and wrap-up', html: () => `
<p>To finish this chapter, two topics that follow directly from the way ARP works: a handy trick, and a famous security weakness.</p>
<h3>Gratuitous ARP</h3>
<p>A <b>gratuitous ARP</b> is an ARP message a device sends <b>without anyone asking</b>, as a broadcast, to announce its own pairing: “<code>192.168.1.20</code> is me, and my MAC is …”. In that message, the sender IP and the target IP are the same: its own.</p>
<p>What is it for?</p>
<ul>
<li><b>Detecting an address conflict</b>: at startup or when its IP changes, the device announces (or probes for) its address. If someone else answers, the IP is already taken. That's what lets your computer display “IP address conflict detected”.</li>
<li><b>Updating the neighbours' caches</b>: if a machine changes network card, or if a backup device takes over the IP of a failed one, a gratuitous announcement corrects the neighbours' ARP tables immediately, without waiting for their entries to expire.</li>
</ul>
<p class="small">The simulator doesn't send gratuitous ARP: it's a notion to know for your networking culture.</p>
<h3>ARP's weakness: it believes whatever it's told</h3>
<p>Go back over the request and reply lesson: at no point does Alice check that the reply really comes from the owner of the IP. ARP was designed in the early 1980s, for networks where everyone trusted each other. There is <b>no authentication</b>. And gratuitous ARP shows that you can even send replies nobody asked for, and they get accepted.</p>
<p>An attacker plugged into the same local network can take advantage of this: that's <b>ARP spoofing</b> (or ARP cache poisoning).</p>
${diagSpoof({ gw: 'Gateway', evil: 'Attacker', lie: '“192.168.1.1 is 02:…:06:66” ✘', should: 'Normal path: Alice → switch → gateway', relay: 'relays (and reads) it all' })}
<ol class="steps">
<li>The attacker regularly sends Alice fake ARP replies: “<code>192.168.1.1</code> (the gateway) is at <b>my</b> MAC”.</li>
<li>Alice updates her ARP table. From then on, all the frames she thinks she's sending to the gateway actually go to the attacker. The IPs in the packets haven't changed, only the destination MAC is wrong: nothing looks unusual to Alice.</li>
<li>The attacker often does the same to the gateway (posing as Alice), and relays traffic both ways so that everything keeps working. They are now <b>in the middle</b> of the conversation: they can read anything unencrypted, change it, or block it all.</li>
</ol>
<p>This kind of position is called a <b>man-in-the-middle</b> attack. Note the limit: you have to be <b>on the same local network</b> as the victim, since ARP doesn't cross routers. That's why public Wi‑Fi is a risky place: anyone can connect right next to you.</p>
<p>How do you protect yourself? We'll come back to it in the security chapter, but here are the main ideas:</p>
<ul>
<li><b>Encrypt</b> communications (HTTPS, VPN): even in the middle, the attacker can't read or change the content without it showing.</li>
<li>In companies, so-called “managed” switches can <b>check ARP messages</b> and reject those that don't match the assigned addresses (the feature is often called <i>Dynamic ARP Inspection</i>).</li>
<li>For a few critical devices, you can write <b>static ARP entries</b>, which received replies can't replace. It's heavy to maintain, so it's kept for specific cases.</li>
</ul>
<div class="warn"><b>Careful</b><br>Trying ARP spoofing on a network that isn't yours (your school's, your workplace's, a café's) is illegal. What we've just seen is for understanding and defending.</div>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>An Ethernet frame needs a destination MAC; <b>ARP</b> finds the MAC that matches an IP on the local network.</li>
<li><b>Request</b> as broadcast (“Who has …?”), <b>reply</b> as unicast (“That's me, my MAC is …”). Each message carries the sender's and target's IP and MAC.</li>
<li>The <b>ARP table</b> caches the answers for a limited time; <code>arp -a</code> shows it, <code>arp -d</code> clears it. Hence a slower 1st ping.</li>
<li>Destination on another street: ARP for the <b>gateway</b>. MACs change at every hop, IPs stay.</li>
<li><b>Gratuitous ARP</b> announces your own address; <b>ARP spoofing</b> exploits ARP's lack of verification.</li></ul></div>
<div data-quiz></div>`,
      quiz: [
        { q: 'Alice (192.168.1.10/24) wants to reach 192.168.1.20 whose MAC she doesn\'t know. What is the destination MAC of her ARP request?', a: ['00:00:00:00:00:00', 'ff:ff:ff:ff:ff:ff', 'Her gateway\'s MAC', 'The MAC of 192.168.1.20'], ok: 1, why: 'The request is a broadcast: the frame is addressed to ff:ff:ff:ff:ff:ff so the whole local network receives it. The zeros are in the ARP message\'s “target MAC” field.' },
        { q: 'How is the ARP reply sent?', a: ['As a broadcast, so everyone updates their table', 'As unicast, directly to whoever asked', 'Through the router', 'It isn\'t: the switch answers instead'], ok: 1, why: 'The responder knows the requester\'s MAC (it was in the request), so it answers directly.' },
        { q: 'Alice (192.168.1.10/24, gateway 192.168.1.1) pings 8.8.8.8 for the first time. Which IP does she send an ARP request for?', a: ['8.8.8.8', '192.168.1.1', '255.255.255.255', 'None, ARP is only for local traffic'], ok: 1, why: '8.8.8.8 is not on her network: she hands the frame to her gateway, so it\'s the MAC of 192.168.1.1 she needs.' },
        { q: 'A packet goes from Alice to Charlie through a router. What changes between the first and second hop?', a: ['The source and destination IPs', 'The source and destination MACs', 'Everything changes', 'Nothing changes'], ok: 1, why: 'The router builds a new frame with its own MACs. The IPs still identify the original sender and final recipient (only the TTL goes down).' },
        { q: 'Why is the first ping to a machine often slower than the next ones?', a: ['Because the remote machine wakes up', 'Because the MAC must first be resolved with ARP', 'Because the TTL is larger', 'Because the switch is slower the first time'], ok: 1, why: 'The first ping waits for the ARP exchange. Afterwards the MAC is cached and pings leave immediately.' },
      ] },
  ],
};

export default {
  id: 'arp', icon: '🙋',
  title: { fr: 'ARP : de l\'IP à la MAC', en: 'ARP: from IP to MAC' },
  summary: { fr: 'Pourquoi il faut deux adresses, comment ARP trouve la MAC qui correspond à une IP, la table ARP, le voyage vers la passerelle saut par saut, et la faiblesse d\'ARP face à l\'usurpation.', en: 'Why two addresses are needed, how ARP finds the MAC matching an IP, the ARP table, the hop-by-hop journey through the gateway, and ARP\'s weakness against spoofing.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : quelle MAC Alice connaît-elle ?', en: 'Exercise: which MAC does Alice know?' },
      text: { fr: 'Passe en Simulation. Dans le terminal d\'Alice, fais « ping 192.168.1.20 » (Bob, même rue) puis « ping 192.168.2.20 » (Charlie, autre rue). Tape ensuite « arp -a ». Quelles IP apparaissent ? Pourquoi celle de Charlie n\'y est pas ?', en: 'Go to Simulation. In Alice\'s terminal, run “ping 192.168.1.20” (Bob, same street) then “ping 192.168.2.20” (Charlie, another street). Then type “arp -a”. Which IPs appear? Why is Charlie\'s not there?' },
      build: (topo, t) => {
        const sw1 = topo.addNode('switch', 300, 280); sw1.name = 'Switch1';
        const r = topo.addNode('router', 560, 280); r.name = t('ex.router');
        const sw2 = topo.addNode('switch', 820, 280); sw2.name = 'Switch2';
        const a = topo.addNode('pc', 150, 140); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10'; a.gateway = '192.168.1.1';
        const b = topo.addNode('pc', 150, 430); b.name = 'Bob'; b.ifaces[0].ip = '192.168.1.20'; b.gateway = '192.168.1.1';
        const c = topo.addNode('pc', 970, 140); c.name = 'Charlie'; c.ifaces[0].ip = '192.168.2.20'; c.gateway = '192.168.2.1';
        topo.connect(a, sw1); topo.connect(b, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(c, sw2);
        r.ifaces[0].ip = '192.168.1.1'; r.ifaces[1].ip = '192.168.2.1';
      },
    },
  },
};
