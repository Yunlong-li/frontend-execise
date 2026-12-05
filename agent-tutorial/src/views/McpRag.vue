<template>
  <div>
    <h1 class="page-title">⑥ MCP 与 RAG 实战</h1>
    <p class="page-subtitle">把 Agent 接上外部世界（MCP）和私有知识（RAG）—— 从能演示到能干活</p>

    <!-- ===== MCP ===== -->
    <h2 class="section-title">🔌 MCP 是什么</h2>
    <div class="section-content">
      <p><strong>MCP（Model Context Protocol，模型上下文协议）</strong>是 Anthropic 提出的开放协议，
      解决的问题特别朴素：<strong>「模型怎么统一地接上外部能力」</strong>。</p>
      <p>在 MCP 之前，你每接一个工具都要：写一遍 JSON Schema、写一遍执行函数、
      把这段代码贴在每个应用的提示词里。同一个「查订单」工具，三个 Agent 项目要写三遍。
      MCP 把这件事标准化了——<strong>工具由独立的 Server 提供，任何支持 MCP 的客户端都能即插即用。</strong></p>
    </div>

    <div class="highlight-box">
      <strong>💡 一句话类比：MCP 就是 AI 应用的 USB-C。</strong><br/>
      以前每个设备一个专用接口（每个 Agent 自己写工具）；
      现在统一成 USB-C —— 工具方写一次 Server，Claude Desktop、IDE、你自己的 Agent
      都能插上就用，不用为每个宿主重写一遍。
    </div>

    <h2 class="section-title">🎭 MCP 的三个角色</h2>
    <table class="data-table">
      <thead>
        <tr><th>角色</th><th>是谁</th><th>职责</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Host 宿主</strong></td><td>Claude Desktop、Cursor、你的 Agent 应用</td><td>发起连接、管理会话、把工具暴露给模型</td></tr>
        <tr><td><strong>Client 客户端</strong></td><td>Host 内部为每个 Server 建的一条连接</td><td>和 Server 一对一通信：初始化、列工具、调工具</td></tr>
        <tr><td><strong>Server 服务端</strong></td><td>提供能力的一方（通常是你的代码）</td><td>声明自己有哪些 Tools / Resources / Prompts，并执行它们</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>一个 Host 可以同时连多个 Server（一个查数据库、一个读文件、一个调内部 API），
      每个 Server 对应一个 Client 连接。<strong>Server 完全不知道模型是谁，只按协议应答</strong>——
      这就是它能跨应用复用的原因。</p>
    </div>

    <h2 class="section-title">📦 MCP Server 提供的三种能力</h2>
    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>类比</th><th>谁来触发</th><th>例子</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Tools 工具</strong></td><td>函数 / 动词</td><td>模型决定调用</td><td>query_order、send_email、run_sql</td></tr>
        <tr><td><strong>Resources 资源</strong></td><td>文件 / 名词</td><td>应用或用户选择读取</td><td>一份配置、一篇文档、一张表结构</td></tr>
        <tr><td><strong>Prompts 提示词模板</strong></td><td>预设的斜杠命令</td><td>用户主动选择</td><td>「审查这段代码」的固定提示词</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 Tools 和 Resources 的分界线：</strong>
      Tools 是<strong>「能改变世界、由模型自主决定」</strong>的；
      Resources 是<strong>「只读、由人来挑」</strong>的。
      分清楚这条线，工具权限设计就不会乱。
    </div>

    <div class="section-content">
      <p><strong>传输方式</strong>有两种：<code>stdio</code>（本地进程，Host 直接起一个子进程通信，
      最简单最常用）和 <strong>Streamable HTTP</strong>（远程服务，团队共享一个 Server 时用）。
      本地工具用 stdio，公司内部共享的工具用 HTTP。</p>
    </div>

    <!-- ===== MCP vs FC ===== -->
    <h2 class="section-title">🆚 MCP 和 Function Calling 到底什么关系</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Function Calling</th><th>MCP</th></tr>
      </thead>
      <tbody>
        <tr><td>层次</td><td><strong>底层机制</strong>：模型输出的调用意图</td><td><strong>上层的工具供给协议</strong></td></tr>
        <tr><td>解决的问题</td><td>模型怎么表达「我要调什么、参数是什么」</td><td>工具由谁提供、怎么被发现、怎么跨应用复用</td></tr>
        <tr><td>Schema 谁写</td><td>每个应用自己写，每次请求都要带上</td><td>Server 声明一次，Client 用 <code>list_tools()</code> 自动发现</td></tr>
        <tr><td>换应用</td><td>工具代码要跟着复制粘贴</td><td>换个 Host 照样能连</td></tr>
        <tr><td>关系</td><td colspan="2">MCP 不替代 Function Calling —— <strong>Host 会把 MCP 发现的工具转成 Function Calling 的 schema 交给模型</strong>。底层还是同一套机制，MCP 只是把「工具的来源」标准化了。</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🎯 记住这句就够了：</strong>Function Calling 是「模型说我要调工具」的<strong>语法</strong>；
      MCP 是「工具从哪来、怎么被发现和复用」的<strong>标准插座</strong>。
      有了 MCP，工具不用在每次对话里重新贴 JSON Schema，也不用为每个 Agent 重写一遍。
    </div>

    <div class="highlight-box warning">
      <strong>以下为真实 MCP 代码（Python），浏览器里跑不了，只作展示。</strong>
    </div>

    <pre class="code-block">{{ mcpServerCode }}</pre>

    <pre class="code-block">{{ mcpClientCode }}</pre>

    <pre class="code-block">{{ mcpHostConfig }}</pre>

    <!-- ===== RAG ===== -->
    <h2 class="section-title">📚 RAG：让模型懂你的私有知识</h2>
    <div class="section-content">
      <p><strong>RAG（Retrieval-Augmented Generation，检索增强生成）</strong>要解决三个硬问题：</p>
      <p>① <strong>知识有截止日期</strong>——模型不知道上周发布的制度；<br/>
      ② <strong>不懂你的私有数据</strong>——公司的报销规则、内部 API 文档，它没训练过；<br/>
      ③ <strong>会幻觉</strong>——不知道就瞎编，还编得特别自信。</p>
      <p>RAG 的思路非常直接：<strong>既然模型不知道，那我先去资料库里把相关内容找出来，塞进提示词里再问它。</strong>
      模型不需要「记住」你的知识，它只需要「看着材料回答问题」。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 为什么不是「把文档都塞进提示词」？</strong>
      因为上下文窗口有限、而且按 token 收费。RAG 的价值就是<strong>只把最相关的那几段塞进去</strong>——
      既省钱，又避免无关内容干扰模型判断。
    </div>

    <h2 class="section-title">🔄 RAG 完整流程</h2>

    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + ragTrackH"
        role="img"
        aria-label="RAG 建库流程：文档加载、切分 chunk、Embedding、存向量库"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="ragTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(ragIngest.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in ragIngest" :key="stage.title">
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
        :viewBox="'0 0 960 ' + ragTrackH"
        role="img"
        aria-label="RAG 检索流程：检索 Top-K、Rerank、拼进 prompt、生成回答"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="ragTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(ragQuery.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in ragQuery" :key="stage.title">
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

    <h2 class="section-title">⚙️ 每个环节的工程要点</h2>
    <table class="data-table">
      <thead>
        <tr><th>环节</th><th>关键选择</th><th>踩坑提醒</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>切分 Chunking</strong></td>
          <td>固定长度 / 按语义（段落、标题）/ 重叠窗口（overlap 10%~20%）</td>
          <td>切太碎语义不完整，切太大检索不准。<strong>重叠窗口是性价比最高的技巧</strong>——防止答案刚好被切断在两块之间</td>
        </tr>
        <tr>
          <td><strong>Embedding</strong></td>
          <td>中文场景优先中文/多语模型；本地模型省钱、API 模型省事</td>
          <td>换模型必须<strong>全量重算</strong>向量，不同模型的向量不能混用</td>
        </tr>
        <tr>
          <td><strong>向量库</strong></td>
          <td>FAISS（本地、轻）、Chroma（开发友好）、pgvector（已有 PG 就用它）、Milvus（大规模）</td>
          <td>数据量 < 10 万条时，pgvector 或 Chroma 完全够用，别一上来就上集群</td>
        </tr>
        <tr>
          <td><strong>相似度度量</strong></td>
          <td>余弦相似度（最常用，只看方向不看长度）/ 点积 / 欧氏距离</td>
          <td>归一化之后，余弦和点积是等价的；模型和度量方式要配套选</td>
        </tr>
        <tr>
          <td><strong>Top-K</strong></td>
          <td>K 一般取 3~8</td>
          <td>K 太大 → 噪声进 prompt，模型被带偏；K 太小 → 漏掉关键信息</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🚀 进阶：让 RAG 更准的四招</h2>
    <table class="data-table">
      <thead>
        <tr><th>技巧</th><th>为什么有效</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>混合检索 Hybrid Search</strong></td><td>BM25 关键词检索管「精确匹配」（订单号、错误码、人名），向量检索管「语义相近」。两者合并排序，效果通常明显优于单用一路</td></tr>
        <tr><td><strong>Rerank 重排</strong></td><td>先粗召回 20 条，再用专门的重排模型精排出最相关的 3 条。召回和精排分开做，是工业界标准做法</td></tr>
        <tr><td><strong>查询改写 Query Rewrite</strong></td><td>用户问「这个怎么弄」这种没头没尾的问题，先让模型改写成完整查询再检索</td></tr>
        <tr><td><strong>GraphRAG</strong></td><td>把文档里的实体和关系抽成知识图谱，适合「A 和 B 之间有什么关系」这类需要跨文档推理的问题</td></tr>
      </tbody>
    </table>

    <!-- ===== Agent 记忆 ===== -->
    <h2 class="section-title">🧠 Agent 的记忆：短期 + 长期</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">短期记忆</div>
        <p>就是对话历史。做法：<strong>保留最近 N 轮</strong>（简单粗暴）或
        <strong>把旧对话摘要压缩</strong>（省 token）。窗口有限，必须取舍。</p>
      </div>
      <div class="card">
        <div class="card-title">长期记忆</div>
        <p>把重要事实写进向量库，需要时<strong>用 RAG 召回</strong>。
        「用户上次说他偏好邮件联系」这类信息，就靠它跨会话记住。</p>
      </div>
    </div>

    <div class="highlight-box">
      <strong>💡 一句话记：</strong><strong>短期记忆管「刚才说了什么」，长期记忆管「他是谁、以前发生过什么」。
      长期记忆的实现方式，就是 RAG。</strong>
    </div>

    <!-- ===== 实战架构 ===== -->
    <h2 class="section-title">🏗️ 实战架构：公司文档问答 Agent</h2>

    <pre class="code-block">{{ realArchitecture }}</pre>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 手写一条完整的 RAG 链路</h2>
    <div class="section-content">
      <p>下面从零实现 RAG：<strong>字符双字切分的简易 embedding + 余弦相似度 + Top-K 检索 + 混合检索加分 + 拼 prompt</strong>。
      输入一个问题，你会看到：每块文档的相似度分数、召回了哪几块、以及<strong>最终喂给模型的 prompt 到底长什么样</strong>——
      很多人做了半年 RAG，都没认真看过这段 prompt，而它才是效果的关键。</p>
    </div>

    <CodeRunner :initial-code="ragPipeline" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🏢 现实中拿它解决什么问题</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>MCP 提供什么</th><th>RAG 提供什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>企业知识助手</strong></td><td>查 HR 系统、查工单系统的工具</td><td>制度文档、产品手册的语义检索</td></tr>
        <tr><td><strong>电商售后客服</strong></td><td>查订单/物流/发券的接口</td><td>退换货政策、常见问题库</td></tr>
        <tr><td><strong>研发助手</strong></td><td>读代码仓库、查 CI 状态、提 PR</td><td>内部技术文档、历史故障复盘</td></tr>
        <tr><td><strong>投研分析</strong></td><td>查行情 API、算财务指标</td><td>研报库、公告全文检索</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ RAG 的三个常见幻觉来源：</strong>
      ① <strong>没召回</strong>——该找的资料没检索到，模型只能硬编；<br/>
      ② <strong>召回了无关内容</strong>——K 太大或切分不当，噪声把正确答案挤掉了；<br/>
      ③ <strong>prompt 没约束</strong>——一定要在提示词里写死「<strong>只根据以下资料回答，资料里没有就说「我不知道」</strong>」，
      这句话能挡掉一大半幻觉。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>MCP 是 <strong>AI 应用的 USB-C</strong>，
      三角色 <strong>Host / Client / Server</strong>，三种能力 <strong>Tools / Resources / Prompts</strong>；
      <strong>Function Calling 是机制，MCP 是标准化 + 可复用的工具层</strong>；
      RAG 八步：<strong>加载 → 切分 → Embedding → 存库 → 检索 → Rerank → 拼 prompt → 生成</strong>；
      Agent 的长期记忆，本质上就是 RAG。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// RAG 建库与检索：纵向步骤轨道
