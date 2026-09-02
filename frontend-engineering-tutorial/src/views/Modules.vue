<template>
  <div>
    <h1 class="page-title">模块化演进</h1>
    <p class="page-subtitle">从「没有模块」到 ESM：理解代码组织方式的一路演进，以及「为什么最终需要构建工具」</p>

    <!-- ===== 痛点回顾 ===== -->
    <h2 class="section-title">🧨 起点：没有模块系统的时代</h2>
    <div class="section-content">
      <p>早期前端只有<strong>多个 &lt;script&gt; 标签</strong>，所有变量都挂在全局（<code>window</code>）上。
      这种写法有三个致命痛点：<strong>全局污染</strong>（谁都可以改、改完还互相覆盖）、
      <strong>依赖靠引入顺序</strong>（错一个就白屏）、<strong>没有私有作用域</strong>（内部实现全暴露）。</p>
    </div>

    <div class="highlight-box warning">
      <strong>💡 记住这三个词：</strong>污染、顺序、暴露——模块化的每一次演进，本质上都是在解决「如何把一段代码
      <strong>隔离</strong>起来、把它的<strong>依赖说清楚</strong>」。
    </div>

    <!-- ===== 演进时间线 ===== -->
    <h2 class="section-title">🕰️ 模块化演进时间线</h2>
    <table class="data-table">
      <thead>
        <tr><th>形态</th><th>核心思路</th><th>解决 / 局限</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>全局 script</strong></td><td>多个脚本顺序引入</td><td>几乎无隔离，全靠人肉排顺序</td></tr>
        <tr><td><strong>命名空间 / 对象</strong></td><td>变量收进一个全局对象</td><td>减少全局数量，但「私有」名存实亡</td></tr>
        <tr><td><strong>IIFE</strong></td><td>函数作用域做隔离，只 return 公有接口</td><td>真正有了私有变量，但没有依赖声明</td></tr>
        <tr><td><strong>CommonJS</strong></td><td><code>require / module.exports</code></td><td>Node 服务端标准；同步加载，浏览器不可用</td></tr>
        <tr><td><strong>AMD / RequireJS</strong></td><td><code>define(['dep'], factory)</code></td><td>浏览器异步加载；写法啰嗦，已被时代淘汰</td></tr>
        <tr><td><strong>UMD</strong></td><td>AMD + CommonJS + 全局三种环境判断</td><td>兼容库发布的「万金油」，今天已很少手写</td></tr>
        <tr><td><strong>ESM</strong></td><td><code>import / export</code>（语言标准）</td><td>静态可分析、天生异步；浏览器与 Node 通吃</td></tr>
      </tbody>
    </table>

    <!-- ===== 各形态语法示例 ===== -->
    <h2 class="section-title">✍️ 各形态长什么样</h2>
    <div class="section-content">
      <p>下面把主要形态浓缩到一个文件里（用注释表示它是「不同文件/不同时代」）：</p>
    </div>
    <pre class="code-block">{{ modForms }}</pre>

    <!-- ===== 对比表 ===== -->
    <h2 class="section-title">🔎 横向对比</h2>
    <table class="data-table">
      <thead>
        <tr><th>形态</th><th>关键语法</th><th>运行环境</th><th>静态可分析</th><th>现代意义</th></tr>
      </thead>
      <tbody>
        <tr><td>全局 script</td><td>直接声明变量</td><td>浏览器</td><td>否</td><td>已淘汰</td></tr>
        <tr><td>命名空间</td><td><code>var App = {}</code></td><td>浏览器</td><td>否</td><td>仅减少全局数量</td></tr>
        <tr><td>IIFE</td><td><code>(function(){})()</code></td><td>浏览器</td><td>否</td><td>作用域隔离思想沿用至今</td></tr>
        <tr><td>CommonJS</td><td><code>require / exports</code></td><td>Node / 打包时</td><td>否（运行时）</td><td>Node 生态仍是主力</td></tr>
        <tr><td>AMD</td><td><code>define(['dep'], fn)</code></td><td>浏览器（异步）</td><td>否</td><td>RequireJS 时代产物</td></tr>
        <tr><td>UMD</td><td>环境判断包装</td><td>全兼容</td><td>否</td><td>库发布的兼容写法</td></tr>
        <tr><td><strong>ESM</strong></td><td><code>import / export</code></td><td>浏览器原生 + Node</td><td><strong>是</strong></td><td>标准，支撑 tree-shaking</td></tr>
      </tbody>
    </table>

    <!-- ===== Sim 1: IIFE ===== -->
    <h2 class="section-title">🧪 可运行 Sim ①：普通对象 vs IIFE</h2>
    <div class="section-content">
      <p>同样的「计数器」，用<strong>普通对象</strong>包装与用<strong>IIFE</strong>包装有什么区别？重点看：
      外部能不能碰到内部状态。点运行对比一下：</p>
    </div>
    <CodeRunner :initial-code="iifeSim" />

    <!-- ===== Sim 2: mini CommonJS ===== -->
    <h2 class="section-title">🧪 可运行 Sim ②：迷你 CommonJS 运行时</h2>
    <div class="section-content">
      <p>CommonJS 在浏览器里并不存在，但我们可以<strong>用源码字符串数组 + 自己实现的解析/运行时</strong>来模拟它。
      关键在于 <code>module 表</code> + <code>miniRequire</code>：每个模块<strong>只执行一次</strong>，之后都从缓存取。</p>
    </div>
    <CodeRunner :initial-code="commonjsSim" />

    <!-- ===== 为什么 ESM 成为标准 ===== -->
    <h2 class="section-title">🏛️ 为什么最终是 ESM 胜出？</h2>
    <div class="section-content">
      <p><code>import / export</code> 是<strong>写在语法层面的声明</strong>，不是运行时函数调用。这意味着打包器
      不需要真正执行代码，就能<strong>静态分析</strong>出：谁依赖谁、哪个导出被用到。于是才能安全地
      <strong>tree-shaking</strong>（摇掉没用的导出）和做循环依赖检测——这是 CommonJS 做不到的（它必须跑起来才知道）。</p>
      <p>所以 ESM 成为标准：浏览器原生支持、Node 也支持、打包器以它为「分析蓝本」。</p>
    </div>

    <div class="highlight-box">
      <strong>🤔 那既然浏览器都原生支持 ESM 了，为什么还需要 webpack / Vite？</strong><br/>
      因为「浏览器原生 ESM」只解决了<strong>加载</strong>，没解决工程问题：几百个 import 会引发
      <strong>请求风暴</strong>；TS / Vue SFC / SCSS / JSX 都需要<strong>编译</strong>；图片字体没法统一管理；
      源码需要 <strong>压缩 + tree-shaking</strong> 才能上线。这些正是下一章开始要讲的「构建」。
      （仓库里的 webpack / Vite 两个教程会把构建挖到底。）
    </div>

    <div class="highlight-box success">
      <strong>🎯 本章小结：</strong>模块化演进 = 一条「把代码隔离得越来越好、把依赖说得越来越清楚」的路。
      最终 ESM 靠<strong>静态可分析</strong>成为标准；而「源码能静态分析」这件事，恰恰是构建工具一切优化的起点。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const modForms = `// ① 全局 script（各文件都是全局变量，需按顺序引入）
var name = 'xiaoming'
function hello() { return 'hi ' + name }

// ② 命名空间：变量收进一个对象，减少全局数量（但属性仍公有）
var MyApp = {
  name: 'xiaoming',
  hello: function () { return 'hi ' + this.name },
}

// ③ IIFE：用函数作用域隔离，只把要暴露的挂到 return 上
var Counter = (function () {
  var n = 0                       // 真正的外部不可见的“私有变量”
  return { inc: function () { return ++n } }
})()

// ④ CommonJS：Node 服务端标准（浏览器里没有 require）
//   const fs = require('fs')
//   module.exports = { readFile: ... }

// ⑤ AMD / RequireJS：浏览器异步加载，用 define 声明依赖
//   define(['jquery'], function ($) { return { go: function () {} } })

// ⑥ UMD：兼容 AMD + CommonJS + 全局三种环境的“万能包装”
//   (function (root, factory) {
//     if (typeof define === 'function' && define.amd) { define([], factory) }
//     else if (typeof module === 'object') { module.exports = factory() }
//     else { root.MyLib = factory() }
//   })(this, function () { return {} })

// ⑦ ESM：语言标准，import/export 写在顶层，静态可分析
//   import { createApp } from 'vue'
//   export function setup() { /* ... */ }`

