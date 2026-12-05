<template>
  <div>
    <h1 class="page-title">⑤ 多 Agent 协作</h1>
    <p class="page-subtitle">一个 Agent 不够用的时候 —— Supervisor、CrewAI、AutoGen 与「三个臭皮匠」的代价</p>

    <!-- ===== 为什么多 Agent ===== -->
    <h2 class="section-title">🤔 为什么要把 Agent 拆成多个</h2>
    <div class="section-content">
      <p>一个 Agent 塞 30 个工具、一份 5000 字的提示词，会迅速退化：工具选错、忘了自己刚才干什么、提示词里互相打架。
      拆成多个小 Agent 之后，能拿到四个实打实的好处：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>好处</th><th>怎么理解</th><th>业务例子</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>上下文隔离</strong></td><td>每个 Agent 只看到自己该看的，上下文短、干扰少、准确率高</td><td>审校员不需要看到 20 轮检索的原始网页，只看草稿</td></tr>
        <tr><td><strong>角色专精</strong></td><td>各带各的 system prompt 和工具集，术业有专攻</td><td>写 SQL 的 Agent 只挂数据库工具，不挂发邮件工具</td></tr>
        <tr><td><strong>可并行</strong></td><td>互不依赖的子任务同时跑</td><td>「同时调研三家公司」并行开三个研究员</td></tr>
        <tr><td><strong>可复用</strong></td><td>一个「事实核查 Agent」可以插进任意流程</td><td>所有内容生产线上都挂同一个审核 Agent</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 代价与陷阱，务必先看清：</strong><br/>
      · <strong>token 成本成倍涨</strong>：每个 Agent 都要重发一遍上下文，3 个 Agent 不是 3 倍而是更多；<br/>
      · <strong>延迟变长</strong>：串行流水线 = 每一步都等上一句说完；<br/>
      · <strong>可能互相扯皮</strong>：写手说审校太严、审校说写手不改，来回死循环；<br/>
      · <strong>错误会传染</strong>：研究报告错了，后面写出来的全是错的，而且没人发现。<br/><br/>
      <strong>所以：必须设最大轮次、必须有终止条件、必须有一个人（或一段代码）拍板。</strong>
      能用单 Agent + 好工具解决，就别上多 Agent。
    </div>

    <!-- ===== 拓扑 ===== -->
    <h2 class="section-title">🕸️ 四种主流拓扑</h2>

    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + maTrackH"
        role="img"
        aria-label="Supervisor 拓扑：主管分发任务给研究员、写手、审校"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="maTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(maSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in maSteps" :key="stage.title">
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

    <pre class="code-block">{{ topologies }}</pre>

    <div class="highlight-box">
      <strong>💡 怎么选？</strong>
      · 任务有明确的「谁该干这个」判断 → <strong>Supervisor</strong>（最常用、最可控）；<br/>
      · 任务天然分步骤、前一步的输出是后一步的输入 → <strong>Sequential 流水线</strong>；<br/>
      · 任务能拆成几个几乎独立的大块 → <strong>Hierarchical</strong>（主管管几个小组长）；<br/>
      · 探索性任务、需要自由讨论 → <strong>Network</strong>（最难控制，生产慎用）。
    </div>

    <!-- ===== CrewAI ===== -->
    <h2 class="section-title">🚢 CrewAI：把 Agent 当成「带角色的员工」</h2>
    <div class="section-content">
      <p>CrewAI 的心智模型最直观：<strong>你不是在写程序，你是在组建一个团队</strong>。
      每个 Agent 有三个必填项——<code>role</code>（职位）、<code>goal</code>（目标）、
      <code>backstory</code>（背景故事），再加一个 <code>Task</code> 派活，最后打包成 <code>Crew</code> 开跑。</p>
      <p>它的 <code>backstory</code> 设计很有意思：不是技术必须，但写好人设能显著提升输出质量——
      相当于给每个 Agent 一份精心写的 system prompt。</p>
    </div>

    <div class="highlight-box warning">
      <strong>以下为真实框架代码（Python），浏览器里跑不了，只作展示。</strong>
    </div>

    <pre class="code-block">{{ crewaiCode }}</pre>

    <div class="section-content">
      <p><code>process</code> 有两种：<code>Process.sequential</code>（按 tasks 顺序执行，最常用）
      和 <code>Process.hierarchical</code>（自动生成一个 manager Agent，由它决定谁干哪个活）。</p>
    </div>

    <!-- ===== AutoGen ===== -->
    <h2 class="section-title">💬 AutoGen：让一群 Agent「开会」</h2>
    <div class="section-content">
      <p>AutoGen 是微软出的，风格完全不同：<strong>它把多 Agent 协作建模成一场多人群聊</strong>。
      两个核心角色——<code>AssistantAgent</code>（会思考、会写代码的 AI）和
      <code>UserProxyAgent</code>（代表人类，负责执行代码和决定何时停止）。</p>
      <p>再加一个 <code>GroupChat</code> + <code>GroupChatManager</code>，
      管理器会自动决定「下一个该谁说」，Agent 们就你一言我一语地把任务做完了。</p>
    </div>

    <pre class="code-block">{{ autogenCode }}</pre>

    <div class="highlight-box">
      <strong>💡 AutoGen 的独特之处：</strong>它默认让 Agent <strong>真的执行代码</strong>
      （<code>UserProxyAgent</code> 里的 <code>code_execution_config</code>），
      所以特别适合「写代码 → 跑 → 看报错 → 改」这种闭环任务。
      研究味重、自由度高，但<strong>可控性偏弱</strong>，生产环境记得把代码执行放进容器沙箱。
    </div>

    <!-- ===== LangGraph 多 Agent ===== -->
    <h2 class="section-title">🕹️ LangGraph 多 Agent：主管是一个节点</h2>
    <div class="section-content">
      <p>用 LangGraph 实现 Supervisor 模式非常直白：<strong>把「主管」也写成一个节点</strong>，
      它的输出是「下一个该谁干」+「派什么活」，用条件边把任务转给对应的 worker；
      <strong>worker 干完活再连一条边回到主管</strong>，主管看到新状态后再决定下一步。</p>
    </div>

    <pre class="code-block">{{ langgraphMultiAgent }}</pre>

    <!-- ===== 对比 ===== -->
    <h2 class="section-title">📊 三大框架怎么选</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>LangGraph</th><th>CrewAI</th><th>AutoGen</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>心智模型</strong></td><td>状态机 / 有向图</td><td>带角色的团队</td><td>多人群聊</td></tr>
        <tr><td><strong>上手速度</strong></td><td>慢（要先懂 State/Node/Edge）</td><td>最快（几十行能跑起来）</td><td>快（对话式很直觉）</td></tr>
        <tr><td><strong>灵活性</strong></td><td>最强，任何拓扑都能画</td><td>中等，主要吃它给的范式</td><td>中等偏高，但偏自由发挥</td></tr>
        <tr><td><strong>生产可控性</strong></td><td>最强：持久化、断点、人工审批、可观测</td><td>够用：偏「一把梭」</td><td>偏弱：对话式流程不易预测</td></tr>
        <tr><td><strong>最适合</strong></td><td>流程复杂、要审批、要续跑的业务系统</td><td>内容生产、调研报告这类流水线</td><td>探索性任务、代码生成与执行</td></tr>
        <tr><td><strong>一句话</strong></td><td>工程感最强，门槛最高</td><td>最直观，上手最快</td><td>最「研究」，玩法最多</td></tr>
      </tbody>
    </table>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 手写一个 Supervisor 多 Agent 协作</h2>
    <div class="section-content">
      <p>下面模拟一个三人小组写简报：<strong>研究员 → 写手 → 审校</strong>，
      每个 worker 都有自己的「能力画像」，主管根据任务状态决定派谁。
      注意看：<strong>审校第一次打回、写手改完再审校通过</strong>——这中间走了一次回环，
      而主管始终在做「派活」这一个决策。日志里还会实时累计 token 消耗，让你直观感受多 Agent 的成本。</p>
    </div>

    <CodeRunner :initial-code="supervisorCrew" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🏢 现实中拿它解决什么问题</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>角色配置</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>软件开发团队</strong></td><td>产品（拆需求）→ 开发（写代码）→ 测试（写用例找 bug）→ 主管拍板发布</td></tr>
        <tr><td><strong>投研报告生成</strong></td><td>研究员（找数据）→ 分析师（算指标）→ 写手（成文）→ 合规（检查措辞）</td></tr>
        <tr><td><strong>客服多技能组</strong></td><td>分诊 Agent 判断问题域，转给退款组 / 技术组 / 投诉组，处理不了再回分诊</td></tr>
        <tr><td><strong>内容生产流水线</strong></td><td>选题 → 初稿 → 配图 → 审校 → 排版发布，每步一个专职 Agent</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 上生产前先问自己四个问题：</strong>
      ① 每个 Agent 的职责边界清晰吗（能不能用一句话说清它负责什么）？
      ② 最大轮次和终止条件设了吗？
      ③ 中间产物存在哪、出错时怎么回滚？
      ④ 整个链路的 token 成本和延迟算过账吗？
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>多 Agent 换来的是
      <strong>上下文隔离、角色专精、可并行、可复用</strong>，代价是
      <strong>成本、延迟和扯皮</strong>——所以必须设最大轮次；
      四种拓扑：<strong>Supervisor / Sequential / Hierarchical / Network</strong>；
      CrewAI 像「组团队」，AutoGen 像「开会」，LangGraph 像「画流程图」；
      <strong>主管拍板、worker 干活、干完回主管</strong>，是最常用也最可控的范式。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// Supervisor 拓扑：纵向步骤轨道
