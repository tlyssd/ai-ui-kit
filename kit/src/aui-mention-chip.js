import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const MC_CSS = `
:host { display: inline-block; vertical-align: middle; font-family: var(--aui-font); }
:host([disabled]) { opacity: .5; }
*, *::before, *::after { box-sizing: border-box; }
.chip { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 5px 0 9px; background: var(--aui-tray); border: 1px solid transparent; border-radius: 9px; font-size: 12.5px; line-height: 1; color: var(--aui-ink); transition: border-color .15s; }
.chip:hover { border-color: var(--aui-border-2); }
.chip.norem { padding-right: 10px; }
.ic { flex: none; width: 14px; height: 14px; display: grid; place-items: center; color: var(--aui-muted); }
.lb { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mt { font-family: var(--aui-mono); font-size: 10.5px; color: var(--aui-faint); }
.x { flex: none; width: 18px; height: 18px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--aui-faint); font: inherit; cursor: pointer; }
.x:hover { background: var(--aui-surface); color: var(--aui-ink); }
.x:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 1px; }
[hidden] { display: none !important; }
`;
const MC_X = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"/></svg>';
const MC_ICONS = {
  file: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3"/></svg>',
  folder: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M2 4.5h4l1.5 1.5H14V13H2z"/></svg>',
  link: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M6.5 9.5 9.5 6.5"/><path d="M7.2 4.6l1.2-1.2a2.4 2.4 0 0 1 3.4 3.4L10.6 8"/><path d="M8.8 11.4l-1.2 1.2a2.4 2.4 0 0 1-3.4-3.4L5.4 8"/></svg>',
  db: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4"><ellipse cx="8" cy="4.2" rx="4.8" ry="2"/><path d="M3.2 4.2v7.6c0 1.1 2.1 2 4.8 2s4.8-.9 4.8-2V4.2"/><path d="M3.2 8c0 1.1 2.1 2 4.8 2s4.8-.9 4.8-2"/></svg>'
};
class AuiMentionChip extends HTMLElement {
  static observedAttributes = ['label', 'kind', 'meta', 'removable'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${MC_CSS}</style><span class="chip"><span class="ic"></span><span class="lb"></span><span class="mt" hidden></span><button class="x" type="button" aria-label="移除引用">${MC_X}</button></span>`;
    this._chip = r.querySelector('.chip');
    this._ic = r.querySelector('.ic');
    this._lb = r.querySelector('.lb');
    this._mt = r.querySelector('.mt');
    this._x = r.querySelector('.x');
    this._x.addEventListener('click', () => {
      if (this.hasAttribute('disabled')) return;
      this.dispatchEvent(new CustomEvent('remove', { bubbles: true, composed: true, detail: { label: this.getAttribute('label') || '', kind: this.getAttribute('kind') || 'file' } }));
    });
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { if (this._lb) this._render(); }
  _render() {
    const kind = this.getAttribute('kind') || 'file';
    const removable = this.hasAttribute('removable');
    this._ic.innerHTML = MC_ICONS[kind] || MC_ICONS.file;
    this._lb.textContent = this.getAttribute('label') || '';
    const meta = this.getAttribute('meta') || '';
    this._mt.hidden = !meta;
    this._mt.textContent = meta;
    this._x.hidden = !removable;
    this._chip.classList.toggle('norem', !removable);
  }
}
customElements.define('aui-mention-chip', AuiMentionChip);
