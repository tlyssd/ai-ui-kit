import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';


/* ---- 轻量 Markdown 渲染（仅本组件使用）---- */

const smInline = (s) => s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`\n]+)`/g, '<code>$1</code>');
const smBlocks = (text) => {
  const t = text.replace(/^\n+|\n+$/g, '');
  if (!t.trim()) return '';
  return t.split(/\n{2,}/).map((blk) => {
    const lines = blk.split('\n').filter((l) => l.trim() !== '');
    if (!lines.length) return '';
    if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
      return '<ul>' + lines.map((l) => '<li>' + smInline(l.replace(/^\s*[-*]\s+/, '')) + '</li>').join('') + '</ul>';
    }
    return '<p>' + lines.map(smInline).join('<br>') + '</p>';
  }).join('');
};
const smRender = (text) => {
  const src = escHtml(text);
  const fence = /```[^\n]*\n([\s\S]*?)```/g;
  let out = '', last = 0, m;
  while ((m = fence.exec(src))) {
    out += smBlocks(src.slice(last, m.index));
    out += '<pre><code>' + m[1].replace(/\n$/, '') + '</code></pre>';
    last = fence.lastIndex;
  }
  let tail = src.slice(last);
  if (tail.includes('```')) {
    const i = tail.indexOf('```');
    out += smBlocks(tail.slice(0, i));
    const after = tail.slice(i + 3);
    const nl = after.indexOf('\n');
    out += '<pre><code>' + (nl >= 0 ? after.slice(nl + 1) : '') + '</code></pre>';
  } else out += smBlocks(tail);
  return out;
};

const SM_CSS = `
:host { display: block; width: 100%; max-width: 560px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
*, *::before, *::after { box-sizing: border-box; }
.m { display: flex; flex-direction: column; }
.hd { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; }
.av { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--aui-tray); font-family: var(--aui-mono); font-size: 10px; color: var(--aui-ink); }
.nm { font-size: 12.5px; font-weight: 500; }
.tm { font-family: var(--aui-mono); font-size: 10.5px; color: var(--aui-faint); }
.bd { font-size: 14px; line-height: 1.75; word-break: break-word; }
.bd p { margin: 0 0 10px; }
.bd p:last-child { margin-bottom: 0; }
.bd ul { margin: 0 0 10px; padding-left: 18px; }
.bd li { margin: 2px 0; }
.bd code { font-family: var(--aui-mono); font-size: 12px; background: var(--aui-code-bg); border: 1px solid var(--aui-border); border-radius: 4px; padding: 1px 5px; }
.bd pre { margin: 0 0 12px; padding: 12px 14px; background: var(--aui-code-bg); border: 1px solid var(--aui-border); border-radius: 10px; overflow-x: auto; }
.bd pre code { background: none; border: 0; padding: 0; font-size: 12px; line-height: 1.6; white-space: pre; }
.cur { display: inline-block; width: 7px; height: 15px; margin-left: 2px; vertical-align: -2px; background: var(--aui-ink); animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.ft { display: flex; gap: 16px; margin-top: 10px; }
.ft button { border: 0; padding: 2px 0; background: none; font: inherit; font-size: 12px; color: var(--aui-faint); cursor: pointer; }
.ft button:hover { color: var(--aui-ink); }
.ft button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; border-radius: 3px; }
:host([role="user"]) .m { align-items: flex-end; }
:host([role="user"]) .hd, :host([role="user"]) .ft { display: none; }
:host([role="user"]) .bd { max-width: 82%; padding: 10px 14px; border-radius: 16px 16px 4px 16px; background: var(--aui-ink); color: var(--aui-surface); font-size: 13.5px; line-height: 1.6; }
:host([role="user"]) .bd p { margin: 0; }
:host([role="user"]) .bd code { background: rgba(255, 255, 255, .14); border-color: transparent; color: inherit; }
[hidden] { display: none !important; }
`;
class AuiStreamingMessage extends HTMLElement {
  static observedAttributes = ['role', 'name', 'time', 'text', 'streaming'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${SM_CSS}</style><article class="m"><div class="hd"><span class="av"></span><span class="nm"></span><span class="tm"></span></div><div class="bd"></div><div class="ft" hidden><button data-act="copy" type="button">复制</button><button data-act="regen" type="button">重新生成</button></div></article>`;
    this._av = r.querySelector('.av');
    this._nm = r.querySelector('.nm');
    this._tm = r.querySelector('.tm');
    this._bd = r.querySelector('.bd');
    this._ft = r.querySelector('.ft');
    this._text = '';
    this._streaming = false;
    this._typing = false;
    this._setting = false;
    this._timer = null;
    this._copyLabel = null;
    this._ft.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'copy') {
        const done = () => { this._copyLabel = '已复制'; b.textContent = '已复制'; clearTimeout(this._ct); this._ct = setTimeout(() => { this._copyLabel = null; b.textContent = '复制'; }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(this._text).then(done, done);
        else { done(); }
        this.dispatchEvent(new CustomEvent('copy', { bubbles: true, composed: true, detail: { text: this._text } }));
      } else if (act === 'regen') {
        this.dispatchEvent(new CustomEvent('regen', { bubbles: true, composed: true, detail: { text: this._text } }));
      }
    });
  }
  connectedCallback() {
    this._text = this.getAttribute('text') || '';
    this._streaming = this.hasAttribute('streaming');
    this._render();
  }
  disconnectedCallback() { if (this._timer) clearInterval(this._timer); }
  attributeChangedCallback(name, old, val) {
    if (old === val || this._setting) return;
    if (name === 'text' && !this._typing) { this._text = val || ''; this._render(); }
    else if (name === 'streaming') { this._streaming = val !== null; this._render(); }
    else this._render();
  }
  _setStreaming(bool) {
    this._setting = true;
    if (bool) this.setAttribute('streaming', ''); else this.removeAttribute('streaming');
    this._setting = false;
    this._streaming = bool;
  }
  stream(text, cps) {
    if (this._timer) clearInterval(this._timer);
    const chars = Array.from(String(text || ''));
    const rate = cps || 45;
    const step = Math.max(1, Math.round(rate * 0.04));
    let i = 0;
    this._typing = true;
    this._text = '';
    this._setStreaming(true);
    this._render();
    this._timer = setInterval(() => {
      i = Math.min(chars.length, i + step);
      this._text = chars.slice(0, i).join('');
      this._render();
      if (i >= chars.length) this.finish();
    }, 40);
  }
  finish() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    this._typing = false;
    this._setStreaming(false);
    this._render();
    this.dispatchEvent(new CustomEvent('done', { bubbles: true, composed: true, detail: { text: this._text } }));
  }
  reset(text) {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    this._typing = false;
    this._text = text || '';
    this._setStreaming(false);
    this._render();
  }
  _render() {
    if (!this._bd) return;
    const name = this.getAttribute('name') || 'AUI';
    this._nm.textContent = name;
    this._av.textContent = name.slice(0, 1).toUpperCase();
    this._tm.textContent = this.getAttribute('time') || '';
    this._tm.hidden = !this._tm.textContent;
    let html = smRender(this._text);
    if (this._streaming) {
      const cur = '<span class="cur"></span>';
      if (/<\/(p|li)>\s*$/.test(html)) html = html.replace(/<\/(p|li)>\s*$/, (m, tag) => cur + '</' + tag + '>');
      else html += cur;
    }
    this._bd.innerHTML = html;
    this._ft.hidden = this._streaming || !this._text;
  }
}
customElements.define('aui-streaming-message', AuiStreamingMessage);
