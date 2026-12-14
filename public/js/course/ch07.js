// Chapitre 7 — DHCP : la configuration automatique
import { svg, txt, box, arrow, dev, C } from './kit.js';

const diagDora = L => {
  const msg = (y, dir, label, sub) => `${dir > 0 ? arrow(170, y, 500, y, 'orange', { dash: false }) : arrow(500, y, 170, y, 'orange', { dash: false })}
    ${txt(335, y - 8, label, { weight: 700, size: 12.5, fill: '#c2410c' })}${txt(335, y + 16, sub, { size: 10.5, fill: C.muted })}`;
  return svg(680, 300, `
  ${dev('laptop', 110, 50, L.client, L.noIp, 56)}${dev('server', 560, 50, L.server, '192.168.1.2', 56)}
  <line x1="170" y1="100" x2="170" y2="290" stroke="#cbd5e1" stroke-width="2"/><line x1="500" y1="100" x2="500" y2="290" stroke="#cbd5e1" stroke-width="2"/>
  ${msg(128, 1, '1. DISCOVER', L.d)}${msg(178, -1, '2. OFFER', L.o)}${msg(228, 1, '3. REQUEST', L.r)}${msg(278, -1, '4. ACK', L.a)}
  ${txt(610, 290, 'D·O·R·A', { size: 13, weight: 800, fill: C.orange })}
`);
};

const diagPool = L => svg(680, 200, `
  ${box(20, 30, 640, 46, '#f1f5f9', '#cbd5e1', 10)}
  ${box(24, 34, 120, 38, '#e0e7ff', null, 7)}${txt(84, 58, '.1 – .99', { mono: true, size: 12, weight: 700, fill: '#3730a3' })}
  ${box(148, 34, 260, 38, '#ffedd5', null, 7)}${txt(278, 58, '.100 – .150', { mono: true, size: 12, weight: 700, fill: '#c2410c' })}
  ${box(412, 34, 244, 38, '#e0e7ff', null, 7)}${txt(534, 58, '.151 – .254', { mono: true, size: 12, weight: 700, fill: '#3730a3' })}
  ${txt(84, 100, L.fixed, { size: 11, fill: '#3730a3' })}${txt(278, 100, L.pool, { size: 11, fill: '#c2410c', weight: 700 })}${txt(534, 100, L.free, { size: 11, fill: '#3730a3' })}
  ${box(60, 126, 560, 58, '#fff7ed', '#fdba74', 10)}${txt(340, 150, L.gives, { size: 12, weight: 700, fill: '#9a3412' })}${txt(340, 170, L.gives2, { size: 11.5, fill: '#9a3412' })}
`);

