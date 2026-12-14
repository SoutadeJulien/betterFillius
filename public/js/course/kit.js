// Petits outils pour dessiner les schémas des leçons (SVG en texte)
import { iconURL } from '../icons.js';

export const C = { blue: '#2563eb', green: '#16a34a', orange: '#f97316', purple: '#a855f7', yellow: '#eab308', slate: '#334155', muted: '#64748b', teal: '#0d9488', red: '#dc2626' };

export const svg = (w, hgt, body) => `<svg viewBox="0 0 ${w} ${hgt}" class="diag">${defs()}${body}</svg>`;
const defs = () => `<defs>${Object.entries(C).map(([k, c]) => `<marker id="arr-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join('')}</defs>`;

export const img = (type, x, y, s = 64) => `<image href="${iconURL(type)}" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
export const txt = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'middle'}" font-size="${o.size || 12}" font-weight="${o.weight || 400}" fill="${o.fill || '#0f172a'}" font-family="${o.mono ? 'JetBrains Mono,Consolas,monospace' : 'Inter,Segoe UI,sans-serif'}"${o.italic ? ' font-style="italic"' : ''}>${s}</text>`;
export const box = (x, y, w, hgt, fill, stroke, r = 8, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="${r}" fill="${fill}" stroke="${stroke || 'none'}" stroke-width="2" ${extra}/>`;
export const cable = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#334155" stroke-width="5" stroke-linecap="round"/>`;
/** flèche droite ou courbe (si `bend`), couleur = clé de C */
export const arrow = (x1, y1, x2, y2, col = 'orange', o = {}) => {
  const d = o.bend ? `M${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - o.bend} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
  return `<path d="${d}" fill="none" stroke="${C[col]}" stroke-width="${o.w || 2.5}" ${o.dash === false ? '' : 'stroke-dasharray="6 5"'} marker-end="url(#arr-${col})"/>`;
};
export const envelope = (x, y, col = C.blue, label) => `<g transform="translate(${x} ${y})"><rect x="-14" y="-10" width="28" height="20" rx="3" fill="${col}" stroke="#fff" stroke-width="2"/><path d="M-11 -7 L0 2 L11 -7" stroke="#fff" stroke-width="1.6" fill="none"/></g>${label ? txt(x, y - 16, label, { size: 11, weight: 700, fill: col }) : ''}`;
export const step = (x, y, n, col = C.orange) => `<circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="2"/>${txt(x, y + 4, n, { size: 12, weight: 700, fill: '#fff' })}`;
/** appareil centré en (x, y) avec nom et sous-titre */
export const dev = (type, x, y, name, sub, s = 60) => img(type, x - s / 2, y - s / 2, s)
  + (name ? txt(x, y + s / 2 + 12, name, { weight: 700 }) : '')
  + (sub ? txt(x, y + s / 2 + 27, sub, { mono: true, size: 10.5, fill: '#475569' }) : '');
/** bulle de dialogue */
export const bubble = (x, y, w, s, col = C.slate) => `${box(x - w / 2, y - 15, w, 26, '#fff', col, 13)}${txt(x, y + 3, s, { size: 11.5, weight: 600, fill: col })}`;
/** zone (réseau) en pointillés */
export const zone = (x, y, w, hgt, col, label) => `${box(x, y, w, hgt, col + '14', col, 16, 'stroke-dasharray="7 5"')}${label ? txt(x + 14, y + 20, label, { anchor: 'start', weight: 700, size: 12, fill: col }) : ''}`;
