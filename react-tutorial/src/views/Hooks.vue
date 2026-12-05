<template>
  <div>
    <h1 class="page-title">③ Hooks 深入</h1>
    <p class="page-subtitle">两条铁律、依赖数组、闭包陷阱 —— React 的分水岭就在这里</p>

    <!-- ===== Hooks 解决什么 ===== -->
    <h2 class="section-title">🪝 Hooks 是什么，解决了什么</h2>
    <div class="section-content">
      <p>Hooks 是 React 16.8 引入的一套以 <code>use</code> 开头的函数，让<strong>函数组件也能拥有状态和副作用</strong>。
      它解决的是类组件时代的三个具体痛点：</p>
      <p><strong>① 逻辑复用难。</strong>想复用「订阅窗口大小」这段逻辑，类组件只能靠高阶组件（HOC）
      或 Render Props，一层层包下去，最后在 DevTools 里看到 <code>&lt;WithRouter&gt;&lt;WithTheme&gt;&lt;WithAuth&gt;</code>
      这样的「嵌套地狱」。自定义 Hook 直接一个 <code>useWindowSize()</code> 就解决了，
      而且<strong>不增加组件树的层数</strong>。</p>
      <p><strong>② <code>this</code> 混乱。</strong>类组件里 <code>this.setState</code> 的指向要靠
      <code>bind</code> 或箭头函数兜住，忘了绑就是 undefined。函数组件里没有 <code>this</code>。</p>
      <p><strong>③ 相关逻辑被生命周期切碎。</strong>「订阅 → 更新 → 取消订阅」这套完整逻辑，
      在类组件里被迫拆到 <code>componentDidMount</code> / <code>componentDidUpdate</code> /
      <code>componentWillUnmount</code> 三处，中间还夹着一堆无关代码。Hooks 把它们
      <strong>收在一个 <code>useEffect</code> 里</strong>。</p>
    </div>

    <!-- ===== 两条铁律 ===== -->
    <h2 class="section-title">⚖️ 两条铁律，以及「为什么」</h2>

    <div class="highlight-box error">
      <strong>🚨 铁律一：</strong>只在<strong>最顶层</strong>调用 Hook。不能放在
      <code>if</code> / <code>for</code> / <code>while</code> / <code>return</code> 之后、
      不能放在嵌套函数里、不能在 <code>try/catch</code> 里。<br/>
      <strong>🚨 铁律二：</strong>只在<strong>函数组件</strong>或<strong>自定义 Hook</strong>里调用。
      普通 JS 函数（比如一个工具函数 <code>formatDate</code>）里不能调。
    </div>

    <div class="section-content">
      <p><strong>为什么？</strong>因为 React <strong>不靠名字、不靠标识去匹配 Hook，只靠调用顺序</strong>。
      组件第一次渲染时，React 按顺序建一条链表：
      <code>useState → useEffect → useRef</code>，并存下它们的值。
      之后每次重渲染，React 就<strong>按同样的顺序</strong>把值一个个取出来还给你——
      第 1 个 <code>useState</code> 对应链表第 1 个节点，第 2 个对应第 2 个……</p>
      <p>一旦有 Hook 被包在条件里，某次渲染跳过了它，后面的<strong>全部错位</strong>：
      本该给 <code>useRef</code> 的值给了 <code>useState</code>，报出
      「Rendered fewer hooks than expected」或者更诡异的 bug。这就是 <code>eslint-plugin-react-hooks</code>
      的 <code>rules-of-hooks</code> 规则要拦的东西——它是硬错误，不是风格建议。</p>
    </div>

    <pre class="code-block">{{ rulesOfHooks }}</pre>

    <!-- ===== useEffect ===== -->
    <h2 class="section-title">⚡ useEffect：与外部系统同步</h2>
    <div class="section-content">
      <p>先把一个常见误解说清楚：<strong>useEffect 不是「生命周期钩子」，不是「渲染后要做的事」，
      它是「把组件和 React 之外的东西同步起来」</strong>。所谓「外部系统」，指的是
      React 管不到的那些：网络请求、WebSocket 订阅、定时器、浏览器 API
      （<code>resize</code> / <code>scroll</code> / <code>IntersectionObserver</code>）、
      手动操作 DOM、第三方地图 / 图表库、<code>localStorage</code>。</p>
      <p>反过来：<strong>能在渲染中算出来的东西，不要用 useEffect</strong>。
      「根据 props 算一个派生值」这种需求应该直接算，而不是先存进 state 再用 effect 同步——
      那会造成一次多余的重渲染和潜在的死循环。</p>
    </div>

    <pre class="code-block">{{ whenToUseEffect }}</pre>

    <h2 class="section-title">🎯 依赖数组的三种形态</h2>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>执行时机</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>useEffect(fn)</code></td>
          <td><strong>每次渲染后</strong>都执行</td>
          <td>几乎不用；容易写出性能问题或死循环</td>
        </tr>
        <tr>
          <td><code>useEffect(fn, [])</code></td>
          <td>只在<strong>挂载后</strong>执行一次</td>
          <td>建立一次性的订阅、初始化第三方库、埋点上报</td>
        </tr>
        <tr>
          <td><code>useEffect(fn, [a, b])</code></td>
          <td><strong>a 或 b 变化时</strong>执行（浅比较 <code>Object.is</code>）</td>
          <td>依赖某个 id 重新请求数据、依赖 keyword 重新搜索</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 依赖不要「撒谎」。</strong>把依赖数组写成 <code>[]</code> 来「只跑一次」，
      但回调里读了 <code>props.id</code>——这就是在撒谎。后果是
      <strong>props.id 变了但请求不会重发</strong>，界面永远停在旧数据上。
      ESLint 的 <code>exhaustive-deps</code> 规则会用黄色波浪线提醒你补全依赖。
      如果补全后导致死循环，说明你的代码结构有问题（通常该用函数式更新或 useRef），
      <strong>而不是该把依赖删掉</strong>。
    </div>

    <h2 class="section-title">🧹 清理函数：取消订阅、关定时器、撤请求</h2>
    <div class="section-content">
      <p><code>useEffect</code> 的回调<strong>返回一个函数</strong>，它就是清理函数。React 会在两个时机调用它：
      <strong>① 下一次该 effect 执行之前</strong>（先把上一次的收拾干净）；
      <strong>② 组件卸载时</strong>。这保证了「订阅」和「取消订阅」永远成对出现。</p>
    </div>

    <pre class="code-block">{{ cleanupDemo }}</pre>

    <!-- ===== 旗舰 sim 1 ===== -->
    <h2 class="section-title">🧪 旗舰实验一：手写迷你 useEffect</h2>
    <div class="section-content">
      <p>下面这段代码用<strong>闭包数组保存「上一次的依赖」</strong>，实现了依赖浅比较，
      并决定这次要不要执行 effect、要不要先跑清理函数。
      运行后你会清楚地看到「不传依赖 / <code>[]</code> / <code>[deps]</code>」三种写法
      在「挂载 → 依赖变化 → 父组件无关重渲染 → 卸载」四个时机下的真实行为差异。</p>
    </div>

    <CodeRunner :initial-code="miniUseEffect" />

    <!-- ===== 闭包陷阱 ===== -->
    <h2 class="section-title">🕳️ 闭包陷阱（Stale Closure）：最隐蔽的坑</h2>
    <div class="section-content">
      <p>理解了「状态是快照」，闭包陷阱就顺理成章了：
      <strong>每次渲染都是一个独立的函数执行，它捕获的 state 是那一轮的值。
      effect 里注册的回调（定时器、事件监听、订阅回调）捕获的也是那一轮的值。</strong>
      所以哪怕组件已经重渲染了 100 次，第一轮注册的那个 <code>setInterval</code> 回调里读到的
      <code>count</code> 永远是 <code>0</code>。</p>
      <p>这不是 bug，是 JavaScript 闭包的正常行为。要「读到最新值」，就得让 React
      <strong>用新的回调替换旧的</strong>，或者换一条不依赖闭包的路径。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 272"
        role="img"
        aria-label="闭包陷阱：渲染 #1（count = 0）→ effect 注册回调锁死 count = 0 → count 变成 5 时回调仍读到 0"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="272" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="flowY(0)" x2="52" :y2="flowY(flowSteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />
        <g v-for="(step, i) in flowSteps" :key="step.num">
          <rect x="88" :y="flowY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="flowY(i)" r="18" :fill="step.color" />
          <text x="52" :y="flowY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="flowY(i) - 9" dominant-baseline="central" :fill="step.text" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="flowY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>解法</th><th>怎么写</th><th>适用 / 代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>① 把值写进依赖</strong></td>
          <td><code>useEffect(fn, [count])</code></td>
          <td>最正统。代价是 effect 会重建（定时器重启、订阅重连），高频变化时性能差</td>
        </tr>
        <tr>
          <td><strong>② 函数式更新</strong></td>
          <td><code>setCount(c =&gt; c + 1)</code></td>
          <td>只要「基于旧值算新值」就够用。不读 state 就不会有快照问题</td>
        </tr>
        <tr>
          <td><strong>③ useRef 保存最新值</strong></td>
          <td><code>ref.current = count</code>，再读 <code>ref.current</code></td>
          <td>effect 只想跑一次、又要读最新值的场景。<code>ref</code> 是可变容器，无快照问题</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🆕 React 19.2 的 <code>useEffectEvent</code>：</strong>它专门解决这个矛盾——
      把「不该进依赖数组、但要用最新值」的那部分逻辑抽成一个 Effect Event，
      让它在被调用时始终读到最新的 props / state，同时<strong>不触发 effect 重建</strong>。
      可以理解为「官方版的解法三」。React 19.2 起可用。
    </div>

    <CodeRunner :initial-code="staleClosure" />

    <!-- ===== 其它 Hook ===== -->
    <h2 class="section-title">🧰 其它常用 Hook 速查</h2>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">useRef：不触发重渲染的容器</div>
        <p>返回一个 <code>{'{'} current: … {'}'}</code> 对象，改它<strong>不会</strong>重渲染。
        三个用途：<strong>① 拿 DOM 引用</strong>（<code>&lt;input ref={'{'}inputRef{'}'} /&gt;</code>，
        然后 <code>inputRef.current.focus()</code>）；
        <strong>② 存定时器 / 订阅 id</strong>，方便清理；
        <strong>③ 存「上一次的值」或最新值</strong>，绕开闭包陷阱。</p>
      </div>
      <div class="card">
        <div class="card-title">useMemo / useCallback</div>
        <p><code>useMemo</code> 缓存<strong>计算结果</strong>，
        <code>useCallback</code> 缓存<strong>函数引用</strong>（本质是
        <code>useMemo(() =&gt; fn, deps)</code> 的语法糖）。
        <strong>它们不是性能银弹</strong>：缓存本身有成本（存依赖数组 + 比较）。
        包一个 <code>a + b</code> 的加法只会更慢。真正需要的场景是
        <strong>把值/函数当依赖或 props 传给 memo 化的子组件时</strong>。</p>
      </div>
      <div class="card">
        <div class="card-title">useReducer：复杂状态逻辑</div>
        <p>当多个字段联动、或者状态迁移有明确规则时，
        <code>useReducer</code> 比一堆 <code>useState</code> 清晰得多：
        <code>const [state, dispatch] = useReducer(reducer, init)</code>。
        它把「怎么变」集中到一个纯函数里，天然可测试、可打日志、可以配 DevTools。
        典型场景：购物车增删改、多步表单、状态机。</p>
      </div>
      <div class="card">
        <div class="card-title">useContext：跨层级传值</div>
        <p><code>const theme = useContext(ThemeContext)</code>，
        不用一层层传 props。适合<strong>变化频率低</strong>的全局配置：主题、语言、登录用户。
        变化频繁的值放 Context 会导致所有消费者重渲染（第④页详解陷阱）。</p>
      </div>
    </div>

    <h2 class="section-title">🔧 自定义 Hook：把逻辑抽出来复用</h2>
    <div class="section-content">
      <p>自定义 Hook 就是<strong>一个以 <code>use</code> 开头、内部调用了其它 Hook 的普通函数</strong>。
      <code>use</code> 前缀不是装饰，是 React 的静态检查依据——
      看到 <code>useXxx</code> 就知道它「有状态」，规则检查器会去校验它的调用位置。</p>
    </div>

    <pre class="code-block">{{ customHooks }}</pre>

    <h2 class="section-title">🆕 React 19 新 Hook 速览</h2>
    <div class="highlight-box warning">
      <strong>版本提醒：</strong>下面这四个 API <strong>React 19 才有</strong>（<code>useActionState</code> 前身叫
      <code>useFormState</code>，也在 19 才稳定）。React 18 及以前的项目里写不出来，
      别照抄到老项目导致报错。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>Hook</th><th>作用</th><th>解决的问题</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>use(Promise)</code></td>
          <td>在组件里直接「读」一个 Promise / Context，配合 Suspense 使用</td>
          <td>不用再写 <code>useEffect + useState</code> 那套 loading 样板</td>
        </tr>
        <tr>
          <td><code>useOptimistic</code></td>
          <td>乐观更新：先按「成功」渲染，失败自动回滚</td>
          <td>点赞、发评论要等接口回来才有反馈，手感差</td>
        </tr>
        <tr>
          <td><code>useActionState</code></td>
          <td>管理表单 action 的返回值、pending、错误</td>
          <td>手写 <code>isPending / error / data</code> 三件套</td>
        </tr>
        <tr>
          <td><code>useTransition</code></td>
          <td>把一个更新标记为<strong>非紧急</strong>，让紧急更新插队</td>
          <td>大列表重新渲染时输入框卡顿（第⑤页详讲）</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ react19Hooks }}</pre>

    <h2 class="section-title">🏢 应用场景</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">防抖搜索框</div>
        <p><code>useDebounce(keyword, 300)</code> + <code>useEffect</code> 里发请求。
        用户每敲一个字都请求会把接口打爆，防抖把 300ms 内的连续输入合并成一次。</p>
      </div>
      <div class="card">
        <div class="card-title">轮询接口</div>
        <p>订单状态、物流轨迹、任务进度页：
        <code>setInterval</code> 放在 effect 里，清理函数里 <code>clearInterval</code>。
        忘了清理，切走页面后定时器还在跑，内存泄漏 + 白刷接口。</p>
      </div>
      <div class="card">
        <div class="card-title">窗口 resize 监听</div>
        <p>大屏可视化适配：<code>addEventListener('resize', ...)</code> 必须在清理函数里
        <code>removeEventListener</code>，且<strong>两者必须传同一个函数引用</strong>——
        这就是 <code>useCallback</code> 的正当用途。</p>
      </div>
      <div class="card">
        <div class="card-title">组件卸载取消请求</div>
        <p>用户点进详情页又秒退，请求还在飞。清理函数里
        <code>controller.abort()</code>，避免已卸载组件 setState 报警告 +
        无谓的网络流量（第④页详讲）。</p>
      </div>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>Hook <strong>只在顶层</strong>调，顺序错了全盘乱；
      依赖数组<strong>不许撒谎</strong>；<strong>有注册就要有清理</strong>；
      effect 里的 state 是<strong>那一次的快照</strong>——要最新值就进依赖、用函数式、或存 ref；
      <code>useMemo</code> / <code>useCallback</code> 是<strong>工具不是银弹</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 闭包陷阱：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '渲染 #1', desc: 'count = 0', color: '#087ea4', text: '#05566e' },
  { num: '2', title: 'effect 注册回调', desc: '闭包锁死 count = 0', color: '#087ea4', text: '#05566e' },
  { num: '3', title: 'count 变成 5', desc: '回调仍读到 0', color: '#087ea4', text: '#05566e' },
]
const flowY = (i: number) => 60 + i * 76

