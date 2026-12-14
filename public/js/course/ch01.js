// Chapitre 1 — Les bases : adresse IP, masque, passerelle
import { img, txt, envelope, step } from './kit.js';

function diagNetwork(L) {
  return `<svg viewBox="0 0 640 190" class="diag">
  <line x1="100" y1="80" x2="320" y2="80" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
  <line x1="320" y1="80" x2="540" y2="80" stroke="#334155" stroke-width="5" stroke-linecap="round"/>
  ${img('pc', 60, 40, 80)}${img('switch', 280, 40, 80)}${img('pc', 500, 40, 80)}
  ${envelope(210, 80)}
  ${txt(210, 58, L.packet, { size: 12, weight: 600, fill: '#2563eb' })}
  ${txt(100, 145, 'Alice', { weight: 700 })}${txt(100, 163, '192.168.1.10', { mono: true, size: 11, fill: '#475569' })}
  ${txt(320, 145, 'Switch', { weight: 700 })}${txt(320, 163, L.switchRole, { size: 11, fill: '#475569' })}
  ${txt(540, 145, 'Bob', { weight: 700 })}${txt(540, 163, '192.168.1.20', { mono: true, size: 11, fill: '#475569' })}
  ${txt(210, 110, L.cable, { size: 11, fill: '#64748b' })}
</svg>`;
}

function diagIp(L) {
  const box = (x, v, col) => `<rect x="${x}" y="18" width="96" height="52" rx="10" fill="${col}22" stroke="${col}" stroke-width="2"/>${txt(x + 48, 53, v, { size: 26, weight: 700, mono: true, fill: col })}`;
  const house = (x, n) => `<g transform="translate(${x} 92)">
    <path d="M0 40 L40 8 L80 40 Z" fill="#f97316"/><rect x="8" y="40" width="64" height="44" fill="#fff7ed" stroke="#fdba74" stroke-width="2"/>
    <rect x="30" y="58" width="20" height="26" fill="#9a3412"/><rect x="26" y="44" width="28" height="13" rx="3" fill="#16a34a"/>${txt(40, 54.5, n, { size: 11, weight: 700, fill: '#fff', mono: true })}</g>`;
  return `<svg viewBox="0 0 640 250" class="diag">
  ${box(70, '192', '#2563eb')}${txt(174, 58, '.', { size: 28, weight: 700 })}${box(180, '168', '#2563eb')}${txt(284, 58, '.', { size: 28, weight: 700 })}
  ${box(290, '1', '#2563eb')}${txt(394, 58, '.', { size: 28, weight: 700 })}${box(400, '10', '#16a34a')}
  <path d="M74 80 v8 h312 v-8" fill="none" stroke="#2563eb" stroke-width="2"/>${txt(230, 104, L.netPart, { weight: 700, fill: '#2563eb' })}
  <path d="M404 80 v8 h88 v-8" fill="none" stroke="#16a34a" stroke-width="2"/>${txt(448, 104, L.hostPart, { weight: 700, fill: '#16a34a' })}
  ${house(70, '10')}${house(250, '11')}${house(430, '20')}
  <rect x="30" y="178" width="580" height="30" rx="6" fill="#64748b"/>
  <path d="M40 193 H600" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/>
  ${txt(320, 232, L.street, { weight: 700, size: 13, fill: '#334155' })}
</svg>`;
}

