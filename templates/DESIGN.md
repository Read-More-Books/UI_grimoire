# DESIGN.md（设计系统）

> 由 `software-ui-design document` 生成或补全。记录“已经存在的系统”，不是理想系统。
> 新增界面必须引用这里的 token 与组件；不要引入平行的一套。

## 1. 设计令牌

### 颜色（语义角色）

| Token | 浅色 | 深色 | 用途 |
|---|---|---|---|
| `--bg` | | | 页面背景 |
| `--surface` | | | 卡片/面板 |
| `--surface-2` | | | 次级表面 |
| `--border` | | | 默认边框 |
| `--text` | | | 正文 |
| `--text-muted` | | | 辅助文字 |
| `--accent` | | | 主操作/选中 |
| `--accent-fg` | | | 强调色上的文字 |
| `--danger` | | | 危险/删除 |
| `--success` | | | 成功 |
| `--warning` | | | 警告 |
| `--focus` | | | 焦点环 |

### 字体

| 角色 | 字号 | 字重 | 行高 | 用途 |
|---|---|---|---|---|
| 页面标题 | | | | |
| 区块标题 | | | | |
| 正文 | | | | |
| 标签 | | | | |
| 辅助 | | | | |
| 数据大值 | | | | |

字体栈：`<...>`

### 间距 / 圆角 / 阴影 / 层级

- 间距阶梯：`<4 / 8 / 12 / 16 / 24 / 32 / 48>`
- 圆角：`<输入 4 / 卡片 8 / 弹窗 12>`
- 阴影：`<0 / 1 / 2 三级>`
- z-index：`<0 / 10 / 20 / 30 / 40>`

### 动效

- 时长：`<120 / 180 / 240ms>`
- 缓动：`<ease-out 进入 / ease-in 离开>`
- reduced-motion：`<关闭位移与视差>`

## 2. 组件清单

| 组件 | 变体 | 尺寸 | 状态 | 备注 |
|---|---|---|---|---|
| Button | primary / secondary / ghost / danger | 28/32/36 | default/hover/focus/active/disabled/loading | |
| Input | text / select / textarea | 32/36 | default/focus/error/disabled/readonly | |
| Table | default / compact | 32/40/48 | loading/empty/error/selected | |
| Dialog | sm/md/lg | 400/560/720 | open/loading/error | 焦点陷阱 |
| Toast | success/error/info | — | entering/visible/leaving | ≤3 条 |
| Tabs | underline/segmented | — | active/hover/focus | ≤6 个 |
| Nav item | default/collapsed | 32/36 | active/hover/focus/disabled | |
| Empty state | blank/no-result/error/permission | — | — | 必须有出口 |

## 3. 状态规范

每个交互组件必须实现：

- default / hover / focus-visible / active / disabled / loading
- 数据区域额外：empty / error / partial / permission
- 焦点环：`2px solid var(--focus)`，offset 2px
- 对比度：正文 4.5:1，UI 3:1

## 4. 图标

- 图标库：`<Lucide / Phosphor / 自研>`
- 尺寸：16 / 20 / 24
- 线宽：`<1.5 / 2>`
- 纯图标按钮必须有 `aria-label`

## 5. 布局基线

- App shell：侧栏 `<240px>` / 顶栏 `<52px>`
- 内容内边距：`<24px>`；高密度 `<16px>`
- 表单最大宽：`<640px>`
- 表格行高：`<40px>` / 紧凑 `<32px>`
- 断点：`<480 / 768 / 1024 / 1280>`

## 6. 文案规范

- 按钮：动词 + 对象（“保存更改”，不是“确定”）
- 错误：发生了什么 + 为什么 + 怎么办
- 空状态：现状 + 原因 + 主操作
- 同一概念只用一个词
- 不用“Oops”“出错了”“请稍候”这类空话

## 7. 禁止

- 新增硬编码颜色/间距（必须走 token）
- 用 emoji 当功能图标
- 卡片套卡片
- 紫蓝渐变 / 渐变文字
- `outline: none` 无替代
- 图标按钮无 `aria-label`
- 删除无确认/撤销
- 弹窗承载长表单
- 营销页元素进入后台