const ragIngest = [
  { title: '文档加载', desc: 'PDF / MD / DB', tone: 'done' },
  { title: '切分 chunk', desc: '固定 / 语义 / 重叠', tone: 'wait' },
  { title: 'Embedding', desc: '文本 → 向量', tone: 'done' },
  { title: '存向量库', desc: 'FAISS / Chroma', tone: 'wait' },
]

const ragQuery = [
  { title: '检索 Top-K', desc: '余弦相似度召回', tone: 'done' },
  { title: 'Rerank', desc: '重排更准', tone: 'wait' },
  { title: '拼进 prompt', desc: '资料 + 问题', tone: 'done' },
  { title: '生成回答', desc: '模型基于检索资料作答', tone: 'wait' },
]

const stepY = (i: number) => 56 + i * 74
const ragTrackH = 56 + 3 * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  done: { dot: '#16a34a', title: '#166534' },
  wait: { dot: '#7c3aed', title: '#5b21b6' },
}

const mcpServerCode = `# ===== 真实 MCP Server 代码（Python），浏览器里跑不了，仅供阅读 =====
# 安装：pip install "mcp[cli]"
from mcp.server.fastmcp import FastMCP
import json

mcp = FastMCP("company-tools")     # 给这组工具起个名字

# ---------- ① Tools：模型可以「调」的函数 ----------
@mcp.tool()
def query_order(order_id: str) -> dict:
    """根据订单号查询订单状态。用户问「我的订单到哪了」时使用。
    不要用它查商品库存，那要用 query_stock。"""
    return db.get_order(order_id)

@mcp.tool()
def issue_coupon(user_id: str, amount: float) -> dict:
    """给用户发放补偿券。只有确认服务异常后才能调用。"""
    return coupon_service.issue(user_id, amount)

# ---------- ② Resources：模型可以「读」的数据 ----------
@mcp.resource("config://app")
def get_app_config() -> str:
    """把应用配置作为资源暴露出去（只读，不会改变任何东西）。"""
    return json.dumps(config, ensure_ascii=False)

@mcp.resource("docs://api-reference")
def get_api_doc() -> str:
    """内部 API 文档，模型需要时可以读进来当上下文。"""
    return open("api_reference.md", encoding="utf-8").read()

# ---------- ③ Prompts：预设的提示词模板 ----------
@mcp.prompt()
def review_code(code: str) -> str:
    """代码审查的标准提示词模板，客户端可以直接取用。"""
    return "请审查以下代码，只挑出 bug 和边界问题，不要讲风格：\\n" + code

if __name__ == "__main__":
    mcp.run(transport="stdio")        # 本地用 stdio；团队共享改成 "streamable-http"`

