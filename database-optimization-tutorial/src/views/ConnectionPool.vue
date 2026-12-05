<template>
  <div>
    <h1 class="page-title">连接池与 N+1</h1>
    <p class="page-subtitle">建连的开销 · 池子大小的最优点 · N+1 与批量 · 泄漏与超时</p>

    <h2 class="section-title">🤔 优化不只在 SQL 里：往返次数也是代价</h2>
    <div class="section-content">
      <p>前面的章节都在讲「一条 SQL 怎么读更少的页」。但系统慢还有另一个维度：
      <strong>一次请求里到底和数据库聊了几轮</strong>。</p>
      <p>每一轮都有<strong>网络往返 + 服务端解析 + 客户端等待</strong>的固定成本。
      单轮成本很小（零点几毫秒），但一条「查 N 次」的代码路径会把它乘以 N ——
      而 N 常常是几百。</p>
    </div>

    <h2 class="section-title">🔌 建立连接为什么贵</h2>
    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>做了什么</th><th>大致成本</th></tr>
      </thead>
      <tbody>
        <tr><td>TCP 握手</td><td>三次握手，同机房约 1 个 RTT</td><td>~0.5 ms</td></tr>
        <tr><td>TLS 握手</td><td>证书交换、密钥协商</td><td>~2~5 ms（可会话复用）</td></tr>
        <tr><td>认证</td><td>密码校验、权限加载</td><td>~1~3 ms</td></tr>
        <tr><td>会话初始化</td><td>服务端分配连接对象、线程/协程、工作内存</td><td>~1 ms + <strong>常驻内存</strong></td></tr>
        <tr><td>合计</td><td></td><td><strong>约 5~10 ms + 每个连接几 MB 内存</strong></td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 不只是慢，是会压垮数据库：</strong>数据库对连接数有硬上限
      （MySQL 默认 <code>max_connections = 151</code>）。如果每次请求都新建连接，
      并发一上来就会撞上限，报 <code>Too many connections</code> ——
      这时候<strong>连运维想登进去救火都登不上</strong>。
    </div>

    <div class="highlight-box success">
      <strong>✅ 所以：连接必须复用。</strong>连接池就是干这个的 ——
      启动时建好一批连接放在池子里，请求来了借一个、用完还回去。
      省掉的是上面整张表的成本，只留下一次「借还」的内存操作。
    </div>

    <h2 class="section-title">⚙️ 连接池的关键参数</h2>
    <table class="data-table">
      <thead>
        <tr><th>参数</th><th>作用</th><th>怎么设</th></tr>
      </thead>
      <tbody>
        <tr><td><code>maxPoolSize</code></td><td>池子最多几个连接</td><td><strong>最重要</strong>，见下节</td></tr>
        <tr><td><code>minIdle</code></td><td>保持最少几个空闲连接</td><td>等于平时的并发量，避免流量来了现建</td></tr>
        <tr><td><code>connectionTimeout</code></td><td>借连接的最长等待</td><td><strong>必须设</strong>，否则请求会无限挂住</td></tr>
        <tr><td><code>idleTimeout</code></td><td>空闲多久回收连接</td><td>小于数据库的 <code>wait_timeout</code>，否则会拿到已被服务端断掉的死连接</td></tr>
        <tr><td><code>maxLifetime</code></td><td>连接存活上限</td><td>略小于数据库 / 负载均衡的连接上限，强制轮换</td></tr>
        <tr><td><code>leakDetection</code></td><td>借出太久就告警</td><td>开发阶段打开，能抓出忘记归还的代码</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🚀 亲手跑一遍：池子多大才合适</h2>
    <div class="section-content">
      <p>直觉会说「池子当然越大越好，排队少」。但<strong>每个连接在数据库里都要占一份资源</strong>，
      连接一多，数据库内部就开始互相抢 CPU、抢锁、抢缓冲池，<strong>单条查询反而变慢</strong>。
      这个模型里有个最优点。</p>
    </div>

    <CodeRunner :initial-code="poolSizing" />

    <div class="highlight-box success">
      <strong>✅ 结论：池子大小不是「越大越好」，而是要匹配数据库的处理能力。</strong>
      一个常用的起点是 <strong>CPU 核数 × 2~4</strong>（数据库那边也一样），
      然后用压测找自己的拐点。<strong>连接数设成几百，通常只会让数据库更慢。</strong>
    </div>

    <h2 class="section-title">🐛 N+1：最常见的「慢」其实不在 SQL 里</h2>
    <div class="section-content">
      <p>N+1 是指：先查一次拿到 N 条记录，然后<strong>为了每条记录再查一次</strong>，
      总共 1 + N 次查询。它在 ORM 里几乎是默认行为 ——
      因为你「访问关联对象」时，ORM 才懒加载去查，而你根本感觉不到。</p>
    </div>

    <pre class="code-block">{{ nPlusOneCode }}</pre>

    <CodeRunner :initial-code="nPlusOneCost" />

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>查询次数</th><th>怎么做</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr><td>A 逐条查（N+1）</td><td>1 + N</td><td>ORM 懒加载 / 循环里查</td><td>❌ 永远不要</td></tr>
        <tr><td>B JOIN</td><td>1</td><td>一次带出来</td><td>✅ 关联字段少、一对一/一对少</td></tr>
        <tr><td>C 批量 IN</td><td>2</td><td>先查主表，收集 id，再 <code>WHERE id IN (...)</code></td><td>✅ 一对多、多对多，最通用</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 为什么批量 IN 常常比 JOIN 更好用：</strong>
      <code>IN</code> 的列表长度要控制（一般几百到一千，分批发），
      但它<strong>不会因为关联表变大而导致结果集膨胀</strong>（JOIN 一对多时行数会翻倍）。
      而且它天然契合缓存 —— 查出来的关联对象可以先看缓存，只对没命中的 id 发查询。
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 怎么发现 N+1：</strong>① 打开 ORM 的 SQL 日志，数一数一次请求发了几条 SQL；
      ② 用 APM 看「单次请求的数据库调用次数」这个指标；
      ③ 看到成千上万条只差一个参数的 SQL —— 那就是它。
      <strong>这件事光看单个 SQL 的执行计划是发现不了的</strong>，
      它必须从「一次请求」的视角去看。
    </div>

    <h2 class="section-title">📦 批量写入：同一个道理，方向反过来</h2>
    <div class="section-content">
      <p>读有 N+1，写有「循环单条 INSERT」。同样的 1 万行数据：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>往返次数</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>循环 <code>INSERT</code> 单行</td><td>10000</td><td>每次还要提交一次事务</td></tr>
        <tr><td>多值 <code>INSERT ... VALUES (..),(..),(..)</code></td><td>10（每批 1000）</td><td>SQL 长度要控制，别超 <code>max_allowed_packet</code></td></tr>
        <tr><td><code>LOAD DATA</code> / <code>COPY</code></td><td>1</td><td>大批量导入的首选</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 批量写入的两个坑：</strong>
      ① <strong>一个超长事务</strong> —— 1 万行塞进一个事务里，undo 会膨胀、锁会持有很久。
      正确做法是<strong>分批提交</strong>（比如每 1000 行一个事务）。
      ② <strong>SQL 超长</strong> —— 超过 <code>max_allowed_packet</code> 直接报错，
      而且超长 SQL 的解析本身也很慢（要生成执行计划）。
    </div>

    <h2 class="section-title">🔍 连接泄漏：最难查的那类问题</h2>
    <div class="section-content">
      <p>连接泄漏指的是<strong>借了不还</strong>：某条代码路径出了异常，
      没走到 <code>finally</code> / <code>defer</code> 里的归还逻辑。
      池子里的连接一条条被吃掉，最后所有请求都在等连接超时。</p>
      <p>它的症状很有辨识度：<strong>服务刚启动时一切正常，跑一段时间后开始大面积超时，
      重启就好了</strong> —— 因为重启把池子清空了。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 三道防线：</strong>
      ① 用 <strong>连接池自带的泄漏检测</strong>（借出超过 N 秒就打印调用栈）——
      这是唯一能直接指到问题代码的手段；
      ② 所有获取连接的地方都用 <code>try...finally</code> 包裹（现代语言用
      <code>with</code> / <code>use</code> / <code>defer</code> 更保险）；
      ③ 设置 <code>maxLifetime</code>，让连接定期强制轮换，
      就算漏了也只是慢性泄漏而不是必然崩。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 建连接要 5~10 ms 且占服务端内存，必须复用；数据库连接数有硬上限。</p>
      <p>· 池子大小<strong>有最优点</strong>（匹配数据库处理能力），不是越大越好。</p>
      <p>· N+1 是最常见的性能问题，而且看单条 SQL 的执行计划发现不了 ——
      要从「一次请求发了几条 SQL」的角度看。</p>
      <p>· 批量写要<strong>分批提交</strong>，既避免长事务又避免 SQL 超长。</p>
      <p>· <code>connectionTimeout</code> 和 <code>maxLifetime</code> 是必须设的，
      泄漏检测是唯一能定位漏点的手段。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const nPlusOneCode = `// 想要的：列出 100 个订单，每个显示下单人的昵称

// ❌ A. N+1 —— ORM 里最自然的写法
const orders = await db.query('SELECT * FROM orders WHERE user_id = ? LIMIT 100')
for (const o of orders) {
  o.user = await db.query('SELECT nickname FROM users WHERE id = ?', [o.user_id])
  //  ↑ 循环里查库，100 个订单就是 100 次往返
}

// ✅ B. JOIN —— 一次拿回来
const rows = await db.query(\`
  SELECT o.*, u.nickname
  FROM orders o JOIN users u ON u.id = o.user_id
  WHERE o.user_id = ? LIMIT 100
\`)

// ✅ C. 批量 IN —— 两次往返，且关联对象可以走缓存
const orders2 = await db.query('SELECT * FROM orders WHERE user_id = ? LIMIT 100')
const ids = [...new Set(orders2.map(o => o.user_id))]
const users = await db.query('SELECT id, nickname FROM users WHERE id IN (?)', [ids])
const byId = new Map(users.map(u => [u.id, u]))
orders2.forEach(o => { o.user = byId.get(o.user_id) })
`

