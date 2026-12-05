<template>
  <div>
    <h1 class="page-title">⑩ 项目实战：FinQuery 与 AgentOps</h1>
    <p class="page-subtitle">两个可运行项目，一个打垂直业务深度，一个打平台工程深度 —— 架构、关键设计与项目问答</p>

    <h2 class="section-title">🎯 两个项目的定位</h2>
    <table class="data-table">
      <thead>
        <tr><th>项目</th><th>定位</th><th>核心能力</th><th>面试叙事</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>FinQuery</strong></td>
          <td>金融智能问数与投研简报 Agent</td>
          <td>Text-to-SQL、三级 Schema、RAG、多 Agent、SQL 护栏、行级权限、HITL、评测</td>
          <td>业务取数门槛高 → 多 Agent 把问数做成可信链路</td>
        </tr>
        <tr>
          <td><strong>AgentOps</strong></td>
          <td>企业 MCP 工具网关与 Agent 观测平台</td>
          <td>工具注册、MCP、风险分级、审批恢复、多租户/RBAC、Trace、Eval</td>
          <td>系统多、权限散 → 统一工具治理与可观测底座</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 组合策略：</strong>一个证明你能把 Agent 落到具体业务并保证 SQL 可信；
      另一个证明你能搭平台、管权限、做审批和观测。合起来覆盖 2026 JD 的大部分关键词。
    </div>

    <h2 class="section-title">🧩 共用 Agent Runtime</h2>
    <pre class="code-block">{{ runtimeTree }}</pre>

    <h2 class="section-title">🏦 FinQuery：多 Agent 问数链路</h2>
    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + finTrackH"
        role="img"
        aria-label="FinQuery 八节点问数链路：Intent、Schema、Planning、SQL、Validation、Execution、Analysis、Report"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="finTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(finSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in finSteps" :key="stage.title">
          <rect
            x="88"
            :y="stepY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="stepY(i) - 31" width="6" height="62" rx="3" :fill="stepTones[stage.tone].dot" />
          <circle cx="52" :cy="stepY(i)" r="18" :fill="stepTones[stage.tone].dot" />
          <text
            x="52"
            :y="stepY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ i + 1 }}</text>
          <text
            x="112"
            :y="stepY(i) - 9"
            dominant-baseline="central"
            :fill="stepTones[stage.tone].title"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="stepY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="13.5"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>设计</th><th>怎么做</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td>三级 Schema 接地</td><td>表/视图说明 + 字段口径 + few-shot，Hybrid RAG 召回</td><td>模型不知道你的表结构，直接生成必错</td></tr>
        <tr><td>SQL 可信链路</td><td>SQLGlot AST 校验 + 白名单 + 危险函数 + LIMIT + 只读连接</td><td>Prompt 不是安全边界</td></tr>
        <tr><td>行级权限</td><td>受控视图替换为 branch_code IN (...) 子查询</td><td>权限在工具层强制，不靠模型自觉</td></tr>
        <tr><td>纠错循环</td><td>校验/执行错误回灌 SQL 节点，带错误信息重试</td><td>一次生成失败很常见，要能自恢复</td></tr>
        <tr><td>评测</td><td>golden set 检查表命中、结果非空、SQL 归一化</td><td>Text-to-SQL 要比结果集，不比字符串</td></tr>
      </tbody>
    </table>

    <h3>FinQuery 项目问答</h3>
    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>回答要点</th></tr>
      </thead>
      <tbody>
        <tr><td>为什么多 Agent？</td><td>步骤确定，固定图便于重试边界/节点评估/权限收口；用条件边保留有限循环。</td></tr>
        <tr><td>Schema 召回不准怎么办？</td><td>看切分/同义词/混合检索/rerank；把业务口径和示例一起检索，不只检索表名。</td></tr>
        <tr><td>怎么防止 SQL 注入？</td><td>AST 只读校验、白名单、危险函数、自动 LIMIT、只读连接；Prompt 规则不作为边界。</td></tr>
        <tr><td>行级权限怎么实现？</td><td>工具层把受控表替换成按 branch_code 过滤的子查询；生产可用数据库 RLS 或查询网关。</td></tr>
        <tr><td>执行准确率怎么算？</td><td>比较结果集（排序、数值容差），不是比较 SQL 字符串；再加表命中与行数检查。</td></tr>
        <tr><td>为什么用 MySQL？</td><td>单实例三 schema、原生表/字段注释、物理外键和 DBeaver ER 友好；生产可拆读写分离或换数仓，接口不变。</td></tr>
        <tr><td>怎么降成本？</td><td>业务字典按需检索、历史滑窗、工具结果截断、模型分级、缓存稳定前缀。</td></tr>
        <tr><td>最大的风险？</td><td>模型生成看似合理但口径错误的 SQL；用口径检索、校验、评测和人工复核兜底。</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧰 AgentOps：工具网关与审批</h2>
    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + opsTrackH"
        role="img"
        aria-label="AgentOps 工具治理链路：注册工具、Tool Registry、Agent / MCP、Run Loop"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="opsTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(opsSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in opsSteps" :key="stage.title">
          <rect
            x="88"
            :y="stepY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="stepY(i) - 31" width="6" height="62" rx="3" :fill="stepTones[stage.tone].dot" />
          <circle cx="52" :cy="stepY(i)" r="18" :fill="stepTones[stage.tone].dot" />
          <text
            x="52"
            :y="stepY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ i + 1 }}</text>
          <text
            x="112"
            :y="stepY(i) - 9"
            dominant-baseline="central"
            :fill="stepTones[stage.tone].title"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="stepY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="13.5"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 180"
        role="img"
        aria-label="审批状态机：写操作进入 waiting_approval，审批通过或拒绝后 resume，最后进入 Trace / Eval 可观测"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="ops-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="180" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(_node, i) in opsStates.slice(0, -1)"
          :key="'ops-arrow-' + i"
          :d="opsArrow(i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#ops-arrow)"
        />

        <g v-for="(node, i) in opsStates" :key="'ops-node-' + i">
          <rect
            :x="node.x"
            y="54"
            width="200"
            height="68"
            rx="14"
            :fill="stateTones[node.tone].bg"
            :stroke="stateTones[node.tone].border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 18"
            y="80"
            dominant-baseline="central"
            :fill="stateTones[node.tone].text"
            font-size="15"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 18"
            y="102"
            dominant-baseline="central"
            :fill="stateTones[node.tone].sub"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>设计</th><th>怎么做</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td>统一工具契约</td><td>ToolRegistry 同时供 Function Calling 与 MCP Server</td><td>避免两套 schema 漂移</td></tr>
        <tr><td>风险分级</td><td>read/write/destructive；写工具默认需要审批</td><td>不可逆操作必须有人确认</td></tr>
        <tr><td>断点恢复</td><td>pending 保存消息链、tool_call、迭代数、tokens</td><td>审批后继续原任务，不重跑</td></tr>
        <tr><td>多租户/RBAC</td><td>tenant_id 全链路 + JWT + 角色</td><td>企业平台的基本盘</td></tr>
        <tr><td>Trace/Eval</td><td>LLM/工具/节点 span + golden set</td><td>定位失败、做质量门禁</td></tr>
      </tbody>
    </table>

    <h3>AgentOps 项目问答</h3>
    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>回答要点</th></tr>
      </thead>
      <tbody>
        <tr><td>MCP 和 Function Calling 区别？</td><td>前者是系统侧连接协议，后者是模型侧表达；MCP 解决 N×M 集成。</td></tr>
        <tr><td>MCP 能保证安全吗？</td><td>不能；审批、最小权限、租户隔离、审计要在 Server 与后端之间做。</td></tr>
        <tr><td>审批恢复怎么做？</td><td>保存 pending 状态；通过后执行工具、追加 tool message、从原迭代继续。</td></tr>
        <tr><td>工具多了怎么选？</td><td>工具检索/分组/子 Agent 隔离；描述写清边界和反例。</td></tr>
        <tr><td>怎么防工具注入？</td><td>工具输出包裹为不可信数据；服务端权限不依赖模型；审计异常调用。</td></tr>
        <tr><td>多租户怎么隔离？</td><td>tenant_id 全链路、JWT、RBAC、配额、密钥隔离；MCP 网关统一鉴权。</td></tr>
        <tr><td>怎么做评测？</td><td>golden set 检查工具选择与参数；CI 门禁；线上采样与人工复核。</td></tr>
        <tr><td>10 倍规模改什么？</td><td>EventBus 换 MQ、审批接工单、Trace 接 Langfuse/OTel、工具网关独立部署。</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧪 跑一个：SQL 护栏判定</h2>
    <div class="section-content">
      <p>把下面这段当成面试白板题：给几条 SQL，判断是否只读、表是否在白名单、是否自动加 LIMIT 和行级过滤。</p>
    </div>
    <CodeRunner :initial-code="guardDemo" />

    <h2 class="section-title">🧪 跑一个：审批状态机</h2>
    <div class="section-content">
      <p>写操作不是「直接执行」，而是进入 waiting_approval；人工决定后从原状态继续。</p>
    </div>
    <CodeRunner :initial-code="approvalDemo" />

    <h2 class="section-title">📊 指标与简历写法</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">FinQuery 可写指标</div>
        <p>golden set 12/12；执行准确率 100%（mock）；受控 SQL 100% 注入 branch_code；
        8 节点链路；单次运行 Trace 可回放。</p>
      </div>
      <div class="card">
        <div class="card-title">AgentOps 可写指标</div>
        <p>6 个工具；工具选择 6/6；写操作 100% 进入审批；审批后断点恢复；
        LLM/工具/节点全链路 span。</p>
      </div>
    </div>
    <div class="highlight-box warning">
      <strong>⚠️ 诚实说明：</strong>以上是演示环境指标。面试时补充「真实生产还要看线上采样、
      人工复核、P95 延迟、每任务成本和失败回灌」，比硬吹数字可信。
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章记忆点：</strong>FinQuery 讲「SQL 可信 + 评测」；AgentOps 讲「工具治理 + 审批恢复」。
      每个设计都准备一句「代价是什么」。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// FinQuery 八节点问数链路：纵向步骤轨道
