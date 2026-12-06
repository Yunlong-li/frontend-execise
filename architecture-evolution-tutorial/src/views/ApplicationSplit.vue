<template>
  <div>
    <h1 class="page-title">② 应用拆分与 SOA</h1>
    <p class="page-subtitle">当发布互相阻塞、故障互相牵连时，按业务把应用切开 —— 以及为此付出的分布式代价</p>

    <h2 class="section-title">🤔 拆分的真实动因：不是技术炫技</h2>
    <div class="section-content">
      <p>上一章我们看到：单体的性能瓶颈可以先靠缓存、索引、加机器解决。
      真正逼着团队拆应用的，往往不是 CPU，而是<strong>人和协作</strong>。</p>
      <p>想象订单、商品、会员三个小组共用一个单体：每周一起发版，只要有一个组的改动有 bug，
      整个发布列车就晚点；一个组的报表任务把进程内存打满，另外两个组的接口一起 502。
      这时的痛点已经不是「代码写不下」，而是<strong>发布节奏被绑死、故障半径无法控制</strong>。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">发布耦合</div>
        <p>一个部署单元只能有一个发布节奏。团队越多，凑版本、等联调、互相回滚的成本越高。</p>
      </div>
      <div class="card">
        <div class="card-title">故障扩散</div>
        <p>所有模块共享进程与资源池，非核心功能的内存泄漏也能拖垮核心交易链路。</p>
      </div>
      <div class="card">
        <div class="card-title">伸缩不匹配</div>
        <p>只有下单高峰，却要给整个应用扩容；低峰时又浪费资源。</p>
      </div>
      <div class="card">
        <div class="card-title">技术栈绑定</div>
        <p>搜索想用别的语言/引擎，只能被同一个构建与运行时绑住。</p>
      </div>
    </div>

    <h2 class="section-title">✂️ 垂直拆分 vs 水平拆分</h2>
    <div class="section-content">
      <p>「拆分」在架构里有两种完全不同的含义，面试时别混用：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>垂直拆分（按业务）</th><th>水平拆分（按流量/数据）</th></tr>
      </thead>
      <tbody>
        <tr><td>切分依据</td><td>订单、商品、会员、支付等业务能力</td><td>同一服务复制多份，或同一张表按行拆开</td></tr>
        <tr><td>解决的问题</td><td>发布耦合、故障隔离、团队自治</td><td>单机容量、单表数据量</td></tr>
        <tr><td>典型产物</td><td>订单服务、商品服务、会员服务</td><td>服务多实例 + 负载均衡；分库分表</td></tr>
        <tr><td>主要代价</td><td>跨服务调用、分布式事务、联调运维</td><td>路由、跨片查询、扩容迁移</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 记忆：</strong>垂直拆是<strong>按业务切蛋糕</strong>，水平拆是<strong>把同一块蛋糕复制或切丝</strong>。
      微服务主要讲垂直拆分；分库分表属于水平拆分。两者可以同时使用。
    </div>

    <h2 class="section-title">🧩 SOA 与 ESB：上一代服务化</h2>
    <div class="section-content">
      <p>在「微服务」这个词流行之前，企业级系统走的是 <strong>SOA（面向服务架构）</strong>：
      把系统拆成若干粗粒度服务，通过 <strong>ESB（企业服务总线）</strong> 统一做路由、协议转换、消息转换和监控。</p>
      <p>它的思路和今天的微服务一脉相承 —— 都是「按业务拆分 + 服务复用」。
      但 SOA 的治理是<strong>中心化</strong>的：所有服务调用都经过 ESB，ESB 容易变成性能瓶颈和单点；
      SOAP/XML 协议重、契约复杂；服务粒度偏粗，组织自治不足。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>SOA / ESB</th><th>微服务</th></tr>
      </thead>
      <tbody>
        <tr><td>通信</td><td>SOAP / XML，重量级</td><td>REST / gRPC / 消息，轻量</td></tr>
        <tr><td>治理位置</td><td>中心化 ESB</td><td>去中心化 + 注册中心/网关等基础设施</td></tr>
        <tr><td>数据</td><td>倾向共享或集中</td><td>每个服务私有数据</td></tr>
        <tr><td>拆分粒度</td><td>粗粒度、企业级复用</td><td>细粒度、按限界上下文与团队</td></tr>
        <tr><td>组织假设</td><td>集中式 IT 治理</td><td>小团队自治、独立交付</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 不要背成「SOA 落后、微服务先进」：</strong>SOA 的很多思想（服务契约、复用、总线治理）
      在今天仍然有效。面试官更想听到的是：<strong>为什么中心化 ESB 会成为瓶颈，以及微服务用什么替代了它</strong>。
    </div>

    <h2 class="section-title">👥 康威定律：架构跟着组织走</h2>
    <div class="section-content">
      <p>Melvin Conway 在 1968 年提出：<strong>系统的结构，会不可避免地映射出设计它的组织的沟通结构。</strong>
      四个团队做一个编译器，最后就会得到一个四阶段的编译器。</p>
      <p>这条定律有两面：顺着它，让团队边界与服务边界对齐，协作最顺；
      逆着它，组织不调整却硬拆服务，结果往往是服务边界天天打架。</p>
      <p>所以拆分前先问一句：<strong>这个服务的负责人是谁？他能不能独立做技术决策、独立发布、独立 on-call？</strong>
      如果答案是否定的，先拆组织，或者先别拆服务。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 逆康威操作：</strong>如果你希望系统变成「三个独立服务」，那就先让团队按这三条业务线重组，
      再让每个团队负责自己的服务。组织先动，架构才落得下去。
    </div>

    <h2 class="section-title">⚠️ 拆开后的新代价：天下没有免费的拆分</h2>
    <div class="section-content">
      <p>拆应用解决的是「协作与隔离」，但它会把原本进程内的调用变成网络调用，于是冒出一整类新问题：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>新问题</th><th>说明</th><th>后续章节</th></tr>
      </thead>
      <tbody>
        <tr><td>网络不可靠</td><td>超时、重试、乱序、部分失败，进程内调用不会遇到</td><td>⑤ 服务治理</td></tr>
        <tr><td>分布式事务</td><td>订单扣库存、扣款跨服务，本地事务失效</td><td>⑤ 服务治理</td></tr>
        <tr><td>服务发现</td><td>服务实例动态增减，调用方怎么找到健康实例</td><td>④ 基础设施</td></tr>
        <tr><td>排查变难</td><td>一次请求跨多个进程，日志对不上</td><td>⑤ 链路追踪</td></tr>
        <tr><td>部署变多</td><td>从发布一个包变成发布 N 个服务</td><td>⑦ 部署与云原生</td></tr>
        <tr><td>联调变重</td><td>接口契约、版本兼容、环境依赖</td><td>⑨ 拆分策略</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🚀 亲手跑一遍：发布耦合到底有多贵</h2>
    <div class="section-content">
      <p>假设三个团队每周都有改动，每个团队偶尔会引入一个只有在集成后才暴露的 bug。
      对比两种发布模式：<strong>单体联合发布</strong>（任一团队有 bug，整列火车晚点）
      和<strong>拆分后独立发布</strong>（谁的问题谁自己承担）。</p>
    </div>

    <CodeRunner :initial-code="releaseCoupling" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>每个团队其实只有 2 周会出问题，但单体联合发布让<strong>所有人都陪着等</strong>：
      12 周里有 6 周发不出去，累计 18 个「团队·周」被浪费；拆分后只有 6 个。
      这就是「发布耦合」的量化代价 —— 也是很多团队拆服务最真实的理由。
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 但别只看收益：</strong>拆分后虽然各自发布，却新增了接口契约、联调环境、跨服务监控等成本。
      如果团队规模还小、每周改动不多，单体的「一起发」反而更省心。
      <strong>拆分的收益必须大于分布式的新增成本。</strong>
    </div>

    <h2 class="section-title">💬 面试视角：什么时候该把一个应用拆开？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先讲信号（发布耦合、故障扩散、伸缩不匹配、团队规模），
      再讲拆分的代价（分布式调用、事务、运维），最后给一个「先模块化、后按需拆」的渐进路径。</p>
      <p><strong>场景示例：</strong>「我们系统现在还是单体。判断要不要拆，我会先看三个指标：
      发布是否经常因为别的团队而延迟、故障是否经常跨模块扩散、是否存在明显的热点模块需要独立扩容。
      如果只是性能问题，我会先做缓存和读写分离；如果确实是三个团队互相拖发布，
      我会先把模块边界划清，再把改动最频繁、最需要独立伸缩的模块按业务拆出去。」</p>
      <p><strong>避雷：</strong>不要一上来就答「微服务解决一切」；也不要把「垂直拆分」和「分库分表」混为一谈。
      面试官问「拆完有什么代价」时，答不出分布式事务和运维复杂度，会显得只有理论没有落地感。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>应用拆分的第一驱动力通常是<strong>组织协作</strong>，不是性能。
      垂直拆分按业务切，水平拆分按流量/数据切；SOA 用中心化 ESB 治理，微服务把它拆成了分布式基础设施。
      下一章进入微服务：<strong>到底按什么边界拆？</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const releaseCoupling = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const WEEKS = 12
