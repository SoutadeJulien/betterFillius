// Chapitre 4 — Ping, ICMP, TTL et traceroute
import { svg, txt, box, cable, arrow, dev, envelope, C } from './kit.js';
import { threeNetworks } from './scenes.js';

const diagPing = L => svg(680, 250, `
  ${cable(110, 80, 330, 80)}
  ${dev('pc', 110, 80, 'Alice', '192.168.1.10')}${dev('pc', 330, 80, 'Bob', '192.168.1.20')}
  ${arrow(145, 55, 295, 55, 'blue', { dash: false })}${txt(220, 44, L.req, { size: 11, weight: 700, fill: C.blue })}
  ${arrow(295, 108, 145, 108, 'green', { dash: false })}${txt(220, 128, L.rep, { size: 11, weight: 700, fill: C.green })}
  ${box(410, 20, 250, 210, '#0b1220', null, 10)}
  ${txt(422, 44, 'Alice> ping 192.168.1.20', { anchor: 'start', mono: true, size: 10.5, fill: '#fff' })}
  ${[0, 1, 2].map(i => txt(422, 68 + i * 18, `${L.line} seq=${i + 1} TTL=64 ${L.time}=${i ? 800 : 1600} ms`, { anchor: 'start', mono: true, size: 9.5, fill: '#86efac' })).join('')}
  ${txt(422, 140, L.stats, { anchor: 'start', mono: true, size: 9.5, fill: '#d1e3ff' })}
  ${txt(535, 175, L.n1, { size: 10.5, fill: '#fbbf24' })}${txt(535, 193, L.n2, { size: 10.5, fill: '#fbbf24' })}${txt(535, 211, L.n3, { size: 10.5, fill: '#fbbf24' })}
`);

const diagTtl = L => svg(680, 230, `
  ${cable(60, 110, 620, 110)}
  ${dev('pc', 60, 110, 'A')}${dev('router', 245, 110, 'R1')}${dev('router', 435, 110, 'R2')}${dev('pc', 620, 110, 'C')}
  ${envelope(150, 110, C.blue, 'TTL 64')}${envelope(340, 110, C.blue, 'TTL 63')}${envelope(530, 110, C.blue, 'TTL 62')}
  ${txt(245, 176, '−1', { weight: 700, fill: C.red, size: 14 })}${txt(435, 176, '−1', { weight: 700, fill: C.red, size: 14 })}
  ${txt(340, 214, L.note, { size: 11.5, fill: C.slate })}
`);

const diagTrace = L => {
  const row = (y, reach, label, col) => `${arrow(70, y, reach, y, col, { dash: false })}${txt(reach + 10, y + 4, label, { anchor: 'start', size: 11.5, weight: 600, fill: col === 'green' ? C.green : C.red })}`;
  return svg(680, 260, `
  ${dev('pc', 50, 40, '', '', 40)}${dev('router', 250, 40, 'R1', '', 40)}${dev('router', 420, 40, 'R2', '', 40)}${dev('pc', 600, 40, 'C', '', 40)}
  <line x1="250" y1="80" x2="250" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/><line x1="420" y1="80" x2="420" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/><line x1="600" y1="80" x2="600" y2="240" stroke="#e2e8f0" stroke-width="2" stroke-dasharray="4 4"/>
  ${txt(30, 124, 'TTL=1', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(140, 240, L.r1, 'red')}
  ${txt(30, 174, 'TTL=2', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(190, 410, L.r2, 'red')}
  ${txt(30, 224, 'TTL=3', { anchor: 'start', mono: true, size: 10, fill: C.muted })}${row(240, 590, '', 'green')}${txt(540, 228, L.c, { size: 11.5, weight: 600, fill: C.green })}
`);
};

