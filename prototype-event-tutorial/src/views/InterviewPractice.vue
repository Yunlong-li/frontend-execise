<template>
  <div>
    <h1 class="page-title">面试实战</h1>
    <p class="page-subtitle">手写 <code>new</code> / <code>instanceof</code> / <code>Object.create</code> / 事件委托 —— 面试高频手写题一网打尽</p>

    <h2 class="section-title">🔥 手写 <code>new</code> 操作符</h2>
    <div class="section-content">
      <p><code>new</code> 做了四件事：① 创建空对象 ② 链接原型 ③ 执行构造函数 ④ 返回对象（如果构造函数返回对象则返回该对象）。</p>
    </div>
    <CodeRunner :initial-code="handwrittenNew" />

    <h2 class="section-title">🔥 手写 <code>instanceof</code></h2>
    <div class="section-content">
      <p><strong>本质：沿着原型链查找</strong>。不断获取 <code>obj.__proto__</code>，与 <code>Constructor.prototype</code> 比较。</p>
    </div>
    <CodeRunner :initial-code="handwrittenInstanceof" />

    <h2 class="section-title">🔥 手写 <code>Object.create</code></h2>
    <div class="section-content">
      <p>创建一个新对象，使用现有对象作为新对象的 <code>__proto__</code>。寄生组合继承的核心工具。</p>
    </div>
    <CodeRunner :initial-code="handwrittenObjectCreate" />

    <h2 class="section-title">🔥 手写事件委托工具函数</h2>
    <div class="section-content">
      <p>封装一个通用的 <code>delegate</code> 函数，支持选择器过滤和 <code>closest</code> 语义。</p>
    </div>
    <CodeRunner :initial-code="handwrittenDelegate" />

    <h2 class="section-title">🔥 手写寄生组合继承</h2>
    <div class="section-content">
      <p>面试中经常要求手写一个完整的继承方案。</p>
    </div>
    <CodeRunner :initial-code="handwrittenInheritance" />

    <h2 class="section-title">🎯 经典面试陷阱</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 1：原型链 + 引用类型</h3>
    <CodeRunner :initial-code="trap1" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 2：箭头函数没有 prototype</h3>
    <CodeRunner :initial-code="trap2" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 3：Function 和 Object 的鸡生蛋问题</h3>
    <CodeRunner :initial-code="trap3" />

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">陷阱 4：事件绑定中的 this</h3>
    <CodeRunner :initial-code="trap4" />

    <h2 class="section-title">📋 面试速记表</h2>
    <table class="data-table">
      <thead>
        <tr><th>手写题</th><th>核心思路</th><th>关键词</th></tr>
      </thead>
      <tbody>
        <tr><td><code>new</code></td><td>创建对象 → 链接原型 → 执行构造函数 → 返回对象</td><td>4 步法</td></tr>
        <tr><td><code>instanceof</code></td><td>沿 __proto__ 链查找，与 prototype 比较</td><td>循环 + getPrototypeOf</td></tr>
        <tr><td><code>Object.create</code></td><td>空函数挂 prototype，new 返回</td><td>临时构造函数</td></tr>
        <tr><td>事件委托</td><td>父元素监听，target.matches/closest 过滤</td><td>冒泡 + 选择器匹配</td></tr>
        <tr><td>寄生组合继承</td><td>call 继承属性 + Object.create 继承方法</td><td>只调一次父类</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🎉 恭喜学完本教程！</strong><br /><br />
      <strong>你已经掌握了：</strong><br />
      ✅ 原型链的完整结构和属性查找机制<br />
      ✅ 五种继承方式的演进和各自优缺点<br />
      ✅ 事件三阶段模型和 target/currentTarget 区别<br />
      ✅ 事件委托模式及其在动态 DOM 中的应用<br />
      ✅ 5 道面试高频手写题的完整实现<br /><br />
      <strong>🧠 终极记忆：</strong><br />
      原型链向上找属性，事件流向上做委托；<br />
      链式思维是核心，面试手写有套路。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const handwrittenNew = `// 🔥 手写 new 操作符
function myNew(Constructor, ...args) {
  // 1. 创建一个空对象，链接到构造函数的 prototype
  const obj = Object.create(Constructor.prototype)

  // 2. 执行构造函数，将 this 绑定为新对象
  const result = Constructor.apply(obj, args)

  // 3. 如果构造函数返回了对象，则返回该对象；否则返回新对象
  return (result !== null && typeof result === 'object') ? result : obj
}

// 验证
function Person(name, age) {
  this.name = name
  this.age = age
}
Person.prototype.say = function() {
  log('我叫 ' + this.name + '，今年 ' + this.age + ' 岁')
}

const p = myNew(Person, '小明', 18)
log('p.name:', p.name)           // "小明"
log('p.age:', p.age)             // 18
log('p instanceof Person:', p instanceof Person)  // true
p.say()                          // "我叫 小明，今年 18 岁"
log('---')
log('✅ myNew 和 new 行为完全一致！')
`

