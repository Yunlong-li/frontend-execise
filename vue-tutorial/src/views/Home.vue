<template>
  <div>
    <h1 class="page-title">Vue 3 响应式前端框架</h1>
    <p class="page-subtitle">声明式渲染 · 组件化 · 组合式 API —— 把「数据变 → 界面变」这件事做成框架的核心</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 380"
        role="img"
        aria-label="Vue 3 知识地图：中心为 Vue 3，按核心机制、组件与复用、生命周期与通信、性能优化四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="380" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <rect
          v-for="(group, gi) in mapGroups"
          :key="'band-' + gi"
          x="548"
          :y="bandY(gi)"
          width="392"
          :height="bandH(gi)"
          rx="14"
          :fill="group.bg"
          opacity="0.7"
        />

        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.7"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 15"
            width="370"
            height="30"
            rx="15"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="14.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 23" width="154" height="46" rx="13" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="15"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="11"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#42b883" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >Vue 3</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#d9f5e9"
          font-size="12.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 Vue ===== -->
    <div class="highlight-box">
      <strong>什么是 Vue？</strong><br/>
      <strong>Vue = 渐进式响应式前端框架</strong>。它用<strong>声明式</strong>的方式描述界面：
      你只管声明「界面长什么样、数据从哪来」，当<strong>数据变化时，框架自动更新界面</strong>——不用手动操作 DOM。
      Vue 3 是 2020 年发布的重写版本，核心三大件：
      <strong>响应式系统</strong>（数据一变，用到它的地方自动更新）、<strong>模板编译器</strong>（把声明式模板变成高效的渲染函数）、
      <strong>组件系统</strong>（把界面拆成可复用的独立单元）。
    </div>

    <!-- ===== 声明式 vs 命令式 ===== -->
    <h2 class="section-title">🤔 Vue 解决什么问题：声明式 vs 命令式</h2>
    <div class="section-content">
      <p>用原生 JavaScript 更新界面，是<strong>命令式</strong>的：每一步「怎么改 DOM」都要你亲自动手。
      界面一复杂，到处都是 <code>getElementById</code>、<code>appendChild</code>、<code>textContent = ...</code>，代码又散又容易漏。</p>
      <p>Vue 的<strong>声明式</strong>写法：数据是唯一的「真相源」，界面由数据推导而来。数据变了，框架帮你算出
      DOM 该变成什么样并精确更新。下面对比同一个计数器的两种写法：</p>
    </div>

    <CodeRunner :initial-code="imperativeVsDeclarative" />

    <div class="highlight-box warning">
      <strong>⚠️ 关键理解：</strong>声明式不是「不用写逻辑」，而是把「更新 DOM」这件重复劳动交给框架。
      你只维护 <code>state</code>（状态），框架负责 <code>view = f(state)</code> 的同步。
      这也是 Vue/React 这类框架存在的根本原因。
    </div>

    <!-- ===== 核心概念关系 ===== -->
    <h2 class="section-title">🗺️ 核心概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>响应式系统</strong></td><td>数据变化时，自动通知所有「用到它」的地方重算/重渲染</td><td>ref / reactive / computed / watch</td></tr>
        <tr><td><strong>模板语法</strong></td><td>类 HTML 的声明式界面描述，编译成渲染函数</td><td>{{ }} 插值、v-if、v-for、v-model</td></tr>
        <tr><td><strong>组件体系</strong></td><td>界面拆成可复用单元，props 进、事件出</td><td>页面、按钮、表单、图表封装</td></tr>
        <tr><td><strong>组合式 API</strong></td><td>按逻辑关注点组织代码，用函数复用逻辑</td><td>useCounter、useFetch 等 composables</td></tr>
        <tr><td><strong>生命周期</strong></td><td>组件从创建到销毁的各个时机钩子</td><td>onMounted 取数、onUnmounted 清理</td></tr>
        <tr><td><strong>组件通信</strong></td><td>组件之间传递数据与事件的方式</td><td>props / emit / provide-inject / v-model</td></tr>
        <tr><td><strong>性能优化</strong></td><td>减少不必要的重渲染与计算</td><td>computed 缓存、shallowRef、虚拟列表</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>学习顺序建议：<strong>响应式系统 → 模板语法 → 组件体系 → 组合式 API → 生命周期 → 组件通信 → 性能优化</strong>。
      响应式系统是 Vue 的灵魂——搞懂它，后面的模板和组件全都是「自然长出来的」。</p>
    </div>

    <!-- ===== 一次渲染的旅程 ===== -->
    <h2 class="section-title">🔧 一次数据更新在 Vue 里怎么走</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="一次数据更新在 Vue 里的五个步骤：数据变化、依赖触发、重渲染调度、虚拟 DOM diff、精确打补丁"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="updateY(0)"
          x2="52"
          :y2="updateY(updateSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in updateSteps" :key="step.num">
          <rect
            x="88"
            :y="updateY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="updateY(i) - 31" width="6" height="62" rx="3" fill="#42b883" />
          <circle cx="52" :cy="updateY(i)" r="18" fill="#42b883" />
          <text
            x="52"
            :y="updateY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="updateY(i) - 9"
            dominant-baseline="central"
            fill="#166534"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="updateY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Vue 3 的路线是「<strong>数据驱动视图</strong>」——
      你维护状态，框架保证界面始终与状态一致。它的三个支点分别是
      「响应式」（数据怎么通知）、「模板」（界面怎么描述）、「组件」（功能怎么复用）。
      接下来 7 章逐一拆开看。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Vue 3 响应式前端框架