const rulesOfHooks = `// ============================================
// ❌ 反面教材：三种常见的违规写法
// ============================================

function Counter({ enabled }) {
  // ❌ 违规 1：放在 if 里
  //    第一次渲染 enabled 为 true，链表是 [state, effect]
  //    第二次 enabled 为 false，链表变成 [state] —— effect 位置上的值没了
  if (enabled) {
    const [count, setCount] = useState(0)
  }

  // ❌ 违规 2：放在循环里 —— Hook 数量会随数据变化，链表长度都不固定
  items.forEach(item => {
    const [selected, setSelected] = useState(false)
  })

  // ❌ 违规 3：放在嵌套函数 / 事件回调里
  //    它只在点击时执行，那 React 到哪里给你找对应的状态槽？
  function handleClick() {
    const [x, setX] = useState(0)
  }

  return null
}

// ============================================
// ✅ 正确写法：条件判断写在 Hook 里面或用返回值控制
// ============================================
function CounterFixed({ enabled }) {
  const [count, setCount] = useState(0)          // 顶层，无条件调用
  const [items, setItems] = useState([])

  useEffect(() => {
    if (!enabled) return                          // ✅ 条件写在回调内部
    const id = setInterval(() => setCount(c => c + 1), 1000)
    return () => clearInterval(id)
  }, [enabled])                                   // ✅ 依赖里带上 enabled

  // ✅ 想「按条件初始化」，用三元表达式而不是条件调用 Hook
  const [mode, setMode] = useState(() => (enabled ? 'active' : 'idle'))

  return <span>{count} {items.length} {mode}</span>
}

// ============================================
// 为什么 React 要用「调用顺序」而不是「名字」？
// ============================================
// 1. 你有 n 个 useState，没法靠名字区分（都叫 useState）
// 2. 变量名是运行时的局部变量，被压缩后就变成 a、b、c 了，靠不住
// 3. 调用顺序在「每次渲染都走同一条代码路径」的前提下是确定性的，
//    而且用链表结构实现，O(1) 取用，不需要额外索引开销
//
// 代价就是：你必须保证每次渲染的 Hook 调用序列完全一致。`

