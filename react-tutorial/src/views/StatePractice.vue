<template>
  <div>
    <h1 class="page-title">⑥ 状态管理与实战</h1>
    <p class="page-subtitle">先分类再选型 —— Zustand / Redux Toolkit / TanStack Query 各自的地盘</p>

    <!-- ===== 先分类 ===== -->
    <h2 class="section-title">🗂️ 第一步不是选库，是给状态分类</h2>
    <div class="section-content">
      <p>这是本页最重要的心智。绝大多数「状态管理选型之争」之所以吵不出结果，是因为
      大家在用同一个工具解决<strong>五种完全不同的问题</strong>。
      正确做法是先分清你的状态属于哪一类，<strong>不同类型的正确答案不一样</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>例子</th><th>正确答案</th><th>不要用什么</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>本地状态</strong>（Local）</td>
          <td>模态框开关、Tab 选中项、输入框草稿、折叠面板</td>
          <td><code>useState</code> / <code>useReducer</code>，就近放在组件里</td>
          <td>全局 store（把 UI 状态放全局是最常见的过度设计）</td>
        </tr>
        <tr>
          <td><strong>跨组件共享状态</strong>（Shared）</td>
          <td>登录用户、权限、主题、购物车、多步骤表单</td>
          <td>状态提升 → Context + useReducer → Zustand / Redux Toolkit</td>
          <td>层层 props 透传（prop drilling）</td>
        </tr>
        <tr>
          <td><strong>服务端状态</strong>（Server State）</td>
          <td>订单列表、商品详情、用户信息、统计数据</td>
          <td><strong>TanStack Query / SWR</strong>（缓存 + 失效 + 重试）</td>
          <td>塞进 Redux / Zustand —— 你会亲手实现一个残缺的缓存库</td>
        </tr>
        <tr>
          <td><strong>URL 状态</strong>（URL State）</td>
          <td>当前页码、筛选条件、排序字段、搜索关键词、Tab</td>
          <td>放进 query string（<code>useSearchParams</code>）</td>
          <td>放组件 state（刷新丢失、分享链接无效、无法前进后退）</td>
        </tr>
        <tr>
          <td><strong>表单状态</strong>（Form State）</td>
          <td>字段值、校验错误、脏标记、提交中</td>
          <td>react-hook-form / TanStack Form（大表单）；<code>useState</code>（小表单）</td>
          <td>手写一大堆 <code>useState</code> + 校验函数</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 三条最容易踩的分类错误：</strong><br/>
      <strong>① 把 URL 状态塞进组件 state</strong>：用户按浏览器后退就乱了，把链接发给同事也打不开同一页。<br/>
      <strong>② 把服务端数据塞进 Redux</strong>：你要自己实现缓存过期、并发去重、后台刷新——
      写到最后就是一个更难维护的 React Query。<br/>
      <strong>③ 把本地 UI 状态提升到全局</strong>：一个模态框的开关放进全局 store，
      结果任何地方都能改它，调试时根本不知道是谁打开的。
    </div>

    <!-- ===== 选型阶梯 ===== -->
    <h2 class="section-title">🪜 选型阶梯：从下往上走，别跳级</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 424"
        role="img"
        aria-label="选型阶梯：useState → 状态提升 → Context + useReducer → Zustand / Jotai → Redux Toolkit"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="424" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="ladderY(0)" x2="52" :y2="ladderY(ladderSteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />
        <g v-for="(step, i) in ladderSteps" :key="step.num">
          <rect x="88" :y="ladderY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="ladderY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="ladderY(i)" r="18" :fill="step.color" />
          <text x="52" :y="ladderY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="ladderY(i) - 9" dominant-baseline="central" :fill="step.text" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="ladderY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p><strong>阶梯的使用原则：能从下一级解决，就不要升到上一级。</strong>
      每升一级都带来新的成本（抽象、样板代码、调试复杂度）。
      很多团队一上来就上 Redux，最后发现 80% 的状态其实本来就是局部的。</p>
    </div>

    <pre class="code-block">{{ ladderCode }}</pre>

    <h2 class="section-title">🐻 Zustand：中大型应用的首选</h2>
    <div class="section-content">
      <p>Zustand（德语「状态」）是目前 React 社区最受欢迎的轻量状态库，
      核心只有三个 API：<code>create</code> 建 store、<code>getState</code>/<code>setState</code> 读写、
      <code>useStore(selector)</code> 订阅。<strong>它的杀手锏是「按 selector 精确订阅」</strong>——
      组件只在自己关心的那部分状态变化时重渲染，天然绕开了 Context 的
      「value 一变全量重渲染」问题。</p>
    </div>

    <pre class="code-block">{{ zustandCode }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么 selector 这么关键？</strong>
      <code>useStore(s =&gt; s.count)</code> 只订阅 <code>count</code> 这一个值，
      store 里别的字段怎么变都跟这个组件无关。这就是为什么 Zustand
      <strong>不需要 Provider、不需要 useMemo 包 value、不需要担心全树重渲染</strong>。
      对比第④页那个 Context 性能陷阱，你会发现 Zustand 其实是在
      「把 Context 拆成无数个只有一个字段的小 Context」。
    </div>

    <h2 class="section-title">🔴 Redux Toolkit（RTK）：团队规范与复杂业务</h2>
    <div class="section-content">
      <p>老 Redux 的样板代码（action type、action creator、reducer 三件套写一遍）劝退了很多人。
      <strong>Redux Toolkit 是官方推荐的现代写法</strong>，用 <code>createSlice</code> 把三者合成一个，
      内部用 Immer 让你可以「像原地改一样写 reducer」。</p>
      <p>什么时候还值得上 RTK？<strong>① 大型团队需要统一的数据流规范；
      ② 状态迁移逻辑复杂、需要严格可预测；③ 需要 DevTools 时间旅行调试；
      ④ 需要成熟的中间件生态（持久化、日志、埋点）。</strong>
      如果只是「共享几个值」，Zustand 更划算。</p>
    </div>

    <pre class="code-block">{{ rtkCode }}</pre>

    <h2 class="section-title">🗃️ 服务端状态：TanStack Query 的地盘</h2>
    <div class="section-content">
      <p>再强调一遍这条分界线，它是现代 React 状态管理最重要的划分：
      <strong>「我拥有的状态」和「我借来的状态」要分开管。</strong></p>
      <p>服务端数据是<strong>借来的</strong>——你不知道它什么时候过期，也不知道别人有没有改它。
      把它塞进 Redux 意味着你要亲手实现：什么时候重新请求、两个组件同时要怎么办、
      失败重试几次、返回旧页面用不用缓存、怎么知道数据脏了……这些正是
      TanStack Query 已经做好的事。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>对比项</th><th>Redux / Zustand（客户端状态）</th><th>TanStack Query（服务端状态）</th></tr>
      </thead>
      <tbody>
        <tr><td>数据的「归属」</td><td>客户端自己拥有，唯一的真相源</td><td>服务端拥有，客户端只是缓存</td></tr>
        <tr><td>获取方式</td><td>同步读取，永远在内存里</td><td>异步获取，可能失败、可能过期</td></tr>
        <tr><td>失效策略</td><td>不需要（自己改的自己知道）</td><td>核心问题：staleTime、失效、重取</td></tr>
        <tr><td>典型内容</td><td>用户会话、主题、购物车、权限</td><td>列表、详情、分页、无限滚动</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ tanstackAsState }}</pre>

    <!-- ===== 状态库对比 ===== -->
    <h2 class="section-title">📊 状态库横向对比</h2>

    <table class="data-table">
      <thead>
        <tr><th>库</th><th>心智模型</th><th>体积（gzip）</th><th>学习曲线</th><th>适用场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Zustand</strong></td>
          <td>一个可订阅的对象 + selector</td>
          <td>~1.2 KB</td>
          <td>极低</td>
          <td>中大型应用、想快速替换 Context<br/>90% 的项目首选</td>
        </tr>
        <tr>
          <td><strong>Redux Toolkit</strong></td>
          <td>单向数据流：dispatch(action) → reducer → 新 state</td>
          <td>~13 KB</td>
          <td>中高</td>
          <td>大型团队、复杂业务、要 DevTools 时间旅行</td>
        </tr>
        <tr>
          <td><strong>Jotai</strong></td>
          <td>原子化：每个 atom 一个独立的最小状态单元</td>
          <td>~4 KB</td>
          <td>低</td>
          <td>状态天然碎片化、需要大量派生状态（derived atom 很强）</td>
        </tr>
        <tr>
          <td><strong>Valtio</strong></td>
          <td>Proxy 可变对象，像写普通 JS 一样改</td>
          <td>~3 KB</td>
          <td>低</td>
          <td>从 Vue / MobX 迁过来，习惯可变写法</td>
        </tr>
        <tr>
          <td><strong>MobX</strong></td>
          <td>响应式：observable + 自动追踪依赖</td>
          <td>~16 KB</td>
          <td>中</td>
          <td>老项目、喜欢 Vue 式自动追踪的团队</td>
        </tr>
        <tr>
          <td><strong>TanStack Query</strong></td>
          <td>服务端状态缓存（不是通用 store）</td>
          <td>~13 KB</td>
          <td>低</td>
          <td>与上面任何一个搭配使用，<strong>必装</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 实际项目里的常见组合：</strong>
      <strong>Zustand（客户端状态）+ TanStack Query（服务端状态）+ URL 参数（筛选分页）</strong>。
      这三件套能覆盖 95% 的需求，总体积还不到 30KB。
      别再把所有东西都塞进一个 Redux store 了。
    </div>

    <!-- ===== 实战 ===== -->
    <h2 class="section-title">🛠️ 实战：待办清单 + 筛选 + 乐观更新</h2>
    <div class="section-content">
      <p>把前面所有知识串起来做一个完整功能。先拆解状态属于哪一类：</p>
      <p>· <strong>todos（服务端状态）</strong>——数据在服务器，本地只是缓存 → TanStack Query
      <br/>· <strong>filter（URL 状态）</strong>——要能分享链接、能前进后退 → <code>useSearchParams</code>
      <br/>· <strong>draft（本地状态）</strong>——输入框草稿，只有这个组件用 → <code>useState</code>
      <br/>· <strong>提交中 / 错误提示</strong>——跟着 mutation 走，不用单独存</p>
    </div>

    <pre class="code-block">{{ todoApp }}</pre>

    <div class="highlight-box success">
      <strong>✅ 乐观更新的三个必备动作：</strong>
      <strong>① 先改缓存</strong>（立刻看到效果）→
      <strong>② 记住旧值</strong>（回滚用）→
      <strong>③ 失败回滚 + 最终对齐</strong>（<code>onError</code> 还原、<code>onSettled</code> 失效重取）。
      少了第 ③步，网络抖动时用户的界面就会和服务器永久不一致——
      这是乐观更新最常见的翻车点。
    </div>

    <h2 class="section-title">🌐 React 生态全景</h2>

    <table class="data-table">
      <thead>
        <tr><th>领域</th><th>主流选择</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>全栈框架</strong></td><td>Next.js / Remix（React Router）/ Astro</td><td>Next.js 是事实标准，App Router + RSC 是现在的主流方向</td></tr>
        <tr><td><strong>路由</strong></td><td>React Router / TanStack Router</td><td>SPA 用 React Router；TanStack Router 的类型安全路由很受欢迎</td></tr>
        <tr><td><strong>数据请求</strong></td><td>TanStack Query / SWR</td><td>已在上文详述</td></tr>
        <tr><td><strong>状态管理</strong></td><td>Zustand / Redux Toolkit / Jotai</td><td>见上表</td></tr>
        <tr><td><strong>样式</strong></td><td>Tailwind CSS / CSS Modules / styled-components</td><td>Tailwind 是当前最主流；styled-components 已进入维护模式</td></tr>
        <tr><td><strong>UI 组件库</strong></td><td>shadcn/ui / Ant Design / MUI / Radix UI</td><td>国内中后台首选 Ant Design；shadcn/ui 是「复制源码」模式的新潮流</td></tr>
        <tr><td><strong>表单</strong></td><td>react-hook-form / TanStack Form</td><td>大表单必用</td></tr>
        <tr><td><strong>测试</strong></td><td>Vitest + React Testing Library / Playwright</td><td>RTL 测「用户能看到什么」，Playwright 测端到端流程</td></tr>
        <tr><td><strong>构建</strong></td><td>Vite / Next.js（Turbopack）</td><td>库和 SPA 用 Vite；全栈用 Next.js 自带构建</td></tr>
        <tr><td><strong>跨端</strong></td><td>React Native / Expo / Taro</td><td>一套心智写多端</td></tr>
      </tbody>
    </table>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：手写迷你 store + selector 订阅</h2>
    <div class="section-content">
      <p>下面这段代码实现一个完整的迷你 store：
      <code>createStore</code> 返回 <code>getState / setState / subscribe</code>，
      再实现「带 selector 的订阅」——<strong>只有当 selector 的返回值变了，
      订阅者才会收到通知</strong>。然后对比「整树订阅」和「按 selector 订阅」
      在三次状态变化中的重渲染次数。</p>
    </div>

    <CodeRunner :initial-code="miniStore" />

    <div class="highlight-box success">
      <strong>🧠 全册记忆口诀：</strong>
      <strong>别改 DOM，改状态</strong>（UI = f(state)）；
      <strong>key 用 id 不用 index</strong>；<strong>state 换新引用</strong>、
      <strong>快照里的值不会变</strong>；Hook <strong>只在顶层</strong>调、
      依赖<strong>不许撒谎</strong>；effect 里的 state 是<strong>那一次的快照</strong>；
      请求必防<strong>竞态</strong>；<strong>父渲染子必渲染</strong>，memo 要配 useCallback；
      <strong>先分类再选型</strong>——本地归 useState、共享归 Zustand、
      服务端归 TanStack Query、筛选归 URL；
      <strong>先测量，再优化</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 选型阶梯：纵向步骤轨道
