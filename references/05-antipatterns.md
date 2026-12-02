# 05 · 反模式：软件界面里的“AI 味”与廉价感

这不是审美偏好清单。每一条都会**伤害任务完成**：让用户找不到、看不快、点不中、信不过。

用法：先跑 `node scripts/scan.mjs <目录>` 抓可确定的部分；再用下面的清单补语义与体验问题。机器可查的规则 ID 见 `06-review.md` 的规则表；本文件的 `APP-*` ID 用于人工评审记录。

## 一、结构问题

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-HERO | 后台首屏放巨型标题、副标题、插画、CTA | 占掉首屏 40%，用户看不到数据与任务 | 首屏放任务入口、最近活动、关键指标 |
| APP-KPI-SOUP | 4–8 张等大 KPI 卡，渐变图标，无对比基准 | 所有指标一样重，等于没有重点 | 1–3 个决策指标 + 时间范围 + 对比 |
| APP-CARD-NEST | 卡片里套卡片，卡片里再套卡片 | 边界噪音掩盖层级，页面被撑高 | 用间距、分割线、背景层级分组 |
| APP-CENTER | 所有内容居中、窄栏、大留白 | 数据工具浪费横向空间，扫读变慢 | 左对齐；表格/看板全宽 |
| APP-SIDEBAR-3 | 3 个页面也上 240px 侧栏 | 内容区被压窄，信息密度下降 | 顶部导航或标签页 |
| APP-TAB-NEST | 标签页里再套标签页 | 用户不知道自己在第几层 | 扁平化；用分段控件或侧栏二级 |
| APP-MODAL-FLOW | 用弹窗承载长表单/多步流程 | 无法对照背景，移动端体验差 | 用页面或抽屉 |
| APP-EMPTY-NO-ACTION | 空状态只有“暂无数据” | 用户不知道下一步 | 现状 + 原因 + 主操作 |
| APP-SAVE-HIDDEN | 设置页保存按钮在页面最底部 | 用户改完不知道要保存 | sticky 保存栏 + 未保存提示 |
| APP-FILTER-LOST | 刷新/返回后筛选、排序、分页全丢 | 重复劳动，长列表无法工作 | 状态进 URL |
| APP-BULK-NO-REPORT | 批量操作只报“完成” | 用户不知道哪些失败 | 成功/失败数量 + 失败项 + 重试 |
| APP-PERMISSION-LATE | 无权限的入口照常显示，点了才报错 | 浪费一次点击与信任 | 隐藏或禁用并说明原因 |

## 二、视觉问题

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-PURPLE-GRAD | 紫蓝渐变铺满按钮/卡片/背景 | 像 2023 年的 AI 模板，且降低对比度 | 中性底 + 一个强调色 |
| APP-GLASS | 玻璃拟态、半透明模糊面板 | 文字对比度不稳，性能差 | 实色表面 + 边框 |
| APP-EMOJI-ICON | 🚀📊✨ 当导航/功能图标 | 跨平台不一致、不可主题化、读屏噪音 | 统一 SVG 图标集 |
| APP-ICON-TILE | 每个标题上方一个圆角方形渐变图标 | 装饰不提供信息，制造模板感 | 删除；用排版建立层级 |
| APP-PILL-ALL | 所有按钮/标签/筛选器都是胶囊 | 形状失去语义，界面变吵 | 圆角表达层级：4–8px 为主 |
| APP-RADIUS-ALL | 所有卡片 20–24px 圆角 | 软塌、拥挤、像移动端模板 | 卡片 6–8px，弹窗 8–12px |
| APP-SHADOW-SOUP | 每张卡都有大阴影，浮在渐变上 | 层级混乱，深色模式脏 | 内容区用边框/背景；阴影只给浮层 |
| APP-GRADIENT-TEXT | 标题用渐变文字 | 对比度不稳，打印/深色下失效 | 单色文字 + 字重/字号建立层级 |
| APP-LOW-CONTRAST | 浅灰字压白底、白字压浅彩底 | 读不清，不达 AA | 实测 ≥4.5:1；彩色底用深色同系文字 |
| APP-CAPS-LABEL | 全大写小字标签 + 超宽字距 | 中文无效，英文难读 | 句子大小写，12–13px / 500 |
| APP-BIG-HEADING | 软件界面用 48–72px 标题 | 挤占工作区，像营销页 | 页面标题 20–24px |
| APP-DECOR-CHART | 装饰性折线/面积图，无轴无单位 | 不传递信息，误导用户 | 每张图回答一个问题，带轴/单位/范围 |
| APP-TINY-TEXT | 9–11px 正文/表格文字 | 不可读，缩放后更糟 | 正文 ≥12–14px；辅助 ≥12px |

