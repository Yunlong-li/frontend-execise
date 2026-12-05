<template>
  <div>
    <h1 class="page-title">TypeScript 类型系统</h1>
    <p class="page-subtitle">给 JavaScript 加上类型 —— 在编译期就抓住 Bug，而不是等运行时爆炸</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="TypeScript 知识地图：中心为 TypeScript 类型系统，按基础类型、函数与泛型、类型运算、实战四个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="450" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
          stroke-width="1.7"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 15"
            width="370"
            height="30"
            rx="15"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="14.5"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#3178c6" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="15"
          font-weight="700"
        >TypeScript 类型系统</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="12.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 TypeScript ===== -->
    <div class="highlight-box">
      <strong>什么是 TypeScript？</strong><br/>
      <strong>TypeScript = JavaScript + 类型系统</strong>。它由微软开发，是 JavaScript 的<strong>超集</strong>——
      所有合法的 JavaScript 都是合法的 TypeScript，反过来你给代码加上类型标注后，
      编译器会在<strong>运行之前</strong>帮你检查错误。<br/>
      最核心的一点：<strong>类型在编译后被完全擦除</strong>，浏览器/Node 运行的仍然是纯 JavaScript。
    </div>

    <!-- ===== 为什么学 ===== -->
    <h2 class="section-title">🤔 为什么要用 TypeScript？</h2>
    <div class="section-content">
      <p>JavaScript 是<strong>动态类型</strong>语言——变量的类型到运行时才知道。这带来了灵活性，也埋下了隐患：
      拼错属性名、传错参数类型、对 <code>null</code> 调用方法……这些错误都要等到代码真正执行时才暴露。</p>
      <p>TypeScript 把这些"运行时才会爆的雷"提前到<strong>写代码时就引爆</strong>，让编辑器能自动补全、自动提示错误。</p>
    </div>

    <!-- ===== 对比：静态 vs 动态 ===== -->
    <h2 class="section-title">⚡ JavaScript 里的"坑"</h2>
    <div class="section-content">
      <p>下面这些代码在 JavaScript 里<strong>完全合法、不会报错</strong>，但结果往往不是你想要的。点运行试试：</p>
    </div>

    <CodeRunner :initial-code="jsPitfalls" />

    <div class="highlight-box warning">
      <strong>💡 关键认知：</strong>上面这些 Bug，TypeScript 会在<strong>你敲代码的那一刻</strong>就用红色波浪线标出来，
      根本不需要运行。这就是类型系统的价值。
    </div>

    <!-- ===== TS 长什么样 ===== -->
    <h2 class="section-title">📝 TypeScript 长什么样</h2>
    <div class="section-content">
      <p>给变量、参数、返回值加上<strong>类型标注</strong>即可。类型写在冒号 <code>:</code> 后面：</p>
    </div>

    <pre class="code-block">{{ tsHello }}</pre>

    <div class="highlight-box">
      <strong>🔑 牢记：</strong>编译之后，所有类型标注都会被<strong>擦除</strong>，
      剩下的是和上面一模一样的纯 JavaScript。类型只存在于"编译期"，不影响运行时。
    </div>

    <!-- ===== 概念关系 ===== -->
    <h2 class="section-title">🗺️ 核心概念之间的关系</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>概念</th>
          <th>一句话解释</th>
          <th>典型场景</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>基础类型</strong></td><td>描述"值是什么"</td><td>string / number / boolean / 数组 / 元组</td></tr>
        <tr><td><strong>接口与类型别名</strong></td><td>描述"对象的形状"</td><td>interface User、type ID</td></tr>
        <tr><td><strong>函数类型</strong></td><td>描述"函数怎么签名"</td><td>参数类型、返回类型、重载</td></tr>
        <tr><td><strong>泛型</strong></td><td>让类型"参数化"、可复用</td><td>Array&lt;T&gt;、Promise&lt;T&gt;、自定义泛型</td></tr>
        <tr><td><strong>类型收窄</strong></td><td>把宽类型缩小到精确类型</td><td>typeof、instanceof、可辨识联合</td></tr>
        <tr><td><strong>工具类型</strong></td><td>对类型做"增删改查"</td><td>Partial、Pick、Omit、Record</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 16px;">
      <p>学习顺序建议：<strong>基础类型 → 接口与类型别名 → 函数类型 → 泛型 → 类型收窄 → 工具类型 → 实战</strong>。
      泛型是分水岭，前面是"会用"，后面是"能设计"。</p>
    </div>

    <!-- ===== 编译流程 ===== -->
    <h2 class="section-title">🔧 TypeScript 是怎么工作的</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="TypeScript 编译流程：TS 源码经过编译期类型检查，再做类型擦除生成纯 JavaScript"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="tsY(0)"
          x2="52"
          :y2="tsY(tsSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in tsSteps" :key="step.num">
          <rect
            x="88"
            :y="tsY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="tsY(i) - 31" width="6" height="62" rx="3" fill="#3178c6" />
          <circle cx="52" :cy="tsY(i)" r="18" fill="#3178c6" />
          <text
            x="52"
            :y="tsY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="tsY(i) - 9"
            dominant-baseline="central"
            fill="#1e5a9e"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="tsY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>TypeScript 不改变 JavaScript 的运行时行为，
      它只是在你写代码时，多了一个<strong>永不疲倦的类型检查器</strong>。
      类型是"契约"，帮你和未来的自己、和队友约定好"这个数据长什么样"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `TypeScript 类型系统
├─ ① 基础类型
│  ├─ string / number / boolean / null / undefined
│  ├─ 数组写法：number[] 与 Array<number>
│  ├─ 元组 [string, number] ── 定长、每项类型已知
│  ├─ any（放弃检查）vs unknown（用前必须先收窄）
│  ├─ never（永不返回）/ void（无返回值）
│  ├─ 联合类型 | ── 值是其中之一
│  └─ 字面量类型 'a' | 'b' ── 状态/方向这类有限取值
├─ ② 接口与类型别名
│  ├─ interface ── 描述"对象有哪些属性、什么类型"
│  ├─ 结构化类型（鸭子类型）── 只看形状，不看名字
│  ├─ 可选属性 ? 与只读属性 readonly（仅编译期生效）
│  ├─ type 别名 ── 还能表达联合 / 元组 / 原始类型
│  ├─ interface 支持声明合并，type 不支持
│  └─ 继承 extends 与交叉 ── 把多个类型合并
├─ ③ 函数类型
│  ├─ 签名 (a: number) => string
│  ├─ 可选参数 ? / 默认值 / 剩余参数 ...args
│  ├─ 函数重载 ── 多个声明 + 一个实现
│  └─ this 参数 ── 假参数，只参与类型检查
├─ ④ 泛型 Generics（分水岭）
│  ├─ 类型参数 <T> ── 相当于"类型的函数"
│  ├─ 泛型约束 <T extends 某形状> ── 给 T 设门槛
│  ├─ 泛型接口 / 泛型类 ── ApiResponse<T>
│  └─ keyof T 与 <K extends keyof T> ── 类型安全的取值
├─ ⑤ 类型收窄 Narrowing
│  ├─ typeof ── 判断原始类型
│  ├─ instanceof ── 判断类实例
│  ├─ 可辨识联合 ── 共同标签字段（kind / status）+ switch
│  ├─ 类型谓词 arg is T ── 自定义类型守卫
│  └─ never 穷尽性检查 ── 漏了分支编译器会报错
├─ ⑥ 工具类型 Utility Types（类型的增删改查）
│  ├─ Partial / Required / Readonly ── 改属性的可选与只读
│  ├─ Pick / Omit ── 挑属性 / 删属性（Omit 去掉 password）
│  ├─ Record<K, V> ── 构造键值映射对象
│  ├─ Exclude / Extract / NonNullable ── 筛选联合类型
│  └─ ReturnType / Parameters / Awaited ── 从函数上扒类型
└─ ⑦ 实战：构建类型
   ├─ ApiResponse<T> ── 泛型让接口响应结构可复用
   ├─ LoadState<T> ── 可辨识联合写加载状态机
   ├─ 收窄 + 泛型约束 ── 按状态渲染，成功才读 data
   └─ 应用场景：API 客户端 / 加载状态，杜绝 undefined 隐患`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '基础类型', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '函数与泛型', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '类型运算', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '基础类型', group: 0 },
  { num: '②', label: '接口与类型别名', group: 0 },
  { num: '③', label: '函数类型', group: 1 },
  { num: '④', label: '泛型', group: 1 },
  { num: '⑤', label: '类型收窄', group: 2 },
  { num: '⑥', label: '工具类型', group: 2 },
  { num: '⑦', label: '实战', group: 3 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 6 },
]

