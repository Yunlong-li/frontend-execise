<template>
  <div>
    <h1 class="page-title">包管理与依赖</h1>
    <p class="page-subtitle">package.json、semver、锁文件、pnpm 与 monorepo——让「装依赖」这件事不再玄学</p>

    <!-- ===== package.json 关键字段 ===== -->
    <h2 class="section-title">📦 package.json：一个项目的「身份证 + 说明书」</h2>
    <div class="section-content">
      <p>每个包（项目也是包）都从 <code>package.json</code> 开始。下面是关键字段（一个真实但不含注释的样例）：</p>
    </div>
    <pre class="code-block">{{ pkgSample }}</pre>
    <table class="data-table">
      <thead>
        <tr><th>字段</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td><code>name / version</code></td><td>包名（可带 <code>@scope/</code> 前缀）与 semver 版本号</td></tr>
        <tr><td><code>type</code></td><td><code>"module"</code> 表示 <code>.js</code> 默认走 ESM，否则是 CommonJS</td></tr>
        <tr><td><code>main / module / exports</code></td><td>不同环境的入口：main（CJS）、module（ESM）、exports（现代条件导出）</td></tr>
        <tr><td><code>scripts</code></td><td>命令行任务的别名，如 <code>dev</code> / <code>build</code></td></tr>
        <tr><td><code>dependencies</code></td><td>运行时依赖（上线也要的）</td></tr>
        <tr><td><code>devDependencies</code></td><td>开发期依赖（eslint、vite 等，不上线）</td></tr>
        <tr><td><code>peerDependencies</code></td><td>「宿主」提供的依赖（如组件库声明需要哪个 vue 版本）</td></tr>
        <tr><td><code>optionalDependencies</code></td><td>装不上也能继续（如平台相关包）</td></tr>
        <tr><td><code>engines</code></td><td>声明兼容的 Node 版本（提示用，不强制）</td></tr>
        <tr><td><code>overrides</code></td><td>强制覆盖某个「间接依赖」的版本（修复安全漏洞常用）</td></tr>
        <tr><td><code>packageManager</code></td><td>声明用什么包管理器（corepack 会据此切换）</td></tr>
      </tbody>
    </table>

    <!-- ===== scripts ===== -->
    <h2 class="section-title">🏃 npm scripts 的隐藏规则</h2>
    <div class="section-content">
      <p>执行 <code>npm run build</code> 时，npm 会自动先跑 <code>prebuild</code>、再跑 <code>build</code>、
      最后跑 <code>postbuild</code>（同名前缀约定）。同时 npm 会把 <code>node_modules/.bin</code>
      临时加进 <code>PATH</code>，所以脚本里能直接写 <code>vue-tsc</code>、<code>vite</code> 而不写完整路径。</p>
    </div>
    <pre class="code-block">{{ scriptsSample }}</pre>

    <!-- ===== semver ===== -->
    <h2 class="section-title">🔖 语义化版本 semver：MAJOR.MINOR.PATCH</h2>
    <div class="section-content">
      <p>版本号 <code>2.4.1</code> 的三段含义：<strong>MAJOR</strong> 破坏性变更、
      <strong>MINOR</strong> 向后兼容的新功能、<strong>PATCH</strong> 向后兼容的修复。
      预发布在末尾加 <code>-alpha.1</code> / <code>-beta.2</code> / <code>-rc.1</code>。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>含义</th><th>例子（相对 1.4.2）</th></tr>
      </thead>
      <tbody>
        <tr><td><code>1.4.2</code></td><td>精确版本</td><td>只认 1.4.2</td></tr>
        <tr><td><code>^1.4.2</code></td><td>允许不改变最左非零数字</td><td>≥1.4.2 且 &lt;2.0.0</td></tr>
        <tr><td><code>~1.4.2</code></td><td>只允许 PATCH 变化</td><td>≥1.4.2 且 &lt;1.5.0</td></tr>
        <tr><td><code>1.4.x</code></td><td>通配某段</td><td>≥1.4.0 且 &lt;1.5.0</td></tr>
        <tr><td><code>&gt;=1.0.0 &lt;2.0.0</code></td><td>区间</td><td>两个条件同时满足</td></tr>
        <tr><td><code>latest</code></td><td>npm 上的 latest 标签</td><td>不推荐写进 package.json</td></tr>
      </tbody>
    </table>

    <!-- ===== semver sim ===== -->
    <h2 class="section-title">🧪 可运行 Sim：极简 semver 范围匹配器</h2>
    <div class="section-content">
      <p>自己实现一个简化版范围匹配器，验证 <code>^</code> / <code>~</code> / 区间 / 精确四种写法：</p>
    </div>
    <CodeRunner :initial-code="semverSim" />

    <!-- ===== npm / yarn / pnpm 对比 ===== -->
    <h2 class="section-title">⚖️ npm / yarn / pnpm 怎么选</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>npm</th><th>yarn（classic）</th><th>pnpm</th></tr>
      </thead>
      <tbody>
        <tr><td>磁盘占用</td><td>每个项目一份 node_modules</td><td>每项目一份</td><td><strong>全局 store + 硬链接，省磁盘</strong></td></tr>
        <tr><td>安装速度</td><td>较快</td><td>快（并行）</td><td>快（链接复用）</td></tr>
        <tr><td>依赖提升</td><td>扁平提升，有「幽灵依赖」</td><td>同左</td><td><strong>严格隔离</strong>，只暴露声明的依赖</td></tr>
        <tr><td>monorepo 支持</td><td>workspaces</td><td>workspaces</td><td><strong>一等公民</strong>（pnpm-workspace.yaml）</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>pnpm 省磁盘的秘诀是三层结构（内容寻址全局 store + 硬链接 + 符号链接）：</p>
    </div>
    <pre class="code-block">{{ pnpmLayout }}</pre>
    <div class="highlight-box">
      <strong>💡 一句话原理：</strong>所有依赖只按内容<strong>存一份</strong>在全局 store；每个项目的
      <code>node_modules/.pnpm</code> 里的文件是<strong>硬链接</strong>（不占额外空间）；
      再用<strong>符号链接</strong>把「你声明的直接依赖」摆到项目根部。于是新项目装依赖几乎零成本。
    </div>

    <!-- ===== lock / registry / npx / monorepo ===== -->
    <h2 class="section-title">🔐 锁文件、registry、npx 与 monorepo</h2>
    <div class="section-content">
      <p><strong>锁文件</strong>（<code>package-lock.json</code> / <code>yarn.lock</code> /
      <code>pnpm-lock.yaml</code>）记录了「最终解析出的精确版本 + 依赖树」，保证团队与 CI 里
      <strong>可复现构建</strong>——装出和本地一模一样的结果，必须提交进 Git。</p>
      <p><strong>registry</strong> 是包的来源仓库，可用 <code>.npmrc</code> 切镜像或私有源；
      <strong>npx</strong>（pnpm 里是 <code>pnpm dlx</code>）用来「临时执行某个命令」而不用装成项目依赖。</p>
    </div>
    <pre class="code-block">{{ registryNpx }}</pre>
    <div class="section-content">
      <p><strong>monorepo</strong>（多包仓库）把多个项目放进一个仓库，用
      <code>pnpm-workspace.yaml</code> 声明哪些目录是包，配合 pnpm 的 store 机制，公共依赖只需一份：</p>
    </div>
    <pre class="code-block">{{ workspaceSample }}</pre>

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>装依赖不是魔法——<code>package.json</code> 声明「想要什么范围」，
      锁文件锁定「实际装了什么」，pnpm 让多项目共用同一份内容。<strong>版本升级心智：</strong>升级依赖 =
      改范围 → 重新 install 生成新锁文件 → 跑测试 → 读 changelog 关注破坏性变更（MAJOR 或 0.x 的 minor）。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const pkgSample = `{
  "name": "@acme/vue-admin",
  "version": "1.4.2",
  "description": "中后台管理系统",
  "type": "module",
  "main": "./dist/index.cjs",
  "module": "./dist/index.js",
  "exports": {
    ".": {
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    }
  },
  "files": ["dist"],
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.5.0",
    "vue-router": "^4.4.0"
  },
  "devDependencies": {
    "typescript": "~5.6.0",
    "vite": "^6.0.0"
  },
  "peerDependencies": {
    "vue": "^3.4.0"
  },
  "engines": {
    "node": ">=20"
  },
  "packageManager": "pnpm@10.4.0"
}`

