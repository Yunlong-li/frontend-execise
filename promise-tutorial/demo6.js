// catch 放在不同位置的区别
const {log, debug:logSuccess, error:logError} = console

function fetchData(name) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (name === 'bad') reject('数据获取失败')
      else resolve(name + '的数据')
    }, 300)
  })
}

// ===== 场景 1：catch 在末尾 =====
// 任意一步失败 → 直接跳到尾部的 catch
// fetchData('good')
//   .then(data => {
//     log('A1:', data)
//     return fetchData('bad')  // 这个会失败
//   })
//   .then(data => {
//     log('A2: 不会执行')
//     return fetchData('good')
//   })
//   .then(data => {
//     log('A3: 不会执行')
//   })
//   .catch(err => {
//     logError('末尾 catch:', err)
//     // A2 和 A3 都不会执行
//   })

// ===== 场景 2：catch 在中间 =====
// catch 只捕获它之前的错误，之后继续
fetchData('good')
  .then(data => {
    log('B1:', data)
    return fetchData('bad')  // 这个会失败
  })
  .catch(err => {
    logError('中间 catch:', err)
    return '默认值'  // 返回默认值，链恢复！
  })
  .then(data => {
    log('B2: 正常执行！拿到:', data) // 拿到"默认值"
    return fetchData('good')
  })
  .then(data => {
    log('B3:', data)
  })