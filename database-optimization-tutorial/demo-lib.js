// ============================================================
// demo-lib.js —— 共用工具（不单独运行，由 demo1~demo7 引入）
//
// 提供三件事：
//   1. 建一个真实的数据库（100 万行，数据分布刻意做歪）
//   2. 看真实的执行计划   —— EXPLAIN QUERY PLAN 是引擎算出来的
//   3. 量真实的耗时       —— 同一个查询跑若干次取中位数
//
// 为什么用 node:sqlite：
//   · Node 22+ 内置，零依赖，不用装 better-sqlite3
//   · 它是真正的数据库引擎。计划不是我们画出来的表，
//     耗时也不是我们算出来的模型 —— 都是真跑出来的。
//
// ⚠️ 它不是 MySQL。计划输出的措辞不一样，对照关系：
//      SQLite                          MySQL
//      SCAN t                          type=ALL           全表扫描
//      SEARCH t USING INDEX idx (..)   type=ref / range   走索引
//      SEARCH t USING COVERING INDEX   Extra: Using index 覆盖索引，不回表
//      USE TEMP B-TREE FOR ORDER BY    Extra: Using filesort
//   但"有没有用上索引、要额外排序吗、要不要回表"这几件事，
//   两者是同一个道理 —— 这正是教程里讲的东西。
// ============================================================

import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// ---------- 数据集参数 ----------
export const ROWS = 1_000_000 // 总行数
export const USERS = 1000 // 用户数
export const HOT_USER = 0 // "大客户"：独占 90% 的订单
export const NORMAL_USER = 7 // 普通用户：约 100 单
export const STATUSES = 5 // status 取值 0..4

export const log = console.log.bind(console)

// ---------- CJK 宽度感知的补白（终端里对齐中文必须自己算） ----------
export function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

export function hr(label) {
  log('')
  log('─'.repeat(74))
  log('  ' + label)
  log('─'.repeat(74))
}

export function ms(x) {
  if (x >= 1000) return (x / 1000).toFixed(2) + ' s'
  if (x >= 1) return x.toFixed(2) + ' ms'
  return (x * 1000).toFixed(1) + ' µs'
}

// ---------- 建库 ----------
export function makeDb({ rows = ROWS, users = USERS, verbose = true } = {}) {
  const file = path.join(
    os.tmpdir(),
    'dbo-demo-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.db',
  )
  const db = new DatabaseSync(file)
  db.exec('PRAGMA journal_mode = WAL')
  db.exec('PRAGMA synchronous = NORMAL')
  db.exec(`CREATE TABLE orders (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL,
    status     INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    amount     REAL    NOT NULL,
    remark     TEXT
  )`)

  const t0 = process.hrtime.bigint()
  const ins = db.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?)')
  db.exec('BEGIN')
  for (let i = 0; i < rows; i++) {
    // 数据分布刻意做歪 —— 真实业务里也总是歪的。
    // user_id = 0 是大客户，拿走 90% 的订单；其余用户平分剩下的 10%。
    // 这一条设定在 demo1 / demo4 / demo5 里都会用到。
    const userId = i % 10 === 0 ? 1 + (i % (users - 1)) : 0
    // status 用 floor(i/7) 而不是 i 来算，是为了让它和 user_id 的分布**不相关**。
    // （如果写成 i % STATUSES，那么 i%10===0 的行必然 i%5===0，
    //   结果就是"每个普通用户的订单 status 全是 0" —— 一个真实的建模陷阱。）
    const status = Math.floor(i / 7) % STATUSES
    // created_at 刻意做成"和 id 不相关"（乘以 7919 再取模，是一个打乱顺序的置换）。
    // 如果写成 1700000000 + i，那么"按时间排序"就等于"按主键排序"，
    // 回表会变成顺序读 —— 深分页的代价就被掩盖了。真实业务里
    // "写入顺序"和"业务时间"本来也经常对不上（补录、乱序写入）。
    const createdAt = 1700000000 + ((i * 7919) % ROWS)
    ins.run(i, userId, status, createdAt, (i % 9973) / 100, 'note-' + (i % 971))
  }
  db.exec('COMMIT')
  const buildMs = Number(process.hrtime.bigint() - t0) / 1e6

  const size = fs.statSync(file).size

  if (verbose) {
    log(`已建库: ${rows.toLocaleString()} 行, ${(size / 1024 / 1024).toFixed(1)} MiB, ` +
        `写入耗时 ${ms(buildMs)}`)
    log(`数据分布: user_id=0 是"大客户"，独占 ${Math.round((9 / 10) * 100)}% 的订单；` +
        `其余 ${users - 1} 个用户平分剩下 10%`)
  }

  return {
    db,
    file,
    rows,
    users,
    buildMs,
    // 用完删掉，连同 WAL 的附属文件
    cleanup() {
      try { db.close() } catch { /* 已经关了 */ }
      for (const suffix of ['', '-wal', '-shm']) {
        try { fs.unlinkSync(file + suffix) } catch { /* 不存在就算了 */ }
      }
    },
  }
}

// ---------- 看执行计划 ----------
// 返回 SQLite 计划里的 detail 行（每行一句人话）
export function plan(db, sql, params = []) {
  return db.prepare('EXPLAIN QUERY PLAN ' + sql).all(...params).map((r) => r.detail)
}

// 把计划压成一行，方便打进表格
export function planLine(db, sql, params = []) {
  return plan(db, sql, params).join(' | ')
}

// ---------- 量耗时 ----------
// 跑 runs 次，取**最小值**（best-of-N）。
//
// 为什么是最小值而不是平均值/中位数：这台机器上会有别的东西抢 CPU、
// 会有 GC、会有磁盘缓存冷热的变化 —— 这些只会让某一次**变慢**，
// 不会让它变快。所以最小值最接近"这条 SQL 本身要花多久"，
// 也最能反映两次优化之间的真实差距。基准测试的常规做法。
export function bench(fn, { runs = 3 } = {}) {
  const samples = []
  let rows = 0
  for (let i = 0; i < runs; i++) {
    const t0 = process.hrtime.bigint()
    rows = fn()
    samples.push(Number(process.hrtime.bigint() - t0) / 1e6)
  }
  samples.sort((a, b) => a - b)
  return { ms: samples[0], rows, samples }
}

// 打印一次查询对比：先一行"查询 / 行数 / 耗时"，再把执行计划缩进打在下面。
// 计划文本长短不一，挤在同一行会把表格撑歪，所以让它独占一行。
export function show(db, label, sql, params = [], opts = {}) {
  const width = opts.width || 46
  const b = bench(() => db.prepare(sql).all(...params).length, opts)
  log(pad(label, width) + pad(b.rows.toLocaleString(), 12) + ms(b.ms))
  log('     ' + planLine(db, sql, params))
  return b
}

export function head(width = 46) {
  log(pad('查询', width) + pad('返回行数', 12) + '耗时(best-of-N)')
  log('─'.repeat(width + 12 + 16))
}