const LESSONS = {
  fr: [
    {
      id: 'ping', title: 'Ping : « tu m\'entends ? »', html: () => `
<p>Quand « Internet ne marche pas », le premier réflexe de n'importe quel informaticien, c'est un <b>ping</b>. Il envoie un petit message <b>ICMP « echo request »</b> à une adresse ; si l'appareil est joignable, il répond par un <b>« echo reply »</b>. Le nom vient d'ailleurs du « ping » sonore des sonars de sous-marins : on envoie un son, on attend l'écho.</p>
${diagPing({ req: 'echo request', rep: 'echo reply', line: 'Réponse de 192.168.1.20 :', time: 'temps', stats: 'envoyés = 3, reçus = 3, perdus = 0', n1: '« Réponse » = joignable ✔', n2: 'temps = durée aller-retour', n3: 'perdus > 0 = problème quelque part' })}
<div class="keypoint"><b>Lire le résultat</b><ul>
<li><b>Réponse de…</b> : la machine est joignable dans les deux sens (aller ET retour).</li>
<li><b>Délai d'attente dépassé</b> : pas de réponse. Il faut chercher une IP, un masque, une passerelle ou une route incorrecte, à l'aller <i>ou</i> au retour.</li>
<li><b>Échec : aucune route</b> : l'appareil ne sait même pas par où envoyer (souvent une passerelle manquante).</li></ul></div>` },
    {
      id: 'ttl', title: 'Le TTL : la durée de vie d\'un paquet', html: () => `
<p>Chaque paquet IP contient un compteur appelé <b>TTL</b> (Time To Live). L'émetteur le met à <b>64</b>. Chaque <b>routeur</b> traversé lui retire <b>1</b>.</p>
${diagTtl({ note: 'Le paquet arrive chez C avec TTL = 62 : on sait qu\'il a traversé 2 routeurs.' })}
<p>Si le TTL tombe à <b>0</b>, le routeur <b>jette</b> le paquet et renvoie à l'émetteur un message ICMP « <b>TTL dépassé</b> ».</p>
<div class="analogy"><b>🎫 Un billet à correspondances limitées</b><br>Imagine un billet de train valable pour 64 correspondances au maximum. À chaque gare, on poinçonne une case. Plus de case : le voyage s'arrête là et on prévient l'expéditeur. Ça paraît radical, mais c'est ce qui évite qu'un paquet tourne en rond pour toujours si deux routeurs mal réglés se le renvoient.</div>
<div class="keypoint"><b>Astuce</b> : dans la réponse d'un ping, <code>TTL=63</code> veut dire « 1 routeur entre nous », <code>TTL=62</code> « 2 routeurs », etc.</div>` },
    {
      id: 'traceroute', title: 'Traceroute : suivre le chemin', html: () => `
<p><b>Traceroute</b> utilise astucieusement le TTL pour découvrir <b>chaque routeur</b> sur le chemin.</p>
${diagTrace({ r1: 'R1 jette le paquet → « TTL dépassé »', r2: 'R2 jette le paquet → « TTL dépassé »', c: 'C répond : arrivé !' })}
<ol class="steps"><li>Il envoie un paquet avec <b>TTL = 1</b> : le 1er routeur le jette et répond « TTL dépassé ». On connaît le 1er saut.</li>
<li>Puis <b>TTL = 2</b> : c'est le 2e routeur qui répond. Et ainsi de suite.</li>
<li>Quand c'est la destination elle-même qui répond, le chemin complet est connu.</li></ol>
<div class="reallife"><b>🏡 Essaie sur ton ordinateur</b><br>Sous Windows, ouvre l'invite de commandes et tape <code>tracert google.com</code>. Tu verras défiler ta box, puis les routeurs de ton fournisseur d'accès, puis ceux de Google. Les lignes avec des étoiles <code>*</code> sont des routeurs qui préfèrent ne pas répondre : ça arrive, ce n'est pas une panne.</div>
<div class="tryit"><b>🎯 Exercice</b><p>Lance un traceroute à travers deux routeurs et observe le TTL.</p><button class="primary" data-ex="1">Charger l'exercice</button></div>` },
  ],
  en: [
    {
      id: 'ping', title: 'Ping: “can you hear me?”', html: () => `
<p>When “the Internet doesn't work”, any IT person's first reflex is a <b>ping</b>. It sends a small <b>ICMP “echo request”</b> message to an address; if the device is reachable, it answers with an <b>“echo reply”</b>. The name comes from the “ping” of submarine sonar: send a sound, wait for the echo.</p>
${diagPing({ req: 'echo request', rep: 'echo reply', line: 'Reply from 192.168.1.20:', time: 'time', stats: 'sent = 3, received = 3, lost = 0', n1: '“Reply” = reachable ✔', n2: 'time = round-trip duration', n3: 'lost > 0 = a problem somewhere' })}
<div class="keypoint"><b>Reading the result</b><ul>
<li><b>Reply from…</b>: the machine is reachable both ways (there AND back).</li>
<li><b>Request timed out</b>: no answer. Look for a wrong IP, mask, gateway or route, on the way there <i>or</i> back.</li>
<li><b>Failed: no route</b>: the device does not even know where to send it (often a missing gateway).</li></ul></div>` },
    {
      id: 'ttl', title: 'TTL: a packet\'s lifetime', html: () => `
<p>Every IP packet carries a counter called <b>TTL</b> (Time To Live). The sender sets it to <b>64</b>. Every <b>router</b> it crosses takes <b>1</b> off.</p>
${diagTtl({ note: 'The packet reaches C with TTL = 62: we know it crossed 2 routers.' })}
<p>If the TTL reaches <b>0</b>, the router <b>drops</b> the packet and sends the sender an ICMP “<b>TTL exceeded</b>” message.</p>
<div class="analogy"><b>🎫 A ticket with limited connections</b><br>Imagine a train ticket valid for 64 connections at most. At every station, one box is punched. No boxes left: the journey ends there and the sender is told. It sounds harsh, but it's what stops a packet from looping forever if two badly configured routers keep bouncing it.</div>
<div class="keypoint"><b>Tip</b>: in a ping reply, <code>TTL=63</code> means “1 router between us”, <code>TTL=62</code> “2 routers”, and so on.</div>` },
    {
      id: 'traceroute', title: 'Traceroute: following the path', html: () => `
<p><b>Traceroute</b> cleverly uses the TTL to discover <b>every router</b> along the path.</p>
${diagTrace({ r1: 'R1 drops it → “TTL exceeded”', r2: 'R2 drops it → “TTL exceeded”', c: 'C replies: arrived!' })}
<ol class="steps"><li>It sends a packet with <b>TTL = 1</b>: the 1st router drops it and replies “TTL exceeded”. We know the 1st hop.</li>
<li>Then <b>TTL = 2</b>: the 2nd router replies. And so on.</li>
<li>When the destination itself replies, the whole path is known.</li></ol>
<div class="reallife"><b>🏡 Try it on your computer</b><br>On Windows, open the command prompt and type <code>tracert google.com</code>. You'll see your box, then your internet provider's routers, then Google's. Lines with stars <code>*</code> are routers that choose not to answer: that happens, it's not a fault.</div>
<div class="tryit"><b>🎯 Exercise</b><p>Run a traceroute through two routers and watch the TTL.</p><button class="primary" data-ex="1">Load the exercise</button></div>` },
  ],
};

export default {
  id: 'icmp', icon: '📡',
  title: { fr: 'Ping, TTL et traceroute', en: 'Ping, TTL and traceroute' },
  summary: { fr: 'Les outils pour tester un réseau : savoir si une machine répond, combien de routeurs on traverse, et par où on passe.', en: 'The tools to test a network: whether a machine answers, how many routers you cross, and which way you go.' },
  lessons: LESSONS,
  exercises: {
    1: {
      title: { fr: 'Exercice : sur la piste du paquet', en: 'Exercise: tracking the packet' },
      text: { fr: 'Le réseau est déjà fonctionnel. Passe en Simulation. Depuis PC-A, fais « ping 192.168.3.10 » : quel TTL vois-tu dans les réponses, et qu\'est-ce que ça t\'apprend ? Puis lance « traceroute 192.168.3.10 » et associe chaque ligne à un appareil du schéma.', en: 'The network already works. Go to Simulation. From PC-A, run “ping 192.168.3.10”: what TTL do you see in the replies, and what does it tell you? Then run “traceroute 192.168.3.10” and match each line to a device in the diagram.' },
      build: (topo, t) => threeNetworks(topo, t, true),
    },
  },
};
