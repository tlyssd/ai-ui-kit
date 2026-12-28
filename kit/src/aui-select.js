import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const SEL_CSS = `
:host { display: inline-block; width: 100%; max-width: 320px; vertical-align: middle;
  font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
:host([disabled]) { opacity: .55; }
*, *::before, *::after { box-sizing: border-box; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
input { font: inherit; color: inherit; }
[hidden] { display: none !important; }
.sl { position: relative; }
.field {
  display: flex; align-items: center; gap: 6px; min-height: 38px; padding: 4px 10px 4px 13px;
  background: var(--aui-surface); border: 1px solid var(--aui-border-2); border-radius: 10px;
  cursor: pointer; user-select: none; outline: none;
  transition: border-color .15s, box-shadow .15s;
}
.field:hover { border-color: var(--aui-muted); }
.sl.is-open .field, .field:focus-visible, .field:focus-within {
  border-color: var(--aui-ink); box-shadow: 0 0 0 3px var(--aui-ring);
}
:host([disabled]) .field { cursor: not-allowed; background: var(--aui-surface-2); }
.body { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.tags { display: flex; flex-wrap: wrap; gap: 4px; min-width: 0; }
.single, .ph {
  flex: 1; min-width: 0; font-size: 14px; line-height: 1.4;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.single { color: var(--aui-ink); }
.ph { color: var(--aui-faint); }
.inp {
  flex: 1 1 60px; min-width: 48px; height: 26px; padding: 0; border: 0; outline: none;
  background: transparent; font-size: 14px; color: var(--aui-ink);
}
.inp::placeholder { color: var(--aui-faint); }
.tag {
  display: inline-flex; align-items: center; gap: 3px; max-width: 100%; height: 24px;
  padding: 0 3px 0 8px; background: var(--aui-tray); border: 1px solid var(--aui-border);
  border-radius: 7px; font-size: 12.5px; line-height: 1; color: var(--aui-ink);
}
.tag .tl { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tag.more { padding: 0 8px; color: var(--aui-muted); background: none; border-style: dashed; }
.tx {
  flex: none; width: 16px; height: 16px; display: grid; place-items: center;
  border-radius: 50%; color: var(--aui-faint); transition: background .15s, color .15s;
}
.tx:hover { background: var(--aui-border-2); color: var(--aui-ink); }
.tx:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 1px; }
.caret {
  flex: none; width: 14px; height: 14px; display: grid; place-items: center;
  color: var(--aui-faint); transition: transform .2s var(--aui-ease);
}
.sl.is-open .caret { transform: rotate(180deg); }
.clear {
  flex: none; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 50%;
  background: transparent; color: var(--aui-faint);
  transition: background .15s, color .15s;
}
.clear:hover { background: var(--aui-hover); color: var(--aui-ink); }
.clear:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }

.panel {
  position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 60;
  background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 14px;
  box-shadow: var(--aui-shadow-2);
  padding: 6px 0; max-height: 224px; overflow-y: auto;
}
.menu { list-style: none; margin: 0; padding: 0; }
.item {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 36px; padding: 0 12px 0 14px;
  font-size: 13.5px; color: var(--aui-ink); text-align: left; white-space: nowrap; outline: none;
}
.item .lab { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.item:hover, .item.is-highlighted { background: var(--aui-hover); }
.item.is-selected { color: var(--aui-ink); font-weight: 600; }
.item.is-disabled { color: var(--aui-faint); cursor: not-allowed; }
.item.is-disabled:hover, .item.is-disabled.is-highlighted { background: none; }
.item.is-disabled.is-selected { color: var(--aui-faint); }
.ok { flex: none; width: 12px; height: 12px; display: none; place-items: center; color: var(--accent); }
.item.is-selected .ok { display: grid; }
.empty { padding: 14px 16px; font-size: 13px; color: var(--aui-faint); }
`;

const SEL_CHEV = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.2 8 9.8l3.5-3.6"/></svg>';
const SEL_OK = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 8.5 6.6 11.6 12.6 4.8"/></svg>';
const SEL_CLEAR = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4"/></svg>';
const SEL_X = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4.6 4.6 11.4 11.4M11.4 4.6 4.6 11.4"/></svg>';

