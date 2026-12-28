# AUI Kit

18 个 AI 对话交互组件，原生 Web Components，零依赖、无构建。

## 安装 / 引入

```bash
npm install aui-kit
```

```js
import 'aui-kit';            // 注册全部 18 个组件
// 或按需
import 'aui-kit/src/aui-select.js';
```

```html
<link rel="stylesheet" href="node_modules/aui-kit/src/tokens.css">
<aui-prompt-input placeholder="输入指令，Enter 发送"></aui-prompt-input>
```

## 组件清单

| 元素 | 说明 |
|---|---|
| `aui-thinking-loader` | 思考态加载器 |
| `aui-tool-call` | 工具调用卡 |
| `aui-tool-group` | 工具调用组 |
| `aui-approval-card` | 审批卡 |
| `aui-cascader` | 级联选择 |
| `aui-select` | 下拉选择 |
| `aui-prompt-input` | 提示输入框 |
| `aui-command-palette` | 命令面板 |
| `aui-mention-chip` | 引用芯片 |
| `aui-voice-input` | 语音输入 |
| `aui-context-window` | 上下文窗口 |
| `aui-streaming-message` | 流式消息 |
| `aui-citation` | 引用角标 |
| `aui-artifact-card` | 产物卡 |
| `aui-diff-review` | 改动确认 |
| `aui-consent-scope` | 范围授权 |
| `aui-guardrail-banner` | 护栏提示 |
| `aui-quota-banner` | 额度提醒 |

## 设计 token

所有组件共用 `--aui-*` 与 `--accent`，在 `src/tokens.css` 集中定义，明暗双主题。
