<template>
  <div>
    <h1 class="page-title">原型链 & 事件机制</h1>
    <p class="page-subtitle">深入理解 JavaScript 的两大核心机制：原型链（继承模型）与 DOM 事件流（冒泡 / 捕获 / 委托）—— 面试必考、工作必用</p>

    <h2 class="section-title">🤔 为什么要学这两个主题？</h2>
    <div class="section-content">
      <p><strong>原型链</strong> 是 JavaScript 实现继承的底层机制，理解它是理解 <code>class</code> 语法糖、<code>instanceof</code> 原理、以及为什么 <code>[]</code> 能调用 <code>.map()</code> 的关键。</p>
      <p style="margin-top: 12px;"><strong>事件机制</strong>（冒泡、捕获、委托）是 DOM 编程的核心。掌握它才能写出高性能的事件绑定、理解 React/Vue 的事件合成系统，以及解决各种事件相关的 Bug。</p>
    </div>

    <h2 class="section-title">📊 知识点全景图</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th>模块</th>
          <th>核心概念</th>
          <th>面试高频</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>原型与原型链</strong></td>
          <td><code>__proto__</code> / <code>prototype</code> / <code>Object.create</code> / 属性查找链</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>原型式继承</strong></td>
          <td>构造函数继承 / 组合继承 / 寄生组合 / ES6 class</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>事件冒泡与捕获</strong></td>
          <td>三阶段模型 / <code>stopPropagation</code> / <code>target</code> vs <code>currentTarget</code></td>
          <td>⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>事件委托</strong></td>
          <td>委托模式 / <code>matches</code> / <code>closest</code> / 动态元素 / 性能优化</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>面试实战</strong></td>
          <td>手写 new / instanceof / Object.create / 事件委托</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🔗 两个主题的关系</h2>
    <div class="section-content">
      <p>原型链和事件机制看似独立，但它们在 JavaScript 中共享一个核心理念：<strong>链式查找</strong>。</p>
    </div>
    <div class="grid-2">
      <div class="highlight-box">
        <strong>原型链 — 属性查找链</strong><br />
        对象 → 原型 → 原型的原型 → ... → <code>null</code><br />
        找不到属性时<strong>自动向上委托</strong>
      </div>
      <div class="highlight-box">
        <strong>事件流 — 事件传播链</strong><br />
        window → ... → target → ... → window<br />
        事件发生后<strong>自动向上冒泡</strong>
      </div>
    </div>
    <div class="highlight-box success" style="margin-top: 20px;">
      <strong>共同之处：</strong>两者都利用了"沿着一条链向上查找/传播"的机制。理解这一点，你就能把原型链和事件冒泡统一在"链式思维"框架下 —— 这也是为什么很多面试官喜欢把这两个主题放在一起考察。
    </div>

    <h2 class="section-title">🧭 学习路径建议</h2>
    <div class="section-content">
      <p>建议按侧边栏顺序依次学习：先扎实原型链（静态继承），再攻事件机制（动态传播），最后通过面试实战融会贯通。</p>
    </div>
    <div class="state-diagram">
      <div class="state-box fulfilled">① 原型与原型链</div>
      <div class="state-arrow">→</div>
      <div class="state-box fulfilled">② 原型式继承</div>
      <div class="state-arrow">→</div>
      <div class="state-box pending">③ 事件冒泡与捕获</div>
      <div class="state-arrow">→</div>
      <div class="state-box pending">④ 事件委托</div>
      <div class="state-arrow">→</div>
      <div class="state-box pending">⑤ 面试实战</div>
    </div>

    <div class="highlight-box success" style="margin-top: 32px;">
      <strong>🎯 学完本教程你将能够：</strong><br />
      ✅ 画出完整的原型链图，解释 <code>instanceof</code> 原理<br />
      ✅ 手写寄生组合继承，对比 ES6 class 的底层实现<br />
      ✅ 解释事件三阶段，区分 <code>target</code> 和 <code>currentTarget</code><br />
      ✅ 写出高性能的事件委托方案，处理动态元素<br />
      ✅ 应对面试中 90% 的原型链 & 事件相关手写题
    </div>
  </div>
</template>

<script setup lang="ts">
</script>
