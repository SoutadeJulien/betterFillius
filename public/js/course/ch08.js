// Chapitre 8 — Transport : ports, UDP et TCP
import { svg, txt, box, arrow, dev, C } from './kit.js';

// ---------- Schémas ----------

const diagEncap = L => svg(680, 196, `
  ${txt(20, 46, L.app, { anchor: 'start', weight: 700, size: 12, fill: C.green })}
  ${box(330, 24, 320, 34, '#dcfce7', '#86efac', 6)}${txt(490, 46, L.data, { mono: true, size: 11, fill: '#166534' })}
  ${txt(20, 96, L.tr, { anchor: 'start', weight: 700, size: 12, fill: C.orange })}
  ${box(220, 74, 110, 34, '#ffedd5', '#fdba74', 6)}${txt(275, 96, '49152 → 80', { mono: true, size: 10.5, weight: 700, fill: '#9a3412' })}
  ${box(330, 74, 320, 34, '#dcfce7', '#86efac', 6)}${txt(490, 96, L.data2, { size: 11, fill: '#166534' })}
  ${txt(20, 146, L.net, { anchor: 'start', weight: 700, size: 12, fill: C.blue })}
  ${box(110, 124, 110, 34, '#dbeafe', '#93c5fd', 6)}${txt(165, 146, '.10 → .30', { mono: true, size: 10.5, weight: 700, fill: '#1e40af' })}
  ${box(220, 124, 430, 34, '#fff7ed', '#fdba74', 6)}${txt(435, 146, L.seg, { size: 11, fill: '#9a3412' })}
  ${txt(340, 184, L.note, { size: 11, fill: C.muted, italic: true })}
`);

const diagPorts = L => svg(680, 260, `
  ${box(330, 30, 320, 210, '#f8fafc', '#94a3b8', 12)}${txt(490, 56, L.building, { weight: 700 })}${txt(490, 76, '192.168.1.2', { mono: true, size: 12, fill: C.muted })}
  ${[[360, '53', 'DNS', C.purple], [460, '67', 'DHCP', C.orange], [560, '80', 'Web', C.green]].map(([x, p, n, col]) => `
    ${box(x, 100, 70, 110, col + '1a', col, 8)}${box(x + 20, 150, 30, 60, col, null, 3)}<circle cx="${x + 44}" cy="182" r="2.5" fill="#fff"/>
    ${txt(x + 35, 124, L.port + ' ' + p, { size: 11.5, weight: 700, fill: col })}${txt(x + 35, 142, n, { size: 11, fill: col })}`).join('')}
  ${dev('pc', 90, 130, 'Alice', '192.168.1.10')}
  ${arrow(130, 112, 585, 112, 'green', { bend: 70 })}
  ${txt(230, 210, L.req1, { size: 11, fill: C.slate })}${txt(230, 228, L.req2, { size: 11, fill: C.slate })}
`);

const diagSockets = L => {
  const line = (y, label, col) => `${arrow(104, y, 552, y, col, { dash: false })}${txt(330, y - 8, label, { mono: true, size: 10.5, weight: 700, fill: C[col] })}`;
  return svg(680, 220, `
  ${dev('pc', 64, 72, 'Alice', '', 44)}${dev('pc', 64, 168, 'Bob', '', 44)}
  ${line(54, '192.168.1.10:49152 → 192.168.1.30:80', 'blue')}
  ${line(92, '192.168.1.10:49153 → 192.168.1.30:80', 'teal')}
  ${line(168, '192.168.1.11:49152 → 192.168.1.30:80', 'purple')}
  ${box(560, 30, 100, 160, '#f0fdf4', '#86efac', 10)}${txt(610, 92, L.server, { weight: 700, size: 12 })}${txt(610, 112, '192.168.1.30', { mono: true, size: 10.5, fill: C.muted })}${txt(610, 130, L.port80, { size: 11, fill: C.green, weight: 700 })}
  ${txt(330, 130, L.note, { size: 11, fill: C.slate, italic: true })}
`);
};

// en-tête dessiné sur 32 bits (x de 100 à 580 : 15 px par bit)
const field = (bit, bits, y, label, fill, stroke, h = 30, sub) => {
  const x = 100 + bit * 15, w = bits * 15;
  return `${box(x, y, w, h, fill, stroke, 0)}${txt(x + w / 2, y + (sub ? h / 2 - 1 : h / 2 + 4), label, { size: 11.5, weight: 700, fill: '#0f172a' })}${sub ? txt(x + w / 2, y + h / 2 + 13, sub, { size: 10, fill: C.muted }) : ''}`;
};
const bitScale = y => `${txt(100, y, '0', { size: 10, fill: C.muted, mono: true })}${txt(340, y, '16', { size: 10, fill: C.muted, mono: true })}${txt(580, y, '31', { size: 10, fill: C.muted, mono: true })}`;

const diagUdp = L => svg(680, 170, `
  ${bitScale(22)}
  ${field(0, 16, 30, L.src, '#ffedd5', '#fdba74')}${field(16, 16, 30, L.dst, '#ffedd5', '#fdba74')}
  ${field(0, 16, 60, L.len, '#f1f5f9', '#cbd5e1')}${field(16, 16, 60, L.sum, '#f1f5f9', '#cbd5e1')}
  ${field(0, 32, 90, L.data, '#dcfce7', '#86efac', 40)}
  ${txt(592, 66, L.size, { anchor: 'start', size: 11, weight: 700, fill: C.orange })}
  ${txt(340, 158, L.note, { size: 11, fill: C.muted, italic: true })}
`);

const diagTcpHeader = L => svg(680, 290, `
  ${bitScale(22)}
  ${field(0, 16, 30, L.src, '#ffedd5', '#fdba74')}${field(16, 16, 30, L.dst, '#ffedd5', '#fdba74')}
  ${field(0, 32, 60, L.seq, '#dbeafe', '#93c5fd')}
  ${field(0, 32, 90, L.ack, '#dbeafe', '#93c5fd')}
  ${field(0, 4, 120, L.hl, '#f1f5f9', '#cbd5e1')}${field(4, 12, 120, L.flags, '#fef9c3', '#eab308', 30)}${field(16, 16, 120, L.win, '#ede9fe', '#c4b5fd')}
  ${field(0, 16, 150, L.sum, '#f1f5f9', '#cbd5e1')}${field(16, 16, 150, L.urg, '#f1f5f9', '#cbd5e1')}
  ${field(0, 32, 180, L.opt, '#f8fafc', '#cbd5e1')}
  ${field(0, 32, 210, L.data, '#dcfce7', '#86efac', 36)}
  ${txt(592, 116, L.size, { anchor: 'start', size: 11, weight: 700, fill: C.orange })}${txt(592, 132, L.size2, { anchor: 'start', size: 10.5, fill: C.muted })}
  ${txt(340, 272, L.flagList, { mono: true, size: 11, weight: 700, fill: '#a16207' })}
`);

const diagTcp = L => {
  const m = (y, dir, label, nums) => `${dir > 0 ? arrow(170, y, 510, y + 14, 'green', { dash: false }) : arrow(510, y, 170, y + 14, 'green', { dash: false })}${txt(340, y - 4, label, { size: 12, weight: 700, fill: C.green })}${txt(340, y + 30, nums, { mono: true, size: 10.5, fill: C.slate })}`;
  const st = (x, y, s, end) => txt(x, y, s, { anchor: end ? 'end' : 'start', mono: true, size: 10, fill: C.muted });
  return svg(680, 296, `
  ${dev('pc', 110, 45, L.client, '', 50)}${dev('server', 570, 45, L.server, '', 50)}
  <line x1="170" y1="88" x2="170" y2="250" stroke="#cbd5e1" stroke-width="2"/><line x1="510" y1="88" x2="510" y2="250" stroke="#cbd5e1" stroke-width="2"/>
  ${st(518, 100, 'LISTEN')}${st(162, 112, 'SYN-SENT', true)}${st(518, 176, 'SYN-RECEIVED')}${st(162, 186, 'ESTABLISHED', true)}${st(518, 236, 'ESTABLISHED')}
  ${m(105, 1, 'SYN — ' + L.syn, 'seq=1000')}${m(160, -1, 'SYN, ACK — ' + L.synack, 'seq=5000  ack=1001')}${m(215, 1, 'ACK — ' + L.ack, 'seq=1001  ack=5001')}
  ${box(190, 260, 300, 30, '#dcfce7', '#86efac', 8)}${txt(340, 280, L.open, { size: 12, weight: 700, fill: '#166534' })}
`);
};

const diagReliable = L => {
  const m = (y, dir, label, col, lost) => `${dir > 0 ? arrow(170, y, lost ? 380 : 510, y + (lost ? 6 : 14), col, { dash: !!lost }) : arrow(510, y, 170, y + 14, col, { dash: false })}${lost ? txt(392, y + 12, '💥', { size: 16, anchor: 'start' }) : ''}${txt(340, y - 3, label, { size: 11.5, weight: 700, fill: C[col] })}`;
  return svg(680, 300, `
  ${txt(170, 30, L.client, { weight: 700 })}${txt(510, 30, L.server, { weight: 700 })}
  <line x1="170" y1="40" x2="170" y2="290" stroke="#cbd5e1" stroke-width="2"/><line x1="510" y1="40" x2="510" y2="290" stroke="#cbd5e1" stroke-width="2"/>
  ${m(66, 1, L.p1, 'blue')}${m(106, -1, L.a1, 'green')}${m(146, 1, L.p2, 'red', true)}
  ${txt(182, 190, L.wait, { size: 11, fill: C.orange, anchor: 'start' })}
  ${m(216, 1, L.p2b, 'blue')}${m(256, -1, L.a2, 'green')}
`);
};

