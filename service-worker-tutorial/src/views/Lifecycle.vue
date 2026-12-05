<template>
  <div>
    <h1 class="page-title">生命周期</h1>
    <p class="page-subtitle">安装 → 激活 → 工作 → 更新：SW 的"一生"由事件驱动</p>

    <!-- ===== 状态机 ===== -->
    <h2 class="section-title">🔄 SW 的生命周期状态机</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 500"
        role="img"
        aria-label="Service Worker 生命周期状态机：parsed、installing、waiting、activating、activated"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="500" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="swY(0)"
          x2="52"
          :y2="swY(swStates.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(state, i) in swStates" :key="state.title">
          <rect
            x="88"
            :y="swY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="swY(i) - 31" width="6" height="62" rx="3" :fill="state.color" />
          <circle cx="52" :cy="swY(i)" r="18" :fill="state.color" />
          <text
            x="52"
            :y="swY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="12"
            font-weight="700"
          >{{ state.num }}</text>
          <text
            x="112"
            :y="swY(i) - 9"
            dominant-baseline="central"
            :fill="state.text"
            font-size="16"
            font-weight="700"
          >{{ state.title }}</text>
          <text
            x="112"
            :y="swY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ state.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p>关键时间点：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>事件</th><th>时机</th><th>典型动作</th></tr>
      </thead>
      <tbody>
        <tr><td><code>install</code></td><td>首次注册 / 有新版本时</td><td>预缓存静态资源（App Shell）</td></tr>
        <tr><td><code>activate</code></td><td>旧版本不再控制任何页面时</td><td>清理旧版本缓存</td></tr>
        <tr><td><code>fetch</code></td><td>页面发起任何请求时</td><td>拦截 + 决定响应</td></tr>
        <tr><td><code>push</code> / <code>sync</code></td><td>服务器推送 / 网络恢复</td><td>通知 / 补发离线提交</td></tr>
      </tbody>
    </table>

    <!-- ===== 演示 ===== -->
    <h2 class="section-title">🧪 演示：完整生命周期仿真（含失败分支）</h2>
    <div class="section-content">
      <p>下面把生命周期实现成一个状态机，跑两个场景：
      <strong>正常注册</strong> 和 <strong>预缓存失败</strong>（比如网络坏了）——注意失败时旧 SW 不受影响：</p>
    </div>

    <CodeRunner :initial-code="lifecycleDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 一个最常见的坑：</strong>「为什么我改了 SW，刷新页面没生效？」
      因为新版 SW 需要 <code>install + activate</code> 全流程走完，且<strong>旧 SW 控制着当前页面</strong>——
      刷新两次，或调 <code>skipWaiting()</code> 强制接管。细节在第 ⑤ 章「版本更新」。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>「<strong>装缓存、激活清理、接管请求</strong>」。
      install 只做一次的准备，activate 做存量清理，之后每次 fetch 都由 activated 的 SW 说了算。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 生命周期状态机：纵向步骤轨道
const swStates = [
  { num: '1', title: 'parsed', desc: '注册完成，脚本被浏览器解析', color: '#16a34a', text: '#166534' },
  { num: '2', title: 'installing', desc: 'install 事件：安装并预缓存静态资源', color: '#d97706', text: '#92400e' },
  { num: '3', title: 'waiting', desc: '安装成功，等待旧版本让出控制', color: '#16a34a', text: '#166534' },
  { num: '4', title: 'activating', desc: 'activate 事件：清理旧版本缓存', color: '#16a34a', text: '#166534' },
  { num: '5', title: 'activated', desc: '接管 fetch，开始拦截请求', color: '#16a34a', text: '#166534' },
]

const swY = (i: number) => 60 + i * 88

const lifecycleDemo = `// ============================================
// SW 生命周期仿真（状态机 + 两个场景）
// ============================================

function createSW(version) {
  return {
    version: version,
    state: 'parsed',
    logs: [],
    precache: [],   // 预缓存清单

    // install 阶段：预缓存资源
    install: function () {
      this.state = 'installing'
      log('  [' + version + '] install → 预缓存 ' + this.precache.length + ' 个资源')
      // 预缓存可能失败（如磁盘满/网络断）
      return Promise.resolve(true)
    },

    // activate 阶段：接管 + 清理旧缓存
    activate: function () {
      this.state = 'activating'
      log('  [' + version + '] activate → 接管页面请求')
      this.state = 'activated'
      log('  [' + version + '] ✔ activated，开始拦截 fetch')
    },
  }
}

// ---- 场景一：正常走完 ----
log('━━━ 场景一：首次注册 SW v1 ━━━')
const sw1 = createSW('v1')
sw1.precache = ['/index.html', '/app.js', '/style.css']

sw1.install().then(function () {
  sw1.activate()
  log('  注册成功 → 页面下次加载由 SW 接管')
})

// ---- 场景二：预缓存失败 ----
log('')
log('━━━ 场景二：install 失败（资源下载失败）━━━')
const sw2 = createSW('v2')
sw2.precache = ['/index.html', '/app.js', '/missing.js']

// 模拟下载失败
const failInstall = new Promise(function (_, reject) {
  reject(new Error('下载 /missing.js 失败'))
})

failInstall.catch(function (e) {
  log('  ✗ install 失败: ' + e.message)
  log('  → 浏览器直接丢弃这个 SW，不进入 activate')
  log('  → 旧版 SW v1 继续正常工作，不受影响 ✅')
  log('  （这就是为什么预缓存失败要尽量"允许失败"或重试）')
})`
</script>