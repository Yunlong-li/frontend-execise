// 🔥 面试必会：将 callback 包装成 Promise
// 比如 Node.js 的 fs.readFile(path, callback)

const {log:logSuccess, error:logError} = console

// 原始 callback 风格的函数
function readFileCallback(path, callback) {
  log('读取文件:', path)
  setTimeout(() => {
    if (path === 'error.txt') {
      callback(new Error('文件不存在'), null)
    } else {
      callback(null, '文件内容：Hello Promise!')
    }
  }, 1000)
}

// ✅ 包装成 Promise 版本
function readFilePromise(path) {
  return new Promise((resolve, reject) => {
    readFileCallback(path, (err, data) => {
      if (err) {
        reject(err)      // 失败 → reject
      } else {
        resolve(data)    // 成功 → resolve
      }
    })
  })
}

// 使用 Promise 版本 —— 清爽！
readFilePromise('data.txt')
  .then(data => logSuccess('✅ ' + data))
  .catch(err => logError('❌ ' + err.message))

// 对比：如果还用 callback
// readFileCallback('data.txt', (err, data) => {
//   if (err) { console.error(err); return }
//   console.log(data)
// })