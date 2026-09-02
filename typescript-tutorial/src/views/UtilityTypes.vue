<template>
  <div>
    <h1 class="page-title">工具类型 Utility Types</h1>
    <p class="page-subtitle">TypeScript 内置的"类型变换器" —— 对已有类型做增删改查</p>

    <!-- ===== 什么是工具类型 ===== -->
    <h2 class="section-title">📦 什么是工具类型？</h2>
    <div class="section-content">
      <p>工具类型是 TypeScript 内置的<strong>泛型类型</strong>，接收一个类型、返回一个变换后的新类型。
      它们就像处理类型的"小函数"，避免你手写一堆重复的类型定义。</p>
    </div>

    <pre class="code-block">{{ intro }}</pre>

    <!-- ===== 属性类工具类型 ===== -->
    <h2 class="section-title">🔧 属性类：Partial / Required / Readonly</h2>
    <div class="section-content">
      <p>这三个用于整体改变属性的"可选性"和"只读性"。</p>
    </div>

    <pre class="code-block">{{ propertyUtils }}</pre>

    <div class="highlight-box">
      <strong>💡 记忆技巧：</strong><code>Partial</code> 让所有属性变可选（常用于"部分更新"），
      <code>Required</code> 反过来全部必填，<code>Readonly</code> 全部只读（防止意外修改）。
    </div>

    <!-- ===== 选取类 ===== -->
    <h2 class="section-title">✂️ 选取类：Pick / Omit</h2>
    <div class="section-content">
      <p><code>Pick</code> 挑出想要的属性，<code>Omit</code> 删掉不想要的属性——一个正面选、一个反面删。</p>
    </div>

    <pre class="code-block">{{ pickOmit }}</pre>

    <!-- ===== 构造类 ===== -->
    <h2 class="section-title">🏗️ 构造类：Record</h2>
    <div class="section-content">
      <p><code>Record&lt;K, V&gt;</code> 用键 K 和值 V 构造一个"映射对象"类型。</p>
    </div>

    <pre class="code-block">{{ record }}</pre>

    <!-- ===== 提取类 ===== -->
    <h2 class="section-title">🔬 提取类：Exclude / Extract / NonNullable</h2>

    <pre class="code-block">{{ extractUtils }}</pre>

    <!-- ===== 函数相关 ===== -->
    <h2 class="section-title">🎯 函数相关：ReturnType / Parameters / Awaited</h2>

    <pre class="code-block">{{ functionUtils }}</pre>

    <CodeRunner :initial-code="utilityRuntime" />

    <!-- ===== 速查表 ===== -->
    <h2 class="section-title">📋 工具类型速查表</h2>
    <table class="data-table">
      <thead>
        <tr><th>工具类型</th><th>作用</th><th>示例</th></tr>
      </thead>
      <tbody>
        <tr><td><code>Partial&lt;T&gt;</code></td><td>所有属性变可选</td><td><code>Partial&lt;User&gt;</code></td></tr>
        <tr><td><code>Required&lt;T&gt;</code></td><td>所有属性变必填</td><td><code>Required&lt;User&gt;</code></td></tr>
        <tr><td><code>Readonly&lt;T&gt;</code></td><td>所有属性变只读</td><td><code>Readonly&lt;User&gt;</code></td></tr>
        <tr><td><code>Pick&lt;T, K&gt;</code></td><td>挑出部分属性</td><td><code>Pick&lt;User, 'id'&gt;</code></td></tr>
        <tr><td><code>Omit&lt;T, K&gt;</code></td><td>删掉部分属性</td><td><code>Omit&lt;User, 'id'&gt;</code></td></tr>
        <tr><td><code>Record&lt;K, V&gt;</code></td><td>构造键值映射</td><td><code>Record&lt;string, number&gt;</code></td></tr>
        <tr><td><code>Exclude / Extract</code></td><td>从联合中排除/提取</td><td><code>Exclude&lt;A, B&gt;</code></td></tr>
        <tr><td><code>ReturnType / Parameters</code></td><td>取函数返回/参数类型</td><td><code>ReturnType&lt;typeof fn&gt;</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>工具类型 = 类型的"增删改查"。Partial/Required/Readonly 改属性特性，
      Pick/Omit 增删属性，Record 造对象，Exclude/Extract 筛联合，ReturnType/Parameters 扒函数签名。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const intro = `interface User {
  id: number
  name: string
  email: string
}

// 工具类型本质上就是这些内置泛型的组合使用
// 你可以把它们想象成处理"类型"的函数
// 输入：一个类型    输出：变换后的类型`

