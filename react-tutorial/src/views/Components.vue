<template>
  <div>
    <h1 class="page-title">② 组件与状态</h1>
    <p class="page-subtitle">props 只读、state 不可变、状态是快照 —— 新手三大坑一次讲透</p>

    <!-- ===== 函数组件 ===== -->
    <h2 class="section-title">🧱 函数组件 vs 类组件</h2>
    <div class="section-content">
      <p>现代 React 里<strong>只用函数组件</strong>。类组件在 2026 年基本只剩两个去处：
      读老项目、以及<strong>错误边界（ErrorBoundary）</strong>——因为
      <code>componentDidCatch</code> / <code>getDerivedStateFromError</code> 至今没有对应的 Hook 版本
      （社区用 <code>react-error-boundary</code> 这个库把类组件包起来解决）。</p>
      <p>三条硬性规则，违反了直接报错或行为诡异：<strong>① 组件名必须大写开头</strong>
      （小写会被当成 HTML 标签名，编译成字符串而不是变量）；<strong>② 必须返回单个根节点</strong>
      （多个并列元素就用 Fragment）；<strong>③ 必须是纯函数</strong>——同样的 props 和 state 得到同样的输出，
      渲染过程中不要做修改外部变量、发请求、改 DOM 这些副作用。</p>
    </div>

    <pre class="code-block">{{ functionVsClass }}</pre>

    <!-- ===== props ===== -->
    <h2 class="section-title">📥 props 是只读的：单向数据流的起点</h2>
    <div class="section-content">
      <p><strong>props 是父组件传给子组件的参数，永远只读</strong>。React 在开发环境下会
      <code>Object.freeze</code> 掉 props，你写了 <code>props.title = 'x'</code> 会直接在控制台报错。</p>
      <p>这不是为了限制你，而是为了让数据流向可追踪：<strong>数据永远从父流向子</strong>。
      子组件想改数据，只能调用父组件传下来的回调函数——这样就形成了一个清晰的
      「谁拥有数据、谁负责改」的责任链。出了 bug 只需要沿一条线往上找。</p>
      <p>另外，<code>props.children</code> 让组件可以像 HTML 标签一样被嵌套，
      <strong>组合（Composition）比继承更适合复用 UI</strong>——React 里根本没有
      「组件继承组件」这种用法，全靠 props 和 children 拼装。</p>
    </div>

    <pre class="code-block">{{ propsAndChildren }}</pre>

    <!-- ===== useState ===== -->
    <h2 class="section-title">🔁 useState：状态是不可变的</h2>
    <div class="section-content">
      <p>函数组件每次渲染都会重新执行一遍，普通变量会被重置，所以需要
      <code>useState</code> 把值存在 React 内部的「状态槽」里，跨渲染保留。</p>
      <p>关键点：<strong>React 判断「状态变没变」用的是 <code>Object.is</code> 引用比较</strong>。
      所以数组和对象必须<strong>产生新引用</strong>才叫「变了」：</p>
    </div>

    <pre class="code-block">{{ immutableUpdate }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 为什么不能直接 push？</strong>因为 <code>arr.push(x)</code> 改的是同一块内存，
      引用没变，React 的 <code>Object.is(prev, next)</code> 判断为「没变」，
      于是<strong>整个组件都不重渲染</strong>。你的数据真的变了，但界面一点反应都没有——
      这是 React 新手第 1 号 bug。
    </div>

    <h2 class="section-title">✍️ 函数式更新：连续更新必须用函数</h2>

    <pre class="code-block">{{ functionalUpdate }}</pre>

    <h2 class="section-title">⏱️ 惰性初始化：只在第一次算</h2>
    <div class="section-content">
      <p><code>useState(expensiveCompute())</code> 里的表达式<strong>每次渲染都会执行</strong>，
      结果却被丢掉——纯浪费。改成传函数 <code>useState(() =&gt; expensiveCompute())</code>，
      React 只在首次挂载时调用它。读缓存、解析大 JSON、读 localStorage 都该这么写。</p>
    </div>

    <pre class="code-block">{{ lazyInit }}</pre>

    <!-- ===== 状态快照 ===== -->
    <h2 class="section-title">📸 状态是快照：React 新手最大的认知坑</h2>
    <div class="section-content">
      <p>这是本页最重要的一节。<strong>一次渲染 = 一张快照。</strong>
      在这次渲染里，你用 <code>const [count] = useState(0)</code> 拿到的 <code>count</code>，
      就是一个<strong>常量</strong>，它会在这轮渲染的整个生命周期里保持这个值，
      即使中间调用了 <code>setCount</code>。</p>
      <p>因为 <code>setCount</code> 做的事<strong>不是改这个变量</strong>，
      而是「请 React 用新的值重新调用一次这个组件」。当前这次函数执行里的
      <code>count</code> 是闭包捕获的旧值，永远不会变。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 272"
        role="img"
        aria-label="状态快照：渲染 #1（count = 0）→ setCount(1) 标记需要重渲染 → 渲染 #2（count = 1）"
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

    <div class="highlight-box error">
      <strong>🚨 经典错误：在循环里连续 setState。</strong>
      <code>onClick={'{'} () =&gt; {'{'} for (let i = 0; i &lt; 3; i++) setCount(count + 1) {'}'} {'}'}</code>
      —— 期望 +3，实际只 +1。原因：三次调用的 <code>count</code> 都来自同一张快照。
      正确写法是 <code>setCount(c =&gt; c + 1)</code>，让 React 把更新函数排队依次执行。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：手写迷你 useState</h2>
    <div class="section-content">
      <p>下面这段代码用<strong>闭包 + 数组状态槽</strong>复刻了 React 的 <code>useState</code> 内部结构，
      并打印出三件事：<strong>① 直接改数组不触发更新（被 <code>Object.is</code> 拦住）；
      ② 函数式更新 vs 直接更新在连续调用下的差异；③ 状态快照——循环里连续 setState 三次，
      每次读到的都是旧值。</strong>看完这段，你对 React 状态的理解就到位了。</p>
    </div>

    <CodeRunner :initial-code="miniUseState" />

    <!-- ===== 受控组件 ===== -->
    <h2 class="section-title">📝 受控组件 vs 非受控组件</h2>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>受控组件（Controlled）</th><th>非受控组件（Uncontrolled）</th></tr>
      </thead>
      <tbody>
        <tr><td>值从哪来</td><td>React state —— <code>value={'{'}state{'}'}</code></td><td>DOM 自己维护 —— <code>defaultValue</code> + <code>ref</code> 读取</td></tr>
        <tr><td>怎么读值</td><td>随时能从 state 拿到（能实时校验、联动）</td><td>提交时才 <code>ref.current.value</code> 读一次</td></tr>
        <tr><td>重渲染</td><td>每输入一个字符都重渲染组件</td><td>不重渲染</td></tr>
        <tr><td>适用</td><td>需要实时校验、联动、格式化、禁用提交按钮</td><td>简单表单、文件上传 <code>&lt;input type="file"&gt;</code>（只能非受控）</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ controlledForm }}</pre>

    <div class="highlight-box">
      <strong>💡 性能提醒：</strong>受控表单是「每个字符一次重渲染」。字段少没问题；
      但一个 50 个字段的大表单里，每次输入都重渲染整棵树，就会明显卡。
      这也是 <code>react-hook-form</code> 存在的理由——它默认用非受控 + 订阅，
      只在真正需要时重渲染（第④页会讲）。
    </div>

    <!-- ===== 状态提升 ===== -->
    <h2 class="section-title">⬆️ 状态提升（Lifting State Up）</h2>
    <div class="section-content">
      <p>两个兄弟组件要共享同一份数据怎么办？<strong>把状态提到它们最近的共同父级</strong>，
      父组件持有 state，通过 props 往下发数据、往下发改数据的回调。
      这就是 React 里最基础、也是最常用的状态共享方案——在引入任何状态库之前，先问一句「能不能提升」。</p>
    </div>

    <pre class="code-block">{{ liftingStateUp }}</pre>

    <h2 class="section-title">📡 组件通信方式速查</h2>

    <table class="data-table">
      <thead>
        <tr><th>方向</th><th>方式</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr><td>父 → 子</td><td>props</td><td>传数据、传配置</td></tr>
        <tr><td>子 → 父</td><td>父传回调函数，子调用它</td><td>表单提交、点删除把 id 报上去</td></tr>
        <tr><td>兄弟 → 兄弟</td><td>状态提升到共同父级</td><td>Tab 切换控制内容区</td></tr>
        <tr><td>跨层级（爷爷 → 孙子）</td><td><code>Context</code>（主题、语言、登录用户）</td><td>避免「props 层层透传」</td></tr>
        <tr><td>全局 / 复杂</td><td>Zustand / Redux Toolkit / Jotai</td><td>购物车、用户会话、权限</td></tr>
        <tr><td>服务端数据</td><td>TanStack Query / SWR</td><td>列表、详情、分页</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🏢 应用场景</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">表单输入</div>
        <p>受控组件是 React 表单的默认姿势：实时校验手机号、密码强度、
        「两个密码是否一致」这类联动，都要求值在 state 里。</p>
      </div>
      <div class="card">
        <div class="card-title">购物车数量</div>
        <p>经典不可变更新：<code>setItems(items.map(i =&gt; i.id === id ? {'{'}...i, qty: i.qty + 1{'}'} : i))</code>，
        map 出全新数组，引用变了才会更新。</p>
      </div>
      <div class="card">
        <div class="card-title">Tab 切换 / 模态框开关</div>
        <p>本地 UI 状态，就近放在组件里即可，不要上升成全局状态。
        模态框的 <code>open</code> 是局部 UI 状态，放全局 store 是过度设计。</p>
      </div>
      <div class="card">
        <div class="card-title">跨层级主题</div>
        <p>暗色模式、多语言、登录用户信息：变化频率低、需要全局读取，
        Context 是最合适的方案。</p>
      </div>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>props <strong>只读</strong>；state <strong>换新引用</strong>；
      <strong>快照里的值不会变</strong>；连续更新用<strong>函数式</strong>；
      兄弟共享就<strong>状态提升</strong>；昂贵初始值用<strong>惰性初始化</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 状态快照：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '渲染 #1', desc: 'count = 0（快照）', color: '#087ea4', text: '#05566e' },
  { num: '2', title: 'setCount(1)', desc: '标记需要重渲染', color: '#087ea4', text: '#05566e' },
  { num: '3', title: '渲染 #2', desc: 'count = 1（新快照）', color: '#087ea4', text: '#05566e' },
]
const flowY = (i: number) => 60 + i * 76

