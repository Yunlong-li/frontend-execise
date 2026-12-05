// ============================================================
// demo4.js —— 深分页：为什么「翻到第 4 万页」会卡死（真实 SQLite）
// 运行方式：node demo4.js
//
// 三种写法，同一条业务需求（我的订单按时间倒序，翻到第 N 页）：
//   A  SELECT * ... LIMIT 20 OFFSET N        —— 最直观的写法
//   B  SELECT o.* FROM orders o JOIN (...)   —— 延迟关联
//   C  SELECT * ... WHERE created_at < 游标   —— 游标 / keyset 分页
//
// 数据里 user_id = 0 是大客户，有 90 万单 —— 正好用来把页翻到底。
// 索引：idx_uc(user_id, created_at)
// ============================================================

import {
  makeDb, show, head, hr, log, ms, HOT_USER,
} from './demo-lib.js'

const d = makeDb()
const { db } = d
db.exec('CREATE INDEX idx_uc ON orders(user_id, created_at)')

const PAGES = [0, 20000, 200000, 800000]

const sqlA = 'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20 OFFSET ?'
const sqlB = `SELECT o.* FROM orders o
              JOIN (SELECT id FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 20 OFFSET ?) t
              ON o.id = t.id`
const sqlC = 'SELECT * FROM orders WHERE user_id = ? AND created_at <= ? ORDER BY created_at DESC LIMIT 20'

// 游标 = 上一页最后一条的 created_at。真实业务里，前端把这一页最后一条的
// 时间带回来当参数 —— 这也正是"只能往后翻、不能跳到任意页"的由来。
function cursorAt(offset) {
  if (offset <= 0) return null
  const r = db.prepare(
    'SELECT created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1 OFFSET ?',
  ).all(HOT_USER, offset - 1)[0]
  return r.created_at
}

// ------------------------------------------------------------
hr('① 只翻第 1 页时，三种写法没区别')
// ------------------------------------------------------------
head(46)
const a0 = show(db, 'A  LIMIT 20 OFFSET 0', sqlA, [HOT_USER, 0])
const b0 = show(db, 'B  延迟关联 OFFSET 0', sqlB, [HOT_USER, 0])
const c0 = show(db, 'C  游标（最前面一页）', sqlC, [HOT_USER, 9999999999])

log('')
log('👉 第 1 页谁都很快。这也是深分页最坑的地方：')
log('   **本地开发和冒烟测试永远发现不了它** —— 没人会手动点到第 4 万页。')

// ------------------------------------------------------------
hr('② 越往后翻，A 和 B 越来越慢，C 纹丝不动')
// ------------------------------------------------------------
log('下面每一行都是"翻到第 N 条之后的那一页"：')
log('')
head(46)
const rows = []
for (const off of PAGES) {
  const cur = cursorAt(off)
  const a = show(db, `A  OFFSET ${off.toLocaleString()}`, sqlA, [HOT_USER, off])
  const b = show(db, `B  OFFSET ${off.toLocaleString()}`, sqlB, [HOT_USER, off])
  const c = cur === null
    ? show(db, 'C  游标（无跳页）', sqlC, [HOT_USER, 9999999999])
    : show(db, 'C  游标', sqlC, [HOT_USER, cur])
  rows.push({ off, a, b, c })
  log('')
}

const last = rows[rows.length - 1]
log(`👉 翻到第 ${(last.off / 20).toLocaleString()} 页时：`)
log(`   A 直接 LIMIT/OFFSET   ${ms(last.a.ms)}   —— 慢了约 ${Math.round(last.a.ms / a0.ms).toLocaleString()} 倍`)
log(`   B 延迟关联            ${ms(last.b.ms)}   —— 慢了约 ${Math.round(last.b.ms / b0.ms).toLocaleString()} 倍`)
log(`   C 游标                ${ms(last.c.ms)}   —— 和第 1 页基本一样`)

log('')
log('👉 为什么 A 会越来越慢？看它的执行计划：')
log('   SEARCH orders USING INDEX idx_uc (user_id=?)')
log('   引擎的路径是：沿索引找到 user_id=0 的那一段 → 从最新往回**跳过**')
log(`   ${last.off.toLocaleString()} 条 → 才拿到 20 条。`)
log('')
log('   OFFSET 不是"直接跳到第 N 条"，而是"数着走过 N 条"。')
log('   你跳过的每一行，引擎都真的读了一遍、然后扔掉 —— 而且这 20 条是')
log('   SELECT *，所以跳过的每一行还都**回表**了一次，把全部列取出来。')
log('   分页越深，白干的活越多。这就是 O(offset)。')
log('')
log('👉 B 延迟关联为什么好一点：那个子查询只取 id（索引里有，不用回表），')
log('   一路跳过 offset 条之后再 JOIN 20 次。省掉了大量回表。')
log(`   但它**还是要数过 ${last.off.toLocaleString()} 个索引项** —— 所以它只是常数更小，`)
log('   曲线依然是往上的。它不是解法。')
log('')
log('👉 C 游标为什么是平的：')
log('   WHERE created_at <= 游标  —— 引擎沿索引直接**定位**到游标那个位置，')
log('   往回读 20 条就停。它根本不知道"前面还有多少条"，也不需要知道。')
log('   O(20)，和翻到第几页毫无关系。')
log('')

// ------------------------------------------------------------
hr('③ 一个必须说清楚的诚实提示')
// ------------------------------------------------------------
log('⚠️ 这里 B 相对 A 只快了一点点（不是几十倍），得解释一下，')
log('   否则你会带着错误的预期回去改代码。')
log('')
log(`   因为测试库只有 32 MiB —— 整个文件都躺在操作系统的页缓存里，`)
log('   "跳过 80 万条"损失的只是 CPU 时间（数索引项），没有真正的磁盘 IO。')
log('')
log('   而在生产库里，表比内存大得多，被跳过的行往往**不在内存里** ——')
log('   每跳一行都可能触发一次真实的磁盘随机读。那时候 A 和 B 的差距')
log('   会从"一点点"变成几十倍甚至上百倍。')
log('')
log('   所以这里真正该看的是**趋势**（A/B 随 offset 上涨，C 持平），')
log('   而不是具体的倍数。这也是后面 README 里强调的一点：')
log('   小而全缓存的库能验证"机制"，验证不了"生产环境的绝对差距"。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· LIMIT 20 OFFSET 800000 ≠ "跳过 80 万条"，= "读了 80 万零 20 条，扔掉 80 万"。')
log('· 延迟关联（B）能减掉回表，但减不掉"数过去"这件事 —— 只是常数更小。')
log('· 游标分页（C）是 O(1) 的，代价是不能跳页、需要一个有序且唯一的排序列。')
log('')
log('设计分页接口时的取舍：')
log('   · 后台管理系统，需要任意跳页 → 用 B 顶一阵，同时限制最大可翻页数')
log('   · 用户端无限下拉 / 移动端列表 → 用 C，从第一天就用')
log('   · 报表导出"全部数据" → 根本不该用分页，改成按主键分段批量拉取')
log('')
log('👉 下一节 (demo5)：优化器是怎么决定用不用索引的 ——')
log('   以及为什么有时候它算错了。')

d.cleanup()
