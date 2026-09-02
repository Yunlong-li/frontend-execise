// 🧩 综合：搜索 + 防抖 + 管道处理 + 缓存
// 场景：用户输入 → 防抖 → 格式化 → 搜索 → 缓存结果

// 工具函数（参考前几章）
const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x)
const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
const memoize = (fn) => {
  const cache = new Map()
  return (...args) => {
    const key = JSON.stringify(args)
    if (cache.has(key)) { console.log('  🎯 缓存命中'); return cache.get(key) }
    console.log('  💻 实际搜索')
    const r = fn(...args)
    cache.set(key, r)
    return r
  }
}

// 处理步骤（每个都是纯函数）
const trim = s => s.trim().toLowerCase()
const addWildcard = s => '*' + s + '*'
const search = memoize(q => ({ q, results: ['结果1', '结果2'] }))

// 组合成搜索管道
const searchPipeline = pipe(trim, addWildcard, search)

// 加上防抖
const debouncedSearch = debounce(q => {
  console.log('🔍 搜索:', q)
  console.log(searchPipeline(q))
}, 300)

console.log('模拟用户快速输入:')
debouncedSearch(' Clo')
debouncedSearch(' Clos')
debouncedSearch(' Closure')
// 只有最后一次生效！

setTimeout(() => debouncedSearch(' Closure'), 500)
// Closure 会被缓存，第二次直接命中缓存

// 这就是实际项目中前端搜索的实现原理！
// 闭包 + 高阶函数 + pipe/memoize/debounce 组合