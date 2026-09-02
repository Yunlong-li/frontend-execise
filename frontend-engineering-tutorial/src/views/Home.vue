<template>
  <div>
    <h1 class="page-title">前端工程化全景</h1>
    <p class="page-subtitle">把「写页面」升级成「做工程」——让团队规模变大、需求变快时依然可控、可维护、可复用</p>

    <!-- ===== 什么是前端工程化 ===== -->
    <div class="highlight-box">
      <strong>什么是前端工程化？</strong><br/>
      用一套<strong>工程方法 + 工具链</strong>去管理前端研发的整个过程：代码怎么写（规范）、
      依赖怎么管（包管理）、页面怎么来（构建）、怎么协作（自动化/CI）、怎么上线（部署）。
      工程化的核心不是某个工具，而是让<strong>一切可以自动化、可重复、可度量</strong>。<br/>
      <strong>一句话：一个人写脚本靠技术，一群人做产品靠工程化。</strong>
    </div>

    <!-- ===== 为什么要工程化 ===== -->
    <h2 class="section-title">🤔 没有工程化会怎样？</h2>
    <div class="section-content">
      <p>下面的代码模拟了「没有模块系统、没有构建工具」的原始时代：只能靠 <strong>多个 &lt;script&gt; 标签</strong>按顺序引入，
      所有变量都挂在全局，依赖靠人肉保证顺序。点运行看它有多脆弱：</p>
    </div>

    <CodeRunner :initial-code="noEngDemo" />

    <div class="highlight-box warning">
      <strong>💡 你体会到的痛点，正是工程化要解决的：</strong>
      全局污染（名字冲突）、依赖顺序靠人肉（错一个就崩）、没有作用域隔离、
      代码无法复用与测试、无法用 import 表达依赖关系。
    </div>

    <!-- ===== 工程化四化 ===== -->
    <h2 class="section-title">🧩 工程化的「四化」</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>解决什么问题</th><th>代表手段</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>模块化</strong></td><td>代码组织与依赖关系混乱</td><td>ESM、构建工具打包、包管理</td></tr>
        <tr><td><strong>组件化</strong></td><td>UI 与逻辑无法复用</td><td>Vue/React 组件、设计系统</td></tr>
        <tr><td><strong>规范化</strong></td><td>多人协作风格不一、质量参差</td><td>ESLint/Prettier、目录约定、Git 规范</td></tr>
        <tr><td><strong>自动化</strong></td><td>重复、易错的人工操作</td><td>脚手架、CI/CD、自动化测试、自动部署</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>其中<strong>模块化 + 构建</strong>是地基——本教程第①～④章重点讲这一条线，
      webpack / Vite 两个教程则是把「构建」这一个环节做深做透。</p>
    </div>

    <!-- ===== 工程化全景：研发流程 ===== -->
    <h2 class="section-title">🗺️ 一个功能的完整工程化旅程</h2>

    <div class="state-diagram">
      <div class="state-box fulfilled">写代码<br/><small>模块 · 规范 · Lint</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">本地开发<br/><small>脚手架 · Mock · HMR</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">构建产物<br/><small>打包 · 压缩 · 指纹</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">测试 / 评审<br/><small>CI · Code Review</small></div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">发布上线<br/><small>CD · CDN · 灰度</small></div>
    </div>

    <!-- ===== 能力地图 ===== -->
    <h2 class="section-title">🧭 章节地图</h2>
    <table class="data-table">
      <thead>
        <tr><th>章节</th><th>学完你会掌握</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>① 模块化演进</strong></td><td>从全局脚本 → IIFE → CommonJS → ESM 的来龙去脉，理解「为什么需要构建」</td></tr>
        <tr><td><strong>② 包管理与依赖</strong></td><td>npm/pnpm、semver、锁文件、monorepo，让「装依赖」不再玄学</td></tr>
        <tr><td><strong>③ 代码规范与质量</strong></td><td>ESLint/Prettier、Git Hooks，把规范内嵌到每个提交里</td></tr>
        <tr><td><strong>④ 构建与产物</strong></td><td>构建到底做了什么：转译、压缩、指纹、代码分割</td></tr>
        <tr><td><strong>⑤ 开发工作流</strong></td><td>脚手架、多环境、Mock、Proxy、提交与分支约定</td></tr>
        <tr><td><strong>⑥ 自动化与部署</strong></td><td>CI/CD 流水线、静态资源上 CDN、缓存与发布</td></tr>
        <tr><td><strong>⑦ 实战：工程化模板</strong></td><td>从零搭出一份可直接用的工程模板（配置全可抄）</td></tr>
      </tbody>
    </table>

    <!-- ===== 与兄弟教程的关系 ===== -->
    <h2 class="section-title">🔗 与仓库里其它教程的关系</h2>
    <div class="section-content">
      <p>前端工程化是「横向的地基」，它下面垫着很多你已经学过的语言能力：
      <strong>TypeScript</strong>（类型系统）、<strong>Node.js</strong>（构建工具都是 Node 写的）、
      <strong>Promise / 事件循环</strong>（工具内部大量异步调度）。
      而 <strong>webpack</strong> 与 <strong>Vite</strong> 两个专门教程，是把本章「构建与产物」这一节纵向挖到底。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>工程化不是「上了某个工具」就完成，而是四个问题都要有答案——
      代码怎么<strong>组织</strong>（模块化）、怎么<strong>统一</strong>（规范化）、怎么<strong>产出</strong>（构建）、怎么<strong>上线</strong>（自动化）。
      本教程帮你把这套答案建立起来。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const noEngDemo = `// ===== 模拟“没有模块系统”的原始时代 =====
// 多个 <script> 按顺序引全局，所有东西都挂在 window 上。

// 假设这是 utils.js（引入在前）
var App = {}
var version = '1.0'
function format(n) { return n.toFixed(2) }

// 假设这是 another.js（引入在后，却悄悄改了同名全局！）
var version = '1.1'        // ⚠️ 覆盖了上面的 version

// 假设这是 biz.js —— 依赖 utils.js 的 format，靠“引入顺序”保证
function calc(price) {
  // 若哪天 someone 把 another.js 提到前面，这里就崩
  return App.currency + format(price)
}
App.currency = '¥'

log('version =', version)          // "1.1"，被后面覆盖
log('calc(9.9) =', calc(9.9))      // 依赖全局函数能正常运行

// ===== 真实的崩溃场景 =====
try {
  // another.js 里某行执行到一半抛错，后面脚本全部失效
  throw new Error('another.js 抛错了，biz.js 根本没执行')
} catch (e) {
  logError('页面白屏：' + e.message)
  log('   calc 从未被调用 → 全站功能丢失')
}

log('')
log('✅ 工程化的答案：')
log('   import/export 显式声明依赖，交给打包器解析')
log('   作用域隔离，不再互相覆盖全局变量')`
</script>
