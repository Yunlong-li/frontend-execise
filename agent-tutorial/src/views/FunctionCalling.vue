<template>
  <div>
    <h1 class="page-title">② 工具调用</h1>
    <p class="page-subtitle">Function Calling —— 让模型从「只会说」变成「能动手」，这是所有 Agent 框架的地基</p>

    <!-- ===== 为什么需要 ===== -->
    <h2 class="section-title">🤔 为什么需要工具调用</h2>
    <div class="section-content">
      <p>回到上一页说的三个先天缺陷，工具调用（Function Calling，也叫 Tool Use）就是它们的统一解法：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模型做不到</th><th>给它什么工具</th><th>业务例子</th></tr>
      </thead>
      <tbody>
        <tr><td>不会精确算数</td><td>计算器 / 代码执行器</td><td>算折扣、算税费、算分期</td></tr>
        <tr><td>不知道实时信息</td><td>搜索 / 天气 / 股票 / 汇率接口</td><td>「今天上海限行吗」</td></tr>
        <tr><td>碰不到你的系统</td><td>查订单 / 发邮件 / 跑 SQL / 调用内部 API</td><td>「把我的订单取消掉」</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🎯 一句话理解：</strong>Function Calling 不是让模型「执行函数」，
      而是让模型<strong>输出一段结构化数据，告诉你「我想调哪个函数、参数填什么」</strong>。
      真正的执行永远发生在你的代码里。模型是「下订单的人」，不是「做菜的人」。
    </div>

    <!-- ===== 完整流程 ===== -->
    <h2 class="section-title">🔄 完整流程：一轮工具调用长什么样</h2>

    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + fcTrackH"
        role="img"
        aria-label="一轮工具调用流程：定义工具 schema、用户提问、模型返回 tool_use、本地执行工具、结果回填 tool_result、模型生成回答"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="fcTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(fcSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in fcSteps" :key="stage.title">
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

    <div class="section-content">
      <p>关键点：<strong>这是一个循环，不是一次往返</strong>。
      模型可能第一轮调 1 个工具、第二轮调 2 个、第三轮才给答案。
      终止条件是「模型这一轮没有返回任何 tool_use」——那就是它认为信息够了。</p>
    </div>

    <pre class="code-block">{{ toolRoundTrip }}</pre>

    <!-- ===== 工具定义 ===== -->
    <h2 class="section-title">📐 工具定义：JSON Schema 怎么写</h2>
    <div class="section-content">
      <p>工具定义就是给模型看的「说明书」，三部分：
      <code>name</code>（函数名）、<code>description</code>（什么时候用它）、
      <code>parameters</code>（JSON Schema 描述的入参）。</p>
    </div>

    <pre class="code-block">{{ toolSchema }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ description 写得好不好，直接决定模型会不会正确调用。</strong>这是全篇最值钱的一句话。<br/><br/>
      ❌ 差：「查询订单」——模型不知道什么时候该用它、参数填什么。<br/>
      ✅ 好：「根据订单号查询订单状态和物流。当用户询问『我的订单到哪了』『订单发货了吗』时使用。
      不要用它查商品库存，那要用 query_stock。」<br/><br/>
      把「<strong>什么时候用</strong>」「<strong>什么时候不要用</strong>」「<strong>参数长什么样</strong>」
      写进去，比调三次提示词都管用。工具描述就是模型的 API 文档。
    </div>

    <!-- ===== 两家格式对照 ===== -->
    <h2 class="section-title">🔀 两家格式对照：Anthropic vs OpenAI</h2>
    <div class="section-content">
      <p>机制完全一样，只是字段名和消息结构不同。知道对照关系，换模型时就不会懵。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>环节</th><th>Anthropic（Claude）</th><th>OpenAI（GPT）</th></tr>
      </thead>
      <tbody>
        <tr><td>工具定义放在</td><td>请求参数 <code>tools</code></td><td>请求参数 <code>tools</code>（内层包一个 <code>function</code>）</td></tr>
        <tr><td>模型请求调用</td><td>assistant 消息里出现 <code>tool_use</code> content block，含 <code>id / name / input</code></td><td>assistant 消息里出现 <code>tool_calls</code> 数组，含 <code>id / function.name / function.arguments</code></td></tr>
        <tr><td>结果回填</td><td>user 消息里放 <code>tool_result</code> block，用 <code>tool_use_id</code> 关联</td><td>新增一条 <code>role: "tool"</code> 的消息，用 <code>tool_call_id</code> 关联</td></tr>
        <tr><td>参数格式</td><td><code>input</code> 是已解析的对象</td><td><code>arguments</code> 是 JSON 字符串（要自己 parse）</td></tr>
        <tr><td>是否必须调用</td><td><code>tool_choice</code>：auto / any / tool</td><td><code>tool_choice</code>：auto / required / 指定函数</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 前端同学最容易踩的坑：</strong>OpenAI 的 <code>arguments</code> 是
      <strong>字符串</strong>，需要 <code>JSON.parse</code>，而且模型偶尔会生成不合法 JSON，
      必须 try/catch 并把错误当作 tool_result 回填，让模型重新生成。
    </div>

    <!-- ===== 并行调用 ===== -->
    <h2 class="section-title">⚡ 并行工具调用</h2>
    <div class="section-content">
      <p>如果两个工具之间<strong>没有依赖关系</strong>，模型会在一次回复里同时返回多个调用请求，
      比如同时查订单和查用户信息。你的程序可以并发执行它们，把延迟从「相加」变成「取最大值」。</p>
      <p>反过来，如果第二步依赖第一步的结果（先查订单拿到物流单号、再查物流轨迹），
      就必须串行，模型也会自然地分成两轮。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 并发执行写工具时有副作用：</strong>两个 tool_call 可能同时写同一个资源。
      读操作放心并发，写操作（下单、扣款、发券）建议串行，并做好幂等。
    </div>

    <!-- ===== 设计原则 ===== -->
    <h2 class="section-title">✅ 工具设计原则清单</h2>
    <table class="data-table">
      <thead>
        <tr><th>原则</th><th>为什么</th><th>反例</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>描述要具体</strong></td><td>模型靠描述选工具，含糊就会选错</td><td>「处理订单」——处理什么？怎么处理？</td></tr>
        <tr><td><strong>参数尽量少</strong></td><td>参数越多，模型填错概率越高</td><td>让模型自己传 userId、时间戳、签名</td></tr>
        <tr><td><strong>工具要幂等</strong></td><td>模型可能重试，重复执行不能出事故</td><td>没有幂等键的「扣款」接口</td></tr>
        <tr><td><strong>错误信息要可读</strong></td><td>错误是给模型看的，它能据此自我纠正</td><td>返回 <code>500 Internal Error</code> 模型完全没法改</td></tr>
        <tr><td><strong>别超过 20 个</strong></td><td>工具太多，选择准确率断崖式下跌</td><td>一次性注册 80 个接口</td></tr>
        <tr><td><strong>返回值别太长</strong></td><td>长返回值吃 token、还会淹没关键信息</td><td>把整张表 5000 行塞回去</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ goodVsBadError }}</pre>

    <div class="highlight-box">
      <strong>💡 超过 20 个工具怎么办？</strong>两条路：
      ① <strong>分组</strong>——先让模型选「业务域」，只把该域的工具给它；
      ② 走 <strong>MCP</strong>——把工具做成独立的 Server，按需挂载，还能跨应用复用（第 ⑥ 章细讲）。
    </div>

    <!-- ===== 结构化输出 vs FC ===== -->
    <h2 class="section-title">🆚 结构化输出 vs Function Calling</h2>
    <table class="data-table">
      <thead>
        <tr><th>对比项</th><th>结构化输出 Structured Output</th><th>Function Calling</th></tr>
      </thead>
      <tbody>
        <tr><td>目标</td><td>让模型<strong>按固定格式吐数据</strong></td><td>让模型<strong>决定要不要动手、动哪只手</strong></td></tr>
        <tr><td>典型用法</td><td>把用户反馈分类成 JSON、抽字段</td><td>查订单、发邮件、跑 SQL</td></tr>
        <tr><td>谁执行</td><td>没人执行，结果你自己用</td><td>你的代码执行工具，再把结果回填</td></tr>
        <tr><td>是否循环</td><td>一次调用结束</td><td>可能循环多轮</td></tr>
        <tr><td>本质</td><td>约束输出格式</td><td>约束输出格式 + 建立「调用意图」协议</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🧠 一句话分清：</strong>结构化输出是「<strong>你只说，别动手</strong>」，
      Function Calling 是「<strong>你说了，我来动手</strong>」。
      前者用于数据抽取，后者用于自动执行任务。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 手写一个 Function Calling 运行时</h2>
    <div class="section-content">
      <p>下面这个 sim 把 Function Calling 的完整链路实现了出来：工具注册表、schema 校验、
      tool_calls 执行、tool_result 回填、多轮循环。你会看到：
      <strong>① 模型一次并行调两个工具；② 模型参数写错后，靠工具返回的错误信息自我纠正；③ 全部搞定后给出最终答案。</strong></p>
    </div>

    <CodeRunner :initial-code="fcRuntime" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🏢 现实中拿它解决什么问题</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>工具清单</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>电商客服</strong></td><td>query_order / query_logistics / cancel_order / issue_coupon</td></tr>
        <tr><td><strong>办公助手</strong></td><td>send_email / create_calendar_event / search_docs</td></tr>
        <tr><td><strong>数据分析</strong></td><td>get_table_schema / run_sql（只读账号 + 行数限制 + 超时保护）</td></tr>
        <tr><td><strong>内部系统操作</strong></td><td>调公司内部 API：开通权限、发起审批、查工单</td></tr>
        <tr><td><strong>代码执行沙箱</strong></td><td>run_python / run_shell —— 威力最大也最危险，必须容器隔离 + 白名单</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 安全红线：</strong>工具是 Agent 唯一的「手脚」，也是最危险的入口。
      凡是<strong>写操作、花钱、对外发送、执行命令</strong>的工具，必须做：
      参数白名单校验（别让 SQL 工具跑 DROP TABLE）、权限隔离（用只读账号）、
      人工审批（高风险动作先弹确认）、审计日志（谁在什么时候调了什么）。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>模型只「下单」不「做菜」——
      Function Calling 的本质是让模型输出<strong>结构化的调用意图</strong>；
      链路是 <strong>schema → tool_use → 本地执行 → tool_result → 再问模型</strong>，循环到不再调工具为止；
      <strong>description 就是模型的 API 文档，写得越具体，调用越准</strong>；
      错误信息要写给人（模型）看得懂的样子。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 一轮工具调用：纵向步骤轨道（两块合并为一条 6 步链路）