const finSteps = [
  { title: 'Intent', desc: '查询 / 归因 / 简报', tone: 'done' },
  { title: 'Schema', desc: 'RAG 检索三级表结构', tone: 'wait' },
  { title: 'Planning', desc: '拆解执行步骤', tone: 'wait' },
  { title: 'SQL', desc: '生成查询语句', tone: 'wait' },
  { title: 'Validation', desc: '只读 / 白名单 / 权限', tone: 'done' },
  { title: 'Execution', desc: 'MySQL 查询', tone: 'wait' },
  { title: 'Analysis', desc: '归因分析', tone: 'wait' },
  { title: 'Report', desc: '简报 + 图表', tone: 'done' },
]

// AgentOps 工具治理链路：纵向步骤轨道
const opsSteps = [
  { title: '注册工具', desc: 'REST / OpenAPI', tone: 'done' },
  { title: 'Tool Registry', desc: 'Schema / 风险 / 审批', tone: 'wait' },
  { title: 'Agent / MCP', desc: '同一份契约', tone: 'wait' },
  { title: 'Run Loop', desc: 'LLM + 工具', tone: 'wait' },
]

const stepY = (i: number) => 56 + i * 74
const finTrackH = 56 + (finSteps.length - 1) * 74 + 31 + 38
const opsTrackH = 56 + (opsSteps.length - 1) * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  done: { dot: '#16a34a', title: '#166534' },
  wait: { dot: '#7c3aed', title: '#5b21b6' },
}

