import { esc } from '../utils.js';
export function toast(msg, kind = '') {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast ' + kind; el.innerHTML = esc(msg);
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, 4200);
}
export const skeleton = () => `<div aria-busy="true">
  <div class="sk" style="height:34px;width:46%;margin-bottom:14px"></div>
  <div class="sk" style="height:18px;width:30%;margin-bottom:30px"></div>
  <div class="grid"><div class="sk" style="height:220px"></div><div class="sk" style="height:220px"></div><div class="sk" style="height:220px"></div></div></div>`;
export const emptyState = (ico, title, text = '') => `<div class="card empty"><div class="ico">${ico}</div><b>${title}</b>${text ? `<p>${text}</p>` : ''}</div>`;
