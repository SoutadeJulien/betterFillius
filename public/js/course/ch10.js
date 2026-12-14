// Chapitre 10 — Le modèle en couches : la vue d'ensemble
import { svg, txt, box, arrow, C } from './kit.js';
import { buildExample } from '../example.js';

// Deux piles de couches qui « dialoguent » à l'horizontale, alors que les données descendent, traversent et remontent
const diagPeers = L => {
  const rows = [[L.app, '#059669'], [L.tr, C.green], [L.net, C.blue], [L.link, C.muted]];
  const st = (x) => rows.map(([n, col], i) => { const y = 50 + i * 48; return `${box(x, y, 170, 38, col + '1f', col, 8)}${txt(x + 85, y + 24, n, { weight: 700, size: 12.5, fill: col })}`; }).join('');
  return svg(680, 320, `
  ${txt(115, 34, 'Alice', { weight: 700 })}${txt(565, 34, L.server, { weight: 700 })}
  ${st(30)}${st(480)}
  ${rows.map(([, col], i) => { const y = 69 + i * 48; return `${arrow(206, y, 474, y, i === 0 ? 'green' : i === 1 ? 'green' : i === 2 ? 'blue' : 'muted', { w: 1.5 })}${txt(340, y - 6, L.peer[i], { size: 11, fill: C.slate })}`; }).join('')}
  <path d="M20 60 L20 268 L660 268 L660 60" fill="none" stroke="${C.orange}" stroke-width="3" marker-end="url(#arr-orange)"/>
  ${txt(340, 260, L.real, { size: 11.5, weight: 700, fill: C.orange })}
  ${txt(340, 300, L.foot, { size: 11.5, fill: C.slate, italic: true })}
`);
};

const diagOsi = L => {
  const cols = ['#059669', C.teal, C.purple, C.green, C.blue, C.muted, C.slate];
  return svg(680, 374, `${txt(40, 22, L.h1, { size: 11, weight: 700, fill: C.muted })}${txt(66, 22, L.h2, { anchor: 'start', size: 11, weight: 700, fill: C.muted })}${txt(450, 22, L.h3, { anchor: 'start', size: 11, weight: 700, fill: C.muted })}
  ${L.rows.map(([name, role, ex], i) => { const y = 32 + i * 46, col = cols[i]; return `${box(16, y, 648, 40, col + '14', col, 9)}
    <circle cx="40" cy="${y + 20}" r="14" fill="${col}"/>${txt(40, y + 25, 7 - i, { weight: 800, fill: '#fff', size: 13 })}
    ${txt(66, y + 17, name, { anchor: 'start', weight: 700, size: 12.5, fill: col })}${txt(66, y + 33, role, { anchor: 'start', size: 11, fill: C.slate })}
    ${txt(450, y + 25, ex, { anchor: 'start', size: 11, mono: true, fill: C.slate })}`; }).join('')}
  ${txt(340, 366, L.foot, { size: 11, fill: C.muted, italic: true })}`);
};

const diagMap = L => {
  const osiCols = ['#059669', C.teal, C.purple, C.green, C.blue, C.muted, C.slate];
  const osi = L.osi.map((n, i) => { const y = 40 + i * 42; return `${box(30, y, 230, 36, osiCols[i] + '1a', osiCols[i], 8)}${txt(48, y + 23, `${7 - i}. ${n}`, { anchor: 'start', weight: 700, size: 12, fill: osiCols[i] })}`; }).join('');
  const blocks = [[0, 3, '#059669', L.tcp[0], 'HTTP · DNS · DHCP'], [3, 1, C.green, L.tcp[1], 'TCP · UDP'], [4, 1, C.blue, L.tcp[2], 'IP · ICMP'], [5, 2, C.slate, L.tcp[3], 'Ethernet · Wi‑Fi · ARP']];
  const tcp = blocks.map(([s, n, col, name, p]) => { const y = 40 + s * 42, h = n * 42 - 6; return `${box(420, y, 230, h, col + '1a', col, 8)}${txt(535, y + h / 2 - 2, name, { weight: 700, size: 12.5, fill: col })}${txt(535, y + h / 2 + 15, p, { size: 10.5, mono: true, fill: C.slate })}
    <path d="M262 ${y + 2} L418 ${y + 2} M262 ${y + h - 2} L418 ${y + h - 2}" stroke="${col}" stroke-width="1" stroke-dasharray="3 4" fill="none"/>`; }).join('');
  return svg(680, 345, `${txt(145, 24, L.h1, { weight: 700, size: 12.5 })}${txt(535, 24, L.h2, { weight: 700, size: 12.5 })}${osi}${tcp}`);
};