const functionVsClass = `// ============ ✅ 函数组件（现代写法，99% 的场景）============
function Welcome({ name }) {
  return <h1>你好，{name}</h1>
}

// 带状态和副作用
function Counter() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    document.title = '计数：' + count
    return () => { document.title = 'React 教程' }   // 清理
  }, [count])

  return <button onClick={() => setCount(count + 1)}>{count}</button>
}

// ============ ⚠️ 类组件（只在错误边界 / 老项目里见到）============
class CounterClass extends React.Component {
  state = { count: 0 }

  componentDidMount() { document.title = '计数：' + this.state.count }
  componentDidUpdate() { document.title = '计数：' + this.state.count }
  componentWillUnmount() { document.title = 'React 教程' }

  render() {
    return <button onClick={() => this.setState({ count: this.state.count + 1 })}>
      {this.state.count}
    </button>
  }
}

// 类组件把「一个功能」拆到了三个生命周期里（挂载/更新/卸载各写一遍），
// 而 useEffect 把它们收在一处 —— 这就是 Hooks 最大的价值之一。

// ============ 唯一还在用类组件的场景：错误边界 ============
class ErrorBoundary extends React.Component {
  state = { hasError: false }
  static getDerivedStateFromError(error) {
    return { hasError: true }          // 渲染出错时降级
  }
  componentDidCatch(error, info) {
    reportToServer(error, info)        // 上报监控平台
  }
  render() {
    if (this.state.hasError) return <p>页面出错了，请刷新重试</p>
    return this.props.children
  }
}`

