<template>
  <div>
    <h1 class="page-title">② 测试设计 ⭐⭐⭐⭐⭐</h1>
    <p class="page-subtitle">从需求、协议和代码里推导用例，而不是拍脑袋点点点</p>

    <h2 class="section-title">🎯 面试官在考什么</h2>
    <div class="section-content">
      <p>面试官不是要你背「等价类、边界值」的定义，而是看你能不能在<strong>信息不完整、时间有限</strong>的情况下，
      把一个复杂的集成流程拆成<strong>有限、有依据、可执行、可评估</strong>的测试集。</p>
      <p>尤其这是<strong>核心网集成与验证</strong>岗位，测试对象不是单个页面，而是网元之间的接口、消息、状态和数据。
      所以回答要体现四个关键词：<strong>建模、覆盖、风险、证据</strong>。</p>
    </div>

    <div class="highlight-box">
      <strong>答题总公式：</strong>
      我先建模，再定覆盖，再排优先级，最后落到可执行的用例和断言。
      模型包括<strong>业务流程、状态机、接口参数</strong>三类；覆盖包括<strong>正常、异常、边界、并发、时序、回退</strong>六个维度；
      优先级按<strong>发生概率 × 影响程度</strong>排。
    </div>

    <h2 class="section-title">🧠 核心知识点：测试设计的本质</h2>
    <div class="section-content">
      <p>测试设计的本质，是在<strong>几乎无限的输入空间</strong>里，用一套可解释的准则选出<strong>最值得测的有限集合</strong>。
      它不是一个动作，而是一条链：</p>
      <p><strong>输入空间 → 抽象模型 → 覆盖准则 → 用例集 → 优先级 → 执行与反馈</strong>。</p>
      <p>开发转验证的优势在这里：你不仅可以从需求建模，还可以从<strong>代码结构</strong>建模。
      你能看到参数校验、异常分支、状态机、依赖调用和超时重试，这些正是缺陷最密集的地方。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>设计层次</th><th>关注点</th><th>产出</th><th>核心网例子</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>业务场景层</td>
          <td>端到端流程是否走通，业务结果是否正确</td>
          <td>场景用例、流程图</td>
          <td>UE 初始注册、PDU 会话建立、切换、去注册</td>
        </tr>
        <tr>
          <td>接口契约层</td>
          <td>消息字段、错误码、时序、超时、重试</td>
          <td>接口用例、消息断言</td>
          <td>N1/N2/N4/N11 消息、PFCP 会话建立、Cause 值</td>
        </tr>
        <tr>
          <td>数据一致性层</td>
          <td>签约数据、会话上下文、计费话单是否一致</td>
          <td>数据校验用例</td>
          <td>AMF/SMF/UPF/UDM 之间的上下文和会话数据</td>
        </tr>
        <tr>
          <td>异常与回退层</td>
          <td>依赖失败、超时、乱序、重复、回滚是否可控</td>
          <td>异常用例、故障注入</td>
          <td>UDM 超时、N4 建链失败、消息重复、主备倒换</td>
        </tr>
        <tr>
          <td>非功能层</td>
          <td>性能、可靠性、安全、兼容性</td>
          <td>专项测试方案</td>
          <td>高并发注册、长时间稳定性、版本兼容、信令风暴</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🧩 四步设计法：可以直接口述的框架 ⭐⭐⭐⭐⭐</h2>
    <div class="section-content">
      <p>这是本章最重要的答题框架。任何「怎么设计测试」的问题，都可以先用这四步定住结构，再展开细节。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 350"
        role="img"
        aria-label="测试设计四步法：拆流程、建模型、定覆盖、排优先级"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="350" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="designY(0)"
          x2="52"
          :y2="designY(designSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in designSteps" :key="step.num">
          <rect
            x="88"
            :y="designY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="designY(i) - 31" width="6" height="62" rx="3" fill="#cf0a2c" />
          <circle cx="52" :cy="designY(i)" r="18" fill="#cf0a2c" />
          <text
            x="52"
            :y="designY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="designY(i) - 9"
            dominant-baseline="central"
            fill="#9f1239"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="designY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">第 1 步：拆流程</div>
        <p>找出参与者、网元、接口、消息和状态。用一张时序图把「谁在什么时候给谁发什么、期望回什么」画清楚。</p>
        <p><strong>关键问题：</strong>这条流程有哪些正常分支？哪些失败分支？哪些超时和重试？哪些状态会变化？</p>
      </div>
      <div class="card">
        <div class="card-title">第 2 步：建模型</div>
        <p>至少建三个模型：<strong>业务流程模型</strong>（时序）、<strong>状态机模型</strong>（注册态/会话态）、<strong>参数模型</strong>（消息字段和取值）。</p>
        <p><strong>开发优势：</strong>可以直接从代码和协议栈里提取模型，而不是只看需求文档。</p>
      </div>
      <div class="card">
        <div class="card-title">第 3 步：定覆盖</div>
        <p>正常路径之外，强制检查六类：<strong>异常输入、边界值、状态非法、依赖失败、时序异常、并发竞争</strong>。</p>
        <p>覆盖不是「每条需求一条用例」，而是<strong>需求、接口、状态、数据、风险</strong>多个维度的交叉覆盖。</p>
      </div>
      <div class="card">
        <div class="card-title">第 4 步：排优先级</div>
        <p>按<strong>发生概率 × 影响程度</strong>排序。核心网里，影响程度要考虑：是否影响多用户、是否影响计费、是否可回退、是否影响现网。</p>
        <p>P0 必测且自动化；P1 重点回归；P2 按版本节奏覆盖。</p>
      </div>
    </div>

    <div class="highlight-box success">
      <strong>口述示范：</strong>
      「拿到一个流程，我会先画时序图，拆出参与网元、关键接口和状态变化；然后建流程、状态机、参数三个模型；
      接着按正常、异常、边界、并发、时序、回退六个维度设计覆盖；最后按风险排 P0/P1/P2，
      并把 P0 做成自动化回归。这样既能保证覆盖有依据，也能解释为什么某些场景先不测。」
    </div>

    <h2 class="section-title">📡 核心网场景：UE 初始注册怎么设计</h2>
    <div class="section-content">
      <p>下面用「UE 初始注册」举例。不要只讲「注册成功」和「注册失败」，要把流程拆到消息和状态层。
      具体接口和字段以项目实际协议版本为准，这里讲的是设计思路。</p>
    </div>

    <pre class="code-block">{{ flowDiagram }}</pre>

    <div class="section-content">
      <p>沿着这条流程，可以按六个维度展开用例：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>典型场景</th><th>断言点（不只看返回码）</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>正常路径</td>
          <td>首次注册、周期注册、重注册</td>
          <td>注册状态、Cause、UE 上下文、下游消息、日志/trace</td>
        </tr>
        <tr>
          <td>异常输入</td>
          <td>必填字段缺失、非法枚举、超长字段、错误标识</td>
          <td>拒绝原因、错误码、是否产生脏数据、是否影响其他用户</td>
        </tr>
        <tr>
          <td>边界值</td>
          <td>最大 UE 数、定时器临界值、最大重试次数</td>
          <td>临界点前后行为是否一致、是否触发保护</td>
        </tr>
        <tr>
          <td>状态异常</td>
          <td>未鉴权直接注册、重复注册、已注册再注册</td>
          <td>状态机是否拒绝非法迁移、上下文是否被覆盖</td>
        </tr>
        <tr>
          <td>依赖异常</td>
          <td>AUSF/UDM 超时、返回错误、连接断开</td>
          <td>超时时间、重试次数、失败 Cause、是否回滚、是否告警</td>
        </tr>
        <tr>
          <td>并发/时序</td>
          <td>多 UE 并发注册、消息乱序、重复消息、延迟到达</td>
          <td>幂等性、资源占用、上下文一致性、是否出现死锁</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 集成验证最容易漏的不是「功能对不对」，而是「异常时系统是否可控」。</strong>
      比如依赖超时后是否释放资源、重复消息是否幂等、失败后上下文是否回滚、主备倒换后会话是否恢复。
      这些点往往只有懂代码和架构的人才会主动去测。
    </div>

    <h2 class="section-title">🧮 参数组合爆炸：全组合 vs Pairwise</h2>
    <div class="section-content">
      <p>接口测试经常遇到多参数组合。7 个参数、每个 3 个取值，全组合是 <code>3^7 = 2187</code> 条，不可能全跑。
      工程上的常用做法是 <strong>Pairwise（两两组合覆盖）</strong>：保证任意两个参数的所有取值组合至少出现一次。</p>
      <p>下面的模拟会真的生成一组 pairwise 用例，并验证是否覆盖了全部两两组合。你可以改参数和取值再运行。</p>
    </div>

    <CodeRunner :initial-code="pairwiseDemo" />

    <div class="highlight-box">
      <strong>怎么在面试里讲：</strong>
      「先做全组合分析，算出爆炸规模；再用 pairwise 或正交表压缩，保证两两覆盖；
      对高风险参数做全组合或三三组合；同时处理约束条件，比如某些取值互斥，不能机械套表。
      最后按风险补充正常路径和异常路径，而不是只追求组合覆盖。」
    </div>

    <h2 class="section-title">🛡️ 异常场景设计：比正常路径更能体现水平</h2>
    <div class="section-content">
      <p>核心网集成验证里，异常场景是区分「会点点点」和「懂系统」的关键。可以按六类系统性展开：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>异常类别</th><th>设计方法</th><th>核心网例子</th><th>要看什么</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>输入异常</td>
          <td>等价类 + 边界值 + 非法枚举</td>
          <td>消息缺必填字段、Cause 非法、标识格式错误</td>
          <td>拒绝是否干净、错误码是否准确、有无脏数据</td>
        </tr>
        <tr>
          <td>时序异常</td>
          <td>乱序、重复、延迟、提前</td>
          <td>重复 Registration Request、响应晚于定时器、消息乱序</td>
          <td>幂等、超时、重传、状态机是否稳定</td>
        </tr>
        <tr>
          <td>状态异常</td>
          <td>状态机非法迁移</td>
          <td>未鉴权就建会话、已释放会话再修改</td>
          <td>是否拒绝、上下文是否被污染</td>
        </tr>
        <tr>
          <td>依赖异常</td>
          <td>故障注入、Mock、断链</td>
          <td>UDM/AUSF 超时、N4 建链失败、数据库不可用</td>
          <td>超时、重试、熔断、回滚、告警</td>
        </tr>
        <tr>
          <td>资源异常</td>
          <td>容量打满、句柄泄漏、内存压力</td>
          <td>并发注册打满、会话表满、连接池耗尽</td>
          <td>保护机制、拒绝策略、恢复能力</td>
        </tr>
        <tr>
          <td>并发异常</td>
          <td>并发同资源、竞争条件</td>
          <td>同一用户并发注册、同一会话并发修改</td>
          <td>锁、幂等、最终一致性、数据竞争</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">💬 高频面试题 + 答题思路</h2>

    <h3>Q1：给你一个核心网接口/流程，你怎么设计测试用例？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>直接用「四步法」：拆流程 → 建模型 → 定覆盖 → 排优先级。
      然后用注册流程举例，讲正常、异常、边界、依赖、并发、回退六类场景，并说明断言不只返回码，还包括状态、上下文、日志和下游消息。</p>
      <p><strong>场景示例：</strong>「以初始注册为例，我会先画 UE-gNB-AMF-AUSF/UDM 的时序，建注册状态机；
      正常测首次/周期/重注册，异常测鉴权失败、签约缺失、UDM 超时、重复消息、并发注册；
      断言注册状态、Cause、UE 上下文、下游消息和 trace。P0 是注册成功和鉴权失败，P1 是超时重试和并发，P2 是边缘字段。」</p>
      <p><strong>避雷：</strong>不要一上来就说「先测正常再测异常」，这等于没设计；也不要说「把需求里的每条都点一遍」。</p>
    </div>

    <h3>Q2：集成测试和系统测试有什么区别？核心网集成验证的重点是什么？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>集成测试关注<strong>模块/网元之间的接口和交互</strong>，系统测试关注<strong>端到端业务和整体质量</strong>。
      核心网集成验证的重点是：接口契约、消息时序、数据一致性、异常回退、版本兼容和性能容量。</p>
      <p><strong>场景示例：</strong>「同样是注册，系统测试看用户能不能注册成功；
      集成测试要看 AMF 和 AUSF/UDM 之间的消息字段、超时、重试和失败后的上下文清理，还要看多网元数据是否一致。」</p>
      <p><strong>避雷：</strong>不要把集成测试说成「联调」；联调是开发阶段把接口调通，集成验证要有系统的用例、断言和准入准出。</p>
    </div>

    <h3>Q3：怎么保证覆盖？覆盖率多少算够？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>覆盖是多维的：需求覆盖、接口/消息覆盖、状态迁移覆盖、数据/边界覆盖、风险覆盖。
      覆盖率是<strong>证据</strong>，不是目标；不同模块按风险定门槛，高风险必须全覆盖，低风险可以抽样。</p>
      <p><strong>场景示例：</strong>「核心网高风险接口我会要求正常/异常/超时/幂等全覆盖；
      普通查询接口可以按等价类和边界值抽样。代码覆盖率只作参考，不能代替接口和场景覆盖。」</p>
      <p><strong>避雷：</strong>不要说「覆盖率 100% 就没有 bug」；也不要说「我们覆盖率一直 80%」却说不出覆盖的是什么。</p>
    </div>

    <h3>Q4：需求不清晰、频繁变更，怎么设计测试？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先固化可测试的验收标准，把假设写下来；用模型驱动设计，需求变了只改模型和受影响用例；
      做变更影响分析，按风险决定回归范围；对不明确的地方列出问题清单，找产品/开发确认。</p>
      <p><strong>场景示例：</strong>「需求只说『支持异常场景』，我会追问：哪些异常、期望什么错误码、是否要回滚、是否要告警。
      把这些变成可断言的验收标准，再设计用例。」</p>
      <p><strong>避雷：</strong>不要抱怨需求不清；也不要在需求没确认时闷头写大量用例，最后全部返工。</p>
    </div>

    <h3>Q5：参数组合太多怎么测？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先算全组合规模，再用 pairwise/正交表压缩；高风险参数做全组合或三三组合；
      处理互斥和依赖约束；最后按风险补充单参数边界和异常路径。</p>
      <p><strong>场景示例：</strong>「7 个参数各 3 个取值是 2187 条，pairwise 可以压到十几条，覆盖全部 189 个两两组合。
      但像鉴权算法、QoS 这种高风险字段，我会单独做全组合或重点组合。」</p>
      <p><strong>避雷：</strong>不要机械套正交表却忽略业务约束；也不要说「组合太多就不测了」。</p>
    </div>

    <h3>Q6：怎么设计异常和容错测试？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>从输入、时序、状态、依赖、资源、并发六类展开；用故障注入、Mock、断链、延迟、重复消息等手段；
      重点验证超时、重试、熔断、回滚、幂等、告警和恢复。</p>
      <p><strong>场景示例：</strong>「我会把 UDM 的响应延迟到超过定时器，观察 AMF 是否按预期重试、是否释放上下文、是否产生重复注册；
      再恢复依赖，验证系统能否自愈。」</p>
      <p><strong>避雷：</strong>不要只测「返回错误码」；异常测试的核心是系统在异常下的<strong>行为是否可控</strong>。</p>
    </div>

    <h3>Q7：你是开发转验证，测试设计上有什么优势？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>优势是能从代码和架构里提取测试模型：读调用链做影响面分析，看参数校验找边界，
      看异常分支找容错点，看依赖调用找超时和重试；还能把这些用例直接写成自动化脚本。</p>
      <p><strong>场景示例：</strong>「我做接口开发时就知道哪些参数最容易出问题，比如空值、超长、重复请求、下游超时。
      转到验证后，我会优先测这些点，而不是只按需求文档点功能。」</p>
      <p><strong>避雷：</strong>不要贬低测试方法；也不要只说「我懂代码」却不落到具体测试设计。</p>
    </div>

    <h2 class="section-title">🕳️ 本章雷区</h2>
    <div class="section-content">
      <p><strong>① 只测 happy path。</strong>正常路径只是入场券，集成验证的价值在异常、边界、时序和回退。</p>
      <p><strong>② 用例没有预期结果和断言。</strong>「执行成功」不是断言；要写清楚看哪个状态、哪个字段、哪个日志。</p>
      <p><strong>③ 把联调当集成测试。</strong>联调是调通，集成验证要有设计、有覆盖、有准出标准。</p>
      <p><strong>④ 只按需求条目覆盖。</strong>需求和代码/接口之间不是一一对应，接口契约、状态迁移、数据一致性都要单独覆盖。</p>
      <p><strong>⑤ 不考虑时序、重试和幂等。</strong>这些是分布式系统缺陷的高发区。</p>
      <p><strong>⑥ 追求用例数量，不排优先级。</strong>用例多不等于覆盖好，风险高的场景必须先测、必须自动化。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>
      测试设计 = 建模 + 覆盖 + 优先级 + 可执行断言。
      记住四步法（拆流程、建模型、定覆盖、排优先级）和六个覆盖维度（正常、异常、边界、并发、时序、回退）。
      答题时一定要落到核心网接口和流程，并说明你如何从代码和架构里预判风险。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 测试设计四步法 SVG：纵向步骤轨道
