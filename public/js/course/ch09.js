// Chapitre 9 — Le web de bout en bout : ce qui se passe quand on tape une adresse
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { buildExample } from '../example.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Une URL découpée en morceaux colorés, avec le nom de chaque morceau en dessous
const diagUrl = (parts, foot) => {
  const cw = 8, pad = 12, gap = 4;
  const widths = parts.map(([s]) => s.length * cw + pad);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = (680 - total) / 2;
  const body = parts.map(([s, col, label], i) => {
    const w = widths[i], cx = x + w / 2, ly = i % 2 ? 122 : 100;
    const out = `${box(x, 34, w, 36, col + '22', col, 6)}${txt(cx, 57, esc(s), { mono: true, size: 13, weight: 700, fill: col })}
      <line x1="${cx}" y1="72" x2="${cx}" y2="${ly - 12}" stroke="${col}" stroke-width="1.5"/>${txt(cx, ly, label, { size: 11.5, weight: 700, fill: col })}`;
    x += w + gap;
    return out;
  }).join('');
  return svg(680, 170, `${body}${txt(340, 158, foot, { size: 11.5, fill: C.slate, italic: true })}`);
};

const diagTimeline = L => {
  const steps = [['URL', C.slate, L.s0], ['DNS', C.purple, L.s1], ['ARP', '#ca8a04', L.s2], ['TCP', C.green, L.s3], ['HTTP', '#059669', L.s4], ['HTTP', '#059669', L.s5], ['HTTP', C.blue, L.s6], ['TCP', C.green, L.s7]];
  return svg(680, 30 + steps.length * 44, `<line x1="60" y1="30" x2="60" y2="${steps.length * 44}" stroke="#cbd5e1" stroke-width="3"/>
  ${steps.map(([p, col, s], i) => { const y = 34 + i * 44; return `<circle cx="60" cy="${y}" r="15" fill="${col}"/>${txt(60, y + 4, i + 1, { weight: 800, fill: '#fff' })}
    ${box(88, y - 12, 60, 24, col, null, 5)}${txt(118, y + 4, p, { weight: 700, size: 11, fill: '#fff' })}${txt(162, y + 4, s, { anchor: 'start', size: 12 })}`; }).join('')}`);
};

const diagHops = L => svg(680, 252, `
  ${zone(8, 8, 284, 138, C.blue, '192.168.1.0/24')}${zone(388, 8, 284, 138, C.green, '192.168.2.0/24')}
  ${cable(60, 84, 620, 84)}
  ${dev('pc', 60, 84, 'Alice', '.1.10', 44)}${dev('switch', 200, 84, 'Switch-A', '', 44)}${dev('router', 340, 84, L.router, '.1.1 | .2.1', 46)}${dev('switch', 480, 84, 'Switch-B', '', 44)}${dev('server', 620, 84, L.web, '.2.10', 44)}
  ${box(20, 158, 310, 86, '#eff6ff', '#93c5fd', 10)}${txt(36, 178, L.t1, { anchor: 'start', weight: 700, size: 12, fill: C.blue })}
  ${txt(36, 198, L.mac1, { anchor: 'start', size: 11 })}${txt(36, 216, 'IP : 192.168.1.10 → 192.168.2.10', { anchor: 'start', size: 11, mono: true })}${txt(36, 234, 'TTL = 64', { anchor: 'start', size: 11, mono: true, fill: C.red })}
  ${box(350, 158, 310, 86, '#f0fdf4', '#86efac', 10)}${txt(366, 178, L.t2, { anchor: 'start', weight: 700, size: 12, fill: C.green })}
  ${txt(366, 198, L.mac2, { anchor: 'start', size: 11 })}${txt(366, 216, 'IP : 192.168.1.10 → 192.168.2.10', { anchor: 'start', size: 11, mono: true })}${txt(366, 234, 'TTL = 63', { anchor: 'start', size: 11, mono: true, fill: C.red })}
`);

const diagHttp = L => {
  const line = (x, y, s, fill) => txt(x, y, esc(s), { anchor: 'start', mono: true, size: 11.5, fill });
  return svg(680, 248, `
  ${box(20, 16, 310, 220, '#0b1220', null, 10)}${txt(36, 40, L.req, { anchor: 'start', weight: 700, fill: '#7dd3fc', size: 12 })}
  ${line(36, 68, 'GET ' + L.path + ' HTTP/1.1', '#fff')}
  ${line(36, 92, 'Host: ' + L.host, '#d1e3ff')}${line(36, 110, 'User-Agent: Mozilla/5.0 (...)', '#d1e3ff')}
  ${line(36, 128, 'Accept: text/html', '#d1e3ff')}${line(36, 146, 'Accept-Language: ' + L.lang, '#d1e3ff')}
  ${txt(36, 176, L.blank, { anchor: 'start', size: 11, fill: '#94a3b8', italic: true })}${txt(36, 200, L.noBody, { anchor: 'start', size: 11, fill: '#94a3b8', italic: true })}
  ${box(350, 16, 310, 220, '#0b1220', null, 10)}${txt(366, 40, L.res, { anchor: 'start', weight: 700, fill: '#86efac', size: 12 })}
  ${line(366, 68, 'HTTP/1.1 200 OK', '#fff')}
  ${line(366, 92, 'Content-Type: text/html; charset=utf-8', '#d1e3ff')}${line(366, 110, 'Content-Length: 1534', '#d1e3ff')}
  ${line(366, 128, 'Date: Mon, 14 Dec 2026 10:00:00 GMT', '#d1e3ff')}${line(366, 146, 'Cache-Control: max-age=600', '#d1e3ff')}
  ${txt(366, 176, L.blank, { anchor: 'start', size: 11, fill: '#94a3b8', italic: true })}${line(366, 200, '<!DOCTYPE html><html>...', '#fbbf24')}
  ${txt(366, 222, L.body, { anchor: 'start', size: 11, fill: '#94a3b8', italic: true })}
`);
};

const diagCodes = L => {
  const fam = [['1xx', C.muted], ['2xx', C.green], ['3xx', C.blue], ['4xx', C.orange], ['5xx', C.red]];
  return svg(680, 140, `${fam.map(([c, col], i) => { const x = 20 + i * 130; return `${box(x, 14, 120, 92, col + '18', col, 10)}
    ${txt(x + 60, 50, c, { size: 24, weight: 800, fill: col, mono: true })}${txt(x + 60, 74, L.n[i], { size: 12, weight: 700, fill: col })}${txt(x + 60, 93, L.s[i], { size: 10.5, fill: C.slate })}`; }).join('')}
  ${txt(340, 130, L.foot, { size: 11.5, fill: C.slate, italic: true })}`);
};

const diagCookie = L => {
  const A = 130, B = 550;
  const msg = (y, dir, s, col) => `${dir > 0 ? arrow(A + 4, y, B - 6, y, col, { dash: false }) : arrow(B - 4, y, A + 6, y, col, { dash: false })}${txt(340, y - 8, esc(s), { size: 11.5, weight: 600, fill: C[col], mono: true })}`;
  return svg(680, 270, `
  ${box(A - 70, 8, 140, 30, '#eff6ff', C.blue, 8)}${txt(A, 28, L.browser, { weight: 700, fill: C.blue })}
  ${box(B - 70, 8, 140, 30, '#f0fdf4', C.green, 8)}${txt(B, 28, L.server, { weight: 700, fill: C.green })}
  <line x1="${A}" y1="40" x2="${A}" y2="258" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/><line x1="${B}" y1="40" x2="${B}" y2="258" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="4 4"/>
  ${msg(80, 1, L.m1, 'blue')}${msg(132, -1, L.m2, 'green')}${msg(190, 1, L.m3, 'blue')}${msg(242, -1, L.m4, 'green')}
`);
};

const diagWaterfall = L => {
  const rows = [['GET /', 0, 110, C.blue, 'HTML'], ['GET /style.css', 125, 60, C.purple, 'CSS'], ['GET /logo.png', 128, 80, C.orange, 'PNG'], ['GET /photo.jpg', 132, 170, C.orange, 'JPG'], ['GET /app.js', 140, 70, C.yellow, 'JS']];
  return svg(680, 230, `
  ${rows.map(([r, s, w, col, k], i) => { const y = 24 + i * 32; return `${txt(20, y + 15, r, { anchor: 'start', mono: true, size: 11.5, fill: C.slate })}
    ${box(170 + s, y + 2, w, 18, col + '55', col, 4)}${txt(170 + s + w + 8, y + 15, k, { anchor: 'start', size: 10.5, fill: C.muted, weight: 700 })}`; }).join('')}
  ${arrow(170, 192, 640, 192, 'slate', { dash: false, w: 1.5 })}${txt(640, 210, L.time, { anchor: 'end', size: 11, fill: C.muted })}
  ${txt(225, 210, L.note, { size: 11, fill: C.slate, italic: true })}
`);
};

const diagTls = L => svg(680, 256, `
  ${dev('laptop', 70, 80, 'Alice', '', 52)}${dev('server', 610, 80, L.server, '', 52)}
  ${box(116, 58, 448, 44, '#dcfce7', C.green, 22)}${txt(340, 85, L.tunnel, { size: 12, weight: 700, fill: '#166534' })}
  ${txt(340, 30, L.spy, { size: 11.5, fill: C.red, weight: 600 })}${txt(340, 46, '9f 3a c1 7e 02 b8 d4 ...', { size: 11, fill: C.red, mono: true })}
  ${box(170, 142, 340, 104, '#fff', '#94a3b8', 10)}${txt(340, 164, L.cert, { weight: 700, size: 12.5 })}
  ${txt(186, 188, L.c1, { anchor: 'start', size: 11.5, fill: C.slate })}${txt(186, 208, L.c2, { anchor: 'start', size: 11.5, fill: C.slate })}${txt(186, 228, L.c3, { anchor: 'start', size: 11.5, fill: C.slate })}
  ${arrow(560, 112, 470, 140, 'muted', { w: 1.5 })}
`);