const diagWindow = L => {
  const cell = (i, fill, stroke) => `${box(60 + i * 70, 70, 66, 36, fill, stroke, 5)}${txt(93 + i * 70, 93, String(i + 1), { size: 12, weight: 700, fill: '#0f172a' })}`;
  const cols = [['#bbf7d0', '#22c55e'], ['#bbf7d0', '#22c55e'], ['#fed7aa', '#f97316'], ['#fed7aa', '#f97316'], ['#bfdbfe', '#3b82f6'], ['#bfdbfe', '#3b82f6'], ['#e2e8f0', '#94a3b8'], ['#e2e8f0', '#94a3b8']];
  return svg(680, 190, `
  ${txt(340, 22, L.title, { weight: 700, size: 12.5 })}
  ${cols.map(([f, s], i) => cell(i, f, s)).join('')}
  <path d="M200 60 V52 H476 V60" fill="none" stroke="#a855f7" stroke-width="2"/>${txt(338, 46, L.win, { size: 11.5, weight: 700, fill: C.purple })}
  ${txt(128, 128, L.c1, { size: 11, weight: 700, fill: C.green })}${txt(268, 128, L.c2, { size: 11, weight: 700, fill: C.orange })}${txt(408, 128, L.c3, { size: 11, weight: 700, fill: C.blue })}${txt(548, 128, L.c4, { size: 11, weight: 700, fill: C.muted })}
  ${txt(128, 144, L.c1b, { size: 10.5, fill: C.muted })}${txt(268, 144, L.c2b, { size: 10.5, fill: C.muted })}${txt(408, 144, L.c3b, { size: 10.5, fill: C.muted })}${txt(548, 144, L.c4b, { size: 10.5, fill: C.muted })}
  ${txt(340, 176, L.note, { size: 11, fill: C.slate, italic: true })}
`);
};

const diagClose = L => {
  const m = (y, dir, label, col = 'slate') => `${dir > 0 ? arrow(170, y, 510, y + 14, col, { dash: false }) : arrow(510, y, 170, y + 14, col, { dash: false })}${txt(340, y - 4, label, { size: 12, weight: 700, fill: C[col] })}`;
  return svg(680, 290, `
  ${txt(170, 26, L.a, { weight: 700 })}${txt(510, 26, L.b, { weight: 700 })}
  <line x1="170" y1="36" x2="170" y2="270" stroke="#cbd5e1" stroke-width="2"/><line x1="510" y1="36" x2="510" y2="270" stroke="#cbd5e1" stroke-width="2"/>
  ${m(62, 1, '1. FIN — ' + L.f1, 'red')}${m(112, -1, '2. ACK — ' + L.f2)}
  ${txt(340, 160, L.half, { size: 11, fill: C.muted, italic: true })}
  ${m(192, -1, '3. FIN — ' + L.f3, 'red')}${m(242, 1, '4. ACK — ' + L.f4)}
  ${txt(160, 276, 'TIME-WAIT', { anchor: 'end', mono: true, size: 10, fill: C.muted })}${txt(520, 276, 'CLOSED', { anchor: 'start', mono: true, size: 10, fill: C.muted })}
`);
};

const diagRst = L => svg(680, 180, `
  ${dev('pc', 90, 80, 'Alice', '192.168.1.10', 50)}${dev('server', 590, 80, L.server, '192.168.1.30', 50)}
  ${arrow(130, 62, 548, 62, 'green', { dash: false })}${txt(340, 52, L.syn, { size: 11.5, weight: 700, fill: C.green })}
  ${arrow(548, 100, 130, 100, 'red', { dash: false })}${txt(340, 122, L.rst, { size: 11.5, weight: 700, fill: C.red })}
  ${box(150, 140, 380, 30, '#fef2f2', '#fca5a5', 8)}${txt(340, 160, L.msg, { size: 11, fill: '#991b1b' })}
`);

// ---------- Quiz ----------