const maSteps = [
  { title: '👔 Supervisor', desc: '主管分派任务、汇总结果', tone: 'done' },
  { title: '🔍 研究员', desc: '查资料、做调研', tone: 'wait' },
  { title: '✍️ 写手', desc: '按调研结果成稿', tone: 'wait' },
  { title: '🧐 审校', desc: '把关质量、打回修改', tone: 'wait' },
]

const stepY = (i: number) => 56 + i * 74
const maTrackH = 56 + (maSteps.length - 1) * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  done: { dot: '#16a34a', title: '#166534' },
  wait: { dot: '#7c3aed', title: '#5b21b6' },
}

const topologies = `① Supervisor（主管分发）—— 最常用
        ┌─────────────┐
        │  Supervisor │◄──────────┐
        └──┬────┬─────┘           │ 干完活回来汇报
           │    │                 │
     ┌─────▼─┐ ┌▼───────┐ ┌───────┴──┐
     │研究员 │ │ 写手   │ │  审校     │
     └───────┘ └────────┘ └──────────┘
   特点：只有一个决策者，流程清晰、易调试；缺点：主管可能成为瓶颈

② Sequential（流水线）—— 最简单
   [研究员] ──► [写手] ──► [审校] ──► 完成
   特点：一条直线，前一步的输出就是后一步的输入；缺点：不能回头、不能并行

③ Hierarchical（层级）—— 大团队用
              [ 顶层主管 ]
              ┌─────┴─────┐
        [ 小组长 A ]   [ 小组长 B ]
        ┌───┴───┐      ┌───┴───┐
      [工人1] [工人2] [工人3] [工人4]
   特点：主管管主管，摊子铺得开；缺点：层级越深，信息衰减越严重

④ Network（任意通信）—— 最自由也最危险
      [A] ◄──► [B]
       ▲  ╲  ╱  ▲
       │   ╳    │
       ▼  ╱ ╲   ▼
      [C] ◄──► [D]
   特点：谁都能找谁，适合探索性讨论；缺点：容易聊飞、成本不可控，生产慎用`