const handwrittenInstanceof = `// 🔥 手写 instanceof
function myInstanceof(obj, Constructor) {
  // 基本类型直接返回 false
  if (obj === null || typeof obj !== 'object' && typeof obj !== 'function') {
    return false
  }
  // 获取对象的原型
  let proto = Object.getPrototypeOf(obj)
  const prototype = Constructor.prototype

  // 沿着原型链向上查找
  while (proto) {
    if (proto === prototype) return true
    proto = Object.getPrototypeOf(proto)
  }
  return false
}

// 验证
class Animal {}
class Dog extends Animal {}
const d = new Dog()

log('myInstanceof(d, Dog):', myInstanceof(d, Dog))       // true
log('myInstanceof(d, Animal):', myInstanceof(d, Animal)) // true
log('myInstanceof(d, Object):', myInstanceof(d, Object)) // true
log('myInstanceof(d, Array):', myInstanceof(d, Array))   // false
log('myInstanceof(null, Object):', myInstanceof(null, Object)) // false
log('myInstanceof(123, Number):', myInstanceof(123, Number))   // false
`

const handwrittenObjectCreate = `// 🔥 手写 Object.create
function myCreate(proto, propertiesObject) {
  if (typeof proto !== 'object' && typeof proto !== 'function') {
    throw new TypeError('Object prototype may only be an Object or null: ' + proto)
  }
  // 核心：临时构造函数
  function F() {}
  F.prototype = proto
  const obj = new F()

  // 支持第二个参数：属性描述符（简化处理）
  if (propertiesObject !== undefined) {
    Object.defineProperties(obj, propertiesObject)
  }

  return obj
}

// 验证
const parent = { x: 1, y: 2 }
const child = myCreate(parent, {
  z: { value: 3, writable: true, enumerable: true, configurable: true }
})

log('child.z (自身):', child.z)       // 3
log('child.x (继承自 parent):', child.x)  // 1
log('child.__proto__ === parent:', Object.getPrototypeOf(child) === parent) // true
log('---')
log('✅ myCreate 和 Object.create 行为一致！')
`

const handwrittenDelegate = `// 🔥 手写事件委托工具函数
/**
 * 事件委托封装
 * @param {Element} parent - 父容器
 * @param {string} eventType - 事件类型
 * @param {string} selector - CSS 选择器
 * @param {Function} handler - 处理函数
 */
function delegate(parent, eventType, selector, handler) {
  parent.addEventListener(eventType, function(e) {
    // 从 target 开始向上查找匹配 selector 的元素
    let target = e.target
    while (target && target !== parent) {
      // 模拟 element.matches()
      if (target.tagName && matchSelector(target, selector)) {
        handler.call(target, e, target)  // this 指向匹配元素
        return
      }
      target = target.parentElement
    }
  })
}

// 简化的选择器匹配（仅支持标签名和类名，演示用）
function matchSelector(element, selector) {
  if (selector.startsWith('.')) {
    return element.className && element.className.includes(selector.slice(1))
  }
  return element.tagName === selector.toUpperCase()
}

// 模拟使用
log('// 用法示例：')
log('delegate(ul, "click", ".item", (e, el) => {')
log('  // el 就是匹配 .item 的元素，即使点击的是 el 内部的子元素')
log('  console.log("点击了", el.dataset.id)')
log('})')
log('')
log('📌 核心要点：')
log('  • 只绑一个监听器在父元素上')
log('  • 通过 event.target + closest 找到委托目标')
log('  • 支持动态添加的子元素')
log('  • 注意处理不冒泡的事件（focus/blur/scroll 等）')
`

