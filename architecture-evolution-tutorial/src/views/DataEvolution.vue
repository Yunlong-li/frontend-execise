<template>
  <div>
    <h1 class="page-title">⑥ 数据层演进</h1>
    <p class="page-subtitle">单库 → 读写分离 → 缓存 → 分库分表 → 搜索/OLAP —— 每一层扩展都在用一致性换容量</p>

    <h2 class="section-title">🗄️ 单库时代的极限</h2>
    <div class="section-content">
      <p>应用拆得再细，数据最终还是会压到数据库上。单库的瓶颈通常来自三个方向：
      <strong>连接数</strong>（应用实例越多，连接越容易打满）、<strong>读写 IO</strong>（索引再快也有峰值）、
      <strong>数据量</strong>（表越大，索引越高，维护越慢）。</p>
      <p>这时候先别急着分库分表。数据库优化的顺序是：<strong>先把 SQL 和索引榨干，再考虑缓存、读写分离，最后才分片</strong>。
      索引、执行计划、慢查询的细节在 <code>database-optimization-tutorial</code> 里有完整教程，本章只讲架构层的扩展。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 顺序很重要：</strong>分库分表是「最后的手段」，因为它会永久改变数据访问方式：
      跨片 join 没了、事务变复杂、扩容要搬迁数据。
      能用缓存和读写分离解决的，不要轻易上分片。
    </div>

    <h2 class="section-title">📖 第一步：读写分离</h2>
    <div class="section-content">
      <p>大多数业务是<strong>读多写少</strong>（比如商品详情、订单查询）。把读流量分到多个只读副本，
      主库专注写，是最常见的第一步扩展。</p>
      <p>代价是<strong>主从复制延迟</strong>：刚写入的数据，从库可能还没同步。用户「下单后立刻查订单」就可能查不到。
      解决办法：写后读走主库、会话粘滞、按 GTID/位点等待同步，或者让前端容忍短暂延迟。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box fulfilled">应用<br />写请求</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">主库<br />binlog</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">从库 × N<br />异步回放</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">应用<br />读请求</div>
    </div>

    <h2 class="section-title">⚡ 第二步：缓存</h2>
    <div class="section-content">
      <p>缓存把热点数据放到内存，用「可能读到旧数据」换「数量级的读性能」。
      最常用的是 <strong>Cache Aside</strong>：读时先查缓存，未命中再查库并回填；写时先更新数据库，再删除缓存。</p>
      <p>缓存有三类经典故障：<strong>穿透</strong>（查不存在的数据，缓存永远不命中）、
      <strong>击穿</strong>（热点 key 过期瞬间大量请求打到库）、<strong>雪崩</strong>（大量 key 同时过期）。
      具体打法在 <code>redis-tutorial</code>，这里记住原则：<strong>缓存是加速层，不是数据源，必须能回源</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>触发条件</th><th>常见解法</th></tr>
      </thead>
      <tbody>
        <tr><td>穿透</td><td>查询不存在的数据，缓存不命中</td><td>空值缓存、布隆过滤器</td></tr>
        <tr><td>击穿</td><td>单个热点 key 过期，瞬间回源</td><td>互斥重建、逻辑过期、热点永不过期</td></tr>
        <tr><td>雪崩</td><td>大量 key 同时过期或缓存整体故障</td><td>过期时间加随机、多级缓存、限流降级</td></tr>
        <tr><td>一致性</td><td>写库后缓存未及时失效</td><td>先更库再删缓存、延迟双删、binlog 驱动失效</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧩 第三步：分库分表</h2>
    <div class="section-content">
      <p>当单表数据量或写入 QPS 真的到了单库上限，才考虑分片。
      分片的核心不是「拆」，而是<strong>分片键</strong>：它决定了大多数查询能不能落到单个分片。</p>
      <p>选分片键的原则：<strong>覆盖大多数查询条件、分布均匀、尽量不跨片</strong>。
      电商订单常按 <code>user_id</code> 分片，因为用户查自己的订单是最高频场景；
      但商家维度、运营全站查询就会变成跨片，需要额外的搜索/数仓读模型来兜底。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 分片会带来的连锁问题：</strong>
      ① 跨片分页/排序/聚合变复杂；② 外键和事务失效，需要全局 ID、分布式事务；
      ③ 扩容要重新分布数据；④ 运维从「一个库」变成「一组库」。
      这些成本必须在动手前算清楚。
    </div>

    <h2 class="section-title">🔎 第四步：搜索与 OLAP 分离（CQRS 读模型）</h2>
    <div class="section-content">
      <p>交易库擅长「按主键/索引点查」，不擅长「多条件筛选 + 全文搜索 + 复杂聚合」。
      于是把读需求拆出去：搜索用 Elasticsearch 建倒排索引，报表用列存/数仓，
      通过 binlog/CDC 或消息把数据同步成<strong>读模型</strong>。这就是 CQRS 的思路：
      <strong>写模型保正确，读模型保查询性能，两者最终一致</strong>。</p>
      <p>代价是同步延迟和对账成本：读模型落后时，用户可能看到旧列表；
      同步链路出问题时，必须有重建索引和补偿机制。</p>
    </div>

    <h2 class="section-title">🔄 一致性：最终一致不是「不管一致」</h2>
    <div class="section-content">
      <p>数据层一拆，强一致就越来越贵。工程上通常用<strong>最终一致 + 幂等 + 对账</strong>来保证业务正确：
      消息至少投递一次，消费端按业务唯一键去重；定时对账发现差异再补偿。
      <strong>Outbox（本地消息表）</strong> 把「业务写入」和「待发送消息」放在同一个本地事务里，
      再由后台投递或 CDC 捕获，避免「业务成功但消息丢失」。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：数据层每加一层，换来了什么</h2>
    <div class="section-content">
      <p>假设订单表 5000 万行，读 2 万 QPS、写 2 千 QPS。下面按四个阶段估算读容量、写容量和 P95，
      并标出每个阶段新引入的问题。注意：<strong>容量不是无限叠加的，每一层都有新的代价</strong>。</p>
    </div>

    <CodeRunner :initial-code="dataLayerCost" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>单库在 2 万读 QPS 下先被读打满；加缓存把绝大多数读挡在内存里；
      读写分离再把剩余读分散到副本；分片则同时提升读写上限。但每一步都换来新的问题：
      缓存一致性、主从延迟、跨片查询。这就是「用一致性换容量」的真实含义。
    </div>

    <h2 class="section-title">🚀 再跑一个：分片键决定了多少查询要跨片</h2>
    <div class="section-content">
      <p>同样按 <code>user_id</code> 把订单分成 4 片，不同类型的查询会命中不同数量的分片。
      跨片查询的成本不是「慢一点」，而是<strong>扇出、归并、分页、排序</strong>一起变复杂。</p>
    </div>

    <CodeRunner :initial-code="shardRouting" />

    <div class="highlight-box">
      <strong>💡 结论：</strong>分片键要选「最高频、最需要单点定位」的维度。
      其他维度不要硬扛，交给搜索/数仓读模型。全局 ID 可以用雪花算法，
      或者用「基因法」把分片信息编码进 ID，保证按订单号也能直接路由。
    </div>

    <h2 class="section-title">💬 面试视角：数据量上来后，数据库怎么扩展？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>按成本从低到高给顺序 —— 索引/SQL → 缓存 → 读写分离 → 分库分表 → 搜索/OLAP；
      每一层说清解决什么、代价是什么。最后强调分片键和一致性方案。</p>
      <p><strong>场景示例：</strong>「我会先确认瓶颈是读还是写。如果是读多写少，先加缓存，再考虑读写分离，
      同时处理主从延迟带来的写后读问题；如果单表太大或写入到了单库上限，才分库分表，
      分片键优先选 user_id 这类高频查询维度，跨维度的查询交给 ES 读模型。
      分片后的事务用本地消息表或 Saga 保证最终一致，并配套对账和幂等。」</p>
      <p><strong>避雷：</strong>不要一上来就说「分库分表」；也不要说「加了缓存就一致了」。
      面试官很爱追问「主从延迟怎么办」「缓存和库怎么保持一致」，要能说出具体手段而不是口号。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>数据层演进是一条「容量换一致性」的阶梯：
      缓存挡读、副本分读、分片扩写、读模型扛复杂查询。
      数据层稳定之后，服务怎么部署、怎么发布、怎么自愈，成为下一个瓶颈 —— 下一章进入部署与云原生。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const dataLayerCost = `function pad(s, n) {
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

const READ_QPS = 20000
const WRITE_QPS = 2000

const stages = [
  {
    name: '单库 + 索引',
    readCap: 4000,
    writeCap: 3000,
    p95: 18,
    problem: '读先打满，请求排队',
  },
  {
    name: '+ 缓存(命中 90%)',
    readCap: 40000,
    writeCap: 3000,
    p95: 18,
    problem: '缓存一致性 / 穿透',
  },
  {
    name: '+ 读写分离(3 副本)',
    readCap: 80000,
    writeCap: 3000,
    p95: 12,
    problem: '主从延迟 / 写后读',
  },
  {
    name: '+ 分库分表(4 片)',
    readCap: 200000,
    writeCap: 12000,
    p95: 10,
    problem: '跨片查询 / 全局 ID',
  },
]

log(pad('阶段', 24) + pad('读容量', 12) + pad('写容量', 12) + pad('P95', 8) + pad('是否够用', 12) + '新问题')
log('--------------------------------------------------------------------------------------------')

for (const st of stages) {
  const readOk = st.readCap >= READ_QPS
  const writeOk = st.writeCap >= WRITE_QPS
  const enough = readOk && writeOk ? '够用' : (readOk ? '写不够' : '读不够')
  log(pad(st.name, 24) + pad(fmt(st.readCap), 12) + pad(fmt(st.writeCap), 12) +
      pad(st.p95 + 'ms', 8) + pad(enough, 12) + st.problem)
}

log('')
log('目标：读 ' + fmt(READ_QPS) + ' QPS，写 ' + fmt(WRITE_QPS) + ' QPS')
log('👉 单库读容量 4000，只有目标的 1/5，第一瓶颈是读。')
log('👉 缓存把 90% 的读挡在内存，数据库只剩约 2000 读 QPS，读瓶颈解除。')
log('👉 读写分离让读分散到 3 个副本，但写仍受主库限制，且有复制延迟。')
log('👉 分片同时抬高读写上限，代价是跨片查询、全局 ID 和数据迁移。')
log('👉 每一步都在用「一致性/复杂度」换「容量」，没有免费午餐。')
`