const mcpClientCode = `# ===== Client 侧：怎么发现并调用这些工具（Python 示例）=====
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

params = StdioServerParameters(command="python", args=["server.py"])

async with stdio_client(params) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()

        # ★ 关键：工具是「被发现」的，不是「被硬编码」的
        tools = await session.list_tools()
        for t in tools.tools:
            print(t.name, "->", t.description)      # 这就是模型的工具清单

        # 调用工具
        result = await session.call_tool("query_order", { "order_id": "A1001" })
        print(result.content)

# 换成 TypeScript 的写法（前端同学会用到）：
#   const client = new Client({ name: "my-agent", version: "1.0.0" })
#   const transport = new StdioClientTransport({ command: "python", args: ["server.py"] })
#   await client.connect(transport)
#   const tools = await client.listTools()
#   const result = await client.callTool({ name: "query_order", arguments: { order_id: "A1001" } })

# Host 拿到 tools 之后，把每个 tool 转成 Function Calling 的 schema 交给模型：
#   { "name": t.name, "description": t.description, "input_schema": t.inputSchema }
# 协议不同，底层机制还是 Function Calling —— 这就是两者的关系。`

const mcpHostConfig = `// Claude Desktop / Cursor 这类 Host 的配置：一条 JSON 就接上了
// macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
{
  "mcpServers": {
    "company-tools": {
      "command": "python",
      "args": ["/Users/me/projects/mcp-server/server.py"]
    },
    "company-db": {
      "command": "npx",
      "args": ["-y", "@mycompany/mcp-postgres"],
      "env": { "DATABASE_URL": "postgres://readonly@localhost:5432/app" }
    }
  }
}

// 重启 Host 之后，这两个 Server 的工具就会出现在模型的可调用列表里。
// 同一个 Server 也能被你自己写的 Agent 通过 MCP 客户端连上 ——
// 一份工具代码，多处复用，这就是 MCP 最大的价值。`

