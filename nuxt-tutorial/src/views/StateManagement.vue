<template>
  <div>
    <h1 class="page-title">⑤ 状态管理</h1>
    <p class="page-subtitle">服务端生成、序列化传给客户端 —— useState 是怎么做到 SSR 安全的</p>

    <!-- ===== 问题 ===== -->
    <h2 class="section-title">🤔 SSR 应用的状态管理难在哪：hydration 不一致</h2>
    <div class="section-content">
      <p>纯 SPA 里，全局状态就是「内存里的一个对象」，随便建模块变量就行。
      但 SSR 应用里同一个组件代码会跑两遍：<strong>服务端一遍（渲染 HTML）、浏览器一遍（hydration）</strong>。
      如果状态是「模块级变量」这种两遍各自独立的存储，就可能<strong>两端算出不同的值</strong>——
      服务端渲染出「游客」、客户端 hydration 变成「登录用户」，页面闪变甚至报错。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="useState 的 SSR 安全链路：服务端初始化、payload 序列化、客户端 hydration 复用、两端一致"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="stateFlowY(0)"
          x2="52"
          :y2="stateFlowY(stateFlowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in stateFlowSteps" :key="step.num">
          <rect
            x="88"
            :y="stateFlowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="stateFlowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="stateFlowY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="stateFlowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="step.numText"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="stateFlowY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="stateFlowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== useState ===== -->
    <h2 class="section-title">⚡ useState：Nuxt 官方 SSR 安全状态</h2>
    <div class="section-content">
      <p><code>useState(key, init)</code> 是 Nuxt 内置的共享状态：<strong>key 全局唯一</strong>，
      服务端初始化后把值写进 payload，客户端 hydration 时<strong>优先从 payload 读</strong>，
      保证两端一致。每个请求独立（不跨用户串数据），组件卸载也不丢——它活在「应用会话」层级：</p>
    </div>

    <pre class="code-block">{{ useStateDemo }}</pre>

    <div class="section-content">
      <p>下面用仿真代码跑一遍「服务端生成 → payload 传递 → 客户端复用」的完整链路，
      对比一下「payload 传递」和「客户端重新初始化」两种路径的结果差异：</p>
    </div>

    <CodeRunner :initial-code="useStateSim" />

    <!-- ===== 其他状态工具 ===== -->
    <h2 class="section-title">🧰 状态工具箱：useCookie / Pinia</h2>
    <div class="section-content">
      <p>不同「保质期」的状态用不同工具：</p>
      <p>· <strong><code>useState</code></strong>：本次会话内共享、SSR 安全 —— 用户信息、全局配置、主题；<br/>
      · <strong><code>useCookie</code></strong>：要<strong>跨请求/跨页面持久化</strong>且服务端也要读 —— 登录态、
      语言偏好、A/B 实验分组（服务端可读，能据此直接渲染对的内容）；<br/>
      · <strong><code>Pinia</code></strong>：状态架构要模块化、要 devtools 时间旅行，或项目很大时 ——
      Nuxt 官方模块 <code>@pinia/nuxt</code> 安装即用，store 定义与标准 Pinia 一致。</p>
    </div>

    <pre class="code-block">{{ cookiePinia }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>工具</th><th>生命周期</th><th>服务端可读</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr><td><code>useState</code></td><td>应用会话（每个请求独立）</td><td>✅</td><td>本次会话内共享的响应式状态</td></tr>
        <tr><td><code>useCookie</code></td><td>跨请求（直到过期）</td><td>✅</td><td>持久化偏好、登录态</td></tr>
        <tr><td><code>Pinia</code></td><td>应用会话（模块化管理）</td><td>✅（官方模块适配）</td><td>大型项目、复杂状态架构</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 红线：</strong>不要用「模块级变量」存共享状态！
      <code>const state = ref(0)</code> 写在哪里都不行——服务端渲染时它会在<strong>所有用户请求之间共享</strong>，
      用户 A 改一下，用户 B 能看到，直接串号。只有 <code>useState</code> / <code>Pinia</code>
      这种「每请求隔离」的才安全。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>会话内共享用 <code>useState(key)</code>、
      跨请求持久用 <code>useCookie</code>、大项目模块化上 <code>Pinia</code>；
      它们共同点是<strong>服务端生成、payload 带给客户端</strong>，杜绝 hydration 不一致。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// useState 的 SSR 安全链路：纵向步骤轨道
const stateFlowSteps = [
  { num: '1', title: '服务端', desc: '初始化状态 → 渲染 HTML', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '2', title: 'payload', desc: '状态序列化进 HTML', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '3', title: '客户端 hydration', desc: '从 payload 读取，不重新初始化', color: '#00dc82', numText: '#0b3b2a', text: '#065f46' },
  { num: '4', title: '两端一致', desc: '状态无缝交接', color: '#16a34a', numText: '#ffffff', text: '#166534' },
]
const stateFlowY = (i: number) => 60 + i * 76

const useStateDemo = `<!-- 任意组件里直接用（自动导入） -->
<script setup>
// key 全局唯一；第二参数是初始值工厂（仅未初始化时执行）
const user = useState('user', () => null)
const theme = useState('theme', () => 'light')

// 更新就是普通 ref：
const toggleTheme = () => {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}

// 登录后：
user.value = { id: 1, name: 'Alice' }
<\/script>

<template>
  <div>
    <p>当前主题：{{ theme }}</p>
    <p>欢迎：{{ user?.name ?? '游客' }}</p>
    <button @click="toggleTheme">切换主题</button>
  </div>
</template>`

const cookiePinia = `// useCookie：跨请求持久，服务端也能读
const locale = useCookie('locale', {
  maxAge: 60 * 60 * 24 * 365,   // 一年
})
// 服务端渲染时就能读到 locale 并渲染对应语言内容 ✅

// Pinia：官方模块，install @pinia/nuxt 即用
// stores/user.ts
export const useUserStore = defineStore('user', {
  state: () => ({ name: '' }),
  actions: {
    set(name: string) { this.name = name },
  },
})
// 组件里：const store = useUserStore()
// Nuxt 会自动处理 SSR 场景下的 store 隔离 ✅`

const useStateSim = `// ============================================
// 仿真：useState 的 payload 传递 vs 客户端重新初始化
// ============================================

// 场景：一个登录用户信息，服务端渲染时通过 API 拿到
function fetchUserOnServer() {
  return { id: 42, name: 'Alice(服务端获取)' }
}

function randomToken() {
  return 'token-' + Math.floor(Math.random() * 1000)
}

// ---------- 路径 A：useState（payload 传递）----------
const payload = {}
function useStateServer(key, init) {
  payload[key] = init()               // 服务端初始化并写入 payload
  return payload[key]
}
function useStateClient(key, init) {
  // 客户端 hydration：优先从 payload 读！
  if (payload[key] !== undefined) return { value: payload[key], reused: true }
  return { value: init(), reused: false }
}

log('=== 路径 A：useState（payload 传递）===')
const serverUser = useStateServer('user', fetchUserOnServer)
log('服务端渲染：' + JSON.stringify(serverUser))
log('payload 已写入 HTML：window.__NUXT__ 里含 user 数据')
const clientUser = useStateClient('user', fetchUserOnServer)
log('客户端 hydration：' + JSON.stringify(clientUser.value)
  + (clientUser.reused ? '  ← 从 payload 拿的，没重新请求 ✅' : ''))

// ---------- 路径 B：模块级变量（两端各算各的）----------
log('')
log('=== 路径 B：模块级变量（危险做法）===')
function generateOnServer() { return '服务端生成的随机值：' + randomToken() }
function generateOnClient() { return '客户端重新生成的随机值：' + randomToken() }

const moduleVarServer = generateOnServer()
const moduleVarClient = generateOnClient()
log('服务端渲染用的值：' + moduleVarServer)
log('客户端 hydration 用的值：' + moduleVarClient)
log('→ 两端不一致！导致页面内容闪变（hydration mismatch）❌')
log('')
log('🧠 结论：useState 把服务端算好的值 “打包” 给客户端，')
log('   客户端直接拆包复用 —— 这就是 SSR 安全的全部秘密。')`
</script>