const whenToUseEffect = `// ============================================
// ✅ 该用 useEffect 的场景：和 React 之外的世界同步
// ============================================

// 1. 事件订阅
useEffect(() => {
  function onResize() { setWidth(window.innerWidth) }
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)   // 清理
}, [])

// 2. 建立 / 断开连接
useEffect(() => {
  const ws = new WebSocket('wss://api.example.com/orders')
  ws.onmessage = e => setLatestPrice(JSON.parse(e.data))
  return () => ws.close()
}, [orderId])

// 3. 定时器
useEffect(() => {
  const id = setInterval(fetchProgress, 3000)
  return () => clearInterval(id)
}, [taskId])

// 4. 手动操作 DOM（React 管不到的第三方库）
useEffect(() => {
  const chart = echarts.init(chartRef.current)
  chart.setOption(option)
  return () => chart.dispose()
}, [option])

// 5. 数据请求（有更好的方案，见第④页）
useEffect(() => {
  let ignore = false
  fetch('/api/user/' + userId)
    .then(r => r.json())
    .then(d => { if (!ignore) setUser(d) })
  return () => { ignore = true }
}, [userId])

// ============================================
// ❌ 不该用 useEffect 的场景
// ============================================

// ❌ 派生值：能从 props/state 算出来，就直接算
const [fullName, setFullName] = useState('')
useEffect(() => {
  setFullName(first + ' ' + last)      // 多余的一次重渲染
}, [first, last])
// ✅ 改成：
const fullName2 = first + ' ' + last

// ❌ 响应「用户操作」：事件本身就告诉你发生了什么，不需要 effect 中转
const [submitted, setSubmitted] = useState(false)
useEffect(() => {
  if (submitted) { postOrder(order); setSubmitted(false) }   // 逻辑被绕了一大圈
}, [submitted])
// ✅ 改成：在 onClick 里直接 postOrder(order)

// ❌ 通知父组件：应该由触发方直接调用回调
useEffect(() => { onChange(value) }, [value])

// 判断标准一句话：
// 「这个逻辑是因为『组件渲染了』才要跑，还是因为『用户干了某件事』才要跑？」
// 后者一律放事件处理函数里。`

