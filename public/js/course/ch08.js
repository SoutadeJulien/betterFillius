// Chapitre 8 — Transport : ports, UDP et TCP
import { svg, txt, box, arrow, dev, C } from './kit.js';

const diagPorts = L => svg(680, 260, `
  ${box(330, 30, 320, 210, '#f8fafc', '#94a3b8', 12)}${txt(490, 56, L.building, { weight: 700 })}${txt(490, 76, '192.168.1.2', { mono: true, size: 12, fill: C.muted })}
  ${[[360, '53', 'DNS', C.purple], [460, '67', 'DHCP', C.orange], [560, '80', 'Web', C.green]].map(([x, p, n, col]) => `
    ${box(x, 100, 70, 110, col + '1a', col, 8)}${box(x + 20, 150, 30, 60, col, null, 3)}<circle cx="${x + 44}" cy="182" r="2.5" fill="#fff"/>
    ${txt(x + 35, 124, L.port + ' ' + p, { size: 11.5, weight: 700, fill: col })}${txt(x + 35, 142, n, { size: 11, fill: col })}`).join('')}
  ${dev('pc', 90, 130, 'Alice', '192.168.1.10')}
  ${arrow(130, 112, 585, 112, 'green', { bend: 70 })}
  ${txt(230, 210, L.req1, { size: 11, fill: C.slate })}${txt(230, 228, L.req2, { size: 11, fill: C.slate })}
`);

const diagTcp = L => {
  const m = (y, dir, label, col) => `${dir > 0 ? arrow(170, y, 510, y + 14, col, { dash: false }) : arrow(510, y, 170, y + 14, col, { dash: false })}${txt(340, y - 2, label, { size: 12, weight: 700, fill: C[col] })}`;
  return svg(680, 270, `
  ${dev('pc', 110, 45, L.client, '', 50)}${dev('server', 570, 45, L.server, '', 50)}
  <line x1="170" y1="85" x2="170" y2="260" stroke="#cbd5e1" stroke-width="2"/><line x1="510" y1="85" x2="510" y2="260" stroke="#cbd5e1" stroke-width="2"/>
  ${m(108, 1, 'SYN — ' + L.syn, 'green')}${m(148, -1, 'SYN, ACK — ' + L.synack, 'green')}${m(188, 1, 'ACK — ' + L.ack, 'green')}
  ${box(190, 222, 300, 30, '#dcfce7', '#86efac', 8)}${txt(340, 242, L.open, { size: 12, weight: 700, fill: '#166534' })}
`);
};

const diagReliable = L => {
  const m = (y, dir, label, col, lost) => `${dir > 0 ? arrow(170, y, lost ? 380 : 510, y + (lost ? 6 : 14), col, { dash: !!lost }) : arrow(510, y, 170, y + 14, col, { dash: false })}${lost ? txt(392, y + 12, '💥', { size: 16, anchor: 'start' }) : ''}${txt(340, y - 3, label, { size: 11.5, weight: 700, fill: C[col] })}`;
  return svg(680, 300, `
  ${txt(170, 30, L.client, { weight: 700 })}${txt(510, 30, L.server, { weight: 700 })}
  <line x1="170" y1="40" x2="170" y2="290" stroke="#cbd5e1" stroke-width="2"/><line x1="510" y1="40" x2="510" y2="290" stroke="#cbd5e1" stroke-width="2"/>
  ${m(66, 1, L.p1, 'blue')}${m(106, -1, L.a1, 'green')}${m(146, 1, L.p2, 'red', true)}
  ${txt(150, 196, L.wait, { size: 11, fill: C.orange, anchor: 'end' })}
  ${m(216, 1, L.p2b, 'blue')}${m(256, -1, L.a2, 'green')}
`);
};