const realArchitecture = `公司文档问答 Agent —— 完整架构

   ┌──────────────────────── 用户 ────────────────────────┐
   │  「我上周的差旅费报销走到哪了？顺便说下报销标准」      │
   └───────────────────────────┬──────────────────────────┘
                               ▼
                    ┌─────────────────────┐
                    │   Claude（大脑）     │◄──────────────┐
                    │  决定：要不要检索?   │               │
                    │  要不要调工具?       │               │
                    └──────┬──────┬───────┘               │
              ┌────────────┘      └────────────┐          │
              ▼                                ▼          │
  ┌────────────────────────┐      ┌────────────────────────┐
  │  MCP 工具层            │      │  RAG 检索层            │
  │  · query_reimburse     │      │  · 制度文档库（向量库） │
  │  · query_hr_system     │      │  · 产品手册            │
  │  · send_email          │      │  · 历史工单            │
  └───────────┬────────────┘      └───────────┬────────────┘
              │  查到了：审批中（主管已批）     │  召回：报销标准 3 条
              └────────────┬───────────────────┘
                           ▼
                 ┌─────────────────────┐
                 │  对话记忆            │  短期：最近 10 轮 + 摘要
                 │  （历史 + 长期记忆） │  长期：写进向量库，按需召回
                 └──────────┬──────────┘
                            ▼
                 拼成完整的 prompt 交给模型 → 生成最终回答

  关键点：
  ① MCP 负责「动手」（查系统、发邮件），RAG 负责「知道」（查资料），两者互补
  ② 每一轮循环都是：模型决策 → 调工具/检索 → 结果回填 → 再决策（第①章的 ReAct）
  ③ 高风险工具（send_email、退款）走 interrupt 人工审批（第④章的 checkpointer）
  ④ 全链路 trace 上报，出问题能一眼看出「是没召回，还是工具调错了」`

