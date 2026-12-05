// ============================================================
// demo6.js —— N+1：每条 SQL 都快，整个接口却很慢（真实 SQLite）
// 运行方式：node demo6.js
//
// 前五节都在优化"一条 SQL"。这一节换一个层面：
//
//   某条 SQL 只要 50 µs，但一个接口把它执行了 200 次。
//
// 这就是 N+1 问题 —— 单条 SQL 再好也救不了它，因为问题不在 SQL 里，
// 在**调用它的那段代码**里。
//
// 场景：商品列表页 / 用户列表页，要显示"每个用户有多少订单"。
// ============================================================

import {
  makeDb, bench, show, head, hr, log, ms, pad, USERS,
} from './demo-lib.js'

const d = makeDb()
const { db } = d
db.exec('CREATE INDEX idx_user ON orders(user_id)')

// 一张用户表（demo-lib 只建了 orders）
db.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)')
db.exec('BEGIN')
const insUser = db.prepare('INSERT INTO users VALUES (?, ?)')
for (let i = 0; i < USERS; i++) insUser.run(i, 'user-' + i)
db.exec('COMMIT')

// 数 SQL 条数用 —— N+1 的"N"到底有多大，看这个数字最直观
let nStmt = 0
const q  = (sql, ...p) => { nStmt++; return db.prepare(sql).all(...p) }
const q1 = (sql, ...p) => { nStmt++; return db.prepare(sql).get(...p) }

// 注意：这里刻意跳过 user_id = 0（那个 90 万单的大客户）。
// 否则一条 COUNT(*) 就会淹没全部噪音，让这节变成"大客户专题"。
const FIRST = 1

// ---------- 方式 A：N+1 ----------
function nPlusOne(n) {
  nStmt = 0
  const users = q(`SELECT id, name FROM users WHERE id BETWEEN ? AND ?`, FIRST, FIRST + n - 1)
  let total = 0
  for (const u of users) {
    total += q1('SELECT COUNT(*) c FROM orders WHERE user_id = ?', u.id).c
  }
  return { total, stmts: nStmt }
}

// ---------- 方式 B：一次 IN ----------
function batchIn(n) {
  nStmt = 0
  const users = q(`SELECT id, name FROM users WHERE id BETWEEN ? AND ?`, FIRST, FIRST + n - 1)
  const ids = users.map((u) => u.id)
  const marks = ids.map(() => '?').join(',')
  const counts = q(
    `SELECT user_id, COUNT(*) c FROM orders WHERE user_id IN (${marks}) GROUP BY user_id`,
    ...ids,
  )
  const map = new Map(counts.map((r) => [r.user_id, r.c]))
  let total = 0
  for (const u of users) total += map.get(u.id) || 0
  return { total, stmts: nStmt }
}

// ------------------------------------------------------------
hr('① 两条路的 SQL 长什么样')
// ------------------------------------------------------------
log('方式 A（N+1）：先查列表，再**循环**里一条条查')
log('')
log('  SELECT id, name FROM users WHERE id BETWEEN 1 AND 200   -- 1 条')
log('  SELECT COUNT(*) FROM orders WHERE user_id = 1           -- ┐')
log('  SELECT COUNT(*) FROM orders WHERE user_id = 2           -- │ 循环')
log('  ...                                                     -- │ 200 条')
log('  SELECT COUNT(*) FROM orders WHERE user_id = 200         -- ┘')
log('')
log('方式 B（批量 IN）：把 N 个 id 一次打包过去')
log('')
log('  SELECT id, name FROM users WHERE id BETWEEN 1 AND 200   -- 1 条')
log('  SELECT user_id, COUNT(*) FROM orders')
log('   WHERE user_id IN (1, 2, 3, ..., 200) GROUP BY user_id  -- 1 条')
log('')
log('👉 重点：**方式 A 里的每一条 SQL 本身都是好 SQL。**')
log('   走 idx_user，50 µs 左右。单看慢查询日志，一条都挑不出来。')

// ------------------------------------------------------------
hr('② 200 个用户：实测')
// ------------------------------------------------------------
const N = 200
const bA = bench(() => nPlusOne(N).total, { runs: 3 })
const stmtsA = nPlusOne(N).stmts
const bB = bench(() => batchIn(N).total, { runs: 3 })
const stmtsB = batchIn(N).stmts

