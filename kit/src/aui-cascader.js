import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const CS_CSS = `
:host { display: inline-block; width: 100%; max-width: 320px; vertical-align: middle;
  font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
:host([disabled]) { opacity: .55; }
*, *::before, *::after { box-sizing: border-box; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
[hidden] { display: none !important; }
.cs { position: relative; }
.field {
  display: flex; align-items: center; gap: 6px; height: 38px; padding: 0 10px 0 13px;
  background: var(--aui-surface); border: 1px solid var(--aui-border-2); border-radius: 10px;
  cursor: pointer; user-select: none; outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.field:hover { border-color: var(--aui-muted); }
.cs.is-open .field, .field:focus-visible {
  border-color: var(--aui-ink); box-shadow: 0 0 0 3px var(--aui-ring);
}
:host([disabled]) .field { cursor: not-allowed; background: var(--aui-surface-2); }
.val, .ph {
  flex: 1; min-width: 0; font-size: 14px; line-height: 1.4;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.val { color: var(--aui-ink); }
.ph { color: var(--aui-faint); }
.caret {
  flex: none; width: 14px; height: 14px; display: grid; place-items: center;
  color: var(--aui-faint); transition: transform .2s var(--aui-ease);
}
.cs.is-open .caret { transform: rotate(180deg); }
.clear {
  flex: none; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 50%;
  background: transparent; color: var(--aui-faint);
  transition: background .15s, color .15s;
}
.clear:hover { background: var(--aui-hover); color: var(--aui-ink); }
.clear:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }

.panel {
  position: absolute; top: calc(100% + 8px); left: 0; z-index: 60;
  display: flex; max-width: min(560px, calc(100vw - 40px)); overflow-x: auto;
  background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 14px;
  box-shadow: var(--aui-shadow-2);
}
.menu { list-style: none; margin: 0; padding: 6px 0; min-width: 168px; flex: 1 0 168px; max-height: 216px; overflow-y: auto; }
.menu + .menu { border-left: 1px solid var(--aui-border); }
.item {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 36px; padding: 0 12px 0 14px;
  font-size: 13.5px; color: var(--aui-ink); text-align: left; white-space: nowrap; outline: none;
}
.item .lab { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.item:hover, .item:focus-visible { background: var(--aui-hover); }
.item.is-active { background: var(--aui-hover); color: var(--aui-ink); font-weight: 600; }
.item.is-active .arr { color: var(--aui-ink); }
.item.is-disabled { color: var(--aui-faint); cursor: not-allowed; }
.item.is-disabled:hover { background: none; }
.item.is-disabled.is-active { color: var(--aui-faint); }
.arr { flex: none; width: 12px; height: 12px; display: grid; place-items: center; color: var(--aui-faint); }
.ok { flex: none; width: 12px; height: 12px; display: none; place-items: center; color: var(--accent); }
.item.is-selected .ok { display: grid; }
.empty { padding: 16px 18px; font-size: 13px; color: var(--aui-faint); }
`;

const CS_CHEV = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.2 8 9.8l3.5-3.6"/></svg>';
const CS_ARROW = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 4.5 9.8 8 6.2 11.5"/></svg>';
const CS_OK = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 8.5 6.6 11.6 12.6 4.8"/></svg>';
const CS_CLEAR = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4"/></svg>';