const ladderSteps = [
  { num: '1', title: '① useState', desc: '单个组件', color: '#087ea4', text: '#05566e' },
  { num: '2', title: '② 状态提升', desc: '两三个兄弟', color: '#087ea4', text: '#05566e' },
  { num: '3', title: '③ Context + useReducer', desc: '少量跨层级、低频变化', color: '#087ea4', text: '#05566e' },
  { num: '4', title: '④ Zustand / Jotai', desc: '中大型应用', color: '#087ea4', text: '#05566e' },
  { num: '5', title: '⑤ Redux Toolkit', desc: '团队规范 / 复杂业务', color: '#087ea4', text: '#05566e' },
]
const ladderY = (i: number) => 60 + i * 76

const ladderCode = `// ============================================
// 台阶 ①：useState —— 状态只在这一个组件里用
// ============================================
function Modal() {
  const [open, setOpen] = useState(false)      // 别的组件永远不需要知道它开没开
  return <><button onClick={() => setOpen(true)}>打开</button>{open && <Dialog />}</>
}
// 判断标准：只有一个组件（或它的直接子组件）读这个值 -> 就用 useState

// ============================================
// 台阶 ②：状态提升 —— 两三个兄弟共享
// ============================================
function Tabs() {
  const [active, setActive] = useState('all')   // 提到共同父级
  return (
    <>
      <TabBar active={active} onChange={setActive} />
      <TabPanel active={active} />
    </>
  )
}
// 判断标准：2~3 个相邻组件共享 -> 提升到最近共同祖先，别再往上

// ============================================
// 台阶 ③：Context + useReducer —— 少量跨层级、低频变化
// ============================================
const ThemeContext = createContext(null)

function ThemeProvider({ children }) {
  const [theme, dispatch] = useReducer(themeReducer, 'light')
  // ⚠️ 必须 useMemo 包住 value，否则每次渲染都让所有消费者重渲染
  const value = useMemo(() => ({ theme, dispatch }), [theme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
// 判断标准：跨层级（要穿过好几层） + 变化频率低（主题、语言、用户信息）

// ============================================
// 台阶 ④：Zustand —— 中大型应用，需要精确订阅
// ============================================
// 见下文完整代码
// 判断标准：多个模块共享 + 变化频繁 + 需要避免全量重渲染

// ============================================
// 台阶 ⑤：Redux Toolkit —— 团队规范 / 复杂业务 / 需要时间旅行调试
// ============================================
// 见下文完整代码
// 判断标准：状态迁移逻辑复杂（多处联动）、团队需要统一规范、要 DevTools

// ============================================
// 🚫 不在阶梯上的第六级：把 UI 状态放全局
// ============================================
// const useGlobalStore = create(() => ({
//   modalOpen: false,          // ❌ 只有一个组件关心它
//   activeTab: 'all',          // ❌ 应该放 URL 或就近 state
//   inputDraft: '',            // ❌ 只在输入框组件里用
// }))
// 全局状态越多，能改它的地方就越多，调试时越难定位「是谁改的」。`

