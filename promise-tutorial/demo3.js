// .finally() — 无论成败都执行
// 典型用途：隐藏 loading spinner、关闭数据库连接
const {log, debug:logSuccess, error:logError} = console

let loading = true
log('1. loading:', loading)

function fetchData(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject('请求失败')
      else resolve('数据来了')
    }, 1000)
  })
}

// 成功的情况
fetchData(false)
  .then(data => {
    logSuccess('2. 成功:', data)
  })
  .catch(err => {
    logError('2. 失败:', err)
  })
  .finally(() => {
    loading = false
    log('3. finally 执行! loading:', loading)
    // 注意：finally 没有参数，不知道是成功还是失败
    // 它的唯一职责是"清理"
  })

// 失败的情况
fetchData(true)
  .then(data => logSuccess('不会执行'))
  .catch(err => logError('失败:', err))
  .finally(() => log('finally 在失败时也会执行！'))

// ✅ 核心：finally 的返回值不影响链的值透传
Promise.resolve('原始值')
  .finally(() => '这个值被忽略')
  .then(v => log('then 仍然收到:', v)) // 仍然是 "原始值"！