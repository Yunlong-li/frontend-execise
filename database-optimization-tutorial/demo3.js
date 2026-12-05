// ============================================================
// demo3.js —— 联合索引里，列的顺序到底有多重要（真实 SQLite）
// 运行方式：node demo3.js
//
// 同一个查询、同一批数据，只把联合索引里两列的顺序换一下，
// 就能差出十倍、甚至上千倍。
//
// 场景取自第 ② 章：订单列表页
//   "查我的订单，状态是已付款的，按时间倒序，取第 1 页"
//   SELECT * FROM orders
//    WHERE user_id = ? AND status = ?
//    ORDER BY created_at DESC LIMIT 20
//
// 这一节把这条 SQL 拆成两件事分别看：
//   ① 过滤：WHERE 用不用得上索引   ← 决定"要读多少行"
//   ② 排序：ORDER BY 能不能省掉    ← 决定"要不要额外排一遍"
// ============================================================

import {
  makeDb, show, head, hr, log, ms, planLine, NORMAL_USER, HOT_USER,
} from './demo-lib.js'

const d = makeDb()
const { db } = d

// ------------------------------------------------------------
hr('① 先看过滤：哪种列顺序能少读行')
// ------------------------------------------------------------
log(`查的是大客户 user_id = ${HOT_USER}（90 万单）里 status = 2 的部分。`)
log('两个索引只有列顺序不同 —— 一个是 (user_id, created_at, status)，')
log('一个是 (user_id, status, created_at)。')
log('')
log('为了让"读了多少行"真正体现在耗时里，这里用 COUNT(*)：')
log('如果写 LIMIT 20，引擎找到 20 行就停了，看不出差别。')
log('')

const COUNT_SQL = 'SELECT COUNT(*) FROM orders WHERE user_id = ? AND status = ?'

db.exec('CREATE INDEX idx_a ON orders(user_id, created_at, status)')
head()
const byA = show(db, '(user_id, created_at, status)', COUNT_SQL, [HOT_USER, 2])

db.exec('DROP INDEX idx_a')
db.exec('CREATE INDEX idx_b ON orders(user_id, status, created_at)')
const byB = show(db, '(user_id, status, created_at)', COUNT_SQL, [HOT_USER, 2])

log('')
log(`👉 索引 A 的计划是 (user_id=?)：只用了第一列。`)
log('   为什么？因为索引是按 user_id → created_at → status 排的，')
log('   "status = 2" 这一列排在最里面，它只在**同一个 user_id 内**才有序 ——')
log('   索引没法直接跳到 status=2 的位置，只能把 user_id=0 的 90 万条')
log('   全部读出来，再逐条扔掉 status ≠ 2 的。')
log('')
log(`👉 索引 B 的计划是 (user_id=? AND status=?)：两列全用上了。`)
log('   它先跳到 user_id=0, status=2 那一小段，数完就走。')
log('')
log(`👉 结果 ${ms(byA.ms)} → ${ms(byB.ms)}，快了约 ${Math.round(byA.ms / byB.ms)} 倍。`)
log('')
log('👉 口诀：**等值过滤的列，要放在联合索引的前面。**')
log('   因为只有排在前面的列，才能把"后面那些列"切成一段段连续的值。')
log('   放在最后面的列，等于只在自己那个小段里有序 —— 挑不出来。')

// ------------------------------------------------------------
hr('② 再看排序：ORDER BY 能不能蹭到索引')
// ------------------------------------------------------------
log('现在把 SQL 换回真实的样子 —— 要的是"按时间倒序的前 20 条"：')
log('')
log('  SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20')
log('')
log('先只建一个普通的 idx_user(user_id)：')
log('')

db.exec('DROP INDEX idx_b')
db.exec('CREATE INDEX idx_user ON orders(user_id)')
head()
const sortBad = show(db, 'idx_user(user_id)',
  'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
  [HOT_USER])

log('')
log('👉 注意计划里的那半句：**USE TEMP B-TREE FOR ORDER BY**。')
log('   idx_user 只告诉我们"哪些行属于这个用户"，但它在这些行里面')
log('   是按什么顺序排的？是按 rowid，不是按 created_at。')
log('   所以引擎只能：把 90 万行全部捞出来 → 塞进临时 B 树排序 → 取前 20。')
log('   （MySQL 里这半句叫 Using filesort，是同一个东西。）')
log('')
log('   LIMIT 20 在这里**完全没用** —— 因为不排完序就不知道前 20 是谁。')

db.exec('DROP INDEX idx_user')
db.exec('CREATE INDEX idx_uc ON orders(user_id, created_at)')
log('')
log('现在换成联合索引 idx_uc(user_id, created_at)：')
log('')
head()
const sortGood = show(db, 'idx_uc(user_id, created_at)',
  'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
  [HOT_USER])

log('')
log('👉 临时 B 树那半句消失了。')
log('   因为索引里的行**本来就是这个顺序**：先 user_id，再 created_at。')
log('   定位到 user_id=0 的最后一段，往回倒着读 20 条，收工。')
log('   计划里没有"排序"这一步，所以叫"排序被索引消化掉了"。')
log('')
log(`👉 ${ms(sortBad.ms)} → ${ms(sortGood.ms)}，快了约 ${Math.round(sortBad.ms / sortGood.ms).toLocaleString()} 倍。`)

// ------------------------------------------------------------
hr('③ 把两件事合起来')
// ------------------------------------------------------------
log('真实的那条 SQL 是两者都要：WHERE 过滤 + ORDER BY 排序。')
log('')
log('  SELECT * FROM orders')
log('   WHERE user_id = ? AND status = ?')
log('   ORDER BY created_at DESC LIMIT 20')
log('')
log('理想索引 = 过滤列在前 + 排序列在后：')
log('')
log('  (user_id, status, created_at)')
log('   └─等值─┘ └─等值─┘ └──排序──┘')
log('')
log('   前两列都是等值条件，顺序其实可以互换（谁前谁后都行）；')
log('   但排序那一列**必须放在最后**，因为只有等值列都固定下来之后，')
log('   剩下的部分才是按它有序的。')
log('')
log('如果排序列夹在中间 —— 比如 (user_id, created_at, status) ——')
log('   user_id 定位到一段之后，段内是按 created_at 排的，')
log('   而 status 是无序的，就退化成 ① 里那种"读完再扔"。')

db.exec('DROP INDEX idx_uc')
db.exec('CREATE INDEX idx_best ON orders(user_id, status, created_at)')
log('')
head()
const best = show(db, '(user_id, status, created_at)',
  'SELECT * FROM orders WHERE user_id = ? AND status = ? ORDER BY created_at DESC LIMIT 20',
  [HOT_USER, 2])
log('')
log('👉 计划里既用上了两列过滤，也没有临时 B 树 —— 这是这条 SQL 的终点。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('联合索引里列的顺序，按这个优先级排：')
log('')
log('  1. 等值条件（=）的列放最前 —— 把后面的列切成连续段')
log('  2. 范围条件（>/</BETWEEN）的列放中间')
log('  3. ORDER BY 的列放最后 —— 让排序被索引消化掉')
log('')
log('· 等值列之间可以互换顺序；但一旦有范围或排序，它们只能排最后。')
log('· 范围条件后面的列，用不上（demo2 ⑤ 的最左前缀，只是更长的版本）。')
log('')
log('👉 但别急着见查询就建索引 —— 一个表上索引越堆越多，')
log('   写入会越来越慢，而且很多是重复的。怎么取舍见 demo5。')

d.cleanup()
