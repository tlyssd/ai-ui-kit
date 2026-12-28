import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const GR_CSS = `
:host { display: block; width: 100%; vertical-align: middle; font-family: var(--aui-font); }
:host([hidden]) { display: none !important; }
*, *::before, *::after { box-sizing: border-box; }
.gb { display: flex; align-items: flex-start; gap: 11px; padding: 13px 14px; border-radius: 14px; border: 1px solid var(--aui-border); background: var(--aui-surface); box-shadow: var(--aui-shadow); }
.ic { flex: none; width: 18px; height: 18px; display: grid; place-items: center; margin-top: 1px; color: var(--tone, var(--aui-muted)); }
.tx { flex: 1; min-width: 0; }
.tt { display: block; font-size: 13px; font-weight: 500; line-height: 1.5; color: var(--aui-ink); }
.rs { display: block; font-size: 12.5px; line-height: 1.6; color: var(--aui-muted); margin-top: 2px; }
.rule { display: inline-block; margin-top: 7px; font-family: var(--aui-mono); font-size: 10.5px; color: var(--aui-muted); border: 1px solid var(--aui-border); border-radius: 6px; padding: 2px 7px; }
.acts { flex: none; display: flex; align-items: center; gap: 4px; }
.acts button { height: 28px; padding: 0 9px; border: 0; border-radius: 8px; background: transparent; color: var(--aui-muted); font: inherit; font-size: 12px; cursor: pointer; }
.acts button:hover { background: var(--aui-hover); color: var(--aui-ink); }
.acts button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 1px; }
.x { width: 28px; padding: 0 !important; display: grid; place-items: center; }
.warn { --tone: var(--aui-warn); border-color: color-mix(in srgb, var(--aui-warn) 24%, var(--aui-border)); background: color-mix(in srgb, var(--aui-warn) 6%, var(--aui-surface)); }
.block { --tone: var(--aui-bad); border-color: color-mix(in srgb, var(--aui-bad) 24%, var(--aui-border)); background: color-mix(in srgb, var(--aui-bad) 6%, var(--aui-surface)); }
.info { --tone: var(--aui-muted); }
[hidden] { display: none !important; }
`;
const GR_ICONS = {
  info: '<svg viewBox="0 0 16 16" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 7.2v3.4M8 5.2v.2"/></svg>',
  warn: '<svg viewBox="0 0 16 16" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.2 14 13H2z"/><path d="M8 6.4v3.2M8 11.2v.2"/></svg>',
  block: '<svg viewBox="0 0 16 16" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M4 4l8 8"/></svg>'
};
const GR_X = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8"/></svg>';
class AuiGuardrailBanner extends HTMLElement {
  static observedAttributes = ['level', 'title', 'reason', 'rule', 'action-label', 'dismissible'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${GR_CSS}</style><div class="gb"><span class="ic"></span><span class="tx"><span class="tt"></span><span class="rs"></span><span class="rule" hidden></span></span><span class="acts"><button type="button" class="go" data-act="action" hidden></button><button type="button" class="x" data-act="dismiss" aria-label="关闭" hidden>${GR_X}</button></span></div>`;
    this._gb = r.querySelector('.gb');
    this._ic = r.querySelector('.ic');
    this._tt = r.querySelector('.tt');
    this._rs = r.querySelector('.rs');
    this._rule = r.querySelector('.rule');
    this._go = r.querySelector('.go');
    this._x = r.querySelector('.x');
    this._wired = false;
  }
  connectedCallback() {
    if (!this._wired) {
      this._wired = true;
      this.shadowRoot.addEventListener('click', (e) => {
        const b = e.target.closest ? e.target.closest('button[data-act]') : null;
        if (!b) return;
        const lvl = this._level();
        if (b.dataset.act === 'action') this.dispatchEvent(new CustomEvent('action', { bubbles: true, composed: true, detail: { level: lvl } }));
        else if (b.dataset.act === 'dismiss') { this.hidden = true; this.dispatchEvent(new CustomEvent('dismiss', { bubbles: true, composed: true, detail: { level: lvl } })); }
      });
    }
    this._render();
  }
  attributeChangedCallback() { if (this._tt) this._render(); }
  _level() { const l = this.getAttribute('level') || 'warn'; return ['info', 'warn', 'block'].includes(l) ? l : 'warn'; }
  _render() {
    const lvl = this._level();
    this._gb.className = 'gb ' + lvl;
    this._ic.innerHTML = GR_ICONS[lvl];
    this._tt.textContent = this.getAttribute('title') || '';
    this._rs.textContent = this.getAttribute('reason') || '';
    const rule = this.getAttribute('rule') || '';
    this._rule.hidden = !rule;
    this._rule.textContent = rule;
    const al = this.getAttribute('action-label') || '';
    this._go.hidden = !al;
    this._go.textContent = al;
    this._x.hidden = !this.hasAttribute('dismissible');
  }
}
customElements.define('aui-guardrail-banner', AuiGuardrailBanner);
