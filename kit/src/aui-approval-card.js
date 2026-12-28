import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const AC_CSS = `
:host { display: block; font-family: var(--aui-font); color: var(--aui-ink); -webkit-font-smoothing: antialiased; }
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; border-radius: 8px; }
.ac { display: grid; gap: 8px; }
.tray { display: grid; gap: 8px; }
.traylabel { font-family: var(--aui-mono); font-size: 11px; color: var(--aui-faint); letter-spacing: .03em; padding-left: 2px; }
.card { background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 16px; box-shadow: var(--aui-shadow); overflow: hidden; }
.chead { display: flex; align-items: flex-start; gap: 11px; padding: 16px 16px 12px; }
.tile { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: var(--aui-surface-2); border: 1px solid var(--aui-border); color: var(--aui-muted); }
.tmeta { flex: 1; min-width: 0; }
.title { font-size: 14.5px; font-weight: 600; line-height: 1.35; letter-spacing: -.005em; }
.desc { font-size: 12.5px; color: var(--aui-muted); line-height: 1.45; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.risk { flex: none; font-size: 11.5px; line-height: 1; padding: 5px 8px; border-radius: 999px; border: 1px solid; white-space: nowrap; }
.risk[data-risk="low"] { color: var(--aui-muted); border-color: var(--aui-border-2); background: var(--aui-surface-2); }
.risk[data-risk="medium"] { color: var(--aui-warn); border-color: color-mix(in srgb, var(--aui-warn) 28%, transparent); background: color-mix(in srgb, var(--aui-warn) 9%, transparent); }
.risk[data-risk="high"] { color: var(--aui-bad); border-color: color-mix(in srgb, var(--aui-bad) 28%, transparent); background: color-mix(in srgb, var(--aui-bad) 8%, transparent); }
.details { margin: 0 16px; border-top: 1px solid var(--aui-border); }
.drow { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--aui-border); font-size: 12.5px; }
.drow:last-child { border-bottom: 0; }
.dl { flex: none; width: 84px; color: var(--aui-muted); }
.dv { flex: 1; min-width: 0; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--aui-ink); }
.foot { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 16px; border-top: 1px solid var(--aui-border); background: var(--aui-surface-2); }
.always { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--aui-muted); cursor: pointer; user-select: none; }
.always input { appearance: none; -webkit-appearance: none; width: 14px; height: 14px; border: 1px solid var(--aui-border-2); border-radius: 4px; background: var(--aui-surface); display: grid; place-items: center; margin: 0; cursor: pointer; }
.always input:checked { background: var(--aui-ink); border-color: var(--aui-ink); }
.always input:checked::after { content: ""; width: 8px; height: 4px; border-left: 2px solid var(--aui-surface); border-bottom: 2px solid var(--aui-surface); transform: rotate(-45deg) translateY(-1px); }
.acts { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.count { font-size: 11.5px; color: var(--aui-faint); font-variant-numeric: tabular-nums; margin-right: 2px; white-space: nowrap; }
.count.warn { color: var(--aui-warn); }
.count:empty { display: none; }
.btn { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 14px; border-radius: 10px; font-size: 12.5px; font-weight: 500; border: 1px solid transparent; white-space: nowrap; }
.btn kbd { font-family: var(--aui-mono); font-size: 10.5px; font-weight: 400; color: var(--aui-faint); }
.btn.deny { color: var(--aui-ink); border-color: var(--aui-border-2); background: var(--aui-surface); }
.btn.deny:hover { background: var(--aui-hover); }
.btn.ok { color: var(--aui-surface); background: var(--aui-ink); }
.btn.ok:hover { opacity: .9; }
.btn.ok kbd { color: color-mix(in srgb, var(--aui-surface) 55%, transparent); }
.ac[data-status="pending"] .done { display: none; }
.ac:not([data-status="pending"]) .tray { display: none; }
.done { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border: 1px solid var(--aui-border); border-radius: 14px; background: var(--aui-surface); font-size: 13px; outline: none; }
.ac[data-status="approved"] .done, .ac[data-status="denied"] .done { animation: doneIn .3s var(--aui-ease); }
.done:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
.done-ic { flex: none; display: grid; place-items: center; width: 22px; height: 22px; border-radius: 7px; background: var(--aui-surface-2); border: 1px solid var(--aui-border); color: var(--aui-muted); }
.ac[data-status="approved"] .done-ic { color: var(--aui-ink); }
.ac[data-status="denied"] .done-ic { color: var(--aui-bad); }
.done-ic svg { display: block; }
.done-ic path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw .32s var(--aui-ease) .08s forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
.done-txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.done-time { flex: none; font-size: 11.5px; color: var(--aui-faint); font-variant-numeric: tabular-nums; }
@keyframes doneIn { from { opacity: 0; filter: blur(4px); transform: translateY(2px); } to { opacity: 1; filter: none; transform: none; } }
@media (max-width: 400px) {
  .acts { width: 100%; margin-left: 0; }
  .btn kbd { display: none; }
  .count { margin-right: auto; }
}
@media (prefers-reduced-motion: reduce) {
  .ac[data-status="approved"] .done, .ac[data-status="denied"] .done { animation: none; }
  .done-ic path { animation: none; stroke-dashoffset: 0; }
}
`;

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || '');

