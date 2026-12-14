// Chapitre 7 — DHCP : la configuration automatique
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';

// ---------- Schémas ----------

const diagManual = L => {
  const pcs = [[60, 50, '.10'], [150, 50, '.11'], [240, 50, '.12'], [330, 50, '.13'], [60, 140, '.14'], [150, 140, '?'], [240, 140, '.12'], [330, 140, '.17']];
  return svg(680, 216, `
  ${box(195, 14, 90, 182, '#fef2f2', '#fca5a5', 10, 'stroke-dasharray="5 4"')}
  ${pcs.map(([x, y, ip]) => dev('pc', x, y, '', '', 40) + txt(x, y + 36, ip, { mono: true, size: 11, weight: 700, fill: ip === '.12' || ip === '?' ? C.red : '#475569' })).join('')}
  ${txt(240, 206, L.dup, { size: 10.5, weight: 700, fill: C.red })}
  ${box(390, 14, 270, 182, '#f8fafc', '#cbd5e1', 12)}${txt(525, 40, L.title, { weight: 700 })}
  ${[L.c1, L.c2, L.c3, L.c4, L.c5].map((s, i) => txt(406, 70 + i * 26, '• ' + s, { anchor: 'start', size: 11.5, fill: C.slate })).join('')}
`);
};

const diagDora = L => {
  const msg = (y, dir, label, addr, sub) => `${dir > 0 ? arrow(170, y, 500, y, 'orange', { dash: false }) : arrow(500, y, 170, y, 'orange', { dash: false })}
    ${txt(335, y - 9, label, { weight: 700, size: 12.5, fill: '#c2410c' })}${txt(335, y + 16, addr, { mono: true, size: 10.5, fill: C.slate })}${txt(335, y + 32, sub, { size: 10.5, fill: C.muted })}`;
  return svg(680, 400, `
  ${dev('laptop', 110, 50, L.client, L.noIp, 56)}${dev('server', 560, 50, L.server, '192.168.1.2', 56)}
  <line x1="170" y1="112" x2="170" y2="390" stroke="#cbd5e1" stroke-width="2"/><line x1="500" y1="112" x2="500" y2="390" stroke="#cbd5e1" stroke-width="2"/>
  ${msg(140, 1, '1. DISCOVER', '0.0.0.0:68 → 255.255.255.255:67', L.d)}
  ${msg(212, -1, '2. OFFER', '192.168.1.2:67 → 255.255.255.255:68', L.o)}
  ${msg(284, 1, '3. REQUEST', '0.0.0.0:68 → 255.255.255.255:67', L.r)}
  ${msg(356, -1, '4. ACK', '192.168.1.2:67 → 255.255.255.255:68', L.a)}
  ${txt(600, 380, 'D·O·R·A', { size: 13, weight: 800, fill: C.orange })}
`);
};

// Sortie de la commande « dhcp » du simulateur (terminal style Windows, en anglais)
const diagDhcpCmd = L => {
  const nb = s => s.replace(/ /g, '\u00a0');
  const line = (y, s, fill = '#e2e8f0') => txt(34, y, nb(s), { anchor: 'start', mono: true, size: 10.5, fill });
  const tag = (y, k, s) => `<circle cx="448" cy="${y - 4}" r="11" fill="${C.orange}" stroke="#fff" stroke-width="2"/>${txt(448, y, k, { size: 12, weight: 700, fill: '#fff' })}${txt(466, y, s, { anchor: 'start', size: 11, fill: C.slate })}`;
  return svg(680, 252, `
  ${box(20, 14, 404, 226, '#0f172a', null, 10)}
  ${line(38, 'C:\\Users\\Portable>dhcp')}
  ${line(60, 'Requesting an IP address from a DHCP server...')}
  ${line(82, '  DHCPDISCOVER sent      (broadcast to 255.255.255.255)', '#fdba74')}
  ${line(102, '  DHCPOFFER   received   from 192.168.1.2: 192.168.1.100', '#fdba74')}
  ${line(122, '  DHCPREQUEST sent       (broadcast) for 192.168.1.100', '#fdba74')}
  ${line(142, '  DHCPACK     received   from 192.168.1.2', '#fdba74')}
  ${line(166, 'Windows IP Configuration')}
  ${line(186, '   ...', '#94a3b8')}
  ${line(206, '   IPv4 Address. . . . . . . . . . . . : 192.168.1.100', '#86efac')}
  ${line(226, '   ...', '#94a3b8')}
  ${tag(82, 'D', L.d)}${tag(102, 'O', L.o)}${tag(122, 'R', L.r)}${tag(142, 'A', L.a)}
  ${txt(448, 206, L.then, { anchor: 'start', size: 11, fill: C.muted })}
`);
};

const diagOffer = L => {
  const rows = [[L.f1, '192.168.1.100'], [L.f2, '255.255.255.0'], [L.f3, '192.168.1.1'], [L.f4, '192.168.1.2'], [L.f5, L.v5], [L.f6, '192.168.1.2'], [L.f7, '08:00:27:4a:1c:03']];
  return svg(680, 230, `
  ${box(20, 14, 380, 204, '#fff7ed', '#fdba74', 12)}${txt(210, 38, L.title, { weight: 700, fill: '#9a3412' })}
  ${rows.map(([k, v], i) => txt(40, 66 + i * 22, k, { anchor: 'start', size: 11.5, fill: C.slate }) + txt(220, 66 + i * 22, v, { anchor: 'start', mono: true, size: 11.5, weight: 700, fill: '#0f172a' })).join('')}
  ${box(420, 14, 240, 204, '#f8fafc', '#cbd5e1', 12)}${txt(540, 38, L.side, { weight: 700, size: 12 })}
  ${[L.s1, L.s2, L.s3, L.s4, L.s5, L.s6].map((s, i) => txt(436, 66 + i * 22, s, { anchor: 'start', size: 11, fill: C.slate })).join('')}
`);
};

const diagLease = L => svg(680, 210, `
  ${box(60, 100, 280, 18, '#bbf7d0', null, 4)}${box(340, 100, 210, 18, '#fde68a', null, 0)}${box(550, 100, 70, 18, '#fecaca', null, 4)}
  ${[60, 340, 550, 620].map(x => `<line x1="${x}" y1="90" x2="${x}" y2="128" stroke="#334155" stroke-width="2"/>`).join('')}
  ${txt(60, 80, L.start, { anchor: 'start', size: 11.5, weight: 700, fill: C.green })}
  ${txt(340, 80, L.t1, { size: 11.5, weight: 700, fill: '#a16207' })}
  ${txt(560, 62, L.t2, { anchor: 'end', size: 11.5, weight: 700, fill: C.red })}
  <line x1="550" y1="66" x2="550" y2="90" stroke="#334155" stroke-width="1" stroke-dasharray="3 3"/>
  ${txt(340, 146, L.t1a, { size: 11, fill: C.slate })}${txt(340, 162, L.t1b, { size: 11, fill: C.muted })}
  ${txt(620, 146, L.end, { anchor: 'end', size: 11, weight: 700, fill: C.red })}${txt(620, 162, L.enda, { anchor: 'end', size: 11, fill: C.muted })}
  ${txt(340, 196, L.note, { size: 11, fill: C.slate, italic: true })}
  ${txt(340, 26, L.title, { weight: 700, size: 12.5 })}
`);

const diagPool = L => svg(680, 200, `
  ${box(20, 30, 640, 46, '#f1f5f9', '#cbd5e1', 10)}
  ${box(24, 34, 120, 38, '#e0e7ff', null, 7)}${txt(84, 58, '.1 – .99', { mono: true, size: 12, weight: 700, fill: '#3730a3' })}
  ${box(148, 34, 260, 38, '#ffedd5', null, 7)}${txt(278, 58, '.100 – .150', { mono: true, size: 12, weight: 700, fill: '#c2410c' })}
  ${box(412, 34, 244, 38, '#e0e7ff', null, 7)}${txt(534, 58, '.151 – .254', { mono: true, size: 12, weight: 700, fill: '#3730a3' })}
  ${txt(84, 100, L.fixed, { size: 11, fill: '#3730a3' })}${txt(278, 100, L.pool, { size: 11, fill: '#c2410c', weight: 700 })}${txt(534, 100, L.free, { size: 11, fill: '#3730a3' })}
  ${box(60, 126, 560, 58, '#fff7ed', '#fdba74', 10)}${txt(340, 150, L.gives, { size: 12, weight: 700, fill: '#9a3412' })}${txt(340, 170, L.gives2, { size: 11.5, fill: '#9a3412' })}
`);

const diagRelay = L => svg(680, 252, `
  ${zone(10, 20, 240, 176, C.blue, '192.168.10.0/24')}${zone(430, 20, 240, 176, C.green, '192.168.20.0/24')}
  ${cable(110, 130, 340, 130)}${cable(340, 130, 570, 130)}
  ${dev('laptop', 110, 130, L.client, L.noIp, 52)}${dev('router', 340, 130, 'R1', '', 56)}${dev('server', 570, 130, L.server, '192.168.20.5', 52)}
  ${txt(290, 120, '.10.1', { mono: true, size: 10, fill: C.blue })}${txt(392, 120, '.20.1', { mono: true, size: 10, fill: C.green })}
  ${arrow(140, 90, 310, 90, 'orange')}${txt(225, 80, L.bc, { size: 11, weight: 700, fill: C.orange })}
  ${arrow(370, 90, 540, 90, 'orange', { dash: false })}${txt(455, 80, L.uc, { size: 11, weight: 700, fill: C.orange })}
  ${box(220, 202, 240, 26, '#fff', C.orange, 6)}${txt(340, 220, 'ip helper-address 192.168.20.5', { mono: true, size: 11, weight: 700, fill: '#9a3412' })}
  ${txt(340, 246, L.note, { size: 11, fill: C.muted })}
`);

