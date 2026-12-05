<template>
  <div>
    <h1 class="page-title">① 从 LLM 到 Agent</h1>
    <p class="page-subtitle">先搞懂大脑的脾气，再给它装上手和脚 —— LLM 的本质、消息角色、Prompt 工程与 ReAct 循环</p>

    <!-- ===== LLM 本质 ===== -->
    <h2 class="section-title">🧠 一句话说清 LLM 的本质</h2>
    <div class="section-content">
      <p><strong>大语言模型（LLM, Large Language Model）本质上只做一件事：
      根据已有的 token 序列，预测下一个 token 是什么</strong>，然后把预测出来的这个词接到后面，
      再预测下一个，如此循环，就「写」出了整段回答。</p>
      <p>它就是个超级强大的「文字接龙机器」。理解这一点，你就能理解它的三个先天缺陷：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>缺陷</th><th>为什么</th><th>后果</th><th>解法</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>没有记忆</strong></td>
          <td>每次请求都是独立的，模型不会「记住」上一轮</td>
          <td>聊到第 5 轮它忘了第 1 轮说的</td>
          <td>把历史消息一起传回去（Memory 组件）</td>
        </tr>
        <tr>
          <td><strong>不会算数</strong></td>
          <td>它只是预测「看起来最像」的下一个 token，不是在做运算</td>
          <td>大数乘法、金额、日期差经常算错</td>
          <td>交给计算器工具（Tool / Function Calling）</td>
        </tr>
        <tr>
          <td><strong>知识有截止日期</strong></td>
          <td>训练数据只到某个时间点，且不知道你的私有数据</td>
          <td>问「今天股价」「我们公司报销制度」全抓瞎</td>
          <td>联网搜索 / 查 API / RAG 检索</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 核心认知：</strong>这三个缺陷，正好对应 Agent 存在的全部理由。
      <strong>Agent 不是为了「让模型更聪明」，而是为了给它补上记忆、工具和外部信息。</strong>
    </div>

    <!-- ===== 三种形态 ===== -->
    <h2 class="section-title">🔀 LLM 的三种使用形态</h2>
    <table class="data-table">
      <thead>
        <tr><th>形态</th><th>输入</th><th>输出</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>补全 Completion</strong></td><td>一段文本</td><td>接着写下去</td><td>代码补全、文案续写（老式接口，基本被淘汰）</td></tr>
        <tr><td><strong>对话 Chat</strong></td><td>消息数组</td><td>一条回复消息</td><td>客服问答、翻译、总结、写作</td></tr>
        <tr><td><strong>工具调用 Tool Use</strong></td><td>消息数组 + 工具定义</td><td>「我要调这个工具」的结构化请求</td><td>查订单、查数据库、发邮件 —— Agent 的地基</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>注意第三种的输出<strong>不是文字，而是结构化的 JSON</strong>。
      模型说「请帮我调用 query_order，参数是 orderId=A1001」，但真正去执行的是你的代码。
      模型只负责「决定」，不负责「动手」——这条边界非常重要，
      它意味着<strong>你永远握有最终的执行权</strong>。</p>
    </div>

    <!-- ===== 消息角色 ===== -->
    <h2 class="section-title">💬 Chat 里的消息角色</h2>
    <div class="section-content">
      <p>Chat 接口的输入是一个<strong>消息数组</strong>，每条消息有 <code>role</code> 和 <code>content</code>。
      最常见的三种角色是 system / user / assistant，工具调用时还会多一个 tool。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>角色</th><th>谁写的</th><th>作用</th></tr>
      </thead>
      <tbody>
        <tr><td><code>system</code></td><td>开发者</td><td>设定身份、语气、规则、边界。「你是一个只回答订单问题的客服」</td></tr>
        <tr><td><code>user</code></td><td>用户</td><td>提问、下指令</td></tr>
        <tr><td><code>assistant</code></td><td>模型</td><td>模型的回复；历史里也有它之前说过的话（这就是「记忆」的实现方式）</td></tr>
        <tr><td><code>tool</code></td><td>你的程序</td><td>把工具执行结果回填给模型看</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ messageShape }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ system prompt 是最便宜的控制手段：</strong>同一句用户提问，换个 system，
      输出质量天差地别。写 system 时把「你是谁、要做什么、不能做什么、输出什么格式」四件事说全，
      比在 user 里反复叮嘱有效得多。
    </div>

    <!-- ===== Prompt 工程 ===== -->
    <h2 class="section-title">✍️ Prompt 工程基础：四招够用</h2>
    <div class="section-content">
      <p>不需要背花哨的技巧，工程上真正有效的就这四招：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>技巧</th><th>怎么做</th><th>什么时候用</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>明确指令</strong></td>
          <td>说清角色、任务、输出格式、边界。别用「帮我看看这个」这种模糊话</td>
          <td>所有场景的默认动作</td>
        </tr>
        <tr>
          <td><strong>少样本 Few-shot</strong></td>
          <td>在 prompt 里给 2~3 个「输入 → 期望输出」的例子</td>
          <td>输出格式要求严格时（如固定 JSON 结构、分类标签）</td>
        </tr>
        <tr>
          <td><strong>思维链 CoT</strong></td>
          <td>加一句「请一步一步思考，先分析再下结论」</td>
          <td>推理、判断、多条件计算类任务</td>
        </tr>
        <tr>
          <td><strong>让模型先思考再回答</strong></td>
          <td>把结论放在推理之后输出，别一上来就要求答案</td>
          <td>容易「张口就来」的判断类任务</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ promptExamples }}</pre>

    <!-- ===== ReAct ===== -->
    <h2 class="section-title">🔄 ReAct 范式：Agent 的心跳</h2>
    <div class="section-content">
      <p><strong>ReAct = Reasoning（推理）+ Acting（行动）</strong>。
      这是 2022 年提出、至今仍是绝大多数 Agent 骨架的范式。核心就一个循环：</p>
      <p>让模型先输出一段<strong>思考（Thought）</strong>，再决定<strong>行动（Action）</strong>——
      调用哪个工具、参数是什么；程序执行完把<strong>观察结果（Observation）</strong>塞回对话，
      模型看到结果后继续下一轮思考。直到它认为信息够了，输出 <strong>Final Answer</strong>，循环结束。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 232"
        role="img"
        aria-label="ReAct 循环：Thought 到 Action 到 Observation，Observation 可回到 Thought 继续下一轮，信息足够时输出 Final Answer"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="react-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="232" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(_node, i) in reactNodes.slice(0, -1)"
          :key="'arrow-' + i"
          :d="reactArrow(i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#react-arrow)"
        />

        <path
          d="M 600 122 C 600 192, 120 192, 120 130"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.6"
          stroke-dasharray="6 4"
          marker-end="url(#react-arrow)"
        />
        <text x="360" y="208" text-anchor="middle" dominant-baseline="central" fill="#64748b" font-size="12">
          ↺ 信息不够？回到 Thought 继续下一轮
        </text>

        <g v-for="(node, i) in reactNodes" :key="'node-' + i">
          <rect
            :x="node.x"
            y="60"
            width="200"
            height="62"
            rx="14"
            :fill="reactTones[node.tone].bg"
            :stroke="reactTones[node.tone].border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 18"
            y="84"
            dominant-baseline="central"
            :fill="reactTones[node.tone].text"
            font-size="15"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 18"
            y="104"
            dominant-baseline="central"
            :fill="reactTones[node.tone].sub"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ reactTrace }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么要有 Thought？</strong>因为直接让模型「输出一个工具名」它经常乱选；
      先让它用自然语言把「我现在缺什么信息、所以该调什么」说一遍，选对的概率会明显上升。
      这也是为什么 CoT 和 Agent 天生一对。
    </div>

    <!-- ===== 四大组件 ===== -->
    <h2 class="section-title">🧩 Agent 的四大组件</h2>
    <table class="data-table">
      <thead>
        <tr><th>组件</th><th>职责</th><th>工程上的实现</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Planning 规划</strong></td><td>把大目标拆成可执行的小步骤</td><td>ReAct 提示词 / 任务分解 prompt / Plan-and-Execute</td></tr>
        <tr><td><strong>Memory 记忆</strong></td><td>记住聊过什么、做过什么</td><td>历史消息数组 / 摘要压缩 / 向量库（长期记忆）</td></tr>
        <tr><td><strong>Tools 工具</strong></td><td>真正改变外部世界的手脚</td><td>Function Calling 注册的函数表 / MCP Server</td></tr>
        <tr><td><strong>Execution 执行</strong></td><td>跑循环、执行工具、兜底和限流</td><td>你自己写的 while 循环 / LangChain AgentExecutor / LangGraph</td></tr>
      </tbody>
    </table>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 手写一个完整的 ReAct 循环</h2>
    <div class="section-content">
      <p>下面用「关键词规则假模型 + 三个模拟工具」跑一个完整 Agent。
      注意观察三件事：<strong>模型如何选工具</strong>、<strong>工具报错后模型如何自己改正</strong>、
      <strong>循环什么时候终止</strong>。这套结构换成真实 API 后一模一样，你写的就是生产代码的骨架。</p>
    </div>

    <CodeRunner :initial-code="reactAgent" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🏢 现实中拿它解决什么问题</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>Agent 在里面干什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>智能客服</strong></td><td>查订单 → 看物流 → 判断是否超时 → 按规则发券 → 回复用户。分支由模型决定，加新规则只需加工具</td></tr>
        <tr><td><strong>数据分析助手</strong></td><td>理解「上周华东 GMV 掉了多少」→ 生成 SQL → 执行 → 看到异常再下钻一次 → 输出结论</td></tr>
        <tr><td><strong>自动化运维</strong></td><td>收到告警 → 查监控 → 查日志 → 定位到某台机器 → 执行重启脚本（高风险动作需人工确认）</td></tr>
        <tr><td><strong>代码修复机器人</strong></td><td>读报错 → 定位文件 → 改代码 → 跑测试 → 测试还挂就继续改，全绿后提 PR</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 生产环境三件保命符：</strong>
      ① <strong>最大轮次</strong>（比如 10 轮，防死循环）；
      ② <strong>工具白名单 + 权限分级</strong>（读操作随便调，写操作/花钱操作要审批）；
      ③ <strong>全链路日志</strong>（每一轮 Thought/Action/Observation 都记下来，不然出问题没法查）。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>LLM 只会「接龙」，所以没记忆、不会算、知识旧；
      Chat 靠 system/user/assistant 三种角色对话；
      Agent 的心跳是 <strong>ReAct = Thought → Action → Observation 循环到 Final Answer</strong>；
      四大组件：<strong>规划、记忆、工具、执行</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// ReAct 循环：横向状态机
