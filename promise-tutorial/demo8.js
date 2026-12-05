function mockTask(id, ms){
	return new Promise(resolve=>{
		setTimeout(()=>resolve(id), ms)
	})
}

async function asyncPool(tasks, limit){
	const results = []
	const executing = new Set()
	
	// 执行
	for(const task of tasks){
		const p = Promise.resolve().then(()=>task())
		
		results.push(p)
		executing.add(p)
		
		const clean = ()=>executing.delete(p)
		
		p.then(clean, clean)
		
		// 限制
		if(executing.size >= limit){
			await Promise.race(executing)
		}
	}
	
	return Promise.all(results)
	
}


const tasks = [
	()=>{console.log('A开始');return mockTask('A', 1000).then(v=>{console.log('	A完成'); return v})},
	()=>{console.log('B开始');return mockTask('B',  500).then(v=>{console.log('	B完成'); return v})},
	()=>{console.log('C开始');return mockTask('C',  800).then(v=>{console.log('	C完成'); return v})},
	()=>{console.log('D开始');return mockTask('D',  400).then(v=>{console.log('	D完成'); return v})},
	()=>{console.log('E开始');return mockTask('E',  300).then(v=>{console.log('	E完成'); return v})},
]

asyncPool(tasks, 2).then(res=>console.log(res))