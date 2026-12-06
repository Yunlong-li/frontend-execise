<template>
  <div>
    <h1 class="page-title">① 单体架构起步</h1>
    <p class="page-subtitle">阶段 0：一台服务器、一个应用、一个数据库 —— 几乎所有系统都从这里出发</p>

    <h2 class="section-title">🏗️ 阶段 0：一台服务器跑天下</h2>
    <div class="section-content">
      <p>最经典的起步架构只有四层，很多公司的线上系统到今天仍然是这个样子：
      浏览器把请求发给 <strong>Nginx</strong>，Nginx 既负责托管前端静态文件，也把 <code>/api</code>
      反向代理给后面的<strong>应用服务</strong>，应用服务再访问<strong>数据库</strong>。</p>
      <p>它不是「简陋」，而是<strong>在业务还没提出更高要求时，成本最低、故障面最小的选择</strong>。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 170"
        role="img"
        aria-label="单体架构拓扑：浏览器经 Nginx 分发静态资源与 API，API 由应用服务处理并访问数据库"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="20" y="48" width="180" height="72" rx="12" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1.5" />
        <text x="110" y="80" text-anchor="middle" dominant-baseline="central" fill="#3730a3" font-size="16" font-weight="700">浏览器</text>
        <text x="110" y="102" text-anchor="middle" dominant-baseline="central" fill="#6b7280" font-size="12">PC / 手机 / 小程序</text>

        <line x1="205" y1="84" x2="255" y2="84" stroke="#9ca3af" stroke-width="2" />
        <polygon points="255,84 247,80 247,88" fill="#9ca3af" />

        <rect x="260" y="48" width="180" height="72" rx="12" fill="#ecfeff" stroke="#a5f3fc" stroke-width="1.5" />
        <text x="350" y="80" text-anchor="middle" dominant-baseline="central" fill="#155e75" font-size="16" font-weight="700">Nginx</text>
        <text x="350" y="102" text-anchor="middle" dominant-baseline="central" fill="#6b7280" font-size="12">静态资源 + 反向代理</text>

        <line x1="445" y1="84" x2="495" y2="84" stroke="#9ca3af" stroke-width="2" />
        <polygon points="495,84 487,80 487,88" fill="#9ca3af" />

        <rect x="500" y="48" width="180" height="72" rx="12" fill="#f5f3ff" stroke="#ddd6fe" stroke-width="1.5" />
        <text x="590" y="80" text-anchor="middle" dominant-baseline="central" fill="#5b21b6" font-size="16" font-weight="700">应用服务</text>
        <text x="590" y="102" text-anchor="middle" dominant-baseline="central" fill="#6b7280" font-size="12">订单/商品/会员/支付</text>

        <line x1="685" y1="84" x2="735" y2="84" stroke="#9ca3af" stroke-width="2" />
        <polygon points="735,84 727,80 727,88" fill="#9ca3af" />

        <rect x="740" y="48" width="180" height="72" rx="12" fill="#f0fdf4" stroke="#bbf7d0" stroke-width="1.5" />
        <text x="830" y="80" text-anchor="middle" dominant-baseline="central" fill="#166534" font-size="16" font-weight="700">数据库</text>
        <text x="830" y="102" text-anchor="middle" dominant-baseline="central" fill="#6b7280" font-size="12">一个 MySQL 实例</text>
      </svg>
    </div>

    <pre class="code-block">{{ nginxConf }}</pre>

    <div class="highlight-box">
      <strong>💡 注意：</strong>这台 Nginx 已经悄悄完成了<strong>第一次「分离」</strong> ——
      前端静态资源和后端 API 不再混在一个进程里，前端可以独立发版。很多团队把这叫「前后端分离」，
      但它分离的只是<strong>交付物</strong>，后端仍然是一个单体应用。
    </div>

    <h2 class="section-title">🧱 单体内部的两种组织方式</h2>
    <div class="section-content">
      <p>单体不等于「一坨代码」。在同一个部署单元内部，也可以有清晰的边界：</p>
      <p><strong>分层架构</strong>：Controller → Service → Repository，负责「请求处理、业务逻辑、数据访问」的纵向分工。
      好处是职责清晰、好上手；问题是每加一个功能都会纵向穿透所有层。</p>
      <p><strong>模块化单体</strong>：在同一个进程里，按业务领域划分 <code>order</code>、<code>product</code>、
      <code>member</code> 等模块，模块之间只通过明确的接口调用，不直接读对方的表。
      它保留了单体「事务简单、部署简单」的优点，又提前画好了未来拆分的边界。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>组织方式</th><th>边界在哪</th><th>适用</th><th>局限</th></tr>
      </thead>
      <tbody>
        <tr><td>分层架构</td><td>技术职责（Controller/Service/DAO）</td><td>业务相对简单、团队小</td><td>业务边界不显式，容易跨模块直接查表</td></tr>
        <tr><td>模块化单体</td><td>业务领域（订单/商品/会员）</td><td>业务在长大、但还没到拆服务的规模</td><td>部署仍然是一体，扩容仍只能整体扩</td></tr>
        <tr><td>单体拆服务</td><td>进程与网络边界</td><td>发布、扩容、故障隔离已成为瓶颈</td><td>引入分布式系统的全部复杂度</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 很多团队跳过第二步：</strong>代码里没有边界，就直接上微服务，
      结果只是把一坨耦合代码拆成十几个互相调用的远程「一坨」—— 这就是
      <strong>分布式单体</strong>。模块化单体是成本最低的「拆分预演」。
    </div>

    <h2 class="section-title">✅ 单体真正的优点：别急着否定它</h2>
    <div class="section-content">
      <p>面试里如果你只会说单体的缺点，反而会暴露你没有真正做过取舍。单体至少有四张王牌：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">事务简单</div>
        <p>一个本地数据库事务就能保证订单、库存、支付记录同时成功或失败，不需要 Saga、TCC、消息补偿。</p>
      </div>
      <div class="card">
        <div class="card-title">部署简单</div>
        <p>构建一个包、重启一个进程，回滚就是回到上一个包。没有十几个服务的版本矩阵。</p>
      </div>
      <div class="card">
        <div class="card-title">调试简单</div>
        <p>一次请求就在一个进程里，日志、断点、调用栈都是连续的，排查链路问题不需要 traceId 串场。</p>
      </div>
      <div class="card">
        <div class="card-title">起步快</div>
        <p>小团队几天就能上线第一个版本，把工程精力花在业务验证上，而不是基础设施上。</p>
      </div>
    </div>

    <h2 class="section-title">💥 会在哪里先撞墙</h2>
    <div class="section-content">
      <p>单体不会「突然不行」，它会在几个具体的地方逐渐卡住：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>撞墙点</th><th>典型症状</th><th>本质</th></tr>
      </thead>
      <tbody>
        <tr><td>发布耦合</td><td>三个团队的功能要凑在同一次发版，谁出 bug 全站回滚</td><td>一个部署单元 = 一个发布节奏</td></tr>
        <tr><td>整体扩容</td><td>只有下单接口忙，却要给整个应用加机器</td><td>进程级伸缩，无法按模块伸缩</td></tr>
        <tr><td>故障爆炸半径</td><td>一个报表导出把内存打满，整站 502</td><td>所有模块共享同一个进程与资源池</td></tr>
        <tr><td>技术栈锁定</td><td>想给搜索模块换一门语言，只能重写整个应用</td><td>所有代码必须能打进同一个运行时</td></tr>
        <tr><td>认知负担</td><td>新同学要理解几十万行代码才能改一个小功能</td><td>边界靠人记，而不是靠结构强制</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 注意顺序：</strong>扩容和性能问题，<strong>不一定要靠拆架构解决</strong>。
      加缓存、建索引、读写分离、把报表任务异步化，往往先用十分之一的成本就能再撑一个量级。
      拆架构应该留给「发布、团队、故障隔离」这类<strong>结构性问题</strong>。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：流量增长时，瓶颈会转移</h2>
    <div class="section-content">
      <p>下面模拟一家电商的四个阶段。应用单实例按 250 QPS 估算，数据库按 800 QPS 封顶。
      观察两件事：<strong>加应用实例什么时候有用、什么时候没用</strong>，以及
      <strong>瓶颈从应用转移到数据库之后，下一个动作应该是什么</strong>。</p>
    </div>

    <CodeRunner :initial-code="capacityModel" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>第 1→3 阶段，加应用实例确实把瓶颈从应用推到了数据库；
      第 4 阶段继续加实例却毫无收益，因为<strong>吞吐上限由最窄的那一环决定</strong>。
      这时再拆应用服务也没用，正确动作是缓存、读写分离、分库分表 —— 这就是第六章的主题。
    </div>

    <h2 class="section-title">💬 面试视角：单体是不是过时了？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先给结论（不是过时，而是分场景），再讲单体的优势和它会在哪里卡住，
      最后落到「判断依据是规模、团队和瓶颈，而不是流行度」。</p>
      <p><strong>场景示例：</strong>「我们公司就是单体：Nginx + 一个应用 + 一个库。它撑住了当前业务，
      事务和排障都很省心。但它有两个明确风险：一是所有模块共享一个发布节奏，
      二是故障不隔离。所以我的建议不是立刻拆微服务，而是先做模块化，
      把订单、库存这些高频变更的边界划清；等某个模块需要独立扩容或独立发布时，再按绞杀者模式单独拆出去。」</p>
      <p><strong>避雷：</strong>不要为了显得懂架构而贬低单体；也不要说「单体就是落后」。
      面试官追问「那你们为什么不拆」时，答不上具体信号，才是最减分的。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>单体的价值是「低复杂度、快起步」；它的局限是「发布、扩容、故障隔离」。
      演进的第一步往往不是拆服务，而是<strong>在单体内部建立模块边界</strong>。
      下一章看：当这些边界也挡不住组织与故障的压力时，应用拆分和 SOA 是怎么出现的。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const nginxConf = `server {
    listen 80;
    server_name shop.example.com;

    # 静态资源：前端打包产物，history 路由回退到 index.html
    location / {
        root /var/www/shop/dist;
        try_files $uri $uri/ /index.html;
    }

    # 动态接口：反向代理到唯一的一个应用服务
    location /api/ {
        proxy_pass http://127.0.0.1:8080/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}`

