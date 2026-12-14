// Suivi d'un exercice du cours : la carte « mission » et la validation automatique des objectifs.
// Le terminal, le navigateur, le simulateur et les fenêtres signalent ce qui se passe via app.report(ev) ;
// chaque objectif de l'exercice (course/goals.js) regarde ces évènements et se coche tout seul.
import { t, getLang } from './i18n.js';
import { h } from './ui.js';
import { GOALS } from './course/goals.js';

const tr = o => (o && (o[getLang()] ?? o.fr)) || '';
const $ = id => document.getElementById(id);

export class ExerciseTracker {
  constructor(app) {
    this.app = app;
    this.cur = null; // { ch, n, ex, goals: [{ def, done }] }
    $('mission-close').onclick = () => this.stop();
    $('mission-hint').onclick = () => this.cur && app.chat.ask(t('mission.hintQ', { title: tr(this.cur.ex.title), text: tr(this.cur.ex.text) }));
    $('mission-course').onclick = () => app.learn.open();
  }

  start(ch, n, ex) {
    const defs = GOALS[`${ch.id}/${n}`] || [];
    this.cur = { ch, n, ex, goals: defs.map(def => ({ def, done: false })), passed: false };
    this.app.mission = { title: tr(ex.title), text: tr(ex.text) };
    this.render();
  }
  stop() { this.cur = null; this.app.mission = null; $('mission').hidden = true; }
  relabel() { if (this.cur) { this.app.mission = { title: tr(this.cur.ex.title), text: tr(this.cur.ex.text) }; this.render(); } }

  /** contexte donné aux tests des objectifs */
  ctx() {
    const topo = this.app.topo;
    return {
      topo, t,
      node: name => topo.nodes.find(n => n.name === name),
      byIp: ip => topo.nodes.find(n => n.ifaces.some(i => i.ip && i.ip === ip)),
      is: (node, name) => !!node && node.name === name,
    };
  }

  report(ev) {
    const c = this.cur;
    if (!c || c.passed) return;
    const ctx = this.ctx();
    let changed = false;
    for (const g of c.goals) {
      if (g.done) continue;
      let ok = false;
      try { ok = !!g.def.test(ev, ctx); } catch (e) { console.warn('objectif', e); }
      if (ok) { g.done = true; changed = true; }
    }
    if (!changed) return;
    if (c.goals.length && c.goals.every(g => g.done)) this.succeed();
    this.render();
  }

  succeed() {
    const c = this.cur;
    c.passed = true;
    this.app.learn.markPassed(c.ch.id, c.n);
    this.app.toast?.(t('mission.success'));
  }

  render() {
    const c = this.cur, card = $('mission');
    if (!c) { card.hidden = true; return; }
    card.hidden = false;
    card.classList.toggle('passed', c.passed);
    $('mission-title').textContent = tr(c.ex.title);
    $('mission-text').textContent = tr(c.ex.text);
    const list = $('mission-goals');
    list.innerHTML = '';
    if (c.goals.length) {
      list.append(h('div', { class: 'mission-goals-head' }, t('mission.goals')));
      for (const g of c.goals) list.append(h('div', { class: 'mission-goal' + (g.done ? ' done' : '') }, h('span', { class: 'tick' }, g.done ? '✔' : ''), tr(g.def.label)));
    }
    const done = $('mission-done');
    done.hidden = !c.passed;
    done.innerHTML = '';
    if (c.passed) {
      const chapters = this.app.learn.chapters;
      const next = chapters[chapters.indexOf(c.ch) + 1];
      done.append(h('b', {}, t('mission.success')), h('div', {}, t('mission.successText')),
        h('div', { class: 'mission-actions' },
          next && h('button', { class: 'primary', onclick: () => { this.stop(); this.app.learn.openChapter(next.id); } }, t('learn.nextChapter') + ' →'),
          h('button', { onclick: () => this.stop() }, t('mission.keep'))));
    }
  }
}