const reactNodes = [
  { title: '💭 Thought', desc: '我想干什么', tone: 'pending', x: 20 },
  { title: '🔧 Action', desc: '调哪个工具', tone: 'done', x: 260 },
  { title: '👀 Observation', desc: '工具返回了什么', tone: 'pending', x: 500 },
  { title: '✅ Final Answer', desc: '够了，给结论', tone: 'done', x: 740 },
]

const reactTones: Record<string, { bg: string; border: string; text: string; sub: string }> = {
  pending: { bg: '#f8fafc', border: '#cbd5e1', text: '#334155', sub: '#64748b' },
  done: { bg: '#ecfdf5', border: '#a7f3d0', text: '#166534', sub: '#475569' },
}

const reactArrow = (i: number) =>
  'M ' + (reactNodes[i].x + 200) + ' 91 L ' + (reactNodes[i + 1].x - 8) + ' 91'

const messageShape = `// 一次带工具调用的完整对话（简化后的 JSON 形状）
[
  { "role": "system",    "content": "你是一个电商客服助手，只回答订单相关问题。" },
  { "role": "user",      "content": "我的订单 A1001 到哪了？" },

  // ① 模型说：我要调工具（不是文字，是结构化请求）
  { "role": "assistant", "content": [
      { "type": "tool_use", "id": "call_1",
        "name": "query_order", "input": { "orderId": "A1001" } }
  ]},

  // ② 你的程序执行完，把结果回填（role 是 user 或 tool，各家略不同）
  { "role": "user", "content": [
      { "type": "tool_result", "tool_use_id": "call_1",
        "content": "{\\"status\\":\\"已发货\\",\\"carrier\\":\\"顺丰\\"}" }
  ]},

  // ③ 模型看到结果，生成最终回答
  { "role": "assistant", "content": "你的订单 A1001 已由顺丰发出～" }
]`

