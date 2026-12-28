import { escHtml, ICONS, fmtDur, pretty, hlJson, SR_STYLE } from './shared.js';

const AF_CSS = `
:host { display: block; width: 100%; vertical-align: middle; font-family: var(--aui-font); color: var(--aui-ink); }
*, *::before, *::after { box-sizing: border-box; }
.card { display: flex; align-items: center; gap: 11px; padding: 12px 14px; background: var(--aui-surface); border: 1px solid var(--aui-border); border-radius: 14px; box-shadow: var(--aui-shadow); transition: border-color .15s, box-shadow .15s; }
.card:hover { border-color: var(--aui-border-2); box-shadow: var(--aui-shadow-2); }
.badge { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: 10px; background: var(--aui-tray); color: var(--aui-ink); }
.info { flex: 1; min-width: 0; display: grid; gap: 2px; }
.ttl { font-size: 14px; font-weight: 500; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mt { font-family: var(--aui-mono); font-size: 11px; color: var(--aui-faint); line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.acts { flex: none; display: flex; gap: 6px; }
button { height: 30px; padding: 0 11px; display: inline-grid; place-items: center; border: 1px solid var(--aui-border); border-radius: 8px; background: transparent; color: var(--aui-muted); font: inherit; font-size: 12px; cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
button:hover { background: var(--aui-hover); border-color: var(--aui-border-2); color: var(--aui-ink); }
button:focus-visible { outline: 2px solid var(--aui-focus); outline-offset: 2px; }
button.dl { width: 30px; padding: 0; }
`;
const AF_ICONS = {
  html: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3l-2 10"/></svg>',
  table: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6.5h12M2 10h12M6.5 3v10"/></svg>',
  file: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3M6 8.5h4M6 11h4"/></svg>',
  image: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><rect x="2" y="3" width="12" height="10" rx="1.5"/><circle cx="5.5" cy="6.5" r="1"/><path d="m3 11.5 3-2.5 2.5 2 2-1.5 3.5 2.5"/></svg>',
  code: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>'
};
const AF_DL = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7M5 6.8 8 9.8l3-3M3 12.5h10"/></svg>';
class AuiArtifactCard extends HTMLElement {
  static observedAttributes = ['title', 'kind', 'meta'];
  constructor() {
    super();
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${AF_CSS}</style><div class="card"><span class="badge"></span><span class="info"><span class="ttl"></span><span class="mt"></span></span><span class="acts"><button type="button" data-a="open">预览</button><button class="dl" type="button" data-a="download" aria-label="下载">${AF_DL}</button></span></div>`;
    this._badge = r.querySelector('.badge');
    this._ttl = r.querySelector('.ttl');
    this._mt = r.querySelector('.mt');
    this._acts = r.querySelector('.acts');
    this._acts.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      this.dispatchEvent(new CustomEvent(b.dataset.a, { bubbles: true, composed: true, detail: { title: this.getAttribute('title') || '', kind: this.getAttribute('kind') || 'file' } }));
    });
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback() { if (this._ttl) this._render(); }
  _render() {
    const kind = this.getAttribute('kind') || 'file';
    this._badge.innerHTML = AF_ICONS[kind] || AF_ICONS.file;
    this._ttl.textContent = this.getAttribute('title') || '未命名产物';
    const meta = this.getAttribute('meta') || '';
    this._mt.textContent = meta;
    this._mt.hidden = !meta;
  }
}
customElements.define('aui-artifact-card', AuiArtifactCard);
