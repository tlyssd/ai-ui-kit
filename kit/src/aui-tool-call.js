import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const TC_CSS = `
:host { display: block; font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; border-radius: 6px; }
.tc { background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 14px; box-shadow: var(--aui-shadow); }
.head { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 14px; text-align: left; border-radius: 14px; }
.head:hover { background: var(--aui-hover); }
.tile { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9px; background: var(--aui-surface-2); border: 1px solid var(--aui-border); color: var(--aui-muted); }
.main { flex: 1; min-width: 0; display: flex; align-items: baseline; gap: 8px; overflow: hidden; }
.name { flex: none; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--aui-mono); font-size: 12.5px; color: var(--aui-ink); }
.summary { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; color: var(--aui-muted); }
.status { flex: none; display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--aui-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.su { display: none; align-items: center; gap: 6px; }
.tc[data-status="running"] .su-run { display: inline-flex; }
.tc[data-status="success"] .su-ok { display: inline-flex; }
.tc[data-status="error"] .su-err { display: inline-flex; color: var(--aui-bad); }
.su svg { display: block; }
.sp { width: 12px; height: 12px; border-radius: 50%; border: 1.6px solid var(--aui-border-2); border-top-color: var(--aui-muted); animation: rot .8s linear infinite; }
@keyframes rot { to { transform: rotate(360deg); } }
.chev { flex: none; display: inline-flex; color: var(--aui-faint); transition: transform .25s var(--aui-ease); }
.tc[data-open] .chev { transform: rotate(180deg); }
.body { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .28s var(--aui-ease); }
.tc[data-open] .body { grid-template-rows: 1fr; }
.body > .in { overflow: hidden; min-height: 0; opacity: 0; transition: opacity .2s; }
.tc[data-open] .body > .in { opacity: 1; }
.pad { padding: 0 14px 14px; display: grid; gap: 10px; }
.sec { border: 1px solid var(--aui-border); border-radius: 10px; overflow: hidden; background: var(--aui-code-bg); }
.cap { display: flex; align-items: center; justify-content: space-between; padding: 6px 8px 6px 12px; font-size: 11.5px; color: var(--aui-muted); border-bottom: 1px solid var(--aui-border); }
.copy { font-size: 11.5px; color: var(--aui-muted); padding: 3px 8px; border-radius: 6px; }
.copy:hover { background: var(--aui-hover); color: var(--aui-ink); }
.code { margin: 0; padding: 10px 12px; font-family: var(--aui-mono); font-size: 12px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--aui-ink); }
.code .k { color: var(--aui-muted); }
.code .s { color: var(--aui-ink); }
.code .n, .code .b { color: var(--aui-muted); }
.waiting { font-size: 12px; color: var(--aui-faint); padding: 2px 2px 4px; }
.err { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid color-mix(in srgb, var(--aui-bad) 20%, transparent); border-radius: 10px; background: color-mix(in srgb, var(--aui-bad) 6%, transparent); font-size: 12.5px; color: var(--aui-bad); }
.err .msg { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.retry { flex: none; display: inline-flex; gap: 6px; align-items: center; padding: 4px 11px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--aui-bad) 28%, transparent); font-size: 12px; color: var(--aui-bad); }
.retry:hover { background: color-mix(in srgb, var(--aui-bad) 8%, transparent); }
@media (prefers-reduced-motion: reduce) {
  .sp { animation-duration: 3s; }
  .chev, .body, .body > .in { transition: none; }
}
`;