const fcSteps = [
  { title: '定义工具 schema', desc: 'name + description + 参数', tone: 'done' },
  { title: '用户提问', desc: '连同工具一起发给模型', tone: 'wait' },
  { title: '模型返回 tool_use', desc: '结构化调用意图', tone: 'done' },
  { title: '本地执行工具', desc: '你的代码真正动手', tone: 'wait' },
  { title: '结果回填 tool_result', desc: '塞回对话历史', tone: 'done' },
  { title: '模型生成回答', desc: '还会调工具？继续循环', tone: 'wait' },
]

const stepY = (i: number) => 56 + i * 74
const fcTrackH = 56 + (fcSteps.length - 1) * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  done: { dot: '#16a34a', title: '#166534' },
  wait: { dot: '#7c3aed', title: '#5b21b6' },
}

const toolRoundTrip = `【请求 1】带上工具定义 + 用户问题
  POST /v1/messages
  {
    "tools": [ { "name": "query_order", ... } ],
    "messages": [ { "role": "user", "content": "订单 A1001 到哪了？" } ]
  }

【响应 1】模型不返回文字，返回一个工具调用请求
  { "stop_reason": "tool_use",
    "content": [
      { "type": "tool_use", "id": "call_1",
        "name": "query_order", "input": { "orderId": "A1001" } }
    ] }

【你的程序】执行本地函数 query_order("A1001") -> { status: "已发货" }

【请求 2】把工具结果追加进对话，再问一次
  {
    "tools": [ ...同样的工具定义... ],
    "messages": [
      { "role": "user",      "content": "订单 A1001 到哪了？" },
      { "role": "assistant", "content": [ { "type": "tool_use", "id": "call_1", ... } ] },
      { "role": "user",      "content": [
          { "type": "tool_result", "tool_use_id": "call_1",
            "content": "{\\"status\\":\\"已发货\\"}" } ] }
    ]
  }

【响应 2】这次没有 tool_use 了 —— 循环终止，拿到最终回答
  { "stop_reason": "end_turn",
    "content": [ { "type": "text", "content": "你的订单 A1001 已经发货啦～" } ] }

注意：每轮请求都要重新带上完整工具定义（模型不记得上一轮），
     这是 prompt caching 要解决的问题，也是 MCP 想省掉的重复劳动。`

