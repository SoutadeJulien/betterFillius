// Cours intégré : chapitres → leçons courtes (schémas, analogies) + exercices chargés dans le simulateur
import { isValidIp, isValidMask, networkOf, broadcastOf, sameSubnet, prefixOf, ipToInt, intToIp } from './net.js';
import { t, getLang } from './i18n.js';
import { h } from './ui.js';
import { CHAPTERS } from './course/index.js';

const tr = o => (o && (o[getLang()] ?? o.fr)) || '';

export class LearnPanel {
  constructor(app) {
    this.app = app;
    this.seen = new Set(JSON.parse(localStorage.getItem('bf.learn.seen') || '[]'));
    this.done = new Set(JSON.parse(localStorage.getItem('bf.learn.exdone') || '[]'));
    this.passed = new Set(JSON.parse(localStorage.getItem('bf.learn.passed') || '[]'));
    this.view = JSON.parse(localStorage.getItem('bf.learn.view') || 'null'); // { ch, i } ou null = accueil
    this.el = h('div', { class: 'learn-overlay', hidden: true, onmousedown: e => { if (e.target === this.el) this.close(); } });
    document.body.append(this.el);
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && !this.el.hidden) this.close(); });
  }
  get chapters() { return CHAPTERS; }
  chapter(id) { return CHAPTERS.find(c => c.id === id); }
  markPassed(chId, n) { this.passed.add(`${chId}/${n}`); this.save(); if (!this.el.hidden) this.render(); }
  openChapter(id) { this.el.hidden = false; this.showLesson(id, 0); }
  lessonsOf(ch) { return ch.lessons[getLang()] || ch.lessons.fr; }
  progress(ch) { const ls = this.lessonsOf(ch); return { seen: ls.filter(l => this.seen.has(`${ch.id}/${l.id}`)).length, total: ls.length }; }
  save() {
    localStorage.setItem('bf.learn.seen', JSON.stringify([...this.seen]));
    localStorage.setItem('bf.learn.exdone', JSON.stringify([...this.done]));
    localStorage.setItem('bf.learn.passed', JSON.stringify([...this.passed]));
    localStorage.setItem('bf.learn.view', JSON.stringify(this.view));
  }

  open() { this.el.hidden = false; this.render(); }
  close() { this.el.hidden = true; document.body.classList.remove('learn-with-chat'); this.closeAsk(); }
  relabel() { if (!this.el.hidden) this.render(); }
  render() { if (this.view && this.chapter(this.view.ch)) this.showLesson(this.view.ch, this.view.i); else this.showHome(); }

  frame(navChildren, mainChildren) {
    const card = h('div', { class: 'learn-card' },
      h('nav', { class: 'learn-nav' }, navChildren),
      h('div', { class: 'learn-main' }, h('button', { class: 'learn-x', title: t('close'), onclick: () => this.close() }, '✕'), mainChildren));
    this.el.innerHTML = '';
    this.el.append(card);
  }

  // ---------- accueil : liste des chapitres ----------
  showHome() {
    this.view = null; this.save();
    const total = CHAPTERS.reduce((s, c) => s + this.progress(c).total, 0);
    const seen = CHAPTERS.reduce((s, c) => s + this.progress(c).seen, 0);
    const next = CHAPTERS.find(c => { const p = this.progress(c); return p.seen < p.total; });
    const nav = [h('div', { class: 'learn-brand' }, '📘 ' + t('learn.title')),
      h('div', { class: 'learn-progress' }, h('div', { class: 'bar' }, h('span', { style: `width:${total ? seen / total * 100 : 0}%` })), t('learn.overall', { seen, total })),
      ...CHAPTERS.flatMap((c, k) => [this.partHead(c, k, 'nav'), ...this.navChapter(c, k)])];
    const content = h('article', { class: 'learn-content' },
      h('h2', {}, t('learn.homeTitle')), h('p', { class: 'lead' }, t('learn.homeIntro')),
      next && h('button', { class: 'primary continue', onclick: () => this.showLesson(next.id, Math.min(this.progress(next).seen, this.progress(next).total - 1)) }, (seen ? t('learn.continue') : t('learn.start')) + ' : ' + tr(next.title) + ' →'),
      h('div', { class: 'chapters' }, CHAPTERS.flatMap((c, k) => {
        const p = this.progress(c), complete = p.seen === p.total;
        return [this.partHead(c, k, 'home'), h('button', { class: 'chap' + (complete ? ' complete' : ''), onclick: () => this.showLesson(c.id, 0) },
          h('div', { class: 'chap-icon' }, c.icon),
          h('div', { class: 'chap-body' },
            h('div', { class: 'chap-num' }, t('learn.chapter', { n: k + 1 }) + (complete ? ' · ✓' : '')),
            h('div', { class: 'chap-title' }, tr(c.title)),
            h('div', { class: 'chap-sum' }, tr(c.summary)),
            h('div', { class: 'bar small' }, h('span', { style: `width:${p.seen / p.total * 100}%` }))))];
      })));
    this.frame(nav, [content]);
  }
  /** titre de partie avant le premier chapitre de chaque partie */
  partHead(c, k, where) {
    const part = c.part || 1;
    if (k > 0 && (CHAPTERS[k - 1].part || 1) === part) return null;
    if (where === 'nav') return h('div', { class: 'nav-part' }, t('learn.part' + part));
    return h('div', { class: 'part-head' }, h('h3', {}, t('learn.part' + part)), h('p', {}, t('learn.part' + part + 'Intro')));
  }
  navChapter(c, k, activeLesson) {
    const p = this.progress(c);
    const items = [h('button', { class: 'nav-chap' + (activeLesson !== undefined ? ' active' : ''), onclick: () => this.showLesson(c.id, 0) },
      h('span', { class: 'num' }, p.seen === p.total ? '✓' : c.icon), h('span', {}, `${k + 1}. ${tr(c.title)}`))];
    if (activeLesson !== undefined) this.lessonsOf(c).forEach((l, i) => items.push(
      h('button', { class: 'nav-lesson' + (i === activeLesson ? ' active' : '') + (this.seen.has(`${c.id}/${l.id}`) ? ' seen' : ''), onclick: () => this.showLesson(c.id, i) },
        h('span', { class: 'dot' }, this.seen.has(`${c.id}/${l.id}`) && i !== activeLesson ? '✓' : i + 1), l.title)));
    return items;
  }

  // ---------- leçon ----------
  showLesson(chId, i) {
    const ch = this.chapter(chId), ls = this.lessonsOf(ch);
    i = Math.max(0, Math.min(ls.length - 1, i));
    const L = ls[i];
    this.view = { ch: chId, i };
    this.seen.add(`${chId}/${L.id}`); this.save();
    const k = CHAPTERS.indexOf(ch);
    const nav = [h('button', { class: 'learn-brand back', onclick: () => this.showHome() }, '← 📘 ' + t('learn.allChapters')),
      ...CHAPTERS.flatMap((c, j) => [this.partHead(c, j, 'nav'), ...this.navChapter(c, j, c === ch ? i : undefined)])];
    const content = h('article', { class: 'learn-content' });
    content.innerHTML = `<div class="learn-step">${t('learn.chapter', { n: k + 1 })} · ${tr(ch.title)} — ${t('learn.lesson', { n: i + 1, total: ls.length })}</div><h2>${L.title}</h2>` + L.html();
    content.querySelectorAll('[data-checker]').forEach(el => this.checker(el));
    content.querySelectorAll('[data-calc]').forEach(el => this.calc(el));
    content.querySelectorAll('[data-quiz]').forEach(el => this.quiz(el, L.quiz || []));
    content.querySelectorAll('[data-ex]').forEach(b => {
      const key = `${ch.id}/${b.dataset.ex}`;
      if (this.passed.has(key)) b.insertAdjacentHTML('afterend', ` <span class="ex-done passed">🏆 ${t('learn.exPassed')}</span>`);
      else if (this.done.has(key)) b.insertAdjacentHTML('afterend', ` <span class="ex-done">${t('learn.exDone')}</span>`);
      b.addEventListener('click', () => this.loadExercise(ch, b.dataset.ex));
    });
    const nextCh = CHAPTERS[k + 1];
    this.lessonCtx = { ch, L, content };
    this.sectionize(content);
    content.addEventListener('contextmenu', e => this.contextMenu(e));
    const dock = h('div', { class: 'ask-dock', hidden: true });
    this.dock = dock;
    const foot = h('footer', { class: 'learn-foot' },
      h('button', { onclick: () => i > 0 ? this.showLesson(chId, i - 1) : (k > 0 ? this.showLesson(CHAPTERS[k - 1].id, this.lessonsOf(CHAPTERS[k - 1]).length - 1) : this.showHome()) }, '← ' + t('learn.prev')),
      h('button', { class: 'ask', title: t('learn.askTip'), onclick: () => this.openAsk({ scope: 'page' }) }, '✦ ' + t('learn.ask')),
      i < ls.length - 1
        ? h('button', { class: 'primary', onclick: () => this.showLesson(chId, i + 1) }, t('learn.next') + ' →')
        : nextCh
          ? h('button', { class: 'primary', onclick: () => this.showLesson(nextCh.id, 0) }, t('learn.nextChapter') + ' →')
          : h('button', { class: 'primary', onclick: () => this.showHome() }, t('learn.finish')));
    this.frame(nav, [content, dock, foot]);
    content.scrollTop = 0;
  }

  // ---------- questions libres à Claude depuis le cours ----------

  /** regroupe chaque <h3> et ce qui le suit dans une <section>, avec un petit bouton ✦ visible au survol */
  sectionize(content) {
    const kids = [...content.children];
    if (!kids.some(k => k.tagName === 'H3')) return;
    let sec = null;
    for (const k of kids) {
      if (k.tagName === 'H3') {
        sec = h('section', { class: 'lsec' });
        k.before(sec);
        const title = k.textContent.trim();
        k.append(h('button', { class: 'sec-ask', title: t('learn.secAsk'), onclick: e => { e.stopPropagation(); this.openAsk({ scope: 'section', section: sec, title }); } }, '✦ ' + t('learn.question')));
      }
      if (sec) sec.append(k);
    }
  }

  contextMenu(e) {
    if (e.target.closest('input, textarea, select, .ask-box')) return;
    const content = this.lessonCtx.content;
    const sel = getSelection();
    const selText = sel && !sel.isCollapsed && content.contains(sel.anchorNode) ? sel.toString().trim() : '';
    const sec = e.target.closest('.lsec');
    const items = [];
    if (selText) {
      const block = this.blockOf(sel.anchorNode);
      items.push([t('learn.askSel'), () => this.openAsk({ scope: 'selection', text: selText, after: block })]);
    }
    if (sec) items.push([t('learn.askSec', { s: this.secTitle(sec) }), () => this.openAsk({ scope: 'section', section: sec, title: this.secTitle(sec) })]);
    items.push([t('learn.askPage'), () => this.openAsk({ scope: 'page' })]);
    e.preventDefault();
    this.closeMenu();
    const menu = h('div', { class: 'learn-ctx' }, items.map(([label, fn]) => h('button', { onclick: () => { this.closeMenu(); fn(); } }, '✦ ' + label)));
    menu.style.left = Math.min(e.clientX, innerWidth - 300) + 'px';
    menu.style.top = Math.min(e.clientY, innerHeight - 40 * items.length - 10) + 'px';
    this.el.append(menu);
    this.menu = menu;
    setTimeout(() => window.addEventListener('mousedown', this._close = ev => { if (!menu.contains(ev.target)) this.closeMenu(); }), 0);
  }
  closeMenu() { this.menu?.remove(); this.menu = null; if (this._close) window.removeEventListener('mousedown', this._close); }
  secTitle(sec) { const h3 = sec.querySelector('h3'); return h3 ? h3.firstChild.textContent.trim() : ''; }
  blockOf(node) {
    const content = this.lessonCtx.content;
    let el = node.nodeType === 1 ? node : node.parentElement;
    while (el && el.parentElement !== content && !el.parentElement.classList.contains('lsec')) el = el.parentElement;
    return el && el !== content ? el : null;
  }
  closeAsk() { this.askBox?.remove(); this.askBox = null; if (this.dock) this.dock.hidden = true; }

  /** ouvre la petite zone de saisie, au bon endroit, pour une question sur une partie, une sélection ou la page */
  openAsk(o) {
    this.closeAsk();
    const { ch, L, content } = this.lessonCtx;
    const label = o.scope === 'page' ? t('learn.askOnPage', { s: L.title })
      : o.scope === 'section' ? t('learn.askOnSec', { s: o.title })
      : t('learn.askOnSel', { s: o.text.length > 70 ? o.text.slice(0, 67) + '…' : o.text });
    const ta = h('textarea', { rows: 2, placeholder: t('learn.askPh') });
    const send = () => {
      const q = ta.value.trim();
      if (!q) { ta.focus(); return; }
      const excerpt = (o.scope === 'page' ? content.innerText : o.scope === 'section' ? o.section.innerText : o.text).split('✦ ' + t('learn.question')).join('');
      const where = `${tr(ch.title)} › ${L.title}` + (o.scope === 'section' ? ` › ${o.title}` : '');
      const extra = `<extrait_du_cours>\nPassage du cours intégré que l'utilisateur est en train de lire (${where})` +
        (o.scope === 'selection' ? ', il a sélectionné ce texte' : o.scope === 'section' ? ', cette partie de la leçon' : ', toute la leçon') +
        ` :\n${excerpt.replace(/\n{3,}/g, '\n\n').slice(0, o.scope === 'page' ? 7000 : 3500)}\n</extrait_du_cours>\nIl pose la question ci-dessous à propos de ce passage. Réponds en t'appuyant dessus, simplement, en débutant.`;
      const ref = '📘 ' + (o.scope === 'page' ? L.title : o.scope === 'section' ? o.title : '« ' + (o.text.length > 50 ? o.text.slice(0, 47) + '…' : o.text) + ' »');
      document.body.classList.add('learn-with-chat');
      if (this.app.chat.busy) { this.app.toast(t('learn.askBusy')); return; }
      this.app.chat.ask(q, { extra, ref });
      this.closeAsk();
    };
    ta.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
      if (e.key === 'Escape') { e.stopPropagation(); this.closeAsk(); }
    });
    const box = h('div', { class: 'ask-box' + (o.scope === 'page' ? ' page' : '') },
      h('div', { class: 'ask-label' }, '✦ ' + label), ta,
      h('div', { class: 'ask-actions' }, h('span', { class: 'ask-hint' }, t('learn.askKeys')),
        h('button', { onclick: () => this.closeAsk() }, t('learn.askCancel')),
        h('button', { class: 'primary', onclick: send }, t('learn.askSend'))));
    this.askBox = box;
    if (o.scope === 'page') { this.dock.hidden = false; this.dock.append(box); }
    else if (o.scope === 'section') o.section.querySelector('h3').after(box);
    else if (o.after) o.after.after(box);
    else content.append(box);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    ta.focus({ preventScroll: true });
  }

  // ---------- outil interactif : « même rue ? » ----------
  checker(el) {
    const a = h('input', { value: '192.168.1.10', class: 'mono' }), b = h('input', { value: '192.168.1.20', class: 'mono' }), m = h('input', { value: '255.255.255.0', class: 'mono' });
    const out = h('div', { class: 'checker-out' });
    const run = () => {
      const A = a.value.trim(), B = b.value.trim(), M = m.value.trim();
      a.classList.toggle('invalid', !isValidIp(A)); b.classList.toggle('invalid', !isValidIp(B)); m.classList.toggle('invalid', !isValidMask(M));
      if (!isValidIp(A) || !isValidIp(B) || !isValidMask(M)) { out.className = 'checker-out'; out.textContent = t('chk.invalid'); return; }
      const same = sameSubnet(A, B, M);
      out.className = 'checker-out ' + (same ? 'ok' : 'ko');
      out.innerHTML = `${t('chk.street')} A : <code>${networkOf(A, M)}</code> · ${t('chk.street')} B : <code>${networkOf(B, M)}</code> (/${prefixOf(M)})<br><b>${same ? '✔ ' + t('chk.same') : '✘ ' + t('chk.diff')}</b>`;
    };
    [a, b, m].forEach(x => x.addEventListener('input', run));
    el.append(h('div', { class: 'checker-row' }, h('label', {}, t('chk.a')), a, h('label', {}, t('chk.b')), b, h('label', {}, t('f.mask')), m), out);
    run();
  }

  // ---------- calculateur de sous-réseau (binaire) ----------
  calc(el) {
    const ip = h('input', { value: el.dataset.ip || '192.168.1.130', class: 'mono' });
    const pf = h('input', { value: el.dataset.prefix || '26', class: 'mono', type: 'number', min: 0, max: 32, style: 'width:70px' });
    const out = h('div', { class: 'calc-out' });
    const bin = n => n.toString(2).padStart(32, '0').match(/.{8}/g);
    const run = () => {
      const A = ip.value.trim(), P = Number(pf.value);
      const okIp = isValidIp(A), okP = Number.isInteger(P) && P >= 0 && P <= 32;
      ip.classList.toggle('invalid', !okIp); pf.classList.toggle('invalid', !okP);
      if (!okIp || !okP) { out.textContent = t('chk.invalid'); return; }
      const m = P === 0 ? 0 : (0xFFFFFFFF << (32 - P)) >>> 0, M = intToIp(m);
      const net = networkOf(A, M), bc = broadcastOf(A, M);
      const hosts = P >= 31 ? (P === 31 ? 2 : 1) : 2 ** (32 - P) - 2;
      const first = P >= 31 ? net : intToIp(ipToInt(net) + 1), last = P >= 31 ? bc : intToIp(ipToInt(bc) - 1);
      const row = (label, n, cls) => {
        const bits = bin(n).map((oct, oi) => [...oct].map((b, bi) => `<span class="${oi * 8 + bi < P ? 'bn' : 'bh'}">${b}</span>`).join('')).join('<span class="bdot">.</span>');
        return `<tr class="${cls || ''}"><td>${label}</td><td class="mono">${intToIp(n)}</td><td class="bits">${bits}</td></tr>`;
      };
      out.innerHTML = `<table class="calc-tbl">${row(t('calc.ip'), ipToInt(A))}${row(t('calc.mask') + ` (/${P})`, m)}${row(t('calc.network'), ipToInt(net), 'hl')}${row(t('calc.broadcast'), ipToInt(bc))}</table>
        <div class="calc-sum"><span><b>${t('calc.range')}</b> <code>${first}</code> → <code>${last}</code></span><span><b>${t('calc.hosts')}</b> ${hosts.toLocaleString()}</span></div>
        <div class="calc-legend"><span class="bn">■</span> ${t('calc.netBits')} &nbsp; <span class="bh">■</span> ${t('calc.hostBits')}</div>`;
    };
    [ip, pf].forEach(x => x.addEventListener('input', run));
    el.append(h('div', { class: 'checker-row calc-row' }, h('label', {}, t('calc.ip')), ip, h('label', {}, t('calc.prefix')), pf), out);
    run();
  }

  // ---------- quiz ----------
  quiz(el, items) {
    el.classList.add('quiz');
    el.append(h('div', { class: 'quiz-title' }, '❓ ' + t('quiz.title')));
    items.forEach((q, qi) => {
      const box = h('div', { class: 'quiz-q' }, h('div', { class: 'quiz-text' }, `${qi + 1}. ${q.q}`));
      const fb = h('div', { class: 'quiz-fb' });
      const btns = q.a.map((a, ai) => h('button', { class: 'quiz-a', onclick: () => {
        btns.forEach((b, bi) => { b.disabled = true; if (bi === q.ok) b.classList.add('ok'); });
        if (ai !== q.ok) btns[ai].classList.add('ko');
        fb.className = 'quiz-fb ' + (ai === q.ok ? 'ok' : 'ko');
        fb.innerHTML = `<b>${ai === q.ok ? t('quiz.right') : t('quiz.wrong')}</b> ${q.why || ''}`;
      } }, a));
      box.append(h('div', { class: 'quiz-answers' }, btns), fb);
      el.append(box);
    });
  }

  // ---------- exercices ----------
  loadExercise(ch, n) {
    const ex = ch.exercises?.[n];
    if (!ex) return;
    const app = this.app;
    if (app.topo.nodes.length && !confirm(t('learn.replace'))) return;
    app.setMode('design');
    app.topo.load({ nodes: [], links: [], nextId: 1 });
    ex.build(app.topo, t);
    app.topo.changed();
    app.editor.select(null);
    this.close();
    requestAnimationFrame(() => app.editor.fit());
    this.done.add(`${ch.id}/${n}`); this.save();
    app.exercise.start(ch, n, ex);
  }
}