const scriptsSample = `// package.json 里（JSON 不允许注释，这里仅为讲解）
"scripts": {
  "prebuild": "echo 构建前自动执行",
  "build": "vue-tsc -b && vite build",
  "postbuild": "echo 构建后自动执行"
}

// 命令行：
npm run build
// 实际执行顺序：prebuild → build → postbuild

// 脚本里能直接用 .bin 里的命令：
npx vue-tsc -b      // 等价于 node_modules/.bin/vue-tsc -b`

const semverSim = `// ===== 极简 semver 范围匹配器（教学简化版）=====
function parse(v) {
  // '1.2.3-beta.1' → [1,2,3]（忽略预发布标签）
  return v.split('-')[0].split('.').map(Number)
}

function compare(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1
  }
  return 0
}

function matchRange(range, version) {
  const v = parse(version)
  // 空格分隔多个条件（如 '>=1.0.0 <2.0.0'），需全部满足
  return range.split(' ').every(function (cond) { return single(cond, v) })
}

function single(cond, v) {
  if (cond.startsWith('>=')) return compare(v, parse(cond.slice(2))) >= 0
  if (cond.startsWith('<=')) return compare(v, parse(cond.slice(2))) <= 0
  if (cond.startsWith('>')) return compare(v, parse(cond.slice(1))) > 0
  if (cond.startsWith('<')) return compare(v, parse(cond.slice(1))) < 0

  if (cond.startsWith('^')) {            // ^1.2.3 → >=1.2.3 <2.0.0
    const base = parse(cond.slice(1))
    const hi = base.slice()
    if (base[0] > 0) { hi[0] = base[0] + 1; hi[1] = 0; hi[2] = 0 }
    else if (base[1] > 0) { hi[1] = base[1] + 1; hi[2] = 0 }
    else { hi[2] = base[2] + 1 }
    return compare(v, base) >= 0 && compare(v, hi) < 0
  }
  if (cond.startsWith('~')) {            // ~1.2.3 → >=1.2.3 <1.3.0
    const base = parse(cond.slice(1))
    const hi = base.slice()
    hi[1] = base[1] + 1
    hi[2] = 0
    return compare(v, base) >= 0 && compare(v, hi) < 0
  }
  return compare(v, parse(cond)) === 0   // 精确版本
}

const cases = [
  { range: '^1.2.3', versions: ['1.2.2', '1.2.3', '1.9.9', '2.0.0'] },
  { range: '~1.2.3', versions: ['1.2.3', '1.2.9', '1.3.0'] },
  { range: '>=1.0.0 <2.0.0', versions: ['0.9.0', '1.0.0', '1.5.0', '2.0.0'] },
  { range: '1.2.3', versions: ['1.2.3', '1.2.4'] },
]

cases.forEach(function (item) {
  log('范围：' + item.range)
  item.versions.forEach(function (ver) {
    if (matchRange(item.range, ver)) logSuccess('  ' + ver + '  ✅ 满足')
    else log('  ' + ver + '  ❌ 不满足')
  })
  log('')
})`