const toolSchema = `{
  "name": "query_order",
  "description": "根据订单号查询订单的状态、金额和物流单号。当用户询问『我的订单到哪了』、
                   『订单发货了吗』『订单是什么状态』时使用。参数必须是订单号，
                  不要用它查商品库存或用户信息。",
  "input_schema": {
    "type": "object",
    "properties": {
      "orderId": {
        "type": "string",
        "description": "订单号，格式为大写字母 + 数字，例如 A1001、B2043"
      },
      "withLogistics": {
        "type": "boolean",
        "description": "是否同时返回物流轨迹，默认 false。只有用户明确想看物流详情时才传 true"
      }
    },
    "required": ["orderId"]
  }
}

// 三个要点：
// 1. description 里写清「什么时候用 / 什么时候不用 / 参数长什么样」
// 2. required 只放真正必需的字段，可选参数一律标 required 会让模型乱填
// 3. 参数越少越好，能从上下文推断的就别让模型传（比如 userId 由后端注入）`

const goodVsBadError = `// ❌ 差劲的错误返回：模型看不懂，只能瞎猜或者放弃
{ "error": "500 Internal Server Error" }

// ✅ 好用的错误返回：模型看完就知道怎么改
{
  "error": "参数 orderId 格式不对。必须是大写字母 + 数字，例如 A1001。
            你刚才传的是 'a-1001'，请转换格式后重试。"
}

// ✅ 更好的做法：把错误也当成正常的 tool_result 回填，让循环继续
//    模型下一轮大概率会自己改对参数，不需要人工介入
{
  "role": "tool", "name": "query_order",
  "result": { "error": "订单号 'a-1001' 不存在，可用订单号示例：A1001、A1002" }
}`

