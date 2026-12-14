// Topologie : appareils, interfaces, câbles (ce qui est sauvegardé)
import { randomMac } from './net.js';
import { t } from './i18n.js';

export const TYPES = {
  pc:     { label: 'PC',       prefix: 'PC',       host: true,  maxIf: 1 },
  laptop: { label: 'Portable', prefix: 'Portable', host: true,  maxIf: 1 },
  server: { label: 'Serveur',  prefix: 'Serveur',  host: true,  maxIf: 1 },
  switch: { label: 'Switch',   prefix: 'Switch',   host: false, maxIf: 16 },
  router: { label: 'Routeur',  prefix: 'Routeur',  host: false, maxIf: 8, router: true },
};

export function defaultServices() {
  return {
    dns: { enabled: false, records: [] },
    http: { enabled: false, page: t('svc.defaultPage') },
    dhcp: { enabled: false, start: '192.168.0.100', end: '192.168.0.150', mask: '255.255.255.0', gateway: '', dns: '' },
  };
}

export class Topology {
  constructor() {
    this.nodes = []; this.links = []; this.nextId = 1;
    this.listeners = new Set();
  }
  uid(p) { return p + (this.nextId++); }
  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  changed() { for (const fn of this.listeners) fn(); }

  uniqueName(prefix) {
    let i = 1;
    while (this.nodes.some(n => n.name === prefix + i)) i++;
    return prefix + i;
  }

  addNode(type, x, y) {
    const tp = TYPES[type];
    const node = { id: this.uid('n'), type, name: this.uniqueName(t('prefix.' + type)), x: Math.round(x), y: Math.round(y), ifaces: [] };
    if (tp.host) {
      const hostCount = this.nodes.filter(n => TYPES[n.type].host).length;
      Object.assign(node, { gateway: '', dns: '', dhcp: false, services: defaultServices() });
      const ifc = this.mkIface(node, 'eth0');
      ifc.ip = `192.168.0.${10 + hostCount}`;
      node.ifaces.push(ifc);
    }
    if (tp.router) Object.assign(node, { routes: [], firewall: { enabled: false, defaultAction: 'allow', rules: [] } });
    this.nodes.push(node);
    this.changed();
    return node;
  }

  mkIface(node, name) {
    return { id: this.uid('if'), name, mac: randomMac(), ip: '', mask: node.type === 'switch' ? '' : '255.255.255.0', linkId: null };
  }

  freeIface(node) {
    const free = node.ifaces.find(i => !i.linkId);
    if (free) return free;
    const t = TYPES[node.type];
    if (node.ifaces.length >= t.maxIf) return null;
    const idx = node.ifaces.length;
    const ifc = this.mkIface(node, node.type === 'switch' ? `port${idx + 1}` : `eth${idx}`);
    node.ifaces.push(ifc);
    return ifc;
  }

  node(id) { return this.nodes.find(n => n.id === id); }
  link(id) { return this.links.find(l => l.id === id); }
  iface(id) {
    for (const node of this.nodes) { const iface = node.ifaces.find(i => i.id === id); if (iface) return { node, iface }; }
    return null;
  }
  peer(iface) {
    if (!iface.linkId) return null;
    const l = this.link(iface.linkId);
    if (!l) return null;
    return this.iface(l.a === iface.id ? l.b : l.a);
  }
  linkEnds(l) { return [this.iface(l.a), this.iface(l.b)]; }

  connect(a, b) {
    if (a === b) return { error: 'Un appareil ne peut pas être relié à lui-même.' };
    const already = this.links.some(l => {
      const [x, y] = this.linkEnds(l);
      return (x.node === a && y.node === b) || (x.node === b && y.node === a);
    });
    if (already) return { error: `${a.name} et ${b.name} sont déjà reliés.` };
    const ia = this.freeIface(a), ib = this.freeIface(b);
    if (!ia) return { error: `${a.name} n'a plus de port libre.` };
    if (!ib) return { error: `${b.name} n'a plus de port libre.` };
    const link = { id: this.uid('l'), a: ia.id, b: ib.id };
    ia.linkId = ib.linkId = link.id;
    this.links.push(link);
    this.changed();
    return { link };
  }

  removeLink(id) {
    const l = this.link(id);
    if (!l) return;
    for (const end of this.linkEnds(l)) if (end) end.iface.linkId = null;
    this.links = this.links.filter(x => x !== l);
    this.changed();
  }

  removeNode(id) {
    const n = this.node(id);
    if (!n) return;
    for (const i of n.ifaces) if (i.linkId) this.removeLink(i.linkId);
    this.nodes = this.nodes.filter(x => x !== n);
    this.changed();
  }

  toJSON() { return { version: 1, nextId: this.nextId, nodes: this.nodes, links: this.links }; }
  load(data) {
    this.nodes = structuredClone(data.nodes || []);
    this.links = structuredClone(data.links || []);
    this.nextId = data.nextId || 1;
    for (const n of this.nodes) {
      if (TYPES[n.type].host) n.services = { ...defaultServices(), ...(n.services || {}) };
      if (TYPES[n.type].router) { n.routes ||= []; n.firewall ||= { enabled: false, defaultAction: 'allow', rules: [] }; }
    }
    this.changed();
  }
}