class AuiSelect extends HTMLElement {
  static observedAttributes = ['options', 'value', 'fields', 'placeholder', 'clearable', 'filterable', 'multiple', 'collapse-tags', 'disabled'];

  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${SEL_CSS}</style>
      <div class="sl">
        <div class="field" role="combobox" tabindex="0" aria-haspopup="listbox" aria-expanded="false">
          <div class="body">
            <span class="tags" hidden></span>
            <input class="inp" type="text" autocomplete="off" spellcheck="false" hidden />
            <span class="single" hidden></span>
            <span class="ph"></span>
          </div>
          <button class="clear" type="button" aria-label="清空" tabindex="-1" hidden>${SEL_CLEAR}</button>
          <span class="caret" aria-hidden="true">${SEL_CHEV}</span>
        </div>
        <div class="panel" hidden></div>
      </div>`;
    this._wrap = r.querySelector('.sl');
    this._field = r.querySelector('.field');
    this._tags = r.querySelector('.tags');
    this._inp = r.querySelector('.inp');
    this._single = r.querySelector('.single');
    this._ph = r.querySelector('.ph');
    this._clearBtn = r.querySelector('.clear');
    this._panel = r.querySelector('.panel');
    this._values = [];
    this._open = false;
    this._filterRaw = '';
    this._hl = -1;
    this._wired = false;
    this._setting = false;

    this._field.addEventListener('click', (e) => this._fieldClick(e));
    this._clearBtn.addEventListener('click', (e) => { e.stopPropagation(); if (this._isDisabled()) return; this._clear(); });
    this._tags.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.tx') : null;
      if (!b || !this._tags.contains(b)) return;
      e.stopPropagation();
      this._removeVal(b.dataset.val);
    });
    this._panel.addEventListener('click', (e) => this._panelClick(e));
    this._inp.addEventListener('input', () => this._onInput());
    this._inp.addEventListener('focus', () => { if (!this._open && !this._isDisabled()) this._openPanel(false); });
    this._wrap.addEventListener('keydown', (e) => this._key(e));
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
    if ((name === 'value' || name === 'multiple') && !this._setting) this._syncFromValue();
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
    return { value: f.value || 'value', label: f.label || 'label', disabled: f.disabled || 'disabled' };
  }
  _fv(n) { return n[this._fieldsCfg().value]; }
  _fl(n) { return n[this._fieldsCfg().label]; }
  _fd(n) { return !!n[this._fieldsCfg().disabled]; }
  _same(a, b) { return a === b || String(a) === String(b); }
  _isDisabled() { return this.hasAttribute('disabled'); }
  _isMultiple() { return this.hasAttribute('multiple'); }
  _isFilterable() { return this.hasAttribute('filterable'); }
  _isCollapse() { return this.hasAttribute('collapse-tags'); }
  _placeholder() { return this.getAttribute('placeholder') || '请选择'; }

  _syncFromValue() {
    const raw = this.getAttribute('value');
    let v = null;
    if (raw !== null && raw !== '') {
      try { v = JSON.parse(raw); } catch (e) { v = raw; }
    }
    if (this._isMultiple()) {
      this._values = Array.isArray(v) ? v.slice() : (v === null || v === '' ? [] : [v]);
    } else {
      this._values = (v === null || v === undefined || v === '') ? [] : [v];
    }
  }
  _findOption(v) { return this._getOpts().find((o) => this._same(this._fv(o), v)) || null; }
  _labels() { return this._values.map((v) => { const o = this._findOption(v); return o ? String(this._fl(o)) : String(v); }); }
  _singleLabel() { const l = this._labels(); return l.length ? l[0] : ''; }

  _filtered() {
    const q = this._filterRaw.trim().toLowerCase();
    const opts = this._getOpts();
    if (!q) return opts;
    return opts.filter((o) => String(this._fl(o)).toLowerCase().includes(q));
  }
  _defaultHl() {
    const list = this._filtered();
    const sel = list.findIndex((o) => !this._fd(o) && this._values.some((v) => this._same(v, this._fv(o))));
    if (sel >= 0) return sel;
    return list.findIndex((o) => !this._fd(o));
  }

  /* ---------- 渲染 ---------- */
  _render() {
    const vals = this._values;
    const labels = this._labels();
    const multiple = this._isMultiple();
    const filterable = this._isFilterable();

    this._tags.innerHTML = '';
    this._tags.hidden = true;
    this._single.hidden = true;
    this._single.textContent = '';
    if (multiple && vals.length) {
      let shown = labels.slice();
      if (this._isCollapse() && labels.length > 1) shown = labels.slice(0, 1);
      let html = shown.map((lab, i) => `<span class="tag"><span class="tl">${escHtml(lab)}</span><button class="tx" type="button" tabindex="-1" aria-label="移除 ${escHtml(lab)}" data-val="${escHtml(String(vals[i]))}">${SEL_X}</button></span>`).join('');
      if (labels.length > shown.length) html += `<span class="tag more">+${labels.length - shown.length}</span>`;
      this._tags.innerHTML = html;
      this._tags.hidden = false;
    }

    this._inp.hidden = !filterable;
    if (filterable) {
      if (!multiple) {
        if (this._open) {
          this._inp.placeholder = this._singleLabel() || this._placeholder();
          this._inp.setAttribute('aria-label', this._placeholder());
        } else {
          this._inp.value = this._singleLabel();
          this._inp.placeholder = this._placeholder();
        }
      } else {
        this._inp.placeholder = vals.length ? '' : this._placeholder();
        this._inp.setAttribute('aria-label', this._placeholder());
        if (!this._open) this._inp.value = '';
      }
    }

    if (!filterable && !multiple && labels.length) {
      this._single.textContent = labels[0];
      this._single.hidden = false;
    }
    const hasPh = !filterable && (multiple ? vals.length === 0 : labels.length === 0);
    this._ph.hidden = !hasPh;
    this._ph.textContent = hasPh ? this._placeholder() : '';

    this._field.setAttribute('aria-expanded', this._open ? 'true' : 'false');
    this._wrap.classList.toggle('is-open', this._open);
    this._field.tabIndex = this._isDisabled() ? -1 : 0;
    if (this._isDisabled()) this._field.setAttribute('aria-disabled', 'true');
    else this._field.removeAttribute('aria-disabled');
    const canClear = this.hasAttribute('clearable') && vals.length > 0 && !this._isDisabled();
    this._clearBtn.hidden = !canClear;

    this._renderPanel();
  }

  _renderPanel() {
    const panel = this._panel;
    panel.hidden = !this._open;
    if (!this._open) { panel.innerHTML = ''; return; }
    const list = this._filtered();
    if (!list.length) {
      panel.innerHTML = `<div class="empty">${this._filterRaw.trim() ? '无匹配选项' : '无选项'}</div>`;
      return;
    }
    let html = '<ul class="menu" role="listbox">';
    list.forEach((n, i) => {
      const v = this._fv(n);
      const selected = this._values.some((x) => this._same(x, v));
      const disabled = this._fd(n);
      const hl = i === this._hl;
      html += `<li><button type="button" class="item${selected ? ' is-selected' : ''}${hl ? ' is-highlighted' : ''}${disabled ? ' is-disabled' : ''}"
        role="option" aria-selected="${selected}" aria-disabled="${disabled}" tabindex="-1" data-i="${i}">
        <span class="lab">${escHtml(String(this._fl(n)))}</span>
        <span class="ok">${SEL_OK}</span>
      </button></li>`;
    });
    html += '</ul>';
    panel.innerHTML = html;
  }

  /* ---------- 交互 ---------- */
  _fieldClick(e) {
    const t = e.target;
    if (t === this._clearBtn || (t.closest && t.closest('.tx'))) return;
    if (this._isDisabled()) return;
    if (this._open) {
      if (t === this._inp) return;
      this._close(true);
      return;
    }
    this._openPanel();
  }
  _openPanel(focusInput) {
    if (this._isDisabled() || this._open) return;
    this._open = true;
    this._filterRaw = '';
    if (this._isFilterable()) {
      this._inp.value = '';
      if (!this._isMultiple()) this._inp.placeholder = this._singleLabel() || this._placeholder();
    }
    this._hl = this._defaultHl();
    this._render();
    if (this._isFilterable() && focusInput !== false) this._inp.focus({ preventScroll: true });
  }
  _close(returnFocus) {
    this._open = false;
    this._filterRaw = '';
    this._render();
    if (returnFocus) {
      const target = this._isFilterable() ? this._inp : this._field;
      if (target && target.focus) target.focus({ preventScroll: true });
    }
  }
  _onInput() {
    this._filterRaw = this._inp.value;
    if (!this._open) {
      this._open = true;
      this._hl = this._defaultHl();
      this._render();
      return;
    }
    this._hl = this._defaultHl();
    this._renderPanel();
  }
  _panelClick(e) {
    const b = e.target.closest ? e.target.closest('.item') : null;
    if (!b || !this._panel.contains(b)) return;
    if (b.classList.contains('is-disabled')) return;
    this._choose(parseInt(b.dataset.i, 10));
  }
  _itemFromEvent(e) {
    const b = e.target.closest ? e.target.closest('.item') : null;
    return b && this._panel.contains(b) ? b : null;
  }
  _choose(i) {
    const list = this._filtered();
    const node = list[i];
    if (!node || this._fd(node)) return;
    const v = this._fv(node);
    if (this._isMultiple()) {
      const idx = this._values.findIndex((x) => this._same(x, v));
      if (idx >= 0) this._values.splice(idx, 1); else this._values.push(v);
      this._writeValue();
      this._hl = this._filtered().findIndex((o) => this._same(this._fv(o), v));
      if (this._hl < 0) this._hl = this._defaultHl();
      this._render();
      this._focusField();
    } else {
      this._values = [v];
      this._writeValue();
      this._close(false);
      this._focusField();
    }
  }
  _writeValue() {
    this._setting = true;
    if (this._values.length) {
      this.setAttribute('value', JSON.stringify(this._isMultiple() ? this._values : this._values[0]));
    } else {
      this.removeAttribute('value');
    }
    this._setting = false;
    const labels = this._labels();
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true, composed: true,
      detail: {
        value: this._isMultiple() ? this._values.slice() : (this._values.length ? this._values[0] : null),
        labels
      }
    }));
  }
  _clear() {
    this._values = [];
    this._setting = true; this.removeAttribute('value'); this._setting = false;
    this._hl = -1;
    this.dispatchEvent(new CustomEvent('change', { bubbles: true, composed: true,
      detail: { value: this._isMultiple() ? [] : null, labels: [] } }));
    if (!this._isMultiple()) { this._open = false; this._filterRaw = ''; }
    this._render();
    this._focusField();
  }
  _removeVal(raw) {
    const target = raw;
    this._values = this._values.filter((x) => String(x) !== String(target));
    this._writeValue();
    this._hl = this._defaultHl();
    this._render();
  }
  _focusField() {
    const target = this._isFilterable() ? this._inp : this._field;
    if (target && target.focus) target.focus({ preventScroll: true });
  }

  _key(e) {
    if (this._isDisabled()) return;
    const k = e.key;
    const inp = this._inp;
    const onInput = e.target === inp;
    if (!this._open) {
      if (k === 'Enter' || k === 'ArrowDown' || k === 'ArrowUp' || (k === ' ' && !(onInput && inp.value))) {
        e.preventDefault();
        this._openPanel();
      } else if (k === 'Backspace' && this._isMultiple() && onInput && inp.value === '' && this._values.length) {
        e.preventDefault();
        this._removeVal(this._values[this._values.length - 1]);
      }
      return;
    }
    const list = this._filtered();
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      if (!list.length) return;
      const dir = k === 'ArrowDown' ? 1 : -1;
      let i = this._hl;
      for (let n = 0; n < list.length; n++) {
        i = (i + dir + list.length) % list.length;
        if (!this._fd(list[i])) { this._hl = i; break; }
      }
      this._renderPanel();
      const el = this._panel.querySelector('.is-highlighted');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    } else if (k === 'Enter') {
      e.preventDefault();
      if (this._hl >= 0 && list[this._hl] && !this._fd(list[this._hl])) this._choose(this._hl);
      else if (!this._isMultiple()) this._close(true);
    } else if (k === 'Escape') {
      e.preventDefault();
      this._close(true);
    } else if (k === 'Tab') {
      this._close(false);
    } else if (k === 'Backspace' && this._isMultiple() && onInput && inp.value === '' && this._values.length) {
      e.preventDefault();
      this._removeVal(this._values[this._values.length - 1]);
    }
  }
}
customElements.define('aui-select', AuiSelect);