const zustandCode = `// ============ store/todoStore.js ============
import { create } from 'zustand'

export const useTodoStore = create((set, get) => ({
  // ---------- state ----------
  todos: [],
  loading: false,

  // ---------- actions ----------
  // set 是「合并式」更新：只写要改的字段
  addTodo: (text) => set(state => ({
    todos: [...state.todos, { id: Date.now(), text, done: false }]
  })),

  toggleTodo: (id) => set(state => ({
    todos: state.todos.map(t => t.id === id ? { ...t, done: !t.done } : t)
  })),

  removeTodo: (id) => set(state => ({
    todos: state.todos.filter(t => t.id !== id)
  })),

  // get() 读最新 state —— 等价于 React 里的「函数式更新」
  clearDone: () => set({ todos: get().todos.filter(t => !t.done) }),
}))

// ============ 组件里用：关键是 selector ============
function TodoCount() {
  // ✅ 只订阅「数量」这一个派生值。
  //    别的字段怎么变都跟这个组件无关，不会重渲染。
  const count = useTodoStore(s => s.todos.length)
  return <span>共 {count} 项</span>
}

function TodoList() {
  // ✅ 只订阅 todos 和 toggleTodo。loading 变化不会影响它。
  const todos = useTodoStore(s => s.todos)
  const toggle = useTodoStore(s => s.toggleTodo)      // action 的引用永远稳定
  return (
    <ul>
      {todos.map(t => (
        <li key={t.id} onClick={() => toggle(t.id)}
            style={{ textDecoration: t.done ? 'line-through' : 'none' }}>
          {t.text}
        </li>
      ))}
    </ul>
  )
}

// ❌ 反面写法：订阅了整个 store
function BadComponent() {
  const store = useTodoStore()          // 任何一个字段变化都重渲染这个组件
  return <div>{store.todos.length}</div>
}

// ============ 派生状态用 selector 算，不要另存一份 ============
function UndoneList() {
  // ✅ 直接算：只在结果真的变了（数组引用变了）时才重渲染
  const undone = useTodoStore(s => s.todos.filter(t => !t.done))
  // ⚠️ 注意：filter 每次都返回新数组，所以这个组件实际上每次 store 变化都会渲染。
  //    要真正精确，请用 useShallow 做浅比较：
  //    const undone = useTodoStore(useShallow(s => s.todos.filter(t => !t.done)))
  return <ul>{undone.map(t => <li key={t.id}>{t.text}</li>)}</ul>
}

// ============ 在组件外读写（路由守卫、请求拦截器里很有用）============
const { todos, addTodo } = useTodoStore.getState()      // 读一次快照
useTodoStore.setState({ loading: true })                // 直接写
useTodoStore.subscribe(state => console.log('变了:', state.todos))
// 这个 API 让 Zustand 在「非组件」环境里也能用，这是 Redux 那种
// 「必须 dispatch」的模型做不到的便利。

// ============ 持久化中间件（保存到 localStorage）============
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      add: (item) => set(s => ({ items: [...s.items, item] })),
    }),
    { name: 'cart-storage' }        // localStorage 的 key
  )
)
// 刷新页面购物车还在 —— 三行代码搞定，不用手写 useEffect + localStorage 同步。`

