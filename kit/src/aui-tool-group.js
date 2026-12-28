import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const TG_CSS = `
:host { display: block; font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
*, *::before, *::after { box-sizing: border-box; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; border-radius: 8px; }
.tg { display: grid; }
.ghead { display: flex; align-items: center; gap: 8px; width: 100%; padding: 8px 6px; border-radius: 10px; text-align: left; color: var(--aui-muted); font-size: 13px; }
.ghead:hover { background: var(--aui-hover); }
.gic { display: inline-flex; align-items: center; color: var(--aui-faint); }
.glabel { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.glabel.shine {
  background: linear-gradient(100deg, var(--aui-muted) 0%, var(--aui-muted) 38%, var(--aui-ink) 50%, var(--aui-muted) 62%, var(--aui-muted) 100%);
  background-size: 220% 100%; -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent; animation: shine 2.4s linear infinite;
}
@keyframes shine { from { background-position: 120% 0; } to { background-position: -120% 0; } }
.gtime { color: var(--aui-faint); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.gtime:not(:empty)::before { content: "·"; margin-right: 6px; color: var(--aui-border-2); }
.chev { margin-left: auto; display: inline-flex; color: var(--aui-faint); transition: transform .25s var(--aui-ease); }
.tg[data-open] .chev { transform: rotate(180deg); }
.gbody { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .28s var(--aui-ease); }
.tg[data-open] .gbody { grid-template-rows: 1fr; }
.gin { overflow: hidden; min-height: 0; opacity: 0; transition: opacity .2s; }
.tg[data-open] .gin { opacity: 1; }
.gcards { display: grid; gap: 8px; padding: 8px 0 2px; }
@media (prefers-reduced-motion: reduce) {
  .chev, .gbody, .gin { transition: none; }
  .glabel.shine { animation: none; color: var(--aui-muted); -webkit-text-fill-color: var(--aui-muted); background: none; }
}
`;

class AuiToolGroup extends HTMLElement {
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${TG_CSS}</style>
      <div class="tg" part="root">
        <button class="ghead" type="button" aria-expanded="false" aria-controls="gbody">
          <span class="gic" aria-hidden="true">${ICONS.wrench}</span>
          <span class="glabel"></span>
          <span class="gtime"></span>
          <span class="chev" aria-hidden="true">${ICONS.chev}</span>
        </button>
        <div class="gbody" id="gbody" inert><div class="gin"><div class="gcards"><slot></slot></div></div></div>
      </div>`;
    this._tg = r.querySelector('.tg');
    this._ghead = r.querySelector('.ghead');
    this._glabel = r.querySelector('.glabel');
    this._gtime = r.querySelector('.gtime');
    this._gbody = r.querySelector('.gbody');
    this._timer = null;

    this._ghead.addEventListener('click', () => this.toggleAttribute('open'));
    this.addEventListener('aui-change', () => this._update());
  }

  connectedCallback() {
    if (!this._mo) {
      this._mo = new MutationObserver(() => this._update());
      this._mo.observe(this, { childList: true });
    }
    this._applyOpen();
    queueMicrotask(() => this._update());
  }
  disconnectedCallback() { this._stop(); if (this._mo) this._mo.disconnect(); }

  attributeChangedCallback(n, o, v) {
    if (o === v || !this.shadowRoot) return;
    if (n === 'open') this._applyOpen();
    else if (this.isConnected) this._update();
  }
  static observedAttributes = ['open', 'label', 'running-label'];

  _kids() { return Array.from(this.querySelectorAll('aui-tool-call')); }

  _applyOpen() {
    const open = this.hasAttribute('open');
    this._tg.toggleAttribute('data-open', open);
    this._ghead.setAttribute('aria-expanded', String(open));
    this._gbody.inert = !open;
    for (const c of this._kids()) {
      if (open) c.setAttribute('open', '');
      else c.removeAttribute('open');
    }
  }

  _update() {
    const kids = this._kids();
    const running = kids.filter((c) => c.status() === 'running');
    if (running.length) {
      this._glabel.textContent = this.getAttribute('running-label') || '正在使用工具…';
      this._glabel.classList.add('shine');
    } else {
      this._glabel.textContent = this.getAttribute('label') || ('已使用 ' + kids.length + ' 个工具');
      this._glabel.classList.remove('shine');
    }
    let total = 0;
    for (const c of kids) total += c.elapsed();
    this._gtime.textContent = kids.length ? fmtDur(total) : '';

    if (running.length && !this._timer) {
      this._timer = setInterval(() => { if (this.isConnected) this._update(); else this._stop(); }, 250);
    }
    if (!running.length) this._stop();
  }
  _stop() { clearInterval(this._timer); this._timer = null; }
}
customElements.define('aui-tool-group', AuiToolGroup);