const diagBuild = L => {
  const rows = [
    [L.pdu[0], [], 7],
    [L.pdu[1], [['TCP', C.green]], 4],
    [L.pdu[2], [['IP', C.blue], ['TCP', C.green]], 3],
    [L.pdu[3], [['Eth', C.muted], ['IP', C.blue], ['TCP', C.green]], 2],
  ];
  return svg(680, 262, `
  ${rows.map(([name, hdr, layer], i) => { const y = 24 + i * 44;
    const heads = hdr.map(([h, col], k) => { const x = 380 - (hdr.length - k) * 66; return `${box(x, y, 64, 30, col + '33', col, 5)}${txt(x + 32, y + 20, h, { size: 11.5, weight: 700, fill: col })}`; }).join('');
    const fcs = layer === 2 ? `${box(532, y, 48, 30, C.muted + '33', C.muted, 5)}${txt(556, y + 20, 'FCS', { size: 11, weight: 700, fill: C.muted })}` : '';
    return `${txt(20, y + 20, name, { anchor: 'start', weight: 700, size: 12.5 })}${heads}${box(382, y, 148, 30, '#fef9c3', '#facc15', 5)}${txt(456, y + 20, L.data, { size: 11.5, weight: 700, fill: '#a16207' })}${fcs}
      ${txt(600, y + 20, L.layer + ' ' + layer, { anchor: 'start', size: 11, fill: C.muted })}`; }).join('')}
  ${txt(20, 220, L.pdu[4], { anchor: 'start', weight: 700, size: 12.5 })}${txt(375, 220, '10101010 10101010 10101010 1010…', { mono: true, size: 12, fill: C.slate })}${txt(600, 220, L.layer + ' 1', { anchor: 'start', size: 11, fill: C.muted })}
  ${arrow(150, 40, 150, 210, 'orange', { w: 2 })}${txt(340, 252, L.foot, { size: 11.5, fill: C.slate, italic: true })}
`);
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

// Le trajet d'un paquet : il monte dans chaque appareil seulement jusqu'à la couche dont celui-ci a besoin
const diagPath = L => {
  const layers = [['7', L.l[0], '#059669'], ['4', L.l[1], C.green], ['3', L.l[2], C.blue], ['2', L.l[3], C.muted], ['1', L.l[4], C.slate]];
  const devs = [[70, L.d[0], 5], [250, L.d[1], 2], [430, L.d[2], 3], [610, L.d[3], 5]];
  const col = (cx, top) => layers.slice(5 - top).map(([n, name, c], k) => { const i = 5 - top + k, y = 46 + i * 34; return `${box(cx - 55, y, 110, 30, c + '1f', c, 6)}${txt(cx, y + 20, `${n} ${name}`, { size: 11, weight: 700, fill: c })}`; }).join('');
  const top = k => 46 + (5 - k) * 34 - 7, B = 46 + 5 * 34 + 8;
  const d = `M132 ${top(5) + 12} L132 ${B} L188 ${B} L188 ${top(2)} L312 ${top(2)} L312 ${B} L368 ${B} L368 ${top(3)} L492 ${top(3)} L492 ${B} L548 ${B} L548 ${top(5) + 12}`;
  return svg(680, 262, `${devs.map(([x, n]) => txt(x, 32, n, { weight: 700 })).join('')}
  ${devs.map(([x, , top]) => col(x, top)).join('')}
  <path d="${d}" fill="none" stroke="${C.orange}" stroke-width="3" stroke-linejoin="round" opacity="0.75" marker-end="url(#arr-orange)"/>
  ${txt(340, 248, L.foot, { size: 11.5, fill: C.slate, italic: true })}`);
};

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'Pourquoi un modèle en couches ?', html: () => `
<p class="lead">Prends un peu de recul. Depuis le début du cours, tu as croisé une bonne dizaine de protocoles : Ethernet, ARP, IP, ICMP, UDP, TCP, DNS, DHCP, HTTP… Ça peut ressembler à un sacré fouillis. Ce chapitre est là pour ranger tout ça dans une seule image.</p>
<p>Commençons par un mot qu'on utilise depuis le début sans l'avoir défini : un <b>protocole</b>, c'est un ensemble de règles sur lesquelles deux machines sont d'accord pour se comprendre. Le format des messages, l'ordre dans lequel on les échange, ce qu'on fait en cas d'erreur. HTTP est un protocole, TCP aussi, Ethernet aussi.</p>
<h3>Le problème</h3>
<p>Imagine qu'on ait écrit un seul énorme protocole qui fasse tout : afficher la page, découper les données, choisir le chemin, envoyer les signaux électriques sur le câble. Le jour où tu passes du câble au Wi‑Fi, il faudrait réécrire ton navigateur ! Et chaque fabricant de carte réseau devrait connaître le fonctionnement de chaque logiciel. Personne ne pourrait suivre.</p>
<p>La solution adoptée par les ingénieurs : découper le problème en <b>couches</b> empilées. Chaque couche a <b>un seul rôle</b>, elle rend un <b>service</b> à la couche du dessus, et elle utilise le service de la couche du dessous, sans s'occuper de la façon dont il est rendu.</p>
${diagPeers({ server: 'Serveur-Web', app: 'Application', tr: 'Transport', net: 'Réseau', link: 'Liaison + physique', peer: ['dialogue HTTP', 'dialogue TCP (ports)', 'dialogue IP (adresses)', 'trames sur chaque tronçon'], real: 'chemin réel des données : descendre, traverser, remonter', foot: 'Chaque couche « parle » à sa jumelle d\'en face, mais passe en réalité par toutes celles du dessous.' })}
<p>Regarde bien ce schéma, il contient toute l'idée. Le HTTP d'Alice a l'impression de discuter directement avec le HTTP du serveur (flèches pointillées) : il envoie « GET / » et reçoit « 200 OK ». En réalité, le message descend toutes les couches côté Alice, voyage sur le câble, puis remonte toutes les couches côté serveur (flèche orange). Chaque couche dialogue <b>logiquement</b> avec sa jumelle, mais <b>physiquement</b> elle passe par celles du dessous.</p>
<h3>Ce que ça apporte</h3>
<ul>
<li><b>L'indépendance</b> : on peut changer une couche sans toucher aux autres. Passer du câble au Wi‑Fi ne change rien pour ton navigateur. Passer de HTTP à un jeu en ligne ne change rien pour Ethernet.</li>
<li><b>La normalisation</b> : chaque couche a des règles publiques. Une carte réseau d'un fabricant, un switch d'un autre, un système d'exploitation d'un troisième : tout fonctionne ensemble, parce que chacun respecte les mêmes normes. C'est ce qu'on appelle l'<b>interopérabilité</b>.</li>
<li><b>La simplicité</b> : chaque équipe (ou chaque programme) n'a à maîtriser que sa couche. Un développeur web n'a pas besoin de savoir comment la fibre transporte la lumière.</li>
<li><b>Le dépannage</b> : face à une panne, on peut raisonner couche par couche. Le câble est-il branché ? Le lien est-il actif ? L'IP est-elle bonne ? Le port répond-il ? L'application fonctionne-t-elle ? C'est exactement la méthode que tu verras au chapitre « La méthode de dépannage ».</li>
<li><b>Un vocabulaire commun</b> : quand un technicien dit « c'est un problème de couche 2 », tout le monde comprend qu'il parle de MAC, de switch ou de trames.</li>
</ul>
<div class="analogy"><b>✉️ Le courrier</b><br>Quand tu écris une lettre, tu ne te soucies pas de savoir si elle voyagera en camion, en train ou en avion. Le facteur, lui, ne lit pas ta lettre : il regarde seulement l'adresse sur l'enveloppe. Et le pilote de l'avion ne connaît même pas les adresses, il transporte des sacs. Chacun fait sa part, et ça marche parce que les règles de chaque étape sont fixées.</div>
<p>Il existe deux grands modèles en couches, que tu dois connaître tous les deux : le <b>modèle OSI</b>, en 7 couches, qui sert de référence pour en parler, et le <b>modèle TCP/IP</b>, en 4 couches, qui décrit Internet tel qu'il fonctionne vraiment. On les voit dans les deux leçons suivantes.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un protocole = des règles communes pour communiquer.</li>
<li>Chaque couche rend un service à celle du dessus et utilise celle du dessous.</li>
<li>Les couches jumelles dialoguent logiquement, mais les données descendent, voyagent, puis remontent.</li>
<li>Intérêts : indépendance, normalisation (interopérabilité), dépannage méthodique.</li></ul></div>` },
    {
      id: 'layers', title: 'Le modèle OSI et ses 7 couches', html: () => `
<p>Le modèle <b>OSI</b> (Open Systems Interconnection) a été publié par l'ISO en 1984 (norme ISO 7498), après plusieurs années de travaux. Il découpe la communication en <b>7 couches</b>, numérotées de 1 (en bas, le câble) à 7 (en haut, l'application). Les protocoles OSI eux-mêmes n'ont presque pas été utilisés, mais le modèle est resté <b>la référence</b> : c'est lui qu'on utilise pour enseigner et pour parler des réseaux. Quand on dit « un switch de niveau 2 », c'est de la couche 2 de l'OSI qu'il s'agit.</p>
${diagOsi({ h1: 'n°', h2: 'Couche et rôle', h3: 'Exemples', rows: [
  ['Application', 'les services réseau utilisés par les logiciels', 'HTTP, DNS, DHCP, SMTP'],
  ['Présentation', 'le format des données : encodage, compression', 'UTF-8, JPEG, chiffrement'],
  ['Session', 'ouvrir, maintenir et fermer un dialogue', 'reprise d\'un échange'],
  ['Transport', 'de bout en bout entre applications : ports', 'TCP, UDP'],
  ['Réseau', 'adressage logique et routage entre réseaux', 'IPv4, IPv6, ICMP'],
  ['Liaison de données', 'trames sur un même lien local : MAC', 'Ethernet, Wi‑Fi'],
  ['Physique', 'les bits en signaux : courant, lumière, ondes', 'câble, fibre, radio']],
  foot: 'Moyen mnémotechnique, de bas en haut : Pour Le Réseau, Tout Se Passe Automatiquement.' })}
<h3>Les couches une par une, de bas en haut</h3>
<p><b>1. Physique.</b> Elle transporte des <b>bits</b>, rien d'autre. Elle définit comment un 0 et un 1 deviennent un signal : une tension électrique dans un câble en cuivre, une impulsion lumineuse dans une fibre, une onde radio en Wi‑Fi. Elle fixe aussi les connecteurs (la prise RJ45), les débits, les longueurs de câble. Elle ne comprend rien à ce qu'elle transporte.</p>
<p><b>2. Liaison de données.</b> Elle organise les bits en <b>trames</b> et les fait passer d'une machine à la machine <b>voisine</b>, sur le même lien local. C'est le domaine des adresses <b>MAC</b> (chapitre 2) et du switch. Elle détecte aussi les erreurs de transmission grâce à un code de contrôle en fin de trame : une trame abîmée est jetée. Ethernet et Wi‑Fi sont les deux grands protocoles de cette couche.</p>
<p><b>3. Réseau.</b> Elle permet de joindre une machine <b>dans un autre réseau</b>, à l'autre bout du monde s'il le faut. Elle apporte l'adressage <b>logique</b> (les adresses <b>IP</b>, chapitre 1) et le <b>routage</b> (chapitre 5) : choisir par où faire passer chaque paquet. C'est la couche du routeur, du TTL et d'ICMP (<code>ping</code>, <code>tracert</code>).</p>
<p><b>4. Transport.</b> Elle fait communiquer deux <b>applications</b>, de bout en bout. C'est la couche des <b>ports</b> (chapitre 8), qui permettent à une même machine de faire tourner un serveur web et un serveur DNS en même temps. Elle découpe les données en morceaux, et selon le protocole, garantit qu'ils arrivent tous et dans l'ordre (<b>TCP</b>) ou mise sur la rapidité sans garantie (<b>UDP</b>).</p>
<p><b>5. Session.</b> Elle gère le <b>dialogue</b> dans la durée : l'ouvrir, le maintenir, le fermer, et pouvoir reprendre là où on en était après une coupure. C'est une couche assez abstraite ; dans la pratique, ses fonctions sont souvent assurées par l'application elle-même.</p>
<p><b>6. Présentation.</b> Elle s'assure que les deux côtés <b>interprètent les données de la même façon</b> : l'encodage des caractères (UTF-8 pour que « é » reste un « é »), les formats d'image, la compression. On y range souvent le chiffrement, même si dans la réalité TLS ne se laisse pas enfermer proprement dans une seule couche.</p>
<p><b>7. Application.</b> C'est la couche la plus proche de l'utilisateur. Attention, elle ne désigne pas le logiciel lui-même (ton navigateur), mais les <b>protocoles</b> qu'il utilise pour parler au réseau : HTTP pour le web, DNS pour les noms, DHCP pour la configuration, SMTP pour envoyer des mails.</p>
<div class="warn"><b>Les couches 5 et 6, le flou assumé</b> : c'est le point qui déroute le plus les débutants, et c'est normal. Dans Internet tel qu'il est, il n'existe pas vraiment de protocole « de session » ou « de présentation » séparé : ces rôles sont intégrés aux applications. Retiens leur rôle pour les examens, sans chercher à les voir partout.</div>
<p>Et les protocoles qui ne rentrent pas dans une case ? <b>ARP</b> est le cas classique : il sert à la couche 3 (il part d'une adresse IP) mais circule directement dans des trames de couche 2. On le place souvent « entre 2 et 3 ». Ce n'est pas grave : le modèle est un outil pour réfléchir, pas une loi de la nature.</p>
<p>On regroupe parfois les couches en deux familles : les <b>couches basses</b> (1 à 3, voire 4), qui s'occupent d'acheminer les données, et les <b>couches hautes</b> (5 à 7), qui s'occupent de ce que les données veulent dire.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>OSI = modèle de référence en 7 couches : Physique, Liaison, Réseau, Transport, Session, Présentation, Application.</li>
<li>Couche 1 : bits et signaux. Couche 2 : trames et MAC. Couche 3 : paquets, IP et routage. Couche 4 : ports, TCP et UDP.</li>
<li>Couches 5, 6 et 7 : le dialogue, le format et les protocoles applicatifs.</li></ul></div>` },
    {
      id: 'tcpip', title: 'Le modèle TCP/IP et les PDU', html: () => `
<p>Pendant que l'ISO peaufinait l'OSI, Internet se construisait avec sa propre pile de protocoles, née dans les années 1970 : <b>TCP/IP</b>, du nom de ses deux protocoles vedettes. C'est elle qui a gagné. Le modèle TCP/IP décrit le réseau en seulement <b>4 couches</b>, plus proches des protocoles réels.</p>
${diagMap({ h1: 'Modèle OSI (référence)', h2: 'Modèle TCP/IP (réalité)', osi: ['Application', 'Présentation', 'Session', 'Transport', 'Réseau', 'Liaison', 'Physique'], tcp: ['Application', 'Transport', 'Internet', 'Accès réseau'] })}
<table class="cmp"><tr><th>Couche TCP/IP</th><th>Couches OSI</th><th>Ce qu'elle fait</th></tr>
<tr><td><b>Application</b></td><td>5, 6, 7</td><td>tout ce qui concerne l'application : le protocole (HTTP, DNS…), le format des données, le dialogue</td></tr>
<tr><td><b>Transport</b></td><td>4</td><td>ports, TCP ou UDP : identique à l'OSI</td></tr>
<tr><td><b>Internet</b></td><td>3</td><td>adresses IP et routage : c'est la couche « réseau » de l'OSI</td></tr>
<tr><td><b>Accès réseau</b></td><td>1, 2</td><td>tout ce qui permet d'envoyer une trame sur un support : Ethernet, Wi‑Fi, câbles, signaux</td></tr></table>
<p>Pourquoi garder deux modèles ? Parce qu'ils n'ont pas le même usage. L'<b>OSI</b> est plus détaillé : il sert à <b>raisonner et à se comprendre</b> (on dit « couche 2 », « couche 3 », « couche 7 » en se référant à lui). Le <b>TCP/IP</b> décrit ce qui tourne <b>vraiment</b> sur ta machine et sur Internet. En pratique, on mélange allègrement : les techniciens parlent avec les numéros OSI de protocoles TCP/IP.</p>
<p class="small">Tu croiseras aussi un modèle « hybride » en 5 couches (Application, Transport, Réseau, Liaison, Physique), qui sépare simplement l'accès réseau en deux. Ce n'est pas un troisième standard, juste une façon pédagogique de présenter les choses.</p>
<h3>Les PDU : comment s'appelle le message à chaque étage ?</h3>
<p>À chaque couche, le message prend une forme différente, avec des informations en plus. Pour savoir de quoi on parle, on donne à chaque forme un nom précis : c'est la <b>PDU</b> (Protocol Data Unit, « unité de données du protocole »). Ces noms ne sont pas du jargon gratuit : ils te disent immédiatement à quelle couche on se trouve.</p>
<table class="cmp"><tr><th>Couche</th><th>Nom de la PDU</th><th>Ce qu'elle contient en plus</th><th>Adresse utilisée</th></tr>
<tr><td>Application (5-7)</td><td><b>Données</b></td><td>le message lui-même : « GET / HTTP/1.1 … »</td><td>(un nom, une URL)</td></tr>
<tr><td>Transport (4)</td><td><b>Segment</b> (TCP) ou <b>datagramme</b> (UDP)</td><td>ports source et destination, numéros de séquence…</td><td>port</td></tr>
<tr><td>Réseau (3)</td><td><b>Paquet</b></td><td>IP source et destination, TTL, protocole transporté</td><td>adresse IP</td></tr>
<tr><td>Liaison (2)</td><td><b>Trame</b></td><td>MAC source et destination, type, code de contrôle (FCS)</td><td>adresse MAC</td></tr>
<tr><td>Physique (1)</td><td><b>Bits</b></td><td>des signaux électriques, lumineux ou radio</td><td>aucune</td></tr></table>
<div class="warn"><b>Le bon mot au bon endroit</b> : on dit qu'un switch transmet des <b>trames</b> et qu'un routeur route des <b>paquets</b>. Dire « le switch lit l'IP du paquet » est un contresens. Dans la vie courante, on dit souvent « paquet » pour tout, et ce n'est pas grave ; mais dans un examen ou un dépannage précis, le mot exact montre que tu sais à quelle couche tu raisonnes.</div>
<p>Petit lien avec le simulateur : dans l'onglet <b>Échanges</b> d'un appareil, chaque ligne est une trame. En cliquant dessus, tu vois le détail empilé : la partie Ethernet (couche 2), la partie IP (couche 3), la partie TCP ou UDP (couche 4), et enfin les données (DNS, HTTP…). Ce sont exactement ces PDU, emboîtées les unes dans les autres. On voit comment elles s'emboîtent dans la leçon suivante.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>TCP/IP : Application (OSI 5-7), Transport (4), Internet (3), Accès réseau (1-2).</li>
<li>OSI pour raisonner et nommer, TCP/IP pour décrire ce qui fonctionne vraiment.</li>
<li>PDU : données → segment → paquet → trame → bits.</li></ul></div>` },
    {
      id: 'encap', title: 'L\'encapsulation, pas à pas', html: () => `
<p>Voici le cœur du chapitre. Quand un message part, chaque couche, en descendant, l'emballe dans sa propre enveloppe en ajoutant ses informations : un <b>en-tête</b>. C'est l'<b>encapsulation</b>. À l'arrivée, chaque couche, en remontant, retire son enveloppe, la lit et passe le reste à la couche du dessus : c'est la <b>désencapsulation</b>.</p>
${diagBuild({ pdu: ['Données', 'Segment', 'Paquet', 'Trame', 'Bits'], data: 'GET / HTTP/1.1', layer: 'couche', foot: 'Chaque couche ajoute son en-tête devant ; Ethernet ajoute aussi un code de contrôle derrière.' })}
<h3>Exemple complet : Alice demande la page de www.ecole.fr</h3>
<p>On reprend le réseau d'exemple : Alice (<code>192.168.1.10</code>) dans le réseau 1, Serveur-Web (<code>192.168.2.10</code>) dans le réseau 2, un routeur entre les deux. La connexion TCP est déjà ouverte, Alice envoie sa requête.</p>
<ol class="steps">
<li><b>Couche 7, application.</b> Le navigateur produit le texte de la requête : <code>GET / HTTP/1.1</code>, <code>Host: www.ecole.fr</code>. Ce sont les <b>données</b>. HTTP ne connaît ni IP ni MAC.</li>
<li><b>Couche 4, transport.</b> TCP ajoute son en-tête : port source (un port éphémère, par exemple 49152), port destination <b>80</b>, numéros de séquence et d'acquittement. On a un <b>segment</b>.</li>
<li><b>Couche 3, réseau.</b> IP ajoute son en-tête : IP source <code>192.168.1.10</code>, IP destination <code>192.168.2.10</code>, TTL 64, et un champ qui indique « ce que je transporte, c'est du TCP ». On a un <b>paquet</b>.</li>
<li><b>Couche 2, liaison.</b> Alice constate que la destination est hors de son réseau : la trame doit aller à la passerelle. Ethernet ajoute devant : MAC source = Alice, MAC destination = <b>routeur (eth0)</b>, obtenue par ARP, et un champ « ce que je transporte, c'est de l'IPv4 ». Il ajoute <b>derrière</b> un code de contrôle (FCS) qui permettra de détecter une trame abîmée. On a une <b>trame</b>.</li>
<li><b>Couche 1, physique.</b> La carte réseau transforme la trame en <b>bits</b>, puis en signaux sur le câble.</li>
</ol>
${diagEncap({ ports: 'ports 49152 → 80', sw: 'Le switch', swD: 'ouvre seulement l\'enveloppe grise', rt: 'Le routeur', rtD: 'ouvre jusqu\'à l\'enveloppe bleue', pc: 'Le serveur de destination', pcD: 'ouvre tout, jusqu\'à la requête' })}
<h3>Ce qui se passe en chemin</h3>
<ul>
<li><b>Switch-A</b> reçoit les bits, reconstitue la trame, lit seulement la <b>MAC de destination</b> et la renvoie sur le bon port. Il ne touche à rien : ni aux MAC, ni à l'IP, ni au TTL.</li>
<li><b>Le routeur</b> reçoit la trame : la MAC de destination est la sienne, il l'accepte. Il retire l'enveloppe Ethernet (elle a fini son travail), lit l'<b>IP de destination</b>, consulte sa table de routage, et <b>décrémente le TTL</b> (64 → 63). Puis il ré-encapsule le paquet dans une <b>toute nouvelle trame</b> pour le réseau 2 : MAC source = routeur (eth1), MAC destination = Serveur-Web (obtenue par ARP), nouveau code de contrôle.</li>
<li><b>Switch-B</b> fait comme Switch-A.</li>
<li><b>Le serveur</b> désencapsule tout : la trame est pour sa MAC → il retire Ethernet et voit « IPv4 » ; le paquet est pour son IP → il retire IP et voit « TCP » ; le segment est pour le port 80 → il donne les données au service web, qui lit enfin <code>GET /</code>.</li>
</ul>
<table class="cmp"><tr><th>Tronçon</th><th>MAC source</th><th>MAC destination</th><th>IP source</th><th>IP destination</th><th>TTL</th></tr>
<tr><td>Alice → routeur</td><td>Alice</td><td>Routeur eth0</td><td>192.168.1.10</td><td>192.168.2.10</td><td>64</td></tr>
<tr><td>Routeur → serveur</td><td class="ko">Routeur eth1</td><td class="ko">Serveur-Web</td><td class="ok">192.168.1.10</td><td class="ok">192.168.2.10</td><td class="ko">63</td></tr>
<tr><td>Réponse : serveur → routeur</td><td>Serveur-Web</td><td>Routeur eth1</td><td>192.168.2.10</td><td>192.168.1.10</td><td>64</td></tr>
<tr><td>Réponse : routeur → Alice</td><td class="ko">Routeur eth0</td><td class="ko">Alice</td><td class="ok">192.168.2.10</td><td class="ok">192.168.1.10</td><td class="ko">63</td></tr></table>
<div class="keypoint"><b>La règle d'or</b><ul>
<li>Les <b>MAC</b> changent à chaque routeur : elles servent seulement à atteindre le prochain appareil sur le lien local.</li>
<li>Les <b>IP</b> restent les mêmes de bout en bout : elles désignent l'expéditeur et le destinataire final.</li>
<li>Le <b>TTL</b> diminue de 1 à chaque routeur ; les ports TCP ne bougent pas.</li></ul></div>
<p class="small">Il existe une exception importante à « les IP ne changent pas » : le NAT, qui réécrit justement les adresses IP au passage. C'est le sujet du chapitre 12.</p>
<div class="analogy"><b>🪆 Des poupées russes, mais avec un échange</b><br>La requête est la plus petite poupée, rangée dans la poupée TCP, elle-même dans la poupée IP, elle-même dans la poupée Ethernet. Le routeur ouvre jusqu'à la poupée IP pour lire l'adresse, <b>jette</b> la poupée Ethernet du réseau 1 et en prend une neuve pour le réseau 2.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Charge le réseau d'exemple et la page <code>http://www.ecole.fr</code> depuis le navigateur d'Alice. Dans ses Échanges, clique sur la ligne « HTTP GET » et nomme chaque enveloppe et sa couche. Puis compare avec la même requête vue depuis Serveur-Web : quelles adresses ont changé en traversant le routeur, et lesquelles sont restées identiques ?</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'devices', title: 'Appareils, normes et bilan', html: () => `
<p>Maintenant que tu connais les couches, une question devient très simple : <b>jusqu'où chaque appareil « ouvre » le message ?</b> C'est ce qu'on appelle la couche à laquelle il travaille. Un appareil n'a besoin de déballer que jusqu'à l'enveloppe qui contient l'information dont il a besoin pour décider.</p>
${diagPath({ d: ['Alice', 'Switch', 'Routeur', 'Serveur'], l: ['Appli', 'Transport', 'Réseau', 'Liaison', 'Physique'], foot: 'Le message monte dans chaque appareil juste assez haut pour être aiguillé.' })}
<table class="cmp"><tr><th>Appareil</th><th>Couche(s)</th><th>Ce qu'il regarde pour décider</th></tr>
<tr><td>Câble, fibre, connecteur</td><td>1</td><td>rien : il transporte des signaux</td></tr>
<tr><td>Répéteur, concentrateur (hub)</td><td>1</td><td>rien : il régénère les bits et les répète sur tous ses ports, sans rien comprendre</td></tr>
<tr><td>Carte réseau</td><td>1 et 2</td><td>les signaux, et la MAC de destination (est-ce pour moi ?)</td></tr>
<tr><td>Switch</td><td>2</td><td>la MAC de destination, comparée à sa table MAC</td></tr>
<tr><td>Point d'accès Wi‑Fi</td><td>2</td><td>fait passer les trames entre la radio et le câble</td></tr>
<tr><td>Routeur</td><td>3</td><td>l'IP de destination, comparée à sa table de routage</td></tr>
<tr><td>Pare-feu</td><td>3 et 4 (parfois 7)</td><td>IP, protocole, ports, et parfois le contenu</td></tr>
<tr><td>PC, serveur</td><td>1 à 7</td><td>tout : ils sont la source ou la destination finale</td></tr></table>
<p>C'est cette logique qui explique tout ce que tu as observé depuis le début. Le switch ne peut pas relier deux réseaux IP différents, puisqu'il ne lit pas les IP. Le routeur, lui, arrête les broadcasts Ethernet, parce qu'il retire l'enveloppe Ethernet à chaque passage. Et seuls les appareils d'extrémité vont jusqu'aux ports et à l'application.</p>
<p class="small">Tu entendras parler de « switch de niveau 3 » : un switch capable aussi de router. C'est fréquent dans les entreprises. Le nom dit simplement qu'il sait travailler en couche 2 et en couche 3.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box internet est en réalité plusieurs appareils dans un seul boîtier : un routeur (couche 3) avec du NAT, un petit switch (couche 2) pour ses prises Ethernet, un point d'accès Wi‑Fi (couche 2), et des services d'application comme le DHCP et souvent un relais DNS (couche 7).</div>
<h3>Qui écrit les règles ?</h3>
<p>Les couches n'ont de sens que si tout le monde respecte les mêmes normes. Plusieurs organismes s'en chargent, chacun sur son terrain :</p>
<table class="cmp"><tr><th>Organisme</th><th>Ce qu'il normalise</th><th>Exemples</th></tr>
<tr><td><b>IETF</b> (Internet Engineering Task Force)</td><td>les protocoles d'Internet, couches 3 à 7, publiés dans des documents appelés <b>RFC</b></td><td>IP, TCP, UDP, DNS, DHCP, HTTP</td></tr>
<tr><td><b>IEEE</b> (Institute of Electrical and Electronics Engineers)</td><td>les couches 1 et 2 des réseaux locaux : la famille de normes <b>802</b></td><td>802.3 = Ethernet, 802.11 = Wi‑Fi, 802.1Q = VLAN</td></tr>
<tr><td><b>ISO</b> (Organisation internationale de normalisation)</td><td>des normes dans tous les domaines, dont le modèle OSI</td><td>le modèle OSI en 7 couches</td></tr></table>
<p>Une particularité de l'IETF : n'importe qui peut participer, et les RFC sont gratuites et publiques. C'est une des raisons du succès d'Internet. Tu croiseras aussi l'<b>IANA</b>, qui gère les numéros officiels (les ports bien connus comme 80 ou 53, la distribution des blocs d'adresses IP), et le <b>W3C</b>, qui normalise des technologies du web comme CSS (le HTML, lui, est aujourd'hui maintenu par un autre groupe, le WHATWG).</p>
<h3>Le bilan du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les couches rendent le réseau modulaire : indépendance, interopérabilité, dépannage méthodique.</li>
<li>OSI (7) : Physique, Liaison, Réseau, Transport, Session, Présentation, Application.</li>
<li>TCP/IP (4) : Accès réseau (1-2), Internet (3), Transport (4), Application (5-7).</li>
<li>PDU : données, segment, paquet, trame, bits.</li>
<li>Encapsulation en descendant, désencapsulation en remontant. À chaque routeur : nouvelles MAC, mêmes IP, TTL − 1.</li>
<li>Switch = couche 2, routeur = couche 3, PC et serveurs = toutes les couches.</li></ul></div>
<div data-quiz></div>
<p>Si tu es arrivé jusqu'ici, bravo : c'est la fin du niveau 1, et tu as les bases qu'on voit au début d'un cursus réseau. Tout ce qui vient après (sous-réseaux, NAT, pare-feu, VLAN, IPv6…) s'appuie sur ce que tu viens d'apprendre.</p>` },
  ],
  en: [
    {
      id: 'why', title: 'Why a layered model?', html: () => `
<p class="lead">Step back for a moment. Since the start of the course, you've met a good dozen protocols: Ethernet, ARP, IP, ICMP, UDP, TCP, DNS, DHCP, HTTP… It can look like quite a mess. This chapter is here to sort all of it into a single picture.</p>
<p>Let's start with a word we've been using from the beginning without defining it: a <b>protocol</b> is a set of rules two machines agree on so they can understand each other. The message format, the order in which messages are exchanged, what to do when something goes wrong. HTTP is a protocol, so is TCP, so is Ethernet.</p>
<h3>The problem</h3>
<p>Imagine someone had written one huge protocol doing everything: showing the page, cutting up the data, choosing the path, sending electrical signals down the cable. The day you switch from cable to Wi‑Fi, your browser would have to be rewritten! And every network card maker would need to know how every piece of software works. Nobody could keep up.</p>
<p>The solution engineers adopted: split the problem into stacked <b>layers</b>. Each layer has <b>a single job</b>, provides a <b>service</b> to the layer above, and uses the service of the layer below, without caring how that service is delivered.</p>
${diagPeers({ server: 'Server-Web', app: 'Application', tr: 'Transport', net: 'Network', link: 'Link + physical', peer: ['HTTP dialogue', 'TCP dialogue (ports)', 'IP dialogue (addresses)', 'frames on each leg'], real: 'real path of the data: down, across, up', foot: 'Each layer “talks” to its twin opposite, but actually goes through every layer below.' })}
<p>Look closely at this diagram, it holds the whole idea. Alice's HTTP feels like it's talking directly to the server's HTTP (dashed arrows): it sends “GET /” and gets “200 OK”. In reality, the message goes down every layer on Alice's side, travels over the cable, then climbs back up every layer on the server's side (orange arrow). Each layer talks <b>logically</b> to its twin, but <b>physically</b> goes through the ones below.</p>
<h3>What it brings</h3>
<ul>
<li><b>Independence</b>: you can change one layer without touching the others. Switching from cable to Wi‑Fi changes nothing for your browser. Switching from HTTP to an online game changes nothing for Ethernet.</li>
<li><b>Standardisation</b>: each layer has public rules. A network card from one maker, a switch from another, an operating system from a third: everything works together, because each follows the same standards. That's called <b>interoperability</b>.</li>
<li><b>Simplicity</b>: each team (or each program) only needs to master its own layer. A web developer doesn't need to know how fibre carries light.</li>
<li><b>Troubleshooting</b>: faced with a fault, you can reason layer by layer. Is the cable plugged in? Is the link up? Is the IP right? Does the port answer? Does the application work? That's exactly the method you'll see in the “Troubleshooting method” chapter.</li>
<li><b>A shared vocabulary</b>: when a technician says “it's a layer 2 problem”, everyone understands they mean MACs, switches or frames.</li>
</ul>
<div class="analogy"><b>✉️ Mail</b><br>When you write a letter, you don't care whether it will travel by van, train or plane. The postman doesn't read your letter: he only looks at the address on the envelope. And the pilot doesn't even know the addresses, he carries bags. Everyone does their part, and it works because the rules of each step are fixed.</div>
<p>There are two major layered models, and you need to know both: the <b>OSI model</b>, with 7 layers, used as the reference to talk about networks, and the <b>TCP/IP model</b>, with 4 layers, which describes the Internet as it really works. We'll see them in the next two lessons.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A protocol = shared rules for communicating.</li>
<li>Each layer provides a service to the one above and uses the one below.</li>
<li>Twin layers talk logically, but data goes down, travels, then comes back up.</li>
<li>Benefits: independence, standardisation (interoperability), methodical troubleshooting.</li></ul></div>` },
    {
      id: 'layers', title: 'The OSI model and its 7 layers', html: () => `
<p>The <b>OSI</b> model (Open Systems Interconnection) was published by ISO in 1984 (standard ISO 7498), after several years of work. It splits communication into <b>7 layers</b>, numbered from 1 (at the bottom, the cable) to 7 (at the top, the application). The OSI protocols themselves were hardly ever used, but the model remained <b>the reference</b>: it's what we use to teach and talk about networks. When people say “a layer 2 switch”, they mean layer 2 of OSI.</p>
${diagOsi({ h1: 'no.', h2: 'Layer and role', h3: 'Examples', rows: [
  ['Application', 'the network services used by software', 'HTTP, DNS, DHCP, SMTP'],
  ['Presentation', 'data format: encoding, compression', 'UTF-8, JPEG, encryption'],
  ['Session', 'open, maintain and close a dialogue', 'resuming an exchange'],
  ['Transport', 'end to end between applications: ports', 'TCP, UDP'],
  ['Network', 'logical addressing and routing between networks', 'IPv4, IPv6, ICMP'],
  ['Data link', 'frames on a single local link: MAC', 'Ethernet, Wi‑Fi'],
  ['Physical', 'bits as signals: current, light, waves', 'cable, fibre, radio']],
  foot: 'Mnemonic, bottom to top: Please Do Not Throw Sausage Pizza Away.' })}
<h3>The layers one by one, from the bottom up</h3>
<p><b>1. Physical.</b> It carries <b>bits</b>, nothing else. It defines how a 0 and a 1 become a signal: a voltage in a copper cable, a light pulse in a fibre, a radio wave in Wi‑Fi. It also sets the connectors (the RJ45 plug), the speeds, the cable lengths. It understands nothing about what it carries.</p>
<p><b>2. Data link.</b> It organises bits into <b>frames</b> and moves them from one machine to the <b>neighbouring</b> machine, on the same local link. This is the realm of <b>MAC</b> addresses (chapter 2) and of the switch. It also detects transmission errors with a check code at the end of the frame: a damaged frame is thrown away. Ethernet and Wi‑Fi are the two big protocols of this layer.</p>
<p><b>3. Network.</b> It makes it possible to reach a machine <b>on another network</b>, at the other end of the world if need be. It brings <b>logical</b> addressing (<b>IP</b> addresses, chapter 1) and <b>routing</b> (chapter 5): choosing which way each packet goes. It's the layer of the router, the TTL and ICMP (<code>ping</code>, <code>tracert</code>).</p>
<p><b>4. Transport.</b> It lets two <b>applications</b> communicate, end to end. It's the layer of <b>ports</b> (chapter 8), which let a single machine run a web server and a DNS server at the same time. It cuts the data into pieces and, depending on the protocol, guarantees they all arrive in order (<b>TCP</b>) or goes for speed with no guarantee (<b>UDP</b>).</p>
<p><b>5. Session.</b> It manages the <b>dialogue</b> over time: opening it, keeping it alive, closing it, and being able to resume where you were after a break. It's a rather abstract layer; in practice, its functions are often handled by the application itself.</p>
<p><b>6. Presentation.</b> It makes sure both sides <b>interpret the data the same way</b>: character encoding (UTF-8 so that “é” stays “é”), image formats, compression. Encryption is often filed here, even though in reality TLS doesn't fit neatly into a single layer.</p>
<p><b>7. Application.</b> The layer closest to the user. Careful, it doesn't mean the software itself (your browser), but the <b>protocols</b> it uses to talk to the network: HTTP for the web, DNS for names, DHCP for configuration, SMTP for sending mail.</p>
<div class="warn"><b>Layers 5 and 6, the accepted blur</b>: this is the point that puzzles beginners most, and that's normal. In the Internet as it is, there isn't really a separate “session” or “presentation” protocol: those roles are built into applications. Learn their role for exams, without trying to spot them everywhere.</div>
<p>And protocols that don't fit in a box? <b>ARP</b> is the classic case: it serves layer 3 (it starts from an IP address) but travels directly in layer 2 frames. It's often placed “between 2 and 3”. That's fine: the model is a thinking tool, not a law of nature.</p>
<p>Layers are sometimes grouped in two families: the <b>lower layers</b> (1 to 3, or 4), which take care of getting data there, and the <b>upper layers</b> (5 to 7), which take care of what the data means.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>OSI = 7-layer reference model: Physical, Data link, Network, Transport, Session, Presentation, Application.</li>
<li>Layer 1: bits and signals. Layer 2: frames and MACs. Layer 3: packets, IP and routing. Layer 4: ports, TCP and UDP.</li>
<li>Layers 5, 6 and 7: the dialogue, the format and the application protocols.</li></ul></div>` },
    {
      id: 'tcpip', title: 'The TCP/IP model and PDUs', html: () => `
<p>While ISO was polishing OSI, the Internet was being built with its own protocol stack, born in the 1970s: <b>TCP/IP</b>, named after its two star protocols. That's the one that won. The TCP/IP model describes the network in only <b>4 layers</b>, closer to the real protocols.</p>
${diagMap({ h1: 'OSI model (reference)', h2: 'TCP/IP model (reality)', osi: ['Application', 'Presentation', 'Session', 'Transport', 'Network', 'Data link', 'Physical'], tcp: ['Application', 'Transport', 'Internet', 'Network access'] })}
<table class="cmp"><tr><th>TCP/IP layer</th><th>OSI layers</th><th>What it does</th></tr>
<tr><td><b>Application</b></td><td>5, 6, 7</td><td>everything about the application: the protocol (HTTP, DNS…), the data format, the dialogue</td></tr>
<tr><td><b>Transport</b></td><td>4</td><td>ports, TCP or UDP: same as OSI</td></tr>
<tr><td><b>Internet</b></td><td>3</td><td>IP addresses and routing: OSI's “network” layer</td></tr>
<tr><td><b>Network access</b></td><td>1, 2</td><td>everything needed to send a frame over a medium: Ethernet, Wi‑Fi, cables, signals</td></tr></table>
<p>Why keep two models? Because they're used differently. <b>OSI</b> is more detailed: it's for <b>reasoning and understanding each other</b> (people say “layer 2”, “layer 3”, “layer 7” with OSI in mind). <b>TCP/IP</b> describes what <b>actually</b> runs on your machine and on the Internet. In practice, people mix them happily: technicians talk about TCP/IP protocols using OSI numbers.</p>
<p class="small">You'll also meet a 5-layer “hybrid” model (Application, Transport, Network, Data link, Physical), which simply splits network access in two. It's not a third standard, just a teaching-friendly way to present things.</p>
<h3>PDUs: what is the message called on each floor?</h3>
<p>At each layer, the message takes a different form, with extra information. To know what we're talking about, each form has a precise name: the <b>PDU</b> (Protocol Data Unit). These names aren't pointless jargon: they immediately tell you which layer you're at.</p>
<table class="cmp"><tr><th>Layer</th><th>PDU name</th><th>What it adds</th><th>Address used</th></tr>
<tr><td>Application (5-7)</td><td><b>Data</b></td><td>the message itself: “GET / HTTP/1.1 …”</td><td>(a name, a URL)</td></tr>
<tr><td>Transport (4)</td><td><b>Segment</b> (TCP) or <b>datagram</b> (UDP)</td><td>source and destination ports, sequence numbers…</td><td>port</td></tr>
<tr><td>Network (3)</td><td><b>Packet</b></td><td>source and destination IP, TTL, carried protocol</td><td>IP address</td></tr>
<tr><td>Data link (2)</td><td><b>Frame</b></td><td>source and destination MAC, type, check code (FCS)</td><td>MAC address</td></tr>
<tr><td>Physical (1)</td><td><b>Bits</b></td><td>electrical, light or radio signals</td><td>none</td></tr></table>
<div class="warn"><b>The right word in the right place</b>: a switch forwards <b>frames</b> and a router routes <b>packets</b>. Saying “the switch reads the packet's IP” is a misconception. In everyday talk people often say “packet” for everything, and that's fine; but in an exam or precise troubleshooting, the exact word shows you know which layer you're reasoning at.</div>
<p>A link with the simulator: in a device's <b>Exchanges</b> tab, each line is a frame. Click it and you see the stacked details: the Ethernet part (layer 2), the IP part (layer 3), the TCP or UDP part (layer 4), and finally the data (DNS, HTTP…). Those are exactly these PDUs, nested inside one another. We'll see how they nest in the next lesson.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>TCP/IP: Application (OSI 5-7), Transport (4), Internet (3), Network access (1-2).</li>
<li>OSI to reason and name things, TCP/IP to describe what really works.</li>
<li>PDUs: data → segment → packet → frame → bits.</li></ul></div>` },
    {
      id: 'encap', title: 'Encapsulation, step by step', html: () => `
<p>This is the heart of the chapter. When a message leaves, each layer, on the way down, wraps it in its own envelope, adding its information: a <b>header</b>. This is <b>encapsulation</b>. On arrival, each layer, on the way up, removes its envelope, reads it and passes the rest to the layer above: that's <b>decapsulation</b>.</p>
${diagBuild({ pdu: ['Data', 'Segment', 'Packet', 'Frame', 'Bits'], data: 'GET / HTTP/1.1', layer: 'layer', foot: 'Each layer adds its header in front; Ethernet also adds a check code at the back.' })}
<h3>Full example: Alice asks for the www.school.edu page</h3>
<p>We use the example network again: Alice (<code>192.168.1.10</code>) on network 1, Server-Web (<code>192.168.2.10</code>) on network 2, a router between them. The TCP connection is already open, Alice sends her request.</p>
<ol class="steps">
<li><b>Layer 7, application.</b> The browser produces the request text: <code>GET / HTTP/1.1</code>, <code>Host: www.school.edu</code>. That's the <b>data</b>. HTTP knows neither IP nor MAC.</li>
<li><b>Layer 4, transport.</b> TCP adds its header: source port (an ephemeral port, for example 49152), destination port <b>80</b>, sequence and acknowledgement numbers. We have a <b>segment</b>.</li>
<li><b>Layer 3, network.</b> IP adds its header: source IP <code>192.168.1.10</code>, destination IP <code>192.168.2.10</code>, TTL 64, and a field saying “what I carry is TCP”. We have a <b>packet</b>.</li>
<li><b>Layer 2, data link.</b> Alice sees the destination is outside her network: the frame must go to the gateway. Ethernet adds in front: source MAC = Alice, destination MAC = <b>router (eth0)</b>, obtained through ARP, and a field saying “what I carry is IPv4”. It adds a check code (FCS) <b>at the back</b>, used to detect a damaged frame. We have a <b>frame</b>.</li>
<li><b>Layer 1, physical.</b> The network card turns the frame into <b>bits</b>, then into signals on the cable.</li>
</ol>
${diagEncap({ ports: 'ports 49152 → 80', sw: 'The switch', swD: 'only opens the grey envelope', rt: 'The router', rtD: 'opens up to the blue envelope', pc: 'The destination server', pcD: 'opens everything, up to the request' })}
<h3>What happens along the way</h3>
<ul>
<li><b>Switch-A</b> receives the bits, rebuilds the frame, reads only the <b>destination MAC</b> and sends it out the right port. It touches nothing: not the MACs, not the IP, not the TTL.</li>
<li><b>The router</b> receives the frame: the destination MAC is its own, so it accepts it. It removes the Ethernet envelope (its job is done), reads the <b>destination IP</b>, looks up its routing table and <b>decrements the TTL</b> (64 → 63). Then it re-encapsulates the packet in a <b>brand-new frame</b> for network 2: source MAC = router (eth1), destination MAC = Server-Web (obtained through ARP), new check code.</li>
<li><b>Switch-B</b> does the same as Switch-A.</li>
<li><b>The server</b> decapsulates everything: the frame is for its MAC → it removes Ethernet and sees “IPv4”; the packet is for its IP → it removes IP and sees “TCP”; the segment is for port 80 → it hands the data to the web service, which finally reads <code>GET /</code>.</li>
</ul>
<table class="cmp"><tr><th>Leg</th><th>Source MAC</th><th>Destination MAC</th><th>Source IP</th><th>Destination IP</th><th>TTL</th></tr>
<tr><td>Alice → router</td><td>Alice</td><td>Router eth0</td><td>192.168.1.10</td><td>192.168.2.10</td><td>64</td></tr>
<tr><td>Router → server</td><td class="ko">Router eth1</td><td class="ko">Server-Web</td><td class="ok">192.168.1.10</td><td class="ok">192.168.2.10</td><td class="ko">63</td></tr>
<tr><td>Reply: server → router</td><td>Server-Web</td><td>Router eth1</td><td>192.168.2.10</td><td>192.168.1.10</td><td>64</td></tr>
<tr><td>Reply: router → Alice</td><td class="ko">Router eth0</td><td class="ko">Alice</td><td class="ok">192.168.2.10</td><td class="ok">192.168.1.10</td><td class="ko">63</td></tr></table>
<div class="keypoint"><b>The golden rule</b><ul>
<li><b>MAC</b> addresses change at every router: they're only used to reach the next device on the local link.</li>
<li><b>IP</b> addresses stay the same end to end: they name the original sender and the final recipient.</li>
<li>The <b>TTL</b> drops by 1 at each router; the TCP ports don't move.</li></ul></div>
<p class="small">There's one important exception to “IPs don't change”: NAT, which precisely rewrites IP addresses on the way. That's the topic of chapter 12.</p>
<div class="analogy"><b>🪆 Russian dolls, with a swap</b><br>The request is the smallest doll, inside the TCP doll, itself inside the IP doll, itself inside the Ethernet doll. The router opens up to the IP doll to read the address, <b>throws away</b> network 1's Ethernet doll and takes a fresh one for network 2.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Load the example network and the page <code>http://www.school.edu</code> from Alice's browser. In her Exchanges, click the “HTTP GET” line and name each envelope and its layer. Then compare with the same request seen from Server-Web: which addresses changed when crossing the router, and which stayed the same?</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'devices', title: 'Devices, standards and summary', html: () => `
<p>Now that you know the layers, one question becomes very simple: <b>how far does each device “open” the message?</b> That's what we call the layer it works at. A device only needs to unwrap down to the envelope holding the information it needs to decide.</p>
${diagPath({ d: ['Alice', 'Switch', 'Router', 'Server'], l: ['App', 'Transport', 'Network', 'Data link', 'Physical'], foot: 'The message climbs inside each device just high enough to be switched or routed.' })}
<table class="cmp"><tr><th>Device</th><th>Layer(s)</th><th>What it looks at to decide</th></tr>
<tr><td>Cable, fibre, connector</td><td>1</td><td>nothing: it carries signals</td></tr>
<tr><td>Repeater, hub</td><td>1</td><td>nothing: it regenerates the bits and repeats them on all its ports, without understanding anything</td></tr>
<tr><td>Network card</td><td>1 and 2</td><td>the signals, and the destination MAC (is it for me?)</td></tr>
<tr><td>Switch</td><td>2</td><td>the destination MAC, checked against its MAC table</td></tr>
<tr><td>Wi‑Fi access point</td><td>2</td><td>passes frames between radio and cable</td></tr>
<tr><td>Router</td><td>3</td><td>the destination IP, checked against its routing table</td></tr>
<tr><td>Firewall</td><td>3 and 4 (sometimes 7)</td><td>IP, protocol, ports, and sometimes the content</td></tr>
<tr><td>PC, server</td><td>1 to 7</td><td>everything: they're the original source or final destination</td></tr></table>
<p>This logic explains everything you've observed since the start. A switch can't link two different IP networks, since it doesn't read IPs. A router, on the other hand, stops Ethernet broadcasts, because it removes the Ethernet envelope on every pass. And only end devices go all the way up to ports and the application.</p>
<p class="small">You'll hear about “layer 3 switches”: switches that can also route. They're common in companies. The name simply says it can work at layer 2 and layer 3.</p>
<div class="reallife"><b>🏡 At home</b><br>Your internet box is really several devices in one case: a router (layer 3) with NAT, a small switch (layer 2) for its Ethernet sockets, a Wi‑Fi access point (layer 2), and application services such as DHCP and often a DNS relay (layer 7).</div>
<h3>Who writes the rules?</h3>
<p>Layers only make sense if everyone follows the same standards. Several organisations take care of that, each in its own field:</p>
<table class="cmp"><tr><th>Organisation</th><th>What it standardises</th><th>Examples</th></tr>
<tr><td><b>IETF</b> (Internet Engineering Task Force)</td><td>Internet protocols, layers 3 to 7, published in documents called <b>RFCs</b></td><td>IP, TCP, UDP, DNS, DHCP, HTTP</td></tr>
<tr><td><b>IEEE</b> (Institute of Electrical and Electronics Engineers)</td><td>layers 1 and 2 of local networks: the <b>802</b> family of standards</td><td>802.3 = Ethernet, 802.11 = Wi‑Fi, 802.1Q = VLAN</td></tr>
<tr><td><b>ISO</b> (International Organization for Standardization)</td><td>standards in every field, including the OSI model</td><td>the 7-layer OSI model</td></tr></table>
<p>One special thing about the IETF: anyone can take part, and RFCs are free and public. That's one of the reasons the Internet succeeded. You'll also meet <b>IANA</b>, which manages official numbers (well-known ports like 80 or 53, the distribution of IP address blocks), and the <b>W3C</b>, which standardises web technologies such as CSS (HTML itself is now maintained by another group, the WHATWG).</p>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>Layers make the network modular: independence, interoperability, methodical troubleshooting.</li>
<li>OSI (7): Physical, Data link, Network, Transport, Session, Presentation, Application.</li>
<li>TCP/IP (4): Network access (1-2), Internet (3), Transport (4), Application (5-7).</li>
<li>PDUs: data, segment, packet, frame, bits.</li>
<li>Encapsulation on the way down, decapsulation on the way up. At each router: new MACs, same IPs, TTL − 1.</li>
<li>Switch = layer 2, router = layer 3, PCs and servers = every layer.</li></ul></div>
<div data-quiz></div>
<p>If you've made it this far, well done: this is the end of level 1, and you have the basics taught at the start of a networking course. Everything that comes next (subnets, NAT, firewalls, VLANs, IPv6…) builds on what you've just learned.</p>` },
  ],
};