log(pad('方式', 22) + pad('SQL 条数', 12) + pad('返回行数', 12) + '耗时(best-of-N)')
log('─'.repeat(62))
log(pad('A  N+1', 22) + pad(String(stmtsA), 12) + pad(String(N), 12) + ms(bA.ms))
log(pad('B  批量 IN', 22) + pad(String(stmtsB), 12) + pad(String(N), 12) + ms(bB.ms))
log('')
log(`👉 ${stmtsA} 条 SQL → ${stmtsB} 条，SQL 条数少了 ${(stmtsA / stmtsB).toFixed(0)} 倍。`)
log(`   但耗时只从 ${ms(bA.ms)} 变成 ${ms(bB.ms)}，才快了约 ${Math.round(bA.ms / bB.ms)} 倍。`)
log('')
log('⚠️ **这个倍数小得有点反常，而它恰恰是本节最重要的一课。**')
log('')
log('   说明一下为什么会这样：这个库就建在同一个进程里，')
log('   中间没有网络、没有连接池、没有协议序列化 ——')
log('   "发一条 SQL"在本机几乎等于一次函数调用。')
log('   所以 N 次来回的成本被压到几乎看不见，只剩"多解析了 N 次 SQL"')
log('   那点 CPU 开销，200 条加起来也就两三毫秒。')
log('')
log('👉 而真实环境里，每一次来回的账是这样的：')
log('')
log('     · 应用服务器 ↔ 数据库服务器，一个网络往返 0.2~1 ms')
log('     · 每次都要从连接池借还一次连接')
log('     · 每次都要走一遍协议编解码')
log('     · 每次都要单独开事务、写日志')
log('')
log(`   按 0.5 ms 一个来回算，${stmtsA} 条就是大约 ${(stmtsA * 0.5 / 1000).toFixed(1)} 秒 ——`)
log('   而且这笔钱是**纯等网络**，数据库本身的 CPU 一点都不忙。')
log('')
log('👉 所以结论要说得更准确一点：')
log('')
log('   **N+1 的代价几乎全部在"来回"上，不在数据库里。**')
log('   这意味着两件事：')
log('     ① 你在本机测不出它 —— 本地开发环境永远是"最近"的')
log('     ② 你的数据库指标也会骗你 —— 慢查询日志里干干净净，')
log('        数据库 CPU 也不高，因为瓶颈在网络和应用服务器上')
log('')
log('   这就解释了为什么 N+1 能活到线上：**没有任何一个监控指标会报警，')
log('   除了接口的响应时间。**')
log('')
log('   还要注意：这里 N=200，只翻一页 200 条。')
log('   如果列表是 1000 条，或者这段代码在循环里被再嵌套一层，')
log('   次数就是 1000 或者 1000×N —— **N+1 的 N 是可以失控的。**')

// ------------------------------------------------------------
hr('③ 把 N 拉大，看两条曲线的形状')
// ------------------------------------------------------------
log('这张表里最该看的**不是耗时那一列，是最后那一列**：')
log('')
log(pad('N', 8) + pad('A  N+1', 14) + pad('B  批量 IN', 14) + pad('A 的 SQL 条数', 14) + 'B 的 SQL 条数')
log('─'.repeat(66))
for (const n of [10, 50, 200, 500]) {
  const a = bench(() => nPlusOne(n).total, { runs: 2 })
  const b = bench(() => batchIn(n).total, { runs: 2 })
  log(pad(String(n), 8) + pad(ms(a.ms), 14) + pad(ms(b.ms), 14) + pad(String(n + 1), 14) + '2')
}
log('')
log('👉 本机耗时上，A 和 B 都在涨 —— 因为两种方式都要真去数那些行的 COUNT，')
log('   这部分谁也省不掉。所以在这里，A 只是"慢一点"。')
log('')
log('👉 但看 SQL 条数：A 从 11 涨到 501，B **永远是 2**。')
log('   而这个数字，才是搬到真实网络上会被乘以"每个来回 0.5 ms"的东西。')
log('   本机不放大它 —— 生产环境会。')
log('')
log('👉 这才是 N+1 真正可怕的地方：**它在小数据量下完全正常。**')
log('   测试环境 10 个用户，A 也就慢几百微秒，没人会觉得有问题。')
log('   上线后用户量涨上来，同一条代码路径突然就超时了。')

// ------------------------------------------------------------
hr('④ 现实里的坑：IN 不能无限长')
// ------------------------------------------------------------
log('那是不是"以后都写 IN 就完了"？也不是，有两个真实的限制：')
log('')
log('① **参数个数有上限。**')
log('   · SQLite：默认 32766 个绑定参数')
log('   · MySQL：受 max_allowed_packet 限制，实践中一般按 1000 一批')
log('   · Oracle：IN 列表最多 1000 个，超了直接报 ORA-01795')
log('   → 所以真实代码里要**分批**：把 10 万个 id 切成 100 个一批，')
log('     在应用层拼好结果。切片大小要可配置，别写死。')
log('')
log('② **一次 IN 太多行，可能反而不走索引。**')
log('   优化器面对一个巨大的 IN 列表，可能判断"这几乎等于全表"')
log('   而放弃索引 —— 又回到 demo5 那个选择率问题。')
log('   所以批大小不是越大越好，需要压测。')
log('')
log('👉 更根本的出路是换掉"N+1 里的 N"本身：')
log('   · ORM 的关联预加载（JOIN / include / with / select_related）')
log('     让数据库一次 JOIN 出来，应用层只发一条 SQL')
log('   · 数据量大的报表类需求，改成异步任务 + 缓存结果，')
log('     别在请求链路里实时算')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· N+1 = 1 条主查询 + N 条子查询，**N 次来回**。')
log('· 它躲得过慢查询日志 —— 每一条单独看都是微秒级的好 SQL；')
log('  数据库 CPU 也不会高，因为时间全花在网络等待上。')
log('· 它的代价随 N **线性上涨**，而小数据量下完全看不出来 ——')
log('  所以本地开发和测试环境都发现不了它。')
log('· 解法是"减少来回"：批量 IN（注意分批）、JOIN 预加载、异步化。')
log('')
log('👉 排查手法：在 ORM / SQL 中间件里挂一个"每请求执行了多少条 SQL"')
log('   的计数器。**一个请求超过十几条 SQL 就值得看一眼。**')
log('   这个计数器比任何慢查询日志都更早发现问题。')
log('')
log('👉 下一节 (demo7)：往回看写入侧 —— 批量插入和事务，')
log('   同一个道理：来回多不多。')

d.cleanup()