const iifeSim = `// ===== 方式一：普通对象（命名空间）=====
const App = {
  counter: 0,
  increment: function () {
    this.counter = this.counter + 1
    return this.counter
  },
}

log('初始 App.counter =', App.counter)
log('increment() →', App.increment())
log('increment() →', App.increment())

// “私有”名存实亡：外部一行代码就能篡改内部状态
App.counter = 100
log('外部直接赋值后 App.counter =', App.counter, '← 对象属性是公有的')

log('')
log('----------------------------------------------')
log('')

// ===== 方式二：IIFE 模块 =====
const CounterModule = (function () {
  let counter = 0          // 真正的外部拿不到的私有变量
  function increment() {
    counter = counter + 1
    return counter
  }
  function getCount() {
    return counter
  }
  return { increment: increment, getCount: getCount }  // 只暴露想暴露的
})()

log('CounterModule.increment() →', CounterModule.increment())
log('CounterModule.increment() →', CounterModule.increment())
log('CounterModule.getCount() →', CounterModule.getCount())

// 想从外部改私有变量？根本拿不到引用
log('CounterModule.counter =', CounterModule.counter, '（undefined，外部看不见）')
CounterModule.counter = 999   // 这只是在对象上加了个无关属性，碰不到闭包里的 counter
log('外部“尝试篡改”后 getCount() 仍为', CounterModule.getCount())
logSuccess('结论：IIFE + 闭包 = 真正的模块隔离')`