const leafY = (i: number) => 42 + i * 58
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 20
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 编译流程：纵向步骤轨道
const tsSteps = [
  { num: '1', title: 'TS 源码', desc: '.ts / .tsx 文件，带类型标注' },
  { num: '2', title: '类型检查', desc: '编译期检查类型是否匹配，报错即拦下' },
  { num: '3', title: '类型擦除', desc: '抹掉所有类型标注，生成纯 JavaScript' },
]

const tsY = (i: number) => 60 + i * 76

const jsPitfalls = `// JavaScript 里的常见"坑"，TS 都能在编译期拦住
log('1 + "2" =', 1 + '2')      // "12" 而不是 3！
log('null + 1 =', null + 1)    // 1，而不是报错
log('undefined + 1 =', undefined + 1)  // NaN

const user = { name: 'Alice' }
log('user.age =', user.age)    // undefined（拼错/不存在的属性）

// 💥 对 undefined 调用方法，运行时才崩溃：
try {
  user.age.toFixed(2)
} catch (e) {
  logError('运行时崩溃：', e.message)
}

log('✅ 如果是 TypeScript：')
log('   user.age 这一行在写代码时就会报红')`

const tsHello = `// TypeScript 写法
interface User {
  id: number
  name: string
  age?: number        // ? 表示可选
}

function greet(user: User): string {
  return \`你好，\${user.name}！\`
}

const alice: User = { id: 1, name: 'Alice' }
greet(alice)           // ✅ 类型正确

greet({ id: 2 })       // ❌ 编译报错：缺少 name 属性
greet({ id: 3, name: 'Bob', age: '18' }) // ❌ age 应为 number`
</script>