const rtkCode = `// ============ store/todosSlice.js ============
import { createSlice, configureStore, createAsyncThunk } from '@reduxjs/toolkit'

// 异步操作：createAsyncThunk 自动生成 pending / fulfilled / rejected 三种 action
export const fetchTodos = createAsyncThunk('todos/fetchTodos', async (userId) => {
  const res = await fetch('/api/todos?userId=' + userId)
  return res.json()
})

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], status: 'idle', error: null },

  // createSlice 内部用 Immer：可以「像原地改一样」写，产出的仍是不可变新对象
  reducers: {
    addTodo: (state, action) => {
      state.items.push({ id: Date.now(), text: action.payload, done: false })  // ✅ 可以 push
    },
    toggleTodo: (state, action) => {
      const todo = state.items.find(t => t.id === action.payload)
      if (todo) todo.done = !todo.done                                            // ✅ 可以直接改
    },
    removeTodo: (state, action) => {
      state.items = state.items.filter(t => t.id !== action.payload)
    },
  },

  // 在 extraReducers 里响应异步 action
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending,   (state) => { state.status = 'loading' })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchTodos.rejected,  (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export const { addTodo, toggleTodo, removeTodo } = todosSlice.actions

// ============ store/index.js ============
export const store = configureStore({
  reducer: {
    todos: todosSlice.reducer,
    // RTK Query 的 api slice 也挂在这里
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
})

// ============ main.jsx：包一层 Provider ============
<Provider store={store}>
  <App />
</Provider>

// ============ 组件里用 ============
function TodoList() {
  const dispatch = useDispatch()
  // useSelector 传 selector —— 精确订阅，和 Zustand 思路一致
  const { items, status } = useSelector(state => state.todos)
  // ⚠️ 注意：这个 selector 返回新对象，每次 store 更新都会重渲染。
  //    正确做法是拆成两行，或用 shallowEqual：
  //    const items = useSelector(state => state.todos.items)
  //    const status = useSelector(state => state.todos.status)

  useEffect(() => { dispatch(fetchTodos(1)) }, [dispatch])

  if (status === 'loading') return <Skeleton />
  return <ul>{items.map(t => <li key={t.id}>{t.text}</li>)}</ul>
}

// ============ RTK Query：内置的数据请求与缓存 ============
// 如果你已经在用 RTK，就不用再引入 TanStack Query 了
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Todo'],
  endpoints: (builder) => ({
    getTodos: builder.query({
      query: () => '/todos',
      providesTags: ['Todo'],                 // 声明「我提供 Todo 数据」
    }),
    addTodo: builder.mutation({
      query: (text) => ({ url: '/todos', method: 'POST', body: { text } }),
      invalidatesTags: ['Todo'],              // ✅ 自动让列表失效并重新请求
    }),
  }),
})

export const { useGetTodosQuery, useAddTodoMutation } = apiSlice

// 组件里：自动的 loading / error / 缓存 / 去重
function TodoListRTK() {
  const { data, isLoading, error, refetch } = useGetTodosQuery()
  const [addTodo, { isLoading: adding }] = useAddTodoMutation()

  if (isLoading) return <Skeleton />
  if (error) return <ErrorTip onRetry={refetch} />
  return <button onClick={() => addTodo('新任务')} disabled={adding}>添加</button>
}
// 这就是「官方把 TanStack Query 的能力也做进来了」——
// 所以选 RTK 并不意味着要手写所有请求逻辑。

// ============ 什么时候该选 RTK 而不是 Zustand？============
// ✅ 团队 > 5 人，需要统一的数据流规范
// ✅ 状态迁移逻辑复杂（多个 slice 联动、有明确的业务规则）
// ✅ 需要 Redux DevTools 的时间旅行 / action 日志排查线上问题
// ✅ 需要成熟的中间件（持久化、日志、埋点、离线队列）
// ❌ 只是「共享几个值」—— 那用 Zustand，代码量少 60%

// ============ 两个最容易被吐槽的坑 ============
// 1. 忘记 Immer 的边界：reducer 里 return 新值 和 直接改 state 不能混用
// 2. useSelector 返回新对象导致多余重渲染（见上面的注释）`

