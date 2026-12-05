<template>
  <div>
    <h1 class="page-title">HMR 热更新</h1>
    <p class="page-subtitle">import.meta.hot 与「模块级热替换」——改代码不刷新，状态不丢</p>

    <!-- ===== 解决什么 ===== -->
    <h2 class="section-title">💡 HMR 解决什么问题</h2>
    <div class="section-content">
      <p>没有 HMR 时，改一行代码 = 整页刷新：页面状态（滚动位置、输入框、弹窗、组件内部数据）全部清零。
      HMR（Hot Module Replacement）在<strong>不刷新整页</strong>的前提下，只把改动的那个模块换掉，
      并尽量保留运行中的状态。CSS 之所以「秒变」，也是因为它走了 HMR。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="HMR 热更新流程：修改文件、文件监听、只更新该模块、WebSocket 推送、import.meta.hot 执行替换并保留状态"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="hmrY(0)"
          x2="52"
          :y2="hmrY(hmrSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in hmrSteps" :key="step.num">
          <rect
            x="88"
            :y="hmrY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="hmrY(i) - 31" width="6" height="62" rx="3" fill="#646CFF" />
          <circle cx="52" :cy="hmrY(i)" r="18" fill="#646CFF" />
          <text
            x="52"
            :y="hmrY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="hmrY(i) - 9"
            dominant-baseline="central"
            fill="#3730a3"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="hmrY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== API ===== -->
    <h2 class="section-title">🧩 import.meta.hot 核心 API</h2>
    <div class="section-content">
      <p>浏览器端的「热更」由 <code>import.meta.hot</code> 驱动（只有 dev 才存在，build 产物里没有）：
      <code>accept</code> 表示「我愿意接收更新」，<code>dispose</code> 在旧模块被丢弃前做清理，
      <code>invalidate</code> 主动作废本模块让它向上传播，<code>decline</code> 表示拒绝热更。最常用两个：</p>
    </div>

    <pre class="code-block">{{ acceptSample }}</pre>

    <div class="section-content">
      <p>再比如模块里开了一个定时器，热替换后旧模块的定时器不会自动消失，要用 <code>dispose</code> 收尾：</p>
    </div>

    <pre class="code-block">{{ disposeSample }}</pre>

    <!-- ===== 框架集成 ===== -->
    <h2 class="section-title">🛠️ 框架级 HMR：多数时候你不用手写</h2>
    <div class="section-content">
      <p><code>@vitejs/plugin-vue</code>、<code>@vitejs/plugin-react</code> 已经把组件级 HMR 内置好了：
      Vue 单文件组件会被自动加上 accept，改 <code>&lt;template&gt;</code> 直接热更、改 <code>&lt;script setup&gt;</code> 会尽量保留组件状态，
      只有少数情况才退回重挂载。写普通业务代码时，你几乎不需要亲手碰 <code>import.meta.hot</code>——</p>
    </div>
    <div class="highlight-box">
      <strong>👍 需要手写的通常是「模块自身有副作用」的时候：</strong>比如 WebSocket 连接、定时器、全局注册、
      初始化第三方库。这些模块想优雅地热替换，才需要自己 <code>accept</code> + <code>dispose</code>。
    </div>

    <!-- ===== 边界传播 ===== -->
    <h2 class="section-title">🔁 边界传播：找不到 accept 就整页刷新</h2>
    <div class="section-content">
      <p>如果被改的模块自己没有热更处理，Vite 不会立刻刷新——它会沿着 import 关系<strong>向上找</strong>：
      看有没有「愿意 accept 这个依赖」的祖先模块作为 HMR 边界。找到了就只更新这条链；
      一路找到入口都没有 accept，才退回<strong>整页 reload</strong>。这与 webpack 的 HMR 思路同源——
      差别主要在传播细节和框架封装程度。</p>
    </div>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🧪 模拟 HMR 边界判定</h2>
    <div class="section-content">
      <p>用「模块 + 谁 import 它 + 是否 accept」组成的模块图，从被改的叶子出发向上找最近边界：
      命中边界就列出这条链上需要热更新的模块；找不到边界就提示整页刷新。</p>
    </div>
    <CodeRunner :initial-code="hmrBoundarySim" />

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 为什么改 CSS 几乎无感？</strong>样式文件（<code>.css</code> / <code>.vue</code> 里的 style）会被 Vite 自动 accept，
      更新时只替换 <code>&lt;style&gt;</code> 标签内容，<strong>不重跑任何 JS、不重置任何状态</strong>，
      所以它看起来是「即时」的。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// HMR 流程：纵向步骤轨道
