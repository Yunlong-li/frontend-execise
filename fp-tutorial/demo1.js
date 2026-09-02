// 🔥 进阶：支持 this 的 memoize —— 把 this 也拼进缓存 key
// 适用场景：被缓存的函数是「对象方法」，内部依赖 this

function memoizeThis(fn) {
  const cache = new Map()
  return function(...args) {
    // 关键①：key 同时包含「this 是谁」和「参数是什么」
    const key = JSON.stringify([this, args])
	console.log('key-', key)
    if (cache.has(key)) {
      console.log('🎯 缓存命中！直接返回')
      return cache.get(key)
    }
    console.log('💻 计算中...')
    // 关键②：调用原函数时，把 this 透传进去
    // 两种等价写法，任选其一：
    //   fn.apply(this, args)      —— 直接调用（最常用）
    //   fn.bind(this, ...args)()  —— 先绑定 this 和参数，再调用
    // ⚠️ bind 的 args 必须展开成 ...args，否则整个数组会被当成「单个参数」传进去！
    const result = fn.apply(this, args)
    cache.set(key, result)
    return result
  }
}

// ---- 测试：两个对象，参数相同但 this 不同 ----
const objA = {
  base: 1,
  calc: memoizeThis(function (x) { return this.base + x })
}
const objB = {
  base: 100,
  calc: memoizeThis(function (x) { return this.base + x })
}

console.log('A.calc(1) =', objA.calc(1))  // 💻 计算中... → 1 + 1 = 2
console.log('A.calc(1) =', objA.calc(1))  // 🎯 缓存命中 → 2

console.log('B.calc(1) =', objB.calc(1))  // 💻 计算中... → 100 + 1 = 101（this 不同，不撞 A 的缓存）
console.log('B.calc(1) =', objB.calc(1))  // 🎯 缓存命中 → 101

// 对比：如果 key 只拼 args（不拼 this），
// 上面 B.calc(1) 会错误命中 A 的缓存，返回 2 而不是 101！