const propsAndChildren = `// ---------- props 是只读的 ----------
function Price({ amount, currency = 'CNY' }) {   // 默认值用解构默认参数
  // amount = 999        // ❌ 开发环境直接报错：Cannot assign to read only property
  return <span>{currency} {amount.toFixed(2)}</span>
}

<Price amount={199} />              // 用默认币种
<Price amount={199} currency="USD" />

// ---------- 展开传递：透传所有 props（注意别把无关的也传下去）----------
function FancyInput({ label, ...rest }) {     // rest 收集其余属性
  return (
    <label>
      {label}
      <input {...rest} />                     {/* 一次性铺开 placeholder/disabled/onChange */}
    </label>
  )
}
<FancyInput label="邮箱" placeholder="请输入" disabled />

// ---------- props.children：组合优于继承 ----------
function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="card-body">{children}</div>   {/* 这里是父组件塞进来的内容 */}
    </div>
  )
}

// 用起来就像原生 HTML 标签一样自然，而且内容由调用方决定
<Card title="订单详情">
  <p>订单号：20260910001</p>
  <p>金额：￥199.00</p>
</Card>

// 甚至可以传「函数」当 children（渲染属性 / Render Props 模式）
function List({ data, children }) {
  return <ul>{data.map((item, i) => children(item, i))}</ul>
}
<List data={orders}>{order => <li>{order.id}</li>}</List>`