const fcRuntime = `// ==================== 1. 工具注册表 ====================
// schema 是给模型看的说明书，run 是真正执行的代码。两者放在一起管理
const toolRegistry = {
  query_order: {
    schema: {
      name: 'query_order',
      description: '根据订单号查询订单状态。用户问「我的订单到哪了」时使用',
      parameters: {
        type: 'object',
        properties: { orderId: { type: 'string', description: '订单号，如 A1001' } },
        required: ['orderId']
      }
    },
    run: function (args) {
      const db = { A1001: { orderId: 'A1001', status: '已发货', amount: 199, promisedArrival: '昨天' } }
      return db[args.orderId] || { error: '订单号 ' + args.orderId + ' 不存在，示例订单号：A1001' }
    }
  },

  get_customer: {
    schema: {
      name: 'get_customer',
      description: '查询客户的等级和累计消费，用于判断补偿标准',
      parameters: {
        type: 'object',
        properties: { userId: { type: 'string', description: '用户 ID，如 U88' } },
        required: ['userId']
      }
    },
    run: function (args) {
      return { userId: args.userId, level: '黄金会员', totalSpent: 8620 }
    }
  },

  query_logistics: {
    schema: {
      name: 'query_logistics',
      description: '查询物流轨迹。必须先知道订单号，且订单已发货时才用',
      parameters: {
        type: 'object',
        properties: { orderId: { type: 'string', description: '订单号，如 A1001' } },
        required: ['orderId']
      }
    },
    run: function (args) {
      return { orderId: args.orderId, lastEvent: '杭州转运中心 异常滞留 36 小时', delayed: true }
    }
  },

  issue_coupon: {
    schema: {
      name: 'issue_coupon',
      description: '给用户发放补偿券。只有确认服务异常后才能调用',
      parameters: {
        type: 'object',
        properties: {
          userId: { type: 'string', description: '用户 ID' },
          amount: { type: 'number', description: '券面额（元）' }
        },
        required: ['userId', 'amount']
      }
    },
    run: function (args) {
      return { userId: args.userId, coupon: args.amount + ' 元无门槛券', status: '发放成功' }
    }
  }
}

// ==================== 2. 工具执行器（带 schema 校验）====================
// 真实框架里这一步叫「参数校验 + 分发」，出错了也返回结果而不是抛异常
function executeToolCall(call) {
  const tool = toolRegistry[call.name]
  if (!tool) {
    return { error: '未知工具 ' + call.name + '。可用工具：' + Object.keys(toolRegistry).join('、') }
  }
  const props = tool.schema.parameters.properties
  const required = tool.schema.parameters.required

  for (const key of Object.keys(call.args)) {
    if (!(key in props)) {
      return { error: '参数 ' + key + ' 不被接受。' + call.name + ' 只接受：' + Object.keys(props).join('、') }
    }
  }
  for (const key of required) {
    if (!(key in call.args)) {
      return { error: '缺少必填参数 ' + key + '。' + call.name + ' 需要：' + required.join('、') }
    }
  }
  return tool.run(call.args)
}

// ==================== 3. 假模型 ====================
// 真实项目里这里是 await client.messages.create({ tools, messages })
// 这里按「历史里已经有哪些工具结果」来模拟模型的决策，行为模式和真模型一致
function fakeLLM(transcript) {
  const toolMsgs = transcript.filter(function (m) { return m.role === 'tool' })
  const names = toolMsgs.map(function (m) { return m.name })
  const last = toolMsgs[toolMsgs.length - 1]
  const has = function (n) { return names.indexOf(n) >= 0 }

  // ① 什么都不知道 -> 并行调两个互不依赖的工具
  if (!has('query_order')) {
    return { toolCalls: [
      { id: 'call_1', name: 'query_order', args: { orderId: 'A1001' } },
      { id: 'call_2', name: 'get_customer', args: { userId: 'U88' } }
    ] }
  }

  // ② 上一条工具结果报错了 -> 读错误信息，自我纠正后重试
  if (last && last.result && last.result.error) {
    return { toolCalls: [ { id: 'call_4', name: 'query_logistics', args: { orderId: 'A1001' } } ] }
  }

  // ③ 故意把参数名写错（模拟真实模型偶尔的失误，看运行时怎么兜）
  if (!has('query_logistics')) {
    return { toolCalls: [ { id: 'call_3', name: 'query_logistics', args: { order_id: 'A1001' } } ] }
  }

  // ④ 确认超时了 -> 按补偿规则发券
  if (!has('issue_coupon')) {
    return { toolCalls: [ { id: 'call_5', name: 'issue_coupon', args: { userId: 'U88', amount: 10 } } ] }
  }

  // ⑤ 信息齐了，不再返回 tool_calls —— 这就是循环的终止信号
  return {
    text: '订单 A1001 已发货，物流在杭州转运中心异常滞留 36 小时。' +
          '已为黄金会员 U88 发放 10 元无门槛补偿券。'
  }
}

// ==================== 4. 主循环 ====================
const transcript = [ { role: 'user', content: '帮我查下订单 A1001 的物流，如果超时了给客户发张补偿券' } ]

log('用户：' + transcript[0].content)
log('已注册工具：' + Object.keys(toolRegistry).join('、'))
log('')

for (let turn = 1; turn <= 8; turn++) {
  const reply = fakeLLM(transcript)

  if (!reply.toolCalls) {
    log('———— 第 ' + turn + ' 轮：模型没有请求任何工具 ————')
    transcript.push({ role: 'assistant', content: reply.text })
    log('✅ 最终回答：' + reply.text)
    break
  }

  transcript.push({ role: 'assistant', tool_calls: reply.toolCalls })
  log('———— 第 ' + turn + ' 轮：模型请求调用 ' + reply.toolCalls.length + ' 个工具' +
      (reply.toolCalls.length > 1 ? '（并行）' : '') + ' ————')

  for (const call of reply.toolCalls) {
    log('  🔧 ' + call.name + '(' + JSON.stringify(call.args) + ')')
    const result = executeToolCall(call)
    transcript.push({ role: 'tool', name: call.name, result: result })
    if (result.error) {
      logError('  👀 tool_result: ' + JSON.stringify(result))
    } else {
      log('  👀 tool_result: ' + JSON.stringify(result))
    }
  }
  log('')
  await delay(120)   // 模拟一次网络往返，让日志节奏更像真实调用
}

log('')
logSuccess('注意第 2 轮：模型把参数名写成了 order_id，运行时回了一条可读的错误，' +
           '模型第 3 轮自己就改回 orderId 了 —— 这就是「错误信息要写给模型看」的价值')`
</script>