const ragPipeline = `// ==================== 0. 语料：一个小型「公司制度知识库」====================
// 真实项目里这些就是切分好的 chunk，粒度直接决定检索质量
const documents = [
  '差旅费报销：出差结束后 7 个工作日内提交发票，由直属主管审批。',
  '报销打款：财务审批通过后 3 个工作日内打款到工资卡。',
  '差旅标准：住宿每晚上限 500 元，市内交通实报实销。',
  '年假制度：入职满一年 5 天年假，满三年 10 天，满五年 15 天。',
  '年假申请：需提前 3 个工作日提交，主管审批后生效。',
  '远程办公：每周可远程 2 天，核心会议时间 10:00-16:00 必须在线。',
  '设备申请：笔记本或显示器在 IT 系统提交，审批后 5 个工作日领取。',
  '信息安全：禁止把公司代码上传到公网仓库，违者按违纪处理。'
]

// 真实项目的分词器会处理标点，这里简单粗暴地去掉标点再切词
const PUNCT = '，。？！：；、（）「」· '
function clean(text) {
  let out = ''
  for (const ch of text) {
    if (PUNCT.indexOf(ch) < 0) out += ch
  }
  return out
}

// ==================== 1. Embedding：把文本变成向量 ====================
// 真实项目用 BGE / text-embedding-3 这类模型；这里用「字符双字（bigram）词袋」模拟，
// 原理一样：把文本映射成一串数字，语义越像的两个向量，方向越接近
function toBigrams(text) {
  const s = clean(text)
  const grams = []
  for (let i = 0; i < s.length - 1; i++) grams.push(s.slice(i, i + 2))
  return grams
}

// 用全部文档 + 问题构建词表（真实项目不需要这步，模型自带固定词表）
function buildVocab(texts) {
  const vocab = []
  for (const t of texts) {
    for (const g of toBigrams(t)) {
      if (vocab.indexOf(g) < 0) vocab.push(g)
    }
  }
  return vocab
}

function embed(text, vocab) {
  const vec = new Array(vocab.length).fill(0)
  for (const g of toBigrams(text)) {
    const idx = vocab.indexOf(g)
    if (idx >= 0) vec[idx] += 1        // 词袋：出现一次加一次
  }
  // L2 归一化：让向量只保留「方向」，长度统一，于是余弦相似度 = 点积
  let sum = 0
  for (const v of vec) sum += v * v
  const norm = Math.sqrt(sum) || 1
  return vec.map(function (v) { return v / norm })
}

// ==================== 2. 余弦相似度 ====================
function cosine(a, b) {
  let dot = 0
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i]
  return dot           // 已经归一化过，点积就是余弦相似度
}

// ==================== 3. 混合检索：向量 + 关键词命中 ====================
function keywordHits(query, doc) {
  // 用「查询里的双字词有多少出现在文档里」粗略衡量关键词匹配度（模拟 BM25 那一路）
  const grams = toBigrams(query)
  if (grams.length === 0) return 0
  const target = clean(doc)
  let hit = 0
  for (const g of grams) if (target.indexOf(g) >= 0) hit++
  return hit / grams.length
}

// ==================== 4. 完整 RAG 链路 ====================
function runRag(question, topK, showPrompt) {
  log('【用户问题】' + question)
  log('')

  // --- 建索引（真实项目在离线阶段做一次）---
  const vocab = buildVocab(documents.concat([question]))
  const index = documents.map(function (doc, i) {
    return { id: i, text: doc, vec: embed(doc, vocab) }
  })
  log('语料：' + documents.length + ' 个 chunk，词表 ' + vocab.length + ' 维')
  log('')

  // --- 检索 + 打分 ---
  log('—— 步骤 1：召回 + 打分（向量 0.7 + 关键词 0.3）——')
  const qvec = embed(question, vocab)
  const scored = index.map(function (item) {
    const sim = cosine(qvec, item.vec)
    const kw = keywordHits(question, item.text)
    return { id: item.id, text: item.text, sim: sim, score: sim * 0.7 + kw * 0.3 }
  })
  scored.sort(function (a, b) { return b.score - a.score })   // 从高到低排

  scored.forEach(function (s) {
    const bar = '█'.repeat(Math.max(1, Math.round(s.sim * 40)))
    log('  chunk' + s.id + ' 向量相似度=' + s.sim.toFixed(3) +
        ' 综合=' + s.score.toFixed(3) + ' ' + bar)
  })
  log('  ↑ 相似度的绝对值不用纠结，重要的是排序 —— 真实 embedding 也一样')
  log('')

  // --- Top-K ---
  const topk = scored.slice(0, topK)
  log('—— 步骤 2：取 Top-' + topK + ' 作为上下文 ——')
  topk.forEach(function (s, i) {
    log('  ' + (i + 1) + '. [' + s.score.toFixed(3) + '] ' + s.text)
  })
  const dropped = scored.slice(topK).filter(function (s) { return s.score > 0 })
  if (dropped.length > 0) {
    log('  （被 K 挡在门外的：' + dropped.map(function (s) { return 'chunk' + s.id }).join('、') +
        ' —— K 调大就会把噪声也塞进去）')
  }
  log('')

  if (!showPrompt) { log(''); return topk }

  // --- 拼 prompt ---
  log('—— 步骤 3：拼成最终喂给模型的 prompt ——')
  let prompt = '你是公司内部助手。请只根据下面提供的资料回答问题。' +
               '如果资料里没有相关信息，直接回答「资料中没有相关内容」，不要编造。'
  prompt += '\\n\\n【资料】'
  topk.forEach(function (s, i) {
    prompt += '\\n[' + (i + 1) + ']（相关度 ' + s.score.toFixed(3) + '）' + s.text
  })
  prompt += '\\n\\n【问题】' + question
  prompt += '\\n【回答】'

  log('')
  log(prompt)
  log('')
  return topk
}

await runRag('出差回来怎么报销差旅费？发票交给谁？多久打款？', 3, true)
log('')
log('================================================')
log('')
await runRag('年假能休几天？怎么申请？', 3, false)
log('注意第 3 名 chunk6「设备申请」：它只是因为也含「申请」「审批」就被召回了，')
log('这就是 RAG 里最常见的噪声来源 —— 所以工业界会在粗召回之后再加一层 Rerank 精排。')
log('')
logSuccess('同一个知识库，换个问题召回的就是完全不同的 chunk —— 这就是 RAG 的核心；' +
           '另外注意那段 prompt 里的三件事：① 资料带相关度排序 ② 明确要求「只根据资料回答」' +
           '③ 资料没有就说不知道，这三句话挡掉了 RAG 里最常见的幻觉')`
</script>
