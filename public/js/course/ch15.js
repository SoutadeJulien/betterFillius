// Chapitre 15 — Le réseau sous Linux
// Sorties capturées dans le terminal du simulateur (linux.js), calé sur Debian 13. Sources : fin de chaque leçon.
import { portsNet, curlNet, digNet, repairNet } from './linux-nets.js';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** bloc de terminal : les lignes d'invite (« …$ ») sont mises en valeur */
const sh = s => `<pre class="shell">${s.trim().split('\n').map(l => { const i = l.indexOf('$ '); return /^admin@/.test(l) && i > 0 ? `<b>${esc(l.slice(0, i + 1))}</b>${esc(l.slice(i + 1))}` : esc(l); }).join('\n')}</pre>`;
const src = (title, links) => `<p class="sources"><b>${title}</b> ${links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(' · ')}</p>`;
const man = (n, s) => [`${n}(${s})`, `https://man7.org/linux/man-pages/man${s}/${n}.${s}.html`];
const DEBREF = ['Debian Reference, ch. 5', 'https://www.debian.org/doc/manuals/debian-reference/ch05.en.html'];
const UBUNTU = ['Ubuntu Server, Configuring networks', 'https://ubuntu.com/server/docs/explanation/networking/configuring-networks/'];

// ---------- sorties (w = nom du serveur web, a = serveur d'administration, d = domaine) ----------
const IPA = w => sh(`admin@${w}:~$ ip addr
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 02:a5:a7:ad:7a:72 brd ff:ff:ff:ff:ff:ff
    inet 192.168.2.10/24 brd 192.168.2.255 scope global eth0
       valid_lft forever preferred_lft forever`);
const IPR = w => sh(`admin@${w}:~$ ip route
default via 192.168.2.1 dev eth0
192.168.2.0/24 dev eth0 proto kernel scope link src 192.168.2.10`);
const IPN = w => sh(`admin@${w}:~$ ip neigh
192.168.2.1 dev eth0 lladdr 02:f5:1f:d8:2c:88 REACHABLE`);
const PING = w => sh(`admin@${w}:~$ ping -c 4 192.168.1.10
PING 192.168.1.10 (192.168.1.10) 56(84) bytes of data.
64 bytes from 192.168.1.10: icmp_seq=1 ttl=63 time=6400 ms
64 bytes from 192.168.1.10: icmp_seq=2 ttl=63 time=5400 ms
64 bytes from 192.168.1.10: icmp_seq=3 ttl=63 time=4400 ms
64 bytes from 192.168.1.10: icmp_seq=4 ttl=63 time=3400 ms

--- 192.168.1.10 ping statistics ---
4 packets transmitted, 4 received, 0% packet loss, time 3000ms
rtt min/avg/max/mdev = 3400.000/4900.000/6400.000/1118.034 ms`);
const PINGKO = w => sh(`admin@${w}:~$ ping -c 2 192.168.2.99
PING 192.168.2.99 (192.168.2.99) 56(84) bytes of data.
From 192.168.2.10 icmp_seq=1 Destination Host Unreachable
From 192.168.2.10 icmp_seq=2 Destination Host Unreachable

--- 192.168.2.99 ping statistics ---
2 packets transmitted, 0 received, +2 errors, 100% packet loss, time 1000ms`);
const TRACE = w => sh(`admin@${w}:~$ traceroute 192.168.1.10
traceroute to 192.168.1.10 (192.168.1.10), 30 hops max, 60 byte packets
 1  192.168.2.1 (192.168.2.1)  1600.000 ms  1600.000 ms  1600.000 ms
 2  192.168.1.10 (192.168.1.10)  3200.000 ms  3200.000 ms  3200.000 ms`);
const SS = w => sh(`admin@${w}:~$ sudo ss -tlnp
State    Recv-Q  Send-Q      Local Address:Port     Peer Address:Port  Process
LISTEN   0       511                 0.0.0.0:80             0.0.0.0:*  users:(("nginx",pid=812,fd=6))`);
const SSU = l => sh(`admin@${l}:~$ ss -uln
State    Recv-Q  Send-Q      Local Address:Port     Peer Address:Port
UNCONN   0       0               192.168.1.2:53             0.0.0.0:*
UNCONN   0       0                 127.0.0.1:53             0.0.0.0:*
UNCONN   0       0               192.168.1.2:67             0.0.0.0:*`);
const STATUS = w => sh(`admin@${w}:~$ systemctl status nginx
○ nginx.service - A high performance web server and a reverse proxy server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; disabled; preset: enabled)
     Active: inactive (dead)`);
const CURLV = (a, d, page, len) => sh(`admin@${a}:~$ curl -v http://${d}
* Trying 192.168.1.30:80...
* Connected to ${d} (192.168.1.30) port 80
> GET / HTTP/1.1
> Host: ${d}
> User-Agent: curl/8.14.1
> Accept: */*
>
< HTTP/1.1 200 OK
< Content-Type: text/html
< Content-Length: ${len}
<
${page}`);
const CURLI = (a, d, len) => sh(`admin@${a}:~$ curl -I http://${d}
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: ${len}`);
const DIG = (a, d) => sh(`admin@${a}:~$ dig ${d}

; <<>> DiG 9.20.30-1~deb13u1-Debian <<>> ${d}
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 12237
;; flags: qr aa rd; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1
;; WARNING: recursion requested but not available

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;${(d + '.').padEnd(30)} IN      A

;; ANSWER SECTION:
${(d + '.').padEnd(23)} 3600    IN      A       192.168.1.30

;; Query time: 3200 msec
;; SERVER: 192.168.1.3#53(192.168.1.3) (UDP)
;; WHEN: Wed Dec 16 2026 13:06:02
;; MSG SIZE  rcvd: ${d.length + 45}`);
const CONF = w => sh(`admin@${w}:~$ sudo ip addr del 192.168.2.10/24 dev eth0
admin@${w}:~$ sudo ip addr add 192.168.20.10/24 dev eth0
admin@${w}:~$ sudo ip route add default via 192.168.20.1
admin@${w}:~$ ip route
default via 192.168.20.1 dev eth0
192.168.20.0/24 dev eth0 proto kernel scope link src 192.168.20.10`);
const NETPLAN = sh(`network:
  version: 2
  renderer: networkd
  ethernets:
    eth0:
      addresses:
        - 192.168.20.10/24
      routes:
        - to: default
          via: 192.168.20.1
      nameservers:
        addresses: [192.168.1.2]`);

const FR = { w: 'Serveur-Web', a: 'Serveur-Admin', l: 'Serveur-LAN', d: 'www.ecole.fr', page: '<h1>Bienvenue a l\'ecole</h1>\n<p>Le serveur web fonctionne.</p>', len: 62 };
const EN = { w: 'Server-Web', a: 'Admin-Server', l: 'Server-LAN', d: 'www.school.edu', page: '<h1>Welcome to the school</h1>\n<p>The web server works.</p>', len: 59 };

// ---------- quiz ----------
const quizPortsFr = [
  { q: 'ss -tln affiche « 127.0.0.1:80 » au lieu de « 0.0.0.0:80 ». Que se passe-t-il pour les clients du réseau ?', a: ['Rien de spécial, le site s\'ouvre', 'La connexion est refusée : le programme n\'écoute que la machine elle-même', 'Le site s\'ouvre, mais plus lentement'], ok: 1, why: '127.0.0.1 désigne toujours la machine locale. Un service attaché à cette adresse n\'est joignable que depuis le serveur lui-même.' },
  { q: 'Tu tapes « sudo systemctl start nginx » et rien ne s\'affiche. Qu\'en conclus-tu ?', a: ['La commande a échoué', 'Elle a réussi : en cas d\'échec, il y aurait un message', 'Il faut redémarrer le serveur'], ok: 1, why: 'Beaucoup de commandes Linux ne disent rien quand tout va bien. Vérifie ensuite avec systemctl status ou ss.' },
];
const quizPortsEn = [
  { q: 'ss -tln shows “127.0.0.1:80” instead of “0.0.0.0:80”. What happens for clients on the network?', a: ['Nothing special, the site opens', 'The connection is refused: the program only listens to the machine itself', 'The site opens, but more slowly'], ok: 1, why: '127.0.0.1 always means the local machine. A service bound to that address can only be reached from the server itself.' },
  { q: 'You type “sudo systemctl start nginx” and nothing is printed. What do you conclude?', a: ['The command failed', 'It worked: a failure would print a message', 'The server needs a reboot'], ok: 1, why: 'Many Linux commands say nothing when all is well. Then check with systemctl status or ss.' },
];
const quizEndFr = [
  { q: 'Tu tapes « ping -n 4 192.168.1.1 » sous Linux, par habitude de Windows. Que fait -n ?', a: ['Il envoie 4 pings', 'Il demande de ne pas chercher les noms ; le nombre de pings se règle avec -c', 'Il fixe le TTL à 4'], ok: 1, why: 'Sous Linux, -n veut dire « numérique » (pas de résolution de noms), -c le nombre de paquets, et -t le TTL.' },
  { q: 'ping répond « connect: Network is unreachable ». Où est le problème ?', a: ['La machine visée est éteinte', 'Ton serveur n\'a aucune route vers cette destination', 'Un pare-feu bloque l\'ICMP'], ok: 1, why: 'Rien n\'est parti sur le câble : le système n\'a trouvé aucune route. Regarde ip route, il manque sûrement la ligne default.' },
  { q: 'curl répond « (7) Failed to connect ». Que sais-tu déjà ?', a: ['Le nom a bien été traduit en adresse, c\'est la connexion qui a échoué', 'Le DNS est en panne', 'La page n\'existe pas'], ok: 0, why: 'Un échec DNS donnerait l\'erreur 6, une page absente un 404 envoyé par le serveur. Avec l\'erreur 7, la connexion TCP n\'a pas pu s\'ouvrir.' },
  { q: 'Tu as configuré un serveur avec ip addr add et ip route add. Il marche. Le lendemain, après un redémarrage, il est injoignable. Pourquoi ?', a: ['La commande ip a un défaut', 'Ces réglages ne vivent qu\'en mémoire : il fallait aussi les écrire dans un fichier de configuration', 'Le switch a oublié sa MAC'], ok: 1, why: 'La commande ip agit tout de suite, mais rien n\'est enregistré. Pour que ça dure : netplan sous Ubuntu, /etc/network/interfaces ou un équivalent sous Debian.' },
  { q: 'dig affiche « status: NXDOMAIN ». Que veut dire cette réponse ?', a: ['Le serveur DNS est injoignable', 'Le serveur a répondu : ce nom n\'existe pas', 'Le nom existe, mais le site est arrêté'], ok: 1, why: 'NXDOMAIN est une vraie réponse. Un serveur injoignable donnerait « communications error… timed out » puis « no servers could be reached ».' },
];
const quizEndEn = [
  { q: 'You type “ping -n 4 192.168.1.1” on Linux, out of Windows habit. What does -n do?', a: ['It sends 4 pings', 'It asks not to look up names; the number of pings is set with -c', 'It sets the TTL to 4'], ok: 1, why: 'On Linux, -n means “numeric” (no name lookups), -c is the packet count, and -t the TTL.' },
  { q: 'ping answers “connect: Network is unreachable”. Where is the problem?', a: ['The target machine is off', 'Your server has no route to that destination', 'A firewall blocks ICMP'], ok: 1, why: 'Nothing left on the cable: the system found no route. Look at ip route, the default line is probably missing.' },
  { q: 'curl answers “(7) Failed to connect”. What do you already know?', a: ['The name was translated into an address; the connection is what failed', 'DNS is down', 'The page doesn\'t exist'], ok: 0, why: 'A DNS failure would give error 6, a missing page a 404 sent by the server. With error 7, the TCP connection couldn\'t be opened.' },
  { q: 'You configured a server with ip addr add and ip route add. It works. The next day, after a reboot, it can\'t be reached. Why?', a: ['The ip command has a bug', 'Those settings only live in memory: they also had to be written to a configuration file', 'The switch forgot its MAC'], ok: 1, why: 'The ip command acts at once, but nothing is saved. To make it last: netplan on Ubuntu, /etc/network/interfaces or an equivalent on Debian.' },
  { q: 'dig shows “status: NXDOMAIN”. What does this answer mean?', a: ['The DNS server can\'t be reached', 'The server answered: this name doesn\'t exist', 'The name exists, but the site is stopped'], ok: 1, why: 'NXDOMAIN is a real answer. An unreachable server would give “communications error… timed out”, then “no servers could be reached”.' },
];

