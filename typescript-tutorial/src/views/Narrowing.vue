<template>
  <div>
    <h1 class="page-title">类型收窄 Narrowing</h1>
    <p class="page-subtitle">把"宽类型"缩小成"精确类型" —— 联合类型的正确用法</p>

    <!-- ===== 什么是收窄 ===== -->
    <h2 class="section-title">📦 什么是类型收窄？</h2>
    <div class="section-content">
      <p>当你有一个联合类型（比如 <code>string | number</code>）时，<strong>不能直接调用</strong>只有某一支才有的方法。
      必须先判断它到底是哪一支——这个过程就叫<strong>收窄（narrowing）</strong>。</p>
    </div>

    <pre class="code-block">{{ narrowingConcept }}</pre>

    <CodeRunner :initial-code="narrowingRuntime" />

    <!-- ===== typeof / instanceof ===== -->
    <h2 class="section-title">🔍 typeof &amp; instanceof 收窄</h2>
    <div class="section-content">
      <p>最常用的两种运行时判断：<code>typeof</code> 判断原始类型，<code>instanceof</code> 判断是不是某个类的实例。</p>
    </div>

    <pre class="code-block">{{ typeofInstanceof }}</pre>

    <!-- ===== 可辨识联合 ===== -->
    <h2 class="section-title">🏷️ 可辨识联合（Discriminated Union）</h2>
    <div class="section-content">
      <p>给联合类型的每个成员加一个<strong>共同的"标签"字段</strong>（如 <code>kind</code>），
      然后用 <code>switch</code> 或 <code>if</code> 判断这个标签来收窄。这是 TypeScript 最优雅的模式之一。</p>
    </div>

    <pre class="code-block">{{ discriminatedUnion }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么好用：</strong>标签字段让每个分支的 <code>data</code> 类型都被精确定位，
      写错字段名或访问不存在的字段会立刻报错。
    </div>

    <!-- ===== 类型谓词 ===== -->
    <h2 class="section-title">🐾 类型谓词（is）</h2>
    <div class="section-content">
      <p>返回值写成 <code>arg is 某类型</code> 的函数，称为<strong>类型守卫（type guard）</strong>。
      它告诉编译器"如果返回 true，arg 就是某类型"。</p>
    </div>

    <pre class="code-block">{{ typePredicate }}</pre>

    <CodeRunner :initial-code="typePredicateRuntime" />

    <!-- ===== never 穷尽性检查 ===== -->
    <h2 class="section-title">🧾 never 穷尽性检查</h2>
    <div class="section-content">
      <p>在 <code>switch</code> 的 <code>default</code> 分支把变量赋给 <code>never</code> 类型，
      如果将来新增了分支却没处理，编译器会报错提醒你。</p>
    </div>

    <pre class="code-block">{{ exhaustive }}</pre>

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 核心要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>收窄方式</th><th>语法</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr><td>typeof</td><td><code>typeof x === 'string'</code></td><td>原始类型</td></tr>
        <tr><td>instanceof</td><td><code>x instanceof Date</code></td><td>类实例</td></tr>
        <tr><td>in</td><td><code>'key' in obj</code></td><td>判断属性是否存在</td></tr>
        <tr><td>可辨识联合</td><td>标签字段 + switch</td><td>状态机、消息分发</td></tr>
        <tr><td>类型谓词</td><td><code>arg is Type</code></td><td>自定义类型守卫</td></tr>
        <tr><td>never 穷尽性</td><td>default 分支断言 never</td><td>防止漏处理分支</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>收窄 = "先判断，再使用"。联合类型必须收窄后才能安全调用；
      可辨识联合 + never 穷尽性检查是大型项目里最稳的组合拳。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const narrowingConcept = `// 联合类型不能直接调方法
function printLength(x: string | number) {
  // console.log(x.toUpperCase())  // ❌ number 没有 toUpperCase
  // console.log(x.toFixed(2))     // ❌ string 没有 toFixed

  // ✅ 先收窄
  if (typeof x === 'string') {
    console.log(x.toUpperCase())   // 这里 x 是 string
  } else {
    console.log(x.toFixed(2))      // 这里 x 是 number
  }
}`

const typeofInstanceof = `// typeof 收窄
function double(x: string | number) {
  if (typeof x === 'string') {
    return x.repeat(2)   // string
  }
  return x * 2           // number
}

// instanceof 收窄
function formatDate(input: Date | string) {
  if (input instanceof Date) {
    return input.toISOString()
  }
  return input
}

// in 收窄：判断属性是否存在
interface Fish { swim: () => void }
interface Bird { fly: () => void }
function move(animal: Fish | Bird) {
  if ('swim' in animal) {
    animal.swim()   // Fish
  } else {
    animal.fly()    // Bird
  }
}`

const discriminatedUnion = `// 可辨识联合：每个成员都有 kind 标签
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; side: number }
  | { kind: 'rectangle'; width: number; height: number }

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2    // 这里 shape 是 circle
    case 'square':
      return shape.side ** 2
    case 'rectangle':
      return shape.width * shape.height
  }
}

area({ kind: 'circle', radius: 3 })  // ≈ 28.27`

const typePredicate = `// 类型谓词：返回 arg is 类型
function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function print(value: unknown) {
  if (isString(value)) {
    console.log(value.toUpperCase())  // ✅ 收窄为 string
  } else {
    console.log('不是字符串:', value)
  }
}

// 实战：过滤出"有效"的用户
interface User { id: number; name: string }
function isUser(obj: unknown): obj is User {
  return typeof obj === 'object' && obj !== null && 'id' in obj && 'name' in obj
}`

const exhaustive = `// never 穷尽性检查
type Status = 'pending' | 'success' | 'error'

function handle(status: Status): string {
  switch (status) {
    case 'pending':
      return '处理中...'
    case 'success':
      return '成功！'
    case 'error':
      return '出错了'
    default: {
      // 如果上面的 case 覆盖了所有 Status 分支，
      // 这里 status 的类型就是 never
      const _exhaustive: never = status
      return _exhaustive
    }
  }
}

// 将来如果 Status 新增了 'timeout'，default 分支会编译报错
// 提醒你：别忘了处理新状态`

const narrowingRuntime = `// 收窄在运行时的体现：typeof 分支
function double(x) {
  if (typeof x === 'string') {
    return x.repeat(2)
  }
  return x * 2
}

log(double('ab'))    // "abab"
log(double(5))       // 10

// instanceof 判断
function describeDate(input) {
  if (input instanceof Date) {
    return '是 Date 对象: ' + input.toISOString()
  }
  return '是字符串: ' + input
}
log(describeDate('2024-01-01'))
log(describeDate(new Date('2024-01-01')))

// 可辨识联合的运行时：switch 标签
function area(shape) {
  switch (shape.kind) {
    case 'circle': return Math.PI * shape.radius ** 2
    case 'square': return shape.side ** 2
    case 'rectangle': return shape.width * shape.height
  }
}
log('圆面积:', area({ kind: 'circle', radius: 3 }).toFixed(2))
log('正方形面积:', area({ kind: 'square', side: 4 }))
log('矩形面积:', area({ kind: 'rectangle', width: 3, height: 5 }))`

const typePredicateRuntime = `// 类型谓词在运行时：就是返回布尔值的函数
function isString(value) {
  return typeof value === 'string'
}

function print(value) {
  if (isString(value)) {
    log('字符串，转大写:', value.toUpperCase())
  } else {
    log('非字符串:', value)
  }
}

print('hello')
print(42)
print(null)

// 过滤数组里的字符串
const mixed = ['a', 1, 'b', 2, 'c', null]
const strings = mixed.filter(isString)
log('过滤后的字符串:', strings)`
</script>
