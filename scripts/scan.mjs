#!/usr/bin/env node
/**
 * software-ui-design · 确定性反模式扫描
 *
 * 零依赖。扫描 HTML / CSS / JSX / TSX / Vue / Svelte 等源码，
 * 找出可以确定判断的软件界面问题，输出 文件:行号。
 *
 * 用法：
 *   node scripts/scan.mjs <目录或文件...> [--json] [--min=P1] [--list-rules]
 *
 * 退出码：0 无发现 · 2 有发现 · 1 扫描失败
 */

import fs from 'node:fs';
import path from 'node:path';

const VERSION = '1.0.0';
const SEVERITY_ORDER = { P0: 0, P1: 1, P2: 2, P3: 3 };

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', '.nuxt', '.svelte-kit', 'dist', 'build', 'out',
  'coverage', '.turbo', '.cache', '.parcel-cache', 'vendor', '.venv', 'venv',
  '__pycache__', '.idea', '.vscode', 'target', 'bin', 'obj',
]);

const EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.sass', '.less',
  '.jsx', '.tsx', '.js', '.ts', '.vue', '.svelte', '.astro',
]);

const RULES = {
  'focus-removed': {
    severity: 'P1',
    desc: '移除了焦点轮廓但没有 :focus-visible 替代',
    fix: '加 :focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }',
  },
  'div-button': {
    severity: 'P1',
    desc: 'div/span/li 上绑点击事件，没有 role 或 tabindex',
    fix: '改用 <button>；无法改时补 role="button" tabindex="0" 并处理 Enter/Space',
  },
  'icon-button-no-name': {
    severity: 'P1',
    desc: '纯图标按钮没有可访问名称',
    fix: '加 aria-label="动作名称"，或补可见文字/tooltip',
  },
  'img-no-alt': {
    severity: 'P1',
    desc: '<img> 缺少 alt',
    fix: '内容图写描述；装饰图写 alt=""',
  },
  'positive-tabindex': {
    severity: 'P1',
    desc: '使用了正数 tabindex，打乱键盘顺序',
    fix: '删除正数 tabindex，用 DOM 顺序控制焦点',
  },
  'native-dialog': {
    severity: 'P2',
    desc: '使用了原生 alert/confirm/prompt',
    fix: '换成应用内 dialog、表单校验或 toast；危险操作用确认弹窗',
  },
  'full-reload': {
    severity: 'P2',
    desc: '操作后整页刷新',
    fix: '改为局部状态更新；保留滚动位置与筛选条件',
  },
  'body-overflow-hidden': {
    severity: 'P2',
    desc: '全局禁用页面滚动',
    fix: '只在弹窗/抽屉打开时锁定滚动，关闭后恢复；不要常驻 overflow: hidden',
  },
  'user-select-none-global': {
    severity: 'P2',
    desc: '全局禁止文本选中',
    fix: '只对拖拽手柄、画布等局部禁用；正文与错误信息必须可复制',
  },
  'placeholder-only': {
    severity: 'P2',
    desc: '输入框只有 placeholder，没有 label',
    fix: '加常驻 label 并关联 for/id；placeholder 只作为格式示例',
  },
  'fake-data': {
    severity: 'P2',
    desc: '使用了假头像/占位图服务',
    fix: '换成真实空状态，或明确标注“示例数据”',
  },
  'purple-gradient': {
    severity: 'P2',
    desc: '紫蓝渐变（典型 AI 模板视觉）',
    fix: '改中性底 + 一个强调色；渐变只用于确有语义的场景',
  },
  'gradient-text': {
    severity: 'P2',
    desc: '渐变文字',
    fix: '改单色文字，用字号/字重建立层级',
  },
  'tiny-text': {
    severity: 'P2',
    desc: '字号小于 12px',
    fix: '正文 ≥12–14px；辅助信息 ≥12px',
  },
  'emoji-icon': {
    severity: 'P2',
    desc: '在按钮/导航中用 emoji 当图标',
    fix: '换 SVG 图标集，统一尺寸与线宽',
  },
  'no-viewport-meta': {
    severity: 'P2',
    desc: 'HTML 缺少 viewport meta',
    fix: '加 <meta name="viewport" content="width=device-width, initial-scale=1">',
  },
  'transition-all': {
    severity: 'P3',
    desc: 'transition: all',
    fix: '只过渡具体属性，如 background-color、border-color、transform、opacity',
  },
  'hardcoded-hex': {
    severity: 'P3',
    desc: '非 token 行出现硬编码十六进制颜色',
    fix: '收敛到语义 token；深色模式与品牌切换才能生效',
  },
  'zindex-high': {
    severity: 'P3',
    desc: 'z-index 数值过大',
    fix: '定义层级 token（0/10/20/30/40），避免 9999 战争',
  },
  'arbitrary-spacing': {
    severity: 'P3',
    desc: '任意间距值（如 p-[13px]）',
    fix: '使用 4pt 间距阶梯',
  },
  'important-overuse': {
    severity: 'P3',
    desc: '!important 使用超过 5 次',
    fix: '降低选择器权重，收敛样式覆盖',
  },
  'motion-no-reduce': {
    severity: 'P3',
    desc: '有动画/过渡但没有 prefers-reduced-motion',
    fix: '加 @media (prefers-reduced-motion: reduce) 关闭位移与视差',
  },
  'lorem-todo': {
    severity: 'P3',
    desc: '上线内容里出现 Lorem / TODO / FIXME',
    fix: '换真实文案，或明确标注示例',
  },
  'scale-zero': {
    severity: 'P1',
    desc: '用 scale(0) 作为入场起点',
    fix: '改为 scale(0.9–0.97) + opacity: 0；现实里没有东西从“无”里出现',
  },
  'ease-in-ui': {
    severity: 'P3',
    desc: 'UI 动效使用 ease-in',
    fix: '进入/退出用 ease-out；移动用 ease-in-out；UI 上不要用 ease-in',
  },
  'motion-too-long': {
    severity: 'P2',
    desc: 'UI 动效时长超过 400ms',
    fix: 'UI 动效 <300ms；弹层可到 500ms，并写明理由',
  },
  'eyebrow-class': {
    severity: 'P2',
    desc: '标题上方的 eyebrow / kicker 标签',
    fix: '删掉标签，让标题自己承重；标题不需要前置说明',
  },
};

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F02F}]/u;

