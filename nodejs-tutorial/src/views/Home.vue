<template>
  <div>
    <h1 class="page-title">Node.js 运行时</h1>
    <p class="page-subtitle">让 JavaScript 走出浏览器 —— 在服务器上运行 JavaScript</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="Node.js 知识地图：中心为 Node.js 运行时，按模块基础、异步核心、服务端能力、实战四个模块连接 7 个章节"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#339933" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="17"
          font-weight="700"
        >Node.js 运行时</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#d7efd7"
          font-size="12.5"
        >7 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是 Node.js ===== -->
    <div class="highlight-box">
      <strong>什么是 Node.js？</strong><br/>
      <strong>Node.js 是一个 JavaScript 运行时</strong>，让你能在<strong>服务器端</strong>运行 JavaScript。
      它由 Ryan Dahl 在 2009 年创建，底层基于 <strong>V8 引擎</strong>（执行 JS）和
      <strong>libuv</strong>（提供事件循环、异步 I/O、线程池）。<br/>
      一句话：<strong>浏览器之外也能跑 JavaScript</strong>，因此前后端可以用同一种语言。
    </div>

    <!-- ===== 架构 ===== -->
    <h2 class="section-title">🏗️ Node.js 架构</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 340"
        role="img"
        aria-label="Node.js 架构：你的 JS 代码、Node.js API、V8 引擎、libuv 依次协作"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="340" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="archY(0)"
          x2="52"
          :y2="archY(archSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in archSteps" :key="step.num">
          <rect
            x="88"
            :y="archY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="archY(i) - 31" width="6" height="62" rx="3" fill="#339933" />
          <circle cx="52" :cy="archY(i)" r="18" fill="#339933" />
          <text
            x="52"
            :y="archY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="archY(i) - 9"
            dominant-baseline="central"
            fill="#166534"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="archY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p><strong>V8</strong> 负责把 JavaScript 编译成机器码执行；
      <strong>libuv</strong> 负责处理异步操作（文件读写、网络请求、定时器），
      并通过<strong>事件循环</strong>把结果"送回"给你。</p>
    </div>

    <!-- ===== 浏览器 vs Node ===== -->
    <h2 class="section-title">🌐 浏览器 JS vs Node.js JS</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>浏览器</th><th>Node.js</th></tr>
      </thead>
      <tbody>
        <tr><td>全局对象</td><td><code>window</code></td><td><code>global</code> / <code>globalThis</code></td></tr>
        <tr><td>能做的事</td><td>操作 DOM、发请求</td><td>读写文件、起服务器、操作进程</td></tr>
        <tr><td>模块系统</td><td>ESM</td><td>CommonJS + ESM</td></tr>
        <tr><td>典型 API</td><td>document、fetch</td><td>fs、http、path、process</td></tr>
        <tr><td>共同点</td><td colspan="2">同一个 V8、同一个 JS 语言、同样的异步模型</td></tr>
      </tbody>
    </table>

    <!-- ===== 事件驱动 & 非阻塞 ===== -->
    <h2 class="section-title">⚡ 事件驱动 &amp; 非阻塞 I/O</h2>
    <div class="section-content">
      <p>Node.js 最核心的哲学是<strong>非阻塞</strong>：发起一个慢操作（读文件、查数据库）后，
      <strong>不傻等</strong>，而是继续处理别的事，等操作完成了再通过<strong>回调</strong>通知你。</p>
    </div>

    <CodeRunner :initial-code="nonBlocking" />

    <div class="highlight-box">
      <strong>💡 核心认知：</strong>Node.js 是<strong>单线程</strong>的（你的 JS 在同一时刻只跑一段），
      但它靠<strong>事件循环</strong> + <strong>非阻塞 I/O</strong> 实现了高并发——
      不需要为每个请求开一个线程。
    </div>

    <!-- ===== 一个最小服务器 ===== -->
    <h2 class="section-title">🚀 第一个 Node.js 程序</h2>
    <div class="section-content">
      <p>这是 Node.js 官网的"Hello World"——一个 HTTP 服务器，只要几行代码：</p>
    </div>

    <pre class="code-block">{{ helloServer }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 提示：</strong>上面的代码需要<strong>真正的 Node.js 环境</strong>才能运行（浏览器没有 <code>http</code> 模块）。
      本项目附带的 <code>demo*.js</code> 文件都是可运行的 Node.js 代码，详见 README。
    </div>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🗺️ 学习路径</h2>
    <div class="section-content">
      <p>推荐顺序：<strong>模块系统 → 核心模块 → 事件循环 → 异步编程 → HTTP 服务器 → 流 → 实战 REST API</strong>。
      事件循环是理解 Node.js 异步的钥匙，务必吃透。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>Node.js = V8（跑 JS）+ libuv（事件循环和 I/O）。
      它让 JavaScript 拥有操作文件、网络、进程的能力，从而称霸服务器端。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Node.js 运行时
├─ ① 模块系统
│  ├─ 为什么拆模块 ── 一个文件只负责一件事
│  ├─ CommonJS：require / module.exports（同步加载）
│  ├─ ESM：import / export（异步、支持 tree-shaking）
│  ├─ 对比：语法、加载方式、打包优化
│  └─ 运行时本质是闭包 ── 只暴露需要的东西（私有变量）
├─ ② 核心模块
│  ├─ fs ── readFile（异步，推荐）vs readFileSync（会阻塞）
│  ├─ path ── join 自动处理分隔符与 . / ..
│  ├─ os ── 系统信息（cpus / platform）
│  └─ url ── 解析地址
├─ ③ 事件循环 Event Loop（理解异步的钥匙）
│  ├─ 单线程 + 事件循环 ── while (还有任务) { 取一个执行 }
│  ├─ 微任务 vs 宏任务 ── 微任务优先级更高
│  ├─ 执行顺序：同步代码 → 清空微任务 → 一个宏任务
│  ├─ process.nextTick / setImmediate ── Node 特有
│  └─ 六大阶段：timers → pending → poll → check → close
├─ ④ 异步编程（三代写法）
│  ├─ 回调 + error-first 约定 ── 第一个参数是 err
│  ├─ Promise ── then / catch 链式调用
│  ├─ async/await ── Promise 的语法糖，配 try/catch
│  └─ 应用场景：读文件 / 查数据库 / 调第三方接口
├─ ⑤ HTTP 服务器
│  ├─ http.createServer((req, res) => { ... })
│  ├─ req.method / req.url；res.statusCode / res.end
│  ├─ 手写路由 ── 匹配 method + url
│  └─ 读请求体 ── 监听 data 事件拼接 chunk
├─ ⑥ 流 Streams（省内存）
│  ├─ 四种类型：Readable / Writable / Duplex / Transform
│  ├─ pipe ── readable.pipe(writable)，自动处理背压
│  ├─ 事件：data / end / error / finish
│  └─ 应用场景：大文件复制、gzip 压缩、边下边看
└─ ⑦ 实战：REST API
   ├─ 原生 http 实现 CRUD（GET / POST / PUT / DELETE）
   ├─ 内存数据库 + 路由分发 + JSON 响应
   ├─ 状态码：200 / 201 / 204 / 404
   └─ 进阶：Express、Fastify`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 7 个章节
const mapGroups = [
  { name: '模块基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '异步核心', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '服务端能力', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '模块系统', group: 0 },
  { num: '②', label: '核心模块', group: 0 },
  { num: '③', label: '事件循环', group: 1 },
  { num: '④', label: '异步编程', group: 1 },
  { num: '⑤', label: 'HTTP 服务器', group: 2 },
  { num: '⑥', label: '流 Streams', group: 2 },
  { num: '⑦', label: '实战 REST API', group: 3 },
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

// 架构：纵向步骤轨道
const archSteps = [
  { num: '1', title: '你的 JS 代码', desc: '业务逻辑：调用 fs / http / path 等 API' },
  { num: '2', title: 'Node.js API', desc: 'fs / http / path… 把调用交给底层运行时' },
  { num: '3', title: 'V8 引擎', desc: '把 JavaScript 编译成机器码执行' },
  { num: '4', title: 'libuv', desc: '事件循环 & I/O：处理异步操作，再把结果送回给你' },
]

const archY = (i: number) => 60 + i * 76

const nonBlocking = `// 非阻塞 I/O 的思想：发起操作后不等待，继续干别的
// 浏览器里用 setTimeout 模拟"慢操作"

log('1. 开始')

// 模拟一个耗时操作（读文件 / 查数据库）
setTimeout(() => {
  log('3. 慢操作完成！（回调被调用）')
}, 1000)

// 主线程没有被阻塞，继续往下跑
log('2. 继续执行后面的代码')

// 输出顺序：1 → 2 → 3
// 而不是 1 →（等1秒）→ 3 → 2
log('')
log('✅ 关键：主线程没有因为慢操作而卡住')`

const helloServer = `// server.js —— 用 node 运行
const http = require('http')

const server = http.createServer((req, res) => {
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/plain')
  res.end('Hello, Node.js!\\n')
})

server.listen(3000, () => {
  console.log('服务器运行在 http://localhost:3000')
})`
</script>