const promptExamples = `# ① 明确指令：把角色 / 任务 / 格式 / 边界一次说清
"""
你是一个电商客服助手。
任务：回答用户关于订单、物流、退换货的问题。
格式：先给结论，再给依据，总长不超过 3 句话。
边界：不要回答支付密码、不要承诺具体到货时间。
"""

# ② Few-shot：给几个例子，格式立刻稳住
"""
把用户反馈分类，只输出一个标签：物流 / 质量 / 客服 / 其他

用户：快递三天没动了        -> 物流
用户：收到的杯子是碎的      -> 质量
用户：人工客服一直不接      -> 客服
用户：能不能开发票？        -> 其他

用户：包装破了，里面的东西也有划痕  ->
"""

# ③ 思维链 CoT：让它先推理再下结论
"""
请一步一步思考：
1) 先列出这个订单满足哪些退款条件
2) 再逐条核对规则
3) 最后才给出「是否可退」的结论
"""

# ④ 让模型先思考再回答 —— 把结论放最后，不要一上来就要答案
#    "先分析，最后一句话给结论" 比 "直接给结论" 准确率高不少`

const reactTrace = `【第 1 轮】用户：北京今天天气怎么样？气温换算成华氏度是多少？
  Thought     : 用户要天气，我手上没有实时数据，得先查天气
  Action      : get_weather({ "city": "北京" })
  Observation : { "temp": 12, "weather": "小雨" }

【第 2 轮】
  Thought     : 拿到 12 摄氏度了，换算公式是 摄氏 * 9 / 5 + 32，我需要计算器
  Action      : calculator({ "expression": "12*9/5+32" })
  Observation : { "result": 53.6 }

【第 3 轮】
  Thought     : 两个信息都齐了，可以回答，不需要再调工具
  Final Answer: 北京今天小雨，气温 12 摄氏度（约 53.6 华氏度）。

—— 注意：第 3 轮模型没有返回 Action，而是直接给了 Final Answer，
   这个「不再调用工具」的信号，就是循环的终止条件。`