├─ ① 响应式系统
│  ├─ ref / reactive —— 让数据"可被观察"
│  ├─ effect / track / trigger —— 依赖收集与派发更新
│  ├─ computed —— 带缓存的计算值，依赖不变不重算
│  ├─ watch / watchEffect —— 侦听数据变化做副作用
│  └─ 模拟实现一个 30 行 mini 响应式
├─ ② 模板语法
│  ├─ {{ }} 插值、v-bind 动态属性
│  ├─ v-if / v-else / v-for —— 条件与列表渲染
│  ├─ v-on 事件、v-model 双向绑定（语法糖）
│  ├─ 模板 → 渲染函数 → VNode 的编译链路
│  └─ 指令的本质：编译期的标记 + 运行期的行为
├─ ③ 组件体系
│  ├─ 组件 = 可复用 UI 单元，props 进、事件出
│  ├─ 单文件组件 SFC：template + script + style
│  ├─ 插槽 slot —— 父组件注入子组件内容
│  ├─ 动态组件 <component :is> 与 keep-alive
│  └─ defineProps / defineEmits 编译宏
├─ ④ 组合式 API
│  ├─ <script setup> —— 最简的组件写法
│  ├─ ref / reactive / computed 在 setup 中组合
│  ├─ composables —— 用函数复用逻辑（useXxx）
│  ├─ provide / inject —— 依赖注入
│  └─ 对比 Options API：逻辑关注点聚合
├─ ⑤ 生命周期
│  ├─ 挂载：beforeMount → mounted
│  ├─ 更新：beforeUpdate → updated
│  ├─ 卸载：beforeUnmount → unmounted
│  ├─ onMounted 取数、onUnmounted 清理
│  └─ nextTick —— 等 DOM 更新完再干活
├─ ⑥ 组件通信
│  ├─ 父 → 子：props（单向数据流）
│  ├─ 子 → 父：emit 事件
│  ├─ v-model —— props + emit 的语法糖
│  ├─ 跨层级：provide / inject
│  └─ 全局共享：reactive + provide（极简 store）
└─ ⑦ 性能优化
   ├─ computed 缓存 vs 方法调用
   ├─ shallowRef / shallowReactive 减少深度代理
   ├─ v-for 的 key —— diff 的锚点
   ├─ 异步组件 defineAsyncComponent 按需加载
   ├─ 虚拟滚动：只渲染可视区
   └─ 性能分析思路：数据量 / 渲染频率 / 更新范围`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '核心机制', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '组件与复用', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '生命周期与通信', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '性能优化', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '响应式系统', group: 0 },
  { num: '②', label: '模板语法', group: 0 },
  { num: '③', label: '组件体系', group: 1 },
  { num: '④', label: '组合式 API', group: 1 },
  { num: '⑤', label: '生命周期', group: 2 },
  { num: '⑥', label: '组件通信', group: 2 },
  { num: '⑦', label: '性能优化', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 38 + i * 48
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40

const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2

const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)

const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 一次数据更新的旅程：纵向步骤轨道
const updateSteps = [
  { num: '1', title: '数据变化', desc: 'count.value = 1' },
  { num: '2', title: '依赖触发', desc: '响应式系统通知所有订阅者' },
  { num: '3', title: '重渲染调度', desc: '组件渲染函数重新执行（异步批量）' },
  { num: '4', title: '虚拟 DOM diff', desc: '对比新旧 VNode，找出差异' },
  { num: '5', title: '精确打补丁', desc: '只更新变化的 DOM 节点' },
]

const updateY = (i: number) => 60 + i * 76

const imperativeVsDeclarative = `// ============================================
// 命令式 vs 声明式：更新一个计数器的显示
// ============================================

// ---------- 命令式（原生 JS）----------
// 每一步都得手写"怎么改 DOM"
function imperativeIncrement() {
  var el = document.getElementById('counter')  // 找到元素
  var n = Number(el.textContent)               // 读当前值
  el.textContent = String(n + 1)               // 改文本
  // 如果还有其他 5 处显示这个数字……
  // 你还得再写 5 遍 getElementById + textContent
}

log('命令式：把"如何更新"写死在每一处调用点')
log('  → DOM 操作散落各处，改一处逻辑要改 N 处代码')

// ---------- 声明式（Vue 心智模型）----------
// 只维护"状态"，框架负责状态 → 界面 的同步
var state = { count: 0 }

// 一次"渲染"：根据当前状态算出界面内容
function render() {
  return '<div>计数: ' + state.count + '</div>'
}

log('')
log('声明式：')
log('  1. 修改状态（唯一的真相源）:')
state.count = state.count + 1
log('     state =', JSON.stringify(state))
log('  2. 界面由框架自动推导（view = f(state)）:')
log('     ' + render())
state.count = state.count + 1
log('  3. 再改状态')
log('     ' + render() + '   ← 界面自动跟着变')

log('')
log('📊 核心差异：Vue 里你几乎不写"DOM 操作"，')
log('   只写"状态怎么变"。同步界面是框架的活。')`
</script>