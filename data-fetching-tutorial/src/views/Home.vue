<template>
  <div>
    <h1 class="page-title">数据获取：服务端状态管理</h1>
    <p class="page-subtitle">useFetch / TanStack Query / SWR 的心智模型 —— 缓存、新鲜度、竞态、失效这套问题怎么解</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 400"
        role="img"
        aria-label="数据获取知识地图：中心为数据获取 / 服务端状态管理，按缓存与同步、并发与失效、变更与实战三个模块连接 6 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="400" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <rect
          v-for="(group, gi) in mapGroups"
          :key="'band-' + gi"
          x="548"
          :y="bandY(gi)"
          width="392"
          :height="bandH(gi)"
          rx="14"
          :fill="group.bg"
          opacity="0.7"
        />

        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.6"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 15"
            width="370"
            height="30"
            rx="15"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="14"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 23" width="154" height="46" rx="13" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="15"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="11"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#06b6d4" />
        <text
          x="122"
          :y="centerY - 14"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="17"
          font-weight="700"
        >数据获取</text>
        <text
          x="122"
          :y="centerY + 6"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0f7fa"
          font-size="13"
          font-weight="700"
        >服务端状态管理</text>
        <text
          x="122"
          :y="centerY + 27"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#cffafe"
          font-size="11.5"
        >6 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 两类状态 ===== -->
    <div class="highlight-box">
      <strong>核心区分：两类状态，两种处理方式。</strong><br/>
      <strong>服务端状态</strong>（服务器数据：用户信息、商品列表、订单）存储在<strong>别处</strong>，
      我们<strong>没有所有权</strong>——只能请求、缓存、失效。而<strong>客户端状态</strong>
      （表单输入、弹窗开关）属于当前页面，放在组件里即可。<br/>
      前端缓存库（TanStack Query、SWR、Nuxt useFetch、Next fetch）解决的都是<strong>服务端状态</strong>这一半：
      怎么让「获取、缓存、同步、失效」这套动作又快又对。
    </div>

    <!-- ===== 痛点 ===== -->
    <h2 class="section-title">🤔 没有缓存时，数据获取有多痛</h2>
    <div class="section-content">
      <p>每个组件「自己请求数据」会引来一串连锁问题：重复请求、切换 Tab 就重新加载、
      返回列表页白屏闪烁、两个组件各自为政数据不一致……下面这段模拟演示「无缓存」的典型症状：</p>
    </div>

    <CodeRunner :initial-code="noCachePain" />

    <div class="highlight-box warning">
      <strong>⚠️ 这就是为什么「useEffect + fetch」不够：</strong>它不是缓存库。
      每次重新挂载、每次依赖变化都会重新请求；没有全局缓存两个页面会请求同一份数据；
      没有失效机制数据永远过期。缓存库把这些做成「开箱即用的声明式行为」。
    </div>

    <!-- ===== 缓存库解决什么 ===== -->
    <h2 class="section-title">🗺️ 缓存库解决的五件事</h2>

    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>症状</th><th>解决方案</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>重复请求</strong></td><td>两个组件请求同一接口</td><td>请求去重、全局缓存共享</td></tr>
        <tr><td><strong>数据过期</strong></td><td>切回来还是旧数据</td><td>staleTime + 后台重新验证</td></tr>
        <tr><td><strong>竞态条件</strong></td><td>旧请求覆盖新结果</td><td>key + 版本号丢弃过期响应</td></tr>
        <tr><td><strong>缓存失效</strong></td><td>写完后旧数据还在</td><td>invalidateQueries / 标签失效</td></tr>
        <tr><td><strong>变更体验</strong></td><td>改完等待、失败不知怎么办</td><td>mutation 状态机 + 乐观更新</td></tr>
      </tbody>
    </table>

    <!-- ===== 数据流 ===== -->
    <h2 class="section-title">🔧 一次查询的完整数据流</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 340"
        role="img"
        aria-label="一次查询的完整数据流：组件调用、查缓存、发请求、写缓存、组件拿到数据"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="340" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="flowY(0)"
          x2="52"
          :y2="flowY(flowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in flowSteps" :key="step.num">
          <rect
            x="88"
            :y="flowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" fill="#06b6d4" />
          <circle cx="52" :cy="flowY(i)" r="18" fill="#06b6d4" />
          <text
            x="52"
            :y="flowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="flowY(i) - 9"
            dominant-baseline="central"
            fill="#0e7490"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="flowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>数据缓存库把「请求」从<strong>组件内的一次性动作</strong>
      升级为<strong>应用级的缓存 + 订阅系统</strong>。核心就一句话：
      每个 key 一份数据，谁要谁订阅，写完了让相关 key 失效重取。
      接下来 5 章逐一拆开看。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `数据获取：服务端状态管理
├─ ① 缓存与新鲜度
│  ├─ 服务端状态 vs 客户端状态
│  ├─ key —— 缓存的"身份证"（['users', 1]）
│  ├─ fresh（新鲜）/ stale（过期）—— staleTime
│  ├─ 缓存命中：不再发请求，秒回
│  ├─ inactive → 垃圾回收（gcTime）
│  └─ 两大原则：缓存共享、数据不重复获取
├─ ② 后台重新验证
│  ├─ stale 数据先用？可以 —— 后台再取
│  ├─ refetchOnMount / refetchOnWindowFocus
│  ├─ refetchInterval 轮询（实时数据）
│  ├─ 永远"先显示旧数据"→ 用户体验
│  └─ isFetching vs isLoading 的区别
├─ ③ 竞态与请求去重
│  ├─ 竞态：旧请求晚到，覆盖新结果
│  ├─ 关键词筛选请求乱序 → 显示错误数据
│  ├─ 解法1：版本号/请求序号只信最新的
│  ├─ 解法2：AbortController 取消旧请求
│  ├─ 请求去重：同 key 并发只发一次
│  └─ 共享请求 Promise（一次请求多处守卫）
├─ ④ 失效机制
│  ├─ invalidateQueries(['users']) —— 标记作废
│  ├─ 失效 → 触发重新获取
│  ├─ 关系失效：写了一条数据，列表/详情都作废
│  ├─ removeQueries 直接清缓存
│  └─ optimistic rollback 失败回滚
├─ ⑤ 变更与乐观更新
│  ├─ mutation vs query：写 vs 读
│  ├─ 状态机：idle → pending → success/error
│  ├─ 乐观更新：先改界面，再对账
│  ├─ 失败回滚：恢复旧数据
│  ├─ 成功后 invalidate 相关查询
│  └─ isPending / isError 驱动按钮态
└─ ⑥ 实战：搜索框
   ├─ 防抖：用户停下来再请求
   ├─ 竞态守卫：只认最后一次输入的结果
   ├─ 缓存：同一个关键词不重复请求
   ├─ staleTime：5 秒内复用结果
   └─ 完整实现一个 useSearch`