const poolSizing = `// ============ 连接池大小的取舍模型 ============
// 前提: 数据库的处理能力是"有限且有争抢代价"的。
// 并发查询越多, 每条查询就越慢 —— 不是线性变慢, 而是因为
// 锁竞争、缓冲池换页、CPU 上下文切换而"超线性"变慢。
//   serviceMs(n) = base * (1 + (n / KNEE) ^ 2)      n = 同时在数据库里跑的查询数
// 这个平方项是模型的假设, 真实曲线形状不同, 但"存在最优点"是共性。
const BASE_MS = 1          // 无争抢时一条查询的耗时
const KNEE = 50            // 争抢开始明显的并发数
const CONCURRENCY = 200    // 某时刻同时打过来的请求数

function serviceMs(inDb) {
  return BASE_MS * (1 + Math.pow(inDb / KNEE, 2))
}

// 所有请求同时到达, 池子 P -> 分成 ceil(200/P) 批, 每批内部的查询互相争抢
function analyze(pool) {
  const batches = Math.ceil(CONCURRENCY / pool)
  let sumWait = 0
  let maxWait = 0
  let elapsed = 0
  for (let b = 0; b < batches; b++) {
    const inBatch = Math.min(pool, CONCURRENCY - b * pool)
    const s = serviceMs(inBatch)     // 这一批里每条查询实际要花的时间
    for (let i = 0; i < inBatch; i++) {
      const w = elapsed
      sumWait += w
      if (w > maxWait) maxWait = w
    }
    elapsed += s
  }
  return {
    batches: batches,
    avgWait: sumWait / CONCURRENCY,
    maxWait: maxWait,
    total: elapsed,
    perQuery: serviceMs(pool),
  }
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log(CONCURRENCY + ' 个请求同时到达; 单条查询在无争抢时 ' + BASE_MS + ' ms')
log('')
log(pad('池子大小', 11) + pad('同时在库里跑', 15) + pad('单条查询耗时', 15) +
    pad('平均等待', 12) + pad('最大等待', 12) + '全部跑完')
log('-'.repeat(84))
for (const pool of [5, 10, 20, 50, 100, 200]) {
  const r = analyze(pool)
  log(pad(pool, 11) + pad(Math.min(pool, CONCURRENCY), 15) +
      pad(r.perQuery.toFixed(1) + ' ms', 15) +
      pad(r.avgWait.toFixed(0) + ' ms', 12) +
      pad(r.maxWait.toFixed(0) + ' ms', 12) +
      r.total.toFixed(0) + ' ms')
}
log('')
log('👉 池子从 5 加到 50, 总耗时一路下降 —— 因为排队少了。')
log('👉 但到 100、200 之后反而变慢了: 更多查询同时挤进数据库,')
log('   互相抢锁、抢缓冲池、抢 CPU, 每条查询自己变得又慢又抖。')
log('')
log('👉 这就是为什么"池子开到几百"是反效果: 你把压力从"应用排队"')
log('   转成了"数据库内部互踩", 后者的代价更高、也更不可控。')
log('')
log('👉 记住这个判断方向: 池子大小应该匹配「数据库能舒服地同时处理多少查询」,')
log('   而不是「应用想同时发多少请求」。常用起点是 CPU 核数的 2~4 倍, 再压测找拐点。')
`