// ---------- CLI ----------

function parseArgs(argv) {
  const out = { targets: [], json: false, min: 'P3', listRules: false, help: false };
  for (const arg of argv) {
    if (arg === '--json') out.json = true;
    else if (arg === '--list-rules') out.listRules = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else if (arg.startsWith('--min=')) {
      const v = arg.slice(6).toUpperCase();
      if (!(v in SEVERITY_ORDER)) fail(`未知的严重度: ${v}（可用 P0/P1/P2/P3）`);
      out.min = v;
    } else if (arg.startsWith('--')) {
      fail(`未知参数: ${arg}`);
    } else {
      out.targets.push(arg);
    }
  }
  if (!out.targets.length) out.targets.push('.');
  return out;
}

function fail(message) {
  console.error(`错误：${message}`);
  process.exit(1);
}

function usage() {
  console.log(`software-ui-design scan v${VERSION}

用法:
  node scripts/scan.mjs <目录或文件...> [--json] [--min=P1] [--list-rules]

参数:
  --json        输出机器可读 JSON
  --min=P1      只显示 P0/P1（默认 P3）
  --list-rules  列出所有规则
  -h, --help    显示帮助

退出码:
  0 无发现 · 2 有发现 · 1 扫描失败

示例:
  node scripts/scan.mjs src/
  node scripts/scan.mjs src/ --json
  node scripts/scan.mjs http://localhost:5173   # 不支持 URL，仅提示用浏览器检查
`);
}

// ---------- 文件遍历 ----------

function collect(target, files) {
  let stat;
  try {
    stat = fs.statSync(target);
  } catch {
    fail(`路径不存在: ${target}`);
  }

  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(target)) {
      if (SKIP_DIRS.has(name)) continue;
      collect(path.join(target, name), files);
    }
    return;
  }

  const ext = path.extname(target).toLowerCase();
  if (!EXTS.has(ext)) return;
  if (/\.min\.(js|css)$/i.test(target)) return;
  if (stat.size > 2 * 1024 * 1024) return;
  files.push(target);
}

// ---------- 工具 ----------

function lineAt(content, index) {
  let line = 1;
  for (let i = 0; i < index && i < content.length; i++) {
    if (content[i] === '\n') line += 1;
  }
  return line;
}

function displayPath(file) {
  const rel = path.relative(process.cwd(), file) || file;
  return rel.split(path.sep).join('/');
}

// ---------- 扫描 ----------

