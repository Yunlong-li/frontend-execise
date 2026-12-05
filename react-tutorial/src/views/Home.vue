<template>
  <div>
    <h1 class="page-title">React 心智模型</h1>
    <p class="page-subtitle">UI = f(state) —— 用状态描述界面，而不是手动操作 DOM</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="React 知识地图：中心为 React 心智模型，按基础、核心、工程三个模块连接 6 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
          stroke-width="1.6"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="14"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#087ea4" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >React 心智模型</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#cffafe"
          font-size="11.5"
        >6 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 React ===== -->
    <div class="highlight-box">
      <strong>React 是什么？</strong><br/>
      React 是一个<strong>用于构建用户界面的 JavaScript 库</strong>（官方原话：a JavaScript library
      for building user interfaces）。注意是「库」不是「框架」——它只管视图层，
      路由、请求、状态管理都由生态里的其它库补上。<br/>
      它最核心的心智模型只有一行：<strong>UI = f(state)</strong>。界面是状态的函数，
      状态变了就重新调用这个函数，React 负责算出「哪里变了」并只改那一小部分真实 DOM。
    </div>

    <h2 class="section-title">🤔 三大特点：为什么大家选它</h2>
    <div class="section-content">
      <p><strong>1. 声明式（Declarative）。</strong>你描述「这个界面长什么样」，而不是「先拿到那个节点、
      再改它的 textContent、再加个 class」。状态变化后你只说一句 <code>setCount(1)</code>，
      剩下的交给 React。命令式写法最容易出的 bug 就是「漏了某个分支没同步」，
      声明式直接从根上消掉了这类 bug。</p>
      <p><strong>2. 组件化（Component）。</strong>把界面拆成一个个可以复用、可以独立测试、
      可以嵌套组合的单元。每个组件关心自己的 props 和 state，边界清晰。</p>
      <p><strong>3. 一次学习，随处编写（Learn Once, Write Anywhere）。</strong>同一套心智模型可以写
      Web（react-dom）、移动端（React Native）、桌面端（React Native for Windows/macOS）、
      甚至 Three.js 场景（react-three-fiber）。</p>
    </div>

    <CodeRunner :initial-code="uiIsFunctionOfState" />

    <div class="highlight-box">
      <strong>💡 关键认知：</strong>React 组件就是一个<strong>普通函数</strong>。给它同样的 props 和 state，
      它必须返回同样的 UI 描述。理解了「组件是函数」，后面所有优化（memo、useMemo、useCallback）
      都变成了一个朴素问题：<em>这个函数被不必要地重复调用了多少次？</em>
    </div>

    <!-- ===== 与 Vue 对照 ===== -->
    <h2 class="section-title">⚖️ 与 Vue 的差异速览</h2>
    <div class="section-content">
      <p>如果你已经看过本仓库的 Vue 教程，下面这张表能帮你快速完成迁移心智的对齐。
      <strong>两者都很好，差别主要在「谁来负责精确更新」。</strong></p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>React</th><th>Vue 3</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>视图描述</strong></td>
          <td>JSX —— JavaScript 的语法扩展，本质是函数调用</td>
          <td>SFC 模板 —— 一个受约束的 DSL，编译时静态分析</td>
        </tr>
        <tr>
          <td><strong>数据怎么变成视图</strong></td>
          <td><strong>显式</strong>：调用 <code>setState</code>，整个组件函数重新执行一遍</td>
          <td><strong>隐式</strong>：<code>ref</code>/<code>reactive</code> 自动追踪谁读了它，精确通知</td>
        </tr>
        <tr>
          <td><strong>更新粒度</strong></td>
          <td>默认以「组件」为单位重渲染，再靠 diff 缩小到 DOM 操作</td>
          <td>默认精确到「读取了该数据的那个 DOM 更新函数」</td>
        </tr>
        <tr>
          <td><strong>优化手段</strong></td>
          <td><strong>运行时</strong>调度：<code>memo</code> / <code>useMemo</code> / 并发特性 / React Compiler</td>
          <td><strong>编译时</strong>优化：静态提升、补丁标记（Patch Flags）、<code>v-once</code></td>
        </tr>
        <tr>
          <td><strong>状态不可变</strong></td>
          <td>必须换新引用（<code>[...arr, x]</code>），否则不更新</td>
          <td><code>reactive</code> 可以原地改（Proxy 能感知）</td>
        </tr>
        <tr>
          <td><strong>副作用</strong></td>
          <td><code>useEffect</code>，依赖数组由你手写，写漏了就是 bug</td>
          <td><code>watch</code> / <code>watchEffect</code>，依赖可自动收集</td>
        </tr>
        <tr>
          <td><strong>模板里能写什么</strong></td>
          <td>任意 JavaScript 表达式（因为就是 JS）</td>
          <td>受限的表达式 + 指令（<code>v-if</code> / <code>v-for</code>）</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 最容易踩的迁移坑：</strong>Vue 里 <code>arr.push(x)</code> 页面会自动更新；
      React 里<strong>不会</strong>，因为数组引用没变。React 要求你写
      <code>setArr([...arr, x])</code>。这不是设计失误，而是「让变化可被一个 <code>Object.is</code>
      比较检测到」的代价。第②页会重点讲。
    </div>

    <!-- ===== 现代 React 关键词 ===== -->
    <h2 class="section-title">🚀 React 18 / 19 时代的关键词</h2>
    <div class="section-content">
      <p>现在（2026 年）最新的稳定版是 <strong>React 19.2.x</strong>（19.0 于 2024-12 发布稳定版）。
      面试和文档里高频出现这几个词，先建立印象，后面各页会逐个展开。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>关键词</th><th>一句话解释</th><th>解决的问题</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>并发渲染</strong>（Concurrent Rendering）</td>
          <td>渲染可以被中断、丢弃、重排优先级（React 18 起默认开启）</td>
          <td>大列表输入卡顿：让紧急更新插队</td>
        </tr>
        <tr>
          <td><strong>Hooks</strong></td>
          <td>用函数而不是 class 表达状态与生命周期（React 16.8 起）</td>
          <td>逻辑复用难、<code>this</code> 混乱、相关逻辑被生命周期切碎</td>
        </tr>
        <tr>
          <td><strong>Server Components</strong>（RSC）</td>
          <td>组件在服务端渲染，产物里不带它的 JS</td>
          <td>首屏体积大、数据请求瀑布</td>
        </tr>
        <tr>
          <td><strong>Actions</strong></td>
          <td><code>&lt;form action={fn}&gt;</code> 直接接一个 async 函数，自带 pending / 错误处理</td>
          <td>表单提交要手写一堆 loading / error 状态</td>
        </tr>
        <tr>
          <td><strong>React Compiler</strong></td>
          <td>构建期自动插入记忆化，1.0 已于 2025-10 稳定</td>
          <td>手写 <code>useMemo</code> / <code>useCallback</code> 的心智负担</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>📌 版本锚点：</strong>React 19 带来 Actions、<code>use()</code>、<code>ref</code> 可直接当 prop、
      Server Components 稳定；React 19.2 又加了 <code>&lt;Activity&gt;</code>、
      <code>useEffectEvent</code> 等。<strong>截至目前没有 React 20</strong>。
      本教程所有代码默认 React 19，遇到 18 与 19 的差异会单独标注。
    </div>

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🏢 现实中拿它做什么</h2>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">后台管理系统 / 中后台</div>
        <p>表格、表单、权限、图表。组件复用度高、状态复杂，
        React + 组件库（Ant Design / MUI）是主流组合，也是国内岗位需求量最大的场景。</p>
      </div>
      <div class="card">
        <div class="card-title">组件库 / 设计系统</div>
        <p>React 的 <code>props.children</code> 与组合模型非常适合做「无样式的可组合组件」，
        比如 Radix UI、Headless UI 这类底座。</p>
      </div>
      <div class="card">
        <div class="card-title">跨端：React Native / 小程序</div>
        <p>同一套组件与 Hooks 心智写 iOS / Android / 鸿蒙 / 桌面端。
        做「一套代码多端跑」的团队收益最大。</p>
      </div>
      <div class="card">
        <div class="card-title">全栈 / 内容站：Next.js（RSC）</div>
        <p>Server Components 让数据在服务端取、组件在服务端渲染，
        客户端拿到的 JS 更少，电商详情页、内容站首屏明显更快。</p>
      </div>
    </div>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🧭 学习路径与前置知识</h2>
    <div class="section-content">
      <p><strong>推荐顺序：</strong>Home（建立心智）→ ① JSX 与渲染 → ② 组件与状态 →
      ③ Hooks 深入 → ④ 数据流与副作用 → ⑤ 性能优化 → ⑥ 状态管理与实战。
      ① ② 是地基，③ 是分水岭（Hooks 的「调用顺序」和「闭包快照」两个概念没吃透，
      后面会一直写 bug），④⑤⑥ 是工程化能力。</p>
      <p><strong>前置知识（务必先熟）：</strong></p>
    </div>

    <pre class="code-block">{{ prerequisites }}</pre>

    <div class="highlight-box error">
      <strong>🚨 别跳过这些：</strong>React 里 90% 的「玄学 bug」本质都是 JS 基础问题——
      闭包捕获了旧变量、数组方法返回了新数组却被忽略、解构时丢掉了引用。
      <strong>闭包</strong>和<strong>引用相等</strong>这两件事没搞懂，学 Hooks 会很痛苦。
      可以先看本仓库的 <code>prototype-event-tutorial</code> 和 <code>fp-tutorial</code> 补一下。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>React 是<strong>库</strong>不是框架；组件是<strong>函数</strong>；
      界面是<strong>状态的快照</strong>；<strong>数据向下流、事件向上走</strong>。
      一句话：<strong>别改 DOM，改状态。</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `React 知识体系
├─ ① JSX 与渲染
│  ├─ JSX 是 JavaScript 的语法扩展 ── 编译成 jsx() 调用，不是模板语言
│  ├─ 表达式插值 {} ── 只能放表达式，if/for 要用三元和 map
│  ├─ 条件渲染 ── 三元 / && 的「0 会被渲染出来」陷阱
│  ├─ 列表渲染 + key ── key 是兄弟节点的身份标识
│  ├─ 属性差异 ── className / htmlFor / style 传对象
│  ├─ Fragment 与自闭合标签
│  └─ 虚拟 DOM 与 Diff ── 同层比较、类型不同就重建、key 决定复用
│     └─ 应用场景：万行表格重排、拖拽排序列表
├─ ② 组件与状态
│  ├─ 函数组件（主流）/ 类组件（基本只剩 ErrorBoundary）
│  ├─ props 只读 ── 单向数据流的起点
│  ├─ useState ── 状态不可变，必须换新引用
│  ├─ 状态快照 ── 本轮渲染里 state 是固定值（新手最大的坑）
│  ├─ 函数式更新 ── setCount(c => c + 1)
│  ├─ 惰性初始化 ── useState(() => 昂贵计算())
│  ├─ 受控 / 非受控表单
│  └─ 状态提升 ── 兄弟共享状态提到共同父级
│     └─ 应用场景：购物车数量、Tab 切换、模态框开关
├─ ③ Hooks 深入
│  ├─ 两条铁律 ── 只在最顶层调用、只在函数组件/自定义 Hook 里调用
│  ├─ 为什么 ── React 内部靠「调用顺序」的链表匹配 state 与 Hook
│  ├─ useEffect ── 与外部系统同步（请求、订阅、定时器、手动改 DOM）
│  │  ├─ 依赖数组三形态 ── 不传 / [] / [deps]
│  │  └─ 清理函数 ── 下次执行前 + 卸载时调用
│  ├─ 闭包陷阱 stale closure ── 三种解法：写进依赖 / 函数式更新 / useRef
│  ├─ useRef ── 不触发重渲染的可变容器
│  ├─ useMemo / useCallback ── 缓存值 / 缓存函数引用，不是银弹
│  ├─ useReducer / useContext
│  ├─ 自定义 Hook ── useDebounce / useFetch
│  └─ React 19 新 Hook ── use / useOptimistic / useActionState / useTransition
├─ ④ 数据流与副作用
│  ├─ 单向数据流 ── 数据向下、事件向上
│  ├─ 数据获取演进史
│  │  ├─ useEffect + fetch ── 能跑，但有竞态、瀑布、无缓存
│  │  ├─ 竞态修复 ── AbortController / 顺序标记
│  │  ├─ TanStack Query / SWR ── 缓存、去重、重试、失效、乐观更新
│  │  └─ Server Components + Server Actions ── 数据在服务端取
│  ├─ 三态处理 ── loading / error / empty + Suspense + ErrorBoundary
│  ├─ Context 性能陷阱 ── value 每次新建 → 消费者全部重渲染
│  └─ React 19 Actions ── form action + useFormStatus + useOptimistic
├─ ⑤ 性能优化
│  ├─ 渲染两阶段 ── render（可打断）→ commit（同步改 DOM）
│  ├─ 重渲染三来源 ── 自身 state / 父组件重渲染 / Context value 变化
│  ├─ React.memo ── 浅比较 props；必须配 useCallback / useMemo 才有用
│  ├─ 常见误用 ── 到处 memo，比较成本超过渲染成本
│  ├─ 列表虚拟化 ── react-window 只渲染视口内的行
│  ├─ 代码分割 ── React.lazy + Suspense 按路由拆包
│  ├─ 并发特性 ── useTransition / useDeferredValue（调优先级，不是防抖节流）
│  └─ 测量 ── React DevTools Profiler：先测量再优化
└─ ⑥ 状态管理与实战
   ├─ 先分类再选型 ── 本地 / 跨组件 / 服务端 / URL / 表单
   ├─ 选型阶梯 ── useState → 状态提升 → Context+useReducer → Zustand / RTK
   ├─ Zustand ── create + selector 订阅，只有用到该值的组件重渲染
   ├─ Redux Toolkit ── slice / configureStore / Immer / RTK Query
   ├─ 服务端状态 ── TanStack Query：queryKey / 失效 / 乐观更新
   ├─ 实战 ── 待办清单 + 筛选 + 乐观更新 + 失败回滚
   └─ 生态全景 ── Next.js / React Router / Tailwind / RTL / Vite`

