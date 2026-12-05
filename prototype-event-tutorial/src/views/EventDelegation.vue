<template>
  <div>
    <h1 class="page-title">事件委托</h1>
    <p class="page-subtitle">利用事件冒泡机制，用最少的监听器管理最多的元素 —— 列表、表格、动态内容的性能利器</p>

    <h2 class="section-title">🤔 什么是事件委托？</h2>
    <div class="section-content">
      <p><strong>事件委托</strong>（Event Delegation）就是利用事件冒泡，把子元素的监听器统一绑定到父元素上。当子元素触发事件时，事件冒泡到父元素，父元素通过 <code>event.target</code> 来判断是哪个子元素触发的。</p>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 200"
        role="img"
        aria-label="事件委托：点击 li-3 后事件冒泡到 ul，ul 的监听器通过 event.target 判断来源为 li-3"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="delegation-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="200" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in 2"
          :key="'arrow-' + i"
          :d="delegationArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="2"
          marker-end="url(#delegation-arrow)"
        />

        <g v-for="node in delegationNodes" :key="node.title">
          <rect
            :x="node.x"
            y="60"
            width="260"
            height="80"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 20"
            y="88"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            y="112"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <h2 class="section-title">① 基础委托模式</h2>
    <div class="section-content">
      <p>对比传统方式 vs 委托方式：</p>
    </div>
    <CodeRunner :initial-code="basicDelegation" />

    <h2 class="section-title">② 使用 <code>matches()</code> 精确匹配</h2>
    <div class="section-content">
      <p><code>element.matches(selector)</code> 判断元素是否匹配 CSS 选择器，是事件委托的核心工具。</p>
    </div>
    <CodeRunner :initial-code="matchesDemo" />

    <h2 class="section-title">③ 使用 <code>closest()</code> 处理嵌套</h2>
    <div class="section-content">
      <p>当委托元素内部有嵌套结构时（如 <code>li > span > em</code>），直接判断 <code>event.target</code> 可能不准确，需要 <code>closest()</code> 向上查找匹配的祖先。</p>
    </div>
    <CodeRunner :initial-code="closestDemo" />

    <h2 class="section-title">④ 动态元素 — 委托的最大优势</h2>
    <div class="section-content">
      <p>事件委托最强大的地方：<strong>自动处理后续添加的元素</strong>。传统绑定只对当时存在的元素有效，而委托绑定在父元素上，无论何时添加的子元素都能响应。</p>
    </div>
    <CodeRunner :initial-code="dynamicElements" />

    <h2 class="section-title">⑤ data-* 属性在委托中的应用</h2>
    <div class="section-content">
      <p>通过 <code>data-*</code> 属性传递数据，配合事件委托实现优雅的交互逻辑。</p>
    </div>
    <CodeRunner :initial-code="dataAttributes" />

    <h2 class="section-title">⚠️ 哪些事件不能委托？</h2>
    <div class="section-content">
      <p><strong>不冒泡的事件无法委托！</strong>以下是常见的不冒泡事件：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>事件</th><th>冒泡</th><th>替代方案</th></tr>
      </thead>
      <tbody>
        <tr><td><code>focus</code></td><td>❌ 不冒泡</td><td>用 <code>focusin</code>（冒泡）</td></tr>
        <tr><td><code>blur</code></td><td>❌ 不冒泡</td><td>用 <code>focusout</code>（冒泡）</td></tr>
        <tr><td><code>scroll</code></td><td>❌ 不冒泡</td><td>在捕获阶段处理，或用 IntersectionObserver</td></tr>
        <tr><td><code>mouseenter</code></td><td>❌ 不冒泡</td><td>用 <code>mouseover</code>（冒泡）</td></tr>
        <tr><td><code>mouseleave</code></td><td>❌ 不冒泡</td><td>用 <code>mouseout</code>（冒泡）</td></tr>
        <tr><td><code>load</code> / <code>error</code></td><td>❌ 不冒泡</td><td>单独绑定或使用捕获阶段</td></tr>
        <tr><td><code>DOMContentLoaded</code></td><td>❌ 不冒泡</td><td>无法委托</td></tr>
      </tbody>
    </table>
    <CodeRunner :initial-code="nonBubblingEvents" />

    <h2 class="section-title">📋 事件委托最佳实践</h2>
    <div class="grid-2">
      <div class="highlight-box success">
        <strong>✅ 适合委托的场景</strong><br />
        • 列表项点击（ul > li）<br />
        • 表格行操作<br />
        • 动态加载的内容<br />
        • 大量相同类型的元素<br />
        • 按钮组（工具栏、操作栏）
      </div>
      <div class="highlight-box error">
        <strong>❌ 不适合委托的场景</strong><br />
        • 不冒泡的事件<br />
        • 需要在捕获阶段处理的事件<br />
        • 高度定制化的单个元素<br />
        • 性能极度敏感的动画
      </div>
    </div>
    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br />
      事件冒泡是基础，父元素上绑一处；<br />
      target 判来源，matches 做过滤；<br />
      嵌套就用 closest，动态元素不用愁；<br />
      不冒泡的事件不能委托，focusin / mouseover 来替补。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 事件委托流程 SVG：横向节点图
