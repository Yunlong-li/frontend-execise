<template>
  <div>
    <h1 class="page-title">为什么快：ESM</h1>
    <p class="page-subtitle">原生 ES Modules 让「开发不打包」成为可能——快，是因为浏览器替你做了加载</p>

    <!-- ===== 原生 ESM ===== -->
    <h2 class="section-title">📦 原生 ESM：浏览器自己就会「拆着加载」</h2>
    <div class="section-content">
      <p>现代浏览器早就内置了模块加载器。只要写 <code>&lt;script type="module"&gt;</code>，里面的
      <code>import</code> / <code>export</code> 就由浏览器自己处理：模块<strong>默认异步加载、不阻塞渲染</strong>，
      浏览器会顺着 import 语句逐个发请求，把模块图按需拉下来。</p>
    </div>

    <pre class="code-block">{{ esm101 }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 但浏览器只认识「能定位到文件的地址」。</strong>它不理解三种源码写法：裸模块名
      <code>import _ from 'lodash'</code>（没有路径、没有扩展名）、TS / JSX 语法、以及
      <code>.vue</code> / 样式文件导入。这就是必须有一个 <strong>dev server</strong> 的原因——它来做
      <strong>按需转译 + import 重写</strong>，把源码翻译成浏览器真的能跑的 ESM。
    </div>

    <!-- ===== 真实链路 ===== -->
    <h2 class="section-title">🔁 dev server 里的一次真实请求</h2>
    <div class="section-content">
      <p>你输入网址后，浏览器只发了 <em>一个</em> 请求：<code>/src/main.ts</code>。
      Vite 的 dev server 收到它，才把它转译成可执行的 JS 返回。转译引擎是<strong>高性能的原生工具链</strong>
      （Vite 8 里由 Oxc 承担，它接替了早年 esbuild 的角色，理念一致：<strong>只转译被请求的文件</strong>）。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="dev server 一次真实请求的五个步骤：浏览器请求、dev server 转译、返回 ESM、解析 import、按需转译"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="fastY(0)"
          x2="52"
          :y2="fastY(fastSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in fastSteps" :key="step.num">
          <rect
            x="88"
            :y="fastY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="fastY(i) - 31" width="6" height="62" rx="3" fill="#646CFF" />
          <circle cx="52" :cy="fastY(i)" r="18" fill="#646CFF" />
          <text
            x="52"
            :y="fastY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="fastY(i) - 9"
            dominant-baseline="central"
            fill="#3730a3"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="fastY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>💡 核心：</strong>全量打包是「启动时把未来所有可能用到的代码都编译好」；Vite 是「浏览器此刻要什么，
      我才编译什么」。所以 <strong>冷启动耗时几乎不随项目总规模增长</strong>——它只取决于首屏依赖了多少模块。
    </div>

    <!-- ===== 与全量打包对比 ===== -->
    <h2 class="section-title">⚖️ 与 webpack 式「先全量打包」的差异</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Vite（按需）</th><th>webpack（启动时全量）</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>启动前</strong></td><td>只预构建依赖（下一章），源码不打包</td><td>把整个依赖图解析、编译、打包完才启动</td></tr>
        <tr><td><strong>浏览器首屏</strong></td><td>只请求用到的模块，其余代码不加载</td><td>通常先加载一个大 bundle（可再分包）</td></tr>
        <tr><td><strong>代码量越大</strong></td><td>启动耗时几乎不变</td><td>启动与构建耗时近似线性上涨</td></tr>
        <tr><td><strong>新增/修改代码</strong></td><td>只影响被改动模块</td><td>需重建相关依赖链，通常更重</td></tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>规模示意在首页跑过：同样 3000 个模块、首屏只用 12 个，全量打包要处理 3000 个，
      Vite 只处理 12 个。两者在「改动后的响应速度」上差距还会进一步拉大（见 HMR 一章）。</p>
    </div>

    <!-- ===== import 重写 ===== -->
    <h2 class="section-title">♻️ import 重写：把源码变成浏览器认识的地址</h2>
    <div class="section-content">
      <p>浏览器不认裸模块名和别名，所以 Vite 返回模块前会重写每一条 import 的<strong>来源地址</strong>：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>源码里的写法</th><th>被重写为</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr><td><code>./App.vue</code></td><td><code>/src/App.vue</code></td><td>相对路径 → 服务根路径</td></tr>
        <tr><td><code>lodash</code></td><td><code>/node_modules/.vite/deps/lodash.js?v=abc</code></td><td>裸模块 → 预构建产物（②章）</td></tr>
        <tr><td><code>@/api</code></td><td><code>/src/api</code></td><td>别名 alias → 真实路径（③章）</td></tr>
        <tr><td><code>.vue</code> / <code>.css</code></td><td>改写为带查询参数的 JS</td><td>框架/样式编译后的模块</td></tr>
      </tbody>
    </table>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🧪 亲手感受「按需转译」与「全量打包」的区别</h2>
    <div class="section-content">
      <p>下面用一张极简模块表模拟浏览器逐条 import：settings 页和 heavy 依赖虽然存在，
      但只要入口没有 import 它们，就<strong>永远不会被请求、也永远不需要被转译</strong>。</p>
    </div>
    <CodeRunner :initial-code="onDemandSim" />

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 一句话小结：</strong>Vite 的「快」来自顺势而为——浏览器本来就会按需加载 ESM，
      Vite 只补上「按需转译 + import 重写」这两件事。剩下的开销只剩一次性依赖预构建，
      也就是下一章的主角。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// dev server 里的一次真实请求：纵向步骤轨道
const fastSteps = [
  { num: '1', title: '浏览器请求', desc: '/src/main.ts' },
  { num: '2', title: 'dev server 转译', desc: 'TS/JSX → JS · 重写 import' },
  { num: '3', title: '返回 ESM', desc: '浏览器开始执行' },
  { num: '4', title: '解析 import', desc: '逐个发出新请求' },
  { num: '5', title: '按需转译', desc: '用到哪个才编哪个' },
]

const fastY = (i: number) => 60 + i * 76

const esm101 = `<script type="module">
  import { render } from './render.js'   // 浏览器自己按需请求
  render()
<\/script>

// render.js 里再 import 别的东西，浏览器会继续发请求，
// 而且模块是异步加载的，不会阻塞页面其他部分渲染。`

const onDemandSim = `// ===== 模拟：浏览器按需 import → dev server 按需转译 =====
// 模块注册表：每个模块声明它 import 了谁
const modules = {
  '/src/main.js':  { imports: ['/src/a.js', 'lodash'] },
  '/src/a.js':     { imports: ['/src/b.js'] },
  '/src/b.js':     { imports: [] },
  // 这两个模块存在，但 main 并没有 import 它们（懒加载页面，用户没点开）
  '/src/settings.js': { imports: ['/src/heavy.js'] },
  '/src/heavy.js':    { imports: ['lodash'] },
  // 裸模块名：浏览器不认，靠 dev server 重写到预构建产物
  'lodash':           { imports: [] },
}

const SOURCE_MODULES = Object.keys(modules).filter(function (id) {
  return id.startsWith('/src/')
})

function simulateOnDemand(entry) {
  const queue = [entry]        // 浏览器接下来要请求的模块
  const requested = new Set()  // 已请求过的
  const transformed = new Set()// 已转译过的源码模块
  const steps = []

  while (queue.length > 0) {
    const id = queue.shift()
    if (requested.has(id)) continue
    requested.add(id)

    if (id.startsWith('/src/')) {
      steps.push('GET ' + id)
      if (!transformed.has(id)) {
        transformed.add(id)
        steps.push('   → 首次遇到：转译 ' + id)
      }
    } else {
      // 裸模块 → 已被预构建成单个 ESM 文件，直接命中缓存
      steps.push('GET ' + id + '  →（裸模块，命中预构建缓存，不转译）')
    }
    const mod = modules[id]
    if (mod) {
      for (let i = 0; i < mod.imports.length; i++) {
        queue.push(mod.imports[i])
      }
    }
  }
  return { steps: steps, transformed: transformed.size }
}

log('模块表里一共有 ' + SOURCE_MODULES.length + ' 个源码模块：')
log('  ' + SOURCE_MODULES.join(', '))
log('')
const r = simulateOnDemand('/src/main.js')
log('浏览器从入口 /src/main.js 开始，逐个发出请求：')
r.steps.forEach(function (s) { log(s) })
log('')
log('按需转译模式：只转译了 ' + r.transformed + ' 个模块')
log('如果 dev server 启动时就"全量打包"：需要转译 ' + SOURCE_MODULES.length + ' 个模块')
log('settings.js 和 heavy.js 虽然存在，但因为没人 import，一次都没被处理。')
log('项目越大、懒加载越多，这种"现用现编"的优势就越明显。')`
</script>