LESSONS.fr[4].quiz = [
  { q: 'À quelle couche OSI travaille un switch ?', a: ['Couche 1', 'Couche 2', 'Couche 3', 'Couche 4'], ok: 1, why: 'Le switch lit la MAC de destination des trames : c\'est la couche 2, liaison de données.' },
  { q: 'Comment s\'appelle la PDU de la couche 3 ?', a: ['Une trame', 'Un segment', 'Un paquet', 'Des bits'], ok: 2, why: 'Couche 4 : segment ; couche 3 : paquet ; couche 2 : trame ; couche 1 : bits.' },
  { q: 'Un paquet traverse un routeur. Qu\'est-ce qui change ?', a: ['Les adresses IP source et destination', 'Les adresses MAC et le TTL', 'Les ports TCP', 'Rien du tout'], ok: 1, why: 'Le routeur fabrique une nouvelle trame (nouvelles MAC) et décrémente le TTL ; les IP restent les mêmes (sauf NAT).' },
  { q: 'La couche Application du modèle TCP/IP correspond à quelles couches OSI ?', a: ['7 seulement', '5, 6 et 7', '4 et 7', '1 et 2'], ok: 1, why: 'TCP/IP regroupe Session, Présentation et Application dans une seule couche Application.' },
  { q: 'Quel organisme normalise Ethernet (802.3) et le Wi‑Fi (802.11) ?', a: ['L\'IETF', 'L\'ISO', 'L\'IEEE', 'Le W3C'], ok: 2, why: 'L\'IEEE gère la famille 802, pour les couches 1 et 2 des réseaux locaux. L\'IETF s\'occupe des protocoles d\'Internet (RFC).' },
];
LESSONS.en[4].quiz = [
  { q: 'At which OSI layer does a switch work?', a: ['Layer 1', 'Layer 2', 'Layer 3', 'Layer 4'], ok: 1, why: 'The switch reads the destination MAC of frames: that\'s layer 2, data link.' },
  { q: 'What is the layer 3 PDU called?', a: ['A frame', 'A segment', 'A packet', 'Bits'], ok: 2, why: 'Layer 4: segment; layer 3: packet; layer 2: frame; layer 1: bits.' },
  { q: 'A packet crosses a router. What changes?', a: ['The source and destination IP addresses', 'The MAC addresses and the TTL', 'The TCP ports', 'Nothing at all'], ok: 1, why: 'The router builds a new frame (new MACs) and decrements the TTL; the IPs stay the same (except with NAT).' },
  { q: 'The TCP/IP Application layer matches which OSI layers?', a: ['7 only', '5, 6 and 7', '4 and 7', '1 and 2'], ok: 1, why: 'TCP/IP merges Session, Presentation and Application into a single Application layer.' },
  { q: 'Which organisation standardises Ethernet (802.3) and Wi‑Fi (802.11)?', a: ['The IETF', 'ISO', 'The IEEE', 'The W3C'], ok: 2, why: 'The IEEE runs the 802 family, for layers 1 and 2 of local networks. The IETF handles Internet protocols (RFCs).' },
];

export default {
  id: 'layers', icon: '🪆',
  title: { fr: 'Le modèle en couches', en: 'The layered model' },
  summary: { fr: 'La vue d\'ensemble : les modèles OSI et TCP/IP, les PDU, l\'encapsulation et la couche de chaque appareil.', en: 'The big picture: the OSI and TCP/IP models, PDUs, encapsulation and the layer of each device.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : déballer un paquet', en: 'Exercise: unwrapping a packet' },
      text: { fr: 'Passe en Simulation et charge http://www.ecole.fr dans le navigateur d\'Alice. Dans ses Échanges, clique sur la ligne « HTTP GET » : nomme chaque enveloppe et sa couche. Compare avec la même requête vue par Serveur-Web : quelles adresses ont changé en traversant le routeur, et lesquelles sont restées identiques ?', en: 'Go to Simulation and load http://www.school.edu in Alice\'s browser. In her Exchanges, click the “HTTP GET” line: name each envelope and its layer. Compare with the same request seen by Server-Web: which addresses changed when crossing the router, and which stayed the same?' },
      build: topo => buildExample(topo),
    },
  },
};
