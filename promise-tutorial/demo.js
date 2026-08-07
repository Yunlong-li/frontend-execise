// Promise 的三种状态演示
// 创建一个 Promise，1.5 秒后随机成功或失败

//const log = console.log
//const logError = console.error
// 或者
const {log, error:logError} = console

log('创建 Promise...')

const promise = new Promise((resolve, reject) => {
  log('  executor 立即执行！')
  setTimeout(() => {
    if (Math.random() > 0.5) {
      resolve('🎉 成功了！')
    } else {
      reject('💥 失败了！')
    }
  }, 1500)
})

// 查看初始状态
log('  Promise 状态: pending（进行中）')

// 处理结果
promise
  .then(value => log('  then:', value))
  .catch(err => logError('  catch:', err))

log('  Promise 已创建，等待结果中...')