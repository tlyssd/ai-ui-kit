# AUI Kit · AI 对话交互组件

18 个 AI 对话场景专用的 Web Components 组件，**单文件、零依赖、无构建**，有完整演示页与 API 文档。面向的不是普通表单，而是一次 AI 任务从**输入 → 过程 → 结果 → 治理**里那些通用组件库不提供的交互元素。

在线演示：<https://tlyssd.github.io/ai-ui-kit/output/ai-ui-kit.html>

Skill 目录（子页）：<https://tlyssd.github.io/ai-ui-kit/skills/> ，目前上架 3 条已上线 + 4 条筹备中的方法论 Skill。`skills/index.html` 与 `output/skill-site.html` 内容相同，改完请注意同步两份。

## 特性

- **18 个自定义元素**，全部原生 `customElements` + Shadow DOM，不依赖任何框架/库/构建工具
- **一套设计 token 换皮**：`--aui-page / --aui-surface / --aui-ink / --aui-muted / --aui-border / --accent / --aui-ok / --aui-warn / --aui-bad` 等，均带 `.dark` 深色值
- **事件统一**：交互结果通过 `CustomEvent`（`bubbles`、`composed`）向外抛出，`event.detail` 携带结构化数据
- **演示 + 规格一体**：每个组件都有可点的现场演示，页面包含 17 个章节、18 行 API 表
- **响应式**：桌面与 390px 手机宽度均无横向溢出；支持 `prefers-reduced-motion`

## 组件清单

| 阶段 | 元素 | 作用 |
|---|---|---|
| 输入 | `aui-prompt-input` | 多行自适应输入框，Enter 发送、生成中「停止」 |
| 输入 | `aui-command-palette` | `/` 命令面板，关键词过滤 + 键盘导航 |
| 输入 | `aui-mention-chip` | `@文件` / 目录 / 链接 / 数据表 引用芯片，可移除 |
| 输入 | `aui-voice-input` | 语音输入：空闲 / 录音计时 / 识别中 |
| 过程 | `aui-thinking-loader` | 思考态加载 |
| 过程 | `aui-tool-call` | 单次工具调用卡（参数、结果、状态） |
| 过程 | `aui-tool-group` | 多次工具调用折叠组 |
| 过程 | `aui-approval-card` | 工具执行前的审批卡，支持「始终允许」 |
| 过程 | `aui-context-window` | 上下文占用分段条，充足 / 预警 / 超限三档 |
| 结果 | `aui-streaming-message` | 流式消息：逐字输出、轻量 Markdown、复制、重新生成 |
| 结果 | `aui-citation` | 行内引用角标 `[1]`，悬停/点击弹出溯源卡 |
| 结果 | `aui-artifact-card` | 从回答拆出的产物卡（HTML / 表格 / 文件 / 图片） |
| 结果 | `aui-diff-review` | 改动逐块接受/拒绝、撤销、全部操作 |
| 治理 | `aui-consent-scope` | 权限范围勾选授权，带低/中/高风险标签 |
| 治理 | `aui-guardrail-banner` | 护栏提示/警告/拦截三级横幅 |
| 治理 | `aui-quota-banner` | 额度用量提醒与升级入口 |
| 表单 | `aui-cascader` | 级联选择，多列面板、键盘操作、可搜索 |
| 表单 | `aui-select` | 下拉选择，单选/多选/可搜索/标签折叠 |

## 快速开始

直接打开演示页即可：

```bash
open output/ai-ui-kit.html
```

在自己的页面里使用时，可从 `output/ai-ui-kit.html` 的 `<script>` 中取出对应组件类与组件样式独立注册（当前为单文件演示型结构，所有组件类、样式与文档在同一 HTML 内）。交互用法示例：

```html
<aui-prompt-input placeholder="给 AI 发消息…"></aui-prompt-input>

<script>
  const input = document.querySelector('aui-prompt-input');
  // 发送：Enter 或点击「发送」；streaming 属性存在时按钮变为「停止」
  input.addEventListener('submit', (e) => console.log('提交内容', e.detail.text));
  input.addEventListener('stop', () => console.log('已停止生成'));
</script>
```

> 当前版本是单文件演示型实现，方便直接预览与评审；后续如需按需引入，可拆成每个组件独立的 ES module。

## 设计 token

页面与 shadow DOM 组件共用 `:root` 上的 CSS 变量，切换主题只需在 `<html>` 上加 `.dark`：

```css
:root {
  --aui-page: #f2efe7;      /* 暖纸底色 */
  --aui-surface: #fffdf8;   /* 卡片面 */
  --aui-ink: #1b1a17;       /* 正文墨色 */
  --aui-muted: #57524a;     /* 次要文字 */
  --aui-border: #e2dccf;
  --accent: #c2410c;        /* 砖红强调 */
  --aui-ok: #3e7a52;
  --aui-warn: #a86412;
  --aui-bad: #b03a2c;
}
```

此外还有 `--aui-shadow-2`、`--aui-ring`、`--accent-soft` 等交互态 token，详见页面顶部注释。

## 目录结构

```
.
├── index.html                  # GitHub Pages 入口（跳转到演示页）
├── skills/
│   └── index.html              # Skill 子页（完整页面，线上地址 /skills/）
├── output/
│   ├── ai-ui-kit.html          # AUI Kit：演示页 + 18 个组件 + API 文档
│   └── skill-site.html         # Skill 目录（与 skills/index.html 相同）
└── README.md
```

## 说明

- 演示页中的对话、客户名单、来源链接（`example.com`）均为虚构示例数据，不代表真实产品或事实。
- 组件交互规则参考了公开的 AI UI 交互实践与 affectUI 公开文档，代码为独立实现；不含任何第三方源码。
- 素材来源与授权如无特别说明，代码采用 MIT License，见 [LICENSE](./LICENSE)。