const cleanupDemo = `// ============================================
// 清理函数：为什么必须要有，什么时候被调用
// ============================================

function Room({ roomId }) {
  useEffect(() => {
    console.log('🔌 连接到房间 ' + roomId)
    const connection = createConnection(roomId)
    connection.connect()

    // 返回的函数就是「清理函数」
    return () => {
      console.log('🔌 断开连接 ' + roomId)
      connection.disconnect()
    }
  }, [roomId])

  return <h1>正在房间 {roomId}</h1>
}

// 【执行时序】用户从 roomId="A" 切到 "B"，再离开页面：
//
//  连接 A          <- effect(第一次挂载) 执行
//  断开 A          <- roomId 变了：先跑上一次的清理函数
//  连接 B          <- 再执行新的 effect
//  断开 B          <- 组件卸载：跑最后一次的清理函数
//
// 结论：清理函数在「下一次 effect 执行之前」和「卸载时」各跑一次。
//      「连接 A → 断开 B」这种错配永远不会发生。

// ============================================
// 三个高频真实写法
// ============================================

// ① 定时器 —— 不清理就是内存泄漏 + 后台白刷接口
useEffect(() => {
  const id = setInterval(() => setTick(t => t + 1), 1000)
  return () => clearInterval(id)
}, [])

// ② 事件监听 —— ⚠️ 添加和移除必须是同一个函数引用
useEffect(() => {
  const handler = () => setOnline(navigator.onLine)
  window.addEventListener('online', handler)
  return () => window.removeEventListener('online', handler)
}, [])
// 如果写成 window.addEventListener('online', () => {...})，
// 清理时写 removeEventListener('online', () => {...}) —— 两个不同的函数，移除失败！
// 所以 handler 必须先存成变量（或者用 useCallback 包住）

// ③ 取消请求 —— 用户秒退页面时别做无用功
useEffect(() => {
  const controller = new AbortController()
  fetch('/api/orders', { signal: controller.signal })
    .then(r => r.json())
    .then(setOrders)
    .catch(err => { if (err.name !== 'AbortError') setError(err) })
  return () => controller.abort()
}, [])`

