<template>
  <div>
    <h1 class="page-title">⑧ 前端架构演进</h1>
    <p class="page-subtitle">从服务端渲染到 SPA，再到微前端 —— 前端拆分的驱动力同样是团队与发布节奏</p>

    <h2 class="section-title">🧱 第一阶段：SSR 与前后端分离</h2>
    <div class="section-content">
      <p>早期前端页面由服务端模板渲染（JSP、PHP、Thymeleaf）：后端查数据、拼 HTML、返回浏览器。
      前端工程师改样式也要动后端工程，联调成本高，页面交互也受限于整页刷新。</p>
      <p><strong>前后端分离</strong>把交付物拆成两部分：前端产出静态资源，通过 Nginx/CDN 分发；
      后端只提供 API。前端用 AJAX 取数据、用前端路由切换页面，形成 <strong>SPA</strong>。
      代价是首屏白屏、SEO 变差 —— 于是又出现了 SSR/SSG（Next/Nuxt）来把首屏渲染拉回服务端。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>渲染位置</th><th>优点</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td>服务端模板</td><td>服务端拼 HTML</td><td>首屏快、SEO 好、实现直接</td><td>前后端耦合，交互体验受限</td></tr>
        <tr><td>SPA / 前后端分离</td><td>浏览器渲染</td><td>交互流畅、前后端独立开发</td><td>首屏白屏、SEO 弱、包体积大</td></tr>
        <tr><td>SSR / SSG</td><td>服务端首屏 + 客户端接管</td><td>兼顾首屏/SEO 与交互</td><td>服务端渲染成本、 hydration 复杂度</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🏛️ 第二阶段：单体前端会遇到什么</h2>
    <div class="section-content">
      <p>前后端分离之后，前端自己也会长成一个「单体」：一个仓库、一个构建、一次发布。
      当多个业务团队共同维护时，问题和后端单体一模一样：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">发布耦合</div>
        <p>订单团队改一个按钮，也要等商品团队一起构建、一起上线。</p>
      </div>
      <div class="card">
        <div class="card-title">技术栈绑定</div>
        <p>老模块用 Vue 2，新模块想用 React，共用一套构建几乎不可能。</p>
      </div>
      <div class="card">
        <div class="card-title">故障扩散</div>
        <p>一个模块的全局样式或依赖升级，可能让全站页面挂掉。</p>
      </div>
      <div class="card">
        <div class="card-title">认知负担</div>
        <p>仓库越来越大，构建越来越慢，新人很难快速定位自己负责的部分。</p>
      </div>
    </div>

    <h2 class="section-title">🧩 第三阶段：微前端：按业务拆分前端</h2>
    <div class="section-content">
      <p><strong>微前端</strong>把一个大前端拆成若干可以<strong>独立开发、独立构建、独立部署</strong>的子应用，
      再由一个主应用负责路由分发、布局和基础能力。它解决的不是「代码太大」，
      而是<strong>多团队协作与独立交付</strong> —— 和后端拆微服务的动因是对应的。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>集成方式</th><th>思路</th><th>优点</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td>iframe</td><td>每个子应用一个 iframe</td><td>隔离最彻底，接入简单</td><td>路由/弹窗/通信体验差，性能开销大</td></tr>
        <tr><td>single-spa</td><td>主应用按路由挂载子应用生命周期</td><td>技术栈无关，路由统一</td><td>需要自己处理沙箱、样式、通信</td></tr>
        <tr><td>Module Federation</td><td>运行时加载远程模块，共享依赖</td><td>构建期/运行期解耦，依赖可共享</td><td>版本协调复杂，共享依赖易踩坑</td></tr>
        <tr><td>qiankun</td><td>基于 single-spa + JS/CSS 沙箱</td><td>开箱即用，国内生态成熟</td><td>仍受子应用规范约束</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 深挖请跳转：</strong>Module Federation 的 <code>exposes/remotes/shared</code>、
      JS 沙箱的三种实现、子应用通信与样式隔离，在 <code>microfrontend-tutorial</code> 里有完整机制讲解。
      本章只讲<strong>为什么拆、什么时候不该拆</strong>。
    </div>

    <h2 class="section-title">🧭 BFF：微前端旁边的聚合层</h2>
    <div class="section-content">
      <p>前端拆成多个子应用后，每个子应用可能需要不同的数据组合。BFF 可以按端或按子应用提供
      定制接口，把多个后端服务的结果聚合成一个响应，减少前端的并发请求和字段裁剪逻辑。
      它和网关的分工是：<strong>网关管流量，BFF 管界面数据</strong>。</p>
    </div>

    <h2 class="section-title">⚠️ 微前端的代价：不是所有前端都该拆</h2>
    <div class="section-content">
      <p>微前端把「构建期耦合」换成了「运行时集成」，代价非常真实：</p>
      <p><strong>沙箱</strong>：子应用的全局变量、定时器、事件监听要能隔离和清理；
      <strong>样式</strong>：全局 CSS 会互相污染，需要命名规范、CSS Modules 或 Shadow DOM；
      <strong>通信</strong>：主应用和子应用、子应用之间要约定消息协议，避免形成隐式耦合；
      <strong>依赖</strong>：多个框架/版本共存会让包体积和加载性能变差；
      <strong>调试</strong>：问题可能出在主应用、子应用或集成层，排查链路更长。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 判断标准：</strong>如果只是「代码多、构建慢」，优先用 monorepo、按路由懒加载、
      组件库和构建缓存解决；如果团队规模还小、发布节奏一致，单体前端反而更省心。
      微前端的收益来自<strong>多团队独立交付</strong>，没有这个前提，收益很难覆盖成本。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：主应用如何分发路由、独立发布与故障隔离</h2>
    <div class="section-content">
      <p>主应用维护一张「路由前缀 → 子应用」的表。观察三件事：订单子应用独立升级不影响商品；
      发布过程中旧版本继续服务；会员子应用崩溃时只有它降级，其他子应用照常工作。</p>
    </div>

    <CodeRunner :initial-code="microFrontendDispatch" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>微前端的核心能力是<strong>路由分发 + 独立部署 + 故障隔离</strong>。
      订单升级到 1.3 时商品完全不受影响；会员崩溃只影响会员路由，并且主应用可以展示兜底页。
      如果没有这些能力，拆分只会带来更多集成问题。
    </div>

    <h2 class="section-title">💬 面试视角：什么时候需要微前端？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先讲动因（多团队、多技术栈、独立发布、渐进迁移），
      再讲实现方式（iframe/single-spa/Module Federation/qiankun），最后讲代价与「什么时候不该拆」。</p>
      <p><strong>场景示例：</strong>「我会先确认是不是多团队独立交付的问题。如果是，微前端能让各团队独立构建发布，
      主应用只负责路由、布局和共享能力；技术栈不同也能共存。
      但如果只是代码量大、构建慢，我会先用 monorepo 和路由级代码分割，不会为了拆而拆。
      因为微前端要处理沙箱、样式隔离、通信和依赖重复，成本和维护复杂度都不低。」</p>
      <p><strong>避雷：</strong>不要把微前端说成「性能优化」—— 它通常会让加载更重；
      也不要只会说 qiankun/Module Federation 的名字，要能说清沙箱和通信怎么解决。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>前端演进的主线是「交付物分离 → 团队独立交付」：
      SSR → SPA 解决前后端耦合，微前端解决多团队耦合。
      最后一章讲方法论：真要演进时，怎么<strong>安全地</strong>迁移，以及哪些反模式千万别踩。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const microFrontendDispatch = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 主应用维护的子应用注册表
