// Chapitre 9 — Le web de bout en bout : ce qui se passe quand on tape une adresse
import { svg, txt, box, C } from './kit.js';
import { buildExample } from '../example.js';

const diagTimeline = L => {
  const steps = [['DNS', C.purple, L.s1], ['ARP', C.yellow, L.s2], ['TCP', C.green, L.s3], ['HTTP', '#059669', L.s4], ['HTTP', '#059669', L.s5], ['TCP', C.green, L.s6]];
  return svg(680, 330, `<line x1="80" y1="30" x2="80" y2="310" stroke="#cbd5e1" stroke-width="3"/>
  ${steps.map(([p, col, s], i) => { const y = 40 + i * 50; return `<circle cx="80" cy="${y}" r="16" fill="${col}"/>${txt(80, y + 4, i + 1, { weight: 800, fill: '#fff' })}
    ${box(110, y - 18, 64, 24, col, null, 5)}${txt(142, y - 1, p, { weight: 700, size: 11, fill: '#fff' })}${txt(186, y + 1, s, { anchor: 'start', size: 12.5 })}`; }).join('')}`);
};

const diagHttp = L => svg(680, 230, `
  ${box(20, 20, 300, 190, '#0b1220', null, 10)}${txt(36, 44, L.req, { anchor: 'start', weight: 700, fill: '#7dd3fc', size: 12 })}
  ${txt(36, 74, 'GET / HTTP/1.1', { anchor: 'start', mono: true, size: 12, fill: '#fff' })}${txt(36, 94, 'Host: www.ecole.fr', { anchor: 'start', mono: true, size: 12, fill: '#d1e3ff' })}
  ${txt(36, 140, L.reqNote1, { anchor: 'start', size: 11, fill: '#94a3b8' })}${txt(36, 158, L.reqNote2, { anchor: 'start', size: 11, fill: '#94a3b8' })}
  ${box(360, 20, 300, 190, '#0b1220', null, 10)}${txt(376, 44, L.res, { anchor: 'start', weight: 700, fill: '#86efac', size: 12 })}
  ${txt(376, 74, 'HTTP/1.1 200 OK', { anchor: 'start', mono: true, size: 12, fill: '#fff' })}${txt(376, 94, 'Content-Type: text/html', { anchor: 'start', mono: true, size: 12, fill: '#d1e3ff' })}
  ${txt(376, 124, '<h1>École — intranet</h1>…', { anchor: 'start', mono: true, size: 11.5, fill: '#fbbf24' })}
  ${txt(376, 162, L.codes1, { anchor: 'start', size: 11, fill: '#94a3b8' })}${txt(376, 180, L.codes2, { anchor: 'start', size: 11, fill: '#94a3b8' })}
`);

