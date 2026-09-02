<template>
  <div>
    <h1 class="page-title">泛型 Generics</h1>
    <p class="page-subtitle">让类型"参数化" —— 类型系统的分水岭</p>

    <!-- ===== 什么是泛型 ===== -->
    <h2 class="section-title">📦 什么是泛型？</h2>
    <div class="section-content">
      <p>泛型让函数、接口、类可以<strong>接受一个"类型参数"</strong>，从而在保持类型安全的同时复用逻辑。
      类比：普通函数参数是"值"，泛型参数是"类型"。</p>
    </div>

    <pre class="code-block">{{ basicGeneric }}</pre>

    <CodeRunner :initial-code="genericRuntime" />

    <div class="highlight-box">
      <strong>🔑 核心思想：</strong>不用泛型时，你只能返回 <code>any</code>（丢失类型信息），
      或者为每个类型写一份重复代码。泛型让你"写一次逻辑，任何类型都能用，而且不丢类型"。
    </div>

    <!-- ===== 泛型约束 ===== -->
    <h2 class="section-title">🔒 泛型约束 extends</h2>
    <div class="section-content">
      <p>用 <code>&lt;T extends 某类型&gt;</code> 给类型参数加"门槛"，表示 T 至少要满足某个形状。
      这样在函数内部就能安全地访问 T 的已知属性。</p>
    </div>

    <pre class="code-block">{{ constraint }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong><code>extends</code> 在泛型里不是"继承"，而是"约束/上限"——
      意思是"T 至少要有这些属性"，可以比约束更具体。
    </div>

    <!-- ===== 泛型接口与类 ===== -->
    <h2 class="section-title">🏛️ 泛型接口 &amp; 泛型类</h2>

    <pre class="code-block">{{ genericInterface }}</pre>

    <!-- ===== keyof ===== -->
    <h2 class="section-title">🔑 keyof 操作符</h2>
    <div class="section-content">
      <p><code>keyof T</code> 得到 T 所有键名组成的联合类型。配合泛型约束 <code>&lt;K extends keyof T&gt;</code>，
      可以写出<strong>类型安全的取值函数</strong>。</p>
    </div>

    <pre class="code-block">{{ keyofExample }}</pre>

    <CodeRunner :initial-code="keyofRuntime" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 核心要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>语法</td><td><code>function f&lt;T&gt;(x: T): T</code></td></tr>
        <tr><td>本质</td><td>类型参数，让类型可复用而不丢信息</td></tr>
        <tr><td>约束</td><td><code>&lt;T extends 类型&gt;</code> 限定 T 的上限</td></tr>
        <tr><td>默认参数</td><td><code>&lt;T = string&gt;</code> 给类型参数默认值</td></tr>
        <tr><td>keyof</td><td>取对象所有键名组成的联合类型</td></tr>
        <tr><td>常见场景</td><td>Array&lt;T&gt;、Promise&lt;T&gt;、API 响应封装</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>泛型 = "类型的函数"。传进去一个类型 T，返回/约束出更精确的类型。
      会用 <code>&lt;T&gt;</code> 和 <code>&lt;T extends ...&gt;</code>，就跨过了 TypeScript 的分水岭。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicGeneric = `// 没有泛型：返回 any，丢失类型信息
function identity1(x: any): any {
  return x
}
const a = identity1('hello')
a.toFixed()   // 编译通过，但运行时崩溃！因为 a 实际是 string

// 用泛型：T 会被"记住"
function identity<T>(x: T): T {
  return x
}
const b = identity('hello')   // b 的类型是 string
const c = identity(42)        // c 的类型是 number
// b.toFixed()  // ❌ 编译报错：string 没有 toFixed

// 调用时也可以显式指定类型参数
const d = identity<number>(100)`

const constraint = `// 约束：T 至少要有 length 属性
function getLength<T extends { length: number }>(arg: T): number {
  return arg.length
}

getLength('hello')        // ✅ 字符串有 length
getLength([1, 2, 3])      // ✅ 数组有 length
getLength({ length: 10 }) // ✅ 对象有 length
// getLength(42)          // ❌ number 没有 length

// 多个类型参数
function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value]
}
pair('age', 30)           // [string, number]`

const genericInterface = `// 泛型接口
interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

// 用具体类型"填"进去
type UserResponse = ApiResponse<{ id: number; name: string }>
type ListResponse = ApiResponse<{ id: number; name: string }[]>

// 泛型类（类似栈）
class Stack<T> {
  private items: T[] = []
  push(item: T): void { this.items.push(item) }
  pop(): T | undefined { return this.items.pop() }
  get size(): number { return this.items.length }
}

const numStack = new Stack<number>()
numStack.push(1)
numStack.push(2)
numStack.pop()            // 2`

const keyofExample = `// keyof 取键名联合
interface User {
  id: number
  name: string
  email: string
}
type UserKeys = keyof User   // 'id' | 'name' | 'email'

// 类型安全的取值函数
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}

const user: User = { id: 1, name: 'Alice', email: 'a@example.com' }
getProperty(user, 'name')    // string
getProperty(user, 'id')      // number
// getProperty(user, 'age')  // ❌ 'age' 不是 User 的键`

const genericRuntime = `// 泛型在运行时：其实就是一个"普通函数"，对任何类型都生效
// （类型参数 T 在编译后会被擦除，运行时没有 T 这个东西）

function identity(x) {
  return x
}

log('字符串:', identity('hello'))
log('数字:', identity(42))
log('数组:', identity([1, 2, 3]))

// 泛型约束的运行时体现：要求参数有 length
function getLength(arg) {
  return arg.length
}
log('"abc".length =', getLength('abc'))
log('[1,2,3,4].length =', getLength([1, 2, 3, 4]))

// 泛型类在运行时：就是普通的类
class Stack {
  constructor() { this.items = [] }
  push(item) { this.items.push(item) }
  pop() { return this.items.pop() }
  get size() { return this.items.length }
}
const s = new Stack()
s.push('a')
s.push('b')
s.push('c')
log('栈大小:', s.size)
log('弹出:', s.pop())
log('弹出:', s.pop())
log('剩余大小:', s.size)

log('✅ 泛型的魔力全在编译期，运行时就是普通 JS')`

const keyofRuntime = `// keyof 的运行时等价物：Object.keys()
const user = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
}

const keys = Object.keys(user)
log('对象的键:', keys)

// 类型安全的取值（运行时用 hasOwnProperty 检查）
function getProperty(obj, key) {
  if (Object.prototype.hasOwnProperty.call(obj, key)) {
    return obj[key]
  }
  return undefined
}

log('user["name"] =', getProperty(user, 'name'))
log('user["id"] =', getProperty(user, 'id'))
log('user["age"] =', getProperty(user, 'age'))   // undefined（不存在）

// 遍历键值对
for (const key of keys) {
  log(key + ' =', user[key])
}`
</script>
