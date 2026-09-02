<template>
  <div>
    <h1 class="page-title">接口与类型别名</h1>
    <p class="page-subtitle">描述"对象的形状" —— TypeScript 里最常用的抽象方式</p>

    <!-- ===== 什么是接口 ===== -->
    <h2 class="section-title">📦 什么是 interface？</h2>
    <div class="section-content">
      <p><code>interface</code> 用来描述一个对象的<strong>形状（shape）</strong>：它有哪些属性、每个属性是什么类型。
      类型检查是<strong>结构化的</strong>——只要"长得像"就行，不关心它来自哪个类。</p>
    </div>

    <pre class="code-block">{{ basicInterface }}</pre>

    <CodeRunner :initial-code="structuralRuntime" />

    <div class="highlight-box">
      <strong>🦆 结构化类型（鸭子类型）：</strong>如果一个东西"走路像鸭子、叫声像鸭子"，那它就是鸭子。
      TypeScript 只看<strong>结构是否匹配</strong>，不看类型名——这也是为什么它能无缝配合大量 JavaScript 库。
    </div>

    <!-- ===== 可选与只读 ===== -->
    <h2 class="section-title">❓ 可选属性 &amp; 🔒 只读属性</h2>
    <div class="section-content">
      <p><code>?</code> 标记可选属性，<code>readonly</code> 标记只读属性（只能在初始化时赋值）。</p>
    </div>

    <pre class="code-block">{{ optionalReadonly }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 注意：</strong><code>readonly</code> 只是<strong>编译期</strong>的约束，
      运行时仍然可以改（因为会被擦除）。它防的是"不小心"改，而不是"恶意"改。
    </div>

    <!-- ===== type vs interface ===== -->
    <h2 class="section-title">⚖️ type 别名 vs interface</h2>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>interface</th><th>type</th></tr>
      </thead>
      <tbody>
        <tr><td>描述对象形状</td><td>✅</td><td>✅</td></tr>
        <tr><td>声明合并（同名自动合并）</td><td>✅</td><td>❌</td></tr>
        <tr><td>联合类型 / 元组 / 映射类型</td><td>❌</td><td>✅</td></tr>
        <tr><td>继承（extends）</td><td>✅</td><td>✅（用 &amp; 交叉）</td></tr>
        <tr><td>给原始类型起别名</td><td>❌</td><td>✅</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ typeVsInterface }}</pre>

    <!-- ===== 继承与交叉 ===== -->
    <h2 class="section-title">🧬 继承 extends &amp; 交叉类型 &amp;</h2>
    <div class="section-content">
      <p>接口可以 <code>extends</code> 多个父接口；类型别名用 <code>&amp;</code> 交叉合并多个类型。</p>
    </div>

    <pre class="code-block">{{ extendsAndIntersection }}</pre>

    <CodeRunner :initial-code="mergeRuntime" />

    <!-- ===== 总结 ===== -->
    <h2 class="section-title">📋 核心要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>本质</td><td>描述对象的结构（有哪些属性、什么类型）</td></tr>
        <tr><td>检查方式</td><td>结构化（鸭子类型），只看形状不看名字</td></tr>
        <tr><td>可选属性</td><td>属性名后加 <code>?</code></td></tr>
        <tr><td>只读属性</td><td>属性名前加 <code>readonly</code></td></tr>
        <tr><td>选择建议</td><td>描述对象用 interface，需要联合/元组/工具类型用 type</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>interface 是"对象的合同"，type 是"类型的别名"。
      日常优先 interface，需要 union / tuple / mapped type 时用 type。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const basicInterface = `interface User {
  id: number
  name: string
  email: string
}

function sendEmail(user: User): void {
  console.log(\`发送邮件给 \${user.email}\`)
}

const alice: User = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
}

sendEmail(alice)   // ✅
// sendEmail({ id: 2, name: 'Bob' })  // ❌ 缺少 email`

const optionalReadonly = `interface Config {
  readonly apiKey: string   // 只读
  retries?: number          // 可选
  timeout: number
}

const config: Config = { apiKey: 'abc', timeout: 3000 }
// config.apiKey = 'xyz'    // ❌ 只读，不能改
config.retries = 3          // ✅ 可选属性可以后补

// 用 ReadonlyArray 描述只读数组
const nums: readonly number[] = [1, 2, 3]
// nums.push(4)              // ❌ 只读数组不能增删`

const typeVsInterface = `// interface：对象形状
interface User {
  name: string
}
interface Admin extends User {
  role: 'admin'
}

// type：除了对象，还能做更多
type ID = string | number            // 联合类型
type Point = [number, number]        // 元组
type Name = string                   // 原始类型别名

// 两者都能描述对象
type User2 = { name: string }
interface User3 { name: string }

// interface 支持声明合并（同名自动合并）
interface Foo { a: string }
interface Foo { b: number }
const foo: Foo = { a: 'x', b: 1 }   // 同时有 a 和 b`

const extendsAndIntersection = `interface HasName { name: string }
interface HasAge { age: number }

// interface 用 extends
interface Person extends HasName, HasAge {
  gender: string
}

// type 用 & 交叉
type Person2 = HasName & HasAge & { gender: string }

// 两者表达的是同一个意思
const p: Person = { name: 'Alice', age: 30, gender: 'female' }
const p2: Person2 = { name: 'Bob', age: 25, gender: 'male' }`

const structuralRuntime = `// 结构化类型在运行时：只要"形状匹配"就行
function printName(person) {
  log('姓名:', person.name)
  if (person.age !== undefined) {
    log('年龄:', person.age)
  }
}

// 这些对象都"长得像" { name, age? }
const alice = { name: 'Alice', age: 30 }
const bob = { name: 'Bob', age: 25, city: '北京' }  // 多一个属性也没关系
const carol = { name: 'Carol' }                     // 没有 age 也可以

printName(alice)
printName(bob)     // 多出的 city 被忽略（结构匹配即可）
printName(carol)

// 这正是"鸭子类型"：只关心有没有需要的字段
// TypeScript 编译时也是这么检查的`

const mergeRuntime = `// extends / 交叉 在运行时的等价物：对象合并
const base = { name: 'Alice' }
const extra = { age: 30 }

// 合并两个对象（相当于类型交叉）
const merged = { ...base, ...extra, gender: 'female' }
log('合并结果:', merged)

// 可选属性：没有就是 undefined
log('merged.email:', merged.email)

// 只读的"运行时真相"：其实还是能改
const obj = { apiKey: 'secret' }
obj.apiKey = 'hacked'   // 运行时没有 readonly 保护
log('运行时仍可改:', obj.apiKey)
log('（readonly 只在编译期生效）')`
</script>
