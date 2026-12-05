<template>
  <div>
    <h1 class="page-title">表结构设计</h1>
    <p class="page-subtitle">字段类型选型 · 主键宽度 · NULL 的代价 · 范式与反范式 · 冷热分离</p>

    <h2 class="section-title">🤔 为什么优化要从表结构开始</h2>
    <div class="section-content">
      <p>SQL 优化和索引优化，前提都是<strong>表结构本身没埋雷</strong>。
      如果一行数据本该 40 字节却写成了 4000 字节，那么<strong>无论你怎么调索引，
      每个页能装的行数都是差的，IO 都是多的</strong> —— 这是乘法关系，不是加法。</p>
      <p>更麻烦的是，表结构问题<strong>改起来最贵</strong>（要改代码、要迁移数据、
      大表加列可能锁表几小时）。所以它必须<strong>在建模阶段就想清楚</strong>，
      而不是等出了问题再回头改。</p>
    </div>

    <h2 class="section-title">📏 字段选型：能用小的，就不用大的</h2>
    <div class="section-content">
      <p>基本原则只有一条：<strong>选择能装下业务数据的最小类型</strong>。
      这里没有「反正现在磁盘便宜」的余地 —— 字段宽度会同时放大
      <strong>数据页、索引页、排序缓冲、临时表</strong>四个地方的开销。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>常见写法</th><th>更好的写法</th><th>单行占用</th></tr>
      </thead>
      <tbody>
        <tr><td>状态枚举</td><td><code>VARCHAR(16)</code> 存 <code>'PENDING'</code></td><td><code>TINYINT</code></td><td>8 B → 1 B</td></tr>
        <tr><td>主键</td><td><code>BIGINT</code></td><td><code>INT UNSIGNED</code></td><td>8 B → 4 B（还会复制到每个二级索引）</td></tr>
        <tr><td>时间</td><td><code>VARCHAR(19)</code> 存 <code>'2026-01-01 12:00:00'</code></td><td><code>DATETIME</code></td><td>20 B → 5 B</td></tr>
        <tr><td>IP 地址</td><td><code>VARCHAR(15)</code></td><td><code>INT UNSIGNED</code></td><td>14 B → 4 B</td></tr>
        <tr><td>布尔</td><td><code>CHAR(1)</code> 存 <code>'Y'</code>/<code>'N'</code></td><td><code>TINYINT</code></td><td>4 B → 1 B</td></tr>
        <tr><td>金额</td><td><code>FLOAT</code> / <code>DOUBLE</code></td><td><code>DECIMAL(10, 2)</code></td><td>⚠️ 不是空间问题，是精度问题</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 金额千万不要用 FLOAT/DOUBLE：</strong>二进制浮点数<strong>存不下 0.1</strong>
      （和 JS 里 <code>0.1 + 0.2 !== 0.3</code> 是同一个原因）。用它存钱，
      对账时会出现「少了 0.01 元」这种无法接受的误差。
      金额一律用 <code>DECIMAL</code>，或者用整数存「分」。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：主键宽度会被放大到每一个索引</h2>
    <div class="section-content">
      <p>这是表结构设计里<strong>最容易被忽略的一条</strong>：InnoDB 的二级索引叶子节点
      存的是「索引列 + <strong>主键</strong>」。所以主键宽 1 字节，
      你<strong>所有</strong>二级索引都会胖 1 字节 —— 有几亿行、几个索引，就是几十 GB 的差别。</p>
    </div>

    <CodeRunner :initial-code="rowWidth" />

    <div class="highlight-box warning">
      <strong>⚠️ 但别急着改成 INT：</strong>先算清楚这张表<strong>会不会超过 42.9 亿行</strong>
      （<code>INT UNSIGNED</code> 的上限）。日志、订单这类只增不减的表，
      几年后真的可能撞线 —— 而<strong>主键类型是改不动的</strong>，
      到时候只能停机做全表重建。<strong>拿不准就用 BIGINT</strong>，
      8 字节买一份「这辈子不用担心」并不亏。
    </div>

    <h2 class="section-title">🕳️ NULL 的代价</h2>
    <div class="section-content">
      <p>NULL 不是「零成本的空」：</p>
      <p>· <strong>每一行都要额外一个 bit</strong> 标记哪些列是 NULL，放在行头。</p>
      <p>· <strong>索引要额外处理</strong>：联合索引里某列为 NULL 时，它后面的列就失去排序意义；
      <code>WHERE col IS NULL</code> 用不上等值查找。</p>
      <p>· <strong>聚合和比较会出错</strong>：<code>COUNT(col)</code> 会跳过 NULL，
      <code>NULL = NULL</code> 结果是<strong>未知</strong>而不是真。这是 bug 的常见来源。</p>
      <p>· <strong>统计信息不准</strong>：优化器对 NULL 的基数估计经常偏。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 实践建议：</strong>关键字段一律 <code>NOT NULL DEFAULT ''</code> /
      <code>NOT NULL DEFAULT 0</code>。业务上确实「未知」时，用一个
      <strong>有语义的哨兵值</strong>（比如 <code>status = 0</code> 表示未设置），
      比散落一地的 NULL 好维护得多。真要表达「三态」，
      用两个字段或一个 TINYINT 枚举，也比 NULL 清晰。
    </div>

    <h2 class="section-title">⚖️ 范式 vs 反范式：什么时候该冗余</h2>
    <div class="section-content">
      <p><strong>范式</strong>是为了消除冗余和更新异常 —— 一份数据只存一处。
      <strong>反范式</strong>是故意违背它，把数据冗余几份，换取查询时不 JOIN。</p>
      <p>判断标准很实在：<strong>这个冗余字段会变吗？变的频率有多高？</strong></p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>字段</th><th>该不该冗余</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td>订单里的商品<strong>名称</strong></td><td>✅ 应该冗余</td><td>下单那一刻的名称应该被<strong>冻结</strong>，商品后来改名了，历史订单也不该变</td></tr>
        <tr><td>订单里的商品<strong>当前价格</strong></td><td>❌ 不该冗余</td><td>会变，冗余了就要同步，同步就有不一致</td></tr>
        <tr><td>用户头像 URL</td><td>⚠️ 看情况</td><td>读多写少、能忍受短暂不一致就可以冗余</td></tr>
        <tr><td>动态流里的作者昵称</td><td>✅ 常见做法</td><td>比每次 JOIN 用户表便宜；用异步任务修正延迟</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一句话判据：</strong>如果这个字段<strong>「快照语义」</strong>
      （记录当时的样子），冗余是对的；如果它是<strong>「当前值语义」</strong>
      （永远要跟主表一致），冗余就是在给自己挖同步的坑。
    </div>

    <h2 class="section-title">📦 大字段：拆出去，或者冷热分离</h2>
    <div class="section-content">
      <p><code>TEXT</code> / <code>BLOB</code> / 超长 <code>VARCHAR</code>
      （比如商品详情、文章正文、备注）如果和主表放在一起，会带来两个问题：</p>
      <p><strong>① 把行撑大</strong>，一页装不了几行 —— 而那些查询大多根本用不到这些字段。</p>
      <p><strong>② 排序/临时表按声明宽度分配内存</strong>，
      一个 <code>VARCHAR(2000)</code> 的备注列能把排序缓冲的有效容量砍掉 99%。</p>
    </div>

    <CodeRunner :initial-code="sortBuffer" />

    <table class="data-table">
      <thead>
        <tr><th>做法</th><th>怎么切</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr><td>垂直拆表</td><td>主表 + <code>xxx_detail</code> 副表，用主键关联</td><td>大字段访问频率明显低于主表</td></tr>
        <tr><td>冷热分离</td><td>近期数据留主表，历史数据归档到 <code>xxx_history</code></td><td>只查近期，历史偶尔查</td></tr>
        <tr><td>对象存储</td><td>大文本/图片存 S3/OSS，表里只存 URL</td><td>字段极大或非结构化</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ InnoDB 的自动兜底不能当成解决方案：</strong>行格式会自己把
      超长列<strong>溢出到溢出页</strong>（off-page），主表里只留 20 字节指针。
      这确实救了一部分，但代价是<strong>读这列时要额外一次随机 IO</strong>，
      而且排序缓冲仍然是按声明宽度申请的 —— 所以该拆还是要拆。
    </div>

    <h2 class="section-title">{ } JSON 字段：什么时候能用</h2>
    <div class="section-content">
      <p>JSON 列很诱人 —— 加个字段不用改表。但它有两个硬伤：
      <strong>① 大多数查询用不上索引</strong>（除非专门建函数索引 / 生成列）；
      <strong>② 数据库无法约束它的结构</strong>，JSON 里塞了什么只有应用知道。</p>
      <p><strong>可以用：</strong>纯展示用的扩展属性、第三方回调的原始报文、
      结构确实不固定的配置。<strong>不要用：</strong>会被 <code>WHERE</code> /
      <code>ORDER BY</code> 频繁用到的字段 —— 那些就该是正经的列。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 判断口诀：</strong>「这个字段会被<strong>查询条件</strong>用到吗？」
      会 → 必须是列（并且可能要有索引）。
      不会，只是跟着整行一起读出来展示 → JSON 可以接受。
    </div>

    <h2 class="section-title">🔤 字符集与排序规则</h2>
    <table class="data-table">
      <thead>
        <tr><th>项目</th><th>结论</th></tr>
      </thead>
      <tbody>
        <tr><td>字符集</td><td>统一用 <code>utf8mb4</code>。MySQL 里的 <code>utf8</code> 其实是「最多 3 字节」的残缺实现，存不了 emoji</td></tr>
        <tr><td>排序规则</td><td>用 <code>utf8mb4_general_ci</code> 或 <code>utf8mb4_0900_ai_ci</code>；后者更准，排序更符合 Unicode 规则</td></tr>
        <tr><td>大小写</td><td><code>_ci</code> = 不区分大小写。要区分就用 <code>_cs</code> / <code>_bin</code></td></tr>
        <tr><td>JOIN 的坑</td><td>⚠️ 两表字符集不一致会导致<strong>隐式转换、索引失效</strong></td></tr>
      </tbody>
    </table>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 字段类型用「能装下的最小类型」，宽度会放大到页、索引、排序缓冲、临时表。</p>
      <p>· <strong>主键宽度会复制到每一个二级索引</strong> —— 但别为了省 4 字节去赌 42.9 亿的行数上限。</p>
      <p>· 关键字段 <code>NOT NULL</code>；金额一律 <code>DECIMAL</code>。</p>
      <p>· 快照语义的数据可以冗余；当前值语义的冗余是在自找同步问题。</p>
      <p>· 大字段拆表或冷热分离；JSON 只放不会被查询条件用到的字段。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const rowWidth = `// ============ 行宽模型（InnoDB，DYNAMIC 行格式）============
const PAGE = 16 * 1024
const PAGE_USABLE = 15800     // 扣掉页头、页目录、页尾后的大致可用空间
const ROW_OVERHEAD = 13       // 聚簇索引每行固定开销: DB_TRX_ID(6) + DB_ROLL_PTR(7)
const SEC_OVERHEAD = 5        // 二级索引记录头

const ROWS = 100000000        // 1 亿行

// 业务列（固定长度类型，宽度确定）
const COLS = [
  { name: 'user_id',    bytes: 4 },
  { name: 'action',     bytes: 1 },
  { name: 'store_id',   bytes: 4 },
  { name: 'created_at', bytes: 5 },
  { name: 'success',    bytes: 1 },
]
let colBytes = 0
for (const c of COLS) colBytes += c.bytes

// 5 个二级索引，每个条目都要额外背上主键
const IDX = [
  { name: 'idx_user',         cols: ['user_id'] },
  { name: 'idx_store',        cols: ['store_id'] },
  { name: 'idx_created',      cols: ['created_at'] },
  { name: 'idx_user_created', cols: ['user_id', 'created_at'] },
  { name: 'idx_store_action', cols: ['store_id', 'action'] },
]
const BYTES = { user_id: 4, action: 1, store_id: 4, created_at: 5, success: 1 }

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}
function gib(bytes) {
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + ' GiB'
}

log('业务列合计: ' + colBytes + ' 字节  (' + COLS.map(function (c) {
  return c.name + ' ' + c.bytes
}).join(', ') + ')')
log('行数: ' + ROWS.toLocaleString())
log('')

log(pad('主键类型', 20) + pad('每行字节', 12) + pad('一页装几行', 14) + '1 亿行的表')
log('-'.repeat(64))
const result = []
for (const plan of [{ name: 'BIGINT  (8 B)', pk: 8 }, { name: 'INT UNSIGNED (4 B)', pk: 4 }]) {
  const rowBytes = colBytes + ROW_OVERHEAD + plan.pk
  const perPage = Math.floor(PAGE_USABLE / rowBytes)
  const total = ROWS * rowBytes
  result.push({ plan: plan, rowBytes: rowBytes, perPage: perPage, total: total })
  log(pad(plan.name, 20) + pad(rowBytes + ' B', 12) + pad(perPage, 14) + gib(total))
}
log('')

// 二级索引：重点看主键宽度怎么被复制过去
log('二级索引（每条目 = 索引列 + 主键 + ' + SEC_OVERHEAD + ' 字节记录头）:')
log('')
log(pad('索引', 22) + pad('条目宽度', 22) + pad('1 亿行占用', 22) + '差额')
log('-'.repeat(80))
let sumA = 0
let sumB = 0
for (const idx of IDX) {
  let c = 0
  for (const col of idx.cols) c += BYTES[col]
  const a = c + SEC_OVERHEAD + 8
  const b = c + SEC_OVERHEAD + 4
  sumA += ROWS * a
  sumB += ROWS * b
  log(pad(idx.name, 22) + pad(a + ' B  vs  ' + b + ' B', 22) +
      pad(gib(ROWS * a), 22) + (a - b) + ' B/行')
}
log('-'.repeat(80))
log(pad('合计', 22) + pad('', 22) + pad(gib(sumA), 22) + gib(sumA - sumB) + ' 省下')
log('')

log('👉 主键从 8 字节变成 4 字节，业务列一个都没动，')
log('   光二级索引就少占 ' + gib(sumA - sumB) + '。')
log('   因为每个二级索引条目都替主键存了一份 —— 主键宽一分,')
log('   所有索引一起胖。')
log('')
log('👉 还有一层隐含收益: 条目变窄 -> 一个索引页装下更多条目 ->')
log('   同样的范围查询读的页更少。空间省了，查询也顺带快了。')
log('')
log('👉 但务必先算清楚行数上限: INT UNSIGNED 最大 42.9 亿。')
log('   只增不减的表超过它, 就只能停机重建 —— 这笔账要提前算。')
`