const delegationNodes = [
  { title: '点击 li-3', desc: '用户点击列表中的某一项', x: 40, bg: '#eef2ff', border: '#c7d2fe', text: '#3730a3' },
  { title: '冒泡到 ul', desc: '事件沿 DOM 树向上传播', x: 350, bg: '#eef2ff', border: '#c7d2fe', text: '#3730a3' },
  { title: 'ul 的监听器', desc: 'event.target 判断来源为 li-3', x: 660, bg: '#f0fdf4', border: '#86efac', text: '#166534' },
]

const delegationArrow = (i: number) =>
  'M ' + (delegationNodes[i].x + 268) + ' 100 L ' + (delegationNodes[i + 1].x - 10) + ' 100'

const basicDelegation = `// ① 事件委托基础 — 对比传统方式 vs 委托方式
// 场景：ul 中有 1000 个 li，每个点击需要响应

log('=== 传统方式（❌ 不推荐）===')
log('为每个 li 单独绑定事件监听器：')
log('  document.querySelectorAll("li").forEach(li => {')
log('    li.addEventListener("click", handler)  // 1000 个监听器！')
log('  })')
log('  缺点：内存占用大、动态元素需要重新绑定')

log('')
log('=== 委托方式（✅ 推荐）===')
log('只给父元素 ul 绑定一个监听器：')
log('  ul.addEventListener("click", (e) => {')
log('    if (e.target.tagName === "LI") {')
log('      // 处理点击')
log('    }')
log('  })')
log('  优点：只有 1 个监听器、自动处理动态元素')

// 模拟实现
class DelegateDemo {
  constructor() {
    this.items = [
      { id: 1, text: '项目 1' },
      { id: 2, text: '项目 2' },
      { id: 3, text: '项目 3' },
    ]
  }

  // 委托方式处理点击
  handleClick(targetId) {
    const target = this.items.find(i => i.id === targetId)
    log('  点击了: ' + target.text + ' (委托给父容器处理)')
  }
}

const demo = new DelegateDemo()
// 模拟点击 id=2 的 li，事件冒泡到 ul
log('模拟点击 li-2:')
demo.handleClick(2)
log('→ 无论有多少个 li，都只需要 ul 上的一个监听器')
`

const matchesDemo = `// ② 使用 matches() 精确匹配
// Element.matches(selector) 判断元素是否匹配 CSS 选择器

// 模拟场景：工具栏中有多种按钮
const buttons = [
  { tag: 'BUTTON', className: 'btn-save', text: '保存' },
  { tag: 'BUTTON', className: 'btn-delete', text: '删除' },
  { tag: 'BUTTON', className: 'btn-edit', text: '编辑' },
  { tag: 'SPAN', className: 'icon-help', text: '?' },
]

// 模拟委托处理函数
function delegateHandler(eventType, targetElement) {
  const el = targetElement

  if (el.tagName === 'BUTTON' && el.className.includes('btn-save')) {
    log('  💾 执行保存操作')
  } else if (el.tagName === 'BUTTON' && el.className.includes('btn-delete')) {
    log('  🗑️ 执行删除操作')
  } else if (el.tagName === 'BUTTON' && el.className.includes('btn-edit')) {
    log('  ✏️ 执行编辑操作')
  } else {
    log('  ⏭️ 不匹配的元素，忽略')
  }
}

// 模拟点击各按钮
log('模拟工具栏点击:')
buttons.forEach(btn => {
  log(btn.text + ' (' + btn.className + ') →')
  delegateHandler('click', btn)
})

log('')
log('📌 关键 API: element.matches(".btn-save")  → true/false')
log('📌 也可以用 element.tagName、element.classList.contains() 等')
`

const closestDemo = `// ③ 使用 closest() 处理嵌套元素
// 场景：li 内部有复杂结构，点击可能落在 span / em / strong 上
// <li><span><em>文本</em></span><button>删除</button></li>

// 模拟 DOM 结构（每个元素有 parentElement 属性）
const li = { tag: 'LI', className: 'item', id: 'item-5' }
const button = { tag: 'BUTTON', className: 'btn-delete', parentElement: li }
const em = { tag: 'EM', parentElement: { tag: 'SPAN', parentElement: li } }

// 模拟 closest 方法
function closest(element, selector) {
  let current = element
  while (current) {
    // 简化：检查 className 是否匹配
    if (selector === '.item' && current.className === 'item') return current
    if (selector === '.btn-delete' && current.className === 'btn-delete') return current
    current = current.parentElement
  }
  return null
}

function delegatedClick(e, target) {
  log('点击目标: <' + target.tag + '>')

  // ❌ 错误做法：直接判断 target
  // if (target.tagName === 'LI') { ... }  // 点到 button 就进不来

  // ✅ 正确做法：用 closest 向上查找
  const item = closest(target, '.item')
  const deleteBtn = closest(target, '.btn-delete')

  if (deleteBtn) {
    log('  → 检测到删除按钮，item id = ' + item.id)
  } else if (item) {
    log('  → 点击了列表项 ' + item.id)
  }
}

log('=== 点击 em 标签（嵌套在 li > span > em 中）===')
delegatedClick(null, em)

log('')
log('=== 点击 button 标签（嵌套在 li > button 中）===')
delegatedClick(null, button)

log('')
log('📌 关键 API: element.closest(".item") — 向祖先方向查找匹配的元素')
`

