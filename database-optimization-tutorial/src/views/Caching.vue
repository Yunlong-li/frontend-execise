<template>
  <div>
    <h1 class="page-title">缓存与读写分离</h1>
    <p class="page-subtitle">Cache Aside · 双写顺序 · 缓存一致性 · 主从复制 · 写后读的坑</p>

    <h2 class="section-title">🤔 先泼一盆冷水</h2>
    <div class="section-content">
      <p>前面九章都在讲<strong>「怎么让数据库自己变快」</strong>。缓存和读写分离是另一类手段：
      <strong>绕过数据库</strong>。</p>
      <p>它们的效果立竿见影，但代价是<strong>引入一个新的、更难的一致性面</strong>。
      所以这里的态度应该是：<strong>先把索引和 SQL 榨干，再考虑它们</strong>。
      用缓存去救一个没建索引的查询，等于用止痛药治骨折。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 一个常被忽略的顺序：</strong>加缓存之前先问一句
      「这个查询优化到极限了吗？」一条走覆盖索引的查询只要 0.3ms，
      加一层缓存的收益很小，却要付出数据一致性的成本 ——
      这笔账经常是亏的。
    </div>

    <h2 class="section-title">📖 Cache Aside：标准姿势</h2>
    <div class="section-content">
      <p>最常用的缓存模式叫 <strong>Cache Aside（旁路缓存）</strong>，
      规则只有三条，但每条都有讲究：</p>
      <p><strong>读：</strong>先读缓存，命中就返回；未命中就查数据库，然后<strong>写回缓存</strong>。</p>
      <p><strong>写：</strong>先<strong>更新数据库</strong>，然后<strong>删除缓存</strong>（不是更新缓存）。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>答案</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>先更库还是先删缓存？</td>
          <td><strong>先更库，再删缓存</strong></td>
          <td>见下面的时序推演：反过来做，脏数据窗口大得多</td>
        </tr>
        <tr>
          <td>删缓存还是更新缓存？</td>
          <td><strong>删</strong></td>
          <td>并发写的顺序无法保证，更新缓存可能把旧值盖在新值上；删除是幂等的</td>
        </tr>
        <tr>
          <td>缓存要不要设 TTL？</td>
          <td><strong>必须设</strong></td>
          <td>它是最后一道兜底 —— 把任何一致性漏洞限制在有限时间内</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🚀 亲手跑一遍：三种双写顺序，哪种会脏</h2>
    <div class="section-content">
      <p>把并发读写按不同顺序交错，逐步打印缓存和数据库里的值。
      注意看最后一行的<strong>缓存和数据库是否一致</strong>。</p>
    </div>

    <CodeRunner :initial-code="cacheAsideTiming" />

    <div class="highlight-box success">
      <strong>✅ 为什么「先更库再删缓存」更好：</strong>
      反过来的做法里，<strong>从「删除缓存」到「更新完成」之间的整个窗口</strong>，
      任何一个读请求都会把旧值写回缓存。而正确顺序下，
      要出问题需要<strong>读请求恰好在「查完库」和「写回缓存」之间被写入操作插进来</strong> ——
      这个窗口窄得多，概率低得多。
    </div>

    <div class="highlight-box error">
      <strong>❌ 但方案 C 说明了重点：没有银弹。</strong>「先更库再删缓存」在极端交错下
      <strong>仍然会脏</strong>。所以工程上的正确答案不是一个完美的顺序，
      而是：<strong>选一个窗口最小的顺序 + 给缓存设 TTL 兜底 + 关键数据接受最终一致</strong>。
      追求「绝对强一致」的缓存方案，最后的复杂度往往比不用缓存还高。
    </div>

    <div class="highlight-box">
      <strong>💡 顺带一提：</strong>缓存穿透（查不存在的 key）、击穿（热点 key 过期瞬间）、
      雪崩（大批 key 同时过期）这三类问题的具体对策，
      在 <code>redis-tutorial</code> 里有完整讲解，这里不重复 ——
      那些属于「缓存怎么用」的问题，本章关心的是「缓存和数据库怎么配合」。
    </div>

    <h2 class="section-title">🔁 主从复制：从库是怎么追上主库的</h2>
    <div class="state-diagram">
      <div class="state-box fulfilled">主库<br />写 binlog</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">从库 IO 线程<br />拉取并落盘 relay log</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">从库 SQL 线程<br />回放 relay log</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">从库数据可用</div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>复制模式</th><th>行为</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td>异步（默认）</td><td>主库提交完立刻返回，不等从库</td><td>主库挂了可能丢最后一段数据；从库必然有延迟</td></tr>
        <tr><td>半同步</td><td>至少一个从库<strong>收下</strong> binlog 才返回</td><td>写入延迟增加约 1 个 RTT；仍然不保证已回放</td></tr>
        <tr><td>组复制 / 强同步</td><td>多数派确认才算提交</td><td>延迟显著增加，架构复杂</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 注意半同步的「收下」不等于「回放完」：</strong>
      半同步只保证从库<strong>收到了日志并落盘</strong>，
      它可能还没执行 —— 所以「写后立刻读从库读到旧值」在半同步下<strong>依然会发生</strong>。
      要彻底避免，得用「等待指定 GTID 回放完成」这类机制。
    </div>

    <h2 class="section-title">🐛 读写分离最经典的坑：写后立即读</h2>
    <div class="section-content">
      <p>读写分离的规则是「写走主库，读走从库」。但只要复制有延迟，
      <strong>「刚写完就查」这个再正常不过的操作就会读到旧数据</strong>。</p>
      <p>用户看到的症状是：<strong>提交表单后页面没变化，刷新一下又有了</strong> ——
      或者更糟，「保存成功了，但列表里没有新数据」。</p>
    </div>

    <CodeRunner :initial-code="replicationLag" />

    <table class="data-table">
      <thead>
        <tr><th>对策</th><th>怎么做</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>写后读主库</td>
          <td>写操作后给会话打标记，N 秒内的读都走主库</td>
          <td>✅ 最常用。简单有效，代价是主库多扛一点读</td>
        </tr>
        <tr>
          <td>等待回放位点</td>
          <td>读之前等「从库 GTID 追上主库刚才的位点」</td>
          <td>✅ 精确，但会阻塞；要设超时兜底</td>
        </tr>
        <tr>
          <td>本地更新</td>
          <td>写入成功后，把新值直接写进本地缓存 / 前端状态</td>
          <td>✅ 体验最好，但要处理缓存与后续读取的关系</td>
        </tr>
        <tr>
          <td>强制所有读走主库</td>
          <td>不用从库了</td>
          <td>❌ 那就白做读写分离了</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 实践建议：</strong>把「写后读主库」做成框架层的默认行为 ——
      <strong>凡是刚发生过写操作的会话，在一个短窗口内（比如 1 秒）读也走主库</strong>。
      这一条能消掉读写分离 90% 的「数据没更新」类客诉。
    </div>

    <div class="highlight-box">
      <strong>💡 延伸：</strong>如果一条查询要 join 很多张表、实时算成本太高，
      可以把计算提前到「结果表」。见第 ⑫ 章「预聚合与结果表」——
      它讲清定时跑批、增量/全量、批次版本与读时兜底。
    </div>

    <h2 class="section-title">🐌 复制延迟为什么会长</h2>
    <table class="data-table">
      <thead>
        <tr><th>原因</th><th>表现</th><th>怎么缓解</th></tr>
      </thead>
      <tbody>
        <tr><td>从库单线程回放</td><td>主库并发写入快，从库串行回放跟不上</td><td>开并行复制（MySQL 5.7+ 按 group commit 并行）</td></tr>
        <tr><td>主库大事务</td><td>一个事务写几十万行，从库要一口气回放完</td><td>大事务拆小；批量操作分批提交</td></tr>
        <tr><td>DDL</td><td>加索引 / 改表在主库跑 10 分钟，从库也要跑 10 分钟</td><td>用 <code>gh-ost</code>/<code>pt-osc</code>，或低峰期做</td></tr>
        <tr><td>从库被读压垮</td><td>从库自己 CPU 打满，回放线程抢不到资源</td><td>给回放留资源；从库扩容</td></tr>
        <tr><td>网络抖动</td><td>binlog 传输慢</td><td>主从同机房；监控延迟</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 必须监控的指标：</strong><code>Seconds_Behind_Master</code>（从库落后主库多少秒）。
      但要注意它<strong>并不总准</strong>（IO 线程断了会显示 NULL，大事务执行中可能虚报）。
      更可靠的是对比主从的 GTID 集合差异。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 缓存和读写分离是<strong>绕过数据库</strong>，不是让数据库变快 —— 先把索引和 SQL 榨干。</p>
      <p>· Cache Aside：<strong>先更新数据库，再删除缓存</strong>；删而不是更新；必须设 TTL 兜底。</p>
      <p>· 没有完美的双写顺序，只有「窗口更小 + TTL 兜底 + 接受最终一致」。</p>
      <p>· 半同步只保证「收到日志」，不保证「已回放」，所以写后读从库仍可能读到旧值。</p>
      <p>· 记住这条：<strong>凡是刚写过的会话，短时间内读也走主库</strong>。</p>
      <p>下一页：当单表怎么优化都扛不住时，才轮到<strong>分库分表</strong>。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const cacheAsideTiming = `// 模拟并发读写对「缓存 + 数据库」的影响。
// A 是写请求，B 是读请求；每个步骤执行后打印两者各自的值。
function simulate(title, steps) {
  const s = { db: 'v0', cache: 'v0', bRead: null }
  log(title)
  log('')
  log(pad('步骤', 6) + pad('谁', 8) + pad('做什么', 30) + pad('数据库', 10) + '缓存')
  log('-'.repeat(70))
  for (let i = 0; i < steps.length; i++) {
    const st = steps[i]
    st.fn(s)
    log(pad(i + 1, 6) + pad(st.who, 8) + pad(st.act, 30) +
        pad(s.db, 10) + (s.cache === null ? '(已删除)' : s.cache))
  }
  const dirty = s.cache !== null && s.cache !== s.db
  log('-'.repeat(70))
  log('最终: 数据库=' + s.db + ', 缓存=' +
      (s.cache === null ? '(空, 下次读会回填新值)' : s.cache) +
      (dirty ? '   ❌ 不一致!' : '   ✅ 一致'))
  log('')
  return dirty
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// ---------- 方案 A：先删缓存，再更新数据库 ----------
simulate('【方案 A】先删缓存 -> 再更新数据库（错误顺序）', [
  { who: 'A 写', act: '删除缓存',              fn: function (s) { s.cache = null } },
  { who: 'B 读', act: '读缓存, 未命中',         fn: function () {} },
  { who: 'B 读', act: '读数据库, 拿到 v0',      fn: function (s) { s.bRead = s.db } },
  { who: 'A 写', act: '更新数据库 -> v1',       fn: function (s) { s.db = 'v1' } },
  { who: 'B 读', act: '把刚读到的 v0 写回缓存',  fn: function (s) { s.cache = s.bRead } },
])

// ---------- 方案 B：先更新数据库，再删缓存 ----------
simulate('【方案 B】先更新数据库 -> 再删缓存（正确顺序）', [
  { who: 'A 写', act: '更新数据库 -> v1',       fn: function (s) { s.db = 'v1' } },
  { who: 'A 写', act: '删除缓存',              fn: function (s) { s.cache = null } },
  { who: 'B 读', act: '读缓存, 未命中',         fn: function () {} },
  { who: 'B 读', act: '读数据库, 拿到 v1',      fn: function (s) { s.bRead = s.db } },
  { who: 'B 读', act: '把 v1 写回缓存',         fn: function (s) { s.cache = s.bRead } },
])

// ---------- 方案 C：正确顺序 + 危险交错 ----------
simulate('【方案 C】正确顺序, 但读请求恰好卡在中间', [
  { who: 'B 读', act: '读缓存, 未命中',         fn: function () {} },
  { who: 'B 读', act: '读数据库, 拿到 v0',      fn: function (s) { s.bRead = s.db } },
  { who: 'A 写', act: '更新数据库 -> v1',       fn: function (s) { s.db = 'v1' } },
  { who: 'A 写', act: '删除缓存',              fn: function (s) { s.cache = null } },
  { who: 'B 读', act: '把刚读到的 v0 写回缓存',  fn: function (s) { s.cache = s.bRead } },
])

log('👉 方案 A 里, 脏数据窗口 = 从"删除缓存"到"更新完成"的整段时间。')
log('   这段时间里任何一次读, 都会把旧值重新灌进缓存。窗口大, 概率高。')
log('')
log('👉 方案 B 里, 要出问题需要 B 在"查完库"之后、"写回缓存"之前,')
log('   恰好被 A 的两次操作完整插入 —— 窗口窄得多, 概率低得多。')
log('')
log('👉 但方案 C 证明了: 正确顺序也挡不住极端交错。')
log('   所以真正的答案不是"找一个完美的顺序", 而是:')
log('   选窗口小的顺序 + 给缓存设 TTL 兜底 + 接受最终一致。')
log('   有了 TTL, 最坏情况也只是"脏一小会儿", 而不是"一直脏下去"。')
`

