<template>
  <div>
    <h1 class="page-title">依赖预构建（Deps Optimization）</h1>
    <p class="page-subtitle">为什么 node_modules 里的第三方库，在开发时也要先被「打一遍」</p>

    <!-- ===== 为什么 ===== -->
    <h2 class="section-title">🤔 为什么不能直接 import node_modules？</h2>
    <div class="section-content">
      <p>开发模式虽然「不打包源码」，但第三方依赖是例外——它们<strong>必须先被预构建一次</strong>，原因有三：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>原因</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>① 格式不兼容</strong></td>
          <td>大量老库是 CommonJS / UMD（用 <code>module.exports</code> 写的），浏览器原生用不了，
          也不该在 dev 时逐个转译 node_modules 里的上千个文件。</td>
        </tr>
        <tr>
          <td><strong>② 文件太多</strong></td>
          <td>一个包内部常有成百上千个小文件（lodash-es、echarts 等）。如果浏览器直接逐个 import，
          会产生海量请求，把首屏压垮。</td>
        </tr>
        <tr>
          <td><strong>③ 统一心智</strong></td>
          <td>预构建后所有依赖统一成 ESM，浏览器和你的源码都只需理解一种模块形态。</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 机制 ===== -->
    <h2 class="section-title">🔧 预构建怎么工作</h2>
    <div class="section-content">
      <p>Vite 用<strong>高性能原生打包器</strong>完成这件事——Vite 7 及以前用 Go 写的 esbuild，
      Vite 8 起换成 Rust 写的 Rolldown，产物与目录约定完全一致。流程如下：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="依赖预构建流程：扫描到裸导入、预打包依赖、输出单文件、重写源码 import"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="depY(0)"
          x2="52"
          :y2="depY(depSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in depSteps" :key="step.num">
          <rect
            x="88"
            :y="depY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="depY(i) - 31" width="6" height="62" rx="3" fill="#646CFF" />
          <circle cx="52" :cy="depY(i)" r="18" fill="#646CFF" />
          <text
            x="52"
            :y="depY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="depY(i) - 9"
            dominant-baseline="central"
            fill="#3730a3"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="depY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box">
      <strong>💡 产物长这样：</strong>源码里的 <code>import _ from 'lodash'</code> 会被重写为指向
      <code>/node_modules/.vite/deps/lodash.js?v=abc123</code> 的请求。
      浏览器再请求时就只有一个文件，<code>?v=</code> 是内容哈希，用于缓存失效。
    </div>

    <!-- ===== 缓存 ===== -->
    <h2 class="section-title">🗃️ 缓存与失效：为什么首访慢、之后秒开</h2>
    <div class="section-content">
      <p>预构建结果不是每次启动都重算：<code>node_modules/.vite/deps/_metadata.json</code> 记录了
      每个产物的文件名与<strong>依赖版本哈希</strong>。判断是否需要重跑的依据是：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>变化</th><th>Vite 的行为</th></tr>
      </thead>
      <tbody>
        <tr><td>新增了一个裸导入依赖</td><td>自动重新预构建该依赖，并<strong>刷新页面</strong></td></tr>
        <tr><td>package.json / 锁文件变了</td><td>依赖集合变化 → 整批重新预构建</td></tr>
        <tr><td>手动改动 <code>optimizeDeps</code> 配置</td><td>配置变化 → 重新预构建</td></tr>
        <tr><td>什么都没变</td><td>直接读缓存，秒开</td></tr>
      </tbody>
    </table>
    <div class="highlight-box warning">
      <strong>⚠️ 所以第一次启动有时会看到：</strong>「new dependencies optimized: lodash，reloading...」
      这是 Vite 发现了源码里新出现的裸导入，正在补一次预构建并刷新页面——是正常现象，不是报错。
    </div>

    <!-- ===== CJS → ESM 细节 ===== -->
    <h2 class="section-title">🧩 CJS → ESM：具名导出是怎么猜出来的</h2>
    <div class="section-content">
      <p>把 CommonJS 转成 ESM，最难的是<strong>具名导出</strong>：CJS 的 <code>exports.foo = ...</code> 是运行期赋值，
      静态分析工具只能靠「猜」。Rolldown / 当年的 esbuild 用的是
      <code>cjs-module-lexer</code> 一类的启发式探测——能识别常见的 <code>exports.x =</code>、
      <code>module.exports = { ... }</code> 写法；一旦导出依赖<strong>运行期才能确定</strong>
      （比如条件分支里才 <code>module.exports = something</code>），就只能兜底成默认导出，
      具名导入可能失效。这时就需要手动配置：</p>
    </div>

    <pre class="code-block">{{ optimizeDepsConfig }}</pre>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🧪 动手写一个「极简 CJS → ESM 预打包器」</h2>
    <div class="section-content">
      <p>下面用字符串规则模拟预打包器最核心的一步：读一段 CommonJS 源码，
      <strong>探测导出了哪些名字</strong>，再把它改写成一份 ESM 源码（浏览器真正吃的那一份）。</p>
    </div>
    <CodeRunner :initial-code="cjsToEsmSim" />

    <div class="highlight-box">
      <strong>📌 注意：</strong>预构建只发生在<strong>开发期</strong>，且只针对 node_modules 依赖。
      生产构建（第⑦章）会由另一套打包引擎重新做一次彻底的打包，不依赖这里的产物。
    </div>

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 一句话小结：</strong>预构建 = 把「格式不兼容 + 文件海量」的第三方依赖，提前打成少量标准 ESM 文件。
      它用一次可控的启动开销，换来 dev 期间「源码零打包 + 依赖秒加载」，是 Vite 快的重要拼图。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 依赖预构建流程：纵向步骤轨道