const registry = [
  { prefix: '/order', name: '订单', version: '1.2', status: 'up' },
  { prefix: '/product', name: '商品', version: '2.0', status: 'up' },
  { prefix: '/member', name: '会员', version: '1.0', status: 'up' },
]

function findApp(path) {
  for (const app of registry) {
    if (path.indexOf(app.prefix) === 0) return app
  }
  return null
}

const steps = [
  { type: 'nav', path: '/product/list' },
  { type: 'nav', path: '/order/list' },
  { type: 'deploy-start', target: '/order', version: '1.3' },
  { type: 'nav', path: '/order/detail' },
  { type: 'deploy-finish', target: '/order', version: '1.3' },
  { type: 'nav', path: '/order/detail' },
  { type: 'crash', target: '/member' },
  { type: 'nav', path: '/member/profile' },
  { type: 'nav', path: '/product/list' },
  { type: 'nav', path: '/order/detail' },
]

log(pad('步骤', 6) + pad('路径 / 操作', 24) + pad('命中子应用', 14) + pad('版本', 8) + pad('状态', 10) + '结果')
log('----------------------------------------------------------------------------------------')

let stepNo = 0
for (const step of steps) {
  stepNo++
  if (step.type === 'nav') {
    const app = findApp(step.path)
    if (!app) {
      log(pad('#' + stepNo, 6) + pad(step.path, 24) + pad('-', 14) + pad('-', 8) + pad('-', 10) + '404 无匹配子应用')
    } else {
      let result
      let shownVersion = app.version
      if (app.status === 'down') {
        result = '子应用不可用 → 主应用展示降级页'
      } else if (app.status === 'deploying') {
        result = '发布中，继续服务旧版本'
      } else {
        result = '正常加载'
      }
      log(pad('#' + stepNo, 6) + pad(step.path, 24) + pad(app.name, 14) +
          pad(shownVersion, 8) + pad(app.status, 10) + result)
    }
  } else {
    const app = findApp(step.target)
    if (step.type === 'deploy-start') {
      app.status = 'deploying'
      log(pad('#' + stepNo, 6) + pad('部署 ' + app.name + ' ' + step.version, 24) +
          pad(app.name, 14) + pad(app.version, 8) + pad('deploying', 10) + '新版本构建中，旧版继续服务')
    } else if (step.type === 'deploy-finish') {
      app.version = step.version
      app.status = 'up'
      log(pad('#' + stepNo, 6) + pad('完成 ' + app.name + ' ' + step.version, 24) +
          pad(app.name, 14) + pad(app.version, 8) + pad('up', 10) + '仅该子应用上线，其他不受影响')
    } else if (step.type === 'crash') {
      app.status = 'down'
      log(pad('#' + stepNo, 6) + pad('故障 ' + app.name, 24) +
          pad(app.name, 14) + pad(app.version, 8) + pad('down', 10) + '仅该子应用不可用')
    }
  }
}

log('')
log('👉 订单子应用独立升级到 1.3，商品和会员完全不受影响 —— 这就是独立发布。')
log('👉 发布过程中旧版本继续服务，直到新版本准备完成才切换 —— 避免发布空窗。')
log('👉 会员崩溃后，只有会员路由展示降级页；商品、订单照常工作 —— 故障被隔离。')
log('👉 前提是主应用要有：路由分发、版本管理、降级兜底。缺一个，微前端就会变成维护灾难。')
`
</script>