## 三、数据展示

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-KPI-FAKE | 假数据、假头像、假增长，未标注 | 用户当真数据做决策 | 用真实空状态或明确标注“示例” |
| APP-CHART-NO-AXIS | 图表没有坐标轴、单位、时间范围 | 无法解读 | 补轴、单位、图例、时间范围 |
| APP-TABLE-ALIGN | 所有列居中对齐，数字左对齐 | 无法纵向比较数值 | 文本左、数字右、日期统一 |
| APP-TABLE-STICKY | 长表没有 sticky 表头/首列 | 滚到后面忘了列名 | sticky header + 首列 |
| APP-TRUNC-NO-TIP | 关键文本截断且无 tooltip/展开 | 信息永久丢失 | tooltip 或可展开；关键列不截 |
| APP-NUM-PROP | 数字不用等宽，实时刷新时跳动 | 视觉噪音，难比较 | `font-variant-numeric: tabular-nums` |
| APP-DATE-AMBIG | `03/04/05` 这类日期 | 跨地区歧义 | ISO 或明确格式 + 时区 |
| APP-UNIT-MISSING | “12.4” 没有单位/币种 | 无法理解 | 值 + 单位 + 范围 |

## 四、交互问题

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-HOVER-ONLY | 行操作只在 hover 出现 | 键盘/触屏用户找不到 | focus 也出现；触屏常驻菜单 |
| APP-NO-FOCUS | `outline: none` 且无替代 | 键盘用户完全迷路 | `:focus-visible` 2px 焦点环 |
| APP-DIV-BUTTON | `<div onClick>` 当按钮 | 键盘不可达、无角色、无按下态 | 用 `<button>` |
| APP-ICON-BTN-NO-LABEL | 图标按钮没有可访问名称 | 读屏只读“按钮” | `aria-label` / 可见文字 |
| APP-DESTRUCT-NO-CONFIRM | 删除/覆盖无确认无撤销 | 数据丢失 | undo 或确认 + 影响说明 |
| APP-NATIVE-DIALOG | `alert/confirm/prompt` | 不可主题化、阻塞、不可访问 | 应用内 dialog / 表单校验 |
| APP-TOAST-ERROR | 需要处理的错误只用 toast | 2 秒消失，用户没看清 | 字段旁/页面内错误态 |
| APP-DISABLED-NO-REASON | 按钮禁用但不说明原因 | 用户不知道为什么不能点 | 说明缺什么 + 如何解锁 |
| APP-NO-LOADING | 点击后无反馈，重复点击 | 用户以为没生效，产生重复提交 | loading 态 + 防重复 |
| APP-CLS | 加载后布局跳动 | 误点、阅读中断 | skeleton 同尺寸 + 预留空间 |
| APP-OPTIMISTIC-NO-ROLLBACK | 乐观更新失败不回滚 | 界面显示假成功 | 失败回滚 + 错误提示 |
| APP-MODAL-FOCUS | 弹窗无焦点陷阱/不还原焦点 | 键盘用户跑到背景 | 焦点管理四件套 |
| APP-ESC | Esc 不能关闭弹窗/菜单 | 键盘操作断裂 | Esc 关闭（未保存时确认） |
| APP-POSITIVE-TABINDEX | `tabindex="1"` 等正数 | Tab 顺序错乱 | 用 DOM 顺序 |
| APP-FULL-RELOAD | 操作后 `location.reload()` | 丢失滚动/状态，闪屏 | 局部状态更新 |
| APP-SCROLL-HIJACK | `body { overflow: hidden }` | 页面不能滚，内容被裁 | 只在弹窗打开时锁滚动并恢复 |
| APP-USER-SELECT | 全局 `user-select: none` | 用户不能复制错误/数据 | 只对拖拽手柄等局部禁用 |
| APP-ZINDEX-WAR | z-index 9999、10000 | 浮层互相覆盖，难以维护 | 定义层级 token（0/10/20/30/40） |