const dynamicElements = `// ④ 动态元素 — 委托的最大优势
// 模拟一个 Todo 列表，可以动态添加项目

class TodoList {
  constructor() {
    this.items = []
    this.nextId = 1
    // 👇 只绑定一个监听器在容器上（委托模式）
    this.containerHandler = (action, id) => this.handleAction(action, id)
  }

  addItem(text) {
    const id = this.nextId++
    this.items.push({ id, text, done: false })
    log('➕ 添加: [' + id + '] ' + text)
    // ✅ 新元素自动能被委托处理，无需额外绑定！
    return id
  }

  handleAction(action, id) {
    const item = this.items.find(i => i.id === id)
    switch (action) {
      case 'toggle':
        item.done = !item.done
        log('  ✓ [' + id + '] ' + item.text + ' → ' + (item.done ? '已完成' : '未完成'))
        break
      case 'delete':
        this.items = this.items.filter(i => i.id !== id)
        log('  🗑️ 删除了 [' + id + '] ' + (item ? item.text : ''))
        break
    }
  }
}

const todo = new TodoList()

// 初始添加 3 个项目
const id1 = todo.addItem('学习原型链')
const id2 = todo.addItem('学习事件委托')
const id3 = todo.addItem('复习面试题')

log('')
log('模拟点击操作（事件冒泡到容器）:')
todo.containerHandler('toggle', id1)
todo.containerHandler('toggle', id2)

// 动态添加新项目
log('')
const id4 = todo.addItem('这是后来动态添加的')
// ✅ 无需额外绑定！通过委托自动响应
todo.containerHandler('toggle', id4)
todo.containerHandler('delete', id3)

log('')
log('📌 传统方式需要对新元素重新 addEventListener')
log('📌 委托方式完全不需要 — 这就是委托最大的价值！')
`

const dataAttributes = `// ⑤ data-* 属性 + 事件委托 — 优雅传参
// <button data-action="delete" data-id="42">删除</button>

function delegateWithData(targetElement) {
  // 模拟一个带有 data-* 属性的元素
  const el = targetElement

  // 读取 data 属性
  const action = el.dataset?.action
  const id = el.dataset?.id

  log('触发操作: action=' + action + ', id=' + id)

  switch (action) {
    case 'delete':
      log('  → 确认删除 id=' + id + ' ?')
      break
    case 'edit':
      log('  → 进入编辑模式 id=' + id)
      break
    case 'like':
      log('  → 点赞 id=' + id + ' ❤️')
      break
    default:
      log('  → 未知操作')
  }
}

// 模拟三个按钮
const btns = [
  { dataset: { action: 'delete', id: '101' }, text: '删除' },
  { dataset: { action: 'edit', id: '102' }, text: '编辑' },
  { dataset: { action: 'like', id: '103' }, text: '点赞' },
]

log('模拟按钮点击（委托到父容器）:')
btns.forEach(btn => {
  log('---')
  delegateWithData(btn)
})

log('')
log('📌 data-* 属性的优势：')
log('  • 不需要闭包或 bind 来传参')
log('  • 数据直接在 DOM 上，可读性好')
log('  • 配合事件委托使用非常优雅')
`

const nonBubblingEvents = `// ⚠️ 不冒泡的事件 — 无法使用委托

log('=== 不冒泡的事件（无法委托）===')
log('focus     — 元素获得焦点 → 用 focusin 替代（会冒泡）')
log('blur      — 元素失去焦点 → 用 focusout 替代（会冒泡）')
log('scroll    — 元素滚动      → 捕获阶段或 IntersectionObserver')
log('mouseenter — 鼠标进入     → 用 mouseover 替代（会冒泡）')
log('mouseleave — 鼠标离开     → 用 mouseout 替代（会冒泡）')
log('load/error — 资源加载     → 捕获阶段处理')

log('')
log('=== focus vs focusin 对比 ===')
// focus/blur 不冒泡
// focusin/focusout 冒泡
log('// 可以委托的写法：')
log('  container.addEventListener("focusin", (e) => {')
log('    if (e.target.matches("input")) {')
log('      // 处理 input 获得焦点')
log('    }')
log('  })')

log('')
log('=== scroll 的替代方案 ===')
log('// 1. 捕获阶段（addEventListener 第三个参数为 true）')
log('  container.addEventListener("scroll", handler, true)')
log('// 2. 使用 IntersectionObserver（现代方案）')
log('  new IntersectionObserver(callback).observe(element)')
`
</script>