function diagMask(L) {
  const cols = [180, 290, 400, 510];
  const ip = ['192', '168', '1', '10'], mask = ['255', '255', '255', '0'];
  let cells = '';
  cols.forEach((x, i) => {
    const net = i < 3, col = net ? '#2563eb' : '#16a34a';
    cells += `<rect x="${x - 48}" y="20" width="96" height="40" rx="8" fill="#fff" stroke="#cbd5e1"/>${txt(x, 47, ip[i], { size: 20, weight: 700, mono: true })}`;
    cells += `<rect x="${x - 48}" y="72" width="96" height="40" rx="8" fill="${col}18" stroke="${col}"/>${txt(x, 99, mask[i], { size: 20, weight: 700, mono: true, fill: col })}`;
  });
  return `<svg viewBox="0 0 640 210" class="diag">
  ${txt(115, 46, L.ip, { anchor: 'end', weight: 600, fill: '#475569' })}${txt(115, 98, L.mask, { anchor: 'end', weight: 600, fill: '#475569' })}
  ${cells}
  <rect x="132" y="128" width="316" height="34" rx="8" fill="#2563eb"/>${txt(290, 150, L.fixed, { weight: 700, fill: '#fff' })}
  <rect x="462" y="128" width="96" height="34" rx="8" fill="#16a34a"/>${txt(510, 150, L.free, { weight: 700, fill: '#fff' })}
  ${txt(290, 190, L.street, { size: 12, fill: '#2563eb' })}${txt(510, 190, L.number, { size: 12, fill: '#16a34a' })}
</svg>`;
}

function diagGateway(L) {
  return `<svg viewBox="0 0 680 270" class="diag">
  <rect x="10" y="20" width="270" height="215" rx="16" fill="#eff6ff" stroke="#93c5fd" stroke-width="2" stroke-dasharray="7 5"/>
  <rect x="400" y="20" width="270" height="215" rx="16" fill="#ecfdf5" stroke="#6ee7b7" stroke-width="2" stroke-dasharray="7 5"/>
  ${txt(24, 226, L.net1, { anchor: 'start', weight: 700, fill: '#1d4ed8', size: 12 })}
  ${txt(656, 226, L.net2, { anchor: 'end', weight: 700, fill: '#047857', size: 12 })}
  <g stroke="#334155" stroke-width="5" stroke-linecap="round">
    <line x1="80" y1="95" x2="182" y2="160"/><line x1="182" y1="160" x2="340" y2="160"/><line x1="340" y1="160" x2="498" y2="160"/><line x1="498" y1="160" x2="600" y2="95"/>
  </g>
  ${img('pc', 48, 58, 64)}${img('switch', 150, 128, 64)}${img('router', 308, 128, 64)}${img('switch', 466, 128, 64)}${img('pc', 568, 58, 64)}
  ${txt(80, 136, 'Alice', { weight: 700 })}${txt(80, 152, '192.168.1.10', { mono: true, size: 10.5, fill: '#475569' })}
  ${txt(600, 136, 'Charlie', { weight: 700 })}${txt(600, 152, '192.168.2.20', { mono: true, size: 10.5, fill: '#475569' })}
  ${txt(340, 212, L.router, { weight: 700 })}
  <rect x="236" y="220" width="96" height="20" rx="5" fill="#2563eb"/>${txt(284, 234, '192.168.1.1', { mono: true, size: 10.5, fill: '#fff' })}
  <rect x="348" y="220" width="96" height="20" rx="5" fill="#059669"/>${txt(396, 234, '192.168.2.1', { mono: true, size: 10.5, fill: '#fff' })}
  <path d="M90 60 C 200 10, 300 70, 335 118" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arr)"/>
  <path d="M348 118 C 390 60, 500 10, 590 58" fill="none" stroke="#f97316" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arr)"/>
  <defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#f97316"/></marker></defs>
  ${step(150, 44, 1)}${step(340, 104, 2)}${step(500, 40, 3)}
  ${txt(340, 260, L.gwNote, { size: 11.5, fill: '#9a3412', weight: 600 })}
</svg>`;
}

