function delay(ms){
	return new Promise(resolve=>{
		setTimeout(()=>resolve(), ms)
	})
}

async function test(){
	console.log('-----开始等待------')
	const start = performance.now()
	await delay(5000)
	console.log('-----等待结束，耗时:',performance.now()-start,'ms------' )
} 

test()
