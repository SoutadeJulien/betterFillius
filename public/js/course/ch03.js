// Chapitre 3 — ARP : de l'adresse IP à l'adresse MAC
import { svg, txt, box, cable, arrow, dev, bubble, zone, C } from './kit.js';

const diagArp = L => svg(680, 300, `
  ${cable(110, 160, 340, 160)}${cable(340, 160, 560, 70)}${cable(340, 160, 560, 250)}
  ${dev('pc', 110, 160, 'Alice', '192.168.1.10')}${dev('switch', 340, 160)}${dev('pc', 560, 70, 'Bob', '192.168.1.20')}${dev('pc', 560, 250, 'Charlie', '192.168.1.30')}
  ${bubble(190, 92, 250, L.ask, C.orange)}
  ${arrow(150, 145, 310, 150, 'orange')}${arrow(370, 145, 530, 85, 'orange')}${arrow(370, 172, 530, 238, 'orange')}
  ${bubble(450, 22, 220, L.reply, C.green)}
  ${arrow(530, 58, 140, 136, 'green', { bend: 70, dash: false })}
  ${txt(640, 262, L.ignore, { anchor: 'end', size: 11, fill: C.muted, italic: true })}
`);

const diagTable = L => svg(680, 250, `
  ${box(20, 20, 300, 140, '#fff', '#cbd5e1', 12)}${txt(170, 44, L.table, { weight: 700 })}
  ${box(36, 56, 268, 26, '#f1f5f9', null, 4)}${txt(100, 74, L.ip, { size: 11, weight: 700, fill: C.muted })}${txt(230, 74, 'MAC', { size: 11, weight: 700, fill: C.muted })}
  ${txt(100, 104, '192.168.1.20', { mono: true, size: 11.5 })}${txt(230, 104, '02:aa:31:7c:0e:12', { mono: true, size: 11.5 })}
  ${txt(100, 132, '192.168.1.1', { mono: true, size: 11.5 })}${txt(230, 132, '02:5d:e0:44:9b:01', { mono: true, size: 11.5 })}
  ${txt(170, 184, L.cache, { size: 11.5, fill: C.muted })}
  ${zone(350, 20, 310, 210, C.blue, L.far)}
  ${dev('pc', 410, 110, 'Alice', '192.168.1.10', 52)}${dev('router', 600, 110, L.router, '192.168.1.1', 52)}
  ${arrow(440, 92, 570, 92, 'orange')}${txt(505, 80, L.who, { size: 11, weight: 700, fill: C.orange })}
  ${txt(505, 200, L.not, { size: 11, fill: C.slate })}
`);

