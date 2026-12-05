<template>
  <div>
    <h1 class="page-title">AI Agent 开发</h1>
    <p class="page-subtitle">从「调 API 写死流程」到「让模型自己规划」 —— Function Calling · LangGraph · MCP · 评测 · 面试</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 480"
        role="img"
        aria-label="AI Agent 开发知识地图：中心为 AI Agent，按基础与工具、框架编排、接外部世界、生产与面试四个模块连接 10 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="480" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13.5"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#7c3aed" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="17"
          font-weight="700"
        >AI Agent 开发</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ede9fe"
          font-size="11.5"
        >10 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== Agent 是什么 ===== -->
    <h2 class="section-title">🤖 Agent 到底是什么</h2>
    <div class="section-content">
      <p>剥掉所有框架和名词，Agent（智能体）就是一个公式：</p>
    </div>

    <div class="highlight-box">
      <strong>Agent = LLM（大脑）+ Tools（手脚）+ Memory（记忆）+ Planning（规划）+ Loop（循环）</strong><br/><br/>
      大模型负责「想」，工具负责「做」，记忆负责「记住之前发生过什么」，
      规划负责「把大目标拆成小步骤」，而循环负责「做完一步看结果，再决定下一步」——
      这五样凑齐，才叫 Agent。
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">🧠 LLM（大脑）</div>
        <p>负责理解意图、做决策、生成语言。它本身只会「预测下一个 token」，
        既不能上网也不能读你的数据库。</p>
      </div>
      <div class="card">
        <div class="card-title">🔧 Tools（手脚）</div>
        <p>查订单、发邮件、跑 SQL、调内部 API。模型通过 <strong>Function Calling</strong>
        告诉程序「我想调哪个工具、参数是什么」，真正执行的是你的代码。</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">💾 Memory（记忆）</div>
        <p>短期 = 对话历史窗口 / 摘要压缩；长期 = 写进向量库，用时按语义召回（这就是 RAG）。</p>
      </div>
      <div class="card">
        <div class="card-title">🔁 Loop（循环）</div>
        <p>思考 → 行动 → 看结果 → 再思考，直到模型说「我完成了」或达到最大轮次。
        <strong>循环是 Agent 和一次性问答最大的区别。</strong></p>
      </div>
    </div>

    <!-- ===== 聊天机器人 vs Agent ===== -->
    <h2 class="section-title">⚖️ 聊天机器人 vs Agent：本质区别</h2>
    <div class="section-content">
      <p>很多人以为「接了 ChatGPT 的应用就叫 Agent」，其实差得远。真正的分水岭只有一句话：
      <strong>流程是谁决定的。</strong></p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>普通聊天机器人</th><th>Agent</th></tr>
      </thead>
      <tbody>
        <tr><td>流程由谁定</td><td>开发者写死 if-else</td><td>模型在循环里自己决定</td></tr>
        <tr><td>能调工具吗</td><td>不能，或只在固定节点调</td><td>自主决定调哪个、调几次</td></tr>
        <tr><td>轮次</td><td>一问一答，固定 1 轮</td><td>多轮，直到任务完成</td></tr>
        <tr><td>出错怎么办</td><td>直接抛给用户</td><td>看到错误信息后自己换个参数重试</td></tr>
        <tr><td>适合场景</td><td>FAQ、文案生成、翻译</td><td>查订单+判断+发券、多步数据分析、代码修复</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 划重点：</strong>「Agent 能自主决定调用什么工具、循环多少轮」——
      这个「自主」既是威力所在，也是成本失控、死循环、乱调危险工具的根源。
      所以生产环境一定会有<strong>最大轮次、工具白名单、人工审批</strong>这几道闸。
    </div>

    <!-- ===== 可运行 sim ===== -->
    <h2 class="section-title">🧪 先跑一个：固定流程 vs Agent 循环</h2>
    <div class="section-content">
      <p>同一个用户请求，下面用两种写法对比。做法 B 里的「假模型」用一个关键词规则函数模拟，
      但<strong>循环结构、Thought / Action / Observation 的形式和真实 Agent 完全一致</strong>。</p>
    </div>

    <CodeRunner :initial-code="loopDemo" />

    <!-- ===== 技术栈全景 ===== -->
    <h2 class="section-title">🏗️ 技术栈全景：四层</h2>
    <div class="section-content">
      <p>从上到下看，Agent 的技术栈分四层。每一层解决不同的问题，也对应本教程的不同章节。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>层</th><th>代表</th><th>解决什么问题</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>模型层</strong></td><td>Claude / GPT / 开源模型</td><td>理解与推理，整套系统的「大脑」</td></tr>
        <tr><td><strong>协议层</strong></td><td>Function Calling · MCP</td><td>模型怎么把「我要调工具」说清楚；工具怎么被标准化地接入</td></tr>
        <tr><td><strong>框架层</strong></td><td>LangChain · LangGraph · CrewAI · AutoGen</td><td>把提示词、工具、状态、循环编排起来，少写胶水代码</td></tr>
        <tr><td><strong>应用层</strong></td><td>RAG 问答 · 智能客服 · 代码助手 · 数据分析</td><td>真正给业务创造价值的那一层</td></tr>
      </tbody>
    </table>

    <!-- ===== 为什么学 ===== -->
    <h2 class="section-title">🎯 为什么要学 Agent 开发</h2>
    <div class="section-content">
      <p>过去做「AI 功能」，写的是：<code>先调意图识别 → 再 if 分支 → 再调对应接口 → 拼模板回复</code>。
      用户换一种问法，分支就漏了，得回去加代码。</p>
      <p>现在做 Agent，写的是：<code>把工具和说明书交给模型 → 让它自己规划 → 我们只负责执行工具和兜底</code>。
      <strong>新增一种能力 = 新增一个工具函数，而不是新增一条 if 分支。</strong>
      这是前端/后端工程师在 AI 时代最值得掌握的一次思维迁移。</p>
      <p>而且对前端来说还有个现实好处：Tool Calling、流式输出、状态管理、审批弹窗——
      这些体验层的活儿，最后都落在你手上。</p>
    </div>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🧭 学习路径建议</h2>
    <div class="section-content">
      <p>① 先把「LLM 是什么、ReAct 循环长什么样」搞明白（不写框架，先手写循环）；<br/>
      ② 再吃透 Function Calling 的协议细节——这是所有框架的地基；<br/>
      ③ 然后用 LangChain 感受抽象带来的效率；<br/>
      ④ 发现黑盒不够用之后，转向 LangGraph 学状态机式编排；<br/>
      ⑤ 任务再大就拆多个 Agent 协作；<br/>
      ⑥ 最后用 MCP + RAG 把外部世界和私有知识接进来。</p>
      <p><strong>千万别跳步</strong>：不理解 ReAct 和 Function Calling 就直接上 LangGraph，
      调试时会完全不知道问题出在模型、提示词还是图结构上。</p>
    </div>

    <h2 class="section-title">🎯 面试强化路线（新增 4 页）</h2>
    <div class="section-content">
      <p>如果你的主要目标是近期面试，按这个顺序复习：</p>
      <p><strong>⑦ Context Engineering</strong> —— 上下文、缓存、记忆、RAG 进阶；<br/>
      <strong>⑧ 评测与可观测</strong> —— golden set、Judge 校准、CI 门禁；<br/>
      <strong>⑨ 面试高频题</strong> —— 20 道速查 + 两个必背框架；<br/>
      <strong>⑩ 项目实战拆解</strong> —— FinQuery 与 AgentOps 的架构、Q&amp;A、可运行模拟。</p>
      <p>左侧导航可直接进入对应页面；⑩ 中的两个模拟可以直接点「运行」。</p>
    </div>

    <div class="highlight-box warning">
      <strong>🙅 什么时候不需要 Agent？</strong><br/>
      · 任务固定、步骤少于 3 步 → 一条精心写的 prompt 就够了；<br/>
      · 流程稳定、输入可控 → 传统固定流程更快更便宜更可靠；<br/>
      · 需要 100% 确定结果（如金额计算、合规校验）→ 用代码，别交给模型；<br/>
      · 只是要「把文本变个样子」→ 一次模型调用即可，加循环纯属浪费。<br/>
      <strong>Agent 的成本是普通调用的几倍到几十倍，能不用就不用。</strong>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>Agent = 大脑 + 手脚 + 记忆 + 规划 + 循环；
      「流程谁决定」是聊天机器人和 Agent 的分水岭；
      <strong>先会手写循环（①），再谈框架（③④⑤），最后接外部世界（⑥）</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `AI Agent 开发
├─ ① 从 LLM 到 Agent（心智模型）
│  ├─ LLM 本质：预测下一个 token —— 没记忆 / 不会算数 / 知识有截止日期
│  ├─ 三种形态：Completion 补全 / Chat 对话 / Tool Use 工具调用
│  ├─ 消息角色：system / user / assistant / tool
│  ├─ Prompt 工程：明确指令 / Few-shot / 思维链 CoT
│  ├─ ReAct 范式：Thought → Action → Observation → …… → Final Answer
│  ├─ 四大组件：Planning 规划 / Memory 记忆 / Tools 工具 / Execution 执行
│  └─ 应用场景：智能客服、数据分析助手、运维自动化、代码修复机器人
├─ ② 工具调用（Function Calling）
│  ├─ 为什么需要：不会算数、不知实时信息、碰不到外部系统
│  ├─ 完整链路：工具 schema → tool_use → 本地执行 → tool_result → 最终回答
│  ├─ JSON Schema：name / description / parameters(properties + required)
│  ├─ 两家格式：Anthropic 的 tool_use/tool_result vs OpenAI 的 tool_calls/role:tool
│  ├─ 多轮循环、并行调用、参数错了自己改
│  ├─ 结构化输出 vs Function Calling —— 一个只会说，一个能动手
│  └─ 工具设计原则：描述具体、参数少、幂等、错误可读、别超过 20 个
├─ ③ LangChain（统一抽象层）
│  ├─ 解决什么：每家模型/向量库的 API 都不一样
│  ├─ 核心抽象：ChatModel / PromptTemplate / OutputParser / Tool / Retriever / Memory
│  ├─ LCEL：prompt | model | parser；Runnable 接口 invoke/batch/stream/ainvoke
│  ├─ Agent：create_tool_calling_agent + AgentExecutor（黑盒 ReAct 循环）
│  ├─ 生态：langchain-core / community / 各家集成 / LangSmith 可观测
│  ├─ 什么时候不该用：简单场景直接调 SDK 更透明
│  └─ 应用场景：RAG 问答机器人、SQL 数据分析 Agent、文档摘要流水线
├─ ④ LangGraph（编排运行时）
│  ├─ 为什么：AgentExecutor 是黑盒 while 循环，遇到分支/循环/审批就失控
│  ├─ 四要素：State(共享状态) / Node(节点) / Edge(边) / StateGraph(图)
│  ├─ reducer：Annotated[list, add_messages] —— 追加而非覆盖（最容易踩的坑）
│  ├─ checkpointer：内存/SQLite/Postgres —— 断点续跑、时间旅行、interrupt
│  ├─ Human-in-the-loop：interrupt 中断 → 人工审批 → resume 续跑
│  ├─ streaming：按 token / 按 step 流式输出
│  └─ 应用场景：客服工单分诊、多步研究助手、长流程审批、高风险操作确认
├─ ⑤ 多 Agent 协作
│  ├─ 为什么：上下文隔离 / 角色专精 / 可并行 / 可复用
│  ├─ 代价：token 翻倍、延迟变长、互相扯皮死循环 —— 必须设最大轮次
│  ├─ 拓扑：Supervisor 主管 / Sequential 流水线 / Hierarchical 层级 / Network 任意通信
│  ├─ CrewAI：Agent(role, goal, backstory) + Task + Crew —— 最直观
│  ├─ AutoGen：AssistantAgent + UserProxyAgent + GroupChat —— 让一群 Agent 开会
│  ├─ LangGraph 多 Agent：supervisor 节点 + 条件边派活，worker 干完回到主管
│  └─ 应用场景：软件开发团队、投研报告生成、客服多技能组、内容生产流水线
├─ ⑥ MCP 与 RAG 实战（接上真实世界）
│  ├─ MCP：模型 ↔ 外部能力的 USB-C；Host / Client / Server 三个角色
│  ├─ MCP 三种能力：Tools 工具 / Resources 资源 / Prompts 模板；传输 stdio 或 HTTP
│  ├─ MCP vs Function Calling：后者是底层机制，前者是标准化、可复用的工具层
│  ├─ RAG 链路：加载 → 切分 → Embedding → 向量库 → Top-K → Rerank → 拼 prompt → 生成
│  ├─ 进阶：混合检索(BM25+向量) / Rerank 重排 / 查询改写 / GraphRAG
│  ├─ Agent 记忆：短期(窗口 + 摘要压缩) + 长期(写入向量库，靠 RAG 召回)
│  └─ 实战架构：MCP 工具 + RAG 知识库 + 对话记忆 + Claude 作为大脑
├─ ⑦ Context Engineering（2026 必考）
│  ├─ 四个操作：裁剪 Trim / 摘要 Summarize / 检索 Retrieve / 缓存 Cache
│  ├─ Prompt Cache：前缀匹配；渲染顺序 tools → system → messages
│  ├─ 稳定前缀放前面；时间/随机值放后面；工具集会话内不要改
│  ├─ 记忆分层：短期滑窗 / 长期向量库 / 工作记忆(State/checkpoint)
│  ├─ 工具输出治理：截断 / 摘要 / 外置文件 / 不可信标记
│  └─ RAG 进阶：混合检索 / Query Rewrite / Rerank / 引用 / GraphRAG
├─ ⑧ 评测与可观测（生产分水岭）
│  ├─ 三层评估：组件级 / 轨迹级 / 端到端
│  ├─ 指标：成功率 / 执行准确率 / 工具选择 / Faithfulness / P95 / 成本
│  ├─ Text-to-SQL 比结果集，不比 SQL 字符串
│  ├─ LLM-as-judge：跨模型 / 人工校准 / rubric / 长度偏好
│  ├─ CI 门禁：golden set 回归；写操作安全集零失败
│  └─ 线上：Trace / 采样 / 告警 / 失败回灌 golden set
├─ ⑨ 面试高频题（2026）
│  ├─ 趋势：从概念到生产；上下文工程升温；MCP/A2A 进入 JD
│  ├─ 20 道速查：Agent 边界 / 多 Agent 成本 / 工具 / 缓存 / RAG / 评测 / 安全
│  ├─ 必背框架：Agent 卡死四层恢复
│  ├─ 必背框架：生产 Agent 45 分钟设计
│  ├─ 项目深挖：为什么多 Agent / 记忆 / 最大挑战 / 指标 / 重做
│  └─ 反问：成功率、P95、成本、评测、审批、MCP 网关
└─ ⑩ 项目实战拆解（可写进简历）
   ├─ FinQuery：多 Agent 问数；三级 Schema + Hybrid RAG
   ├─ FinQuery：SQL 只读护栏 + 行级权限 + 纠错循环 + 评测
   ├─ AgentOps：工具注册中心 + MCP + 风险分级 + 审批恢复
   ├─ AgentOps：多租户/RBAC + Trace + Eval + Dashboard
   ├─ 两个可运行项目：FastAPI + LangGraph + Vue 3 + MySQL 8
   └─ 简历指标：12/12、6/6、14 tests、SSE、审批断点恢复`