const replicationLag = `// 写后立即读从库, 有多大概率读到旧数据?
const LAG_MS = 100          // 主从复制延迟: 主库提交到从库回放完成
const READ_MIN = 10         // 用户写完之后, 最快多久发起下一次读
const READ_MAX = 200        // 最慢多久

function staleRate(lag, minGap, maxGap) {
  // 读请求发起的间隔均匀分布在 [minGap, maxGap]
  // 只要这个间隔 < lag, 从库还没回放完, 就会读到旧值
  if (lag <= minGap) return 0
  if (lag >= maxGap) return 1
  return (lag - minGap) / (maxGap - minGap)
}

function pct(x) { return (x * 100).toFixed(0) + '%' }

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('写后读的间隔均匀落在 [' + READ_MIN + ', ' + READ_MAX + '] ms')
log('')
log(pad('复制延迟', 14) + pad('读到旧数据的概率', 20) + '说明')
log('-'.repeat(72))
for (const lag of [0, 20, 50, 100, 200]) {
  const r = staleRate(lag, READ_MIN, READ_MAX)
  let note = '几乎每次读都拿到旧值'
  if (r === 0) note = '延迟低于最快的读, 基本读不到旧值'
  else if (r < 0.1) note = '偶发, 但压测时一定会暴露'
  else if (r < 0.4) note = '已经足够让用户明显感知到'
  else if (r < 1) note = '接近一半, 这是线上客诉的重灾区'
  log(pad(lag + ' ms', 14) + pad(pct(r), 20) + note)
}
log('')
log('👉 延迟 100ms 时, 接近一半的"写后立即读"会读到旧数据。')
log('   注意这不是"偶尔"的问题 —— 它取决于延迟和读间隔的分布,')
log('   在压测(读间隔很短)时概率会飙升。')
log('')
log('👉 而且这个概率是"每次写后读"的概率。一个页面如果写完之后要读 3 次,')
log('   至少要中一次的概率就更高了。')
log('')
log('👉 解法(按性价比排序):')
log('   1. 写后短时间内, 该会话的读也走主库  <- 最常用, 一条规则消掉大部分问题')
log('   2. 写入成功后把新值直接写进本地缓存 / 前端状态')
log('   3. 读之前等从库 GTID 追上指定位点  <- 最精确, 但要设超时兜底')
`
</script>