const LESSONS = {
  fr: [
    {
      id: 'arp', title: 'Qui a cette adresse IP ?', html: () => `
<p>Alice veut envoyer un paquet à Bob. Elle connaît son <b>IP</b> (<code>192.168.1.20</code>), mais pour écrire l'enveloppe extérieure (la trame), il lui faut son <b>adresse MAC</b>… qu'elle ne connaît pas. Alors elle fait la chose la plus simple qui soit : elle demande à tout le monde. C'est <b>ARP</b> (Address Resolution Protocol).</p>
${diagArp({ ask: '📢 Qui a 192.168.1.20 ? (à tous)', reply: '« C\'est moi : 02:aa:31:… »', ignore: 'Charlie : « pas moi », il ignore' })}
<ol class="steps"><li>Alice envoie une <b>requête ARP en broadcast</b> : tout le réseau local la reçoit.</li>
<li>Seul l'appareil qui possède cette IP répond, <b>directement à Alice</b>, avec sa MAC.</li>
<li>Alice peut enfin construire la trame et envoyer son paquet.</li></ol>
<p class="small">Dans le simulateur, les messages ARP sont les petites enveloppes <b style="color:#ca8a04">jaunes</b>.</p>` },
    {
      id: 'table', title: 'La table ARP et la passerelle', html: () => `
<p>Demander à chaque fois serait lent. Alors chaque appareil garde les réponses dans sa <b>table ARP</b> (un cache) : la prochaine fois, il connaît déjà la MAC.</p>
${diagTable({ table: 'Table ARP d\'Alice', ip: 'IP', cache: 'C\'est pour ça que le 1er ping est plus lent que les suivants.', far: 'Destination dans une autre rue', router: 'Routeur', who: 'Qui a 192.168.1.1 ?', not: 'Alice demande la MAC du routeur, pas celle de Charlie !' })}
<div class="keypoint"><b>Le point qui surprend tout le monde</b><br>Si la destination est <b>dans une autre rue</b>, Alice ne cherche pas la MAC de la destination (elle ne pourrait pas l'entendre : le broadcast ne traverse pas le routeur). Elle cherche la MAC de sa <b>passerelle</b>, et lui confie la trame. Le routeur fera ensuite son propre ARP de l'autre côté.</div>
<p>Commandes utiles dans le terminal : <code>arp -a</code> pour afficher la table, <code>arp -d</code> pour la vider.</p>
<div class="tryit"><b>🎯 Exercice</b><p>Vérifie par toi-même quelle MAC Alice apprend quand elle parle à un autre réseau.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'arp', title: 'Who has this IP address?', html: () => `
<p>Alice wants to send a packet to Bob. She knows his <b>IP</b> (<code>192.168.1.20</code>), but to write the outer envelope (the frame) she needs his <b>MAC address</b>… which she doesn't know. So she does the simplest thing possible: she asks everyone. That's <b>ARP</b> (Address Resolution Protocol).</p>
${diagArp({ ask: '📢 Who has 192.168.1.20? (to all)', reply: '“That\'s me: 02:aa:31:…”', ignore: 'Charlie: “not me”, ignores it' })}
<ol class="steps"><li>Alice sends an <b>ARP request as a broadcast</b>: the whole local network receives it.</li>
<li>Only the device that owns this IP answers, <b>directly to Alice</b>, with its MAC.</li>
<li>Alice can finally build the frame and send her packet.</li></ol>
<p class="small">In the simulator, ARP messages are the small <b style="color:#ca8a04">yellow</b> envelopes.</p>` },
    {
      id: 'table', title: 'The ARP table and the gateway', html: () => `
<p>Asking every time would be slow. So each device keeps the answers in its <b>ARP table</b> (a cache): next time, it already knows the MAC.</p>
${diagTable({ table: 'Alice\'s ARP table', ip: 'IP', cache: 'That is why the 1st ping is slower than the next ones.', far: 'Destination on another street', router: 'Router', who: 'Who has 192.168.1.1?', not: 'Alice asks for the router\'s MAC, not Charlie\'s!' })}
<div class="keypoint"><b>The point that surprises everyone</b><br>If the destination is <b>on another street</b>, Alice does not look for the destination's MAC (she could never hear it: broadcasts do not cross the router). She looks for her <b>gateway's</b> MAC and hands it the frame. The router then does its own ARP on the other side.</div>
<p>Useful terminal commands: <code>arp -a</code> to show the table, <code>arp -d</code> to clear it.</p>
<div class="tryit"><b>🎯 Exercise</b><p>Check for yourself which MAC Alice learns when she talks to another network.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'arp', icon: '🙋',
  title: { fr: 'ARP : de l\'IP à la MAC', en: 'ARP: from IP to MAC' },
  summary: { fr: 'Comment un appareil trouve l\'adresse MAC qui correspond à une IP, et pourquoi il demande celle de la passerelle.', en: 'How a device finds the MAC address matching an IP, and why it asks for the gateway\'s.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : quelle MAC Alice connaît-elle ?', en: 'Exercise: which MAC does Alice know?' },
      text: { fr: 'Passe en Simulation. Dans le terminal d\'Alice, fais « ping 192.168.1.20 » (Bob, même rue) puis « ping 192.168.2.20 » (Charlie, autre rue). Tape ensuite « arp -a ». Quelles IP apparaissent ? Pourquoi celle de Charlie n\'y est pas ?', en: 'Go to Simulation. In Alice\'s terminal, run “ping 192.168.1.20” (Bob, same street) then “ping 192.168.2.20” (Charlie, another street). Then type “arp -a”. Which IPs appear? Why is Charlie\'s not there?' },
      build: (topo, t) => {
        const sw1 = topo.addNode('switch', 300, 280); sw1.name = 'Switch1';
        const r = topo.addNode('router', 560, 280); r.name = t('ex.router');
        const sw2 = topo.addNode('switch', 820, 280); sw2.name = 'Switch2';
        const a = topo.addNode('pc', 150, 140); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10'; a.gateway = '192.168.1.1';
        const b = topo.addNode('pc', 150, 430); b.name = 'Bob'; b.ifaces[0].ip = '192.168.1.20'; b.gateway = '192.168.1.1';
        const c = topo.addNode('pc', 970, 140); c.name = 'Charlie'; c.ifaces[0].ip = '192.168.2.20'; c.gateway = '192.168.2.1';
        topo.connect(a, sw1); topo.connect(b, sw1); topo.connect(sw1, r); topo.connect(r, sw2); topo.connect(c, sw2);
        r.ifaces[0].ip = '192.168.1.1'; r.ifaces[1].ip = '192.168.2.1';
      },
    },
  },
};
