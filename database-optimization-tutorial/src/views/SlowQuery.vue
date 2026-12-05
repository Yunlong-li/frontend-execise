<template>
  <div>
    <h1 class="page-title">慢查询定位与改写</h1>
    <p class="page-subtitle">慢日志 · 按总耗时排序 · 深分页 · 子查询改写 · 批量写入</p>

    <h2 class="section-title">🔍 第一步：先找到它，别猜</h2>
    <div class="section-content">
      <p>性能问题最常见的失败模式不是「不会优化」，而是<strong>优化错了对象</strong> ——
      凭感觉猜一条 SQL 改半天，真正拖垮系统的那个查询根本没被看见。</p>
      <p>慢查询日志就是用来消除这种猜测的。打开它，让数据库自己告诉你谁最慢。</p>
    </div>

    <pre class="code-block">{{ slowLogConfig }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>配置项</th><th>作用</th><th>怎么设</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>slow_query_log</code></td>
          <td>是否开启慢日志</td>
          <td>生产一定要开，开销很小</td>
        </tr>
        <tr>
          <td><code>long_query_time</code></td>
          <td>超过多少秒算慢</td>
          <td>从 <code>1</code> 秒起步排查；稳定后调到 <code>0.1</code> 继续压</td>
        </tr>
        <tr>
          <td><code>log_queries_not_using_indexes</code></td>
          <td>把没走索引的也记下来</td>
          <td>⚠️ 谨慎开：小表也全是全扫，日志会被刷爆</td>
        </tr>
        <tr>
          <td><code>min_examined_row_limit</code></td>
          <td>扫描行数少于这个值就忽略</td>
          <td>设成 100 之类，滤掉噪音</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 慢日志只给「单次超过阈值」的查询：</strong>很多数据库还提供
      <code>performance_schema</code> / <code>pg_stat_statements</code> 这类<strong>聚合统计</strong>，
      能把同一条 SQL 的执行次数和总耗时都算出来。<strong>优先用聚合统计</strong>，
      因为下一页要讲的坑正在这里。
    </div>

    <h2 class="section-title">🎯 第二步：按「总耗时」排序，不是按单次最慢</h2>
    <div class="section-content">
      <p>看到一条 12 秒的查询，人的本能是先去救它。但这经常是错的 ——
      <strong>一条偶尔跑一次的 12 秒报表，对系统的影响可能远小于一条每秒跑几千次、每次 0.3 秒的查询</strong>。
      前者占用 12 秒，后者每天占用几百万秒。</p>
      <p>正确的排序依据是 <strong>总耗时 = 执行次数 × 平均耗时</strong>。</p>
    </div>

    <CodeRunner :initial-code="slowLogRanking" />

    <div class="highlight-box error">
      <strong>❌ 结论：</strong>优化要按<strong>总耗时</strong>排序。一条「平均才 0.32 秒」的查询
      如果每秒跑几千次，它才是真正的元凶 —— 而且它永远不会出现在只按单次排序的榜单前列。
    </div>

    <h2 class="section-title">🐌 第三步：最常见的改写 —— 深分页</h2>
    <div class="section-content">
      <p>分页查询写起来最自然的就是 <code>LIMIT offset, size</code>。但它的代价和
      <strong>offset 成正比</strong>：要取第 100 万条之后的 20 条，数据库必须先把前面
      100 万条<strong>全部读出来再丢掉</strong>。</p>
      <p>这在「翻到第 3 页」时完全没问题，在「翻到第 5 万页」时就是灾难。
      三种写法的代价差别极大：</p>
    </div>

    <CodeRunner :initial-code="deepPaging" />

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>SQL 形态</th><th>适用场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>A 直接 LIMIT</td>
          <td><code>LIMIT 1000000, 20</code></td>
          <td>只在 offset 小的时候能用</td>
        </tr>
        <tr>
          <td>B 延迟关联</td>
          <td>子查询先取 id，再 JOIN 回表</td>
          <td>✅ 必须支持「跳到任意页」时的标准解法</td>
        </tr>
        <tr>
          <td>C 游标 / keyset</td>
          <td><code>WHERE id &gt; 上次最后一条 ORDER BY id LIMIT 20</code></td>
          <td>✅ 无限下拉、滚动加载的首选，代价恒定</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 关键差别：</strong>写法 B 之所以快，是因为子查询<strong>只读索引</strong>
      （<code>SELECT id</code> 是覆盖索引，不碰数据行），所以「丢掉前 100 万条」的代价
      从「读 100 万个数据页」降到了「读 2000 个索引页」。写法 C 更彻底 ——
      靠主键直接定位，压根不需要丢弃。
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 写法 C 的限制：</strong>它要求<strong>排序键唯一且单调</strong>，而且
      <strong>不能跳页</strong>（只能「下一页」）。所以后台管理系统需要页码跳转时，
      还是得用 B。这两个不是替代关系，是两种场景。
    </div>

    <h2 class="section-title">✂️ 其它高频改写</h2>
    <table class="data-table">
      <thead>
        <tr><th>原写法</th><th>问题</th><th>改成</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>WHERE id IN (SELECT ...)</code></td>
          <td>早期版本会物化子查询；某些情况无法用索引</td>
          <td><code>JOIN</code> 或 <code>EXISTS</code>，看执行计划定</td>
        </tr>
        <tr>
          <td><code>WHERE a = 1 OR b = 2</code></td>
          <td>OR 两边都要能用索引，否则全扫</td>
          <td><code>a = 1 UNION ALL b = 2</code></td>
        </tr>
        <tr>
          <td><code>WHERE id IN (1,2,3,...上千个)</code></td>
          <td>SQL 超长、解析慢、执行计划不稳定</td>
          <td>建临时表 JOIN，或分批查</td>
        </tr>
        <tr>
          <td>逐条 <code>INSERT</code> 循环</td>
          <td>N 次网络往返 + N 次事务提交</td>
          <td>批量多值插入 / <code>LOAD DATA</code></td>
        </tr>
        <tr>
          <td>大事务里夹着查询</td>
          <td>锁持有时间被拉长，undo 膨胀</td>
          <td>拆小事务，查询挪到事务外</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🔢 COUNT(*) 的两个真相</h2>
    <div class="section-content">
      <p><strong>真相一：<code>COUNT(*)</code> 和 <code>COUNT(1)</code> 一样快</strong>，
      <code>COUNT(列名)</code> 反而更慢（要判断该列是否为 NULL）。
      纠结写哪个是纯粹的迷信，优化器早就把它们归一化了。</p>
      <p><strong>真相二：真正慢的是「没有 WHERE 的 COUNT」</strong>。
      InnoDB 不像 MyISAM 那样存了一个总行数，它必须<strong>真的扫一遍索引</strong>去数。
      所以 <code>SELECT COUNT(*) FROM 千万级大表</code> 慢是必然的，跟写法无关。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 那怎么办：</strong>如果产品要显示「共 12,345 条」，
      可以① 用近似值（<code>EXPLAIN</code> 的 rows 就是个估算）；
      ② 维护一张计数表，增删时同步更新；③ 干脆去掉总数，只保留「上一页/下一页」。
      <strong>先问清楚这个数字真的需要精确吗</strong> —— 很多时候答案是不需要。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 先开慢日志，用数据定位，别猜。</p>
      <p>· 排序依据是<strong>总耗时 = 次数 × 平均耗时</strong>，不是单次最慢。</p>
      <p>· 深分页三解法：直接 LIMIT（小 offset）→ 延迟关联（要跳页）→ 游标（无限下拉）。</p>
      <p>· OR 拆 UNION、大 IN 建临时表、逐条写改批量。</p>
      <p>· <code>COUNT(*)</code> 写法不重要；无 WHERE 的 COUNT 慢是 InnoDB 的固有代价。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const slowLogConfig = `-- 运行时开启（改配置文件更持久，重启不丢）
SET GLOBAL slow_query_log = ON;
SET GLOBAL long_query_time = 0.1;          -- 超过 100ms 就记
SET GLOBAL log_queries_not_using_indexes = OFF;
SET GLOBAL min_examined_row_limit = 100;   -- 扫描少于 100 行不记，滤掉噪音

-- 慢日志长这样（简化）：
-- # Query_time: 3.201  Lock_time: 0.000  Rows_sent: 20  Rows_examined: 1000020
-- SELECT * FROM orders ORDER BY created_at DESC LIMIT 1000000, 20;
--               ^^^^^            ^^^^^^^^^^^
--             执行耗时            扫描了 100 万行，只返回 20 行 —— 这个比值就是线索

-- 汇总分析（按总耗时排序）
mysqldumpslow -s t -t 20 /var/log/mysql/slow.log

-- 更好的选择：聚合统计（同一条 SQL 合并计数）
SELECT digest_text, count_star, sum_timer_wait/1e9 AS total_s
FROM performance_schema.events_statements_summary_by_digest
ORDER BY sum_timer_wait DESC LIMIT 20;
`

const slowLogRanking = `// 一批慢 SQL 的统计：执行次数 + 平均耗时
const QUERIES = [
  { sql: 'SELECT * FROM orders WHERE user_id = ?',           count: 2000000, avg: 0.32 },
  { sql: 'SELECT * FROM orders ORDER BY created_at DESC LIMIT 20', count: 86000,  avg: 2.10 },
  { sql: 'UPDATE inventory SET stock = stock - 1 WHERE sku = ?', count: 430000, avg: 0.08 },
  { sql: 'SELECT COUNT(*) FROM logs WHERE level = "ERROR"',  count: 12,      avg: 12.40 },
  { sql: 'SELECT * FROM users WHERE email LIKE "%@qq.com"',  count: 3100,    avg: 1.65 },
  { sql: 'DELETE FROM sessions WHERE expires_at < NOW()',    count: 2880,    avg: 0.90 },
]

for (const q of QUERIES) q.total = q.count * q.avg

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 总耗时用人类好读的单位：超过一小时就换成小时
function human(seconds) {
  return seconds >= 3600
    ? (seconds / 3600).toFixed(1) + ' h'
    : Math.round(seconds) + ' s'
}

function show(title, list) {
  log(title)
  log(pad('排名', 7) + pad('平均耗时', 12) + pad('执行次数', 13) +
      pad('总耗时', 13) + 'SQL')
  log('-'.repeat(96))
  for (let i = 0; i < list.length; i++) {
    const q = list[i]
    log(pad(i + 1, 7) + pad(q.avg.toFixed(2) + ' s', 12) +
        pad(q.count.toLocaleString(), 13) +
        pad(human(q.total), 13) + q.sql)
  }
  log('')
}

const byAvg = QUERIES.slice().sort(function (a, b) { return b.avg - a.avg })
const byTotal = QUERIES.slice().sort(function (a, b) { return b.total - a.total })

show('① 按「平均耗时」排序（直觉会这么排）:', byAvg)
show('② 按「总耗时 = 次数 x 平均」排序（应该这么排）:', byTotal)

log('👉 按平均耗时排，榜首是那条 12.4 秒的日志统计 —— 但它总共只跑了 12 次,')
log('   累计占用 ' + human(byAvg[0].total) + '。救它，收益很小。')
log('')
log('👉 按总耗时排，榜首换成了一条「平均只要 0.32 秒」的查询 —— ')
log('   它跑了 200 万次，累计占用 ' + human(byTotal[0].total) + ' 的数据库时间。')
log('   这才是真正该先动的那条。')
log('')
log('👉 注意 byTotal[0] 的写法: 单看平均值它排在倒数第二, 一点不起眼。')
log('   这就是为什么只按「单次最慢」排序的优化, 经常会错过真正的瓶颈。')
`

const deepPaging = `// 深分页三种写法的页读次数模型
const ROWS_PER_DATA_PAGE = 120   // 一个数据页装多少行
const IDS_PER_INDEX_PAGE = 500   // 一个索引页装多少个主键
const TREE_HEIGHT = 3

function costA(offset, size) {
  // 直接 LIMIT offset, size: 主键顺序扫过 offset 行, 全部读出来再丢掉
  return TREE_HEIGHT + Math.ceil((offset + size) / ROWS_PER_DATA_PAGE)
}
function costB(offset, size) {
  // 延迟关联: 子查询只读主键(覆盖索引), 丢掉 offset 个 id 的代价小得多,
  // 然后只对最终 size 行回表
  return TREE_HEIGHT + Math.ceil((offset + size) / IDS_PER_INDEX_PAGE) + size
}
function costC(offset, size) {
  // 游标: 靠主键直接定位到起点, 只读真正要的那一页
  return TREE_HEIGHT + Math.ceil(size / ROWS_PER_DATA_PAGE)
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const SIZES = [10000, 100000, 1000000, 5000000]

log('查询: SELECT * FROM orders ORDER BY id LIMIT offset, 20')
log('表 1000 万行。下面是三种写法各自要读的页数：')
log('')
log(pad('offset', 14) + pad('A 直接 LIMIT', 16) + pad('B 延迟关联', 16) + 'C 游标')
log('-'.repeat(62))
for (const off of SIZES) {
  log(pad(off.toLocaleString(), 14) +
      pad(costA(off, 20).toLocaleString(), 16) +
      pad(costB(off, 20).toLocaleString(), 16) +
      costC(off, 20).toLocaleString())
}
log('')
log('👉 看 A 列: offset 变成 500 倍(10k -> 5M), 代价也几乎变成 500 倍 —— ')
log('   线性增长。翻到越后面越慢, 而且慢得没有上限。')
log('')
log('👉 看 B 列: 也随 offset 增长, 但斜率小得多。因为子查询只读索引')
log('   (SELECT id 是覆盖索引, 不碰数据页), 一个索引页能装下 500 个 id,')
log('   而行数据一页只能装 120 行 —— 差的就是这个比例。')
log('')
log('👉 看 C 列: 一个常数。它压根不需要"丢掉前 N 条", 靠主键直接定位。')
log('   代价的差别不是"快一点", 是"有没有上限"的区别。')
`
</script>
