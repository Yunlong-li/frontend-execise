<template>
  <div>
    <h1 class="page-title">关键渲染路径</h1>
    <p class="page-subtitle">从浏览器收到 HTML 到首次渲染 —— 优化"白屏时间"的关键</p>

    <!-- ===== 什么是 CRP ===== -->
    <h2 class="section-title">🛤️ 什么是关键渲染路径（CRP）？</h2>
    <div class="section-content">
      <p><strong>Critical Rendering Path（关键渲染路径）</strong>是指浏览器从收到 HTML/CSS/JS 到首次在屏幕上渲染出像素所经历的<strong>最小必要步骤序列</strong>。</p>
      <p>优化 CRP 就是优化<strong>首次渲染速度</strong>（FCP / LCP），让用户更快地看到页面内容。</p>
    </div>

    <div class="pipeline-flow" style="flex-direction: column; gap: 6px; align-items: stretch;">
      <div style="display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;">
        <div class="pipeline-step highlight">HTML</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">DOM</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">CSSOM</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">Render Tree</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step">Layout</div>
        <span class="pipeline-arrow">→</span>
        <div class="pipeline-step highlight">Paint</div>
      </div>
      <div style="text-align: center; font-size: 0.78rem; color: #6b7280;">
        关键渲染路径 = 首次渲染必须经过的步骤链
      </div>
    </div>

    <!-- ===== CSS 阻塞 ===== -->
    <h2 class="section-title">🛑 CSS 是"渲染阻塞资源"</h2>
    <div class="section-content">
      <p><strong>浏览器必须等所有 CSS 加载并解析完成后才能渲染页面。</strong>否则用户会先看到无样式的内容（FOUC），然后再突然"变样"，体验很差。</p>
      <p>因此，CSS 会<strong>阻塞渲染树的构建</strong>，但<strong>不会阻塞 DOM 的解析</strong>（两个过程可以并行）。</p>
    </div>

    <CodeRunner :initial-code="cssBlockDemo" />

    <div class="highlight-box">
      <strong>🎯 优化策略：</strong>
      <ul style="padding-left: 16px; margin-top: 8px;">
        <li><strong>关键 CSS 内联</strong>到 <code>&lt;head&gt;</code> 的 <code>&lt;style&gt;</code> 标签中</li>
        <li>非关键 CSS 用 <code>media="print"</code> 或 <code>rel="preload"</code> + <code>onload</code> 异步加载</li>
        <li>减小 CSS 体积（移除未使用的样式）</li>
      </ul>
    </div>

    <!-- ===== JS 阻塞 ===== -->
    <h2 class="section-title">⛔ JS 是"解析阻塞资源"</h2>
    <div class="section-content">
      <p>当浏览器遇到 <code>&lt;script&gt;</code> 标签时，<strong>会暂停 HTML 解析</strong>，先下载并执行 JS，然后才能继续解析。</p>
      <p>原因是 JS 可能会修改 DOM（<code>document.write</code> 等），浏览器无法安全地边解析边执行 JS。</p>
    </div>

    <CodeRunner :initial-code="jsBlockDemo" />

    <!-- ===== async vs defer ===== -->
    <h2 class="section-title">⚡ async vs defer — JS 加载的两种异步模式</h2>
    <div class="section-content">
      <p>给 <code>&lt;script&gt;</code> 加上 <code>async</code> 或 <code>defer</code> 属性，可以让 JS <strong>不阻塞 HTML 解析</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>属性</th><th>下载时机</th><th>执行时机</th><th>执行顺序</th><th>适用场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>无</td>
          <td>遇到标签立即下载</td>
          <td>下载完立即执行（阻塞解析）</td>
          <td>按出现顺序</td>
          <td>—</td>
        </tr>
        <tr>
          <td><strong>async</strong></td>
          <td>异步并行下载</td>
          <td><strong>下载完立即执行</strong>（可能乱序）</td>
          <td>❌ 不保证</td>
          <td>独立的第三方脚本（统计、广告）</td>
        </tr>
        <tr>
          <td><strong>defer</strong></td>
          <td>异步并行下载</td>
          <td><strong>HTML 解析完成后、DOMContentLoaded 之前</strong></td>
          <td>✅ 按出现顺序</td>
          <td>依赖 DOM 的应用脚本</td>
        </tr>
      </tbody>
    </table>

    <CodeRunner :initial-code="asyncDeferDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong><code>async</code> 和 <code>defer</code> 只对<strong>外部脚本</strong>（有 src 属性的）生效。内联脚本总是立即执行。
    </div>

    <!-- ===== preload / prefetch ===== -->
    <h2 class="section-title">🔮 preload vs prefetch</h2>
    <div class="section-content">
      <p><code>&lt;link&gt;</code> 标签的 <code>rel</code> 属性还能提前加载资源：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>属性</th><th>优先级</th><th>用途</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>preload</strong></td><td>高（当前页面需要）</td><td>提前加载当前页面<strong>马上要用</strong>的资源</td></tr>
        <tr><td><strong>prefetch</strong></td><td>低（未来页面需要）</td><td>提前加载<strong>下一个页面</strong>可能用到的资源</td></tr>
        <tr><td><strong>preconnect</strong></td><td>—</td><td>提前建立连接（DNS + TCP + TLS）</td></tr>
        <tr><td><strong>dns-prefetch</strong></td><td>—</td><td>只提前做 DNS 解析</td></tr>
      </tbody>
    </table>

    <CodeRunner :initial-code="preloadDemo" />

    <!-- ===== CRP 优化总结 ===== -->
    <h2 class="section-title">📋 CRP 优化清单</h2>

    <div class="card">
      <div class="card-title">🚀 加速首次渲染的 5 个手段</div>
      <table class="data-table">
        <thead>
          <tr><th>#</th><th>手段</th><th>效果</th></tr>
        </thead>
        <tbody>
          <tr><td>1</td><td><strong>内联关键 CSS</strong></td><td>减少 CSSOM 构建的等待时间</td></tr>
          <tr><td>2</td><td><strong>JS 加 defer</strong></td><td>不阻塞 HTML 解析</td></tr>
          <tr><td>3</td><td><strong>preload 关键资源</strong></td><td>让浏览器提前发现并下载</td></tr>
          <tr><td>4</td><td><strong>压缩 + CDN</strong></td><td>减少资源传输时间</td></tr>
          <tr><td>5</td><td><strong>减少关键资源数量</strong></td><td>精简首屏必需的 CSS/JS</td></tr>
        </tbody>
      </table>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>CSS 挡渲染，JS 挡解析；async 下载完就跑，defer 排队到最后。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const cssBlockDemo = `// CSS 阻塞渲染的示意
// 浏览器行为伪代码：

log('1. 开始解析 HTML')
log('2. 构建 DOM（不等待 CSS）')

// → 遇到 <link rel="stylesheet">
log('3. 发现外部 CSS，发起请求')

// DOM 解析继续进行...
log('4. 继续解析 HTML（和 CSS 下载并行）')

// → CSS 下载完成、解析为 CSSOM
log('5. CSSOM 构建完成 ⬅ 关键！')

// 现在才能进入下一步
log('6. 结合 DOM + CSSOM → Render Tree')
log('7. Layout → Paint → 显示！')

log('---')
log('💡 总结：CSS 不阻塞 DOM 解析')
log('但阻塞渲染（Render Tree 的构建）')
log('也阻塞 JS 执行（JS 可能要读样式）')`