const tanstackAsState = `// ============ ❌ 反面：把服务端数据塞进 Redux / Zustand ============
const useOrderStore = create((set) => ({
  orders: [],
  loading: false,
  error: null,
  lastFetchedAt: null,          // 手动记过期时间
  fetchOrders: async () => {
    set({ loading: true })
    try {
      const data = await api.getOrders()
      set({ orders: data, loading: false, lastFetchedAt: Date.now() })
    } catch (e) {
      set({ error: e, loading: false })
    }
  },
  // 然后你还要手写：
  //   - 两个组件同时调用怎么办？（去重）
  //   - 缓存在内存里，切页面回来要不要重新请求？
  //   - 某个订单改过了，怎么让列表知道要刷新？
  //   - 失败要不要重试？重试几次？
  //   - 用户切回标签页要不要刷新？
  // 恭喜，你正在从零实现一个残缺的 React Query。
}))

// ============ ✅ 正面：TanStack Query 是个完整答案 ============
const { data, isLoading } = useQuery({
  queryKey: ['orders', { status, page }],    // key 里带参数 -> 参数变自动重新请求
  queryFn: () => api.getOrders({ status, page }),
  staleTime: 30_000,                         // 30 秒内直接用缓存，不发请求
  placeholderData: keepPreviousData,         // 翻页时先显示上一页数据，不闪空白
  enabled: !!userId,                         // 条件请求：userId 有了才发
})

// 改数据：改完自动让相关缓存失效
const mutation = useMutation({
  mutationFn: api.cancelOrder,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['orders'] })   // 列表自动刷新
  },
})

// ============ 两者如何配合（推荐架构）============
// 客户端状态（Zustand）             服务端状态（TanStack Query）
// ├─ 当前用户会话                  ├─ 订单列表 / 详情
// ├─ 主题、语言                    ├─ 商品搜索 / 分页
// ├─ 购物车（未提交的本地意图）      ├─ 统计数据 / 图表数据
// └─ 侧边栏折叠、全局弹窗           └─ 用户资料（本身就是服务端的）
//
// 📌 分界线一句话：这个数据「是我算出来的」还是「从服务器取回来的」？
//    算出来的 -> 客户端 store；取回来的 -> TanStack Query。
//
// 📌 副作用：后台管理系统里 80% 的状态其实是服务端状态。
//    换成 TanStack Query 之后，Redux store 会瘦一大圈。`

