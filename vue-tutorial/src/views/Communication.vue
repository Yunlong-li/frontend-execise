<template>
  <div>
    <h1 class="page-title">组件通信</h1>
    <p class="page-subtitle">数据在组件树里流动的四种姿势 —— 从相邻到跨层，从单向到双向</p>

    <!-- ===== 通信总览 ===== -->
    <h2 class="section-title">🗺️ 通信方式总览</h2>

    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>方式</th><th>方向</th></tr>
      </thead>
      <tbody>
        <tr><td>父 → 子</td><td><code>props</code></td><td>单向（只读）</td></tr>
        <tr><td>子 → 父</td><td><code>emit</code> 事件</td><td>单向（通知）</td></tr>
        <tr><td>父子双向</td><td><code>v-model</code></td><td>props + emit 的语法糖</td></tr>
        <tr><td>跨层级</td><td><code>provide / inject</code></td><td>祖先 → 任意后代</td></tr>
        <tr><td>兄弟/全局</td><td>全局状态（reactive + provide / Pinia）</td><td>任意 → 任意</td></tr>
      </tbody>
    </table>

    <!-- ===== props 与 emit ===== -->
    <h2 class="section-title">📮 最基础：props 下、emit 上</h2>
    <div class="section-content">
      <p>「父组件用 props 把数据交给子组件；子组件用 emit 把变化告诉父组件」——
      这一对组合能解决 80% 的通信需求。模拟一次完整对话：</p>
    </div>

    <CodeRunner :initial-code="propsEmitConversation" />

    <!-- ===== v-model 原理 ===== -->
    <h2 class="section-title">🔁 v-model 组件版：props + emit 的语法糖</h2>
    <div class="section-content">
      <p>在组件上使用 <code>v-model="value"</code>，等价于同时做了两件事：
      <code>:modelValue="value"</code>（props 传值） + <code>@update:modelValue="value = $event"</code>（监听更新事件）。
      子组件内部「接收值、改值时发事件」：</p>
    </div>

    <pre class="code-block">{{ componentVmodelShape }}</pre>

    <div class="section-content">
      <p>执行下面模拟感受「自定义组件上的 v-model」等效链路：</p>
    </div>

    <CodeRunner :initial-code="vmodelComponentSim" />

    <!-- ===== v-model 多参数 ===== -->
    <h2 class="section-title">🎛️ 多个 v-model：一个组件绑定多个值</h2>
    <div class="section-content">
      <p>Vue 3 支持 <code>v-model:title="t"</code> + <code>v-model:price="p"</code> 多个双向绑定。
      一个对象型 value 也常用：把多个字段打包成一个 props 对象传下去。</p>
    </div>

    <!-- ===== provide/inject 深入 ===== -->
    <h2 class="section-title">🏗️ provide / inject：跨层传值的更优解</h2>
    <div class="section-content">
      <p>页面层级深（App → Layout → Sidebar → Button）时，props 要「穿透」每一层，
      中间层不得不转发一些自己用不到的数据 —— 称为<strong>prop drilling</strong>。
      provide/inject 让祖先直接提供，任意后代直接取用：</p>
    </div>

    <CodeRunner :initial-code="propDrilling" />

    <div class="highlight-box warning">
      <strong>⚠️ inject 要克制：</strong>它让「数据从哪来」变隐蔽，调试时不好追踪。
      组件的「对外接口」仍应优先用 props 保持清晰；只有<strong>全局统一提供</strong>
      （主题、语言、用户信息、全局配置）或层级特别深时，才用 provide/inject。
    </div>

    <!-- ===== 全局状态 ===== -->
    <h2 class="section-title">🌐 兄弟组件通信：全局状态</h2>
    <div class="section-content">
      <p>兄弟组件之间没有直接的 props/emit 关系。如果两个不相邻的组件要共享一份数据
      （登录状态、购物车），最干净的做法是<strong>提一个全局 store</strong>：
      用 <code>reactive</code> 创建一份共享状态，用 provide 提供给整个应用。
      所有组件读写同一份数据，天然同步。Pinia 就是这套思路的官方实现。</p>
    </div>

    <CodeRunner :initial-code="globalStoreSim" />

    <!-- ===== 选型 ===== -->
    <h2 class="section-title">🧭 怎么选：通信决策树</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="组件通信选型：父子关系走 props/emit/v-model，层级深或全局走 provide-inject/store"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="vue-comm-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(route, i) in commRoutes"
          :key="'route-' + i"
          :d="commPath(i)"
          fill="none"
          :stroke="route.color"
          stroke-width="1.8"
          stroke-opacity="0.5"
          marker-end="url(#vue-comm-arrow)"
        />

        <g v-for="(route, i) in commRoutes" :key="'from-' + i">
          <rect
            x="40"
            :y="commY(i) - 30"
            width="300"
            height="60"
            rx="12"
            :fill="route.bg"
            :stroke="route.border"
            stroke-width="1.3"
          />
          <text
            x="190"
            :y="commY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="route.text"
            font-size="15"
            font-weight="700"
          >{{ route.from }}</text>
        </g>

        <g v-for="(route, i) in commRoutes" :key="'to-' + i">
          <rect
            x="560"
            :y="commY(i) - 30"
            width="340"
            height="60"
            rx="12"
            fill="#ffffff"
            :stroke="route.border"
            stroke-width="1.3"
          />
          <text
            x="580"
            :y="commY(i) - 8"
            dominant-baseline="central"
            :fill="route.text"
            font-size="15"
            font-weight="700"
          >{{ route.to }}</text>
          <text
            x="580"
            :y="commY(i) + 12"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ route.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>「<strong>相邻走 props/emit，跨层走 inject，全局走 store</strong>」。
      永远先从最简单的 props + emit 开始，只有它表达不了时再升级方案。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 通信选型：两路场景各自对应一种方案
