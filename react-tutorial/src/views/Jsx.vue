<template>
  <div>
    <h1 class="page-title">① JSX 与渲染</h1>
    <p class="page-subtitle">JSX 不是模板语言，是 JavaScript —— 以及虚拟 DOM 到底在 diff 什么</p>

    <!-- ===== JSX 是什么 ===== -->
    <h2 class="section-title">📝 JSX 是什么：不是模板，是语法糖</h2>
    <div class="section-content">
      <p>最容易搞错的一点：<strong>JSX 不是模板语言</strong>。它是 JavaScript 的<strong>语法扩展</strong>
      （Syntax Extension），由编译器（Babel / SWC / Oxc）翻译成普通的函数调用。
      你在 JSX 里能做的所有事，本质上都是 JavaScript 能做的事——因为它就是 JavaScript。</p>
    </div>

    <pre class="code-block">{{ jsxToJs }}</pre>

    <div class="highlight-box">
      <strong>💡 编译后长什么样：</strong>React 17 之前编译成 <code>React.createElement('div', ...)</code>，
      所以每个文件都得 <code>import React</code>；<strong>React 17 之后</strong>用的是新的 JSX 转换，
      由编译器自动引入 <code>react/jsx-runtime</code> 里的 <code>jsx()</code> 函数，
      文件里<strong>不用再手写 import React</strong>。下面这个 CodeRunner 里我们就手写一个
      迷你版 <code>jsx()</code> 运行时，看清它到底产出了什么。
    </div>

    <CodeRunner :initial-code="miniJsxRuntime" />

    <!-- ===== 表达式插值 ===== -->
    <h2 class="section-title">🔤 表达式插值：<code>{ }</code> 里能放什么</h2>
    <div class="section-content">
      <p>花括号 <code>{}</code> 里<strong>只能放表达式（Expression），不能放语句（Statement）</strong>。
      判断标准很简单：能赋给变量 <code>const x = ...</code> 的就是表达式。
      <code>if</code>、<code>for</code>、<code>while</code>、<code>switch</code> 都是语句，不能直接放进去。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>你想写</th><th>❌ 不能这样</th><th>✅ 正确写法</th></tr>
      </thead>
      <tbody>
        <tr><td>条件渲染</td><td><code>{'{' if (ok) … {'}'}</code></td><td><code>{'{' ok ? A : B {'}'}</code></td></tr>
        <tr><td>列表渲染</td><td><code>{'{' for (…) … {'}'}</code></td><td><code>{'{' list.map(x =&gt; …) {'}'}</code></td></tr>
        <tr><td>声明变量</td><td><code>{'{' const a = 1 {'}'}</code></td><td>在组件函数顶部声明，模板里直接用</td></tr>
        <tr><td>逻辑判断</td><td><code>{'{' if (a) return … {'}'}</code></td><td>提前 return，或用 <code>&amp;&amp;</code> / 三元</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ <code>&amp;&amp;</code> 的坑（面试高频）：</strong><code>{'{' count &amp;&amp; &lt;List /&gt; {'}'}</code>，
      当 <code>count</code> 是 <code>0</code> 时，结果是 <code>0</code>——而
      <strong>React 会把数字 0 真的渲染到页面上</strong>，你会看到一个莫名其妙的 "0"。
      因为它只跳过 <code>null</code> / <code>undefined</code> / <code>false</code> / <code>true</code>，
      不跳过数字。正确写法是 <code>{'{' count &gt; 0 &amp;&amp; … {'}'}</code>。
    </div>

    <CodeRunner :initial-code="expressionDemo" />

    <!-- ===== 列表与 key ===== -->
    <h2 class="section-title">🔑 列表渲染与 key：不要用 index</h2>
    <div class="section-content">
      <p><code>key</code> 是 React 用来<strong>匹配同层兄弟节点</strong>的身份标识。它不传进组件的 props，
      只用于协调（Reconciliation）。用 <code>index</code> 当 key 的问题在于：
      <strong>index 描述的是「位置」，而不是「这条数据是谁」</strong>。一旦列表发生插入、删除、排序，
      位置和数据就错位了——React 会误以为「第 0 项还是原来那个组件，只是文字变了」，
      于是<strong>复用组件实例并保留它的 state</strong>，导致状态串到别的数据上。</p>
    </div>

    <pre class="code-block">{{ keyRules }}</pre>

    <!-- ===== 属性差异 ===== -->
    <h2 class="section-title">🔧 属性差异：和 HTML 不一样的那些地方</h2>

    <table class="data-table">
      <thead>
        <tr><th>HTML</th><th>JSX</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td><code>class</code></td><td><code>className</code></td><td><code>class</code> 是 JS 保留字</td></tr>
        <tr><td><code>for</code></td><td><code>htmlFor</code></td><td>同上，<code>for</code> 是保留字</td></tr>
        <tr><td><code>style="color:red"</code></td><td><code>style={'{ { color: "red" } }'}</code></td><td>传<strong>对象</strong>，属性名转小驼峰</td></tr>
        <tr><td><code>onclick</code></td><td><code>onClick</code></td><td>事件名小驼峰，值是函数不是字符串</td></tr>
        <tr><td><code>tabindex</code></td><td><code>tabIndex</code></td><td>所有属性统一小驼峰</td></tr>
        <tr><td>自定义属性</td><td><code>data-*</code> / <code>aria-*</code> 原样保留</td><td>其它未知属性会警告</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ attributeDemo }}</pre>

    <div class="highlight-box error">
      <strong>🚨 <code>dangerouslySetInnerHTML</code>：名字里的 "dangerously" 是认真的。</strong>
      它是 React 里插入原始 HTML 的唯一口子，等价于 <code>innerHTML</code>，
      <strong>不会做任何转义</strong>。只要内容里有一丁点用户输入，就是 XSS 漏洞。
      真要用，必须先过 DOMPurify 之类的库清洗。
    </div>

    <!-- ===== Fragment ===== -->
    <h2 class="section-title">🧩 Fragment 与自闭合标签</h2>
    <div class="section-content">
      <p>组件必须返回<strong>单个根节点</strong>。如果不想多一层无意义的 <code>div</code>（多一层 DOM 会影响
      flex / grid 布局，也会让 <code>&lt;table&gt;</code>、<code>&lt;ul&gt;</code> 的语义结构出错），
      就用 Fragment：<code>&lt;&gt;…&lt;/&gt;</code>（简写）或 <code>&lt;React.Fragment&gt;</code>（可带 key）。</p>
      <p>另外 JSX 里<strong>所有没有子元素的标签都必须自闭合</strong>：<code>&lt;img /&gt;</code>、
      <code>&lt;br /&gt;</code>、<code>&lt;MyComponent /&gt;</code>。这是 JSX 的硬性语法要求。</p>
    </div>

    <pre class="code-block">{{ fragmentDemo }}</pre>

    <!-- ===== 虚拟 DOM 与 Diff ===== -->
    <h2 class="section-title">🌳 虚拟 DOM 与 Diff：为什么要多这一层</h2>
    <div class="section-content">
      <p><strong>虚拟 DOM（Virtual DOM）</strong>是用普通 JS 对象描述真实 DOM 结构的树。每次渲染，
      React 都生成一棵新树，然后跟上一棵对比（diff），算出最小改动集再应用到真实 DOM。</p>
      <p>多这一层的收益不是「比手写 DOM 快」——手写必然是理论最快的——而是
      <strong>把「算出改哪里」的成本从「你手写」变成「机器自动做」，同时给 React 留出了一个
      可以随意丢弃、重排、中断的中间层</strong>（这正是并发渲染的前提）。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>协调（Reconciliation）规则</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>只做同层比较</strong></td><td>不做跨层级移动的尝试，树再深也只是 O(n)。跨层移动会被当成「删除 + 新建」</td></tr>
        <tr><td><strong>类型不同，直接重建整棵子树</strong></td><td><code>&lt;div&gt;</code> 换成 <code>&lt;span&gt;</code>，或组件类型变了：旧子树整个卸载，state 全部丢失</td></tr>
        <tr><td><strong>类型相同，只更新变化的属性</strong></td><td>复用同一个真实 DOM 节点，<code>className</code>、<code>style</code> 按需打补丁</td></tr>
        <tr><td><strong>列表靠 key 匹配同层兄弟</strong></td><td>key 相同 → 复用（含 state）；key 找不到 → 新建；多余的 key → 卸载</td></tr>
      </tbody>
    </table>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 272"
        role="img"
        aria-label="渲染流程：state 变化触发重渲染 → render 阶段算 vDOM + diff → commit 阶段改真实 DOM"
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

    <div class="section-content">
      <p><strong>为什么要分两阶段？</strong>render 阶段是纯计算、没有副作用，所以 React 可以
      中途暂停去做更紧急的事、甚至把整棵树算完再扔掉。commit 阶段要碰真实 DOM，
      必须同步跑完，否则用户会看到「改了一半」的界面。</p>
      <p><strong>自动批处理（Automatic Batching）</strong>：React 18 起，不管在事件回调、
      <code>setTimeout</code> 还是 <code>Promise.then</code> 里，多次 <code>setState</code> 都会被合并成
      一次渲染。React 17 只在 React 事件处理器里批处理。这意味着
      <code>setA(1); setB(2)</code> 只会重渲染一次，而不是两次——这也是为什么
      「连续三次 setCount」在同一个批次里不会渲染三次。</p>
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：手写迷你 JSX 运行时 + Diff</h2>
    <div class="section-content">
      <p>下面这段代码把 React 最核心的两件事都实现了一遍：
      <strong>① 手写 <code>h(type, props, ...children)</code></strong> 生成虚拟 DOM 对象树，
      <strong>② 手写 <code>render(vnode)</code></strong> 把它变成「字符串形式的 DOM 描述」
      （沙盒里没有 <code>document</code>，用它代替真实 DOM），
      <strong>③ 手写简易 diff</strong>，对比「用 index 当 key」和「用 id 当 key」
      在列表头部插入一条数据时的操作次数差异。点运行看结果。</p>
    </div>

    <CodeRunner :initial-code="diffSim" />

    <div class="highlight-box warning">
      <strong>⚠️ 结论：</strong>index 当 key 时，插入一条数据让<strong>几乎整个列表的文本都被重写</strong>；
      id 当 key 时，React 一眼就看出「只有一条是新来的」，<strong>只做 1 次创建</strong>。
      这还只是性能问题——如果那些 <code>&lt;li&gt;</code> 里有输入框（组件内部有 state），
      index 当 key 会导致<strong>输入内容串行到别的数据上</strong>，那就是功能 bug 了。
    </div>

    <h2 class="section-title">🏢 应用场景：什么时候必须给 key</h2>
    <div class="section-content">
      <p><strong>任何 <code>map</code> 出来的列表都要给 key</strong>，且必须来自数据本身、稳定、唯一：
      数据库 id、订单号、uuid。以下三种场景 index 当 key 会直接出 bug：</p>
      <p>· <strong>可排序表格</strong>：按金额重排后，行内的输入框内容跟着错位。<br/>
      · <strong>可删除的待办清单</strong>：删掉第一项后，第二项的「展开/完成」状态会被第一项继承。<br/>
      · <strong>分页 / 无限滚动</strong>：新一页数据追加或替换时，组件实例被错误复用。</p>
      <p>只有一种情况 index 是安全的：列表<strong>完全静态</strong>——不插入、不删除、不排序、不带 state。
      但既然满足这些条件，用 index 也没带来任何好处，不如直接用 id。</p>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>JSX 是<strong>函数调用</strong>不是模板；<code>{}</code> 里
      <strong>只能放表达式</strong>；<code>&amp;&amp;</code> 防 <code>0</code> 要写比较；
      列表 key 用 <strong>id 不用 index</strong>；diff <strong>只比同层、类型不同就重建</strong>；
      渲染分 <strong>render / commit</strong> 两阶段。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 渲染流程：纵向步骤轨道
const flowSteps = [
  { num: '1', title: 'state 变化', desc: '触发重渲染', color: '#087ea4', text: '#05566e' },
  { num: '2', title: 'render 阶段', desc: '算 vDOM + diff，可打断可丢弃', color: '#087ea4', text: '#05566e' },
  { num: '3', title: 'commit 阶段', desc: '改真实 DOM，同步执行', color: '#087ea4', text: '#05566e' },
]
const flowY = (i: number) => 60 + i * 76

const jsxToJs = `// ✅ 你写的 JSX（.jsx / .tsx 文件里）
const element = (
  <div className="card" onClick={handleClick}>
    <h2>你好，{user.name}</h2>
    <ul>
      {todos.filter(t => !t.done).map(t => (
        <li key={t.id}>{t.text}</li>
      ))}
    </ul>
  </div>
)

// ⬇️ 编译器翻译后（React 17+ 的自动 JSX 转换，jsx 函数由编译器自动引入）
//    注意：这里只是「长得像函数调用」，本质就是普通 JS，没有任何魔法
const element = jsx('div', {
  className: 'card',
  onClick: handleClick,
  children: [
    jsx('h2', { children: ['你好，', user.name] }),
    jsx('ul', {
      children: todos
        .filter(t => !t.done)
        .map(t => jsx('li', { children: t.text }, t.id))   // 第三个参数就是 key
    })
  ]
})

// 三个要点：
// 1. 标签名 -> 字符串；组件名 -> 变量（所以组件必须大写开头）
// 2. 属性 -> 一个对象；子元素 -> 第三个参数起（或 children 字段）
// 3. {} 里的内容原封不动变成 JS 表达式`

const keyRules = `// ❌ 用 index 当 key：位置即身份，插入数据后全部错位
{items.map((item, index) => (
  <Row key={index} data={item} />
))}

// ✅ 用业务 id 当 key：身份稳定，插入删除都不影响其它行
{items.map((item) => (
  <Row key={item.id} data={item} />
))}

// ⚠️ 用随机数当 key：每次渲染都是全新的 key，等于每次都卸载重建
{items.map((item) => (
  <Row key={Math.random()} data={item} />   // 性能灾难 + 输入框每次失焦
))}

// ⚠️ 用数组下标拼 key 也不行，重排时一样会错
{items.map((item, i) => <Row key={item.id + '-' + i} />)}

// 📌 唯一安全的 index 场景：静态列表（不增删、不排序、内部无 state）
{['姓名', '年龄', '城市'].map((label, i) => <th key={i}>{label}</th>)}`

const attributeDemo = `// className 而不是 class（class 是 JS 保留字）
<div className="card card--active">内容</div>

// htmlFor 而不是 for
<label htmlFor="email">邮箱</label>
<input id="email" />

// style 传对象，属性名小驼峰（和 CSS 的连字符写法不同）
<div style={{ backgroundColor: '#087ea4', fontSize: 14, marginTop: 8 }}>标题</div>
//            ↑ background-color  ->  backgroundColor
//                                       ↑ 数字默认补 px，写 '14px' 也可以

// 事件名小驼峰，值是函数；不要加括号，否则渲染时就执行了
<button onClick={handleClick}>点我</button>        // ✅ 传函数引用
<button onClick={handleClick()}>点我</button>      // ❌ 渲染时就调用了，onClick 收到的是返回值

// 需要传参就用箭头函数包一层
<button onClick={() => remove(item.id)}>删除</button>

// 布尔属性：传 true 可以只写名字
<input disabled />
<input disabled={true} />        // 等价

// ⚠️ 危险：直接插入原始 HTML，不做转义，XSS 就在眼前
<div dangerouslySetInnerHTML={{ __html: sanitize(htmlFromServer) }} />`

const fragmentDemo = `// ❌ 报错：JSX 元素必须有唯一的根，不能返回两个并列标签
return (
  <h1>标题</h1>
  <p>正文</p>
)

// ✅ 方案一：Fragment 简写（最常用）
return (
  <>
    <h1>标题</h1>
    <p>正文</p>
  </>
)

// ✅ 方案二：具名 Fragment，只有它和 <></> 的区别是「能接受 key」
//    列表里返回多个并列元素时，必须用具名版才能给 key
{list.map(item => (
  <Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.desc}</dd>
  </Fragment>
))}

// ✅ 方案三：包一层真实容器（但会多一个 DOM 节点，可能破坏布局）
return <div className="wrapper">...</div>

// 自闭合：没有子元素就必须自闭合
<img src="/logo.svg" alt="logo" />
<br />
<MyComponent />          // ← 自定义组件在 JSX 里也必须大写 + 自闭合`

const miniJsxRuntime = `// ============================================
// 手写迷你 JSX 运行时：看看 JSX 到底编译成了什么
// ============================================

// 1) h(type, props, ...children) —— 等价于 React 的 jsx() / createElement()
function h(type, props) {
  // 第三个参数起全是 children，用 Array.from 取，因为 arguments 是类数组
  const children = Array.prototype.slice.call(arguments, 2)
  // children 里可能是「被展开的数组」（比如 map 的结果），要拍平一层
  const flat = []
  children.forEach(function (c) {
    if (Array.isArray(c)) flat.push.apply(flat, c)
    else flat.push(c)
  })
  return { $$typeof: 'vnode', type: type, props: props || {}, children: flat }
}

// 2) 把虚拟 DOM 渲染成「字符串形式的 DOM 描述」（沙盒里没有真实 DOM，用它代替）
function render(vnode, indent) {
  indent = indent || ''
  // null / undefined / true / false 不渲染任何东西（这就是条件渲染的原理）
  if (vnode === null || vnode === undefined || vnode === true || vnode === false) return ''
  // 字符串/数字就是文本节点
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    return indent + JSON.stringify(String(vnode))
  }
  const attrs = Object.keys(vnode.props)
    .filter(function (k) { return k !== 'children' })
    .map(function (k) { return ' ' + k + '="' + vnode.props[k] + '"' })
    .join('')
  const open = indent + '<' + vnode.type + attrs + '>'
  const kids = vnode.children
    .map(function (c) { return render(c, indent + '  ') })
    .filter(function (s) { return s !== '' })
  if (kids.length === 0) return open + '<' + '/' + vnode.type + '>'
  return open + '\\n' + kids.join('\\n') + '\\n' + indent + '<' + '/' + vnode.type + '>'
}

// 3) 一个真实的 JSX 片段，手写成 h() 调用的样子
//    JSX:  <ul className="list"><li key="a">苹果</li></ul>
const todos = [
  { id: 'a', text: '苹果' },
  { id: 'b', text: '香蕉' },
]
const vnode = h('ul', { className: 'list' },
  todos.map(function (t) { return h('li', { key: t.id }, t.text) })
)

log('虚拟 DOM 对象（就是普通 JS 对象）：')
log(JSON.stringify(vnode, null, 2))
log('')
log('渲染成 DOM 描述：')
log(render(vnode))
log('')
log('注意：这些对象就是我们说的「虚拟 DOM」，它没有任何 DOM API 调用。')
log('React 拿到它之后，diff 出最小改动，才去碰真实 DOM。')`

const expressionDemo = `// ============ {} 里能放什么、不能放什么 ============

// ✅ 表达式：能赋给变量 const x = ... 的，都是表达式
const price = 199
log('算术表达式  :', price * 2)
log('字符串拼接  :', '￥' + price)
log('三元表达式  :', price > 100 ? '满减商品' : '普通商品')
log('逻辑与      :', price > 100 && '参与满减')
log('函数调用    :', [1, 2, 3].map(n => n * 2))
log('API 调用    :', 'hello'.toUpperCase())
log('数组字面量  :', [1, 2, 3])
log('对象字面量  :', { a: 1 })      // 注意 JSX 里要写成 {{ a: 1 }}，双花括号

// ❌ 语句：if / for / while / switch 不能放进 {}
// 下面这些写法在 JSX 里会直接编译报错：
//   {if (isLogin) { ... }}
//   {for (const t of todos) { ... }}

// 所以条件用三元，循环用 map：
const isLogin = true
log('')
log('三元代替 if :', isLogin ? '欢迎回来' : '请先登录')

// ============ && 的经典陷阱 ============
log('')
const count = 0
log('count && "有数据" 的结果是：', count && '有数据')
log('↑ 结果是数字 0，不是 false —— React 会真的把 "0" 渲染到页面上！')

log('count > 0 && "有数据" 的结果是：', count > 0 && '有数据')
log('↑ 这样才是安全的，false 会被 React 忽略')
log('')
log('另一种稳妥写法：count ? <List /> : null')
log('✅ 口诀：&& 左边只要可能是数字/字符串，就一定要先转成布尔')`

const diffSim = `// ============================================
// 旗舰实验：手写迷你 diff，看 key 到底省了多少 DOM 操作
// ============================================
// 规则回顾（React 的协调算法）：
//   - 只比较同一层级的兄弟节点
//   - 有 key 就按 key 匹配；没 key（或 key 是 index）就按「位置」匹配

// ---------- diff 方案 A：用 index 当 key ----------
// React 眼里只有「第 0 项、第 1 项…」，位置一样就复用，只比内容
function diffByIndex(oldList, newList) {
  const ops = []
  const max = Math.max(oldList.length, newList.length)
  for (let i = 0; i < max; i++) {
    const o = oldList[i]
    const n = newList[i]
    if (!o) {
      ops.push('创建第 ' + i + ' 项 -> "' + n.label + '"')
    } else if (!n) {
      ops.push('删除第 ' + i + ' 项')
    } else if (o.id !== n.id) {
      ops.push('复用第 ' + i + ' 个 DOM 节点，重写文本 "' + o.label + '" -> "' + n.label + '"')
    }
  }
  return ops
}

// ---------- diff 方案 B：用业务 id 当 key ----------
// React 先在旧列表里找「同 key 的兄弟」，找到就复用（含组件 state），找不到才新建
function diffById(oldList, newList) {
  const ops = []
  const oldMap = {}
  for (const it of oldList) oldMap[it.id] = it
  const newIds = {}
  for (const it of newList) newIds[it.id] = true
  for (const it of oldList) {
    if (!newIds[it.id]) ops.push('卸载 key=' + it.id + ' ("' + it.label + '")')
  }
  for (const it of newList) {
    const old = oldMap[it.id]
    if (!old) ops.push('创建 key=' + it.id + ' ("' + it.label + '")')
    else if (old.label !== it.label) ops.push('更新 key=' + it.id + ' 的文本')
    else ops.push('复用 key=' + it.id + ' ("' + it.label + '") —— 零操作')
  }
  return ops.filter(function (s) { return s.indexOf('零操作') < 0 })
}

// ---------- 数据：在列表「头部」插入一条新数据 ----------
const before = [{ id: 1, label: '苹果' }, { id: 2, label: '香蕉' }, { id: 3, label: '橙子' }]
const after = [{ id: 4, label: '西瓜' }, { id: 1, label: '苹果' }, { id: 2, label: '香蕉' }, { id: 3, label: '橙子' }]

log('============ 场景：在列表头部插入一条「西瓜」 ============')
log('旧数据：', before.map(function (x) { return x.label }).join(' / '))
log('新数据：', after.map(function (x) { return x.label }).join(' / '))

const byIndex = diffByIndex(before, after)
log('')
log('❌ 用 index 当 key，React 认为「位置没变，只是内容变了」：')
byIndex.forEach(function (line) { log('    ' + line) })
log('    → 真实 DOM 操作 ' + byIndex.length + ' 次')

const byId = diffById(before, after)
log('')
log('✅ 用 id 当 key，React 一眼看出只有一条是新来的：')
byId.forEach(function (line) { log('    ' + line) })
log('    → 真实 DOM 操作 ' + byId.length + ' 次')

log('')
log('📊 插入 1 条数据：index 当 key = ' + byIndex.length + ' 次操作，id 当 key = ' + byId.length + ' 次操作。')
log('   列表越长，index 当 key 白白重写的节点越多 —— 这是纯浪费。')

// ---------- 对照：如果只是在末尾追加，index 看起来也没事 ----------
const appended = before.concat([{ id: 4, label: '西瓜' }])
log('')
log('============ 对照实验：在「末尾追加」一条 ============')
log('  index 当 key 的操作次数：', diffByIndex(before, appended).length, '（只创建新增那一项，看起来没问题）')
log('  id    当 key 的操作次数：', diffById(before, appended).length)
log('  ⚠️ 所以「我用 index 也没出事」通常只是因为：你只做追加，不做插入和排序。')

// ---------- 更严重的：state 会串到别的数据上 ----------
log('')
log('============ 更严重的后果：state 错位 ============')
// 每个 li 内部有自己的 state（比如「已勾选」），index 当 key 时它绑定在「位置」上
const liState = { 0: true, 1: false, 2: false }
log('  勾选前：', before.map(function (x, i) { return x.label + (liState[i] ? ' [已勾选]' : ' [未勾选]') }).join('  '))
log('  用户勾选的是「苹果」。此时在头部插入「西瓜」，React 复用了原位置 0 的组件实例：')
log('  插入后：', after.map(function (x, i) { return x.label + (liState[i] ? ' [已勾选]' : ' [未勾选]') }).join('  '))
log('')
log('  ☠️ 勾选状态留在了「位置 0」，于是套到了新来的「西瓜」身上。')
log('     这已经不是性能问题，而是功能 bug —— 用户会投诉「勾一个冒出一个」。')
log('     用 id 当 key，state 跟着 key 走、跟着数据走，绝不会错位。')
log('')
log('🧠 结论：key 是「这行数据是谁」的身份证，不是「它排第几」的门牌号。')`
</script>
