// Description textuelle de l'état du simulateur, jointe à chaque message envoyé à Claude
import { TYPES } from './model.js';
import { prefixOf } from './net.js';

export function buildContext(app) {
  const { topo, sim } = app;
  const L = [];
  L.push(`Mode : ${app.mode === 'sim' ? `simulation en cours (temps simulé t = ${(sim.time / 1000).toFixed(1)} s${sim.paused ? ', en pause' : ''}, vitesse ×${sim.speed})` : 'conception (édition du réseau, pas de trafic)'}`);
  const sel = app.editor.selection;
  if (sel?.kind === 'node') L.push(`Élément sélectionné : ${topo.node(sel.id)?.name}`);
  if (sel?.kind === 'link') { const [a, b] = topo.linkEnds(topo.link(sel.id)); L.push(`Élément sélectionné : câble ${a.node.name}:${a.iface.name} ↔ ${b.node.name}:${b.iface.name}`); }
  if (app.mission) L.push(`Exercice en cours (cours intégré) : « ${app.mission.title} » — consigne : ${app.mission.text}. Guide l'utilisateur sans lui donner directement la solution, sauf s'il la demande.`);
  const open = [...app.windows.values()].map(w => `${w.node.name} (onglet ${w.tab})`);
  if (open.length) L.push(`Fenêtres ouvertes : ${open.join(', ')}`);

  L.push('', `## Appareils (${topo.nodes.length})`);
  if (!topo.nodes.length) L.push('(aucun : le viewport est vide)');
  for (const n of topo.nodes) {
    const t = TYPES[n.type];
    L.push(`- ${n.name} — ${t.label}${n.type === 'server' ? ' (Linux)' : ''}`);
    for (const i of n.ifaces) {
      const p = topo.peer(i);
      const addr = n.type === 'switch' ? '' : ` IP ${i.ip || '(non configurée)'}${i.mask ? ` masque ${i.mask} (/${prefixOf(i.mask)})` : ''}`;
      L.push(`    · ${i.name} MAC ${i.mac}${addr} → ${p ? `relié à ${p.node.name}:${p.iface.name}` : 'non branché'}`);
    }
    if (!n.ifaces.length) L.push('    · aucune interface utilisée (rien de branché)');
    if (t.host) {
      L.push(`    · passerelle ${n.gateway || '(aucune)'} · DNS ${n.dns || '(aucun)'}${n.dhcp ? ' · configuration par DHCP' : ''}`);
      const s = n.services || {};
      if (s.dns?.enabled) L.push(`    · service DNS actif, enregistrements : ${s.dns.records.length ? s.dns.records.map(r => `${r.name || '?'} → ${r.ip || '?'}`).join(', ') : 'aucun'}`);
      if (s.http?.enabled) L.push(`    · service Web actif (port 80), page : ${JSON.stringify(s.http.page.slice(0, 160))}`);
      if (s.dhcp?.enabled) L.push(`    · service DHCP actif : plage ${s.dhcp.start} – ${s.dhcp.end}, masque ${s.dhcp.mask}, passerelle ${s.dhcp.gateway || '—'}, DNS ${s.dhcp.dns || '—'}`);
    }
    if (t.router) {
      const natIf = n.ifaces.filter(i => i.nat).map(i => i.name);
      L.push(`    · NAT : ${natIf.length ? `actif, interface côté Internet ${natIf.join(', ')}` : 'désactivé'}`);
      const fw = n.firewall;
      L.push(`    · pare-feu : ${fw?.enabled ? `actif, politique par défaut « ${fw.defaultAction === 'deny' ? 'bloquer' : 'autoriser'} », règles : ${fw.rules.length ? fw.rules.map((r, k) => `${k + 1}) ${r.action === 'deny' ? 'bloquer' : 'autoriser'} ${r.proto} de ${r.src || 'tout'} vers ${r.dst || 'tout'}${r.port ? ` port ${r.port}` : ''}`).join(' ; ') : 'aucune'} (les réponses aux échanges autorisés passent automatiquement)` : 'désactivé'}`);
    }
    if (t.router || n.routes?.length) L.push(`    · routes statiques : ${n.routes.length ? n.routes.map(r => `${r.dest || '?'}/${r.mask || '?'} via ${r.gw || '?'}`).join(' ; ') : 'aucune'}`);
  }

  L.push('', `## Câbles (${topo.links.length})`);
  for (const l of topo.links) { const [a, b] = topo.linkEnds(l); L.push(`- ${a.node.name}:${a.iface.name} ↔ ${b.node.name}:${b.iface.name}`); }

  if (sim) {
    L.push('', '## État dynamique (simulation)');
    for (const n of topo.nodes) {
      const rt = sim.rt.get(n.id);
      if (!rt) continue;
      if (rt.arp.size) L.push(`- Table ARP de ${n.name} : ${[...rt.arp].map(([ip, e]) => `${ip}=${e.mac}`).join(', ')}`);
      if (rt.mac.size) L.push(`- Table MAC de ${n.name} : ${[...rt.mac].map(([mac, e]) => `${mac}→${n.ifaces.find(i => i.id === e.port)?.name}`).join(', ')}`);
      if (rt.leases.size) L.push(`- Baux DHCP de ${n.name} : ${[...rt.leases].map(([m, ip]) => `${m}=${ip}`).join(', ')}`);
    }
    const recent = sim.log.slice(-50);
    L.push('', `## Derniers échanges (${recent.length} sur ${sim.log.length}, du plus ancien au plus récent ; ⬆ envoyé, ⬇ reçu)`);
    if (!recent.length) L.push('(aucun trafic pour l\'instant)');
    for (const e of recent) L.push(`t=${(e.t / 1000).toFixed(2)}s ${e.node}:${e.iface} ${e.dir === 'drop' ? '⛔ BLOQUÉ' : e.dir === 'out' ? '⬆' : '⬇'} [${e.proto}] ${e.src} → ${e.dst} : ${e.info}`);
  }

  const terms = [...app.terminals.values()].filter(t => t.history.length);
  if (terms.length) {
    L.push('', '## Terminaux (dernières lignes)');
    for (const t of terms) {
      L.push(`### ${t.node.name}`);
      L.push(...t.lines.slice(-25).map(l => '  ' + l.text));
    }
  }
  return L.join('\n');
}