const hmrSteps = [
  { num: '1', title: '修改文件', desc: 'App.vue' },
  { num: '2', title: '文件监听', desc: 'dev server 收到变更' },
  { num: '3', title: '只更新该模块', desc: '连同 accept 链' },
  { num: '4', title: 'WebSocket 推送', desc: '发给浏览器' },
  { num: '5', title: 'import.meta.hot', desc: '执行替换 · 保留状态' },
]

const hmrY = (i: number) => 60 + i * 76

const acceptSample = `// main.ts 里展示某个配置；config.ts 更新时希望能"原地重绘"
import { render } from './render'
import config from './config'

render(config)

if (import.meta.hot) {
  // 接受"自身依赖 config.ts 的更新"：该文件变了只跑回调，不刷新整页
  import.meta.hot.accept('./config.ts', (newMod) => {
    console.log('config 热更新，用新配置重绘:', newMod)
    render(newMod)
  })
}

// 若本模块自己也要能热更：import.meta.hot.accept()
// 若想拒绝热更、强制整页刷新：import.meta.hot.decline()`

const disposeSample = `// 一个会定时轮询的模块
const timer = setInterval(() => {
  fetch('/api/heartbeat')
}, 5000)

if (import.meta.hot) {
  // 本模块被"换掉"之前执行：清掉旧模块遗留的副作用
  import.meta.hot.dispose(() => {
    clearInterval(timer)
  })
  // 也可以声明"我不接受更新"，让 Vite 向上找别的边界
  // import.meta.hot.invalidate()
}`

const hmrBoundarySim = `// ===== 模拟 HMR 边界判定（简化版）=====
// 模块图：id -> { parents: 谁 import 了我, accept: 是否愿意接热更 }
const graph = {
  'entry.js': { parents: [],          accept: false },
  'page.js':  { parents: ['entry.js'], accept: true },   // 边界：page accept 了子组件
  'child.js': { parents: ['page.js'],  accept: false },
  'grand.js': { parents: ['child.js'], accept: false },
  'solo.js':  { parents: [],           accept: true },   // 自给自足，自己 accept 自己
}

// 另一个模块图：没有任何 accept，永远只能整页刷新
const graphNoHmr = {
  'root.js': { parents: [],          accept: false },
  'a.js':    { parents: ['root.js'], accept: false },
  'b.js':    { parents: ['a.js'],    accept: false },
}

function findBoundary(graph, changedId) {
  // 1) 被改模块自己 accept -> 只需热更自己
  if (graph[changedId].accept) {
    return { boundary: changedId, hot: [changedId] }
  }
  // 2) 沿 parents BFS 向上找最近的 accept 祖先
  const queue = [{ id: changedId, path: [changedId] }]
  const visited = new Set([changedId])
  while (queue.length > 0) {
    const cur = queue.shift()
    const node = graph[cur.id]
    for (let i = 0; i < node.parents.length; i++) {
      const p = node.parents[i]
      if (visited.has(p)) continue
      visited.add(p)
      const nextPath = cur.path.concat([p])
      if (graph[p].accept) {
        // path = [被改...边界]，path 上的模块都要热更新
        return { boundary: p, hot: cur.path.concat([p]) }
      }
      queue.push({ id: p, path: nextPath })
    }
  }
  return null // 没有 accept 边界
}

function runCase(label, g, changedId) {
  log('▍' + label)
  const result = findBoundary(g, changedId)
  if (!result) {
    log('  改了 ' + changedId + '：找不到 accept 边界 → 整页刷新 reload！')
  } else if (result.boundary === changedId) {
    log('  改了 ' + changedId + '：它自己 accept，只热更新自身')
  } else {
    log('  改了 ' + changedId + '：向上命中边界 ' + result.boundary)
    log('    该路径上需要热更新的模块：' + result.hot.join(' → '))
    log('    边界 ' + result.boundary + ' 执行自己的 accept 回调，状态保留')
  }
  log('')
}

runCase('场景 1：改最底层 grand.js', graph, 'grand.js')
runCase('场景 2：改 child.js', graph, 'child.js')
runCase('场景 3：改 solo.js（自 accept）', graph, 'solo.js')
runCase('场景 4：整条链都没人 accept', graphNoHmr, 'b.js')
log('真实 Vite 还会区分"自身更新"和"依赖更新"，')
log('并让框架插件（如 plugin-vue）自动注入 accept，让组件级 HMR 开箱即用。')`
</script>
