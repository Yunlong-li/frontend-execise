// ============================================================
// demo7.js —— 写入侧：为什么"批量导入 2000 条"能差几十倍
// 运行方式：node demo7.js
//
// 前六节几乎都在讲读。这一节翻到写入侧，但你会发现内核是同一个：
//
//   demo6 说"每次来回都要付一次钱" —— 那是**网络**上的来回。
//   这一节说"每次提交都要付一次钱" —— 这是**磁盘**上的来回。
//
// 场景：一次批量导入 2000 条记录。
// ============================================================

import {
  makeDb, hr, log, ms, pad,
} from './demo-lib.js'

const d = makeDb()
const { db } = d

db.exec('CREATE TABLE logs (id INTEGER PRIMARY KEY, msg TEXT)')
const N = 2000
const rows = Array.from({ length: N }, (_, i) => [i, 'msg-' + i])

// 每测一次前把表清空，跑 3 次取最小值（理由同 demo-lib 的 bench）
function measure(label, fn, runs = 3) {
  const samples = []
  for (let i = 0; i < runs; i++) {
    db.exec('DELETE FROM logs')
    const t0 = process.hrtime.bigint()
    fn()
    samples.push(Number(process.hrtime.bigint() - t0) / 1e6)
  }
  samples.sort((a, b) => a - b)
  return { label, ms: samples[0] }
}

// 写入侧的表格：和读的表格不同，这里要报的是"插入多少行"和"提交多少次"
function thead() {
  log(pad('写法', 46) + pad('插入行数', 12) + '耗时(best-of-N)')
  log('─'.repeat(46 + 12 + 16))
}

const ins = db.prepare('INSERT INTO logs VALUES (?, ?)')

// A：逐条插入，每条自己提交一次
const oneByOne = () => { for (const r of rows) ins.run(...r) }

// B：一个事务包住全部
const inOneTx = () => {
  db.exec('BEGIN')
  for (const r of rows) ins.run(...r)
  db.exec('COMMIT')
}

// ------------------------------------------------------------
hr('① 同一批数据，两种写法')
// ------------------------------------------------------------
log('  A  逐条： for (const r of rows) { INSERT ... }        -- 每条自己提交')
log('  B  事务： BEGIN; for (...) { INSERT ... }; COMMIT;    -- 全部一次提交')
log('')
log('👉 两者执行的 INSERT 语句**一字不差**，条数也一样，都是 2000 条。')
log('   区别只在于"什么时候提交"。')

// ------------------------------------------------------------
hr('② 当前配置（WAL + synchronous=NORMAL）下实测')
// ------------------------------------------------------------
const a1 = measure('A 逐条提交', oneByOne)
const b1 = measure('B 一个事务', inOneTx)

thead()
log(pad(a1.label, 46) + pad(String(N), 12) + ms(a1.ms))
log(pad(b1.label, 46) + pad(String(N), 12) + ms(b1.ms))
log('')
log(`👉 ${ms(a1.ms)} → ${ms(b1.ms)}，快了约 ${Math.round(a1.ms / b1.ms)} 倍。`)
log('')
log('👉 注意这个倍数看着还行，但它已经被 WAL 大幅**压小**了 ——')
log('   WAL 模式下提交是"追加写"，不用等原地刷页，所以每次提交的代价很低。')
log('   下一节换成更传统的配置，你会看到这条曲线有多陡。')

// ------------------------------------------------------------
hr('③ 换成最保守的配置：回滚日志 + 每次提交都落盘')
// ------------------------------------------------------------
log('把日志模式从 WAL 换回传统的回滚日志（DELETE），')
log('并且要求每次提交都把数据真正刷到磁盘（synchronous = FULL）。')
log('这就是很多数据库"没调过参数"的默认状态。')
log('')

db.exec('PRAGMA journal_mode = DELETE')
db.exec('PRAGMA synchronous = FULL')

const a2 = measure('A 逐条提交', oneByOne, 2)
const b2 = measure('B 一个事务', inOneTx, 2)

thead()
log(pad(a2.label, 46) + pad(String(N), 12) + ms(a2.ms))
log(pad(b2.label, 46) + pad(String(N), 12) + ms(b2.ms))
log('')
log(`👉 ${ms(a2.ms)} → ${ms(b2.ms)}，快了约 ${Math.round(a2.ms / b2.ms)} 倍。`)
log('')
log('👉 这才是"逐条提交"的真实代价。**罪魁祸首是 fsync。**')
log('')
log('   每一次 COMMIT，数据库都必须保证"这条数据真的落到物理磁盘上了"，')
log('   否则断电就会丢数据。这个保证只能靠一次 fsync 系统调用 ——')
log('   而 fsync 要等磁盘（甚至是 SSD 的固件）真正确认写入完成。')
log('')
log(`   于是 A 做了 ${N} 次 fsync，B 只做了 1 次。`)
log('   机械盘上一次 fsync 是几毫秒，2000 次就是几秒到几十秒。')
log('   这笔账和"数据有多少"完全无关 —— 纯粹是"提交了多少次"。')
log('')
log('   在 WAL 模式下这个代价小得多（WAL 的提交是追加写，不用原地刷页），')
log('   所以你刚才在 ② 里看到的差距被压小了 ——')
log('   但差的仍然是同一个东西：**提交次数**。')

// ------------------------------------------------------------
hr('④ 三个真实的坑')
// ------------------------------------------------------------
log('① **ORM 的 save() 常常就是"逐条提交"。**')
log('   循环里调 2000 次 save()，等于 2000 次隐式事务。')
log('   要找的是"批量插入"API（如 bulk_create / saveAll），')
log('   或者显式地把循环包进一个事务里。')
log('')
log('② **事务不能太大。**')
log('   一个事务里塞 100 万行，会长时间持有锁、撑大回滚日志、')
log('   万一失败还要回滚全部。实践做法是分批：每 1000~10000 行提交一次，')
log('   在"提交次数"和"单事务体积"之间取平衡。')
log('')
log('③ **事务更是正确性问题，不只是性能问题。**')
log('   "扣库存 + 写订单"这两步必须在同一个事务里。')
log('   如果分成两次提交，中间崩了就会留下"库存扣了但订单没写"的脏数据。')
log('   这一点比省下来的那几十毫秒重要得多 ——')
log('   见教程第 ⑥ 章讲的事务与锁。')

// ------------------------------------------------------------
hr('小结')
// ------------------------------------------------------------
log('· 批量写入慢，通常不是"数据多"，而是"**提交次数多**"。')
log('· 每一次提交 = 一次 fsync（在非 WAL 模式下尤其贵）。')
log('· 把 N 条语句包进一个事务 = 把 N 次 fsync 变成 1 次。')
log('· 但事务别太大，分批提交（每 1000~10000 行一批）。')
log('')
log('回看整个 demo 目录，其实只有三条主线：')
log('')
log('  demo2~4  SQL 写法      →  别让优化器做无谓的工作')
log('  demo5    优化器与统计   →  计划对不对，取决于它的地图')
log('  demo6~7  来回次数       →  网络上的来回、磁盘上的来回')
log('')
log('  最后一条往往是最容易见效的，因为它不需要改 SQL、不需要加机器，')
log('  只需要改**调用方式**。')

d.cleanup()
