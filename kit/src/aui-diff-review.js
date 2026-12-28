import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const DF_CSS = `
:host { display: block; width: 100%; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.df { border: 1px solid var(--aui-border); border-radius: 14px; background: var(--aui-surface); box-shadow: var(--aui-shadow); overflow: hidden; }
.hd { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--aui-border); }
.fn { font-family: var(--aui-mono); font-size: 12px; color: var(--aui-ink); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.st { font-family: var(--aui-mono); font-size: 11px; margin-left: auto; white-space: nowrap; flex: none; }
.st .a { color: var(--aui-ok); }
.st .d { color: var(--aui-bad); }
.hd button { flex: none; height: 26px; padding: 0 8px; border: 1px solid var(--aui-border); border-radius: 8px; background: var(--aui-surface); color: var(--aui-muted); font: inherit; font-size: 11.5px; cursor: pointer; }
.hd button:hover { color: var(--aui-ink); background: var(--aui-hover); }
.hk + .hk { border-top: 1px solid var(--aui-border); }
.hh { display: flex; align-items: center; gap: 8px; padding: 6px 12px; background: var(--aui-surface-2); }
.hh-t { font-family: var(--aui-mono); font-size: 11px; color: var(--aui-muted); flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hact { flex: none; display: flex; align-items: center; gap: 6px; }
.hh button { height: 26px; padding: 0 9px; border: 1px solid var(--aui-border); border-radius: 8px; background: var(--aui-surface); color: var(--aui-muted); font: inherit; font-size: 11.5px; cursor: pointer; }
.hh button:hover { color: var(--aui-ink); background: var(--aui-hover); }
.hh button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 1px; }
.badge { display: none; align-items: center; font-size: 11.5px; }
.hk.ok .badge { display: inline-flex; color: var(--aui-ok); }
.hk.rej .badge { display: inline-flex; color: var(--aui-bad); }
.hk.ok .undo, .hk.rej .undo { display: inline; }
.hk:not(.ok):not(.rej) .undo { display: none; }
.undo { border: 0 !important; background: none !important; color: var(--aui-muted) !important; text-decoration: underline; padding: 0 2px !important; height: auto !important; }
.hk.ok [data-act="accept"], .hk.ok [data-act="reject"], .hk.rej [data-act="accept"], .hk.rej [data-act="reject"] { display: none; }
.lines { padding: 4px 0; }
.hk.ok .lines { opacity: .55; }
.hk.rej .lines { opacity: .38; }
.ln { display: flex; font-family: var(--aui-mono); font-size: 12px; line-height: 1.65; }
.ln .sg { flex: none; width: 22px; text-align: center; color: var(--aui-faint); }
.ln .cd { flex: 1; min-width: 0; padding-right: 12px; white-space: pre-wrap; word-break: break-word; color: var(--aui-ink); }
.ln.add { background: color-mix(in srgb, var(--aui-ok) 11%, transparent); }
.ln.add .sg { color: var(--aui-ok); }
.ln.del { background: color-mix(in srgb, var(--aui-bad) 10%, transparent); }
.ln.del .sg { color: var(--aui-bad); }
`;
class AuiDiffReview extends HTMLElement {
  static observedAttributes = ['filename', 'hunks'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${DF_CSS}</style><div class="df"><div class="hd"><span class="fn"></span><span class="st"></span><button type="button" data-act="accept-all">全部接受</button><button type="button" data-act="reject-all">全部拒绝</button></div><div class="hunks"></div></div>`;
    this._fn = r.querySelector('.fn');
    this._st = r.querySelector('.st');
    this._hunks = r.querySelector('.hunks');
    this._dec = {};
    r.addEventListener('click', (e) => this._click(e));
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { if (this._hunks) { this._dec = {}; this._render(); } }
  _data() {
    let list = [];
    try { const v = JSON.parse(this.getAttribute('hunks') || '[]'); list = Array.isArray(v) ? v : []; } catch (e) { list = []; }
    return list;
  }
  _click(e) {
    const b = e.target.closest ? e.target.closest('button[data-act]') : null;
    if (!b) return;
    const act = b.dataset.act;
    const list = this._data();
    if (act === 'accept-all' || act === 'reject-all') {
      const accepted = act === 'accept-all';
      list.forEach((_, i) => { this._dec[i] = accepted; });
      this._render();
      this.dispatchEvent(new CustomEvent('decide-all', { bubbles: true, composed: true, detail: { accepted } }));
      return;
    }
    const i = parseInt(b.dataset.i, 10);
    if (isNaN(i) || !list[i]) return;
    if (act === 'accept') { this._dec[i] = true; this.dispatchEvent(new CustomEvent('decide', { bubbles: true, composed: true, detail: { index: i, accepted: true } })); }
    else if (act === 'reject') { this._dec[i] = false; this.dispatchEvent(new CustomEvent('decide', { bubbles: true, composed: true, detail: { index: i, accepted: false } })); }
    else if (act === 'undo') { delete this._dec[i]; this.dispatchEvent(new CustomEvent('undo', { bubbles: true, composed: true, detail: { index: i } })); }
    this._render();
  }
  _render() {
    const list = this._data();
    let add = 0, del = 0;
    list.forEach((h) => (h.lines || []).forEach((l) => { if (l.t === 'add') add++; else if (l.t === 'del') del++; }));
    this._fn.textContent = this.getAttribute('filename') || '改动';
    this._st.innerHTML = `<span class="a">+${add}</span> <span class="d">-${del}</span>`;
    this._hunks.innerHTML = list.map((h, i) => {
      const d = this._dec[i];
      const cls = d === true ? ' ok' : (d === false ? ' rej' : '');
      const rows = (h.lines || []).map((l) => {
        const t = l.t === 'add' ? 'add' : (l.t === 'del' ? 'del' : 'ctx');
        const sg = t === 'add' ? '+' : (t === 'del' ? '-' : ' ');
        return `<div class="ln ${t}"><span class="sg">${sg}</span><span class="cd">${escHtml(String(l.text == null ? '' : l.text))}</span></div>`;
      }).join('');
      return `<div class="hk${cls}"><div class="hh"><span class="hh-t">${escHtml(String(h.header || '@@ 改动 ' + (i + 1) + ' @@'))}</span><span class="hact"><span class="badge">${d === true ? '已接受' : (d === false ? '已拒绝' : '')}</span><button type="button" data-act="accept" data-i="${i}">接受</button><button type="button" data-act="reject" data-i="${i}">拒绝</button><button type="button" data-act="undo" data-i="${i}" class="undo">撤销</button></span></div><div class="lines">${rows}</div></div>`;
    }).join('');
  }
}
customElements.define('aui-diff-review', AuiDiffReview);
