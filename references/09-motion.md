# 09 · 动效：设计、实现与审查

动效只有两种：**解释东西的**，和**欠债的**。装饰性动画是债：它要维护、要性能、会过时，却不让用户更懂。

## 一、先过三道闸门

### 1. 频率
| 频率 | 决定 |
|---|---|
| 100+ 次/天（快捷键、命令面板开关、列表 hover 导航） | **不动画。** 到此为止。 |
| 几十次/天（hover、列表切换） | 只做近乎察觉不到的，或不做 |
| 偶尔（弹窗、抽屉、toast） | 标准动画 |
| 罕见 / 首次（onboarding、成功、庆祝） | 愉悦预算放在这里 |

**键盘触发的动作是不合格项，不是判断题。** Raycast 的打开/关闭没有动画，这是对的。

### 2. 目的
必须能用一个词命名：

- **Feedback** 确认界面听到了用户
- **Spatial consistency** 说明东西从哪来到哪去
- **State indication** 让状态变化可读
- **Preventing a jarring change** 桥接本来会瞬移的内容
- **Explanation** 解释怎么工作（只限营销/引导）
- **Delight** 只允许在罕见/首次层级

说不出来就不做。“在常用元素上看起来酷”是停止信号。

### 3. 功能
用户正在阅读或操作的数据，不因风格而动。鼠标跟随效果属于营销页，不属于银行 App 里的图表。

## 二、先写 motion thesis

在写代码前写四行：

- **Focal moment：** 唯一值得被作者化设计的序列（如果有）。
- **Continuity：** 哪些状态/布局/导航变化需要被解释。
- **Feedback：** 哪些控件与结果需要确认。
- **Budget：** 哪些效果可能贵，多久跑一次。

focal moment 必须来自这个产品与这个面。通用的 fade-and-rise、hover lift、parallax、scroll reveal 不是 thesis。

## 三、选工具：从最便宜的开始

| 需要 | 工具 |
|---|---|
| hover、press、颜色、用 class/attribute 控制的状态 | **CSS transition** |
| 挂载入场，无 JS 状态 | **CSS `@starting-style`** |
| 预定动作、页面忙时也要顺滑 | **CSS animation**（transform/opacity 走 compositor） |
| 程序控制 + CSS 性能，无库 | **WAAPI**（`element.animate()`） |
| 弹簧、布局动画、退出动画、手势驱动 | **Motion / Framer Motion** |

CSS 动画在负载下比 JS 稳：transform/opacity 走合成器，而 rAF 动画会在加载、脚本、绘制时掉帧。**预定动作用 CSS，动态与可中断用 JS。**

要的是组件（toast、drawer、command menu、dropdown）而不是动画时，先选库；手搓 `<div>` 下拉会丢焦点管理。

## 四、属性

- **只用 `transform` 和 `opacity`。** 它们跳过 layout 与 paint。`clip-path` 是受 sanction 的第四种；`height` 只在手风琴里容忍。
- **永不用 `scale(0)`。** 从 `scale(0.9–0.97)` + `opacity: 0` 开始。现实里没有东西从“无”里出现。
- **弹层从触发点长出来：** popover / dropdown / menu / tooltip 用 `transform-origin` 指向触发元素（Base UI：`var(--transform-origin)`）。**Modal 豁免**，它不锚定触发点，保持居中。
- `translate()` 里用百分比是相对自身尺寸：`translateY(100%)` 不管内容多高都移动自身高度，优先于硬编码像素。
- Motion 14.2+ 的 `x/y/scale` 会硬件加速；更早版本在负载下用完整 `transform` 字符串。
- **不要用父级的 CSS 变量驱动子级 transform**，会触发整棵子树的样式重算。

## 五、缓动与时长

### 缓动
| 场景 | 缓动 |
|---|---|
| 进入 / 退出 | `ease-out` |
| 屏幕上移动 / 变形 | `ease-in-out` |
| hover / 颜色变化 | `ease` |
| 匀速（marquee、progress） | `linear` |
| 默认 | `ease-out` |

**UI 永不用 `ease-in`。** 它开始慢，延迟的正是用户盯着的那一刻。200ms 的 `ease-out` 比 200ms 的 `ease-in` 感觉更快。

