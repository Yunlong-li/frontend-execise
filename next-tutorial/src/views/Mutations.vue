<template>
  <div>
    <h1 class="page-title">⑥ 数据变更与认证</h1>
    <p class="page-subtitle">Server Actions 直接改数据 + proxy 守卫登录态——发请求、表单提交、权限边界一次讲清</p>

    <!-- ===== Server Actions ===== -->
    <h2 class="section-title">✍️ Server Actions：在服务端改数据</h2>
    <div class="section-content">
      <p>Next.js 13+ 的 <code>'use server'</code> 让<strong>客户端表单直接调用服务端函数</strong>，
      不需要手写 API 路由 + fetch：</p>
      <pre class="code-block">{{ serverAction }}</pre>
      <p>要点：</p>
      <p>· <code>'use server'</code> 标记的函数<strong>只在服务端运行</strong>（密钥、数据库都在安全区）；<br/>
      · 表单的 <code>action</code> 直接接收 <code>FormData</code>；<br/>
      · 改完数据调用 <code>revalidatePath()</code> / <code>revalidateTag()</code> 让缓存失效；<br/>
      · 客户端用 <code>useActionState</code> / <code>useTransition</code> 拿 pending 状态与返回值。</p>
    </div>

    <CodeRunner :initial-code="serverActionSim" />

    <!-- ===== 客户端调用形式 ===== -->
    <h2 class="section-title">🖱️ 客户端绑定动作的三种姿势</h2>

    <table class="data-table">
      <thead>
        <tr>
          <th>方式</th>
          <th>代码</th>
          <th>适用</th>
        </tr>
      </thead>
      <tbody>
        <tr><td><strong>表单 action</strong></td><td>&lt;form action={createPost}&gt;</td><td>最简：原生表单提交</td></tr>
        <tr><td><strong>按钮调用</strong></td><td>&lt;button onClick={() =&gt; startTransition(() =&gt; run())}&gt;</td><td>非表单场景（删除、关注）</td></tr>
        <tr><td><strong>渐进增强</strong></td><td>useActionState(action, init)</td><td>需要错误信息回显的表单</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 心智模型：</strong>Server Action 就是「<strong>藏在函数里的 POST 请求</strong>」——
      Next.js 自动把它编译成可调用的端点并处理序列化。你写业务，框架写传输。
    </div>

    <!-- ===== 认证 ===== -->
    <h2 class="section-title">🔐 认证边界：谁在哪一层把关</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 290"
        role="img"
        aria-label="三层认证边界：proxy.ts 门面守卫、Server Component 取数校验、Server Action 写操作校验"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="290" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="authFlowY(0)"
          x2="52"
          :y2="authFlowY(authFlowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in authFlowSteps" :key="step.num">
          <rect
            x="88"
            :y="authFlowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="authFlowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="authFlowY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="authFlowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="step.numText"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="authFlowY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="authFlowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 三层都要有：</strong>proxy 只管「门面重定向」，能被绕过（直接请求 API、深链）；
      真正的数据安全靠 Server Component 取数时校验 + Server Action 写数时校验——这两处才能访问数据库，
      也必须做校验。
    </div>

    <CodeRunner :initial-code="authSim" />

    <!-- ===== 生态 ===== -->
    <h2 class="section-title">🧩 认证生态怎么选</h2>
    <div class="section-content">
      <p>· <strong>Auth.js（NextAuth v5）</strong>——App Router 原生适配，OAuth/凭证/JWT 开箱即用；<br/>
      · <strong>Clerk / Auth0 / Supabase Auth</strong>——托管服务，接上就行；<br/>
      · <strong>自建</strong>——session cookie + proxy 守卫 + 服务端校验，适合定制需求；<br/>
      · Next.js 16 场景下推荐：<strong>小项目 Auth.js，大项目托管服务</strong>，别自己造轮子存 session。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>写数据走 Server Action（'use server'），改完 revalidate；
      进门靠 proxy 守卫，但数据安全永远在服务端组件和 Server Action 里再验一遍。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 三层认证边界：纵向步骤轨道
