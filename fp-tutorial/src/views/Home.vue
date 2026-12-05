<template>
  <div>
    <h1 class="page-title">函数式编程核心概念</h1>
    <p class="page-subtitle">理解闭包、高阶函数与柯里化 —— JavaScript 进阶的基石</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 390"
        role="img"
        aria-label="函数式编程知识地图：中心为 λ FP 函数式编程，按基础、函数变换、组合与应用三个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="390" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
          stroke-width="1.8"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 17"
            width="370"
            height="34"
            rx="17"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="15"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#6366f1" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >λ FP 函数式编程</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0e7ff"
          font-size="12.5"
        >5 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 关于 λ FP ===== -->
    <div class="highlight-box">
      <strong>λ FP 是什么意思？</strong><br/>
      <strong>λ</strong>（lambda，希腊字母"拉姆达"）来自 <strong>Lambda 演算（Lambda Calculus）</strong>，
      1936 年由数学家阿隆佐·邱奇提出，是函数式编程的数学根基。
      所有函数式语言（Haskell、Lisp、Scheme 等）都以 λ 为精神图腾。<br/>
      <strong>FP</strong> = <strong>Functional Programming</strong>（函数式编程）。
      合在一起，<strong>λ FP</strong> 就是"函数式编程"的符号化表达，
      正如左侧导航栏的标题所示 —— 这也是本教程的主题。
    </div>

    <!-- ===== 为什么学这些 ===== -->
    <h2 class="section-title">🤔 为什么要学这些？</h2>
    <div class="section-content">
      <p>在 JavaScript 中，<strong>函数是一等公民（First-Class Citizen）</strong>——函数可以赋值给变量、作为参数传递、作为返回值。这三大特性让 JS 具备了函数式编程的能力。</p>
      <p>理解闭包、高阶函数和柯里化，是写出<strong>简洁、可复用、可组合</strong>代码的关键，也是<strong>面试高频考点</strong>。</p>
    </div>

    <CodeRunner :initial-code="firstClassExample" />

    <div class="highlight-box">
      <strong>💡 核心认知：</strong>当你把函数当成"值"来操作时，整个编程思维都会改变。
      你会发现很多重复的代码模式，都可以抽象成通用的函数工具。
    </div>

    <!-- ===== 概念关系图 ===== -->
    <h2 class="section-title">🗺️ 概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>闭包 Closure</strong></td>
          <td>函数"记住"了它被创建时的作用域</td>
          <td>私有变量、模块模式、回调</td>
        </tr>
        <tr>
          <td><strong>高阶函数 HOF</strong></td>
          <td>接收函数或返回函数的函数</td>
          <td>map/filter、装饰器、中间件</td>
        </tr>
        <tr>
          <td><strong>柯里化 Currying</strong></td>
          <td>把多参函数变成单参函数链</td>
          <td>参数复用、延迟执行</td>
        </tr>
        <tr>
          <td><strong>偏函数 Partial</strong></td>
          <td>固定部分参数，返回新函数</td>
          <td>bind、预设配置</td>
        </tr>
        <tr>
          <td><strong>函数组合 Compose</strong></td>
          <td>把多个函数串联成一个</td>
          <td>数据处理管道、中间件</td>
        </tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>这些概念是层层递进的：<strong>闭包是基础</strong>，高阶函数依赖闭包，柯里化和偏函数是高阶函数的特殊形式，函数组合则把它们串联起来。</p>
    </div>

    <!-- ===== 命令式 vs 函数式 ===== -->
    <h2 class="section-title">⚡ 命令式 vs 函数式</h2>
    <div class="section-content">
      <p>同样的需求，两种写法天差地别。函数式的代码更<strong>声明式</strong>——说"做什么"而不是"怎么做"。</p>
    </div>

    <div class="grid-2">
      <CodeRunner :initial-code="imperative" lang="命令式" />
      <CodeRunner :initial-code="declarative" lang="函数式" />
    </div>

    <div class="highlight-box success">
      <strong>🎯 学习路径建议：</strong>
      闭包 → 高阶函数 → 柯里化 → 偏函数 & 组合 → 实战模式。按左侧导航顺序逐步学习，
      每个页面都有可运行的代码示例，动手改改参数看看效果！
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const firstClassExample = `// 函数是一等公民：函数可以当值用
// 1. 赋值给变量
const greet = function(name) {
  return '你好, ' + name
}
log(greet('Alice'))

// 2. 作为参数传递
function sayHello(fn, name) {
  log(fn(name))
}
sayHello(greet, 'Bob')

// 3. 作为返回值
function createGreeter(lang) {
  return function(name) {
    if (lang === 'zh') return '你好, ' + name
    if (lang === 'en') return 'Hello, ' + name
  }
}
const greetZH = createGreeter('zh')
log(greetZH('Charlie'))
log(createGreeter('en')('David'))`