const customHooks = `// ============================================
// 自定义 Hook 1：useDebounce —— 防抖搜索框
// ============================================
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    // 关键：value 变了就清掉上一个定时器，只有「停手 delay 毫秒」后才会生效
    return () => clearTimeout(id)
  }, [value, delay])

  return debounced
}

// 用起来：输入框受控、请求用防抖后的值
function SearchPage() {
  const [keyword, setKeyword] = useState('')
  const debouncedKeyword = useDebounce(keyword, 300)

  useEffect(() => {
    if (!debouncedKeyword) return
    // 注意依赖里是 debouncedKeyword 而不是 keyword —— 这才是防抖的意义
    searchApi(debouncedKeyword).then(setResults)
  }, [debouncedKeyword])

  return <input value={keyword} onChange={e => setKeyword(e.target.value)} />
}

// ============================================
// 自定义 Hook 2：useFetch —— 带三态与竞态保护的请求
// ============================================
function useFetch(url) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!url) return
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    fetch(url, { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        return r.json()
      })
      .then(d => { setData(d); setLoading(false) })
      .catch(err => {
        if (err.name === 'AbortError') return     // 主动取消不算错误
        setError(err); setLoading(false)
      })

    return () => controller.abort()               // 卸载 / url 变化时取消
  }, [url])

  return { data, loading, error }
}

// 用起来：三态直接消费，组件里看不到任何请求细节
function UserCard({ userId }) {
  const { data: user, loading, error } = useFetch('/api/users/' + userId)

  if (loading) return <Skeleton />
  if (error) return <ErrorTip message={error.message} />
  if (!user) return <Empty />
  return <h2>{user.name}</h2>
}

// ============================================
// 自定义 Hook 的设计原则
// ============================================
// 1. 名字必须以 use 开头（否则规则检查器不会校验，且 React 无法识别）
// 2. 一个 Hook 只做一件事，返回对象而不是数组（调用方按名字取值，不用记顺序）
// 3. 内部可以调其它 Hook，可以调其它自定义 Hook —— 层层组合
// 4. ❌ 不要把「共享状态」寄托在自定义 Hook 上：
//    两个组件各调一次 useFetch，拿到的是两份独立的 state。
//    要共享数据，用状态提升 / Context / Zustand（见第⑥页）。`