const sortBuffer = `// 排序缓冲的容量, 是按列的「声明宽度」算的, 不是实际存的宽度
const SORT_BUFFER = 4 * 1024 * 1024   // sort_buffer_size = 4MB (一个常见的调优值)
const ROWS_TO_SORT = 50000            // 这次查询要排序 5 万行

// 方案 A: 表里有个 remark VARCHAR(2000), SELECT * 带上了它
// utf8mb4 下声明宽度 = 2000 * 4 + 2(长度前缀) = 8002 字节
// (哪怕这列平均只存 40 个字符, 排序缓冲也按 8002 分配)
const A = {
  name: '含 VARCHAR(2000) 备注列',
  width: 8 + 4 + 5 + 2000 * 4 + 2,
}
// 方案 B: 备注拆到副表, 主表 SELECT 的列都很窄
const B = {
  name: '备注已拆表',
  width: 8 + 4 + 5 + 4,
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('sort_buffer_size = ' + (SORT_BUFFER / 1024 / 1024) + ' MB, 本次要排序 ' +
    ROWS_TO_SORT.toLocaleString() + ' 行')
log('')
log(pad('方案', 26) + pad('排序缓冲里每行', 18) + pad('缓冲能装几行', 16) + '结果')
log('-'.repeat(76))
for (const p of [A, B]) {
  const fits = Math.floor(SORT_BUFFER / p.width)
  const spill = fits < ROWS_TO_SORT
  log(pad(p.name, 26) + pad(p.width.toLocaleString() + ' B', 18) +
      pad(fits.toLocaleString(), 16) + (spill ? '❌ 放不下, 溢出到磁盘临时文件' : '✅ 内存里排完'))
}
log('')
log('👉 两边的数据一模一样, 差别只在一列的「声明宽度」—— ')
log('   排序缓冲的有效容量差了 ' +
    Math.round(Math.floor(SORT_BUFFER / B.width) / Math.floor(SORT_BUFFER / A.width)) +
    ' 倍。')
log('')
log('👉 溢出到磁盘意味着: 分块写临时文件 -> 归并 -> 再读回来。')
log('   查询从「读一遍」变成「读 + 写 + 读」, 而且磁盘临时文件还可能是随机 IO。')
log('')
log('👉 这就是「不要 SELECT *, 避免大字段进排序」背后的真实机制。')
log('   把备注列拆到副表, 主表保持窄, 这类问题就从根上消失了。')
`
</script>