const LESSONS = {
  fr: [
    { id: 'shell', title: 'Pourquoi Linux, et comment lui parler', html: () => `
<p class="lead">Jusqu'ici, tu as diagnostiqué des réseaux depuis des PC sous Windows. Mais à l'autre bout du câble, la machine qui répond est très souvent sous Linux. Les notions que tu connais ne changent pas. Les commandes, si.</p>
<p>Le site W3Techs publie des statistiques sur les serveurs web : en décembre 2026, parmi les sites dont il connaît le système, <b>92,5 %</b> tournent sur un système de la famille Unix, à laquelle Linux appartient. Si tu travailles un jour dans le réseau ou l'hébergement, tu te connecteras à des machines Linux, en général sans écran ni souris : juste un terminal.</p>
<p>Dans le simulateur, c'est pareil : <b>tous les serveurs ont maintenant un terminal Linux</b>, et les PC et portables gardent leur invite Windows. Les sorties sont calées sur <b>Debian 13</b>, une distribution très répandue sur les serveurs.</p>
<h3>Lire l'invite</h3>
${sh(`admin@${FR.w}:~$ hostname\n${FR.w}`)}
<ul>
<li><code>admin</code> : l'utilisateur connecté.</li>
<li><code>${FR.w}</code> : le nom de la machine. Regarde-le toujours avant de taper une commande : sur plusieurs serveurs ouverts en même temps, se tromper de fenêtre arrive à tout le monde.</li>
<li><code>~</code> : le dossier courant, ici ton dossier personnel.</li>
<li><code>$</code> : tu es un utilisateur ordinaire. L'administrateur, qui s'appelle <b>root</b>, a un <code>#</code> à la place.</li></ul>
<h3><code>sudo</code> : agir en administrateur</h3>
<p>Regarder la configuration est permis à tout le monde. La <b>modifier</b> demande les droits de root. On place alors <code>sudo</code> devant la commande, et elle seule s'exécute en administrateur. Sans lui, le système refuse :</p>
${sh(`admin@${FR.w}:~$ ip addr add 192.168.2.20/24 dev eth0\nRTNETLINK answers: Operation not permitted`)}
<p><i>Operation not permitted</i> signifie « opération non autorisée ». Sur une vraie machine, <code>sudo</code> demande en général ton mot de passe ; le simulateur s'en passe.</p>
<h3>Deux habitudes à prendre</h3>
<ul>
<li><b>Le silence est bon signe.</b> Beaucoup de commandes Linux n'affichent rien quand elles réussissent. Si l'invite revient sans message, c'est fait. Vérifie ensuite avec une commande de lecture.</li>
<li><b>Les majuscules comptent.</b> <code>ping -c</code> et <code>ping -C</code> sont deux options différentes.</li></ul>
<h3>Le dictionnaire Windows → Linux</h3>
<table class="cmp"><tr><th>Pour…</th><th>Windows</th><th>Linux</th><th>Ancien Linux</th></tr>
<tr><td>voir son adresse</td><td><code>ipconfig</code></td><td><code>ip addr</code></td><td><code>ifconfig</code></td></tr>
<tr><td>voir les routes</td><td><code>route print</code></td><td><code>ip route</code></td><td><code>route</code></td></tr>
<tr><td>voir la table ARP</td><td><code>arp -a</code></td><td><code>ip neigh</code></td><td><code>arp</code></td></tr>
<tr><td>suivre le chemin</td><td><code>tracert</code></td><td><code>traceroute</code></td><td>idem</td></tr>
<tr><td>voir les ports ouverts</td><td><code>netstat -an</code></td><td><code>ss -tuln</code></td><td><code>netstat</code></td></tr>
<tr><td>interroger le DNS</td><td><code>nslookup</code></td><td><code>dig</code></td><td><code>nslookup</code> (marche toujours)</td></tr></table>
<p>La dernière colonne a son importance. Beaucoup de tutoriels en ligne utilisent encore <code>ifconfig</code>, <code>route</code>, <code>arp</code> et <code>netstat</code>. Ces outils forment le paquet <b>net-tools</b>, que la documentation de Debian qualifie d'<i>obsolete</i>. Leurs remplaçants, <code>ip</code> et <code>ss</code>, forment <b>iproute2</b>. Sur un système récent, les anciens ne sont souvent même pas installés, et tu lis alors :</p>
${sh(`admin@${FR.w}:~$ ifconfig\n-bash: ifconfig: command not found`)}
<p><i>Command not found</i> : « commande introuvable ». Le simulateur ajoute entre parenthèses la commande à essayer, ce qu'un vrai serveur ne fera pas.</p>
<div class="keypoint"><b>À retenir</b><ul>
<li>L'invite dit <b>qui</b> tu es et <b>sur quelle machine</b>.</li>
<li>Lire est libre ; modifier demande <code>sudo</code>.</li>
<li>Pas de message = succès, le plus souvent.</li>
<li>Apprends <code>ip</code> et <code>ss</code> ; reconnais <code>ifconfig</code> et <code>netstat</code> quand tu les croises.</li></ul></div>
${src('Sources :', [['W3Techs, systèmes des sites web', 'https://w3techs.com/technologies/overview/operating_system'], DEBREF, man('sudo', 8)])}` },

    { id: 'ip', title: 'La commande ip : adresses, routes, voisins', html: () => `
<p class="lead">Une seule commande, <code>ip</code>, remplace <code>ipconfig</code>, <code>route</code> et <code>arp</code>. On lui donne un <b>objet</b> (addr, route, neigh) et elle l'affiche.</p>
<h3><code>ip addr</code> : mes adresses</h3>
${IPA(FR.w)}
<p>C'est plus bavard que Windows. Voici ce qui compte :</p>
<ul>
<li><code>lo</code> est l'interface de <b>bouclage</b> (<i>loopback</i>) : la machine qui se parle à elle-même, en <code>127.0.0.1</code>. Elle est toujours là.</li>
<li><code>eth0</code> est la carte réseau. Sur une vraie machine, elle s'appelle souvent plutôt <code>enp0s25</code> ou <code>ens18</code> : le nom dépend de l'emplacement de la carte.</li>
<li><code>UP</code> : l'interface est activée. <code>LOWER_UP</code> : le câble est branché et le lien fonctionne. Débranche-le, et tu liras <code>NO-CARRIER</code> et <code>state DOWN</code>.</li>
<li><code>link/ether</code> : l'adresse <b>MAC</b>, avec des deux-points et non des tirets.</li>
<li><code>inet 192.168.2.10/24</code> : l'adresse IPv4, avec le masque écrit en <b>préfixe</b>. <code>/24</code> équivaut à 255.255.255.0 (chapitre 11).</li>
<li><code>brd</code> : l'adresse de broadcast du réseau.</li>
<li><code>scope global</code> : une adresse utilisable avec les autres machines, contrairement à <code>scope host</code>, valable seulement en interne.</li></ul>
<p>Tout ça s'abrège. <code>ip a</code> suffit, et <code>ip -br a</code> (<i>brief</i>) tient en une ligne par interface :</p>
${sh(`admin@${FR.w}:~$ ip -br a\nlo               UNKNOWN        127.0.0.1/8\neth0             UP             192.168.2.10/24`)}
<p>Ne t'inquiète pas du <code>UNKNOWN</code> de <code>lo</code> : cette interface n'a pas de câble, son état n'a donc pas de sens. C'est normal sur toutes les machines Linux.</p>
<h3><code>ip route</code> : par où ça passe</h3>
${IPR(FR.w)}
<p>Deux lignes, et ce sont exactement les deux cas du chapitre 1 :</p>
<ul>
<li>la seconde : « le réseau 192.168.2.0/24 est directement sur <code>eth0</code> ». <code>proto kernel</code> veut dire que le noyau a créé cette route tout seul, quand l'adresse a été posée. <code>scope link</code> : joignable directement, sans routeur. <code>src</code> : l'adresse source à utiliser ;</li>
<li>la première : « tout le reste passe <b>via</b> 192.168.2.1 ». C'est la passerelle. S'il manque la ligne <code>default</code>, le serveur ne sort pas de son réseau.</li></ul>
<p>Windows écrit <code>0.0.0.0</code> et <code>On-link</code>, Linux écrit <code>default</code> et <code>scope link</code>. L'idée est la même.</p>
<p>Et si tu ne sais pas quelle ligne va servir, demande : <code>ip route get</code> te donne la décision du système pour une destination précise.</p>
${sh(`admin@${FR.w}:~$ ip route get 192.168.1.10\n192.168.1.10 via 192.168.2.1 dev eth0 src 192.168.2.10 uid 1000\n    cache`)}
<h3><code>ip neigh</code> : la table ARP</h3>
${IPN(FR.w)}
<p><i>Neighbour</i> veut dire « voisin ». Tu retrouves le couple IP et MAC (<code>lladdr</code>, adresse de couche liaison). La nouveauté est le dernier mot, l'<b>état</b> de l'entrée :</p>
<table class="cmp"><tr><th>État</th><th>Ce que ça veut dire</th></tr>
<tr><td><code>REACHABLE</code></td><td>confirmée il y a peu (environ 30 secondes par défaut)</td></tr>
<tr><td><code>STALE</code></td><td>toujours utilisable, mais à revérifier à la prochaine utilisation ; rien d'inquiétant</td></tr>
<tr><td><code>INCOMPLETE</code></td><td>question ARP posée, réponse attendue</td></tr>
<tr><td class="ko"><code>FAILED</code></td><td>personne n'a répondu : machine éteinte, mauvaise adresse, câble ou VLAN (le simulateur n'affiche pas cet état)</td></tr></table>
<div class="tryit"><b>🛠️ À essayer</b><p>Dans n'importe quel réseau avec un serveur, ouvre son terminal et tape <code>ip -br a</code>, <code>ip r</code>, puis <code>ip n</code>. Compare avec un PC voisin : <code>ipconfig</code>, <code>route print</code>, <code>arp -a</code>. Retrouve chaque information d'un côté et de l'autre.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li><code>ip a</code>, <code>ip r</code>, <code>ip n</code> : adresses, routes, voisins.</li>
<li>Le masque s'écrit en préfixe, la passerelle est la ligne <code>default via</code>.</li>
<li><code>STALE</code> est normal ; <code>FAILED</code> est une panne.</li></ul></div>
${src('Sources :', [man('ip-address', 8), man('ip-route', 8), man('ip-neighbour', 8), man('arp', 7)])}` },

    { id: 'reach', title: 'ping et traceroute, version Linux', html: () => `
<p class="lead">Mêmes protocoles, mêmes idées, mais trois différences qui piègent tous ceux qui viennent de Windows.</p>
<h3>Le ping qui ne s'arrête pas</h3>
<p>Sous Windows, <code>ping</code> envoie 4 paquets. Sous Linux, il continue <b>jusqu'à ce que tu l'arrêtes</b> avec <b>Ctrl+C</b>. Pour en choisir le nombre, c'est <code>-c</code> (<i>count</i>) :</p>
${PING(FR.w)}
<ul>
<li><code>56(84) bytes</code> : 56 octets de données, 84 avec les en-têtes (8 pour ICMP, 20 pour IP).</li>
<li><code>icmp_seq</code> : le numéro du paquet. Un trou dans la suite, et tu sais lequel s'est perdu.</li>
<li><code>ttl=63</code> : parti de 64, un routeur traversé.</li>
<li><code>mdev</code> : l'écart-type des temps. Plus il est grand, plus la liaison est irrégulière, ce qui gêne surtout la voix et la vidéo.</li></ul>
<p class="small">Les temps du simulateur sont ralentis exprès pour que tu voies passer les paquets. En réalité, sur un réseau local, on est souvent sous la milliseconde.</p>
<div class="warn"><b>Les mêmes lettres, un autre sens</b><br>Sous Windows, <code>ping -n 10</code> envoie 10 pings et <code>ping -t</code> continue sans fin. Sous Linux, <code>-n</code> veut dire « ne cherche pas les noms » et <code>-t</code> règle le <b>TTL</b>. Retiens plutôt <code>-c</code>.</div>
<h3>Quand ça échoue</h3>
${PINGKO(FR.w)}
<p>L'adresse après <code>From</code> est celle du serveur lui-même : son ARP n'a reçu aucune réponse, exactement comme au chapitre 4. Mais regarde le bilan : <code>0 received, +2 errors, 100% packet loss</code>. Là où Windows compte ces messages comme reçus et annonce « 0% loss », Linux les compte à part, en <b>erreurs</b>. Son résumé est donc plus fiable.</p>
<table class="cmp"><tr><th>Ce que tu lis</th><th>Ce que ça veut dire</th><th>Sous Windows</th></tr>
<tr><td>aucune ligne, puis <code>100% packet loss</code></td><td>aucune réponse : route de retour absente, pare-feu… Linux <b>n'écrit rien</b> pour un paquet sans réponse</td><td><code>Request timed out.</code></td></tr>
<tr><td><code>Destination Host Unreachable</code></td><td>l'ARP a échoué, sur ta machine ou sur le routeur nommé après <code>From</code></td><td>même message</td></tr>
<tr><td><code>Destination Net Unreachable</code></td><td>le routeur nommé après <code>From</code> n'a pas de route</td><td>même message</td></tr>
<tr><td><code>Time to live exceeded</code></td><td>le TTL est tombé à 0 en chemin, souvent à cause d'une boucle</td><td><code>TTL expired in transit.</code></td></tr>
<tr><td><code>ping: connect: Network is unreachable</code></td><td>ton serveur n'a <b>aucune route</b> vers cette adresse : rien n'est parti</td><td><code>General failure.</code></td></tr>
<tr><td><code>Name or service not known</code></td><td>le DNS a répondu : ce nom n'existe pas</td><td rowspan="2"><code>could not find host</code></td></tr>
<tr><td><code>Temporary failure in name resolution</code></td><td>le serveur DNS n'a pas répondu, ou aucun n'est configuré</td></tr></table>
<p>Les deux dernières lignes sont un vrai progrès : Windows donne un seul message là où Linux distingue « ce nom n'existe pas » et « je n'ai pas pu demander ».</p>
<h3><code>traceroute</code></h3>
${TRACE(FR.w)}
<p>Trois sondes par saut et 30 sauts au maximum, comme <code>tracert</code>. Un saut muet s'affiche <code>* * *</code>. Après un temps, <code>!N</code> signifie réseau injoignable et <code>!H</code> machine injoignable.</p>
<p>La différence est invisible à l'écran : par défaut, Linux n'envoie pas des pings mais de petits paquets <b>UDP</b>, vers des ports peu probables à partir de 33434. Le principe du TTL ne change pas. À l'arrivée, le port est fermé et la machine répond « port injoignable » : c'est à ça que <code>traceroute</code> reconnaît la fin du trajet.</p>
<p>Conséquence pratique : un pare-feu peut bloquer l'UDP et laisser passer l'ICMP, ou l'inverse. Si <code>traceroute</code> ne montre que des étoiles alors que le ping passe, essaie <code>sudo traceroute -I</code>, qui utilise des pings comme Windows.</p>
<div class="tryit"><b>🛠️ À essayer</b><p>Lance <code>traceroute</code> depuis un serveur vers un PC d'un autre réseau, puis ouvre l'onglet <b>Échanges</b> du serveur. Tu verras partir de l'UDP et revenir des erreurs ICMP. Recommence avec <code>-I</code> : tout passe en ICMP.</p></div>
<div class="keypoint"><b>À retenir</b><ul>
<li><code>ping -c 4</code>, sinon Ctrl+C.</li>
<li>Linux se tait quand rien ne répond : c'est le pourcentage de perte qui parle.</li>
<li><code>Network is unreachable</code> = regarde d'abord <code>ip route</code>.</li>
<li><code>traceroute</code> sonde en UDP, <code>traceroute -I</code> en ICMP.</li></ul></div>
${src('Sources :', [man('ping', 8), man('traceroute', 8), ['code source de ping (iputils)', 'https://github.com/iputils/iputils/blob/master/ping/ping.c'], man('getaddrinfo', 3)])}` },

    { id: 'ports', title: 'ss et systemctl : qui écoute ?', html: () => `
<p class="lead">« Connexion refusée » : la machine répond, mais aucun programme n'attend sur ce port (chapitre 8). Depuis le client, tu ne peux pas en savoir plus. Depuis le serveur, une commande suffit.</p>
<h3>La liste des ports en écoute</h3>
${SS(FR.w)}
<p>Les options se combinent :</p>
<ul>
<li><code>-t</code> : TCP (<code>-u</code> pour UDP) ;</li>
<li><code>-l</code> : seulement les ports en écoute (<i>listening</i>). Sans cette option, <code>ss</code> montre les connexions déjà établies ;</li>
<li><code>-n</code> : les numéros, pas les noms (<code>80</code> et non <code>http</code>) ;</li>
<li><code>-p</code> : le programme. Il faut <code>sudo</code> pour voir ceux des autres utilisateurs.</li></ul>
<p>Lis la ligne de gauche à droite : <code>LISTEN</code>, en attente de clients ; <code>0.0.0.0:80</code>, sur le port 80 ; <code>nginx</code>, le serveur web, est derrière. Pour un port en écoute, <code>Recv-Q</code> est le nombre de connexions qui attendent que le programme les prenne, et <code>Send-Q</code> le maximum de cette file d'attente. Un <code>Recv-Q</code> qui reste élevé indique un programme débordé.</p>
<h3>L'adresse locale change tout</h3>
<table class="cmp"><tr><th>Adresse locale</th><th>Qui peut se connecter</th></tr>
<tr><td><code>0.0.0.0:80</code></td><td>tout le monde : le programme écoute sur <b>toutes</b> les adresses de la machine</td></tr>
<tr><td><code>192.168.2.10:80</code></td><td>ceux qui visent cette adresse-là</td></tr>
<tr><td class="ko"><code>127.0.0.1:80</code></td><td><b>seulement la machine elle-même</b></td></tr></table>
<p>La dernière ligne est un grand classique. L'administrateur teste son site depuis le serveur, ça marche. Les clients, eux, reçoivent « connexion refusée ». Rien à voir avec le réseau : le programme est réglé pour n'écouter que la machine locale. C'est d'ailleurs souvent voulu, par exemple pour une base de données qui ne doit pas être exposée.</p>
<p>Voici un serveur qui fait DNS et DHCP. En UDP, il n'y a pas de connexion, donc pas de <code>LISTEN</code> : l'état s'écrit <code>UNCONN</code>.</p>
${SSU(FR.l)}
<p>Le port 53 est le DNS, le 67 le DHCP : tu connais ces numéros depuis le chapitre 8. <span class="small">(Un vrai serveur DNS écoute aussi en TCP sur le port 53. Celui du simulateur ne parle qu'UDP.)</span></p>
<h3><code>systemctl</code> : démarrer et arrêter un service</h3>
<p>Un <b>service</b> est un programme qui tourne en arrière-plan, sans fenêtre. Sur la plupart des Linux actuels, c'est <b>systemd</b> qui les gère, et on lui parle avec <code>systemctl</code> :</p>
${STATUS(FR.w)}
<p><code>inactive (dead)</code> : le serveur web est arrêté. Pas de programme, donc pas de port ouvert, donc connexion refusée. On le démarre, puis on vérifie :</p>
${sh(`admin@${FR.w}:~$ sudo systemctl start nginx\nadmin@${FR.w}:~$ ss -tln\nState    Recv-Q  Send-Q      Local Address:Port     Peer Address:Port\nLISTEN   0       511                 0.0.0.0:80             0.0.0.0:*`)}
<ul>
<li><code>start</code>, <code>stop</code>, <code>restart</code> agissent <b>maintenant</b> ;</li>
<li><code>enable</code> fait démarrer le service <b>à chaque allumage</b>. Ce sont deux choses différentes : un service démarré mais pas activé ne reviendra pas après un redémarrage.</li></ul>
<div class="tryit"><b>🎯 Exercice 1 : le port fermé</b><p>Alice ne peut plus ouvrir le site : connexion refusée. Trouve pourquoi depuis le serveur web, et répare sans toucher à la souris.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li><code>sudo ss -tlnp</code> : quels ports TCP écoutent, et pour quel programme.</li>
<li><code>0.0.0.0</code> = ouvert à tous ; <code>127.0.0.1</code> = local seulement.</li>
<li>Connexion refusée ? Vérifie le service (<code>systemctl status</code>), puis le port (<code>ss</code>).</li></ul></div>
${src('Sources :', [man('ss', 8), man('ip', 7), man('listen', 2), man('systemctl', 1)])}
<div data-quiz></div>`, quiz: quizPortsFr },

    { id: 'curl', title: 'curl : tester un site sans navigateur', html: () => `
<p class="lead">Le serveur n'a pas d'écran, donc pas de navigateur. Pour savoir si un site répond, on utilise <code>curl</code>, qui envoie une requête HTTP et affiche la réponse telle quelle.</p>
<h3>La page brute</h3>
${sh(`admin@${FR.a}:~$ curl http://${FR.d}\n${FR.page}`)}
<p>C'est le code HTML que ton navigateur reçoit avant de le mettre en forme. Pour un test, c'est parfait : la page est arrivée, donc le DNS, le réseau, le port et le serveur web fonctionnent tous.</p>
<h3>Seulement les en-têtes : <code>-I</code></h3>
${CURLI(FR.a, FR.d, FR.len)}
<p>Souvent, le contenu ne t'intéresse pas. Tu veux le <b>code de statut</b> (chapitre 9) : 200, tout va bien ; 404, la page n'existe pas ; 500, le serveur a planté. L'option <code>-I</code> envoie une requête <code>HEAD</code>, qui demande les en-têtes sans la page.</p>
<h3>Toute la conversation : <code>-v</code></h3>
${CURLV(FR.a, FR.d, FR.page, FR.len)}
<p>C'est l'option du dépannage (<i>verbose</i>, bavard). Le premier caractère dit qui parle :</p>
<ul>
<li><code>*</code> : <code>curl</code> raconte ce qu'il fait. On voit l'adresse trouvée par le DNS, puis la connexion TCP ;</li>
<li><code>&gt;</code> : ce que <code>curl</code> <b>envoie</b>. Tu reconnais la requête du chapitre 9, avec son en-tête <code>Host</code> ;</li>
<li><code>&lt;</code> : ce que le serveur <b>répond</b>.</li></ul>
<h3>Lire les erreurs</h3>
<p>Quand ça échoue, <code>curl</code> donne un numéro. Trois suffisent pour presque tout :</p>
<table class="cmp"><tr><th>Message</th><th>Étape en panne</th><th>Suite de l'enquête</th></tr>
<tr><td><code>curl: (6) Could not resolve host</code></td><td>le <b>DNS</b> : le nom n'a pas pu être traduit</td><td><code>dig</code>, <code>/etc/resolv.conf</code> (leçon suivante)</td></tr>
<tr><td><code>curl: (7) Failed to connect</code></td><td>la <b>connexion TCP</b> : port fermé, machine ou réseau injoignable</td><td><code>ping</code>, puis <code>ss</code> sur le serveur visé</td></tr>
<tr><td><code>curl: (28) …</code></td><td>le <b>délai</b> est écoulé sans réponse : souvent un pare-feu qui jette en silence</td><td>le pare-feu et la route de retour</td></tr></table>
<p>Et s'il n'y a pas d'erreur mais un <code>404</code> ? Alors le réseau va très bien : c'est le serveur web qui te parle, et la demande qui est à revoir.</p>
<p>Pour distinguer les cas, compare avec un test <b>depuis le serveur lui-même</b> : <code>curl http://localhost</code>. S'il marche en local et pas à distance, le site tourne, et le problème est entre les deux (réseau, pare-feu, ou écoute sur 127.0.0.1).</p>
<div class="reallife"><b>🏡 Sur ton ordinateur</b><br><code>curl</code> est aussi fourni avec Windows 10 et 11 et avec macOS. Essaie <code>curl -I https://wikipedia.org</code> : tu liras un code de redirection (301, vers www.wikipedia.org), que le navigateur suit sans te le dire.</div>
<div class="tryit"><b>🎯 Exercice 2 : le site sans navigateur</b><p>Depuis le serveur d'administration, obtiens une page, des en-têtes, un 404 et un refus, uniquement avec <code>curl</code>.</p><button class="primary" data-ex="2">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li><code>curl</code> : la page. <code>curl -I</code> : les en-têtes. <code>curl -v</code> : toute la conversation.</li>
<li>6 = DNS, 7 = connexion, 28 = délai.</li>
<li>Un 404 prouve que le réseau fonctionne.</li></ul></div>
${src('Sources :', [['manuel de curl', 'https://curl.se/docs/manpage.html'], ['Everything curl, codes de sortie', 'https://everything.curl.dev/cmdline/exitcode.html']])}` },

    { id: 'dig', title: 'dig et resolv.conf : le DNS en détail', html: () => `
<p class="lead"><code>nslookup</code> te donne une adresse. <code>dig</code> te montre la réponse DNS entière : qui a répondu, avec quel statut, et pour combien de temps.</p>
<h3>Quel serveur DNS est utilisé ?</h3>
${sh(`admin@${FR.a}:~$ cat /etc/resolv.conf\nnameserver 192.168.1.3`)}
<p>Sous Linux, presque tous les réglages sont des <b>fichiers texte</b>. <code>cat</code> affiche leur contenu. Celui-ci donne l'adresse des serveurs DNS, un par ligne, trois au maximum ; ils sont essayés dans l'ordre.</p>
<div class="reallife"><b>🏢 Dans la vraie vie</b><br>Sous Ubuntu notamment, tu liras souvent <code>nameserver 127.0.0.53</code>. Ce n'est pas une erreur : un petit service local, <b>systemd-resolved</b>, reçoit les questions et les transmet au vrai serveur. Pour connaître ce dernier, tape <code>resolvectl status</code>.</div>
<h3>Lire une réponse de <code>dig</code></h3>
${DIG(FR.a, FR.d)}
<p>Ça fait peur la première fois. Tu n'as que quatre endroits à regarder :</p>
<ol class="steps">
<li><b><code>status</code></b>, le verdict. <code>NOERROR</code> : pas d'erreur. <code>NXDOMAIN</code> : ce nom n'existe pas.</li>
<li><b><code>ANSWER SECTION</code></b>, la réponse. De gauche à droite : le nom, <b>3600</b> le TTL en secondes (la durée pendant laquelle on peut garder la réponse en cache), <code>IN</code> pour Internet, <code>A</code> le type, puis l'adresse.</li>
<li><b><code>SERVER</code></b>, celui qui a répondu. Ne saute jamais cette ligne : on interroge souvent un autre serveur que celui qu'on croit.</li>
<li><b><code>flags</code></b>, les indicateurs. <code>aa</code> (<i>authoritative answer</i>) : ce serveur gère lui-même la zone, il ne répète pas la réponse d'un autre. <code>rd</code> : tu demandais une recherche récursive. S'il manque <code>ra</code>, le serveur n'en fait pas, d'où l'avertissement <i>recursion requested but not available</i>. C'est normal pour un serveur faisant seulement autorité, comme ceux du simulateur.</li></ol>
<p>Attention au premier point : <code>NOERROR</code> avec <code>ANSWER: 0</code> est possible. Le nom existe, mais pas pour le type demandé.</p>
<p>Et s'il n'y a pas de réponse du tout, le serveur ne s'est pas prononcé. C'est une panne, pas un « non » :</p>
${sh(`;; communications error to 192.168.1.77#53: timed out\n;; no servers could be reached`)}
<h3>L'arme secrète : choisir le serveur avec <code>@</code></h3>
<p><code>dig @192.168.1.2 ${FR.d}</code> pose la question à ce serveur-là, sans tenir compte de <code>resolv.conf</code>. Et <code>+short</code> ne garde que l'adresse. Avec les deux, comparer des serveurs prend dix secondes :</p>
${sh(`admin@${FR.a}:~$ dig @192.168.1.2 +short ${FR.d}\n192.168.1.31\nadmin@${FR.a}:~$ dig @192.168.1.3 +short ${FR.d}\n192.168.1.30`)}
<p>Deux serveurs, deux réponses. L'un des deux est périmé. Voilà l'explication du fameux « chez moi ça marche, pas chez lui » après le déménagement d'un site.</p>
<h3>Changer de serveur DNS</h3>
${sh(`admin@${FR.a}:~$ echo "nameserver 192.168.1.2" | sudo tee /etc/resolv.conf\nnameserver 192.168.1.2`)}
<p><code>echo</code> produit le texte, la barre <code>|</code> le passe à la commande suivante, et <code>tee</code> l'écrit dans le fichier (en remplaçant son contenu) tout en l'affichant. Pourquoi pas simplement <code>sudo echo … &gt; fichier</code> ? Parce que le <code>&gt;</code> est exécuté par ton terminal, sans les droits de <code>sudo</code> : tu obtiendrais <i>Permission denied</i>.</p>
<p class="small">Sur un vrai serveur, ce fichier est souvent réécrit par le client DHCP ou par systemd-resolved. Le changement durable se fait alors dans la configuration réseau, qu'on voit dans la leçon suivante.</p>
<div class="tryit"><b>🎯 Exercice 3 : deux DNS, deux réponses</b><p>Le site a changé de serveur, et le tien est injoignable. Un des deux DNS n'a pas été mis à jour. Trouve lequel, et corrige.</p><button class="primary" data-ex="3">Charger l'exercice</button></div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Le serveur DNS est écrit dans <code>/etc/resolv.conf</code>.</li>
<li>Dans <code>dig</code>, lis <b>status</b>, <b>ANSWER</b> et <b>SERVER</b>.</li>
<li><code>NXDOMAIN</code> est une réponse ; <code>timed out</code> est une panne.</li>
<li><code>@serveur</code> pour comparer, <code>+short</code> pour aller vite.</li></ul></div>
${src('Sources :', [['dig(1), BIND 9', 'https://manpages.debian.org/trixie/bind9-dnsutils/dig.1.en.html'], ['RFC 1035', 'https://www.rfc-editor.org/rfc/rfc1035'], man('resolv.conf', 5), man('systemd-resolved.service', 8)])}` },

    { id: 'config', title: 'Configurer un serveur au clavier', html: () => `
<p class="lead">Jusqu'ici, tu as réglé les machines à la souris. Sur un serveur distant, tout passe par le terminal. Les trois réglages sont les mêmes qu'au chapitre 1 : une adresse, un masque, une passerelle.</p>
<h3>Changer d'adresse</h3>
${CONF(FR.w)}
<ol class="steps">
<li><code>ip addr del</code> retire l'ancienne adresse. Linux accepte <b>plusieurs adresses</b> sur une même interface : en ajouter une ne remplace donc pas la précédente. (Le simulateur n'en gère qu'une : il te demandera de retirer l'ancienne d'abord.)</li>
<li><code>ip addr add</code> pose la nouvelle. La route vers le réseau local apparaît toute seule.</li>
<li><code>ip route add default via</code> ajoute la passerelle.</li></ol>
<div class="warn"><b>Trois pièges</b><ul>
<li><b>Oublier le <code>/24</code>.</b> Sans préfixe, Linux comprend <code>/32</code> : la machine se croit seule dans son réseau, et ne joint plus personne.</li>
<li><b>La passerelle d'un autre réseau.</b> Elle doit être joignable directement, sinon : <code>Error: Nexthop has invalid gateway.</code> Vérifie d'abord ton adresse.</li>
<li><b>Les routes qui disparaissent.</b> Retirer la dernière adresse d'une interface supprime aussi ses routes, donc la passerelle. Il faut la remettre après.</li></ul></div>
<p>Un conseil qui évite une grosse frayeur : si tu es connecté au serveur <b>à distance</b>, supprimer son adresse coupe ta propre connexion. Prévois un autre accès (écran, console de l'hébergeur) avant de toucher au réseau.</p>
<h3>Temporaire ou permanent ?</h3>
<p>C'est le point le plus important de cette leçon. La commande <code>ip</code> change la configuration <b>immédiatement</b>, mais <b>en mémoire seulement</b>. La documentation d'Ubuntu est claire : ces réglages sont perdus au redémarrage. Parfait pour tester, dangereux si tu t'arrêtes là.</p>
<p>Pour que ça dure, on l'écrit dans un fichier. Lequel ? Cela dépend de la distribution. Avec Ubuntu Server, c'est <b>netplan</b>, dans un fichier du dossier <code>/etc/netplan/</code> :</p>
${NETPLAN}
<p>On y retrouve tout : l'adresse et son préfixe, la route par défaut, le DNS. Les décalages comptent : en YAML, ils indiquent ce qui appartient à quoi. On applique ensuite avec <code>sudo netplan apply</code>.</p>
<p>Sous Debian, la méthode classique est le fichier <code>/etc/network/interfaces</code>, avec les mêmes informations sous une autre forme. Les outils varient, les réglages jamais.</p>
<p class="small">Dans le simulateur, les machines ne redémarrent pas : ce que tu tapes reste. Ces fichiers n'y existent pas, cette partie est à connaître pour la vraie vie.</p>
<h3>La méthode complète</h3>
<p>Voici le chapitre 14 traduit en Linux. Du bas vers le haut :</p>
<table class="cmp"><tr><th>Question</th><th>Commande</th><th>Tu veux voir</th></tr>
<tr><td>Câble et adresse ?</td><td><code>ip -br a</code></td><td><code>UP</code>, la bonne adresse et le bon préfixe</td></tr>
<tr><td>Passerelle ?</td><td><code>ip r</code></td><td>une ligne <code>default via</code></td></tr>
<tr><td>Le réseau passe ?</td><td><code>ping -c 4 &lt;passerelle&gt;</code>, puis plus loin</td><td><code>0% packet loss</code></td></tr>
<tr><td>Le nom ?</td><td><code>dig &lt;nom&gt;</code></td><td><code>NOERROR</code> et la bonne adresse</td></tr>
<tr><td>Le service ?</td><td><code>systemctl status</code>, <code>ss -tln</code></td><td><code>active (running)</code>, le port en <code>LISTEN</code></td></tr>
<tr><td>Le site ?</td><td><code>curl -I http://localhost</code>, puis depuis un client</td><td><code>200 OK</code></td></tr></table>
<div class="tryit"><b>🎯 Exercice 4 : le serveur à réparer au clavier</b><p>Un serveur vient d'être installé à la va-vite. Il a trois défauts. Répare-le entièrement depuis son terminal, jusqu'à ce qu'Alice ouvre le site.</p><button class="primary" data-ex="4">Charger l'exercice</button></div>
<div class="keypoint"><b>Résumé du chapitre</b><ul>
<li>Les notions de réseau sont les mêmes partout ; seules les commandes changent.</li>
<li>Regarder : <code>ip a</code>, <code>ip r</code>, <code>ip n</code>, <code>ss</code>, <code>dig</code>, <code>curl</code>.</li>
<li>Modifier : <code>sudo ip addr add</code>, <code>sudo ip route add</code>, <code>sudo systemctl start</code>.</li>
<li><code>ip</code> est temporaire ; un fichier de configuration est permanent.</li></ul></div>
${src('Sources :', [UBUNTU, ['interfaces(5), Debian', 'https://manpages.debian.org/trixie/ifupdown/interfaces.5.en.html'], man('ip-address', 8), man('ip-route', 8)])}
<div data-quiz></div>`, quiz: quizEndFr },
  ],
  en: [
    { id: 'shell', title: 'Why Linux, and how to talk to it', html: () => `
<p class="lead">So far, you've diagnosed networks from PCs running Windows. But at the other end of the cable, the machine that answers very often runs Linux. The ideas you know don't change. The commands do.</p>
<p>The W3Techs site publishes statistics on web servers: in December 2026, among the sites whose system it knows, <b>92.5%</b> run on a system of the Unix family, which Linux belongs to. If you work in networking or hosting one day, you'll connect to Linux machines, usually with no screen and no mouse: just a terminal.</p>
<p>The simulator does the same: <b>every server now has a Linux terminal</b>, while PCs and laptops keep their Windows prompt. The outputs are modelled on <b>Debian 13</b>, a distribution widely used on servers.</p>
<h3>Reading the prompt</h3>
${sh(`admin@${EN.w}:~$ hostname\n${EN.w}`)}
<ul>
<li><code>admin</code>: the logged-in user.</li>
<li><code>${EN.w}</code>: the machine's name. Always look at it before typing a command: with several servers open at once, everyone ends up in the wrong window sooner or later.</li>
<li><code>~</code>: the current folder, here your home folder.</li>
<li><code>$</code>: you're an ordinary user. The administrator, called <b>root</b>, gets a <code>#</code> instead.</li></ul>
<h3><code>sudo</code>: acting as administrator</h3>
<p>Anyone may look at the configuration. <b>Changing</b> it takes root's rights. You then put <code>sudo</code> in front of the command, and only that command runs as administrator. Without it, the system refuses:</p>
${sh(`admin@${EN.w}:~$ ip addr add 192.168.2.20/24 dev eth0\nRTNETLINK answers: Operation not permitted`)}
<p>On a real machine, <code>sudo</code> usually asks for your password; the simulator skips that.</p>
<h3>Two habits to pick up</h3>
<ul>
<li><b>Silence is a good sign.</b> Many Linux commands print nothing when they succeed. If the prompt comes back with no message, it's done. Then check with a reading command.</li>
<li><b>Case matters.</b> <code>ping -c</code> and <code>ping -C</code> are two different options.</li></ul>
<h3>The Windows → Linux dictionary</h3>
<table class="cmp"><tr><th>To…</th><th>Windows</th><th>Linux</th><th>Older Linux</th></tr>
<tr><td>see your address</td><td><code>ipconfig</code></td><td><code>ip addr</code></td><td><code>ifconfig</code></td></tr>
<tr><td>see the routes</td><td><code>route print</code></td><td><code>ip route</code></td><td><code>route</code></td></tr>
<tr><td>see the ARP table</td><td><code>arp -a</code></td><td><code>ip neigh</code></td><td><code>arp</code></td></tr>
<tr><td>follow the path</td><td><code>tracert</code></td><td><code>traceroute</code></td><td>same</td></tr>
<tr><td>see open ports</td><td><code>netstat -an</code></td><td><code>ss -tuln</code></td><td><code>netstat</code></td></tr>
<tr><td>query the DNS</td><td><code>nslookup</code></td><td><code>dig</code></td><td><code>nslookup</code> (still works)</td></tr></table>
<p>The last column matters. Many online tutorials still use <code>ifconfig</code>, <code>route</code>, <code>arp</code> and <code>netstat</code>. Those tools make up the <b>net-tools</b> package, which Debian's documentation calls <i>obsolete</i>. Their replacements, <code>ip</code> and <code>ss</code>, make up <b>iproute2</b>. On a recent system the old ones often aren't even installed, and you read:</p>
${sh(`admin@${EN.w}:~$ ifconfig\n-bash: ifconfig: command not found`)}
<p>The simulator adds the command to try in brackets, which a real server won't do.</p>
<div class="keypoint"><b>Key points</b><ul>
<li>The prompt says <b>who</b> you are and <b>on which machine</b>.</li>
<li>Reading is free; changing takes <code>sudo</code>.</li>
<li>No message usually means success.</li>
<li>Learn <code>ip</code> and <code>ss</code>; recognise <code>ifconfig</code> and <code>netstat</code> when you meet them.</li></ul></div>
${src('Sources:', [['W3Techs, operating systems of websites', 'https://w3techs.com/technologies/overview/operating_system'], DEBREF, man('sudo', 8)])}` },

    { id: 'ip', title: 'The ip command: addresses, routes, neighbours', html: () => `
<p class="lead">A single command, <code>ip</code>, replaces <code>ipconfig</code>, <code>route</code> and <code>arp</code>. You give it an <b>object</b> (addr, route, neigh) and it displays it.</p>
<h3><code>ip addr</code>: my addresses</h3>
${IPA(EN.w)}
<p>It's chattier than Windows. Here's what matters:</p>
<ul>
<li><code>lo</code> is the <b>loopback</b> interface: the machine talking to itself, at <code>127.0.0.1</code>. It's always there.</li>
<li><code>eth0</code> is the network card. On a real machine it's often called <code>enp0s25</code> or <code>ens18</code> instead: the name depends on where the card sits.</li>
<li><code>UP</code>: the interface is enabled. <code>LOWER_UP</code>: the cable is plugged in and the link works. Unplug it and you'll read <code>NO-CARRIER</code> and <code>state DOWN</code>.</li>
<li><code>link/ether</code>: the <b>MAC</b> address, with colons rather than dashes.</li>
<li><code>inet 192.168.2.10/24</code>: the IPv4 address, with the mask written as a <b>prefix</b>. <code>/24</code> is the same as 255.255.255.0 (chapter 11).</li>
<li><code>brd</code>: the network's broadcast address.</li>
<li><code>scope global</code>: an address you can use with other machines, unlike <code>scope host</code>, valid only internally.</li></ul>
<p>All of this can be shortened. <code>ip a</code> is enough, and <code>ip -br a</code> (<i>brief</i>) takes one line per interface:</p>
${sh(`admin@${EN.w}:~$ ip -br a\nlo               UNKNOWN        127.0.0.1/8\neth0             UP             192.168.2.10/24`)}
<p>Don't worry about <code>lo</code> being <code>UNKNOWN</code>: that interface has no cable, so its state is meaningless. It's normal on every Linux machine.</p>
<h3><code>ip route</code>: which way it goes</h3>
${IPR(EN.w)}
<p>Two lines, and they're exactly the two cases from chapter 1:</p>
<ul>
<li>the second one: “network 192.168.2.0/24 is directly on <code>eth0</code>”. <code>proto kernel</code> means the kernel created this route by itself when the address was set. <code>scope link</code>: reachable directly, with no router. <code>src</code>: the source address to use;</li>
<li>the first one: “everything else goes <b>via</b> 192.168.2.1”. That's the gateway. If the <code>default</code> line is missing, the server can't leave its network.</li></ul>
<p>Windows writes <code>0.0.0.0</code> and <code>On-link</code>, Linux writes <code>default</code> and <code>scope link</code>. The idea is the same.</p>
<p>And if you don't know which line will be used, ask: <code>ip route get</code> gives you the system's decision for one destination.</p>
${sh(`admin@${EN.w}:~$ ip route get 192.168.1.10\n192.168.1.10 via 192.168.2.1 dev eth0 src 192.168.2.10 uid 1000\n    cache`)}
<h3><code>ip neigh</code>: the ARP table</h3>
${IPN(EN.w)}
<p>You'll recognise the IP and MAC pair (<code>lladdr</code>, link-layer address). What's new is the last word, the <b>state</b> of the entry:</p>
<table class="cmp"><tr><th>State</th><th>What it means</th></tr>
<tr><td><code>REACHABLE</code></td><td>confirmed recently (about 30 seconds by default)</td></tr>
<tr><td><code>STALE</code></td><td>still usable, but to be rechecked the next time it's used; nothing to worry about</td></tr>
<tr><td><code>INCOMPLETE</code></td><td>ARP question asked, waiting for the answer</td></tr>
<tr><td class="ko"><code>FAILED</code></td><td>nobody answered: machine off, wrong address, cable or VLAN (the simulator doesn't show this state)</td></tr></table>
<div class="tryit"><b>🛠️ Try it</b><p>In any network with a server, open its terminal and type <code>ip -br a</code>, <code>ip r</code>, then <code>ip n</code>. Compare with a nearby PC: <code>ipconfig</code>, <code>route print</code>, <code>arp -a</code>. Find each piece of information on both sides.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li><code>ip a</code>, <code>ip r</code>, <code>ip n</code>: addresses, routes, neighbours.</li>
<li>The mask is written as a prefix, the gateway is the <code>default via</code> line.</li>
<li><code>STALE</code> is normal; <code>FAILED</code> is a fault.</li></ul></div>
${src('Sources:', [man('ip-address', 8), man('ip-route', 8), man('ip-neighbour', 8), man('arp', 7)])}` },

    { id: 'reach', title: 'ping and traceroute, the Linux way', html: () => `
<p class="lead">Same protocols, same ideas, but three differences that catch everyone coming from Windows.</p>
<h3>The ping that never stops</h3>
<p>On Windows, <code>ping</code> sends 4 packets. On Linux it goes on <b>until you stop it</b> with <b>Ctrl+C</b>. To choose how many, use <code>-c</code> (<i>count</i>):</p>
${PING(EN.w)}
<ul>
<li><code>56(84) bytes</code>: 56 bytes of data, 84 with the headers (8 for ICMP, 20 for IP).</li>
<li><code>icmp_seq</code>: the packet's number. If there's a gap in the series, you know which one was lost.</li>
<li><code>ttl=63</code>: started at 64, crossed one router.</li>
<li><code>mdev</code>: the standard deviation of the times. The larger it is, the more irregular the link, which mostly hurts voice and video.</li></ul>
<p class="small">The simulator's times are slowed down on purpose so you can watch the packets. In reality, a local network is often under a millisecond.</p>
<div class="warn"><b>Same letters, different meaning</b><br>On Windows, <code>ping -n 10</code> sends 10 pings and <code>ping -t</code> runs forever. On Linux, <code>-n</code> means “don't look up names” and <code>-t</code> sets the <b>TTL</b>. Remember <code>-c</code> instead.</div>
<h3>When it fails</h3>
${PINGKO(EN.w)}
<p>The address after <code>From</code> is the server's own: its ARP got no answer, exactly as in chapter 4. But look at the summary: <code>0 received, +2 errors, 100% packet loss</code>. Where Windows counts these messages as received and reports “0% loss”, Linux counts them separately, as <b>errors</b>. Its summary is therefore more trustworthy.</p>
<table class="cmp"><tr><th>What you read</th><th>What it means</th><th>On Windows</th></tr>
<tr><td>no lines at all, then <code>100% packet loss</code></td><td>no answer: missing return route, firewall… Linux <b>prints nothing</b> for an unanswered packet</td><td><code>Request timed out.</code></td></tr>
<tr><td><code>Destination Host Unreachable</code></td><td>ARP failed, on your machine or on the router named after <code>From</code></td><td>same message</td></tr>
<tr><td><code>Destination Net Unreachable</code></td><td>the router named after <code>From</code> has no route</td><td>same message</td></tr>
<tr><td><code>Time to live exceeded</code></td><td>the TTL reached 0 on the way, often because of a loop</td><td><code>TTL expired in transit.</code></td></tr>
<tr><td><code>ping: connect: Network is unreachable</code></td><td>your server has <b>no route</b> to that address: nothing was sent</td><td><code>General failure.</code></td></tr>
<tr><td><code>Name or service not known</code></td><td>the DNS answered: this name doesn't exist</td><td rowspan="2"><code>could not find host</code></td></tr>
<tr><td><code>Temporary failure in name resolution</code></td><td>the DNS server didn't answer, or none is configured</td></tr></table>
<p>The last two lines are a real improvement: Windows gives a single message where Linux separates “this name doesn't exist” from “I couldn't ask”.</p>
<h3><code>traceroute</code></h3>
${TRACE(EN.w)}
<p>Three probes per hop and 30 hops at most, like <code>tracert</code>. A silent hop shows as <code>* * *</code>. After a time, <code>!N</code> means network unreachable and <code>!H</code> host unreachable.</p>
<p>The difference can't be seen on screen: by default Linux doesn't send pings but small <b>UDP</b> packets, to unlikely ports starting at 33434. The TTL principle is unchanged. On arrival the port is closed and the machine answers “port unreachable”: that's how <code>traceroute</code> knows it has reached the end.</p>
<p>In practice: a firewall may block UDP and let ICMP through, or the other way round. If <code>traceroute</code> shows only stars while ping works, try <code>sudo traceroute -I</code>, which uses pings like Windows.</p>
<div class="tryit"><b>🛠️ Try it</b><p>Run <code>traceroute</code> from a server to a PC on another network, then open the server's <b>Exchanges</b> tab. You'll see UDP leaving and ICMP errors coming back. Do it again with <code>-I</code>: everything is ICMP.</p></div>
<div class="keypoint"><b>Key points</b><ul>
<li><code>ping -c 4</code>, otherwise Ctrl+C.</li>
<li>Linux stays silent when nothing answers: the loss percentage does the talking.</li>
<li><code>Network is unreachable</code> = look at <code>ip route</code> first.</li>
<li><code>traceroute</code> probes with UDP, <code>traceroute -I</code> with ICMP.</li></ul></div>
${src('Sources:', [man('ping', 8), man('traceroute', 8), ['ping source code (iputils)', 'https://github.com/iputils/iputils/blob/master/ping/ping.c'], man('getaddrinfo', 3)])}` },

    { id: 'ports', title: 'ss and systemctl: who is listening?', html: () => `
<p class="lead">“Connection refused”: the machine answers, but no program is waiting on that port (chapter 8). From the client, you can't learn more. From the server, one command is enough.</p>
<h3>The list of listening ports</h3>
${SS(EN.w)}
<p>The options combine:</p>
<ul>
<li><code>-t</code>: TCP (<code>-u</code> for UDP);</li>
<li><code>-l</code>: only <i>listening</i> ports. Without it, <code>ss</code> shows connections already established;</li>
<li><code>-n</code>: numbers, not names (<code>80</code> rather than <code>http</code>);</li>
<li><code>-p</code>: the program. You need <code>sudo</code> to see other users' programs.</li></ul>
<p>Read the line from left to right: <code>LISTEN</code>, waiting for clients; <code>0.0.0.0:80</code>, on port 80; <code>nginx</code>, the web server, is behind it. For a listening port, <code>Recv-Q</code> is the number of connections waiting for the program to pick them up, and <code>Send-Q</code> the maximum size of that queue. A <code>Recv-Q</code> that stays high points to an overwhelmed program.</p>
<h3>The local address changes everything</h3>
<table class="cmp"><tr><th>Local address</th><th>Who can connect</th></tr>
<tr><td><code>0.0.0.0:80</code></td><td>everyone: the program listens on <b>all</b> the machine's addresses</td></tr>
<tr><td><code>192.168.2.10:80</code></td><td>those who target that address</td></tr>
<tr><td class="ko"><code>127.0.0.1:80</code></td><td><b>only the machine itself</b></td></tr></table>
<p>The last line is a great classic. The administrator tests the site from the server, and it works. Clients get “connection refused”. It has nothing to do with the network: the program is set to listen to the local machine only. That's often on purpose, for instance for a database that mustn't be exposed.</p>
<p>Here's a server doing DNS and DHCP. UDP has no connections, hence no <code>LISTEN</code>: the state reads <code>UNCONN</code>.</p>
${SSU(EN.l)}
<p>Port 53 is DNS and 67 is DHCP: you've known these numbers since chapter 8. <span class="small">(A real DNS server also listens on TCP port 53. The simulator's only speaks UDP.)</span></p>
<h3><code>systemctl</code>: starting and stopping a service</h3>
<p>A <b>service</b> is a program running in the background, with no window. On most current Linux systems <b>systemd</b> manages them, and you talk to it with <code>systemctl</code>:</p>
${STATUS(EN.w)}
<p><code>inactive (dead)</code>: the web server is stopped. No program, so no open port, so connection refused. Start it, then check:</p>
${sh(`admin@${EN.w}:~$ sudo systemctl start nginx\nadmin@${EN.w}:~$ ss -tln\nState    Recv-Q  Send-Q      Local Address:Port     Peer Address:Port\nLISTEN   0       511                 0.0.0.0:80             0.0.0.0:*`)}
<ul>
<li><code>start</code>, <code>stop</code>, <code>restart</code> act <b>now</b>;</li>
<li><code>enable</code> makes the service start <b>at every boot</b>. These are two different things: a service that's started but not enabled won't come back after a reboot.</li></ul>
<div class="tryit"><b>🎯 Exercise 1: the closed port</b><p>Alice can no longer open the site: connection refused. Find out why from the web server, and fix it without touching the mouse.</p><button class="primary" data-ex="1">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li><code>sudo ss -tlnp</code>: which TCP ports are listening, and for which program.</li>
<li><code>0.0.0.0</code> = open to all; <code>127.0.0.1</code> = local only.</li>
<li>Connection refused? Check the service (<code>systemctl status</code>), then the port (<code>ss</code>).</li></ul></div>
${src('Sources:', [man('ss', 8), man('ip', 7), man('listen', 2), man('systemctl', 1)])}
<div data-quiz></div>`, quiz: quizPortsEn },

    { id: 'curl', title: 'curl: testing a site without a browser', html: () => `
<p class="lead">The server has no screen, so no browser. To find out whether a site answers, you use <code>curl</code>, which sends an HTTP request and prints the answer as is.</p>
<h3>The raw page</h3>
${sh(`admin@${EN.a}:~$ curl http://${EN.d}\n${EN.page}`)}
<p>This is the HTML code your browser receives before laying it out. For a test it's perfect: the page arrived, so DNS, network, port and web server all work.</p>
<h3>Headers only: <code>-I</code></h3>
${CURLI(EN.a, EN.d, EN.len)}
<p>Often you don't care about the content. You want the <b>status code</b> (chapter 9): 200, all is well; 404, the page doesn't exist; 500, the server crashed. The <code>-I</code> option sends a <code>HEAD</code> request, which asks for the headers without the page.</p>
<h3>The whole conversation: <code>-v</code></h3>
${CURLV(EN.a, EN.d, EN.page, EN.len)}
<p>This is the troubleshooting option (<i>verbose</i>). The first character says who's talking:</p>
<ul>
<li><code>*</code>: <code>curl</code> tells you what it's doing. You see the address found by DNS, then the TCP connection;</li>
<li><code>&gt;</code>: what <code>curl</code> <b>sends</b>. You'll recognise the request from chapter 9, with its <code>Host</code> header;</li>
<li><code>&lt;</code>: what the server <b>answers</b>.</li></ul>
<h3>Reading the errors</h3>
<p>When it fails, <code>curl</code> gives a number. Three of them cover almost everything:</p>
<table class="cmp"><tr><th>Message</th><th>Step that failed</th><th>Where to look next</th></tr>
<tr><td><code>curl: (6) Could not resolve host</code></td><td><b>DNS</b>: the name couldn't be translated</td><td><code>dig</code>, <code>/etc/resolv.conf</code> (next lesson)</td></tr>
<tr><td><code>curl: (7) Failed to connect</code></td><td>the <b>TCP connection</b>: closed port, unreachable machine or network</td><td><code>ping</code>, then <code>ss</code> on the target server</td></tr>
<tr><td><code>curl: (28) …</code></td><td><b>time</b> ran out with no answer: often a firewall dropping packets silently</td><td>the firewall and the return route</td></tr></table>
<p>And if there's no error but a <code>404</code>? Then the network is fine: the web server is talking to you, and it's your request that needs another look.</p>
<p>To tell the cases apart, compare with a test <b>from the server itself</b>: <code>curl http://localhost</code>. If it works locally but not remotely, the site is running and the problem lies in between (network, firewall, or listening on 127.0.0.1).</p>
<div class="reallife"><b>🏡 On your computer</b><br><code>curl</code> also ships with Windows 10 and 11 and with macOS. Try <code>curl -I https://wikipedia.org</code>: you'll read a redirect code (301, to www.wikipedia.org), which the browser follows without telling you.</div>
<div class="tryit"><b>🎯 Exercise 2: the site without a browser</b><p>From the admin server, get a page, some headers, a 404 and a refusal, using only <code>curl</code>.</p><button class="primary" data-ex="2">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li><code>curl</code>: the page. <code>curl -I</code>: the headers. <code>curl -v</code>: the whole conversation.</li>
<li>6 = DNS, 7 = connection, 28 = timeout.</li>
<li>A 404 proves the network works.</li></ul></div>
${src('Sources:', [['curl manual', 'https://curl.se/docs/manpage.html'], ['Everything curl, exit codes', 'https://everything.curl.dev/cmdline/exitcode.html']])}` },

    { id: 'dig', title: 'dig and resolv.conf: DNS in detail', html: () => `
<p class="lead"><code>nslookup</code> gives you an address. <code>dig</code> shows you the whole DNS answer: who answered, with what status, and for how long.</p>
<h3>Which DNS server is used?</h3>
${sh(`admin@${EN.a}:~$ cat /etc/resolv.conf\nnameserver 192.168.1.3`)}
<p>On Linux, almost every setting is a <b>text file</b>. <code>cat</code> prints its content. This one lists the addresses of the DNS servers, one per line, three at most; they're tried in order.</p>
<div class="reallife"><b>🏢 In real life</b><br>On Ubuntu in particular, you'll often read <code>nameserver 127.0.0.53</code>. It isn't a mistake: a small local service, <b>systemd-resolved</b>, takes the questions and passes them on to the real server. To find out which one, type <code>resolvectl status</code>.</div>
<h3>Reading a <code>dig</code> answer</h3>
${DIG(EN.a, EN.d)}
<p>It's scary the first time. There are only four places to look:</p>
<ol class="steps">
<li><b><code>status</code></b>, the verdict. <code>NOERROR</code>: no error. <code>NXDOMAIN</code>: this name doesn't exist.</li>
<li><b><code>ANSWER SECTION</code></b>, the answer. From left to right: the name, <b>3600</b> the TTL in seconds (how long the answer may be kept in cache), <code>IN</code> for Internet, <code>A</code> the type, then the address.</li>
<li><b><code>SERVER</code></b>, who answered. Never skip this line: you're often querying a different server from the one you think.</li>
<li><b><code>flags</code></b>. <code>aa</code> (<i>authoritative answer</i>): this server manages the zone itself, it isn't repeating someone else's answer. <code>rd</code>: you asked for a recursive search. If <code>ra</code> is missing, the server doesn't do those, hence the warning <i>recursion requested but not available</i>. That's normal for a purely authoritative server, like the simulator's.</li></ol>
<p>Careful with the first point: <code>NOERROR</code> with <code>ANSWER: 0</code> is possible. The name exists, but not for the type you asked for.</p>
<p>And if there's no answer at all, the server hasn't given a verdict. It's a fault, not a “no”:</p>
${sh(`;; communications error to 192.168.1.77#53: timed out\n;; no servers could be reached`)}
<h3>The secret weapon: choosing the server with <code>@</code></h3>
<p><code>dig @192.168.1.2 ${EN.d}</code> asks that particular server, ignoring <code>resolv.conf</code>. And <code>+short</code> keeps only the address. With both, comparing servers takes ten seconds:</p>
${sh(`admin@${EN.a}:~$ dig @192.168.1.2 +short ${EN.d}\n192.168.1.31\nadmin@${EN.a}:~$ dig @192.168.1.3 +short ${EN.d}\n192.168.1.30`)}
<p>Two servers, two answers. One of them is out of date. That explains the famous “it works for me, not for them” after a site has moved.</p>
<h3>Changing the DNS server</h3>
${sh(`admin@${EN.a}:~$ echo "nameserver 192.168.1.2" | sudo tee /etc/resolv.conf\nnameserver 192.168.1.2`)}
<p><code>echo</code> produces the text, the <code>|</code> bar passes it to the next command, and <code>tee</code> writes it to the file (replacing its content) while printing it. Why not simply <code>sudo echo … &gt; file</code>? Because the <code>&gt;</code> is carried out by your terminal, without <code>sudo</code>'s rights: you'd get <i>Permission denied</i>.</p>
<p class="small">On a real server, this file is often rewritten by the DHCP client or by systemd-resolved. The lasting change is then made in the network configuration, covered in the next lesson.</p>
<div class="tryit"><b>🎯 Exercise 3: two DNS servers, two answers</b><p>The site moved to another server, and you can't reach it. One of the two DNS servers wasn't updated. Find which one, and fix it.</p><button class="primary" data-ex="3">Load the exercise</button></div>
<div class="keypoint"><b>Key points</b><ul>
<li>The DNS server is written in <code>/etc/resolv.conf</code>.</li>
<li>In <code>dig</code>, read <b>status</b>, <b>ANSWER</b> and <b>SERVER</b>.</li>
<li><code>NXDOMAIN</code> is an answer; <code>timed out</code> is a fault.</li>
<li><code>@server</code> to compare, <code>+short</code> to go fast.</li></ul></div>
${src('Sources:', [['dig(1), BIND 9', 'https://manpages.debian.org/trixie/bind9-dnsutils/dig.1.en.html'], ['RFC 1035', 'https://www.rfc-editor.org/rfc/rfc1035'], man('resolv.conf', 5), man('systemd-resolved.service', 8)])}` },

    { id: 'config', title: 'Configuring a server from the keyboard', html: () => `
<p class="lead">So far you've set machines up with the mouse. On a remote server, everything goes through the terminal. The three settings are the same as in chapter 1: an address, a mask, a gateway.</p>
<h3>Changing the address</h3>
${CONF('Web-Server')}
<ol class="steps">
<li><code>ip addr del</code> removes the old address. Linux accepts <b>several addresses</b> on one interface, so adding one doesn't replace the previous one. (The simulator only handles one: it will ask you to remove the old one first.)</li>
<li><code>ip addr add</code> sets the new one. The route to the local network appears by itself.</li>
<li><code>ip route add default via</code> adds the gateway.</li></ol>
<div class="warn"><b>Three traps</b><ul>
<li><b>Forgetting the <code>/24</code>.</b> With no prefix, Linux understands <code>/32</code>: the machine thinks it's alone in its network and can't reach anyone.</li>
<li><b>A gateway on another network.</b> It must be directly reachable, otherwise: <code>Error: Nexthop has invalid gateway.</code> Check your address first.</li>
<li><b>Vanishing routes.</b> Removing an interface's last address also deletes its routes, including the gateway. You have to add it again afterwards.</li></ul></div>
<p>A tip that saves a big scare: if you're connected to the server <b>remotely</b>, removing its address cuts your own connection. Have another way in (a screen, the hosting company's console) before touching the network.</p>
<h3>Temporary or permanent?</h3>
<p>This is the most important point of the lesson. The <code>ip</code> command changes the configuration <b>immediately</b>, but <b>only in memory</b>. Ubuntu's documentation is clear: these settings are lost after a reboot. Perfect for testing, dangerous if you stop there.</p>
<p>To make it last, you write it in a file. Which one? That depends on the distribution. On Ubuntu Server it's <b>netplan</b>, in a file in the <code>/etc/netplan/</code> folder:</p>
${NETPLAN}
<p>It's all there: the address and its prefix, the default route, the DNS. Indentation matters: in YAML, it shows what belongs to what. You then apply it with <code>sudo netplan apply</code>.</p>
<p>On Debian, the classic method is the <code>/etc/network/interfaces</code> file, with the same information in another form. The tools vary, the settings never do.</p>
<p class="small">In the simulator, machines never reboot: what you type stays. Those files don't exist there; this part is for real life.</p>
<h3>The complete method</h3>
<p>Here's chapter 14 translated into Linux, from the bottom up:</p>
<table class="cmp"><tr><th>Question</th><th>Command</th><th>You want to see</th></tr>
<tr><td>Cable and address?</td><td><code>ip -br a</code></td><td><code>UP</code>, the right address and prefix</td></tr>
<tr><td>Gateway?</td><td><code>ip r</code></td><td>a <code>default via</code> line</td></tr>
<tr><td>Does the network work?</td><td><code>ping -c 4 &lt;gateway&gt;</code>, then further away</td><td><code>0% packet loss</code></td></tr>
<tr><td>The name?</td><td><code>dig &lt;name&gt;</code></td><td><code>NOERROR</code> and the right address</td></tr>
<tr><td>The service?</td><td><code>systemctl status</code>, <code>ss -tln</code></td><td><code>active (running)</code>, the port in <code>LISTEN</code></td></tr>
<tr><td>The site?</td><td><code>curl -I http://localhost</code>, then from a client</td><td><code>200 OK</code></td></tr></table>
<div class="tryit"><b>🎯 Exercise 4: the server to repair from the keyboard</b><p>A server has just been installed in a hurry. It has three faults. Repair it entirely from its terminal, until Alice can open the site.</p><button class="primary" data-ex="4">Load the exercise</button></div>
<div class="keypoint"><b>Chapter summary</b><ul>
<li>Networking ideas are the same everywhere; only the commands change.</li>
<li>To look: <code>ip a</code>, <code>ip r</code>, <code>ip n</code>, <code>ss</code>, <code>dig</code>, <code>curl</code>.</li>
<li>To change: <code>sudo ip addr add</code>, <code>sudo ip route add</code>, <code>sudo systemctl start</code>.</li>
<li><code>ip</code> is temporary; a configuration file is permanent.</li></ul></div>
${src('Sources:', [UBUNTU, ['interfaces(5), Debian', 'https://manpages.debian.org/trixie/ifupdown/interfaces.5.en.html'], man('ip-address', 8), man('ip-route', 8)])}
<div data-quiz></div>`, quiz: quizEndEn },
  ],
};

export default {
  id: 'linux', icon: '🐧', part: 2,
  title: { fr: 'Le réseau sous Linux', en: 'Networking on Linux' },
  summary: { fr: 'Les commandes réseau des serveurs : ip, ping, ss, curl et dig, puis la configuration complète d\'un serveur au clavier.', en: 'The network commands used on servers: ip, ping, ss, curl and dig, then configuring a whole server from the keyboard.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : le port fermé', en: 'Exercise: the closed port' },
      text: { fr: 'Depuis Alice, http://www.ecole.fr affiche « connexion refusée ». Ouvre le terminal du Serveur-Web (il est sous Linux) : liste les ports en écoute avec ss -tln, regarde l\'état du service nginx, démarre-le, puis vérifie avec ss. Termine en ouvrant le site depuis Alice. Tout se répare au clavier.', en: 'From Alice, http://www.school.edu shows “connection refused”. Open Server-Web\'s terminal (it runs Linux): list the listening ports with ss -tln, look at the state of the nginx service, start it, then check with ss. Finish by opening the site from Alice. Everything is fixed from the keyboard.' },
      build: portsNet,
    },
    2: {
      title: { fr: 'Exercice : le site sans navigateur', en: 'Exercise: the site without a browser' },
      text: { fr: 'Depuis le terminal de Serveur-Admin, avec curl uniquement : affiche la page de http://www.ecole.fr, puis seulement ses en-têtes, puis provoque un 404 (demande une page qui n\'existe pas) et une connexion impossible (vise 192.168.1.40, qui n\'a pas de serveur web). Compare ce que curl répond à chaque fois.', en: 'From Admin-Server\'s terminal, using only curl: display the page at http://www.school.edu, then only its headers, then trigger a 404 (ask for a page that doesn\'t exist) and a failed connection (target 192.168.1.40, which has no web server). Compare what curl answers each time.' },
      build: curlNet,
    },
    3: {
      title: { fr: 'Exercice : deux DNS, deux réponses', en: 'Exercise: two DNS servers, two answers' },
      text: { fr: 'Depuis Serveur-Admin, curl http://www.ecole.fr échoue : le site a déménagé sur une autre machine. Le réseau a deux serveurs DNS, DNS1 (192.168.1.2) et DNS2 (192.168.1.3). Interroge chacun avec dig @adresse, trouve celui qui donne l\'ancienne adresse, puis fais utiliser le bon à Serveur-Admin en écrivant /etc/resolv.conf.', en: 'From Admin-Server, curl http://www.school.edu fails: the site has moved to another machine. The network has two DNS servers, DNS1 (192.168.1.2) and DNS2 (192.168.1.3). Query each one with dig @address, find the one giving the old address, then make Admin-Server use the right one by writing /etc/resolv.conf.' },
      build: digNet,
    },
    4: {
      title: { fr: 'Exercice : le serveur à réparer au clavier', en: 'Exercise: the server to repair from the keyboard' },
      text: { fr: 'Serveur-Web devrait avoir l\'adresse 192.168.20.10/24, la passerelle 192.168.20.1 et un serveur web en marche. Il a trois défauts. Trouve-les (ip -br a, ip r, systemctl status nginx) et corrige-les uniquement depuis son terminal Linux. But final : Alice ouvre http://192.168.20.10.', en: 'Web-Server should have the address 192.168.20.10/24, the gateway 192.168.20.1 and a running web server. It has three faults. Find them (ip -br a, ip r, systemctl status nginx) and fix them using only its Linux terminal. Final goal: Alice opens http://192.168.20.10.' },
      build: repairNet,
    },
  },
};