const react19Hooks = `// ============================================
// React 19 新 Hook（18 及以前没有，注意版本）
// ============================================

// ---------- use(Promise)：配合 Suspense 读异步数据 ----------
function Comments({ commentsPromise }) {
  const comments = use(commentsPromise)   // ✅ 像读同步值一样读 Promise
  return <ul>{comments.map(c => <li key={c.id}>{c.text}</li>)}</ul>
}

function Page() {
  return (
    // 数据没回来时，React 会自动往上找最近的 Suspense 显示 fallback
    <Suspense fallback={<Spinner />}>
      <Comments commentsPromise={fetchComments()} />
    </Suspense>
  )
}
// 注意：use() 和普通 Hook 不同 —— 它可以写在 if 里（因为它不占状态槽）

// ---------- useOptimistic：乐观点赞 ----------
function LikeButton({ post }) {
  // 第二个参数是「怎么算出乐观值」，只在有 action 挂起时生效
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    post.likes,
    (current) => current + 1
  )

  async function handleLike() {
    addOptimisticLike()                       // 立刻 +1，用户零等待
    await likeApi(post.id)                    // 失败的话 React 会自动回滚显示
  }

  return <button onClick={handleLike}>❤️ {optimisticLikes}</button>
}

// ---------- useActionState：表单提交的完整状态 ----------
function LoginForm() {
  // action 执行完后返回值会成为 state；第二个参数是初始值
  const [state, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      const res = await login(formData.get('email'), formData.get('password'))
      if (!res.ok) return { error: res.message }        // 变成 state.error
      redirect('/dashboard')
    },
    { error: null }
  )

  return (
    <form action={formAction}>                 {/* React 19：action 直接接函数 */}
      <input name="email" />
      <input name="password" type="password" />
      <button disabled={isPending}>{isPending ? '登录中…' : '登录'}</button>
      {state.error && <p>{state.error}</p>}
    </form>
  )
}
// 全程不用手写 useState / onSubmit / preventDefault —— 这是 React 19 表单的默认姿势

// ---------- useTransition：标记非紧急更新 ----------
function TabSwitcher() {
  const [tab, setTab] = useState('home')
  const [isPending, startTransition] = useTransition()

  function select(next) {
    // 紧急更新：立刻切换选中态，按钮马上响应
    setTab(next)
    // 非紧急更新：大列表的重新渲染可以被中断、可以让路
    startTransition(() => setHeavyList(buildList(next)))
  }

  return (
    <>
      <TabBar active={tab} onChange={select} />
      {isPending && <Spinner />}
      <HeavyList tab={tab} />
    </>
  )
}`

