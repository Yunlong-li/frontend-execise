<template>
  <div>
    <h1 class="page-title">事务与锁</h1>
    <p class="page-subtitle">隔离级别 · MVCC 版本可见性 · 加锁范围 · 死锁 · 长事务</p>

    <h2 class="section-title">🤔 为什么优化要关心事务和锁</h2>
    <div class="section-content">
      <p>索引没建好，查询会<strong>变慢</strong>；事务没写好，系统会<strong>卡住</strong> ——
      而且卡住的往往不是出问题的那条 SQL，是<strong>排在它后面等的所有人</strong>。</p>
      <p>锁等待有传染性：一个长事务持有的行锁，会让后面几十个请求全部堆在等待队列里，
      连接池被占满，然后整个服务不可用。<strong>很多「数据库突然雪崩」的根因，
      都藏在一个不起眼的长事务里。</strong></p>
    </div>

    <h2 class="section-title">🔒 ACID：四个字母各防什么</h2>
    <table class="data-table">
      <thead>
        <tr><th>特性</th><th>含义</th><th>靠什么实现</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>A</strong> 原子性</td><td>要么全做，要么全不做</td><td>undo log（回滚日志）</td></tr>
        <tr><td><strong>C</strong> 一致性</td><td>事务前后数据都满足约束</td><td>是目的，由 A/I/D 共同保证</td></tr>
        <tr><td><strong>I</strong> 隔离性</td><td>并发事务互不干扰</td><td>MVCC + 锁</td></tr>
        <tr><td><strong>D</strong> 持久性</td><td>提交了就丢不了</td><td>redo log（重做日志），先写日志再写数据</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一个反直觉的点：</strong>提交事务时，数据库<strong>先把 redo log 刷盘，再慢慢把数据页写回磁盘</strong>。
      因为 redo log 是<strong>顺序写</strong>，数据页是<strong>随机写</strong> ——
      顺序写快几个数量级。万一这时候断电，重启后用 redo log 把没写完的数据重放一遍就行了。
      「日志先行（WAL）」是整个数据库性能的基石。
    </div>

    <h2 class="section-title">📊 四种隔离级别：能防住什么</h2>
    <table class="data-table">
      <thead>
        <tr><th>隔离级别</th><th>脏读</th><th>不可重复读</th><th>幻读</th><th>怎么实现的</th></tr>
      </thead>
      <tbody>
        <tr><td>读未提交 RU</td><td>❌ 会发生</td><td>❌</td><td>❌</td><td>直接读最新版本</td></tr>
        <tr><td>读已提交 RC</td><td>✅ 防住</td><td>❌ 会发生</td><td>❌</td><td>每次 SELECT 都新建 read view</td></tr>
        <tr><td><strong>可重复读 RR</strong><br />（MySQL 默认）</td><td>✅</td><td>✅ 防住</td><td>✅ 防住</td><td>第一次 SELECT 建 read view 后<strong>复用</strong> + 间隙锁</td></tr>
        <tr><td>串行化</td><td>✅</td><td>✅</td><td>✅</td><td>读也加锁，直接排队</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 三个「读」问题的区别：</strong>
      · <strong>脏读</strong> = 读到了别人<strong>还没提交</strong>的数据（他回滚了你就读错了）。
      · <strong>不可重复读</strong> = 同一个事务里，<strong>同一行</strong>读两次结果不一样。
      · <strong>幻读</strong> = 同一个事务里，<strong>同一个条件</strong>查两次，第二次多出了几行（别人插入了）。
      注意后两者一个是「行变了」，一个是「行数变了」。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：MVCC 到底给谁看哪个版本</h2>
    <div class="section-content">
      <p>MVCC 的做法一点也不玄：每行数据都保留一条<strong>版本链</strong>
      （在 undo log 里，通过回滚指针串起来）。事务读的时候，
      拿自己的 <strong>read view</strong> 去链上<strong>从新到旧</strong>找第一个「自己有资格看」的版本。</p>
      <p>下面把这条判定规则写成代码，然后跑两个真实场景对比。</p>
    </div>

    <CodeRunner :initial-code="mvccVisibility" />

    <div class="highlight-box success">
      <strong>✅ 一句话记住 RC 和 RR 的区别：</strong>
      <strong>RC 每次 SELECT 都重新拍一张快照</strong>，所以能看到别人刚提交的修改；
      <strong>RR 只在第一次 SELECT 时拍一张，后面一直用它</strong>，
      所以整个事务里读到的都是同一个时间点的数据。
      快照本身只是「几个事务 id」，成本极低 —— 这就是 MVCC 的高明之处：
      <strong>用版本可见性代替了读写互斥</strong>。
    </div>

    <h2 class="section-title">🔓 加锁范围：为什么改一行锁了全表</h2>
    <div class="section-content">
      <p>InnoDB 的锁是<strong>加在索引上</strong>的，不是加在行上。这句话推导出一个非常重要的结论：
      <strong>如果你的 WHERE 条件用不上索引，数据库就必须扫描全表，
      而扫描过的每一行都会被加上锁</strong> —— 不管这些行最后是否符合条件。</p>
      <p>所以「我只改一行，怎么把整个表锁住了」的答案通常是：
      <strong>那一行没有索引可走。</strong></p>
    </div>

    <CodeRunner :initial-code="lockScope" />

    <div class="highlight-box error">
      <strong>❌ 这是生产事故的高频来源：</strong>一条
      <code>UPDATE t SET status = 1 WHERE order_no = 'xxx'</code> 在
      <code>order_no</code> 没索引时，会锁住全表所有行 ——
      接下来所有对这张表的写操作全部排队，几秒内连接池就被占满。
      <strong>加个索引就好了</strong>，但代价是那几秒的全面不可用。
    </div>

    <h2 class="section-title">🔁 间隙锁与幻读</h2>
    <div class="section-content">
      <p>RR 级别下，<code>SELECT ... FOR UPDATE</code> 或写操作在索引上找不到精确匹配时，
      会锁住一个<strong>范围（间隙）</strong>，而不只是某几行。这个「间隙锁」就是
      RR 能防住幻读的原因：<strong>别人没法往这个范围里插新行</strong>。</p>
      <p>代价是：间隙锁之间<strong>不互斥</strong>（多个事务可以同时持有同一个间隙的锁），
      但它和「插入意向锁」冲突 —— 所以并发插入同一区间的场景容易死锁。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 生产建议：</strong>很多团队把线上隔离级别从 RR 调成 <strong>RC</strong>。
      因为 RC 没有间隙锁（只有行锁），死锁概率大幅下降，
      而「不可重复读」在绝大多数业务里根本不是问题（本来就不该在一个事务里依赖两次读一致）。
      这是个非常划算的取舍 —— 但<strong>要先确认你的业务真的不需要 RR</strong>。
    </div>

    <h2 class="section-title">💀 死锁：怎么产生、怎么排查、怎么避免</h2>
    <pre class="code-block">{{ deadlock }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>环节</th><th>做法</th></tr>
      </thead>
      <tbody>
        <tr><td>为什么死锁不用怕</td><td>数据库有死锁检测，会自动<strong>回滚代价最小的那个事务</strong>并报错。你的代码只要<strong>捕获错误并重试</strong>即可</td></tr>
        <tr><td>怎么查</td><td><code>SHOW ENGINE INNODB STATUS</code> 的 LATEST DETECTED DEADLOCK 段落，会打印两个事务各自的 SQL 和持有/等待的锁</td></tr>
        <tr><td>根治办法</td><td><strong>所有事务按相同的顺序访问资源</strong>（比如统一按 id 升序更新）。顺序一致，就不可能形成环</td></tr>
        <tr><td>辅助手段</td><td>事务尽量短、一次事务不要批量更新太多行、必要时 <code>SELECT ... FOR UPDATE</code> 提前锁定</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">⏳ 长事务：最隐蔽的那个杀手</h2>
    <div class="section-content">
      <p>长事务的危害远不止「锁得久」：</p>
      <p><strong>① undo log 不能清理。</strong>MVCC 需要保留「老版本」给还在跑的老事务看。
      一个跑了 10 分钟的事务，会让这 10 分钟里产生的所有旧版本都<strong>无法回收</strong> ——
      历史版本表可能膨胀到几十 GB（俗称「undo 膨胀」或「历史版本链过长」）。</p>
      <p><strong>② 拖慢所有人。</strong>其他事务读老版本时，要顺着越来越长的版本链往回找，
      读一条数据可能变成读十几条。</p>
      <p><strong>③ 主从延迟。</strong>长事务在从库上是一个大事务，回放时不能并行，从库会明显落后。</p>
      <p><strong>④ 连接被占住。</strong>连接池里的连接迟迟不还，高峰期直接耗尽。</p>
    </div>

    <div class="highlight-box error">
      <strong>❌ 怎么找出长事务：</strong>查 <code>information_schema.innodb_trx</code>（下面的 SQL）。
      看到 <code>trx_state = 'RUNNING'</code> 且
      <code>trx_started</code> 是几分钟以前的，就是它。最常见的原因是
      <strong>事务里夹了一次 HTTP 调用</strong>（支付回调、发短信）——
      网络超时 30 秒，锁就持有 30 秒。
    </div>

    <pre class="code-block">{{ longTrxSql }}</pre>

    <div class="highlight-box success">
      <strong>✅ 铁律：事务里只做数据库操作。</strong>
      需要调外部服务就先提交事务、调完再开新事务；
      批量更新要分批提交，别一个事务跑一万行。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· WAL（先写 redo log 再写数据页）是性能基石：顺序写换随机写。</p>
      <p>· MVCC = 版本链 + read view；RC 每次重建快照，RR 复用第一次的快照。</p>
      <p>· <strong>锁加在索引上</strong>：条件用不上索引 → 扫描到的每一行都被锁 → 看起来像锁了全表。</p>
      <p>· 死锁靠<strong>统一加锁顺序</strong>根治；间隙锁是 RR 防幻读的代价，也是死锁的温床。</p>
      <p>· 长事务会撑大 undo、拖慢所有人、造成主从延迟 —— 事务里只做数据库操作。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const deadlock = `-- 死锁的经典形态：两个事务按相反的顺序拿同一批锁
-- 时刻  T1                          T2
-- t1    BEGIN;
-- t2    UPDATE t SET v=1 WHERE id=1;   （持有 id=1 的行锁）
-- t3                                BEGIN;
-- t4                                UPDATE t SET v=1 WHERE id=2;  （持有 id=2 的行锁）
-- t5    UPDATE t SET v=1 WHERE id=2;   -> 等 T2 释放 id=2
-- t6                                UPDATE t SET v=1 WHERE id=1;  -> 等 T1 释放 id=1
--       ↑ 环形成了：T1 等 T2，T2 等 T1，谁都不肯放手
--
-- 数据库检测到环之后，会挑一个"代价小"的事务回滚：
--   ERROR 1213 (40001): Deadlock found when trying to get lock;
--                       try restarting transaction
--
-- 解法：两边都按 id 升序更新（都先拿 id=1 再拿 id=2），环就不可能出现
`

const longTrxSql = `SELECT trx_id, trx_state, trx_started,
       TIMESTAMPDIFF(SECOND, trx_started, NOW()) AS seconds,
       trx_rows_locked, trx_rows_modified, trx_query
FROM information_schema.innodb_trx
WHERE TIMESTAMPDIFF(SECOND, trx_started, NOW()) > 10
ORDER BY trx_started;`

const mvccVisibility = `// ============ MVCC 可见性判定 ============
// read view 的三要素:
//   low  低水位 = 创建快照时, 活跃事务里最小的 trx id (没有活跃事务时 = 下一个待分配的 id)
//   high 高水位 = 创建快照时, 下一个将要分配的 trx id
//   active     当时还活着的 trx id 列表
function visible(trx, rv) {
  if (trx === rv.me) return true            // 自己改的, 自己当然看得到
  if (trx < rv.low) return true             // 比低水位还老 -> 早就提交了
  if (trx >= rv.high) return false          // 快照之后才出现的事务 -> 一定不能看
  if (rv.active.includes(trx)) return false // 拍快照时它还活着 -> 它当时的结果还不算数
  return true                               // 落在区间里且已提交
}

// 从新到旧找第一个"看得见"的版本 —— 这就是 InnoDB 读一行时做的事
function read(chain, rv) {
  for (const v of chain) {
    if (visible(v.trx, rv)) return v
  }
  return null
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// ---------- 时间线 ----------
// T1 = trx 101, T2 = trx 102, 更早有个 T0 = trx 100 把值写成 'A'
const chainAfterT0 = [{ trx: 100, value: 'A' }]
// T2 (102) 把值改成 'B' 并提交 -> 版本链多一个头
const chainAfterT2 = [{ trx: 102, value: 'B' }, { trx: 100, value: 'A' }]

log('时间线:')
log('  t0  T1(trx 101) 开启')
log('  t1  T1 第 1 次 SELECT          -> 读到 A')
log('  t2  T2(trx 102) 开启, 把值改成 B 并提交')
log('  t3  T1 第 2 次 SELECT          -> 读到什么?')
log('')

// T1 在 t1 拍的快照: 当时活着的只有 T1 自己, 下一个待分配的 id 是 102
const rvAtT1 = { me: 101, low: 102, high: 102, active: [] }
// T1 在 t3 重新拍的快照 (RC 才会重拍): 此时 T2 已提交, 下一个待分配 id 是 103
const rvAtT3 = { me: 101, low: 103, high: 103, active: [] }

log('版本链(t3 时刻): ' + chainAfterT2.map(function (v) {
  return '[' + v.trx + ':' + v.value + ']'
}).join(' -> '))
log('')

const cases = [
  { name: '读已提交 RC', rv: rvAtT3, why: 't3 重新拍了快照: low=high=103' },
  { name: '可重复读 RR', rv: rvAtT1, why: '沿用 t1 的快照: low=high=102' },
]

log(pad('隔离级别', 18) + pad('第 2 次读到', 14) + pad('看的版本', 12) + '为什么')
log('-'.repeat(88))
for (const c of cases) {
  const v = read(chainAfterT2, c.rv)
  log(pad(c.name, 18) + pad(v.value, 14) + pad('trx ' + v.trx, 12) + c.why)
}
log('')
log('👉 RC 读到 B: 新快照的高水位是 103, T2 的 102 < 103, 说明"它已经提交了",')
log('   所以从链头那个版本开始就是可见的。')
log('')
log('👉 RR 读到 A: 沿用的快照高水位是 102, 而 T2 的 trx id 正好是 102,')
log('   102 >= 102 说明"它在我的快照之后才出现", 直接跳过, 落到 trx 100 那一版。')
log('')
log('👉 关键点: 整个过程中 T1 没有加任何锁, 也没有被 T2 阻塞 —— ')
log('   它只是"看不见"新版本而已。用可见性代替互斥, 这就是 MVCC 省下的并发成本。')
log('')
log('👉 顺带一个常被问到的细节: 如果是 T1 自己改的 (trx === me),')
log('   不管快照怎么定都看得见 —— 所以在一个事务里"改完再读", 读到的永远是自己的修改。')
`

const lockScope = `// ============ 加锁范围判定 ============
// 核心规则: InnoDB 的锁加在索引上。条件用不上索引 -> 全表扫描 -> 扫到的每一行都上锁。
const TABLE = [
  { id: 1, user_id: 3, status: 0, order_no: 'A100' },
  { id: 2, user_id: 3, status: 1, order_no: 'A101' },
  { id: 3, user_id: 5, status: 0, order_no: 'A102' },
  { id: 4, user_id: 5, status: 1, order_no: 'A103' },
  { id: 5, user_id: 7, status: 0, order_no: 'A104' },
  { id: 6, user_id: 7, status: 1, order_no: 'A105' },
  { id: 7, user_id: 9, status: 0, order_no: 'A106' },
  { id: 8, user_id: 9, status: 0, order_no: 'A107' },
]
const INDEXES = {
  id: 'primary',
  user_id: 'secondary',
  status: null,      // 没有索引!
  order_no: null,    // 没有索引!
}

function explainLock(col, op, val) {
  const kind = INDEXES[col]
  if (!kind) {
    return {
      mode: '无索引 -> 全表扫描',
      locked: TABLE.map(function (r) { return r.id }),
      note: '扫描过的每一行都被锁, 不符合条件的也锁',
    }
  }
  if (kind === 'primary' && op === '=') {
    const hit = TABLE.find(function (r) { return r.id === val })
    if (hit) return { mode: '主键等值', locked: [hit.id], note: '只锁这一行' }
    return { mode: '主键等值(未命中)', locked: [], gaps: ['id 在 (' +
      TABLE[TABLE.length - 1].id + ', +∞)'], note: '锁住间隙, 阻止别人插入这个 id' }
  }
  if (kind === 'secondary') {
    const hits = TABLE.filter(function (r) { return r.user_id === val })
    return {
      mode: '二级索引等值',
      locked: hits.map(function (r) { return r.id }),
      note: '锁住匹配的这些行 + 相邻间隙(防止幻读)',
    }
  }
  return { mode: '未知', locked: [], note: '' }
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const CASES = [
  { sql: 'UPDATE t SET status=1 WHERE id = 4',        col: 'id',       op: '=', val: 4 },
  { sql: 'UPDATE t SET status=1 WHERE user_id = 5',   col: 'user_id',  op: '=', val: 5 },
  { sql: 'UPDATE t SET status=1 WHERE status = 0',    col: 'status',   op: '=', val: 0 },
  { sql: 'UPDATE t SET status=1 WHERE order_no="X"',  col: 'order_no', op: '=', val: 'X' },
  { sql: 'UPDATE t SET status=1 WHERE id = 999',      col: 'id',       op: '=', val: 999 },
]

log('表有 ' + TABLE.length + ' 行, 索引: id(主键), user_id(二级), status 和 order_no 都没有索引')
log('')
log(pad('语句', 42) + pad('锁住几行', 11) + '说明')
log('-'.repeat(96))
for (const c of CASES) {
  const r = explainLock(c.col, c.op, c.val)
  const ids = r.locked.length ? r.locked.join(',') : '(无行, 只锁间隙)'
  log(pad(c.sql, 42) + pad(r.locked.length, 11) + r.mode + ' -> ' + ids)
}
log('')
log('👉 前两条: 走了索引, 只锁命中的那几行。user_id=5 命中 2 行, 就锁 2 行。')
log('')
log('👉 第 3、4 条是重点: status 和 order_no 上都没有索引, 数据库只能全表扫描,')
log('   于是"扫过的每一行"都被锁上 —— 哪怕 status=0 只匹配 5 行,')
log('   锁的却是全部 ' + TABLE.length + ' 行。这就是"我只改一行, 却锁了全表"的真相。')
log('')
log('👉 最后一条: 主键等值但没命中。这时锁的不是行, 是"这个 id 应该待的那个间隙" —— ')
log('   目的是阻止别人插入 id=999。这样同一个事务里再查一次, 就不会凭空多出行来(防幻读)。')
`
</script>