class AuiCascader extends HTMLElement {
  static observedAttributes = ['options', 'value', 'fields', 'placeholder', 'clearable', 'show-all-levels', 'expand-trigger', 'separator', 'check-strictly', 'disabled'];

  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CS_CSS}</style>
      <div class="cs">
        <div class="field" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false">
          <span class="val" hidden></span>
          <span class="ph"></span>
          <button class="clear" type="button" aria-label="清空" tabindex="-1" hidden>${CS_CLEAR}</button>
          <span class="caret" aria-hidden="true">${CS_CHEV}</span>
        </div>
        <div class="panel" hidden></div>
      </div>`;
    this._wrap = r.querySelector('.cs');
    this._field = r.querySelector('.field');
    this._val = r.querySelector('.val');
    this._ph = r.querySelector('.ph');
    this._clearBtn = r.querySelector('.clear');
    this._panel = r.querySelector('.panel');
    this._path = [];
    this._hoverPath = [];
    this._open = false;
    this._wired = false;
    this._setting = false;

    this._field.addEventListener('click', () => { if (this._isDisabled()) return; this._toggle(); });
    this._field.addEventListener('keydown', (e) => this._fieldKey(e));
    this._clearBtn.addEventListener('click', (e) => { e.stopPropagation(); if (this._isDisabled()) return; this._clear(); });
    this._panel.addEventListener('click', (e) => this._panelClick(e));
    this._panel.addEventListener('keydown', (e) => this._panelKey(e));
    this._panel.addEventListener('mouseover', (e) => this._panelHover(e));
  }

  connectedCallback() {
    if (!this._wired) {
      this._wired = true;
      this._onDoc = (e) => { if (this._open && !e.composedPath().includes(this)) this._close(); };
      document.addEventListener('pointerdown', this._onDoc, true);
    }
    this._readOptions();
    this._syncFromValue();
    this._render();
  }
  disconnectedCallback() {
    if (this._onDoc) document.removeEventListener('pointerdown', this._onDoc, true);
    this._wired = false;
  }
  attributeChangedCallback(name, old, val) {
    if (old === val) return;
    if (name === 'options') this._readOptions();
    if (name === 'value' && !this._setting) this._syncFromValue();
    this._render();
  }

  /* ---------- 数据 ---------- */
  _readOptions() {
    let raw = this.getAttribute('options');
    if (!raw) { this._opts = Array.isArray(this.options) ? this.options : []; return; }
    try { const v = JSON.parse(raw); this._opts = Array.isArray(v) ? v : []; }
    catch (e) { this._opts = []; }
  }
  _getOpts() { return Array.isArray(this._opts) ? this._opts : (Array.isArray(this.options) ? this.options : []); }
  _fieldsCfg() {
    let f = {};
    try { f = JSON.parse(this.getAttribute('fields') || '{}') || {}; } catch (e) { f = {}; }
    return { value: f.value || 'value', label: f.label || 'label', children: f.children || 'children', disabled: f.disabled || 'disabled' };
  }
  _fv(n) { return n[this._fieldsCfg().value]; }
  _fl(n) { return n[this._fieldsCfg().label]; }
  _fc(n) { const c = n[this._fieldsCfg().children]; return Array.isArray(c) ? c : null; }
  _fd(n) { return !!n[this._fieldsCfg().disabled]; }
  _isDisabled() { return this.hasAttribute('disabled'); }
  _separator() { return this.getAttribute('separator') || ' / '; }
  _showAll() { const a = this.getAttribute('show-all-levels'); return a === null ? true : a !== 'false'; }
  _checkStrictly() { return this.hasAttribute('check-strictly'); }
  _hoverTrigger() { return this.getAttribute('expand-trigger') === 'hover'; }

  _syncFromValue() {
    let v = null;
    try { v = JSON.parse(this.getAttribute('value') || 'null'); } catch (e) { v = null; }
    if (Array.isArray(v)) this._path = v;
    else if (v === null || v === undefined) this._path = [];
    else this._path = [v];
    this._hoverPath = this._path.slice();
  }
  _walk(vals) {
    const nodes = [];
    let items = this._getOpts();
    for (let i = 0; i < vals.length; i++) {
      const n = items.find((x) => this._fv(x) === vals[i]);
      if (!n) break;
      nodes.push(n);
      const ch = this._fc(n);
      if (!ch) break;
      items = ch;
    }
    return nodes;
  }
  _labels(vals) { return this._walk(vals).map((n) => this._fl(n)); }

  /* ---------- 渲染 ---------- */
  _render() {
    const labels = this._labels(this._path);
    const hasVal = labels.length > 0;
    const text = this._showAll() ? labels.join(this._separator()) : labels[labels.length - 1];
    this._ph.textContent = this.getAttribute('placeholder') || '请选择';
    this._val.textContent = hasVal ? text : '';
    this._val.hidden = !hasVal;
    this._ph.hidden = hasVal;
    this._field.setAttribute('aria-expanded', this._open ? 'true' : 'false');
    this._wrap.classList.toggle('is-open', this._open);
    this._field.tabIndex = this._isDisabled() ? -1 : 0;
    if (this._isDisabled()) this._field.setAttribute('aria-disabled', 'true');
    else this._field.removeAttribute('aria-disabled');
    const canClear = this.hasAttribute('clearable') && hasVal && !this._isDisabled();
    this._clearBtn.hidden = !canClear;
    this._renderPanel();
  }

  _renderPanel() {
    const panel = this._panel;
    panel.hidden = !this._open;
    if (!this._open) { panel.innerHTML = ''; return; }

    const cols = [];
    let items = this._getOpts();
    let i = 0;
    while (true) {
      cols.push({ level: i, items });
      const sel = this._hoverPath[i];
      if (sel === undefined) break;
      const node = items.find((n) => this._fv(n) === sel);
      if (!node) break;
      const ch = this._fc(node);
      if (!ch || !ch.length) break;
      items = ch; i++;
    }
    if (!cols.length || !cols[0].items.length) { panel.innerHTML = '<div class="empty">无选项</div>'; return; }

    let html = '';
    for (const col of cols) {
      html += `<ul class="menu" role="listbox" aria-label="第 ${col.level + 1} 级">`;
      for (const n of col.items) {
        const val = this._fv(n);
        const hasKids = !!(this._fc(n) && this._fc(n).length);
        const active = this._hoverPath[col.level] === val;
        const leafSelected = this._path.length === col.level + 1 && this._path[col.level] === val && !hasKids;
        const strictSel = this._checkStrictly() && this._path.length === col.level + 1 && this._path[col.level] === val;
        const selected = leafSelected || strictSel;
        const disabled = this._fd(n);
        html += `<li><button type="button" class="item${active ? ' is-active' : ''}${selected ? ' is-selected' : ''}${disabled ? ' is-disabled' : ''}"
          role="option" aria-selected="${selected}" aria-disabled="${disabled}" tabindex="-1"
          data-level="${col.level}" data-val="${escHtml(String(val))}">
          <span class="lab">${escHtml(String(this._fl(n)))}</span>
          <span class="ok">${CS_OK}</span>
          ${hasKids ? `<span class="arr">${CS_ARROW}</span>` : ''}
        </button></li>`;
      }
      html += '</ul>';
    }
    panel.innerHTML = html;
  }

  /* ---------- 交互 ---------- */
  _toggle() { this._open ? this._close() : this._openPanel(); }
  _openPanel() {
    if (this._isDisabled()) return;
    this._open = true;
    if (!this._hoverPath.length) this._hoverPath = [];
    this._render();
  }
  _close(returnFocus) {
    this._open = false;
    this._hoverPath = this._path.slice();
    this._render();
    if (returnFocus) this._field.focus({ preventScroll: true });
  }

  _select(node, level) {
    const p = this._hoverPath.slice(0, level);
    p[level] = this._fv(node);
    const ch = this._fc(node);
    const hasKids = !!(ch && ch.length);
    if (hasKids && !this._checkStrictly()) {
      this._hoverPath = p;
      this._render();
      return;
    }
    this._path = p;
    this._hoverPath = p;
    this._open = false;
    this._setting = true;
    this.setAttribute('value', JSON.stringify(p));
    this._setting = false;
    this._render();
    this._field.focus({ preventScroll: true });
    const labels = this._labels(p);
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true, composed: true,
      detail: { value: p, path: p, labels, node }
    }));
  }
  _clear() {
    this._path = [];
    this._hoverPath = [];
    this._setting = true;
    this.removeAttribute('value');
    this._setting = false;
    this._close();
    this._field.focus({ preventScroll: true });
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true, detail: { value: [], path: [], labels: [], node: null } }));
  }

  _itemFromEvent(e) {
    const t = e.target && e.target.closest ? e.target.closest('.item') : null;
    return t && this._panel.contains(t) ? t : null;
  }
  _panelClick(e) {
    const b = this._itemFromEvent(e);
    if (!b || b.classList.contains('is-disabled')) return;
    const level = parseInt(b.dataset.level, 10);
    const val = b.dataset.val;
    const items = this._colItems(level);
    const node = items.find((n) => String(this._fv(n)) === val);
    if (!node) return;
    this._select(node, level);
  }
  _panelHover(e) {
    if (!this._hoverTrigger()) return;
    const b = this._itemFromEvent(e);
    if (!b || b.classList.contains('is-disabled')) return;
    const level = parseInt(b.dataset.level, 10);
    const val = b.dataset.val;
    const items = this._colItems(level);
    const node = items.find((n) => String(this._fv(n)) === val);
    if (!node) return;
    const ch = this._fc(node);
    if (!ch || !ch.length) return;
    const p = this._hoverPath.slice(0, level);
    p[level] = this._fv(node);
    if (this._hoverPath.length === p.length && this._hoverPath.every((v, i) => v === p[i])) return;
    this._hoverPath = p;
    this._renderPanel();
  }
  _colItems(level) {
    let items = this._getOpts();
    for (let i = 0; i < level; i++) {
      const sel = this._hoverPath[i];
      if (sel === undefined) return [];
      const n = items.find((x) => this._fv(x) === sel);
      const ch = n ? this._fc(n) : null;
      if (!ch) return [];
      items = ch;
    }
    return items;
  }

  _fieldKey(e) {
    if (this._isDisabled()) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this._open) this._openPanel();
      const first = this._firstFocusable();
      if (first) first.focus();
    } else if (e.key === 'Escape' && this._open) {
      e.preventDefault(); this._close();
    }
  }
  _firstFocusable() {
    return this._panel.querySelector('.item:not(.is-disabled)') || this._panel.querySelector('.item');
  }
  _panelKey(e) {
    const b = this._itemFromEvent(e) || e.target.closest('.item');
    if (!b) return;
    const item = b;
    if (e.key === 'Escape') { e.preventDefault(); this._close(true); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); return; }
    const menu = item.closest('.menu');
    const all = [...menu.querySelectorAll('.item')];
    const idx = all.indexOf(item);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      for (let i = idx + dir; i >= 0 && i < all.length; i += dir) {
        if (!all[i].classList.contains('is-disabled')) { all[i].focus(); break; }
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const level = parseInt(item.dataset.level, 10);
      const col = this._colItems(level);
      const node = col.find((n) => String(this._fv(n)) === item.dataset.val);
      if (node && this._fc(node) && this._fc(node).length) {
        const p = this._hoverPath.slice(0, level);
        p[level] = this._fv(node);
        this._hoverPath = p;
        this._renderPanel();
        const next = this._panel.querySelector(`.menu:nth-child(${level + 2}) .item:not(.is-disabled)`);
        if (next) next.focus();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const level = parseInt(item.dataset.level, 10);
      if (level === 0) { this._field.focus({ preventScroll: true }); return; }
      const prev = this._panel.querySelector(`.menu:nth-child(${level}) .item.is-active`) || this._panel.querySelector(`.menu:nth-child(${level}) .item`);
      if (prev) prev.focus();
    }
  }
}
customElements.define('aui-cascader', AuiCascader);
