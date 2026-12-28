import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const CP_CSS = `
:host { display: block; width: 100%; max-width: 440px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.cp { background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 16px; overflow: hidden; box-shadow: var(--aui-shadow-2); }
.in { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 14px; border-bottom: 1px solid var(--aui-border); }
.sl { font-family: var(--aui-mono); font-size: 15px; color: var(--accent); }
input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: none; background: transparent; font: inherit; font-size: 14px; color: var(--aui-ink); }
input::placeholder { color: var(--aui-faint); }
.kbd { font-family: var(--aui-mono); font-size: 10px; color: var(--aui-faint); border: 1px solid var(--aui-border-2); border-radius: 6px; padding: 2px 6px; }
.list { list-style: none; margin: 0; padding: 6px; max-height: 240px; overflow-y: auto; }
.item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 12px; border: 0; border-radius: 10px; background: transparent; font: inherit; font-size: 13.5px; color: var(--aui-ink); text-align: left; cursor: pointer; }
.item:hover, .item.hl { background: var(--accent-soft); }
.item:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: -2px; }
.lab { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hint { margin-left: auto; font-family: var(--aui-mono); font-size: 11px; color: var(--aui-faint); white-space: nowrap; }
.empty { padding: 14px 12px; font-size: 12.5px; color: var(--aui-faint); }
`;
class AuiCommandPalette extends HTMLElement {
  static observedAttributes = ['commands', 'placeholder', 'empty-text'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CP_CSS}</style><div class="cp"><div class="in"><span class="sl">/</span><input type="text" spellcheck="false" autocomplete="off"><span class="kbd">Esc</span></div><ul class="list" role="listbox"></ul></div>`;
    this._in = r.querySelector('input');
    this._list = r.querySelector('.list');
    this._hl = 0;
    this._q = '';
    this._in.addEventListener('input', () => { this._q = this._in.value; this._hl = 0; this._renderList(); });
    this._in.addEventListener('keydown', (e) => this._key(e));
    this._list.addEventListener('click', (e) => {
      const b = e.target.closest('.item');
      if (b) this._pick(parseInt(b.dataset.i, 10));
    });
  }
  connectedCallback() { this._in.placeholder = this.getAttribute('placeholder') || '输入命令…'; this._renderList(); }
  attributeChangedCallback() { if (this._list) this._renderList(); }
  _all() { try { const v = JSON.parse(this.getAttribute('commands') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  _filtered() {
    const q = this._q.trim().toLowerCase();
    const all = this._all();
    if (!q) return all;
    return all.filter((c) => [c.label, c.value, c.hint].some((x) => String(x || '').toLowerCase().includes(q)));
  }
  _renderList() {
    const list = this._filtered();
    if (!list.length) { this._list.innerHTML = `<li class="empty">${escHtml(this.getAttribute('empty-text') || '没有匹配的命令')}</li>`; return; }
    if (this._hl >= list.length) this._hl = 0;
    this._list.innerHTML = list.map((c, i) => `<li><button type="button" class="item${i === this._hl ? ' hl' : ''}" role="option" data-i="${i}"><span class="lab">${escHtml(String(c.label || c.value || ''))}</span><span class="hint">${escHtml(String(c.hint || ''))}</span></button></li>`).join('');
  }
  _key(e) {
    const list = this._filtered();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!list.length) return;
      this._hl = (this._hl + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
      this._renderList();
      const el = this._list.querySelector('.hl');
      if (el) el.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (list.length) this._pick(this._hl);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      this._q = ''; this._in.value = ''; this._hl = 0; this._renderList();
      this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
    }
  }
  _pick(i) {
    const list = this._filtered();
    const c = list[i];
    if (!c) return;
    this._q = ''; this._in.value = ''; this._hl = 0; this._renderList();
    this.dispatchEvent(new CustomEvent('pick', { bubbles: true, composed: true, detail: { value: c.value, label: c.label } }));
  }
  focus() { this._in.focus(); }
}
customElements.define('aui-command-palette', AuiCommandPalette);