const immutableUpdate = `// ============ ❌ 直接修改：引用没变，React 认为「什么都没发生」============
const [todos, setTodos] = useState([{ id: 1, text: '买牛奶', done: false }])

todos.push({ id: 2, text: '买鸡蛋', done: false })   // ❌ 原地改
setTodos(todos)                                      // ❌ 同一个引用 -> Object.is 判等 -> 跳过更新
// 界面纹丝不动，你在控制台看数据却明明多了一条 —— 新手最迷惑的时刻

todos[0].done = true                                 // ❌ 深层原地改，更隐蔽
setTodos(todos)                                      // ❌ 依然被拦

// ============ ✅ 不可变更新：造一个新引用 ============
setTodos([...todos, { id: 2, text: '买鸡蛋', done: false }])           // 追加
setTodos(todos.filter(t => t.id !== 1))                                // 删除
setTodos(todos.map(t => t.id === 1 ? { ...t, done: true } : t))        // 改某一项
setTodos([...todos].sort((a, b) => a.id - b.id))                       // 排序前先复制
setTodos([{ id: 99, text: '插队', done: false }, ...todos])             // 头部插入

// 对象同理
const [user, setUser] = useState({ name: '张三', age: 28 })
setUser({ ...user, age: 29 })           // ✅ 浅拷贝 + 覆盖
setUser(prev => ({ ...prev, age: 30 })) // ✅ 函数式

// ============ 嵌套很深怎么办？============
// 手写展开会变成这样：{ ...s, a: { ...s.a, b: { ...s.a.b, c: 1 } } }
// 两个办法：
// 1. 扁平化 state —— 拆成多个独立 useState，别搞大对象
// 2. 用 Immer 的 produce，写起来像原地改，实际产出新对象
import { produce } from 'immer'
setState(produce(draft => { draft.a.b.c = 1 }))    // ✅ 自动生成不可变新对象

// React 19 的 useOptimistic 也是这个思路：新值靠「合并」，不靠原地改`