// 审批状态机：横向节点图
const opsStates = [
  { title: '写操作', desc: 'requires_approval', tone: 'done', x: 20 },
  { title: 'waiting_approval', desc: '保存 pending 状态', tone: 'danger', x: 260 },
  { title: '通过 / 拒绝', desc: '审批后 resume', tone: 'done', x: 500 },
  { title: 'Trace / Eval', desc: '全链路可观测', tone: 'pending', x: 740 },
]

const stateTones: Record<string, { bg: string; border: string; text: string; sub: string }> = {
  done: { bg: '#ecfdf5', border: '#a7f3d0', text: '#166534', sub: '#475569' },
  danger: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b', sub: '#7f1d1d' },
  pending: { bg: '#f3f4f6', border: '#d1d5db', text: '#6b7280', sub: '#6b7280' },
}

const opsArrow = (i: number) =>
  'M ' + (opsStates[i].x + 200) + ' 88 L ' + (opsStates[i + 1].x - 8) + ' 88'

const runtimeTree = `agent_runtime（共用）
├─ llm.py          DeepSeek OpenAI 兼容 + Mock 回退
├─ tools.py        ToolRegistry：Schema / 风险 / 审批
├─ guardrails.py   SQL 只读校验 / 行级过滤 / PII / 注入
├─ tracing.py      span 记录器（DB / Langfuse / OTel）
├─ embeddings.py   Hash Embedding + BM25 混合检索
├─ memory.py       滑窗 + 摘要 + token 预算
├─ events.py       SSE 事件总线
└─ eval.py         golden set / SQL 归一化 / 结果集比较`

