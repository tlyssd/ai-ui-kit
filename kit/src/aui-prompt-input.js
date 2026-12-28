import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const PI_CSS = `
:host { display: block; width: 100%; max-width: 560px; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
:host([disabled]) { opacity: .6; }
*, *::before, *::after { box-sizing: border-box; }
.box { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px 10px; background: var(--aui-surface); border: 1px solid var(--aui-border-2); border-radius: 16px; box-shadow: var(--aui-shadow); transition: border-color .15s, box-shadow .15s; }
.box:focus-within { border-color: var(--aui-ink); box-shadow: 0 0 0 3px var(--aui-ring); }
:host([disabled]) .box { background: var(--aui-surface-2); }
textarea { display: block; width: 100%; min-height: 24px; max-height: 160px; padding: 0; border: 0; outline: none; resize: none; background: transparent; font: inherit; font-size: 14.5px; line-height: 1.6; color: var(--aui-ink); overflow-y: auto; }
textarea::placeholder { color: var(--aui-faint); }
.bar { display: flex; align-items: center; gap: 10px; }
.hint { flex: 1; font-size: 11.5px; color: var(--aui-faint); line-height: 1.3; }
button { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 32px; padding: 0 16px; border: 1px solid transparent; border-radius: 999px; background: var(--aui-ink); color: var(--aui-page); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer; transition: opacity .15s; }
button:hover { opacity: .88; }
button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
button:disabled { opacity: .35; cursor: not-allowed; }
button.stop { background: transparent; color: var(--aui-ink); border-color: var(--aui-border-2); }
.stop i { width: 9px; height: 9px; border-radius: 2px; background: var(--aui-ink); }
`;
class AuiPromptInput extends HTMLElement {
  static observedAttributes = ['placeholder', 'value', 'streaming', 'disabled'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${PI_CSS}</style><div class="box"><textarea rows="1" spellcheck="false"></textarea><div class="bar"><span class="hint">Enter 发送 · Shift + Enter 换行</span><button class="send" type="button">发送</button></div></div>`;
    this._ta = r.querySelector('textarea');
    this._btn = r.querySelector('button');
    this._hint = r.querySelector('.hint');
    this._syncing = false;
    this._ta.addEventListener('input', () => {
      this._grow(); this._refresh();
      this._syncing = true;
      this.setAttribute('value', this._ta.value);
      this._syncing = false;
    });
    this._ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this._submit(); }
    });
    this._btn.addEventListener('click', () => { if (this.hasAttribute('streaming')) this._stop(); else this._submit(); });
  }
  connectedCallback() {
    this._ta.value = this.getAttribute('value') || '';
    this._ta.placeholder = this.getAttribute('placeholder') || '给 AI 发消息…';
    this._grow(); this._refresh();
  }
  attributeChangedCallback(name, old, val) {
    if (old === val || !this._ta) return;
    if (name === 'placeholder') this._ta.placeholder = val || '给 AI 发消息…';
    if (name === 'value' && !this._syncing && this._ta.value !== (val || '')) { this._ta.value = val || ''; this._grow(); }
    if (name === 'streaming' || name === 'disabled') this._refresh();
  }
  focus() { this._ta.focus(); }
  _grow() { const t = this._ta; t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; }
  _submit() {
    if (this.hasAttribute('disabled') || this.hasAttribute('streaming')) return;
    const text = this._ta.value.trim();
    if (!text) return;
    this.dispatchEvent(new CustomEvent('submit', { bubbles: true, composed: true, detail: { text } }));
    this._syncing = true;
    this._ta.value = '';
    this.setAttribute('value', '');
    this._syncing = false;
    this._grow(); this._refresh();
  }
  _stop() {
    if (!this.hasAttribute('streaming') || this.hasAttribute('disabled')) return;
    this.dispatchEvent(new CustomEvent('stop', { bubbles: true, composed: true, detail: {} }));
  }
  _refresh() {
    const streaming = this.hasAttribute('streaming');
    const disabled = this.hasAttribute('disabled');
    this._btn.classList.toggle('stop', streaming);
    if (streaming) { this._btn.innerHTML = '<i></i>停止'; this._btn.disabled = disabled; }
    else { this._btn.textContent = '发送'; this._btn.disabled = disabled || !this._ta.value.trim(); }
    this._hint.textContent = streaming ? '正在生成，可随时停止' : 'Enter 发送 · Shift + Enter 换行';
    this._ta.disabled = disabled;
  }
}
customElements.define('aui-prompt-input', AuiPromptInput);
