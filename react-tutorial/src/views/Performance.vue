<template>
  <div>
    <h1 class="page-title">⑤ 性能优化</h1>
    <p class="page-subtitle">先测量再优化 —— memo、并发特性与那份按性价比排序的清单</p>

    <!-- ===== 渲染流程 ===== -->
    <h2 class="section-title">🔬 先把渲染流程再捋一遍</h2>
    <div class="section-content">
      <p>React 的「渲染（Render）」分两个阶段，理解它们的区别是理解所有优化手段的前提：</p>
      <p><strong>render 阶段</strong>：调用你的组件函数，生成新的虚拟 DOM，跟上一棵对比算出差异。
      这个阶段是<strong>纯计算、没有副作用</strong>，所以 React 可以中途暂停、可以丢弃整棵结果、
      可以按优先级重排——这就是 React 18+ 并发渲染的基础。</p>
      <p><strong>commit 阶段</strong>：把算好的差异应用到真实 DOM 上，然后执行 <code>useLayoutEffect</code> /
      <code>useEffect</code>。这个阶段<strong>同步执行、不可中断</strong>，因为改到一半的 DOM 用户会看见。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 272"
        role="img"
        aria-label="渲染两阶段：state 变化触发更新 → render 纯计算可打断 → commit 改真实 DOM 同步执行"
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

    <div class="highlight-box">
      <strong>💡 一个重要推论：</strong>「组件重渲染」<strong>不等于</strong>「DOM 被修改」。
      重渲染只是重新执行了一次你的函数、做了一次 diff。如果 diff 结果为空，
      commit 阶段什么都不会做。<strong>所以「组件多渲染一次」本身通常不是性能问题</strong>——
      真正的性能问题来自「这个组件函数执行起来很贵」（比如渲染 5000 个表格单元）。
      这决定了优化的方向：<strong>用 memo 跳过昂贵的子树，而不是无脑 memo 所有组件</strong>。
    </div>

    <!-- ===== 重渲染三来源 ===== -->
    <h2 class="section-title">🔁 什么时候会重渲染</h2>

    <table class="data-table">
      <thead>
        <tr><th>触发源</th><th>说明</th><th>怎么优化</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>① 自身的 state 变了</strong></td>
          <td>调用 <code>setState</code> 且新值 <code>Object.is</code> 不等</td>
          <td>把状态拆细、就近放置；高频值用 <code>useRef</code> 不进 state</td>
        </tr>
        <tr>
          <td><strong>② 父组件重渲染</strong></td>
          <td><strong>默认无条件跟着渲染</strong>——React 完全不检查 props 有没有变</td>
          <td><code>React.memo</code> 包住子树；把不变的部分提到外面或用 <code>children</code> 传</td>
        </tr>
        <tr>
          <td><strong>③ Context value 变了</strong></td>
          <td>Provider 的 value 引用变了，所有消费者重渲染</td>
          <td><code>useMemo</code> 包 value、拆分 Context、换 Zustand 这类按 selector 订阅的库</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 第 ② 条是最大的误区。</strong>很多人以为「props 没变，子组件就不会渲染」——
      <strong>错</strong>。React 默认的行为是：父组件重渲染，整棵子树无条件重渲染。
      想跳过，必须显式用 <code>React.memo</code> 包。这就是为什么
      「状态放得离使用点越近越好」——状态提得越高，被牵连重渲染的子树越大。
    </div>

    <!-- ===== React.memo ===== -->
    <h2 class="section-title">🧊 React.memo：浅比较 props 跳过渲染</h2>
    <div class="section-content">
      <p><code>React.memo(Component)</code> 返回一个包装后的组件：渲染前先浅比较新旧 props，
      <strong>全部相等就跳过渲染，直接复用上次的结果</strong>。注意它默认做的是
      <strong>浅比较</strong>（只比第一层，用 <code>Object.is</code>），不是深比较。</p>
      <p>由此推出最关键的一条：<strong>memo 单独用，效果往往等于零</strong>。
      因为只要 props 里有一个每次新建的数组、对象或函数，
      浅比较就会失败，memo 白包。</p>
    </div>

    <pre class="code-block">{{ memoCode }}</pre>

    <div class="highlight-box error">
      <strong>🚨 最常见的无效优化：</strong>
      <code>const Child = memo(Child)</code> 之后发现并没有少渲染，
      原因就是父组件写了 <code>&lt;Child onSelect={() =&gt; …} list={'{'}[] {'}'} /&gt;</code>——
      每次渲染都是新函数、新数组。要让 memo 生效，
      <strong>必须用 <code>useCallback</code> 稳住函数、<code>useMemo</code> 稳住对象/数组</strong>。
      两者是一套的，拆开用就是自欺欺人。
    </div>

    <!-- ===== 旗舰 sim 1 ===== -->
    <h2 class="section-title">🧪 旗舰实验一：重渲染计数器</h2>
    <div class="section-content">
      <p>下面这段代码模拟一棵真实的组件树，逐个统计「父组件 state 变化」时
      每个子组件到底渲染了几次。三组对照实验：<strong>① 不用 memo → 全部重渲染；
      ② 用 memo 但不稳定 props → 一半失效；③ memo + useCallback/useMemo → 真正跳过。</strong></p>
    </div>

    <CodeRunner :initial-code="renderCountSim" />

    <!-- ===== 常见误用 ===== -->
    <h2 class="section-title">🚫 常见误用：优化反而变慢</h2>

    <table class="data-table">
      <thead>
        <tr><th>误用</th><th>为什么反而更慢</th><th>正确做法</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>给每个组件都套 <code>memo</code></td>
          <td>每次渲染都要做一次 props 浅比较（遍历所有 key）；props 多而复杂时，比较成本可能超过渲染成本</td>
          <td>只给<strong>渲染昂贵</strong>（大列表行、复杂图表）且 props 稳定、会被频繁牵连渲染的组件套</td>
        </tr>
        <tr>
          <td>用 <code>useMemo</code> 包 <code>a + b</code></td>
          <td>建依赖数组 + 比较引用 + 存缓存，比直接加一下贵得多</td>
          <td>只缓存<strong>计算量大</strong>的（排序、过滤万条数据、正则解析）</td>
        </tr>
        <tr>
          <td>用 <code>useCallback</code> 包一个没往下传的函数</td>
          <td>没有任何收益，只增加内存和比较开销</td>
          <td>只在它要作为 <strong>props 传给 memo 组件</strong> 或作为 <strong>effect 依赖</strong> 时才包</td>
        </tr>
        <tr>
          <td>把状态放在最顶层大 store</td>
          <td>任何字段变化都可能让全树重渲染</td>
          <td>状态就近放置；用 selector 精确订阅（第⑥页）</td>
        </tr>
        <tr>
          <td>用 <code>index</code> 当 key</td>
          <td>列表插入 / 排序时大量节点被误判为「内容变了」，重写 DOM</td>
          <td>用业务 id 当 key（第①页已详述）</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🆕 React Compiler：让这些手写优化变成可选项。</strong>
      编译器在构建时自动分析组件，给你插入等价的记忆化代码。
      它 1.0 已于 2025-10 稳定，新的 Vite / Next.js 项目默认启用。
      <strong>但这不代表可以不懂 memo</strong>：编译器的优化是有前提的
      （代码必须符合 React 规则，比如不直接改 props、不在渲染中改外部变量），
      而且它也不解决「状态放得太高」这类结构问题。
    </div>

    <!-- ===== 列表虚拟化 ===== -->
    <h2 class="section-title">📜 列表虚拟化：万行表格的救命稻草</h2>
    <div class="section-content">
      <p>假如一个表格要显示 10000 行，每行 10 个单元格，那就是 10 万个 DOM 节点。
      浏览器光创建和布局它们就要好几秒，滚动也会卡成幻灯片。
      <strong>但用户的屏幕同时只能看到大约 20 行</strong>——剩下 9980 行渲染了根本没人看。</p>
      <p><strong>虚拟化（Virtualization / Windowing）</strong>就是只渲染视口内的那几十行，
      上下用撑高的空白占位，滚动时动态替换内容。10000 行的表格，真实 DOM 永远只有几十行。</p>
    </div>

    <pre class="code-block">{{ virtualization }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 虚拟化的代价：</strong>行高需要固定或可预测（动态行高要额外测量，会有跳动）；
      <code>Ctrl+F</code> 浏览器搜索只能找到视口内的内容；
      无障碍（屏幕阅读器）需要额外处理。所以<strong>行数在 200 以内就别虚拟化了</strong>，
      分页是更简单有效的方案。
    </div>

    <!-- ===== 代码分割 ===== -->
    <h2 class="section-title">📦 代码分割：让首屏不下载用不到的代码</h2>
    <div class="section-content">
      <p>默认情况下，打包器会把所有代码打成一个巨大的 JS 文件，用户打开首页就要下载整个应用——
      包括那个他可能永远不会点进去的「数据大屏」和「富文本编辑器」。
      <code>React.lazy</code> 让一个组件变成<strong>按需加载的独立 chunk</strong>。</p>
    </div>

    <pre class="code-block">{{ codeSplitting }}</pre>

    <div class="highlight-box">
      <strong>💡 配合打包器的效果：</strong>Vite / webpack 看到 <code>import()</code> 就会自动
      把这个模块拆成单独的文件（chunk）。用户访问首页只下载首页那个 chunk，
      点进详情页才下载详情页的。<strong>通常能把首屏 JS 体积砍掉 40%~70%</strong>，
      这是性价比最高的优化之一——不需要改任何业务逻辑。
    </div>

    <!-- ===== 并发特性 ===== -->
    <h2 class="section-title">⚡ 并发特性：useTransition 与 useDeferredValue</h2>
    <div class="section-content">
      <p>这是 React 18 引入、React 19 成熟的「让卡顿变不卡」的工具。核心思路不是
      「少渲染几次」，而是<strong>「把渲染按紧急程度排队，让紧急的先做」</strong>。</p>
      <p>典型场景：搜索框 + 一个要渲染 10000 行结果的大列表。
      用户每敲一个字符，都要先重渲染大列表才能更新输入框，于是输入明显卡顿。
      <code>useTransition</code> 把「更新大列表」标成<strong>非紧急</strong>：
      React 先渲染输入框（紧急），大列表的渲染可以被中断、被新的输入抢占，
      等用户手停了再算完。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>工具</th><th>作用</th><th>怎么写</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>useTransition</code></td>
          <td>把一个<strong>更新操作</strong>标记为非紧急，附带 <code>isPending</code></td>
          <td><code>startTransition(() =&gt; setList(next))</code></td>
        </tr>
        <tr>
          <td><code>useDeferredValue</code></td>
          <td>让某个<strong>值</strong>「慢半拍」，先用旧值渲染，再在后台追上新值</td>
          <td><code>const deferred = useDeferredValue(keyword)</code></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 别和防抖 / 节流搞混——它们解决的是完全不同的问题。</strong><br/>
      <strong>防抖节流</strong>控制的是<strong>「执行频率」</strong>：
      300ms 内不重复发请求，是为了不给服务器压力、不做无用功。
      <strong>并发特性</strong>控制的是<strong>「渲染优先级」</strong>：
      请求照发、渲染照做，只是让紧急的更新插队。
      用了 <code>useDeferredValue</code> 仍然要做防抖——一个管网络，一个管渲染。
    </div>

    <!-- ===== 旗舰 sim 2 ===== -->
    <h2 class="section-title">🧪 旗舰实验二：紧急更新插队</h2>
    <div class="section-content">
      <p>下面用「每次按键都跑一次 60ms 的重活」来模拟大列表渲染。
      对比「同步阻塞」和「非紧急后台追赶」两种模式下，输入框的响应体验差异。</p>
    </div>

    <CodeRunner :initial-code="deferredSim" />

    <!-- ===== 状态管理的影响 ===== -->
    <h2 class="section-title">🏗️ 状态管理的性能影响：放得越近越好</h2>
    <div class="section-content">
      <p>一个反直觉但很重要的事实：<strong>造成性能问题最多的不是渲染逻辑，而是状态放错了地方。</strong>
      把「输入框的草稿值」放到顶层 store，就会导致整棵树在每次按键时重渲染。</p>
    </div>

    <pre class="code-block">{{ statePlacement }}</pre>

    <h2 class="section-title">🔎 测量：React DevTools Profiler</h2>
    <div class="section-content">
      <p><strong>最重要的建议：先测量，再优化。</strong>
      凭直觉猜「哪里慢」几乎总是猜错——真实瓶颈经常在你完全没想到的组件上
      （比如某个第三方库的表格，或者一个每次渲染都重新 <code>sort()</code> 的列表）。
      React DevTools 的 Profiler 面板能直接把答案摆在你面前。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>功能</th><th>怎么用</th><th>看什么</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>录制（Record）</strong></td>
          <td>点圆点开始录制 → 操作页面 → 停止</td>
          <td>每次 commit 的耗时排行，找出「最贵的那次更新」</td>
        </tr>
        <tr>
          <td><strong>火焰图（Flame Chart）</strong></td>
          <td>录制后默认视图</td>
          <td>横条越宽 = 渲染耗时越长；灰色=本次未渲染，彩色=渲染了</td>
        </tr>
        <tr>
          <td><strong>Ranked（排行）</strong></td>
          <td>切换到 Ranked 标签</td>
          <td>按耗时从高到低列出组件，直接锁定头号嫌疑人</td>
        </tr>
        <tr>
          <td><strong>Highlight updates</strong></td>
          <td>设置里勾选「Highlight updates when components render」</td>
          <td>操作页面时哪些组件在闪蓝框——肉眼定位「谁在不该渲染的时候渲染」</td>
        </tr>
        <tr>
          <td><strong>Why did this render?</strong></td>
          <td>点某个组件后看右侧面板</td>
          <td>直接告诉你原因：props 变了 / state 变了 / 父组件渲染 / Context 变了 / hooks 变了</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一个实用流程：</strong>① 用「Highlight updates」扫一眼，找到不该闪的组件；
      ② 用 Profiler 录制，在 Ranked 里确认它是不是真的贵；
      ③ 看「Why did this render」确定原因；
      ④ 对症下药（memo / useCallback / 拆 Context / 挪状态位置）；
      ⑤ <strong>再测一次</strong>确认真的变快了，而不是自我感觉良好。
    </div>

    <h2 class="section-title">📋 优化清单（按性价比排序）</h2>

    <table class="data-table">
      <thead>
        <tr><th>优先级</th><th>做什么</th><th>收益 / 成本</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>🥇 先做</strong></td><td>代码分割：<code>React.lazy</code> + 路由级 <code>Suspense</code></td><td>首屏 JS 砍一半，改动极小</td></tr>
        <tr><td><strong>🥇 先做</strong></td><td>长列表分页 or 虚拟化</td><td>万行表格从卡死到流畅，效果立竿见影</td></tr>
        <tr><td><strong>🥇 先做</strong></td><td>把状态放得离使用点更近</td><td>从结构上消灭大半重渲染，零 API 成本</td></tr>
        <tr><td><strong>🥈 其次</strong></td><td>拆分 Context / <code>useMemo</code> 包 value</td><td>解决「改一个值，全应用重渲染」</td></tr>
        <tr><td><strong>🥈 其次</strong></td><td><code>React.memo</code> + <code>useCallback</code> + <code>useMemo</code> 三件套</td><td>只对验证过昂贵的子树做，收益中等</td></tr>
        <tr><td><strong>🥉 按需</strong></td><td><code>useTransition</code> / <code>useDeferredValue</code></td><td>解决「输入卡顿」这类优先级问题</td></tr>
        <tr><td><strong>🥉 按需</strong></td><td>图片懒加载、<code>content-visibility: auto</code></td><td>属于浏览器侧优化，与 React 无关但常常最有效</td></tr>
        <tr><td><strong>🎁 白送</strong></td><td>启用 React Compiler</td><td>自动插入记忆化，但要求代码符合 React 规则</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 最后再强调一次：不要凭感觉优化。</strong>
      没有 Profiler 数据支撑的 memo 和 useMemo，至少有 70% 是无效的，
      剩下的 30% 里还有一半让代码更难读、维护成本更高。
      <strong>「清晰 > 聪明，测量 > 猜测」</strong>——这是性能优化的全部纪律。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><strong>父渲染子必渲染</strong>（默认如此，要跳过就加 memo）；
      memo 要配 <strong>useCallback / useMemo</strong> 才生效；
      状态<strong>放得越近越好</strong>；长列表<strong>先虚拟化</strong>；
      卡顿用 <strong>Transition 调优先级</strong>（不是防抖）；
      <strong>先测量，再优化</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 渲染两阶段：纵向步骤轨道
const flowSteps = [
  { num: '1', title: 'state 变化', desc: '触发更新', color: '#087ea4', text: '#05566e' },
  { num: '2', title: 'render', desc: '纯计算，可打断可丢弃', color: '#087ea4', text: '#05566e' },
  { num: '3', title: 'commit', desc: '改真实 DOM，同步', color: '#087ea4', text: '#05566e' },
]
const flowY = (i: number) => 60 + i * 76

const memoCode = `// ============ ❌ 包了 memo，但 props 不稳定 = 白包 ============
const ProductRow = memo(function ProductRow({ product, onSelect }) {
  console.log('渲染 ProductRow', product.id)
  return <tr onClick={() => onSelect(product.id)}><td>{product.name}</td></tr>
})

function ProductTable({ products }) {
  // ❌ 每次渲染都是新的函数引用 -> memo 的浅比较失败 -> 全部重渲染
  const handleSelect = (id) => setSelectedId(id)
  // ❌ 每次渲染都是新数组
  const columns = ['名称', '价格', '库存']

  return <>{products.map(p => <ProductRow key={p.id} product={p} onSelect={handleSelect} />)}</>
}

// ============ ✅ 稳定 props，memo 才真正生效 ============
const ProductRow2 = memo(function ProductRow2({ product, onSelect }) {
  console.log('渲染 ProductRow2', product.id)
  return <tr onClick={() => onSelect(product.id)}><td>{product.name}</td></tr>
})

function ProductTable2({ products }) {
  // useCallback：依赖不变 -> 引用不变 -> memo 生效
  const handleSelect = useCallback((id) => setSelectedId(id), [])
  // useMemo：依赖不变 -> 引用不变
  const columns = useMemo(() => ['名称', '价格', '库存'], [])

  return <>{products.map(p => <ProductRow2 key={p.id} product={p} onSelect={handleSelect} />)}</>
}

// ============ ✅ 更彻底的方案：把子组件当 children 传进去 ============
// children 是父组件「创建好的元素」，它的身份不随中间层组件重渲染而改变
function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false)     // 这个状态变化不会波及 children
  return (
    <div className={collapsed ? 'side-collapsed' : ''}>
      <Sidebar onToggle={() => setCollapsed(c => !c)} />
      <main>{children}</main>            {/* ← children 引用稳定，不会跟着重渲染 */}
    </div>
  )
}

function Page() {
  return (
    <Layout>
      <ExpensiveChart data={bigData} />   {/* Layout 重渲染时它不会跟着重渲染 */}
    </Layout>
  )
}
// 这是比 memo 更「结构正确」的解法：把状态和它影响的 UI 关在一起。

// ============ 自定义比较函数（谨慎使用）============
const Item = memo(
  function Item({ data }) { /* ... */ },
  (prev, next) => prev.data.id === next.data.id && prev.data.version === next.data.version
)
// ⚠️ 自定义比较函数写错的代价很大（会渲染永不更新）。
//    大多数时候用默认的浅比较 + 稳定 props 就够了。`

const virtualization = `// ============ ❌ 直接渲染 10000 行 ============
function BigTable({ rows }) {          // rows.length === 10000
  return (
    <table>
      <tbody>
        {rows.map(r => (
          <tr key={r.id}>
            {columns.map(c => <td key={c}>{r[c]}</td>)}   {/* 10 万个 DOM 节点！*/}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
// 结果：首屏要好几秒，滚动卡成 PPT，内存飙升。

// ============ ✅ react-window：只渲染视口内的行 ============
import { FixedSizeList } from 'react-window'

function BigList({ rows }) {
  const Row = ({ index, style }) => (
    // ⚠️ style 必须原样透传 —— 它带着 react-window 算好的绝对定位
    <div style={style} className="row">
      {rows[index].name} —— {rows[index].amount}
    </div>
  )

  return (
    <FixedSizeList
      height={600}          // 可视区高度
      itemCount={rows.length}
      itemSize={48}         // 每行固定高度（虚拟化的前提）
      width="100%"
    >
      {Row}
    </FixedSizeList>
  )
}
// 无论 rows 有 1 万行还是 100 万行，真实 DOM 永远只有视口内的那 13 行。
// 1 万行的滚动从「卡成 PPT」变成「和 20 行一样流畅」。

// ============ 表格场景用 react-virtuoso 更省事 ============
import { TableVirtuoso } from 'react-virtuoso'
// 它直接帮你渲染出真正的 <table> 结构，不用自己处理 div 撑高
<TableVirtuoso
  data={rows}
  fixedHeaderContent={() => <tr><th>名称</th><th>金额</th></tr>}
  itemContent={(index, row) => (<><td>{row.name}</td><td>{row.amount}</td></>)}
/>

// ============ 动态行高 / 无限滚动 ============
// 用 useInfiniteQuery 拉数据 + IntersectionObserver 触发加载
function LoadMore({ onLoadMore }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore()
    })
    observer.observe(el)
    return () => observer.disconnect()      // 别忘了清理
  }, [onLoadMore])
  return <div ref={ref}>加载中…</div>
}

// 📌 判断标准（经验值）：
//    < 100 行  -> 直接渲染，别折腾
//    100~500 行 -> 分页
//    > 500 行   -> 虚拟化`

const codeSplitting = `// ============ ❌ 静态导入：所有代码进同一个 bundle ============
import HeavyChart from './HeavyChart'          // 200KB 的图表库
import RichEditor from './RichEditor'          // 300KB 的富文本编辑器

function Dashboard() {
  const [tab, setTab] = useState('overview')
  // 用户可能只看 overview，却下载了 500KB 用不到的代码
  return tab === 'overview' ? <Overview /> : <HeavyChart />
}

// ============ ✅ React.lazy：按需加载 ============
import { lazy, Suspense } from 'react'

// 注意：lazy 只接受「默认导出」的模块
const HeavyChart = lazy(() => import('./HeavyChart'))
const RichEditor = lazy(() => import('./RichEditor'))

function Dashboard() {
  const [tab, setTab] = useState('overview')
  return (
    <Suspense fallback={<ChartSkeleton />}>      {/* 加载中显示骨架屏 */}
      {tab === 'chart' ? <HeavyChart /> : <Overview />}
    </Suspense>
  )
}
// 效果：打包器把 HeavyChart 拆成独立 chunk，"overview" 首屏完全不下载它，
//      点「图表」标签时才去请求 —— 首屏 JS 体积立省 200KB。

// ============ ✅ 最佳实践：路由级懒加载 ============
// 每个页面一个 chunk，首屏只下载首页
const routes = [
  { path: '/',          component: lazy(() => import('./pages/Home')) },
  { path: '/orders',    component: lazy(() => import('./pages/Orders')) },
  { path: '/dashboard', component: lazy(() => import('./pages/Dashboard')) },
]

function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes />                    {/* 切换路由时才加载对应 chunk */}
    </Suspense>
  )
}

// ============ ✅ 预加载：在用户「将要点击」时提前拉 ============
// 鼠标悬停时就预取，点击时已经在缓存里了，用户感知为「瞬间打开」
<Link
  to="/dashboard"
  onMouseEnter={() => import('./pages/Dashboard')}   // 提前把 chunk 拉进缓存
>
  数据大屏
</Link>
// 这是「首屏体积」和「切换速度」之间最优雅的平衡：
// 首屏不下载，但用户真要跳转时已经准备好了。`

const statePlacement = `// ============ ❌ 状态放太高：一次输入，全应用重渲染 ============
function App() {
  const [draft, setDraft] = useState('')      // 只是搜索框的草稿值！

  return (
    // App 重渲染 -> 整棵树无条件重渲染
    // 侧边栏、图表、表格……全都白渲染了一遍，只为了更新一个输入框
    <div>
      <Sidebar />
      <Header keyword={draft} onKeywordChange={setDraft} />
      <MainContent />       {/* 和 draft 毫无关系，但每次都跟着渲染 */}
      <Footer />
    </div>
  )
}

// ============ ✅ 把状态放到使用它的地方 ============
function SearchBox() {
  // 状态住在自己家里，变化只影响自己这一小块
  const [draft, setDraft] = useState('')
  return <input value={draft} onChange={e => setDraft(e.target.value)} />
}

function App() {
  // 想搜索的时候，再通过 URL 或回调把「已提交的关键词」传出去
  return (
    <div>
      <Sidebar />
      <SearchBox />         {/* 只有它自己会因输入而重渲染 */}
      <MainContent />
      <Footer />
    </div>
  )
}
// 📌 判断标准：这个状态「最远被谁读到」？就放在那个组件或其父组件里。
//    状态每往上提一层，重渲染的波及范围就大一圈。

// ============ ❌ 另一种常见错误：派生值也存成 state ============
const [orders, setOrders] = useState([])
const [totalPrice, setTotalPrice] = useState(0)          // 能从 orders 算出来
useEffect(() => {
  setTotalPrice(orders.reduce((s, o) => s + o.amount, 0))  // 多一次渲染 + 可能不一致
}, [orders])
// ✅ 直接算（真觉得贵再用 useMemo）
const totalPrice2 = useMemo(
  () => orders.reduce((s, o) => s + o.amount, 0),
  [orders]
)

// ============ ✅ 高频更新的值不要进 state ============
// 鼠标位置、滚动位置、动画进度这类每帧都变的值，放 state 就是每秒 60 次重渲染
function Tracker() {
  const posRef = useRef({ x: 0, y: 0 })
  useEffect(() => {
    function onMove(e) {
      posRef.current = { x: e.clientX, y: e.clientY }
      // 直接改 DOM，或者用 requestAnimationFrame 节流后再 setState
      tooltipRef.current.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
  return <div ref={tooltipRef} />
}

// ============ ✅ 列表：把重活下推到「行」组件 ============
// ❌ 在父组件里算好所有行的样式，父组件一变整个列表重算
// ✅ 每行只接收原始数据，自己算自己的（配合 memo，未变的行直接跳过）
const Row = memo(function Row({ order }) {
  const isOverdue = useMemo(() => isPast(order.deadline), [order.deadline])
  return <tr className={isOverdue ? 'overdue' : ''}><td>{order.id}</td></tr>
})
// 📌 这是「状态放得越近越好」在列表场景的延伸：
//    计算也放得越近越好，让 memo 真正有机会跳过整行。`

const renderCountSim = `// ============================================================
// 旗舰实验：重渲染计数器
// 模拟一棵组件树，统计「父组件 state 变化」时各子组件渲染了几次
// ============================================================

// ---------- 工具：React.memo 用的浅比较 ----------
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

// ---------- 组件定义 ----------
// memo: 这个组件有没有用 React.memo 包
// kind: props 里有没有「不稳定」的东西
const components = [
  { name: 'Header',      memo: false },   // 没包 memo
  { name: 'Sidebar',     memo: true  },   // 包了 memo，但 props 里有每次新建的数组
  { name: 'ProductList', memo: true  },   // 包了 memo，但 props 里有每次新建的函数
  { name: 'Footer',      memo: true  },   // 包了 memo，props 全是稳定值
]

// 用 useCallback 包住的稳定函数引用（只创建一次）
function stableOnSelect() { /* 稳定的引用 */ }

// 每次父组件渲染时，重新生成传给子组件的 props
function makeProps(useStableDeps) {
  return {
    Header:      { title: '电商后台' },
    // ❌ 每次都是新数组 —— 需要用 useMemo 稳住
    Sidebar:     { menu: useStableDeps ? STABLE_MENU : ['订单', '商品'] },
    // ❌ 不用 useCallback 就是新函数
    ProductList: { onSelect: useStableDeps ? stableOnSelect : function () {} },
    // ✅ 全是原始值，浅比较天然相等
    Footer:      { year: 2026 },
  }
}
const STABLE_MENU = ['订单', '商品']     // 模块级常量，引用永远不变

// ---------- 跑一次「父组件重渲染」----------
function rerender(label, memoEnabled, useStableDeps) {
  // 父组件渲染两次：prev 是上一次的 props，next 是这一次的 props
  const prev = makeProps(useStableDeps)
  const next = makeProps(useStableDeps)

  const rendered = []
  components.forEach(function (c) {
    const name = c.name
    let skipped = false
    if (memoEnabled && c.memo) {
      skipped = shallowEqual(prev[name], next[name])   // memo 的浅比较
    }
    if (!skipped) rendered.push(name)
  })

  log(label)
  log('   重渲染 ' + rendered.length + ' / ' + components.length + ' 个 -> [' + rendered.join(', ') + ']')
  return rendered.length
}

log('组件树：<App> 下面是 Header / Sidebar / ProductList / Footer')
log('Header 没包 memo；其余三个都包了 memo。现在 App 的某个 state 变了：')
log('')

const noMemo = rerender('① 完全不优化（连 memo 都没有）', false, false)

const memoUnstable = rerender('② 加了 React.memo，但 props 不稳定（函数、数组每次新建）', true, false)

const memoStable = rerender('③ React.memo + useCallback/useMemo 稳住 props', true, true)

log('')
log('============ 结果对照 ============')
log('  ① 无 memo            ：' + noMemo + ' 个组件重渲染（父渲染子必渲染）')
log('  ② 有 memo，props 不稳：' + memoUnstable + ' 个组件重渲染（部分失效）')
log('  ③ memo + 稳定 props  ：' + memoStable + ' 个组件重渲染（真正跳过）')
log('')
log('🔍 逐项分析 ② 为什么只跳过一个：')
log('   Header      : 没包 memo -> 必然重渲染')
log('   Sidebar     : 包了 memo，但 menu={[…]} 每次是新数组 -> Object.is 不等 -> 比较失败')
log('   ProductList : 包了 memo，但 onSelect={() => {}} 每次是新函数 -> 比较失败')
log('   Footer      : 包了 memo，props 是 { year: 2026 } -> 浅比较相等 -> ✅ 跳过')
log('')
log('🧠 结论：memo 只是「浅比较 props」。要让比较通过，')
log('   props 里的函数必须用 useCallback 稳住，对象/数组必须用 useMemo 稳住。')
log('   两者是一套的，拆开用就等于没包 memo。')
log('')
log('⚠️ 反过来说：如果 props 本来就稳定（Footer 那种原始值），')
log('   或者这个组件渲染起来很便宜，那 memo 带来的收益也很小 ——')
log('   比较 props 本身也要花时间，别给每个组件都套。')`

const deferredSim = `// ============================================================
// 旗舰实验：useTransition / useDeferredValue 的「紧急更新插队」
// ============================================================
// 场景：搜索框 + 一个渲染要花 60ms 的大列表
// 关键区别：React 把更新分成「紧急」（输入框必须立刻响应）
//          和「非紧急」（大列表可以等一等、可以被抢占）

const HEAVY_MS = 60      // 模拟大列表渲染一次的开销

function heavyRender() {
  return delay(HEAVY_MS).then(function () { return HEAVY_MS })
}

// ------------------------------------------------------------
log('============ ❌ 没有并发特性：每次按键都同步阻塞 ============')
let t0 = Date.now()
const typed1 = []
for (const ch of ['r', 're', 'rea']) {
  typed1.push(ch)
  await heavyRender()                       // 输入后必须同步把大列表渲染完
  log('  输入框显示 "' + ch + '" —— 列表渲染完（阻塞了 ' + HEAVY_MS + 'ms）')
}
const blocking = Date.now() - t0
log('  三次按键总耗时约 ' + blocking + 'ms')
log('  ☠️ 用户的手速是 100ms 一次，而每次渲染要 60ms —— 输入明显「粘手」')
log('     因为输入框只能排队等大列表渲染完才能更新')

// ------------------------------------------------------------
log('')
log('============ ✅ 用 useTransition / useDeferredValue ============')
t0 = Date.now()
const typed2 = []
const background = []                       // 后台「非紧急」的任务队列

for (const ch of ['r', 're', 'rea']) {
  typed2.push(ch)
  log('  ⌨️  输入框立刻显示 "' + ch + '"（紧急更新插队，不等列表）')
  background.push(heavyRender())            // 列表渲染丢到后台，可被下一次输入抢占
}

// 用户手停了，React 才开始把后台的非紧急渲染算完
await Promise.all(background)
const nonBlocking = Date.now() - t0
log('  ✅ 列表最终追上了最新输入："rea"')
log('  总耗时约 ' + nonBlocking + 'ms，但输入框全程零阻塞')
log('')
log('============ 对比 ============')
log('  同步阻塞  ：输入框要等 ' + HEAVY_MS + 'ms 才更新 -> 卡顿明显')
log('  非紧急插队：输入框 0ms 更新，列表在后台追 -> 手感流畅')
log('')
log('📌 代码长这样（真实 React）：')
log('   const [isPending, startTransition] = useTransition()')
log('   onChange = e => {')
log('     setKeyword(e.target.value)                    // 紧急：输入框')
log('     startTransition(() => setList(search(e.target.value)))  // 非紧急：大列表')
log('   }')
log('')
log('   或者更简单的用法：')
log('   const deferred = useDeferredValue(keyword)      // 这个值慢半拍')
log('   <BigList keyword={deferred} />                  // 大列表用旧值先渲染')
log('')
log('⚠️ 别忘了和防抖的区别：')
log('   防抖 控制「执行频率」（少发几次请求，保护服务端）')
log('   Transition 控制「渲染优先级」（请求照发，让输入先响应）')
log('   两者解决不同问题，真实项目里经常要一起用。')`
</script>