const LESSONS = {
  fr: [
    {
      id: 'network', title: 'Un réseau, c\'est quoi ?', html: () => `
<p>Chaque fois que tu envoies un message, regardes une vidéo ou ouvres une page web, des informations circulent entre des appareils reliés entre eux : c'est ça, un <b>réseau</b>. Ces informations ne voyagent pas d'un bloc. Elles sont découpées en petits morceaux appelés <b>paquets</b>, un peu comme des lettres qui porteraient chacune l'adresse de l'expéditeur et celle du destinataire.</p>
${diagNetwork({ packet: 'un paquet', switchRole: 'distribue les paquets', cable: 'câble réseau' })}
<p>Pour que ça marche, chaque appareil a besoin de <b>trois réglages</b>, qu'on va voir un par un :</p>
<ol><li><b>l'adresse IP</b> : son adresse postale ;</li><li><b>le masque</b> : pour savoir qui habite dans « sa rue » ;</li><li><b>la passerelle</b> : à qui confier les lettres pour l'extérieur.</li></ol>
<div class="reallife"><b>🏡 Chez toi</b><br>Tu as déjà un réseau à la maison. Ta <b>box internet</b> joue à la fois le rôle du switch (elle relie ton téléphone, ton ordinateur, ta télé) et celui du routeur (elle les relie à Internet). Chacun de tes appareils a bien ses trois réglages : simplement, c'est la box qui les lui donne automatiquement. On verra comment au chapitre 7.</div>` },
    {
      id: 'ip', title: 'L\'adresse IP', html: () => `
<p>L'<b>adresse IP</b> identifie un appareil sur le réseau. Elle s'écrit avec <b>4 nombres de 0 à 255</b> séparés par des points.</p>
${diagIp({ netPart: 'le réseau = le nom de la rue', hostPart: 'l\'appareil = le n°', street: 'Rue « 192.168.1 »' })}
<p>Lis-la comme une adresse postale : <code>192.168.1.10</code>, c'est « le n°<b>10</b> de la rue <b>192.168.1</b> ». Tous les voisins d'une même rue ont le même début d'adresse, seul le numéro change.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>Deux appareils d'un même réseau ne doivent <b>jamais</b> avoir la même IP (deux maisons au même numéro : le facteur ne s'en sort plus).</li>
<li>Les voisins partagent le début : <code>192.168.1.10</code>, <code>192.168.1.11</code>, <code>192.168.1.20</code>…</li>
<li>Évite les numéros <code>.0</code> et <code>.255</code> : ils sont réservés (le nom de la rue et « tout le monde dans la rue »).</li></ul></div>
<div class="reallife"><b>🏡 Va voir sur ton téléphone</b><br>Dans les réglages Wi‑Fi, touche ton réseau : tu verras sans doute une adresse du genre <code>192.168.1.x</code> ou <code>192.168.0.x</code>. Ce sont des adresses « de maison », que des millions de foyers utilisent en même temps sans se gêner. Comment c'est possible ? C'est une autre histoire, pour plus tard.</div>` },
    {
      id: 'mask', title: 'Le masque de sous-réseau', html: () => `
<p>C'est le réglage qui fait décrocher le plus de débutants, alors on y va doucement. Dans <code>192.168.1.10</code>, où s'arrête le nom de la rue et où commence le numéro ? Rien dans l'adresse ne le dit : c'est le <b>masque</b> qui s'en charge.</p>
${diagMask({ ip: 'Adresse IP', mask: 'Masque', fixed: '255 = partie réseau : identique pour tous', free: '0 = appareil', street: 'la rue', number: 'le numéro' })}
<div class="analogy"><b>🔦 Imagine un pochoir</b><br>Pose le masque sur l'adresse comme un pochoir. Là où il y a <b>255</b>, le chiffre fait partie du <b>nom de la rue</b> : il doit être <b>identique</b> chez tous les voisins. Là où il y a <b>0</b>, c'est le <b>numéro de maison</b> : il <b>change</b> d'un appareil à l'autre.</div>
<p>Le masque le plus courant est <code>255.255.255.0</code>, qu'on écrit aussi <code>/24</code> (24 bits à 1). Il permet 254 appareils dans la même rue. D'autres masques existent (<code>255.255.0.0</code>, <code>/26</code>…), mais celui-ci couvre l'immense majorité des réseaux que tu croiseras au début.</p>
<p><b>À quoi ça sert ?</b> Avant d'envoyer un paquet, l'appareil compare la rue de la destination avec la sienne :</p>
<table class="cmp"><tr><th>Moi</th><th>Destination</th><th>Masque /24</th><th>Résultat</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.20</code></td><td>rues 192.168.1 = 192.168.1</td><td class="ok">✔ Même rue : envoi direct</td></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.2.20</code></td><td>rues 192.168.1 ≠ 192.168.2</td><td class="ko">✘ Autre rue : il faut la passerelle</td></tr></table>
<div class="tryit"><b>🧪 Essaie toi-même</b><div class="checker" data-checker></div></div>` },
    {
      id: 'gateway', title: 'La passerelle', html: () => `
<p>Quand la destination n'est <b>pas dans ma rue</b>, je ne peux pas lui livrer le paquet moi-même. Je le confie à la <b>passerelle</b> : le <b>routeur</b> qui relie ma rue aux autres.</p>
${diagGateway({ net1: 'Réseau 192.168.1.0 /24', net2: 'Réseau 192.168.2.0 /24', router: 'Routeur', gwNote: 'La passerelle d\'Alice = 192.168.1.1 (l\'IP du routeur dans SA rue)' })}
<ol class="steps"><li><b>Alice</b> veut joindre <code>192.168.2.20</code>. Avec son masque, elle voit que ce n'est pas sa rue.</li>
<li>Elle envoie donc le paquet à sa <b>passerelle</b>, <code>192.168.1.1</code>. Le <b>routeur</b> regarde l'adresse et sait qu'il touche aussi le réseau 192.168.2.</li>
<li>Le routeur remet le paquet à <b>Charlie</b>. Pour la réponse, Charlie fait pareil avec <b>sa</b> passerelle, <code>192.168.2.1</code>.</li></ol>
<div class="analogy"><b>🏤 Comme au bureau de poste</b><br>Pour une lettre à ton voisin, tu la glisses toi-même dans sa boîte. Pour une lettre vers une autre ville, tu la déposes au <b>bureau de poste de ton quartier</b>, qui se charge du reste. La passerelle, c'est l'adresse de ce bureau de poste.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>La passerelle doit être <b>dans la même rue</b> que l'appareil (même début d'adresse).</li>
<li>Un routeur a <b>une IP par réseau</b> qu'il relie : c'est pour ça qu'il a deux adresses ici.</li>
<li>Sans passerelle, un appareil ne peut parler qu'à sa propre rue.</li></ul></div>
<div class="reallife"><b>🏡 Chez toi</b><br>La passerelle de tous tes appareils, c'est ta box. C'est pour ça que, quand sa connexion Internet tombe, tu peux encore imprimer sur l'imprimante du salon (elle est dans ta rue) mais plus ouvrir un site (il faut sortir de la rue).</div>` },
    {
      id: 'recap', title: 'Récap & exercices', html: () => `
<div class="keypoint"><b>Les 3 réglages en une phrase</b><ul>
<li><b>Adresse IP</b> : mon adresse (la rue + mon numéro), unique.</li>
<li><b>Masque</b> : quelle partie de l'adresse est le nom de la rue.</li>
<li><b>Passerelle</b> : le routeur de ma rue, pour tout ce qui va ailleurs.</li></ul></div>
<p><b>Les pièges dans lesquels presque tout le monde tombe au début :</b></p>
<ul><li>Deux appareils avec la <b>même IP</b>.</li><li>Deux appareils censés être voisins mais pas dans la <b>même rue</b> (ex. <code>192.168.1.10</code> et <code>192.168.0.20</code>).</li>
<li><b>Passerelle oubliée</b>, ou passerelle qui n'est pas dans la rue de l'appareil.</li><li>Faute de frappe dans le <b>masque</b> (<code>255.255.0.255</code> n'existe pas).</li></ul>
<p><b>Quelques adresses à reconnaître au premier coup d'œil :</b></p>
<table class="cmp"><tr><th>Adresse</th><th>Ce qu'elle veut dire</th></tr>
<tr><td><code>127.0.0.1</code></td><td>« moi-même » (boucle locale) : un appareil qui se parle à lui-même, pratique pour tester</td></tr>
<tr><td><code>169.254.x.x</code></td><td>l'appareil voulait une adresse par DHCP et <b>personne n'a répondu</b> : il s'en est inventé une. Si tu vois ça, cherche du côté du DHCP</td></tr>
<tr><td><code>x.x.x.255</code> (en /24)</td><td>« tout le monde dans la rue » (broadcast)</td></tr>
<tr><td><code>0.0.0.0</code></td><td>« aucune adresse » ou « n'importe laquelle », selon le contexte (dans une route : « tout le reste »)</td></tr>
<tr><td><code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code></td><td>adresses <b>privées</b>, réservées aux réseaux internes (on verra pourquoi au chapitre 12)</td></tr></table>
<p><b>Exercices pratiques</b> : chaque exercice charge un petit réseau dans le simulateur avec une erreur à corriger.</p>
<div class="exercises">
<div class="ex"><b>Exercice 1 : voisins fâchés</b><p>Deux PC sur le même switch n'arrivent pas à se pinger. Trouve l'erreur d'adresse IP et corrige-la.</p><button class="primary" data-ex="1">Charger l'exercice 1</button></div>
<div class="ex"><b>Exercice 2 : la porte de sortie</b><p>Deux réseaux reliés par un routeur, mais personne ne sort de sa rue. Configure les passerelles.</p><button class="primary" data-ex="2">Charger l'exercice 2</button></div>
</div>` },
  ],

  en: [
    {
      id: 'network', title: 'What is a network?', html: () => `
<p>Every time you send a message, watch a video or open a web page, information travels between connected devices: that is a <b>network</b>. The information does not travel in one block. It is cut into small pieces called <b>packets</b>, a bit like letters that each carry the sender's and the recipient's address.</p>
${diagNetwork({ packet: 'a packet', switchRole: 'distributes packets', cable: 'network cable' })}
<p>For this to work, each device needs <b>three settings</b>, which we will see one by one:</p>
<ol><li><b>the IP address</b>: its postal address;</li><li><b>the subnet mask</b>: to know who lives on “its street”;</li><li><b>the gateway</b>: who to hand letters to for the outside world.</li></ol>
<div class="reallife"><b>🏡 At home</b><br>You already have a network at home. Your <b>internet box</b> acts both as the switch (it connects your phone, computer and TV) and as the router (it connects them to the Internet). Each of your devices does have its three settings: the box simply hands them out automatically. We'll see how in chapter 7.</div>` },
    {
      id: 'ip', title: 'The IP address', html: () => `
<p>The <b>IP address</b> identifies a device on the network. It is written as <b>4 numbers from 0 to 255</b> separated by dots.</p>
${diagIp({ netPart: 'the network = the street name', hostPart: 'the device = the house no.', street: '“192.168.1” Street' })}
<p>Read it like a postal address: <code>192.168.1.10</code> is “number <b>10</b>, <b>192.168.1</b> Street”. All neighbours on a street share the same beginning; only the number changes.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>Two devices on the same network must <b>never</b> have the same IP (two houses with the same number: the mail carrier gets lost).</li>
<li>Neighbours share the beginning: <code>192.168.1.10</code>, <code>192.168.1.11</code>, <code>192.168.1.20</code>…</li>
<li>Avoid <code>.0</code> and <code>.255</code>: they are reserved (the street name itself and “everyone on the street”).</li></ul></div>
<div class="reallife"><b>🏡 Check your phone</b><br>In the Wi‑Fi settings, tap your network: you'll probably see an address like <code>192.168.1.x</code> or <code>192.168.0.x</code>. These are “home” addresses, used by millions of households at the same time without clashing. How is that possible? Another story, for later.</div>` },
    {
      id: 'mask', title: 'The subnet mask', html: () => `
<p>This is the setting where most beginners get lost, so let's go slowly. In <code>192.168.1.10</code>, where does the street name end and the house number begin? Nothing in the address says so: the <b>mask</b> does.</p>
${diagMask({ ip: 'IP address', mask: 'Mask', fixed: '255 = network part: same for everyone', free: '0 = device', street: 'the street', number: 'the number' })}
<div class="analogy"><b>🔦 Picture a stencil</b><br>Lay the mask over the address like a stencil. Where there is <b>255</b>, the number is part of the <b>street name</b>: it must be <b>identical</b> for all neighbours. Where there is <b>0</b>, it is the <b>house number</b>: it <b>changes</b> from one device to the next.</div>
<p>The most common mask is <code>255.255.255.0</code>, also written <code>/24</code> (24 bits set to 1). It allows 254 devices on the same street. Other masks exist (<code>255.255.0.0</code>, <code>/26</code>…), but this one covers the vast majority of networks you'll meet at first.</p>
<p><b>What is it for?</b> Before sending a packet, the device compares the destination's street with its own:</p>
<table class="cmp"><tr><th>Me</th><th>Destination</th><th>Mask /24</th><th>Result</th></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.1.20</code></td><td>streets 192.168.1 = 192.168.1</td><td class="ok">✔ Same street: direct delivery</td></tr>
<tr><td><code>192.168.1.10</code></td><td><code>192.168.2.20</code></td><td>streets 192.168.1 ≠ 192.168.2</td><td class="ko">✘ Other street: use the gateway</td></tr></table>
<div class="tryit"><b>🧪 Try it yourself</b><div class="checker" data-checker></div></div>` },
    {
      id: 'gateway', title: 'The gateway', html: () => `
<p>When the destination is <b>not on my street</b>, I cannot deliver the packet myself. I hand it to the <b>gateway</b>: the <b>router</b> that connects my street to the others.</p>
${diagGateway({ net1: 'Network 192.168.1.0 /24', net2: 'Network 192.168.2.0 /24', router: 'Router', gwNote: 'Alice\'s gateway = 192.168.1.1 (the router\'s IP on HER street)' })}
<ol class="steps"><li><b>Alice</b> wants to reach <code>192.168.2.20</code>. Using her mask, she sees it is not her street.</li>
<li>So she sends the packet to her <b>gateway</b>, <code>192.168.1.1</code>. The <b>router</b> reads the address and knows it is also connected to network 192.168.2.</li>
<li>The router delivers the packet to <b>Charlie</b>. For the reply, Charlie does the same with <b>his</b> gateway, <code>192.168.2.1</code>.</li></ol>
<div class="analogy"><b>🏤 Like the post office</b><br>For a letter to your neighbour, you drop it in their mailbox yourself. For a letter to another city, you take it to <b>your neighbourhood post office</b>, which handles the rest. The gateway is the address of that post office.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>The gateway must be <b>on the same street</b> as the device (same beginning of address).</li>
<li>A router has <b>one IP per network</b> it connects: that is why it has two addresses here.</li>
<li>Without a gateway, a device can only talk to its own street.</li></ul></div>
<div class="reallife"><b>🏡 At home</b><br>The gateway of all your devices is your box. That's why, when its Internet connection drops, you can still print on the living-room printer (it's on your street) but can no longer open a website (that means leaving the street).</div>` },
    {
      id: 'recap', title: 'Recap & exercises', html: () => `
<div class="keypoint"><b>The 3 settings in one sentence</b><ul>
<li><b>IP address</b>: my address (street + my number), unique.</li>
<li><b>Mask</b>: which part of the address is the street name.</li>
<li><b>Gateway</b>: my street's router, for everything going elsewhere.</li></ul></div>
<p><b>The traps almost everyone falls into at first:</b></p>
<ul><li>Two devices with the <b>same IP</b>.</li><li>Two devices meant to be neighbours but not on the <b>same street</b> (e.g. <code>192.168.1.10</code> and <code>192.168.0.20</code>).</li>
<li><b>Forgotten gateway</b>, or a gateway that is not on the device's street.</li><li>A typo in the <b>mask</b> (<code>255.255.0.255</code> does not exist).</li></ul>
<p><b>A few addresses to recognise at a glance:</b></p>
<table class="cmp"><tr><th>Address</th><th>What it means</th></tr>
<tr><td><code>127.0.0.1</code></td><td>“myself” (loopback): a device talking to itself, handy for testing</td></tr>
<tr><td><code>169.254.x.x</code></td><td>the device wanted an address by DHCP and <b>nobody answered</b>: it made one up. If you see this, look at DHCP</td></tr>
<tr><td><code>x.x.x.255</code> (in /24)</td><td>“everyone on the street” (broadcast)</td></tr>
<tr><td><code>0.0.0.0</code></td><td>“no address” or “any”, depending on context (in a route: “everything else”)</td></tr>
<tr><td><code>10.x</code>, <code>172.16–31.x</code>, <code>192.168.x</code></td><td><b>private</b> addresses, reserved for internal networks (see why in chapter 12)</td></tr></table>
<p><b>Hands-on exercises</b>: each one loads a small network into the simulator with a mistake to fix.</p>
<div class="exercises">
<div class="ex"><b>Exercise 1: neighbours not talking</b><p>Two PCs on the same switch cannot ping each other. Find the IP address mistake and fix it.</p><button class="primary" data-ex="1">Load exercise 1</button></div>
<div class="ex"><b>Exercise 2: the way out</b><p>Two networks joined by a router, but nobody can leave their street. Configure the gateways.</p><button class="primary" data-ex="2">Load exercise 2</button></div>
</div>` },
  ],
}