const LESSONS = {
  fr: [
    {
      id: 'url', title: 'Lire une adresse web (URL)', html: () => `
<p class="lead">Avant même le premier paquet, ton navigateur doit comprendre ce que tu lui demandes. Et ce que tu tapes dans la barre d'adresse n'est pas un simple « nom de site » : c'est une <b>URL</b>, une phrase très codifiée qui contient plusieurs informations bien rangées.</p>
<p>Prenons une URL un peu chargée, pour voir tous les morceaux d'un coup :</p>
${diagUrl([['https://', C.purple, 'schéma'], ['www.ecole.fr', C.blue, 'hôte'], [':8443', C.orange, 'port'], ['/cours/reseau.html', C.green, 'chemin'], ['?chap=9&lang=fr', C.teal, 'paramètres'], ['#quiz', C.muted, 'fragment']], 'Dans la vie courante, la plupart des URL n\'ont que le schéma, l\'hôte et le chemin.')}
<p>Reprenons chaque morceau, dans l'ordre où le navigateur s'en sert :</p>
<ul>
<li><b>Le schéma</b> (<code>https</code>, suivi de <code>://</code>) dit <b>quel protocole</b> parler. <code>http</code> : le dialogue web en clair. <code>https</code> : le même dialogue, chiffré. On croise aussi <code>ftp</code> ou <code>mailto</code>, mais c'est plus rare.</li>
<li><b>L'hôte</b> (<code>www.ecole.fr</code>) dit <b>à quelle machine</b> s'adresser. C'est un nom, donc le navigateur devra le traduire en adresse IP grâce au DNS (chapitre 6). On peut aussi écrire directement une IP : <code>http://192.168.2.10/</code> marche très bien, c'est juste moins pratique à retenir.</li>
<li><b>Le port</b> (<code>:8443</code>) dit <b>à quel service</b> de cette machine parler (chapitre 8). Il est presque toujours absent, parce que chaque schéma a un port par défaut : <b>80</b> pour <code>http</code>, <b>443</b> pour <code>https</code>. Taper <code>http://www.ecole.fr</code> revient exactement à taper <code>http://www.ecole.fr:80</code>.</li>
<li><b>Le chemin</b> (<code>/cours/reseau.html</code>) dit <b>quelle ressource</b> on veut sur ce serveur, un peu comme un chemin de dossiers. S'il est vide, le navigateur demande <code>/</code>, la racine : c'est la page d'accueil.</li>
<li><b>Les paramètres</b> (<code>?chap=9&amp;lang=fr</code>), qu'on appelle aussi « query string », commencent par <code>?</code> et sont des paires <code>clé=valeur</code> séparées par <code>&amp;</code>. Ils précisent la demande : une recherche, un numéro de page, une langue… Quand tu cherches quelque chose sur un moteur de recherche, regarde l'URL : ta recherche y apparaît après un <code>?q=</code>.</li>
<li><b>Le fragment</b> (<code>#quiz</code>) désigne un endroit <b>à l'intérieur</b> de la page. Particularité : il n'est <b>jamais envoyé au serveur</b>. C'est le navigateur seul qui s'en sert, pour faire défiler la page jusqu'au bon endroit.</li>
</ul>
<h3>Qui sert à quoi dans le réseau ?</h3>
<p>C'est là que l'URL rejoint tout ce que tu as appris. Chaque morceau correspond à une étape précise :</p>
<table class="cmp"><tr><th>Morceau</th><th>Sert à…</th><th>Protocole ou couche concernée</th></tr>
<tr><td>Hôte</td><td>trouver l'adresse IP du serveur</td><td>DNS, puis IP</td></tr>
<tr><td>Port (ou défaut)</td><td>ouvrir la connexion vers le bon service</td><td>TCP</td></tr>
<tr><td>Schéma</td><td>choisir la langue du dialogue, chiffré ou non</td><td>HTTP ou HTTPS</td></tr>
<tr><td>Chemin + paramètres</td><td>dire au serveur ce qu'on veut</td><td>dans la requête HTTP</td></tr>
<tr><td>Fragment</td><td>se positionner dans la page</td><td>aucun : reste dans le navigateur</td></tr></table>
<div class="warn"><b>Piège classique</b> : croire que <code>www</code> est obligatoire ou magique. Ce n'est qu'une partie du nom d'hôte, choisie par le propriétaire du domaine. <code>www.ecole.fr</code> et <code>ecole.fr</code> sont deux noms différents dans le DNS : ils peuvent pointer vers la même IP, ou pas du tout.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>URL = <code>schéma://hôte:port/chemin?paramètres#fragment</code>.</li>
<li>Sans port écrit : 80 en HTTP, 443 en HTTPS.</li>
<li>L'hôte passe par le DNS ; le chemin et les paramètres voyagent dans la requête HTTP ; le fragment ne quitte jamais le navigateur.</li></ul></div>
<p class="small">Dans le simulateur, le navigateur d'un appareil comprend les URL en <code>http://</code> avec un nom ou une IP et un chemin. Il n'y a pas de HTTPS ni de port personnalisé.</p>` },
    {
      id: 'journey', title: 'Le voyage complet d\'une page web', html: () => `
<p>Tu tapes <code>http://www.ecole.fr</code>, tu appuies sur Entrée, et une page s'affiche. Derrière ce geste anodin, tout ce que tu as appris dans les chapitres précédents travaille ensemble. Déroulons le film image par image, du point de vue d'Alice (<code>192.168.1.10/24</code>, passerelle <code>192.168.1.1</code>, DNS <code>192.168.1.2</code>).</p>
${diagTimeline({ s0: 'Le navigateur découpe l\'URL : schéma http, hôte www.ecole.fr, port 80, chemin /', s1: 'Résolution du nom : « quelle est l\'IP de www.ecole.fr ? » → 192.168.2.10', s2: 'Trouver la MAC du prochain appareil : le serveur, ou la passerelle', s3: 'Ouvrir la connexion vers le port 80 : SYN, SYN-ACK, ACK', s4: 'Envoyer la requête : « GET / HTTP/1.1 »', s5: 'Recevoir la réponse : « 200 OK » + le code HTML de la page', s6: 'Afficher, et demander les fichiers annexes (CSS, images…)', s7: 'Fermer la connexion : un FIN de chaque côté, puis un dernier ACK' })}
<h3>Étape par étape</h3>
<ol class="steps">
<li><b>Lire l'URL.</b> Le navigateur en déduit tout ce qu'il doit faire : parler HTTP, au port 80 (pas de port écrit), à la machine nommée <code>www.ecole.fr</code>, pour obtenir <code>/</code>.</li>
<li><b>DNS.</b> Un nom ne sert à rien pour envoyer un paquet : il faut une IP. Alice regarde d'abord son cache ; si elle n'a pas la réponse, elle envoie une requête DNS (en UDP, port 53) à son serveur DNS, <code>192.168.1.2</code>. Réponse : <code>192.168.2.10</code>. Remarque : pour envoyer cette requête DNS, Alice a besoin de la MAC du serveur DNS… donc il y a peut-être déjà un petit ARP <b>avant</b> le DNS, si elle ne la connaît pas encore.</li>
<li><b>Même réseau ou pas ? Puis ARP.</b> Alice applique son masque : <code>192.168.2.10</code> n'est pas dans <code>192.168.1.0/24</code>. Le serveur est donc <b>ailleurs</b>, il faut passer par la passerelle. Elle demande en ARP « qui a <code>192.168.1.1</code> ? » et le routeur répond avec sa MAC. Si le serveur avait été dans sa rue, elle aurait directement cherché la MAC du serveur.</li>
<li><b>TCP.</b> HTTP a besoin d'une connexion fiable : Alice ouvre une connexion TCP vers <code>192.168.2.10</code>, port 80, avec la poignée de main en trois temps vue au chapitre 8. Son port source est un port éphémère tiré au hasard.</li>
<li><b>La requête HTTP.</b> Dans cette connexion, le navigateur envoie un petit texte : <code>GET / HTTP/1.1</code>, suivi d'en-têtes comme <code>Host: www.ecole.fr</code>. On la détaille dans la leçon suivante.</li>
<li><b>La réponse.</b> Le serveur web renvoie <code>HTTP/1.1 200 OK</code>, quelques en-têtes, puis le contenu : le code HTML de la page.</li>
<li><b>Affichage.</b> Le navigateur lit le HTML et le dessine. S'il y trouve des images, une feuille de style, des scripts, il les demande à leur tour : une page, c'est en réalité plusieurs requêtes.</li>
<li><b>Fermeture.</b> Quand tout est reçu, la connexion TCP est fermée proprement par un échange de FIN. Le simulateur ferme tout de suite ; un vrai navigateur garde souvent la connexion ouverte quelques instants, pour la réutiliser.</li>
</ol>
<h3>Et quand le serveur est dans un autre réseau ?</h3>
<p>C'est justement notre cas : Alice est dans <code>192.168.1.0/24</code>, le serveur dans <code>192.168.2.0/24</code>. Pour la page, rien ne change. Mais pour le paquet, le trajet se fait en deux tronçons, et quelque chose de très important se passe au milieu :</p>
${diagHops({ router: 'Routeur', web: 'Serveur-Web', t1: 'Tronçon 1 : Alice → Routeur', t2: 'Tronçon 2 : Routeur → Serveur-Web', mac1: 'MAC : Alice → Routeur (eth0)', mac2: 'MAC : Routeur (eth1) → Serveur-Web' })}
<ul>
<li>Sur le tronçon 1, la trame est adressée à la <b>MAC du routeur</b>, mais le paquet IP à l'intérieur porte déjà l'<b>IP du serveur</b> comme destination.</li>
<li>Le routeur reçoit la trame, la déballe, lit l'IP de destination, consulte sa table de routage (le réseau <code>192.168.2.0/24</code> est directement connecté sur eth1) et <b>décrémente le TTL</b> : 64 devient 63.</li>
<li>Il fait à son tour un ARP sur le réseau 2 (« qui a <code>192.168.2.10</code> ? »), puis fabrique une <b>nouvelle trame</b> : MAC source = la sienne côté eth1, MAC destination = celle du serveur. Le paquet IP, lui, garde les mêmes adresses.</li>
<li>La réponse du serveur fait le chemin inverse, avec son propre TTL, en passant par <i>sa</i> passerelle <code>192.168.2.1</code>.</li>
</ul>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les adresses <b>IP</b> source et destination restent les mêmes de bout en bout.</li>
<li>Les adresses <b>MAC</b> changent à chaque routeur traversé : elles ne valent que pour le tronçon local.</li>
<li>Chaque routeur retire 1 au TTL. S'il tombe à 0, le paquet est jeté et un message ICMP « TTL dépassé » repart vers l'expéditeur (chapitre 4 ; dans le terminal, le ping affiche alors <code>TTL expired in transit.</code>).</li></ul></div>
<p>Dans la réalité, tout ce film dure en général bien moins d'une seconde. Dans le simulateur, le temps est ralenti exprès pour que tu voies passer chaque étape.</p>
<div class="tryit"><b>🎯 Exercice</b><p>Charge le réseau d'exemple, ouvre le navigateur d'Alice et va sur <code>http://www.ecole.fr</code>. Ensuite, dans l'onglet Échanges, retrouve chaque étape dans l'ordre : DNS, ARP, poignée de main TCP, GET, 200 OK, FIN. Clique sur une ligne pour voir le détail du paquet.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'http', title: 'HTTP : requêtes, méthodes et en-têtes', html: () => `
<p><b>HTTP</b> (HyperText Transfer Protocol) est la langue des navigateurs et des serveurs web. Sa grande force, c'est sa simplicité : c'est un dialogue en <b>texte lisible</b>, où le client pose une question (la <b>requête</b>) et le serveur y répond (la <b>réponse</b>). Toujours dans ce sens : c'est le client qui parle en premier, le serveur ne fait que répondre.</p>
${diagHttp({ req: 'Requête (navigateur → serveur)', res: 'Réponse (serveur → navigateur)', lang: 'fr', path: '/cours/index.html', host: 'www.ecole.fr', blank: '↵ ligne vide = fin des en-têtes', noBody: '(pas de corps pour un GET)', body: 'le corps : la page elle-même' })}
<h3>La requête, ligne par ligne</h3>
<p>La <b>première ligne</b> est la plus importante. Elle contient trois choses : la <b>méthode</b> (<code>GET</code>), le <b>chemin</b> demandé (<code>/cours/index.html</code>) et la <b>version</b> du protocole (<code>HTTP/1.1</code>). Viennent ensuite les <b>en-têtes</b>, une par ligne, sous la forme <code>Nom: valeur</code>. Une <b>ligne vide</b> marque la fin des en-têtes. Après, il peut y avoir un <b>corps</b> (des données envoyées), mais pas pour un simple GET.</p>
<h3>Les méthodes : ce qu'on veut faire</h3>
<p>La méthode, c'est le verbe de la phrase. Les plus courantes :</p>
<table class="cmp"><tr><th>Méthode</th><th>Signification</th><th>Exemple</th></tr>
<tr><td><code>GET</code></td><td>« Donne-moi cette ressource. » Ne doit rien modifier sur le serveur (on dit que c'est une méthode « sûre »).</td><td>afficher une page, une image</td></tr>
<tr><td><code>POST</code></td><td>« Voici des données, traite-les. » Les données sont dans le corps.</td><td>envoyer un formulaire, se connecter</td></tr>
<tr><td><code>PUT</code></td><td>« Range ceci à cet endroit » (créer ou remplacer).</td><td>téléverser un fichier via une API</td></tr>
<tr><td><code>DELETE</code></td><td>« Supprime cette ressource. »</td><td>effacer un message via une API</td></tr>
<tr><td><code>HEAD</code></td><td>Comme GET, mais seulement les en-têtes, sans le corps.</td><td>vérifier qu'une page existe</td></tr></table>
<p>Dans la navigation de tous les jours, 99 % de ce que fait ton navigateur, ce sont des <b>GET</b>, et des <b>POST</b> quand tu valides un formulaire. PUT et DELETE servent surtout aux applications qui dialoguent avec des serveurs (les « API »).</p>
<div class="warn"><b>GET ou POST pour un mot de passe ?</b> Avec GET, les paramètres sont dans l'URL (<code>?user=alice&amp;mdp=…</code>) : ils s'affichent dans la barre d'adresse, restent dans l'historique et dans les journaux du serveur. Avec POST, ils sont dans le corps de la requête. C'est pour ça qu'un formulaire de connexion utilise POST. Attention quand même : POST ne <b>chiffre</b> rien. Sans HTTPS, le mot de passe voyage en clair dans le corps.</div>
<h3>Les en-têtes principaux</h3>
<p>Les en-têtes ajoutent du contexte. Il en existe des dizaines ; voici ceux que tu croiseras le plus :</p>
<table class="cmp"><tr><th>En-tête</th><th>Sens</th><th>Rôle</th></tr>
<tr><td><code>Host</code></td><td>requête</td><td>le nom du site visé. Obligatoire en HTTP/1.1 : un même serveur (une seule IP) peut héberger plusieurs sites, et c'est grâce à <code>Host</code> qu'il sait lequel tu veux.</td></tr>
<tr><td><code>User-Agent</code></td><td>requête</td><td>quel navigateur et quel système font la demande</td></tr>
<tr><td><code>Accept</code>, <code>Accept-Language</code></td><td>requête</td><td>les formats et les langues que le client préfère</td></tr>
<tr><td><code>Cookie</code></td><td>requête</td><td>renvoie au serveur les cookies qu'il a déposés (voir plus loin)</td></tr>
<tr><td><code>Content-Type</code></td><td>les deux</td><td>la nature du corps : <code>text/html</code>, <code>image/png</code>, <code>application/json</code>…</td></tr>
<tr><td><code>Content-Length</code></td><td>les deux</td><td>la taille du corps en octets, pour savoir quand il est fini</td></tr>
<tr><td><code>Set-Cookie</code></td><td>réponse</td><td>demande au navigateur de garder un cookie</td></tr>
<tr><td><code>Location</code></td><td>réponse</td><td>la nouvelle adresse, lors d'une redirection</td></tr>
<tr><td><code>Cache-Control</code></td><td>réponse</td><td>combien de temps le navigateur peut garder une copie sans redemander</td></tr></table>
<p>Tout ce texte voyage dans le segment TCP, lui-même dans un paquet IP, lui-même dans une trame Ethernet. HTTP ne se soucie ni des adresses IP ni des MAC : c'est le travail des couches du dessous.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Dans un navigateur de bureau, appuie sur F12, onglet « Réseau », puis recharge une page. Tu vois défiler toutes les requêtes, et en cliquant sur l'une d'elles, sa méthode, son code de réponse et tous ses en-têtes. C'est exactement ce que tu viens d'apprendre, en vrai.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Requête = méthode + chemin + version, puis en-têtes, ligne vide, corps éventuel.</li>
<li>Réponse = version + code d'état, puis en-têtes, ligne vide, corps (la page).</li>
<li>GET lit, POST envoie des données. <code>Host</code> dit quel site on veut.</li>
<li>HTTP s'appuie sur TCP (jusqu'à HTTP/2), port 80 par défaut.</li></ul></div>
<p class="small">Dans le simulateur, le navigateur envoie un GET avec un en-tête <code>Host</code>, et le serveur web répond avec <code>Content-Type</code> et <code>Content-Length</code>. Tu peux lire ce texte brut dans le détail d'un échange.</p>` },
    {
      id: 'codes', title: 'Les codes d\'état HTTP', html: () => `
<p>Chaque réponse HTTP commence par un <b>code d'état</b> à trois chiffres, suivi d'une petite phrase : <code>200 OK</code>, <code>404 Not Found</code>… Ce code est fait pour être lu par une machine : le navigateur décide quoi faire en fonction de lui. La phrase, elle, est là pour les humains.</p>
<p>Bonne nouvelle : tu n'as pas besoin de connaître des dizaines de codes. Le <b>premier chiffre</b> donne la famille, et la famille suffit presque toujours à comprendre ce qui se passe.</p>
${diagCodes({ n: ['Information', 'Succès', 'Redirection', 'Erreur client', 'Erreur serveur'], s: ['patiente…', 'tout va bien', 'va voir ailleurs', 'demande fautive', 'souci côté serveur'], foot: 'Le premier chiffre suffit à savoir si ça a marché, et qui est en cause.' })}
<h3>Les codes à connaître</h3>
<table class="cmp"><tr><th>Code</th><th>Signification</th><th>Quand le voit-on ?</th></tr>
<tr><td><code>101</code></td><td>Switching Protocols</td><td>le client et le serveur changent de protocole sur la même connexion (rare, cas des « WebSockets »)</td></tr>
<tr><td class="ok"><code>200</code></td><td>OK</td><td>la réponse normale : voici ce que tu as demandé</td></tr>
<tr><td class="ok"><code>201</code></td><td>Created</td><td>la ressource a été créée (après un POST ou un PUT)</td></tr>
<tr><td class="ok"><code>204</code></td><td>No Content</td><td>c'est fait, mais il n'y a rien à renvoyer</td></tr>
<tr><td><code>301</code></td><td>Moved Permanently</td><td>la page a déménagé définitivement ; la nouvelle adresse est dans l'en-tête <code>Location</code></td></tr>
<tr><td><code>302</code></td><td>Found</td><td>redirection temporaire (après une connexion, par exemple)</td></tr>
<tr><td><code>304</code></td><td>Not Modified</td><td>« ta copie en cache est encore bonne » : le navigateur avait demandé si la ressource avait changé, et le contenu n'est pas renvoyé</td></tr>
<tr><td class="ko"><code>400</code></td><td>Bad Request</td><td>la requête est mal formée</td></tr>
<tr><td class="ko"><code>401</code></td><td>Unauthorized</td><td>il faut s'identifier d'abord</td></tr>
<tr><td class="ko"><code>403</code></td><td>Forbidden</td><td>le serveur refuse : tu n'as pas le droit (s'identifier, ou s'identifier autrement, n'y changerait rien)</td></tr>
<tr><td class="ko"><code>404</code></td><td>Not Found</td><td>cette ressource n'existe pas (ou plus) sur ce serveur</td></tr>
<tr><td class="ko"><code>500</code></td><td>Internal Server Error</td><td>le programme du serveur a rencontré une erreur inattendue (souvent un bug)</td></tr>
<tr><td class="ko"><code>502</code></td><td>Bad Gateway</td><td>un serveur intermédiaire (passerelle, proxy) a reçu une réponse invalide du serveur derrière lui (s'il n'en reçoit aucune à temps, c'est un <code>504</code>)</td></tr>
<tr><td class="ko"><code>503</code></td><td>Service Unavailable</td><td>serveur surchargé ou en maintenance</td></tr></table>
<h3>Lire un code comme un technicien</h3>
<p>Le code d'état est un outil de diagnostic précieux, parce qu'il te dit <b>jusqu'où ça a marché</b>. Prends une page « 404 » : pour que tu la voies, il a fallu que le DNS réponde, que le routage fonctionne dans les deux sens, que la connexion TCP s'ouvre, que la requête arrive et que le serveur web réponde. <b>Le réseau va donc très bien</b> ! C'est juste le chemin demandé qui n'existe pas.</p>
<p>À l'inverse, si ton navigateur affiche « impossible de joindre le serveur » ou « délai dépassé », il n'y a <b>aucun code HTTP</b> : la panne est plus bas (DNS, routage, pare-feu, serveur éteint…). C'est une distinction que tu utiliseras sans cesse en dépannage.</p>
<table class="cmp"><tr><th>Ce que tu vois</th><th>Ce que ça veut dire</th></tr>
<tr><td>Un code 4xx ou 5xx</td><td class="ok">le réseau fonctionne jusqu'au serveur ; le problème est dans la demande ou côté serveur (un 502 ou un 504 venant d'un proxy peut toutefois cacher une panne derrière lui)</td></tr>
<tr><td>« Nom introuvable »</td><td class="ko">la résolution DNS a échoué : aucune connexion n'a pu commencer</td></tr>
<tr><td>« Connexion refusée »</td><td class="ko">la machine répond mais aucun service n'écoute sur ce port (TCP RST)</td></tr>
<tr><td>« Délai dépassé »</td><td class="ko">pas de réponse du tout : routage, pare-feu, machine éteinte…</td></tr></table>
<div class="warn"><b>401 ou 403 ?</b> On les confond souvent. 401 : « je ne sais pas qui tu es, identifie-toi ». 403 : « je sais qui tu es (ou peu importe qui tu es), et c'est non ».</div>
<div class="tryit"><b>🧪 À essayer</b><p>Dans le réseau d'exemple, ouvre le navigateur d'Alice et va sur <code>http://www.ecole.fr/</code> : réponse 200. Puis essaie <code>http://www.ecole.fr/secret</code> : le serveur web du simulateur ne connaît que la page d'accueil, il répond donc 404. Regarde dans les Échanges : la poignée de main TCP a bien eu lieu dans les deux cas.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>1xx information, 2xx succès, 3xx redirection, 4xx erreur du client, 5xx erreur du serveur.</li>
<li>Un code d'état, quel qu'il soit, prouve que le chemin réseau fonctionne jusqu'au serveur qui a répondu.</li></ul></div><div class="tryit"><b>🛠️ À toi de jouer : trois issues, trois diagnostics</b><p>Rien de tel pour retenir la différence entre « le serveur répond mais n'a pas la page », « personne n'écoute sur ce port » et « tout va bien » que de les provoquer toi-même. Regarde à chaque fois l'onglet Échanges : on voit qui a répondu, et comment.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
` },
    {
      id: 'state', title: 'Sans état, cookies et page à requêtes multiples', html: () => `
<p>Voici une bizarrerie de HTTP qui surprend tout le monde au début : <b>le serveur n'a aucune mémoire</b>. Chaque requête est traitée comme si c'était la toute première. On dit que HTTP est un protocole <b>sans état</b> (« stateless »).</p>
<p>Pourquoi ce choix ? Parce que c'est beaucoup plus simple et plus robuste. Un serveur qui ne retient rien peut répondre à des millions de clients sans tenir un dossier sur chacun, et si on met plusieurs serveurs côte à côte, n'importe lequel peut traiter n'importe quelle requête.</p>
<p>Mais alors… comment un site peut-il savoir que tu es connecté, ou se souvenir de ton panier ? Si la page « Mon profil » est une requête toute neuve, comment le serveur sait-il que c'est <i>toi</i> ?</p>
<h3>Les cookies</h3>
<p>La solution, c'est le <b>cookie</b> : un petit texte que le serveur demande au navigateur de garder, et que le navigateur renvoie ensuite <b>automatiquement</b> à chaque requête vers ce même site.</p>
${diagCookie({ browser: 'Navigateur', server: 'Serveur', m1: 'POST /login  (identifiant + mot de passe)', m2: '200 OK  +  Set-Cookie: session=a8f3', m3: 'GET /profil  +  Cookie: session=a8f3', m4: '200 OK  « Bonjour Alice ! »' })}
<ol class="steps">
<li>Tu te connectes : le navigateur envoie ton identifiant et ton mot de passe (un POST).</li>
<li>Le serveur vérifie, crée une « session » de son côté, et répond avec un en-tête <code>Set-Cookie: session=a8f3</code>. Ce numéro est un ticket, tiré au hasard et difficile à deviner.</li>
<li>À chaque requête suivante vers ce site, le navigateur ajoute de lui-même <code>Cookie: session=a8f3</code>.</li>
<li>Le serveur lit le ticket, retrouve la session correspondante : « ah, c'est Alice ». La requête n'a pas d'état, mais le cookie transporte l'information qui manquait.</li>
</ol>
<div class="warn"><b>Un cookie de session, c'est une clé</b> : quiconque le vole peut se faire passer pour toi auprès du site, sans connaître ton mot de passe. Encore une raison pour laquelle HTTPS est indispensable : en HTTP, les cookies voyagent en clair.</div>
<p class="small">Les cookies servent aussi à retenir des préférences (langue, thème) et, plus controversé, à suivre ta navigation à des fins publicitaires. C'est pour ça que les sites te demandent ton accord pour certains d'entre eux.</p>
<h3>Une page, c'est plusieurs requêtes</h3>
<p>Autre surprise : quand tu affiches « une » page, ton navigateur fait en réalité souvent des dizaines de requêtes. La première ramène le <b>HTML</b>. En le lisant, le navigateur découvre qu'il lui faut aussi une feuille de style (CSS), des images, des scripts… et il les demande à leur tour.</p>
${diagWaterfall({ time: 'temps →', note: 'D\'abord le HTML, puis tout ce qu\'il réclame' })}
<p>Quelques conséquences intéressantes :</p>
<ul>
<li>Chaque fichier est une requête HTTP à part, avec son propre code d'état. Une image peut être en 404 alors que la page est en 200 : tu vois alors une petite icône d'image cassée.</li>
<li>Pour éviter de refaire une poignée de main TCP par fichier, HTTP/1.1 garde la connexion ouverte et la <b>réutilise</b> pour les requêtes suivantes (connexion « persistante »). Les navigateurs ouvrent aussi quelques connexions en parallèle vers un même serveur pour aller plus vite.</li>
<li>Les fichiers peuvent venir d'<b>autres serveurs</b> : une police de caractères, une vidéo, une publicité… Chacun demande alors sa propre résolution DNS et sa propre connexion.</li>
<li>Grâce à l'en-tête <code>Cache-Control</code> et au code <code>304</code>, le navigateur évite de retélécharger ce qu'il a déjà : c'est pour ça qu'un site se charge plus vite la deuxième fois.</li>
</ul>
<p class="small">Les versions récentes, HTTP/2 et HTTP/3, font passer toutes ces requêtes en même temps dans une seule connexion. Elles n'envoient plus du texte lisible mais un format binaire compressé, et HTTP/3 ne roule même plus sur TCP : il utilise QUIC, qui passe par UDP. Le principe requête/réponse, les méthodes, les en-têtes et les codes restent les mêmes.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>HTTP est sans état : chaque requête est indépendante.</li>
<li>Le cookie (<code>Set-Cookie</code> puis <code>Cookie</code>) permet au serveur de reconnaître un client d'une requête à l'autre.</li>
<li>Une page = un HTML + toutes les ressources qu'il réclame, chacune avec sa requête.</li></ul></div>
<p class="small">Le simulateur ne gère ni cookies ni ressources annexes : sa page est un seul fichier HTML. Ces notions restent théoriques ici.</p>` },
    {
      id: 'https', title: 'HTTPS et le cadenas, puis le bilan', html: () => `
<p>Tout ce qu'on a vu jusqu'ici voyage <b>en clair</b> : le chemin demandé, les cookies, les formulaires, la page. N'importe qui placé sur le trajet (sur le même Wi‑Fi public, chez un fournisseur, sur un routeur) peut lire ces textes, et même les modifier en passant. Pour un site d'information, c'est gênant. Pour une banque, c'est inacceptable.</p>
<p><b>HTTPS</b>, c'est HTTP transporté dans un tunnel chiffré fourni par un protocole appelé <b>TLS</b> (Transport Layer Security, successeur de SSL, un nom qu'on entend encore). Le dialogue HTTP à l'intérieur est exactement le même : GET, 200, en-têtes… Seule l'enveloppe change. Le port par défaut devient <b>443</b>.</p>
${diagTls({ server: 'Serveur', tunnel: '🔒 GET /profil, cookies, page… tout est chiffré', spy: 'Quelqu\'un qui intercepte ne voit que du charabia :', cert: '📄 Certificat de www.ecole.fr', c1: '• le nom du site : www.ecole.fr', c2: '• la clé publique du serveur', c3: '• signé par une autorité de certification' })}
<h3>Ce que TLS apporte</h3>
<ul>
<li><b>La confidentialité</b> : les données sont chiffrées, donc illisibles pour un intermédiaire.</li>
<li><b>L'intégrité</b> : si quelqu'un modifie un octet en route, le destinataire s'en aperçoit et rejette le message.</li>
<li><b>L'authentification du serveur</b> : tu as la preuve que tu parles bien à <code>www.ecole.fr</code>, et pas à un imposteur qui se serait glissé entre vous. C'est le rôle du certificat.</li>
</ul>
<h3>Comment ça se passe, dans les grandes lignes</h3>
<ol class="steps">
<li>Comme d'habitude : DNS, ARP, puis poignée de main TCP vers le port 443.</li>
<li>Le navigateur dit bonjour au serveur en TLS et annonce les méthodes de chiffrement qu'il connaît.</li>
<li>Le serveur répond en présentant son <b>certificat</b> : une sorte de carte d'identité numérique qui contient son nom de domaine et sa clé publique, signée par une <b>autorité de certification</b>, un organisme que ton système et ton navigateur connaissent et à qui ils font confiance.</li>
<li>Le navigateur vérifie le certificat : signature valable, date pas dépassée, et surtout <b>le nom correspond au site demandé</b>. Si un test échoue, il affiche un gros avertissement.</li>
<li>Les deux côtés se mettent d'accord sur une <b>clé de session</b> secrète, sans jamais la faire passer en clair sur le réseau (c'est la partie mathématique, on ne la détaille pas ici). En TLS 1.3, la version actuelle, cet accord se fait en réalité dès le premier aller-retour, et le certificat voyage déjà chiffré.</li>
<li>Toute la suite (le dialogue HTTP) est chiffrée avec cette clé.</li>
</ol>
<div class="warn"><b>Le cadenas ne veut pas dire « site honnête »</b>. Il garantit que la connexion est chiffrée et que tu parles bien au propriétaire du nom affiché. Un site d'arnaque peut parfaitement avoir un certificat valide pour <code>banque-securite-connexion.com</code>. Regarde toujours le nom de domaine, pas seulement le cadenas.</div>
<p>Ce que HTTPS ne cache pas : les adresses IP (le routage en a besoin), et en général le nom du site visité, qui reste visible au début de la connexion (dans le « bonjour » TLS, un champ appelé SNI) et dans les requêtes DNS. Des techniques récentes (ECH, DNS chiffré) commencent à le masquer, mais elles ne sont pas encore partout. Ce qui est caché : le chemin, les paramètres, les cookies, le contenu.</p>
<div class="reallife"><b>🏡 Chez toi</b><br>Clique sur le cadenas à gauche de l'adresse dans ton navigateur : tu peux afficher le certificat du site, son nom, l'autorité qui l'a signé et sa date d'expiration. Aujourd'hui, la quasi-totalité du web est en HTTPS, et certains navigateurs signalent même les sites restés en HTTP comme « non sécurisés ».</div>
<p class="small">Le simulateur reste volontairement en HTTP simple, pour que tu puisses lire chaque requête et chaque réponse en clair dans les Échanges.</p>
<h3>Le bilan du chapitre</h3>
<div class="keypoint"><b>À retenir</b><ul>
<li>Une URL se lit <code>schéma://hôte:port/chemin?paramètres#fragment</code> ; port 80 par défaut en HTTP, 443 en HTTPS.</li>
<li>Charger une page : DNS → (même réseau ? sinon passerelle) ARP → TCP → requête HTTP → réponse → ressources annexes → FIN.</li>
<li>D'un routeur à l'autre, les MAC changent, les IP restent, le TTL baisse de 1.</li>
<li>Requête : méthode (GET, POST…) + chemin + en-têtes. Réponse : code d'état + en-têtes + corps.</li>
<li>Codes : 2xx succès, 3xx redirection, 4xx erreur client, 5xx erreur serveur.</li>
<li>HTTP est sans état ; les cookies permettent de reconnaître un client.</li>
<li>HTTPS = HTTP dans un tunnel TLS : chiffrement, intégrité, et certificat qui prouve l'identité du serveur.</li></ul></div>
<div data-quiz></div>` },
  ],
  en: [
    {
      id: 'url', title: 'Reading a web address (URL)', html: () => `
<p class="lead">Before the very first packet, your browser has to understand what you are asking for. And what you type in the address bar isn't just a “site name”: it's a <b>URL</b>, a tightly coded sentence holding several neatly ordered pieces of information.</p>
<p>Let's take a rather busy URL, so we can see every piece at once:</p>
${diagUrl([['https://', C.purple, 'scheme'], ['www.school.edu', C.blue, 'host'], [':8443', C.orange, 'port'], ['/course/net.html', C.green, 'path'], ['?chap=9&lang=en', C.teal, 'parameters'], ['#quiz', C.muted, 'fragment']], 'In everyday life, most URLs only have the scheme, the host and the path.')}
<p>Let's go through each piece, in the order the browser uses them:</p>
<ul>
<li><b>The scheme</b> (<code>https</code>, followed by <code>://</code>) says <b>which protocol</b> to speak. <code>http</code>: the web dialogue in plain text. <code>https</code>: the same dialogue, encrypted. You will also meet <code>ftp</code> or <code>mailto</code>, but less often.</li>
<li><b>The host</b> (<code>www.school.edu</code>) says <b>which machine</b> to talk to. It's a name, so the browser will have to translate it into an IP address using DNS (chapter 6). You can also type an IP directly: <code>http://192.168.2.10/</code> works fine, it's just harder to remember.</li>
<li><b>The port</b> (<code>:8443</code>) says <b>which service</b> on that machine to talk to (chapter 8). It is almost always left out, because each scheme has a default port: <b>80</b> for <code>http</code>, <b>443</b> for <code>https</code>. Typing <code>http://www.school.edu</code> is exactly the same as typing <code>http://www.school.edu:80</code>.</li>
<li><b>The path</b> (<code>/course/net.html</code>) says <b>which resource</b> you want on that server, a bit like a folder path. If it's empty, the browser asks for <code>/</code>, the root: that's the home page.</li>
<li><b>The parameters</b> (<code>?chap=9&amp;lang=en</code>), also called the “query string”, start with <code>?</code> and are <code>key=value</code> pairs separated by <code>&amp;</code>. They refine the request: a search, a page number, a language… Next time you use a search engine, look at the URL: your search appears after a <code>?q=</code>.</li>
<li><b>The fragment</b> (<code>#quiz</code>) points to a spot <b>inside</b> the page. Special feature: it is <b>never sent to the server</b>. Only the browser uses it, to scroll the page to the right place.</li>
</ul>
<h3>Which piece does what on the network?</h3>
<p>This is where the URL meets everything you've learned. Each piece matches a precise step:</p>
<table class="cmp"><tr><th>Piece</th><th>Used to…</th><th>Protocol or layer involved</th></tr>
<tr><td>Host</td><td>find the server's IP address</td><td>DNS, then IP</td></tr>
<tr><td>Port (or default)</td><td>open the connection to the right service</td><td>TCP</td></tr>
<tr><td>Scheme</td><td>pick the language of the dialogue, encrypted or not</td><td>HTTP or HTTPS</td></tr>
<tr><td>Path + parameters</td><td>tell the server what you want</td><td>inside the HTTP request</td></tr>
<tr><td>Fragment</td><td>jump to a spot in the page</td><td>none: stays in the browser</td></tr></table>
<div class="warn"><b>Classic trap</b>: thinking <code>www</code> is mandatory or magic. It's just part of the host name, chosen by the domain's owner. <code>www.school.edu</code> and <code>school.edu</code> are two different names in DNS: they may point to the same IP, or not at all.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>URL = <code>scheme://host:port/path?parameters#fragment</code>.</li>
<li>No port written: 80 for HTTP, 443 for HTTPS.</li>
<li>The host goes through DNS; the path and parameters travel inside the HTTP request; the fragment never leaves the browser.</li></ul></div>
<p class="small">In the simulator, a device's browser understands <code>http://</code> URLs with a name or an IP and a path. There is no HTTPS and no custom port.</p>` },
    {
      id: 'journey', title: 'The full journey of a web page', html: () => `
<p>You type <code>http://www.school.edu</code>, press Enter, and a page appears. Behind that simple gesture, everything you've learned in the previous chapters works together. Let's run the film frame by frame, from Alice's point of view (<code>192.168.1.10/24</code>, gateway <code>192.168.1.1</code>, DNS <code>192.168.1.2</code>).</p>
${diagTimeline({ s0: 'The browser splits the URL: scheme http, host www.school.edu, port 80, path /', s1: 'Name resolution: “what is the IP of www.school.edu?” → 192.168.2.10', s2: 'Find the MAC of the next device: the server, or the gateway', s3: 'Open the connection to port 80: SYN, SYN-ACK, ACK', s4: 'Send the request: “GET / HTTP/1.1”', s5: 'Receive the response: “200 OK” + the page\'s HTML code', s6: 'Display it, and ask for the extra files (CSS, images…)', s7: 'Close the connection: a FIN from each side, then a final ACK' })}
<h3>Step by step</h3>
<ol class="steps">
<li><b>Read the URL.</b> From it the browser works out everything it must do: speak HTTP, on port 80 (no port written), to the machine named <code>www.school.edu</code>, to get <code>/</code>.</li>
<li><b>DNS.</b> A name is useless for sending a packet: you need an IP. Alice first checks her cache; if she doesn't have the answer, she sends a DNS query (over UDP, port 53) to her DNS server, <code>192.168.1.2</code>. Answer: <code>192.168.2.10</code>. Note: to send that DNS query, Alice needs the DNS server's MAC… so there may already be a small ARP <b>before</b> the DNS, if she doesn't know it yet.</li>
<li><b>Same network or not? Then ARP.</b> Alice applies her mask: <code>192.168.2.10</code> is not in <code>192.168.1.0/24</code>. So the server is <b>elsewhere</b>, and she must go through the gateway. She asks in ARP “who has <code>192.168.1.1</code>?” and the router answers with its MAC. Had the server been on her street, she would have looked for the server's MAC directly.</li>
<li><b>TCP.</b> HTTP needs a reliable connection: Alice opens a TCP connection to <code>192.168.2.10</code>, port 80, with the three-way handshake from chapter 8. Her source port is a randomly picked ephemeral port.</li>
<li><b>The HTTP request.</b> Through that connection, the browser sends a short text: <code>GET / HTTP/1.1</code>, followed by headers such as <code>Host: www.school.edu</code>. We'll look at it in detail in the next lesson.</li>
<li><b>The response.</b> The web server sends back <code>HTTP/1.1 200 OK</code>, a few headers, then the content: the page's HTML code.</li>
<li><b>Display.</b> The browser reads the HTML and draws it. If it finds images, a style sheet or scripts in it, it asks for them in turn: a page is actually several requests.</li>
<li><b>Closing.</b> Once everything has arrived, the TCP connection is closed cleanly with an exchange of FINs. The simulator closes it right away; a real browser often keeps the connection open for a little while, to reuse it.</li>
</ol>
<h3>And when the server is on another network?</h3>
<p>That's exactly our case: Alice is in <code>192.168.1.0/24</code>, the server in <code>192.168.2.0/24</code>. For the page, nothing changes. But for the packet, the trip happens in two legs, and something very important happens in the middle:</p>
${diagHops({ router: 'Router', web: 'Server-Web', t1: 'Leg 1: Alice → Router', t2: 'Leg 2: Router → Server-Web', mac1: 'MAC: Alice → Router (eth0)', mac2: 'MAC: Router (eth1) → Server-Web' })}
<ul>
<li>On leg 1, the frame is addressed to the <b>router's MAC</b>, but the IP packet inside already carries the <b>server's IP</b> as its destination.</li>
<li>The router receives the frame, unwraps it, reads the destination IP, looks up its routing table (network <code>192.168.2.0/24</code> is directly connected on eth1) and <b>decrements the TTL</b>: 64 becomes 63.</li>
<li>It then does its own ARP on network 2 (“who has <code>192.168.2.10</code>?”), and builds a <b>new frame</b>: source MAC = its own on eth1, destination MAC = the server's. The IP packet keeps the same addresses.</li>
<li>The server's reply travels the reverse way, with its own TTL, through <i>its</i> gateway <code>192.168.2.1</code>.</li>
</ul>
<div class="keypoint"><b>Key points</b><ul>
<li>The source and destination <b>IP</b> addresses stay the same end to end.</li>
<li>The <b>MAC</b> addresses change at every router crossed: they're only valid for the local leg.</li>
<li>Each router takes 1 off the TTL. If it reaches 0, the packet is dropped and an ICMP “TTL exceeded” message goes back to the sender (chapter 4; in the terminal, ping then shows <code>TTL expired in transit.</code>).</li></ul></div>
<p>In real life, this whole film usually lasts well under a second. In the simulator, time is slowed down on purpose so you can watch each step go by.</p>
<div class="tryit"><b>🎯 Exercise</b><p>Load the example network, open Alice's browser and go to <code>http://www.school.edu</code>. Then, in the Exchanges tab, find each step in order: DNS, ARP, TCP handshake, GET, 200 OK, FIN. Click a line to see the packet details.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'http', title: 'HTTP: requests, methods and headers', html: () => `
<p><b>HTTP</b> (HyperText Transfer Protocol) is the language of browsers and web servers. Its great strength is simplicity: it's a dialogue in <b>readable text</b>, where the client asks a question (the <b>request</b>) and the server answers it (the <b>response</b>). Always in that direction: the client speaks first, the server only replies.</p>
${diagHttp({ req: 'Request (browser → server)', res: 'Response (server → browser)', lang: 'en', path: '/course/index.html', host: 'www.school.edu', blank: '↵ empty line = end of headers', noBody: '(no body for a GET)', body: 'the body: the page itself' })}
<h3>The request, line by line</h3>
<p>The <b>first line</b> is the most important. It holds three things: the <b>method</b> (<code>GET</code>), the requested <b>path</b> (<code>/course/index.html</code>) and the protocol <b>version</b> (<code>HTTP/1.1</code>). Then come the <b>headers</b>, one per line, in the form <code>Name: value</code>. An <b>empty line</b> marks the end of the headers. After it there may be a <b>body</b> (data being sent), but not for a simple GET.</p>
<h3>Methods: what you want to do</h3>
<p>The method is the verb of the sentence. The most common ones:</p>
<table class="cmp"><tr><th>Method</th><th>Meaning</th><th>Example</th></tr>
<tr><td><code>GET</code></td><td>“Give me this resource.” Isn't supposed to change anything on the server (it's called a “safe” method).</td><td>showing a page, an image</td></tr>
<tr><td><code>POST</code></td><td>“Here is some data, process it.” The data is in the body.</td><td>sending a form, logging in</td></tr>
<tr><td><code>PUT</code></td><td>“Store this at this location” (create or replace).</td><td>uploading a file through an API</td></tr>
<tr><td><code>DELETE</code></td><td>“Delete this resource.”</td><td>removing a message through an API</td></tr>
<tr><td><code>HEAD</code></td><td>Like GET, but only the headers, no body.</td><td>checking that a page exists</td></tr></table>
<p>In everyday browsing, 99% of what your browser does is <b>GET</b>, plus <b>POST</b> when you submit a form. PUT and DELETE are mostly used by applications talking to servers (“APIs”).</p>
<div class="warn"><b>GET or POST for a password?</b> With GET, parameters are in the URL (<code>?user=alice&amp;pwd=…</code>): they show in the address bar, stay in the history and in the server's logs. With POST, they're in the request body. That's why a login form uses POST. Careful though: POST <b>encrypts</b> nothing. Without HTTPS, the password travels in plain text in the body.</div>
<h3>The main headers</h3>
<p>Headers add context. There are dozens of them; here are the ones you'll meet most:</p>
<table class="cmp"><tr><th>Header</th><th>Direction</th><th>Role</th></tr>
<tr><td><code>Host</code></td><td>request</td><td>the name of the target site. Mandatory in HTTP/1.1: one server (one single IP) can host several sites, and <code>Host</code> is how it knows which one you want.</td></tr>
<tr><td><code>User-Agent</code></td><td>request</td><td>which browser and system are asking</td></tr>
<tr><td><code>Accept</code>, <code>Accept-Language</code></td><td>request</td><td>the formats and languages the client prefers</td></tr>
<tr><td><code>Cookie</code></td><td>request</td><td>sends back to the server the cookies it set (see later)</td></tr>
<tr><td><code>Content-Type</code></td><td>both</td><td>the kind of body: <code>text/html</code>, <code>image/png</code>, <code>application/json</code>…</td></tr>
<tr><td><code>Content-Length</code></td><td>both</td><td>the body size in bytes, to know when it ends</td></tr>
<tr><td><code>Set-Cookie</code></td><td>response</td><td>asks the browser to keep a cookie</td></tr>
<tr><td><code>Location</code></td><td>response</td><td>the new address, during a redirect</td></tr>
<tr><td><code>Cache-Control</code></td><td>response</td><td>how long the browser may keep a copy without asking again</td></tr></table>
<p>All this text travels in the TCP segment, itself inside an IP packet, itself inside an Ethernet frame. HTTP cares about neither IP nor MAC addresses: that's the job of the layers below.</p>
<div class="reallife"><b>🏡 At home</b><br>In a desktop browser, press F12, open the “Network” tab, then reload a page. You'll see every request scroll by, and by clicking one, its method, its response code and all its headers. Exactly what you've just learned, for real.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Request = method + path + version, then headers, empty line, optional body.</li>
<li>Response = version + status code, then headers, empty line, body (the page).</li>
<li>GET reads, POST sends data. <code>Host</code> says which site you want.</li>
<li>HTTP relies on TCP (up to HTTP/2), port 80 by default.</li></ul></div>
<p class="small">In the simulator, the browser sends a GET with a <code>Host</code> header, and the web server answers with <code>Content-Type</code> and <code>Content-Length</code>. You can read that raw text in an exchange's details.</p>` },
    {
      id: 'codes', title: 'HTTP status codes', html: () => `
<p>Every HTTP response starts with a three-digit <b>status code</b>, followed by a short phrase: <code>200 OK</code>, <code>404 Not Found</code>… The code is meant to be read by a machine: the browser decides what to do based on it. The phrase is there for humans.</p>
<p>Good news: you don't need to know dozens of codes. The <b>first digit</b> gives the family, and the family is almost always enough to understand what's going on.</p>
${diagCodes({ n: ['Information', 'Success', 'Redirection', 'Client error', 'Server error'], s: ['hold on…', 'all good', 'look elsewhere', 'bad request', 'server-side issue'], foot: 'The first digit is enough to know whether it worked, and who is at fault.' })}
<h3>The codes to know</h3>
<table class="cmp"><tr><th>Code</th><th>Meaning</th><th>When do you see it?</th></tr>
<tr><td><code>101</code></td><td>Switching Protocols</td><td>client and server switch protocol on the same connection (rare, the “WebSockets” case)</td></tr>
<tr><td class="ok"><code>200</code></td><td>OK</td><td>the normal response: here is what you asked for</td></tr>
<tr><td class="ok"><code>201</code></td><td>Created</td><td>the resource was created (after a POST or a PUT)</td></tr>
<tr><td class="ok"><code>204</code></td><td>No Content</td><td>done, but there's nothing to send back</td></tr>
<tr><td><code>301</code></td><td>Moved Permanently</td><td>the page has moved for good; the new address is in the <code>Location</code> header</td></tr>
<tr><td><code>302</code></td><td>Found</td><td>temporary redirect (after logging in, for example)</td></tr>
<tr><td><code>304</code></td><td>Not Modified</td><td>“your cached copy is still good”: the browser had asked whether the resource had changed, and the content isn't sent again</td></tr>
<tr><td class="ko"><code>400</code></td><td>Bad Request</td><td>the request is malformed</td></tr>
<tr><td class="ko"><code>401</code></td><td>Unauthorized</td><td>you must identify yourself first</td></tr>
<tr><td class="ko"><code>403</code></td><td>Forbidden</td><td>the server refuses: you're not allowed (logging in, or logging in again, wouldn't change anything)</td></tr>
<tr><td class="ko"><code>404</code></td><td>Not Found</td><td>this resource doesn't exist (or no longer does) on this server</td></tr>
<tr><td class="ko"><code>500</code></td><td>Internal Server Error</td><td>the server's program hit an unexpected error (often a bug)</td></tr>
<tr><td class="ko"><code>502</code></td><td>Bad Gateway</td><td>an intermediate server (gateway, proxy) got an invalid answer from the server behind it (if it gets none in time, that's a <code>504</code>)</td></tr>
<tr><td class="ko"><code>503</code></td><td>Service Unavailable</td><td>server overloaded or under maintenance</td></tr></table>
<h3>Reading a code like a technician</h3>
<p>The status code is a precious troubleshooting tool, because it tells you <b>how far things worked</b>. Take a “404” page: for you to see it, DNS had to answer, routing had to work both ways, the TCP connection had to open, the request had to arrive and the web server had to reply. <b>So the network is perfectly fine!</b> It's just the requested path that doesn't exist.</p>
<p>On the other hand, if your browser shows “can't reach the server” or “timed out”, there is <b>no HTTP code at all</b>: the fault is lower down (DNS, routing, firewall, server switched off…). You'll use this distinction all the time when troubleshooting.</p>
<table class="cmp"><tr><th>What you see</th><th>What it means</th></tr>
<tr><td>A 4xx or 5xx code</td><td class="ok">the network works up to the server; the problem is in the request or on the server side (a 502 or 504 from a proxy may still hide a fault behind it)</td></tr>
<tr><td>“Name not found”</td><td class="ko">DNS resolution failed: no connection could even start</td></tr>
<tr><td>“Connection refused”</td><td class="ko">the machine answers but no service listens on that port (TCP RST)</td></tr>
<tr><td>“Timed out”</td><td class="ko">no answer at all: routing, firewall, machine off…</td></tr></table>
<div class="warn"><b>401 or 403?</b> They're often mixed up. 401: “I don't know who you are, identify yourself”. 403: “I know who you are (or it doesn't matter who you are), and the answer is no”.</div>
<div class="tryit"><b>🧪 Try it</b><p>In the example network, open Alice's browser and go to <code>http://www.school.edu/</code>: response 200. Then try <code>http://www.school.edu/secret</code>: the simulator's web server only knows the home page, so it answers 404. Look in the Exchanges: the TCP handshake did happen in both cases.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li>1xx information, 2xx success, 3xx redirection, 4xx client error, 5xx server error.</li>
<li>Any status code at all proves the network path works up to the server that answered.</li></ul></div><div class="tryit"><b>🛠️ Your turn: three outcomes, three diagnoses</b><p>The best way to remember the difference between "the server answers but doesn't have the page", "nobody listens on that port" and "all good" is to trigger them yourself. Each time, look at the Exchanges tab: you'll see who answered, and how.</p><button class="primary" data-ex="2">Load the exercise</button></div>
` },
    {
      id: 'state', title: 'Stateless, cookies and many-request pages', html: () => `
<p>Here's an oddity of HTTP that surprises everyone at first: <b>the server has no memory</b>. Each request is handled as if it were the very first. We say HTTP is a <b>stateless</b> protocol.</p>
<p>Why that choice? Because it's much simpler and sturdier. A server that remembers nothing can answer millions of clients without keeping a file on each one, and if you put several servers side by side, any of them can handle any request.</p>
<p>But then… how can a site know you're logged in, or remember your basket? If the “My profile” page is a brand-new request, how does the server know it's <i>you</i>?</p>
<h3>Cookies</h3>
<p>The solution is the <b>cookie</b>: a small piece of text the server asks the browser to keep, and which the browser then sends back <b>automatically</b> with every request to that same site.</p>
${diagCookie({ browser: 'Browser', server: 'Server', m1: 'POST /login  (username + password)', m2: '200 OK  +  Set-Cookie: session=a8f3', m3: 'GET /profile  +  Cookie: session=a8f3', m4: '200 OK  “Hello Alice!”' })}
<ol class="steps">
<li>You log in: the browser sends your username and password (a POST).</li>
<li>The server checks them, creates a “session” on its side, and replies with a <code>Set-Cookie: session=a8f3</code> header. That number is a ticket, randomly drawn and hard to guess.</li>
<li>With every following request to that site, the browser adds <code>Cookie: session=a8f3</code> by itself.</li>
<li>The server reads the ticket, finds the matching session: “ah, it's Alice”. The request has no state, but the cookie carries the missing information.</li>
</ol>
<div class="warn"><b>A session cookie is a key</b>: anyone who steals it can pass for you on that site, without knowing your password. One more reason HTTPS is essential: over HTTP, cookies travel in plain text.</div>
<p class="small">Cookies are also used to remember preferences (language, theme) and, more controversially, to track your browsing for advertising. That's why sites ask for your consent for some of them.</p>
<h3>One page means several requests</h3>
<p>Another surprise: when you display “one” page, your browser often actually makes dozens of requests. The first one brings back the <b>HTML</b>. While reading it, the browser discovers it also needs a style sheet (CSS), images, scripts… and asks for them in turn.</p>
${diagWaterfall({ time: 'time →', note: 'First the HTML, then everything it asks for' })}
<p>A few interesting consequences:</p>
<ul>
<li>Each file is a separate HTTP request, with its own status code. An image can be a 404 while the page is a 200: you then see a small broken-image icon.</li>
<li>To avoid one TCP handshake per file, HTTP/1.1 keeps the connection open and <b>reuses</b> it for the following requests (a “persistent” connection). Browsers also open a few parallel connections to the same server to go faster.</li>
<li>Files can come from <b>other servers</b>: a font, a video, an ad… Each then needs its own DNS resolution and its own connection.</li>
<li>Thanks to the <code>Cache-Control</code> header and the <code>304</code> code, the browser avoids downloading again what it already has: that's why a site loads faster the second time.</li>
</ul>
<p class="small">The recent versions, HTTP/2 and HTTP/3, carry all these requests at the same time over a single connection. They no longer send readable text but a compressed binary format, and HTTP/3 doesn't even run over TCP: it uses QUIC, which goes over UDP. The request/response principle, the methods, the headers and the codes stay the same.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>HTTP is stateless: each request is independent.</li>
<li>The cookie (<code>Set-Cookie</code> then <code>Cookie</code>) lets the server recognise a client from one request to the next.</li>
<li>A page = one HTML file + all the resources it asks for, each with its own request.</li></ul></div>
<p class="small">The simulator handles neither cookies nor extra resources: its page is a single HTML file. These ideas stay theoretical here.</p>` },
    {
      id: 'https', title: 'HTTPS and the padlock, then the summary', html: () => `
<p>Everything we've seen so far travels <b>in plain text</b>: the requested path, the cookies, the forms, the page. Anyone along the way (on the same public Wi‑Fi, at a provider, on a router) can read those texts, and even change them in passing. For a news site, that's awkward. For a bank, it's unacceptable.</p>
<p><b>HTTPS</b> is HTTP carried inside an encrypted tunnel provided by a protocol called <b>TLS</b> (Transport Layer Security, the successor of SSL, a name you still hear). The HTTP dialogue inside is exactly the same: GET, 200, headers… Only the envelope changes. The default port becomes <b>443</b>.</p>
${diagTls({ server: 'Server', tunnel: '🔒 GET /profile, cookies, page… all encrypted', spy: 'Someone intercepting only sees gibberish:', cert: '📄 Certificate for www.school.edu', c1: '• the site name: www.school.edu', c2: '• the server\'s public key', c3: '• signed by a certificate authority' })}
<h3>What TLS brings</h3>
<ul>
<li><b>Confidentiality</b>: the data is encrypted, so unreadable to anyone in between.</li>
<li><b>Integrity</b>: if someone changes a single byte on the way, the receiver notices and rejects the message.</li>
<li><b>Server authentication</b>: you get proof that you're really talking to <code>www.school.edu</code>, and not to an impostor who slipped in between you. That's the certificate's job.</li>
</ul>
<h3>How it goes, broadly</h3>
<ol class="steps">
<li>As usual: DNS, ARP, then a TCP handshake to port 443.</li>
<li>The browser says hello to the server in TLS and lists the encryption methods it knows.</li>
<li>The server answers by presenting its <b>certificate</b>: a kind of digital ID card holding its domain name and its public key, signed by a <b>certificate authority</b>, an organisation your system and browser know and trust.</li>
<li>The browser checks the certificate: valid signature, not expired, and above all <b>the name matches the requested site</b>. If a check fails, it shows a big warning.</li>
<li>Both sides agree on a secret <b>session key</b>, without ever sending it in plain text over the network (that's the mathematical part, we won't detail it here). In TLS 1.3, the current version, this agreement actually happens in the very first round trip, and the certificate already travels encrypted.</li>
<li>Everything that follows (the HTTP dialogue) is encrypted with that key.</li>
</ol>
<div class="warn"><b>The padlock doesn't mean “honest site”</b>. It guarantees that the connection is encrypted and that you're talking to the owner of the displayed name. A scam site can perfectly well have a valid certificate for <code>bank-secure-login.com</code>. Always look at the domain name, not just the padlock.</div>
<p>What HTTPS doesn't hide: the IP addresses (routing needs them), and usually the name of the site visited, which remains visible at the start of the connection (in the TLS “hello”, a field called SNI) and in DNS queries. Recent techniques (ECH, encrypted DNS) are starting to hide it, but they aren't everywhere yet. What it does hide: the path, the parameters, the cookies, the content.</p>
<div class="reallife"><b>🏡 At home</b><br>Click the padlock to the left of the address in your browser: you can display the site's certificate, its name, the authority that signed it and its expiry date. Today almost the whole web runs on HTTPS, and some browsers even flag sites still on HTTP as “not secure”.</div>
<p class="small">The simulator deliberately sticks to plain HTTP, so you can read every request and every response in clear text in the Exchanges.</p>
<h3>Chapter summary</h3>
<div class="keypoint"><b>Key points</b><ul>
<li>A URL reads <code>scheme://host:port/path?parameters#fragment</code>; default port 80 for HTTP, 443 for HTTPS.</li>
<li>Loading a page: DNS → (same network? otherwise gateway) ARP → TCP → HTTP request → response → extra resources → FIN.</li>
<li>From one router to the next, MACs change, IPs stay, the TTL drops by 1.</li>
<li>Request: method (GET, POST…) + path + headers. Response: status code + headers + body.</li>
<li>Codes: 2xx success, 3xx redirection, 4xx client error, 5xx server error.</li>
<li>HTTP is stateless; cookies let a server recognise a client.</li>
<li>HTTPS = HTTP inside a TLS tunnel: encryption, integrity, and a certificate proving the server's identity.</li></ul></div>
<div data-quiz></div>` },
  ],
};

LESSONS.fr[5].quiz = [
  { q: 'Dans http://www.ecole.fr/cours?page=2#haut, quelle partie n\'est jamais envoyée au serveur ?', a: ['www.ecole.fr', '/cours', '?page=2', '#haut'], ok: 3, why: 'Le fragment (#…) ne sert qu\'au navigateur, pour se positionner dans la page.' },
  { q: 'Alice (192.168.1.10/24) charge une page sur 192.168.2.10. Quelle MAC de destination met-elle dans sa trame ?', a: ['Celle du serveur web', 'Celle de sa passerelle', 'FF:FF:FF:FF:FF:FF', 'Celle du serveur DNS'], ok: 1, why: 'Le serveur est dans un autre réseau : la trame va à la passerelle, mais le paquet IP garde l\'IP du serveur comme destination.' },
  { q: 'Tu obtiens une page « 404 ». Que peux-tu en conclure ?', a: ['Le DNS est en panne', 'Le routeur n\'a pas de route', 'Le réseau fonctionne, mais la ressource demandée n\'existe pas', 'Le câble est débranché'], ok: 2, why: 'Pour recevoir un code HTTP, toute la chaîne (DNS, routage, TCP, serveur) doit fonctionner.' },
  { q: 'À quoi sert un cookie de session ?', a: ['À chiffrer la connexion', 'À permettre au serveur de reconnaître le navigateur d\'une requête à l\'autre', 'À accélérer la résolution DNS', 'À remplacer l\'adresse IP'], ok: 1, why: 'HTTP est sans état : le cookie renvoyé à chaque requête permet au serveur de retrouver ta session.' },
  { q: 'Que garantit le cadenas HTTPS ?', a: ['Que le site est honnête', 'Que la connexion est chiffrée et que le serveur possède bien le nom affiché', 'Que le site n\'a pas de virus', 'Que ton adresse IP est cachée'], ok: 1, why: 'TLS chiffre et authentifie le serveur via son certificat. Il ne dit rien de l\'honnêteté du site.' },
];
LESSONS.en[5].quiz = [
  { q: 'In http://www.school.edu/course?page=2#top, which part is never sent to the server?', a: ['www.school.edu', '/course', '?page=2', '#top'], ok: 3, why: 'The fragment (#…) is only used by the browser, to jump to a spot in the page.' },
  { q: 'Alice (192.168.1.10/24) loads a page on 192.168.2.10. Which destination MAC does she put in her frame?', a: ['The web server\'s', 'Her gateway\'s', 'FF:FF:FF:FF:FF:FF', 'The DNS server\'s'], ok: 1, why: 'The server is on another network: the frame goes to the gateway, but the IP packet keeps the server\'s IP as destination.' },
  { q: 'You get a “404” page. What can you conclude?', a: ['DNS is down', 'The router has no route', 'The network works, but the requested resource doesn\'t exist', 'The cable is unplugged'], ok: 2, why: 'To receive an HTTP code, the whole chain (DNS, routing, TCP, server) must work.' },
  { q: 'What is a session cookie for?', a: ['Encrypting the connection', 'Letting the server recognise the browser from one request to the next', 'Speeding up DNS resolution', 'Replacing the IP address'], ok: 1, why: 'HTTP is stateless: the cookie sent back with each request lets the server find your session.' },
  { q: 'What does the HTTPS padlock guarantee?', a: ['That the site is honest', 'That the connection is encrypted and the server really owns the displayed name', 'That the site has no virus', 'That your IP address is hidden'], ok: 1, why: 'TLS encrypts and authenticates the server through its certificate. It says nothing about the site\'s honesty.' },
];

export default {
  id: 'web', icon: '🌐',
  title: { fr: 'Le web de bout en bout', en: 'The web, end to end' },
  summary: { fr: 'Tout ce qui se passe entre le moment où tu tapes une adresse et celui où la page s\'affiche : URL, DNS, ARP, TCP, HTTP, cookies et HTTPS.', en: 'Everything that happens between typing an address and seeing the page: URL, DNS, ARP, TCP, HTTP, cookies and HTTPS.' },
  lessons: LESSONS,
  exercises: {
    2: {
      title: { fr: 'Exercice : 200, 404 ou refusée ?', en: 'Exercise: 200, 404 or refused?' },
      text: { fr: 'Depuis le navigateur d\'Alice, provoque les trois issues possibles : une page qui s\'affiche (200 sur http://192.168.1.30), une page introuvable (404 : demande un chemin qui n\'existe pas sur ce même serveur), et une connexion refusée (un serveur sans service web : 192.168.1.40).', en: 'From Alice\'s browser, trigger the three possible outcomes: a page that loads (200 on http://192.168.1.30), a page not found (404: ask that same server for a path that doesn\'t exist), and a refused connection (a server with no web service: 192.168.1.40).' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 280); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const w = topo.addNode('server', 700, 140); w.name = en ? 'Web-Server' : 'Serveur-Web'; w.ifaces[0].ip = '192.168.1.30'; w.services.http.enabled = true;
        const f = topo.addNode('server', 700, 420); f.name = en ? 'File-Server' : 'Serveur-Fichiers'; f.ifaces[0].ip = '192.168.1.40'; f.services.http.enabled = false;
        topo.connect(a, sw); topo.connect(w, sw); topo.connect(f, sw);
      },
    },
    1: {
      title: { fr: 'Exercice : le voyage complet', en: 'Exercise: the full journey' },
      text: { fr: 'Passe en Simulation. Ouvre la fenêtre d\'Alice, onglet Navigateur, et va sur http://www.ecole.fr. Puis ouvre l\'onglet Échanges et retrouve dans l\'ordre : DNS, ARP, SYN / SYN-ACK / ACK, GET, 200 OK, FIN. Clique sur une ligne pour voir le détail du paquet.', en: 'Go to Simulation. Open Alice\'s window, Browser tab, and go to http://www.school.edu. Then open the Exchanges tab and find, in order: DNS, ARP, SYN / SYN-ACK / ACK, GET, 200 OK, FIN. Click a line to see the packet details.' },
      build: topo => buildExample(topo),
    },
  },
};
