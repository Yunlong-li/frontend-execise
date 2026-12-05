<template>
  <div>
    <h1 class="page-title">④ 数据流与副作用</h1>
    <p class="page-subtitle">单向数据流、请求竞态、缓存与失效 —— 从 useEffect 到 TanStack Query</p>

    <!-- ===== 单向数据流 ===== -->
    <h2 class="section-title">⬇️ 单向数据流：数据向下，事件向上</h2>
    <div class="section-content">
      <p>React 的数据流只有一条规则：<strong>数据（props / Context / store 的值）自上而下流动，
      事件（回调函数）自下而上传递</strong>。这条规则带来的最大好处是<strong>可预测</strong>——
      界面上某个数字不对，你只需要沿着「它从哪来」往上找，不用怀疑某个角落的代码偷偷改了它。</p>
      <p>对比一下双向绑定：<code>v-model</code> 或 <code>ngModel</code> 看起来省事，
      但当一个数据被五个地方双向绑定时，谁会改它、什么时候改，就没人说得清了。
      React 把它拆成两件事：<code>value={'{'}x{'}'}</code> 明确「值从哪来」，
      <code>onChange</code> 明确「谁改了它」。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 272"
        role="img"
        aria-label="单向数据流：父组件持有 state → props 数据向下 → 子组件只读消费"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="272" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="oneWayY(0)" x2="52" :y2="oneWayY(oneWaySteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />
        <g v-for="(step, i) in oneWaySteps" :key="step.num">
          <rect x="88" :y="oneWayY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="oneWayY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="oneWayY(i)" r="18" :fill="step.color" />
          <text x="52" :y="oneWayY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="oneWayY(i) - 9" dominant-baseline="central" :fill="step.text" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="oneWayY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ oneWayFlow }}</pre>

    <!-- ===== 数据获取演进 ===== -->
    <h2 class="section-title">📜 数据获取的演进史（重点）</h2>
    <div class="section-content">
      <p>这一节是本页的核心。理解「为什么会演进」，比记住某个库的 API 重要得多——
      因为每一步都是被上一阶段的真实痛点逼出来的。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 348"
        role="img"
        aria-label="数据获取演进史：useEffect + fetch → 竞态修复 → TanStack Query → RSC + Server Actions"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="348" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="evolutionY(0)" x2="52" :y2="evolutionY(evolutionSteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />
        <g v-for="(step, i) in evolutionSteps" :key="step.num">
          <rect x="88" :y="evolutionY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="evolutionY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="evolutionY(i)" r="18" :fill="step.color" />
          <text x="52" :y="evolutionY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="evolutionY(i) - 9" dominant-baseline="central" :fill="step.text" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="evolutionY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <h2 class="section-title">① 阶段一：useEffect + fetch</h2>
    <div class="section-content">
      <p>最直觉的写法，也是所有教程的起点。它能跑，但只覆盖了「取一次数据」这一种最简单的情况，
      一旦遇到真实业务，五个问题全部暴露：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>具体表现</th><th>后果</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>竞态</strong>（Race Condition）</td>
          <td>先发的慢请求后返回，覆盖了后发的快请求结果</td>
          <td>搜索框显示的内容和输入框对不上</td>
        </tr>
        <tr>
          <td><strong>瀑布请求</strong>（Waterfall）</td>
          <td>父组件请求完才渲染子组件，子组件再发请求，串行排队</td>
          <td>三层层级就是三个 RTT，首屏慢一倍</td>
        </tr>
        <tr>
          <td><strong>没有缓存</strong></td>
          <td>返回上一页、切换 Tab 都重新请求</td>
          <td>白刷接口，用户看到不必要的 loading 闪烁</td>
        </tr>
        <tr>
          <td><strong>没有重试 / 去重</strong></td>
          <td>网络抖一下就一直白屏；两个组件同时请求同一份数据发两次</td>
          <td>体验差、接口压力大</td>
        </tr>
        <tr>
          <td><strong>卸载后 setState</strong></td>
          <td>用户秒退页面，请求回来时组件已经没了</td>
          <td>控制台警告、内存泄漏</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ stage1Fetch }}</pre>

    <h2 class="section-title">② 阶段二：修掉竞态</h2>
    <div class="section-content">
      <p>竞态的本质是：<strong>「请求发出去」和「结果被采纳」之间没有对应关系</strong>。
      所以修法就是给每次请求发一个「票」，只有最新那张票的结果才允许写进 state。
      有两种实现：<strong>顺序标记（ignore flag / requestId）</strong>和
      <strong>AbortController（真正取消请求，省流量）</strong>。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 不要用 <code>isMounted</code> 这种变量来糊弄。</strong>
      早期教程流行的 <code>let isMounted = true</code> 只能防止「卸载后 setState」，
      <strong>完全防不住竞态</strong>——因为组件没卸载，只是连续发了两次请求。
      这是最常见的误用，要能区分这两件事。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：亲眼看见请求竞态</h2>
    <div class="section-content">
      <p>下面这段代码用<strong>不同延迟的假请求</strong>模拟真实网络：用户输入 <code>a</code>（慢，120ms），
      紧接着输入 <code>ab</code>（快，30ms）。先跑「无保护版本」，
      你会看到<strong>慢请求的结果覆盖了正确结果</strong>；再跑两个修复版本，对比输出。</p>
    </div>

    <CodeRunner :initial-code="raceConditionSim" />

    <pre class="code-block">{{ raceFixCode }}</pre>

    <h2 class="section-title">🔁 瀑布请求 vs 并行请求</h2>
    <div class="section-content">
      <p>另一个「不修就是性能事故」的问题：<strong>有依赖关系的请求串行是必须的，
      但没依赖关系的请求串行就是纯浪费</strong>。看下面这个对比。</p>
    </div>

    <CodeRunner :initial-code="waterfallSim" />

    <!-- ===== 阶段三 ===== -->
    <h2 class="section-title">③ 阶段三：数据请求库（TanStack Query / SWR）</h2>
    <div class="section-content">
      <p>当你把竞态、缓存、重试、失效、轮询、乐观更新都手写一遍之后，会发现
      <strong>这段代码写第五遍的时候你就该抽成库了</strong>——而 TanStack Query（原 React Query）
      和 SWR 就是别人抽好的那一层。它们的核心洞察是：
      <strong>服务端数据不是「状态」，是「缓存」</strong>。</p>
      <p>用 <code>useState</code> 存服务端数据就像把别人家的东西搬到自己家存——
      你既不知道它什么时候过期，也不知道别人改了没有。请求库把它当成
      「带过期时间的缓存」，按 <code>queryKey</code> 管理：</p>
    </div>

    <pre class="code-block">{{ tanstackQuery }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>手写 useEffect + fetch</th><th>TanStack Query</th></tr>
      </thead>
      <tbody>
        <tr><td>缓存</td><td>没有，切页面就重来</td><td>按 queryKey 缓存，默认 staleTime 内直接用缓存</td></tr>
        <tr><td>去重</td><td>两个组件同时请求就发两次</td><td>相同 key 的并发请求自动合并成一次</td></tr>
        <tr><td>竞态</td><td>要自己写 AbortController</td><td>内置处理，不需要你操心</td></tr>
        <tr><td>重试</td><td>没有</td><td>默认失败重试 3 次，指数退避</td></tr>
        <tr><td>失效刷新</td><td>手动维护刷新逻辑</td><td><code>invalidateQueries</code> 一行搞定</td></tr>
        <tr><td>乐观更新</td><td>手写回滚逻辑，容易出错</td><td><code>onMutate</code> + <code>onError</code> 回滚</td></tr>
        <tr><td>窗口聚焦刷新</td><td>想都别想</td><td>内置（切回标签页自动刷新）</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">④ 阶段四：Server Components + Server Actions</h2>
    <div class="section-content">
      <p>React 19 / Next.js 的方向更激进：<strong>干脆不在客户端取数</strong>。
      Server Component（RSC）在服务端执行，可以直接 <code>await</code> 数据库查询，
      把渲染结果发给客户端，而且<strong>它的代码不会进入客户端 bundle</strong>——
      客户端拿到的 JS 更少，首屏更快，也根本不存在「请求竞态」和「加载中状态」。</p>
      <p>写数据的部分交给 <strong>Server Actions</strong>：一个标了 <code>'use server'</code> 的
      async 函数，可以被客户端表单直接调用，React 自动处理网络传输、pending 状态和错误。</p>
    </div>

    <pre class="code-block">{{ rscCode }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 别急着上 RSC。</strong>它需要框架支持（Next.js App Router、
      React Router 的 RSC 实验特性等），有明确的心智成本，而且不是所有场景都值得。
      <strong>判断标准：</strong>SEO / 首屏要求高的内容型站点收益大；
      纯内部的后台管理系统用 TanStack Query 就够了。
    </div>

    <!-- ===== 三态与 Suspense ===== -->
    <h2 class="section-title">🎭 加载 / 错误 / 空 三态处理</h2>
    <div class="section-content">
      <p>任何异步界面都有<strong>四种</strong>视觉状态，漏掉任何一种都会让用户困惑：
      <strong>加载中</strong>（骨架屏）、<strong>出错</strong>（可重试的提示）、
      <strong>空</strong>（「暂无数据」而不是一直转圈）、<strong>成功</strong>（内容）。</p>
      <p>最常见的低级 bug 就是「把空数组当成成功渲染」——用户看到一片空白，
      不知道是没数据还是加载失败了。</p>
    </div>

    <pre class="code-block">{{ threeStates }}</pre>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 208"
        role="img"
        aria-label="异步三态：加载中（Suspense fallback）、成功（渲染内容）、出错（ErrorBoundary）"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="df-status-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="208" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          v-for="(arrow, i) in statusArrows"
          :key="'arrow-' + i"
          :x1="arrow.x1"
          y1="104"
          :x2="arrow.x2"
          y2="104"
          stroke="#94a3b8"
          stroke-width="2"
          marker-end="url(#df-status-arrow)"
        />

        <g v-for="(s, i) in statusStates" :key="'state-' + i">
          <rect :x="s.x" :y="64" width="276" height="80" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect :x="s.x" y="64" width="6" height="80" rx="3" :fill="s.dot" />
          <text
            :x="s.x + 141"
            y="96"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="s.text"
            font-size="17"
            font-weight="700"
          >{{ s.title }}</text>
          <text
            :x="s.x + 141"
            y="124"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#475569"
            font-size="13"
          >{{ s.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== Context 陷阱 ===== -->
    <h2 class="section-title">🕳️ Context 的性能陷阱</h2>
    <div class="section-content">
      <p>Context 用起来很爽，但有一个非常隐蔽的性能陷阱：
      <strong><code>&lt;Provider value={'{'}…{'}'}&gt;</code> 的 value 一旦是新建的对象，
      Provider 所在组件每次重渲染，都会让<strong>所有</strong>消费者组件重渲染</strong>——
      哪怕它们用到的字段一个都没变。</p>
      <p>因为 React 比较的是 value 这个<strong>对象本身</strong>（<code>Object.is</code>），
      而 <code>{'{'} user, setUser {'}'}</code> 每次渲染都是全新的对象。</p>
    </div>

    <pre class="code-block">{{ contextPitfall }}</pre>

    <!-- ===== 表单 ===== -->
    <h2 class="section-title">📝 表单处理：受控 vs 非受控 vs react-hook-form</h2>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>重渲染次数</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>受控</strong>（useState）</td><td>每个字符 → 整个表单组件重渲染一次</td><td>字段少（&lt; 10），需要实时校验 / 联动</td></tr>
        <tr><td><strong>非受控</strong>（ref / FormData）</td><td>零重渲染</td><td>简单表单、文件上传；提交时才要值</td></tr>
        <tr><td><strong>react-hook-form</strong></td><td>默认零重渲染，只有订阅了该字段的组件更新</td><td>大表单、复杂校验、动态字段</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 react-hook-form 为什么快？</strong>它默认用 <strong>非受控</strong>（ref）
      收集值，通过 <code>register</code> 把输入框注册进来，用订阅机制只通知
      「关心这个字段的组件」。所以一个 50 字段的表单，输入时只有那个字段对应的
      错误提示组件可能重渲染，而不是整棵树。字段越多，优势越明显。
    </div>

    <pre class="code-block">{{ formLibrary }}</pre>

    <h2 class="section-title">🆕 React 19 Actions：表单的官方新姿势</h2>
    <div class="section-content">
      <p>React 19 把「表单提交」这件事收进了框架：<code>&lt;form action={'{'}fn{'}'}&gt;</code>
      直接接一个 async 函数。React 自动帮你处理<code>preventDefault</code>、
      收集 <code>FormData</code>、pending 状态、重置表单、错误上抛给 ErrorBoundary。</p>
    </div>

    <pre class="code-block">{{ react19Actions }}</pre>

    <h2 class="section-title">🏢 应用场景</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">搜索框实时建议</div>
        <p>竞态最经典的发生地。必须做防抖 + 竞态保护，否则用户快速输入时
        下拉框里会出现「上上个关键词」的结果。</p>
      </div>
      <div class="card">
        <div class="card-title">详情页数据加载</div>
        <p>用 queryKey 带上 id（<code>['user', userId]</code>），切到另一个用户时
        自动重新请求；返回上一页时直接用缓存，秒开无 loading。</p>
      </div>
      <div class="card">
        <div class="card-title">乐观点赞 / 收藏</div>
        <p>点下去立刻变红，背后发请求。失败时回滚 + 提示。
        <code>useOptimistic</code> 或 TanStack Query 的 <code>onMutate</code> 都能做。</p>
      </div>
      <div class="card">
        <div class="card-title">无限滚动</div>
        <p><code>useInfiniteQuery</code> + <code>IntersectionObserver</code>：
        滚到底部自动加载下一页，且自带每个游标的缓存和去重。</p>
      </div>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><strong>数据向下、事件向上</strong>；
      请求必防<strong>竞态</strong>（AbortController 或顺序标记）；
      <strong>服务端数据是缓存不是状态</strong>，交给 TanStack Query；
      <strong>四态齐全</strong>（加载 / 错误 / 空 / 成功）才叫写完；
      Context 的 value <strong>要么 useMemo，要么拆</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 单向数据流：纵向步骤轨道
const oneWaySteps = [
  { num: '1', title: '父组件', desc: '持有 state', color: '#087ea4', text: '#05566e' },
  { num: '2', title: 'props', desc: '数据向下', color: '#087ea4', text: '#05566e' },
  { num: '3', title: '子组件', desc: '只读消费', color: '#087ea4', text: '#05566e' },
]
const oneWayY = (i: number) => 60 + i * 76

// 数据获取演进史：纵向步骤轨道
const evolutionSteps = [
  { num: '1', title: '① useEffect + fetch', desc: '能用，但有坑', color: '#087ea4', text: '#05566e' },
  { num: '2', title: '② 竞态修复', desc: 'AbortController', color: '#087ea4', text: '#05566e' },
  { num: '3', title: '③ TanStack Query', desc: '缓存 + 失效', color: '#087ea4', text: '#05566e' },
  { num: '4', title: '④ RSC + Server Actions', desc: '服务端取数', color: '#087ea4', text: '#05566e' },
]
const evolutionY = (i: number) => 60 + i * 76

// 异步三态：横向节点图
const statusStates = [
  { title: '加载中', desc: 'Suspense fallback', x: 24, dot: '#d97706', text: '#92400e' },
  { title: '成功', desc: '渲染内容', x: 342, dot: '#16a34a', text: '#166534' },
  { title: '出错', desc: 'ErrorBoundary', x: 660, dot: '#dc2626', text: '#b91c1c' },
]
const statusArrows = [
  { x1: 310, x2: 336 },
  { x1: 628, x2: 654 },
]

const oneWayFlow = `// ============ 数据向下：props / Context ============
function OrderPage() {
  const [orders, setOrders] = useState([])          // 数据的「家」在这里

  return (
    <div>
      {/* 数据往下传 */}
      <OrderFilter keyword={keyword} onChange={setKeyword} />
      <OrderTable orders={orders} loading={loading} />
    </div>
  )
}

// ============ 事件向上：回调函数 ============
function OrderRow({ order, onCancel }) {            // 子组件只收数据 + 回调
  return (
    <tr>
      <td>{order.id}</td>
      <td>{order.amount}</td>
      {/* 子组件不自己改数据，只是「喊一声」 */}
      <td><button onClick={() => onCancel(order.id)}>取消订单</button></td>
    </tr>
  )
}

// 父组件决定「收到这个事件后做什么」
<OrderRow order={o} onCancel={id => cancelOrder(id)} />

// ============ 为什么这样更好？============
// ✅ 数据只有一个来源，不会出现「两个地方的值不一致」
// ✅ 想知道数据为什么变，只需往上找「谁传了这个回调」
// ✅ 子组件是纯的，好测试：给 props 就能渲染，不需要 mock 全局状态
//
// ⚠️ 代价是「props 钻透」（prop drilling）：
//    孙子的孙子要用爷爷的数据，中间几层都得转发一遍。
//    这时候才轮到 Context / 状态库出场 —— 但别一上来就用。`

const stage1Fetch = `// ============ 阶段一：最直觉的写法 ============
function UserProfile({ userId }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    fetch('/api/users/' + userId)
      .then(res => res.json())
      .then(data => {
        setUser(data)
        setLoading(false)          // ❌ 如果组件已卸载，这里会报警告
      })
      .catch(err => {
        setError(err)
        setLoading(false)
      })
  }, [userId])

  if (loading) return <p>加载中…</p>
  if (error) return <p>出错了</p>
  if (!user) return <p>没有数据</p>      // ← 「空」必须单独处理
  return <h1>{user.name}</h1>
}

// 这段代码能跑，但埋了五个雷：
//   ☠️ 竞态：快速切换 userId 时，先发的慢请求可能后返回，覆盖正确结果
//   ☠️ 卸载后 setState：用户秒退页面 -> 控制台警告 + 内存泄漏
//   ☠️ 无缓存：返回上一页重新请求，白闪一次 loading
//   ☠️ 无重试：网络抖一下就永久白屏
//   ☠️ 无去重：两个组件请求同一个 userId，会打两次接口`

const raceFixCode = `// ============ 修复方案 A：顺序标记（只认最后一次请求）============
useEffect(() => {
  let ignore = false                 // 这次的「票」

  fetch('/api/users/' + userId)
    .then(r => r.json())
    .then(data => {
      if (ignore) return             // 票过期了，结果直接丢弃
      setUser(data)
    })

  // 清理时把票作废：下一次 effect 执行前 / 卸载时都会触发
  return () => { ignore = true }
}, [userId])

// ============ 修复方案 B：AbortController（真正取消请求）============
useEffect(() => {
  const controller = new AbortController()

  fetch('/api/users/' + userId, { signal: controller.signal })
    .then(r => r.json())
    .then(setUser)
    .catch(err => {
      // 主动取消会抛 AbortError，这不是真的错误，要过滤掉
      if (err.name !== 'AbortError') setError(err)
    })

  return () => controller.abort()    // 取消飞到一半的请求，省流量
}, [userId])

// 📌 选哪个？
//    · 顺序标记：纯粹过滤结果，请求照发，简单、零依赖
//    · AbortController：真正掐断连接，省流量、省服务端资源，现代浏览器全支持
//    · 两者都要做「卸载时忽略」，或直接用 TanStack Query 让它替你操心
//
// ⚠️ 常见误用：用 isMounted 变量。
//    它只能防「卸载后 setState」，完全防不住「组件还在、连续两次请求」的竞态。`

const tanstackQuery = `// ============ TanStack Query：把服务端数据当缓存管 ============

// ① 在应用根部包一层
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes />
    </QueryClientProvider>
  )
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,        // 1 分钟内数据视为「新鲜」，直接用缓存不请求
      retry: 2,                    // 失败重试 2 次
      refetchOnWindowFocus: true,  // 切回标签页自动刷新
    },
  },
})

// ② 读数据：useQuery。queryKey 就是缓存的「身份证」
function UserProfile({ userId }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['user', userId],    // 参数变了 -> key 变了 -> 自动重新请求
    queryFn: () => fetch('/api/users/' + userId).then(r => r.json()),
  })

  if (isLoading) return <Skeleton />
  if (isError) return <ErrorTip message={error.message} onRetry={refetch} />
  if (!data) return <Empty />
  return <h1>{data.name}</h1>
}
// 注意：没有 useEffect、没有 AbortController、没有 loading 变量。
// 竞态、去重、缓存、重试全部由库处理 —— 这就是「用对工具」的价值。

// ③ 改数据：useMutation + 失效刷新
function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (newOrder) =>
      fetch('/api/orders', { method: 'POST', body: JSON.stringify(newOrder) }).then(r => r.json()),

    // 成功后让旧的列表缓存失效 -> 自动重新请求最新列表
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

// ④ 乐观更新：先改缓存，失败再回滚
function useToggleLike() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId) => likeApi(postId),

    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ['post', postId] })   // 取消在飞的请求
      const previous = queryClient.getQueryData(['post', postId])       // 存快照，供回滚用
      queryClient.setQueryData(['post', postId], old => ({ ...old, likes: old.likes + 1 }))
      return { previous }                                              // 传给 onError
    },

    onError: (err, postId, context) => {
      queryClient.setQueryData(['post', postId], context.previous)      // ⏪ 回滚
      toast.error('点赞失败，请重试')
    },

    onSettled: (data, err, postId) => {
      queryClient.invalidateQueries({ queryKey: ['post', postId] })     // 最终和服务端对齐
    },
  })
}

// ============ SWR：更轻量的同类选择 ============
// 名字来自 stale-while-revalidate：先用旧数据渲染，同时后台重新验证
const { data, error, isLoading, mutate } = useSWR('/api/user', fetcher)
// SWR 更小更简单；TanStack Query 功能更全（无限滚动、乐观更新工具、DevTools）。
// 选哪个都行，关键是要用其中一个，而不是再手写 useEffect + fetch。`

const rscCode = `// ============ Server Component：在服务端直接 await ============
// 文件：app/product/[id]/page.jsx（Next.js App Router）
// 默认就是 Server Component —— 没有 'use client' 就是服务端组件

async function ProductPage({ params }) {
  // ✅ 直接查数据库，没有任何「接口」这一层
  const product = await db.product.findUnique({ where: { id: params.id } })
  const reviews = await db.review.findMany({ where: { productId: product.id } })

  // 这里可以放心用密钥、连数据库 —— 这些代码不会进客户端 bundle
  return (
    <article>
      <h1>{product.name}</h1>
      <Price value={product.price} />
      <ReviewList reviews={reviews} />
    </article>
  )
}

// 对比一下客户端组件要写多少东西：
//   useState x3（data/loading/error）+ useEffect + 竞态保护 + 空态 + Suspense
// Server Component 里这些全都没有 —— 因为代码根本不在浏览器里跑。

// 只有需要交互的部分才标 'use client'，它才有 JS 发给浏览器
'use client'
function AddToCartButton({ productId }) {
  const [count, setCount] = useState(1)
  return <button onClick={() => addToCart(productId, count)}>加入购物车</button>
}

// ============ Server Actions：写数据的部分 ============
'use server'
async function createOrder(formData) {
  const user = await getCurrentUser()
  const order = await db.order.create({
    data: { userId: user.id, items: formData.get('items') },
  })
  revalidatePath('/orders')          // 让订单列表缓存失效
  redirect('/orders/' + order.id)
}

// 客户端直接用，React 自动处理网络传输
'use client'
function OrderForm() {
  return (
    <form action={createOrder}>
      <input name="items" />
      <SubmitButton />
    </form>
  )
}

// 📌 收益：数据在离数据库最近的地方取，客户端零 JS、零请求瀑布、零竞态。
// 📌 代价：需要框架支持、不能随便用浏览器 API、调试链路变长。`

const threeStates = `// ============ 四态齐全：加载 / 错误 / 空 / 成功 ============
function OrderList({ status }) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })

  // ... 请求逻辑 ...

  // ✅ 四态显式分支，一个不漏
  if (state.status === 'loading') return <OrderSkeleton />          // 1. 加载：骨架屏优于转圈
  if (state.status === 'error')   return <ErrorTip onRetry={refetch} />  // 2. 错误：必须能重试
  if (state.data.length === 0)    return <Empty tip="还没有订单，去逛逛吧" /> // 3. 空：给引导
  return <Table rows={state.data} />                                 // 4. 成功

  // ☠️ 最常见的低级 bug：用 data.length > 0 && <Table /> 代替「空」分支
  //    用户看到的是一片空白，不知道是「没数据」还是「加载失败」
}

// ============ Suspense + ErrorBoundary：声明式的三态 ============
// 用 React 19 的 use() 或框架的边界，把三态从「组件内部 if」提升到「组件外部包裹」
function Page() {
  return (
    // ErrorBoundary 捕获子树里抛出的错误 -> 降级 UI
    <ErrorBoundary fallback={<ErrorPage />}>
      {/* Suspense 捕获子树里「还没就绪」的 Promise -> 显示 fallback */}
      <Suspense fallback={<OrderSkeleton />}>
        <OrderList />        {/* 这里可以放心 await / use()，不用管 loading */}
        <RecommendList />
      </Suspense>
    </ErrorBoundary>
  )
}

// 与 useEffect 写法的区别：
//   命令式：状态机在组件内部，每个组件都要写一遍三态
//   声明式：边界在组件外部，一个 Suspense 管一片区域，业务组件只写「成功的样子」
//
// 📌 ErrorBoundary 至今没有 Hook 版本，必须用类组件或 react-error-boundary 库。
//    React 19 里可以把 <form action> 抛出的错误直接上抛给它，不用 try/catch。`

const contextPitfall = `// ============ ❌ 陷阱写法：value 每次渲染都是新对象 ============
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('light')

  return (
    // 每次重渲染，React 都看到一个新的对象字面量
    // Object.is(prevValue, nextValue) === false -> 所有消费者全部重渲染
    <AuthContext.Provider value={{ user, setUser, theme, setTheme }}>
      {children}
    </AuthContext.Provider>
  )
}
// 后果：改一个 theme，所有只用了 user 的组件也跟着重渲染。
//      在一个 50 个页面都用 Context 的应用里，这就是卡顿的根因。

// ============ ✅ 解法一：useMemo 包住 value ============
function AuthProviderFixed({ children }) {
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('light')

  const value = useMemo(
    () => ({ user, setUser, theme, setTheme }),
    [user, theme]                 // 只有这两个真的变了，value 才是新对象
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ============ ✅ 解法二：拆分 Context（更推荐）============
// 按「变化频率」和「使用方」拆开，各管各的
const UserContext = createContext(null)        // 变化少，几乎所有页面都用
const ThemeContext = createContext('light')    // 变化中等，只有样式组件用

function Providers({ children }) {
  const [user, setUser] = useState(null)
  const [theme, setTheme] = useState('light')

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <ThemeContext.Provider value={theme}>
        {children}
      </ThemeContext.Provider>
    </UserContext.Provider>
  )
}
// 现在改 theme，只影响读 ThemeContext 的组件，user 那一支完全不动。

// ============ ✅ 解法三：用「状态外置」的库 ============
// Zustand / Jotai 天然按 selector 订阅，根本不存在这个问题（第⑥页详讲）
const useAuthStore = create(set => ({
  user: null,
  theme: 'light',
  setUser: (user) => set({ user }),
}))
// 组件里：const user = useAuthStore(s => s.user)  ← 只订阅 user
// theme 变了，这个组件不会重渲染。

// 📌 判断标准：Context 适合「变化频率低 + 需要跨很多层读取」的值。
//    需要高频变化 + 精确订阅，就该换库了。`

const formLibrary = `// ============ react-hook-form：大表单的最优解 ============
import { useForm } from 'react-hook-form'

function CheckoutForm() {
  const {
    register,                                             // 把输入框「注册」进来
    handleSubmit,
    formState: { errors, isSubmitting },                  // 只订阅需要的东西
    watch,
  } = useForm({ mode: 'onBlur' })                          // 失焦时才校验，输入时不打扰

  const onSubmit = async (data) => {
    await submitOrder(data)
  }

  // watch 只订阅「需要联动的那个字段」—— 只有它变化会触发重渲染
  const payMethod = watch('payMethod')

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* register 展开后自带 ref / onChange / onBlur / name，不用手写 value+setState */}
      <input {...register('phone', {
        required: '请输入手机号',
        pattern: { value: /^1[3-9]\\d{9}$/, message: '手机号格式不对' },
      })} placeholder="手机号" />
      {errors.phone && <p className="error">{errors.phone.message}</p>}

      <input {...register('address', { required: '请输入地址' })} placeholder="收货地址" />
      {errors.address && <p className="error">{errors.address.message}</p>}

      {/* 条件字段：只有选了「银行卡」才渲染，但状态由 RHF 统一管 */}
      <select {...register('payMethod')}>
        <option value="alipay">支付宝</option>
        <option value="card">银行卡</option>
      </select>
      {payMethod === 'card' && <input {...register('cardNo')} placeholder="卡号" />}

      <button disabled={isSubmitting}>{isSubmitting ? '提交中…' : '提交订单'}</button>
    </form>
  )
}

// ============ 它为什么比重渲染少的 useState 方案快？============
// 1. 默认【非受控】：输入时不 setState，值存在 DOM 里，通过 ref 读
// 2. 按字段订阅：<input> 的变化只通知「订阅了这个字段名」的地方
//    （上面的 errors.phone 只有手机号出错才更新）
// 3. 校验用 onBlur / onSubmit 模式，避免每敲一个字符跑一次正则
//
// 📌 结论：
//    · 3~5 个字段的小表单 -> useState 受控，简单直接，别过度设计
//    · 10 个以上的大表单 / 动态字段 / 复杂校验 -> react-hook-form
//    · 纯数据收集（不做实时校验）-> 非受控 + FormData，代码最少

// 用 FormData 收集非受控表单（零重渲染）
function quickSubmit(e) {
  e.preventDefault()
  const data = Object.fromEntries(new FormData(e.currentTarget))
  console.log(data)
}`

const react19Actions = `// ============ React 19：<form action={fn}> ============
// 不需要手写 preventDefault / useState / onSubmit 那一套

function CreateTodo() {
  async function createTodo(formData) {
    'use server'                                   // Server Action（或普通 async 函数）
    const title = formData.get('title')
    await db.todo.create({ data: { title } })
  }

  return (
    <form action={createTodo}>
      <input name="title" />
      <button type="submit">添加</button>
    </form>
  )
}
// React 自动做的事：
//   ✅ e.preventDefault()（默认行为被改成调用 action）
//   ✅ 收集表单数据成 FormData 传进去
//   ✅ 提交完成后自动重置表单
//   ✅ action 抛出的错误上抛给最近的 ErrorBoundary

// ============ useFormStatus：子组件里读父表单的状态 ============
// ⚠️ 必须写在 <form> 的【子组件】里，写在同一个组件里读不到
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending, data, method } = useFormStatus()
  return (
    <button disabled={pending}>
      {pending ? '提交中…' : '提交'}
    </button>
  )
}

function Form() {
  return (
    <form action={createTodo}>
      <input name="title" />
      <SubmitButton />                    {/* 它能自动知道所在表单在不在提交中 */}
    </form>
  )
}

// ============ useActionState：拿 action 的返回值和错误 ============
function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    async (prevState, formData) => {
      const res = await login(formData.get('email'), formData.get('password'))
      if (!res.ok) return { error: res.message }
      redirect('/dashboard')
    },
    { error: null }                                  // 初始 state
  )

  return (
    <form action={formAction}>
      <input name="email" />
      <input name="password" type="password" />
      <button disabled={isPending}>{isPending ? '登录中…' : '登录'}</button>
      {state.error && <p className="error">{state.error}</p>}
    </form>
  )
}

// ============ useOptimistic：乐观更新 ============
function TodoList({ todos }) {
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (current, newTodo) => [...current, { ...newTodo, sending: true }]
  )

  async function addTodo(formData) {
    const title = formData.get('title')
    addOptimisticTodo({ id: Date.now(), title })     // 立刻显示，标记为「发送中」
    await createTodoApi(title)                       // 失败的话 React 自动回滚
  }

  return (
    <>
      <form action={addTodo}>
        <input name="title" />
        <button>添加</button>
      </form>
      <ul>
        {optimisticTodos.map(t => (
          <li key={t.id} style={{ opacity: t.sending ? 0.5 : 1 }}>{t.title}</li>
        ))}
      </ul>
    </>
  )
}

// 📌 三个 API 的分工：
//    <form action>       —— 提交入口，自动处理默认行为与重置
//    useFormStatus       —— 读「表单在不在提交中」，用于禁用按钮 / 显示 loading
//    useActionState      —— 读「提交结果」，用于错误提示 / 成功跳转
//    useOptimistic       —— 让 UI 立刻反馈，失败自动回滚
//    以上都是 React 19 的 API，18 及以前没有。`

const raceConditionSim = `// ============================================================
// 旗舰实验：亲眼看见请求竞态，以及两种修法
// ============================================================

// 模拟一次网络请求：延迟不同，返回顺序就会颠倒
function fakeFetch(keyword, ms) {
  return delay(ms).then(function () { return '结果:' + keyword })
}

log('用户操作序列：先输入 "a"（网慢，120ms），紧接着改成 "ab"（网快，30ms）')
log('')

// ------------------------------------------------------------
log('============ ❌ 无保护版本 ============')
let shown = '(空)'

const slow = fakeFetch('a', 120).then(function (r) { shown = r })    // 先发，后到
const fast = fakeFetch('ab', 30).then(function (r) { shown = r })    // 后发，先到

await Promise.all([slow, fast])
log('  最终页面显示：', shown)
log('  ☠️ 用户输入框里明明是 "ab"，列表却显示 "a" 的结果 —— 这就是竞态')
log('     原因：后发的请求先回来，又被后回来的慢请求覆盖了')

// ------------------------------------------------------------
log('')
log('============ ✅ 修复 1：顺序标记（只认最后一次请求）============')
let requestId = 0            // 全局递增的「票号」
shown = '(空)'

function searchWithTicket(keyword, ms) {
  const myTicket = ++requestId               // 每发起一次请求就领一张票
  return delay(ms).then(function () {
    if (myTicket !== requestId) {            // 我的票不是最新的了
      log('  🗑️  丢弃过期结果 "' + keyword + '"（票号 ' + myTicket + '，最新是 ' + requestId + '）')
      return
    }
    shown = '结果:' + keyword
    log('  ✅ 采纳最新结果 "' + keyword + '"（票号 ' + myTicket + '）')
  })
}

const t1 = searchWithTicket('a', 120)
const t2 = searchWithTicket('ab', 30)
await Promise.all([t1, t2])
log('  最终页面显示：', shown, '  ✅ 正确')
log('  适合：简单的搜索场景。请求还是会发出去，只是结果被过滤掉。')

// ------------------------------------------------------------
log('')
log('============ ✅ 修复 2：AbortController（真正取消请求）============')
let controller = null
shown = '(空)'
let aborted = 0

function searchAbortable(keyword, ms) {
  // 发新请求前，先把上一个还在飞的掐断
  if (controller) {
    controller.abort()
    aborted++
    log('  ✂️  取消上一个还没回来的请求')
  }
  controller = new AbortController()
  const signal = controller.signal

  return delay(ms).then(function () {
    if (signal.aborted) {
      log('  🗑️  请求 "' + keyword + '" 已被取消，结果直接丢弃')
      return
    }
    shown = '结果:' + keyword
    log('  ✅ 采纳结果 "' + keyword + '"')
  })
}

const a1 = searchAbortable('a', 120)
const a2 = searchAbortable('ab', 30)
await Promise.all([a1, a2])
log('  最终页面显示：', shown, '  ✅ 正确')
log('  共取消 ' + aborted + ' 个过期请求 —— 真实项目里这就省下了流量和服务端资源')

// ------------------------------------------------------------
log('')
log('============ ⚠️ 对照：isMounted 变量防不住竞态 ============')
log('  很多人用 let isMounted = true 来「修复」，但它只解决「卸载后 setState」。')
log('  上面这个场景组件根本没卸载，只是连续发了两次请求 —— isMounted 依然是 true，')
log('  慢请求照样覆盖新结果。要防竞态，只能用「票号」或 AbortController。')

log('')
log('🧠 一句话：竞态的本质是「请求发出」和「结果被采纳」之间没有对应关系，')
log('   修法就是给每次请求发一张票，只认最新那张。')`

const waterfallSim = `// ============================================================
// 瀑布请求 vs 并行请求：都是三次请求，耗时差一倍
// ============================================================

function fetchUser()          { return delay(80).then(function () { return { id: 1, name: '张三' } }) }
function fetchOrders(userId)  { return delay(80).then(function () { return ['订单A', '订单B'] }) }
function fetchCoupons(userId) { return delay(80).then(function () { return ['满100减20'] }) }

log('============ ❌ 瀑布式：一个接一个串行 ============')
log('  写起来很自然，但每个 await 都要等上一个回来')
let t0 = Date.now()
const user = await fetchUser()
log('  ① 用户信息到了：', user.name)
const orders = await fetchOrders(user.id)
log('  ② 订单到了：', orders.join('、'))
const coupons = await fetchCoupons(user.id)
log('  ③ 优惠券到了：', coupons.join('、'))
const serial = Date.now() - t0
log('  总耗时约 ' + serial + 'ms（80 + 80 + 80，三轮往返）')

log('')
log('============ ✅ 并行：没有依赖关系的请求同时发 ============')
log('  用户信息和优惠券互不依赖 -> 一起发；订单确实依赖 user.id -> 第二步发')
t0 = Date.now()
const pair = await Promise.all([fetchUser(), fetchCoupons(1)])    // 同时发出
const u2 = pair[0]
const c2 = pair[1]
log('  ① 用户信息 + 优惠券同时到达：', u2.name, '/', c2.join('、'))
const o2 = await fetchOrders(u2.id)                               // 这一步确实要等 user
log('  ② 订单到达：', o2.join('、'))
const parallel = Date.now() - t0
log('  总耗时约 ' + parallel + 'ms（80 + 80，两轮往返）')

log('')
log('📊 结果：串行约 ' + serial + 'ms，并行约 ' + parallel + 'ms，快了约 ' +
    Math.round((1 - parallel / serial) * 100) + '%')
log('')
log('🧠 三个实用结论：')
log('  1. 无依赖的请求一律 Promise.all 并行')
log('  2. 能「提前发」的请求就提前发（在父组件就启动，别等子组件挂载）')
log('  3. 层级越深的组件树，瀑布越严重 —— 这正是 Server Components 想解决的问题：')
log('     在服务端一次把数据都查好，压根不给浏览器串联的机会。')`
</script>