const todoApp = `// ============================================================
// 实战：待办清单 + 筛选 + 乐观更新（完整实现）
// ============================================================
// 状态分类（这一步最重要，做对了后面都是水到渠成）：
//   todos  -> 服务端状态  -> TanStack Query
//   filter -> URL 状态    -> useSearchParams
//   draft  -> 本地状态    -> useState
// ============================================================

// ---------- 1. 服务端状态：todos ----------
function useTodos() {
  return useQuery({
    queryKey: ['todos'],                       // 缓存 key
    queryFn: () => fetch('/api/todos').then(r => r.json()),
    staleTime: 60_000,
  })
}

// ---------- 2. 乐观更新：新增待办 ----------
function useAddTodo() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (text) =>
      fetch('/api/todos', {
        method: 'POST',
        body: JSON.stringify({ text }),
        headers: { 'Content-Type': 'application/json' },
      }).then(r => r.json()),

    // 【第 1 步】请求发出前：先改本地缓存，让 UI 立刻看到结果
    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: ['todos'] })       // 取消在飞的请求，避免覆盖
      const previous = queryClient.getQueryData(['todos'])           // 【第 2 步】存快照，回滚用
      queryClient.setQueryData(['todos'], (old = []) => [
        ...old,
        { id: 'temp-' + Date.now(), text, done: false, pending: true },  // 临时 id + pending 标记
      ])
      return { previous }                                            // 返回值会传给 onError
    },

    // 【第 3 步】失败：用快照回滚，并告诉用户
    onError: (err, text, context) => {
      queryClient.setQueryData(['todos'], context.previous)
      toast.error('添加失败：' + err.message)                          // 一定要有反馈！
    },

    // 【第 3 步续】无论成功失败：让缓存重新和服务端对齐（把临时 id 换成真 id）
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] })
    },
  })
}

// ---------- 3. 筛选：放 URL 里，可分享、可后退 ----------
function useFilter() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('filter') || 'all'        // all | active | done

  const setFilter = (next) => {
    // replace: false -> 会往历史栈里压一条，用户能按后退键回到上一个筛选
    setParams(prev => {
      const p = new URLSearchParams(prev)
      p.set('filter', next)
      return p
    })
  }
  // 好处：链接发给同事，他打开看到的就是同一个筛选结果
  //      刷新页面筛选不会丢，浏览器前进后退也能用
  return [filter, setFilter]
}

// ---------- 4. 组件：把三类状态组装起来 ----------
function TodoPage() {
  const [draft, setDraft] = useState('')                  // 本地状态：输入框草稿
  const [filter, setFilter] = useFilter()                 // URL 状态：筛选条件
  const { data: todos = [], isLoading, isError, refetch } = useTodos()   // 服务端状态
  const addTodo = useAddTodo()                            // 乐观更新

  if (isLoading) return <TodoSkeleton />                  // 三态齐全
  if (isError)   return <ErrorTip onRetry={refetch} />

  // 派生值直接算，不要另存一份 state（这是第③页讲过的原则）
  const visible = todos.filter(t =>
    filter === 'active' ? !t.done : filter === 'done' ? t.done : true
  )

  function handleSubmit(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    setDraft('')                                          // 立刻清空输入框，手感好
    addTodo.mutate(text)                                  // 乐观更新：列表里马上出现
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="要做什么？"
        />
        <button disabled={!draft.trim()}>添加</button>
      </form>

      <FilterBar value={filter} onChange={setFilter} />

      {visible.length === 0 ? (
        <Empty tip={filter === 'all' ? '还没有待办，加一个吧' : '这个筛选下没有内容'} />
      ) : (
        <ul>
          {visible.map(t => (
            // ⚠️ key 只用一个字段值，不能是 index，也不能拼上会变的字符串
            <li key={t.id} style={{ opacity: t.pending ? 0.5 : 1 }}>
              <TodoItem todo={t} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ---------- 5. 子组件只订阅自己需要的，把重渲染圈到最小 ----------
// TodoItem 用 memo 包住，props 里只有 todo 对象
const TodoItem = memo(function TodoItem({ todo }) {
  const toggle = useToggleTodo()
  return (
    <label onClick={() => toggle.mutate(todo.id)}>
      <input type="checkbox" checked={todo.done} readOnly />
      {todo.text}
    </label>
  )
})
// 关键点：
//   1. toggle 这个 mutation 对象每次渲染都是新的 —— 所以不要把它当 props 传下去，
//      而是让子组件自己调 useToggleTodo()（Hook 内部靠 context 拿 client，引用稳定）
//   2. list 的 filter 是在父组件算的 —— 如果列表很大，应该挪到子组件里算，
//      让「筛选条件变化」只影响需要重算的那部分

// ============================================================
// 🧠 复盘：这个功能里每类状态的归属
// ============================================================
// draft  -> useState        只有一个组件用，刷新丢失无所谓
// filter -> URL 参数        要能分享、要能后退，刷新不能丢
// todos  -> TanStack Query  服务端拥有，需要缓存 / 失效 / 乐观更新
// 提交中 -> mutation 的 isPending，不用单独存
// 错误   -> mutation 的 error，不用单独存
//
// 一行都没进全局 store —— 这就是「先分类再选型」的威力。`

