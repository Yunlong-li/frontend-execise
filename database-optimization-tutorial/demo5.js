// ============================================================
// demo5.js —— 优化器怎么决定用不用索引，以及它什么时候会算错
// 运行方式：node demo5.js
//
// 前面几节都在讲"怎么写 SQL 才能用上索引"。
// 这一节反过来问一个问题：
//
//   如果我写对了、索引也建了、计划里也确实 SEARCH 了 ——
//   它一定更快吗？
//
// 答案是不一定。这一节把"优化器算错了"这件事真的跑出来。
// ============================================================

import {
  makeDb, show, head, hr, log, ms, pad, planLine,
} from './demo-lib.js'

const d = makeDb()
const { db } = d

const LOW_SQL = 'SELECT * FROM orders WHERE status = ?'
const LOW_FULL = 'SELECT * FROM orders NOT INDEXED WHERE status = ?'

// ------------------------------------------------------------
hr('① 一个"看着很该建索引"的查询')
// ------------------------------------------------------------
const total = db.prepare('SELECT COUNT(*) c FROM orders').get().c
const hit = db.prepare('SELECT COUNT(*) c FROM orders WHERE status = 2').get().c

head(46)
show(db, "没有索引：全表扫描", LOW_FULL, [2])
log('')
log(`👉 status = 2 命中 ${hit.toLocaleString()} 行，占全表的 ${(hit / total * 100).toFixed(0)}%。`)
log('   五分之一。这时候"给它建个索引"听起来天经地义 ——')
log('   毕竟 demo1 里 100 万行里找 100 行，加了索引快了几百倍。')

// ------------------------------------------------------------
hr('② 建上索引，引擎真的用了')
// ------------------------------------------------------------
db.exec('CREATE INDEX idx_status ON orders(status)')
head(46)
show(db, '有索引：WHERE status = 2', LOW_SQL, [2])
log('')
log('   看计划：SEARCH orders USING INDEX idx_status (status=?) —— 用上了。')

// ------------------------------------------------------------
hr('③ 然后把它和"故意不用索引"的全表扫放在一起')
// ------------------------------------------------------------
head(46)
const useIdx = show(db, '走索引 idx_status', LOW_SQL, [2])
const useScan = show(db, '强制全表扫描 NOT INDEXED', LOW_FULL, [2])
log('')
log(`👉 ${ms(useIdx.ms)} vs ${ms(useScan.ms)} —— 走索引**没有赢**。`)
log('')
log('⚠️ 先说清楚这里为什么只差这么几个百分点（还会来回抖）：')
log('   因为这 32 MiB 的库整个躺在操作系统页缓存里，"回表"根本不用碰磁盘，')
log('   走的全是 CPU。所以本机量出来的差距被严重压扁了。')
log('')
log('👉 但这恰恰让结论更硬 —— **在最有利于索引的环境下（全部命中缓存、')
log('   零磁盘 IO），索引依然没能赢。** 把它放到生产环境里，')
log('   差距只会朝同一个方向放大：')
log('')
log(`   走索引：沿索引找到 ${hit.toLocaleString()} 个位置 → 为每一行回表一次`)
log('           = 20 万次**随机**读（每行落在不同的数据页上，多半不在内存里）')
log('   全表扫：顺序把表从头读到尾，一次读一整页（几百行）')
log('           = 8,000 次左右的**顺序**读')
log('')
log('   随机读和顺序读的代价差一两个数量级 —— 这就是生产环境里的真实差距。')
log('')
log('👉 结论：**当条件的选择率很差（命中比例很高）时，索引是有害的。**')
log('   索引擅长的是"从很多行里挑出很少几行"；一旦要挑出的是大多数行，')
log('   回表就变成了纯亏。经验阈值大约在 20%~30% 附近，')
log('   但精确的分界点由优化器的代价模型算，不是你背下来的。')

// ------------------------------------------------------------
hr('④ 优化器靠什么算这笔账：统计信息')
// ------------------------------------------------------------
log('优化器要比较两条路径的代价，就得先知道"status = 2 大概有多少行"。')
log('这个数字不是猜的，是从统计信息里读的。')
log('')
log('SQLite 把它存在一张叫 sqlite_stat1 的表里：')
log('')
db.exec('ANALYZE')
log(pad('表', 10) + pad('索引', 14) + 'stat（"总行数 每个取值平均多少行 ..."）')
log('─'.repeat(76))
for (const r of db.prepare('SELECT tbl, idx, stat FROM sqlite_stat1 ORDER BY tbl, idx').all()) {
  log(pad(r.tbl, 10) + pad(r.idx || '(表本身)', 14) + r.stat)
}
log('')
log('👉 读法：`idx_status  1000000 200000` 意思是')
log('   "这张表有 1,000,000 行；status 的每个取值平均摊到 200,000 行"。')
log('')
log(`   1,000,000 / 5 个取值 = 200,000 —— 和实际的 ${hit.toLocaleString()} 行完全对得上。`)
log('   **所以这次统计信息是准的。** 优化器清楚地知道 status = 2 会命中 20%。')
log('')
log('👉 那问题就来了：统计信息准确、优化器也知道这是 20%，')
log('   它**为什么还是选了索引**？')
log('')
log('   因为它用的是**代价模型**（cost model），不是"选择率超过 20% 就不用索引"')
log('   这种硬规则。代价模型要估算"读一个索引项"和"读一个数据页"各值多少钱 ——')
log('   而这些系数是引擎作者拍的常数，在真实硬件上不一定准。')
log('   引擎没有磁盘，它不知道自己跑在 SSD 还是机械盘上，也不知道')
log('   这张表是不是全在内存里。**它只能按一套通用假设去算。**')
log('')
log('   这就是"计划里明明是 SEARCH，却比全表扫还慢"的根因：')
log('   **优化器不是错的，它是信息不足。**')

