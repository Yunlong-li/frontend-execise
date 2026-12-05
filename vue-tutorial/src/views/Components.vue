<template>
  <div>
    <h1 class="page-title">组件体系</h1>
    <p class="page-subtitle">把界面拆成可复用的独立单元 —— props 进、事件出、插槽自由组合</p>

    <!-- ===== 组件是什么 ===== -->
    <h2 class="section-title">🧩 组件：界面复用的最小单元</h2>
    <div class="section-content">
      <p>一个页面可以拆成多个<strong>组件</strong>：每个组件有自己的模板、样式和逻辑，
      通过明确的接口（<code>props</code> 进、<code>emit</code> 出）与外部协作。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 220"
        role="img"
        aria-label="单向数据流：父组件 App.vue 通过 props 把数据传给子组件 Card.vue，子组件再通过 emit 事件通知父组件"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="vue-comp-props-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#42b883" />
          </marker>
          <marker id="vue-comp-emit-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#2563eb" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="220" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <g v-for="(node, i) in flowNodes" :key="'node-' + i">
          <rect
            :x="node.x"
            y="64"
            width="240"
            height="80"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 120"
            y="96"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="16"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 120"
            y="118"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.subText"
            font-size="12.5"
          >{{ node.sub }}</text>
        </g>

        <g v-for="(arrow, i) in flowArrows" :key="'arrow-' + i">
          <path
            :d="arrow.d"
            fill="none"
            :stroke="arrow.color"
            stroke-width="1.8"
            stroke-opacity="0.7"
            :marker-end="'url(#' + arrow.marker + ')'"
          />
          <text
            :x="arrow.labelX"
            y="86"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="arrow.color"
            font-size="12"
            font-weight="600"
          >{{ arrow.label }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box">
      <strong>🔑 单向数据流：</strong>数据只能从<strong>父 → 子</strong>传（props），
      子组件<strong>不能修改 props</strong>。子组件想通知父组件，只能通过<strong>事件（emit）</strong>。
      这条规则保证了数据流可预测——界面出问题，向上找来源即可。
    </div>

    <!-- ===== SFC 结构 ===== -->
    <h2 class="section-title">📦 单文件组件（SFC）：三位一体</h2>
    <pre class="code-block">{{ sfcShape }}</pre>

    <div class="section-content">
      <p>SFC 中 <code>script setup</code> 是 Vue 3 推荐的写法：里面的顶层变量/函数会自动暴露给模板，无需 return。
      <code>defineProps</code> 和 <code>defineEmits</code> 是<strong>编译宏</strong>（只在 SFC 里可用），用于声明组件的对外接口。</p>
    </div>

    <!-- ===== props 的收集与校验 ===== -->
    <h2 class="section-title">📥 props：组件接收外部数据</h2>
    <div class="section-content">
      <p>组件通过 <code>defineProps</code> 声明要接收哪些数据，父组件用「类似 HTML 属性」的方式传入。
      模拟一下 props 的收集与使用规则：</p>
    </div>

    <CodeRunner :initial-code="propsSim" />

    <!-- ===== 插槽 ===== -->
    <h2 class="section-title">🔌 插槽 slot：父组件注入子组件内容</h2>
    <div class="section-content">
      <p>props 传「数据」，插槽传「内容（模板）」。
      子组件在模板里留一个 <code>&lt;slot&gt;</code> 占位，父组件把具体内容塞进去——这是「布局组件」的核心手段：</p>
    </div>

    <pre class="code-block">{{ slotShape }}</pre>

    <div class="section-content">
      <p>插槽让「壳子」和「内容」解耦：<code>Card</code> 只负责外框样式，内容由使用它的地方决定。模拟插槽机制：</p>
    </div>

    <CodeRunner :initial-code="slotSim" />

    <div class="highlight-box warning">
      <strong>⚠️ props vs slot 别混淆：</strong>props 传的是「值」（字符串、数字、对象、函数），
      slot 传的是「界面片段」（模板/元素）。一个组件既能接收 props 又能留插槽，两者不冲突。
    </div>

    <!-- ===== 动态组件 ===== -->
    <h2 class="section-title">🔀 动态组件 &amp; keep-alive</h2>
    <div class="section-content">
      <p><code>&lt;component :is="compName"&gt;</code> 让「用哪个组件」本身变成一个数据——非常适合 Tab 切换。
      <code>&lt;keep-alive&gt;</code> 包裹后，切换时组件<strong>不会销毁</strong>，而是缓存起来（保住状态、不重复渲染）。</p>
    </div>

    <CodeRunner :initial-code="dynamicComponentSim" />

    <!-- ===== 子组件发事件 ===== -->
    <h2 class="section-title">📤 emit：子组件通知父组件</h2>
    <div class="section-content">
      <p>子组件通过 <code>emit('事件名', 载荷)</code> 通知父组件。模拟「子 → 父」的通知链路：</p>
    </div>

    <CodeRunner :initial-code="emitSim" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>组件 = 「<strong>props 进（数据）、emit 出（事件）、slot 填（内容）</strong>」。
      三件事想清楚，一个组件的接口就设计完了；SFC 用一个文件把模板、逻辑、样式装在一起。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 单向数据流：父组件 → props → 子组件 → emit → 父组件
const flowNodes = [
  { x: 40, title: '父组件', sub: 'App.vue', bg: '#e9f8f1', border: '#a7e3c8', text: '#166534', subText: '#2f9e68' },
  { x: 360, title: '子组件', sub: 'Card.vue', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', subText: '#2563eb' },
  { x: 680, title: '父组件', sub: 'App.vue', bg: '#e9f8f1', border: '#a7e3c8', text: '#166534', subText: '#2f9e68' },
]

const flowArrows = [
  { d: 'M 280 104 C 310 104, 330 104, 356 104', color: '#42b883', marker: 'vue-comp-props-arrow', label: 'props 数据', labelX: 318 },
  { d: 'M 600 104 C 630 104, 650 104, 676 104', color: '#2563eb', marker: 'vue-comp-emit-arrow', label: 'emit 事件', labelX: 638 },
]

const sfcShape = `<!-- Card.vue —— 单文件组件三部分 -->
<template>
  <div class="card">
    <h2>{{ title }}</h2>          <!-- 模板 -->
    <slot />                       <!-- 插槽：父组件塞内容 -->
    <button @click="onClick">点我</button>
  </div>
</template>

<script setup lang="ts">
// 脚本：props（接收的数据）+ emit（发出的事件）
const props = defineProps<{
  title: string
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()

function onClick() {
  emit('click')   // 通知父组件
}
<\/script>

<style scoped>
.card { border: 1px solid #eee; padding: 16px; }  <!-- 样式 -->
</style>`

const propsSim = `// props 的收集与单向数据流（模拟）

// 一个"子组件"接收 props
function Card(props) {
  // 子组件只能"读" props，不能改
  log('Card 组件收到 props:', JSON.stringify(props))
  log('  渲染标题:', props.title, '| 价格:', props.price)
}

// 父组件传入数据
const parentState = {
  title: '🎧 无线耳机',
  price: 299,
}

log('父组件渲染 <Card :title="..." :price="...">')
Card(parentState)   // 收集：父传入 → 子读取

log()
log('❌ 子组件试图修改 props（被禁止的行为）:')
log('  props.title = "xxx" → 触发警告，且不改动父组件')
log('  → 子组件想要变化，只能 emit 事件让父去改')

log()
log('✅ 规则：父组件是数据唯一归属方，')
log('   改了父的状态，响应式自动把新 props 推到子组件')`

const slotShape = `<!-- 壳子组件：只留占位，不管内容 -->
<!-- BaseCard.vue -->
<template>
  <div class="base-card">
    <div class="header"><slot name="header">默认标题</slot></div>
    <div class="body"><slot>默认内容</slot></div>
  </div>
</template>

<!-- 使用处 -->
<BaseCard>
  <template #header>我的卡片</template>
  <p>这里是具体内容，由父组件决定</p>
</BaseCard>`

const slotSim = `// 插槽机制模拟：壳子 + 内容 分离
function BaseCard(content, slotContent) {
  // 壳子负责结构
  return {
    header: '┌─ ' + content + ' ─┐',
    body: '│ ' + (slotContent || '（默认内容: 父组件没传）') + ' │',
  }
}

log('① 父组件往里塞内容：')
const cardA = BaseCard('我的卡片', '我是正文，父组件决定的')
log('   ' + cardA.header)
log('   ' + cardA.body)

log()
log('② 父组件不塞内容 → 用默认值：')
const cardB = BaseCard('空卡片')
log('   ' + cardB.header)
log('   ' + cardB.body)

log()
log('✅ 插槽 = 组件留给父组件的"内容注入点"')
log('   → 同一个壳子可以被各种内容复用（布局组件的基础）')`

const dynamicComponentSim = `// 动态组件：用数据决定"渲染哪个组件"
const components = {
  Home: function () { return '🏠 Home 页面' },
  About: function () { return 'ℹ️ About 页面' },
  Contact: function () { return '📞 Contact 页面' },
}

// :is="current" —— current 是数据，变了组件就切换
let current = 'Home'
log('当前: <component :is="' + current + '">')
log('  渲染 →', components[current]())

current = 'About'
log('切换: <component :is="' + current + '">')
log('  渲染 →', components[current]())

log()
log('加上 <keep-alive> 后的区别：')
log('  普通切换：旧组件销毁、新组件挂载（状态丢失、重新渲染）')
log('  keep-alive：组件缓存起来，切回来状态还在')
log()
log('  ⭐ 适合：Tab 切换、列表详情来回跳、表单草稿保活')`

const emitSim = `// emit 机制模拟：子组件通知父组件
// 父组件
const state = {
  count: 0,
  logs: [],
}

function handleIncrement(newVal) {
  // 父组件决定如何处理事件
  state.count = newVal
  log('  父组件 @increment 收到事件，count =', state.count)
}

// 子组件 "CounterButton"
function CounterButton() {
  return {
    template: '<button>点击</button>',
    // 子组件不直接改父数据，只"发出事件"
    click: function () {
      emit('increment', state.count + 1)
    }
  }
}

// 简单的事件发射器
function emit(eventName, payload) {
  log('  子组件 emit("' + eventName + '", ' + payload + ')')
  if (eventName === 'increment') handleIncrement(payload)
}

log('渲染 <CounterButton @increment="handleIncrement"/>')
const btn = CounterButton()
btn.click()    // 模拟点击
btn.click()    // 再点一次

log()
log('✅ 子组件不懂业务，父组件决定怎么响应')
log('   → 职责分离：子管交互，父管数据')`
</script>