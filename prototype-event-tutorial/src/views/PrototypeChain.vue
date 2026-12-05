<template>
  <div>
    <h1 class="page-title">原型与原型链</h1>
    <p class="page-subtitle">理解 <code>__proto__</code>、<code>prototype</code> 和原型链查找机制 —— JavaScript 继承的基石</p>

    <h2 class="section-title">📦 什么是原型？</h2>
    <div class="section-content">
      <p>JavaScript 中<strong>每个对象都有一个内部属性 [[Prototype]]</strong>，指向它的原型对象。当我们访问一个对象的属性时，如果对象自身没有这个属性，JS 引擎会<strong>沿着原型链向上查找</strong>，直到找到该属性或到达 <code>null</code>（原型链终点）。</p>
    </div>
    <CodeRunner :initial-code="prototypeBasics" />

    <h2 class="section-title">🛠️ <code>__proto__</code> vs <code>prototype</code> — 面试最爱问的区别</h2>
    <div class="section-content">
      <p>这是最容易混淆的一对概念：</p>
    </div>
    <div class="grid-2">
      <div class="highlight-box warning">
        <strong>__proto__（隐式原型）</strong><br />
        • 每个<strong>对象</strong>都有<br />
        • 指向<strong>构造该对象的函数的 prototype</strong><br />
        • 用于属性查找（原型链）<br />
        • 访问方式：<code>Object.getPrototypeOf(obj)</code>
      </div>
      <div class="highlight-box">
        <strong>prototype（显式原型）</strong><br />
        • 只有<strong>函数</strong>才有<br />
        • 指向一个对象，包含共享的属性和方法<br />
        • 用于<strong>构造函数</strong>创建实例时设置 __proto__<br />
        • <code>箭头函数没有 prototype</code>
      </div>
    </div>
    <CodeRunner :initial-code="protoVsPrototype" />

    <h2 class="section-title">🔗 原型链的完整结构</h2>
    <div class="section-content">
      <p>来看一条经典的构造函数原型链，画出完整的查找路径：</p>
    </div>
    <CodeRunner :initial-code="prototypeChainDemo" />

    <h2 class="section-title">🔍 属性查找与遮蔽</h2>
    <div class="section-content">
      <p>当实例自身有同名属性时，会<strong>遮蔽</strong>原型上的属性。可以用 <code>hasOwnProperty</code> 来区分自身属性和继承属性。</p>
    </div>
    <CodeRunner :initial-code="propertyShadowing" />

    <h2 class="section-title">🎯 <code>instanceof</code> 的原理</h2>
    <div class="section-content">
      <p><code>instanceof</code> 的本质就是<strong>沿着原型链查找</strong>：检查右边构造函数的 <code>prototype</code> 是否出现在左边对象的原型链上。</p>
    </div>
    <CodeRunner :initial-code="instanceofPrinciple" />

    <h2 class="section-title">⚠️ 常见陷阱</h2>
    <div class="grid-2">
      <div class="highlight-box error">
        <strong>❌ 直接修改 __proto__</strong><br />
        性能极差，应使用 <code>Object.create()</code> 或 <code>Object.setPrototypeOf()</code>
      </div>
      <div class="highlight-box error">
        <strong>❌ 用 for...in 遍历时忘记 hasOwnProperty</strong><br />
        <code>for...in</code> 会遍历原型链上的可枚举属性
      </div>
    </div>
    <CodeRunner :initial-code="commonPitfalls" />

    <h2 class="section-title">📋 小结</h2>
    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><code>__proto__</code></td><td>对象的隐式原型，指向构造函数的 prototype</td></tr>
        <tr><td><code>prototype</code></td><td>函数的显式原型，包含实例共享的属性和方法</td></tr>
        <tr><td><code>constructor</code></td><td>prototype 上的属性，指回构造函数本身</td></tr>
        <tr><td>原型链终点</td><td><code>Object.prototype.__proto__ === null</code></td></tr>
        <tr><td><code>instanceof</code></td><td>检测构造函数的 prototype 是否在对象的原型链上</td></tr>
      </tbody>
    </table>
    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br />
      函数有 prototype，对象有 __proto__；<br />
      实例 __proto__ 等于 构造函数 prototype；<br />
      属性找不到就顺着 __proto__ 往上找，一直找到 null 拉倒。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const prototypeBasics = `// 📦 原型基础：每个对象都有原型
const arr = [1, 2, 3]
log('arr 的原型:', Object.getPrototypeOf(arr))
log('是 Array.prototype 吗?', Object.getPrototypeOf(arr) === Array.prototype)
log('arr 没有 map 方法，但能调用，因为它在原型上:', typeof arr.map)

// 原型链：arr → Array.prototype → Object.prototype → null
log('---')
log('arr → Array.prototype → Object.prototype → null')
log('arr 的原型的原型:', Object.getPrototypeOf(Object.getPrototypeOf(arr)))
log('原型的原型的原型:', Object.getPrototypeOf(Object.getPrototypeOf(Object.getPrototypeOf(arr))))
// 输出：null — 原型链的终点
`

