import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const VI_CSS = `
:host { display: inline-block; vertical-align: middle; font-family: var(--aui-font); }
*, *::before, *::after { box-sizing: border-box; }
.btn { display: inline-flex; align-items: center; gap: 10px; height: 40px; padding: 0 18px 0 6px; background: var(--aui-surface); border: 1px solid var(--aui-border-2); border-radius: 999px; color: var(--aui-ink); font: inherit; font-size: 13px; cursor: pointer; box-shadow: var(--aui-shadow); transition: border-color .15s, box-shadow .15s; }
.btn:hover { border-color: var(--aui-muted); box-shadow: var(--aui-shadow-2); }
.btn:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
.orb { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; background: var(--aui-tray); color: var(--aui-ink); transition: background .15s, color .15s; }
:host([state="recording"]) .orb { background: var(--aui-bad); color: var(--aui-surface); animation: pulse 1.3s ease-out infinite; }
:host([state="processing"]) .orb { background: var(--aui-ink); color: var(--aui-surface); }
@keyframes pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--aui-bad) 45%, transparent); } 100% { box-shadow: 0 0 0 9px transparent; } }
.tm { font-family: var(--aui-mono); font-size: 11.5px; color: var(--aui-faint); }
[hidden] { display: none !important; }
`;
class AuiVoiceInput extends HTMLElement {
  static observedAttributes = ['state', 'label'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${VI_CSS}</style><button class="btn" type="button" aria-label="语音输入"><span class="orb"><svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="5.5" y="2" width="5" height="8" rx="2.5"/><path d="M3.2 7.6a4.8 4.8 0 0 0 9.6 0M8 12.4V14"/></svg></span><span class="tx"></span><span class="tm" hidden>0:00</span></button>`;
    this._btn = r.querySelector('.btn');
    this._tx = r.querySelector('.tx');
    this._tm = r.querySelector('.tm');
    this._t0 = 0;
    this._timer = null;
    this._setting = false;
    this._btn.addEventListener('click', () => this._click());
  }
  connectedCallback() { this._render(); }
  disconnectedCallback() { this._clear(); }
  attributeChangedCallback(name, old, val) {
    if (old === val || this._setting) return;
    if (name === 'state') { this._clear(); if (val === 'recording') this._startTimer(); }
    this._render();
  }
  _state() {
    const s = this.getAttribute('state') || 'idle';
    return s === 'recording' || s === 'processing' ? s : 'idle';
  }
  _setState(s) {
    this._setting = true;
    this.setAttribute('state', s);
    this._setting = false;
    this._render();
  }
  _click() {
    const s = this._state();
    if (s === 'processing') return;
    if (s === 'recording') {
      const seconds = Math.max(0, Math.round((Date.now() - this._t0) / 1000));
      this._clear();
      this._setState('idle');
      this.dispatchEvent(new CustomEvent('stop', { bubbles: true, composed: true, detail: { seconds } }));
    } else {
      this._t0 = Date.now();
      this._setState('recording');
      this._startTimer();
      this.dispatchEvent(new CustomEvent('start', { bubbles: true, composed: true, detail: {} }));
    }
  }
  _startTimer() {
    this._clear();
    if (this._state() !== 'recording') return;
    const tick = () => {
      const s = Math.max(0, Math.floor((Date.now() - this._t0) / 1000));
      this._tm.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    };
    tick();
    this._timer = setInterval(tick, 250);
  }
  _clear() { if (this._timer) { clearInterval(this._timer); this._timer = null; } }
  _render() {
    const s = this._state();
    const idle = this.getAttribute('label') || '点击说话';
    this._tx.textContent = s === 'recording' ? '正在聆听…' : (s === 'processing' ? '识别中…' : idle);
    this._tm.hidden = s !== 'recording';
    this._btn.setAttribute('aria-pressed', s === 'recording' ? 'true' : 'false');
    if (s === 'recording' && !this._tm.textContent) this._tm.textContent = '0:00';
    if (s !== 'recording') this._tm.textContent = '0:00';
  }
}
customElements.define('aui-voice-input', AuiVoiceInput);