const miniUseEffect = `// ============================================================
// 手写迷你 useEffect：依赖浅比较 + 清理函数
// ============================================================

const hooks = []        // 每个 Hook 一个槽：{ deps: 上一次的依赖, cleanup: 清理函数 }
let cursor = 0          // 调用顺序游标
let renders = 0

// 浅比较：长度相同 && 每一项 Object.is 相等
function shallowEqual(a, b) {
  if (a === undefined) return false        // 不传依赖 -> 永远「不相等」-> 每次都执行
  if (!b) return false
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (!Object.is(a[i], b[i])) return false
  }
  return true
}

function useEffect(callback, deps) {
  const idx = cursor++
  const prev = hooks[idx]                  // 上一次这个 effect 留下的信息

  // 依赖没变 -> 跳过本次执行（这是 useEffect 最重要的性能设计）
  if (prev && shallowEqual(deps, prev.deps)) {
    log('    ⏭️  effect#' + idx + ' 依赖没变，跳过')
    return
  }

  // 要执行了：先把上一次的清理函数跑掉
  if (prev && prev.cleanup) {
    log('    🧹 effect#' + idx + ' 先执行上一次的清理函数')
    prev.cleanup()
  }

  const cleanup = callback()
  hooks[idx] = { deps: deps, cleanup: typeof cleanup === 'function' ? cleanup : null }
  log('    ▶️  effect#' + idx + ' 执行副作用')
}

// ---------- 一个函数组件 ----------
function SearchBox(keyword) {
  cursor = 0                               // 渲染开始，游标归零
  renders++
  log('🔄 第 ' + renders + ' 次渲染，keyword = "' + keyword + '"')

  // ① 不传依赖：每次渲染后都跑
  useEffect(function () {
    log('      ① 不传依赖 -> 每次都跑（keyword=' + keyword + '）')
  })

  // ② 空数组：只在挂载后跑一次
  useEffect(function () {
    log('      ② [] -> 只在挂载后跑一次（比如初始化埋点 / 只订阅一次）')
    return function () { log('      ② 清理：取消这个一次性订阅') }
  }, [])

  // ③ [keyword]：keyword 变了才跑
  useEffect(function () {
    log('      ③ [keyword] -> 发起请求 "' + keyword + '"')
    return function () { log('      ③ 清理：取消上一次的请求 "' + keyword + '"') }
  }, [keyword])
}

// ============================================================
log('========== 阶段 1：挂载（首次渲染）==========')
SearchBox('react')

log('')
log('========== 阶段 2：keyword 从 react 改成 redux ==========')
SearchBox('redux')

log('')
log('========== 阶段 3：父组件因别的原因重渲染，keyword 没变 ==========')
SearchBox('redux')
log('  ↑ 注意看：① 又跑了（因为没传依赖），② 和 ③ 都被跳过了')

log('')
log('========== 阶段 4：组件卸载 ==========')
hooks.forEach(function (h) {
  if (h && h.cleanup) h.cleanup()
})

log('')
log('🧠 结论：')
log('  · 依赖数组就是「上一次的值」，React 靠浅比较决定要不要重跑')
log('  · 清理函数在「下次执行前」和「卸载时」被调用 —— 有注册就必须有清理')
log('  · 不传依赖 = 每次都跑，是性能问题最常见的来源')`

