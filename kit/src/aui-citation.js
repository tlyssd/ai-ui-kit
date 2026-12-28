import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const CT_CSS = `
:host { display: inline-block; position: relative; vertical-align: baseline; font-family: var(--aui-font); }
*, *::before, *::after { box-sizing: border-box; }
.ref { display: inline-flex; align-items: center; justify-content: center; min-width: 17px; height: 16px; padding: 0 4px; margin: 0 1px; vertical-align: 1px; border: 1px solid var(--aui-border); border-radius: 5px; background: var(--aui-surface-2); color: var(--aui-muted); font-family: var(--aui-mono); font-size: 10px; line-height: 1; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
.ref:hover, .ref.on { background: var(--aui-ink); border-color: var(--aui-ink); color: var(--aui-page); }
.ref:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 1px; }
.pop { position: absolute; top: calc(100% + 8px); left: 0; z-index: 40; width: 300px; padding: 13px 15px; background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 14px; box-shadow: var(--aui-shadow-2); text-align: left; white-space: normal; }
.pop.right { left: auto; right: 0; }
.pop[hidden] { display: none; }
.src { display: block; font-family: var(--aui-mono); font-size: 10.5px; color: var(--aui-faint); margin-bottom: 3px; }
.ttl { display: block; font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--aui-ink); }
.sn { display: block; margin: 6px 0 0; font-size: 12px; line-height: 1.6; color: var(--aui-muted); }
.go { display: inline-block; margin-top: 8px; font-size: 12px; color: var(--accent); text-decoration: none; border-bottom: 1px solid color-mix(in srgb, var(--accent) 40%, transparent); }
.go:hover { border-bottom-color: var(--accent); }
.go[hidden] { display: none; }
`;
class AuiCitation extends HTMLElement {
  static observedAttributes = ['index', 'title', 'source', 'url', 'snippet', 'align'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CT_CSS}</style><button class="ref" type="button" aria-haspopup="dialog" aria-expanded="false"></button><span class="pop" role="dialog" hidden><span class="src"></span><span class="ttl"></span><span class="sn"></span><a class="go" target="_blank" rel="noopener noreferrer">打开来源</a></span>`;
    this._ref = r.querySelector('.ref');
    this._pop = r.querySelector('.pop');
    this._src = r.querySelector('.src');
    this._ttl = r.querySelector('.ttl');
    this._sn = r.querySelector('.sn');
    this._go = r.querySelector('.go');
    this._open = false;
    this._pinned = false;
    this._t = null;
    const host = this;
    const closeSoon = () => { clearTimeout(this._t); this._t = setTimeout(() => { if (!this._pinned) this._set(false); }, 140); };
    this._ref.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this._pinned) { this._pinned = false; this._set(false); }
      else { this._pinned = true; this._set(true); }
    });
    this.addEventListener('pointerenter', () => { clearTimeout(this._t); this._set(true); });
    this.addEventListener('pointerleave', closeSoon);
    this.addEventListener('focusin', () => { clearTimeout(this._t); this._set(true); });
    this.addEventListener('focusout', (e) => {
      if (e.relatedTarget && host.contains(e.relatedTarget)) return;
      closeSoon();
    });
    this._onDoc = (e) => { if (!e.composedPath().includes(this)) { this._pinned = false; this._set(false); } };
    this._onKey = (e) => { if (e.key === 'Escape') { this._pinned = false; this._set(false); } };
    this._go.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('visit', { bubbles: true, composed: true, detail: { index: this.getAttribute('index') || '1', url: this.getAttribute('url') || '' } }));
    });
  }
  connectedCallback() {
    document.addEventListener('pointerdown', this._onDoc, true);
    document.addEventListener('keydown', this._onKey);
    this._render();
  }
  disconnectedCallback() {
    document.removeEventListener('pointerdown', this._onDoc, true);
    document.removeEventListener('keydown', this._onKey);
  }
  attributeChangedCallback() { if (this._ref) this._render(); }
  _set(v) {
    if (this._open === v) return;
    this._open = v;
    this._pop.hidden = !v;
    this._ref.classList.toggle('on', v);
    this._ref.setAttribute('aria-expanded', v ? 'true' : 'false');
    if (v) this.dispatchEvent(new CustomEvent('open', { bubbles: true, composed: true, detail: { index: this.getAttribute('index') || '1' } }));
  }
  _render() {
    this._ref.textContent = '[' + (this.getAttribute('index') || '1') + ']';
    this._src.textContent = this.getAttribute('source') || '';
    this._src.hidden = !this._src.textContent;
    this._ttl.textContent = this.getAttribute('title') || '未命名来源';
    const sn = this.getAttribute('snippet') || '';
    this._sn.textContent = sn;
    this._sn.hidden = !sn;
    const url = this.getAttribute('url') || '';
    this._go.hidden = !url;
    if (url) this._go.href = url;
    this._pop.classList.toggle('right', this.getAttribute('align') === 'right');
  }
}
customElements.define('aui-citation', AuiCitation);