const LESSONS = {
  fr: [
    {
      id: 'ports', title: 'Les ports', html: () => `
<p>Ton ordinateur fait plein de choses en même temps : une page web, de la musique en streaming, une messagerie… Tous ces paquets arrivent à la <b>même adresse IP</b>. Comment chacun retrouve-t-il la bonne application ? Côté serveur, même question : une seule machine peut faire tourner un DNS, un DHCP et un site web. La réponse, c'est le <b>numéro de port</b>.</p>
${diagPorts({ building: 'Serveur', port: 'port', req1: 'IP 192.168.1.2 = l\'immeuble', req2: 'port 80 = la porte du service web' })}
<div class="analogy"><b>🏢 L'immeuble et ses portes</b><br>L'<b>adresse IP</b> mène à l'immeuble. Le <b>port</b>, c'est le numéro de la porte : 53 pour le service DNS, 67 pour le DHCP, 80 pour le site web. Sans le numéro de porte, le colis reste dans le hall.</div>
<div class="keypoint"><b>À retenir</b><ul>
<li>Les services connus ont des ports fixes : <b>53</b> DNS, <b>67/68</b> DHCP, <b>80</b> HTTP (web).</li>
<li>Le client, lui, choisit un port temporaire au hasard (49152, 49153…) pour recevoir la réponse.</li>
<li>Les ports appartiennent à la <b>couche 4</b>, dite « transport ».</li></ul></div>` },
    {
      id: 'tcpudp', title: 'UDP ou TCP ?', html: () => `
<p>Il existe deux façons de transporter les données, adaptées à des besoins différents.</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Image</b></td><td>📮 une carte postale</td><td>📞 un appel téléphonique</td></tr>
<tr><td><b>Principe</b></td><td>on envoie, sans vérifier l'arrivée</td><td>on établit d'abord une connexion, chaque envoi est confirmé</td></tr>
<tr><td><b>Avantage</b></td><td>rapide et léger</td><td>fiable : rien ne se perd, tout arrive dans l'ordre</td></tr>
<tr><td><b>Utilisé par</b></td><td>DNS, DHCP (petites questions-réponses)</td><td>le web (HTTP), les e-mails, les fichiers</td></tr></table>
<p>Avant d'échanger, TCP fait une <b>poignée de main en 3 temps</b> :</p>
${diagTcp({ client: 'Client', server: 'Serveur web', syn: '« On peut parler ? »', synack: '« Oui, je t\'écoute »', ack: '« C\'est parti »', open: 'Connexion ouverte : la page peut circuler' })}
<div class="analogy"><b>📞 Comme un coup de fil</b><br>« Allô ? » (SYN) – « Oui, allô ! » (SYN-ACK) – « Bon, je t'explique… » (ACK). Ensuite seulement on parle vraiment. Et pour finir : « Au revoir » des deux côtés (FIN).</div>
<div class="tryit"><b>🎯 Exercice</b><p>Observe la poignée de main TCP, puis ce qui se passe quand personne n'écoute derrière la porte 80.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
    {
      id: 'reliable', title: 'Comment TCP ne perd rien', html: () => `
<p>Sur un vrai réseau, des paquets se perdent : un câble abîmé, un routeur débordé, du Wi‑Fi perturbé. Pourtant, une page web n'arrive jamais avec un paragraphe manquant. C'est le travail de TCP.</p>
${diagReliable({ client: 'Serveur web', server: 'Navigateur', p1: 'morceau n°1', a1: 'ACK : « reçu jusqu\'au n°1 »', p2: 'morceau n°2', wait: 'pas d\'accusé de réception… on attend, puis on renvoie', p2b: 'morceau n°2 (renvoyé)', a2: 'ACK : « reçu jusqu\'au n°2 »' })}
<ul><li>Chaque octet envoyé porte un <b>numéro de séquence</b> (le <code>seq</code> que tu vois dans les Échanges).</li>
<li>Le destinataire répond par un <b>accusé de réception</b> (<code>ack</code>) : « j'ai tout reçu jusqu'à tel numéro ».</li>
<li>Si l'accusé n'arrive pas à temps, l'émetteur <b>renvoie</b> le morceau. Grâce aux numéros, le destinataire remet aussi les morceaux dans l'ordre s'ils arrivent mélangés.</li>
<li>TCP ajuste enfin son rythme : si des pertes apparaissent, il ralentit pour ne pas saturer le réseau.</li></ul>
<div class="keypoint"><b>Le prix à payer</b> : toute cette vérification prend du temps. Pour un appel vidéo ou un jeu en ligne, une image perdue n'est pas grave mais un retard l'est : on préfère alors UDP, quitte à perdre un peu.</div>
<p class="small">Le simulateur ne perd jamais de paquet, mais tu peux y suivre les numéros <code>seq</code> et <code>ack</code> dans l'onglet Échanges.</p>` },
  ],
  en: [
    {
      id: 'ports', title: 'Ports', html: () => `
<p>Your computer does lots of things at once: a web page, streaming music, a messaging app… All those packets reach the <b>same IP address</b>. How does each one find the right application? Same question on the server side: one machine can run DNS, DHCP and a website. The answer is the <b>port number</b>.</p>
${diagPorts({ building: 'Server', port: 'port', req1: 'IP 192.168.1.2 = the building', req2: 'port 80 = the web service\'s door' })}
<div class="analogy"><b>🏢 The building and its doors</b><br>The <b>IP address</b> leads to the building. The <b>port</b> is the door number: 53 for the DNS service, 67 for DHCP, 80 for the website. Without the door number, the parcel stays in the lobby.</div>
<div class="keypoint"><b>Key points</b><ul>
<li>Well-known services have fixed ports: <b>53</b> DNS, <b>67/68</b> DHCP, <b>80</b> HTTP (web).</li>
<li>The client picks a random temporary port (49152, 49153…) to receive the reply.</li>
<li>Ports belong to <b>layer 4</b>, the “transport” layer.</li></ul></div>` },
    {
      id: 'tcpudp', title: 'UDP or TCP?', html: () => `
<p>There are two ways to carry data, suited to different needs.</p>
<table class="cmp"><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td><b>Picture</b></td><td>📮 a postcard</td><td>📞 a phone call</td></tr>
<tr><td><b>Principle</b></td><td>send it, without checking it arrived</td><td>first set up a connection; every send is acknowledged</td></tr>
<tr><td><b>Advantage</b></td><td>fast and light</td><td>reliable: nothing is lost, everything arrives in order</td></tr>
<tr><td><b>Used by</b></td><td>DNS, DHCP (short question-answer)</td><td>the web (HTTP), e-mail, files</td></tr></table>
<p>Before exchanging anything, TCP performs a <b>three-way handshake</b>:</p>
${diagTcp({ client: 'Client', server: 'Web server', syn: '“Can we talk?”', synack: '“Yes, I\'m listening”', ack: '“Let\'s go”', open: 'Connection open: the page can flow' })}
<div class="analogy"><b>📞 Like a phone call</b><br>“Hello?” (SYN) – “Yes, hello!” (SYN-ACK) – “Right, let me explain…” (ACK). Only then does the real conversation start. And to finish: “Goodbye” on both sides (FIN).</div>
<div class="tryit"><b>🎯 Exercise</b><p>Watch the TCP handshake, then what happens when nobody is listening behind door 80.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
    {
      id: 'reliable', title: 'How TCP loses nothing', html: () => `
<p>On a real network, packets get lost: a damaged cable, an overloaded router, noisy Wi‑Fi. Yet a web page never arrives with a paragraph missing. That's TCP's job.</p>
${diagReliable({ client: 'Web server', server: 'Browser', p1: 'piece no. 1', a1: 'ACK: “received up to no. 1”', p2: 'piece no. 2', wait: 'no acknowledgement… wait, then resend', p2b: 'piece no. 2 (resent)', a2: 'ACK: “received up to no. 2”' })}
<ul><li>Every byte sent carries a <b>sequence number</b> (the <code>seq</code> you see in the Exchanges).</li>
<li>The receiver replies with an <b>acknowledgement</b> (<code>ack</code>): “I've received everything up to this number”.</li>
<li>If the acknowledgement doesn't arrive in time, the sender <b>resends</b> the piece. Thanks to the numbers, the receiver also puts pieces back in order if they arrive mixed up.</li>
<li>Finally, TCP adjusts its pace: when losses appear, it slows down so as not to saturate the network.</li></ul>
<div class="keypoint"><b>The price</b>: all this checking takes time. For a video call or an online game, a lost frame doesn't matter but a delay does: UDP is preferred there, at the cost of losing a little.</div>
<p class="small">The simulator never loses packets, but you can follow the <code>seq</code> and <code>ack</code> numbers in the Exchanges tab.</p>` },
  ],
};

export default {
  id: 'transport', icon: '🚪',
  title: { fr: 'Ports, UDP et TCP', en: 'Ports, UDP and TCP' },
  summary: { fr: 'Comment un paquet trouve le bon service sur une machine, et la différence entre la carte postale (UDP) et l\'appel (TCP).', en: 'How a packet finds the right service on a machine, and the difference between the postcard (UDP) and the phone call (TCP).' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : frapper à la porte 80', en: 'Exercise: knocking on door 80' },
      text: { fr: 'Passe en Simulation, ouvre le navigateur d\'Alice et va sur http://192.168.1.30. Dans l\'onglet Échanges, repère SYN, SYN-ACK, ACK puis la requête HTTP. Ensuite, repasse en Conception, désactive le serveur web de Serveur-Web et réessaie : que répond le serveur (drapeau RST) ?', en: 'Go to Simulation, open Alice\'s browser and go to http://192.168.1.30. In the Exchanges tab, find SYN, SYN-ACK, ACK, then the HTTP request. Then go back to Design, disable Web-Server\'s web service and try again: what does the server answer (RST flag)?' },
      build: (topo, t) => {
        const en = t('ex.router') === 'Router';
        const sw = topo.addNode('switch', 450, 280); sw.name = 'Switch1';
        const a = topo.addNode('pc', 200, 280); a.name = 'Alice'; a.ifaces[0].ip = '192.168.1.10';
        const w = topo.addNode('server', 700, 280); w.name = en ? 'Web-Server' : 'Serveur-Web'; w.ifaces[0].ip = '192.168.1.30'; w.services.http.enabled = true;
        w.services.http.page = en ? '<h1>Hello!</h1><p>This page travelled over a TCP connection, port 80.</p>' : '<h1>Bonjour !</h1><p>Cette page a voyagé dans une connexion TCP, port 80.</p>';
        topo.connect(a, sw); topo.connect(w, sw);
      },
    },
  },
};
