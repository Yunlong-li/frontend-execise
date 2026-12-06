<template>
  <div>
    <h1 class="page-title">分库分表与扩容</h1>
    <p class="page-subtitle">何时才分 · 分片键 · 路由与迁移 · 跨片查询 · 全局唯一 ID</p>

    <h2 class="section-title">🤔 第一原则：先证明你非分不可</h2>
    <div class="section-content">
      <p>分库分表是这一章里<strong>代价最高</strong>的手段。它不是「优化」，是
      <strong>把一个问题换成一堆更难的问题</strong>：分布式事务、跨片查询、全局排序、
      全局唯一 ID、扩容迁移、运维复杂度 —— 每一条都要写代码、都要出线上事故。</p>
      <p>所以判断标准应该非常严格。在决定分之前，这些手段应该都已经试过并没有用了：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>手段</th><th>能撑到什么量级</th><th>为什么它可能就够用</th></tr>
      </thead>
      <tbody>
        <tr><td>加索引 / 改写 SQL</td><td>单表亿级仍可毫秒响应</td><td>点查只读 3~4 个页，和表多大无关</td></tr>
        <tr><td>拆大字段 / 归档冷数据</td><td>把「热」的部分缩到很小</td><td>90% 的查询只碰最近几个月的数据</td></tr>
        <tr><td>读写分离 + 缓存</td><td>读 QPS 提升一两个数量级</td><td>绝大多数业务是读多写少</td></tr>
        <tr><td>硬件（内存、SSD）</td><td>缓冲池装下热数据就很快</td><td>比改架构便宜得多</td></tr>
        <tr><td><strong>分库分表</strong></td><td>写入 / 数据量真的到了天花板</td><td>最后手段</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 判断「非分不可」的真正信号：</strong>
      ① <strong>写入</strong>扛不住 —— 索引优化和读写分离都救不了写；
      ② 单表数据量到了<strong>硬件天花板</strong> —— 比如单机磁盘放不下；
      ③ DDL 已经<strong>无法执行</strong> —— 加一个字段要停服几小时。
      <strong>注意「单表行数」本身从来不是理由</strong> ——
      一亿行的表只要索引建对，点查一样是毫秒级。是「写不进去」和「维护不动」才是。
    </div>

    <h2 class="section-title">📊 垂直切 还是 水平切</h2>
    <div class="state-diagram">
      <div class="state-box fulfilled">一个库<br />全部表</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">垂直拆分<br />按业务拆库</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">水平拆分<br />同一个表按行拆</div>
      <span class="state-arrow">→</span>
      <div class="state-box rejected">分库 + 分表<br />两个维度叠加</div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方式</th><th>怎么切</th><th>解决的问题</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>垂直拆库</strong></td>
          <td>订单库、用户库、商品库分开</td>
          <td>业务解耦，单库压力下降</td>
          <td>跨库 JOIN 没了 → 变成多次查询</td>
        </tr>
        <tr>
          <td><strong>垂直拆表</strong></td>
          <td>把宽表里不常用的列拆出去（大字段、JSON、备注）</td>
          <td>单行变小 → 一页装更多行 → 索引更快</td>
          <td>读全字段时要多一次查询</td>
        </tr>
        <tr>
          <td><strong>水平分表</strong></td>
          <td>同一张表按行拆成 order_0..order_3</td>
          <td>单表数据量、写入压力下降</td>
          <td>跨片查询、全局 ID、扩容迁移</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 建议的顺序：</strong>先垂直（成本低、收益直接），
      再水平（成本高、不可逆）。而且<strong>垂直拆表</strong>这一条常被跳过 ——
      它其实就是第 5 章讲「行宽」时的那件事，代价最小但收益经常不小。
    </div>

    <h2 class="section-title">🔑 分片键：整个方案里最重要的一个决定</h2>
    <div class="section-content">
      <p>分片键（shard key）决定了一行数据落在哪一片。它一旦定下来，
      <strong>后面所有的查询模式都要围绕着它设计</strong>，改起来几乎等于重做。</p>
      <p>选择之前，先把<strong>主要的查询列一遍</strong>，然后问：
      <strong>这些查询能不能都带上分片键？</strong>能，就选对了；不能，就等着跨片扫描。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>候选分片键</th><th>数据分布</th><th>跨片查询</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>user_id</code></td>
          <td>总体均匀，大客户会倾斜</td>
          <td>「我的订单」「我的资料」都落在一片 ✅</td>
          <td>✅ 最常见的正确选择</td>
        </tr>
        <tr>
          <td><code>order_id</code></td>
          <td>均匀</td>
          <td>按订单号查行，按用户查要扫全部分片 ❌</td>
          <td>⚠️ 仅当订单号是主要入口时</td>
        </tr>
        <tr>
          <td><code>created_at</code></td>
          <td>❌ 越近越热，最后一个分片扛全部写入</td>
          <td>范围查询友好</td>
          <td>⚠️ 只适合归档 / 冷热分离</td>
        </tr>
        <tr>
          <td>自增 <code>id</code></td>
          <td>均匀</td>
          <td>❌ 没有任何业务含义，所有业务查询都跨片</td>
          <td>❌ 不要用</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 最典型的热点：</strong>按 <code>user_id</code> 分片时，
      一个超级大客户（比如平台上的头部商家）的全部数据会落在<strong>同一个分片</strong>上 ——
      这一个分片的写入量可能是其它分片的几十倍。
      <strong>解法是复合分片键</strong>：<code>user_id + 月份</code> 或
      <code>user_id + 订单 id 的后几位</code>，把大客户的数据再打散。
      但这个代价是「按 user_id 查全部订单」也会跨片，
      <strong>得用「先查一片拿不到就查全部」的两段式查询来换</strong>。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍 ①：路由算法与扩容迁移</h2>
    <div class="section-content">
      <p>分片之后，最痛的一刻是<strong>扩容</strong>。加一台机器，
      原来算好的「这一行属于哪一片」全变了，数据得搬。</p>
      <p>下面用真实的哈希（FNV-1a）和 10 万个 key，实测三种路由方案
      <strong>到底要搬多少数据</strong>，以及<strong>数据分布得均不均匀</strong>。</p>
    </div>

    <CodeRunner :initial-code="shardRouting" />

    <div class="highlight-box success">
      <strong>✅ 三个结论：</strong>
      ① <strong>加一台</strong>时取模要搬走 <strong>80%</strong> 的数据 ——
      这是它致命的缺陷，也是「扩容别用取模」这句话的由来；
      ② 一致性 hash 和预分片能把「加一台」的迁移量压到约 <strong>1/(N+1)</strong>（实测 20%）；
      ③ <strong>但翻倍扩容时三者都要搬掉一半</strong> ——
      取模在那一刻并不吃亏。取模真正惨的是<strong>新机器数与老机器数互质</strong>的情况
      （4 台加 1 台 = 80%，加 2 台 = 67%，翻倍 = 50%）。
    </div>

    <div class="highlight-box">
      <strong>💡 一致性 hash 的收益来自虚拟节点，不是来自「环」：</strong>
      只放 1 个点/台时倾斜到 <strong>2.26 倍</strong>（最重的分片扛两倍多的流量），
      放到 150 个点/台才回落到 1.25 倍。
      <strong>少了虚拟节点的一致性 hash 比取模还糟糕</strong> ——
      取模至少天生均匀。
    </div>

    <div class="highlight-box">
      <strong>💡 那预分片（逻辑分片）的价值在哪？</strong>不只是百分比，而是<strong>可控性</strong>。
      表里预分片那一列 20% / 33% / 50% <strong>不是哈希算出来的</strong>，
      而是由「新机器从老机器尾巴上切多少」这个<strong>你可以设计的策略</strong>决定的。
      所以你能 ① 预先把归属表算好、② 一批一批地搬、③ 限速、
      ④ 搬完对账、⑤ 出问题就地回滚。
      生产环境里<strong>「可控」往往比「快」更值钱</strong>。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍 ②：跨片查询的代价</h2>
    <div class="section-content">
      <p>分片后，「全局按时间倒序取前 20 条」这种最简单的需求变难了：
      你<strong>没法知道哪一片里有最新的数据</strong>，所以只能<strong>每片都取一批，再在应用层归并</strong>。</p>
      <p>这意味着每个分片都要多返回一些行 —— 而多返回多少，取决于你翻到了第几页。</p>
    </div>

    <CodeRunner :initial-code="crossShardPaging" />

    <div class="highlight-box error">
      <strong>❌ 这是深分页被分片放大的过程：</strong>不分片时，翻到第 10 万条要读 10 万行；
      分成 4 片后，<strong>每一片都要读 10 万行</strong>，总代价直接乘 4。
      而游标（keyset）分页在分片下代价<strong>仍然恒定</strong> ——
      因为它不依赖「跳过前 N 条」这个动作。
      <strong>结论：分片系统里，连续翻页基本是唯一可用的分页方式。</strong>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>操作</th><th>分片后怎么做</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>带分片键的查询</td>
          <td>直接路由到一片</td>
          <td>✅ 和不分片一样快</td>
        </tr>
        <tr>
          <td>跨片聚合 <code>SUM</code>/<code>COUNT</code></td>
          <td>各片算本片的<strong>部分和</strong>，再合并</td>
          <td>✅ 可下推，总工作量和不分片相当</td>
        </tr>
        <tr>
          <td>跨片 <code>COUNT(DISTINCT)</code></td>
          <td>去重依赖全局视图，<strong>没法下推</strong></td>
          <td>❌ 要把明细拉回来去重</td>
        </tr>
        <tr>
          <td>跨片 <code>JOIN</code></td>
          <td>应用层拼装，或冗余字段</td>
          <td>❌ 本质是 N+1（见第 7 章）</td>
        </tr>
        <tr>
          <td>全局排序 + 分页</td>
          <td>各片排本片的，再归并</td>
          <td>❌ 代价 × 分片数，且随 offset 增长</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 一句话记住：</strong>分片之后，
      <strong>「能带上分片键的查询」和「带不上的查询」是两个世界</strong>。
      设计分片方案时真正要做的功课，是把业务查询挨个过一遍，
      数清楚<strong>有多少条落不进单一分片</strong>。这个数字小，方案才成立。
    </div>

    <h2 class="section-title">🆔 全局唯一 ID</h2>
    <div class="section-content">
      <p>分片之后，单库的自增主键不能用了 —— 每个分片都会从 1 开始数，直接冲突。
      这是分片带来的第一个必须解决的问题。</p>
    </div>

    <pre class="code-block">{{ idSchemes }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>是否递增</th><th>单点风险</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>数据库自增</td>
          <td>✅ 严格递增</td>
          <td>❌ 那个中心库是单点也是瓶颈</td>
          <td>量小，或配合号段模式</td>
        </tr>
        <tr>
          <td>号段模式</td>
          <td>✅ 趋势递增</td>
          <td>⚠️ 仍依赖中心库，但压力降到千分之一</td>
          <td>✅ 中小规模的主力方案</td>
        </tr>
        <tr>
          <td>雪花算法</td>
          <td>✅ 趋势递增</td>
          <td>✅ 无中心依赖</td>
          <td>✅ 大规模分片系统的标配</td>
        </tr>
        <tr>
          <td>UUID / 随机串</td>
          <td>❌ 完全随机</td>
          <td>✅ 无依赖</td>
          <td>❌ 见下方警告</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 为什么不用 UUID 做主键：</strong>
      这正好接上第 2 章的「页分裂」和第 5 章的「主键宽度」——
      随机 UUID 插入会导致<strong>页填充率掉到七成、索引凭空膨胀 1.4 倍</strong>（实测数据），
      而且 36 字节的主键会<strong>复制进每一个二级索引</strong>。
      ID 生成方案要同时满足「唯一」和「对 B+ 树友好」，
      <strong>趋势递增</strong>这个性质比很多人以为的重要得多。
    </div>

    <h2 class="section-title">⚠️ 分片之后新长出来的问题</h2>
    <table class="data-table">
      <thead>
        <tr><th>新问题</th><th>为什么会出现</th><th>常见解法</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>分布式事务</td>
          <td>一次操作要写多个分片，本地事务管不了</td>
          <td>尽量<strong>让一个事务只落一片</strong>（按分片键设计业务）；实在不行用最终一致 + 补偿</td>
        </tr>
        <tr>
          <td>扩容迁移</td>
          <td>数据要重新分布</td>
          <td>预分片 + 双写（新老库同时写，跑完对账后切读）</td>
        </tr>
        <tr>
          <td>全局唯一约束</td>
          <td>唯一索引只在单分片内生效</td>
          <td>把唯一键<strong>也做成分片键</strong>（如手机号分片），或用独立的去重服务</td>
        </tr>
        <tr>
          <td>查询复杂度</td>
          <td>本来一条 SQL 的事，现在要写路由 + 归并 + 分页</td>
          <td>用中间件（ShardingSphere 等），但要知道它做了什么、代价在哪</td>
        </tr>
        <tr>
          <td>运维与排查</td>
          <td>问题从「一个库」变成「N 个库」</td>
          <td>统一监控、统一慢日志、统一备份 —— 这些不能等出事了再补</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 双写迁移的标准流程</strong>（成倍扩容时用）：
      ① 新老结构并存，<strong>写操作同时写两边</strong>，读仍然走老 →
      ② 后台把历史数据<strong>按批次搬过去</strong>（限速、可重入）→
      ③ <strong>对账</strong>，比对两边数据是否一致 →
      ④ 灰度把<strong>读切到新库</strong>，出问题立刻切回 →
      ⑤ 观察稳定后<strong>停掉双写</strong>，下线老库。
      <strong>每一步都必须可回滚</strong>，这就是为什么分片方案「不可逆」是相对的、
      但「过程必须可控」是绝对的。
    </div>

    <div class="highlight-box">
      <strong>💡 延伸：</strong>跨片聚合本身就很贵。如果业务能接受分钟级或 T+1 的延迟，
      可以把聚合结果预计算到结果表，查询时不再扫所有分片 —— 见第 ⑫ 章「预聚合与结果表」。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 分库分表是把一个问题换成一堆更难的问题。<strong>先证明你非分不可</strong>。</p>
      <p>· 真正的信号是「写不进去」「维护不动」，<strong>不是「单表行数大」</strong>。</p>
      <p>· 先垂直（拆库、拆宽表），再水平 —— 垂直那步常被跳过，代价最小。</p>
      <p>· <strong>分片键是最重要的决定</strong>：选之前把主要查询列一遍，看有多少能落进单一分片。</p>
      <p>· 取模路由扩容时几乎要搬光数据；预分片 / 一致性 hash 加一台只搬 ~1/(N+1)，
      但翻倍扩容三者都是 50% —— 预分片真正的价值是<strong>可控</strong>。</p>
      <p>· 分片后深分页代价 × 分片数，<strong>连续翻页（游标）基本是唯一可用的分页方式</strong>。</p>
      <p>· 全局 ID 要同时满足唯一和<strong>趋势递增</strong>；不要用 UUID 做主键。</p>
      <p>下一页：把前面所有手段串起来，走一遍完整的诊断与优化流程。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const idSchemes = `-- 方案 1：数据库自增（单库时代）
--   优点：简单、严格递增
--   分片后：必须集中到一个库取号 -> 那个库成了单点, 也是性能瓶颈

-- 方案 2：号段模式（一次取一批, 在内存里发号）
UPDATE id_alloc SET max_id = max_id + 1000 WHERE biz = 'order';
SELECT max_id FROM id_alloc WHERE biz = 'order';
--   优点：取号压力降到 1/1000, 从"每次一次往返"变成"每千次一次"
--   缺点：服务重启会浪费一段号；中心库仍是依赖（可用多实例 + 步长错开缓解）

-- 方案 3：雪花算法 Snowflake —— 分片系统的标配
--   | 1 bit 符号 | 41 bit 毫秒时间戳 | 10 bit 机器号 | 12 bit 序列号 |
--   单机每毫秒可产生 4096 个, 全局唯一, 且整体趋势递增
--   代价：依赖机器时钟不能回拨（回拨要拒绝发号或等待）；机器号要分配好

-- 对比：UUID v4
--   '9f2b8c41-...'  全局唯一、无依赖, 但完全随机
--   -> 随机主键插入导致页分裂, 索引膨胀约 1.4 倍（见第 2 章实测）
--   -> 36 字节主键会被复制进每一个二级索引（见第 5 章）
`

const shardRouting = `// ============ 路由算法：迁移率 + 数据分布 ============
// 用真实的哈希和 10 万个 key 实测, 不靠估算。
const KEYS = 100000
const LOGICAL = 1024          // 预分片的逻辑分片数
const OLD_SHARDS = 4          // 预分片的起始机器数

function hash32(s) {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  // 雪崩混合。FNV 处理 "node0#13" 这种只差一两个字符的串时, 高位会
  // 聚成等差数列 —— 直接拿来当环坐标用会严重倾斜。补一轮 murmur3
  // 的 fmix32 把每一位彻底打散（真实实现用 MD5/MurmurHash 也是这个道理）。
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}
function keyOf(i) { return 'key-' + i }

// ---- A. 取模路由 ----
function modRoute(i, n) { return hash32(keyOf(i)) % n }

// ---- B. 一致性 hash（每个物理机在环上撒 vnodes 个虚拟节点） ----
function buildRing(n, vnodes) {
  const ring = []
  for (let s = 0; s < n; s++) {
    for (let v = 0; v < vnodes; v++) {
      ring.push({ h: hash32('node' + s + '#' + v), node: s })
    }
  }
  ring.sort(function (a, b) { return a.h - b.h })
  return ring
}
function ringRoute(ring, i) {
  const h = hash32(keyOf(i))
  let lo = 0, hi = ring.length - 1, ans = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (ring[mid].h >= h) { ans = mid; hi = mid - 1 } else { lo = mid + 1 }
  }
  if (ans === -1) ans = 0            // 越过最后一个节点 -> 绕回第一个
  return ring[ans].node
}

// ---- C. 预分片：key 先落到 1024 个逻辑片, 逻辑片再按"归属表"分给机器 ----
// 关键: 这张归属表是**你定的策略**, 不是哈希算出来的。
// 下面这个策略 = "新机器从每台老机器的尾部各切一段"。
function preOwner(lid, n) {
  const oldBlock = LOGICAL / OLD_SHARDS        // 4 台时每台 256 个逻辑片
  const owner = Math.floor(lid / oldBlock)     // 这个逻辑片本来属于哪台
  if (n <= OLD_SHARDS) return owner
  const offset = lid - owner * oldBlock        // 块内偏移
  const keep = LOGICAL / n                     // 扩容后每台应保留多少
  if (offset < keep) return owner              // 前段: 老机器自己留着
  const tailSize = oldBlock - keep             // 每台要让出多少
  const newCount = n - OLD_SHARDS              // 要安置几台新机器
  const idx = Math.floor((offset - keep) / (tailSize / newCount))
  return OLD_SHARDS + Math.min(idx, newCount - 1)
}
function preRoute(i, n) { return preOwner(hash32(keyOf(i)) % LOGICAL, n) }

function pct(x) { return (x * 100).toFixed(0) + '%' }

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 从 from 台扩到 to 台, 有多少比例的数据换了归属
function migrate(routeFn, from, to) {
  let moved = 0
  for (let i = 0; i < KEYS; i++) if (routeFn(i, from) !== routeFn(i, to)) moved++
  return moved / KEYS
}
function migrateRing(vnodes, from, to) {
  const r1 = buildRing(from, vnodes)
  const r2 = buildRing(to, vnodes)
  let moved = 0
  for (let i = 0; i < KEYS; i++) if (ringRoute(r1, i) !== ringRoute(r2, i)) moved++
  return moved / KEYS
}
function distOf(routeFn, n) {
  const c = new Array(n).fill(0)
  for (let i = 0; i < KEYS; i++) c[routeFn(i, n)]++
  return c
}

const SCENARIOS = [
  { from: 4, to: 5, label: '4 台 -> 5 台（加一台）' },
  { from: 4, to: 6, label: '4 台 -> 6 台（加两台）' },
  { from: 4, to: 8, label: '4 台 -> 8 台（翻倍）' },
]

log('① 扩容时要搬走多少数据（' + KEYS.toLocaleString() + ' 个 key 实测）')
log('')
log(pad('扩容动作', 24) + pad('取模 hash%N', 16) +
    pad('一致性 hash', 16) + '预分片 1024')
log('-'.repeat(76))
for (const sc of SCENARIOS) {
  log(pad(sc.label, 24) +
      pad(pct(migrate(modRoute, sc.from, sc.to)), 16) +
      pad(pct(migrateRing(150, sc.from, sc.to)), 16) +
      pct(migrate(preRoute, sc.from, sc.to)))
}
log('')
log('👉 看第一行: 取模要搬走 80%, 也就是说加一台机器,')
log('   几乎整个库都要重新分布一次。这是取模路由最致命的缺陷。')
log('')
log('👉 再看第三行: 翻倍扩容时三者都是 50% 左右 —— 取模在这一行并不吃亏。')
log('   取模真正吃亏的是"加一台"这种两个数互质的情形（80%）。')
log('   所以取模的问题不是"扩容会慢一点", 而是"加一台机器几乎')
log('   等于把分片方案重做一遍"。')
log('')
log('👉 那为什么还要留取模? 因为它的分布最省心(看表 ②)。')
log('   工程上的常见组合是: 用预分片拿到"可控"和"好分布", 而不是用取模。')
log('')

// 一致性 hash 的分布：虚拟节点数量的影响
const dMod = distOf(modRoute, 4)

const ring1 = buildRing(4, 1)
const dRing1 = new Array(4).fill(0)
for (let i = 0; i < KEYS; i++) dRing1[ringRoute(ring1, i)]++

const ring150 = buildRing(4, 150)
const dRing150 = new Array(4).fill(0)
for (let i = 0; i < KEYS; i++) dRing150[ringRoute(ring150, i)]++

function ratio(d) { return (Math.max.apply(null, d) / Math.min.apply(null, d)).toFixed(2) + 'x' }

log('② 数据分布得均不均匀（4 台机器）')
log('')
log(pad('方案', 30) + pad('机器 1', 12) + pad('机器 2', 12) +
    pad('机器 3', 12) + pad('机器 4', 12) + '最多/最少')
log('-'.repeat(90))
log(pad('取模 hash%4', 30) +
    dMod.map(function (x) { return pad(x.toLocaleString(), 12) }).join('') + ratio(dMod))
log(pad('一致性 hash（1 个虚拟节点/台）', 30) +
    dRing1.map(function (x) { return pad(x.toLocaleString(), 12) }).join('') + ratio(dRing1))
log(pad('一致性 hash（150 个/台）', 30) +
    dRing150.map(function (x) { return pad(x.toLocaleString(), 12) }).join('') + ratio(dRing150))
log('')
log('👉 取模天然均匀（1.01 倍）—— 代价全在扩容那边（看表 ①）。')
log('')
log('👉 一致性 hash 只放 1 个点/台时倾斜到 2.26 倍:')
log('   4 个点随机撒在环上, 弧长完全看运气。一个分片扛住两倍多流量,')
log('   扩容加了一台, 结果最重的那片还是最重 —— 等于白扩。')
log('')
log('👉 加虚拟节点（每台在环上放 150 个点）后倾斜回落到 1.25 倍 ——')
log('   点数一多, 随机涨落被平均掉。所以"一致性 hash"这五个字里,')
log('   真正干活的是虚拟节点, 不是环。')
log('')
log('👉 三者的取舍:')
log('   取模      -> 分布最好, 但扩容代价最大, 且搬哪些数据你完全说了不算')
log('   一致 hash -> 扩容友好, 但必须配虚拟节点, 且环的维护有额外复杂度')
log('   预分片    -> 扩容友好 + 完全可控, 代价是要自己维护一张归属表')
log('')
log('👉 注意预分片那一列不是哈希算出来的 —— 20%、33%、50% 完全由')
log('   "新机器从老机器尾巴上切多少"这个策略决定。你能预先把归属表算好、')
log('   分批发、限速、对账、随时回滚。生产环境里,"可控"常常比"快"更值钱。')
`
const crossShardPaging = `// 分片后「全局按时间倒序取前 20 条」的代价
const SHARDS = 4
const SIZE = 20            // 每页 20 条

// 不分片: 跳过 offset 行, 取 size 行
function rowsNoShard(offset) { return offset + SIZE }

// 分片 + 跳过式分页: 每片都不知道别人有多少"更靠前"的数据,
// 所以每片都得取 offset+size 行回来, 应用层再归并
function rowsSkipPaging(offset) { return SHARDS * (offset + SIZE) }

// 分片 + 游标分页: 带上"上一页最后一条"的排序值,
// 每片只取比它更靠后的 size 行 -> 和 offset 完全无关
function rowsCursorPaging() { return SHARDS * SIZE }

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('查询: 按 created_at 倒序, 取第 N 条之后的 20 条')
log('')
log(pad('翻到第几条', 16) + pad('不分片', 16) + pad('4 片·跳过式', 18) + '4 片·游标')
log('-'.repeat(68))
for (const off of [0, 1000, 10000, 100000]) {
  log(pad(off.toLocaleString(), 16) +
      pad(rowsNoShard(off).toLocaleString(), 16) +
      pad(rowsSkipPaging(off).toLocaleString(), 18) +
      rowsCursorPaging().toLocaleString())
}
log('')
log('👉 看"跳过式"这一列: 它正好是"不分片"那一列的 4 倍 —— 分片数。')
log('   因为每一片都必须把前 N 条也读出来（它不知道别片有没有更新的）。')
log('')
log('👉 更糟的是这个倍数和 offset 相乘: 翻到第 10 万条时,')
log('   不分片要处理 10 万行, 分 4 片就要处理 40 万行。')
log('   分片把深分页的代价又放大了一整个数量级。')
log('')
log('👉 看"游标"这一列: 一个常数 80。它不"跳过"任何数据,')
log('   而是靠排序值直接定位起点 —— 于是 offset 再大也不影响代价。')
log('   分片系统里, 这基本是唯一还能用的分页方式。')
`
</script>
