<template>
  <div>
    <h1 class="page-title">实战：构建类型</h1>
    <p class="page-subtitle">把前面学的东西串起来 —— 一个类型安全的 API 客户端 + 状态机</p>

    <!-- ===== 实战目标 ===== -->
    <h2 class="section-title">🎯 实战目标</h2>
    <div class="section-content">
      <p>用一个真实的例子把<strong>接口、泛型、可辨识联合、工具类型、类型收窄</strong>全部串起来：
      设计一个类型安全的<strong>数据加载状态机</strong>，这是前端开发里最经典的场景之一。</p>
    </div>

    <div class="highlight-box">
      <strong>为什么这个例子经典？</strong>请求一个接口，数据会有三种状态：加载中 / 成功 / 失败。
      用<strong>可辨识联合</strong>描述它，能保证"成功时一定有数据、失败时一定有错误"，彻底杜绝 <code>undefined</code> 隐患。
    </div>

    <!-- ===== 完整类型设计 ===== -->
    <h2 class="section-title">📐 完整类型设计</h2>

    <pre class="code-block">{{ fullDesign }}</pre>

    <!-- ===== 运行时行为 ===== -->
    <h2 class="section-title">⚙️ 这段代码在运行时做什么</h2>
    <div class="section-content">
      <p>类型在编译期保证了正确性，运行时则是一个状态机。点运行看完整的加载流程：</p>
    </div>

    <CodeRunner :initial-code="runtimeDemo" />

    <!-- ===== 逐步拆解 ===== -->
    <h2 class="section-title">🧩 逐步拆解</h2>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">① 用泛型让 API 响应可复用</h3>
    <pre class="code-block">{{ step1 }}</pre>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">② 用可辨识联合描述三态</h3>
    <pre class="code-block">{{ step2 }}</pre>

    <h3 style="font-size: 1rem; margin: 20px 0 10px;">③ 用工具类型简化定义</h3>
    <pre class="code-block">{{ step3 }}</pre>

    <!-- ===== 常见错误对比 ===== -->
    <h2 class="section-title">❌ TypeScript 帮你挡掉的 Bug</h2>
    <table class="data-table">
      <thead>
        <tr><th>错误写法</th><th>TypeScript 的反应</th></tr>
      </thead>
      <tbody>
        <tr><td>加载中就读取 <code>data</code></td><td>❌ 报错：loading 状态没有 data</td></tr>
        <tr><td>失败状态忘了处理 <code>error</code></td><td>❌ 报错：error 分支未覆盖</td></tr>
        <tr><td>给 <code>status</code> 赋了拼错的值</td><td>❌ 报错：不是合法字面量</td></tr>
        <tr><td>忘了给接口字段加类型</td><td>❌ 报错：隐式 any</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🎉 恭喜！</strong>到这里你已经掌握了 TypeScript 的核心：
      基础类型 → 接口 → 泛型 → 收窄 → 工具类型。剩下的就是多写、多用，
      让类型系统成为你的"第二直觉"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const fullDesign = `// ===== 1. 接口：描述数据形状 =====
interface User {
  id: number
  name: string
  email: string
}

// ===== 2. 泛型接口：可复用的 API 响应 =====
interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

// ===== 3. 可辨识联合：三态状态机 =====
type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string }

// ===== 4. 工具类型：安全用户（不含敏感字段）=====
type SafeUser = Omit<User, 'password'>  // 实际项目 User 常有 password

// ===== 5. 类型收窄 + 泛型约束：渲染函数 =====
function render<T>(state: LoadState<T>): string {
  switch (state.status) {
    case 'idle':     return '等待加载'
    case 'loading':  return '加载中...'
    case 'success':  return '成功: ' + JSON.stringify(state.data)
    case 'error':    return '失败: ' + state.error
  }
}`

const runtimeDemo = `// 状态机的运行时行为（类型约束保证我们不会写错）
// 模拟一个 API 请求的完整生命周期

function createStateMachine() {
  let state = { status: 'idle' }

  return {
    get state() { return state },

    start() {
      state = { status: 'loading' }
      log('[1] 状态 ->', state.status)
    },

    succeed(data) {
      state = { status: 'success', data }
      log('[2] 状态 ->', state.status, '数据:', JSON.stringify(data))
    },

    fail(error) {
      state = { status: 'error', error }
      log('[3] 状态 ->', state.status, '错误:', error)
    },

    render() {
      switch (state.status) {
        case 'idle': return '⚪ 等待加载'
        case 'loading': return '⏳ 加载中...'
        case 'success': return '✅ 成功: ' + JSON.stringify(state.data)
        case 'error': return '❌ 失败: ' + state.error
      }
    },
  }
}

// 模拟请求用户数据
async function fetchUser(id) {
  // 模拟网络延迟
  await delay(800)
  if (id > 0) {
    return { id, name: '用户' + id, email: 'user' + id + '@example.com' }
  }
  throw new Error('用户不存在：id 必须大于 0')
}

async function main() {
  const machine = createStateMachine()
  log('初始渲染:', machine.render())

  // 成功的请求
  machine.start()
  try {
    const user = await fetchUser(1)
    machine.succeed(user)
  } catch (e) {
    machine.fail(e.message)
  }
  log('渲染结果:', machine.render())

  // 失败的请求
  machine.start()
  try {
    await fetchUser(-1)
  } catch (e) {
    machine.fail(e.message)
  }
  log('渲染结果:', machine.render())
}

main()`

const step1 = `// ① 泛型让响应可复用
interface ApiResponse<T> {
  code: number
  data: T
  message: string
}

// 不同接口复用同一个结构，但 data 类型不同
type UserResp = ApiResponse<User>
type ListResp = ApiResponse<User[]>
type CountResp = ApiResponse<number>`

const step2 = `// ② 可辨识联合描述三态
type LoadState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }   // 成功必有 data
  | { status: 'error'; error: string } // 失败必有 error

// 只有 success 分支能访问 data，编译器帮你把关
function getData<T>(s: LoadState<T>): T | null {
  if (s.status === 'success') return s.data
  return null
}`

const step3 = `// ③ 工具类型：去掉敏感字段
interface User {
  id: number
  name: string
  email: string
  password: string   // 敏感字段
}

type SafeUser = Omit<User, 'password'>
type UserPreview = Pick<User, 'id' | 'name'>
type PartialUser = Partial<User>   // 更新时所有字段可选`
</script>