// ---- 接下来演示"统计信息过期" ----
log('')
log('👉 比"估不准"更麻烦的是"过期"。下面真跑一遍：')
log('')
const statBefore = db.prepare("SELECT stat FROM sqlite_stat1 WHERE idx = 'idx_status'").get().stat
log(`   现在 status 有 5 个取值，统计信息记的是平均 200,000 行。`)
log('   假设某次业务变更 / 数据导入，把全部订单刷成了 status = 2：')
log('')
db.exec('UPDATE orders SET status = 2')
const realHit = db.prepare('SELECT COUNT(*) c FROM orders WHERE status = 2').get().c
const statAfter = db.prepare("SELECT stat FROM sqlite_stat1 WHERE idx = 'idx_status'").get().stat
log(`   UPDATE orders SET status = 2`)
log('')
log(`   现在真实命中行数：             ${realHit.toLocaleString()}  （占 100%）`)
log(`   sqlite_stat1 里仍然写着：      ${statAfter}`)
log(`   （和更新前完全一样：${statBefore} —— 因为没人再 ANALYZE 过）`)
log('')
head(46)
show(db, "过期统计下的 status = 2", LOW_SQL, [2])
log('')
log('👉 计划**没变**，还是 SEARCH idx_status。')
log('   优化器手里那张地图还停留在"平均 20 万行"，可实际要回表 100 万次。')
log('   它按地图算出来的结论是"走索引划算" —— 而地图是旧的。')
log('')
log('   这就是「昨天还好好的，今天这个查询突然慢了一百倍」的典型成因。')
log('   不是 SQL 改了，也不是数据量变了 —— 是**优化器的地图过期了**。')
log('   所以 DBA 排查这类问题时，第一件事就是去看统计信息的更新时间。')

// ------------------------------------------------------------
hr('⑤ 手动干预：把索引判死刑')
// ------------------------------------------------------------
log('既然优化器可能算错，那得有办法人工纠正。手段分两类：')
log('')
log('【一、这一条查询别用这个索引】')
log('· MySQL：SELECT ... FROM orders IGNORE INDEX(idx_status) WHERE status = 2')
log('· SQLite：... FROM orders NOT INDEXED WHERE status = 2')
log('  （上面的演示就是用 NOT INDEXED 强制扫表的）')
log('')
log('【二、让优化器自己算对】')
log('· 重新 ANALYZE，刷新统计信息 —— 治"过期"那一类')
log('· 删掉这个索引 —— 治"选择率天然就差"那一类，也是最彻底的做法')
log('')
log('👉 注意第一类是"每写一条 SQL 求一次"，属于止血，不该长期留在代码里。')
log('   如果一个索引总是要靠 IGNORE INDEX 才能正常工作，')
log('   那它就不该存在 —— 直接删掉。')
log('')
log('👉 所以根因只有两条：')
log('   ① 该 ANALYZE 的时候要 ANALYZE（别在生产高峰期做）')
log('   ② 选择率天然就很差的列，从一开始就不该建单列索引')
log('')
log('   索引的价值在于"定位很窄的一段"。像"status 不是 0 也不是 1"')
log('   这种条件天然就不窄 —— 一个 filter 用不上索引，不是缺陷。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· 计划里出现 SEARCH ≠ 更快。回表次数 = 命中行数，命中太多就纯亏。')
log('· 优化器比较的是**估算**代价，估算依赖统计信息，统计信息会过期。')
log('· 「昨天还好好的，今天突然慢了」—— 先去查统计信息的更新时间。')
log('· 选择率差的列（性别、状态、是否删除）不适合建单列索引，')
log('  除非它总是和别的列一起出现在联合索引里（那时它反而很有用，见 demo3）。')
log('')
log('👉 下一节 (demo6)：一个查询本身没问题，但代码把它调了一千次 ——')
log('   N+1，应用层最经典的性能事故。')

d.cleanup()
