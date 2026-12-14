// Chapitre 12 — Adresses privées / publiques et NAT
import { svg, txt, box, cable, arrow, dev, zone, C } from './kit.js';
import { homeInternet } from './scenes.js';

const diagPrivate = L => svg(680, 240, `
  ${zone(10, 20, 200, 200, C.blue, L.home1)}${zone(470, 20, 200, 200, C.green, L.home2)}
  ${dev('pc', 70, 100, '', '192.168.1.10', 44)}${dev('laptop', 150, 160, '', '192.168.1.11', 44)}
  ${dev('pc', 530, 100, '', '192.168.1.10', 44)}${dev('laptop', 610, 160, '', '192.168.1.11', 44)}
  ${box(255, 80, 170, 80, '#f8fafc', '#94a3b8', 40)}${txt(340, 116, '🌍 Internet', { weight: 800, size: 15 })}${txt(340, 138, L.pub, { size: 11, fill: C.muted })}
  ${txt(340, 214, L.same, { size: 11.5, weight: 700, fill: C.orange })}
`);

const diagNat = L => svg(680, 300, `
  ${zone(8, 20, 228, 260, C.blue, L.inside)}
  ${cable(80, 150, 300, 150)}${cable(300, 150, 600, 150)}
  ${dev('pc', 80, 150, 'PC', '192.168.1.10', 52)}${dev('router', 300, 150, 'Box', '', 58)}${dev('server', 600, 150, L.server, '198.51.100.10', 52)}
  ${txt(250, 204, '192.168.1.1', { mono: true, size: 10.5, fill: C.blue })}${txt(355, 204, '203.0.113.2', { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${arrow(110, 104, 270, 104, 'blue', { dash: false })}${txt(190, 92, L.from1, { mono: true, size: 10.5, fill: C.blue })}
  ${arrow(330, 104, 570, 104, 'green', { dash: false })}${txt(450, 92, L.from2, { mono: true, size: 10.5, fill: C.green, weight: 700 })}
  ${box(240, 232, 230, 52, '#fff7ed', '#fdba74', 8)}${txt(355, 252, L.table, { size: 11, weight: 700, fill: '#9a3412' })}${txt(355, 271, '192.168.1.10:7 ⇄ 203.0.113.2:20000', { mono: true, size: 10.5, fill: '#9a3412' })}
`);

const quizFr = [
  { q: 'Laquelle de ces adresses est privée ?', a: ['8.8.8.8', '172.20.4.1', '203.0.113.2'], ok: 1, why: '172.16.0.0 à 172.31.255.255 fait partie des plages privées, avec 10.0.0.0/8 et 192.168.0.0/16.' },
  { q: 'Un site web reçoit ta requête. Quelle adresse source voit-il ?', a: ['Celle de ton PC (192.168.1.10)', 'L\'adresse publique de ta box', 'L\'adresse MAC de ton PC'], ok: 1, why: 'Le NAT a remplacé ton adresse privée par celle de la box. Le site ne voit jamais ton adresse privée.' },
  { q: 'Pourquoi un serveur sur Internet ne peut-il pas contacter ton PC directement ?', a: ['Parce que ton PC n\'a pas de passerelle', 'Parce que la box ne sait pas à qui transmettre un paquet qu\'aucun appareil intérieur n\'a demandé', 'Parce que le DNS l\'interdit'], ok: 1, why: 'La table NAT ne se remplit que quand ça part de l\'intérieur. Pour héberger un serveur chez soi, on ajoute une « redirection de port » à la main.' },
];
const quizEn = [
  { q: 'Which of these addresses is private?', a: ['8.8.8.8', '172.20.4.1', '203.0.113.2'], ok: 1, why: '172.16.0.0 to 172.31.255.255 is one of the private ranges, along with 10.0.0.0/8 and 192.168.0.0/16.' },
  { q: 'A website receives your request. Which source address does it see?', a: ['Your PC\'s (192.168.1.10)', 'Your box\'s public address', 'Your PC\'s MAC address'], ok: 1, why: 'NAT replaced your private address with the box\'s. The site never sees your private address.' },
  { q: 'Why can\'t a server on the Internet contact your PC directly?', a: ['Because your PC has no gateway', 'Because the box doesn\'t know who to hand a packet that no inside device asked for', 'Because DNS forbids it'], ok: 1, why: 'The NAT table only fills up when traffic starts from the inside. To host a server at home, you add a “port forward” by hand.' },
];