## 五、表单与文案

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-PLACEHOLDER-LABEL | 只有 placeholder 没有 label | 输入后标签消失，无法回看 | label 常驻上方 |
| APP-FORM-DOUBLE-COL | 一行三个输入框，标签换行 | 阅读顺序乱，窄屏崩 | 单列；相关短字段才并排 |
| APP-VAGUE-BUTTON | “确定”“提交”“继续” | 不知道会发生什么 | 动词 + 对象：删除项目 |
| APP-WELCOME | “Welcome back, Alex 👋” 占首屏 | 无信息量，像营销页 | 换成任务/最近活动 |
| APP-LOREM | Lorem ipsum、TODO、占位文案上线 | 显得未完成、不可信 | 真实文案或明确标注示例 |
| APP-FAKE-DATA | 假头像服务、假公司名、假评价 | 用户误以为是真实数据 | 真空状态或标注“示例” |
| APP-SLOP-COPY | “赋能”“无缝”“AI 驱动”“释放潜能” | 空话，降低信任 | 具体动词 + 结果 |
| APP-ERROR-BLAME | “你输入错了”“非法操作” | 指责用户 | 中性描述 + 怎么改 |
| APP-ALL-CAPS | 全大写长文案 | 难读，中文无效 | 句子大小写 |
| APP-EMOJI-COPY | 文案里堆 ✨🚀💡 | 不专业，读屏噪音 | 删除；用排版强调 |

## 六、工程与一致性

| ID | 症状 | 为什么伤害体验 | 改法 |
|---|---|---|---|
| APP-HARDCODED-HEX | 组件里散落 `#7c3aed` | 深色模式/品牌切换失效 | 语义 token |
| APP-ARBITRARY-SPACING | `p-[13px]`、`mt-[7px]` | 节奏不一致，维护困难 | 4pt 阶梯 |
| APP-TRANSITION-ALL | `transition: all` | 意外动画、性能差 | 只过渡具体属性 |
| APP-MOTION-NO-REDUCE | 动画不尊重 reduced-motion | 前庭敏感用户不适 | 媒体查询关闭位移 |
| APP-IMPORTANT | 大量 `!important` | 样式失控，主题覆盖困难 | 降低选择器权重 |
| APP-FIXED-WIDTH | 写死 1200px 宽 | 窄屏横向滚动 | 最大宽 + 流式 |
| APP-NO-VIEWPORT | HTML 没有 viewport meta | 手机上按 980px 渲染 | `width=device-width, initial-scale=1` |
| APP-IMG-NO-ALT | 图片没有 alt | 读屏跳过/噪音 | 内容图写描述，装饰图 `alt=""` |
| APP-TOO-MANY-FONTS | 3+ 字体家族、5+ 字重 | 加载慢、视觉杂 | 1–2 家族，3–4 字重 |

---

## 重点对照：五个最常见的“AI 味”改法

### 1. 后台首屏

```text
差：
  Welcome back, Alex 👋
  Here's what's happening with your projects today.
  [大插画]
  [4 张渐变 KPI 卡]

好：
  项目概览                        [+ 新建项目]
  3 个需要处理 · 12 个进行中 · 上周完成 28 个
  [待处理列表：3 项]              [最近活动：5 条]
```

### 2. KPI 卡

```text
差：
  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
  │ 🚀 活跃用户 │ │ 💰 收入     │ │ 📈 增长     │ │ ⭐ 满意度   │
  │ 12,480     │ │ $84.2k     │ │ +12%       │ │ 4.8        │
  └────────────┘ └────────────┘ └────────────┘ └────────────┘

好：
  收入  $84,218   较上月 +12.4%   过去 30 天
  订单  1,248     较上月 +8.1%    过去 30 天
  转化率 3.8%     较上月 -0.2pp   过去 30 天
  （只保留能驱动决策的 1–3 个；点击下钻明细）
```

### 3. 卡片套卡片

```text
差：
  <div class="card">
    <div class="card">
      <div class="card">...</div>
    </div>
  </div>

好：
  <section class="panel">
    <h2>成员</h2>
    <ul class="list">...</ul>   <!-- 用分割线分隔行 -->
  </section>
```

### 4. 表单标签

```text
差：
  <input placeholder="邮箱" />
  <input placeholder="密码" />

好：
  <label for="email">邮箱</label>
  <input id="email" type="email" autocomplete="email" />
  <p id="email-help">用于登录和接收通知。</p>
```

### 5. 图标按钮

```text
差：
  <button><svg>...</svg></button>

好：
  <button aria-label="删除项目">
    <svg aria-hidden="true">...</svg>
  </button>
```

---

## 使用顺序

1. 跑扫描：`node scripts/scan.mjs src/`
2. 先修 P0/P1：键盘不可达、无名称、无确认、低对比、整页不可滚。
3. 再修 P2：密度、状态、文案、表格、空状态。
4. 最后 P3：圆角、阴影、动效、token 收敛。
5. 不要一边修 bug 一边重做视觉；先让工具能用，再让它好看。