const shardRouting = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const SHARDS = 4
const queries = [
  { name: '按 user_id 查我的订单', hit: 1, note: '分片键命中，单分片' },
  { name: '按 order_id 查详情', hit: 1, note: '雪花/基因法把分片编码进 ID' },
  { name: '按 merchant_id 查订单', hit: 4, note: '非分片键，需广播 4 片' },
  { name: '全站最近 100 单', hit: 4, note: '广播 + 每片取 TopN + 归并' },
  { name: '按用户+状态+时间分页', hit: 1, note: '分片键 + 联合索引，单分片' },
]

log(pad('查询', 28) + pad('命中分片', 10) + pad('成本倍数', 10) + '说明')
log('----------------------------------------------------------------------------')

for (const q of queries) {
  log(pad(q.name, 28) + pad(q.hit + '/' + SHARDS, 10) + pad(q.hit + 'x', 10) + q.note)
}

log('')
log('👉 分片键选 user_id：用户维度查询（最高频）都能单分片完成。')
log('👉 订单号查询靠全局 ID 设计，避免额外映射表。')
log('👉 商家/全站维度天然跨片，不要强求数据库解决，交给搜索或数仓读模型。')
log('👉 跨片分页尤其危险：LIMIT 10 可能要在 4 片各取 10 条再归并，')
log('   数据量越大、页码越深，代价越高。')
`
</script>
