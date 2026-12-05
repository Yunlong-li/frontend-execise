<template>
  <div>
    <h1 class="page-title">变更与乐观更新</h1>
    <p class="page-subtitle">写操作的状态机 + "先改界面再对账" —— 让提交体验像本地操作一样快</p>

    <!-- ===== mutation vs query ===== -->
    <h2 class="section-title">✍️ mutation：写操作与 query 不同</h2>
    <div class="section-content">
      <p><strong>query</strong> 是读（可缓存、可去重、可失效）；<strong>mutation</strong> 是写
      （不可随便缓存、每次都要执行、执行后要让相关查询失效）。</p>
      <p>mutation 的分工：<strong>负责发送变更请求 + 管理提交状态 + 联动失效缓存</strong>。
      提交按钮的"加载中/成功/失败"态，就应该由 mutation 的状态驱动。</p>
    </div>

    <!-- ===== 状态机 ===== -->
    <h2 class="section-title">🔄 mutation 状态机</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="mutation 状态机：idle 经 mutate() 进入 pending，pending 成功转向 success、失败转向 error"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="mut-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
          <marker id="mut-arrow-green" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#16a34a" />
          </marker>
          <marker id="mut-arrow-red" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#dc2626" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(edge, i) in stateEdges"
          :key="'edge-' + i"
          :d="edge.d"
          fill="none"
          :stroke="edge.color"
          stroke-width="1.8"
          stroke-opacity="0.7"
          :marker-end="edge.marker"
        />
        <text
          v-for="(edge, i) in stateEdges"
          :key="'edge-label-' + i"
          :x="edge.lx"
          :y="edge.ly"
          text-anchor="middle"
          dominant-baseline="central"
          :fill="edge.color"
          font-size="11.5"
          font-weight="600"
        >{{ edge.label }}</text>

        <g v-for="node in stateNodes" :key="node.key">
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.w"
            :height="node.h"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <rect :x="node.x" :y="node.y" width="6" :height="node.h" rx="3" :fill="node.accent" />
          <text
            :x="node.x + 22"
            :y="node.y + 24"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 22"
            :y="node.y + 46"
            dominant-baseline="central"
            fill="#475569"
            font-size="12.5"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <CodeRunner :initial-code="mutationStateMachine" />

    <!-- ===== 乐观更新 ===== -->
    <h2 class="section-title">⚡ 乐观更新：先改界面，再对账</h2>
    <div class="section-content">
      <p>普通提交流程：点按钮 → 等待服务器 → 成功刷新列表 —— 用户盯着转圈，体验"卡"。
      <strong>乐观更新</strong>反着来：点按钮 → <strong>立刻改好界面</strong> → 后台提交 → 失败再回滚。</p>
      <p>前提：变更<strong>大概率会成功</strong>，且回滚成本低（点赞、改标题这种）。</p>
    </div>

    <CodeRunner :initial-code="optimisticUpdate" />

    <div class="highlight-box warning">
      <strong>⚠️ 乐观更新的适用范围有限：</strong>涉及金钱、权限、唯一性校验（用户名占用）等
      「服务器可能拒绝」的操作，不要乐观——先等服务端裁决更稳妥。
    </div>

    <!-- ===== 成功联动 ===== -->
    <h2 class="section-title">🔗 mutation 成功后的标准动作</h2>
    <div class="section-content">
      <p>mutation 成功的模板代码通常是三步：<strong>提示成功 → 使相关缓存失效 → 关闭表单</strong>。
      服务器返回的新实体，还可以用 <code>setQueryData</code> 直接塞进缓存，省一次请求：</p>
    </div>

    <pre class="code-block">{{ afterSuccess }}</pre>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">🧭 同步策略对比</h2>

    <table class="data-table">
      <thead>
        <tr><th>策略</th><th>提交中界面</th><th>成功后</th><th>失败后</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>悲观</strong>（默认）</td><td>转圈等待</td><td>刷新列表</td><td>表单保留，提示重试</td></tr>
        <tr><td><strong>乐观</strong></td><td>立即显示新状态</td><td>对账确认</td><td>回滚旧状态 + 提示</td></tr>
        <tr><td><strong>失败回滚</strong></td><td>立即显示新状态</td><td>对账确认</td><td>恢复缓存中的旧数据</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>query 管读、mutation 管写；惯用法是
      「<strong>乐观改、失败滚、成功失效</strong>」。
      提交按钮的 loading 永远不要自己手写 Boolean —— 用 mutation 的 isPending。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// mutation 状态机：横向节点图（保留绿=成功 / 黄=进行中 / 红=失败）