内置 CSS 缓动太弱，用：

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* 强 UI ease-out */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* 屏幕上移动 */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* iOS 抽屉 */
--ease-arrive: cubic-bezier(0.25, 0.8, 0.25, 1); /* 从无到有，0.8–1s */
--ease-travel: cubic-bezier(0.45, 0, 0.1, 1);    /* 长距离移动 */
```

需要别的曲线，从 easing.dev / easings.co 取，不要手搓。

### 时长
| 元素 | 时长 |
|---|---|
| 按钮按压反馈 | 100–160ms |
| tooltip、小 popover | 125–200ms |
| dropdown、select | 150–250ms |
| modal、drawer | 200–500ms |
| 营销 / 解释性 | 可以更长 |

**UI 动效 <300ms。** modal / drawer / sheet / toast 是书面例外。180ms 的 dropdown 比 400ms 感觉更响应。

### 弹簧
用于：拖拽带惯性、应该“活着”的元素、用户能中断或反向的手势、装饰性鼠标跟随。

```js
{ type: "spring", duration: 0.5, bounce: 0.2 }      // Apple 风格，好推理
{ type: "spring", mass: 1, stiffness: 100, damping: 10 } // 传统物理，更可控
```

bounce 保持 0.1–0.3；大多数 UI 不用 bounce，只留给 drag-to-dismiss 与俏皮交互。

## 六、中断、退出与不对称

- **频繁触发的元素用 transitions，不用 keyframes**（toast、toggle、一秒内能触发两次的东西）。transition 从当前值重定向；keyframes 从零重启。
- **手势用 spring**，它带着速度穿过中断。
- **从哪进就从哪出。** 底部滑入的 toast 从底部离开；对称路径让 swipe-to-dismiss 变得显然。
- **用户在做决定的阶段慢，系统响应快。** 按住确认：2s linear；松手：200ms ease-out。
- **过渡，不是变形：** 替换内容时保留容器、对齐与阅读间隔，只遮罩变化的槽位。

## 七、编排（多元素）

- **分组交错 30–80ms**，按阅读顺序；网格瓦片 80–120ms。
- **一个对象整体入场**，不要把它拆成多个部件各自动画。
- **关系要动：** 新行出现时带着下面的行一起移动；surface 改变尺寸时不拉伸文字。
- **不要所有 section 用同一个淡入。** 一页只有 1 个 focal 序列 + 1–2 个被安排的时刻。
- **退出比进入快**；reset 要有可见原因，或藏在遮挡后。
- **数据不要在视野里倒带。** 要么在镜头外/关闭面板后归位，要么把下一轮数据作为新内容带进来。

## 八、文本与数值变化

- 状态词变化（Queued → Running → Passed）用滚动/交叉淡入，不要两个手写 span 叠着淡（中途会糊成一团）。
- 多个行同时变化时，以约 60ms 级联，不要让整列同步滚动（像闪烁）。
- 只动变化的部分；用测量宽度移动后续内容。
- 按钮状态共享一个槽位：保持按钮挂载，变体在同一个 grid cell，检查最短、最长与 pending。
- 数字用 `tabular-nums`；滚动数字时最后一位先动，未变的位保持。
- 对象变形保持身份（加号变叉号：旋转同一组笔画，不要换图标）。

## 九、hover 与指针

- **hover 动画不能移动邻居，也不能移走自己的指针目标。** 让子元素承担位移：
  ```css
  .card:hover .card-surface { transform: translateY(-2px); }
  ```
  元素自己移动，会在指针靠近边缘时滑走并闪烁。
- **hover 动效必须 gated：** `@media (hover: hover) and (pointer: fine)`。触屏 tap 会触发假 hover。
- 可选预览在指针停稳后再出现：`transition-delay` 只加在 hover 态，离开不延迟。
- 链接不要 hover surface；控件才需要常驻表面。

## 十、可访问性

每个 web 动画都要有 `prefers-reduced-motion` 路径：

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation-name: fade; } /* 同样的时长，只保留 opacity */
}
@keyframes fade { from { opacity: 0; } }
```

```jsx
const reduce = useReducedMotion();
const closedX = reduce ? 0 : '-100%';
```

