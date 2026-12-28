import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const QT_CSS = `
:host { display: block; width: 100%; max-width: 480px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.qb { padding: 16px 18px; border: 1px solid var(--aui-border); border-radius: 16px; background: var(--aui-surface); box-shadow: var(--aui-shadow); }
.top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.lb { font-size: 13px; font-weight: 500; }
.num { font-family: var(--aui-mono); font-size: 12px; color: var(--aui-ink); white-space: nowrap; }
.num span { color: var(--aui-faint); }
.bar { height: 6px; border-radius: 999px; background: var(--aui-tray); overflow: hidden; margin: 12px 0; }
.bar i { display: block; height: 100%; border-radius: 999px; background: var(--aui-ink); transition: width .3s; }
.qb.hi .bar i { background: var(--aui-warn); }
.qb.full .bar i { background: var(--aui-bad); }
.sub { display: flex; align-items: center; gap: 10px; }
.rs { flex: 1; font-size: 12px; color: var(--aui-muted); line-height: 1.5; }
.rs b { font-weight: 500; color: var(--aui-warn); }
.qb.full .rs b { color: var(--aui-bad); }
button { flex: none; height: 30px; padding: 0 14px; border: 0; border-radius: 999px; background: var(--aui-ink); color: var(--aui-page); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; }
button:hover { opacity: .88; }
button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
`;
class AuiQuotaBanner extends HTMLElement {
  static observedAttributes = ['used', 'limit', 'unit', 'label', 'reset-at', 'action-label'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${QT_CSS}</style><div class="qb"><div class="top"><span class="lb"></span><span class="num"></span></div><div class="bar"><i></i></div><div class="sub"><span class="rs"></span><button type="button"></button></div></div>`;
    this._qb = r.querySelector('.qb');
    this._lb = r.querySelector('.lb');
    this._num = r.querySelector('.num');
    this._fill = r.querySelector('.bar i');
    this._rs = r.querySelector('.rs');
    this._btn = r.querySelector('button');
    this._btn.addEventListener('click', () => this.dispatchEvent(new CustomEvent('upgrade', { bubbles: true, composed: true, detail: { used: this._used(), limit: this._limit() } })));
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { if (this._lb) this._render(); }
  _used() { const v = parseFloat(this.getAttribute('used')); return isNaN(v) ? 0 : v; }
  _limit() { const v = parseFloat(this.getAttribute('limit')); return isNaN(v) || v <= 0 ? 1 : v; }
  _render() {
    const used = this._used();
    const limit = this._limit();
    const unit = this.getAttribute('unit') || '次';
    const ratio = used / limit;
    const rest = Math.max(0, limit - used);
    this._lb.textContent = this.getAttribute('label') || '本月额度';
    this._num.innerHTML = Math.round(used).toLocaleString('en-US') + ' / ' + Math.round(limit).toLocaleString('en-US') + ' ' + escHtml(unit);
    this._fill.style.width = Math.min(100, ratio * 100).toFixed(1) + '%';
    this._qb.classList.toggle('hi', ratio >= 0.85 && ratio < 1);
    this._qb.classList.toggle('full', ratio >= 1);
    this._rs.innerHTML = rest > 0
      ? '剩余 ' + Math.round(rest).toLocaleString('en-US') + ' ' + escHtml(unit) + (this.getAttribute('reset-at') ? ' · ' + escHtml(this.getAttribute('reset-at')) : '')
      : '<b>额度已用完</b>' + (this.getAttribute('reset-at') ? ' · ' + escHtml(this.getAttribute('reset-at')) : '');
    this._btn.textContent = this.getAttribute('action-label') || '升级套餐';
  }
}
customElements.define('aui-quota-banner', AuiQuotaBanner);
