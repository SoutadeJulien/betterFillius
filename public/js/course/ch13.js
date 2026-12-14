// Chapitre 13 — Sécurité réseau : le pare-feu
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { homeInternet } from './scenes.js';

const diagFw = L => svg(680, 250, `
  ${zone(8, 20, 230, 210, C.blue, L.inside)}
  ${cable(90, 125, 340, 125)}${cable(340, 125, 600, 125)}
  ${dev('pc', 90, 125, 'PC', '', 50)}${dev('router', 340, 125, L.fw, '', 58)}${dev('server', 600, 125, 'Internet', '', 50)}
  <rect x="318" y="40" width="44" height="40" rx="6" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>${txt(340, 67, '🧱', { size: 20 })}
  ${arrow(120, 96, 570, 96, 'green', { dash: false })}${txt(450, 86, L.web, { size: 11, weight: 700, fill: C.green })}
  ${arrow(570, 160, 380, 160, 'red', { dash: false })}${txt(372, 166, '⛔', { size: 16, anchor: 'end' })}${txt(480, 182, L.blocked, { size: 11, weight: 700, fill: C.red })}
`);

const diagRules = L => svg(680, 230, `
  ${box(20, 18, 640, 34, '#f1f5f9', '#cbd5e1', 6)}
  ${[L.c1, L.c2, L.c3, L.c4, L.c5].map((c, i) => txt(60 + i * 128, 40, c, { size: 11.5, weight: 700, fill: C.muted })).join('')}
  ${[[L.deny, 'TCP', '192.168.1.11', L.any, '—', C.red], [L.allow, 'TCP', '192.168.1.0/24', L.any, '80', C.green], [L.allow, 'UDP', '192.168.1.0/24', L.any, '53', C.green]].map((r, k) => {
    const y = 60 + k * 38;
    return `${box(20, y, 640, 32, '#fff', '#e2e8f0', 6)}${txt(30, y + 21, k + 1, { anchor: 'start', size: 11, fill: C.muted })}${r.slice(0, 5).map((c, i) => txt(60 + i * 128, y + 21, c, { size: 11.5, mono: i > 0, weight: i === 0 ? 700 : 400, fill: i === 0 ? r[5] : C.slate })).join('')}`;
  }).join('')}
  ${box(20, 176, 640, 32, '#fef2f2', '#fca5a5', 6)}${txt(340, 197, L.def, { size: 12, weight: 700, fill: C.red })}
`);

const quizFr = [
  { q: 'Politique par défaut « bloquer », une seule règle « autoriser TCP port 80 ». Le ping passe-t-il ?', a: ['Oui', 'Non'], ok: 1, why: 'Le ping, c\'est de l\'ICMP. Aucune règle ne l\'autorise, donc c\'est la politique par défaut qui s\'applique : bloqué.' },
  { q: 'Pourquoi la réponse du serveur web passe-t-elle alors qu\'aucune règle n\'autorise le trafic entrant ?', a: ['Parce que le pare-feu se souvient des échanges qu\'il a autorisés', 'Parce que les réponses ne sont jamais filtrées', 'Par erreur'], ok: 0, why: 'C\'est un pare-feu « à états » : il garde la trace des connexions ouvertes depuis l\'intérieur et laisse passer leurs réponses.' },
  { q: 'Dans quel ordre les règles sont-elles lues ?', a: ['De la plus précise à la plus large, automatiquement', 'De haut en bas, la première qui correspond gagne', 'Toutes ensemble'], ok: 1, why: 'D\'où l\'importance de l\'ordre : une règle « bloquer » placée sous une règle plus large qui autorise ne servira jamais.' },
];
const quizEn = [
  { q: 'Default policy “block”, a single rule “allow TCP port 80”. Does ping get through?', a: ['Yes', 'No'], ok: 1, why: 'Ping is ICMP. No rule allows it, so the default policy applies: blocked.' },
  { q: 'Why does the web server\'s reply get through even though no rule allows incoming traffic?', a: ['Because the firewall remembers the exchanges it allowed', 'Because replies are never filtered', 'By mistake'], ok: 0, why: 'It is a “stateful” firewall: it tracks connections opened from the inside and lets their replies through.' },
  { q: 'In which order are the rules read?', a: ['From most specific to broadest, automatically', 'Top to bottom, the first match wins', 'All at once'], ok: 1, why: 'Hence order matters: a “block” rule placed below a broader rule that allows will never be used.' },
];

