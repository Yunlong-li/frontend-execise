function mockTask(msg, duration){
	return new Promise((resolve)=>{
		setTimeout(()=>resolve(msg), duration)
	})
}

async function runTask(limit, tasks){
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
	()=>{console.log('任务A开始');return mockTask('A', 1000).then(v=>{console.log('	A完成'); return v});},
	()=>{console.log('任务B开始');return mockTask('B', 500).then(v=>{console.log('	B完成'); return v});},
	()=>{console.log('任务C开始');return mockTask('C', 800).then(v=>{console.log('	C完成'); return v});},
	()=>{console.log('任务D开始');return mockTask('D', 400).then(v=>{console.log('	D完成'); return v});},
	()=>{console.log('任务E开始');return mockTask('E', 300).then(v=>{console.log('	E完成'); return v});},
]

runTask(2, tasks).then(results=>console.log(results))
