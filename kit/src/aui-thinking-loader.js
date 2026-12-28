import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const TL_CSS = `
:host { display: inline-block; vertical-align: middle; font-family: var(--aui-font); -webkit-font-smoothing: antialiased; }
* { box-sizing: border-box; }
.tl {
  display: inline-flex; align-items: center; gap: 8px;
  height: 34px; max-width: 100%; padding: 0 15px 0 12px; border-radius: 999px;
  background: var(--aui-surface); color: var(--aui-muted);
  font-size: 14px; font-weight: 450; line-height: 1; letter-spacing: -.006em;
  box-shadow: inset 0 0 0 1px var(--aui-border), var(--aui-shadow);
}
:host([size="sm"]) .tl { height: 28px; font-size: 13px; gap: 7px; padding: 0 12px 0 10px; }
:host([variant="plain"]) .tl { padding: 0; background: none; box-shadow: none; }
.icon { position: relative; flex: none; width: 15px; height: 15px; }
:host([size="sm"]) .icon { width: 13px; height: 13px; }
svg { display: block; width: 100%; height: 100%; overflow: visible; }
.spin { transition: opacity .18s; }
.ray { stroke: var(--aui-ink); stroke-width: 1.6; stroke-linecap: round; animation: ray 1.1s linear infinite; }
.check { position: absolute; inset: 0; opacity: 0; transition: opacity .18s; }
.check path { fill: none; stroke: var(--aui-ink); stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.tl[data-done] .spin { opacity: 0; }
.tl[data-done] .check { opacity: 1; }
.tl[data-done] .check path { stroke-dashoffset: 0; transition: stroke-dashoffset .32s var(--aui-ease) .04s; }
@keyframes ray { 0% { opacity: 1; } 55% { opacity: .18; } 100% { opacity: .18; } }
.txt { position: relative; display: block; height: 1.3em; line-height: 1.3em; overflow: hidden; min-width: 0; }
.label { display: inline-block; white-space: nowrap; line-height: 1.3em; }
.label.in { animation: rollIn .42s var(--aui-ease); }
.label.out { position: absolute; left: 0; top: 0; animation: rollOut .38s var(--aui-ease) forwards; }
@keyframes rollIn { from { transform: translateY(110%); filter: blur(5px); opacity: 0; } to { transform: none; filter: none; opacity: 1; } }
@keyframes rollOut { to { transform: translateY(-110%); filter: blur(5px); opacity: 0; } }
.shine {
  background: linear-gradient(100deg, var(--aui-muted) 0%, var(--aui-muted) 38%, var(--aui-ink) 50%, var(--aui-muted) 62%, var(--aui-muted) 100%);
  background-size: 220% 100%; -webkit-background-clip: text; background-clip: text;
  color: transparent; -webkit-text-fill-color: transparent;
  animation: shine 2.4s linear infinite;
}
@keyframes shine { from { background-position: 120% 0; } to { background-position: -120% 0; } }
@media (prefers-reduced-motion: reduce) {
  .ray, .label.in, .label.out, .shine { animation: none !important; }
  .label.out { display: none; }
  .shine { color: var(--aui-muted); -webkit-text-fill-color: var(--aui-muted); background: none; }
}
`;

class AuiThinkingLoader extends HTMLElement {
  static observedAttributes = ['phases', 'interval', 'done', 'loop', 'size', 'variant', 'done-label'];

  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    const rays = Array.from({ length: 8 }, (_, i) =>
      `<line class="ray" x1="8" y1="1.6" x2="8" y2="4.4" transform="rotate(${i * 45} 8 8)" style="animation-delay:${(i - 8) * 100}ms"/>`
    ).join('');
    r.innerHTML = `<style>${TL_CSS}</style>
      <span class="tl" part="root" role="status" aria-live="polite">
        <span class="icon" aria-hidden="true">
          <svg class="spin" viewBox="0 0 16 16">${rays}</svg>
          <svg class="check" viewBox="0 0 16 16"><path pathLength="1" d="M3.4 8.5 6.6 11.6 12.6 4.8"/></svg>
        </span>
        <span class="txt"><span class="label"></span></span>
      </span>`;
    this._root = r.querySelector('.tl');
    this._txt = r.querySelector('.txt');
    this._timer = null;
    this._idx = 0;
    this._t0 = 0;
  }

  get phases() {
    const a = this.getAttribute('phases');
    const list = a ? a.split('|').map((s) => s.trim()).filter(Boolean) : [];
    return list.length ? list : ['思考中', '检索资料', '阅读来源', '生成回答'];
  }
  get interval() {
    const n = parseInt(this.getAttribute('interval') || '', 10);
    return Number.isFinite(n) && n > 0 ? Math.max(n, 200) : 2200;
  }

  connectedCallback() {
    if (!this._t0) this._t0 = Date.now();
    if (this.hasAttribute('done')) this._done();
    else { this._render(true); this._tick(); }
  }
  disconnectedCallback() { clearInterval(this._timer); }

  attributeChangedCallback(n, o, v) {
    if (o === v || !this.shadowRoot || !this.isConnected) return;
    if (n === 'done') {
      if (this.hasAttribute('done')) { clearInterval(this._timer); this._done(); }
      else { this._t0 = Date.now(); this._idx = 0; this._render(true); this._tick(); }
    } else if (n === 'done-label') {
      if (this.hasAttribute('done')) this._done();
    } else if (!this.hasAttribute('done')) {
      this._render(false);
    }
  }

  _tick() {
    clearInterval(this._timer);
    if (this.hasAttribute('done')) return;
    this._timer = setInterval(() => {
      const arr = this.phases;
      this._idx++;
      if (this._idx >= arr.length) {
        if (this.hasAttribute('loop')) this._idx = 0;
        else { this._idx = arr.length - 1; clearInterval(this._timer); }
      }
      this._render(false);
    }, this.interval);
  }

  _render(first) {
    if (this.hasAttribute('done')) return;
    const arr = this.phases;
    this._root.removeAttribute('data-done');
    this._setLabel(arr[Math.min(this._idx, arr.length - 1)], first, true);
  }

  _done() {
    const raw = this.getAttribute('done-label') || '已思考 {s} 秒';
    const s = Math.max(1, Math.round((Date.now() - this._t0) / 1000));
    this._root.setAttribute('data-done', '');
    this._setLabel(raw.replace('{s}', String(s)), false, false);
  }

  _setLabel(text, first, shine) {
    const box = this._txt;
    const cur = box.querySelector('.label:not(.out)');
    if (cur) {
      if (cur.textContent === text) return;
      cur.classList.add('out');
      cur.setAttribute('aria-hidden', 'true');
      const out = cur;
      out.addEventListener('animationend', () => out.remove(), { once: true });
      setTimeout(() => out.remove(), 620);
    }
    const el = document.createElement('span');
    el.className = 'label' + (first ? '' : ' in') + (shine ? ' shine' : '');
    el.textContent = text;
    box.appendChild(el);
  }
}
customElements.define('aui-thinking-loader', AuiThinkingLoader);