const LESSONS = {
  fr: [
    {
      id: 'journey', title: 'Le voyage d\'une page web', html: () => `
<p>Tu tapes <code>www.ecole.fr</code> et une page s'affiche. Derrière ce geste anodin, tout ce que tu as appris travaille ensemble, dans cet ordre :</p>
${diagTimeline({ s1: 'Traduire le nom en IP (« quelle est l\'IP de www.ecole.fr ? »)', s2: 'Trouver la MAC du prochain appareil (le serveur, ou la passerelle)', s3: 'Ouvrir la connexion : SYN, SYN-ACK, ACK', s4: 'Demander la page : « GET / »', s5: 'Recevoir la page : « 200 OK » + le HTML', s6: 'Fermer la connexion : FIN' })}
<p>Dans la réalité, tout ça prend en général moins d'un dixième de seconde. Dans le simulateur, le temps est ralenti exprès pour que tu puisses voir passer chaque étape.</p>
<div class="keypoint"><b>Et si le serveur est dans un autre réseau ?</b> Rien ne change pour la page, mais à l'étape 2 Alice cherche la MAC de sa <b>passerelle</b>, puis chaque routeur refait un ARP de son côté et décrémente le TTL. Tout le chapitre 1 à 5 en action !</div>` },
    {
      id: 'http', title: 'HTTP : demander et recevoir', html: () => `
<p><b>HTTP</b> est la langue des navigateurs et des serveurs web. C'est un dialogue très simple : une <b>requête</b>, une <b>réponse</b>.</p>
${diagHttp({ req: 'Requête (navigateur → serveur)', reqNote1: 'GET = « donne-moi »', reqNote2: '/ = la page d\'accueil', res: 'Réponse (serveur → navigateur)', codes1: '200 = tout va bien', codes2: '404 = page introuvable' })}
<p>Tu as sûrement déjà croisé une page « Erreur 404 ». Maintenant tu sais ce qu'elle veut dire : le serveur a bien reçu ta demande et t'a répondu, simplement la page demandée n'existe pas (ou plus).</p>
<div class="reallife"><b>🔒 Et le petit cadenas ?</b><br>Dans ton navigateur, les adresses commencent presque toutes par <code>https</code>. C'est exactement le même dialogue, mais <b>chiffré</b> : personne entre toi et le serveur ne peut lire ni modifier ce qui passe. Le simulateur reste en HTTP simple pour que tu puisses tout lire.</div>
<div class="keypoint"><b>À retenir</b><ul><li>HTTP est au sommet, couche 7 « application » : c'est ce que voit l'utilisateur.</li>
<li>Il s'appuie sur TCP (port 80), qui s'appuie sur IP, qui s'appuie sur Ethernet.</li></ul></div>
<div class="tryit"><b>🎯 Exercice</b><p>Charge le réseau d'exemple et suis toutes les étapes du voyage d'une page dans le journal des échanges.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'journey', title: 'The journey of a web page', html: () => `
<p>You type <code>www.school.edu</code> and a page appears. Behind that simple gesture, everything you have learned works together, in this order:</p>
${diagTimeline({ s1: 'Translate the name into an IP (“what is the IP of www.school.edu?”)', s2: 'Find the MAC of the next device (the server, or the gateway)', s3: 'Open the connection: SYN, SYN-ACK, ACK', s4: 'Ask for the page: “GET /”', s5: 'Receive the page: “200 OK” + the HTML', s6: 'Close the connection: FIN' })}
<p>In real life, all of this usually takes less than a tenth of a second. In the simulator, time is slowed down on purpose so you can watch each step go by.</p>
<div class="keypoint"><b>And if the server is on another network?</b> Nothing changes for the page, but at step 2 Alice looks for her <b>gateway's</b> MAC, then each router does its own ARP and decrements the TTL. Chapters 1 to 5 all in action!</div>` },
    {
      id: 'http', title: 'HTTP: asking and receiving', html: () => `
<p><b>HTTP</b> is the language of browsers and web servers. It is a very simple dialogue: a <b>request</b>, a <b>response</b>.</p>
${diagHttp({ req: 'Request (browser → server)', reqNote1: 'GET = “give me”', reqNote2: '/ = the home page', res: 'Response (server → browser)', codes1: '200 = all good', codes2: '404 = page not found' })}
<p>You've surely met an “Error 404” page. Now you know what it means: the server did receive your request and answered, but the page you asked for doesn't exist (or no longer does).</p>
<div class="reallife"><b>🔒 What about the padlock?</b><br>In your browser, almost every address starts with <code>https</code>. It is exactly the same dialogue, but <b>encrypted</b>: nobody between you and the server can read or change what goes through. The simulator sticks to plain HTTP so you can read everything.</div>
<div class="keypoint"><b>Key points</b><ul><li>HTTP is at the top, layer 7 “application”: it is what the user sees.</li>
<li>It relies on TCP (port 80), which relies on IP, which relies on Ethernet.</li></ul></div>
<div class="tryit"><b>🎯 Exercise</b><p>Load the example network and follow every step of a page's journey in the exchanges log.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'web', icon: '🌐',
  title: { fr: 'Le web de bout en bout', en: 'The web, end to end' },
  summary: { fr: 'Tout ce qui se passe entre le moment où tu tapes une adresse et celui où la page s\'affiche.', en: 'Everything that happens between typing an address and seeing the page.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : le voyage complet', en: 'Exercise: the full journey' },
      text: { fr: 'Passe en Simulation. Ouvre la fenêtre d\'Alice, onglet Navigateur, et va sur http://www.ecole.fr. Puis ouvre l\'onglet Échanges et retrouve dans l\'ordre : DNS, ARP, SYN / SYN-ACK / ACK, GET, 200 OK, FIN. Clique sur une ligne pour voir le détail du paquet.', en: 'Go to Simulation. Open Alice\'s window, Browser tab, and go to http://www.school.edu. Then open the Exchanges tab and find, in order: DNS, ARP, SYN / SYN-ACK / ACK, GET, 200 OK, FIN. Click a line to see the packet details.' },
      build: topo => buildExample(topo),
    },
  },
};
