# 《前端交互式教程》生成规范

> 本仓库是「前端交互式教程集」。每个子目录 `xxx-tutorial` 是一个**独立可运行的
> Vue 3 + TypeScript + Vite 交互式教程应用**。本文档固化「如何新增一个教程」的完整流程与约定，
> 供 Claude / 协作者下次直接照做。最新、最干净的脚手架参照目录：`typescript-tutorial`。
>
> 一句话流程：**拷贝脚手架 → 定制身份(名称/主题色/标题/导航) → 写 Home → 写 7 个内容页 → 装依赖 → `pnpm build` 全绿 → 冒烟测试 CodeRunner 示例 → 写 README**。

---

## 1. 仓库总览与目录约定

- 根目录 = 若干 `*-tutorial/` 教程目录的集合，**没有根级 workspace/package**，每个教程完全独立。
- 现有成员：`typescript-tutorial` `nodejs-tutorial` `promise-tutorial` `fp-tutorial`
  `prototype-event-tutorial` `browser-rendering-tutorial` `frontend-engineering-tutorial`
  `webpack-tutorial` `vite-tutorial`。
- 新教程命名：`<主题>-tutorial`（如 `react-tutorial`、`css-tutorial`、`http-tutorial`）。
- 每个教程目录结构：

```
xxx-tutorial/
├─ package.json / vite.config.ts / tsconfig.json / tsconfig.app.json / tsconfig.node.json / .gitignore
├─ index.html            # 标题需改
├─ public/favicon.svg    # 主题色图标（字母/符号）
├─ README.md             # 简介 + 运行方式（推荐有）
├─ demo*.js / *.html     # （可选）浏览器内跑不了的 Node/原生 demo，用 node 直接跑
└─ src/
   ├─ main.ts            # 与所有教程相同
   ├─ App.vue            # 与所有教程相同（NavSidebar + <router-view>）
   ├─ styles/main.css    # 全教程同一份，仅改主题色
   ├─ router/index.ts    # 本教程路由（Home + 7 内容页）
   ├─ components/CodeRunner.vue   # 与所有教程相同（浏览器内跑 JS 的沙盒）
   ├─ components/NavSidebar.vue   # 改标题/副标题/导航项
   └─ views/*.vue        # Home.vue + 7 个内容页
```

## 2. 教程形态（先与用户对齐再动手）

新增前先用 AskUserQuestion 确认两点：

1. **形态**：默认 = 纯交互式应用（推荐）：概念用文字/表格/图示讲解，原理用 CodeRunner 跑
   JS 模拟；真实配置文件以「代码块 + 可拷贝参考文件」呈现。可选 = 再内嵌「可独立 build 的真实示例工程」（更重，谨慎）。
2. **篇幅**：默认 = 完整版 `首页 + 7 个内容页`；可选精炼版 `首页 + 3~4 页`。

## 3. 脚手架步骤（可脚本化）

以 `typescript-tutorial` 为模板。需要拷贝的文件与动作（在仓库根目录执行）：

```bash
SRC=typescript-tutorial
NEW=my-topic-tutorial
mkdir -p "$NEW/src/styles" "$NEW/src/components" "$NEW/src/views" "$NEW/src/router" "$NEW/public"
cp "$SRC/package.json"        "$NEW/package.json"     # 改 name
cp "$SRC/vite.config.ts"      "$NEW/vite.config.ts"
cp "$SRC/tsconfig.json"       "$NEW/tsconfig.json"
cp "$SRC/tsconfig.app.json"   "$NEW/tsconfig.app.json"
cp "$SRC/tsconfig.node.json"  "$NEW/tsconfig.node.json"
cp "$SRC/.gitignore"          "$NEW/.gitignore"       # node_modules / dist / .vscode
cp "$SRC/index.html"          "$NEW/index.html"       # 改 <title>
cp "$SRC/src/main.ts"         "$NEW/src/main.ts"
cp "$SRC/src/App.vue"         "$NEW/src/App.vue"
cp "$SRC/src/styles/main.css" "$NEW/src/styles/main.css"   # 改主题色，见 §4
cp "$SRC/src/components/CodeRunner.vue" "$NEW/src/components/CodeRunner.vue"
```

之后**不要拷贝旧教程的 src/views、router、NavSidebar**——这三个按新主题新建。
装依赖用 pnpm：`cd "$NEW" && pnpm install`（版本沿用模板，勿擅自改；模板依赖基线见 §9）。

### tsconfig 注意
`tsconfig.app.json` 开了 `noUnusedLocals` / `noUnusedParameters` / `erasableSyntaxOnly`：
`<script setup>` 里声明但没被模板用到的 const、没用的 import，都会让 `pnpm build` 失败。

## 4. 主题定制（身份信息）

每教程需要 4 处身份定制 + 主题色。下表是本次实践值：