// 知识地图 SVG 思维导图：中心 → 3 个模块 → 6 个章节
const mapGroups = [
  { name: '缓存与同步', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '并发与失效', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '变更与实战', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: '缓存与新鲜度', group: 0 },
  { num: '②', label: '后台重新验证', group: 0 },
  { num: '③', label: '竞态与去重', group: 1 },
  { num: '④', label: '失效机制', group: 1 },
  { num: '⑤', label: '变更与乐观更新', group: 2 },
  { num: '⑥', label: '实战：搜索框', group: 2 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 5 },
]

const leafY = (i: number) => 40 + i * 60
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 20
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 一次查询的数据流：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '组件调用', desc: "useQuery(['users'], fetchUsers)" },
  { num: '2', title: '查缓存', desc: '有数据且新鲜？直接用' },
  { num: '3', title: '发请求', desc: 'fetch / axios（缓存 miss 或过期）' },
  { num: '4', title: '写缓存', desc: '按 key 存储 + 通知订阅组件' },
  { num: '5', title: '组件拿到数据', desc: 'isLoading / isFetching 状态切换' },
]
const flowY = (i: number) => 55 + i * 72

const noCachePain = `// ============================================
// 没有缓存时，服务端状态管理的典型症状
// ============================================

// 模拟一个请求带 200ms 延迟
function fetchUsers() {
  return new Promise(function (resolve) {
    setTimeout(function () { resolve(['张三', '李四', '王五']) }, 200)
  })
}

let requestCount = 0

// 组件 A：用户列表
function ComponentA() {
  requestCount++
  log('  [组件A] 挂载 → 发请求（总第 ' + requestCount + ' 次）')
  return fetchUsers()
}

// 组件 B：同样的用户列表（理应复用同一份数据）
function ComponentB() {
  requestCount++
  log('  [组件B] 挂载 → 又发请求（总第 ' + requestCount + ' 次）')
  return fetchUsers()
}

// 模拟"列表页 → 详情页 → 返回列表页"的导航
async function simulate() {
  log('场景一：两个组件显示同一份数据')
  log('  → 没有全局缓存，各自请求:')
  await Promise.all([ComponentA(), ComponentB()])
  log('  → 同一接口被请求了 2 次，浪费')

  log('')
  log('场景二：去详情页再返回列表页')
  log('  → 组件卸载了，数据丢了:')
  log('  → 返回时重新挂载，又要请求（请求次数: ' + requestCount + ' → ' + (requestCount + 1) + '）')
  requestCount++
  log('  → 每次都白屏等 200ms，哪怕数据没变过')

  log('')
  log('📊 无缓存 = 重复请求 + 白屏闪烁 + 数据不一致')
  log('   缓存库的出现就是为了解决这些')
}

simulate()`
</script>