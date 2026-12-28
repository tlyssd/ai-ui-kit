
/* ============================================================
   共享小工具
   ============================================================ */
export const escHtml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

export const ICONS = {
  wrench: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9.9 2.2a3.2 3.2 0 0 0-4 4L2.3 9.8a1.2 1.2 0 0 0 0 1.7l2.2 2.2a1.2 1.2 0 0 0 1.7 0l3.6-3.6a3.2 3.2 0 0 0 4-4l-2 2-1.7-.5-.5-1.7 2-2Z"/></svg>',
  check: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 8.5 6.6 11.6 12.6 4.8"/></svg>',
  checkDraw: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M3.4 8.5 6.6 11.6 12.6 4.8"/></svg>',
  cross: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8"/></svg>',
  shield: '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 1.8 13 3.6v4.1c0 3-2 5.4-5 6.5-3-1.1-5-3.5-5-6.5V3.6L8 1.8Z"/></svg>',
  chev: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6.2 8 9.8l3.5-3.6"/></svg>'
};

export const fmtDur = (ms) => {
  const s = Math.max(0, ms) / 1000;
  if (s < 60) return s < 10 ? s.toFixed(1) + 's' : Math.round(s) + 's';
  const m = Math.floor(s / 60);
  return m + 'm ' + String(Math.round(s % 60)).padStart(2, '0') + 's';
};

export const pretty = (raw) => {
  if (raw == null) return '';
  const s = String(raw).trim();
  if (!s) return '';
  try { return JSON.stringify(JSON.parse(s), null, 2); } catch (e) { return s; }
};

/* 最小 JSON 高亮：key 灰、字符串黑、数字/布尔灰 */
export const hlJson = (text) => {
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  let out = '', last = 0, m;
  while ((m = re.exec(text))) {
    out += escHtml(text.slice(last, m.index));
    if (m[1]) out += m[2] ? '<span class="k">' + escHtml(m[1]) + '</span>' + escHtml(m[2]) : '<span class="s">' + escHtml(m[1]) + '</span>';
    else if (m[3]) out += '<span class="b">' + m[0] + '</span>';
    else out += '<span class="n">' + m[0] + '</span>';
    last = re.lastIndex;
  }
  out += escHtml(text.slice(last));
  return out;
};

export const SR_STYLE = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;margin:-1px;padding:0';

/* ============================================================
   <aui-thinking-loader>
   ============================================================ */