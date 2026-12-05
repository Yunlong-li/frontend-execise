<template>
  <div>
    <h1 class="page-title">浏览器渲染原理 & 事件循环</h1>
    <p class="page-subtitle">从输入 URL 到页面呈现，理解浏览器到底做了什么</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 450"
        role="img"
        aria-label="浏览器渲染知识地图：中心为浏览器渲染原理与事件循环，按渲染流水线、事件与调度、综合实战三个模块连接 7 个章节"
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

        <rect x="24" :y="centerY - 48" width="196" height="96" rx="18" fill="#6366f1" />
        <text
          x="122"
          :y="centerY - 22"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >浏览器渲染原理</text>
        <text
          x="122"
          :y="centerY + 2"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >&amp; 事件循环</text>
        <text
          x="122"
          :y="centerY + 26"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0e7ff"
          font-size="11.5"
        >7 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 为什么要学 ===== -->
    <h2 class="section-title">🤔 为什么要学这些？</h2>
    <div class="section-content">
      <p>作为前端开发者，我们每天都在和浏览器打交道。但你真的了解浏览器吗？</p>
      <p>理解<strong>浏览器渲染原理</strong>和<strong>事件循环机制</strong>，能让你：</p>
      <ul style="padding-left: 20px; margin-top: 8px;">
        <li>写出更<strong>高性能</strong>的页面（减少重排重绘、避免长任务卡顿）</li>
        <li>精准控制<strong>代码执行顺序</strong>（Promise、setTimeout、DOM 更新时机）</li>
        <li>轻松应对<strong>大厂面试</strong>（浏览器原理是必考题）</li>
        <li>理解框架的<strong>异步更新策略</strong>（Vue 的 nextTick、React 的调度器）</li>
      </ul>
    </div>

    <CodeRunner :initial-code="whyMattersDemo" />

    <div class="highlight-box">
      <strong>💡 上面的代码看懂了吗？</strong>如果对输出顺序感到迷惑，说明你需要深入了解事件循环和任务队列。
      本教程会帮你彻底搞明白！
    </div>

    <!-- ===== 概念地图 ===== -->
    <h2 class="section-title">🗺️ 概念地图</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th>模块</th>
          <th>核心概念</th>
          <th>一句话总结</th>
          <th>面试权重</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>渲染流水线</strong></td>
          <td>DOM / CSSOM / Render Tree / Layout / Paint / Composite</td>
          <td>浏览器把 HTML/CSS 变成屏幕上的像素</td>
          <td>⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>关键渲染路径</strong></td>
          <td>CSS 阻塞 / JS 阻塞 / async & defer / CRP 优化</td>
          <td>从网络资源到首次渲染的关键链路</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>重排 重绘 合成</strong></td>
          <td>Reflow / Repaint / Composite / 分层 / GPU 加速</td>
          <td>三种更新的代价天差地别</td>
          <td>⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>事件循环</strong></td>
          <td>Call Stack / Event Loop / 渲染时机</td>
          <td>JS 单线程如何实现异步</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>Task & Microtask</strong></td>
          <td>Task（宏任务）/ Microtask（微任务）/ 执行顺序</td>
          <td>代码执行顺序的终极答案</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>requestAnimationFrame</strong></td>
          <td>rAF / 渲染时机 / 动画优化</td>
          <td>在正确的时机做渲染相关的事情</td>
          <td>⭐⭐⭐</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 浏览器进程架构 ===== -->
    <h2 class="section-title">🏗️ 浏览器的进程架构（前置知识）</h2>
    <div class="section-content">
      <p>现代浏览器（Chrome/Edge）采用<strong>多进程架构</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>进程</th><th>职责</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>浏览器主进程</strong></td><td>UI、地址栏、前进后退、网络请求、文件访问</td></tr>
        <tr><td><strong>GPU 进程</strong></td><td>3D 绘制、页面合成</td></tr>
        <tr><td><strong>网络进程</strong></td><td>处理网络资源加载</td></tr>
        <tr><td><strong>渲染进程</strong> ⭐</td><td>解析 HTML/CSS/JS、布局、绘制（每个标签页一个）</td></tr>
        <tr><td><strong>插件进程</strong></td><td>隔离运行插件</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 12px;">
      <p><strong>我们关注的"渲染原理"和"事件循环"，都发生在渲染进程的主线程上。</strong></p>
      <p>渲染进程的主线程要做的事情：解析 HTML → 解析 CSS → 计算样式 → 布局 → 绘制 → 合成 → 执行 JS → 处理事件...</p>
      <p>这么多事情，<strong>一个线程怎么忙得过来？</strong>这就是事件循环要解决的问题。</p>
    </div>

    <!-- ===== 核心流程总览 ===== -->
    <h2 class="section-title">🔄 一次页面更新的完整流程</h2>
    <div class="section-content">
      <p>当你通过 JS 修改了页面（比如改了一个 DOM 元素的样式），浏览器经历的过程：</p>
    </div>

    <div class="pipeline-flow">
      <div class="pipeline-step highlight">JS 修改 DOM/CSS</div>
      <span class="pipeline-arrow">→</span>
      <div class="pipeline-step">样式计算</div>
      <span class="pipeline-arrow">→</span>
      <div class="pipeline-step">布局 Layout</div>
      <span class="pipeline-arrow">→</span>
      <div class="pipeline-step">绘制 Paint</div>
      <span class="pipeline-arrow">→</span>
      <div class="pipeline-step highlight">合成 Composite</div>
    </div>

    <div class="section-content" style="margin-top: 12px;">
      <p>而<strong>事件循环</strong>决定了 JS 代码<strong>什么时候执行</strong>、什么时候把控制权<strong>交还给渲染引擎</strong>。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 学习路径建议：</strong><br/>
      渲染流水线 → 关键渲染路径 → 重排重绘合成（这三章讲"浏览器怎么画页面"）<br/>
      事件循环 → Task & Microtask → requestAnimationFrame（这三章讲"JS 代码何时执行"）<br/>
      最后通过综合实战把两大部分串起来！
    </div>

    <!-- ===== 术语对照 ===== -->
    <h2 class="section-title">📖 术语对照（规范变更注意）</h2>
    <div class="section-content">
      <p>HTML 标准经历了一次重要的<strong>术语更新</strong>，面试和实际开发中都会遇到新旧两种称呼：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>旧名称</th><th>新规范名称</th><th>例子</th></tr>
      </thead>
      <tbody>
        <tr><td>宏任务（Macrotask）</td><td><strong>Task</strong>（任务）</td><td>setTimeout、setInterval、I/O、UI 渲染</td></tr>
        <tr><td>微任务（Microtask）</td><td><strong>Microtask</strong>（微任务）</td><td>Promise.then、queueMicrotask、MutationObserver</td></tr>
      </tbody>
    </table>

    <div class="section-content" style="margin-top: 12px;">
      <p>本教程统一使用新规范的术语 <strong>Task（任务）</strong> 和 <strong>Microtask（微任务）</strong>，但也会在括号里标注旧名以便面试时对应。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const whyMattersDemo = `// 🔍 猜猜输出顺序？
console.log('1. 同步代码')

setTimeout(() => {
  console.log('2. setTimeout 回调')
}, 0)

Promise.resolve().then(() => {
  console.log('3. Promise.then 回调')
})

console.log('4. 同步代码二')

// 实际输出顺序：1 → 4 → 3 → 2
// 为什么 Promise.then 比 setTimeout 快？
// 这就是 Task（宏任务）和 Microtask（微任务）的区别！
// 继续往下学习就能彻底搞懂~`

