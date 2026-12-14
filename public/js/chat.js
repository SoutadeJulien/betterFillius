// Panneau Claude : envoie la question + l'état du réseau (+ capture du viewport) au serveur, qui pilote le CLI claude
import { buildContext } from './context.js';
import { renderMarkdown } from './md.js';
import { h } from './ui.js';
import { t, getLang } from './i18n.js';

const CHIPS = ['explain', 'wrong', 'last', 'next'];

export class ChatPanel {
  constructor(app) {
    this.app = app;
    this.$log = document.getElementById('chat-log');
    this.$text = document.getElementById('chat-text');
    this.$send = document.getElementById('chat-send');
    this.$status = document.getElementById('chat-status');
    this.$model = document.getElementById('chat-model');
    this.$shot = document.getElementById('chat-shot');
    this.sessionId = localStorage.getItem('bf.chat.session') || null;
    this.history = JSON.parse(localStorage.getItem('bf.chat.history') || '[]');
    this.busy = false;
    this.$model.value = localStorage.getItem('bf.chat.model') || '';
    this.$model.addEventListener('change', () => localStorage.setItem('bf.chat.model', this.$model.value));
    this.$shot.checked = localStorage.getItem('bf.chat.shot') !== '0';
    this.$shot.addEventListener('change', () => localStorage.setItem('bf.chat.shot', this.$shot.checked ? '1' : '0'));

    document.getElementById('chat-form').addEventListener('submit', e => { e.preventDefault(); this.submit(); });
    this.$text.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.submit(); } });
    this.$text.addEventListener('input', () => { this.$text.style.height = 'auto'; this.$text.style.height = Math.min(180, this.$text.scrollHeight) + 'px'; });
    document.getElementById('chat-reset').addEventListener('click', () => this.reset());
    this.drawChips();
    this.$log.addEventListener('click', e => {
      const ref = e.target.closest('.devref');
      if (ref) this.app.focusNode(ref.dataset.id);
    });
    this.redraw();
    this.health();
  }

  drawChips() {
    const chips = document.getElementById('chat-chips');
    chips.innerHTML = '';
    for (const k of CHIPS) chips.append(h('button', { type: 'button', onclick: () => this.ask(t('chip.' + k + '.q')) }, t('chip.' + k)));
  }
  /** Rafraîchit les textes après un changement de langue */
  relabel() { this.drawChips(); this.redraw(); this.health(); }
  async health() {
    if (location.protocol === 'file:') return this.status(t('chat.fileProto'), true);
    try {
      const r = await (await fetch('/api/health')).json();
      if (r.ok) this.status(t('chat.connected', { v: r.version }));
      else this.status(t('chat.noCli', { err: r.error }), true);
    } catch { this.status(t('chat.noServer'), true); }
  }
  status(text, err = false) { this.$status.textContent = text; this.$status.className = 'chat-status' + (err ? ' err' : ''); }

  reset() {
    if (this.busy) this.abort?.abort();
    this.sessionId = null; this.history = [];
    localStorage.removeItem('bf.chat.session'); this.save();
    this.redraw();
  }
  save() {
    localStorage.setItem('bf.chat.history', JSON.stringify(this.history.slice(-60)));
    if (this.sessionId) localStorage.setItem('bf.chat.session', this.sessionId);
  }

  submit() {
    const text = this.$text.value.trim();
    if (!text || this.busy) return;
    this.$text.value = ''; this.$text.style.height = '';
    this.send(text);
  }
  /** Pose une question depuis n'importe où dans l'app */
  /** opts.extra : contexte invisible ajouté au prompt ; opts.ref : petite étiquette affichée au-dessus de la question */
  ask(text, opts = {}) {
    if (document.body.classList.contains('chat-hidden')) this.app.toggleChat(true);
    if (this.busy) { this.$text.value = text; this.$text.focus(); return false; }
    this.send(text, opts);
    return true;
  }

  async send(text, opts = {}) {
    this.busy = true; this.$send.disabled = true;
    const withShot = this.$shot.checked;
    const image = withShot ? this.app.editor.snapshot() : null;
    const context = buildContext(this.app);
    this.history.push({ role: 'user', text, shot: withShot, ref: opts.ref });
    const msg = { role: 'assistant', text: '', pending: true };
    this.history.push(msg);
    this.redraw();

    const langLine = getLang() === 'en' ? 'Interface language: English. Answer in English.' : 'Langue de l\'interface : français. Réponds en français.';
    const prompt = `<etat_du_simulateur>\n${langLine}\n${context}\n</etat_du_simulateur>\n\n${opts.extra ? opts.extra + '\n\n' : ''}${text}`;
    this.abort = new AbortController();
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: this.abort.signal,
        body: JSON.stringify({ prompt, image, sessionId: this.sessionId, model: this.$model.value || undefined }),
      });
      if (!res.ok) throw new Error(await res.text());
      const reader = res.body.getReader(), dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let k;
        while ((k = buf.indexOf('\n\n')) >= 0) {
          const chunk = buf.slice(0, k); buf = buf.slice(k + 2);
          if (!chunk.startsWith('data: ')) continue;
          const ev = JSON.parse(chunk.slice(6));
          if (ev.type === 'session') this.sessionId = ev.id;
          else if (ev.type === 'delta') { msg.text += ev.text; this.updateLast(); }
          else if (ev.type === 'done') {
            if (ev.sessionId) this.sessionId = ev.sessionId;
            if (!msg.text && ev.result) msg.text = ev.result;
            if (ev.isError) { msg.error = true; if (/session|conversation/i.test(ev.result || '')) this.sessionId = null; }
            msg.meta = ev.durationMs ? `${(ev.durationMs / 1000).toFixed(1)} s` : '';
          } else if (ev.type === 'error') {
            msg.error = true; msg.text = (msg.text ? msg.text + '\n\n' : '') + ev.message;
            if (/resume|session|No conversation/i.test(ev.message)) { this.sessionId = null; localStorage.removeItem('bf.chat.session'); msg.text += '\n\n' + t('chat.resetNote'); }
          }
        }
      }
    } catch (e) {
      if (e.name !== 'AbortError') { msg.error = true; msg.text = (msg.text ? msg.text + '\n\n' : '') + t('chat.error', { msg: e.message }); }
    } finally {
      msg.pending = false;
      if (!msg.text) { msg.text = t('chat.noAnswer'); msg.error = true; }
      this.busy = false; this.$send.disabled = false;
      this.save(); this.redraw();
    }
  }

  // ---------- rendu ----------
  linkify(html) {
    const names = this.app.topo.nodes.map(n => [n.name, n.id]).sort((a, b) => b[0].length - a[0].length);
    if (!names.length) return html;
    const re = new RegExp(`(?<![\\w\\-])(${names.map(([n]) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w\\-])`, 'g');
    const map = new Map(names);
    // n'agit que sur le texte hors balises et hors <pre>
    return html.split(/(<pre[\s\S]*?<\/pre>|<[^>]+>)/g).map(part => part.startsWith('<') ? part
      : part.replace(re, m => `<span class="devref" data-id="${map.get(m)}" title="${t('chat.showInViewport')}">${m}</span>`)).join('');
  }
  renderMsg(m) {
    if (m.role === 'user') return h('div', { class: 'msg user' }, m.ref && h('span', { class: 'ref' }, m.ref), m.text, h('span', { class: 'att' }, '📎 ' + (m.shot ? t('chat.attShot') : t('chat.att'))));
    const el = h('div', { class: 'msg assistant' + (m.error ? ' error' : '') }, h('div', { class: 'who' }, '✦ Claude'));
    const body = h('div', { class: m.pending ? 'body typing' : 'body' });
    body.innerHTML = m.text ? this.linkify(renderMarkdown(m.text)) : (m.pending ? `<span style="color:var(--muted)">${t('chat.thinking')}</span>` : '');
    el.append(body);
    if (m.meta) el.append(h('div', { class: 'meta' }, m.meta));
    return el;
  }
  redraw() {
    this.$log.innerHTML = '';
    if (!this.history.length) {
      this.$log.append(h('div', { class: 'chat-empty' }, h('div', { class: 'big' }, '✦'),
        h('p', {}, t('chat.empty1')), h('p', {}, t('chat.empty2'))));
    }
    for (const m of this.history) this.$log.append(this.renderMsg(m));
    this.$log.scrollTop = this.$log.scrollHeight;
  }
  updateLast() {
    const last = this.$log.lastElementChild;
    const m = this.history[this.history.length - 1];
    const atBottom = this.$log.scrollTop + this.$log.clientHeight >= this.$log.scrollHeight - 40;
    if (last) last.replaceWith(this.renderMsg(m)); else this.redraw();
    if (atBottom) this.$log.scrollTop = this.$log.scrollHeight;
  }
}
