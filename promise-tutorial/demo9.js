// 🔥 面试必考：并发控制
// 有 N 个任务，但最多同时执行 limit 个

function delay(ms, id) {
  return new Promise(resolve => {
    setTimeout(() => resolve(id), ms)
  })
}

// =============================================
// 核心实现（逐行注释版）
// =============================================
async function asyncPool(limit, tasks) {
  const results = []
  const executing = new Set()
  
  for(const task of tasks){
	  const p = Promise.resolve().then(()=>task())
	  
	  results.push(p)
	  
	  executing.add(p)
	  
	  const clean = ()=>executing.delete(p)
	  
	  p.then(clean, clean)
	  
	  if(executing.size>=limit){
		  await Promise.race(executing)
	  }
  }

  return Promise.all(results)
}


const tasks = [
	{priority: 5, func: ()=>{console.log('A开始，优先级A'); return delay(1000, 'A').then(v=>{console.log('	A好了'); return v});}},
	{priority: 4, func: ()=>{console.log('B开始，优先级B'); return delay(500,  'B').then(v=>{console.log('	B好了'); return v});}},
	{priority: 3, func: ()=>{console.log('C开始，优先级C'); return delay(800,  'C').then(v=>{console.log('	C好了'); return v});}},
	{priority: 2, func: ()=>{console.log('D开始，优先级D'); return delay(400,  'D').then(v=>{console.log('	D好了'); return v});}},
	{priority: 1, func: ()=>{console.log('E开始，优先级E'); return delay(300,  'E').then(v=>{console.log('	E好了'); return v});}}
]

asyncPool(2, tasks).then(results => {
  console.log('全部完成: ' + JSON.stringify(results))
})