const functionalUpdate = `// ============ ❌ 直接更新：连续调用会丢更新 ============
const [count, setCount] = useState(0)

function handleClick() {
  setCount(count + 1)   // count 是快照里的 0 -> 排入 1
  setCount(count + 1)   // 还是快照里的 0 -> 又排入 1
  setCount(count + 1)   // 还是 0 -> 又排入 1
}
// 结果：count === 1，不是 3。因为这一轮渲染里 count 永远是 0。

// 真实业务里更常见的翻车：
// 一次点击里同时要 «加入购物车» 和 «更新总价»，两个更新都基于旧快照
handleAdd = () => {
  setCart(cart.concat(item))       // ❌
  setTotal(total + item.price)     // ❌
}

// ============ ✅ 函数式更新：把「怎么算」交给 React ============
function handleClickFixed() {
  setCount(c => c + 1)   // 排入 c => c + 1
  setCount(c => c + 1)   // 排入 c => c + 1
  setCount(c => c + 1)   // 排入 c => c + 1
}
// React 按顺序依次执行：0 -> 1 -> 2 -> 3 ✅

handleAddFixed = () => {
  setCart(prev => prev.concat(item))            // ✅
  setTotal(prev => prev + item.price)           // ✅
}

// 📌 判断标准：只要新值依赖旧值，就用函数式。
//    完全依赖外部已知量（setVisible(true)、setName(input)）时直接传也行。

// ============ 自动批处理：三次 setState 只渲染一次 ============
function handleBatched() {
  setCount(c => c + 1)
  setFlag(f => !f)
  setList(l => l.concat(x))
  // React 18+ 会合并成一次重渲染（事件里、setTimeout 里、Promise.then 里都会合并）
  // 如果想立刻拿到 DOM，用 flushSync —— 但很少有正当理由
}

// 面试常问：setState 之后立刻 console.log(state) 拿到什么？
// 答：旧值。因为 state 是这次渲染的快照，新一轮渲染还没开始。`

const lazyInit = `// ❌ 每次渲染都算一遍，算完就扔
const [report, setReport] = useState(buildHugeReport(orders))
//                                       ↑ 渲染 -> 执行 -> 结果被忽略

// ✅ 传函数：React 只在「首次挂载」时调用它一次
const [report, setReport] = useState(() => buildHugeReport(orders))

// 真实场景（都该用惰性初始化）：
const [token] = useState(() => localStorage.getItem('token'))       // 读本地存储
const [config, setConfig] = useState(() => JSON.parse(rawConfig))   // 解析大 JSON
const [tree, setTree] = useState(() => buildTree(flatList))         // 建树/建索引
const [initial] = useState(() => createEmptyFormModel())            // 构造大对象

// ⚠️ 注意：初始化只算一次，之后 props 变了也不会重算。
//    如果确实需要「props 变化时重置 state」，应该改 key 强制重建组件：
<UserForm key={user.id} user={user} />
//         ↑ key 变了 -> React 卸载旧实例、挂载新实例 -> state 回到初始值
//    这是 React 里「重置组件状态」的官方推荐姿势，比在 useEffect 里 setState 干净得多。`