const mindMap = `浏览器渲染原理 & 事件循环
├─ ① 渲染流水线（浏览器怎么把 HTML/CSS 变成像素）
│  ├─ 解析 HTML → DOM 树（渐进式解析，遇到 script 暂停）
│  ├─ 解析 CSS → CSSOM 树（阻塞渲染，否则出现 FOUC）
│  ├─ 样式计算：DOM + CSSOM → Render Tree（Computed Style）
│  ├─ 布局 Layout：算出几何信息 width / height / x / y
│  ├─ 绘制 Paint：把节点画成图层位图
│  ├─ 合成 Composite：GPU 合并图层 → 屏幕像素
│  └─ 记忆口诀：冬(DOM)天(CSSOM)样(式)不(局)会(绘制)冷(合成)
├─ ② 关键渲染路径 CRP（优化白屏 / 首屏时间）
│  ├─ 链路：HTML → DOM → CSSOM → Render Tree → Layout → Paint
│  ├─ CSS 阻塞渲染树构建，但不阻塞 DOM 解析
│  ├─ JS 阻塞 HTML 解析（下载 + 执行期间解析暂停）
│  ├─ async：下载完立刻执行、顺序不保证 ── 给统计、广告等独立脚本
│  ├─ defer：HTML 解析完后按序执行 ── 给依赖 DOM 的业务脚本
│  ├─ preload / prefetch / preconnect / dns-prefetch 的优先级
│  └─ 优化五板斧：内联关键 CSS、JS 加 defer、preload、压缩+CDN、减资源数
├─ ③ 重排 / 重绘 / 合成（三种更新的代价）
│  ├─ 重排 Reflow：改几何属性 width/height/top/left/font-size → 全流程重走
│  ├─ 重绘 Repaint：改视觉属性 color / background / box-shadow / visibility
│  ├─ 合成 Composite：只改 transform / opacity → 跳过 Layout 和 Paint
│  ├─ 强制同步布局：改完样式立刻读 offsetWidth → 被逼同步重排一次
│  ├─ 优化：批量改样式、读写分离、DocumentFragment 离线 DOM、cloneNode
│  ├─ will-change：提前提升为合成层，动画结束后要移除（防层爆炸）
│  └─ 应用场景：动画三件套 transform + opacity + will-change
├─ ④ 事件循环 Event Loop（JS 代码什么时候执行）
│  ├─ 为什么单线程：多线程同时改 DOM 会产生竞态条件
│  ├─ 三要素：调用栈 Call Stack / 任务队列 / 事件循环
│  ├─ 一次 tick：取 1 个 Task → 清空所有 Microtask → rAF → 可能渲染
│  ├─ 栈溢出 Stack Overflow：递归缺少终止条件
│  ├─ 长任务 Long Task（> 50ms）→ 掉帧、点击无响应
│  └─ 解法：时间切片、Web Worker、requestIdleCallback
├─ ⑤ Task 与 Microtask（执行顺序的终极答案）
│  ├─ Task（旧称宏任务）：setTimeout / setInterval / I/O / 事件回调 / UI 渲染
│  ├─ Microtask：Promise.then / queueMicrotask / MutationObserver / await
│  ├─ 铁律：一宏一清 —— 每轮只取一个 Task，但清空所有 Microtask
│  ├─ 经典题：1 → 4 → 7 → 5 → 2 → 3 → 6（同步 → 微任务 → 宏任务）
│  ├─ 应用场景：Vue 的 nextTick 批量更新、React 的自动批处理
│  └─ 误区：setTimeout(fn, 0) 不立即、Promise executor 同步、await 之前同步
├─ ⑥ requestAnimationFrame（在正确的时机做动画）
│  ├─ 与刷新率同步（60Hz 约 16.7ms 一帧），后台标签页自动暂停
│  ├─ 位置：Microtask 清空之后、渲染之前
│  ├─ cancelAnimationFrame(id) 取消，回调收到高精度时间戳
│  ├─ requestIdleCallback：一帧渲染后的空闲时间跑低优先级任务
│  └─ 应用场景：平滑动画用 rAF，数据上报 / 预加载用 rIC
└─ ⑦ 综合实战（面试通关）
   ├─ 综合题：async/await 与嵌套 Task / Microtask 的顺序
   ├─ resolve(thenable) 会比普通值多产生一次 Microtask
   ├─ 重排时机：同 Task 改 100 次只重排 1 次，一读 offsetWidth 就同步重排
   ├─ 口答：Vue 的 DOM 更新为何异步、React 的 setState 同步还是异步
   └─ 一帧预算：Task → Microtask → rAF → 渲染 → 空闲`

// 知识地图 SVG 思维导图：中心 → 3 个模块 → 7 个章节
const mapGroups = [
  { name: '渲染流水线', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '事件与调度', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '综合实战', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: '渲染流水线', group: 0 },
  { num: '②', label: '关键渲染路径', group: 0 },
  { num: '③', label: '重排 / 重绘 / 合成', group: 0 },
  { num: '④', label: '事件循环', group: 1 },
  { num: '⑤', label: 'Task & Microtask', group: 1 },
  { num: '⑥', label: 'requestAnimationFrame', group: 1 },
  { num: '⑦', label: '综合实战', group: 2 },
]

const groupRanges = [
  { from: 0, to: 2 },
  { from: 3, to: 5 },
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
</script>
