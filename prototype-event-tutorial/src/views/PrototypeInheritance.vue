<template>
  <div>
    <h1 class="page-title">原型式继承</h1>
    <p class="page-subtitle">从构造函数继承到寄生组合，再到 ES6 class —— 理解 JavaScript 继承的演进之路</p>

    <h2 class="section-title">📦 继承方式的演进</h2>
    <div class="section-content">
      <p>JavaScript 的继承经历了多个阶段的演进，每个阶段都在解决前一个方案的问题。理解这个演进过程，比死记硬背每种写法更重要。</p>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="继承方式的演进：原型链继承、构造函数继承、组合继承、寄生组合继承、ES6 class 依次演进"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="inheritY(0)"
          x2="52"
          :y2="inheritY(inheritSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in inheritSteps" :key="step.num">
          <rect
            x="88"
            :y="inheritY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="inheritY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="inheritY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="inheritY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="inheritY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="inheritY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <h2 class="section-title">① 原型链继承</h2>
    <div class="section-content">
      <p>直接把子类的 prototype 指向父类的实例。<strong>问题：所有子类实例共享引用类型的属性。</strong></p>
    </div>
    <CodeRunner :initial-code="prototypeChainInheritance" />

    <h2 class="section-title">② 构造函数继承（借用构造函数）</h2>
    <div class="section-content">
      <p>在子类构造函数中调用父类构造函数，解决引用类型共享问题。<strong>问题：无法继承父类原型上的方法。</strong></p>
    </div>
    <CodeRunner :initial-code="constructorInheritance" />

    <h2 class="section-title">③ 组合继承（伪经典继承）</h2>
    <div class="section-content">
      <p>原型链继承 + 构造函数继承二合一。<strong>问题：父类构造函数被调用了两次。</strong></p>
    </div>
    <CodeRunner :initial-code="combinationInheritance" />

    <h2 class="section-title">④ 寄生组合继承 🎯</h2>
    <div class="section-content">
      <p><strong>这是 ES6 class 之前的终极方案</strong>：用 <code>Object.create()</code> 创建原型副本，只调用一次父类构造函数。面试手写题最爱考这个！</p>
    </div>
    <CodeRunner :initial-code="parasiticCombinationInheritance" />

    <h2 class="section-title">⑤ ES6 class — 语法糖</h2>
    <div class="section-content">
      <p>ES6 的 <code>class</code> / <code>extends</code> / <code>super</code> 本质上是寄生组合继承的语法糖，底层仍然是原型链。</p>
    </div>
    <CodeRunner :initial-code="es6Class" />

    <h2 class="section-title">🛠️ <code>Object.create()</code> 的原理</h2>
    <div class="section-content">
      <p><code>Object.create(proto)</code> 创建一个新对象，并将其 <code>__proto__</code> 指向传入的对象。这是原型式继承的核心工具。</p>
    </div>
    <CodeRunner :initial-code="objectCreate" />

    <h2 class="section-title">📋 五种继承方式对比</h2>
    <table class="data-table">
      <thead>
        <tr><th>继承方式</th><th>优点</th><th>缺点</th><th>使用场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>原型链继承</td>
          <td>简单</td>
          <td>引用类型共享，无法传参</td>
          <td>❌ 几乎不用</td>
        </tr>
        <tr>
          <td>构造函数继承</td>
          <td>可以传参，不共享引用类型</td>
          <td>无法继承原型方法</td>
          <td>❌ 很少单独用</td>
        </tr>
        <tr>
          <td>组合继承</td>
          <td>属性和方法都能继承</td>
          <td>调用两次父类构造函数</td>
          <td>⚠️ 可用但不推荐</td>
        </tr>
        <tr>
          <td>寄生组合继承</td>
          <td>完美方案，只调用一次父类</td>
          <td>写法稍复杂</td>
          <td>✅ ES6 之前的最佳实践</td>
        </tr>
        <tr>
          <td>ES6 class</td>
          <td>语法清晰，标准方案</td>
          <td>隐藏了原型细节</td>
          <td>✅ 现代开发首选</td>
        </tr>
      </tbody>
    </table>
    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br />
      链式继承共享愁，构造函数借来凑；<br />
      组合调用父两次，寄生 create 一步够；<br />
      面试手写记清楚，class 语法最顺手。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 继承演进 SVG：纵向步骤轨道
const inheritSteps = [
  { num: '1', title: '原型链继承', desc: '子类 prototype 指向父类实例，引用类型属性被共享', color: '#6366f1', text: '#4338ca' },
  { num: '2', title: '构造函数继承', desc: 'Parent.call(this) 借用构造函数，但拿不到原型方法', color: '#6366f1', text: '#4338ca' },
  { num: '3', title: '组合继承', desc: '两招合用，属性方法都能继承，父类构造函数被调用两次', color: '#6366f1', text: '#4338ca' },
  { num: '4', title: '寄生组合继承', desc: 'Object.create(Parent.prototype)，只调用一次父类', color: '#16a34a', text: '#166534' },
  { num: '5', title: 'ES6 class', desc: 'extends / super 语法糖，底层仍是原型链', color: '#16a34a', text: '#166534' },
]

const inheritY = (i: number) => 60 + i * 76

