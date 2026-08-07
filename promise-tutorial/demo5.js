// ⚠️ forEach 不会等待 async 回调！
// 这是面试和工作中非常常见的坑
const {log} = console

const items = [1, 2, 3]

// ❌ forEach + async 不会按顺序等待
// log('=== forEach (不会等待) ===')
// items.forEach(async (item) => {
//   await delay(item * 200)
//   log('处理:', item)
// })
// log('forEach 结束了（但这行会先打印！）')

// ✅ 用 for...of
// log('=== for...of ===')
// for (const item of items) {
//   await delay(item * 200)
//   log('处理:', item)
// }
// log('for...of 结束了')

// ✅ 或用 Promise.all 并发
log('=== Promise.all ===')
await Promise.all(items.map(async item => {
  await delay(item * 200)
  log('处理:', item)
}))
log('Promise.all 结束了')

function delay(ms) {
  return new Promise(r => setTimeout(r, ms))
}