const commRoutes = [
  { from: '父 ⇄ 子', to: 'props / emit / v-model', desc: '最清晰，首选', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { from: '层级深 / 全局', to: 'provide-inject / store', desc: '跨很多层时', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
]

const commY = (i: number) => 90 + i * 120
const commPath = (i: number) =>
  'M 340 ' + commY(i) + ' C 430 ' + commY(i) + ', 450 ' + commY(i) + ', 556 ' + commY(i)

const propsEmitConversation = `// 父 → 子（props） + 子 → 父（emit）完整模拟

// ---------- 父组件 ----------
const parentState = {
  cartCount: 0,
}

function onCartUpdated(newCount) {
  parentState.cartCount = newCount
  log('  父组件 @cart-updated 收到，cartCount =', parentState.cartCount)
}

// ---------- 子组件 ----------
function CartButton(props, emitFn) {
  log('  子组件渲染，拿到 props:', JSON.stringify(props))
  return {
    addToCart: function () {
      // 子组件不改 props，而是发事件，由父决定怎么办
      emitFn('cart-updated', props.initialCount + 1)
    }
  }
}

// ---------- 组装 ----------
log('① 父渲染 <CartButton :initial-count="0" @cart-updated="...">')
const button = CartButton({ initialCount: 0 }, onCartUpdated)

log()
log('② 用户点击「加入购物车」→ 子组件 emit:')
button.addToCart()
button.addToCart()

log()
log('✅ 数据流永远是: 状态在父 → props 给子 → 事件回父 → 状态更新')
log('   子组件是"无状态执行者"，父组件是"数据唯一所有者"')`

const componentVmodelShape = `<!-- 父组件使用 -->
<CustomInput v-model="search" />

<!-- 等价于 -->
<CustomInput
  :model-value="search"
  @update:model-value="search = $event"
/>

<!-- 子组件内部 -->
<script setup lang="ts">
const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

function onChange(e: Event) {
  // 改变时把新值发出去，由父组件更新
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
<\/script>`

const vmodelComponentSim = `// 自定义组件上的 v-model = props + emit 的组合拳
// 模拟父子双方如何配合

function CustomInput(props, emitFn) {
  log('  子组件的 props.modelValue =', JSON.stringify(props.modelValue))
  return {
    // 用户输入时：子组件发出新值
    onInput: function (value) {
      emitFn('update:modelValue', value)
    }
  }
}

// 父组件
let search = ''

// 父组件"展开" v-model：
//   :model-value="search"
//   @update:model-value="search = $event"
function renderVmodel(input) {
  input.onInput(function (newVal) {
    search = newVal     // ← 父组件更新数据
    log('  父组件更新: search =', JSON.stringify(search))
  })
}

log('① <CustomInput v-model="search"> 展开为两个绑定：')
const input = CustomInput({ modelValue: '' }, function (e, v) {
  // 模拟事件分发：调用注册的 update 处理器
  handlers.forEach(function (h) { h(v) })
})
const handlers = []
renderVmodel({ onInput: function (cb) { handlers.push(cb) } })

log()
log('② 子组件触发输入:')
input.onInput('Vue')
input.onInput('Vue.js')

log()
log('✅ v-model 组件版 = 值进（modelValue）+ 事件出（update:modelValue）')`

const propDrilling = `// prop drilling vs provide/inject

// ---------- 场景：主题色要传给深层按钮 ----------
// 层级: App → Layout → Sidebar → ThemeButton

// 方式A：逐层 props 传递（prop drilling）
const theme = { color: '#42b883' }
// App 传给 Layout，Layout 传给 Sidebar，Sidebar 再传给 Button
// 中间两层"根本不用这个数据"，却必须跟着转发！
log('方式 A（props 逐层传）:')
log('  App → Layout: theme=', JSON.stringify(theme))
log('  Layout → Sidebar: theme=', JSON.stringify(theme), '（Layout 自己用不到）')
log('  Sidebar → ThemeButton: theme=', JSON.stringify(theme), '（同样用不到，纯转发）')
log('  → 层级一深，转发代码又多又噪音')

log()
log('方式 B（provide / inject）:')
// App 只 provide 一次，Button 直接 inject，中间层零感知
log('  App: provide("theme", { color: "#42b883" })')
log('  Layout: （完全不感知 theme 的存在）')
log('  Sidebar: （也不感知）')
log('  ThemeButton: inject("theme").color → #42b883  ← 直达')
log('  → 中间层零改动，最深处的组件直接拿')`

const globalStoreSim = `// 全局状态：兄弟组件共享同一份数据（模拟极简 store）

// 创建一份全局共享状态（Pinia 就是这套思路）
function createStore(initialState) {
  const state = JSON.parse(JSON.stringify(initialState))
  const listeners = []
  return {
    get state() { return state },
    set(key, value) {
      state[key] = value
      // 通知所有"订阅"了全局状态的组件
      listeners.forEach(function (l) { l(key, value) })
    },
    subscribe(fn) { listeners.push(fn) }
  }
}

// 全局购物车
const cartStore = createStore({ items: [], total: 0 })

// 组件 A：商品列表（购买）
function ProductList() {
  cartStore.subscribe(function (key, val) {
    if (key === 'total') log('  [商品列表] total 变了: ' + val + '（我只是展示，也被通知到）')
  })
  return {
    buy: function (name, price) {
      cartStore.set('items', cartStore.state.items.concat(name))
      cartStore.set('total', cartStore.state.total + price)
    }
  }
}

// 组件 B：购物车（展示）
function Cart() {
  cartStore.subscribe(function (key, val) {
    log('  [购物车] 收到更新：' + key + ' = ' + JSON.stringify(val))
  })
  return { get items() { return cartStore.state.items } }
}

log('① 创建全局 store，两个兄弟组件各自订阅：')
const productList = ProductList()
const cart = Cart()

log()
log('② 在商品列表里买两件：')
productList.buy('🍎', 3)
productList.buy('🍌', 2)

log()
log('✅ 兄弟组件不直接通信，而是"都读写同一个 store"')
log('   → 数据天然同步，组件之间零耦合')`
</script>