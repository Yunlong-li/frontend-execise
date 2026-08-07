<template>
  <div>
    <h1 class="page-title">浏览器渲染原理 & 事件循环</h1>
    <p class="page-subtitle">从输入 URL 到页面呈现，理解浏览器到底做了什么</p>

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
</script>