const designSteps = [
  { num: '1', title: '拆流程', desc: '找出参与者、网元、接口、消息和状态，画出时序' },
  { num: '2', title: '建模型', desc: '业务流程、状态机、参数三个模型' },
  { num: '3', title: '定覆盖', desc: '异常输入、边界、状态非法、依赖、时序、并发' },
  { num: '4', title: '排优先级', desc: '按发生概率 × 影响程度排 P0 / P1 / P2' },
]

const designY = (i: number) => 60 + i * 76

const flowDiagram = `UE 初始注册（简化示意，具体以项目协议版本为准）

  UE            gNB            AMF           AUSF           UDM
   |             |              |              |              |
   |--Registration Request---->|              |              |
   |             |              |--鉴权请求--->|              |
   |             |              |              |--取鉴权向量->|
   |             |              |<--鉴权响应---|              |
   |<--Auth Request--------------|              |              |
   |--Auth Response------------->|              |              |
   |             |              |--签约数据------------------>|
   |             |              |<--签约数据------------------|
   |<--Registration Accept------|              |              |
   |--Registration Complete---->|              |              |

设计时至少拆出：
  1. 参与网元与接口（N1/N2/N11 等）
  2. 每个消息的必填字段、Cause、定时器
  3. UE 注册状态机的合法/非法迁移
  4. 每个依赖失败时的超时、重试、回滚
  5. 成功/失败后需要断言的上下文和数据`

