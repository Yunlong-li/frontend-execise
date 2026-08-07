// 链式调用：顺序执行异步任务
// 模拟步骤：准备食材 → 烹饪 → 装盘

const {log} = console
const logSuccess = log

function step(name, time) {
  return new Promise(resolve => {
    setTimeout(() => {
      log(`  ${name}完成`)
      resolve(name + '✓')
    }, time)
  })
}

log('开始做饭...')
step('洗菜', 800)
  .then(result => {
    log('上一步结果:', result)
    return step('切菜', 600)  // 返回 Promise → 等它完成
  })
  .then(result => {
    log('上一步结果:', result)
    return step('烹饪', 1000)
  })
  .then(result => {
    log('上一步结果:', result)
    return step('装盘', 400)
  })
  .then(() => {
    logSuccess('🍽️ 全部完成！')
  })