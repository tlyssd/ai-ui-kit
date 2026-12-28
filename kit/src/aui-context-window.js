import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const CW_CSS = `
:host { display: block; width: 100%; max-width: 520px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.lb { font-size: 13px; font-weight: 500; }
.num { font-family: var(--aui-mono); font-size: 11.5px; color: var(--aui-muted); white-space: nowrap; }
.bar { display: flex; gap: 1px; height: 8px; border-radius: 999px; background: var(--aui-tray); overflow: hidden; }
.seg { height: 100%; min-width: 2px; flex: none; }
.lg { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 12px; }
.it { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--aui-muted); }
.sw { width: 8px; height: 8px; border-radius: 999px; flex: none; }
.it b { font-family: var(--aui-mono); font-weight: 400; font-size: 11px; color: var(--aui-faint); }
.warn { display: flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 12px; color: var(--aui-warn); line-height: 1.5; }
.warn::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: var(--aui-warn); flex: none; }
.warn.bad { color: var(--aui-bad); }
.warn.bad::before { background: var(--aui-bad); }
[hidden] { display: none !important; }
`;
class AuiContextWindow extends HTMLElement {
  static observedAttributes = ['segments', 'total', 'label', 'warn-at'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CW_CSS}</style><div class="top"><span class="lb"></span><span class="num"></span></div><div class="bar"></div><div class="lg"></div><div class="warn" hidden></div>`;
    this._lb = r.querySelector('.lb');
    this._num = r.querySelector('.num');
    this._bar = r.querySelector('.bar');
    this._lg = r.querySelector('.lg');
    this._warn = r.querySelector('.warn');
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { if (this._num) this._render(); }
  _fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  _render() {
    let segs = [];
    try { segs = JSON.parse(this.getAttribute('segments') || '[]'); } catch (e) { segs = []; }
    if (!Array.isArray(segs)) segs = [];
    const tones = ['var(--aui-ink)', 'var(--accent)', 'var(--aui-olive)', 'var(--aui-ochre)', 'var(--aui-muted)', 'var(--aui-border-2)'];
    const used = segs.reduce((s, x) => s + (Number(x.tokens) || 0), 0);
    let total = parseFloat(this.getAttribute('total'));
    if (!total || total <= 0) total = used || 1;
    const warnAt = parseFloat(this.getAttribute('warn-at') || '0.8');
    const ratio = used / total;
    this._lb.textContent = this.getAttribute('label') || '上下文占用';
    this._num.textContent = this._fmt(used) + ' / ' + this._fmt(total) + ' token · ' + Math.round(ratio * 100) + '%';
    this._bar.innerHTML = segs.map((x, i) => {
      const t = Number(x.tokens) || 0;
      const w = Math.max(0, Math.min(100, (t / total) * 100));
      return `<i class="seg" style="width:${w.toFixed(2)}%;background:${tones[i % tones.length]}" title="${escHtml(String(x.label || ''))}"></i>`;
    }).join('');
    this._lg.innerHTML = segs.map((x, i) => `<span class="it"><i class="sw" style="background:${tones[i % tones.length]}"></i>${escHtml(String(x.label || ''))}<b>${this._fmt(Number(x.tokens) || 0)}</b></span>`).join('');
    let msg = '';
    if (ratio > 1) msg = '已超出窗口上限，最早的消息会被截断';
    else if (ratio >= warnAt) msg = '接近上限，建议压缩历史对话或分段处理';
    this._warn.hidden = !msg;
    this._warn.classList.toggle('bad', ratio > 1);
    this._warn.textContent = msg;
  }
}
customElements.define('aui-context-window', AuiContextWindow);