// 知识地图 SVG：中心 → 3 个模块 → 6 个章节
const mapGroups = [
  { name: '基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '核心', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '工程', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: 'JSX 与渲染', group: 0 },
  { num: '②', label: '组件与状态', group: 0 },
  { num: '③', label: 'Hooks 深入', group: 1 },
  { num: '④', label: '数据流与副作用', group: 1 },
  { num: '⑤', label: '性能优化', group: 2 },
  { num: '⑥', label: '状态管理与实战', group: 2 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
]

const leafY = (i: number) => 30 + i * 56
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 36
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

const prerequisites = `✅ 必须熟的 JavaScript 基础（React 天天用）
1. 闭包（Closure）
   - 函数记住它定义时所在的作用域
   - Hooks 的「快照」「stale closure」全是闭包问题
2. 引用相等（Reference Equality）
   - {} === {} 是 false；Object.is 是 React 判断「变没变」的唯一依据
   - 不可变更新：[...arr, x]、{ ...obj, k: v }
3. 数组方法
   - map / filter / reduce / find / some / every（列表渲染全靠它们）
   - 注意：push / splice / sort 会原地修改，React 里慎用
4. 解构与展开
   - const { id, name } = user；const [count, setCount] = useState(0)
   - props 传递 ……props、剩余参数 ……rest
5. this 与箭头函数
   - 函数组件里几乎不写 this，但读老代码（类组件）必须懂
6. Promise / async-await
   - useEffect 里发请求、Actions、Suspense 都建立在它之上
7. ES Module
   - import / export 的默认导出与具名导出`

const uiIsFunctionOfState = `// ============================================
// 演示：UI = f(state)
// 组件只是一个纯函数，把 state 映射成「UI 该长什么样」
// ============================================

// ---------- 先看命令式：你要亲手描述「怎么改」 ----------
const dom = { text: '', style: {}, ops: 0 }
function imperativeClick() {
  const next = Number(dom.text || 0) + 1
  if (dom.text !== String(next)) {
    dom.text = String(next)      // 手动改文本
    dom.ops++
  }
  // 业务需求：数字大于 0 时要加粗
  // ⚠️ 漏写这一句，界面就和数据不一致了 —— 这就是命令式的典型 bug
  dom.style.fontWeight = Number(dom.text) > 0 ? 'bold' : 'normal'
}
imperativeClick(); imperativeClick(); imperativeClick()
log('命令式三次点击后：', dom.text, '| 字体:', dom.style.fontWeight, '| 手动 DOM 操作:', dom.ops, '次')

// ---------- 再看声明式：UI = f(state) ----------
// 组件就是这样一个函数：给 state，返回 UI 描述
function CounterView(state) {
  return {
    tag: 'span',
    text: String(state.count),
    // 加粗规则写在「描述」里，不需要额外记着去同步
    style: { fontWeight: state.count > 0 ? 'bold' : 'normal' },
  }
}

// 纯函数性质：同样的输入，永远同样的输出（可以放心缓存、放心比较）
const viewA = CounterView({ count: 3 })
const viewB = CounterView({ count: 3 })
log('')
log('f({count:3}) 两次结果完全一致：', JSON.stringify(viewA) === JSON.stringify(viewB))

// 状态变了，重新调用 f 即可，你从不需要说「怎么改」
log('')
log('count = 0 ->', CounterView({ count: 0 }))
log('count = 1 ->', CounterView({ count: 1 }))
log('count = 5 ->', CounterView({ count: 5 }))

log('')
log('✅ 状态是唯一数据源，视图是状态的函数。')
log('   这就是 React 的全部核心：改状态，然后让 React 重新调用 f。')`
</script>