const stateNodes = [
  { key: 'idle', title: 'idle', desc: '待命（按钮正常）', x: 40, y: 117, w: 240, h: 66, bg: '#f1f5f9', border: '#cbd5e1', text: '#475569', accent: '#64748b' },
  { key: 'pending', title: 'pending', desc: '提交中（按钮转圈禁用）', x: 340, y: 117, w: 240, h: 66, bg: '#fffbeb', border: '#fde68a', text: '#92400e', accent: '#d97706' },
  { key: 'success', title: 'success', desc: '成功（提示 + 失效缓存）', x: 650, y: 55, w: 260, h: 66, bg: '#dcfce7', border: '#86efac', text: '#166534', accent: '#16a34a' },
  { key: 'error', title: 'error', desc: '失败（报错 + 可回滚）', x: 650, y: 185, w: 260, h: 66, bg: '#fee2e2', border: '#fca5a5', text: '#b91c1c', accent: '#dc2626' },
]
const stateEdges = [
  { d: 'M 280 150 C 305 150, 315 150, 340 150', color: '#94a3b8', marker: 'url(#mut-arrow)', label: 'mutate()', lx: 310, ly: 138 },
  { d: 'M 580 140 C 612 140, 620 88, 650 88', color: '#16a34a', marker: 'url(#mut-arrow-green)', label: 'resolve', lx: 610, ly: 102 },
  { d: 'M 580 160 C 612 160, 620 218, 650 218', color: '#dc2626', marker: 'url(#mut-arrow-red)', label: 'reject', lx: 610, ly: 200 },
]

const mutationStateMachine = `// mutation 状态机模拟
const mutation = {
  state: 'idle',   // idle | pending | success | error
  setState: function (s) {
    this.state = s
    const btnText = {
      idle: '💾 保存', pending: '⏳ 保存中…', success: '✔ 已保存', error: '❗ 保存失败'
    }[s]
    log('  按钮状态: ' + btnText)
  }
}

log('① 页面加载:')
mutation.setState('idle')
log('')
log('② 用户点击保存 → mutate():')
mutation.setState('pending')
log('   （按钮禁用，防止重复提交）')
log('')
log('③ 请求成功:')
mutation.setState('success')
log('   （提示成功，invalidate 相关列表）')
log('')
log('再来一次，这次失败:')
mutation.setState('pending')
mutation.setState('error')
log('   （显示错误信息，允许重试）')
log('')
log('✅ 用状态机管理按钮态：')
log('   永远只有一个状态为真，界面不会"又转圈又可点"')`

const optimisticUpdate = `// 乐观更新 + 失败回滚（完整模拟）

// 客户端缓存
const cache = {
  todos: [
    { id: 1, text: '写教程', done: false },
    { id: 2, text: '买菜', done: true },
  ],
}

// ===== 普通更新（悲观）=====
function pessimisticUpdate(id, patch) {
  log('① 悲观：点击 → 按钮转圈…')
  log('② 等服务端 300ms…成功')
  // 更新缓存（此时界面才变）
  const item = cache.todos.find(t => t.id === id)
  Object.assign(item, patch)
  log('③ 服务器确认后才改界面')
  log('   体验: 每次都等网络，感觉"卡"')
}

// ===== 乐观更新 =====
async function optimisticUpdate(id, patch) {
  const item = cache.todos.find(t => t.id === id)
  const rollback = { ...item }              // 保存旧值用于回滚

  log('① 乐观：点击 → 立即改界面!')
  Object.assign(item, patch)
  log('   界面立刻显示: ' + JSON.stringify(item))

  try {
    const ok = await mockServer(id, patch)  // 提交服务器
    if (!ok) throw new Error('服务器拒绝')
    log('② 服务器成功 → 对账通过，保持界面')
  } catch (e) {
    // 失败回滚：恢复旧数据
    log('③ ✗ 服务器失败 → 回滚!')
    Object.assign(item, rollback)
    log('   界面恢复: ' + JSON.stringify(item))
    log('   提示错误信息')
  }
  log('')
}

log('情景一：乐观更新，服务器成功')
optimisticUpdate(1, { done: true })

log('情景二：乐观更新，服务器失败（比如无权限）')
optimisticUpdate(2, { done: false })

function mockServer(id, patch) {
  // 模拟：id=2 的操作被拒绝
  const willFail = (id === 2)
  return new Promise(function (resolve) {
    setTimeout(function () { resolve(!willFail) }, 80)
  })
}`

const afterSuccess = `// mutation 成功后的标准三步
useMutation({
  mutationFn: (data) => api.post('/posts', data),
  onSuccess: (newPost) => {
    message.success('发布成功')
    // ① 新实体直接写入缓存（省一次请求）
    setQueryData(['posts', newPost.id], newPost)
    // ② 列表类缓存作废，下次读取拉到最新
    invalidateQueries({ queryKey: ['posts'] })
    // ③ 关闭弹窗 / 重置表单
    form.reset()
  },
  onError: () => message.error('发布失败，请重试')
})`
</script>