const prototypeChainInheritance = `// ① 原型链继承 — 问题：引用类型共享
function Parent() {
  this.names = ['张三', '李四']
  this.age = 40
}
Parent.prototype.say = function() {
  log('我是父类方法')
}

function Child() {}
Child.prototype = new Parent()  // 关键一步

const c1 = new Child()
const c2 = new Child()

c1.names.push('王五')
log('c1.names:', c1.names)  // ['张三', '李四', '王五']
log('c2.names:', c2.names)  // ['张三', '李四', '王五'] ← 也被改了！
log('c1.age:', c1.age)      // 40 — 来自原型
c1.say()                     // 能调用原型方法
`

const constructorInheritance = `// ② 构造函数继承 — 解决引用共享，但无法继承原型方法
function Parent(name) {
  this.name = name
  this.colors = ['red', 'blue']
}
Parent.prototype.say = function() {
  log('我叫 ' + this.name)
}

function Child(name, age) {
  Parent.call(this, name)  // 借用父类构造函数
  this.age = age
}

const c1 = new Child('小明', 10)
const c2 = new Child('小红', 12)
c1.colors.push('green')
log('c1.colors:', c1.colors)  // ['red', 'blue', 'green']
log('c2.colors:', c2.colors)  // ['red', 'blue'] ← 互不影响 ✅

// ❌ 但无法继承原型方法
log('c1.say:', c1.say)  // undefined
// c1.say()  // TypeError: c1.say is not a function
`

const combinationInheritance = `// ③ 组合继承 — 两全其美,但调用了两次父类
function Parent(name) {
  this.name = name
  this.colors = ['red', 'blue']
  log('Parent 构造函数被调用！name =', name)
}
Parent.prototype.say = function() {
  log('我叫 ' + this.name)
}

function Child(name, age) {
  Parent.call(this, name)   // 第1次调用 Parent
  this.age = age
}
Child.prototype = new Parent()  // 第2次调用 Parent！
Child.prototype.constructor = Child

const c = new Child('小明', 10)
c.say()                       // ✅ 可以调用原型方法
log('c.colors:', c.colors)    // ✅ 实例独立
log('c.name:', c.name)        // ✅ 可以传参
// ⚠️ 问题：Parent 构造函数被调用了两次！
// Child.prototype 上和 c 实例上都有 name 属性（原型上的被实例遮蔽了）
`

const parasiticCombinationInheritance = `// ④ 寄生组合继承 — 面试手写高频题！
function Parent(name) {
  this.name = name
  this.colors = ['red', 'blue']
}
Parent.prototype.say = function() {
  log('我叫 ' + this.name)
}

function Child(name, age) {
  Parent.call(this, name)  // 只调用一次 Parent
  this.age = age
}

// 关键：用 Object.create 替代 new Parent()
Child.prototype = Object.create(Parent.prototype)
Child.prototype.constructor = Child

// 添加子类自己的原型方法
Child.prototype.run = function() {
  log(this.name + ' 在跑步')
}

const c = new Child('小明', 10)
c.say()   // "我叫 小明" ✅
c.run()   // "小明 在跑步" ✅
log('c instanceof Child:', c instanceof Child)   // true
log('c instanceof Parent:', c instanceof Parent) // true

// 验证：Parent 只被调用了 1 次
log('---')
log('c 自身属性:', Object.keys(c))  // ['name', 'colors', 'age']
log('Child.prototype 上的属性:', Object.keys(Child.prototype))  // ['constructor', 'run'] — 没有 name！
`

const es6Class = `// ⑤ ES6 class — 本质还是原型链
class Parent {
  constructor(name) {
    this.name = name
    this.colors = ['red', 'blue']
  }
  say() {
    log('我叫 ' + this.name)
  }
}

class Child extends Parent {
  constructor(name, age) {
    super(name)  // 等价于 Parent.call(this, name)
    this.age = age
  }
  run() {
    log(this.name + ' 在跑步')
  }
}

const c = new Child('小明', 10)
c.say()  // "我叫 小明"
c.run()  // "小明 在跑步"

// 验证：底层仍然是原型链
log('---')
log('typeof Child:', typeof Child)  // "function" — class 本质是函数
log('c.__proto__ === Child.prototype:', c.__proto__ === Child.prototype)  // true
log('Child.prototype.__proto__ === Parent.prototype:',
    Object.getPrototypeOf(Child.prototype) === Parent.prototype)  // true
log('c instanceof Parent:', c instanceof Parent)  // true
`

const objectCreate = `// 🛠️ Object.create() 的原理与手写
// Object.create(proto) 创建一个新对象，__proto__ 指向 proto

// 使用示例
const parent = { x: 1, y: 2 }
const child = Object.create(parent)
child.z = 3
log('child.z (自身):', child.z)     // 3
log('child.x (继承):', child.x)     // 1  ← 来自原型
log('child.__proto__ === parent:', Object.getPrototypeOf(child) === parent)  // true

// 🔥 手写 Object.create（面试高频）
function myCreate(proto) {
  if (typeof proto !== 'object' && typeof proto !== 'function') {
    throw new TypeError('Object prototype may only be an Object or null')
  }
  function F() {}        // 创建一个空函数
  F.prototype = proto    // 将其 prototype 指向目标对象
  return new F()         // new 出来的实例 __proto__ 指向 proto
}

const child2 = myCreate(parent)
log('---')
log('手写版验证: child2.x =', child2.x)  // 1
log('child2.__proto__ === parent:', Object.getPrototypeOf(child2) === parent)  // true
`
</script>