const pnpmLayout = `# pnpm 安装后的 node_modules（结构简化）
node_modules
├─ .pnpm                        # “虚拟存储”，所有包的真实文件（硬链接 → 全局 store）
│   ├─ vue@3.5.0/node_modules/vue
│   ├─ vite@6.0.0/node_modules/vite
│   └─ ...
├─ vue   -> ./.pnpm/vue@3.5.0/node_modules/vue     # 符号链接
└─ vite  -> ./.pnpm/vite@6.0.0/node_modules/vite   # 只暴露“直接依赖”

# 全局内容寻址 store（每个文件内容只存一份）
# ~/.local/share/pnpm/store/v3/files/...`

const registryNpx = `# .npmrc：切换 registry
registry=https://registry.npmmirror.com/

# 私有包源（scope 级）
@acme:registry=https://npm.acme.com/

# 常用命令
npm config get registry     # 看当前源
npx create-vite my-app      # 临时下载并执行 create-vite
pnpm dlx create-vite my-app # pnpm 的等价写法`

const workspaceSample = `# pnpm-workspace.yaml —— 声明哪些目录是“包”
packages:
  - "apps/*"        # 应用（web / admin ...）
  - "packages/*"    # 可发布的基础库（ui / utils / shared ...）

# 根 package.json 里对应常见命令（批量执行）
"scripts": {
  "dev:web": "pnpm --filter @acme/web dev",
  "build:all": "pnpm -r build"
}

# monorepo 好处：依赖提升安装一次；跨包改动一起评审一起发布；共享规范与 CI`
</script>
