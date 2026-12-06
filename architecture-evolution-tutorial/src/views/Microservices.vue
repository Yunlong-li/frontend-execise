<template>
  <div>
    <h1 class="page-title">③ 微服务与 DDD</h1>
    <p class="page-subtitle">「微」的不是代码量，而是边界 —— 按限界上下文拆，而不是按数据库表拆</p>

    <h2 class="section-title">🧭 微服务到底「微」在哪</h2>
    <div class="section-content">
      <p>很多人的第一反应是「把单体拆小」。但「小」不是目标，微服务真正要求的是
      <strong>一个服务能独立开发、独立部署、独立伸缩、独立负责自己的数据</strong>。</p>
      <p>判断一个拆分是否成立，可以用四个问题检验：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">能独立部署吗？</div>
        <p>改这个服务不需要同时发布别的服务。做不到，就还是「分布式单体」。</p>
      </div>
      <div class="card">
        <div class="card-title">数据是私有的吗？</div>
        <p>别的服务不能直接读写它的表，只能通过 API 或事件。共享库是边界失守的信号。</p>
      </div>
      <div class="card">
        <div class="card-title">边界是业务语言吗？</div>
        <p>服务名应该来自业务（订单、库存），而不是技术（DAO 服务、工具服务）。</p>
      </div>
      <div class="card">
        <div class="card-title">有一个团队负责吗？</div>
        <p>没有明确 owner 的服务，最终会变成没人敢动的「公共垃圾场」。</p>
      </div>
    </div>

    <h2 class="section-title">🗺️ DDD：先分领域，再分服务</h2>
    <div class="section-content">
      <p><strong>领域驱动设计（DDD）</strong>给拆分提供了一套语言。你不需要背完整体系，先掌握四个概念：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>含义</th><th>在拆分里的作用</th></tr>
      </thead>
      <tbody>
        <tr><td>限界上下文</td><td>一个业务模型中，某个词有唯一含义的边界</td><td>微服务边界最常用的划分单位</td></tr>
        <tr><td>通用语言</td><td>团队和代码里对同一业务概念的统一叫法</td><td>边界内模型一致，边界间允许同名不同义</td></tr>
        <tr><td>聚合 / 聚合根</td><td>一组必须保持一致的数据，通过根实体访问</td><td>决定一个事务的最小范围</td></tr>
        <tr><td>领域事件</td><td>「订单已创建」这类业务事实</td><td>服务之间异步协作、解耦的主要手段</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一个经典例子：</strong>「商品」在<strong>商品上下文</strong>里是「标题、图片、类目、价格」；
      在<strong>库存上下文</strong>里是「SKU、可用数量、锁定数量」；在<strong>搜索上下文</strong>里是「分词、倒排索引」。
      同一个词，三种模型 —— 它们就不该被强行塞进一张表、一个服务。
    </div>

    <h2 class="section-title">📏 拆分维度：按什么切最稳</h2>
    <div class="section-content">
      <p>常见的拆分依据有四种，优先级从高到低：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>说明</th><th>例子</th></tr>
      </thead>
      <tbody>
        <tr><td>业务能力</td><td>一个服务对应一项完整的业务能力</td><td>下单、支付、库存扣减、发货</td></tr>
        <tr><td>限界上下文</td><td>模型含义发生变化的边界</td><td>商品中心 vs 库存中心 vs 搜索中心</td></tr>
        <tr><td>团队边界</td><td>一个团队能端到端负责</td><td>交易团队负责订单 + 支付编排</td></tr>
        <tr><td>变更频率</td><td>经常一起改的放一起，很少一起改的可分开</td><td>促销规则变化快，可独立成服务</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 不要按这三个东西拆：</strong>按数据库表拆（一张表一个服务）、按技术层拆（所有 Controller 一个服务）、
      按代码行数拆（为了「小」而拆）。它们都会制造大量无意义的跨服务调用。
    </div>

    <h2 class="section-title">📦 每个服务私有数据：微服务最硬的一条线</h2>
    <div class="section-content">
      <p>微服务与「拆应用」最本质的区别之一，是<strong>数据所有权</strong>：
      订单服务拥有订单库，库存服务拥有库存库，谁也不能直接 join 对方的表。</p>
      <p>这带来两个后果：好的方面是服务可以独立演进 schema；坏的方面是
      <strong>跨服务查询和事务不能再靠数据库解决</strong>，必须改用 API 组合、领域事件、读模型或 Saga。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>原来靠数据库做的事</th><th>微服务下怎么做</th></tr>
      </thead>
      <tbody>
        <tr><td>join 多张表查列表</td><td>API 组合 / BFF 聚合 / 冗余读模型</td></tr>
        <tr><td>本地事务保证一起成功</td><td>Saga、TCC、本地消息表、事务消息</td></tr>
        <tr><td>外键约束</td><td>业务校验 + 最终一致 + 对账补偿</td></tr>
        <tr><td>一张大表分页排序</td><td>搜索/OLAP 专用读模型（ES、数仓）</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧨 反模式：分布式单体</h2>
    <div class="section-content">
      <p>拆了服务，却保留了单体的耦合方式，就是<strong>分布式单体</strong>。它比单体更糟：
      既没有单体的简单，又背上了分布式的不可靠。典型特征：</p>
      <p>① 所有服务共享一个数据库；② 一次请求同步串起五六个服务，任何一个慢全链路慢；
      ③ 服务之间必须一起发版才能上线；④ 一个服务挂了，整条业务链全挂。
      如果你的拆分符合其中两条以上，说明只是把代码搬到了不同进程，边界并没有真正建立。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：用「一起变更」找出服务边界</h2>
    <div class="section-content">
      <p>真实项目里，边界很少靠拍脑袋，而是看<strong>哪些业务概念经常一起变化</strong>。
      下面把「一起变更的强度」当成边，强度达到阈值就认为应该留在同一个服务。
      用并查集把所有强关联的实体合并，最后得到候选服务边界。</p>
    </div>

    <CodeRunner :initial-code="boundaryFinder" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>强耦合（经常一起变更）的实体被合并成交易、会员两个服务，商品因为与库存的耦合较弱而独立。
      这正是 DDD 的思路：<strong>边界来自业务变更模式，而不是数据库表结构</strong>。
      被切开的弱关联，则需要用 API 或领域事件去治理。
    </div>

    <h2 class="section-title">💬 面试视角：微服务到底按什么拆？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先否定「按表拆/按代码量拆」，再给 DDD 的边界（限界上下文、业务能力、团队），
      然后强调「数据私有」和「独立部署」两个检验标准，最后补一句拆分后的跨服务治理。</p>
      <p><strong>场景示例：</strong>「我会先梳理领域模型，看同一个词在不同业务里的含义是否一致。
      比如商品在商品中心、库存、搜索里的模型完全不同，就该分开。
      然后用两个标准检验：这个服务能不能独立部署？它的数据是不是私有的？
      如果两个服务必须共享一张表、必须一起发版，那说明拆错了，我会把它们合回去，
      或者重新划边界。拆完之后，跨服务的事务和查询用事件、Saga 和读模型来解决。」</p>
      <p><strong>避雷：</strong>不要背「微服务就是小而自治」这种空话；
      不要把「按表拆」当成合理方案；也要知道拆分不是越多越好 —— 纳米服务会让调用链和运维成本爆炸。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>微服务的核心是「边界 + 自治 + 私有数据」，DDD 提供了划分边界的语言。
      拆对之后，服务数量会变多 —— 于是「怎么找到服务、怎么统一入口、怎么配配置」成了新问题。
      下一章讲微服务的三件基础设施。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const boundaryFinder = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const entities = ['订单', '支付', '库存', '商品', '会员', '优惠券', '通知']