const LESSONS = {
  fr: [
    {
      id: 'why', title: 'À quoi sert un pare-feu ?', html: () => `
<p>Jusqu'ici, on a passé tout notre temps à faire en sorte que les paquets <b>passent</b>. La sécurité, c'est l'inverse : décider ce qui a le droit de passer, et bloquer le reste. C'est le rôle du <b>pare-feu</b> (firewall).</p>
${diagFw({ inside: 'Réseau à protéger', fw: 'Pare-feu', web: 'navigation web : autorisée', blocked: 'connexion non sollicitée : bloquée' })}
<p>Un pare-feu se place là où le trafic passe forcément : souvent sur le routeur qui relie le réseau à l'extérieur (ta box en a un), mais aussi sur chaque ordinateur (le pare-feu de Windows, par exemple). Il regarde chaque paquet et le compare à une liste de <b>règles</b>.</p>
<div class="analogy"><b>🛂 Comme un contrôle à l'entrée</b><br>Un agent avec une liste : « les livreurs, oui ; les visiteurs, seulement s'ils ont rendez-vous ; tous les autres, non ». Il ne lit pas le contenu des colis, il regarde qui vient, d'où, et vers quelle porte.</div>
<div class="keypoint"><b>Ce que regarde un pare-feu simple</b> : le protocole (ICMP, TCP, UDP), l'adresse source, l'adresse de destination et le port de destination (donc le service : 80 pour le web, 53 pour le DNS…).</div>` },
    {
      id: 'rules', title: 'Écrire des règles', html: () => `
<p>Une liste de règles se lit <b>de haut en bas</b>. Dès qu'une règle correspond au paquet, elle s'applique et on s'arrête. Si aucune ne correspond, c'est la <b>politique par défaut</b> qui décide.</p>
${diagRules({ c1: 'Action', c2: 'Protocole', c3: 'Source', c4: 'Destination', c5: 'Port', deny: 'Bloquer', allow: 'Autoriser', any: 'tout', def: 'Sinon (politique par défaut) : bloquer' })}
<p>Ici : le portable <code>192.168.1.11</code> n'a pas le droit au web (règle 1, lue en premier) ; tous les autres peuvent naviguer (80) et faire des requêtes DNS (53). Tout le reste est bloqué, ping compris.</p>
<div class="keypoint"><b>Deux bonnes pratiques</b><ul>
<li><b>Tout bloquer par défaut</b>, puis n'ouvrir que le nécessaire. L'inverse (tout autoriser et bloquer ce qu'on pense dangereux) laisse toujours des trous.</li>
<li>Mettre les règles <b>les plus précises en haut</b>.</li></ul></div>
<div class="keypoint"><b>Et les réponses ?</b> Les pare-feux modernes sont « <b>à états</b> » : quand ils autorisent une connexion vers l'extérieur, ils retiennent qu'elle existe et laissent passer ses réponses automatiquement. Pas besoin d'écrire une règle pour le retour (c'est le cas dans le simulateur aussi).</div>
<div data-quiz></div>
<div class="tryit"><b>🎯 Exercice</b><p>Configure le pare-feu de la box : le web passe, le reste non.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>`, quiz: quizFr },
    {
      id: 'beyond', title: 'Le pare-feu ne suffit pas', html: () => `
<p>Un pare-feu est indispensable, mais ce n'est qu'une couche de protection. En sécurité, on parle de <b>défense en profondeur</b> : plusieurs barrières, pour qu'une faille dans l'une ne suffise pas.</p>
<ul><li><b>Séparer les réseaux</b> : les serveurs accessibles depuis Internet (site web, messagerie) sont mis à part, dans une zone qu'on appelle <b>DMZ</b>. Si l'un d'eux est piraté, l'attaquant n'est pas directement dans le réseau des employés. Les VLAN (chapitre 16) servent aussi à ça.</li>
<li><b>Chiffrer</b> : HTTPS, VPN… même si quelqu'un intercepte les paquets, il ne peut pas les lire.</li>
<li><b>Mettre à jour</b> les appareils, utiliser des <b>mots de passe solides</b> : la plupart des attaques passent par une porte qu'on a laissée ouverte, pas par un exploit technique génial.</li></ul>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box a un pare-feu et fait du NAT ; ton ordinateur a son propre pare-feu. C'est déjà de la défense en profondeur. Le maillon faible, c'est souvent le mot de passe du Wi‑Fi ou celui de l'interface d'administration de la box, resté à sa valeur d'usine.</div>` },
  ],
  en: [
    {
      id: 'why', title: 'What is a firewall for?', html: () => `
<p>So far we have spent all our time making packets <b>get through</b>. Security is the opposite: deciding what is allowed through and blocking the rest. That's the job of the <b>firewall</b>.</p>
${diagFw({ inside: 'Network to protect', fw: 'Firewall', web: 'web browsing: allowed', blocked: 'unrequested connection: blocked' })}
<p>A firewall sits where traffic has to pass: often on the router connecting the network to the outside (your box has one), but also on each computer (Windows' firewall, for example). It looks at every packet and compares it to a list of <b>rules</b>.</p>
<div class="analogy"><b>🛂 Like a checkpoint at the entrance</b><br>A guard with a list: “couriers, yes; visitors, only with an appointment; everyone else, no”. They don't open the parcels; they check who's coming, from where, and to which door.</div>
<div class="keypoint"><b>What a simple firewall looks at</b>: the protocol (ICMP, TCP, UDP), the source address, the destination address and the destination port (hence the service: 80 for the web, 53 for DNS…).</div>` },
    {
      id: 'rules', title: 'Writing rules', html: () => `
<p>A rule list is read <b>top to bottom</b>. As soon as a rule matches the packet, it applies and reading stops. If none matches, the <b>default policy</b> decides.</p>
${diagRules({ c1: 'Action', c2: 'Protocol', c3: 'Source', c4: 'Destination', c5: 'Port', deny: 'Block', allow: 'Allow', any: 'any', def: 'Otherwise (default policy): block' })}
<p>Here: the laptop <code>192.168.1.11</code> may not browse (rule 1, read first); everyone else can browse (80) and make DNS requests (53). Everything else is blocked, ping included.</p>
<div class="keypoint"><b>Two good practices</b><ul>
<li><b>Block everything by default</b>, then open only what's needed. The reverse (allow everything and block what you think is dangerous) always leaves holes.</li>
<li>Put the <b>most specific rules at the top</b>.</li></ul></div>
<div class="keypoint"><b>What about replies?</b> Modern firewalls are “<b>stateful</b>”: when they allow an outgoing connection, they remember it and let its replies through automatically. No rule needed for the way back (the simulator works the same way).</div>
<div data-quiz></div>
<div class="tryit"><b>🎯 Exercise</b><p>Configure the box's firewall: the web gets through, nothing else does.</p><button class="primary" data-ex="1">Load the exercise</button></div>`, quiz: quizEn },
    {
      id: 'beyond', title: 'A firewall is not enough', html: () => `
<p>A firewall is essential, but it's only one layer of protection. Security people talk about <b>defence in depth</b>: several barriers, so a flaw in one isn't enough.</p>
<ul><li><b>Separate networks</b>: servers reachable from the Internet (website, mail) are kept apart, in a zone called a <b>DMZ</b>. If one is hacked, the attacker isn't directly inside the staff network. VLANs (chapter 16) help with this too.</li>
<li><b>Encrypt</b>: HTTPS, VPN… even if someone intercepts the packets, they can't read them.</li>
<li><b>Update</b> devices and use <b>strong passwords</b>: most attacks come through a door left open, not through a brilliant technical exploit.</li></ul>
<div class="reallife"><b>🏡 At home</b><br>Your box has a firewall and does NAT; your computer has its own firewall. That's already defence in depth. The weak link is often the Wi‑Fi password or the box's admin password, left at its factory value.</div>` },
  ],
};

