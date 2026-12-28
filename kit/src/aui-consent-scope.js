import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const CN_CSS = `
:host { display: block; width: 100%; max-width: 480px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.cs { border: 1px solid var(--aui-border); border-radius: 16px; background: var(--aui-surface); padding: 18px; box-shadow: var(--aui-shadow); }
.t { margin: 0; font-size: 14.5px; font-weight: 600; }
.ds { margin: 4px 0 12px; font-size: 12.5px; line-height: 1.6; color: var(--aui-muted); }
ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }
li { display: flex; align-items: flex-start; gap: 11px; padding: 10px 8px; border-radius: 10px; }
li:hover { background: var(--aui-hover); }
input { appearance: none; -webkit-appearance: none; flex: none; width: 16px; height: 16px; margin: 3px 0 0; border: 1px solid var(--aui-border-2); border-radius: 5px; background: var(--aui-surface); display: grid; place-items: center; cursor: pointer; transition: background .15s, border-color .15s; }
input:checked { background: var(--aui-ink); border-color: var(--aui-ink); }
input:checked::after { content: ""; width: 8px; height: 4px; border-left: 2px solid var(--aui-surface); border-bottom: 2px solid var(--aui-surface); transform: rotate(-45deg) translateY(-1px); }
input:disabled { opacity: .45; cursor: not-allowed; }
li.dis input { cursor: not-allowed; }
.tx { flex: 1; min-width: 0; }
.tx b { display: block; font-weight: 500; font-size: 13px; line-height: 1.5; }
.tx span { display: block; font-family: var(--aui-mono); font-size: 11px; color: var(--aui-faint); line-height: 1.5; word-break: break-all; }
.risk { flex: none; font-size: 11px; line-height: 1; padding: 4px 8px; border-radius: 999px; background: var(--aui-tray); color: var(--aui-muted); white-space: nowrap; }
.risk.m { color: var(--aui-warn); background: color-mix(in srgb, var(--aui-warn) 12%, transparent); }
.risk.h { color: var(--aui-bad); background: color-mix(in srgb, var(--aui-bad) 11%, transparent); }
.risk.l { color: var(--aui-ok); background: color-mix(in srgb, var(--aui-ok) 11%, transparent); }
.ft { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 14px; }
button { height: 34px; padding: 0 15px; border: 1px solid var(--aui-border-2); border-radius: 10px; background: transparent; color: var(--aui-ink); font: inherit; font-size: 12.5px; cursor: pointer; }
button:hover { background: var(--aui-hover); }
button.go { background: var(--aui-ink); border-color: var(--aui-ink); color: var(--aui-page); }
button.go:hover { opacity: .88; background: var(--aui-ink); }
button:disabled { opacity: .35; cursor: not-allowed; }
button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
.done .ft { display: none; }
.done-note { display: none; margin-top: 12px; font-size: 12.5px; color: var(--aui-ok); line-height: 1.5; }
.done .done-note { display: block; }
`;
class AuiConsentScope extends HTMLElement {
  static observedAttributes = ['title', 'description', 'scopes', 'confirm-label', 'deny-label'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CN_CSS}</style><div class="cs"><h4 class="t"></h4><p class="ds"></p><ul></ul><div class="ft"><button type="button" data-act="deny">取消</button><button type="button" class="go" data-act="grant">允许所选</button></div><div class="done-note"></div></div>`;
    this._cs = r.querySelector('.cs');
    this._t = r.querySelector('.t');
    this._ds = r.querySelector('.ds');
    this._ul = r.querySelector('ul');
    this._go = r.querySelector('.go');
    this._deny = r.querySelector('[data-act="deny"]');
    this._note = r.querySelector('.done-note');
    this._checked = new Set();
    this._done = false;
    this._granted = [];
    this._wired = false;
    this._sync = null;
    r.addEventListener('change', (e) => {
      const cb = e.target;
      if (!cb || cb.type !== 'checkbox') return;
      if (cb.checked) this._checked.add(cb.dataset.id); else this._checked.delete(cb.dataset.id);
      this._syncFoot();
    });
    r.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('button[data-act]') : null;
      if (!b || b.disabled) return;
      const act = b.dataset.act;
      if (act === 'grant') {
        const boxes = Array.from(this.shadowRoot.querySelectorAll('input[type="checkbox"]'));
        this._granted = boxes.filter((c) => c.checked).map((c) => c.dataset.id);
        this._done = true;
        this._render();
        this.dispatchEvent(new CustomEvent('grant', { bubbles: true, composed: true, detail: { ids: this._granted.slice() } }));
      } else if (act === 'deny') {
        this._done = true;
        this._granted = [];
        this._render();
        this.dispatchEvent(new CustomEvent('deny', { bubbles: true, composed: true, detail: {} }));
      }
    });
  }
  connectedCallback() {
    if (!this._wired) {
      this._wired = true;
      if (!this.hasAttribute('scopes')) this.setAttribute('scopes', '[]');
    }
    this._render();
  }
  attributeChangedCallback() { if (this._ul) { this._render(); } }
  reset() {
    this._done = false;
    this._checked = new Set();
    this._granted = [];
    this._render();
  }
  _list() {
    let v = [];
    try { v = JSON.parse(this.getAttribute('scopes') || '[]'); } catch (e) { v = []; }
    return Array.isArray(v) ? v : [];
  }
  _syncFoot() {
    const boxes = Array.from(this.shadowRoot.querySelectorAll('input[type="checkbox"]'));
    const n = boxes.filter((c) => c.checked).length;
    this._go.disabled = n === 0 || this._done;
    this._go.textContent = (this.getAttribute('confirm-label') || '允许所选') + (n ? '（' + n + '）' : '');
  }
  _render() {
    const list = this._list();
    this._t.textContent = this.getAttribute('title') || '允许 AI 访问以下范围';
    const ds = this.getAttribute('description') || '';
    this._ds.textContent = ds;
    this._ds.hidden = !ds;
    this._cs.classList.toggle('done', this._done);
    this._deny.textContent = this.getAttribute('deny-label') || '取消';
    const riskLabel = { low: '低风险', medium: '中风险', high: '高风险' };
    this._ul.innerHTML = list.map((s) => {
      const id = String(s.id);
      const req = !!s.required;
      const checked = req || this._checked.has(id);
      const risk = s.risk || 'low';
      return `<li class="${req ? 'dis' : ''}"><input type="checkbox" data-id="${escHtml(id)}" ${checked ? 'checked' : ''} ${(req || this._done) ? 'disabled' : ''}><span class="tx"><b>${escHtml(String(s.label || id))}</b>${s.detail ? `<span>${escHtml(String(s.detail))}</span>` : ''}</span><span class="risk ${risk === 'high' ? 'h' : (risk === 'medium' ? 'm' : 'l')}">${riskLabel[risk] || '低风险'}</span></li>`;
    }).join('');
    if (this._done) {
      const granted = this._granted.map((id) => { const s = list.find((x) => String(x.id) === String(id)); return s ? String(s.label || s.id) : id; });
      this._note.textContent = granted.length ? '已授权：' + granted.join('、') : '已取消，未获得任何权限';
    }
    this._syncFoot();
  }
}
customElements.define('aui-consent-scope', AuiConsentScope);