const LESSONS = {
  fr: [
    {
      id: 'private', title: 'Adresses privées et adresses publiques', html: () => `
<p>Au chapitre 1, ton téléphone avait une adresse en <code>192.168.1.x</code>. Celui de ton voisin aussi, sans doute. Et celui de millions d'autres foyers. Comment Internet s'y retrouve ? La réponse : <b>ces adresses ne vont jamais sur Internet</b>.</p>
${diagPrivate({ home1: 'Chez toi', home2: 'Chez ton voisin', pub: 'adresses publiques, uniques au monde', same: 'Les mêmes adresses privées des deux côtés : aucun problème, elles restent à la maison.' })}
<p>Il existe deux sortes d'adresses IPv4 :</p>
<ul><li><b>Publiques</b> : uniques sur toute la planète, attribuées aux fournisseurs d'accès et aux entreprises. Il n'y en a qu'environ 4 milliards, et elles sont épuisées depuis des années.</li>
<li><b>Privées</b> : réservées aux réseaux internes, réutilisables par tout le monde. Trois plages : <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> et <code>192.168.0.0/16</code>.</li></ul>
<div class="keypoint"><b>À retenir</b> : les routeurs d'Internet ne transportent pas les adresses privées. Un paquet qui arrive chez un serveur avec une adresse source privée ne peut pas recevoir de réponse : le serveur ne saurait pas où l'envoyer.</div>` },
    {
      id: 'nat', title: 'Le NAT : une seule adresse pour toute la maison', html: () => `
<p>Ta box n'a qu'<b>une seule adresse publique</b>, donnée par ton fournisseur. C'est elle qui fait sortir tous tes appareils, grâce au <b>NAT</b> (Network Address Translation, traduction d'adresses).</p>
${diagNat({ inside: 'Réseau privé', server: 'Serveur', from1: 'de 192.168.1.10', from2: 'de 203.0.113.2', table: 'La box note dans sa table NAT :' })}
<ol class="steps"><li>Ton PC envoie un paquet vers le serveur, avec son adresse privée comme source.</li>
<li>En le faisant sortir, la box <b>remplace l'adresse source</b> par son adresse publique, et choisit un numéro de port libre (ici 20000). Elle note la correspondance dans sa <b>table NAT</b>.</li>
<li>Le serveur répond à <code>203.0.113.2:20000</code>. La box consulte sa table, retrouve ton PC, remet la bonne adresse et transmet.</li></ol>
<div class="analogy"><b>🏢 Comme le standard d'une entreprise</b><br>De l'extérieur, toute l'entreprise a un seul numéro de téléphone. Quand un employé appelle un client, c'est ce numéro qui s'affiche. Quand le client rappelle, la standardiste sait à quel poste transférer, parce qu'elle a noté qui a appelé qui.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Une maison sans NAT : rien ne revient d'Internet. Active le NAT sur la box et regarde sa table se remplir.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'limits', title: 'Ce que le NAT change (et ce qu\'il ne fait pas)', html: () => `
<p>Le NAT a une conséquence que tout le monde finit par rencontrer : <b>ça ne marche que dans un sens</b>. Une connexion qui part de chez toi crée une ligne dans la table, et la réponse revient. Mais un paquet qui arrive d'Internet sans avoir été demandé ne correspond à aucune ligne : la box ne sait pas à qui le donner, elle le jette.</p>
<ul><li>C'est pour ça que pour héberger un serveur de jeu ou une caméra chez toi, il faut configurer une <b>redirection de port</b> sur la box (« tout ce qui arrive sur le port 25565 → mon PC »).</li>
<li>C'est aussi une protection de fait : tes appareils ne sont pas directement joignables depuis Internet. Mais ce n'est <b>pas un pare-feu</b> : on le verra au chapitre suivant.</li>
<li>Le NAT a été inventé pour faire durer les adresses IPv4. La vraie solution à long terme, c'est IPv6 (chapitre 19), où chaque appareil peut avoir sa propre adresse publique.</li></ul>
<div data-quiz></div>`, quiz: quizFr },
  ],
  en: [
    {
      id: 'private', title: 'Private and public addresses', html: () => `
<p>In chapter 1, your phone had a <code>192.168.1.x</code> address. So does your neighbour's, probably. And millions of other households'. How does the Internet cope? The answer: <b>these addresses never go on the Internet</b>.</p>
${diagPrivate({ home1: 'Your home', home2: 'Your neighbour\'s', pub: 'public addresses, unique worldwide', same: 'The same private addresses on both sides: no problem, they stay at home.' })}
<p>There are two kinds of IPv4 addresses:</p>
<ul><li><b>Public</b>: unique across the planet, assigned to internet providers and companies. There are only about 4 billion, and they ran out years ago.</li>
<li><b>Private</b>: reserved for internal networks, reusable by everyone. Three ranges: <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code>.</li></ul>
<div class="keypoint"><b>Key point</b>: Internet routers do not carry private addresses. A packet reaching a server with a private source address can't get a reply: the server wouldn't know where to send it.</div>` },
    {
      id: 'nat', title: 'NAT: one address for the whole house', html: () => `
<p>Your box has <b>a single public address</b>, given by your provider. It lets all your devices out, thanks to <b>NAT</b> (Network Address Translation).</p>
${diagNat({ inside: 'Private network', server: 'Server', from1: 'from 192.168.1.10', from2: 'from 203.0.113.2', table: 'The box writes in its NAT table:' })}
<ol class="steps"><li>Your PC sends a packet to the server, with its private address as source.</li>
<li>As it goes out, the box <b>replaces the source address</b> with its public address and picks a free port number (here 20000). It records the mapping in its <b>NAT table</b>.</li>
<li>The server replies to <code>203.0.113.2:20000</code>. The box looks up its table, finds your PC, puts the right address back and forwards it.</li></ol>
<div class="analogy"><b>🏢 Like a company switchboard</b><br>From outside, the whole company has a single phone number. When an employee calls a customer, that number is displayed. When the customer calls back, the operator knows which extension to transfer to, because they noted who called whom.</div>
<div class="tryit"><b>🎯 Exercise</b><p>A house without NAT: nothing comes back from the Internet. Enable NAT on the box and watch its table fill up.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'limits', title: 'What NAT changes (and what it doesn\'t do)', html: () => `
<p>NAT has a consequence everyone eventually runs into: <b>it only works one way</b>. A connection started from your home creates a line in the table, and the reply comes back. But a packet arriving from the Internet unrequested matches no line: the box doesn't know who to give it to, so it drops it.</p>
<ul><li>That's why hosting a game server or a camera at home requires a <b>port forward</b> on the box (“everything arriving on port 25565 → my PC”).</li>
<li>It is also a de facto protection: your devices aren't directly reachable from the Internet. But it is <b>not a firewall</b>: see the next chapter.</li>
<li>NAT was invented to make IPv4 addresses last. The real long-term fix is IPv6 (chapter 19), where every device can have its own public address.</li></ul>
<div data-quiz></div>`, quiz: quizEn },
  ],
};

