// ============================================================
// demo2.js —— 索引明明建了，为什么没用上（真实 SQLite，100 万行）
// 运行方式：node demo2.js
//
// 这一节把第 ② 章那张"索引失效场景"的表，一条条真跑一遍。
// 每条查询下面都打出了引擎真实的执行计划 ——
// 看 SCAN 还是 SEARCH，就知道索引到底有没有被用上。
//
// 建好的索引：
//   idx_user   (user_id)
//   idx_remark (remark)
//   idx_us     (user_id, status)      <- 用来演示最左前缀
// ============================================================

import {
  makeDb, show, head, hr, log, pad, ms, planLine, NORMAL_USER,
} from './demo-lib.js'

const d = makeDb()
const { db } = d

db.exec('CREATE INDEX idx_user   ON orders(user_id)')
db.exec('CREATE INDEX idx_remark ON orders(remark)')
db.exec('CREATE INDEX idx_us     ON orders(user_id, status)')

// ------------------------------------------------------------
hr('① 正常的写法：能走索引')
// ------------------------------------------------------------
head()
const okEq = show(db, "WHERE user_id = 7", 'SELECT * FROM orders WHERE user_id = ?', [NORMAL_USER])
show(db, "WHERE user_id > 995  (范围)", 'SELECT * FROM orders WHERE user_id > ?', [995])

log('')
log('👉 等值、范围都能用上索引，计划里是 SEARCH ... USING INDEX。')
log('   范围查询 (>) 也能用，只是索引里一次要读一段而不是一个点。')

// ------------------------------------------------------------
hr('② 四种让索引失效的写法')
// ------------------------------------------------------------
head()
const noIdx = show(db, 'WHERE user_id + 1 = 8      (列上做运算)',
  'SELECT * FROM orders WHERE user_id + 1 = ?', [8])
const casted = show(db, "WHERE CAST(user_id AS TEXT) = '7'",
  'SELECT * FROM orders WHERE CAST(user_id AS TEXT) = ?', ['7'])
const orCase = show(db, 'WHERE user_id = 7 OR amount = 1.0',
  'SELECT * FROM orders WHERE user_id = ? OR amount = ?', [NORMAL_USER, 1.0])

log('')
log('👉 共同的根因只有一个：**索引里存的是「列的值」，不是「表达式的结果」。**')
log('')
log('   ① user_id + 1 = 8  →  索引里没有 "user_id + 1" 这个值，没法跳过去找，')
log('      只能把每一行的 user_id 取出来算一遍 —— 于是退化成全表扫描。')
log('   ② CAST(user_id AS TEXT) = \'7\'  →  同理。这就是"隐式类型转换"')
log('      最朴素的样子：只要在列上套了任何函数/类型转换，索引就废了。')
log('   ③ OR 两边必须**都能用索引**。amount 上没有索引，')
log('      所以引擎只能老老实实扫全表。')
log('')
log(`👉 对比一下代价：走索引的 ${ms(okEq.ms)}，全表扫描 ${ms(noIdx.ms)} / ${ms(casted.ms)} ——`)
log(`   差了大约 ${Math.round(noIdx.ms / okEq.ms).toLocaleString()} 倍。`)
log('')
log('👉 改法：')
log('   · 把运算挪到等号右边： WHERE user_id = 8 - 1')
log('   · 让参数的类型和列的类型一致（别给数字列传字符串）')
log('   · OR 的条件分别建索引；或者改写成 UNION ALL')

// ------------------------------------------------------------
hr('③ OR 的两种情况，别一棍子打死')
// ------------------------------------------------------------
head()
show(db, 'WHERE user_id = 7 OR user_id = 8   (同列 OR)',
  'SELECT * FROM orders WHERE user_id = ? OR user_id = ?', [7, 8])
show(db, 'WHERE user_id = 7 OR amount = 1.0  (跨列 OR)',
  'SELECT * FROM orders WHERE user_id = ? OR amount = ?', [7, 1.0])
log('')
log('👉 同一个列上的 OR，引擎能改写成一次范围扫描，索引照样用得上。')
log('   跨列 OR 才是问题所在。所以"OR 会让索引失效"要说得更准确：')
log('   **只有当 OR 的某一侧用不上索引时，整个查询才会退化。**')