const commonjsSim = `// ===== 迷你 CommonJS 运行时 =====
// 用“源码函数数组”保存每个模块，miniRequire 负责执行一次并缓存。
// 注意：这里没有真的 require，模块都只是放在对象里的函数。

const modules = {
  './counter.js': function (exports, require) {
    let count = 0
    exports.increment = function () {
      count = count + 1
      return count
    }
    exports.getCount = function () {
      return count
    }
    log('   [counter.js] 模块体被执行了！')
  },

  './main.js': function (exports, require) {
    log('   [main.js] 开始执行')
    const counter = require('./counter.js')   // 第一次 require
    log('   [main.js] 第一次 require 后 getCount =', counter.getCount())
    log('   [main.js] counter.increment() =', counter.increment())

    const again = require('./counter.js')     // 第二次 require
    log('   [main.js] 再 require 是同一个对象吗？', again === counter)
  },
}

const cache = {}

function miniRequire(id) {
  if (cache[id]) {
    log('   [miniRequire] 命中缓存：' + id + '（不再执行模块体）')
    return cache[id].exports
  }
  const module = { exports: {} }
  cache[id] = module            // 先放缓存，再执行（这样能处理循环依赖）
  modules[id](module.exports, miniRequire)
  return module.exports
}

log('→ 从入口 ./main.js 首次加载：')
miniRequire('./main.js')

log('')
log('→ 再从外部 require 一次 ./counter.js：')
miniRequire('./counter.js')

log('')
logSuccess('可以看到：模块体只执行一次，之后全部命中缓存')`
</script>