const LESSONS = {
  fr: [
    {
      id: 'dora', title: 'Le DHCP, l\'accueil du réseau', html: () => `
<p>Tu arrives chez un ami, tu tapes le mot de passe du Wi‑Fi, et deux secondes plus tard ton téléphone a une adresse IP, un masque, une passerelle et un DNS. Tu n'as rien configuré. Qui s'en est chargé ? Un <b>serveur DHCP</b> (chez ton ami, c'est sa box), qui distribue <b>automatiquement</b> les réglages aux appareils qui arrivent.</p>
${diagDora({ client: 'Nouveau portable', noIp: 'pas encore d\'IP', server: 'Serveur DHCP', d: 'broadcast : « Y a-t-il un serveur DHCP ? »', o: '« Je te propose 192.168.1.100 »', r: '« D\'accord, je prends 192.168.1.100 »', a: '« C\'est noté, elle est à toi » + masque, passerelle, DNS' })}
<div class="analogy"><b>🏨 Comme à la réception d'un hôtel</b><br>Tu arrives sans chambre (sans IP). Tu demandes à la cantonade « il y a une réception ? » (<b>Discover</b>). La réceptionniste propose la chambre 100 (<b>Offer</b>). Tu acceptes (<b>Request</b>). Elle te donne la clé, le plan de l'hôtel et le numéro du room service (<b>Ack</b> : IP, passerelle, DNS).</div>
<div class="keypoint"><b>Pourquoi un broadcast ?</b> Le nouveau venu n'a pas encore d'IP et ne connaît pas l'adresse du serveur : il crie donc à tout le réseau local. Conséquence importante : un routeur ne relaie pas ce cri, donc <b>le serveur DHCP doit être dans le même réseau que ses clients</b>.</div>
<p class="small">Dans le simulateur, les échanges DHCP sont les enveloppes <b style="color:#f97316">orange</b>. Les appareils en mode DHCP font leur demande au lancement de la simulation (ou avec la commande <code>dhcp</code>).</p>` },
    {
      id: 'pool', title: 'Configurer un serveur DHCP', html: () => `
<p>Le serveur DHCP a besoin d'une <b>plage d'adresses</b> à distribuer (le « pool ») et des réglages à donner aux clients.</p>
${diagPool({ fixed: 'IP fixes (routeur, serveurs)', pool: 'plage distribuée par DHCP', free: 'libre', gives: 'Le serveur donne aussi : masque, passerelle et DNS', gives2: 'Les clients n\'ont plus rien à configurer.' })}
<div class="keypoint"><b>Les règles d'or</b><ul>
<li>La plage doit être <b>dans le réseau</b> des clients (même rue).</li>
<li>Elle ne doit <b>pas contenir les IP fixes</b> (routeur, serveurs), sinon on risque des doublons.</li>
<li>La <b>passerelle</b> distribuée = l'IP du routeur dans ce réseau ; le <b>DNS</b> distribué = l'IP du serveur DNS.</li>
<li>Les serveurs et routeurs gardent en général une <b>IP fixe</b> : il faut pouvoir les trouver toujours à la même adresse.</li></ul></div>
<div class="keypoint"><b>Le bail</b><br>Une adresse DHCP n'est pas donnée pour toujours, elle est <b>prêtée</b> pour une durée limitée : le <b>bail</b> (souvent 24 h sur une box). Un appareil connecté renouvelle son bail tout seul avant la fin ; un appareil parti le laisse expirer, et l'adresse retourne dans la plage pour quelqu'un d'autre. C'est comme ça qu'un café peut accueillir des centaines de clients différents par jour avec seulement quelques dizaines d'adresses.</div>
<div class="warn"><b>Le signal d'alarme : 169.254.x.x</b><br>Si un appareil en DHCP affiche une adresse en <code>169.254</code>, c'est qu'il n'a reçu aucune réponse et s'est attribué une adresse de secours. Il ne pourra parler presque à personne : vérifie le câble, puis le serveur DHCP.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Trois portables attendent une adresse : active et configure le serveur DHCP.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'dora', title: 'DHCP, the network\'s front desk', html: () => `
<p>You arrive at a friend's place, type the Wi‑Fi password, and two seconds later your phone has an IP address, a mask, a gateway and a DNS. You configured nothing. Who did? A <b>DHCP server</b> (at your friend's, it's their box), which hands out settings <b>automatically</b> to devices as they arrive.</p>
${diagDora({ client: 'New laptop', noIp: 'no IP yet', server: 'DHCP server', d: 'broadcast: “Is there a DHCP server?”', o: '“I offer you 192.168.1.100”', r: '“OK, I\'ll take 192.168.1.100”', a: '“Noted, it\'s yours” + mask, gateway, DNS' })}
<div class="analogy"><b>🏨 Like a hotel front desk</b><br>You arrive without a room (no IP). You call out “is there a front desk?” (<b>Discover</b>). The receptionist offers room 100 (<b>Offer</b>). You accept (<b>Request</b>). She gives you the key, the hotel map and the room-service number (<b>Ack</b>: IP, gateway, DNS).</div>
<div class="keypoint"><b>Why a broadcast?</b> The newcomer has no IP yet and doesn't know the server's address, so it shouts to the whole local network. Important consequence: a router does not relay that shout, so <b>the DHCP server must be on the same network as its clients</b>.</div>
<p class="small">In the simulator, DHCP exchanges are the <b style="color:#f97316">orange</b> envelopes. Devices in DHCP mode ask when the simulation starts (or with the <code>dhcp</code> command).</p>` },
    {
      id: 'pool', title: 'Configuring a DHCP server', html: () => `
<p>The DHCP server needs a <b>range of addresses</b> to hand out (the “pool”) and the settings to give clients.</p>
${diagPool({ fixed: 'fixed IPs (router, servers)', pool: 'range handed out by DHCP', free: 'free', gives: 'The server also gives: mask, gateway and DNS', gives2: 'Clients have nothing left to configure.' })}
<div class="keypoint"><b>Golden rules</b><ul>
<li>The range must be <b>inside the clients' network</b> (same street).</li>
<li>It must <b>not contain fixed IPs</b> (router, servers), or you risk duplicates.</li>
<li>The <b>gateway</b> handed out = the router's IP on that network; the <b>DNS</b> handed out = the DNS server's IP.</li>
<li>Servers and routers usually keep a <b>fixed IP</b>: they must always be found at the same address.</li></ul></div>
<div class="keypoint"><b>The lease</b><br>A DHCP address isn't given forever; it is <b>lent</b> for a limited time: the <b>lease</b> (often 24 h on a home router). A connected device renews its lease by itself before it ends; a device that left lets it expire, and the address goes back into the range for someone else. That's how a café can serve hundreds of different customers a day with only a few dozen addresses.</div>
<div class="warn"><b>The warning sign: 169.254.x.x</b><br>If a DHCP device shows a <code>169.254</code> address, it got no answer and gave itself a fallback address. It will barely be able to talk to anyone: check the cable, then the DHCP server.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Three laptops are waiting for an address: enable and configure the DHCP server.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'dhcp', icon: '🏨',
  title: { fr: 'Le DHCP', en: 'DHCP' },
  summary: { fr: 'Comment les appareils obtiennent tout seuls leur adresse IP en arrivant sur le réseau.', en: 'How devices get their IP address by themselves when they join the network.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : l\'accueil des portables', en: 'Exercise: welcoming the laptops' },
      text: { fr: 'Les 3 portables sont en mode DHCP mais personne ne leur répond. Sur le serveur (192.168.1.2), active le service DHCP avec la plage 192.168.1.100 → 192.168.1.150, masque 255.255.255.0, passerelle 192.168.1.1. Passe en Simulation : observe les échanges orange, puis vérifie avec « ipconfig » sur un portable.', en: 'The 3 laptops are in DHCP mode but nobody answers them. On the server (192.168.1.2), enable the DHCP service with range 192.168.1.100 → 192.168.1.150, mask 255.255.255.0, gateway 192.168.1.1. Go to Simulation: watch the orange exchanges, then check with “ipconfig” on a laptop.' },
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
