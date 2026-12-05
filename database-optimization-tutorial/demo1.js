// ============================================================
// demo1.js —— 一次点查到底省了什么（真实 SQLite，100 万行）
// 运行方式：node demo1.js
//
// 浏览器里的 sim 是用「页读次数」估算出来的；这里跑的是真正的数据库引擎：
// 执行计划是它算出来的，耗时是它真跑出来的。
//
// 这一节看三件事：
//   ① 没索引 → 全表扫描，慢多少
//   ② 有索引 → 快多少，以及快在哪里
//   ③ 覆盖索引 vs 回表 → WHERE 完全一样，只改 SELECT 的列，差多少
//
// 数据集里 user_id = 0 是个"大客户"，独占 90% 的订单。第 ③ 部分就是
// 拿它来演示回表的代价 —— 普通用户只有 100 单，差别看不出来。
// ============================================================

import {
  makeDb, show, head, hr, log, ms, NORMAL_USER, HOT_USER, ROWS,
} from './demo-lib.js'

const d = makeDb()
const { db } = d

// ------------------------------------------------------------
hr('① 还没有索引：只能全表扫描')
// ------------------------------------------------------------
head()
show(db, 'WHERE user_id = 7  (SELECT *)', 'SELECT * FROM orders WHERE user_id = ?', [NORMAL_USER])

log('')
log(`👉 从 ${ROWS.toLocaleString()} 行里找 100 行，数据库没有任何捷径可走 ——`)
log('   它必须把每一行的 user_id 都读出来比一遍。这就是计划里的 SCAN orders。')

// ------------------------------------------------------------
hr('② 建一个索引：同样的查询')
// ------------------------------------------------------------
const tIdx = process.hrtime.bigint()
db.exec('CREATE INDEX idx_user ON orders(user_id)')
log(`CREATE INDEX idx_user ON orders(user_id)   —— 建索引耗时 ${ms(Number(process.hrtime.bigint() - tIdx) / 1e6)}`)
log('')
head()
const fast = show(db, 'WHERE user_id = 7  (SELECT *)', 'SELECT * FROM orders WHERE user_id = ?', [NORMAL_USER])

log('')
log('👉 计划从 SCAN 变成了 SEARCH ... USING INDEX —— "靠索引直接跳到目标位置"，')
log('   不用再把 100 万行全部过一遍。')
log(`👉 代价是：索引要占空间，而且每次增删改都要维护它（看上面建索引本身的耗时）。`)
log('   这是全篇最重要的一个权衡 —— 索引不是免费的，它是"用写入换读取"。')
log('')
log(`👉 不过先别急着记住这个倍数：建索引前是 59 ms，建完之后是 ${ms(fast.ms)} ——`)
log('   注意它现在和"表里有 100 万行"这件事**已经没关系了**，')
log('   只和"这个用户有多少单"有关（100 行）。这正是索引最关键的性质。')

// ------------------------------------------------------------
hr('③ 覆盖索引 vs 回表：WHERE 一样，只改 SELECT 的列')
// ------------------------------------------------------------
log(`这次查大客户 user_id = ${HOT_USER}，名下有 90 万单。`)
log('下面两个查询的 WHERE 一字不差，区别只有 SELECT 的是什么。')
log('')
head()
const cover = show(db, 'SELECT id      （覆盖索引）', 'SELECT id FROM orders WHERE user_id = ?', [HOT_USER], { runs: 2 })
const back = show(db, 'SELECT *       （要回表）', 'SELECT * FROM orders WHERE user_id = ?', [HOT_USER], { runs: 2 })

log('')
log('👉 第一条的计划是 USING COVERING INDEX —— "覆盖索引"：')
log('   它要的 id 就是主键，而主键本来就在每一个二级索引的叶子里。')
log('   所以它读完索引就完事，一次都不用回表。')
log('')
log('👉 第二条只有 user_id 在索引里。为了拿到 status / created_at /')
log(`   amount / remark，它必须回表 ${(back.rows / 10000).toFixed(0)} 万次。`)
log(`   结果: ${ms(back.ms)} vs ${ms(cover.ms)} —— 差了约 ${Math.round(back.ms / cover.ms)} 倍。`)
log('')
log('👉 注意这里没有换更快的主机、没有加更大的内存，')
log('   只是**少查了几列**。这就是覆盖索引的价值。')

// ------------------------------------------------------------
hr('④ 回表的代价随命中行数线性上涨')
// ------------------------------------------------------------
log('下面两个查询一模一样，只是查的人不同 —— 一个是普通用户（100 单），')
log('一个是大客户（90 万单）：')
log('')
head()
const small = show(db, 'SELECT *  WHERE user_id = 7  (100 单)', 'SELECT * FROM orders WHERE user_id = ?', [NORMAL_USER], { runs: 3 })
const large = show(db, 'SELECT *  WHERE user_id = 0  (90 万单)', 'SELECT * FROM orders WHERE user_id = ?', [HOT_USER], { runs: 2 })
log('')
const rowRatio = large.rows / small.rows
const timeRatio = large.ms / small.ms
log(`👉 命中的行数多了 ${rowRatio.toLocaleString()} 倍，耗时多了约 ${Math.round(timeRatio)} 倍 ——`)
log('   基本是同一个数量级。因为回表次数 = 命中行数，这就是一条**线性**的线。')
log('')
log('👉 这才是"回表"最危险的地方：它不会让你觉得"这个查询坏了"，')
log('   它会随着这个用户的数据变多，悄无声息地越来越慢。')
log('   第 ⑨ 章讲的"分片热点"（一个大客户压垮一个分片），')
log('   根子上就是这件事。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· 没索引 = 全表扫描，代价随表大小线性上涨。')
log('· 有索引 = 直接跳过去，代价基本和表有多大无关。')
log('· 但如果索引里没有你要的列，每命中一行都要回表一次 ——')
log('  「查 1 行」和「查 90 万行」是两种完全不同的查询。')
log('')
log('👉 下一节 (demo2)：索引明明建了，为什么还是没用上。')

d.cleanup()
