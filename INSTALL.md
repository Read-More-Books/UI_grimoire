# 安装与触发

`software-ui-design` 是一个标准 Agent Skill：一个文件夹，入口是带 YAML frontmatter 的 `SKILL.md`，其余是可按需读取的参考、模板与一个零依赖扫描脚本。

- 不需要联网、不需要 API Key、没有遥测。
- 扫描脚本需要 Node ≥18；不装 Node 也能用技能主体。
- 兼容支持 Agent Skills 的工具：Trae、Claude Code、Cursor、Codex CLI、GitHub Copilot、Gemini CLI 等。

## 目录结构

```
software-ui-design/
├── SKILL.md                  # 技能入口：路由、铁律、命令、输出契约
├── INSTALL.md                # 本文件
├── references/
│   ├── 01-foundations.md     # 原则、密度、token、字体、色彩、布局
│   ├── 02-surfaces.md        # 导航/看板/表格/表单/设置/弹窗/命令面板/空状态
│   ├── 03-platforms.md       # 桌面客户端/Web/后台/响应式/深色/i18n
│   ├── 04-quality.md         # 状态、键盘、可访问性、错误、文案、性能
│   ├── 05-antipatterns.md    # “AI 味”清单与改法
│   └── 06-review.md          # critique/audit/scan/polish 流程与报告模板
├── scripts/
│   └── scan.mjs              # 零依赖反模式扫描器
└── templates/
    ├── PRODUCT.md            # 产品上下文模板
    ├── DESIGN.md             # 设计系统模板
    └── REVIEW.md             # 评审报告模板
```

## 安装到 Trae（推荐）

Trae 中国版全局技能目录：

```
%USERPROFILE%\.trae-cn\skills\software-ui-design
```

Trae 国际版：

```
%USERPROFILE%\.trae\skills\software-ui-design
```

PowerShell：

```powershell
$src = "d:\why\software-ui-design"
$dst = Join-Path $env:USERPROFILE ".trae-cn\skills\software-ui-design"
New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
Copy-Item $src $dst -Recurse -Force
```

macOS / Linux：

```bash
mkdir -p ~/.trae-cn/skills
cp -R software-ui-design ~/.trae-cn/skills/
```

复制后**重启 Trae**（或重载窗口）。

也可以只装到某个项目：

```
<项目>/.trae-cn/skills/software-ui-design/     # Trae 中国版
<项目>/.trae/skills/software-ui-design/        # Trae 国际版
```

项目级技能跟随仓库走，适合团队统一设计标准；全局技能所有项目可用。

## 安装到其他工具

把整个 `software-ui-design/` 文件夹复制到对应目录。不同工具可能需要在设置里开启 Agent Skills。

| 工具 | 全局目录 | 项目目录 |
|---|---|---|
| Trae 中国版 | `~/.trae-cn/skills/` | `.trae-cn/skills/` |
| Trae 国际版 | `~/.trae/skills/` | `.trae/skills/` |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Cursor | `~/.cursor/skills/` | `.cursor/skills/` |
| Codex CLI | `~/.agents/skills/` | `.agents/skills/` |
| GitHub Copilot | — | `.github/skills/` |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/skills/` |
| Qoder | `~/.qoder/skills/` | `.qoder/skills/` |
| Rovo Dev | `~/.rovodev/skills/` | `.rovodev/skills/` |

示例（Claude Code）：

```bash
mkdir -p ~/.claude/skills
cp -R software-ui-design ~/.claude/skills/
```

Codex CLI 用 `$software-ui-design` 或 `/skills` 呼出；Claude Code 用 `/skills` 查看已安装技能；Trae 直接说技能名或用自然语言触发。

## 怎么触发

### 1. 自然语言（最通用）

```
用 software-ui-design 评审这个设置页
按 software-ui-design 把这张数据表格重做
用 software-ui-design 检查深色模式和键盘可达性
用 software-ui-design 给这个表单补齐空/错/加载状态
```

技能描述里已经写入了触发词：`UI 设计`、`UX 评审`、`后台界面`、`admin`、`dashboard`、`desktop app`、`设计系统`、`design review`、`critique`、`audit`、`polish`、`界面太丑/太空/太挤`。大多数工具会自动匹配。

### 2. 显式调用技能

不同工具写法不同：

- Trae / Claude Code：`/skills` 查看，或直接点名 `software-ui-design`。
- Codex CLI：`$software-ui-design`。
- 其他工具：按该工具的 Agent Skills 语法引用。

### 3. 命令词汇

技能识别这些命令，可单独使用，也可带目标：

```
critique 设置页                 # 6 维评分 + P0–P3 问题
audit 深色模式和键盘             # 技术审计
polish 结算流程                 # 发布前收尾
density 订单列表                # 调信息密度
flow 新建项目                   # 梳理任务流与导航
states 邀请成员表单             # 补状态矩阵
tokens                          # 收敛设计 token
copy 空状态和错误文案            # 重写文案
harden 导入流程                 # 错误/边界/i18n/权限
adapt 桌面端和窄屏               # 平台与响应式适配
redesign 仪表盘                 # 重做一个面
spec 项目详情页                 # 产出实现规格
init                            # 生成 PRODUCT.md
document                        # 生成 DESIGN.md
scan src/                       # 跑确定性扫描
```

没有命令时，技能按默认流程走：**读上下文 → 测绘现状 → 选一个面 → 补状态 → 改 → 验证**。

## 扫描器

```bash
node scripts/scan.mjs src/
node scripts/scan.mjs src/ --min=P1      # 只看 P0/P1
node scripts/scan.mjs src/ --json        # 机器可读
node scripts/scan.mjs --list-rules       # 所有规则
```

退出码：`0` 无发现；`2` 有发现；`1` 扫描失败。CI 里可以直接用退出码卡 P0/P1：

```yaml
- run: node tools/software-ui-design/scripts/scan.mjs src/ --min=P1
```

扫描器只查可确定的问题（焦点、可访问名称、alt、原生弹窗、渐变、硬编码色、过小字号等）。层级、密度、文案、流程仍需模型/人判断。

## 验证安装

1. 确认文件存在：

   ```powershell
   Get-ChildItem "$env:USERPROFILE\.trae-cn\skills\software-ui-design" -Recurse -File | Measure-Object
   ```

2. 跑一次规则列表：

   ```powershell
   node "$env:USERPROFILE\.trae-cn\skills\software-ui-design\scripts\scan.mjs" --list-rules
   ```

3. 在 Trae 里新建会话，输入：

   ```
   用 software-ui-design critique 评审 src/pages/Settings.tsx
   ```

   能返回带评分与 P0–P3 的报告，就说明安装成功。

## 更新与卸载

- 更新：用新版本文件夹覆盖旧文件夹，重启工具。
- 卸载：删除 `software-ui-design/` 文件夹，重启工具。
- 团队协作：把技能放在项目内 `.trae-cn/skills/` 或 `.claude/skills/` 并提交到仓库；扫描器可作为 CI 步骤。

## 设计取舍

- **只写 `name` + `description` 两个 frontmatter 字段**，最大化跨工具兼容。
- 参考按主题拆分，SKILL.md 只做路由，避免一次加载全部内容。
- 不绑定任何框架：示例覆盖 React/Vue/Svelte/HTML，但原则适用于 Qt、WPF、Flutter、SwiftUI。
- 不复制营销页方法论；所有规则都围绕“任务完成、信息密度、状态完整、键盘可达”。