const nPlusOneCost = `// N+1 vs JOIN vs 批量 IN 的往返成本
const RTT = 0.5            // 一次网络往返 (同机房)
const PK_LOOKUP = 0.1      // 主键点查的执行时间
const JOIN_QUERY = 0.8     // 一次 JOIN 查询的执行时间
const IN_QUERY = 0.4       // 一次批量 IN 的执行时间
const LIST_QUERY = 0.6     // 查订单列表本身的执行时间

function costNPlusOne(n) {
  return (RTT + LIST_QUERY) + n * (RTT + PK_LOOKUP)
}
function costJoin() {
  return RTT + JOIN_QUERY
}
function costBatchIn() {
  return (RTT + LIST_QUERY) + (RTT + IN_QUERY)
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('场景: 列出 N 个订单, 每个都要带上用户昵称')
log('')
log(pad('N', 10) + pad('A 逐条查(N+1)', 18) + pad('B JOIN', 14) + pad('C 批量 IN', 14) + 'A / C 倍数')
log('-'.repeat(74))
for (const n of [10, 100, 1000, 10000]) {
  const a = costNPlusOne(n)
  const b = costJoin()
  const c = costBatchIn()
  log(pad(n.toLocaleString(), 10) + pad(a.toFixed(1) + ' ms', 18) +
      pad(b.toFixed(1) + ' ms', 14) + pad(c.toFixed(1) + ' ms', 14) +
      (a / c).toFixed(0) + 'x')
}
log('')
log('👉 注意 A 列是随 N 线性上涨的: N 从 100 变 1000, 耗时也涨 10 倍。')
log('   而 B、C 两列是常数 —— 不管列表多长, 往返次数都不变。')
log('')
log('👉 这就是 N+1 最恶心的地方: 单次查询只要 0.1 ms, 看起来毫无问题,')
log('   但它是被乘了一个几百上千的系数。你在监控里看到的"每条 SQL 都很快",')
log('   和用户感受到的"这个页面要转 3 秒", 说的其实是两件事。')
log('')
log('👉 还有一层隐性成本: 这 1000 次往返里, 每一次都可能排队等连接。')
log('   在连接池紧张的时候, N+1 会同时把连接池吃空 —— 影响的不只是这个请求。')
`
</script>