const controlledForm = `// ============ 受控组件：值住在 React state 里 ============
function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // 因为是受控的，可以「边输入边校验」
  function handleEmail(e) {
    const v = e.target.value
    setEmail(v)
    setError(!v.includes('@') ? '邮箱格式不对' : '')
  }

  const canSubmit = email.includes('@') && password.length >= 6

  return (
    <form onSubmit={e => { e.preventDefault(); login(email, password) }}>
      <input value={email} onChange={handleEmail} placeholder="邮箱" />
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        placeholder="密码（至少 6 位）"
      />
      {error && <p className="error">{error}</p>}
      <button disabled={!canSubmit}>登录</button>   {/* 校验不过就禁用按钮 */}
    </form>
  )
}

// ============ 非受控组件：值住在 DOM 里 ============
function SearchBox() {
  const inputRef = useRef(null)

  function handleSearch() {
    // 只在需要时把值读出来，中间过程不重渲染
    console.log('搜索：', inputRef.current.value)
  }

  return (
    <>
      <input ref={inputRef} defaultValue="" placeholder="搜索商品" />
      <button onClick={handleSearch}>搜索</button>
    </>
  )
}

// ============ 两者结合：只受控「需要联动的那个」============
// 一个 50 字段的收货表单，如果全部受控，每敲一个字符就重渲染 50 个字段。
// 折中方案：只有「省市区三级联动」这几个字段受控，其余保持非受控，
// 提交时用 FormData 一次性收集：
function handleSubmit(e) {
  e.preventDefault()
  const data = Object.fromEntries(new FormData(e.currentTarget))
  submit(data)
}
// 这也是 react-hook-form 的核心思路（第④页展开）`

const liftingStateUp = `// ❌ 问题：两个兄弟组件都需要「当前温度」
//    温度放在 Temperature 里，Input 就改不了；放在 Input 里，Temperature 就看不到

// ✅ 解法：把状态提升到共同父级
function Calculator() {
  const [celsius, setCelsius] = useState(25)      // ← 状态住在这里

  return (
    <div>
      {/* 往下发数据：温度值 */}
      <TemperatureDisplay celsius={celsius} />
      {/* 往下发「改数据的能力」：回调函数 */}
      <TemperatureInput celsius={celsius} onChange={setCelsius} />
    </div>
  )
}

// 纯展示组件：只收数据，不知道数据从哪来
function TemperatureDisplay({ celsius }) {
  const f = celsius * 9 / 5 + 32
  return <p>{celsius}°C = {f.toFixed(1)}°F</p>
}

// 编辑组件：不自己存值，改的时候喊一声
function TemperatureInput({ celsius, onChange }) {
  return (
    <input
      type="number"
      value={celsius}
      onChange={e => onChange(Number(e.target.value))}   // 数据向上流动
    />
  )
}

// 📌 两个判断信号，说明你已经需要「状态提升」了：
//   1. 两个组件的数据要保持同步
//   2. 两个组件都要改同一份数据
// 至于提升到哪一层？答案是：提升到「它们的最近共同祖先」，别再往上了。
// 状态放得离使用点越近，重渲染的范围就越小（第⑤页会讲这一点）。`