// [实体A, 实体B, 一起变更的强度 0~10]
const edges = [
  [0, 1, 9],   // 订单-支付
  [0, 2, 8],   // 订单-库存
  [0, 5, 7],   // 订单-优惠券
  [1, 5, 6],   // 支付-优惠券
  [4, 6, 6],   // 会员-通知
  [0, 4, 4],   // 订单-会员（弱）
  [2, 3, 4],   // 库存-商品（弱）
  [0, 6, 3],   // 订单-通知（弱）
  [1, 4, 2],   // 支付-会员（弱）
  [3, 5, 2],   // 商品-优惠券（弱）
  [3, 4, 1],   // 商品-会员（弱）
]

const THRESHOLD = 5

// 并查集：把强关联的实体合并到同一个服务
const parent = entities.map(function (_, i) { return i })
function find(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]]
    x = parent[x]
  }
  return x
}
function union(a, b) {
  const ra = find(a)
  const rb = find(b)
  if (ra !== rb) parent[rb] = ra
}

for (const e of edges) {
  if (e[2] >= THRESHOLD) union(e[0], e[1])
}

const groups = {}
for (let i = 0; i < entities.length; i++) {
  const root = find(i)
  if (!groups[root]) groups[root] = []
  groups[root].push(entities[i])
}

log('阈值 >= ' + THRESHOLD + ' 视为强耦合，合并为同一服务')
log('')
log('候选服务边界：')
let serviceNo = 1
for (const key in groups) {
  log('  服务 ' + serviceNo + '：' + groups[key].join('、'))
  serviceNo++
}

log('')
log('需要跨服务治理的弱关联：')
for (const e of edges) {
  if (e[2] < THRESHOLD) {
    log('  ' + pad(entities[e[0]] + ' → ' + entities[e[1]], 16) + '强度 ' + e[2] + '（建议 API 或事件协作）')
  }
}

log('')
log('👉 注意：这里的「合并」依据是变更耦合，不是数据库外键。')
log('👉 订单、支付、库存、优惠券经常一起改，放进交易域；')
log('   会员和通知一起改，进会员域；商品与库存耦合弱，独立成商品域。')
log('👉 边界定好之后，弱关联要通过 API / 领域事件治理，而不是共享数据库。')
`
</script>
