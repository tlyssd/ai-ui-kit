# AUI Kit · AI 对话交互组件

18 个 AI 对话场景专用的 Web Components 组件，**零依赖、无构建**，有完整演示页与 API 文档。面向的不是普通表单，而是一次 AI 任务从**输入 → 过程 → 结果 → 治理**里那些通用组件库不提供的交互元素。

在线演示：<https://tlyssd.github.io/ai-ui-kit/output/ai-ui-kit.html>

方法论 Skill 站点已独立成站：<https://tlyssd.github.io/skills/>（源码在独立仓库 `tlyssd/skills`）。

## 两种引入方式

| 方式 | 适合 | 怎么用 |
|---|---|---|
| **单文件演示页** `output/ai-ui-kit.html` | 直接预览、评审、演示 | 打开即看，17 个章节、18 行 API 表 |
| **模块化 npm 包** `kit/` | 工程里按需引入 | `import 'aui-kit'` 或 `import 'aui-kit/src/aui-select.js'` |

## 特性

- **18 个自定义元素**，全部原生 `customElements` + Shadow DOM，不依赖任何框架/库/构建工具
- **模块化可选**：`kit/src/` 下每个组件一个独立 ES module，`shared.js` 收公共工具，`tokens.css` 收设计 token，可按需引入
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

> 单文件演示页可直接打开预览；工程里如需按需引入，使用 `kit/` 下的模块化版本（见上表）。

## 模块化引入（kit/）

```bash
# 在工程里（本地或发布到 npm 后）
import 'aui-kit';                        # 注册全部 18 个组件
import 'aui-kit/src/aui-select.js';      # 或按需注册单个组件
```

```html
<!-- 设计 token 需自行引入 -->
<link rel="stylesheet" href="node_modules/aui-kit/src/tokens.css">
<aui-select options='[{"label":"已上线","value":"live"}]'></aui-select>
```

`kit/` 目录本身是一个可发布的 npm 包（`package.json` 已就绪，`name: "aui-kit"`，`type: "module"`，`main: src/index.js`）。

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
├── output/
│   └── ai-ui-kit.html          # 单文件演示页：17 个章节 + 18 个组件 + API 文档
├── kit/                        # 模块化 npm 包
│   ├── package.json            # name: aui-kit, type: module, main: src/index.js
│   └── src/
│       ├── index.js            # 统一导入并注册 18 个组件
│       ├── shared.js           # 公共工具：escHtml / ICONS / pretty / hlJson 等
│       ├── tokens.css          # 设计 token（明暗两套）
│       └── aui-*.js            # 18 个组件，各自独立 ES module
└── README.md
```

## 说明

- 演示页中的对话、客户名单、来源链接（`example.com`）均为虚构示例数据，不代表真实产品或事实。
- 组件交互规则参考了公开的 AI UI 交互实践与 affectUI 公开文档，代码为独立实现；不含任何第三方源码。
- 素材来源与授权如无特别说明，代码采用 MIT License，见 [LICENSE](./LICENSE)。
