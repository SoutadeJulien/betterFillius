// Chapitre 14 — La méthode de dépannage
import { svg, txt, box, C } from './kit.js';
import { buildExample } from '../example.js';

const diagLadder = L => {
  const rows = [[L.l1, L.q1, C.muted], [L.l2, L.q2, C.slate], [L.l3, L.q3, C.blue], [L.l4, L.q4, C.purple], [L.l5, L.q5, C.green]];
  return svg(680, 300, `${rows.map(([n, q, col], i) => { const y = 250 - i * 54; return `${box(20, y, 640, 44, col + '14', col, 10)}
    <circle cx="48" cy="${y + 22}" r="15" fill="${col}"/>${txt(48, y + 27, i + 1, { weight: 800, fill: '#fff' })}
    ${txt(76, y + 19, n, { anchor: 'start', weight: 700, fill: col, size: 13 })}${txt(76, y + 36, q, { anchor: 'start', size: 11.5, fill: C.slate })}`; }).join('')}
  ${txt(670, 16, L.up, { anchor: 'end', size: 11, fill: C.muted, italic: true })}`);
};

const LESSONS = {
  fr: [
    {
      id: 'method', title: 'Une méthode plutôt que de la chance', html: () => `
<p>« Ça ne marche pas. » Tout le monde a déjà vécu ce moment devant un réseau. Le réflexe naturel, c'est de changer des réglages un peu au hasard. Le réflexe de l'informaticien, c'est de <b>partir du bas et monter</b>, en vérifiant une chose à la fois.</p>
${diagLadder({ l1: 'Physique', q1: 'Le câble est-il branché ? Le bon port ? (« non branché » dans le panneau)', l2: 'Configuration locale', q2: 'IP, masque, passerelle, DNS : cohérents ? (ipconfig)', l3: 'Réseau local', q3: 'Est-ce que je joins ma passerelle ? (ping de la passerelle)', l4: 'Au-delà du routeur', q4: 'Est-ce que je joins une IP distante ? Par où ça passe ? (ping, traceroute)', l5: 'Noms et services', q5: 'Le nom se traduit-il ? Le service répond-il ? (nslookup, navigateur)', up: 'on monte d\'un étage seulement quand le précédent est validé ↑' })}
<p>Pourquoi dans cet ordre ? Parce que chaque étage dépend de ceux du dessous. Inutile de chercher une erreur de DNS si le câble est débranché : tu perdrais ton temps sur un symptôme.</p>
<div class="keypoint"><b>La question magique</b> : « <b>jusqu'où ça va ?</b> ». Si le ping de la passerelle marche mais pas celui du serveur distant, le problème est forcément au-delà de ta rue. Chaque test réussi élimine la moitié des suspects.</div>` },
    {
      id: 'tools', title: 'Les outils et les pannes typiques', html: () => `
<p>Tu as déjà tous les outils, tu les as utilisés tout au long du cours. Voici comment ils s'enchaînent, et ce que chaque résultat t'apprend :</p>
<table class="cmp"><tr><th>Symptôme</th><th>Cause probable</th><th>Où regarder</th></tr>
<tr><td>« non branché », aucune enveloppe ne part</td><td>câble absent ou mauvais port</td><td>le panneau de l'appareil</td></tr>
<tr><td>Le ping d'un voisin échoue</td><td>IP dans une autre rue, masque différent, IP en double</td><td><code>ipconfig</code> sur les deux</td></tr>
<tr><td>« aucune route vers… »</td><td>passerelle absente ou hors de la rue</td><td>le champ passerelle</td></tr>
<tr><td>Délai dépassé vers un autre réseau</td><td>route manquante, souvent <b>au retour</b></td><td><code>traceroute</code>, tables de routage</td></tr>
<tr><td>Le ping de l'IP marche, pas le nom</td><td>DNS : champ vide, mauvais serveur, enregistrement faux</td><td><code>nslookup</code></td></tr>
<tr><td>Le nom marche, pas la page</td><td>service arrêté, pare-feu</td><td>le navigateur, les Échanges (⛔)</td></tr></table>
<div class="reallife"><b>🏡 Chez toi, la même méthode</b><br>Internet coupé ? Regarde les voyants de la box (physique), vérifie que ton appareil est bien connecté au Wi‑Fi (local), essaie un autre appareil (est-ce toi ou tout le monde ?), puis teste une appli plutôt qu'un site (DNS ?). Tu viens de faire un dépannage par couches.</div>
<div class="tryit"><b>🎯 Exercice final de dépannage</b><p>Le réseau d'exemple a été saboté : 4 pannes, à des étages différents. Trouve-les avec la méthode.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'method', title: 'A method rather than luck', html: () => `
<p>“It doesn't work.” Everyone has been there in front of a network. The natural reflex is to change settings somewhat at random. The IT reflex is to <b>start at the bottom and work up</b>, checking one thing at a time.</p>
${diagLadder({ l1: 'Physical', q1: 'Is the cable plugged in? Right port? (“not connected” in the panel)', l2: 'Local configuration', q2: 'IP, mask, gateway, DNS: consistent? (ipconfig)', l3: 'Local network', q3: 'Can I reach my gateway? (ping the gateway)', l4: 'Beyond the router', q4: 'Can I reach a remote IP? Which way does it go? (ping, traceroute)', l5: 'Names and services', q5: 'Does the name resolve? Does the service answer? (nslookup, browser)', up: 'move up a floor only once the one below is validated ↑' })}
<p>Why this order? Because each floor depends on the ones below. No point hunting a DNS error if the cable is unplugged: you'd waste your time on a symptom.</p>
<div class="keypoint"><b>The magic question</b>: “<b>how far does it get?</b>”. If pinging the gateway works but the remote server doesn't, the problem must be beyond your street. Each successful test eliminates half the suspects.</div>` },
    {
      id: 'tools', title: 'Tools and typical faults', html: () => `
<p>You already have all the tools; you've used them throughout the course. Here's how they chain together and what each result tells you:</p>
<table class="cmp"><tr><th>Symptom</th><th>Likely cause</th><th>Where to look</th></tr>
<tr><td>“not connected”, no envelope leaves</td><td>missing cable or wrong port</td><td>the device's panel</td></tr>
<tr><td>Pinging a neighbour fails</td><td>IP on another street, different mask, duplicate IP</td><td><code>ipconfig</code> on both</td></tr>
<tr><td>“no route to…”</td><td>gateway missing or off the street</td><td>the gateway field</td></tr>
<tr><td>Timeout towards another network</td><td>missing route, often <b>on the way back</b></td><td><code>traceroute</code>, routing tables</td></tr>
<tr><td>Pinging the IP works, the name doesn't</td><td>DNS: empty field, wrong server, wrong record</td><td><code>nslookup</code></td></tr>
<tr><td>The name works, the page doesn't</td><td>service stopped, firewall</td><td>the browser, the Exchanges (⛔)</td></tr></table>
<div class="reallife"><b>🏡 Same method at home</b><br>Internet down? Check the box's lights (physical), check your device is connected to the Wi‑Fi (local), try another device (is it you or everyone?), then try an app rather than a website (DNS?). You've just done layered troubleshooting.</div>
<div class="tryit"><b>🎯 Final troubleshooting exercise</b><p>The example network has been sabotaged: 4 faults, on different floors. Find them with the method.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'troubleshoot', icon: '🔎', part: 2,
  title: { fr: 'La méthode de dépannage', en: 'The troubleshooting method' },
  summary: { fr: 'Trouver une panne sans tâtonner : partir du câble et monter jusqu\'au service, une couche après l\'autre.', en: 'Finding a fault without guesswork: start from the cable and work up to the service, one layer at a time.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : le réseau saboté', en: 'Exercise: the sabotaged network' },
      text: { fr: 'Objectif : depuis Alice, ouvrir http://www.ecole.fr. Il y a 4 pannes cachées, à des étages différents. Monte les étages un par un (câbles, ipconfig, ping de la passerelle, ping de 192.168.2.10, nslookup, navigateur) et corrige chaque panne avant de passer à la suivante. Si tu bloques, demande un indice à Claude.', en: 'Goal: from Alice, open http://www.school.edu. There are 4 hidden faults, on different floors. Climb the floors one by one (cables, ipconfig, ping the gateway, ping 192.168.2.10, nslookup, browser) and fix each fault before moving to the next. If you get stuck, ask Claude for a hint.' },
      build: (topo, t) => {
        buildExample(topo);
        const N = n => topo.nodes.find(x => x.name === n);
        const web = N(t('ex.srvWeb')), lan = N(t('ex.srvLan'));
        const link = topo.links.find(l => topo.linkEnds(l).some(e => e.node === web));
        if (link) topo.removeLink(link.id);                                       // 1. physique : câble débranché
        N('Alice').gateway = '192.168.1.254';                                     // 2. config locale : mauvaise passerelle
        web.gateway = '';                                                         // 3. pas de chemin retour
        lan.services.dns.records.find(r => r.name === t('ex.webDomain')).ip = '192.168.2.100'; // 4. DNS faux
      },
    },
  },
};