const miniStore = `// ============================================================
// 旗舰实验：手写迷你 store + selector 订阅
// 看清「按 selector 订阅」为什么能大幅减少重渲染
// ============================================================

// ---------- 工具：浅比较（判断两个 state 是否「没变」）----------
function shallowEqual(a, b) {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  const ka = Object.keys(a)
  const kb = Object.keys(b)
  if (ka.length !== kb.length) return false
  for (let i = 0; i < ka.length; i++) {
    if (!Object.is(a[ka[i]], b[ka[i]])) return false
  }
  return true
}

// ---------- 核心：createStore（相当于 Zustand 的 create）----------
function createStore(initialState) {
  let state = initialState
  const listeners = new Set()

  return {
    getState: function () { return state },

    setState: function (partial) {
      // 支持「传对象」和「传函数」两种写法（函数式更新）
      const next = typeof partial === 'function' ? partial(state) : partial
      const merged = Object.assign({}, state, next)
      if (shallowEqual(state, merged)) {
        log('    ⏭️  state 没有实质变化，不通知任何订阅者')
        return
      }
      const changed = Object.keys(next).filter(function (k) { return !Object.is(state[k], next[k]) })
      state = merged
      log('    📢 state 变化，字段：[' + changed.join(', ') + ']，通知 ' + listeners.size + ' 个订阅者')
      listeners.forEach(function (l) { l() })
    },

    subscribe: function (listener) {
      listeners.add(listener)
      return function () { listeners.delete(listener) }      // 返回取消订阅函数
    },
  }
}

// ---------- 关键：带 selector 的订阅 ----------
// 只有 selector 的返回值变了，才通知这个订阅者重渲染
function subscribeWithSelector(store, selector, onRender, name) {
  let lastValue = selector(store.getState())
  return store.subscribe(function () {
    const nextValue = selector(store.getState())
    if (Object.is(lastValue, nextValue)) {
      return                                    // ✅ selector 结果没变 -> 这个组件不重渲染
    }
    lastValue = nextValue
    onRender()
    log('      🔄 [' + name + '] 重渲染（selector 结果变了）')
  })
}

// ---------- 建一个 store ----------
const store = createStore({
  count: 0,
  keyword: '',
  theme: 'light',
  user: { name: '张三' },
})

// ---------- 模拟四个组件的订阅方式 ----------
const renders = { Count: 0, Search: 0, Theme: 0, WholeTree: 0 }

subscribeWithSelector(store, function (s) { return s.count },        function () { renders.Count++ },    'CountPanel')
subscribeWithSelector(store, function (s) { return s.keyword },      function () { renders.Search++ },   'SearchPanel')
subscribeWithSelector(store, function (s) { return s.theme },        function () { renders.Theme++ },    'ThemePanel')
subscribeWithSelector(store, function (s) { return s.user.name },    function () { renders.User = (renders.User || 0) + 1 }, 'UserPanel')

// ❌ 对照组：整树订阅（相当于 Context 不做优化、或者 useSelector 返回整个 state）
store.subscribe(function () {
  renders.WholeTree++
  log('      🌀 [整树订阅] 重渲染（任何字段变化都跟着渲染）')
})

function resetRenders() {
  renders.Count = 0; renders.Search = 0; renders.Theme = 0
  renders.User = 0; renders.WholeTree = 0
}
function report(label) {
  const selective = renders.Count + renders.Search + renders.Theme + renders.User
  log('  📊 ' + label)
  log('     按 selector 订阅：Count=' + renders.Count + ' Search=' + renders.Search +
      ' Theme=' + renders.Theme + ' User=' + renders.User)
  log('     整树订阅        ：触发了 ' + renders.WholeTree + ' 次，4 个组件每次都要重渲染')
  log('     总计：按需 ' + selective + ' 次 vs 全量 ' + (renders.WholeTree * 4) + ' 次')
}

// ============================================================
log('============ 场景 1：只改 count ============')
resetRenders()
store.setState({ count: 1 })
report('只有 CountPanel 需要更新')

log('')
log('============ 场景 2：只改 keyword ============')
resetRenders()
store.setState({ keyword: 'react' })
report('只有 SearchPanel 需要更新')

log('')
log('============ 场景 3：只改深层字段 user.name ============')
resetRenders()
store.setState(function (s) { return { user: { name: '李四' } } })
report('只有 UserPanel 需要更新（selector 算的是 s.user.name）')

log('')
log('============ 场景 4：写入一个「其实没变」的值 ============')
resetRenders()
store.setState({ theme: 'light' })          // theme 本来就是 light
report('没有任何组件重渲染')

log('')
log('============ 场景 5：连续三次更新（批处理对比）============')
resetRenders()
store.setState({ count: 10 })
store.setState({ keyword: 'zustand' })
store.setState({ theme: 'dark' })
report('三次不同字段的更新')

log('')
log('🧠 结论：')
log('  · 整树订阅（Context 不优化时的典型行为）：任何字段变化 -> 所有组件重渲染')
log('    每一次字段变化都会让 4 个组件全部重渲染，浪费极其惊人')
log('  · 按 selector 订阅：只有「用到的那个值」变了才重渲染')
log('    Zustand / Redux 的 useSelector / Jotai 的 atom 都是这个原理')
log('')
log('📌 这就是为什么第④页说 Context 有性能陷阱、第⑥页推荐 Zustand：')
log('   Context 的 value 是一个整体，一变全变；')
log('   selector 把「变没变」的判断下沉到每个组件自己的那一小块值上。')
log('')
log('📌 顺带一个真实项目的经验：一个页面里 80% 的重渲染问题，')
log('   源头都是「订阅粒度太粗」，而不是「组件写得太慢」。')`
</script>