const crewaiCode = `# ===== 真实 CrewAI 代码（Python），浏览器里跑不了，仅供阅读 =====
from crewai import Agent, Task, Crew, Process

# 1) 三个 Agent = 三个带人设的员工
researcher = Agent(
    role="资深行业研究员",
    goal="找出 {topic} 最关键的 3 个事实，每条都要带数据来源",
    backstory="你在咨询公司做了 10 年研究，最擅长从一堆噪声里挑出真正关键的数据。",
    tools=[search_tool, fetch_page_tool],
    verbose=True,
)

writer = Agent(
    role="商业简报写手",
    goal="把研究要点写成一篇 200 字、给高管看的中文简报",
    backstory="你给 CEO 写了 8 年简报，知道他们只看结论和数字。",
    tools=[],
)

reviewer = Agent(
    role="事实核查员",
    goal="逐条核对简报里的事实与数字，输出 accept 或 reject 加理由",
    backstory="你做过财经记者，对没有来源的数字零容忍。",
    tools=[search_tool],
)

# 2) 三个 Task = 三份派工单，context 表示依赖谁的产出
task1 = Task(description="调研 {topic}", expected_output="3 条带来源的关键事实", agent=researcher)
task2 = Task(description="根据调研结果写简报", expected_output="200 字中文简报",
             agent=writer, context=[task1])
task3 = Task(description="审校这份简报", expected_output="accept 或 reject + 理由",
             agent=reviewer, context=[task2])

# 3) Crew = 把人和活打包，选择协作方式
crew = Crew(
    agents=[researcher, writer, reviewer],
    tasks=[task1, task2, task3],
    process=Process.sequential,      # 或 Process.hierarchical（会自动生成一个 manager）
    verbose=True,
)

result = crew.kickoff(inputs={ "topic": "2026 年 AI Agent 市场" })
print(result.raw)          # 最终产出
print(result.token_usage)  # 别忘了看账单`