const jsBlockDemo = `// JS 阻塞 HTML 解析的示意
log('浏览器解析 HTML 中...')

// <p>段落1</p> ← 已解析
log('[DOM: p#1 已构建]')

// <script src="app.js"> ← 遇到 script 标签！
log('[⛔ HTML 解析暂停!]')
log('[📥 下载 app.js...]')
log('[▶ 执行 app.js...]')
log('[✅ JS 执行完毕]')

// 现在才能继续解析
// <p>段落2</p>
log('[DOM: p#2 已构建]')

log('---')
log('💡 这就是为什么 script 标签')
log('放在 body 底部或使用 defer！')
log('否则后面的 DOM 都得等 JS 执行完')`

const asyncDeferDemo = `// async vs defer — 一张图胜过千言万语
const timeline = [
  { label: '普通 script', desc: '下载 + 执行期间 HTML 解析完全停止' },
  { label: 'async script', desc: '下载不阻塞，但执行时可能阻塞（谁先下载完谁先跑）' },
  { label: 'defer script', desc: '下载不阻塞，执行等到 HTML 解析完毕后，保证执行顺序' },
]

for (const t of timeline) {
  log(t.label + ': ' + t.desc)
}

log('---')
log('📌 实践经验：')
log('1. 业务代码用 defer（最常用）')
log('2. 第三方独立库用 async（统计、分析）')
log('3. 关键 JS 考虑直接内联')
log('4. type="module" 的脚本默认就是 defer 行为')

log('---')
log('📌 DOMContentLoaded 事件触发时机：')
log('- 普通/defer 脚本：等它们执行完')
log('- async 脚本：不等待！')`

const preloadDemo = `// 资源预加载策略示意
log('📌 preload（预加载）:')
log('  <link rel="preload" href="font.woff2" as="font">')
log('  告诉浏览器："这个资源马上要用，优先下载！"')
log('  适用于：字体、关键图片、关键 JS/CSS')

log('')
log('📌 prefetch（预获取）:')
log('  <link rel="prefetch" href="next-page.js">')
log('  告诉浏览器："下个页面可能用到，空闲时下载"')
log('  适用于：下一页资源、可能点击的链接')

log('')
log('📌 preconnect（预连接）:')
log('  <link rel="preconnect" href="https://api.example.com">')
log('  告诉浏览器："提前建好连接（DNS+TCP+TLS）"')
log('  适用于：CDN、API 服务器、第三方域名')

log('')
log('📌 dns-prefetch（DNS预解析）:')
log('  <link rel="dns-prefetch" href="//cdn.example.com">')
log('  告诉浏览器："先把这个域名的 DNS 查好"')
log('  比 preconnect 更轻量')

log('---')
log('💡 优先级：preload > preconnect > prefetch')
log('preload 如果不用，浏览器会在 3s 后警告')`
</script>