**reduced motion 是更少、更温和，不是归零。** 保留 opacity、颜色、状态变化；去掉位移与位置变化。

其他：
- 尊重 autoplay 与声音偏好。
- 非必要循环在离屏或隐藏时停止。
- 200% 缩放、键盘路径下动画仍可用。

## 十一、Stagehow 式演示编排（Showcase 专用）

如果动效是给“产品演示”用的，再加这些约束：

- **10–16 秒，3–5 个 beat 到一个 payoff。** 一个手势加一个响应就够；beat 只在能澄清时增加。
- **poster 是最多人看到的那一帧：** 设定为能独立讲清故事的 beat，不要卡在变化中间。缩略图、reduced-motion、截图都靠它。
- **开场就是完成态：** 第一个 beat 前，真实内容已经在屏幕上。
- **cursor 的每个移动都要能解释；** 停在空 surface 上，靠近下一次动作，不压在按钮标签上。
- **payoff 要停留约 2 秒**，让观众读到结果。
- **循环 reset 要有原因**（undo、关闭、遮挡后归位），或者不可见。
- **一个对象一次旅行，终点即最终位置；** 不要落地后再重新布局。
- **不要飞出/飞入时改外观；** 在最后三分之一过渡到静止外观。
- **文字预算 3–7 个真实字符串；** 其余是占位条。占位条放在边缘，不要放在眼睛落点。

## 十二、审查动效（motion-review）

### 十条不可妥协标准
1. 有理由的动效。
2. 频率合适；键盘/100+ 次动作不动。
3. 进入 ease-out 或强自定义曲线；UI 上 ease-in 是 block。
4. UI <300ms；弹层例外需说明。
5. 原点与物理正确；popover 从触发点缩放；不用 `scale(0)`。
6. 可中断；频繁触发用 transition/spring。
7. GPU-only；`width/height/margin/padding/top/left` 是性能问题。
8. `prefers-reduced-motion`；hover 有 pointer gating。
9. 进入/退出不对称；决定阶段慢，系统响应快。
10. 与产品性格一致；不确定时，最强的动作往往是删掉。

### 立即升级的问题
- `transition: all`
- `scale(0)` 或纯 fade 无初始 transform
- UI 上的 `ease-in`；故意动画用内置弱缓动
- 键盘快捷键 / 命令面板 / 100+ 次动作上的动画
- UI 时长 >300ms 无理由
- 触发锚定的 popover 用 `transform-origin: center`
- toast/toggle/高频元素用 keyframes
- 动 layout 属性（手风琴 height 例外）
- 在父级更新 CSS 变量驱动子级 transform
- 位移缺少 reduced-motion
- 未 gated 的 `:hover` 动效
- 按压/长按交互用对称时序
- 所有元素同时入场（应有 30–80ms stagger）

### 修复优先级
1. 删掉动画（高频 / 无目的 / 键盘触发）
2. 减少（更短、更小、更少属性）
3. 修缓动（`ease-in` → `ease-out` / 自定义）
4. 修原点（`transform-origin`；`scale(0)` → `scale(0.95)` + opacity）
5. 可中断（keyframes → transition / spring）
6. 上 GPU（layout → transform/opacity）
7. 不对称时序
8. 打磨（blur 遮罩交叉淡、stagger、`@starting-style`）
9. 可访问性与一致性

### 输出格式
先一张问题表，再给裁决：

```markdown
| Before | After | Why |
|---|---|---|
| `transition: all 300ms` | `transition: transform 200ms var(--ease-out)` | 指定属性；all 会动到非 GPU 属性 |
| `transform: scale(0)` | `transform: scale(0.95); opacity: 0` | 没有东西从无到有 |
| dropdown `ease-in` | `ease-out` + 自定义曲线 | ease-in 延迟用户最关注的时刻 |

## 裁决
1. 破坏手感的回归：...
2. 该删的简化：...
3. 性能：...
4. 中断与时序：...
5. 原点、物理、一致性：...
6. 可访问性：...

**Block**：存在破坏手感的回归 / 键盘高频动画 / UI 上 scale(0) 或 ease-in / 易修的 GPU 问题。
**Approve**：无破坏手感回归、无该删的动画、时长与缓动在界内、需要处可中断、reduced-motion 已处理。
```