const autogenCode = `# ===== 真实 AutoGen 代码（Python），浏览器里跑不了，仅供阅读 =====
from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

config = { "config_list": [ { "model": "gpt-4o", "api_key": "..." } ] }

# 三个 AssistantAgent = 三个参会角色
planner = AssistantAgent(
    "planner", llm_config=config,
    system_message="你是产品经理。先拆解需求，然后决定下一步该谁发言，最后说 TERMINATE。",
)
coder = AssistantAgent(
    "coder", llm_config=config,
    system_message="你是前端工程师。只输出完整可运行的代码，不要解释太多。",
)
reviewer = AssistantAgent(
    "reviewer", llm_config=config,
    system_message="你是代码审查员。只挑 bug 和边界情况，用 bullet 列出。",
)

# UserProxyAgent = 代表人类：负责执行代码、决定什么时候停
user = UserProxyAgent(
    "user",
    human_input_mode="NEVER",                       # 不打断，全自动
    code_execution_config={ "work_dir": "coding" }, # 真的会执行代码（生产请放沙箱！）
    max_consecutive_auto_reply=10,                  # 保命符
)

# GroupChat = 群聊，GroupChatManager 自动决定下一个谁发言
groupchat = GroupChat(agents=[user, planner, coder, reviewer], messages=[], max_round=12)
manager = GroupChatManager(groupchat=groupchat, llm_config=config)

user.initiate_chat(manager, message="做一个待办清单页面，要有增删改查和本地存储")`

const langgraphMultiAgent = `# ===== 真实 LangGraph 多 Agent（Supervisor 模式，Python）=====
from typing import TypedDict, Annotated, Literal
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

class TeamState(TypedDict):
    topic: str
    next: str                     # 主管决定：下一个该谁干
    instruction: str              # 派活的具体要求
    notes: str
    draft: str
    review: str
    messages: Annotated[list, add_messages]

def supervisor(state: TeamState) -> dict:
    """主管节点：唯一的工作就是「决定下一个谁干」。"""
    decision = llm.invoke([
        ("system", "你是主编。根据当前进度决定下一个执行者：researcher / writer / reviewer / FINISH。"
                   "只输出 JSON：{\\"next\\": \\"...\\", \\"instruction\\": \\"...\\"}"),
        ("human", f"主题={state['topic']} 调研={state.get('notes')} "
                  f"草稿={state.get('draft')} 审校={state.get('review')}"),
    ])
    return json.loads(decision.content)

def researcher(state: TeamState) -> dict:
    return { "notes": research(state["topic"]), "messages": [("ai", "调研完成")] }

def writer(state: TeamState) -> dict:
    return { "draft": write(state["notes"], state.get("review")), "messages": [("ai", "草稿完成")] }

def reviewer(state: TeamState) -> dict:
    return { "review": review_draft(state["draft"]), "messages": [("ai", "审校完成")] }

builder = StateGraph(TeamState)
builder.add_node("supervisor", supervisor)
builder.add_node("researcher", researcher)
builder.add_node("writer", writer)
builder.add_node("reviewer", reviewer)

builder.add_edge(START, "supervisor")
builder.add_conditional_edges("supervisor", lambda s: s["next"], {
    "researcher": "researcher", "writer": "writer",
    "reviewer": "reviewer", "FINISH": END,
})
# ★ supervisor 模式的关键：每个 worker 干完活都回到主管
builder.add_edge("researcher", "supervisor")
builder.add_edge("writer", "supervisor")
builder.add_edge("reviewer", "supervisor")

app = builder.compile(checkpointer=checkpointer)
# 想防死循环？给 supervisor 加个计数器字段，超过 N 轮就强制 FINISH`