const pairwiseDemo = `// 场景：N4/PFCP 会话建立请求的参数组合（字段名做教学简化）
// 7 个参数 × 3 个取值：全组合 = 3^7 = 2187 条
const params = [
  { name: 'nodeId',   values: ['IPv4', 'IPv6', 'FQDN'] },
  { name: 'pdnType',  values: ['IPv4', 'IPv6', 'IPv4v6'] },
  { name: 'apn',      values: ['正常', '空', '超长'] },
  { name: 'qos',      values: ['默认', '高优先级', '非法'] },
  { name: 'retry',    values: ['0次', '1次', '3次'] },
  { name: 'timer',    values: ['正常', '超时', '临界'] },
  { name: 'charging', values: ['开启', '关闭', '异常'] },
]

const N = params.length
const values = params.map(p => p.values)
const fullCount = values.reduce((n, vs) => n * vs.length, 1)

function pairKey(i, a, j, b) {
  if (i > j) {
    const ti = i; i = j; j = ti
    const ta = a; a = b; b = ta
  }
  return i + '|' + a + '|' + j + '|' + b
}

// 1. 枚举所有“参数对”的取值组合
const allPairs = []
for (let i = 0; i < N; i++) {
  for (let j = i + 1; j < N; j++) {
    for (const a of values[i]) {
      for (const b of values[j]) {
        allPairs.push({ i, j, a, b, key: pairKey(i, a, j, b) })
      }
    }
  }
}

const uncovered = new Set(allPairs.map(p => p.key))
const cases = []

// 2. 贪心生成 pairwise 用例：
//    尝试每个未覆盖组合作为种子，选“覆盖最多”的那一版，避免陷入局部最优
while (uncovered.size > 0) {
  let bestCase = null
  let bestCovered = -1

  for (const seed of allPairs) {
    if (!uncovered.has(seed.key)) continue

    const assignment = new Array(N)
    assignment[seed.i] = seed.a
    assignment[seed.j] = seed.b

    for (let k = 0; k < N; k++) {
      if (assignment[k] !== undefined) continue
      let bestValue = values[k][0]
      let bestScore = -1
      for (const v of values[k]) {
        let score = 0
        for (let m = 0; m < N; m++) {
          if (m === k || assignment[m] === undefined) continue
          if (uncovered.has(pairKey(k, v, m, assignment[m]))) score++
        }
        if (score > bestScore) {
          bestScore = score
          bestValue = v
        }
      }
      assignment[k] = bestValue
    }

    let covered = 0
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        if (uncovered.has(pairKey(i, assignment[i], j, assignment[j]))) covered++
      }
    }
    if (covered > bestCovered) {
      bestCovered = covered
      bestCase = assignment
    }
  }

  cases.push(bestCase)

  // 3. 这条用例覆盖到的所有参数对，从“未覆盖”里删掉
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      uncovered.delete(pairKey(i, bestCase[i], j, bestCase[j]))
    }
  }
}

// 4. 校验：所有两两组合是否都覆盖
const totalPairs = allPairs.length
const coveredPairs = totalPairs - uncovered.size
const pairCount = N * (N - 1) / 2

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('全组合规模：3^7 = ' + fullCount + ' 条')
log('Pairwise 生成：' + cases.length + ' 条')
log('两两组合：' + totalPairs + ' 个（' + pairCount + ' 对参数 × 3×3 种取值）')
log('已覆盖：' + coveredPairs + ' / ' + totalPairs + '（' +
    Math.round(coveredPairs / totalPairs * 100) + '%）')
log('')
const header = params.map(p => p.name).map(n => pad(n, 10)).join('')
log(pad('用例', 7) + header)
log('─'.repeat(7 + 10 * N))
for (let c = 0; c < cases.length; c++) {
  const row = cases[c].map(v => pad(v, 10)).join('')
  log(pad('#' + (c + 1), 7) + row)
}
log('')
log('结论：')
log('  · 2187 条全组合 → ' + cases.length + ' 条 pairwise，规模下降约 ' +
    Math.round(fullCount / cases.length) + ' 倍。')
log('  · 任意两个参数的所有取值组合至少出现一次。')
log('  · 真实项目还要处理约束：互斥、依赖、非法组合不能机械套表；')
log('    高风险字段要做全组合或三三组合，不能只看 pairwise。')`
</script>