// ------------------------------------------------------------
hr('④ LIKE：前缀能用索引，但"能用上"不等于"更快"')
// ------------------------------------------------------------
log('remark 列建了索引。看这两种 LIKE 的区别：')
log('')
head()
const likeSuffix = show(db, "remark LIKE '%ote-42'   (前导通配符)",
  "SELECT * FROM orders WHERE remark LIKE '%ote-42'")
const likePrefix = show(db, "remark LIKE 'note-4%'   (默认)",
  "SELECT * FROM orders WHERE remark LIKE 'note-4%'")

log('')
log("👉 前导通配符 '%...' 一定用不上索引 —— 因为索引是按值的**开头**排序的，")
log('   "以什么结尾"这件事它一无所知。这一条没有例外。')
log('')
log('👉 而前缀 LIKE 按理说是能用索引的。但看上面这条：它还是 SCAN！')
log('   原因是大小写不敏感：默认情况下 \'Note-4%\' 也要能匹配上 note-4，')
log('   而索引是按大小写敏感的顺序排的，引擎不敢用它。')

db.exec('PRAGMA case_sensitive_like = ON')
log('')
log('现在打开大小写敏感，同一个查询再跑一次：')
log('')
head()
const likeCs = show(db, "remark LIKE 'note-4%'   (大小写敏感)",
  "SELECT * FROM orders WHERE remark LIKE 'note-4%'")
log('')
log('👉 计划变了 —— 真的用上索引了（SEARCH ... USING INDEX idx_remark）。')
log(`   但耗时反而变成了 ${ms(likeCs.ms)}，比全表扫描的 ${ms(likePrefix.ms)} **还慢**。`)
log('')
log('👉 这是全篇最值得记住的一课之一：**"用上索引"从来不等于"更快"。**')
log('   这里 LIKE \'note-4%\' 命中了 11 万行（11%），索引定位完之后')
log('   还要为这 11 万行逐一回表 —— 而全表扫一遍只用顺序读 100 万行。')
log('   顺序读比随机回表便宜得多，所以扫描赢了。')
log('')
log('👉 引擎本来应该自己算清楚这笔账（demo5 会讲它靠什么算）。')
log('   这里用 PRAGMA 强行改变条件，才让它选了索引。真实业务里')
log('   更常见的场景是：**索引建了，但优化器权衡之后主动不用它** ——')
log('   那不是 bug，是正确的决定。')
db.exec('PRAGMA case_sensitive_like = OFF')

// ------------------------------------------------------------
hr('⑤ 最左前缀：联合索引 (user_id, status)')
// ------------------------------------------------------------
head()
const leftOnly = show(db, 'WHERE status = 2              (跳过第一列)',
  'SELECT * FROM orders WHERE status = ?', [2])
const both = show(db, 'WHERE user_id = 7 AND status = 2',
  'SELECT * FROM orders WHERE user_id = ? AND status = ?', [NORMAL_USER, 2])

log('')
log('👉 联合索引 (user_id, status) 的排序规则是：**先按 user_id 排，')
log('   user_id 相同的再按 status 排。** 所以：')
log('')
log('   · WHERE status = 2  →  索引里 status 相同的行散落在各个 user_id 段里，')
log('     它们不连续，跳过去也没用 → 只能全表扫。')
log('   · WHERE user_id = 7 AND status = 2  →  先定位到 user_id=7 这一段，')
log('     这一段内部恰好按 status 有序 → 两列都用上了。')
log('     看计划：SEARCH ... USING INDEX idx_us (user_id=? AND status=?)')
log('')
log('👉 这就是"最左前缀"：**联合索引只能从最左边开始用，中间不能断。**')
log('   所以索引里列的顺序不是随便写的 —— 写法见 demo3。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· 索引存的是"列的值"，任何套在列上的运算/函数/类型转换都会让它失效。')
log('· OR：跨列 OR 会退化，同列 OR 不会。')
log('· LIKE：前导通配符必然失效；前缀匹配未必要用 —— 选择率低时全表扫更快。')
log('· 联合索引：最左前缀，中间不能断。')
log('')
log('👉 最重要的一条：**别用"我建了索引"来判断快慢，去看执行计划。**')
log('   demo3 讲索引列的顺序，demo5 讲优化器是怎么权衡的。')

d.cleanup()
