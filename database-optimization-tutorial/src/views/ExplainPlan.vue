<template>
  <div>
    <h1 class="page-title">读懂执行计划</h1>
    <p class="page-subtitle">EXPLAIN 逐字段拆解 · type 等级 · Extra 警报 · 优化器为什么选错</p>

    <h2 class="section-title">🤔 EXPLAIN 是在问数据库「你打算怎么做」</h2>
    <div class="section-content">
      <p>你写的是一条 <strong>声明式</strong> SQL：只说「我要什么」，不说「怎么拿」。
      具体走哪个索引、先读哪张表、要不要排序，全是<strong>优化器</strong>替你决定的。</p>
      <p><code>EXPLAIN</code> 就是把优化器的决定打印出来。
      <strong>优化的第一步永远是看执行计划，而不是猜</strong> ——
      因为慢的原因经常和你以为的完全不一样。</p>
    </div>

    <pre class="code-block">{{ basicExplain }}</pre>

    <h2 class="section-title">📊 字段逐个看：哪些必须盯</h2>
    <table class="data-table">
      <thead>
        <tr><th>字段</th><th>含义</th><th>要关注什么</th></tr>
      </thead>
      <tbody>
        <tr><td><code>type</code></td><td>访问类型（怎么找到行的）</td><td><strong>最重要</strong>。出现 <code>ALL</code> 就要警觉</td></tr>
        <tr><td><code>key</code></td><td>实际用了哪个索引</td><td><code>NULL</code> = 没走索引</td></tr>
        <tr><td><code>possible_keys</code></td><td>理论上可用的索引</td><td>有候选却没用，说明优化器算过账觉得不划算</td></tr>
        <tr><td><code>key_len</code></td><td>实际用了索引的多少字节</td><td>联合索引用了几列，反推出来</td></tr>
        <tr><td><code>rows</code></td><td>预估要扫多少行</td><td><strong>估算值</strong>，注意它可能错得离谱</td></tr>
        <tr><td><code>filtered</code></td><td>预估过滤后剩百分之几</td><td>和 <code>rows</code> 相乘才是真正返回的行数</td></tr>
        <tr><td><code>Extra</code></td><td>额外信息</td><td><strong>第二个最重要</strong>。里面有各种警报</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">📈 type 等级：从最好到最差</h2>
    <div class="state-diagram">
      <div class="state-box fulfilled">const</div>
      <span class="state-arrow">&gt;</span>
      <div class="state-box fulfilled">eq_ref</div>
      <span class="state-arrow">&gt;</span>
      <div class="state-box fulfilled">ref</div>
      <span class="state-arrow">&gt;</span>
      <div class="state-box pending">range</div>
      <span class="state-arrow">&gt;</span>
      <div class="state-box pending">index</div>
      <span class="state-arrow">&gt;</span>
      <div class="state-box rejected">ALL</div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>type</th><th>含义</th><th>典型场景</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr><td><code>const</code></td><td>常量，最多一行</td><td>主键或唯一索引等值查</td><td>✅ 最优</td></tr>
        <tr><td><code>eq_ref</code></td><td>JOIN 时被驱动表用唯一索引</td><td><code>a.id = b.a_id</code> 且 b.a_id 唯一</td><td>✅ 很好</td></tr>
        <tr><td><code>ref</code></td><td>普通索引等值查，可能多行</td><td><code>WHERE user_id = ?</code></td><td>✅ 良好</td></tr>
        <tr><td><code>range</code></td><td>索引范围扫描</td><td><code>BETWEEN</code>、<code>&gt;</code>、<code>IN</code></td><td>✅ 可接受</td></tr>
        <tr><td><code>index</code></td><td>扫整棵索引树（不是数据）</td><td>覆盖索引但没过滤条件</td><td>⚠️ 比 ALL 好一点</td></tr>
        <tr><td><code>ALL</code></td><td>全表扫描</td><td>没索引 / 索引失效</td><td>❌ 小表没事，大表灾难</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 别死磕等级：</strong>「必须优化到 ref 以上」是错的。要返回 80% 的行时，
      <code>ALL</code> 反而是<strong>正确</strong>的选择 —— 顺序读全表比随机回表 800 万次快得多。
      优化器比你更懂这一点。判断标准永远是<strong>「读了多少页」</strong>，不是 type 的名字。
    </div>

    <h2 class="section-title">🚨 Extra：三个最常见的警报</h2>
    <table class="data-table">
      <thead>
        <tr><th>Extra</th><th>意思</th><th>该怎么办</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>Using index</code></td>
          <td>✅ 覆盖索引，完全不回表</td>
          <td>好事，说明索引设计到位</td>
        </tr>
        <tr>
          <td><code>Using index condition</code></td>
          <td>✅ 索引下推（ICP），少回表</td>
          <td>好事，但还能再优化成覆盖索引</td>
        </tr>
        <tr>
          <td><code>Using where</code></td>
          <td>ⓘ 拿到行之后还要再过滤</td>
          <td>看情况，可能意味着回表多了</td>
        </tr>
        <tr>
          <td><code>Using filesort</code></td>
          <td>🚨 额外排了一次序，没用到索引顺序</td>
          <td>把 <code>ORDER BY</code> 的列加进索引最后</td>
        </tr>
        <tr>
          <td><code>Using temporary</code></td>
          <td>🚨 建了临时表（<code>GROUP BY</code>/<code>DISTINCT</code>/<code>UNION</code>）</td>
          <td>让分组列走索引顺序，或改写 SQL</td>
        </tr>
        <tr>
          <td><code>Using join buffer</code></td>
          <td>🚨 被驱动表没索引，退化成嵌套循环 + 缓冲</td>
          <td>给 JOIN 条件列建索引</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ filesort 的真实代价：</strong>数据量大到内存放不下时，
      MySQL 会把结果<strong>分块写进磁盘临时文件再归并</strong> ——
      查询从「读一遍」变成「读一遍 + 写一遍 + 读一遍」。这是慢查询里
      最常见的元凶之一，而且它不会报错，只是慢。
    </div>

    <h2 class="section-title">🧠 优化器怎么选：它其实在算一笔账</h2>
    <div class="section-content">
      <p>优化器是<strong>基于代价（CBO）</strong>的：它给每个候选计划估一个 cost，挑最小的。
      而估算的依据是<strong>统计信息</strong> —— 每张表多少行、每个索引的基数（不重复值个数）、
      值是怎么分布的。</p>
      <p>问题在于：<strong>统计信息是采样出来的，会过期</strong>。
      数据分布一变（比如某个 status 突然占了 90%），优化器还在用旧地图导航，
      就会挑一个看起来便宜、实际是灾难的计划。</p>
    </div>

    <CodeRunner :initial-code="costEstimator" />

    <div class="highlight-box success">
      <strong>✅ 优化器选错索引怎么办：</strong>
      <p>1. <strong><code>ANALYZE TABLE t;</code></strong> —— 重新采样统计信息。解决 90% 的选错。</p>
      <p>2. 检查是不是<strong>索引太多</strong>导致候选空间太大、估算容易出错 —— 清理冗余索引。</p>
      <p>3. 用 <code>FORCE INDEX</code> 强制指定 —— 但这是<strong>止痛药不是解药</strong>，
      数据分布再变一次你就又错了，还会掩盖真正的问题。</p>
      <p>4. 用 <code>EXPLAIN ANALYZE</code>（MySQL 8.0.18+）看<strong>实际</strong>执行行数与耗时，
      它和预估的差距就是统计信息的偏差。</p>
    </div>

    <h2 class="section-title">🔬 EXPLAIN 与 EXPLAIN ANALYZE</h2>
    <pre class="code-block">{{ analyzeDiff }}</pre>

    <div class="highlight-box">
      <strong>💡 一句话区分：</strong><code>EXPLAIN</code> 是「优化器<strong>打算</strong>怎么做」，
      <code>EXPLAIN ANALYZE</code> 是「<strong>真的</strong>做了，实际花了多少」。
      前者不执行 SQL（很安全），后者<strong>会真的执行</strong>（别在线上对大表随便跑）。
      两者对比，<code>rows</code> 和 actual rows 差得越多，说明统计信息越不可信。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 优化从看执行计划开始，不靠猜。</p>
      <p>· <code>type</code> 看「怎么找」；<code>key</code>/<code>key_len</code> 看「用了几列索引」；
      <code>rows</code>/<code>filtered</code> 看「扫多少、剩多少」；<code>Extra</code> 看警报。</p>
      <p>· 三个警报：<code>filesort</code>、<code>temporary</code>、<code>join buffer</code>。</p>
      <p>· 优化器按代价选计划，统计信息过期就会选错；先 <code>ANALYZE TABLE</code>，
      再考虑 <code>FORCE INDEX</code>。</p>
      <p>下一页：<strong>拿到慢 SQL 之后，具体怎么改</strong>。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicExplain = `EXPLAIN SELECT id, amount, created_at
FROM orders
WHERE user_id = 123 AND status = 1
ORDER BY created_at DESC
LIMIT 20;

-- 输出（已裁掉不关心的列）：
-- +----+-------------+--------+------+---------------+---------+---------+-------+------+-----------------------------+
-- | id | select_type | table  | type | possible_keys | key     | key_len | ref   | rows | Extra                       |
-- +----+-------------+--------+------+---------------+---------+---------+-------+------+-----------------------------+
-- |  1 | SIMPLE      | orders | ref  | idx_user,     | idx_usr | 8       | const |   24 | Using where; Using filesort |
-- |    |             |        |      | idx_status    |         |         |       |      |                             |
-- +----+-------------+--------+------+---------------+---------+---------+-------+------+-----------------------------+

-- 读法：
--   type = ref          -> 走了索引的等值查，还不错
--   key  = idx_user     -> 实际用了 user_id 的索引
--   rows = 24           -> 优化器估计只需扫 24 行（很好）
--   Extra: Using filesort  -> 但 ORDER BY 没用上索引，额外排了一次序
--   优化的方向就很明确了：让 created_at 也进索引，消掉 filesort
`