// 每个团队各自会出问题的周次（确定性数据，便于对比）
const teams = [
  { name: '交易', defects: [3, 9] },
  { name: '商品', defects: [5, 11] },
  { name: '会员', defects: [7, 12] },
]

function hasDefect(team, week) {
  return team.defects.indexOf(week) >= 0
}

log(pad('周', 6) + pad('交易', 8) + pad('商品', 8) + pad('会员', 8) +
    pad('单体联合发布', 16) + '拆分后独立发布')
log('------------------------------------------------------------')

let monolithBlocked = 0
let monolithLost = 0
let independentLost = 0

for (let week = 1; week <= WEEKS; week++) {
  let anyBad = false
  let row = pad('W' + week, 6)
  for (const team of teams) {
    const bad = hasDefect(team, week)
    row += pad(bad ? '✗ 有bug' : '✓ 正常', 8)
    if (bad) {
      anyBad = true
      independentLost += 1
    }
  }
  if (anyBad) {
    monolithBlocked += 1
    monolithLost += teams.length
    row += pad('阻塞（全员等待）', 16)
  } else {
    row += pad('正常', 16)
  }
  row += anyBad ? '仅出事团队等待' : '全部正常'
  log(row)
}

log('')
log('👉 单体：12 周里有 ' + monolithBlocked + ' 周发不出去，')
log('   3 个团队累计白等 ' + monolithLost + ' 个「团队·周」。')
log('👉 拆分：每个团队只在自己的 2 周受影响，合计 ' + independentLost + ' 个「团队·周」。')
log('')
log('👉 但这只是收益侧。拆分还会新增：接口契约、联调环境、跨服务监控、')
log('   分布式事务、多个部署流水线 —— 这些成本必须一起算进去。')
log('👉 团队还小、改动不频繁时，单体的「一起发」往往反而更划算。')
`
</script>