const depSteps = [
  { num: '1', title: '扫描到裸导入', desc: "import _ from 'lodash'" },
  { num: '2', title: '预打包依赖', desc: 'CJS 转 ESM · 合并文件' },
  { num: '3', title: '输出单文件', desc: 'node_modules/.vite/deps/' },
  { num: '4', title: '重写源码 import', desc: '指向预构建产物' },
]

const depY = (i: number) => 60 + i * 76

const optimizeDepsConfig = `import { defineConfig } from 'vite'

export default defineConfig({
  optimizeDeps: {
    // 强制预构建这些依赖（即使扫描器没发现）
    include: ['lodash-es', 'dayjs'],
    // 排除某些包：运行期才能确定导出的 CJS 库，可先交给源码层处理
    exclude: ['@my-scope/special-lib'],
    // 自定义"从哪些入口扫描裸导入"（默认扫 index.html）
    entries: ['index.html', 'src/main.ts'],
    // 更底层的打包器参数（Vite 8 用 rolldownOptions，
    // Vite 7 及以前是 esbuildOptions，两者会被兼容处理）
  },
})`

const cjsToEsmSim = `// ===== 模拟预打包器：CJS -> ESM =====
// 第三方库里常见的一段 CommonJS 源码（字符串形式）
const cjsSource = [
  "const VERSION = '1.0.0'",
  '',
  "exports.name = 'format-lib'",
  'exports.version = VERSION',
  'exports.format = function (s) {',
  "  return '[ ' + s + ' ]'",
  '}',
  '',
  'module.exports.helper = function () { return VERSION }',
].join('\\n')

// ---------- 1. 探测导出的名字 ----------
function detectExports(source) {
  const names = []
  const lines = source.split('\\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    // 匹配 exports.name = ... 或 module.exports.name = ...
    const m = line.match(/^(?:module\\.)?exports\\.([A-Za-z0-9_$]+)\\s*=/)
    if (m) names.push(m[1])
  }
  return names
}

const exportedNames = detectExports(cjsSource)
log('① 探测到的具名导出：' + exportedNames.join(', '))
log('')

// ---------- 2. 改写成 ESM ----------
function toEsm(source) {
  const lines = source.split('\\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    // exports.name = value   ->  export const name = value
    const m1 = line.match(/^(?:module\\.)?exports\\.([A-Za-z0-9_$]+)\\s*=\\s*(.*)$/)
    if (m1) {
      out.push('export const ' + m1[1] + ' = ' + m1[2])
      continue
    }
    out.push(line)
  }
  return out.join('\\n')
}

const esmOutput = toEsm(cjsSource)
log('② 改写后的 ESM 源码（浏览器真正加载的样子）：')
log('----------------------------------------')
log(esmOutput)
log('----------------------------------------')
log('')
log('真实 Vite 还会做更多：合并成单文件、加内容哈希、')
log('写进 node_modules/.vite/deps/、记录 _metadata.json。')
log('这里只演示最核心的"导出探测 + 格式改写"。')`
</script>
