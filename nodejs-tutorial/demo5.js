// ============================================================
// demo5.js —— 异步编程：回调 → Promise → async/await
// 运行方式：node demo5.js
// ============================================================

const { log } = console

// 模拟一个异步操作（比如读文件 / 查数据库）
function fakeAsync(value, delay = 500) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), delay)
  })
}

log('===== 三代异步写法 =====')

// ===== 第一代：回调 =====
log('--- ① 回调函数（error-first）---')
function doSomethingCallback(callback) {
  setTimeout(() => {
    callback(null, '结果 A') // 第一个参数是 err，成功时为 null
  }, 300)
}
doSomethingCallback((err, data) => {
  if (err) return log('回调出错:', err)
  log('回调拿到:', data)
})

// ===== 第二代：Promise =====
log('--- ② Promise 链式调用 ---')
fakeAsync('结果 B')
  .then((data) => {
    log('Promise 拿到:', data)
    return fakeAsync('结果 C')
  })
  .then((data) => log('Promise 再拿到:', data))
  .catch((err) => log('Promise 出错:', err))

// ===== 第三代：async/await =====
log('--- ③ async/await（同步风格）---')
async function main() {
  try {
    const data1 = await fakeAsync('结果 D')
    log('await 拿到:', data1)

    // 并行：同时发多个
    const [a, b] = await Promise.all([
      fakeAsync('并行 1'),
      fakeAsync('并行 2'),
    ])
    log('并行结果:', a, b)
  } catch (err) {
    log('await 出错:', err)
  }
}
main()

log('')
log('===== 注意 =====')
log('输出顺序会交错，因为回调/定时器是异步的')