const analyzeDiff = `-- ① EXPLAIN：不执行，只看计划
EXPLAIN SELECT * FROM orders WHERE status = 1;
--   rows: 150     ← 优化器「以为」只有 150 行

-- ② EXPLAIN ANALYZE：真的执行，打印实际值
EXPLAIN ANALYZE SELECT * FROM orders WHERE status = 1;
--   -> Filter: (orders.status = 1)
--        (cost=45231 rows=150) (actual time=0.31..1840 rows=4218333 loops=1)
--                     ↑ 预估 150 行          ↑ 实际 421 万行 —— 差了 2.8 万倍

-- 预估和实际差这么远，通常有三种原因：
--   1. 统计信息太久没更新     -> ANALYZE TABLE orders;
--   2. 值分布严重倾斜         -> 直方图（MySQL 8: ANALYZE TABLE ... UPDATE HISTOGRAM）
--   3. 条件太复杂，估算模型失效 -> 只能改写 SQL
`

const costEstimator = `// ============ 一个简化但形状正确的代价模型 ============
// 真实优化器的常数和这里不同, 但「算哪些项」是一致的:
//   索引下降 + 索引页扫描 + 回表随机读 + 排序
const TREE_HEIGHT = 3        // B+ 树高度, 每次定位要读的页数
const KEYS_PER_PAGE = 500    // 一个索引页装多少个 key
const RANDOM_COST = 4        // 一次随机回表 ≈ 4 次顺序页读
const SORT_UNIT = 0.02       // 排序的单位代价

function estimatePlan(estRows, needSort) {
  const indexPages = Math.ceil(estRows / KEYS_PER_PAGE)
  const lookup = TREE_HEIGHT + indexPages
  const backToTable = estRows * RANDOM_COST     // 每命中一行就要回表一次
  const sort = needSort ? estRows * Math.log2(Math.max(2, estRows)) * SORT_UNIT : 0
  return {
    cost: lookup + backToTable + sort,
    detail: '定位 ' + lookup + ' + 回表 ' + Math.round(backToTable) +
            ' + 排序 ' + Math.round(sort),
  }
}

const TOTAL = 10000000     // orders 表 1000 万行
const USERS = 100000       // user_id 基数：每个用户约 100 单
const STATUSES = 5         // status 基数：每个状态约 200 万行

// 查询: WHERE user_id = 123 AND status = 1 ORDER BY created_at DESC LIMIT 20

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 三个候选计划，每个都带着「优化器以为要扫多少行」这个前提
function buildPlans(statusRows) {
  return [
    { name: 'idx_status', rows: statusRows,
      plan: estimatePlan(statusRows, true) },
    { name: 'idx_user', rows: TOTAL / USERS,
      plan: estimatePlan(TOTAL / USERS, true) },
    { name: 'idx_user_status_created', rows: (TOTAL / USERS) / STATUSES,
      plan: estimatePlan((TOTAL / USERS) / STATUSES, false) },
  ]
}

function report(title, candidates) {
  const best = Math.min.apply(null, candidates.map(function (c) { return c.plan.cost }))
  log(title)
  log(pad('候选索引', 34) + pad('优化器以为的行数', 20) + pad('cost', 16) + '明细')
  log('-'.repeat(96))
  for (const c of candidates) {
    const mark = c.plan.cost === best ? '  <= 选它' : ''
    log(pad(c.name + mark, 34) + pad(c.rows.toLocaleString(), 20) +
        pad(Math.round(c.plan.cost).toLocaleString(), 16) + c.plan.detail)
  }
  log('')
  return candidates.filter(function (c) { return c.plan.cost === best })[0]
}

log('查询: SELECT * FROM orders WHERE user_id = 123 AND status = 1')
log('      ORDER BY created_at DESC LIMIT 20')
log('表 ' + TOTAL.toLocaleString() + ' 行 / ' + USERS.toLocaleString() +
    ' 个用户 / ' + STATUSES + ' 种状态')
log('')

// ---------- 场景 1：统计信息是准的 ----------
const picked1 = report('① 统计信息准确时优化器的账本:', buildPlans(TOTAL / STATUSES))

// ---------- 场景 2：统计信息过期 ----------
// 表刚建好时统计过一次, 那时 status=1 只有 10 行; 后来灌了 1000 万行却没再 ANALYZE
const picked2 = report('② 统计信息过期(以为 status=1 只有 10 行):', buildPlans(10))

const realCost = estimatePlan(TOTAL / STATUSES, true).cost
log('👉 第 ① 组选了 ' + picked1.name + ', cost ' +
    Math.round(picked1.plan.cost).toLocaleString() + ' —— 对的。')
log('👉 第 ② 组选了 ' + picked2.name + ', 优化器以为只要 ' +
    Math.round(picked2.plan.cost).toLocaleString() + '。')
log('')
log('   可 status=1 的真实行数是 ' + (TOTAL / STATUSES).toLocaleString() + ', 不是 10。')
log('   这个计划真实跑起来要 ' + Math.round(realCost).toLocaleString() + ',')
log('   比正确计划的 ' + Math.round(picked1.plan.cost) + ' 慢了约 ' +
    Math.round(realCost / picked1.plan.cost).toLocaleString() + ' 倍。')
log('   (这是本模型的估算值, 真实数据库里的倍数会小一些, 但「高出几个数量级」是共性)')
log('')
log('👉 这就是「优化器为什么选错索引」的全过程: 它照着过期地图导航,')
log('   而你从 EXPLAIN 里看不出它错 —— 因为 rows 本身就是错的。')
log('')
log('👉 解法:  ANALYZE TABLE orders;  重新采样之后, 场景 ② 的账本')
log('   会回到场景 ① 的样子, 优化器立刻选对。')
log('')
log('👉 排查链: 计划不对 -> 把 rows 和 EXPLAIN ANALYZE 的实际行数对比 ->')
log('   差得离谱就是统计信息问题 -> ANALYZE -> 再看。')
`
</script>
