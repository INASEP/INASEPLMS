import { esc, plural } from '../utils.js';
import { icon } from './icons.js';

export const progressBar = pct => `<div><div class="pct-row"><span>Avance</span><span>${pct}%</span></div>
  <div class="bar ${pct >= 100 ? 'done' : ''}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>`;

export const courseCard = c => `<a class="card course" href="#/courses/${encodeURIComponent(c.id)}">
  <div class="cover">${c.imageUrl ? `<img src="${esc(c.imageUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}${icon('book', 40)}</div>
  <div class="body"><h3>${esc(c.title)}</h3>
    <div class="meta"><span>${icon('doc', 15)}${plural(c.lessons.length, 'lección', 'lecciones')}</span><span>${icon('award', 15)}${plural(c.quizzes.length, 'examen', 'exámenes')}</span></div>
    <div style="margin-top:auto">${progressBar(c.pct)}</div></div></a>`;

export const chip = (kind, text) => `<span class="chip ${kind}">${text}</span>`;
