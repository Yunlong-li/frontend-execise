<template>
  <div>
    <h1 class="page-title">⑫ 预聚合与结果表</h1>
    <p class="page-subtitle">当一条 SQL 优化到头、表还是太多 —— 用定时跑批把计算提前，以及怎么保证结果一致</p>

    <h2 class="section-title">🧠 先分清：是查询写错了，还是表天然太多</h2>
    <div class="section-content">
      <p>前面十一章讲的是「<strong>一条 SQL 怎么跑得更快</strong>」：加索引、改写法、看执行计划、分库分表。
      但有一类慢，不是 SQL 写错了，而是<strong>业务本身就需要把很多张表拼在一起</strong>：
      订单、订单明细、商品、用户、支付、优惠券、物流、退款 —— 一个运营报表 join 八九张表，
      即使每张表都走对了索引，实时算一遍仍然又慢又重。</p>
      <p>这时优化的方向不是继续抠 SQL，而是<strong>把计算从「每次查询」挪到「提前算好」</strong>：
      定时把结果汇总到一张结果表（宽表/汇总表），查询只读结果表。
      代价是<strong>结果有延迟</strong> —— 这正是「一致性」问题的来源。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>慢的类型</th><th>典型原因</th><th>优先手段</th></tr>
      </thead>
      <tbody>
        <tr><td>SQL 可优化</td><td>没索引、回表多、filesort、深分页</td><td>索引、改写、执行计划（①~④）</td></tr>
        <tr><td>结构天然复杂</td><td>多表 join、跨片聚合、实时算大窗口</td><td>预聚合、读模型、OLAP（本章）</td></tr>
        <tr><td>写入扛不住</td><td>单库写入到上限、单表过大</td><td>分库分表、归档、异步化（⑨）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一句话：</strong>预聚合的本质是<strong>用「新鲜度」换「查询成本和稳定性」</strong>。
      它适合报表、榜单、月账单、风控汇总、大屏这类「晚几秒/几分钟甚至 T+1 也能接受」的场景；
      对「刚下单必须立刻看到」的请求，仍然应该实时查或读主库。
    </div>

    <h2 class="section-title">🧰 方案地图：不只定时跑批</h2>
    <div class="section-content">
      <p>面试时不要只答「定时任务跑批」。它只是「预计算」的一种，完整的选择要按<strong>可接受的延迟</strong>来排：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>新鲜度</th><th>适合</th><th>主要代价</th></tr>
      </thead>
      <tbody>
        <tr><td>实时多表查询 + 索引/缓存</td><td>强（读时最新）</td><td>数据量不大、强实时</td><td>查询重、DB 压力大、复杂 SQL 难维护</td></tr>
        <tr><td>定时跑批 → 结果表 / 宽表</td><td>分钟级 ~ T+1</td><td>报表、榜单、账单、汇总</td><td>有延迟；要走调度、幂等、对账</td></tr>
        <tr><td>物化视图（DB 原生）</td><td>按刷新策略</td><td>查询固定、DB 支持</td><td>刷新开销；MySQL 无原生 MV，需表 + 定时刷新</td></tr>
        <tr><td>CDC / 流式聚合</td><td>秒级 ~ 分钟级</td><td>准实时看板、增量指标</td><td>链路复杂：binlog、状态、乱序、迟到数据</td></tr>
        <tr><td>OLAP 列存引擎</td><td>准实时 ~ 批量同步</td><td>多维分析、大窗口聚合</td><td>不是交易库；要同步数据、运维新组件</td></tr>
        <tr><td>读模型 / CQRS</td><td>最终一致</td><td>搜索、列表、聚合读</td><td>写读模型分离；同步延迟与重建成本</td></tr>
        <tr><td>缓存结果 + TTL</td><td>TTL 内</td><td>热点结果、重复查询</td><td>失效策略；TTL 内可能读到旧值</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 选型先问一句：业务能接受多旧的数据？</strong>
      能接受 T+1，就别上流式；能接受分钟级，就别做秒级。技术越实时，链路的复杂度、运维成本和故障面越大。
    </div>

    <h2 class="section-title">🔁 全量重算、增量聚合、混合</h2>
    <div class="section-content">
      <p>确定用结果表之后，第二个问题是：<strong>每一批怎么算？</strong>
      全量重算每次把整个窗口重新算一遍；增量聚合只处理「这次变了的数据」。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>全量重算</th><th>增量聚合</th><th>混合</th></tr>
      </thead>
      <tbody>
        <tr><td>计算范围</td><td>整个统计窗口</td><td>只扫变化的数据</td><td>小时增量 + 日终全量</td></tr>
        <tr><td>成本</td><td>高，但稳定</td><td>低，随变化率增长</td><td>中</td></tr>
        <tr><td>正确性</td><td>天然自愈：历史错误下一批会覆盖</td><td>要处理删除、迟到、乱序、重跑</td><td>增量快 + 全量兜底</td></tr>
        <tr><td>实现复杂度</td><td>低</td><td>高</td><td>中高</td></tr>
        <tr><td>适合</td><td>数据量中小、逻辑复杂、要强可重算</td><td>数据量大、变化比例低、指标可加</td><td>大多数生产系统</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ resultTableDdl }}</pre>

    <div class="highlight-box">
      <strong>💡 增量不是「只加不减」：</strong>订单取消、退款、状态回滚、迟到数据，都会让增量变复杂。
      所以增量方案通常要配三样东西：<strong>唯一键/批次号保证幂等</strong>、
      <strong>可重算窗口处理迟到数据</strong>、<strong>日终全量或对账修复漂移</strong>。
    </div>

    <pre class="code-block">{{ fullRecomputeSql }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 「间隔越短越好」是个陷阱：</strong>把间隔从 1 小时缩到 5 分钟，批次次数从 24 变成 288，
      计算和调度开销随之上升；更麻烦的是<strong>批次重叠、迟到数据窗口、锁竞争</strong>。
      正确做法是先定义<strong>允许的最大延迟（SLO）</strong>，再选间隔和方案，而不是无限缩短。
    </div>

    <h2 class="section-title">🧩 一致性：定时聚合到底要保证什么</h2>
    <div class="section-content">
      <p>「定时聚合怎么保证一致性」听起来像一个题，其实要拆成四件事分别回答：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">① 数据正确</div>
        <p>结果表的值，必须等于源表在<strong>同一个快照</strong>上聚合出来的值。</p>
      </div>
      <div class="card">
        <div class="card-title">② 批次原子可见</div>
        <p>读者要么看到旧批次，要么看到新批次，<strong>不能看到写了一半的批次</strong>。</p>
      </div>
      <div class="card">
        <div class="card-title">③ 跨指标同版本</div>
        <p>同一张看板上的多个指标，应该来自<strong>同一个批次/版本</strong>，不能混用 N 和 N+1。</p>
      </div>
      <div class="card">
        <div class="card-title">④ 可重跑幂等</div>
        <p>任务失败重试、补数重跑，<strong>不能重复累加或产生重复行</strong>。</p>
      </div>
    </div>

    <div class="state-diagram">
      <div class="state-box pending">读同一快照<br />（事务/GTID/批次）</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">计算<br />写影子表</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">校验 + 切换版本<br />（原子可见）</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">读者按<br />最新成功批次读</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">过期/失败<br />读时兜底</div>
    </div>

    <div class="section-content">
      <p><strong>1）同一快照</strong>：多表 join 时，如果订单表在 10:00:00 读、明细表在 10:00:02 读，
      中间刚好插入了一条订单，就可能算出「有订单、没明细」这种现实中不存在的组合。
      解决方式是让整批计算读<strong>同一个一致性快照</strong>：在一个只读事务里读（InnoDB 的 REPEATABLE READ 读视图）、
      从同一个 GTID/binlog 位点的从库读，或者从数仓的同一分区/快照读。长事务会拖住 undo，所以更推荐专用只读副本或数仓。</p>
      <p><strong>2）批次原子可见</strong>：不要边算边往结果表里逐行写。先写<strong>影子表/新分区</strong>，
      算完、校验通过后，再用以下方式之一切换：<code>RENAME TABLE</code>、分区交换、或者更新一条
      <code>batch_status</code> 记录，让读者只认「最新成功批次」。读者永远看不到半成品。</p>
      <p><strong>3）版本号/批次号</strong>：结果表加 <code>batch_id</code>、<code>stat_date</code>、
      <code>data_version</code>、<code>computed_at</code>。读者查询时带上看板/接口约定的版本，
      保证同一页面上的指标来自同一批。批次失败就继续用上一个成功版本，而不是清空或写一半。</p>
      <p><strong>4）幂等重跑</strong>：全量重算用「按日期先删后插」或 <code>INSERT OVERWRITE</code>；
      增量用唯一键 <code>(batch_id, stat_date, dim...)</code> 或「已应用批次」表保证同一批只合并一次。
      没有幂等，重试就是重复计数。</p>
      <p><strong>5）迟到数据与补数</strong>：支付回调、状态变更可能迟到。用 <code>updated_at</code> 水位线或 CDC
      捕获变化，并允许<strong>按日期窗口重算</strong>；补数后更新版本号。不要假设「昨天的数据昨天就齐了」。</p>
      <p><strong>6）读时兜底</strong>：如果结果表缺失今天的批次，或者已经超过允许延迟，读取时回退到实时查询；
      更常见的做法是<strong>结果表基线 + 实时增量</strong>：显示历史汇总，再叠加今天尚未入批的变化，
      并在页面上标注「数据更新于 10:00」。超过阈值就降级/限流，避免兜底查询把源库打垮。</p>
      <p><strong>7）对账</strong>：每天/每小时用 <code>COUNT</code>、<code>SUM</code>、校验和比对源表与结果表；
      发现漂移就告警并触发重算。对账不是「不信任结果」，而是给最终一致加一条兜底线。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍 ①：全量、增量、混合的成本与新鲜度</h2>
    <div class="section-content">
      <p>假设一天 24 批，全量扫一次成本 100，增量扫一次成本 2，日终全量 100，迟到数据修复 10。
      看看三种方案一天的总成本、新鲜度和迟到数据处理方式，再对比不同跑批间隔的代价。</p>
    </div>

    <CodeRunner :initial-code="batchCost" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>增量把日成本从 2400 压到约 148，但多出了迟到数据、重跑幂等和对账的复杂度；
      全量最贵却天然自愈；混合用「增量 + 日终全量」兼顾成本和正确性。间隔从 60 分钟缩到 5 分钟，
      成本线性上涨约 12 倍，而新鲜度只从平均 30 分钟降到 2.5 分钟 —— <strong>先确定业务能接受多旧的数据</strong>。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍 ②：批次版本、半写不可见与读时兜底</h2>
    <div class="section-content">
      <p>假设 09:00、10:00、11:00 各成功跑出一批，12:00 的批次失败。观察不同时刻读者看到哪个版本、
      批次计算中读者会不会读到半成品，以及批次失败后「读时兜底」怎么把当天增量补上。</p>
    </div>

    <CodeRunner :initial-code="batchVersioning" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>批次计算中，读者仍然读上一个成功版本（半写不可见）；批次成功后原子切换；
      批次失败时不清空、不降级到 0，而是继续用上一个成功版本。结果表过期超过阈值时，
      读时兜底用「基线 + 实时增量」补齐，并明确标注数据时间。
    </div>

    <h2 class="section-title">💬 面试视角</h2>

    <h3>Q1：一条 SQL 涉及很多张表，怎么优化？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先确认时效性要求，再按「实时查询 → 缓存 → 预聚合结果表 → CDC/流式 → OLAP/读模型」
      逐级选择，并说清每一级的延迟与代价。</p>
      <p><strong>场景示例：</strong>「如果运营报表 join 了八九张表、又只要求 T+1 或每小时更新，
      我会用定时跑批把结果预聚合到汇总表，查询只读汇总表；如果看板要求分钟级，
      可以用 CDC/流式做增量聚合，或者做『小时批 + 实时增量』的混合；如果只是少数热点查询，
      先加缓存和索引可能就够了。关键不是上最实时，而是匹配业务能接受的延迟。」</p>
      <p><strong>避雷：</strong>不要一上来就答「分库分表」或「上大数据平台」；
      也不要只说「定时任务」而不提延迟、幂等和对账 —— 面试官下一句就会追问一致性。</p>
    </div>

    <h3>Q2：如何保证定时聚合数据的一致性？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先定义一致性语义（最终一致 + 可接受延迟），再从
      「同一快照 → 批次原子可见 → 版本号 → 幂等重跑 → 迟到数据重算 → 对账 → 读时兜底」逐条展开。</p>
      <p><strong>场景示例：</strong>「我会让整批任务读同一个快照，先写影子表，算完校验再原子切换版本；
      结果表带 batch_id 和状态，读者只读最新成功批次，批次失败继续用旧版本；
      重跑用唯一键或按日期先删后插保证幂等；迟到数据按窗口重算；每天用 COUNT/SUM 对账；
      如果结果表过期超过阈值，读时用『结果表 + 实时增量』兜底，并标注数据时间。」</p>
      <p><strong>避雷：</strong>不要说「定时任务跑完就一致了」—— 没提快照、原子可见、失败重跑和迟到数据，
      基本会被判定为没落地过。也不要把「最终一致」说成「不一致」，它是有明确延迟上界的工程选择。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>表太多时，预聚合是用新鲜度换查询成本的典型手段：
      定时跑批只是其中一种，物化视图、CDC/流式、OLAP、读模型各有延迟区间。
      一致性不是「跑完就对」，而是：<strong>同一快照 + 原子可见 + 版本号 + 幂等重跑 + 迟到重算 + 对账 + 读时兜底</strong>。
      先定义业务能接受多旧的数据，再选方案，比盲目缩短定时任务间隔更专业。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const resultTableDdl = `-- 结果表：按「日期 + 商品」汇总
CREATE TABLE order_summary_daily (
  stat_date    DATE          NOT NULL,
  product_id   BIGINT        NOT NULL,
  order_count  BIGINT        NOT NULL,
  gmv          DECIMAL(18,2) NOT NULL,
  batch_id     BIGINT        NOT NULL,   -- 批次号：同一次跑批共用
  data_version INT           NOT NULL,   -- 同一统计日期的版本号
  computed_at  DATETIME      NOT NULL,
  PRIMARY KEY (stat_date, product_id)
);`

const fullRecomputeSql = `-- 全量重算某个统计日：先删后插，天然幂等
START TRANSACTION;

DELETE FROM order_summary_daily
WHERE stat_date = ?;

INSERT INTO order_summary_daily
  (stat_date, product_id, order_count, gmv,
   batch_id, data_version, computed_at)
SELECT DATE(o.paid_at)                          AS stat_date,
       oi.product_id                            AS product_id,
       COUNT(DISTINCT o.id)                     AS order_count,
       SUM(oi.amount)                           AS gmv,
       ?                                        AS batch_id,
       ?                                        AS data_version,
       NOW()                                    AS computed_at
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
WHERE DATE(o.paid_at) = ?
  AND o.status = 'PAID'
GROUP BY DATE(o.paid_at), oi.product_id;

COMMIT;`

const batchCost = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const HOURS = 24
const FULL_SCAN = 100     // 全量扫一次的成本单位
const INC_SCAN = 2        // 增量扫一次的成本单位
const NIGHTLY_FULL = 100  // 日终全量兜底
const LATE_FIX = 10       // 迟到数据窗口重算

const fullCost = HOURS * FULL_SCAN
const incCost = HOURS * INC_SCAN + NIGHTLY_FULL
const hybridCost = HOURS * INC_SCAN + NIGHTLY_FULL + LATE_FIX

log(pad('方案', 18) + pad('日成本', 10) + pad('新鲜度', 16) + pad('迟到数据', 26) + '实现复杂度')
log('--------------------------------------------------------------------------')
log(pad('每小时全量', 18) + pad(fullCost, 10) + pad('<= 1 小时', 16) +
    pad('下一批全量自动覆盖', 26) + '低')
log(pad('每小时增量', 18) + pad(incCost, 10) + pad('<= 1 小时', 16) +
    pad('窗口重算 + 日终对账', 26) + '高')
log(pad('混合', 18) + pad(hybridCost, 10) + pad('<= 1 小时', 16) +
    pad('增量 + 日终全量兜底', 26) + '中高')

log('')
log('--- 跑批间隔 vs 成本 ---')
log(pad('间隔', 12) + pad('批次/天', 12) + pad('增量成本', 12) + '平均新鲜度')
log('----------------------------------------------')
for (const minutes of [60, 30, 15, 5]) {
  const batches = Math.round(1440 / minutes)
  const cost = batches * INC_SCAN
  const avgStale = (minutes / 2).toFixed(1) + ' 分钟'
  log(pad(minutes + ' 分钟', 12) + pad(batches, 12) + pad(cost, 12) + avgStale)
}

log('')
log('👉 全量最贵，但每一批都从源表重新算，历史错误会被自然覆盖。')
log('👉 增量便宜约 16 倍，但必须额外处理迟到数据、重跑幂等和对账。')
log('👉 间隔缩短会让成本线性上涨：从 60 分钟到 5 分钟，批次和成本都涨 12 倍。')
log('👉 所以先定义业务能接受的最大延迟，再决定间隔，而不是「越短越好」。')
`

const batchVersioning = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const batches = [
  { id: 'B0', start: '09:00', value: 900, status: '成功' },
  { id: 'B1', start: '10:00', value: 1000, status: '成功' },
  { id: 'B2', start: '11:00', value: 1200, status: '成功' },
  { id: 'B3', start: '12:00', value: 1250, status: '失败' },
]
const values = { B0: 900, B1: 1000, B2: 1200 }

log('批次：')
for (const b of batches) {
  log('  ' + pad(b.id, 5) + pad('快照=' + b.value, 14) + pad('开始 ' + b.start, 14) + b.status)
}

log('')
log(pad('时刻', 12) + pad('事件', 18) + pad('读者看到', 14) + pad('展示值', 10) + '说明')
log('--------------------------------------------------------------------------------')

const readers = [
  { time: '09:59', event: '无批次在跑', latest: 'B0', stale: 59, fallback: 0, note: '正常读上一批' },
  { time: '10:00:30', event: 'B1 计算中', latest: 'B0', stale: 60, fallback: 0, note: '影子表未切换，半写不可见' },
  { time: '10:01', event: 'B1 成功', latest: 'B1', stale: 1, fallback: 0, note: '原子切到新版本' },
  { time: '11:00:30', event: 'B2 计算中', latest: 'B1', stale: 60, fallback: 0, note: '仍读 B1，不看半成品' },
  { time: '11:01', event: 'B2 成功', latest: 'B2', stale: 1, fallback: 0, note: '原子切到新版本' },
  { time: '12:05', event: 'B3 失败', latest: 'B2', stale: 65, fallback: 50, note: '过期超阈值，读时兜底 + 实时增量' },
]

for (const r of readers) {
  const base = values[r.latest]
  const shown = base + r.fallback
  let result = String(shown)
  if (r.fallback > 0) result += '（含实时 +' + r.fallback + '）'
  log(pad(r.time, 12) + pad(r.event, 18) + pad(r.latest + ' / ' + r.stale + 'min', 14) +
      pad(result, 10) + r.note)
}

log('')
log('👉 批次计算中，读者读到的仍是上一个成功版本 —— 半写状态不可见。')
log('👉 批次成功后，通过影子表/版本标记原子切换，读者不会看到「一半新一半旧」。')
log('👉 批次失败时不回滚成 0，也不清空结果表，而是继续用上一个成功版本。')
log('👉 结果表过期超过阈值时，用「结果表基线 + 实时增量」兜底，并标注数据时间。')
log('👉 这三个机制合起来，才是「定时聚合的一致性」：最终一致、有延迟上界、可重跑、可兜底。')
`
</script>