const handwrittenInheritance = `// 🔥 手写寄生组合继承（完整版）
// 这是 ES5 下最优的继承方案

function inherit(Child, Parent) {
  // 1. 创建 Parent.prototype 的副本作为 Child.prototype
  Child.prototype = Object.create(Parent.prototype)
  // 2. 修复 constructor 指向
  Child.prototype.constructor = Child
  // 3. 保留父类引用（可选，方便后续调用父类方法）
  Child._super = Parent.prototype
}

// 使用示例
function Animal(name) {
  this.name = name
  this.skills = ['跑', '跳']
}
Animal.prototype.eat = function() {
  log(this.name + ' 在吃东西')
}

function Dog(name, breed) {
  // 继承属性
  Animal.call(this, name)
  this.breed = breed
}

// 继承方法
inherit(Dog, Animal)

// 添加子类自己的方法
Dog.prototype.bark = function() {
  log(this.name + ' (' + this.breed + ') 汪汪叫！')
}

// 也可以重写父类方法
Dog.prototype.eat = function() {
  // 调用父类方法（可选）
  Dog._super.eat.call(this)
  log('吃得狼吞虎咽！')
}

const d = new Dog('旺财', '金毛')
d.eat()   // 先调用父类的 eat，再打印 "吃得狼吞虎咽！"
d.bark()  // "旺财 (金毛) 汪汪叫！"
log('---')
log('d instanceof Dog:', d instanceof Dog)       // true
log('d instanceof Animal:', d instanceof Animal) // true
log('d instanceof Object:', d instanceof Object) // true

// 验证引用类型不共享
const d2 = new Dog('来福', '哈士奇')
d.skills.push('游泳')
log('---')
log('d.skills:', d.skills)   // ['跑', '跳', '游泳']
log('d2.skills:', d2.skills) // ['跑', '跳'] ← 互不影响！
`

const trap1 = `// 陷阱 1：原型上的引用类型被所有实例共享
function Team() {}
Team.prototype.members = []

const t1 = new Team()
const t2 = new Team()

t1.members.push('张三')
log('t1.members:', t1.members)  // ['张三']
log('t2.members:', t2.members)  // ['张三'] ← 也被改了！

log('---')
log('❌ 原因：members 在原型上，所有实例共享同一个数组')
log('✅ 解决：在构造函数中初始化引用类型')
log('  function Team() { this.members = [] }  // 每个实例有自己的数组')
`

const trap2 = `// 陷阱 2：箭头函数没有 prototype
const Arrow = () => {}
log('Arrow.prototype:', Arrow.prototype)  // undefined

function Normal() {}
log('Normal.prototype:', Normal.prototype) // { constructor: Normal }

log('---')
log('❌ 箭头函数不能用作构造函数：')
log('   • 没有 prototype')
log('   • 没有自己的 this（继承外层）')
log('   • 不能使用 new 调用')
log('')
log('// ❌ const obj = new Arrow()  // TypeError: Arrow is not a constructor')

// 但也意味着箭头函数不能有原型方法
const obj = {}
// ❌ Arrow.prototype.say = function() {}  // TypeError
`

const trap3 = `// 陷阱 3：Function 和 Object 的"先有鸡还是先有蛋"
// 这是一个经典的面试陷阱题

// Function 既是函数又是对象
log('typeof Function:', typeof Function)         // "function"
log('Function instanceof Object:', Function instanceof Object)   // true

// Object 是函数（构造函数）
log('typeof Object:', typeof Object)             // "function"
log('Object instanceof Function:', Object instanceof Function)   // true

// 原型链关系：
log('---')
log('Function.__proto__ === Function.prototype:',
    Object.getPrototypeOf(Function) === Function.prototype)  // true ← 自己指向自己！
log('Function.prototype.__proto__ === Object.prototype:',
    Object.getPrototypeOf(Function.prototype) === Object.prototype) // true
log('Object.__proto__ === Function.prototype:',
    Object.getPrototypeOf(Object) === Function.prototype)   // true

log('---')
log('🤔 结论：')
log('• 所有函数（包括 Function 自己）的 __proto__ 都指向 Function.prototype')
log('• 所有原型对象（包括 Function.prototype）的 __proto__ 都指向 Object.prototype')
log('• Object.prototype.__proto__ === null（终点）')
`

const trap4 = `// 陷阱 4：事件处理函数中的 this 指向
// 普通函数：this 指向绑定事件的元素（event.currentTarget）
// 箭头函数：this 指向外层作用域的 this

const handler1 = function(e) {
  // this → 绑定事件的 DOM 元素 = e.currentTarget
  log('普通函数: this === e.currentTarget')
}

const handler2 = (e) => {
  // this → 继承外层（定义时的 this）
  log('箭头函数: this 继承外层作用域，不是 e.currentTarget')
}

log('=== 回顾事件流中的 this ===')
log('普通函数中: this = e.currentTarget = 当前处理函数绑定的元素')
log('箭头函数中: this 不是 e.currentTarget，而是外层定义时的 this')
log('')
log('// ✅ 推荐：需要 this 指向元素时用普通函数')
log('  element.addEventListener("click", function(e) {')
log('    this.classList.toggle("active")  // this = element')
log('  })')
log('')
log('// ✅ 推荐：不需要 this 时可以用箭头函数')
log('  element.addEventListener("click", (e) => {')
log('    e.currentTarget.classList.toggle("active")')
log('  })')
`
</script>