const reactAgent = `// ==================== 1. 工具层 ====================
// 每个工具 = 名字 + 描述 + 执行函数。描述会写进提示词，帮模型决定选不选它
const tools = {
  get_weather: {
    description: '查询某个城市今天的实时天气。参数 city：城市名，如 "北京"',
    run: function (args) {
      const db = { '北京': { city: '北京', temp: 12, weather: '小雨' },
                   '上海': { city: '上海', temp: 19, weather: '多云' } }
      return db[args.city] || { error: '没有找到城市 ' + args.city + '，试试「北京」或「上海」' }
    }
  },
  calculator: {
    description: '做四则运算。参数 expression：形如 "12*9/5+32" 的表达式',
    run: function (args) {
      return evalExpr(args.expression)
    }
  },
  search: {
    description: '搜索网页资料。参数 query：搜索关键词',
    run: function (args) {
      return { query: args.query, top: '（模拟）搜索到 3 条结果，略' }
    }
  }
}

// 一个安全的四则运算求值器（不写乘除优先级也行的简化版）
function evalExpr(input) {
  const s = input.split(' ').join('')
  const nums = [], ops = []
  let num = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if ('0123456789.'.indexOf(ch) >= 0) { num += ch; continue }
    if ('+-*/'.indexOf(ch) >= 0) {
      if (num === '') return { error: '格式不对：运算符两侧都要有数字，例如 12*9+32' }
      nums.push(Number(num)); num = ''; ops.push(ch); continue
    }
    return { error: '出现了无法识别的字符「' + ch + '」，只支持数字和 + - * /' }
  }
  if (num === '') return { error: '表达式不能以运算符结尾' }
  nums.push(Number(num))

  for (let i = 0; i < ops.length;) {
    if (ops[i] === '*' || ops[i] === '/') {
      const v = ops[i] === '*' ? nums[i] * nums[i + 1] : nums[i] / nums[i + 1]
      nums.splice(i, 2, v); ops.splice(i, 1)
    } else { i++ }
  }
  let acc = nums[0]
  for (let i = 0; i < ops.length; i++) {
    acc = ops[i] === '+' ? acc + nums[i + 1] : acc - nums[i + 1]
  }
  return { expression: input, result: Math.round(acc * 100) / 100 }
}

// ==================== 2. 假模型 ====================
// 真实项目里这里是 callLLM(messages, tools)，返回模型给出的 tool_use
// 这里用关键词规则模拟「模型看了历史之后决定下一步」
function fakeLLM(memory) {
  const seen = memory.observations

  if (!seen.get_weather) {
    return { thought: '用户问天气，我没有实时数据，得先查天气', tool: 'get_weather', args: { city: '北京' } }
  }
  if (!seen.calculator) {
    return { thought: '拿到 12 摄氏度了，换算公式是 摄氏*9/5+32，我需要计算器',
             tool: 'calculator', args: { expression: '12 摄氏度 * 9 / 5 + 32' } }
  }
  if (seen.calculator.error) {
    return { thought: '工具报错了：「' + seen.calculator.error + '」。把中文单位去掉再算一次',
             tool: 'calculator', args: { expression: '12*9/5+32' } }
  }
  return {
    thought: '天气和换算结果都拿到了，不需要再调工具',
    tool: null,
    answer: '北京今天' + seen.get_weather.weather + '，气温 ' + seen.get_weather.temp +
            ' 摄氏度，约 ' + seen.calculator.result + ' 华氏度。'
  }
}

// ==================== 3. 执行循环（Agent 的心脏）====================
const memory = { observations: {} }
const MAX_ROUNDS = 8      // 保命符：最大轮次，防止死循环烧钱

log('用户：北京今天天气怎么样？气温换算成华氏度是多少？')
log('可用工具：' + Object.keys(tools).join('、'))
log('')

let round = 0
while (round < MAX_ROUNDS) {
  round++
  const step = fakeLLM(memory)
  log('———— 第 ' + round + ' 轮 ————')
  log('💭 Thought     : ' + step.thought)

  if (step.tool === null) {
    log('✅ Final Answer: ' + step.answer)
    break
  }

  log('🔧 Action      : ' + step.tool + '(' + JSON.stringify(step.args) + ')')
  const observation = tools[step.tool].run(step.args)
  memory.observations[step.tool] = observation
  if (observation.error) {
    log('👀 Observation : ' + JSON.stringify(observation))
    logError('   ↑ 工具报错，但注意：这不是程序崩溃，而是一条信息，模型下一轮会据此自我纠正')
  } else {
    log('👀 Observation : ' + JSON.stringify(observation))
  }
  log('')
}

log('')
logSuccess('循环结束。整个 Agent 只有这段 while + 工具表 + 提示词，框架帮你包的就是这些东西')`
</script>