const authFlowSteps = [
  { num: '1', title: 'proxy.ts', desc: 'Edge 层快速守卫：未登录就重定向', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '2', title: 'Server Component', desc: '数据访问前校验权限', color: '#0070f3', numText: '#ffffff', text: '#1e3a8a' },
  { num: '3', title: 'Server Action', desc: '写操作前再校验一次身份', color: '#16a34a', numText: '#ffffff', text: '#166534' },
]
const authFlowY = (i: number) => 60 + i * 76

const serverAction = `// app/actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'   // 数据库只在服务端碰得到

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string
  const content = formData.get('content') as string

  // ① 服务端校验（绝不在客户端校验就完事）
  if (!title.trim()) return { error: '标题不能为空' }

  // ② 写数据库（密钥、连接全部安全）
  await db.post.create({ data: { title, content } })

  // ③ 让列表页缓存失效，重新取数
  revalidatePath('/blog')
  return { ok: true }
}`

const serverActionSim = `// ============================================
// 仿真：Server Action 的完整生命周期
// ============================================

// 模拟数据库
const db = { posts: [{ id: 1, title: '第一篇文章' }] }
let cacheValid = true

// 模拟 'use server' 函数（表单提交触发）
function createPost(formData) {
  log('  ① 请求到达 Server Action（服务端）')
  const title = formData.title

  // 服务端校验
  if (!title || title.length < 2) {
    log('  ② 校验失败：标题过短 → 返回 { error: ... }')
    return { error: '标题至少 2 个字符' }
  }
  log('  ② 校验通过')

  // 写数据库
  db.posts.push({ id: db.posts.length + 1, title: title })
  log('  ③ 写入数据库：id=' + db.posts.length + '  title="' + title + '"')

  // 失效列表页缓存
  cacheValid = false
  log('  ④ revalidatePath(/blog) → 列表页缓存已失效')
  return { ok: true }
}

log('===== 用户提交新文章表单 =====')
const result = createPost({ title: 'Server Actions 初体验' })
log('  客户端收到：' + JSON.stringify(result))
log('')
log('===== 刷新列表页 =====')
if (!cacheValid) {
  log('  缓存失效 → 重新执行查询，拿到最新列表：')
  db.posts.forEach(function (p) { log('    - ' + p.title) })
  cacheValid = true
}

log('')
log('📌 整个流程只有一个函数调用，浏览器零路由代码。')`

const authSim = `// ============================================
// 仿真：三层认证边界如何协同
// ============================================

// 模拟三个关卡：proxy / Server Component / Server Action
function checkProxy(session) {
  log('  [proxy.ts] 快速检查 session cookie…')
  return session ? '放行' : '重定向 /login'
}

function checkServerComponent(user, isAdmin) {
  log('  [Server Component] 读取数据前校验权限…')
  if (!user) return '拒绝：未登录，抛 401'
  if (isAdmin && user.role !== 'admin') return '拒绝：权限不足，返回公开数据'
  return '放行：返回数据'
}

function checkServerAction(user) {
  log('  [Server Action] 写操作前再次校验…')
  return user ? '放行：执行写入' : '拒绝：不能写入'
}

log('===== 情景 A：游客访问 /dashboard =====')
log(checkProxy(false))          // 未登录 → 重定向

log('')
log('===== 情景 B：普通用户直接调 API 绕过 proxy =====')
let bypass = checkServerComponent({ id: 1, role: 'user' }, true)
log(bypass)                     // 服务端照样拦下来

log('')
log('===== 情景 C：管理员正常操作 =====')
log(checkServerComponent({ id: 2, role: 'admin' }, true))
log(checkServerAction({ id: 2, role: 'admin' }))

log('')
log('📌 proxy 被绕过也没关系：真正的防线在服务端'
  + ' 组件取数和 Server Action 写入两层。')`
</script>