const diagRogue = L => svg(680, 250, `
  ${cable(90, 130, 300, 130)}${cable(300, 130, 570, 60)}${cable(300, 130, 570, 200)}
  ${dev('laptop', 90, 130, L.client, '', 50)}${dev('switch', 300, 130, '', '', 50)}
  ${dev('server', 570, 56, L.legit, L.legitGw, 44)}${dev('laptop', 570, 196, L.rogue, L.rogueGw, 44)}
  ${arrow(540, 196, 124, 150, 'red', { dash: false })}${txt(330, 196, L.fast, { size: 11, weight: 700, fill: C.red })}
  ${arrow(540, 62, 124, 112, 'slate')}${txt(330, 72, L.slow, { size: 11, fill: C.muted })}
`);

// ---------- Quiz ----------

const quizDoraFr = [
  { q: 'Pourquoi le DISCOVER est-il envoyé en broadcast ?', a: ['Pour aller plus vite', 'Parce que le client n\'a pas encore d\'IP et ne connaît pas l\'adresse du serveur', 'Parce que le DHCP utilise TCP'], ok: 1, why: 'Le client part de zéro : sans adresse et sans savoir qui est le serveur, il ne peut que s\'adresser à tout le réseau local.' },
  { q: 'Quelle adresse IP source utilise le client dans son DISCOVER ?', a: ['0.0.0.0', '255.255.255.255', '192.168.1.1'], ok: 0, why: '0.0.0.0 veut dire « je n\'ai pas encore d\'adresse ». 255.255.255.255 est la destination (tout le monde).' },
];
const quizDoraEn = [
  { q: 'Why is the DISCOVER sent as a broadcast?', a: ['To go faster', 'Because the client has no IP yet and doesn\'t know the server\'s address', 'Because DHCP uses TCP'], ok: 1, why: 'The client starts from nothing: with no address and no idea who the server is, all it can do is address the whole local network.' },
  { q: 'Which source IP address does the client use in its DISCOVER?', a: ['0.0.0.0', '255.255.255.255', '192.168.1.1'], ok: 0, why: '0.0.0.0 means “I don\'t have an address yet”. 255.255.255.255 is the destination (everyone).' },
];

const quizFinalFr = [
  { q: 'Dans quel ordre se déroulent les messages DHCP ?', a: ['Request, Offer, Discover, Ack', 'Discover, Offer, Request, Ack', 'Discover, Request, Offer, Ack'], ok: 1, why: 'D·O·R·A : le client cherche (Discover), le serveur propose (Offer), le client accepte (Request), le serveur confirme (Ack).' },
  { q: 'Un bail de 8 heures a commencé à 9 h. Quand le client essaie-t-il de le renouveler pour la première fois ?', a: ['À 13 h', 'À 17 h', 'À 9 h le lendemain'], ok: 0, why: 'Le premier renouvellement a lieu à la moitié du bail (T1 = 50 %) : 9 h + 4 h = 13 h.' },
  { q: 'Le serveur DHCP est dans un autre réseau, derrière un routeur. Que faut-il ?', a: ['Rien, le broadcast traverse les routeurs', 'Un agent relais sur le routeur (ip helper-address)', 'Mettre les clients en IP fixe'], ok: 1, why: 'Les routeurs ne relaient pas les broadcasts. L\'agent relais capte le DISCOVER et le transmet en unicast au serveur.' },
  { q: 'Un PC en DHCP affiche 169.254.12.7. Qu\'en conclus-tu ?', a: ['Tout va bien', 'Il n\'a reçu aucune réponse DHCP et s\'est attribué une adresse de secours', 'Le serveur DHCP lui a donné cette adresse'], ok: 1, why: 'C\'est une adresse APIPA, choisie par le PC lui-même faute de réponse. Il ne peut parler qu\'aux voisins dans le même cas, et n\'a pas de passerelle.' },
  { q: 'Tu veux que l\'imprimante obtienne toujours 192.168.1.50 tout en restant en DHCP. Que configures-tu ?', a: ['Une exclusion', 'Une réservation associant sa MAC à 192.168.1.50', 'Un bail plus long'], ok: 1, why: 'La réservation lie une adresse MAC à une IP : le serveur reconnaît l\'imprimante à sa MAC et lui donne toujours la même adresse.' },
];
const quizFinalEn = [
  { q: 'In what order do the DHCP messages happen?', a: ['Request, Offer, Discover, Ack', 'Discover, Offer, Request, Ack', 'Discover, Request, Offer, Ack'], ok: 1, why: 'D·O·R·A: the client looks (Discover), the server offers (Offer), the client accepts (Request), the server confirms (Ack).' },
  { q: 'An 8-hour lease started at 9:00. When does the client first try to renew it?', a: ['At 13:00', 'At 17:00', 'At 9:00 the next day'], ok: 0, why: 'The first renewal happens at half the lease (T1 = 50%): 9:00 + 4 h = 13:00.' },
  { q: 'The DHCP server is on another network, behind a router. What is needed?', a: ['Nothing, broadcasts cross routers', 'A relay agent on the router (ip helper-address)', 'Static IPs on the clients'], ok: 1, why: 'Routers don\'t forward broadcasts. The relay agent picks up the DISCOVER and forwards it as unicast to the server.' },
  { q: 'A DHCP PC shows 169.254.12.7. What do you conclude?', a: ['All is well', 'It got no DHCP answer and gave itself a fallback address', 'The DHCP server gave it that address'], ok: 1, why: 'It\'s an APIPA address, chosen by the PC itself for lack of an answer. It can only talk to neighbours in the same situation, and has no gateway.' },
  { q: 'You want the printer to always get 192.168.1.50 while staying on DHCP. What do you configure?', a: ['An exclusion', 'A reservation linking its MAC to 192.168.1.50', 'A longer lease'], ok: 1, why: 'A reservation ties a MAC address to an IP: the server recognises the printer by its MAC and always gives it the same address.' },
];

// ---------- Leçons ----------