export default {
  id: 'nat', icon: '🏢', part: 2,
  title: { fr: 'Adresses privées et NAT', en: 'Private addresses and NAT' },
  summary: { fr: 'Comment toute la maison sort sur Internet avec une seule adresse, et pourquoi Internet ne peut pas entrer chez toi sans y être invité.', en: 'How the whole house reaches the Internet with one address, and why the Internet can\'t come in uninvited.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : faire sortir la maison', en: 'Exercise: letting the house out' },
      text: { fr: 'Depuis PC-Maison, « ping 198.51.100.10 » échoue : le routeur du fournisseur ne sait pas renvoyer vers 192.168.1.x. Sur la Box, coche « côté Internet » dans la colonne NAT de l\'interface eth1 (203.0.113.2). Reteste, ouvre le site dans le navigateur, puis regarde la table NAT de la Box (onglet Tables) et l\'adresse source vue par Serveur-Web dans ses Échanges.', en: 'From Home-PC, “ping 198.51.100.10” fails: the ISP router can\'t send replies back to 192.168.1.x. On the Box, tick “Internet side” in the NAT column of interface eth1 (203.0.113.2). Test again, open the site in the browser, then look at the Box\'s NAT table (Tables tab) and the source address Web-Server sees in its Exchanges.' },
      build: (topo, t) => homeInternet(topo, t, { nat: false }),
    },
  },
};