const quizFr = [
  { q: 'Le navigateur d\'Alice ouvre une connexion depuis le port 49152 vers le port 80 du serveur. Le port 49152 est…', a: ['un port bien connu, réservé au web', 'un port dynamique (éphémère), choisi par le système pour cette connexion', 'le port du DNS'], ok: 1, why: 'Les ports bien connus (0 à 1023) sont ceux des services, comme 80. Le client prend un port temporaire dans la plage dynamique (49152 à 65535), juste le temps de la conversation.' },
  { q: 'Dans quel ordre se déroule la poignée de main TCP ?', a: ['SYN, ACK, FIN', 'SYN, SYN-ACK, ACK', 'ACK, SYN, SYN-ACK'], ok: 1, why: 'Le client demande (SYN), le serveur accepte et demande à son tour (SYN-ACK), le client confirme (ACK).' },
  { q: 'Un client envoie 100 octets de données avec seq=1001. Quel numéro ack le serveur renvoie-t-il s\'il a tout reçu ?', a: ['1001', '1100', '1101'], ok: 2, why: 'L\'ack indique le prochain octet attendu : les octets 1001 à 1100 sont arrivés, le serveur attend donc le 1101.' },
  { q: 'Le serveur répond RST (« connexion refusée »). Qu\'en déduis-tu ?', a: ['Le serveur est injoignable', 'La machine est joignable, mais aucun service n\'écoute sur ce port', 'Un paquet a été perdu'], ok: 1, why: 'Pour envoyer un RST, la machine a bien reçu le SYN : le réseau marche. Simplement, rien n\'écoute derrière ce port.' },
  { q: 'Pour un appel vidéo en direct, pourquoi préfère-t-on UDP ?', a: ['Parce qu\'il est plus fiable', 'Parce qu\'une image perdue gêne moins qu\'une image en retard, et UDP ne retarde rien pour retransmettre', 'Parce que TCP ne sait pas transporter de vidéo'], ok: 1, why: 'TCP attendrait le morceau perdu avant de livrer la suite : la vidéo se figerait. En direct, mieux vaut sauter une image et continuer.' },
];
const quizEn = [
  { q: 'Alice\'s browser opens a connection from port 49152 to the server\'s port 80. Port 49152 is…', a: ['a well-known port, reserved for the web', 'a dynamic (ephemeral) port, picked by the system for this connection', 'the DNS port'], ok: 1, why: 'Well-known ports (0 to 1023) belong to services, like 80. The client takes a temporary port in the dynamic range (49152 to 65535), just for the length of the conversation.' },
  { q: 'In what order does the TCP handshake happen?', a: ['SYN, ACK, FIN', 'SYN, SYN-ACK, ACK', 'ACK, SYN, SYN-ACK'], ok: 1, why: 'The client asks (SYN), the server accepts and asks in turn (SYN-ACK), the client confirms (ACK).' },
  { q: 'A client sends 100 bytes of data with seq=1001. Which ack number does the server send back if it got everything?', a: ['1001', '1100', '1101'], ok: 2, why: 'The ack gives the next byte expected: bytes 1001 to 1100 arrived, so the server expects byte 1101.' },
  { q: 'The server answers RST (“connection refused”). What do you deduce?', a: ['The server is unreachable', 'The machine is reachable, but no service is listening on that port', 'A packet was lost'], ok: 1, why: 'To send a RST, the machine did receive the SYN: the network works. There\'s simply nothing listening behind that port.' },
  { q: 'For a live video call, why is UDP preferred?', a: ['Because it\'s more reliable', 'Because a lost frame hurts less than a late one, and UDP delays nothing to retransmit', 'Because TCP can\'t carry video'], ok: 1, why: 'TCP would wait for the lost piece before delivering the rest: the video would freeze. Live, it\'s better to skip a frame and carry on.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'role', title: 'À quoi sert la couche transport ?', html: () => `
<p class="lead">Jusqu'ici, on a appris à amener un paquet jusqu'à la bonne <b>machine</b> : la MAC pour le saut local, l'IP pour traverser les réseaux, les routeurs pour choisir le chemin. Mais une machine n'est pas le bout du voyage. Ce qui veut les données, c'est un <b>programme</b> : ton navigateur, ta messagerie, un service DNS.</p>
<p>Prends ton ordinateur à un instant donné : un onglet charge une page, un autre joue une vidéo, ta messagerie attend des messages, et le système vérifie les mises à jour. Tous ces paquets arrivent à la <b>même adresse IP</b>. Qui décide lequel va à quel programme ? Et si un paquet se perd en route, qui s'en rend compte ? Ce n'est pas le rôle d'IP : IP livre « au mieux », sans garantie, et ne connaît que des machines. C'est le travail de la <b>couche transport</b>, la couche 4 du modèle en couches (on y reviendra au chapitre 10).</p>

<h3>Ses trois missions</h3>
<ol class="steps"><li><b>Distribuer aux bons programmes.</b> Chaque programme qui communique est identifié par un <b>numéro de port</b>. Le paquet arrive à la machine grâce à l'IP, puis au bon programme grâce au port. On appelle ça le <b>multiplexage</b> : plusieurs conversations partagent la même adresse IP sans se mélanger.</li>
<li><b>Découper et remettre en ordre.</b> Une page web de 2 Mo ne tient pas dans un seul paquet : sur Ethernet, un paquet transporte au plus environ 1 500 octets. Avec TCP, la couche transport découpe les données en morceaux, et le destinataire les réassemble, dans le bon ordre (UDP, lui, laisse ce travail à l'application).</li>
<li><b>Fiabiliser, si on le demande.</b> Vérifier que tout est arrivé, renvoyer ce qui s'est perdu, ralentir si le destinataire est débordé. Cette mission est optionnelle : certaines applications la veulent, d'autres préfèrent s'en passer pour aller plus vite.</li></ol>

<h3>L'emballage</h3>
<p>Comme à chaque couche, la couche transport ajoute son propre <b>en-tête</b> devant les données de l'application. Le tout est ensuite glissé dans un paquet IP, lui-même glissé dans une trame Ethernet. C'est l'<b>encapsulation</b> :</p>
${diagEncap({ app: 'Application', data: 'GET /index.html', tr: 'Transport', data2: 'données de l\'application', net: 'Réseau (IP)', seg: 'segment TCP ou datagramme UDP', note: 'Chaque couche ajoute son en-tête devant ce que lui confie la couche du dessus.' })}
<p>Le bloc produit par la couche transport porte un nom : un <b>segment</b> pour TCP, un <b>datagramme</b> pour UDP. Sur le schéma, l'en-tête transport contient les deux numéros de port, source et destination. L'en-tête IP, lui, contient les deux adresses IP.</p>

<h3>Deux protocoles, deux philosophies</h3>
<p>La couche transport propose deux protocoles principaux, et toute la suite du chapitre tourne autour d'eux :</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Ports</b></td><td class="ok">oui</td><td class="ok">oui</td></tr>
<tr><td><b>Connexion préalable</b></td><td>non : on envoie directement</td><td>oui : poignée de main d'abord</td></tr>
<tr><td><b>Vérifie que tout arrive</b></td><td class="ko">non</td><td class="ok">oui, et renvoie ce qui manque</td></tr>
<tr><td><b>Remet dans l'ordre</b></td><td class="ko">non</td><td class="ok">oui</td></tr></table>
<p>Tu as déjà croisé les deux sans le savoir : le DNS et le DHCP utilisent <b>UDP</b>, le web utilise <b>TCP</b>. On verra pourquoi.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>IP amène le paquet à la bonne <b>machine</b> ; la couche transport l'amène au bon <b>programme</b>, grâce aux <b>ports</b>.</li>
<li>Avec TCP, elle découpe aussi les données, les remet en ordre et garantit qu'elles arrivent toutes.</li>
<li>Deux protocoles : <b>UDP</b> (simple et rapide) et <b>TCP</b> (fiable).</li></ul></div>` },
    {
      id: 'ports', title: 'Les ports et les sockets', html: () => `
<p>Un serveur fait souvent plusieurs métiers à la fois : il peut héberger un DNS, un DHCP et un site web. Quand un paquet arrive à son adresse IP, comment sait-il à quel service le donner ? Il regarde le <b>port de destination</b>.</p>
${diagPorts({ building: 'Serveur', port: 'port', req1: 'IP 192.168.1.2 = l\'immeuble', req2: 'port 80 = la porte du service web' })}
<p>Un port est un simple <b>numéro</b>, codé sur 16 bits : il va donc de 0 à 65 535. Chaque service « écoute » sur un port précis : il a dit au système « tout ce qui arrive sur le port 80, c'est pour moi ». L'adresse IP mène à l'immeuble, le port désigne la porte.</p>

<h3>Les trois plages</h3>
<p>Les 65 536 numéros ne sont pas utilisés n'importe comment. Un organisme international, l'IANA, les répartit en trois plages :</p>
<table class="cmp"><tr><th>Plage</th><th>Nom</th><th>Pour qui ?</th></tr>
<tr><td><code>0 – 1023</code></td><td><b>ports bien connus</b></td><td>les services standard : web, DNS, e-mail… Sous Linux, il faut en principe des droits d'administrateur pour écouter sur ces ports (Windows et les macOS récents ne l'exigent pas).</td></tr>
<tr><td><code>1024 – 49151</code></td><td><b>ports enregistrés</b></td><td>des applications précises qui ont demandé leur numéro (bases de données, jeux, bureau à distance…).</td></tr>
<tr><td><code>49152 – 65535</code></td><td><b>ports dynamiques</b> (éphémères)</td><td>les ports temporaires que prennent les clients, le temps d'une conversation.</td></tr></table>
<p>Certains systèmes utilisent une autre plage pour leurs ports temporaires (Linux, par exemple, part par défaut de 32768), mais l'idée est la même. Le simulateur, lui, commence à 49152 et augmente de 1 à chaque nouvelle conversation.</p>

<h3>Les ports à connaître</h3>
<table class="cmp"><tr><th>Port</th><th>Service</th><th>Transport</th><th>À quoi ça sert</th></tr>
<tr><td>20, 21</td><td>FTP</td><td>TCP</td><td>transfert de fichiers</td></tr>
<tr><td>22</td><td>SSH</td><td>TCP</td><td>administration à distance, chiffrée</td></tr>
<tr><td>23</td><td>Telnet</td><td>TCP</td><td>administration à distance, en clair (à éviter)</td></tr>
<tr><td>25</td><td>SMTP</td><td>TCP</td><td>envoi d'e-mails entre serveurs</td></tr>
<tr><td>53</td><td>DNS</td><td>UDP (et TCP)</td><td>traduction des noms (chapitre 6)</td></tr>
<tr><td>67, 68</td><td>DHCP</td><td>UDP</td><td>configuration automatique (chapitre 7)</td></tr>
<tr><td>69</td><td>TFTP</td><td>UDP</td><td>transfert de fichiers simplifié (configurations de routeurs)</td></tr>
<tr><td>80</td><td>HTTP</td><td>TCP</td><td>le web (chapitre 9)</td></tr>
<tr><td>110 / 143</td><td>POP3 / IMAP</td><td>TCP</td><td>relever ses e-mails</td></tr>
<tr><td>123</td><td>NTP</td><td>UDP</td><td>mise à l'heure des machines</td></tr>
<tr><td>161</td><td>SNMP</td><td>UDP</td><td>supervision des équipements</td></tr>
<tr><td>443</td><td>HTTPS</td><td>TCP (et UDP)</td><td>le web chiffré</td></tr>
<tr><td>3389</td><td>RDP</td><td>TCP</td><td>bureau à distance Windows</td></tr></table>
<p>Pas besoin de tout apprendre d'un coup : 53, 67/68, 80 et 443 sont les indispensables, et tu les retrouveras sans cesse (notamment dans les règles de pare-feu, chapitre 13). Dans le simulateur, les services disponibles sont DNS (53), DHCP (67/68) et web (80).</p>

<h3>Le socket : IP + port</h3>
<p>La combinaison d'une adresse IP et d'un port s'appelle un <b>socket</b>, et s'écrit avec deux-points : <code>192.168.1.30:80</code> veut dire « le port 80 de la machine 192.168.1.30 ». Une conversation a deux bouts, donc deux sockets : celui du client et celui du serveur.</p>
<p>Voici le point qui rend tout ça puissant : <b>une conversation est identifiée par ses deux sockets à la fois</b> (plus le protocole). Regarde trois connexions vers le même serveur web :</p>
${diagSockets({ server: 'Serveur web', port80: 'port 80', note: 'Même destination, mais aucune paire de sockets identique.' })}
<ul><li>Alice ouvre deux onglets vers le même site. Son système donne un port différent à chacun : 49152 et 49153. Le serveur voit deux conversations distinctes.</li>
<li>Bob utilise lui aussi le port 49152, par hasard. Aucun problème : son adresse IP est différente, donc la paire de sockets aussi.</li>
<li>Côté serveur, les trois conversations arrivent sur le même port 80. Le serveur les distingue grâce à l'autre bout.</li></ul>
<p>C'est comme ça qu'un serveur web répond à des milliers de visiteurs en même temps sur un seul port. Sur ton ordinateur, la commande <code>netstat -an</code> (sous Windows ; sous Linux on utilise plutôt <code>ss -an</code>, voir le chapitre 15) liste toutes les conversations en cours avec leurs deux sockets ; elle n'existe pas dans le simulateur, mais l'onglet Échanges affiche les ports de chaque paquet.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un port est un numéro de 0 à 65 535. Bien connus : 0-1023 ; enregistrés : 1024-49151 ; dynamiques : 49152-65535.</li>
<li>Le serveur écoute sur un port fixe ; le client prend un port temporaire.</li>
<li>Socket = IP + port. Une conversation est identifiée par ses <b>deux</b> sockets, ce qui permet à des milliers de conversations de coexister.</li></ul></div>` },
    {
      id: 'udp', title: 'UDP : simple et rapide', html: () => `
<p><b>UDP</b> (<i>User Datagram Protocol</i>) est le plus simple des deux protocoles de transport. Il fait le strict minimum : ajouter les ports, et c'est presque tout. Pas de connexion préalable, pas d'accusé de réception, pas de renvoi en cas de perte. On envoie, et on espère que ça arrive.</p>
<p>Dit comme ça, ça a l'air d'un défaut. En réalité, c'est un choix, et il a de vrais avantages.</p>

<h3>L'en-tête UDP</h3>
${diagUdp({ src: 'Port source', dst: 'Port destination', len: 'Longueur', sum: 'Somme de contrôle', data: 'Données de l\'application', size: '8 octets', note: 'Une ligne = 32 bits (4 octets). L\'en-tête UDP tient en deux lignes.' })}
<p>L'en-tête UDP ne contient que <b>quatre champs</b>, de 16 bits chacun, soit <b>8 octets</b> au total :</p>
<ul><li><b>Port source</b> : le port de l'émetteur, pour savoir où renvoyer la réponse.</li>
<li><b>Port destination</b> : le service visé (53 pour le DNS, par exemple).</li>
<li><b>Longueur</b> : la taille du datagramme, en-tête compris, en octets.</li>
<li><b>Somme de contrôle</b> (<i>checksum</i>) : un calcul sur le contenu, qui permet au destinataire de détecter un datagramme abîmé en route. S'il est abîmé, il est simplement jeté : UDP ne demande pas de renvoi.</li></ul>
<p>Pour comparer : l'en-tête TCP fait au minimum 20 octets, avec beaucoup plus de champs. Pour une petite question DNS de quelques dizaines d'octets, la différence compte.</p>

<h3>Un exemple travaillé : une requête DNS</h3>
<p>Dans le simulateur, quand Alice (192.168.1.10) demande l'adresse de <code>www.monsite.fr</code>, clique sur la requête dans l'onglet Échanges. Tu verras quelque chose comme :</p>
<ul><li>couche IP : source <code>192.168.1.10</code>, destination <code>192.168.1.2</code>, protocole UDP ;</li>
<li>couche UDP : port source <code>49152</code>, port destination <code>53</code> ;</li>
<li>couche DNS : la question.</li></ul>
<p>La réponse fait le chemin inverse : du port <code>53</code> du serveur vers le port <code>49152</code> d'Alice. C'est ce port source qui permet au système d'Alice de remettre la réponse au bon programme. Une question, une réponse, aucune cérémonie. Si la réponse ne revient pas, c'est le programme lui-même qui décide quoi faire : le client DNS du simulateur attend quelques secondes, puis affiche « le serveur DNS ne répond pas ».</p>

<h3>Quand choisir UDP ?</h3>
<ul><li><b>Les petits échanges question-réponse</b> : DNS, NTP (l'heure), SNMP. Ouvrir une connexion TCP coûterait plus cher que l'échange lui-même. Si la réponse ne vient pas, on repose la question, voilà tout.</li>
<li><b>Le temps réel</b> : appels audio et vidéo, jeux en ligne, retransmissions en direct. Une donnée qui arrive en retard ne sert plus à rien : la voix de ton ami il y a une seconde n'a plus d'intérêt. Mieux vaut perdre un fragment que tout figer en attendant son renvoi.</li>
<li><b>Les envois à plusieurs destinataires</b> : le broadcast (comme le DISCOVER du DHCP) et le multicast ne sont possibles qu'en UDP. TCP, lui, relie toujours exactement deux machines.</li></ul>
<p>Petit détail moderne : le protocole <b>QUIC</b>, utilisé par HTTP/3 (une version récente du web), est construit au-dessus d'UDP. Il réimplémente sa propre fiabilité, à sa façon. Comme quoi UDP sert aussi de fondation légère sur laquelle on bâtit ce dont on a besoin.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>UDP = ports + longueur + somme de contrôle. En-tête de <b>8 octets</b>.</li>
<li>Ni connexion, ni accusé de réception, ni renvoi, ni remise en ordre.</li>
<li>Idéal pour les petites questions-réponses, le temps réel et le broadcast. Utilisé par DNS et DHCP.</li></ul></div>` },
    {
      id: 'tcpudp', title: 'TCP : l\'en-tête et la poignée de main', html: () => `
<p><b>TCP</b> (<i>Transmission Control Protocol</i>) fait tout ce qu'UDP ne fait pas. Il garantit que les données arrivent <b>toutes</b>, <b>une seule fois</b>, et <b>dans l'ordre</b>, même si le réseau en dessous perd, duplique ou mélange des paquets. Pour y arriver, il lui faut un en-tête bien plus riche, et une conversation organisée : une <b>connexion</b>.</p>

<h3>L'en-tête TCP</h3>
${diagTcpHeader({ src: 'Port source', dst: 'Port destination', seq: 'Numéro de séquence', ack: 'Numéro d\'accusé de réception', hl: 'Lg', flags: 'Réservé + drapeaux', win: 'Fenêtre', sum: 'Somme de contrôle', urg: 'Pointeur urgent', opt: 'Options (facultatives)', data: 'Données', size: '20 octets', size2: 'minimum', flagList: 'Drapeaux : SYN · ACK · FIN · RST · PSH · URG' })}
<p>Pas de panique devant ce tableau, on ne va regarder que les champs qui comptent :</p>
<ul><li><b>Ports source et destination</b> : exactement comme UDP.</li>
<li><b>Numéro de séquence</b> (<code>seq</code>) : la position, dans le flux de données, du premier octet de ce segment. C'est ce qui permet de remettre les morceaux dans l'ordre et de repérer les trous.</li>
<li><b>Numéro d'accusé de réception</b> (<code>ack</code>) : « j'ai bien reçu tout ce qui précède, j'attends maintenant l'octet numéro… ».</li>
<li><b>Fenêtre</b> : combien d'octets le destinataire est prêt à recevoir d'un coup (leçon suivante).</li>
<li><b>Drapeaux</b> (<i>flags</i>) : des bits qui disent quel genre de segment c'est.</li></ul>

<h3>Les drapeaux</h3>
<table class="cmp"><tr><th>Drapeau</th><th>Nom</th><th>Signification</th></tr>
<tr><td><b>SYN</b></td><td>synchronize</td><td>« je veux ouvrir une connexion, voici mon numéro de séquence de départ »</td></tr>
<tr><td><b>ACK</b></td><td>acknowledgment</td><td>« le champ ack est valable » : présent sur presque tous les segments, sauf le tout premier</td></tr>
<tr><td><b>FIN</b></td><td>finish</td><td>« j'ai fini d'envoyer, je veux fermer »</td></tr>
<tr><td><b>RST</b></td><td>reset</td><td>« stop, cette connexion n'existe pas ou est refusée »</td></tr>
<tr><td><b>PSH</b></td><td>push</td><td>« transmets ces données à l'application sans attendre »</td></tr></table>
<p>Un segment peut porter plusieurs drapeaux à la fois. Dans l'onglet Échanges du simulateur, tu verras par exemple <code>SYN,ACK</code> ou <code>PSH,ACK</code> (des données, avec un accusé de réception au passage).</p>

<h3>La poignée de main en 3 temps</h3>
<p>Avant d'échanger la moindre donnée, les deux machines doivent se mettre d'accord : chacune annonce son <b>numéro de séquence de départ</b>, et chacune confirme avoir reçu celui de l'autre. Trois segments suffisent :</p>
${diagTcp({ client: 'Client', server: 'Serveur web', syn: '« On peut parler ? »', synack: '« Oui, et toi tu m\'entends ? »', ack: '« Oui ! »', open: 'Connexion ouverte : la page peut circuler' })}
<ol class="steps"><li><b>SYN</b>, du client vers le port 80 du serveur, avec <code>seq=1000</code> : « je voudrais ouvrir une connexion, je numéroterai mes octets à partir de 1000 ».</li>
<li><b>SYN,ACK</b>, du serveur : <code>seq=5000</code>, <code>ack=1001</code>. Il accepte, annonce son propre numéro de départ (5000), et accuse réception du SYN. Pourquoi 1001 et pas 1000 ? Parce que le SYN « compte » pour un octet : le prochain attendu est donc le 1001.</li>
<li><b>ACK</b>, du client : <code>seq=1001</code>, <code>ack=5001</code>. Il accuse réception du SYN du serveur. Les deux côtés savent maintenant que l'autre les entend : la connexion est <b>établie</b>.</li></ol>
<p>Les numéros de départ ne sont pas 0 : ils sont tirés au hasard à chaque connexion, pour éviter qu'un vieux segment d'une connexion précédente soit pris pour un segment de la nouvelle, et pour compliquer la tâche d'un attaquant qui voudrait injecter de faux segments. Dans le simulateur, le client part d'un nombre entre 1000 et 1999, le serveur d'un nombre entre 5000 et 5999 : les tiens seront donc un peu différents de l'exemple.</p>
<p>Sur les côtés du schéma, tu vois les <b>états</b> de chaque machine : le serveur attend en <code>LISTEN</code> (« j'écoute »), le client passe en <code>SYN-SENT</code> après son SYN, le serveur en <code>SYN-RECEIVED</code>, et tous deux finissent en <code>ESTABLISHED</code> (« établie »). Ces noms apparaissent dans les outils comme <code>netstat</code>.</p>
<div class="analogy"><b>📞 Pourquoi trois messages, et pas deux ?</b><br>Au téléphone : « Allô, tu m'entends ? » – « Oui, je t'entends, et toi ? » – « Oui ! ». Avec seulement deux messages, le serveur saurait que le client l'entend… mais pas que lui-même est entendu. Le troisième message le lui confirme.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>En-tête TCP : 20 octets minimum. Champs clés : ports, <code>seq</code>, <code>ack</code>, fenêtre, drapeaux.</li>
<li>Drapeaux : SYN (ouvrir), ACK (accusé valable), FIN (fermer), RST (refuser), PSH (livrer tout de suite).</li>
<li>Poignée de main : <b>SYN → SYN,ACK → ACK</b>. Chaque côté annonce son numéro de départ et confirme celui de l'autre.</li></ul></div>` },
    {
      id: 'reliable', title: 'Comment TCP ne perd rien', html: () => `
<p>Sur un vrai réseau, des paquets se perdent : un câble abîmé, un routeur débordé qui jette ce qu'il ne peut pas traiter, du Wi‑Fi perturbé. Pourtant, une page web n'arrive jamais avec un paragraphe manquant, et un fichier téléchargé n'a jamais un trou au milieu. C'est le travail de TCP, grâce aux numéros <code>seq</code> et <code>ack</code>.</p>

<h3>Numéroter les octets, pas les paquets</h3>
<p>TCP numérote chaque <b>octet</b> envoyé. Le <code>seq</code> d'un segment, c'est le numéro de son premier octet. L'<code>ack</code> renvoyé par l'autre côté, c'est le numéro du <b>prochain octet attendu</b>, ce qui veut dire « j'ai tout reçu jusqu'à celui d'avant ».</p>
<p><b>Exemple travaillé</b>, avec les numéros de la poignée de main précédente (client à 1001, serveur à 5001) :</p>
<ol class="steps"><li>Le navigateur envoie sa requête HTTP, longue de 34 octets : <code>PSH,ACK seq=1001 ack=5001</code>. Ses octets portent les numéros 1001 à 1034.</li>
<li>Le serveur a tout reçu. Le prochain octet qu'il attend est donc le 1001 + 34 = <b>1035</b>. Il répond avec la page, disons 300 octets : <code>PSH,ACK seq=5001 ack=1035</code>. Ses octets vont de 5001 à 5300.</li>
<li>Le navigateur accuse réception : prochain octet attendu, 5001 + 300 = <b>5301</b>.</li></ol>
<p>Tu remarques que le serveur n'envoie pas un accusé de réception à part : il le glisse dans le segment qui contient sa réponse. C'est fréquent, et c'est pour ça que presque tous les segments portent le drapeau ACK. Dans le simulateur, ouvre l'onglet Échanges après avoir chargé une page : tu peux refaire exactement ce calcul avec tes propres numéros.</p>

<h3>Perte et retransmission</h3>
${diagReliable({ client: 'Serveur web', server: 'Navigateur', p1: 'morceau n°1', a1: 'ACK : « reçu jusqu\'au n°1 »', p2: 'morceau n°2', wait: 'pas d\'accusé… on attend, puis on renvoie', p2b: 'morceau n°2 (renvoyé)', a2: 'ACK : « reçu jusqu\'au n°2 »' })}
<ul><li>Quand l'émetteur envoie un segment, il lance un <b>minuteur</b>. Si l'accusé de réception n'arrive pas avant la fin du minuteur, il considère le segment comme perdu et le <b>renvoie</b>.</li>
<li>Le destinataire, lui, voit grâce aux numéros s'il lui manque un morceau. Si le morceau n°3 arrive avant le n°2, il garde le n°3 de côté, et continue d'accuser « j'attends le n°2 ». Ces accusés répétés servent aussi d'alerte : quand l'émetteur reçoit trois accusés en double (le même ack répété trois fois après l'original), il renvoie le morceau manquant sans attendre la fin du minuteur.</li>
<li>Si un morceau arrive en double (renvoyé alors que l'original était juste en retard), les numéros permettent de repérer le doublon et de l'ignorer.</li></ul>

<h3>Le contrôle de flux : la fenêtre</h3>
<p>Imagine un serveur très rapide qui envoie à un vieux téléphone lent. Si le serveur envoie tout d'un coup, le téléphone déborde et doit jeter ce qu'il ne peut pas stocker. Pour éviter ça, chaque côté annonce dans le champ <b>fenêtre</b> combien d'octets il peut encore accepter. L'émetteur peut envoyer jusqu'à cette quantité <b>sans attendre</b> d'accusé de réception, mais pas plus.</p>
${diagWindow({ title: 'Une fenêtre de 4 000 octets, en segments de 1 000', win: 'fenêtre annoncée : 4 000 octets', c1: 'acquittés', c1b: 'reçus, confirmés', c2: 'envoyés', c2b: 'en attente d\'ack', c3: 'envoyables', c3b: 'sans attendre', c4: 'interdits', c4b: 'hors fenêtre', note: 'À chaque ack, la fenêtre glisse vers la droite : c\'est la « fenêtre glissante ».' })}
<p>Ici, les segments 1 et 2 sont confirmés. La fenêtre de 4 000 octets couvre les segments 3 à 6 : 3 et 4 sont partis, 5 et 6 peuvent partir tout de suite, 7 et 8 devront attendre. Quand l'ack du segment 3 arrive, la fenêtre avance d'un cran et le 7 devient envoyable. Si le destinataire est saturé, il peut annoncer une fenêtre de 0 : l'émetteur se met en pause jusqu'à nouvel ordre.</p>
<p>À ne pas confondre avec le <b>contrôle de congestion</b> : là, il ne s'agit plus de protéger le destinataire, mais le <b>réseau</b>. TCP commence prudemment, accélère tant que tout va bien, et ralentit nettement dès qu'il constate des pertes, signe qu'un routeur quelque part est débordé. C'est grâce à ça que des millions de connexions partagent Internet sans le saturer.</p>
<div class="keypoint"><b>Le prix à payer</b><br>Toute cette mécanique a un coût : une poignée de main avant de commencer, des accusés de réception, de l'attente quand un morceau manque (la suite est retenue tant qu'il n'est pas arrivé). Pour un fichier ou une page web, c'est exactement ce qu'on veut. Pour un appel vidéo, c'est gênant : on préfère alors UDP.</div>
<p class="small">Le simulateur ne perd jamais de paquet et ne gère pas de fenêtre, mais tu peux y suivre les numéros <code>seq</code> et <code>ack</code> dans le détail de chaque segment.</p>` },
    {
      id: 'close', title: 'Fermer une connexion, ou la refuser', html: () => `
<p>Une connexion TCP qui a fini son travail doit être fermée proprement, pour que chaque côté sache que l'autre n'enverra plus rien et puisse libérer ce qu'il avait réservé. Et quand quelqu'un demande une connexion vers un port où personne n'écoute, il faut le lui dire. Ce sont les rôles de <b>FIN</b> et de <b>RST</b>.</p>

<h3>La fermeture en 4 temps</h3>
<p>Une connexion TCP fonctionne dans les deux sens, comme deux tuyaux indépendants. Chaque côté ferme <b>son</b> sens d'envoi séparément. D'où quatre messages :</p>
${diagClose({ a: 'A (le client)', b: 'B (le serveur)', f1: '« j\'ai fini d\'envoyer »', f2: '« bien reçu »', half: 'B peut encore envoyer des données à A (fermeture à moitié)', f3: '« moi aussi, j\'ai fini »', f4: '« bien reçu, au revoir »' })}
<ol class="steps"><li>A envoie <b>FIN</b> : « je n'ai plus rien à envoyer ».</li>
<li>B répond <b>ACK</b> : « c'est noté ». À ce stade, le sens A → B est fermé, mais B peut encore finir d'envoyer ce qu'il avait en cours.</li>
<li>Quand B a fini, il envoie à son tour <b>FIN</b>.</li>
<li>A répond <b>ACK</b>. La connexion est fermée des deux côtés.</li></ol>
<p>Après le dernier ACK, A attend encore un peu (l'état <code>TIME-WAIT</code>, de 30 secondes à quelques minutes selon les systèmes : 60 secondes sous Linux, par exemple) avant d'oublier complètement la connexion : si son dernier ACK s'était perdu, B renverrait son FIN, et A doit encore être là pour y répondre.</p>
<p>Comme pour le SYN, un FIN « compte » pour un octet dans la numérotation : l'ACK qui y répond vaut donc le <code>seq</code> du FIN + 1.</p>

<h3>Ce que montre le simulateur : 3 segments au lieu de 4</h3>
<p>Souvent, B n'a plus rien à envoyer au moment où il reçoit le FIN de A. Il peut alors regrouper les étapes 2 et 3 dans un seul segment, qui porte à la fois l'accusé de réception et son propre FIN : <code>FIN,ACK</code>. C'est ce que fait le serveur du simulateur. Avec les numéros de la leçon précédente :</p>
<ol class="steps"><li>Le navigateur : <code>FIN,ACK seq=1035 ack=5301</code> (le drapeau ACK est là car, depuis la poignée de main, presque tous les segments en portent un).</li>
<li>Le serveur : <code>FIN,ACK seq=5301 ack=1036</code>, son accusé du FIN (1035 + 1) et son propre FIN en un seul segment.</li>
<li>Le navigateur : <code>ACK seq=1036 ack=5302</code>. Terminé.</li></ol>
<p>Ce n'est pas une contradiction avec la fermeture en 4 temps : les quatre étapes sont bien là, deux d'entre elles voyagent simplement dans le même segment.</p>

<h3>RST : « personne ici »</h3>
${diagRst({ server: 'Serveur', syn: 'SYN vers le port 80', rst: 'RST,ACK : « rien n\'écoute ici »', msg: 'Navigateur : « connexion refusée par 192.168.1.30 »' })}
<p>Que se passe-t-il si Alice envoie un SYN vers le port 80 d'une machine où aucun serveur web ne tourne ? La machine reçoit bien le segment, mais aucun programme n'écoute sur ce port. Elle répond immédiatement par un segment <b>RST</b> (dans le simulateur, <code>RST,ACK</code>) : « cette connexion n'existe pas ». Le navigateur affiche alors une erreur de connexion refusée.</p>
<p>RST sert aussi à couper brutalement une connexion en cours, par exemple quand un programme plante ou reçoit un segment qui ne correspond à aucune connexion connue. Contrairement à FIN, il n'y a pas de politesse : pas d'accusé de réception, la connexion est abandonnée sur-le-champ.</p>
<p>Sache bien distinguer deux situations qui se ressemblent pour l'utilisateur, mais pas pour toi :</p>
<table class="cmp"><tr><th>Ce que tu observes</th><th>Ce que ça veut dire</th></tr>
<tr><td>Un <b>RST</b> revient tout de suite : « connexion refusée »</td><td>La machine est joignable, le réseau marche, mais le service est arrêté ou n'écoute pas sur ce port.</td></tr>
<tr><td><b>Rien</b> ne revient, puis délai dépassé : « ne répond pas sur le port 80 »</td><td>Le SYN n'est jamais arrivé, ou a été jeté en silence, par exemple par un pare-feu (chapitre 13).</td></tr></table>
<p>Pour UDP, il n'y a pas de RST, puisqu'il n'y a pas de connexion. Sur un vrai réseau, une machine qui reçoit un datagramme UDP sur un port fermé répond en général par un message ICMP « port injoignable » (un cousin des messages du chapitre 4).</p>
<div class="tryit"><b>🎯 Exercice</b><p>Ouvre le navigateur d'Alice vers http://192.168.1.30 et repère dans l'onglet Échanges la poignée de main (SYN, SYN-ACK, ACK), la requête HTTP, puis la fermeture avec FIN. Ensuite, désactive le serveur web de Serveur-Web et réessaie : observe le RST et le message du navigateur.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Fermeture propre : <b>FIN → ACK</b> dans chaque sens, soit 4 étapes (souvent 3 segments, quand FIN et ACK voyagent ensemble).</li>
<li><b>RST</b> = refus immédiat ou coupure brutale. Sur un SYN, il signifie « aucun service sur ce port ».</li>
<li>RST rapide = machine joignable, service absent. Silence = paquet perdu ou filtré.</li></ul></div>` },
    {
      id: 'choose', title: 'TCP ou UDP ? Choisir, récapitulatif', html: () => `
<p>Tu connais maintenant les deux protocoles en détail. Il reste la question pratique : pour une application donnée, lequel utiliser ? Il n'y a pas de « meilleur » protocole, seulement des besoins différents. Mettons-les côte à côte.</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Connexion</b></td><td>aucune : on envoie directement</td><td>poignée de main en 3 temps, fermeture par FIN</td></tr>
<tr><td><b>Fiabilité</b></td><td class="ko">aucune garantie : une perte est une perte</td><td class="ok">accusés de réception, retransmission</td></tr>
<tr><td><b>Ordre</b></td><td class="ko">non garanti</td><td class="ok">garanti grâce aux numéros de séquence</td></tr>
<tr><td><b>Contrôle de flux</b></td><td class="ko">non</td><td class="ok">oui, avec la fenêtre</td></tr>
<tr><td><b>En-tête</b></td><td class="ok">8 octets</td><td>20 octets minimum</td></tr>
<tr><td><b>Délai</b></td><td class="ok">minimal</td><td>plus élevé (poignée de main, attente des morceaux manquants)</td></tr>
<tr><td><b>Destinataires</b></td><td>un, ou tous (broadcast, multicast)</td><td>exactement un</td></tr>
<tr><td><b>Exemples</b></td><td>DNS, DHCP, NTP, voix, vidéo en direct, jeux</td><td>web, e-mail, SSH, transfert de fichiers</td></tr></table>

<h3>La bonne question à se poser</h3>
<p>Demande-toi : <b>qu'est-ce qui est le plus grave pour cette application, perdre une donnée, ou la recevoir en retard ?</b></p>
<ul><li><b>Perdre est inacceptable</b> : un fichier, une page web, un e-mail, une commande d'administration. Un octet manquant et le fichier est corrompu, la page est cassée. → <b>TCP</b>.</li>
<li><b>Le retard est inacceptable</b> : la voix pendant un appel, la position des joueurs dans un jeu, un match en direct. Un fragment perdu fait un petit grésillement ; un fragment retardé de deux secondes ne sert plus à rien. → <b>UDP</b>.</li>
<li><b>L'échange est minuscule</b> : une question DNS, une demande d'heure. La poignée de main coûterait plus que l'échange, et en cas de perte, il suffit de reposer la question. → <b>UDP</b>.</li>
<li><b>Il faut parler à tout le monde</b> sans connaître personne : le DISCOVER du DHCP. TCP ne sait pas faire de broadcast. → <b>UDP</b>.</li></ul>
<p>Un cas qui surprend souvent : la vidéo <b>à la demande</b> (un film en streaming) utilise habituellement TCP, ou QUIC. Ce n'est pas du direct : le lecteur charge quelques secondes d'avance (la mise en mémoire tampon), ce qui laisse le temps de renvoyer un morceau perdu sans que tu le remarques. Et on veut l'image complète. Le direct, lui, n'a pas cette marge.</p>
<p>Et le DNS ? Il utilise UDP pour ses questions habituelles, mais passe à TCP quand la réponse est trop grosse pour un seul datagramme, ou pour copier une zone entière d'un serveur à l'autre. Un même service peut donc utiliser les deux.</p>

<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>La couche transport amène les données au bon <b>programme</b> grâce aux <b>ports</b> ; avec TCP, elle les découpe et les fiabilise.</li>
<li>Ports : 0-1023 bien connus (53 DNS, 67/68 DHCP, 80 HTTP, 443 HTTPS), 1024-49151 enregistrés, 49152-65535 dynamiques.</li>
<li><b>Socket</b> = IP + port ; une conversation = deux sockets. C'est ce qui fait coexister des milliers de connexions.</li>
<li><b>UDP</b> : en-tête de 8 octets, sans connexion ni garantie.</li>
<li><b>TCP</b> : <code>seq</code>, <code>ack</code>, fenêtre et drapeaux. Ouverture <b>SYN → SYN,ACK → ACK</b> ; fermeture par <b>FIN</b> dans chaque sens ; <b>RST</b> quand le port est fermé.</li>
<li>Choisir : perte inacceptable → TCP ; retard inacceptable, petit échange ou broadcast → UDP.</li></ul></div>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'role', title: 'What is the transport layer for?', html: () => `
<p class="lead">So far, we've learned to bring a packet to the right <b>machine</b>: the MAC for the local hop, the IP to cross networks, routers to choose the path. But a machine isn't the end of the journey. What wants the data is a <b>program</b>: your browser, your messaging app, a DNS service.</p>
<p>Look at your computer at any given moment: one tab loads a page, another plays a video, your messaging app waits for messages, and the system checks for updates. All those packets arrive at the <b>same IP address</b>. Who decides which goes to which program? And if a packet gets lost on the way, who notices? That's not IP's job: IP delivers on a “best effort” basis, with no guarantee, and only knows about machines. It's the job of the <b>transport layer</b>, layer 4 of the layered model (we'll come back to that in chapter 10).</p>

<h3>Its three missions</h3>
<ol class="steps"><li><b>Delivering to the right programs.</b> Each communicating program is identified by a <b>port number</b>. The packet reaches the machine thanks to the IP, then the right program thanks to the port. This is called <b>multiplexing</b>: several conversations share the same IP address without getting mixed up.</li>
<li><b>Splitting and reordering.</b> A 2 MB web page doesn't fit in a single packet: on Ethernet, a packet carries about 1,500 bytes at most. With TCP, the transport layer splits the data into pieces, and the receiver reassembles them, in the right order (UDP leaves that work to the application).</li>
<li><b>Making it reliable, if asked.</b> Checking everything arrived, resending what was lost, slowing down if the receiver is overwhelmed. This mission is optional: some applications want it, others would rather do without it to go faster.</li></ol>

<h3>The wrapping</h3>
<p>As at every layer, the transport layer adds its own <b>header</b> in front of the application's data. The whole thing is then slipped into an IP packet, itself slipped into an Ethernet frame. That's <b>encapsulation</b>:</p>
${diagEncap({ app: 'Application', data: 'GET /index.html', tr: 'Transport', data2: 'application data', net: 'Network (IP)', seg: 'TCP segment or UDP datagram', note: 'Each layer adds its header in front of what the layer above hands it.' })}
<p>The block produced by the transport layer has a name: a <b>segment</b> for TCP, a <b>datagram</b> for UDP. In the diagram, the transport header contains the two port numbers, source and destination. The IP header contains the two IP addresses.</p>

<h3>Two protocols, two philosophies</h3>
<p>The transport layer offers two main protocols, and the rest of the chapter revolves around them:</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Ports</b></td><td class="ok">yes</td><td class="ok">yes</td></tr>
<tr><td><b>Connection first</b></td><td>no: send straight away</td><td>yes: handshake first</td></tr>
<tr><td><b>Checks everything arrives</b></td><td class="ko">no</td><td class="ok">yes, and resends what's missing</td></tr>
<tr><td><b>Puts things back in order</b></td><td class="ko">no</td><td class="ok">yes</td></tr></table>
<p>You've already met both without knowing it: DNS and DHCP use <b>UDP</b>, the web uses <b>TCP</b>. We'll see why.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>IP brings the packet to the right <b>machine</b>; the transport layer brings it to the right <b>program</b>, thanks to <b>ports</b>.</li>
<li>With TCP, it also splits the data, puts it back in order and guarantees it all arrives.</li>
<li>Two protocols: <b>UDP</b> (simple and fast) and <b>TCP</b> (reliable).</li></ul></div>` },
    {
      id: 'ports', title: 'Ports and sockets', html: () => `
<p>A server often does several jobs at once: it can host a DNS, a DHCP and a website. When a packet reaches its IP address, how does it know which service to hand it to? It looks at the <b>destination port</b>.</p>
${diagPorts({ building: 'Server', port: 'port', req1: 'IP 192.168.1.2 = the building', req2: 'port 80 = the web service\'s door' })}
<p>A port is just a <b>number</b>, coded on 16 bits: so it goes from 0 to 65,535. Each service “listens” on a specific port: it has told the system “anything arriving on port 80 is for me”. The IP address leads to the building, the port names the door.</p>

<h3>The three ranges</h3>
<p>The 65,536 numbers aren't used any old way. An international body, IANA, splits them into three ranges:</p>
<table class="cmp"><tr><th>Range</th><th>Name</th><th>For whom?</th></tr>
<tr><td><code>0 – 1023</code></td><td><b>well-known ports</b></td><td>standard services: web, DNS, e-mail… On Linux you normally need administrator rights to listen on these ports (Windows and recent macOS versions don't require it).</td></tr>
<tr><td><code>1024 – 49151</code></td><td><b>registered ports</b></td><td>specific applications that asked for their number (databases, games, remote desktop…).</td></tr>
<tr><td><code>49152 – 65535</code></td><td><b>dynamic ports</b> (ephemeral)</td><td>the temporary ports clients take for the length of a conversation.</td></tr></table>
<p>Some systems use a different range for their temporary ports (Linux, for example, starts at 32768 by default), but the idea is the same. The simulator starts at 49152 and goes up by 1 with each new conversation.</p>

<h3>Ports worth knowing</h3>
<table class="cmp"><tr><th>Port</th><th>Service</th><th>Transport</th><th>What it's for</th></tr>
<tr><td>20, 21</td><td>FTP</td><td>TCP</td><td>file transfer</td></tr>
<tr><td>22</td><td>SSH</td><td>TCP</td><td>remote administration, encrypted</td></tr>
<tr><td>23</td><td>Telnet</td><td>TCP</td><td>remote administration, in clear text (avoid)</td></tr>
<tr><td>25</td><td>SMTP</td><td>TCP</td><td>sending e-mail between servers</td></tr>
<tr><td>53</td><td>DNS</td><td>UDP (and TCP)</td><td>name translation (chapter 6)</td></tr>
<tr><td>67, 68</td><td>DHCP</td><td>UDP</td><td>automatic configuration (chapter 7)</td></tr>
<tr><td>69</td><td>TFTP</td><td>UDP</td><td>simplified file transfer (router configurations)</td></tr>
<tr><td>80</td><td>HTTP</td><td>TCP</td><td>the web (chapter 9)</td></tr>
<tr><td>110 / 143</td><td>POP3 / IMAP</td><td>TCP</td><td>collecting your e-mail</td></tr>
<tr><td>123</td><td>NTP</td><td>UDP</td><td>setting machines' clocks</td></tr>
<tr><td>161</td><td>SNMP</td><td>UDP</td><td>monitoring equipment</td></tr>
<tr><td>443</td><td>HTTPS</td><td>TCP (and UDP)</td><td>the encrypted web</td></tr>
<tr><td>3389</td><td>RDP</td><td>TCP</td><td>Windows remote desktop</td></tr></table>
<p>No need to learn them all at once: 53, 67/68, 80 and 443 are the essentials, and you'll meet them constantly (notably in firewall rules, chapter 13). In the simulator, the available services are DNS (53), DHCP (67/68) and web (80).</p>

<h3>The socket: IP + port</h3>
<p>The combination of an IP address and a port is called a <b>socket</b>, written with a colon: <code>192.168.1.30:80</code> means “port 80 of machine 192.168.1.30”. A conversation has two ends, so two sockets: the client's and the server's.</p>
<p>Here's what makes this so powerful: <b>a conversation is identified by both its sockets at once</b> (plus the protocol). Look at three connections to the same web server:</p>
${diagSockets({ server: 'Web server', port80: 'port 80', note: 'Same destination, but no two socket pairs are identical.' })}
<ul><li>Alice opens two tabs to the same site. Her system gives each one a different port: 49152 and 49153. The server sees two separate conversations.</li>
<li>Bob happens to use port 49152 too. No problem: his IP address is different, so the socket pair is different too.</li>
<li>On the server side, all three conversations arrive on the same port 80. The server tells them apart by the other end.</li></ul>
<p>That's how a web server answers thousands of visitors at once on a single port. On your computer, the <code>netstat -an</code> command (on Windows; on Linux you'd rather use <code>ss -an</code>, see chapter 15) lists all current conversations with their two sockets; it doesn't exist in the simulator, but the Exchanges tab shows the ports of every packet.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A port is a number from 0 to 65,535. Well-known: 0-1023; registered: 1024-49151; dynamic: 49152-65535.</li>
<li>The server listens on a fixed port; the client takes a temporary port.</li>
<li>Socket = IP + port. A conversation is identified by its <b>two</b> sockets, which lets thousands of conversations coexist.</li></ul></div>` },
    {
      id: 'udp', title: 'UDP: simple and fast', html: () => `
<p><b>UDP</b> (<i>User Datagram Protocol</i>) is the simpler of the two transport protocols. It does the bare minimum: add the ports, and that's almost it. No prior connection, no acknowledgement, no resending on loss. You send, and hope it arrives.</p>
<p>Put like that, it sounds like a flaw. In reality it's a choice, and it has real advantages.</p>

<h3>The UDP header</h3>
${diagUdp({ src: 'Source port', dst: 'Destination port', len: 'Length', sum: 'Checksum', data: 'Application data', size: '8 bytes', note: 'One row = 32 bits (4 bytes). The UDP header fits in two rows.' })}
<p>The UDP header contains only <b>four fields</b>, 16 bits each, so <b>8 bytes</b> in total:</p>
<ul><li><b>Source port</b>: the sender's port, so the reply knows where to go.</li>
<li><b>Destination port</b>: the target service (53 for DNS, for example).</li>
<li><b>Length</b>: the size of the datagram, header included, in bytes.</li>
<li><b>Checksum</b>: a calculation over the contents, which lets the receiver detect a datagram damaged on the way. If it's damaged, it's simply thrown away: UDP doesn't ask for a resend.</li></ul>
<p>For comparison: the TCP header is at least 20 bytes, with many more fields. For a small DNS question of a few dozen bytes, the difference matters.</p>

<h3>A worked example: a DNS query</h3>
<p>In the simulator, when Alice (192.168.1.10) asks for the address of <code>www.mysite.com</code>, click the query in the Exchanges tab. You'll see something like:</p>
<ul><li>IP layer: source <code>192.168.1.10</code>, destination <code>192.168.1.2</code>, protocol UDP;</li>
<li>UDP layer: source port <code>49152</code>, destination port <code>53</code>;</li>
<li>DNS layer: the question.</li></ul>
<p>The answer takes the reverse path: from the server's port <code>53</code> to Alice's port <code>49152</code>. That source port is what lets Alice's system hand the answer to the right program. One question, one answer, no ceremony. If the answer doesn't come back, the program itself decides what to do: the simulator's DNS client waits a few seconds, then shows “DNS server does not respond”.</p>

<h3>When to choose UDP?</h3>
<ul><li><b>Small question-answer exchanges</b>: DNS, NTP (time), SNMP. Opening a TCP connection would cost more than the exchange itself. If the answer doesn't come, you ask again, that's all.</li>
<li><b>Real time</b>: audio and video calls, online games, live broadcasts. Data that arrives late is useless: your friend's voice from a second ago is of no interest any more. Better to lose a fragment than freeze everything waiting for it to be resent.</li>
<li><b>Sending to several recipients</b>: broadcast (like the DHCP DISCOVER) and multicast are only possible with UDP. TCP always links exactly two machines.</li></ul>
<p>A modern detail: the <b>QUIC</b> protocol, used by HTTP/3 (a recent version of the web), is built on top of UDP. It reimplements its own reliability, its own way. So UDP also serves as a light foundation on which you build exactly what you need.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>UDP = ports + length + checksum. An <b>8-byte</b> header.</li>
<li>No connection, no acknowledgement, no resending, no reordering.</li>
<li>Ideal for small question-answers, real time and broadcast. Used by DNS and DHCP.</li></ul></div>` },
    {
      id: 'tcpudp', title: 'TCP: the header and the handshake', html: () => `
<p><b>TCP</b> (<i>Transmission Control Protocol</i>) does everything UDP doesn't. It guarantees that data arrives <b>completely</b>, <b>exactly once</b> and <b>in order</b>, even if the network below loses, duplicates or shuffles packets. To get there it needs a much richer header, and an organised conversation: a <b>connection</b>.</p>

<h3>The TCP header</h3>
${diagTcpHeader({ src: 'Source port', dst: 'Destination port', seq: 'Sequence number', ack: 'Acknowledgement number', hl: 'Len', flags: 'Reserved + flags', win: 'Window', sum: 'Checksum', urg: 'Urgent pointer', opt: 'Options (optional)', data: 'Data', size: '20 bytes', size2: 'minimum', flagList: 'Flags: SYN · ACK · FIN · RST · PSH · URG' })}
<p>Don't panic at this table, we'll only look at the fields that matter:</p>
<ul><li><b>Source and destination ports</b>: exactly like UDP.</li>
<li><b>Sequence number</b> (<code>seq</code>): the position, in the data stream, of this segment's first byte. That's what makes it possible to put pieces back in order and spot gaps.</li>
<li><b>Acknowledgement number</b> (<code>ack</code>): “I've received everything before this, now I'm waiting for byte number…”.</li>
<li><b>Window</b>: how many bytes the receiver is ready to take in one go (next lesson).</li>
<li><b>Flags</b>: bits saying what kind of segment this is.</li></ul>

<h3>The flags</h3>
<table class="cmp"><tr><th>Flag</th><th>Name</th><th>Meaning</th></tr>
<tr><td><b>SYN</b></td><td>synchronize</td><td>“I want to open a connection, here's my starting sequence number”</td></tr>
<tr><td><b>ACK</b></td><td>acknowledgment</td><td>“the ack field is valid”: present on almost every segment except the very first</td></tr>
<tr><td><b>FIN</b></td><td>finish</td><td>“I've finished sending, I want to close”</td></tr>
<tr><td><b>RST</b></td><td>reset</td><td>“stop, this connection doesn't exist or is refused”</td></tr>
<tr><td><b>PSH</b></td><td>push</td><td>“pass this data to the application without waiting”</td></tr></table>
<p>A segment can carry several flags at once. In the simulator's Exchanges tab you'll see, for example, <code>SYN,ACK</code> or <code>PSH,ACK</code> (data, with an acknowledgement on the side).</p>

<h3>The three-way handshake</h3>
<p>Before exchanging any data, the two machines must agree: each announces its <b>starting sequence number</b>, and each confirms it received the other's. Three segments are enough:</p>
${diagTcp({ client: 'Client', server: 'Web server', syn: '“Can we talk?”', synack: '“Yes, and can you hear me?”', ack: '“Yes!”', open: 'Connection open: the page can flow' })}
<ol class="steps"><li><b>SYN</b>, from the client to the server's port 80, with <code>seq=1000</code>: “I'd like to open a connection, I'll number my bytes from 1000”.</li>
<li><b>SYN,ACK</b>, from the server: <code>seq=5000</code>, <code>ack=1001</code>. It accepts, announces its own starting number (5000), and acknowledges the SYN. Why 1001 and not 1000? Because the SYN “counts” as one byte: so the next one expected is 1001.</li>
<li><b>ACK</b>, from the client: <code>seq=1001</code>, <code>ack=5001</code>. It acknowledges the server's SYN. Both sides now know the other can hear them: the connection is <b>established</b>.</li></ol>
<p>The starting numbers aren't 0: they're picked at random for each connection, so that an old segment from a previous connection isn't mistaken for one of the new connection, and to make life harder for an attacker trying to inject fake segments. In the simulator, the client starts from a number between 1000 and 1999 and the server from one between 5000 and 5999: yours will be a bit different from the example.</p>
<p>On the sides of the diagram you can see each machine's <b>states</b>: the server waits in <code>LISTEN</code>, the client moves to <code>SYN-SENT</code> after its SYN, the server to <code>SYN-RECEIVED</code>, and both end up in <code>ESTABLISHED</code>. These names show up in tools like <code>netstat</code>.</p>
<div class="analogy"><b>📞 Why three messages, not two?</b><br>On the phone: “Hello, can you hear me?” – “Yes, I can hear you, can you hear me?” – “Yes!”. With only two messages, the server would know the client can hear it… but not that it is itself being heard. The third message confirms it.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>TCP header: 20 bytes minimum. Key fields: ports, <code>seq</code>, <code>ack</code>, window, flags.</li>
<li>Flags: SYN (open), ACK (ack valid), FIN (close), RST (refuse), PSH (deliver now).</li>
<li>Handshake: <b>SYN → SYN,ACK → ACK</b>. Each side announces its starting number and confirms the other's.</li></ul></div>` },
    {
      id: 'reliable', title: 'How TCP loses nothing', html: () => `
<p>On a real network, packets get lost: a damaged cable, an overloaded router dropping what it can't handle, noisy Wi‑Fi. Yet a web page never arrives with a paragraph missing, and a downloaded file never has a hole in the middle. That's TCP's job, thanks to the <code>seq</code> and <code>ack</code> numbers.</p>

<h3>Numbering bytes, not packets</h3>
<p>TCP numbers every <b>byte</b> sent. A segment's <code>seq</code> is the number of its first byte. The <code>ack</code> sent back by the other side is the number of the <b>next byte expected</b>, which means “I've received everything up to the one before”.</p>
<p><b>Worked example</b>, with the numbers from the previous handshake (client at 1001, server at 5001):</p>
<ol class="steps"><li>The browser sends its HTTP request, 34 bytes long: <code>PSH,ACK seq=1001 ack=5001</code>. Its bytes are numbered 1001 to 1034.</li>
<li>The server got everything. So the next byte it expects is 1001 + 34 = <b>1035</b>. It replies with the page, say 300 bytes: <code>PSH,ACK seq=5001 ack=1035</code>. Its bytes go from 5001 to 5300.</li>
<li>The browser acknowledges: next byte expected, 5001 + 300 = <b>5301</b>.</li></ol>
<p>Notice the server doesn't send a separate acknowledgement: it slips it into the segment carrying its reply. That's common, and it's why almost every segment carries the ACK flag. In the simulator, open the Exchanges tab after loading a page: you can redo exactly this calculation with your own numbers.</p>

<h3>Loss and retransmission</h3>
${diagReliable({ client: 'Web server', server: 'Browser', p1: 'piece no. 1', a1: 'ACK: “received up to no. 1”', p2: 'piece no. 2', wait: 'no acknowledgement… wait, then resend', p2b: 'piece no. 2 (resent)', a2: 'ACK: “received up to no. 2”' })}
<ul><li>When the sender sends a segment, it starts a <b>timer</b>. If the acknowledgement doesn't arrive before the timer runs out, it considers the segment lost and <b>resends</b> it.</li>
<li>The receiver, for its part, can tell from the numbers whether a piece is missing. If piece no. 3 arrives before no. 2, it sets no. 3 aside and keeps acknowledging “I'm waiting for no. 2”. Those repeated acknowledgements also act as an alarm: when the sender gets three duplicate acknowledgements (the same ack repeated three times after the original), it resends the missing piece without waiting for the timer.</li>
<li>If a piece arrives twice (resent when the original was merely late), the numbers make it possible to spot the duplicate and ignore it.</li></ul>

<h3>Flow control: the window</h3>
<p>Imagine a very fast server sending to a slow old phone. If the server sends everything at once, the phone overflows and has to throw away what it can't store. To avoid that, each side announces in the <b>window</b> field how many more bytes it can accept. The sender may send up to that amount <b>without waiting</b> for an acknowledgement, but no more.</p>
${diagWindow({ title: 'A 4,000-byte window, in 1,000-byte segments', win: 'advertised window: 4,000 bytes', c1: 'acknowledged', c1b: 'received, confirmed', c2: 'sent', c2b: 'waiting for ack', c3: 'sendable', c3b: 'without waiting', c4: 'not allowed', c4b: 'outside window', note: 'With each ack, the window slides to the right: it\'s the “sliding window”.' })}
<p>Here, segments 1 and 2 are confirmed. The 4,000-byte window covers segments 3 to 6: 3 and 4 have gone, 5 and 6 can go right away, 7 and 8 must wait. When the ack for segment 3 arrives, the window moves one notch and 7 becomes sendable. If the receiver is saturated, it can advertise a window of 0: the sender pauses until further notice.</p>
<p>Not to be confused with <b>congestion control</b>: there the point is no longer to protect the receiver but the <b>network</b>. TCP starts cautiously, speeds up as long as all goes well, and slows down sharply as soon as it sees losses, a sign that a router somewhere is overloaded. That's how millions of connections share the Internet without saturating it.</p>
<div class="keypoint"><b>The price</b><br>All this machinery has a cost: a handshake before starting, acknowledgements, waiting when a piece is missing (what follows is held back until it arrives). For a file or a web page, that's exactly what you want. For a video call, it's a nuisance: UDP is preferred there.</div>
<p class="small">The simulator never loses packets and doesn't handle a window, but you can follow the <code>seq</code> and <code>ack</code> numbers in the details of every segment.</p>` },
    {
      id: 'close', title: 'Closing a connection, or refusing it', html: () => `
<p>A TCP connection that has finished its work must be closed cleanly, so that each side knows the other will send nothing more and can free what it had set aside. And when someone asks for a connection to a port where nobody is listening, they need to be told. Those are the roles of <b>FIN</b> and <b>RST</b>.</p>

<h3>The four-step close</h3>
<p>A TCP connection works in both directions, like two independent pipes. Each side closes <b>its own</b> sending direction separately. Hence four messages:</p>
${diagClose({ a: 'A (the client)', b: 'B (the server)', f1: '“I\'ve finished sending”', f2: '“got it”', half: 'B can still send data to A (half-close)', f3: '“me too, I\'m done”', f4: '“got it, goodbye”' })}
<ol class="steps"><li>A sends <b>FIN</b>: “I have nothing more to send”.</li>
<li>B replies <b>ACK</b>: “noted”. At this point the A → B direction is closed, but B can still finish sending what it had in progress.</li>
<li>When B is done, it sends its own <b>FIN</b>.</li>
<li>A replies <b>ACK</b>. The connection is closed on both sides.</li></ol>
<p>After the last ACK, A still waits a little (the <code>TIME-WAIT</code> state, from 30 seconds to a few minutes depending on the system: 60 seconds on Linux, for example) before forgetting the connection completely: if its last ACK got lost, B would resend its FIN, and A must still be around to answer it.</p>
<p>As with the SYN, a FIN “counts” as one byte in the numbering: so the ACK answering it is the FIN's <code>seq</code> + 1.</p>

<h3>What the simulator shows: 3 segments instead of 4</h3>
<p>Often, B has nothing left to send when it receives A's FIN. It can then merge steps 2 and 3 into a single segment, carrying both the acknowledgement and its own FIN: <code>FIN,ACK</code>. That's what the simulator's server does. With the numbers from the previous lesson:</p>
<ol class="steps"><li>The browser: <code>FIN,ACK seq=1035 ack=5301</code> (the ACK flag is there because, since the handshake, almost every segment carries one).</li>
<li>The server: <code>FIN,ACK seq=5301 ack=1036</code>, its acknowledgement of the FIN (1035 + 1) and its own FIN in a single segment.</li>
<li>The browser: <code>ACK seq=1036 ack=5302</code>. Done.</li></ol>
<p>That doesn't contradict the four-step close: all four steps are there, two of them simply travel in the same segment.</p>

<h3>RST: “nobody here”</h3>
${diagRst({ server: 'Server', syn: 'SYN to port 80', rst: 'RST,ACK: “nothing listening here”', msg: 'Browser: “connection refused by 192.168.1.30”' })}
<p>What happens if Alice sends a SYN to port 80 of a machine where no web server is running? The machine does receive the segment, but no program is listening on that port. It immediately answers with a <b>RST</b> segment (in the simulator, <code>RST,ACK</code>): “this connection doesn't exist”. The browser then shows a connection-refused error.</p>
<p>RST is also used to cut an ongoing connection abruptly, for example when a program crashes or receives a segment that matches no known connection. Unlike FIN, there's no politeness: no acknowledgement, the connection is dropped on the spot.</p>
<p>Learn to tell apart two situations that look alike to the user, but not to you:</p>
<table class="cmp"><tr><th>What you observe</th><th>What it means</th></tr>
<tr><td>A <b>RST</b> comes back at once: “connection refused”</td><td>The machine is reachable, the network works, but the service is stopped or not listening on that port.</td></tr>
<tr><td><b>Nothing</b> comes back, then a timeout: “does not respond on port 80”</td><td>The SYN never arrived, or was silently dropped, for example by a firewall (chapter 13).</td></tr></table>
<p>For UDP there's no RST, since there's no connection. On a real network, a machine receiving a UDP datagram on a closed port usually replies with an ICMP “port unreachable” message (a cousin of the chapter 4 messages).</p>
<div class="tryit"><b>🎯 Exercise</b><p>Open Alice's browser to http://192.168.1.30 and find in the Exchanges tab the handshake (SYN, SYN-ACK, ACK), the HTTP request, then the close with FIN. Then disable Web-Server's web service and try again: watch the RST and the browser's message.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li>Clean close: <b>FIN → ACK</b> in each direction, so 4 steps (often 3 segments, when FIN and ACK travel together).</li>
<li><b>RST</b> = immediate refusal or abrupt cut. In reply to a SYN, it means “no service on this port”.</li>
<li>Quick RST = machine reachable, service missing. Silence = packet lost or filtered.</li></ul></div>` },
    {
      id: 'choose', title: 'TCP or UDP? Choosing, summary', html: () => `
<p>You now know both protocols in detail. The practical question remains: for a given application, which one should you use? There's no “best” protocol, only different needs. Let's put them side by side.</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Connection</b></td><td>none: send straight away</td><td>three-way handshake, closed with FIN</td></tr>
<tr><td><b>Reliability</b></td><td class="ko">no guarantee: a loss is a loss</td><td class="ok">acknowledgements, retransmission</td></tr>
<tr><td><b>Order</b></td><td class="ko">not guaranteed</td><td class="ok">guaranteed by sequence numbers</td></tr>
<tr><td><b>Flow control</b></td><td class="ko">no</td><td class="ok">yes, with the window</td></tr>
<tr><td><b>Header</b></td><td class="ok">8 bytes</td><td>20 bytes minimum</td></tr>
<tr><td><b>Delay</b></td><td class="ok">minimal</td><td>higher (handshake, waiting for missing pieces)</td></tr>
<tr><td><b>Recipients</b></td><td>one, or everyone (broadcast, multicast)</td><td>exactly one</td></tr>
<tr><td><b>Examples</b></td><td>DNS, DHCP, NTP, voice, live video, games</td><td>web, e-mail, SSH, file transfer</td></tr></table>

<h3>The right question to ask</h3>
<p>Ask yourself: <b>what's worse for this application, losing data, or getting it late?</b></p>
<ul><li><b>Losing is unacceptable</b>: a file, a web page, an e-mail, an administration command. One missing byte and the file is corrupted, the page is broken. → <b>TCP</b>.</li>
<li><b>Delay is unacceptable</b>: the voice during a call, the players' positions in a game, a live match. A lost fragment makes a little crackle; a fragment two seconds late is useless. → <b>UDP</b>.</li>
<li><b>The exchange is tiny</b>: a DNS question, a time request. The handshake would cost more than the exchange, and on loss you just ask again. → <b>UDP</b>.</li>
<li><b>You need to talk to everyone</b> without knowing anyone: the DHCP DISCOVER. TCP can't broadcast. → <b>UDP</b>.</li></ul>
<p>A case that often surprises people: video <b>on demand</b> (a streamed film) usually uses TCP, or QUIC. It isn't live: the player loads a few seconds ahead (buffering), which leaves time to resend a lost piece without you noticing. And you want the complete picture. Live video doesn't have that margin.</p>
<p>And DNS? It uses UDP for its usual questions, but switches to TCP when the answer is too big for a single datagram, or to copy an entire zone from one server to another. So one service can use both.</p>

<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>The transport layer brings data to the right <b>program</b> thanks to <b>ports</b>; with TCP, it also splits it and makes it reliable.</li>
<li>Ports: 0-1023 well-known (53 DNS, 67/68 DHCP, 80 HTTP, 443 HTTPS), 1024-49151 registered, 49152-65535 dynamic.</li>
<li><b>Socket</b> = IP + port; a conversation = two sockets. That's what lets thousands of connections coexist.</li>
<li><b>UDP</b>: 8-byte header, no connection, no guarantee.</li>
<li><b>TCP</b>: <code>seq</code>, <code>ack</code>, window and flags. Opening <b>SYN → SYN,ACK → ACK</b>; closing with <b>FIN</b> in each direction; <b>RST</b> when the port is closed.</li>
<li>Choosing: loss unacceptable → TCP; delay unacceptable, tiny exchange or broadcast → UDP.</li></ul></div>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'transport', icon: '🚪',
  title: { fr: 'Ports, UDP et TCP', en: 'Ports, UDP and TCP' },
  summary: { fr: 'Comment un paquet trouve le bon programme sur une machine, comment TCP ouvre, fiabilise et ferme une connexion, et quand préférer UDP.', en: 'How a packet finds the right program on a machine, how TCP opens, secures and closes a connection, and when UDP is the better choice.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : frapper à la porte 80', en: 'Exercise: knocking on door 80' },
      text: { fr: 'Passe en Simulation, ouvre le navigateur d\'Alice et va sur http://192.168.1.30. Dans l\'onglet Échanges, repère SYN, SYN-ACK, ACK puis la requête HTTP. Ensuite, repasse en Conception, désactive le serveur web de Serveur-Web et réessaie : que répond le serveur (drapeau RST) ?', en: 'Go to Simulation, open Alice\'s browser and go to http://192.168.1.30. In the Exchanges tab, find SYN, SYN-ACK, ACK, then the HTTP request. Then go back to Design, disable Web-Server\'s web service and try again: what does the server answer (RST flag)?' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 280); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const w = topo.addNode('server', 700, 280); w.name = en ? 'Web-Server' : 'Serveur-Web'; w.ifaces[0].ip = '192.168.1.30'; w.services.http.enabled = true;
        w.services.http.page = en ? '<h1>Hello!</h1><p>This page travelled over a TCP connection, port 80.</p>' : '<h1>Bonjour !</h1><p>Cette page a voyagé dans une connexion TCP, port 80.</p>';
        topo.connect(a, sw); topo.connect(w, sw);
      },
    },
  },
};