const staleClosure = `// ============================================================
// 闭包陷阱（Stale Closure）：effect 里的 state 永远是旧的
// ============================================================

log('========== 先看现象：为什么会读到旧值 ==========')
log('每次渲染 = 一次独立的函数调用，闭包捕获的是「这一次」的变量。')
log('')

let realCount = 0            // 模拟组件 state
const watchers = []          // 每次渲染注册的回调（相当于 setInterval 里的回调）

function render(tag) {
  const snapshot = realCount          // ← 这一次渲染的快照，闭包锁死的就是它
  watchers.push(function () {
    log('    [' + tag + '] 回调读到的 count =', snapshot)
  })
  log('  ▶ ' + tag + '：快照里的 count = ' + snapshot)
}

render('渲染#1')             // count = 0
realCount = 1
render('渲染#2')             // count = 1
realCount = 2
render('渲染#3')             // count = 2

log('')
log('  现在真实 count =', realCount, '，但渲染#1 注册的那个定时器回调读到的是：')
watchers[0]()                // 打印 0
log('  ↑ 组件都渲染 3 次了，第一次注册的回调还停在 0 —— 这就是闭包陷阱')
log('  定时器、事件监听、WebSocket 回调都长这样，因为它们只在挂载时注册一次。')

log('')
log('========== 解法 1：把值写进依赖数组 ==========')
log('  useEffect(() => {')
log('    const id = setInterval(() => log(count), 1000)')
log('    return () => clearInterval(id)')
log('  }, [count])   // ← 依赖变化 -> 先清理旧的 -> 用新的 count 重新注册')
log('  效果：永远读到最新值。代价：count 每变一次，定时器就要重建一次。')
const rebuilt = []
;['第 1 次', '第 2 次', '第 3 次'].forEach(function (tag, i) {
  const snapshot = i
  rebuilt.push(function () { log('    [' + tag + '注册] 回调读到 =', snapshot) })
})
rebuilt[0]()
rebuilt[2]()
log('  ↑ 第 1 次注册的还停在 0，第 3 次注册的拿到的就是最新的 2')
log('    因为依赖变化时 React 会「先清理、再重新执行」，用新值重建了回调')

log('')
log('========== 解法 2：函数式更新（压根不读 state）==========')
let c2 = 0
function setCountUpdater(updater) {
  c2 = updater(c2)
  log('    React 内部把最新值交给你 ->', c2)
}
// 回调里不出现任何 state 变量，自然没有快照问题
const inc = function () { setCountUpdater(function (c) { return c + 1 }) }
inc(); inc(); inc()
log('  最终 count =', c2, '✅ 不需要把 count 放进依赖')
log('  适用：只有「基于旧值算新值」这一种需求时，这是最干净的解法。')

log('')
log('========== 解法 3：useRef 保存最新值 ==========')
const latestRef = { current: 0 }        // 模拟 useRef：ref 是可变的，跨渲染共享同一个对象
function renderWithRef(value) {
  latestRef.current = value             // 每次渲染都同步一次（赋值不会触发重渲染）
}
renderWithRef(0)
renderWithRef(1)
renderWithRef(99)
log('  latestRef.current =', latestRef.current, '← 回调里读它，永远是最新值')
log('  适用：effect 只想执行一次（比如只连一次 WebSocket），但回调里要读最新 state。')
log('  🆕 React 19.2 的 useEffectEvent 就是官方版的这个思路。')

log('')
log('🧠 一句话：闭包陷阱不是 bug，是 JS 闭包的正常行为。')
log('   要么让 React 用新回调替换旧回调（写进依赖），')
log('   要么干脆别读那个变量（函数式更新 / useRef）。')`
</script>