class AuiToolCall extends HTMLElement {
  static observedAttributes = ['name', 'summary', 'status', 'args', 'result', 'error', 'started-at', 'duration', 'open', 'icon'];

  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${TC_CSS}</style>
      <div class="tc" part="root" data-status="running">
        <button class="head" type="button" aria-expanded="false" aria-controls="body">
          <span class="tile" aria-hidden="true">${ICONS.wrench}</span>
          <span class="main"><span class="name"></span><span class="summary"></span></span>
          <span class="status" aria-hidden="true">
            <span class="su su-run"><span class="sp"></span><span class="time"></span></span>
            <span class="su su-ok">${ICONS.check}<span class="time"></span></span>
            <span class="su su-err">${ICONS.cross}<span>失败</span></span>
          </span>
          <span class="chev" aria-hidden="true">${ICONS.chev}</span>
        </button>
        <div class="body" id="body" inert><div class="in"><div class="pad">
          <div class="sec" data-sec="args" hidden>
            <div class="cap"><span>参数</span><button class="copy" type="button" data-copy="args" aria-label="复制参数">复制</button></div>
            <pre class="code" data-code="args"></pre>
          </div>
          <div class="sec" data-sec="result" hidden>
            <div class="cap"><span>结果</span><button class="copy" type="button" data-copy="result" aria-label="复制结果">复制</button></div>
            <pre class="code" data-code="result"></pre>
          </div>
          <div class="waiting" hidden>等待结果…</div>
          <div class="err" hidden><span class="msg"></span><button class="retry" type="button">重试</button></div>
        </div></div></div>
        <span class="sr" role="status" aria-live="polite" style="${SR_STYLE}"></span>
      </div>`;
    this._tc = r.querySelector('.tc');
    this._head = r.querySelector('.head');
    this._body = r.querySelector('.body');
    this._name = r.querySelector('.name');
    this._summary = r.querySelector('.summary');
    this._timeRun = r.querySelector('.su-run .time');
    this._timeOk = r.querySelector('.su-ok .time');
    this._secs = { args: r.querySelector('[data-sec="args"]'), result: r.querySelector('[data-sec="result"]') };
    this._codes = { args: r.querySelector('[data-code="args"]'), result: r.querySelector('[data-code="result"]') };
    this._waiting = r.querySelector('.waiting');
    this._err = r.querySelector('.err');
    this._errMsg = r.querySelector('.err .msg');
    this._retry = r.querySelector('.retry');
    this._sr = r.querySelector('.sr');
    this._start = Date.now();
    this._dur = null;
    this._timer = null;
    this._touched = false;
    this._prettyText = { args: '', result: '' };

    this._head.addEventListener('click', () => {
      this._touched = true;
      this.toggleAttribute('open');
      this.dispatchEvent(new CustomEvent('aui-change', { bubbles: true, composed: true }));
    });
    r.querySelectorAll('.copy').forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.copy;
        const text = this._prettyText[key] || '';
        const done = () => { const old = b.textContent; b.textContent = '已复制'; setTimeout(() => { b.textContent = old; }, 1400); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
        else done();
      });
    });
    this._retry.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('retry', { bubbles: true, composed: true }));
    });
  }

  status() {
    const s = this.getAttribute('status');
    return s === 'success' || s === 'error' ? s : 'running';
  }
  dur() { return this._dur ?? 0; }
  elapsed() { return this.status() === 'running' ? Math.max(0, Date.now() - this._start) : (this._dur ?? 0); }

  connectedCallback() { this._sync(true); }
  disconnectedCallback() { this._stopTimer(); }
  attributeChangedCallback(n, o, v) {
    if (o === v || !this.shadowRoot || !this.isConnected) return;
    this._sync(false, n);
  }

  _sync(first, changed) {
    this._name.textContent = this.getAttribute('name') || 'tool';
    this._summary.textContent = this.getAttribute('summary') || '';

    const st = this.status();
    const prev = this._tc.getAttribute('data-status');
    this._tc.setAttribute('data-status', st);

    const argsRaw = this.getAttribute('args');
    const resRaw = this.getAttribute('result');
    const hasArgs = argsRaw !== null && argsRaw.trim() !== '';
    const hasRes = resRaw !== null && resRaw.trim() !== '';

    this._secs.args.hidden = !hasArgs;
    if (hasArgs) { const t = pretty(argsRaw); this._prettyText.args = t; this._codes.args.innerHTML = hlJson(t); }

    const showRes = hasRes && st !== 'running';
    this._secs.result.hidden = !showRes;
    if (hasRes) { const t = pretty(resRaw); this._prettyText.result = t; this._codes.result.innerHTML = hlJson(t); }

    this._waiting.hidden = !(st === 'running' && !hasRes);

    const err = this.getAttribute('error');
    this._err.hidden = st !== 'error';
    if (st === 'error') this._errMsg.textContent = err || '调用失败';

    if (st === 'running') {
      if (first || prev !== 'running') {
        const sa = parseInt(this.getAttribute('started-at') || '', 10);
        this._start = Number.isFinite(sa) && sa > 0 ? sa : Date.now();
      }
      this._dur = null;
      this._startTimer();
    } else {
      this._stopTimer();
      const d = parseInt(this.getAttribute('duration') || '', 10);
      if (Number.isFinite(d) && d >= 0) this._dur = d;
      else if (this._dur == null) this._dur = Math.max(0, Date.now() - this._start);
      this._timeOk.textContent = fmtDur(this._dur);
    }

    if (st === 'error' && prev !== 'error' && !this._touched && !this.hasAttribute('open')) {
      this.setAttribute('open', '');
    }
    this._applyOpen();

    if (!first && changed === 'status') {
      const nm = this.getAttribute('name') || 'tool';
      this._sr.textContent = st === 'running' ? nm + ' 运行中' : st === 'success' ? nm + ' 已完成' : nm + ' 失败：' + (err || '');
      this.dispatchEvent(new CustomEvent('aui-change', { bubbles: true, composed: true }));
    }
  }

  _applyOpen() {
    const open = this.hasAttribute('open');
    this._tc.toggleAttribute('data-open', open);
    this._head.setAttribute('aria-expanded', String(open));
    this._body.inert = !open;
  }

  _startTimer() {
    if (this._timer) return;
    const tick = () => { this._timeRun.textContent = fmtDur(Math.max(0, Date.now() - this._start)); };
    tick();
    this._timer = setInterval(tick, 100);
  }
  _stopTimer() { clearInterval(this._timer); this._timer = null; }
}
customElements.define('aui-tool-call', AuiToolCall);