export default {
  id: 'firewall', icon: '🧱', part: 2,
  title: { fr: 'Sécurité : le pare-feu', en: 'Security: the firewall' },
  summary: { fr: 'Décider ce qui a le droit de passer : règles, politique par défaut, et pourquoi un pare-feu ne suffit pas.', en: 'Deciding what may pass: rules, default policy, and why a firewall is not enough.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : seulement le web', en: 'Exercise: web only' },
      text: { fr: 'Sur la Box, coche « Pare-feu », mets la politique par défaut sur « Bloquer » et ajoute une règle : Autoriser, TCP, source 192.168.1.0/24, port 80. En Simulation : le site doit s\'ouvrir depuis PC-Maison, mais « ping 198.51.100.10 » doit échouer (cherche la ligne ⛔ dans les Échanges de la Box). Bonus : interdis le web au Portable seulement.', en: 'On the Box, tick “Firewall”, set the default policy to “Block” and add a rule: Allow, TCP, source 192.168.1.0/24, port 80. In Simulation: the site must open from Home-PC, but “ping 198.51.100.10” must fail (look for the ⛔ line in the Box\'s Exchanges). Bonus: block the web for the Laptop only.' },
      build: (topo, t) => homeInternet(topo, t, { nat: true }),
    },
  },
};
