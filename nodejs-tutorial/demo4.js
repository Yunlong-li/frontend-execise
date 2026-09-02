// ============================================================
// demo4.js —— 事件循环：微任务 vs 宏任务
// 运行方式：node demo4.js
// ============================================================

const { log } = console

log('===== 事件循环执行顺序 =====')

log('【顶层同步代码】先执行')

// 在 setTimeout 回调里观察微任务的顺序最稳定：
// 回调同步 → nextTick → Promise
setTimeout(() => {
  log('【回调同步代码】先执行')

  process.nextTick(() => log('  ↳ process.nextTick（微任务，最先）'))
  Promise.resolve().then(() => log('  ↳ Promise（微任务，其次）'))

  log('【回调同步代码】结束')
}, 0)

log('【顶层同步代码】结束')
log('')
log('===== 规律 =====')
log('① 同步代码先执行（顶层 → 回调内）')
log('② 微任务（nextTick / Promise）先于宏任务（setTimeout / setImmediate）')
log('③ 微任务里，nextTick 先于 Promise')