const imperative = `// ❌ 命令式：告诉计算机"怎么做"
const nums = [1, 2, 3, 4, 5]
const doubled = []
for (let i = 0; i < nums.length; i++) {
  if (nums[i] % 2 === 0) {
    doubled.push(nums[i] * 2)
  }
}
log(doubled)  // [4, 8]`

const declarative = `// ✅ 函数式：描述"做什么"
const nums = [1, 2, 3, 4, 5]
const doubled = nums
  .filter(n => n % 2 === 0)
  .map(n => n * 2)
log(doubled)  // [4, 8]

// 读起来像自然语言：
// "取 nums，过滤偶数，每个乘以 2"`

const mindMap = `λ FP 函数式编程核心
├─ ① 闭包 Closures（函数 + 它的出生地）
│  ├─ 定义：函数 + 定义时所在的作用域（词法环境）
│  ├─ 产生条件：内层函数引用了外层函数的变量
│  ├─ 词法作用域 Lexical Scope：作用域链由内向外逐层查找
│  ├─ 关键：闭包保存的是变量的引用，不是值的快照
│  ├─ 经典陷阱：for + setTimeout 输出 3 3 3
│  │  └─ 三种解法：let 块级作用域 / IIFE 传参 / forEach
│  ├─ 应用场景：私有变量与模块模式（createCounter）
│  ├─ 应用场景：函数缓存（memoization 的雏形）
│  └─ 代价：外部变量无法被 GC 回收，注意内存泄漏
├─ ② 高阶函数 HOF（操作函数的函数）
│  ├─ 两种形态：函数作参数 / 函数作返回值
│  ├─ 手写 map / filter / reduce（面试高频考点）
│  ├─ 函数工厂：multiply(2) / createLogger(level)
│  ├─ 装饰器：不修改原函数，给函数加日志、计时
│  ├─ AOP 切面：前置 + 后置织入，业务与横切关注点解耦
│  ├─ 切面 Aspect + 切点 Pointcut + 批量织入（一处定义、批量生效）
│  └─ 应用场景：权限校验、性能监控、订单服务敏感操作日志
├─ ③ 函数柯里化 Currying（面试必考）
│  ├─ 形式：f(a, b, c) → f(a)(b)(c)，每次只传一个参数
│  ├─ 三大好处：参数复用 / 延迟执行 / 便于函数组合
│  ├─ 本质：把多参数函数拆成「配置 → 执行」两步
│  ├─ 手写 curry：靠 fn.length 判断参数收够了没
│  │  └─ 坑：带默认值的参数、rest 参数都不计入 length
│  ├─ 变体：sum(1)(2)(3)() 与 valueOf 隐式转换
│  └─ 应用场景：日志函数 log(level)(module)(msg)、请求工具
├─ ④ 偏函数 & 函数组合（把逻辑串成管道）
│  ├─ 偏函数 Partial：partial(f, a, b)(c)，一次可固定多个参数
│  ├─ 对比：柯里化严格单参，偏函数一次可传多个
│  ├─ Function.prototype.bind：JS 内置的偏函数（this + 预设参数）
│  ├─ compose：从右到左；pipe：从左到右（更直觉）
│  ├─ 组合前提：上一个函数的输出类型 = 下一个函数的输入类型
│  ├─ 应用场景：数据管道（过滤 → 映射 → 排序 → 拼接）
│  └─ 应用场景：中间件洋葱模型（Koa / Redux 的 compose）
└─ ⑤ 实战模式（闭包 + 高阶函数的日常应用）
   ├─ 防抖 debounce：等你停下来再做，用闭包保存 timer
   │  └─ 应用场景：搜索框联想、窗口 resize、按钮防重复提交
   ├─ 节流 throttle：n 秒内最多执行一次（时间戳版）
   │  └─ 应用场景：滚动监听、鼠标移动、游戏中的射击频率
   ├─ 记忆化 memoize：算过的就记住，JSON.stringify(args) 当 key
   │  └─ 应用场景：递归（斐波那契）、复杂计算；React 的 useMemo
   ├─ 支持 this 的 memoize：key 里拼上 this，调用时透传 this
   ├─ once：只执行一次，标志位 + 闭包缓存结果
   └─ 综合实战：输入 → 防抖 → 格式化 → 搜索 → 缓存 的完整管道`

// 知识地图 SVG 思维导图：中心 → 3 个模块 → 5 个章节
const mapGroups = [
  { name: '基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '函数变换', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '组合与应用', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: '闭包 Closures', group: 0 },
  { num: '②', label: '高阶函数', group: 1 },
  { num: '③', label: '函数柯里化', group: 1 },
  { num: '④', label: '偏函数 & 组合', group: 2 },
  { num: '⑤', label: '实战模式', group: 2 },
]

const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 2 },
  { from: 3, to: 4 },
]

const leafY = (i: number) => 52 + i * 70
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 22
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 44
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}
</script>