| 教程 | 主题色 `--color-primary` | hover | 主题色 rgb(用于 rgba 底色) | favicon 图案 |
|---|---|---|---|---|
| typescript | `#3178c6` | `#1e5a9e` | `49,120,198` | TS 蓝方角 + “TS” |
| nodejs | `#339933` | `#2b7a2b` | — | 绿六边形 + “N” |
| 前端工程化 | `#0d9488` | `#0f766e` | `13,148,136` | 青方角 + “工” |
| webpack | `#1c78c0` | `#155a96` | `28,120,192` | 蓝方角 + 立方体 W |
| vite | `#646CFF` | `#535bf2` | `100,108,255` | 渐变 “V” 折角 |
| 通用兜底（早期教程） | `#6366f1` | `#4f46e5` | — | — |

主题色要改的地方：`main.css` 里 `--color-primary`/`--color-primary-hover`，以及**模板里写死的
TypeScript 蓝 rgba**（`code` 底色、侧边栏高亮、highlight-box 底色）——用 sed 全量替换即可：

```bash
cd "$NEW"
# 把模板色换成目标色（示例：青色系）。目标 rgb 三段替换模板的 49, 120, 198
sed -i 's/#3178c6/#0d9488/g; s/#1e5a9e/#0f766e/g; s/rgba(49, 120, 198/rgba(13, 148, 136/g' src/styles/main.css
```

接着改：
- `package.json`：`name`。
- `index.html`：`<title>`（形如「主题 + 副标题」）。
- `public/favicon.svg`：主题色图形 + 2 个字符以内字母/汉字。
- `NavSidebar.vue`：`h2`（形如 `⚙ 前端工程化`）、副标题 `p`（3~4 个关键词 · 分隔）、
  `navItems`（Home 🏠 + 7 项，图标用 `①`~`⑦`）。
- `router/index.ts`：与 navItems 一一对应（`createWebHistory`，含 `scrollBehavior` 回顶）。

## 5. 页面结构与样式规范

内容页是单文件组件（SFC）。**只能使用 `src/styles/main.css` 里已定义类**，不要新增类。
可用类清单（都在模板 main.css 里，必要时先看文件确认）：

```
page-title(h1) · page-subtitle(p) · section-title(h2) · section-content(p) · highlight-box
highlight-box.warning / .error / .success · code-block(pre) · card + card-title
data-table · state-diagram + state-box.fulfilled/.pending/.rejected + state-arrow · grid-2
badge(.badge-fulfilled/.pending/.rejected) · btn(.btn-primary/.secondary/…) · code(内联)
```

页面骨架（每页根 div）：

```html
<div>
  <h1 class="page-title">核心概念</h1>
  <p class="page-subtitle">一句话副标题</p>
  <h2 class="section-title">🤔 小节（emoji 开头）</h2>
  <div class="section-content"><p>正文……</p></div>
  <pre class="code-block">{{ someStatic }}</pre>        <!-- 静态代码 -->
  <CodeRunner :initial-code="someDemo" />               <!-- 可运行示例 -->
  <table class="data-table">…</table>
  <div class="state-diagram">… state-box …</div>
  <div class="highlight-box success">…小结…</div>
</div>
```

## 6. 代码示例与 CodeRunner 规范

**两种呈现，都在 `<script setup lang="ts">` 里定义为模板字符串常量并在模板中引用：**

1. 静态 `pre.code-block`：目录树、配置文件、JSON/YAML 等，仅展示不可运行。
2. `<CodeRunner :initial-code>`：真正在浏览器里跑。需 `import CodeRunner from '../components/CodeRunner.vue'`（仅用到时 import，否则 unused 报错）。

**转义铁律**（在 Vue 的模板字符串里写示例代码时）：
- 反引号 → `\``，`${` → `\${`。
- 能避免就避免：示例代码里尽量用普通引号 + 字符串拼接，别用模板字符串语法。
- 示例含 HTML `</script>` 时写成 `<\/script>`，防止截断 SFC。

**CodeRunner 沙盒能力**（看 `src/components/CodeRunner.vue` 确认）：代码被包成 async IIFE 执行，
可用 `log(...)` `logError(...)` `logSuccess(...)` `await delay(ms)`；顶层 return 会被打印；Ctrl+Enter 运行。

**CodeRunner 红线**：内部是浏览器 `new Function`，**绝不能出现顶层 `import` / `export` / `require` /
`process` / `fs` 或真实 `import.meta.env`**（会解析失败）。讲模块/打包器/依赖时，用「源码字符串数组 +
自己实现的解析/运行时」去模拟。每个示例必须保证点「运行」能出结果。

## 7. 可运行示例的验证方法（重要）

