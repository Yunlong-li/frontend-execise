function overtime(ms){
	
}


function fetchWithTimeout(fn, ms){
	const overtime = function(ms){
		setTimeout(()=>Promise.reject().then(return "超时了"),ms)
	}
	return function(...args){
		return Promise.race([fn.bind(this, args), overtime])
	}
}