const protoVsPrototype = `// 🛠️ __proto__ vs prototype — 关键区别

// 1. prototype 只存在于函数上
function Dog(name) { this.name = name }
log('Dog.prototype:', Dog.prototype)        // { constructor: Dog }
log('Dog.__proto__:', Dog.__proto__)         // → Function.prototype

// 2. __proto__ 存在于所有对象上
const d = new Dog('旺财')
log('d.__proto__:', d.__proto__)             // → Dog.prototype
log('d.prototype:', d.prototype)             // undefined — 普通对象没有 prototype

// 3. 核心等式（面试必考！）
log('---')
log('d.__proto__ === Dog.prototype:', d.__proto__ === Dog.prototype)  // ✅ true
log('Dog.prototype.constructor === Dog:', Dog.prototype.constructor === Dog) // ✅ true

// 4. 箭头函数没有 prototype
const arrow = () => {}
log('箭头函数的 prototype:', arrow.prototype)  // undefined
`

const prototypeChainDemo = `// 🔗 完整原型链演示
function Animal(type) {
  this.type = type
}
Animal.prototype.eat = function() {
  log(this.type + ' 吃东西')
}

function Dog(name) {
  Animal.call(this, '犬科')  // 继承属性
  this.name = name
}
// 继承方法
Dog.prototype = Object.create(Animal.prototype)
Dog.prototype.constructor = Dog
Dog.prototype.bark = function() {
  log(this.name + ' 汪汪叫')
}

const d = new Dog('旺财')
d.eat()   // "犬科 吃东西" — 来自 Animal.prototype
d.bark()  // "旺财 汪汪叫" — 来自 Dog.prototype
log(d.toString()) // "[object Object]" — 来自 Object.prototype

// 画出原型链：d → Dog.prototype → Animal.prototype → Object.prototype → null
log('---')
log('原型链:')
log('d → Dog.prototype → Animal.prototype → Object.prototype → null')
log('d instanceof Dog:', d instanceof Dog)       // true
log('d instanceof Animal:', d instanceof Animal) // true
log('d instanceof Object:', d instanceof Object) // true
`

const propertyShadowing = `// 🔍 属性遮蔽（Shadowing）
function Person(name) {
  this.name = name
}
Person.prototype.say = function() { log('你好') }
Person.prototype.role = '人类'

const p = new Person('小明')
log('p.role (来自原型):', p.role)          // "人类"
log('p 自身有 role 吗?', p.hasOwnProperty('role')) // false

// 实例上赋值同名属性 → 遮蔽原型
p.role = '管理员'
log('---')
log('p.role (现在来自自身):', p.role)       // "管理员"
log('p 自身有 role 吗?', p.hasOwnProperty('role')) // true
log('原型上的 role 还在吗?', Person.prototype.role) // "人类" — 原型不受影响

// delete 实例属性后，又能访问原型了
delete p.role
log('---')
log('delete p.role 后:', p.role)            // "人类" — 回退到原型
`

const instanceofPrinciple = `// 🎯 instanceof 本质：沿着原型链查找
function myInstanceof(obj, Constructor) {
  // 获取对象的原型
  let proto = Object.getPrototypeOf(obj)
  const prototype = Constructor.prototype

  // 沿着原型链向上找
  while (proto) {
    if (proto === prototype) return true
    proto = Object.getPrototypeOf(proto)
  }
  return false
}

// 验证
function A() {}
function B() {}
B.prototype = Object.create(A.prototype)

const b = new B()
log('myInstanceof(b, B):', myInstanceof(b, B)) // true
log('myInstanceof(b, A):', myInstanceof(b, A)) // true
log('myInstanceof(b, Object):', myInstanceof(b, Object)) // true
log('myInstanceof(b, Array):', myInstanceof(b, Array))  // false

// 内置 instanceof 同样结果
log('---')
log('原生 instanceof:', b instanceof A)  // true
`

const commonPitfalls = `// ⚠️ 常见陷阱

// 陷阱1：for...in 会遍历原型上的可枚举属性
function Person(name) { this.name = name }
Person.prototype.species = '人类'

const p = new Person('小明')
log('for...in 遍历结果（包含了原型属性 species）:')
for (const key in p) {
  log(' ', key, '=', p[key], '(自身属性?', p.hasOwnProperty(key) + ')')
}

// ✅ 正确做法：用 hasOwnProperty 过滤
log('---')
log('只遍历自身属性:')
for (const key in p) {
  if (p.hasOwnProperty(key)) {
    log(' ', key, '=', p[key])
  }
}

// 陷阱2：null 和 undefined 没有原型
log('---')
try {
  Object.getPrototypeOf(null)
} catch (e) {
  logError('Object.getPrototypeOf(null) 报错:', e.message)
}
`
</script>