写完页面后，用 Node 以**与 CodeRunner.vue 完全相同的包裹方式**真实执行每个 `:initial-code`，
避免交付后才发现示例报错。通用做法：

1. 解析每个 `.vue`：取 `<script setup>` 里的 `const X = `…`` 模板字面量；
   **只挑模板中被 `:initial-code="X"` 引用的**（`pre.code-block` 里的不算 demo，别跑）。
2. 把字面量原样包进新模板字面量 `new Function('return `…`')()` 还原成字符串。
3. 用 CodeRunner 同款包装执行：

```js
const wrapped = '"use strict";\nreturn (async () => {\n' + code + '\n})();'
const fn = new Function('log', 'delay', 'logError', 'logSuccess', wrapped)
await fn(logStub, delayStub, logErrorStub, logSuccessStub)
```

4. 判定：未抛异常即通过；有 `logError` 输出要人工确认是否「教学性故意报错」。
   （本次三教程实测：FE 8 个、webpack 8 个、vite 8 个示例，全部按此法跑通。）

## 8. 内容 / 篇幅 / 顺序规范

- 每教程 `Home + 7 个内容页`，即 nav 8 项：`🏠 概述` + `①…⑦`。文件、导航、路由三者命名必须一一对应。
- 每页目标 **130~220 行 .vue**（旗舰页如「手写迷你打包器」可到 ~260 行）。
- 全中文（zh-CN），面向初中级前端，口语化但有信息密度；小节标题带 emoji。
- 每页结构节奏：讲概念 → 例子/表格/图 → 可运行 sim → `highlight-box` 小结。
- **≥3 页/教程要有可运行 CodeRunner sim**；原理型页面（打包器/HMR/预构建）sim 是加分旗舰。
- 相邻教程要分工互补、互相引用（如 前端工程化讲广度，webpack/Vite 各深挖构建一环），避免大段重复。

## 9. 技术事实与版本校验（别讲成「记忆里的旧版」）

环境真实日期 2026-09，模板依赖基线见下。**讲工具引擎/配置 API 前必须核实当前真相**，方法：
1. 读本教程 `node_modules` 里已装的工具（类型定义/package.json），如 vite 的 `dist/node/index.d.ts`；
2. 拿不准再用 WebSearch。
3. 与「网上常见旧教程」不一致时，正文按**读者实际会装到的版本**写，并注明旧版差异。

已知事实锚点（务必沿用，别写反）：
- 模板依赖基线：`vue ^3.5`、`vue-router ^5`、`vite ^8`、`@vitejs/plugin-vue ^6`、
  `typescript ~6`、`vue-tsc ^3`、`@vue/tsconfig`、`@types/node`。
- **Vite 8.x**：构建引擎默认 Rust 写的 **Rolldown**（配置键 `build.rolldownOptions`；
  Vite ≤7 为 Rollup，用 `rollupOptions`，仍兼容转换）；开发转译/`import.meta.hot` 相关角色由 **Oxc** 承担
  （Vite ≤7 为 esbuild）；`optimizeDeps.esbuildOptions` 已标 deprecated（兼容层）。
- **webpack 仍主流 5.x**；`webpack-dev-server` v5 用 `webpack serve` 命令，`devServer` 仍是顶层键；
  v5 特性：`asset modules`、`output.clean`、`cache:{type:'filesystem'}`、tree-shaking、`splitChunks`。
- **ESLint** 9+ 默认 **flat config**（`eslint.config.js` + `defineConfig`）；Prettier 冲突用
  `eslint-config-prettier` / vue 的 `skip-formatting` 包。

## 10. 交付清单与质量门禁

每教程完成前必须全部通过：

- [ ] `pnpm build` **exit 0**（vue-tsc + vite build），无 unused 变量/import 报错。
- [ ] 脚手架定制一致：主题色（hex + rgba 底色）、favicon、`<title>`、NavSidebar、router 与视图一一对应。
- [ ] 所有 CodeRunner 示例按 §7 冒烟跑通（含旗舰 sim）。
- [ ] 没有新增 CSS 类；没改其它教程目录；`README.md` 存在。
- [ ] 引擎/版本类表述与 §9 一致。
- [ ] 新教程在 `git status` 里整体是 `??`（未跟踪）即可——**是否提交、怎么分 commit 需等用户指示**。

## 附：参考文件路径

- 模板脚手架 / 内容页范本：`typescript-tutorial/`（`src/views/BasicTypes.vue` 是最好的内容页结构范例）
- 可运行 Node demo + README 范式：`nodejs-tutorial/README.md`、`promise-tutorial/demo*.js`
- 旗舰可运行 sim（迷你打包器）范例：`webpack-tutorial/src/views/Principles.vue`
- Vite 引擎事实锚点：`vite-tutorial/src/views/`（Home/Build/PreBundling 页内有 Oxc/Rolldown 版本说明）