function scanFile(file, findings) {
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return;
  }

  const ext = path.extname(file).toLowerCase().slice(1);
  const lines = content.split(/\r?\n/);
  const seen = new Set();

  const ctx = {
    ext,
    content,
    lines,
    hasFocusVisible: /:focus-visible|focus-visible:|:focus(?!-visible)[^{]*\{[^}]*(?:box-shadow|outline\s*:\s*(?!none\b|0\b)\S)/i.test(content),
    hasLabel: /<label\b/i.test(content),
    hasReducedMotion: /prefers-reduced-motion/.test(content),
    hasViewport: /<meta[^>]+name=["']viewport["']/i.test(content),
  };

  function add(rule, line, message, fix) {
    const key = `${rule}:${line}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({
      file: displayPath(file),
      line,
      rule,
      severity: RULES[rule].severity,
      message,
      fix: fix || RULES[rule].fix,
    });
  }

  function addAt(rule, index, message, fix) {
    add(rule, lineAt(content, index), message, fix);
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const n = i + 1;

    // P1 · 焦点轮廓被移除
    if (/\boutline\s*:\s*(none|0)\b/i.test(line) || /\boutline-none\b/.test(line)) {
      if (!ctx.hasFocusVisible && !/focus-visible|focus-within/.test(line)) {
        add('focus-removed', n, '移除了焦点轮廓，且文件里没有 :focus-visible 替代。键盘用户会完全失去位置。');
      }
    }

    // P1 · 正数 tabindex
    const tabMatch = line.match(/\btabIndex\s*=\s*\{?\s*["']?([1-9]\d*)|\btabindex\s*=\s*["']?([1-9]\d*)/i);
    if (tabMatch) {
      add('positive-tabindex', n, `正数 tabindex（${tabMatch[1] || tabMatch[2]}）会打乱键盘顺序。`);
    }

    // P1 · div/span/li 当按钮
    const tagRe = /<(div|span|li)\b([^>]*)>/gi;
    let tag;
    while ((tag = tagRe.exec(line)) !== null) {
      const attrs = tag[2];
      const clickable = /\bonClick\s*=|\bonclick\s*=|@click\s*=/.test(attrs);
      if (!clickable) continue;
      if (/\brole\s*=|\btabIndex\s*=|\btabindex\s*=/.test(attrs)) continue;
      add('div-button', n, `<${tag[1].toLowerCase()}> 绑定了点击事件，但没有 role/tabindex，键盘不可达。`);
      break;
    }

    // P1 · img 缺 alt
    const imgRe = /<img\b([^>]*)>/gi;
    let img;
    while ((img = imgRe.exec(line)) !== null) {
      if (!/\balt\s*=/.test(img[1])) {
        add('img-no-alt', n, '<img> 没有 alt。读屏用户不知道图片内容。');
        break;
      }
    }

    // P2 · 原生 dialog
    if (/(jsx|tsx|js|ts|vue|svelte)$/.test(ext)) {
      const isDeclaration = /\b(function|const|let|var|class)\s+(alert|confirm|prompt)\b/.test(line);
      if (!isDeclaration && (/window\.(alert|confirm|prompt)\s*\(/.test(line) || /(?<![.\w])(alert|confirm|prompt)\s*\(/.test(line))) {
        add('native-dialog', n, '原生 alert/confirm/prompt 不可主题化、阻塞界面，也无法定制文案。');
      }
    }

    // P2 · 整页刷新
    if (/(?:window\.)?location\.reload\s*\(|window\.location\s*=\s*window\.location\b|location\.href\s*=\s*location\.href/.test(line)) {
      add('full-reload', n, '操作后整页刷新，会丢失滚动位置、筛选与未保存状态。');
    }

    // P2 · placeholder 当 label
    if (!ctx.hasLabel && /(html|jsx|tsx|vue|svelte|astro)$/.test(ext)) {
      const inputRe = /<input\b([^>]*)>/gi;
      let input;
      while ((input = inputRe.exec(line)) !== null) {
        const attrs = input[1];
        if (/\bplaceholder\s*=/.test(attrs) && !/\baria-label\s*=|\baria-labelledby\s*=/.test(attrs)) {
          add('placeholder-only', n, '输入框只有 placeholder，没有 label；输入后标签就消失了。');
          break;
        }
      }
    }

    // P2 · 假数据
    if (/(placehold\.co|via\.placeholder|pravatar\.cc|randomuser\.me|ui-avatars\.com|loremflickr|dummyimage\.com)/i.test(line)) {
      add('fake-data', n, '使用了假头像/占位图服务，容易被误认为真实数据。');
    }

    // P2 · 紫蓝渐变
    if (/(?:from|via|to)-(?:purple|violet|indigo|fuchsia)-[0-9]{2,3}|linear-gradient\([^)]*(?:purple|violet|indigo|fuchsia)/i.test(line)) {
      add('purple-gradient', n, '紫蓝渐变是典型 AI 模板视觉，且会降低文字对比度。');
    }

    // P2 · 渐变文字
    if (/bg-clip-text|background-clip\s*:\s*text|-webkit-background-clip\s*:\s*text/i.test(line)) {
      add('gradient-text', n, '渐变文字对比度不稳定，深色/打印下容易失效。');
    }

    // P2 · 过小字号
    if (/font-size\s*:\s*(?:[0-9]|1[01])(?:\.\d+)?px|text-\[(?:[0-9]|1[01])px\]/i.test(line)) {
      add('tiny-text', n, '字号小于 12px，正文与表格内容会难以阅读。');
    }

    // P2 · emoji 当图标
    if (EMOJI_RE.test(line)) {
      const inControl = /<(button|a|nav|li|summary)\b/i.test(line);
      const inIconClass = /class(?:Name)?\s*=\s*["'][^"']*(?:nav|tab|menu|icon|btn|button)[^"']*["']/i.test(line);
      if (inControl || inIconClass) {
        add('emoji-icon', n, '在按钮/导航里用 emoji 当图标：跨平台不一致、不可主题化、读屏噪音。');
      }
    }

    // P3 · transition: all
    if (/transition-all|transition\s*:\s*all\b/i.test(line)) {
      add('transition-all', n, 'transition: all 会触发意外动画并拖慢渲染。');
    }

    // P1 · scale(0) 入场
    if (/\bscale\(\s*0(?:\.0+)?\s*\)/i.test(line) || /\bscale\s*:\s*0(?:\.0+)?\b/i.test(line) || /\bscale-0\b/.test(line)) {
      add('scale-zero', n, 'scale(0) 让元素像从无到有地出现，手感错误。');
    }

    // P3 · UI 上的 ease-in
    if (/\bease-in\b/i.test(line) && !/ease-in-out/i.test(line)) {
      add('ease-in-ui', n, 'ease-in 开始慢，延迟的正是用户盯着的那一刻。');
    }

    // P2 · UI 动效过长
    const durMatch = line.match(/(?:transition|animation)(?:-duration)?\s*:[^;{}]*?(\d{3,})ms/i);
    if (durMatch && Number(durMatch[1]) > 400) {
      add('motion-too-long', n, `动效时长 ${durMatch[1]}ms 超过 UI 的 400ms 上限。`);
    }

    // P2 · eyebrow / kicker 标签
    if (/class(?:Name)?\s*=\s*["'][^"']*\b(?:eyebrow|kicker)\b/i.test(line)) {
      add('eyebrow-class', n, '标题上方的前置小标签是模板特征；删掉后标题仍然成立。');
    }

    // P3 · 硬编码颜色
    if (/(css|scss|sass|less|html|htm|jsx|tsx|vue|svelte|astro)$/.test(ext)) {
      const isTokenDefinition = /^\s*--[\w-]+\s*:/.test(line);
      if (/#[0-9a-fA-F]{3,8}\b/.test(line) && !isTokenDefinition && !/url\(/.test(line) && !/var\(/.test(line)) {
        add('hardcoded-hex', n, '硬编码十六进制颜色，绕过了设计 token；深色模式与主题切换会失效。');
      }
    }

    // P3 · z-index 过大
    const zMatch = line.match(/z-index\s*:\s*(\d+)/i) || line.match(/\bz-\[?(\d{3,})\]?/);
    if (zMatch && Number(zMatch[1]) > 100) {
      add('zindex-high', n, `z-index ${zMatch[1]} 过大，容易引发浮层层级战争。`);
    }

    // P3 · 任意间距
    if (/(?:^|[\s"':])(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|w|h|top|left|right|bottom|inset|space-[xy])-\[\d+(?:\.\d+)?px\]/.test(line)) {
      add('arbitrary-spacing', n, '任意间距值破坏 4pt 节奏；应使用间距阶梯。');
    }

    // P3 · placeholder 文案
    if (/(html|jsx|tsx|vue|svelte|astro)$/.test(ext) && /lorem ipsum|dolor sit amet|\bTODO\b|\bFIXME\b/i.test(line)) {
      add('lorem-todo', n, '上线界面里出现 Lorem / TODO / FIXME。');
    }
  }

  // 文件级：纯图标按钮
  const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  let button;
  while ((button = buttonRe.exec(content)) !== null) {
    const attrs = button[1];
    const inner = button[2];
    if (!/<svg|<img|<Icon\b/i.test(inner)) continue;
    const visible = inner
      .replace(/<[^>]*>/g, '')
      .replace(/\{[^}]*\}/g, '')
      .replace(/&nbsp;/g, '')
      .trim();
    if (visible) continue;
    if (/\b(aria-label|aria-labelledby|title)\s*=/.test(attrs)) continue;
    add('icon-button-no-name', lineAt(content, button.index), '纯图标按钮没有可访问名称，读屏只能读“按钮”。');
  }

  // 文件级：全局锁滚动 / 禁止选中
  const globalOverflow = content.match(/(?:^|[},])\s*(?:html|body)\s*\{[^}]*overflow\s*:\s*hidden/i);
  if (globalOverflow) {
    add('body-overflow-hidden', lineAt(content, globalOverflow.index), 'html/body 全局 overflow: hidden，页面无法滚动。');
  }

  const globalSelect = content.match(/(?:^|[},])\s*(?:\*|html|body)\s*\{[^}]*user-select\s*:\s*none/i);
  if (globalSelect) {
    add('user-select-none-global', lineAt(content, globalSelect.index), '全局禁止文本选中，用户无法复制数据或错误信息。');
  }

  // 文件级：viewport
  if (/(html|htm)$/.test(ext) && !ctx.hasViewport) {
    add('no-viewport-meta', 1, 'HTML 缺少 viewport meta，手机上会按桌面宽度缩放。');
  }

  // 文件级：!important 过多
  const importantCount = (content.match(/!important/g) || []).length;
  if (importantCount > 5) {
    add('important-overuse', 1, `!important 出现 ${importantCount} 次，样式层叠已失控。`);
  }

  // 文件级：动画无 reduced-motion
  if (/(css|scss|sass|less)$/.test(ext)) {
    if (/(animation|transition)\s*:/.test(content) && !ctx.hasReducedMotion) {
      add('motion-no-reduce', 1, '存在动画/过渡，但没有 prefers-reduced-motion 分支。');
    }
  }
}

// ---------- 输出 ----------

function printHuman(findings, fileCount, min) {
  const scope = min === 'P3' ? '全部级别' : `${min} 及以上`;
  console.log(`software-ui-design scan v${VERSION}`);
  console.log(`scanned: ${fileCount} files · ${scope}\n`);

  if (!findings.length) {
    console.log('没有发现可确定的问题。语义、层级、密度与文案仍需人工/模型判断。');
    return;
  }

  let currentSeverity = null;
  for (const f of findings) {
    if (f.severity !== currentSeverity) {
      currentSeverity = f.severity;
      console.log(`\n${currentSeverity}`);
    }
    console.log(`  ${f.file}:${f.line}  ${f.rule}`);
    console.log(`    ${f.message}`);
    console.log(`    改：${f.fix}`);
  }

  const summary = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const f of findings) summary[f.severity] += 1;

  console.log(`\n${findings.length} findings · P0 ${summary.P0} · P1 ${summary.P1} · P2 ${summary.P2} · P3 ${summary.P3}`);
  console.log('P0/P1 必须在发布前清零。');
}

function printJson(findings, fileCount) {
  const summary = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const f of findings) summary[f.severity] += 1;
  console.log(JSON.stringify({
    tool: 'software-ui-design-scan',
    version: VERSION,
    scanned: fileCount,
    summary,
    findings,
  }, null, 2));
}

function printRules() {
  console.log(`software-ui-design scan v${VERSION} · 规则\n`);
  for (const [id, rule] of Object.entries(RULES)) {
    console.log(`${rule.severity}  ${id}`);
    console.log(`     ${rule.desc}`);
    console.log(`     改：${rule.fix}\n`);
  }
}

// ---------- 主流程 ----------

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    usage();
    process.exit(0);
  }

  if (args.listRules) {
    printRules();
    process.exit(0);
  }

  const files = [];
  for (const target of args.targets) {
    if (/^https?:\/\//i.test(target)) {
      fail('扫描器只读本地源码，不抓取 URL。渲染页检查请在浏览器里打开，或用 Chrome DevTools 的 Lighthouse/Accessibility。');
    }
    collect(target, files);
  }

  if (!files.length) {
    fail('没有找到可扫描的文件（支持 .html/.css/.jsx/.tsx/.vue/.svelte 等）。');
  }

  const findings = [];
  for (const file of files) scanFile(file, findings);

  const minRank = SEVERITY_ORDER[args.min];
  const filtered = findings
    .filter((f) => SEVERITY_ORDER[f.severity] <= minRank)
    .sort((a, b) => {
      const s = SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity];
      if (s) return s;
      if (a.file !== b.file) return a.file < b.file ? -1 : 1;
      return a.line - b.line;
    });

  if (args.json) printJson(filtered, files.length);
  else printHuman(filtered, files.length, args.min);

  process.exit(filtered.length ? 2 : 0);
}

main();