// 知识地图 SVG：中心 → 4 个模块 → 10 个章节
const mapGroups = [
  { name: '基础与工具', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '框架编排', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '接外部世界', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '生产与面试', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '从 LLM 到 Agent', group: 0 },
  { num: '②', label: '工具调用', group: 0 },
  { num: '③', label: 'LangChain', group: 1 },
  { num: '④', label: 'LangGraph 编排', group: 1 },
  { num: '⑤', label: '多 Agent 协作', group: 1 },
  { num: '⑥', label: 'MCP 与 RAG', group: 2 },
  { num: '⑦', label: 'Context Engineering', group: 3 },
  { num: '⑧', label: '评测与可观测', group: 3 },
  { num: '⑨', label: '面试高频题', group: 3 },
  { num: '⑩', label: '项目实战拆解', group: 3 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 4 },
  { from: 5, to: 5 },
  { from: 6, to: 9 },
]

const leafY = (i: number) => 34 + i * 44
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 36
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

const loopDemo = `// 同一个用户请求，两种做法对比
const request = '帮我看下订单 A1001 到哪了，如果超时了就发一张补偿券'
log('用户请求：' + request)
log('')

// ================= 做法 A：固定流程（写死 if-else）=================
log('========== 做法 A：固定流程 ==========')
function fixedFlow(req) {
  const steps = []
  steps.push('① 调用 订单查询接口')
  steps.push('② 调用 物流查询接口')
  // 开发者必须提前想到「超时要发券」这种情况，否则漏掉
  if (req.indexOf('超时') >= 0) {
    steps.push('③ 调用 发券接口')
  }
  return steps
}
fixedFlow(request).forEach(function (s) { log(s) })
log('特点：每一步都是人写死的；用户换成「物流卡住了怎么办」就命中不了这个分支')
log('')

// ================= 做法 B：Agent 自主循环 =================
log('========== 做法 B：Agent 循环 ==========')

// 1) 真实工具（真实项目里就是挂在 Function Calling 上的函数）
const tools = {
  query_order: function (args) {
    return { orderId: args.orderId, status: '已发货', promisedArrival: '昨天' }
  },
  query_logistics: function (args) {
    return { orderId: args.orderId, lastEvent: '杭州转运中心 异常滞留 36 小时' }
  },
  issue_coupon: function (args) {
    return { orderId: args.orderId, coupon: '10 元无门槛券', result: '发放成功' }
  }
}

// 2) 假模型：用关键词规则模拟「模型决定下一步」，真实项目里这里是 API 调用
function fakeLLM(memory) {
  const seen = memory.observations
  if (!seen.query_order) {
    return { thought: '用户问订单到哪了，先查订单状态', tool: 'query_order', args: { orderId: 'A1001' } }
  }
  if (!seen.query_logistics) {
    return { thought: '订单已发货，接着查物流详情', tool: 'query_logistics', args: { orderId: 'A1001' } }
  }
  if (seen.query_logistics.lastEvent.indexOf('异常') >= 0 && !seen.issue_coupon) {
    return { thought: '物流异常滞留，按补偿规则应该发一张券', tool: 'issue_coupon', args: { orderId: 'A1001' } }
  }
  return {
    thought: '信息齐了，可以给用户答复',
    tool: null,
    answer: '订单 A1001 已发货，物流在杭州异常滞留 36 小时。已为你发放 10 元无门槛券。'
  }
}

// 3) 循环：思考 → 行动 → 观察 → 再思考，直到模型给出最终答案
const memory = { observations: {} }
let round = 0
while (round < 6) {
  round++
  const decision = fakeLLM(memory)
  log('— 第 ' + round + ' 轮 —')
  log('💭 Thought     : ' + decision.thought)

  if (decision.tool === null) {
    log('✅ Final Answer : ' + decision.answer)
    break
  }

  log('🔧 Action      : ' + decision.tool + '(' + JSON.stringify(decision.args) + ')')
  const result = tools[decision.tool](decision.args)
  memory.observations[decision.tool] = result
  log('👀 Observation : ' + JSON.stringify(result))
  log('')
}

log('')
logSuccess('全程没有 if (用户问物流) 这类分支 —— 走哪一步是模型在循环里自己决定的')`
</script>