export default {
  id: 'basics', icon: '🏠',
  title: { fr: 'Les bases : IP, masque, passerelle', en: 'Basics: IP, mask, gateway' },
  summary: { fr: 'Les trois réglages indispensables de tout appareil, expliqués avec des rues et des maisons.', en: 'The three settings every device needs, explained with streets and houses.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : voisins fâchés', en: 'Exercise: neighbours not talking' },
      text: { fr: 'PC-A et PC-B sont branchés sur le même switch, mais leur ping échoue. Passe en Simulation, fais « ping 192.168.2.20 » depuis PC-A, puis repasse en Conception et corrige l\'IP de PC-B pour qu\'il habite dans la même rue que PC-A.', en: 'PC-A and PC-B are on the same switch, but their ping fails. Go to Simulation, run “ping 192.168.2.20” from PC-A, then go back to Design and fix PC-B\'s IP so it lives on the same street as PC-A.' },
      build: (topo) => {
        const sw = topo.addNode('switch', 400, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 140); a.name = 'PC-A'; a.ifaces[0].ip = '192.168.1.10';
        const b = topo.addNode('pc', 600, 140); b.name = 'PC-B'; b.ifaces[0].ip = '192.168.2.20';
        topo.connect(a, sw); topo.connect(b, sw);
      },
    },
    2: {
      title: { fr: 'Exercice : la porte de sortie', en: 'Exercise: the way out' },
      text: { fr: 'Alice et Charlie sont dans deux réseaux reliés par un routeur déjà configuré, mais le ping entre eux échoue. Donne à chacun la bonne passerelle (l\'IP du routeur dans SA rue), puis teste avec ping en mode Simulation.', en: 'Alice and Charlie are on two networks joined by an already configured router, but their ping fails. Give each of them the right gateway (the router\'s IP on THEIR street), then test with ping in Simulation mode.' },
      build: (topo, t) => {
        const sw1 = topo.addNode('switch', 260, 280); sw1.name = 'Switch1';
        const sw2 = topo.addNode('switch', 740, 280); sw2.name = 'Switch2';
        const r = topo.addNode('router', 500, 280); r.name = t('ex.router');
        const a = topo.addNode('pc', 120, 140); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const c = topo.addNode('pc', 880, 140); c.name = 'Charlie'; c.ifaces[0].ip = '192.168.2.20';
        topo.connect(a, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(c, sw2);
        r.ifaces[0].ip = '192.168.1.1'; r.ifaces[1].ip = '192.168.2.1';
      },
    },
  },
};