class AuiApprovalCard extends HTMLElement {
  static observedAttributes = ['title', 'description', 'risk', 'details', 'expires-in', 'status', 'allow-always', 'label'];

  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${AC_CSS}</style>
      <div class="ac" part="root" data-status="pending">
        <div class="tray">
          <div class="traylabel" hidden></div>
          <div class="card">
            <div class="chead">
              <span class="tile" aria-hidden="true">${ICONS.shield}</span>
              <div class="tmeta"><div class="title"></div><div class="desc"></div></div>
              <span class="risk" hidden></span>
            </div>
            <div class="details" hidden></div>
            <div class="foot">
              <label class="always"><input type="checkbox"><span>始终允许此操作</span></label>
              <div class="acts">
                <span class="count" aria-hidden="true"></span>
                <button class="btn deny" type="button">拒绝 <kbd aria-hidden="true">Esc</kbd></button>
                <button class="btn ok" type="button">批准 <kbd aria-hidden="true"></kbd></button>
              </div>
            </div>
          </div>
        </div>
        <div class="done" tabindex="-1"><span class="done-ic" aria-hidden="true"></span><span class="done-txt"></span><span class="done-time"></span></div>
        <span class="sr" role="status" aria-live="polite" style="${SR_STYLE}"></span>
      </div>`;

    this._ac = r.querySelector('.ac');
    this._root = r;
    this._label = r.querySelector('.traylabel');
    this._title = r.querySelector('.title');
    this._desc = r.querySelector('.desc');
    this._risk = r.querySelector('.risk');
    this._details = r.querySelector('.details');
    this._alwaysWrap = r.querySelector('.always');
    this._always = r.querySelector('.always input');
    this._count = r.querySelector('.count');
    this._deny = r.querySelector('.deny');
    this._ok = r.querySelector('.ok');
    this._okKbd = r.querySelector('.ok kbd');
    this._done = r.querySelector('.done');
    this._doneIc = r.querySelector('.done-ic');
    this._doneTxt = r.querySelector('.done-txt');
    this._doneTime = r.querySelector('.done-time');
    this._sr = r.querySelector('.sr');

    this._busy = false;
    this._hover = false;
    this._focus = false;
    this._remain = 0;
    this._cdTimer = null;
    this._decidedAt = null;
    this._reason = 'user';
    this._okKbd.textContent = isMac ? '⌘↵' : 'Ctrl↵';

    this._ok.addEventListener('click', () => this._decide('approved', 'user'));
    this._deny.addEventListener('click', () => this._decide('denied', 'user'));

    r.addEventListener('keydown', (e) => {
      if (this._status() !== 'pending' || this._busy) return;
      if (e.key === 'Escape') { e.preventDefault(); this._decide('denied', 'user'); }
      else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); this._decide('approved', 'user'); }
    });
    this._ac.addEventListener('mouseenter', () => { this._hover = true; });
    this._ac.addEventListener('mouseleave', () => { this._hover = false; });
    r.addEventListener('focusin', () => { this._focus = true; });
    r.addEventListener('focusout', () => { this._focus = false; });
  }

  _status() {
    const s = this.getAttribute('status');
    return s === 'approved' || s === 'denied' ? s : 'pending';
  }

  connectedCallback() { this._syncText(); this._syncStatus(); }
  disconnectedCallback() { clearInterval(this._cdTimer); }
  attributeChangedCallback(n, o, v) {
    if (o === v || !this.shadowRoot || !this.isConnected) return;
    if (n === 'status') this._syncStatus();
    else this._syncText();
  }

  _syncText() {
    this._title.textContent = this.getAttribute('title') || '';
    const desc = this.getAttribute('description') || '';
    this._desc.textContent = desc;
    this._desc.hidden = !desc;

    const lbl = this.getAttribute('label') || '';
    this._label.textContent = lbl;
    this._label.hidden = !lbl;

    const risk = this.getAttribute('risk') || '';
    const map = { low: '低风险', medium: '中风险', high: '高风险' };
    if (map[risk]) {
      this._risk.hidden = false;
      this._risk.dataset.risk = risk;
      this._risk.textContent = map[risk];
    } else {
      this._risk.hidden = true;
      this._risk.removeAttribute('data-risk');
    }

    let details = [];
    try { const raw = this.getAttribute('details'); if (raw) details = JSON.parse(raw); } catch (e) { details = []; }
    if (Array.isArray(details) && details.length) {
      this._details.hidden = false;
      this._details.innerHTML = details.map((d) =>
        `<div class="drow"><span class="dl">${escHtml(d && d.label != null ? d.label : '')}</span><span class="dv">${escHtml(d && d.value != null ? d.value : '')}</span></div>`
      ).join('');
    } else {
      this._details.hidden = true;
      this._details.innerHTML = '';
    }

    this._alwaysWrap.hidden = this.getAttribute('allow-always') === 'false';

    if (this._status() !== 'pending') this._renderDone();
  }

  _syncStatus() {
    const st = this._status();
    this._ac.setAttribute('data-status', st);
    clearInterval(this._cdTimer);
    if (st === 'pending') {
      this._busy = false;
      this._remain = 0;
      this._sr.textContent = '';
      this._restartCountdown();
    } else {
      this._renderDone();
      this._sr.textContent = st === 'approved' ? '已批准' : '已拒绝';
    }
  }

  _renderDone() {
    const st = this._status();
    const approved = st === 'approved';
    this._doneIc.innerHTML = approved ? ICONS.checkDraw : ICONS.cross;
    const title = this.getAttribute('title') || '';
    let verb;
    if (approved) verb = '已批准';
    else verb = this._reason === 'timeout' ? '已超时（未处理）' : '已拒绝';
    this._doneTxt.textContent = verb + '：' + title;
    const d = this._decidedAt || new Date();
    this._doneTime.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  _restartCountdown() {
    clearInterval(this._cdTimer);
    const sec = parseInt(this.getAttribute('expires-in') || '', 10);
    if (!Number.isFinite(sec) || sec <= 0) { this._count.textContent = ''; return; }
    this._remain = sec;
    this._renderCount();
    this._cdTimer = setInterval(() => {
      if (this._status() !== 'pending') { clearInterval(this._cdTimer); return; }
      if (this._hover || this._focus) return;
      this._remain--;
      if (this._remain <= 0) { this._remain = 0; this._renderCount(); this._decide('denied', 'timeout'); return; }
      this._renderCount();
    }, 1000);
  }

  _renderCount() {
    const r = Math.max(0, this._remain);
    const mm = Math.floor(r / 60);
    const ss = String(r % 60).padStart(2, '0');
    this._count.textContent = mm + ':' + ss + ' 后过期';
    this._count.classList.toggle('warn', r <= 10);
  }

  _decide(status, reason) {
    if (this._busy || this._status() !== 'pending') return;
    const approved = status === 'approved';
    const detail = approved ? { always: this._always.checked } : { reason };
    const hadFocus = this._root.activeElement !== null;
    const ev = new CustomEvent(approved ? 'approve' : 'deny', { detail, bubbles: true, composed: true, cancelable: true });
    this.dispatchEvent(ev);
    if (ev.defaultPrevented) return;

    this._busy = true;
    this._reason = reason || 'user';
    this._decidedAt = new Date();
    clearInterval(this._cdTimer);
    this.setAttribute('status', approved ? 'approved' : 'denied');
    if (hadFocus) this._done.focus({ preventScroll: true });
  }
}
customElements.define('aui-approval-card', AuiApprovalCard);