const LESSONS = {
  fr: [
    {
      id: 'manual', title: 'Le problème de la configuration manuelle', html: () => `
<p class="lead">Depuis le début du cours, tu as configuré chaque appareil à la main : une IP, un masque, une passerelle, et depuis le chapitre 6 un serveur DNS. Quatre réglages, sans erreur, sur chaque machine. Avec trois PC, ça va. Et avec trois cents ?</p>
<p>Imagine que tu sois l'administrateur réseau d'un lycée : 300 postes, des portables qui entrent et sortent, des téléphones sur le Wi‑Fi. Configurer tout ça à la main, ce qu'on appelle une <b>configuration statique</b>, pose vite de vrais problèmes.</p>
${diagManual({ dup: 'même IP : conflit', title: 'Configurer à la main, c\'est…', c1: 'des heures de saisie, poste par poste', c2: 'une faute de frappe = un poste coupé', c3: 'deux postes, même IP : conflit', c4: 'un portable qui bouge : à refaire', c5: 'un nouveau DNS : repasser partout' })}
<ul><li><b>C'est long.</b> Quatre réglages par machine, multipliés par des centaines de machines. Et il faut tenir un tableau à jour de qui a quelle adresse.</li>
<li><b>C'est fragile.</b> Une seule erreur de frappe (<code>192.168.1.1O</code> avec la lettre O, une passerelle en <code>.254</code> au lieu de <code>.1</code>) et le poste est coupé du monde. Et c'est l'utilisateur qui s'en aperçoit, pas toi.</li>
<li><b>Les doublons.</b> Si deux machines reçoivent par erreur la même IP, elles se gênent mutuellement : chacune ne marche qu'à moitié, au hasard des réponses ARP (souviens-toi du chapitre 3). C'est une des pannes les plus pénibles à trouver.</li>
<li><b>Ça ne suit pas le mouvement.</b> Ton portable passe du réseau de l'école (<code>10.5.0.0/16</code>) à celui de ta maison (<code>192.168.1.0/24</code>) : avec une IP fixe, il faudrait tout retaper à chaque fois.</li>
<li><b>Le moindre changement coûte cher.</b> Le serveur DNS change d'adresse ? Il faut repasser sur chaque poste.</li></ul>

<h3>La solution : un serveur qui distribue les réglages</h3>
<p>Le <b>DHCP</b> (<i>Dynamic Host Configuration Protocol</i>, protocole de configuration dynamique des hôtes) règle tout ça. On configure <b>une seule fois</b> un serveur, avec une réserve d'adresses et les bons réglages. Ensuite, chaque appareil qui arrive sur le réseau demande sa configuration et la reçoit automatiquement, en une fraction de seconde.</p>
<ul><li>Plus de saisie sur les postes : il suffit de cocher « obtenir une adresse automatiquement ».</li>
<li>Plus de doublons : le serveur tient la liste de ce qu'il a distribué, et ne donne jamais deux fois la même adresse en même temps.</li>
<li>Un changement (nouveau DNS, nouvelle passerelle) ? On le fait sur le serveur, et les postes le récupèrent à leur prochain renouvellement.</li></ul>

<h3>Mais tout n'est pas en DHCP</h3>
<p>Certaines machines doivent rester joignables toujours à la <b>même</b> adresse, parce que d'autres les cherchent : le <b>routeur</b> (c'est la passerelle de tout le monde), les <b>serveurs</b> (DNS, web, et le serveur DHCP lui-même !), souvent les imprimantes. Pour elles, on garde une IP fixe, ou une réservation (on verra ça plus loin).</p>
<table class="cmp"><tr><th></th><th>Configuration statique</th><th>DHCP</th></tr>
<tr><td><b>Qui règle ?</b></td><td>l'administrateur, à la main</td><td>le serveur, automatiquement</td></tr>
<tr><td><b>Pour qui ?</b></td><td>routeurs, serveurs</td><td>PC, portables, téléphones, tablettes</td></tr>
<tr><td><b>Risque d'erreur</b></td><td class="ko">élevé (saisie, doublons)</td><td class="ok">faible</td></tr>
<tr><td><b>Adresse</b></td><td>toujours la même</td><td>peut changer d'un jour à l'autre</td></tr></table>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box est un serveur DHCP. C'est grâce à elle que ton téléphone, ta console ou l'ordinateur d'un ami fonctionnent dès qu'on a tapé le mot de passe du Wi‑Fi. Dans les réglages Wi‑Fi de ton téléphone, l'option « DHCP » (ou « Automatique ») est cochée par défaut.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>La configuration manuelle est longue, fragile, et provoque des doublons d'adresses.</li>
<li>Le <b>DHCP</b> distribue automatiquement IP, masque, passerelle et DNS.</li>
<li>Les équipements que les autres doivent retrouver (routeur, serveurs) gardent une adresse fixe.</li></ul></div>` },
    {
      id: 'dora', title: 'Le DORA, message par message', html: () => `
<p>Tu arrives chez un ami, tu tapes le mot de passe du Wi‑Fi, et deux secondes plus tard ton téléphone a une adresse IP, un masque, une passerelle et un DNS. Il s'est passé une petite conversation en <b>quatre messages</b> entre ton téléphone et le serveur DHCP (chez ton ami, sa box). On la surnomme <b>DORA</b>, d'après les initiales des messages.</p>
${diagDora({ client: 'Nouveau portable', noIp: 'pas encore d\'IP', server: 'Serveur DHCP', d: 'broadcast : « Y a-t-il un serveur DHCP ? »', o: '« Je te propose 192.168.1.100 » + les réglages', r: 'broadcast : « Je prends l\'offre de 192.168.1.2 »', a: '« C\'est confirmé, elle est à toi pour 24 h »' })}

<h3>1. DISCOVER : « Il y a quelqu'un ? »</h3>
<p>Le portable n'a aucune adresse, et il ne sait pas qui est le serveur DHCP, ni même s'il y en a un. Il n'a qu'une solution : crier à tout le réseau local. Regarde les adresses :</p>
<ul><li>IP source <code>0.0.0.0</code> : « je n'ai pas encore d'adresse ».</li>
<li>IP destination <code>255.255.255.255</code> : « à tout le monde ici ». Côté Ethernet, la MAC destination est <code>ff:ff:ff:ff:ff:ff</code>, le broadcast du chapitre 2.</li>
<li>Le message contient la <b>MAC du client</b> et un numéro de transaction (<b>xid</b>), tiré au hasard.</li></ul>

<h3>2. OFFER : « Je te propose ceci »</h3>
<p>Chaque serveur DHCP qui entend le DISCOVER choisit une adresse libre dans sa réserve et la <b>propose</b>, avec tous les réglages qui vont avec. Comme le client n'a pas encore d'IP, la réponse ne peut pas simplement lui être adressée comme d'habitude : selon ce que le client a demandé (un drapeau « broadcast » dans son DISCOVER), le serveur l'envoie en broadcast ou directement à sa MAC. Dans le simulateur, c'est un broadcast.</p>

<h3>3. REQUEST : « D'accord, je prends celle-là »</h3>
<p>Le client accepte l'offre. Surprise : ce message est <b>encore un broadcast</b>, avec toujours <code>0.0.0.0</code> comme source. Pourquoi ? D'abord, le client n'a pas encore le droit d'utiliser l'adresse : elle n'est pas confirmée. Ensuite, s'il y avait plusieurs serveurs, tous doivent apprendre lequel a été choisi : le REQUEST contient l'identifiant du serveur retenu, et les autres comprennent que leur offre est déclinée et remettent leur adresse en réserve.</p>

<h3>4. ACK : « C'est noté, elle est à toi »</h3>
<p>Le serveur confirme (<i>acknowledge</i>), enregistre le <b>bail</b> (cette MAC a cette IP, pour telle durée) et renvoie les réglages définitifs. Comme l'OFFER, l'ACK part en broadcast ou directement vers le client, selon le drapeau « broadcast » que le client a mis dans sa demande (dans le simulateur, c'est un broadcast). Le client applique les réglages : à partir de là, il a une IP et peut communiquer normalement.</p>
<p>Il existe aussi un refus, le <b>NAK</b> : le serveur répond « non » si le client réclame une adresse qui n'est pas valable, par exemple un portable qui revient de chez lui et redemande son ancienne adresse <code>192.168.1.x</code> sur le réseau de l'école. Le client recommence alors tout le DORA depuis le début.</p>

<h3>Les ports : 67 et 68</h3>
<p>Le DHCP voyage en <b>UDP</b> (chapitre 8). Le serveur écoute sur le port <b>67</b>, le client sur le port <b>68</b>. Contrairement à la plupart des clients, qui prennent un port au hasard, le client DHCP utilise toujours le 68 : comme les réponses peuvent arriver en broadcast, tous les clients doivent écouter au même endroit, et c'est le <b>xid</b> et la MAC qui leur permettent de reconnaître la réponse qui leur est destinée.</p>

<h3>Ce que contient l'offre</h3>
${diagOffer({ title: 'Contenu d\'un OFFER (et de l\'ACK)', f1: 'IP proposée', f2: 'Masque', f3: 'Passerelle', f4: 'Serveur DNS', f5: 'Durée du bail', v5: '86400 s (24 h)', f6: 'Serveur DHCP', f7: 'MAC du client', side: 'Comment le client s\'y retrouve', s1: 'Tous les clients reçoivent', s2: 'le broadcast. Chacun garde', s3: 'seulement la réponse qui', s4: 'porte SA MAC et SON xid.', s5: 'Les autres l\'ignorent,', s6: 'comme une lettre mal adressée.' })}
<p>Ce sont exactement les quatre réglages que tu tapais à la main, plus la durée du bail et l'adresse du serveur. Dans le simulateur, clique sur un message DHCP dans l'onglet Échanges : tu retrouves ces champs dans le détail, sauf la durée du bail, que le simulateur ne gère pas.</p>
<div class="keypoint"><b>Conséquence importante du broadcast</b><br>Un routeur ne relaie pas les broadcasts. Le DISCOVER reste donc dans le réseau local : <b>le serveur DHCP doit être dans le même réseau que ses clients</b>, sauf si on met en place un relais (dernière leçon).</div>
<h3>Le DORA dans le terminal</h3>
<p>Dans le simulateur, les échanges DHCP sont les enveloppes <b style="color:#f97316">orange</b>. Les appareils en mode DHCP font leur demande au lancement de la simulation. Tu peux aussi la relancer à la main depuis leur terminal, de deux façons :</p>
<ul><li><code>ipconfig /renew</code>, la vraie commande Windows : elle redemande une adresse et affiche directement le résultat, comme <code>ipconfig</code>.</li>
<li><code>dhcp</code>, une commande propre au simulateur (elle n'existe pas sous Windows) : elle fait la même chose, mais affiche chaque étape du DORA au passage. Idéal pour apprendre.</li></ul>
${diagDhcpCmd({ d: 'DISCOVER envoyé, en broadcast', o: 'OFFER reçu : 192.168.1.100', r: 'REQUEST envoyé, en broadcast', a: 'ACK reçu : c\'est confirmé', then: 'puis la sortie d\'ipconfig' })}
<p>Le terminal est en anglais, comme un vrai PC Windows. <code>Requesting an IP address from a DHCP server...</code> veut dire « demande d'une adresse IP à un serveur DHCP ». <i>sent</i> signifie « envoyé », <i>received from</i> « reçu de ». Tu reconnais les quatre messages, avec l'adresse proposée (<code>192.168.1.100</code>) et celle du serveur (<code>192.168.1.2</code>). Une fois l'ACK reçu, le terminal affiche la nouvelle configuration, comme <code>ipconfig</code>.</p>
<div class="tryit"><b>🛠️ À toi de jouer : regarder le DORA passer</b><p>Lire le DORA, c'est bien ; le voir, c'est mieux. Un portable, un serveur DHCP déjà configuré : relance la demande d'adresse et retrouve les quatre messages dans l'onglet Échanges.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
<div data-quiz></div>`, quiz: quizDoraFr },
    {
      id: 'lease', title: 'Le bail : prêter, renouveler, libérer', html: () => `
<p>Une adresse DHCP n'est pas donnée pour toujours : elle est <b>prêtée</b> pour une durée limitée, le <b>bail</b> (<i>lease</i>). Pourquoi ne pas la donner définitivement ? Parce que les appareils partent sans prévenir. Un téléphone qui quitte le café ne dit pas au revoir. Sans durée limite, son adresse resterait réservée pour toujours, et la réserve finirait par se vider.</p>
<p>La durée varie selon le contexte : souvent 24 h sur une box, 8 jours par défaut sur un serveur DHCP Windows, 1 jour sur un routeur Cisco. Un réseau Wi‑Fi public, où les gens passent vite, utilise plutôt des baux courts (une heure ou deux), pour récupérer rapidement les adresses.</p>

<h3>Le renouvellement, à la moitié du bail</h3>
${diagLease({ title: 'Un bail de 24 h obtenu à 08:00', start: '08:00 · bail obtenu', t1: 'T1 = 50 % · 20:00', t2: 'T2 = 87,5 % · 05:00', t1a: 'renouvelle auprès du même serveur', t1b: '(REQUEST → ACK, en unicast)', end: 'expiration · 08:00', enda: 'l\'adresse est rendue', note: 'Entre T2 et la fin, il demande à n\'importe quel serveur, en broadcast.' })}
<p>Un appareil qui reste connecté ne laisse pas son bail expirer. Il le renouvelle tout seul, en plusieurs temps :</p>
<ol class="steps"><li><b>À 50 % du bail (T1)</b>, le client envoie un REQUEST directement au serveur qui lui a donné l'adresse. Cette fois, il a une IP valide : il peut lui parler en <b>unicast</b>, sans déranger tout le réseau. Le serveur répond par un ACK, et le bail repart pour une durée complète. Pas de DISCOVER ni d'OFFER : on ne refait pas tout, on prolonge.</li>
<li><b>À 87,5 % (T2)</b>, si le serveur n'a toujours pas répondu (en panne ?), le client élargit sa demande : un REQUEST en <b>broadcast</b>, auquel n'importe quel serveur DHCP du réseau peut répondre.</li>
<li><b>À 100 %</b>, si personne n'a répondu, le client doit arrêter d'utiliser l'adresse. Il redémarre un DORA complet.</li></ol>
<p><b>Exemple chiffré.</b> Ton portable obtient un bail de 24 h à 08:00. À 20:00 (la moitié de 24 h, c'est 12 h), il demande une prolongation au serveur, qui accepte : nouveau bail, qui court jusqu'à 20:00 le lendemain, avec un prochain renouvellement prévu à 08:00 le lendemain. Tant que le portable reste allumé et que le serveur répond, il garde la même adresse indéfiniment.</p>
<p>En pratique, la plupart des clients redemandent aussi leur ancienne adresse quand ils reviennent sur un réseau qu'ils connaissent, et le serveur la leur redonne si elle est encore libre. C'est pour ça que ton ordinateur a souvent la même IP chez toi jour après jour, même sans IP fixe.</p>

<h3>La libération</h3>
<p>Un client peut aussi rendre son adresse avant la fin, avec un message <b>RELEASE</b> : « je n'en ai plus besoin, tu peux la redonner ». Sous Windows, la commande <code>ipconfig /release</code> fait exactement ça, et <code>ipconfig /renew</code> redemande une adresse. C'est le grand classique du dépannage : « libère, renouvelle, et regarde si ça repart ». Les deux commandes marchent aussi dans le terminal du simulateur : après <code>ipconfig /release</code>, l'appareil n'a plus ni IP, ni passerelle, ni DNS ; <code>ipconfig /renew</code> relance un DORA et affiche la nouvelle configuration. (Le simulateur se contente de vider la configuration, sans envoyer de vrai message RELEASE : le serveur garde le bail, et <code>/renew</code> te redonne la même adresse.) Beaucoup d'appareils, en revanche, partent sans rien dire : c'est alors l'expiration du bail qui récupère l'adresse.</p>
<p>Pour savoir si une machine est en DHCP, et qui l'a configurée, tape <code>ipconfig /all</code>. Deux lignes t'intéressent :</p>
<ul><li><code>DHCP Enabled. . . . . . . . . . . . : Yes</code> : « DHCP activé : oui ». Avec <code>No</code>, l'adresse a été tapée à la main.</li>
<li><code>DHCP Server . . . . . . . . . . . . : 192.168.1.2</code> : l'adresse du serveur qui a fourni la configuration. Pratique quand un serveur pirate rôde (dernière leçon).</li></ul>
<p>Sur un vrai Windows, tu y verras aussi <code>Lease Obtained</code> et <code>Lease Expires</code> (« bail obtenu », « bail expirant »), avec la date et l'heure de chaque événement. Le simulateur ne les affiche pas, puisqu'il ne gère pas la durée des baux.</p>
<p class="small">Sur un appareil configuré à la main, <code>ipconfig /release</code> et <code>/renew</code> échouent avec un message qui commence par <code>The operation failed</code> et précise <code>DHCP is not enabled</code> : « l'opération a échoué, le DHCP n'est pas activé ». Logique : il n'y a pas de bail à rendre ni à renouveler.</p>

<h3>Et du côté du serveur ?</h3>
<p>Le serveur tient une <b>table des baux</b> : pour chaque adresse distribuée, la MAC du client et l'échéance. C'est grâce à elle qu'il ne donne jamais deux fois la même adresse. Dans le simulateur, ouvre le serveur, onglet <b>Tables</b> : la section « Baux DHCP distribués » liste chaque MAC avec l'IP qu'elle a reçue. Le simulateur ne gère pas de durée de bail : un bail y reste valable tant que la simulation tourne, et un client qui relance <code>ipconfig /renew</code> (ou <code>dhcp</code>) retrouve la même adresse, car le serveur reconnaît sa MAC.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une adresse DHCP est <b>prêtée</b> pour la durée du <b>bail</b>.</li>
<li>Renouvellement à <b>50 %</b> auprès du même serveur (unicast), puis à <b>87,5 %</b> auprès de n'importe lequel (broadcast). À 100 %, l'adresse est perdue.</li>
<li><b>RELEASE</b> rend l'adresse avant la fin ; <code>ipconfig /release</code> puis <code>/renew</code> sous Windows, et dans le simulateur.</li>
<li><code>ipconfig /all</code> montre <code>DHCP Enabled</code> et <code>DHCP Server</code>.</li></ul></div>` },
    {
      id: 'pool', title: 'Configurer un serveur DHCP', html: () => `
<p>Assez de théorie : configurons un serveur. Il a besoin de deux choses : une <b>plage d'adresses</b> à distribuer (le « pool », ou « étendue » dans le vocabulaire Windows), et les <b>réglages</b> à donner aux clients.</p>
${diagPool({ fixed: 'IP fixes (routeur, serveurs)', pool: 'plage distribuée par DHCP', free: 'libre', gives: 'Le serveur donne aussi : masque, passerelle et DNS', gives2: 'Les clients n\'ont plus rien à configurer.' })}

<h3>Choisir la plage</h3>
<p>Prenons le réseau <code>192.168.1.0/24</code> : les adresses utilisables vont de <code>.1</code> à <code>.254</code>. Un découpage classique :</p>
<ul><li><code>.1</code> : le routeur (la passerelle). <code>.2</code> à <code>.99</code> : les serveurs, imprimantes et autres équipements en IP fixe.</li>
<li><code>.100</code> à <code>.150</code> : la plage DHCP. Combien d'adresses ? On compte les deux bornes : 150 − 100 + 1 = <b>51 adresses</b>, donc 51 appareils connectés en même temps au maximum.</li>
<li>Le reste est libre, pour agrandir plus tard.</li></ul>
<p>Si 51 ne suffit pas (un lycée, un café très fréquenté), on élargit la plage, ou on raccourcit le bail pour que les adresses des partis reviennent plus vite.</p>

<h3>Les exclusions</h3>
<p>Sur un vrai serveur, on déclare souvent une étendue large (tout le réseau), puis on en <b>exclut</b> les adresses à ne jamais distribuer : celles du routeur et des serveurs. Le résultat est le même que de choisir une plage plus petite, mais c'est plus clair et plus souple. Voici, pour la culture, ce que ça donne sur un routeur Cisco configuré en serveur DHCP :</p>
<p><code>ip dhcp excluded-address 192.168.1.1 192.168.1.99</code><br><code>ip dhcp pool LAN</code><br><code>&nbsp;network 192.168.1.0 255.255.255.0</code><br><code>&nbsp;default-router 192.168.1.1</code><br><code>&nbsp;dns-server 192.168.1.2</code><br><code>&nbsp;lease 1</code></p>
<p>Tu reconnais tout : les adresses exclues, le réseau, la passerelle (<i>default-router</i>), le DNS et la durée du bail (1 jour). Dans le simulateur, pas de commandes ni d'exclusions : tu remplis un formulaire avec le début et la fin de la plage, le masque, la passerelle et le DNS.</p>

<h3>Les réservations</h3>
<p>Une imprimante en DHCP, c'est pratique… sauf si son adresse change : les PC qui l'utilisent ne la trouvent plus. La <b>réservation</b> résout ce dilemme : on dit au serveur « l'appareil dont la MAC est <code>00:1a:2b:3c:4d:5e</code> reçoit toujours <code>192.168.1.50</code> ». L'imprimante reste en DHCP (rien à configurer sur elle, elle récupère passerelle et DNS à jour), mais son adresse ne bouge jamais. Le serveur la reconnaît grâce à la MAC, présente dans chaque DISCOVER. Le simulateur ne propose pas de réservation.</p>

<div class="keypoint"><b>Les règles d'or</b><ul>
<li>La plage doit être <b>dans le réseau</b> des clients : même adresse réseau, même masque.</li>
<li>Elle ne doit <b>pas contenir les IP fixes</b> (routeur, serveurs), sinon on risque des doublons. Le simulateur évite de lui-même les adresses déjà portées par un appareil, mais un vrai serveur ne le sait pas toujours : c'est le rôle des exclusions.</li>
<li>La <b>passerelle</b> distribuée = l'IP du routeur dans ce réseau ; le <b>DNS</b> distribué = l'IP du serveur DNS.</li>
<li>Le serveur DHCP lui-même a une <b>IP fixe</b> : il ne peut pas se demander une adresse à lui-même !</li></ul></div>
<div class="warn"><b>L'erreur qui ne se voit pas tout de suite</b><br>Une passerelle mal tapée dans la configuration DHCP ne fait aucune erreur visible : les clients reçoivent leur adresse, communiquent dans leur réseau… mais ne peuvent pas en sortir. Et comme c'est distribué, <b>tous</b> les postes ont le problème en même temps. Si tout le monde perd Internet d'un coup après une modification du DHCP, vérifie d'abord la passerelle et le DNS distribués.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Trois portables en mode DHCP attendent une adresse, mais personne ne leur répond. Active le service DHCP sur le serveur avec la plage 192.168.1.100 → 192.168.1.150, le masque 255.255.255.0 et la passerelle 192.168.1.1. Passe en Simulation, observe les quatre messages orange, puis vérifie avec <code>ipconfig /all</code> sur un portable : <code>DHCP Enabled</code> doit valoir <code>Yes</code>, et <code>DHCP Server</code> donner l'adresse du serveur. Jette aussi un œil à l'onglet Tables du serveur.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'relay', title: 'Quand le serveur est loin : relais et 169.254', html: () => `
<p>Dans un petit réseau, le serveur DHCP est à côté des clients. Mais dans une entreprise avec dix réseaux (un par étage, par exemple), on ne va pas installer dix serveurs DHCP. On en met un seul, dans la salle des serveurs, et on veut qu'il serve tout le monde. Problème : le DISCOVER est un <b>broadcast</b>, et un routeur ne laisse jamais passer un broadcast d'un réseau à l'autre.</p>
<p>C'est voulu, d'ailleurs : si les routeurs relayaient les broadcasts, chaque « il y a quelqu'un ? » ferait le tour de toute l'entreprise, voire d'Internet. Le routeur est une frontière, et le broadcast reste dans son réseau.</p>

<h3>L'agent relais</h3>
${diagRelay({ client: 'Portable', noIp: 'pas encore d\'IP', server: 'Serveur DHCP', bc: 'DISCOVER (broadcast)', uc: 'relayé en unicast', note: 'Commande Cisco, sur l\'interface du côté des clients' })}
<p>La solution est un <b>agent relais DHCP</b> (<i>DHCP relay</i>), une fonction qu'on active sur le routeur. Sur un routeur Cisco, c'est la commande <code>ip helper-address</code>, placée sur l'interface côté clients, avec l'adresse du serveur. Voici ce qui se passe :</p>
<ol class="steps"><li>Le portable envoie son DISCOVER en broadcast. Le routeur le reçoit sur son interface <code>192.168.10.1</code>, comme tout le monde dans ce réseau.</li>
<li>Au lieu de l'ignorer, l'agent relais le réemballe dans un paquet <b>unicast</b> adressé au serveur, <code>192.168.20.5</code>, et y inscrit sa propre adresse côté clients (<code>192.168.10.1</code>).</li>
<li>Le serveur voit cette adresse et en déduit que le client est dans le réseau <code>192.168.10.0/24</code>. Il choisit donc l'adresse dans la bonne plage (il en a une par réseau) et répond à l'agent relais.</li>
<li>Le routeur retransmet la réponse au client dans son réseau. Le reste du DORA se passe de la même façon.</li></ol>
<p>Pour le client, rien ne change : il a crié, on lui a répondu. Il ne sait même pas que le serveur est dans un autre réseau.</p>
<div class="warn"><b>Le simulateur n'a pas de relais DHCP</b><br>Dans le simulateur, le serveur DHCP doit être dans le même réseau que ses clients. Si tu le places derrière un routeur, les DISCOVER s'arrêtent au routeur et les clients restent sans adresse. Le relais est à connaître en théorie, c'est un grand classique des examens.</div>

<h3>Personne ne répond : l'adresse 169.254</h3>
<p>Et si aucun serveur ne répond du tout (câble débranché, serveur arrêté, pas de relais) ? Le client réessaie plusieurs fois. Puis, sur la plupart des systèmes (Windows, macOS, certaines distributions Linux), il s'attribue lui-même une adresse dans la plage <code>169.254.0.0/16</code>. Ce mécanisme s'appelle <b>APIPA</b> (<i>Automatic Private IP Addressing</i>) chez Microsoft ; on parle plus généralement d'adresse <b>lien-local</b>.</p>
<ol class="steps"><li>Le client tire une adresse au hasard, par exemple <code>169.254.83.17</code>, avec le masque <code>255.255.0.0</code>.</li>
<li>Il vérifie par ARP que personne d'autre ne l'utilise déjà.</li>
<li>Il la garde, <b>sans passerelle ni DNS</b>, et continue de chercher un serveur DHCP en arrière-plan.</li></ol>
<p>Avec ça, il peut parler aux autres machines du même câble qui sont dans le même cas, mais à personne d'autre. C'est pour ça que <code>169.254</code> est un <b>signal d'alarme</b> : il ne veut pas dire « réseau configuré », mais « le DHCP n'a pas répondu ».</p>
<p><b>Exemple de diagnostic.</b> <code>ipconfig</code> affiche <code>IPv4 Address. . . . . . . . . . . . : 169.254.83.17</code>, <code>Subnet Mask . . . . . . . . . . . . : 255.255.0.0</code> et une ligne <code>Default Gateway</code> vide. (Sur un vrai Windows, l'adresse est même précédée de <code>Autoconfiguration</code>, « configurée automatiquement ».) On vérifie dans l'ordre : le câble ou le Wi‑Fi (le poste est-il vraiment relié ?), puis le serveur DHCP (allumé ? service actif ? plage pleine ?), puis, si le serveur est dans un autre réseau, le relais.</p>
<p class="small">Le simulateur ne gère pas les adresses 169.254 : un appareil en DHCP qui ne reçoit pas de réponse reste simplement sans IP. <code>ipconfig /renew</code> (ou <code>dhcp</code>) affiche alors le vrai message de Windows : <code>An error occurred while renewing interface eth0 : unable to contact your DHCP server. Request has timed out.</code> Traduction : « une erreur s'est produite pendant le renouvellement de l'interface eth0 : impossible de contacter ton serveur DHCP, la demande a expiré ».</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les routeurs ne relaient pas les broadcasts : sans aide, le DHCP ne sort pas du réseau local.</li>
<li>L'<b>agent relais</b> (<code>ip helper-address</code>) transforme le broadcast en unicast vers un serveur distant.</li>
<li>Une adresse en <b>169.254</b> = aucune réponse DHCP. Câble, serveur, relais : à vérifier dans cet ordre.</li></ul></div>` },
    {
      id: 'security', title: 'DHCP et sécurité, récapitulatif', html: () => `
<p>Le DHCP repose sur une confiance aveugle : le client accepte la <b>première</b> offre qui arrive, sans vérifier qui l'envoie. Il n'y a aucune authentification. Sur un réseau où n'importe qui peut brancher une machine, c'est une faiblesse. Voici les deux attaques classiques, et l'idée des protections.</p>

<h3>Le serveur DHCP pirate</h3>
${diagRogue({ client: 'Victime', legit: 'Serveur officiel', legitGw: 'passerelle .1', rogue: 'Serveur pirate', rogueGw: 'passerelle .66', fast: 'offre du pirate : arrivée en premier', slow: 'offre officielle : trop tard' })}
<p>Un attaquant branche sur le réseau une machine qui joue au serveur DHCP. Quand un client envoie son DISCOVER, les deux serveurs répondent. Si le pirate est plus rapide, le client prend son offre. Et dans cette offre, le pirate met ce qu'il veut :</p>
<ul><li>une <b>passerelle</b> qui est sa propre machine : tout le trafic de la victime vers l'extérieur passe par lui. Il peut le lire, puis le transmettre au vrai routeur pour que rien ne paraisse anormal. C'est une attaque de <b>l'homme du milieu</b> ;</li>
<li>un <b>DNS</b> pirate : il répond ce qu'il veut aux questions de noms, et envoie la victime vers de faux sites (le lien avec le chapitre 6).</li></ul>
<p>Ce n'est pas toujours malveillant : un employé qui branche sa box personnelle sur le réseau de l'entreprise crée sans le vouloir un second serveur DHCP. Les collègues reçoivent des adresses d'un autre réseau, et plus rien ne marche pour eux. C'est une panne étonnamment fréquente.</p>

<h3>L'épuisement de la réserve</h3>
<p>Deuxième attaque : l'attaquant envoie des milliers de DISCOVER, chacun avec une fausse adresse MAC différente. Le serveur, de bonne foi, réserve une adresse pour chacun. En quelques secondes, la plage est vide : les vrais clients qui arrivent ne reçoivent plus rien (et finissent en 169.254). C'est un <b>déni de service</b>. Souvent, c'est le premier temps d'une attaque : une fois le serveur officiel muet, le serveur pirate est le seul à répondre.</p>

<h3>Les protections, en idée</h3>
<ul><li><b>Le DHCP snooping</b>, sur les switchs : on indique au switch sur quel port se trouve le vrai serveur (port « de confiance »). Les OFFER et ACK qui arrivent par n'importe quel autre port sont jetés. Le pirate peut crier, ses offres ne sortent pas du switch.</li>
<li><b>La limitation des MAC par port</b> (<i>port security</i>) : un port de switch où est branché un seul PC n'a aucune raison de voir passer des milliers d'adresses MAC différentes. Le switch peut le bloquer.</li></ul>
<p>Ces fonctions existent sur les switchs d'entreprise, pas dans le simulateur. Retiens l'idée : un réseau sérieux ne fait pas confiance à n'importe quel port pour distribuer des adresses.</p>

<h3>Récapitulatif du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le <b>DHCP</b> remplace la configuration manuelle : il distribue IP, masque, passerelle, DNS et durée du bail.</li>
<li><b>DORA</b> : Discover (broadcast, depuis 0.0.0.0), Offer, Request (encore en broadcast), Ack. En <b>UDP</b>, port <b>67</b> côté serveur, <b>68</b> côté client.</li>
<li>Le <b>bail</b> est renouvelé à <b>50 %</b> (unicast), puis à <b>87,5 %</b> (broadcast) ; <b>RELEASE</b> le rend avant la fin.</li>
<li>Le serveur a une <b>plage</b>, des <b>exclusions</b> (les IP fixes) et éventuellement des <b>réservations</b> (MAC → IP).</li>
<li>Le DHCP ne traverse pas les routeurs, sauf avec un <b>agent relais</b> (<code>ip helper-address</code>).</li>
<li><b>169.254.x.x</b> : aucune réponse DHCP, l'appareil s'est donné une adresse de secours.</li>
<li>Menaces : <b>serveur pirate</b> et <b>épuisement</b> ; protections : DHCP snooping, limitation des MAC par port.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinalFr },
  ],
  en: [
    {
      id: 'manual', title: 'The problem with manual configuration', html: () => `
<p class="lead">Since the start of this course, you've configured every device by hand: an IP, a mask, a gateway, and since chapter 6 a DNS server. Four settings, with no mistakes, on every machine. With three PCs, fine. With three hundred?</p>
<p>Imagine you're the network administrator of a school: 300 computers, laptops coming and going, phones on the Wi‑Fi. Configuring all that by hand, what's called a <b>static configuration</b>, quickly causes real problems.</p>
${diagManual({ dup: 'same IP: conflict', title: 'Configuring by hand means…', c1: 'hours of typing, machine by machine', c2: 'one typo = one machine cut off', c3: 'two machines, same IP: conflict', c4: 'a laptop moves: do it all again', c5: 'a new DNS: visit every machine' })}
<ul><li><b>It's slow.</b> Four settings per machine, times hundreds of machines. And you have to keep a spreadsheet of who has which address.</li>
<li><b>It's fragile.</b> A single typo (<code>192.168.1.1O</code> with the letter O, a gateway of <code>.254</code> instead of <code>.1</code>) and the machine is cut off from the world. And the user notices, not you.</li>
<li><b>Duplicates.</b> If two machines get the same IP by mistake, they get in each other's way: each one half works, depending on the ARP replies (remember chapter 3). It's one of the most annoying faults to track down.</li>
<li><b>It can't keep up with movement.</b> Your laptop goes from the school network (<code>10.5.0.0/16</code>) to your home one (<code>192.168.1.0/24</code>): with a static IP, you'd have to retype everything every time.</li>
<li><b>The smallest change is costly.</b> The DNS server changes address? You have to visit every machine again.</li></ul>

<h3>The solution: a server that hands out settings</h3>
<p><b>DHCP</b> (<i>Dynamic Host Configuration Protocol</i>) fixes all that. You configure a server <b>once</b>, with a reserve of addresses and the right settings. After that, every device that joins the network asks for its configuration and receives it automatically, in a fraction of a second.</p>
<ul><li>No more typing on the machines: just tick “obtain an address automatically”.</li>
<li>No more duplicates: the server keeps a list of what it has handed out, and never gives the same address twice at the same time.</li>
<li>A change (new DNS, new gateway)? You make it on the server, and the machines pick it up at their next renewal.</li></ul>

<h3>But not everything uses DHCP</h3>
<p>Some machines must always be reachable at the <b>same</b> address, because others look for them: the <b>router</b> (it's everyone's gateway), the <b>servers</b> (DNS, web, and the DHCP server itself!), often printers. They keep a static IP, or a reservation (we'll see that later).</p>
<table class="cmp"><tr><th></th><th>Static configuration</th><th>DHCP</th></tr>
<tr><td><b>Who sets it?</b></td><td>the administrator, by hand</td><td>the server, automatically</td></tr>
<tr><td><b>For whom?</b></td><td>routers, servers</td><td>PCs, laptops, phones, tablets</td></tr>
<tr><td><b>Risk of error</b></td><td class="ko">high (typing, duplicates)</td><td class="ok">low</td></tr>
<tr><td><b>Address</b></td><td>always the same</td><td>may change from one day to the next</td></tr></table>
<div class="reallife"><b>🏡 At home</b><br>Your box is a DHCP server. That's why your phone, your console or a friend's computer work as soon as the Wi‑Fi password is typed. In your phone's Wi‑Fi settings, the “DHCP” (or “Automatic”) option is ticked by default.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Manual configuration is slow, fragile, and causes duplicate addresses.</li>
<li><b>DHCP</b> automatically hands out IP, mask, gateway and DNS.</li>
<li>Equipment that others must find (router, servers) keeps a static address.</li></ul></div>` },
    {
      id: 'dora', title: 'DORA, message by message', html: () => `
<p>You arrive at a friend's place, type the Wi‑Fi password, and two seconds later your phone has an IP address, a mask, a gateway and a DNS. A little <b>four-message</b> conversation took place between your phone and the DHCP server (at your friend's, their box). It's nicknamed <b>DORA</b>, after the initials of the messages.</p>
${diagDora({ client: 'New laptop', noIp: 'no IP yet', server: 'DHCP server', d: 'broadcast: “Is there a DHCP server?”', o: '“I offer you 192.168.1.100” + the settings', r: 'broadcast: “I\'ll take 192.168.1.2\'s offer”', a: '“Confirmed, it\'s yours for 24 h”' })}

<h3>1. DISCOVER: “Anybody there?”</h3>
<p>The laptop has no address, and doesn't know who the DHCP server is, or even whether there is one. It has only one option: shout to the whole local network. Look at the addresses:</p>
<ul><li>Source IP <code>0.0.0.0</code>: “I don't have an address yet”.</li>
<li>Destination IP <code>255.255.255.255</code>: “to everyone here”. On the Ethernet side, the destination MAC is <code>ff:ff:ff:ff:ff:ff</code>, the broadcast from chapter 2.</li>
<li>The message contains the <b>client's MAC</b> and a transaction number (<b>xid</b>), picked at random.</li></ul>

<h3>2. OFFER: “Here's what I suggest”</h3>
<p>Every DHCP server that hears the DISCOVER picks a free address from its reserve and <b>offers</b> it, together with all the settings that go with it. Since the client has no IP yet, the reply can't simply be addressed to it as usual: depending on what the client asked for (a “broadcast” flag in its DISCOVER), the server sends it as a broadcast or directly to its MAC. In the simulator, it's a broadcast.</p>

<h3>3. REQUEST: “OK, I'll take that one”</h3>
<p>The client accepts the offer. Surprise: this message is <b>still a broadcast</b>, still with <code>0.0.0.0</code> as source. Why? First, the client isn't allowed to use the address yet: it hasn't been confirmed. Second, if there were several servers, they all need to learn which one was chosen: the REQUEST contains the chosen server's identifier, and the others understand their offer was declined and put their address back in the reserve.</p>

<h3>4. ACK: “Noted, it's yours”</h3>
<p>The server confirms (<i>acknowledges</i>), records the <b>lease</b> (this MAC has this IP, for this long) and sends back the final settings. Like the OFFER, the ACK is sent either as a broadcast or straight to the client, depending on the “broadcast” flag the client set in its request (in the simulator, it's a broadcast). The client applies the settings: from then on, it has an IP and can communicate normally.</p>
<p>There is also a refusal, the <b>NAK</b>: the server says “no” if the client asks for an address that isn't valid, for example a laptop coming back from home and asking again for its old <code>192.168.1.x</code> address on the school network. The client then restarts the whole DORA from scratch.</p>

<h3>The ports: 67 and 68</h3>
<p>DHCP travels over <b>UDP</b> (chapter 8). The server listens on port <b>67</b>, the client on port <b>68</b>. Unlike most clients, which pick a random port, the DHCP client always uses 68: since replies may arrive as broadcasts, all clients must listen in the same place, and it's the <b>xid</b> and the MAC that let each of them recognise the reply meant for it.</p>

<h3>What the offer contains</h3>
${diagOffer({ title: 'Contents of an OFFER (and of the ACK)', f1: 'Offered IP', f2: 'Mask', f3: 'Gateway', f4: 'DNS server', f5: 'Lease time', v5: '86400 s (24 h)', f6: 'DHCP server', f7: 'Client MAC', side: 'How the client finds its way', s1: 'Every client receives the', s2: 'broadcast. Each one keeps', s3: 'only the reply carrying', s4: 'ITS MAC and ITS xid.', s5: 'The others ignore it, like', s6: 'a wrongly addressed letter.' })}
<p>These are exactly the four settings you used to type by hand, plus the lease time and the server's address. In the simulator, click a DHCP message in the Exchanges tab: you'll find these fields in the details, except the lease time, which the simulator doesn't handle.</p>
<div class="keypoint"><b>An important consequence of the broadcast</b><br>A router doesn't forward broadcasts. So the DISCOVER stays on the local network: <b>the DHCP server must be on the same network as its clients</b>, unless a relay is set up (last lesson).</div>
<h3>DORA in the terminal</h3>
<p>In the simulator, DHCP exchanges are the <b style="color:#f97316">orange</b> envelopes. Devices in DHCP mode ask when the simulation starts. You can also start the request again by hand from their terminal, in two ways:</p>
<ul><li><code>ipconfig /renew</code>, the real Windows command: it asks for an address again and shows the result directly, like <code>ipconfig</code>.</li>
<li><code>dhcp</code>, a command specific to the simulator (it doesn't exist on Windows): it does the same thing, but shows each DORA step along the way. Ideal for learning.</li></ul>
${diagDhcpCmd({ d: 'DISCOVER sent, as broadcast', o: 'OFFER received: 192.168.1.100', r: 'REQUEST sent, as broadcast', a: 'ACK received: confirmed', then: 'then the ipconfig output' })}
<p>You recognise the four messages, with the offered address (<code>192.168.1.100</code>) and the server's (<code>192.168.1.2</code>). Once the ACK is received, the terminal shows the new configuration, like <code>ipconfig</code>.</p>
<div class="tryit"><b>🛠️ Your turn: watch DORA go by</b><p>Reading about DORA is good; seeing it is better. A laptop, a DHCP server already configured: request an address again and find the four messages in the Exchanges tab.</p><button class="primary" data-ex="2">Load the exercise</button></div>
<div data-quiz></div>`, quiz: quizDoraEn },
    {
      id: 'lease', title: 'The lease: lend, renew, release', html: () => `
<p>A DHCP address isn't given forever: it's <b>lent</b> for a limited time, the <b>lease</b>. Why not give it permanently? Because devices leave without warning. A phone leaving the café doesn't say goodbye. With no time limit, its address would stay reserved forever, and the reserve would eventually run dry.</p>
<p>The duration depends on the context: often 24 h on a home router, 8 days by default on a Windows DHCP server, 1 day on a Cisco router. A public Wi‑Fi network, where people come and go quickly, tends to use short leases (an hour or two) to get addresses back fast.</p>

<h3>Renewal, at half the lease</h3>
${diagLease({ title: 'A 24 h lease obtained at 08:00', start: '08:00 · lease obtained', t1: 'T1 = 50% · 20:00', t2: 'T2 = 87.5% · 05:00', t1a: 'renews with the same server', t1b: '(REQUEST → ACK, unicast)', end: 'expiry · 08:00', enda: 'the address is given up', note: 'Between T2 and the end, it asks any server, by broadcast.' })}
<p>A device that stays connected doesn't let its lease expire. It renews it by itself, in several stages:</p>
<ol class="steps"><li><b>At 50% of the lease (T1)</b>, the client sends a REQUEST directly to the server that gave it the address. This time it has a valid IP: it can talk to it by <b>unicast</b>, without bothering the whole network. The server replies with an ACK, and the lease starts again for a full period. No DISCOVER or OFFER: we don't redo everything, we extend.</li>
<li><b>At 87.5% (T2)</b>, if the server still hasn't answered (down?), the client widens its request: a REQUEST by <b>broadcast</b>, which any DHCP server on the network can answer.</li>
<li><b>At 100%</b>, if nobody has answered, the client must stop using the address. It starts a full DORA again.</li></ol>
<p><b>Worked example.</b> Your laptop gets a 24 h lease at 08:00. At 20:00 (half of 24 h is 12 h), it asks the server for an extension, which accepts: a new lease, running until 20:00 the next day, with the next renewal due at 08:00 the next day. As long as the laptop stays on and the server answers, it keeps the same address indefinitely.</p>
<p>In practice, most clients also ask for their old address again when they return to a network they know, and the server gives it back if it's still free. That's why your computer often has the same IP at home day after day, even without a static IP.</p>

<h3>Releasing</h3>
<p>A client can also hand its address back early, with a <b>RELEASE</b> message: “I don't need it any more, you can give it to someone else”. On Windows, the command <code>ipconfig /release</code> does exactly that, and <code>ipconfig /renew</code> asks for an address again. It's the great troubleshooting classic: “release, renew, and see if it comes back”. Both commands also work in the simulator's terminal: after <code>ipconfig /release</code>, the device has no IP, no gateway and no DNS left; <code>ipconfig /renew</code> runs DORA again and shows the new configuration. (The simulator simply clears the configuration, without sending a real RELEASE message: the server keeps the lease, and <code>/renew</code> gives you the same address back.) Many devices, though, leave without a word: the lease expiry then reclaims the address.</p>
<p>To find out whether a machine uses DHCP, and who configured it, type <code>ipconfig /all</code>. Two lines matter:</p>
<ul><li><code>DHCP Enabled. . . . . . . . . . . . : Yes</code>. With <code>No</code>, the address was typed by hand.</li>
<li><code>DHCP Server . . . . . . . . . . . . : 192.168.1.2</code>: the address of the server that provided the configuration. Handy when a rogue server is around (last lesson).</li></ul>
<p>On a real Windows machine, you'll also see <code>Lease Obtained</code> and <code>Lease Expires</code>, with the date and time of each event. The simulator doesn't show them, since it doesn't handle lease durations.</p>
<p class="small">On a manually configured device, <code>ipconfig /release</code> and <code>/renew</code> fail with a message starting with <code>The operation failed</code> and stating <code>DHCP is not enabled</code>. Makes sense: there's no lease to hand back or renew.</p>

<h3>And on the server side?</h3>
<p>The server keeps a <b>lease table</b>: for each address handed out, the client's MAC and the expiry time. That's how it never gives the same address twice. In the simulator, open the server, <b>Tables</b> tab: the “DHCP leases handed out” section lists each MAC with the IP it received. The simulator doesn't handle lease durations: a lease stays valid as long as the simulation runs, and a client running <code>ipconfig /renew</code> (or <code>dhcp</code>) again gets the same address back, because the server recognises its MAC.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>A DHCP address is <b>lent</b> for the length of the <b>lease</b>.</li>
<li>Renewal at <b>50%</b> with the same server (unicast), then at <b>87.5%</b> with any server (broadcast). At 100%, the address is lost.</li>
<li><b>RELEASE</b> hands the address back early; <code>ipconfig /release</code> then <code>/renew</code> on Windows, and in the simulator.</li>
<li><code>ipconfig /all</code> shows <code>DHCP Enabled</code> and <code>DHCP Server</code>.</li></ul></div>` },
    {
      id: 'pool', title: 'Configuring a DHCP server', html: () => `
<p>Enough theory: let's configure a server. It needs two things: a <b>range of addresses</b> to hand out (the “pool”, or “scope” in Windows vocabulary), and the <b>settings</b> to give clients.</p>
${diagPool({ fixed: 'fixed IPs (router, servers)', pool: 'range handed out by DHCP', free: 'free', gives: 'The server also gives: mask, gateway and DNS', gives2: 'Clients have nothing left to configure.' })}

<h3>Choosing the range</h3>
<p>Take the network <code>192.168.1.0/24</code>: usable addresses go from <code>.1</code> to <code>.254</code>. A classic split:</p>
<ul><li><code>.1</code>: the router (the gateway). <code>.2</code> to <code>.99</code>: servers, printers and other static-IP equipment.</li>
<li><code>.100</code> to <code>.150</code>: the DHCP range. How many addresses? Count both ends: 150 − 100 + 1 = <b>51 addresses</b>, so at most 51 devices connected at the same time.</li>
<li>The rest is free, for growing later.</li></ul>
<p>If 51 isn't enough (a school, a busy café), you widen the range, or shorten the lease so that the addresses of people who left come back faster.</p>

<h3>Exclusions</h3>
<p>On a real server, you often declare a wide scope (the whole network), then <b>exclude</b> the addresses that must never be handed out: the router's and the servers'. The result is the same as picking a smaller range, but it's clearer and more flexible. For general knowledge, here's what it looks like on a Cisco router configured as a DHCP server:</p>
<p><code>ip dhcp excluded-address 192.168.1.1 192.168.1.99</code><br><code>ip dhcp pool LAN</code><br><code>&nbsp;network 192.168.1.0 255.255.255.0</code><br><code>&nbsp;default-router 192.168.1.1</code><br><code>&nbsp;dns-server 192.168.1.2</code><br><code>&nbsp;lease 1</code></p>
<p>You recognise everything: the excluded addresses, the network, the gateway (<i>default-router</i>), the DNS and the lease time (1 day). In the simulator there are no commands and no exclusions: you fill in a form with the start and end of the range, the mask, the gateway and the DNS.</p>

<h3>Reservations</h3>
<p>A printer on DHCP is handy… unless its address changes: the PCs using it can't find it any more. A <b>reservation</b> solves this dilemma: you tell the server “the device whose MAC is <code>00:1a:2b:3c:4d:5e</code> always gets <code>192.168.1.50</code>”. The printer stays on DHCP (nothing to configure on it, it gets an up-to-date gateway and DNS), but its address never moves. The server recognises it by its MAC, present in every DISCOVER. The simulator doesn't offer reservations.</p>

<div class="keypoint"><b>Golden rules</b><ul>
<li>The range must be <b>inside the clients' network</b>: same network address, same mask.</li>
<li>It must <b>not contain fixed IPs</b> (router, servers), or you risk duplicates. The simulator automatically skips addresses already used by a device, but a real server doesn't always know: that's what exclusions are for.</li>
<li>The <b>gateway</b> handed out = the router's IP on that network; the <b>DNS</b> handed out = the DNS server's IP.</li>
<li>The DHCP server itself has a <b>static IP</b>: it can't ask itself for an address!</li></ul></div>
<div class="warn"><b>The mistake you don't see straight away</b><br>A mistyped gateway in the DHCP configuration causes no visible error: clients get their address, communicate within their network… but can't leave it. And since it's handed out, <b>every</b> machine has the problem at once. If everyone loses the Internet suddenly after a DHCP change, check the gateway and DNS handed out first.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Three laptops in DHCP mode are waiting for an address, but nobody answers them. Enable the DHCP service on the server with range 192.168.1.100 → 192.168.1.150, mask 255.255.255.0 and gateway 192.168.1.1. Go to Simulation, watch the four orange messages, then check with <code>ipconfig /all</code> on a laptop: <code>DHCP Enabled</code> should be <code>Yes</code>, and <code>DHCP Server</code> should show the server's address. Also have a look at the server's Tables tab.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'relay', title: 'When the server is far away: relay and 169.254', html: () => `
<p>In a small network, the DHCP server sits next to the clients. But in a company with ten networks (one per floor, say), you won't install ten DHCP servers. You put a single one in the server room and want it to serve everyone. Problem: the DISCOVER is a <b>broadcast</b>, and a router never lets a broadcast through from one network to another.</p>
<p>That's deliberate, by the way: if routers forwarded broadcasts, every “anybody there?” would travel round the whole company, or even the Internet. The router is a border, and the broadcast stays on its network.</p>

<h3>The relay agent</h3>
${diagRelay({ client: 'Laptop', noIp: 'no IP yet', server: 'DHCP server', bc: 'DISCOVER (broadcast)', uc: 'relayed as unicast', note: 'Cisco command, on the client-side interface' })}
<p>The solution is a <b>DHCP relay agent</b>, a feature you enable on the router. On a Cisco router, it's the <code>ip helper-address</code> command, placed on the client-side interface, with the server's address. Here's what happens:</p>
<ol class="steps"><li>The laptop sends its DISCOVER as a broadcast. The router receives it on its <code>192.168.10.1</code> interface, like everyone else on that network.</li>
<li>Instead of ignoring it, the relay agent repackages it in a <b>unicast</b> packet addressed to the server, <code>192.168.20.5</code>, and writes its own client-side address in it (<code>192.168.10.1</code>).</li>
<li>The server sees that address and deduces that the client is on the <code>192.168.10.0/24</code> network. So it picks the address from the right range (it has one per network) and replies to the relay agent.</li>
<li>The router passes the reply on to the client on its network. The rest of DORA happens the same way.</li></ol>
<p>For the client, nothing changes: it shouted, someone answered. It doesn't even know the server is on another network.</p>
<div class="warn"><b>The simulator has no DHCP relay</b><br>In the simulator, the DHCP server must be on the same network as its clients. If you put it behind a router, the DISCOVERs stop at the router and the clients stay without an address. The relay is theory to know: it's a great exam classic.</div>

<h3>Nobody answers: the 169.254 address</h3>
<p>What if no server answers at all (cable unplugged, server stopped, no relay)? The client retries several times. Then, on most systems (Windows, macOS, some Linux distributions), it assigns itself an address in the <code>169.254.0.0/16</code> range. Microsoft calls this mechanism <b>APIPA</b> (<i>Automatic Private IP Addressing</i>); more generally it's called a <b>link-local</b> address.</p>
<ol class="steps"><li>The client picks a random address, for example <code>169.254.83.17</code>, with mask <code>255.255.0.0</code>.</li>
<li>It checks with ARP that nobody else is already using it.</li>
<li>It keeps it, <b>with no gateway and no DNS</b>, and keeps looking for a DHCP server in the background.</li></ol>
<p>With that, it can talk to other machines on the same cable that are in the same situation, but to nobody else. That's why <code>169.254</code> is a <b>warning sign</b>: it doesn't mean “network configured”, it means “DHCP didn't answer”.</p>
<p><b>Diagnosis example.</b> <code>ipconfig</code> shows <code>IPv4 Address. . . . . . . . . . . . : 169.254.83.17</code>, <code>Subnet Mask . . . . . . . . . . . . : 255.255.0.0</code> and an empty <code>Default Gateway</code> line. (On a real Windows machine, the address is even labelled <code>Autoconfiguration</code>.) Check in order: the cable or Wi‑Fi (is the machine really connected?), then the DHCP server (on? service enabled? range full?), then, if the server is on another network, the relay.</p>
<p class="small">The simulator doesn't handle 169.254 addresses: a DHCP device that gets no answer simply stays without an IP. <code>ipconfig /renew</code> (or <code>dhcp</code>) then shows the real Windows message: <code>An error occurred while renewing interface eth0 : unable to contact your DHCP server. Request has timed out.</code></p>
<div class="keypoint"><b>Key points</b><ul>
<li>Routers don't forward broadcasts: without help, DHCP doesn't leave the local network.</li>
<li>The <b>relay agent</b> (<code>ip helper-address</code>) turns the broadcast into unicast towards a remote server.</li>
<li>A <b>169.254</b> address = no DHCP answer. Cable, server, relay: check in that order.</li></ul></div>` },
    {
      id: 'security', title: 'DHCP and security, summary', html: () => `
<p>DHCP relies on blind trust: the client accepts the <b>first</b> offer that arrives, without checking who sent it. There is no authentication at all. On a network where anyone can plug in a machine, that's a weakness. Here are the two classic attacks, and the idea behind the protections.</p>

<h3>The rogue DHCP server</h3>
${diagRogue({ client: 'Victim', legit: 'Official server', legitGw: 'gateway .1', rogue: 'Rogue server', rogueGw: 'gateway .66', fast: 'rogue offer: arrived first', slow: 'official offer: too late' })}
<p>An attacker plugs a machine into the network that plays DHCP server. When a client sends its DISCOVER, both servers answer. If the rogue is faster, the client takes its offer. And in that offer, the rogue puts whatever it wants:</p>
<ul><li>a <b>gateway</b> that is its own machine: all the victim's traffic to the outside goes through it. It can read it, then pass it on to the real router so nothing looks wrong. That's a <b>man-in-the-middle</b> attack;</li>
<li>a rogue <b>DNS</b>: it answers name questions however it likes, and sends the victim to fake sites (the link with chapter 6).</li></ul>
<p>It isn't always malicious: an employee who plugs their personal home router into the company network unknowingly creates a second DHCP server. Colleagues get addresses from another network, and nothing works for them any more. It's a surprisingly common fault.</p>

<h3>Exhausting the reserve</h3>
<p>Second attack: the attacker sends thousands of DISCOVERs, each with a different fake MAC address. The server, in good faith, reserves an address for each one. Within seconds the range is empty: real clients arriving get nothing (and end up on 169.254). It's a <b>denial of service</b>. Often it's the first stage of an attack: once the official server is silent, the rogue server is the only one answering.</p>

<h3>The protections, in principle</h3>
<ul><li><b>DHCP snooping</b>, on switches: you tell the switch which port the real server is on (a “trusted” port). OFFERs and ACKs arriving through any other port are dropped. The rogue can shout, but its offers never leave the switch.</li>
<li><b>Limiting MACs per port</b> (<i>port security</i>): a switch port with a single PC plugged in has no reason to see thousands of different MAC addresses. The switch can block it.</li></ul>
<p>These features exist on enterprise switches, not in the simulator. Remember the idea: a serious network doesn't trust just any port to hand out addresses.</p>

<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li><b>DHCP</b> replaces manual configuration: it hands out IP, mask, gateway, DNS and lease time.</li>
<li><b>DORA</b>: Discover (broadcast, from 0.0.0.0), Offer, Request (still a broadcast), Ack. Over <b>UDP</b>, port <b>67</b> on the server, <b>68</b> on the client.</li>
<li>The <b>lease</b> is renewed at <b>50%</b> (unicast), then at <b>87.5%</b> (broadcast); <b>RELEASE</b> hands it back early.</li>
<li>The server has a <b>range</b>, <b>exclusions</b> (the static IPs) and possibly <b>reservations</b> (MAC → IP).</li>
<li>DHCP doesn't cross routers, unless there's a <b>relay agent</b> (<code>ip helper-address</code>).</li>
<li><b>169.254.x.x</b>: no DHCP answer, the device gave itself a fallback address.</li>
<li>Threats: <b>rogue server</b> and <b>exhaustion</b>; protections: DHCP snooping, limiting MACs per port.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinalEn },
  ],
};

export default {
  id: 'dhcp', icon: '🏨',
  title: { fr: 'Le DHCP', en: 'DHCP' },
  summary: { fr: 'Comment les appareils obtiennent tout seuls leur adresse IP en arrivant sur le réseau : le DORA, le bail, la configuration du serveur et ses pièges.', en: 'How devices get their IP address by themselves when they join the network: DORA, the lease, server configuration and its pitfalls.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : voir le DORA', en: 'Exercise: watching DORA' },
      text: { fr: 'Le serveur DHCP est prêt. Ouvre le terminal du portable et tape « dhcp » pour redemander une adresse en voyant chaque étape du DORA (« ipconfig /renew » fait la même chose, sans le détail), puis ouvre son onglet Échanges : retrouve Discover, Offer, Request et Ack, et note qui parle en broadcast. Regarde enfin le bail dans l\'onglet Tables du serveur.', en: 'The DHCP server is ready. Open the laptop\'s terminal and type "dhcp" to ask for an address again while seeing each DORA step ("ipconfig /renew" does the same, without the detail), then open its Exchanges tab: find Discover, Offer, Request and Ack, and note who talks in broadcast. Finally, look at the lease in the server\'s Tables tab.' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const s = topo.addNode('server', 700, 280); s.name = en ? 'Server' : 'Serveur'; s.ifaces[0].ip = '192.168.1.2'; s.gateway = '192.168.1.1';
        Object.assign(s.services.dhcp, { enabled: true, start: '192.168.1.100', end: '192.168.1.150', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.2' });
        const l = topo.addNode('laptop', 200, 280); l.name = en ? 'Laptop' : 'Portable'; l.dhcp = true; l.ifaces[0].ip = '';
        topo.connect(l, sw); topo.connect(s, sw);
      },
    },
    1: {
      title: { fr: 'Exercice : l\'accueil des portables', en: 'Exercise: welcoming the laptops' },
      text: { fr: 'Les 3 portables sont en mode DHCP mais personne ne leur répond. Sur le serveur (192.168.1.2), active le service DHCP avec la plage 192.168.1.100 → 192.168.1.150, masque 255.255.255.0, passerelle 192.168.1.1. Passe en Simulation : observe les échanges orange, puis vérifie avec « ipconfig /all » sur un portable (DHCP Enabled, DHCP Server).', en: 'The 3 laptops are in DHCP mode but nobody answers them. On the server (192.168.1.2), enable the DHCP service with range 192.168.1.100 → 192.168.1.150, mask 255.255.255.0, gateway 192.168.1.1. Go to Simulation: watch the orange exchanges, then check with “ipconfig /all” on a laptop (DHCP Enabled, DHCP Server).' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const s = topo.addNode('server', 450, 470); s.name = en ? 'Server' : 'Serveur'; s.ifaces[0].ip = '192.168.1.2'; s.gateway = '192.168.1.1';
        Object.assign(s.services.dhcp, { enabled: false, start: '', end: '', mask: '', gateway: '', dns: '' });
        [[180, 120], [450, 90], [720, 120]].forEach(([x, y], i) => {
          const l = topo.addNode('laptop', x, y); l.name = (en ? 'Laptop' : 'Portable') + (i + 1); l.dhcp = true; l.ifaces[0].ip = '';
          topo.connect(l, sw);
        });
        topo.connect(s, sw);
      },
    },
  },
};