const capacityModel = `// 中文字符占两个显示宽度，手动补齐
function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}
function fmt(n) {
  const s = String(Math.round(n))
  let out = ''
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) out += ','
    out += s[i]
  }
  return out
}

const APP_CAP = 250      // 单个应用实例约 250 QPS
const DB_CAP = 800       // 数据库约 800 QPS 封顶
const BASE_MS = 20       // 低负载时的基础响应时间

const stages = [
  { name: '刚上线', traffic: 50, instances: 1 },
  { name: '推广期', traffic: 200, instances: 1 },
  { name: '加机器', traffic: 600, instances: 4 },
  { name: '继续加机器', traffic: 1500, instances: 8 },
]

log(pad('阶段', 14) + pad('流量', 10) + pad('实例', 8) + pad('应用容量', 12) +
    pad('实际吞吐', 12) + pad('利用率', 10) + pad('P95', 12) + '瓶颈')
log('--------------------------------------------------------------------------------------')

for (const st of stages) {
  const appCap = st.instances * APP_CAP
  const limit = Math.min(appCap, DB_CAP)
  const throughput = Math.min(st.traffic, limit)
  const utilization = st.traffic / limit

  let p95
  if (utilization >= 0.98) {
    p95 = '超时'
  } else {
    p95 = Math.round(BASE_MS / (1 - utilization)) + 'ms'
  }

  const bottleneck = appCap <= DB_CAP ? '应用' : '数据库'
  log(pad(st.name, 14) + pad(fmt(st.traffic), 10) + pad(st.instances, 8) +
      pad(fmt(appCap), 12) + pad(fmt(throughput), 12) +
      pad((utilization * 100).toFixed(0) + '%', 10) + pad(p95, 12) + bottleneck)
}

log('')
log('👉 第 3 阶段把应用加到 4 台，吞吐从 250 提到 600，瓶颈开始落到数据库。')
log('👉 第 4 阶段加到 8 台，应用容量 2000，但数据库只有 800 —— 多出来的实例在空转。')
log('👉 结论：吞吐由最短的那块木板决定。瓶颈转到数据库后，')
log('   继续加应用实例没有意义，下一步应该是缓存、读写分离、分库分表。')
`
</script>
