// Rendu Markdown pour les réponses de Claude, sans dépendance :
// titres, paragraphes, gras/italique/barré, code en ligne et blocs, liens, listes imbriquées
// (puces, numérotées, cases à cocher), citations (avec Markdown dedans), tableaux (alignements),
// séparateurs. Tout le texte est échappé : aucun HTML brut venant de la réponse n'est injecté.
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inline(s) {
  const keep = [];
  const stash = html => { keep.push(html); return `\u0000${keep.length - 1}\u0000`; };
  s = s
    .replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, __, c) => stash(`<code>${esc(c.trim())}</code>`))
    .replace(/\\([\\`*_{}[\]()#+\-.!|~>])/g, (_, c) => stash(esc(c)))
    .replace(/\[([^\]]+)\]\(\s*(https?:\/\/[^\s)]+)\s*\)/g, (_, label, url) => stash(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inline(label)}</a>`))
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g, (_, pre, url) => pre + stash(`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>`));
  s = esc(s)
    .replace(/\*\*\*([^*\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_\n]+?)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/(^|[^\w])_(?!\s)([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>')
    .replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
}

const RE = {
  fence: /^\s{0,3}(`{3,}|~{3,})\s*([\w+-]*)/,
  heading: /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/,
  hr: /^\s{0,3}([-*_])(\s*\1){2,}\s*$/,
  quote: /^\s{0,3}>\s?/,
  item: /^(\s*)([-*+]|\d{1,9}[.)])\s+(.*)$/,
  tableSep: /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/,
};
const isTableRow = l => l.includes('|') && l.trim() !== '';
const splitRow = l => {
  let s = l.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  return s.split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
};
const startsBlock = (l, next) => RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) || RE.quote.test(l) || RE.item.test(l)
  || (isTableRow(l) && next !== undefined && RE.tableSep.test(next));

function renderList(lines, i) {
  // liste à partir de lines[i] ; gère l'imbrication par l'indentation
  const first = lines[i].match(RE.item);
  const indent = first[1].replace(/\t/g, '    ').length;
  const ordered = /\d/.test(first[2]);
  const start = ordered ? parseInt(first[2], 10) : 1;
  let html = ordered ? `<ol${start !== 1 ? ` start="${start}"` : ''}>` : '<ul>';
  while (i < lines.length) {
    const m = lines[i].match(RE.item);
    if (!m) break;
    const ind = m[1].replace(/\t/g, '    ').length;
    if (ind < indent) break;
    if (ind > indent) { // sous-liste rattachée à l'élément précédent
      const sub = renderList(lines, i);
      html = html.replace(/<\/li>$/, sub.html + '</li>');
      i = sub.i; continue;
    }
    if (/\d/.test(m[2]) !== ordered) break;
    let text = m[3]; i++;
    // lignes de continuation (indentées, ni vides ni nouvel élément)
    while (i < lines.length && lines[i].trim() && !RE.item.test(lines[i]) && /^\s+\S/.test(lines[i]) && !startsBlock(lines[i].trim(), lines[i + 1])) text += ' ' + lines[i++].trim();
    // un élément suivi d'une ligne vide puis d'un élément de même liste : on continue
    if (i + 1 < lines.length && !lines[i]?.trim() && RE.item.test(lines[i + 1]) && lines[i + 1].match(RE.item)[1].length >= indent) i++;
    const task = text.match(/^\[([ xX])\]\s+(.*)$/);
    html += task
      ? `<li class="task"><input type="checkbox" disabled${task[1] !== ' ' ? ' checked' : ''}> ${inline(task[2])}</li>`
      : `<li>${inline(text)}</li>`;
  }
  return { html: html + (ordered ? '</ol>' : '</ul>'), i };
}

export function renderMarkdown(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  let out = '', i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;
    if (!line.trim()) { i++; continue; }

    if ((m = line.match(RE.fence))) {
      const fence = m[1], lang = m[2];
      const buf = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) buf.push(lines[i++]);
      i++;
      out += `<pre${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`;
      continue;
    }
    if ((m = line.match(RE.heading))) { const n = m[1].length; out += `<h${n}>${inline(m[2])}</h${n}>`; i++; continue; }
    if (RE.hr.test(line) && !RE.item.test(line)) { out += '<hr>'; i++; continue; }

    if (isTableRow(line) && i + 1 < lines.length && RE.tableSep.test(lines[i + 1])) {
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : '');
      const cell = (tag, c, k) => `<${tag}${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${inline(c)}</${tag}>`;
      let html = '<div class="md-table"><table><thead><tr>' + head.map((c, k) => cell('th', c, k)).join('') + '</tr></thead><tbody>';
      i += 2;
      while (i < lines.length && isTableRow(lines[i]) && !RE.fence.test(lines[i])) {
        const cells = splitRow(lines[i++]);
        html += '<tr>' + head.map((_, k) => cell('td', cells[k] ?? '', k)).join('') + '</tr>';
      }
      out += html + '</tbody></table></div>';
      continue;
    }

    if (RE.quote.test(line)) {
      const buf = [];
      while (i < lines.length && (RE.quote.test(lines[i]) || (lines[i].trim() && !startsBlock(lines[i], lines[i + 1]) && buf.length))) buf.push(lines[i++].replace(RE.quote, ''));
      out += `<blockquote>${renderMarkdown(buf.join('\n'))}</blockquote>`;
      continue;
    }

    if (RE.item.test(line)) { const r = renderList(lines, i); out += r.html; i = r.i; continue; }

    const buf = [line]; i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) buf.push(lines[i++]);
    out += `<p>${buf.map(l => inline(l.trim())).join('<br>')}</p>`;
  }
  return out;
}
