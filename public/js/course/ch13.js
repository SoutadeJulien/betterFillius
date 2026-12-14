// Chapitre 13 — Sécurité réseau : menaces, pare-feu, DMZ, défense en profondeur
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { homeInternet } from './scenes.js';

// Cinq menaces et ce qu'elles attaquent
const diagThreats = L => {
  const card = (x, y, col, emo, name, sub) => `${box(x, y, 212, 76, col + '12', col, 12)}
    ${txt(x + 24, y + 46, emo, { size: 22 })}
    ${txt(x + 48, y + 32, name, { anchor: 'start', weight: 800, size: 13, fill: col })}
    ${txt(x + 48, y + 54, sub, { anchor: 'start', size: 10.5, fill: C.slate })}`;
  return svg(680, 260, `
    ${card(10, 16, C.red, '🦠', L.n1, L.s1)}${card(234, 16, C.orange, '🎣', L.n2, L.s2)}${card(458, 16, C.purple, '🌊', L.n3, L.s3)}
    ${card(122, 108, C.blue, '🕵️', L.n4, L.s4)}${card(346, 108, C.teal, '🔦', L.n5, L.s5)}
    ${box(60, 204, 560, 44, '#f8fafc', '#cbd5e1', 10)}
    ${txt(170, 231, L.c, { weight: 700, size: 12, fill: C.blue })}${txt(340, 231, L.i, { weight: 700, size: 12, fill: C.purple })}${txt(510, 231, L.d, { weight: 700, size: 12, fill: C.green })}`);
};

// Le pare-feu à la frontière
const diagFw = L => svg(680, 250, `
  ${zone(8, 20, 230, 210, C.blue, L.inside)}
  ${cable(90, 125, 340, 125)}${cable(340, 125, 600, 125)}
  ${dev('pc', 90, 125, 'PC', '', 50)}${dev('router', 340, 125, L.fw, '', 58)}${dev('server', 600, 125, 'Internet', '', 50)}
  <rect x="318" y="40" width="44" height="40" rx="6" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>${txt(340, 67, '🧱', { size: 20 })}
  ${arrow(120, 96, 570, 96, 'green', { dash: false })}${txt(450, 86, L.web, { size: 11, weight: 700, fill: C.green })}
  ${arrow(570, 190, 380, 190, 'red', { dash: false })}${txt(372, 196, '⛔', { size: 16, anchor: 'end' })}${txt(480, 212, L.blocked, { size: 11, weight: 700, fill: C.red })}
`);

// Pare-feu réseau et pare-feu d'hôte
const diagHostNet = L => svg(680, 250, `
  ${zone(150, 20, 520, 196, C.blue, L.lan)}
  ${cable(60, 120, 230, 120)}${cable(230, 120, 400, 120)}${cable(400, 120, 560, 55)}${cable(400, 120, 560, 170)}
  ${box(10, 90, 100, 60, '#f8fafc', '#94a3b8', 30)}${txt(60, 125, '🌍 Internet', { weight: 700, size: 12 })}
  ${dev('router', 230, 120, L.border, '', 54)}${dev('switch', 400, 120, 'Switch', '', 50)}
  ${dev('pc', 580, 55, 'PC 1', '', 44)}${dev('laptop', 580, 170, 'PC 2', '', 44)}
  ${txt(230, 76, '🧱', { size: 20 })}${txt(230, 178, L.netfw, { size: 11, weight: 700, fill: C.red })}
  ${txt(616, 45, '🛡️', { size: 16 })}${txt(616, 160, '🛡️', { size: 16 })}
  ${arrow(650, 62, 650, 160, 'orange', { dash: true })}
  ${txt(300, 238, L.hostfw, { size: 11, fill: C.slate })}${txt(665, 238, L.lateral, { size: 11, weight: 700, fill: C.orange, anchor: 'end' })}
`);

// Pare-feu à états : la table d'états
const diagStateful = L => svg(680, 320, `
  ${cable(80, 150, 340, 150)}${cable(340, 150, 510, 150)}
  ${dev('pc', 80, 150, 'PC', '192.168.1.10', 50)}${dev('router', 340, 150, L.fw, '', 56)}
  ${box(510, 105, 160, 92, '#f8fafc', '#94a3b8', 14)}${txt(590, 100, '🌍 Internet', { weight: 700, size: 12 })}
  ${txt(590, 128, L.srv, { weight: 700, size: 11 })}${txt(590, 143, '198.51.100.10', { mono: true, size: 10, fill: C.muted })}
  ${txt(590, 170, L.other, { weight: 700, size: 11 })}${txt(590, 185, '198.51.100.66', { mono: true, size: 10, fill: C.muted })}
  ${stepN(95, 58, '1', C.green)}${arrow(110, 58, 585, 58, 'green', { dash: false })}${txt(350, 48, L.a1, { mono: true, size: 10.5, fill: C.green })}
  ${stepN(352, 88, '2', C.green)}${arrow(500, 88, 375, 88, 'green', { dash: false })}${txt(440, 80, L.a2, { size: 10.5, weight: 700, fill: C.green })}
  ${stepN(352, 215, '3', C.red)}${arrow(500, 215, 375, 215, 'red', { dash: false })}${txt(440, 236, L.a3, { size: 10.5, weight: 700, fill: C.red })}
  ${box(110, 252, 460, 56, '#f0fdf4', '#86efac', 8)}${txt(340, 272, L.table, { size: 11, weight: 700, fill: '#166534' })}${txt(340, 294, 'TCP 192.168.1.10:49152 ⇄ 198.51.100.10:80', { mono: true, size: 11, fill: '#166534' })}
`);
const stepN = (x, y, n, col) => `<circle cx="${x}" cy="${y}" r="10" fill="${col}" stroke="#fff" stroke-width="2"/>${txt(x, y + 4, n, { size: 11, weight: 700, fill: '#fff' })}`;

// Un jeu de règles
const ruleTable = (L, rows, defLabel, defCol) => {
  const h = 60 + rows.length * 38 + 40;
  return svg(680, h, `
  ${box(20, 14, 640, 34, '#f1f5f9', '#cbd5e1', 6)}
  ${[L.c1, L.c2, L.c3, L.c4, L.c5].map((c, i) => txt(74 + i * 126, 36, c, { size: 11.5, weight: 700, fill: C.muted })).join('')}
  ${rows.map((r, k) => {
    const y = 56 + k * 38;
    return `${box(20, y, 640, 32, r[6] || '#fff', '#e2e8f0', 6)}${txt(30, y + 21, k + 1, { anchor: 'start', size: 11, fill: C.muted })}${r.slice(0, 5).map((c, i) => txt(74 + i * 126, y + 21, c, { size: 11.5, mono: i > 0, weight: i === 0 ? 700 : 400, fill: i === 0 ? r[5] : C.slate })).join('')}`;
  }).join('')}
  ${box(20, 56 + rows.length * 38, 640, 32, defCol === C.red ? '#fef2f2' : '#f0fdf4', defCol === C.red ? '#fca5a5' : '#86efac', 6)}${txt(340, 77 + rows.length * 38, defLabel, { size: 12, weight: 700, fill: defCol })}`);
};

// Comment un paquet traverse la liste
const diagFlow = L => {
  const b = (x, label) => `${box(x, 40, 130, 50, '#fff', '#94a3b8', 10)}${txt(x + 65, 62, label, { size: 11.5, weight: 700 })}${txt(x + 65, 79, L.match, { size: 10.5, fill: C.muted })}`;
  return svg(680, 200, `
    ${box(10, 45, 70, 40, C.blue + '18', C.blue, 8)}${txt(45, 70, L.pkt, { size: 11.5, weight: 700, fill: C.blue })}
    ${b(110, L.r1)}${b(290, L.r2)}${b(470, L.r3)}
    ${arrow(82, 65, 106, 65, 'slate', { dash: false, w: 2 })}${arrow(242, 65, 286, 65, 'slate', { dash: false, w: 2 })}${arrow(422, 65, 466, 65, 'slate', { dash: false, w: 2 })}
    ${txt(264, 58, L.no, { size: 10.5, fill: C.muted })}${txt(444, 58, L.no, { size: 10.5, fill: C.muted })}
    ${[110, 290, 470].map(x => `${arrow(x + 65, 92, x + 65, 128, 'green', { dash: false, w: 2 })}${txt(x + 80, 114, L.yes, { size: 10.5, fill: C.green, anchor: 'start' })}${box(x + 5, 132, 120, 28, C.green + '18', C.green, 8)}${txt(x + 65, 150, L.apply, { size: 11, weight: 700, fill: C.green })}`).join('')}
    ${arrow(602, 65, 640, 65, 'red', { dash: false, w: 2 })}${txt(621, 58, L.no, { size: 10.5, fill: C.muted })}
    ${txt(670, 190, L.def, { size: 11.5, weight: 700, fill: C.red, anchor: 'end' })}${arrow(655, 72, 655, 172, 'red', { dash: false, w: 2 })}
  `);
};

// La DMZ
const diagDmz = L => svg(680, 330, `
  ${zone(400, 14, 270, 140, C.orange, 'DMZ  192.168.2.0/24')}${zone(400, 176, 270, 140, C.blue, '')}${txt(414, 306, L.lan + '  192.168.1.0/24', { anchor: 'start', weight: 700, size: 12, fill: C.blue })}
  ${box(10, 135, 110, 60, '#f8fafc', '#94a3b8', 30)}${txt(65, 170, '🌍 Internet', { weight: 700, size: 12 })}
  ${cable(120, 165, 260, 165)}${cable(260, 165, 450, 90)}${cable(260, 165, 450, 250)}
  ${dev('router', 260, 165, L.fw, '', 56)}${txt(260, 124, '🧱', { size: 18 })}
  ${dev('server', 500, 82, 'Web', '192.168.2.10', 44)}${dev('server', 615, 82, L.mail, '192.168.2.20', 44)}
  ${dev('pc', 500, 230, 'PC', '', 44)}${dev('laptop', 615, 230, 'PC', '', 44)}
  ${arrow(130, 140, 380, 60, 'green', { dash: false, bend: 30 })}${txt(200, 70, L.f1, { size: 10.5, weight: 700, fill: C.green })}
  ${arrow(130, 196, 380, 290, 'red', { dash: false, bend: -30 })}${txt(196, 300, L.f2, { size: 10.5, weight: 700, fill: C.red })}
  ${arrow(470, 146, 470, 196, 'red', { dash: false })}${txt(462, 172, L.f3, { size: 10.5, weight: 700, fill: C.red, anchor: 'end' })}
  ${arrow(580, 196, 580, 146, 'green', { dash: false })}${txt(572, 172, L.f4, { size: 10.5, weight: 700, fill: C.green, anchor: 'end' })}
`);