const guardDemo = `// SQL 只读护栏：解析 → 白名单 → LIMIT → 行级过滤
const allowedTables = ['v_loan_risk', 'v_deposit_summary', 'v_branch_performance']
const scopedTables = ['v_loan_risk', 'v_deposit_summary', 'v_branch_performance']
const branchScope = ['SH001', 'SH002']

function check(sql) {
  const lower = sql.toLowerCase().trim()
  const errors = []
  if (!lower.startsWith('select')) errors.push('只允许 SELECT')
  for (const word of ['insert', 'update', 'delete', 'drop', 'attach', 'copy', 'pragma']) {
    if (lower.includes(word)) errors.push('禁止关键字: ' + word)
  }
  const table = (lower.match(/from\\s+([a-z_][a-z0-9_]*)/) || [])[1]
  if (!table || !allowedTables.includes(table)) errors.push('表不在白名单: ' + table)
  let prepared = sql
  if (table && scopedTables.includes(table) && !lower.includes('branch_code')) {
    prepared = prepared + ' /* 自动注入 branch_code IN (...) */'
  }
  if (!lower.includes('limit')) prepared = prepared + ' LIMIT 200'
  return { ok: errors.length === 0, errors: errors, sql: prepared }
}

const samples = [
  'SELECT branch_name, SUM(balance) FROM v_loan_risk GROUP BY branch_name',
  'DELETE FROM v_loan_risk',
  'SELECT * FROM secret_table',
  'SELECT * FROM v_loan_risk LIMIT 9999'
]
for (const sql of samples) {
  const result = check(sql)
  log((result.ok ? 'PASS ' : 'REJECT ') + sql)
  if (result.errors.length) log('  ' + result.errors.join('；'))
  else log('  ' + result.sql)
}`

const approvalDemo = `// 审批状态机：写操作暂停 → 人工决定 → 从原状态继续
const events = []
let state = 'running'
let pending = null

function emit(event) {
  events.push(event)
  log('event: ' + event)
}

function step(input) {
  if (state === 'running' && input.type === 'write_tool') {
    pending = { tool: input.tool, args: input.args }
    state = 'waiting_approval'
    emit('tool_pending -> waiting_approval')
    return
  }
  if (state === 'waiting_approval' && input.type === 'approve') {
    state = 'running'
    emit('approved -> execute ' + pending.tool)
    pending = null
    state = 'finished'
    emit('finished')
    return
  }
  if (state === 'waiting_approval' && input.type === 'reject') {
    state = 'running'
    emit('rejected -> model gives alternative')
    pending = null
    state = 'finished'
    emit('finished')
    return
  }
  emit('ignored: ' + input.type + ' in ' + state)
}

step({ type: 'write_tool', tool: 'ticket.create', args: { title: 'ATM 故障' } })
step({ type: 'approve' })
log('最终状态: ' + state)
log('关键点：pending 保存消息链、tool_call、迭代数、tokens；恢复时不能重跑整个任务')`
</script>
