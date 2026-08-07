const {log, debug:logSuccess, error:logError} = console


// 🔥 典型应用：超时控制
 function withTimeout(promise, ms) {
   const timeout = new Promise((_, reject) =>
     setTimeout(() => reject('超时了！'), ms)
   )
   return Promise.race([promise, timeout])
 }

const p = new Promise(
 //(resolve)=>{setTimeout(()=>Promise.resolve('没超时'), 2000)}  // 超时
 (resolve)=>{setTimeout(()=>resolve('没超时'), 1000)}  // 没超时
)

withTimeout(p, 1000).then(res=>log('success:',res)).catch(err=>log('err:',err))