// Défense en profondeur : des couches emboîtées
const diagLayers = L => {
  const cols = [C.slate, C.red, C.orange, C.purple, C.blue, C.green];
  return svg(680, 320, `${L.layers.map((name, i) => {
    const m = i * 26, y = 10 + i * 24;
    return `${box(20 + m, y, 640 - 2 * m, 300 - 48 * i, cols[i] + '10', cols[i], 14)}${txt(36 + m, y + 17, name, { anchor: 'start', size: 11.5, weight: 700, fill: cols[i] })}`;
  }).join('')}
  ${txt(340, 175, '💾 ' + L.core, { size: 13, weight: 800, fill: C.green })}`);
};

const quizRules = {
  fr: [
    { q: 'Politique par défaut « bloquer », une seule règle « autoriser TCP port 80 ». Le ping passe-t-il ?', a: ['Oui', 'Non'], ok: 1, why: 'Le ping, c\'est de l\'ICMP. Aucune règle ne l\'autorise, donc c\'est la politique par défaut qui s\'applique : bloqué.' },
    { q: 'Règle 1 : autoriser TCP 192.168.1.0/24 port 80. Règle 2 : bloquer TCP 192.168.1.11 port 80. Le portable 192.168.1.11 peut-il naviguer ?', a: ['Non, la règle 2 le bloque', 'Oui, la règle 1 correspond en premier', 'Ça dépend de la politique par défaut'], ok: 1, why: 'Le portable fait partie de 192.168.1.0/24 : la règle 1 correspond, s\'applique, et la lecture s\'arrête. La règle 2 ne sert jamais. Il faut l\'inverser avec la règle 1.' },
    { q: 'Dans quel ordre les règles sont-elles lues ?', a: ['De la plus précise à la plus large, automatiquement', 'De haut en bas, la première qui correspond gagne', 'Toutes ensemble, la plus stricte gagne'], ok: 1, why: 'D\'où l\'importance de l\'ordre : c\'est à toi de placer les règles précises au-dessus des règles larges.' },
  ],
  en: [
    { q: 'Default policy “block”, a single rule “allow TCP port 80”. Does ping get through?', a: ['Yes', 'No'], ok: 1, why: 'Ping is ICMP. No rule allows it, so the default policy applies: blocked.' },
    { q: 'Rule 1: allow TCP 192.168.1.0/24 port 80. Rule 2: block TCP 192.168.1.11 port 80. Can the laptop 192.168.1.11 browse?', a: ['No, rule 2 blocks it', 'Yes, rule 1 matches first', 'It depends on the default policy'], ok: 1, why: 'The laptop belongs to 192.168.1.0/24: rule 1 matches, applies, and reading stops. Rule 2 is never used. Swap it with rule 1.' },
    { q: 'In which order are the rules read?', a: ['From most specific to broadest, automatically', 'Top to bottom, the first match wins', 'All at once, the strictest wins'], ok: 1, why: 'Hence order matters: it\'s up to you to put specific rules above broad ones.' },
  ],
};
const quizFinal = {
  fr: [
    { q: 'Un e-mail imite ta banque et t\'invite à « confirmer ton mot de passe » sur un lien. De quelle menace s\'agit-il ?', a: ['Un déni de service', 'De l\'hameçonnage (phishing)', 'Un balayage de ports', 'Un ver'], ok: 1, why: 'Le phishing vise l\'humain, pas la machine : il cherche à te faire donner toi-même tes identifiants. Aucun pare-feu ne peut l\'arrêter complètement.' },
    { q: 'Pourquoi la réponse du serveur web passe-t-elle alors qu\'aucune règle n\'autorise le trafic entrant ?', a: ['Parce que le pare-feu à états se souvient des échanges qu\'il a autorisés', 'Parce que les réponses ne sont jamais filtrées', 'Parce que le port 80 est toujours ouvert'], ok: 0, why: 'Le pare-feu à états garde la trace des connexions ouvertes depuis l\'intérieur et laisse passer leurs réponses, et seulement elles.' },
    { q: 'Où place-t-on le serveur web public d\'une entreprise ?', a: ['Dans le réseau des employés, pour qu\'il soit bien protégé', 'Dans une DMZ, séparée du réseau interne par le pare-feu', 'Directement sur Internet, sans pare-feu'], ok: 1, why: 'Il doit accepter des connexions de n\'importe qui : c\'est la machine la plus exposée. Dans une DMZ, s\'il est piraté, l\'attaquant n\'est pas pour autant dans le réseau interne.' },
    { q: 'Deux PC branchés sur le même switch s\'échangent des fichiers. Lequel des deux pare-feux peut filtrer cet échange ?', a: ['Le pare-feu de la box', 'Le pare-feu d\'hôte de chaque PC', 'Les deux'], ok: 1, why: 'Ce trafic reste dans le réseau local et ne traverse jamais la box. Seul un pare-feu installé sur les machines elles-mêmes le voit passer.' },
    { q: 'Quel est le meilleur choix de politique par défaut pour un pare-feu ?', a: ['Tout autoriser, puis bloquer ce qui est dangereux', 'Tout bloquer, puis n\'autoriser que le nécessaire', 'Ça n\'a pas d\'importance'], ok: 1, why: 'On ne peut pas lister tout ce qui est dangereux, mais on sait ce dont on a besoin. Ce qu\'on a oublié reste alors fermé, au lieu de rester ouvert.' },
  ],
  en: [
    { q: 'An e-mail imitates your bank and asks you to “confirm your password” via a link. What threat is this?', a: ['A denial of service', 'Phishing', 'A port scan', 'A worm'], ok: 1, why: 'Phishing targets the human, not the machine: it tries to get you to hand over your credentials yourself. No firewall can fully stop it.' },
    { q: 'Why does the web server\'s reply get through even though no rule allows incoming traffic?', a: ['Because the stateful firewall remembers the exchanges it allowed', 'Because replies are never filtered', 'Because port 80 is always open'], ok: 0, why: 'A stateful firewall tracks connections opened from the inside and lets their replies through, and only those.' },
    { q: 'Where do you put a company\'s public web server?', a: ['In the staff network, so it\'s well protected', 'In a DMZ, separated from the internal network by the firewall', 'Straight on the Internet, without a firewall'], ok: 1, why: 'It must accept connections from anyone: it\'s the most exposed machine. In a DMZ, if it gets hacked, the attacker still isn\'t inside the internal network.' },
    { q: 'Two PCs plugged into the same switch exchange files. Which firewall can filter this exchange?', a: ['The box\'s firewall', 'Each PC\'s host firewall', 'Both'], ok: 1, why: 'That traffic stays on the local network and never crosses the box. Only a firewall installed on the machines themselves sees it.' },
    { q: 'What is the best default policy for a firewall?', a: ['Allow everything, then block what\'s dangerous', 'Block everything, then allow only what\'s needed', 'It doesn\'t matter'], ok: 1, why: 'You can\'t list everything dangerous, but you do know what you need. Whatever you forgot then stays closed instead of open.' },
  ],
};