const supervisorCrew = `// ==================== 1. 三个 worker：各带各的能力画像 ====================
// profile 就是它们的「人设 + 工具集」，主管派活时参考它
const workers = {
  researcher: {
    name: '研究员',
    profile: '擅长检索与核实事实，输出带来源的要点清单；不写文章',
    costPerCall: 1400,
    run: function (state) {
      return {
        summary: '产出 3 条关于「' + state.topic + '」的关键事实（带来源）',
        update: {
          notes: '① 市场年增 38%（来源：Gartner 2026）② 头部三家占 61% 份额 ③ 企业级落地率仅 12%',
          history: ['研究员完成了调研']
        }
      }
    }
  },
  writer: {
    name: '写手',
    profile: '把要点写成给高管看的 200 字简报；不负责核查事实',
    costPerCall: 900,
    run: function (state) {
      const version = state.draft ? 'v' + ((state.draftRound || 1) + 1) : 'v1'
      return {
        summary: '基于要点写出草稿' + version,
        update: {
          draft: '[草稿' + version + '] 2026 年 AI Agent 市场年增 38%，头部三家占六成份额，' +
                 '但企业级落地率只有 12%，说明「能演示」和「能上生产」之间还有巨大鸿沟。',
          draftRound: (state.draftRound || 1) + (state.draft ? 1 : 0),
          verdict: null,                 // 草稿变了，必须重新审
          history: ['写手交出了草稿' + version]
        }
      }
    }
  },
  reviewer: {
    name: '审校',
    profile: '核对事实与措辞，只输出 accept 或 reject 加理由；不改稿',
    costPerCall: 700,
    run: function (state) {
      const firstDraft = state.draft.indexOf('v1') >= 0
      if (firstDraft) {
        return {
          summary: '审校结论：reject',
          update: { verdict: 'reject', comments: '结论缺少数据来源，且开头太绕，高管看不到重点',
                    history: ['审校打回了草稿v1'] }
        }
      }
      return {
        summary: '审校结论：accept',
        update: { verdict: 'accept', comments: '事实有来源、结构清晰，可以发布',
                  history: ['审校通过了草稿'] }
      }
    }
  }
}

// ==================== 2. Supervisor：只做「派活」这一个决策 ====================
function supervisor(state) {
  if (!state.notes) return { worker: 'researcher', instruction: '调研主题：' + state.topic }
  if (!state.draft) return { worker: 'writer', instruction: '把要点写成 200 字简报' }

  if (state.verdict === null) {
    return { worker: 'reviewer', instruction: '审校当前草稿，给出 accept 或 reject' }
  }
  if (state.verdict === 'reject') {
    if (state.reviewRounds >= 2) {
      return { worker: null, final: '审校两轮仍未通过，按流程转人工处理（带风险提示发布）' }
    }
    return { worker: 'writer', instruction: '按审校意见修改：' + state.comments }
  }
  return { worker: null, final: '简报发布：' + state.draft }
}

// ==================== 3. 协作循环（带最大轮次保命符）====================
async function runCrew(topic, maxTurns) {
  const state = { topic: topic, notes: null, draft: null, draftRound: 1,
                  verdict: null, comments: null, reviewRounds: 0, history: [] }
  let tokens = 0
  let turn = 0

  log('任务：以「' + topic + '」为题写一篇 200 字简报')
  log('团队：' + Object.keys(workers).map(function (k) { return workers[k].name }).join(' / ') +
      '，由 Supervisor 派活')
  log('')

  while (turn < maxTurns) {
    turn++
    const plan = supervisor(state)
    log('— 第 ' + turn + ' 轮｜👔 Supervisor 决策 —')

    if (plan.worker === null) {
      log('   决定：任务结束')
      log('')
      log('✅ ' + plan.final)
      break
    }

    const worker = workers[plan.worker]
    log('   派活给：' + worker.name + '（' + worker.profile + '）')
    log('   要求：' + plan.instruction)

    const result = await worker.run(state)
    tokens += worker.costPerCall

    // 合并 worker 返回的状态增量：history 是「追加」，其他字段是「覆盖」
    // （这正是第④章 LangGraph 里 reducer 在做的事）
    for (const key of Object.keys(result.update)) {
      if (key === 'history') {
        state.history = state.history.concat(result.update.history)
      } else {
        state[key] = result.update[key]
      }
    }
    if (result.update.verdict !== undefined && result.update.verdict !== null) {
      state.reviewRounds++
    }
    log('   ' + worker.name + '交付：' + result.summary)
    log('   💰 累计 token：约 ' + tokens)
    log('')
    await delay(60)
  }

  log('')
  log('—— 团队交接记录（history）——')
  state.history.forEach(function (h, i) { log('  ' + (i + 1) + '. ' + h) })
  log('')
  logSuccess('全程 ' + turn + ' 轮、约 ' + tokens + ' token。对比一下：单 Agent 写这篇简报大约只要 1500 token —— ' +
             '多 Agent 用成本和延迟，换来了分工和质量把关')
}

await runCrew('2026 年 AI Agent 市场', 10)`
</script>
