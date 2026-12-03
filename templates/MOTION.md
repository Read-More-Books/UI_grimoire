# MOTION.md（动效系统）

> 由 `software-ui-design animate` 或 `document` 生成。放在项目根目录。
> 每个动画都要能回答：为什么动、多久动一次、用什么工具、参数是多少。

## 1. Motion thesis

- **Focal moment：** <唯一值得作者化的序列，来自本产品>
- **Continuity：** <哪些状态/布局/导航变化需要解释>
- **Feedback：** <哪些控件与结果需要确认>
- **Budget：** <哪些效果贵，多久跑一次>

## 2. 令牌

```css
--duration-fast: 120ms;    /* 按压、颜色 */
--duration-base: 180ms;    /* 常规状态 */
--duration-slow: 280ms;    /* 布局、覆盖层 */
--duration-focal: 600ms;   /* 作者化入场 */

--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

## 3. 元素表

| 元素 | 频率 | 目的 | 工具 | 属性 | 缓动 | 时长 | 中断 | reduced |
|---|---|---|---|---|---|---|---|---|
| Button press | 100+/天 | feedback | CSS transition | transform, background | ease | 120ms | 是 | 保留颜色 |
| Dropdown | 偶尔 | spatial | CSS transition | transform, opacity | ease-out | 180ms | 是 | 仅 opacity |
| Modal | 偶尔 | spatial | Motion spring | transform, opacity | spring | 300ms | 是 | 仅 opacity |
| Toast | 偶尔 | feedback | CSS transition | transform, opacity | ease | 220ms | 是 | 仅 opacity |
| List enter | 罕见 | continuity | CSS animation | transform, opacity | ease-out | 240ms + 60ms stagger | 否 | 仅 opacity |
| Command palette | 100+/天 | — | 无动画 | — | — | — | — | — |

## 4. 禁止

- `transition: all`
- `scale(0)`
- UI 上的 `ease-in`
- 键盘 / 100+ 次动作的动画
- UI 动效 >300ms 无理由
- 动 `width/height/margin/padding/top/left`
- 缺少 `prefers-reduced-motion`
- 未 gated 的 `:hover`

## 5. 验证

- [ ] 正常录一遍，reduced-motion 录一遍
- [ ] 逐帧看进入与退出
- [ ] 快速连点两次不跳
- [ ] 真机手势测试
- [ ] 目标设备上不掉帧