const LESSONS = {
  fr: [
    {
      id: 'threats', title: 'Les menaces courantes', html: () => `
<p>Jusqu'ici, on a passé tout notre temps à faire en sorte que les paquets <b>passent</b>. À partir de maintenant, on change de point de vue : qui pourrait vouloir s'en servir contre nous, et comment ? Avant de parler de pare-feu, il faut savoir de quoi on se protège. Cette leçon fait le tour des grandes familles de menaces. On reste au niveau des idées : le but est de comprendre pour se défendre, pas d'apprendre à attaquer.</p>
<h3>Ce qu'on cherche à protéger</h3>
<p>Les cursus de sécurité résument tout en trois mots, qu'on retrouve partout (on parle parfois de la « triade CIA », d'après les initiales anglaises) :</p>
<ul><li><b>La confidentialité</b> : seules les personnes autorisées peuvent lire les données. Ton mot de passe ne doit être lu par personne en chemin.</li>
<li><b>L'intégrité</b> : les données ne sont pas modifiées en route ou à ton insu. Le RIB que tu reçois par e-mail est bien celui que ton fournisseur a envoyé.</li>
<li><b>La disponibilité</b> : le service fonctionne quand on en a besoin. Le site de ta banque répond.</li></ul>
<p>Chaque attaque vise au moins l'un des trois. C'est une bonne grille de lecture : face à une menace, demande-toi ce qu'elle met en danger.</p>
${diagThreats({ n1: 'Malware', s1: 'touche : les trois', n2: 'Hameçonnage', s2: 'touche : confidentialité', n3: 'Déni de service', s3: 'touche : disponibilité', n4: 'Homme du milieu', s4: 'touche : confid., intégrité', n5: 'Balayage de ports', s5: 'repérage avant l\'attaque', c: 'Confidentialité', i: 'Intégrité', d: 'Disponibilité' })}
<h3>Les logiciels malveillants (malware)</h3>
<p>C'est le terme général pour tout programme conçu pour nuire. On distingue plusieurs familles selon la façon dont ils se propagent et ce qu'ils font :</p>
<ul><li>le <b>virus</b> s'accroche à un fichier ou à un programme, et se propage quand on l'ouvre : il a besoin d'une action humaine ;</li>
<li>le <b>ver</b> se propage <b>tout seul</b> à travers le réseau, en exploitant une faille sur les machines qu'il trouve. En 2017, le ver WannaCry a ainsi infecté des centaines de milliers d'ordinateurs en quelques jours, en passant par une faille de Windows qui avait pourtant été corrigée environ deux mois plus tôt ;</li>
<li>le <b>cheval de Troie</b> se fait passer pour un programme utile (un jeu, un utilitaire « gratuit ») et ouvre discrètement un accès à l'attaquant ;</li>
<li>le <b>rançongiciel</b> (ransomware) chiffre tes fichiers et réclame une rançon pour les rendre. Des hôpitaux et des mairies en ont été victimes ;</li>
<li>le <b>logiciel espion</b> observe ce que tu fais (frappes au clavier, mots de passe) et l'envoie ailleurs.</li></ul>
<h3>L'hameçonnage (phishing)</h3>
<p>Un e-mail ou un SMS imite un expéditeur de confiance (ta banque, un transporteur, les impôts) et t'invite à cliquer sur un lien. Le lien mène à un faux site, copie parfaite du vrai, qui récupère ce que tu y tapes. Ici, aucune faille technique : l'attaque vise <b>l'humain</b>. C'est pour ça qu'elle marche si bien, et qu'aucun pare-feu ne peut l'arrêter complètement. Quand le message est préparé spécialement pour une personne (avec son nom, son poste, ses collègues), on parle de <i>spear phishing</i>.</p>
<h3>Le déni de service (DoS et DDoS)</h3>
<p>Le but n'est pas de voler, mais d'<b>empêcher</b> un service de fonctionner, en le submergeant de requêtes jusqu'à ce qu'il ne puisse plus répondre aux vraies. Quand l'attaque vient de milliers de machines à la fois, on parle de <b>déni de service distribué</b> (DDoS). Ces machines sont souvent des appareils piratés à l'insu de leurs propriétaires et contrôlés à distance, qu'on appelle un <b>botnet</b>. En 2016, le botnet Mirai était composé en grande partie de caméras et de box mal protégées, souvent restées avec leur mot de passe d'usine.</p>
<h3>L'homme du milieu (man-in-the-middle)</h3>
<p>L'attaquant se place <b>sur le chemin</b> entre deux machines. Il peut alors lire ce qui passe, voire le modifier. Un exemple simple : un faux point d'accès Wi‑Fi dans un café, qui porte le même nom que le vrai. Autre exemple, qui va te rappeler le chapitre 3 : sur un réseau local, ARP croit n'importe quelle réponse. Une machine malveillante peut donc répondre « l'adresse MAC de la passerelle, c'est moi », et tout le trafic vers Internet passe par elle. La meilleure parade est le <b>chiffrement</b> (HTTPS, VPN) : même interceptés, les échanges restent illisibles, et le certificat du site permet de vérifier qu'on parle bien au bon serveur.</p>
<h3>Le balayage de ports</h3>
<p>Ce n'est pas une attaque à proprement parler, mais souvent sa première étape : le <b>repérage</b>. L'attaquant envoie des demandes de connexion sur des centaines de ports d'une machine, pour voir lesquels répondent. Tu as vu au chapitre 8 comment TCP réagit : un port où un service écoute répond à la poignée de main ; un port fermé répond par un <b>RST</b>. Un balayage dresse donc la liste des services ouverts, donc des portes à essayer. Un pare-feu qui jette les paquets sans rien répondre rend ce repérage plus lent et moins instructif.</p>
<div class="warn"><b>Tester, oui, mais chez toi.</b> Balayer ou attaquer un réseau qui n'est pas le tien sans autorisation écrite est illégal, même « pour voir ». Les professionnels qui font des tests d'intrusion travaillent toujours avec un contrat.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>On protège la confidentialité, l'intégrité et la disponibilité.</li>
<li>Malware, phishing, déni de service, homme du milieu, balayage de ports : chaque menace a sa parade, et aucune parade ne couvre tout.</li>
<li>Beaucoup d'attaques réussies passent par l'humain ou par une faille connue mais pas corrigée.</li></ul></div>` },
    {
      id: 'why', title: 'À quoi sert un pare-feu ?', html: () => `
<p>Face à ces menaces, le premier outil de l'administrateur réseau est le <b>pare-feu</b> (firewall). Son principe est simple : il se place là où le trafic passe forcément, regarde chaque paquet, et décide s'il a le droit de continuer. Le reste est bloqué.</p>
${diagFw({ inside: 'Réseau à protéger', fw: 'Pare-feu', web: 'navigation web : autorisée', blocked: 'connexion non sollicitée : bloquée' })}
<h3>Ce que regarde un pare-feu</h3>
<p>Un pare-feu classique ne lit pas le contenu des paquets. Il regarde leurs en-têtes, c'est-à-dire les informations que tu connais déjà par cœur depuis les chapitres précédents :</p>
<ul><li>le <b>protocole</b> : ICMP, TCP ou UDP ;</li>
<li>l'<b>adresse IP source</b> : qui envoie ?</li>
<li>l'<b>adresse IP de destination</b> : vers qui ?</li>
<li>le <b>port de destination</b>, donc le service visé : 80 pour le web, 53 pour le DNS, 25 pour l'envoi de mails, 22 pour l'administration à distance en SSH… (parfois aussi le port source).</li></ul>
<p>Avec ces quelques informations, on peut déjà exprimer beaucoup de choses : « les PC du réseau interne peuvent aller sur le web », « personne ne peut joindre le serveur de fichiers depuis Internet », « seul le PC de l'administrateur peut se connecter en SSH aux serveurs ».</p>
<div class="warn"><b>Bloqué ne veut pas dire refusé.</b> Quand un pare-feu bloque un paquet, il le jette en général sans prévenir. Vu du PC, il ne se passe rien : le ping affiche <code>Request timed out.</code> (« la demande a expiré » : aucune réponse n'est revenue à temps), le navigateur attend puis abandonne. Ça n'a rien à voir avec un service arrêté, où la machine répond aussitôt « connexion refusée » (le RST de TCP). Attention : on peut aussi régler un pare-feu pour <b>rejeter</b> au lieu de jeter, en renvoyant un RST ou un message ICMP « destination injoignable » ; le blocage ressemble alors à un refus. Le simulateur, lui, jette toujours sans rien dire. Cette différence te servira beaucoup en dépannage.</div>
<h3>Où le placer ?</h3>
<p>Un pare-feu n'agit que sur le trafic qui le <b>traverse</b>. On le place donc à un point de passage obligé. Il y a deux grandes familles, qui ne s'excluent pas.</p>
${diagHostNet({ lan: 'Réseau local', border: 'Routeur', netfw: 'pare-feu réseau', lateral: 'ne passe pas par le routeur', hostfw: '🛡️ pare-feu d\'hôte : sur chaque machine' })}
<p><b>Le pare-feu réseau</b> est installé sur le routeur de bordure, ou sur un boîtier dédié placé juste à côté. Il protège tout un réseau d'un coup, avec un seul endroit à configurer. Ta box en a un. En entreprise, c'est un équipement à part entière, souvent redondé.</p>
<p>Mais regarde le schéma : quand le PC 1 parle au PC 2, leurs trames passent par le switch et <b>ne montent jamais jusqu'au routeur</b>. Le pare-feu réseau ne voit rien de cet échange. Si le PC 1 est infecté par un ver, rien ne l'empêche d'attaquer le PC 2.</p>
<p><b>Le pare-feu d'hôte</b> est un logiciel installé sur chaque machine : le pare-feu de Windows, celui de macOS, ou les règles <code>nftables</code> sous Linux. Il filtre ce qui entre et sort de <b>cette</b> machine, quelle que soit l'origine. Il a un avantage : il sait quel <b>programme</b> envoie ou attend les paquets. C'est pour ça que Windows te demande parfois « autoriser cette application à communiquer sur le réseau ? ». Et il protège un portable partout où il va, y compris sur le Wi‑Fi d'une gare, loin du pare-feu de la maison.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Tu as déjà les deux : la box filtre à l'entrée de la maison, et ton ordinateur a son propre pare-feu (activé par défaut sous Windows ; sous macOS, il faut souvent l'activer soi-même dans les réglages). Laisse-le activé, même chez toi : c'est lui qui te protège d'un autre appareil de la maison qui serait infecté.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Un pare-feu compare chaque paquet à des règles portant sur le protocole, les adresses et les ports.</li>
<li>Il ne voit que le trafic qui le traverse.</li>
<li>Pare-feu réseau : protège tout un réseau à la frontière. Pare-feu d'hôte : protège une machine, y compris contre ses voisins.</li></ul></div>` },
    {
      id: 'types', title: 'Sans état, à états, applicatif', html: () => `
<p>Tous les pare-feux ne réfléchissent pas de la même façon. On en distingue trois grands types, du plus simple au plus évolué. Comprendre le premier aide à comprendre pourquoi le deuxième a été inventé.</p>
<h3>Le filtrage de paquets sans état</h3>
<p>Le plus simple : chaque paquet est jugé <b>tout seul</b>, sans aucune mémoire de ceux qui sont passés avant. Le pare-feu lit les en-têtes, compare à ses règles, et décide. C'est rapide et ça ne demande presque pas de ressources. Les listes de contrôle d'accès (ACL) des routeurs fonctionnent souvent ainsi.</p>
<p>Le problème apparaît avec les réponses. Ton PC ouvre une page web : son paquet part de <code>192.168.1.10:49152</code> vers <code>198.51.100.10:80</code>. La règle « autoriser TCP vers le port 80 » le laisse sortir. Mais la réponse fait le chemin inverse : de <code>198.51.100.10:80</code> vers <code>192.168.1.10:49152</code>. Le pare-feu sans état n'a aucune idée que c'est une réponse. Pour la laisser passer, il faut une deuxième règle, du genre « autoriser TCP entrant venant du port 80, vers les ports 1024 à 65535 ».</p>
<p>Et là, on a ouvert un trou béant : n'importe qui sur Internet peut envoyer des paquets vers presque tous les ports de tes machines, à condition de mettre 80 comme port source. Le pare-feu ne fait pas la différence avec une vraie réponse.</p>
<h3>Le pare-feu à états (stateful)</h3>
<p>La solution : donner de la <b>mémoire</b> au pare-feu. Quand il autorise un paquet qui ouvre un échange, il l'inscrit dans une <b>table d'états</b> (protocole, adresses, ports). Ensuite, quand un paquet arrive en sens inverse, il regarde d'abord si c'est la réponse à un échange connu.</p>
${diagStateful({ fw: 'Pare-feu', srv: 'Serveur web', other: 'Inconnu', a1: '192.168.1.10:49152 → 198.51.100.10:80', a2: 'réponse : état connu ✔', a3: 'non sollicité : ni état, ni règle', table: 'Table d\'états du pare-feu :' })}
<ol class="steps"><li>Le PC ouvre une connexion vers le serveur web. Une règle l'autorise : le pare-feu la laisse passer et note l'échange dans sa table d'états.</li>
<li>La réponse du serveur revient. Elle correspond exactement à une ligne de la table (mêmes adresses et ports, à l'envers) : elle passe, sans qu'aucune règle d'entrée soit nécessaire.</li>
<li>Une machine inconnue tente une connexion vers le PC. Aucune ligne dans la table, aucune règle qui l'autorise : bloquée.</li></ol>
<p>Le trou de tout à l'heure a disparu : seules les vraies réponses passent. C'est le type de pare-feu le plus répandu aujourd'hui : celui de ta box, celui de Windows, et aussi celui du simulateur. Sur un vrai pare-feu, les lignes de la table s'effacent quand l'échange se termine ou après un moment d'inactivité (le simulateur, plus simple, les garde).</p>
<div class="analogy"><b>📋 Le gardien et son registre</b><br>Le gardien sans état laisse entrer quiconque dit « je reviens ». Le gardien à états a noté qui est sorti, à quelle heure et vers où : il ne laisse rentrer que les personnes inscrites sur son registre.</div>
<p class="small">Tu remarques la ressemblance avec la table NAT du chapitre précédent ? C'est la même idée : retenir les échanges ouverts de l'intérieur pour reconnaître leurs réponses. Sur une box, les deux mécanismes travaillent d'ailleurs côte à côte.</p>
<h3>Le pare-feu applicatif et le proxy</h3>
<p>Les deux premiers types s'arrêtent aux couches 3 et 4 (adresses et ports). Un <b>pare-feu applicatif</b> va jusqu'à la couche 7 : il comprend le protocole lui-même. Il peut voir qu'une requête HTTP demande telle adresse de site, qu'un fichier téléchargé contient un virus connu, ou que du trafic qui passe par le port 80 n'est pas du tout du web. Les pare-feux d'entreprise modernes, qu'on appelle parfois « nouvelle génération », reconnaissent ainsi les applications plutôt que les seuls numéros de port.</p>
<p>Un <b>proxy</b> fonctionne un peu différemment : le PC ne contacte pas le site directement, il demande au proxy d'aller chercher la page à sa place. Le proxy peut alors filtrer (catégories de sites interdites), garder des journaux, ou mettre en cache les pages souvent demandées. On en trouve beaucoup dans les écoles et les entreprises.</p>
<p>Le prix à payer : plus de calcul, donc du matériel plus puissant. Et comme presque tout le web est aujourd'hui chiffré en HTTPS, l'équipement ne peut lire le contenu que s'il déchiffre lui-même les échanges, ce qui pose des questions techniques et de confidentialité.</p>
<table class="cmp"><tr><th>Type</th><th>Ce qu'il regarde</th><th>Points forts</th><th>Limites</th></tr>
<tr><td><b>Sans état</b></td><td>chaque paquet seul (couches 3-4)</td><td class="ok">rapide, simple</td><td class="ko">laisser passer les réponses oblige à ouvrir large</td></tr>
<tr><td><b>À états</b></td><td>les paquets et les échanges en cours</td><td class="ok">seules les vraies réponses entrent</td><td class="ko">ne voit pas le contenu</td></tr>
<tr><td><b>Applicatif / proxy</b></td><td>le contenu (couche 7)</td><td class="ok">filtre par site, application, contenu</td><td class="ko">coûteux ; gêné par le chiffrement</td></tr></table>
<div class="keypoint"><b>À retenir</b><ul>
<li>Sans état : aucune mémoire, chaque paquet est jugé seul.</li>
<li>À états : une table d'états permet de reconnaître les réponses ; c'est le standard actuel.</li>
<li>Applicatif : comprend le protocole et le contenu, au prix de plus de calcul.</li></ul></div>` },
    {
      id: 'rules', title: 'Écrire des règles', html: () => `
<p>Un pare-feu, c'est surtout une <b>liste de règles</b>, qu'on appelle souvent une <b>ACL</b> (<i>Access Control List</i>, liste de contrôle d'accès). Chaque règle dit : « si un paquet ressemble à ceci, alors fais cela ». Écrire de bonnes règles n'est pas difficile, à condition de bien comprendre comment le pare-feu les lit.</p>
<h3>Trois principes de lecture</h3>
<ol class="steps"><li><b>De haut en bas.</b> Le pare-feu compare le paquet à la règle 1, puis à la règle 2, et ainsi de suite.</li>
<li><b>La première qui correspond gagne.</b> Dès qu'une règle correspond, son action (autoriser ou bloquer) s'applique, et la lecture s'arrête. Les règles du dessous ne sont même pas regardées.</li>
<li><b>Si aucune ne correspond, la politique par défaut décide.</b> Chez Cisco, elle est implicite et vaut « tout refuser » : on parle du <i>deny</i> implicite en fin de liste.</li></ol>
${diagFlow({ pkt: 'Paquet', r1: 'Règle 1', r2: 'Règle 2', r3: 'Règle 3', match: 'correspond ?', no: 'non', yes: 'oui', apply: 'son action, stop', def: 'aucune : politique par défaut' })}
<p>Pour qu'une règle « corresponde », il faut que <b>tous</b> ses critères correspondent. Un champ laissé vide (ou « tout ») accepte n'importe quelle valeur.</p>
<h3>Exemple 1 : la maison où seul le web passe</h3>
${ruleTable({ c1: 'Action', c2: 'Protocole', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Autoriser', 'TCP', '192.168.1.0/24', 'tout', '80', C.green], ['Autoriser', 'UDP', '192.168.1.0/24', 'tout', '53', C.green]], 'Sinon (politique par défaut) : bloquer', C.red)}
<p>Suivons trois paquets :</p>
<ul><li>Le PC <code>192.168.1.10</code> ouvre un site : TCP vers le port 80. La règle 1 correspond : autorisé.</li>
<li>Le PC fait une requête DNS : UDP vers le port 53. La règle 1 ne correspond pas (mauvais protocole), la règle 2 oui : autorisé.</li>
<li>Le PC lance un ping : ICMP. Ni la règle 1 ni la règle 2 (elles exigent TCP ou UDP). On arrive en bas : bloqué.</li></ul>
<p>Et les réponses du serveur web ? Le pare-feu est à états : elles passent toutes seules.</p>
<h3>Exemple 2 : l'erreur d'ordre</h3>
<p>On veut maintenant interdire le web au portable <code>192.168.1.11</code>. On ajoute une règle à la fin de la liste :</p>
${ruleTable({ c1: 'Action', c2: 'Protocole', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Autoriser', 'TCP', '192.168.1.0/24', 'tout', '80', C.green], ['Autoriser', 'UDP', '192.168.1.0/24', 'tout', '53', C.green], ['Bloquer', 'TCP', '192.168.1.11', 'tout', '80', C.red, '#fef9c3']], 'Sinon (politique par défaut) : bloquer', C.red)}
<p>Ça ne marche pas. Le portable ouvre un site : son paquet est comparé à la règle 1. Il vient de <code>192.168.1.11</code>, qui fait partie de <code>192.168.1.0/24</code>, en TCP vers le port 80 : la règle 1 correspond, le paquet est autorisé, fin de la lecture. La règle 3 ne sera <b>jamais</b> utilisée : elle est « masquée » par une règle plus large placée au-dessus. La correction consiste à la remonter en première position. D'où la règle d'or : <b>les règles les plus précises en haut, les plus larges en bas</b>.</p>
<h3>Exemple 3 : protéger un serveur</h3>
<p>Une petite entreprise a un serveur web en <code>192.168.2.10</code>. Voici les règles du pare-feu qui protège ce réseau de serveurs :</p>
${ruleTable({ c1: 'Action', c2: 'Protocole', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Autoriser', 'TCP', 'tout', '192.168.2.10', '80', C.green], ['Autoriser', 'TCP', 'tout', '192.168.2.10', '443', C.green], ['Autoriser', 'ICMP', '192.168.1.50', '192.168.2.0/24', '—', C.green]], 'Sinon (politique par défaut) : bloquer', C.red)}
<p>Les règles 1 et 2 ouvrent le web (HTTP et HTTPS) vers ce serveur précis, et vers lui seul : même si une autre machine du réseau écoute sur le port 80, elle reste injoignable. La règle 3 autorise le ping uniquement depuis le PC de l'administrateur (<code>192.168.1.50</code>), pour qu'il puisse vérifier que ses serveurs répondent sans que le monde entier puisse les sonder. Tout le reste, y compris l'administration à distance du serveur depuis Internet, est bloqué.</p>
<h3>Deux bonnes pratiques</h3>
<ul><li><b>Tout bloquer par défaut</b>, puis n'ouvrir que le nécessaire. On appelle ça le principe du <b>moindre privilège</b>. L'inverse (tout autoriser et bloquer ce qu'on pense dangereux) laisse toujours des trous : on ne peut pas penser à tout ce qui est dangereux, alors qu'on sait très bien ce dont on a besoin.</li>
<li><b>Commenter et relire</b> ses règles. Une liste qui grossit pendant des années sans que personne sache plus pourquoi telle règle existe devient vite une passoire.</li></ul>
<h3>Dans le simulateur</h3>
<p>Le pare-feu se configure sur un <b>routeur</b>, et filtre le trafic qui le <b>traverse</b>. Dans la fenêtre du routeur, la section « Pare-feu » contient :</p>
<ul><li>une case à cocher pour l'activer ;</li>
<li>la politique <b>Par défaut</b> : Autoriser ou Bloquer ;</li>
<li>la liste des règles, avec les colonnes Action, Protocole (tout, ICMP, TCP, UDP), Source, Destination et Port dest. Une adresse s'écrit seule (<code>192.168.1.10</code>) ou sous forme de réseau (<code>192.168.1.0/24</code>). Un champ vide veut dire « tout » ;</li>
<li>le bouton « + Ajouter une règle », qui ajoute la nouvelle règle <b>en bas</b> de la liste. Pour en placer une plus haut, il faut supprimer celles qui doivent passer en dessous et les recréer après.</li></ul>
<p>Le pare-feu du simulateur est à états. Quand il bloque un paquet, une ligne marquée ⛔ « Bloqué par le pare-feu » apparaît dans l'onglet <b>Échanges</b> du routeur. C'est le premier endroit où regarder quand quelque chose ne passe pas.</p>
<div class="warn"><b>Deux détails qui piègent.</b> Une règle qui précise un port ne correspond jamais à un ping, puisque ICMP n'a pas de ports. Et si le routeur fait aussi du NAT, le filtrage se fait avant la traduction : dans tes règles, les machines de l'intérieur gardent leurs adresses privées (<code>192.168.1.x</code>).</div>
<div class="tryit"><b>🎯 Exercice</b><p>Reprends la maison du chapitre précédent (NAT déjà actif). Sur la box, active le pare-feu, mets la politique par défaut sur « Bloquer » et ajoute une seule règle : Autoriser, TCP, source <code>192.168.1.0/24</code>, port 80. Le site doit s'ouvrir depuis le PC, mais le ping vers le serveur doit échouer : trouve la ligne ⛔ dans les Échanges de la box. En bonus, interdis le web au portable seulement, en pensant à l'ordre des règles.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div data-quiz></div>`, quiz: quizRules.fr },
    {
      id: 'dmz', title: 'La DMZ : isoler ce qui est exposé', html: () => `
<p>Une entreprise a souvent des serveurs qui doivent être joignables depuis Internet : son site web, son serveur de messagerie, parfois un serveur de fichiers pour ses clients. Elle a aussi le réseau de ses employés, avec la comptabilité, les fichiers clients, les postes de travail. Question : où mettre les serveurs publics ?</p>
<p>Les mettre dans le réseau des employés serait une très mauvaise idée. Ces serveurs acceptent des connexions de <b>n'importe qui</b> : ce sont les machines les plus exposées, celles qu'un attaquant essaiera en premier. Si l'une d'elles est piratée, l'attaquant se retrouve directement au milieu des postes de travail, sans plus aucune barrière.</p>
<h3>Une zone tampon</h3>
<p>La solution classique s'appelle la <b>DMZ</b>, pour « zone démilitarisée » (le terme vient du vocabulaire militaire : une bande de terrain neutre entre deux territoires). C'est un réseau à part, séparé à la fois d'Internet et du réseau interne par le pare-feu.</p>
${diagDmz({ lan: 'Réseau interne', fw: 'Pare-feu', mail: 'Mail', f1: 'Internet → DMZ : 80, 443, 25', f2: 'Internet → interne : rien', f3: 'DMZ → interne', f4: 'interne → DMZ' })}
<p>Ici, le pare-feu a trois interfaces (on parle de pare-feu « à trois pattes ») : une vers Internet, une vers la DMZ (<code>192.168.2.0/24</code>), une vers le réseau interne (<code>192.168.1.0/24</code>). Il voit donc passer tous les échanges entre les trois zones, et on écrit des règles pour chaque direction :</p>
<table class="cmp"><tr><th>De → vers</th><th>Politique</th><th>Pourquoi</th></tr>
<tr><td>Internet → DMZ</td><td class="ok">seulement les services publics (web 80/443 vers le serveur web, mail 25 vers le serveur de mail)</td><td>c'est la raison d'être de la DMZ</td></tr>
<tr><td>Internet → interne</td><td class="ko">rien</td><td>aucune connexion entrante vers les postes</td></tr>
<tr><td>Interne → Internet</td><td class="ok">ce dont les employés ont besoin (web, DNS…)</td><td>les réponses reviennent grâce aux états</td></tr>
<tr><td>Interne → DMZ</td><td class="ok">limité : administration depuis certains postes</td><td>il faut bien mettre à jour le site</td></tr>
<tr><td>DMZ → interne</td><td class="ko">rien, ou le strict minimum</td><td>c'est <b>la</b> règle qui protège : un serveur piraté ne peut pas rebondir vers l'intérieur</td></tr></table>
<p>La dernière ligne est la plus importante, et c'est celle qu'on oublie le plus souvent. Le jour où le site web est piraté (ça arrive, même aux meilleurs), l'attaquant contrôle une machine de la DMZ. S'il essaie de se connecter aux postes internes, le pare-feu l'en empêche : les dégâts restent limités à la DMZ.</p>
<p>Comment le public joint-il le serveur web, qui a une adresse privée ? Grâce au chapitre précédent : une redirection de port, ou une traduction statique, fait correspondre l'adresse publique de l'entreprise (port 80 et 443) au serveur <code>192.168.2.10</code>.</p>
<h3>Variantes</h3>
<p>Les grandes structures utilisent souvent <b>deux pare-feux</b> : un premier entre Internet et la DMZ, un second entre la DMZ et le réseau interne, parfois de deux marques différentes, pour qu'une faille dans l'un ne suffise pas à franchir les deux. L'idée de fond est la même : la DMZ est coincée entre deux barrières.</p>
<div class="warn"><b>La « DMZ » des box n'en est pas une.</b> Beaucoup de box ont une option nommée « DMZ » qui, en réalité, envoie <b>tout</b> le trafic entrant non sollicité vers un appareil de ton choix. Cet appareil se retrouve alors exposé sur tous ses ports, sans protection de la box. C'est le contraire d'une vraie DMZ : à n'utiliser qu'en connaissance de cause.</div>
<p class="small">Défi libre dans le simulateur : un routeur peut avoir plusieurs interfaces. Relie-le à trois switchs (un « Internet », une DMZ avec un serveur web, un réseau interne avec un PC), puis écris des règles pour que le PC interne ouvre le site de la DMZ, alors que le serveur de la DMZ ne peut pas pinger le PC.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>La DMZ est un réseau séparé où l'on place les serveurs joignables depuis Internet.</li>
<li>Le pare-feu filtre chaque direction entre Internet, la DMZ et le réseau interne.</li>
<li>La règle essentielle : la DMZ ne peut pas ouvrir de connexion vers le réseau interne.</li></ul></div><div class="tryit"><b>🛠️ À toi de jouer : ta première DMZ</b><p>Le schéma à trois pattes, en vrai : tout est câblé et adressé, il ne manque que la politique de sécurité. Pense « flux par flux » avec la matrice ci-dessus, écris le minimum de règles, puis vérifie que ce qui doit passer passe… et que le reste est bien bloqué.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
` },
    {
      id: 'beyond', title: 'Le pare-feu ne suffit pas', html: () => `
<p>Un pare-feu est indispensable, mais reprends la liste des menaces de la première leçon. Le phishing ? Il passe par un e-mail tout à fait légitime aux yeux du pare-feu. Un rançongiciel téléchargé par un employé ? Il est déjà à l'intérieur. Un mot de passe trop simple sur l'interface d'administration ? Le pare-feu laisse passer la connexion, puisqu'elle est autorisée. Aucune protection ne couvre tout. C'est pourquoi on empile plusieurs barrières, pour qu'une faille dans l'une ne suffise pas : c'est la <b>défense en profondeur</b>.</p>
${diagLayers({ layers: ['Personnes : formation, vigilance face au phishing', 'Pare-feu de bordure', 'Segmentation : DMZ, VLAN, réseaux séparés', 'Machines : mises à jour, pare-feu d\'hôte, antivirus', 'Accès : mots de passe solides, double authentification', 'Données : chiffrement, sauvegardes'], core: 'Ce qu\'on protège' })}
<h3>Chiffrer</h3>
<p>Le chiffrement rend les données illisibles pour qui n'a pas la clé. Sur le réseau, c'est la parade directe à l'homme du milieu. <b>HTTPS</b> chiffre les échanges entre ton navigateur et un site, et vérifie, grâce à un certificat, que tu parles bien au vrai site. Un <b>VPN</b> crée un tunnel chiffré entre ton appareil et un autre réseau : un salarié en déplacement peut ainsi travailler comme s'il était au bureau, même depuis un Wi‑Fi public. Enfin, on chiffre aussi les données <b>stockées</b> (le disque d'un portable), pour qu'un vol de matériel ne devienne pas un vol de données.</p>
<p class="small">Le simulateur n'a pas de HTTPS : dans ses Échanges, tu lis le contenu des pages en clair. Garde en tête que c'est exactement ce que verrait un espion sur un réseau sans chiffrement.</p>
<h3>Mettre à jour</h3>
<p>La plupart des attaques réussies n'utilisent pas de faille inconnue et géniale. Elles exploitent des failles <b>connues</b>, pour lesquelles un correctif existe déjà, mais qui n'a pas été installé. Le ver WannaCry, en 2017, en est l'exemple parfait. Mettre à jour les systèmes, les navigateurs, mais aussi les box, les imprimantes et les caméras, est l'une des mesures les plus efficaces qui soient, et l'une des moins coûteuses.</p>
<h3>Des mots de passe solides</h3>
<p>Un mot de passe court ou courant (<code>123456</code>, <code>azerty</code>, le nom du chien) se devine en quelques secondes par un programme qui essaie des millions de combinaisons. Les règles de base : des mots de passe longs (une phrase de plusieurs mots est plus solide et plus facile à retenir qu'un mot compliqué), un mot de passe <b>différent</b> pour chaque service (sinon une fuite sur un site ouvre tous les autres), un gestionnaire de mots de passe pour s'en souvenir, et la <b>double authentification</b> partout où c'est possible. Et toujours changer le mot de passe d'usine d'un appareil : c'est ainsi que le botnet Mirai a recruté ses caméras.</p>
<h3>Segmenter</h3>
<p>Séparer le réseau en zones, comme avec la DMZ, limite ce qu'un attaquant peut atteindre une fois qu'il a pris pied quelque part. On ne met pas les caméras de surveillance, le Wi‑Fi des visiteurs et les serveurs de la comptabilité dans le même réseau. Les VLAN (chapitre 16) permettent de faire cette séparation sans multiplier les switchs. Entre les zones, un pare-feu décide de ce qui passe.</p>
<h3>Et le reste</h3>
<p>Des <b>sauvegardes</b> régulières, dont une copie hors ligne, sont la seule vraie réponse à un rançongiciel. Le <b>moindre privilège</b> vaut aussi pour les personnes : chacun n'a accès qu'à ce dont il a besoin. Enfin, des <b>journaux</b> bien tenus permettent de comprendre ce qui s'est passé après un incident.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Ta box fait du NAT et a un pare-feu, ton ordinateur a le sien : c'est déjà de la défense en profondeur. Les maillons faibles sont ailleurs : le mot de passe du Wi‑Fi, celui de l'interface d'administration de la box resté à sa valeur d'usine, et les mises à jour qu'on repousse à demain.</div>
<div class="keypoint"><b>Récapitulatif du chapitre</b><ul>
<li>On protège la confidentialité, l'intégrité et la disponibilité, contre le malware, le phishing, le déni de service, l'homme du milieu ; le balayage de ports sert au repérage.</li>
<li>Un pare-feu filtre le trafic qui le traverse selon le protocole, les adresses et les ports. Réseau (à la frontière) ou d'hôte (sur chaque machine).</li>
<li>Sans état, à états (le standard), applicatif.</li>
<li>Règles lues de haut en bas, la première qui correspond gagne, politique par défaut « bloquer », règles précises en haut.</li>
<li>La DMZ isole les serveurs publics du réseau interne.</li>
<li>Défense en profondeur : chiffrement, mises à jour, mots de passe, segmentation, sauvegardes.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinal.fr },
  ],
  en: [
    {
      id: 'threats', title: 'Common threats', html: () => `
<p>So far we have spent all our time making packets <b>get through</b>. From now on, we change perspective: who might want to use the network against us, and how? Before talking about firewalls, you need to know what you're protecting against. This lesson tours the main families of threats. We'll stay at the level of ideas: the goal is to understand in order to defend, not to learn how to attack.</p>
<h3>What we're trying to protect</h3>
<p>Security courses sum it all up in three words that you'll find everywhere (sometimes called the “CIA triad”, from the initials):</p>
<ul><li><b>Confidentiality</b>: only authorised people can read the data. Nobody along the way should read your password.</li>
<li><b>Integrity</b>: data isn't changed in transit or behind your back. The bank details you receive by e-mail really are the ones your supplier sent.</li>
<li><b>Availability</b>: the service works when you need it. Your bank's website answers.</li></ul>
<p>Every attack targets at least one of the three. It's a good lens: faced with a threat, ask yourself what it puts at risk.</p>
${diagThreats({ n1: 'Malware', s1: 'hits: all three', n2: 'Phishing', s2: 'hits: confidentiality', n3: 'Denial of service', s3: 'hits: availability', n4: 'Man in the middle', s4: 'hits: confid., integrity', n5: 'Port scanning', s5: 'scouting before an attack', c: 'Confidentiality', i: 'Integrity', d: 'Availability' })}
<h3>Malware</h3>
<p>The general term for any program designed to cause harm. There are several families, depending on how they spread and what they do:</p>
<ul><li>a <b>virus</b> attaches itself to a file or program and spreads when it's opened: it needs a human action;</li>
<li>a <b>worm</b> spreads <b>on its own</b> across the network, exploiting a flaw on the machines it finds. In 2017, the WannaCry worm infected hundreds of thousands of computers in a few days, through a Windows flaw that had been fixed about two months earlier;</li>
<li>a <b>trojan</b> poses as a useful program (a game, a “free” utility) and quietly opens access for the attacker;</li>
<li><b>ransomware</b> encrypts your files and demands a ransom to give them back. Hospitals and town halls have been hit;</li>
<li><b>spyware</b> watches what you do (keystrokes, passwords) and sends it elsewhere.</li></ul>
<h3>Phishing</h3>
<p>An e-mail or text message imitates a trusted sender (your bank, a courier, the tax office) and invites you to click a link. The link leads to a fake site, a perfect copy of the real one, that collects whatever you type. No technical flaw here: the attack targets <b>the human</b>. That's why it works so well, and why no firewall can fully stop it. When the message is crafted for one specific person (with their name, job, colleagues), it's called <i>spear phishing</i>.</p>
<h3>Denial of service (DoS and DDoS)</h3>
<p>The goal isn't to steal but to <b>stop</b> a service from working, by flooding it with requests until it can no longer answer the real ones. When the attack comes from thousands of machines at once, it's a <b>distributed denial of service</b> (DDoS). Those machines are often devices hacked without their owners knowing and controlled remotely, called a <b>botnet</b>. In 2016, the Mirai botnet was largely made of poorly protected cameras and routers, often still using their factory password.</p>
<h3>Man in the middle</h3>
<p>The attacker places themselves <b>on the path</b> between two machines. They can then read what goes by, or even change it. A simple example: a fake Wi‑Fi access point in a café, with the same name as the real one. Another example, which will remind you of chapter 3: on a local network, ARP believes any reply. A malicious machine can therefore answer “the gateway's MAC address is me”, and all traffic to the Internet goes through it. The best defence is <b>encryption</b> (HTTPS, VPN): even if intercepted, the exchanges remain unreadable, and the site's certificate lets you check you're talking to the right server.</p>
<h3>Port scanning</h3>
<p>Not strictly an attack, but often its first step: <b>scouting</b>. The attacker sends connection requests to hundreds of ports on a machine to see which ones answer. You saw in chapter 8 how TCP reacts: a port where a service is listening answers the handshake; a closed port answers with an <b>RST</b>. A scan therefore lists the open services, which means the doors worth trying. A firewall that drops packets without answering makes this scouting slower and less informative.</p>
<div class="warn"><b>Test, yes, but at home.</b> Scanning or attacking a network that isn't yours without written permission is illegal, even “just to see”. Professionals who do penetration testing always work under contract.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>We protect confidentiality, integrity and availability.</li>
<li>Malware, phishing, denial of service, man in the middle, port scanning: each threat has its defence, and no defence covers everything.</li>
<li>Many successful attacks go through the human or through a known but unpatched flaw.</li></ul></div>` },
    {
      id: 'why', title: 'What is a firewall for?', html: () => `
<p>Against these threats, the network administrator's first tool is the <b>firewall</b>. The principle is simple: it sits where traffic has to pass, looks at every packet, and decides whether it may continue. The rest is blocked.</p>
${diagFw({ inside: 'Network to protect', fw: 'Firewall', web: 'web browsing: allowed', blocked: 'unrequested connection: blocked' })}
<h3>What a firewall looks at</h3>
<p>A classic firewall doesn't read the contents of packets. It looks at their headers, that is, the information you already know by heart from the previous chapters:</p>
<ul><li>the <b>protocol</b>: ICMP, TCP or UDP;</li>
<li>the <b>source IP address</b>: who is sending?</li>
<li>the <b>destination IP address</b>: to whom?</li>
<li>the <b>destination port</b>, hence the service targeted: 80 for the web, 53 for DNS, 25 for sending mail, 22 for remote administration over SSH… (sometimes the source port too).</li></ul>
<p>With just these few pieces of information you can already say a lot: “internal PCs may browse the web”, “nobody can reach the file server from the Internet”, “only the administrator's PC may SSH into the servers”.</p>
<div class="warn"><b>Blocked doesn't mean refused.</b> When a firewall blocks a packet, it usually drops it silently. From the PC, nothing happens: ping shows <code>Request timed out.</code>, the browser waits and gives up. That's quite different from a stopped service, where the machine immediately answers “connection refused” (TCP's RST). Careful: a firewall can also be set to <b>reject</b> rather than drop, by sending back an RST or an ICMP “destination unreachable” message; the block then looks like a refusal. The simulator always drops silently. This difference will help you a lot when troubleshooting.</div>
<h3>Where to put it?</h3>
<p>A firewall only acts on traffic that <b>crosses</b> it. So you put it at a mandatory crossing point. There are two big families, and they aren't mutually exclusive.</p>
${diagHostNet({ lan: 'Local network', border: 'Router', netfw: 'network firewall', lateral: 'doesn\'t go via the router', hostfw: '🛡️ host firewall: on every machine' })}
<p>A <b>network firewall</b> runs on the border router, or on a dedicated appliance right next to it. It protects a whole network at once, with a single place to configure. Your box has one. In a company it's a device in its own right, often duplicated for redundancy.</p>
<p>But look at the diagram: when PC 1 talks to PC 2, their frames go through the switch and <b>never reach the router</b>. The network firewall sees nothing of that exchange. If PC 1 is infected by a worm, nothing stops it from attacking PC 2.</p>
<p>A <b>host firewall</b> is software installed on each machine: Windows' firewall, macOS's, or <code>nftables</code> rules on Linux. It filters what enters and leaves <b>that</b> machine, wherever it comes from. One advantage: it knows which <b>program</b> is sending or waiting for packets. That's why Windows sometimes asks “allow this app to communicate on the network?”. And it protects a laptop wherever it goes, including on station Wi‑Fi, far from the home firewall.</p>
<div class="reallife"><b>🏡 At home</b><br>You already have both: the box filters at the entrance to the house, and your computer has its own firewall (on by default in Windows; on macOS you often have to turn it on yourself in the settings). Leave it on, even at home: it's what protects you from another device in the house that might be infected.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>A firewall compares every packet with rules about protocol, addresses and ports.</li>
<li>It only sees traffic that crosses it.</li>
<li>Network firewall: protects a whole network at the border. Host firewall: protects one machine, including from its neighbours.</li></ul></div>` },
    {
      id: 'types', title: 'Stateless, stateful, application', html: () => `
<p>Not all firewalls think the same way. There are three main types, from simplest to most advanced. Understanding the first helps you see why the second was invented.</p>
<h3>Stateless packet filtering</h3>
<p>The simplest: each packet is judged <b>on its own</b>, with no memory of those that went before. The firewall reads the headers, compares them with its rules, and decides. It's fast and needs hardly any resources. Router access control lists (ACLs) often work this way.</p>
<p>The problem shows up with replies. Your PC opens a web page: its packet leaves <code>192.168.1.10:49152</code> for <code>198.51.100.10:80</code>. The rule “allow TCP to port 80” lets it out. But the reply travels the other way: from <code>198.51.100.10:80</code> to <code>192.168.1.10:49152</code>. A stateless firewall has no idea it's a reply. To let it through, you need a second rule, something like “allow incoming TCP from port 80, to ports 1024 to 65535”.</p>
<p>And there you've opened a gaping hole: anyone on the Internet can send packets to almost every port on your machines, as long as they use 80 as the source port. The firewall can't tell the difference from a real reply.</p>
<h3>The stateful firewall</h3>
<p>The fix: give the firewall a <b>memory</b>. When it allows a packet that starts an exchange, it writes it into a <b>state table</b> (protocol, addresses, ports). Then, when a packet arrives in the opposite direction, it first checks whether it's the reply to a known exchange.</p>
${diagStateful({ fw: 'Firewall', srv: 'Web server', other: 'Stranger', a1: '192.168.1.10:49152 → 198.51.100.10:80', a2: 'reply: known state ✔', a3: 'unrequested: no state, no rule', table: 'Firewall state table:' })}
<ol class="steps"><li>The PC opens a connection to the web server. A rule allows it: the firewall lets it through and records the exchange in its state table.</li>
<li>The server's reply comes back. It exactly matches a line in the table (same addresses and ports, reversed): it gets through, with no incoming rule needed.</li>
<li>An unknown machine tries to connect to the PC. No line in the table, no rule allowing it: blocked.</li></ol>
<p>The earlier hole is gone: only real replies get through. This is the most widespread kind of firewall today: your box's, Windows', and the simulator's too. On a real firewall, lines in the table are cleared when the exchange ends or after a period of inactivity (the simulator, being simpler, keeps them).</p>
<div class="analogy"><b>📋 The guard and the logbook</b><br>The stateless guard lets in anyone who says “I'm coming back”. The stateful guard has written down who went out, when and where to: they only let back in people listed in the logbook.</div>
<p class="small">Notice the resemblance to the previous chapter's NAT table? It's the same idea: remember exchanges opened from the inside so as to recognise their replies. On a box, the two mechanisms in fact work side by side.</p>
<h3>Application firewalls and proxies</h3>
<p>The first two types stop at layers 3 and 4 (addresses and ports). An <b>application firewall</b> goes up to layer 7: it understands the protocol itself. It can see that an HTTP request asks for a given site, that a downloaded file contains a known virus, or that traffic going through port 80 isn't web traffic at all. Modern corporate firewalls, sometimes called “next-generation”, recognise applications this way rather than just port numbers.</p>
<p>A <b>proxy</b> works a little differently: the PC doesn't contact the site directly, it asks the proxy to fetch the page on its behalf. The proxy can then filter (banned site categories), keep logs, or cache frequently requested pages. They're common in schools and companies.</p>
<p>The price: more processing, so more powerful hardware. And since almost the whole web is now encrypted with HTTPS, the device can only read the content if it decrypts the exchanges itself, which raises technical and privacy questions.</p>
<table class="cmp"><tr><th>Type</th><th>What it looks at</th><th>Strengths</th><th>Limits</th></tr>
<tr><td><b>Stateless</b></td><td>each packet alone (layers 3-4)</td><td class="ok">fast, simple</td><td class="ko">letting replies through means opening wide</td></tr>
<tr><td><b>Stateful</b></td><td>packets and ongoing exchanges</td><td class="ok">only real replies get in</td><td class="ko">doesn't see the content</td></tr>
<tr><td><b>Application / proxy</b></td><td>the content (layer 7)</td><td class="ok">filters by site, app, content</td><td class="ko">costly; hampered by encryption</td></tr></table>
<div class="keypoint"><b>Key points</b><ul>
<li>Stateless: no memory, each packet judged alone.</li>
<li>Stateful: a state table lets it recognise replies; today's standard.</li>
<li>Application: understands the protocol and content, at the cost of more processing.</li></ul></div>` },
    {
      id: 'rules', title: 'Writing rules', html: () => `
<p>A firewall is above all a <b>list of rules</b>, often called an <b>ACL</b> (<i>Access Control List</i>). Each rule says: “if a packet looks like this, then do that”. Writing good rules isn't hard, as long as you understand how the firewall reads them.</p>
<h3>Three reading principles</h3>
<ol class="steps"><li><b>Top to bottom.</b> The firewall compares the packet with rule 1, then rule 2, and so on.</li>
<li><b>The first match wins.</b> As soon as a rule matches, its action (allow or block) applies and reading stops. The rules below aren't even looked at.</li>
<li><b>If none matches, the default policy decides.</b> On Cisco gear it's implicit and means “deny everything”: the implicit <i>deny</i> at the end of the list.</li></ol>
${diagFlow({ pkt: 'Packet', r1: 'Rule 1', r2: 'Rule 2', r3: 'Rule 3', match: 'matches?', no: 'no', yes: 'yes', apply: 'its action, stop', def: 'none: default policy' })}
<p>For a rule to “match”, <b>all</b> its criteria must match. A field left empty (or “any”) accepts any value.</p>
<h3>Example 1: the house where only the web gets through</h3>
${ruleTable({ c1: 'Action', c2: 'Protocol', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Allow', 'TCP', '192.168.1.0/24', 'any', '80', C.green], ['Allow', 'UDP', '192.168.1.0/24', 'any', '53', C.green]], 'Otherwise (default policy): block', C.red)}
<p>Let's follow three packets:</p>
<ul><li>The PC <code>192.168.1.10</code> opens a site: TCP to port 80. Rule 1 matches: allowed.</li>
<li>The PC makes a DNS request: UDP to port 53. Rule 1 doesn't match (wrong protocol), rule 2 does: allowed.</li>
<li>The PC runs a ping: ICMP. Neither rule 1 nor rule 2 (they require TCP or UDP). We reach the bottom: blocked.</li></ul>
<p>And the web server's replies? The firewall is stateful: they get through on their own.</p>
<h3>Example 2: the ordering mistake</h3>
<p>Now we want to stop the laptop <code>192.168.1.11</code> from browsing. We add a rule at the end of the list:</p>
${ruleTable({ c1: 'Action', c2: 'Protocol', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Allow', 'TCP', '192.168.1.0/24', 'any', '80', C.green], ['Allow', 'UDP', '192.168.1.0/24', 'any', '53', C.green], ['Block', 'TCP', '192.168.1.11', 'any', '80', C.red, '#fef9c3']], 'Otherwise (default policy): block', C.red)}
<p>It doesn't work. The laptop opens a site: its packet is compared with rule 1. It comes from <code>192.168.1.11</code>, which belongs to <code>192.168.1.0/24</code>, over TCP to port 80: rule 1 matches, the packet is allowed, end of reading. Rule 3 will <b>never</b> be used: it's “shadowed” by a broader rule above it. The fix is to move it up to first position. Hence the golden rule: <b>most specific rules at the top, broadest at the bottom</b>.</p>
<h3>Example 3: protecting a server</h3>
<p>A small company has a web server at <code>192.168.2.10</code>. Here are the rules of the firewall protecting this server network:</p>
${ruleTable({ c1: 'Action', c2: 'Protocol', c3: 'Source', c4: 'Destination', c5: 'Port' }, [['Allow', 'TCP', 'any', '192.168.2.10', '80', C.green], ['Allow', 'TCP', 'any', '192.168.2.10', '443', C.green], ['Allow', 'ICMP', '192.168.1.50', '192.168.2.0/24', '—', C.green]], 'Otherwise (default policy): block', C.red)}
<p>Rules 1 and 2 open the web (HTTP and HTTPS) to this specific server, and to it alone: even if another machine on the network listens on port 80, it stays unreachable. Rule 3 allows ping only from the administrator's PC (<code>192.168.1.50</code>), so they can check their servers answer without the whole world being able to probe them. Everything else, including remote administration of the server from the Internet, is blocked.</p>
<h3>Two good practices</h3>
<ul><li><b>Block everything by default</b>, then open only what's needed. This is the principle of <b>least privilege</b>. The reverse (allow everything and block what you think is dangerous) always leaves holes: you can't think of everything dangerous, whereas you know perfectly well what you need.</li>
<li><b>Comment and review</b> your rules. A list that grows for years without anyone knowing why a given rule exists soon becomes a sieve.</li></ul>
<h3>In the simulator</h3>
<p>The firewall is configured on a <b>router</b> and filters traffic <b>crossing</b> it. In the router's window, the “Firewall” section contains:</p>
<ul><li>a checkbox to enable it;</li>
<li>the <b>Default</b> policy: Allow or Block;</li>
<li>the rule list, with columns Action, Protocol (any, ICMP, TCP, UDP), Source, Destination and Dest. port. An address is written alone (<code>192.168.1.10</code>) or as a network (<code>192.168.1.0/24</code>). An empty field means “any”;</li>
<li>the “+ Add a rule” button, which adds the new rule at the <b>bottom</b> of the list. To place one higher up, delete the ones that should go below it and recreate them afterwards.</li></ul>
<p>The simulator's firewall is stateful. When it blocks a packet, a line marked ⛔ “Blocked by the firewall” appears in the router's <b>Exchanges</b> tab. It's the first place to look when something doesn't get through.</p>
<div class="warn"><b>Two details that catch people out.</b> A rule that specifies a port never matches a ping, since ICMP has no ports. And if the router also does NAT, filtering happens before translation: in your rules, inside machines keep their private addresses (<code>192.168.1.x</code>).</div>
<div class="tryit"><b>🎯 Exercise</b><p>Back to the previous chapter's house (NAT already on). On the box, enable the firewall, set the default policy to “Block” and add a single rule: Allow, TCP, source <code>192.168.1.0/24</code>, port 80. The site must open from the PC, but pinging the server must fail: find the ⛔ line in the box's Exchanges. As a bonus, block the web for the laptop only, keeping rule order in mind.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div data-quiz></div>`, quiz: quizRules.en },
    {
      id: 'dmz', title: 'The DMZ: isolating what is exposed', html: () => `
<p>A company often has servers that must be reachable from the Internet: its website, its mail server, sometimes a file server for its customers. It also has its staff network, with accounting, customer files, workstations. Question: where do the public servers go?</p>
<p>Putting them in the staff network would be a very bad idea. These servers accept connections from <b>anyone</b>: they're the most exposed machines, the ones an attacker will try first. If one gets hacked, the attacker lands right in the middle of the workstations, with no barrier left.</p>
<h3>A buffer zone</h3>
<p>The classic solution is called a <b>DMZ</b>, for “demilitarised zone” (the term comes from military vocabulary: a neutral strip of land between two territories). It's a separate network, cut off from both the Internet and the internal network by the firewall.</p>
${diagDmz({ lan: 'Internal network', fw: 'Firewall', mail: 'Mail', f1: 'Internet → DMZ: 80, 443, 25', f2: 'Internet → internal: nothing', f3: 'DMZ → internal', f4: 'internal → DMZ' })}
<p>Here the firewall has three interfaces (a “three-legged” firewall): one to the Internet, one to the DMZ (<code>192.168.2.0/24</code>), one to the internal network (<code>192.168.1.0/24</code>). So it sees every exchange between the three zones, and we write rules for each direction:</p>
<table class="cmp"><tr><th>From → to</th><th>Policy</th><th>Why</th></tr>
<tr><td>Internet → DMZ</td><td class="ok">only the public services (web 80/443 to the web server, mail 25 to the mail server)</td><td>that's what the DMZ is for</td></tr>
<tr><td>Internet → internal</td><td class="ko">nothing</td><td>no incoming connections to workstations</td></tr>
<tr><td>Internal → Internet</td><td class="ok">what staff need (web, DNS…)</td><td>replies come back thanks to states</td></tr>
<tr><td>Internal → DMZ</td><td class="ok">limited: administration from certain workstations</td><td>someone has to update the site</td></tr>
<tr><td>DMZ → internal</td><td class="ko">nothing, or the bare minimum</td><td>this is <b>the</b> protective rule: a hacked server can't bounce inwards</td></tr></table>
<p>The last line is the most important, and the one most often forgotten. The day the website gets hacked (it happens, even to the best), the attacker controls a machine in the DMZ. If they try to connect to internal workstations, the firewall stops them: the damage stays confined to the DMZ.</p>
<p>How does the public reach the web server, which has a private address? Thanks to the previous chapter: a port forward, or a static translation, maps the company's public address (ports 80 and 443) to the server <code>192.168.2.10</code>.</p>
<h3>Variants</h3>
<p>Large organisations often use <b>two firewalls</b>: one between the Internet and the DMZ, another between the DMZ and the internal network, sometimes from two different vendors, so a flaw in one isn't enough to get past both. The underlying idea is the same: the DMZ is squeezed between two barriers.</p>
<div class="warn"><b>A box's “DMZ” isn't one.</b> Many home boxes have an option called “DMZ” that actually sends <b>all</b> unrequested incoming traffic to a device of your choice. That device is then exposed on every port, with no protection from the box. It's the opposite of a real DMZ: only use it if you know exactly what you're doing.</div>
<p class="small">Free challenge in the simulator: a router can have several interfaces. Connect one to three switches (an “Internet”, a DMZ with a web server, an internal network with a PC), then write rules so the internal PC can open the DMZ's site while the DMZ server cannot ping the PC.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>The DMZ is a separate network holding the servers reachable from the Internet.</li>
<li>The firewall filters each direction between the Internet, the DMZ and the internal network.</li>
<li>The essential rule: the DMZ cannot open connections to the internal network.</li></ul></div><div class="tryit"><b>🛠️ Your turn: your first DMZ</b><p>The three-legged diagram, for real: everything is cabled and addressed, only the security policy is missing. Think "flow by flow" with the matrix above, write as few rules as possible, then check that what should pass does… and that everything else is blocked.</p><button class="primary" data-ex="2">Load the exercise</button></div>
` },
    {
      id: 'beyond', title: 'A firewall is not enough', html: () => `
<p>A firewall is essential, but go back over the first lesson's list of threats. Phishing? It arrives in an e-mail that looks perfectly legitimate to the firewall. Ransomware downloaded by an employee? It's already inside. A weak password on the admin interface? The firewall lets the connection through, since it's allowed. No protection covers everything. That's why we stack several barriers, so a flaw in one isn't enough: this is <b>defence in depth</b>.</p>
${diagLayers({ layers: ['People: training, alertness to phishing', 'Border firewall', 'Segmentation: DMZ, VLANs, separate networks', 'Machines: updates, host firewall, antivirus', 'Access: strong passwords, two-factor authentication', 'Data: encryption, backups'], core: 'What we protect' })}
<h3>Encrypt</h3>
<p>Encryption makes data unreadable to anyone without the key. On the network, it's the direct answer to the man in the middle. <b>HTTPS</b> encrypts the exchanges between your browser and a site, and checks, using a certificate, that you're talking to the real site. A <b>VPN</b> creates an encrypted tunnel between your device and another network: an employee on the move can work as if they were in the office, even from public Wi‑Fi. Finally, we also encrypt <b>stored</b> data (a laptop's disk), so that stolen hardware doesn't become stolen data.</p>
<p class="small">The simulator has no HTTPS: in its Exchanges you read page contents in plain text. Bear in mind that's exactly what a spy would see on an unencrypted network.</p>
<h3>Update</h3>
<p>Most successful attacks don't use some brilliant unknown flaw. They exploit <b>known</b> flaws, for which a fix already exists but hasn't been installed. The WannaCry worm in 2017 is the perfect example. Updating systems and browsers, but also boxes, printers and cameras, is one of the most effective measures there is, and one of the cheapest.</p>
<h3>Strong passwords</h3>
<p>A short or common password (<code>123456</code>, <code>qwerty</code>, the dog's name) is guessed in seconds by a program trying millions of combinations. The basics: long passwords (a phrase of several words is stronger and easier to remember than one complicated word), a <b>different</b> password for each service (otherwise one site's leak opens all the others), a password manager to remember them, and <b>two-factor authentication</b> wherever possible. And always change a device's factory password: that's how the Mirai botnet recruited its cameras.</p>
<h3>Segment</h3>
<p>Splitting the network into zones, as with the DMZ, limits what an attacker can reach once they've got a foothold somewhere. You don't put security cameras, guest Wi‑Fi and accounting servers on the same network. VLANs (chapter 16) let you make that separation without multiplying switches. Between the zones, a firewall decides what passes.</p>
<h3>And the rest</h3>
<p>Regular <b>backups</b>, with one copy offline, are the only real answer to ransomware. <b>Least privilege</b> applies to people too: everyone gets access only to what they need. Finally, well-kept <b>logs</b> help you understand what happened after an incident.</p>
<div class="reallife"><b>🏡 At home</b><br>Your box does NAT and has a firewall, your computer has its own: that's already defence in depth. The weak links are elsewhere: the Wi‑Fi password, the box's admin password left at its factory value, and the updates you keep putting off until tomorrow.</div>
<div class="keypoint"><b>Chapter summary</b><ul>
<li>We protect confidentiality, integrity and availability, against malware, phishing, denial of service and man in the middle; port scanning is used for scouting.</li>
<li>A firewall filters the traffic crossing it by protocol, addresses and ports. Network (at the border) or host (on each machine).</li>
<li>Stateless, stateful (the standard), application.</li>
<li>Rules read top to bottom, first match wins, default policy “block”, specific rules at the top.</li>
<li>The DMZ isolates public servers from the internal network.</li>
<li>Defence in depth: encryption, updates, passwords, segmentation, backups.</li></ul></div>
<div data-quiz></div>`, quiz: quizFinal.en },
  ],
};

export default {
  id: 'firewall', icon: '🧱', part: 2,
  title: { fr: 'Sécurité : le pare-feu', en: 'Security: the firewall' },
  summary: { fr: 'Les menaces courantes, le rôle et les types de pare-feu, l\'écriture des règles, la DMZ, et pourquoi un pare-feu ne suffit pas.', en: 'Common threats, what firewalls do and their types, writing rules, the DMZ, and why a firewall is not enough.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : monter une DMZ', en: 'Exercise: building a DMZ' },
      text: { fr: 'Le Pare-feu a trois pattes : le réseau interne (192.168.1.0/24), la DMZ avec le serveur web (172.16.0.0/24) et « Internet » (203.0.113.0/24, ici un simple PC, sans NAT pour simplifier). Active son pare-feu avec « bloquer » par défaut, puis écris les règles pour que : Internet puisse ouvrir le site de la DMZ, le PC interne aussi, mais qu\'Internet ne puisse rien joindre dans le réseau interne (essaie un ping).', en: 'The Firewall has three legs: the internal network (192.168.1.0/24), the DMZ with the web server (172.16.0.0/24) and "the Internet" (203.0.113.0/24, here just a PC, no NAT to keep it simple). Turn its firewall on with "block" as default, then write the rules so that: the Internet can open the DMZ site, so can the internal PC, but the Internet cannot reach anything in the internal network (try a ping).' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const fw = topo.addNode('router', 520, 300); fw.name = en ? 'Firewall' : 'Pare-feu';
        const swL = topo.addNode('switch', 300, 300); swL.name = 'Switch-LAN';
        const swD = topo.addNode('switch', 520, 500); swD.name = 'Switch-DMZ';
        const lan = topo.addNode('pc', 100, 300); lan.name = en ? 'Internal-PC' : 'PC-Interne'; lan.ifaces[0].ip = '192.168.1.10'; lan.gateway = '192.168.1.1';
        const web = topo.addNode('server', 520, 660); web.name = en ? 'Web-Server' : 'Serveur-Web'; web.ifaces[0].ip = '172.16.0.10'; web.gateway = '172.16.0.1'; web.services.http.enabled = true;
        const out = topo.addNode('pc', 820, 300); out.name = 'PC-Internet'; out.ifaces[0].ip = '203.0.113.50'; out.gateway = '203.0.113.1';
        topo.connect(lan, swL); topo.connect(swL, fw); topo.connect(fw, swD); topo.connect(swD, web); topo.connect(fw, out);
        fw.ifaces[0].ip = '192.168.1.1'; fw.ifaces[1].ip = '172.16.0.1'; fw.ifaces[2].ip = '203.0.113.1';
      },
    },
    1: {
      title: { fr: 'Exercice : seulement le web', en: 'Exercise: web only' },
      text: { fr: 'Sur la Box, coche « Pare-feu », mets la politique par défaut sur « Bloquer » et ajoute une règle : Autoriser, TCP, source 192.168.1.0/24, port 80. En Simulation : le site doit s\'ouvrir depuis PC-Maison, mais « ping 198.51.100.10 » doit échouer (cherche la ligne ⛔ dans les Échanges de la Box). Bonus : interdis le web au Portable seulement.', en: 'On the Box, tick “Firewall”, set the default policy to “Block” and add a rule: Allow, TCP, source 192.168.1.0/24, port 80. In Simulation: the site must open from Home-PC, but “ping 198.51.100.10” must fail (look for the ⛔ line in the Box\'s Exchanges). Bonus: block the web for the Laptop only.' },
      build: (topo, t) => homeInternet(topo, t, { nat: true }),
    },
  },
};