const miniUseState = `// ============================================================
// 手写迷你 useState：把 React 内部的「状态槽 + 闭包」扒开看
// ============================================================

const slots = []          // 状态槽数组 —— React 内部就是这样按「调用顺序」存 state 的
let cursor = 0            // 游标：每次渲染开始时归零，useState 按顺序占用 0、1、2…
let renders = 0           // 渲染次数
let dirty = false         // 有没有被调度更新

function reset() {
  slots.length = 0
  cursor = 0
  renders = 0
  dirty = false
}

// ---------- 核心：useState 的实现（10 行）----------
function useState(initial) {
  const idx = cursor++                     // 这个 useState 是第几个调用 -> 决定它用哪个槽
  if (!(idx in slots)) {
    // 首次挂载：如果传的是函数就调用它（惰性初始化）
    slots[idx] = typeof initial === 'function' ? initial() : initial
    log('    [初始化] slots[' + idx + '] =', slots[idx])
  }
  const setState = function (next) {
    const prev = slots[idx]
    // 函数式更新：把「怎么算」交给 React，参数是最新值
    const value = typeof next === 'function' ? next(prev) : next
    if (Object.is(value, prev)) {
      log('    ⚠️  Object.is(新值, 旧值) === true（同一个引用 / 全等），React 放弃这次更新')
      return
    }
    slots[idx] = value
    dirty = true
    log('    📮 [调度] slots[' + idx + '] =', value, '，标记 dirty')
  }
  // 注意：返回的第一项是「本次渲染快照」里的值，不是实时值！
  return [slots[idx], setState]
}

// ---------- 一个函数组件 ----------
function TodoApp(tag) {
  cursor = 0                    // ← 渲染开始！游标归零，靠调用顺序重新和状态槽对齐
  renders++
  const [items, setItems] = useState(['买牛奶'])
  const [filter, setFilter] = useState('all')
  const [count, setCount] = useState(0)
  log('  🔄 第 ' + renders + ' 次渲染 [' + tag + '] items=' + JSON.stringify(items) +
      ', filter=' + filter + ', count=' + count)
  return { items, setItems, filter, setFilter, count, setCount }
}

// React 收到 dirty 标记后，重新调用组件 —— 这就是「重渲染」
function flush(tag) {
  if (!dirty) {
    log('  → 没有更新被调度，UI 保持原样')
    return
  }
  dirty = false
  TodoApp(tag)
}

// ============================================================
log('==================================================')
log('场景 1：状态是快照 —— setState 之后立刻读，还是旧值')
log('==================================================')
reset()
const app = TodoApp('首次渲染')
log('  这轮渲染里读到 filter =', app.filter)
app.setFilter('done')
log('  setFilter("done") 之后立刻读 app.filter =', app.filter, '  ← 还是旧值！')
app.setFilter('all')
app.setFilter('done')
log('  又调了两次之后读 app.filter =', app.filter, '  ← 依然是快照里的旧值')
log('  （setState 不改当前变量，它只是请求 React 重新调用这个组件）')
flush('重新渲染')
log('  ↑ 只有重新渲染后，新的一轮才拿到 filter = done')

log('')
log('==================================================')
log('场景 2：直接更新 vs 函数式更新（都是调三次）')
log('==================================================')
reset()
let c1 = TodoApp('首次渲染')
log('  ❌ 写成 setCount(count + 1) 三次：')
c1.setCount(c1.count + 1)     // 快照里的 count 是 0 -> 排入 1
c1.setCount(c1.count + 1)     // 还是 0 -> 排入 1，但和当前值相等，被 Object.is 拦下
c1.setCount(c1.count + 1)     // 同上
flush('重新渲染')
log('  ↑ 期望 +3，实际只 +1 —— 三次都基于同一张快照里的 0')

log('')
reset()
const c2 = TodoApp('首次渲染')
log('  ✅ 写成 setCount(c => c + 1) 三次：')
c2.setCount(function (c) { return c + 1 })
c2.setCount(function (c) { return c + 1 })
c2.setCount(function (c) { return c + 1 })
flush('重新渲染')
log('  ↑ 每次收到的都是「上一次更新后的最新值」，正确 +3')

log('')
log('==================================================')
log('场景 3：不可变更新 —— 直接 push 不触发更新')
log('==================================================')
reset()
const t = TodoApp('首次渲染')
t.items.push('买鸡蛋')                  // ❌ 原地修改：数据变了，但引用没变
log('  push 之后 items =', t.items, '（数据确实多了一条）')
t.setItems(t.items)                    // 把同一个引用交回去
flush('重新渲染')
log('  ↑ UI 完全没动。数据变了但引用没变，React 根本不知道要重新渲染')

t.setItems(t.items.concat(['买面包']))   // ✅ 新数组 = 新引用
flush('重新渲染')
log('  ↑ 这次才更新成功')

log('')
log('==================================================')
log('🧠 三句话总结：')
log('  1. state 是「引用」，换新引用才算变（Object.is 判等）')
log('  2. state 是「快照」，本轮渲染里它不会变')
log('  3. 新值依赖旧值时，一律用函数式更新 setX(v => ...)')
log('==================================================')`
</script>