const propertyUtils = `interface Todo {
  title: string
  description: string
  done: boolean
}

// Partial：所有属性可选（常用于"部分更新"）
type PartialTodo = Partial<Todo>
// { title?: string; description?: string; done?: boolean }

// Required：所有属性必填
type RequiredTodo = Required<PartialTodo>
// 又变回全必填

// Readonly：所有属性只读
type ReadonlyTodo = Readonly<Todo>
// { readonly title: string; ... }

const todo: ReadonlyTodo = { title: '写代码', description: '', done: false }
// todo.title = '改'  // ❌ 只读`

const pickOmit = `interface User {
  id: number
  name: string
  email: string
  password: string
}

// Pick：只挑出 id 和 name
type UserPreview = Pick<User, 'id' | 'name'>
// { id: number; name: string }

// Omit：删掉 password（最常见：响应里不带密码）
type SafeUser = Omit<User, 'password'>
// { id: number; name: string; email: string }

// 实战：API 返回给前端的用户不包含密码
function toSafeUser(user: User): SafeUser {
  const { password, ...safe } = user
  return safe
}`

const record = `// Record：构造映射对象
type HttpStatus = 200 | 201 | 404 | 500
const statusMessage: Record<HttpStatus, string> = {
  200: 'OK',
  201: 'Created',
  404: 'Not Found',
  500: 'Internal Server Error',
}

// 键可以是任意联合类型
type Fruit = 'apple' | 'banana'
const prices: Record<Fruit, number> = {
  apple: 5,
  banana: 3,
}

// Record<string, X> 等价于 { [key: string]: X }
const lookup: Record<string, number> = { a: 1, b: 2 }`

const extractUtils = `type Status = 'idle' | 'loading' | 'success' | 'error'

// Exclude：从 Status 里排除某些成员
type ActiveStatus = Exclude<Status, 'idle'>
// 'loading' | 'success' | 'error'

// Extract：从 Status 里只保留某些成员
type DoneStatus = Extract<Status, 'success' | 'error'>
// 'success' | 'error'

// NonNullable：去掉 null / undefined
type Maybe<T> = T | null
type Certain<T> = NonNullable<T>   // 就是 T

const x: Maybe<string> = null
// const y: Certain<string> = null  // ❌ 不能为 null`

const functionUtils = `// ReturnType：取函数返回类型
function getUser() {
  return { id: 1, name: 'Alice' }
}
type User = ReturnType<typeof getUser>
// { id: number; name: string }

// Parameters：取函数参数类型（元组）
function createUser(name: string, age: number) {
  return { name, age }
}
type CreateArgs = Parameters<typeof createUser>
// [name: string, age: number]

// Awaited：解开 Promise
async function fetchUser() {
  return { id: 1, name: 'Alice' }
}
type User2 = Awaited<ReturnType<typeof fetchUser>>
// { id: number; name: string }  （不是 Promise<...>）`

const utilityRuntime = `// 工具类型的运行时等价物：对象操作
const user = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
  password: 'secret123',
}

// Omit 的运行时实现：解构去掉某字段
function omit(obj, keys) {
  const result = { ...obj }
  keys.forEach(k => delete result[k])
  return result
}
const safeUser = omit(user, ['password'])
log('去掉 password 后:', safeUser)

// Pick 的运行时实现
function pick(obj, keys) {
  const result = {}
  keys.forEach(k => { result[k] = obj[k] })
  return result
}
log('只取 id 和 name:', pick(user, ['id', 'name']))

// Record 的运行时实现：Map 或对象
const statusMessage = {
  200: 'OK',
  404: 'Not Found',
  500: 'Internal Server Error',
}
log('状态 404:', statusMessage[404])

log('✅ 工具类型在编译期变换类型，运行时就是普通对象操作')`
</script>
