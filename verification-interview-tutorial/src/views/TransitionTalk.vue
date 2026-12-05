<template>
  <div>
    <h1 class="page-title">⑥ 开发转验证 · 统一应答话术库</h1>
    <p class="page-subtitle">把「我没做过测试」翻译成「我能把验证做得更工程化」</p>

    <h2 class="section-title">🎯 回答总原则</h2>
    <div class="section-content">
      <p>开发转验证的面试，面试官心里通常有三个疑问：<strong>动机真不真、能力够不够、短板补不补得上。</strong>
      所有回答都围绕这三件事，不要跑偏。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 350"
        role="img"
        aria-label="开发转验证应答公式：承认、迁移、证据、计划四步"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="350" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="talkY(0)"
          x2="52"
          :y2="talkY(talkSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in talkSteps" :key="step.num">
          <rect
            x="88"
            :y="talkY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="talkY(i) - 31" width="6" height="62" rx="3" fill="#cf0a2c" />
          <circle cx="52" :cy="talkY(i)" r="18" fill="#cf0a2c" />
          <text
            x="52"
            :y="talkY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="talkY(i) - 9"
            dominant-baseline="central"
            fill="#9f1239"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="talkY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p><strong>承认：</strong>不回避「专职测试经验少」，越坦诚越可信。</p>
      <p><strong>迁移：</strong>把开发能力逐条映射到验证场景，不要只说「我学习能力强」。</p>
      <p><strong>证据：</strong>举一个你实际做过的接口回归、脚本、日志分析、故障注入或影响面分析。</p>
      <p><strong>计划：</strong>说清楚前 3~6 个月怎么补业务、补测试体系、补自动化。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 三条底线：</strong>
      不贬低测试；不贬低前公司/前岗位；不编造没做过的测试经历。
      面试官可以接受「没做过」，但不能接受「不真诚」。
    </div>

    <h2 class="section-title">🗣️ 核心故事：为什么转验证</h2>

    <h3>30 秒版（自我介绍或开场用）</h3>
    <div class="highlight-box">
      「我是 3 年全栈开发，前后端、服务、Linux、数据库和脚本都做过。做开发时我发现，很多线上问题不是功能写不出来，
      而是边界、异常、依赖和并发没有被验证到。我开始用脚本做接口回归、日志分析和故障注入，发现这类工作更能发挥我的优势。
      核心网集成验证复杂度高，需要懂代码、懂接口、能写自动化的人，所以我想把验证作为长期方向。」
    </div>

    <h3>2 分钟版（STAR 展开）</h3>
    <div class="section-content">
      <p><strong>Situation：</strong>在一次全栈项目里，一个接口在测试环境正常，但线上偶发超时和数据不一致。</p>
      <p><strong>Task：</strong>我负责定位问题，并想办法避免同类问题再次发生。</p>
      <p><strong>Action：</strong>我沿着调用链查日志和链路，发现是下游超时后重试导致的状态不一致；
      我写了一个脚本模拟延迟和重复请求来复现，补了接口异常用例，并把关键回归做成自动化。</p>
      <p><strong>Result：</strong>问题定位时间从半天缩短到半小时，回归从手工一天压到十几分钟；
      我也因此意识到，验证不是「点一遍」，而是设计风险场景并把它工程化。</p>
    </div>

    <div class="highlight-box success">
      <strong>这个故事的作用：</strong>
      它同时证明了三件事：你会开发、你会用开发能力做验证、你理解验证的价值。
      面试官再问「为什么转验证」时，你就有事实支撑，而不是空谈兴趣。
    </div>

    <h2 class="section-title">🔗 优势映射：开发能力怎么变成验证价值</h2>
    <div class="section-content">
      <p>被问「你有什么优势」时，按这张表挑 2~3 条讲，不要一口气背完。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>验证价值</th><th>一句话话术</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>读源码/调用链</td>
          <td>影响面分析、灰盒用例、精准回归</td>
          <td>「我能从代码变更推导影响面，而不是全量重跑。」</td>
        </tr>
        <tr>
          <td>接口开发</td>
          <td>契约、参数、错误码、幂等、并发</td>
          <td>「我知道接口最容易出问题的地方在哪。」</td>
        </tr>
        <tr>
          <td>后端服务</td>
          <td>超时、重试、连接池、日志、trace</td>
          <td>「我能设计故障注入，验证系统在异常下是否可控。」</td>
        </tr>
        <tr>
          <td>Linux/脚本</td>
          <td>搭环境、造数据、抓日志、自动化</td>
          <td>「我能自己把一条链路自动化起来。」</td>
        </tr>
        <tr>
          <td>数据库</td>
          <td>数据一致性、事务、测试数据构造</td>
          <td>「我不只看接口返回，还会校验数据落库和上下文。」</td>
        </tr>
        <tr>
          <td>前端/端到端</td>
          <td>用户场景、全链路、前后端边界</td>
          <td>「我能补端到端场景，定位前后端边界问题。」</td>
        </tr>
        <tr>
          <td>架构理解</td>
          <td>风险预判、非功能测试、回退设计</td>
          <td>「我能在设计阶段提出可测试性和风险点。」</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🕳️ 短板怎么答：没有传统测试体系经验</h2>
    <div class="section-content">
      <p>这道题不要躲。越躲越显得心虚。用「承认 + 已补 + 证据 + 计划」四段式：</p>
    </div>

    <div class="highlight-box">
      「我确实没有在专职测试团队完整跑过 V 模型，这是我需要补的。
      但我系统补了测试设计、测试评估和自动化三块：知道等价类、边界值、判定表、状态迁移怎么用，
      也知道准出门禁、缺陷分析和风险矩阵怎么看。
      在项目里我用这些方法做过接口异常用例、故障注入和回归脚本。
      如果入职，我希望前三个月先把核心网业务和现有验证体系吃透，半年内独立负责一个接口或特性的验证。」
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 不要这样说：</strong>
      「测试很简单，我很快就能学会」——既不尊重专业，也没有证据。
      「我什么都能做」——面试官会追问细节，容易翻车。
    </div>

    <h2 class="section-title">💬 高频追问 + 可直接口述的回答</h2>

    <h3>Q1：为什么不做开发了？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「不是逃离开发，而是把开发能力迁移到验证，做我更擅长、也更有长期价值的事。」</p>
      <p><strong>展开：</strong>「我做开发时经常要自己补接口回归、查日志、做故障复现，慢慢发现自己对『系统在异常下会怎样』更感兴趣。
      验证岗位能让我持续用代码能力，同时更系统地看风险和证据。」</p>
      <p><strong>避雷：</strong>「开发太累」「测试轻松」「开发卷不动了」——这些理由会让面试官担心你的稳定性。</p>
    </div>

    <h3>Q2：测试是不是比开发低一等？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「不是。开发和验证是同一个质量目标的两条路径，只是职责不同。」</p>
      <p><strong>展开：</strong>「开发对实现负责，验证对风险和证据负责。核心网这种系统，验证做不好，现网代价远大于开发阶段多写几行代码。
      好的验证工程师需要懂架构、懂接口、懂代码，不是低门槛岗位。」</p>
      <p><strong>避雷：</strong>不要为了讨好面试官过度贬低开发，也不要表现出「勉强来做测试」。</p>
    </div>

    <h3>Q3：你能接受重复执行、点点点吗？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「能接受必要的重复，但我不会停留在手工重复。」</p>
      <p><strong>展开：</strong>「高频、稳定的回归我会沉淀成自动化或 AW，把人的时间留给探索式测试、异常设计和风险评估。
      手工执行是了解系统的一部分，但不应该成为长期的主要工作方式。」</p>
      <p><strong>避雷：</strong>不要说「不能接受，太无聊」；也不要说「我什么都能干」，要体现你会用工程手段减少重复。</p>
    </div>

    <h3>Q4：你没有测试经验，怎么胜任？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「我缺的是专职测试团队经历，不缺口径和方法；我有开发能力，也有项目里的验证证据。」</p>
      <p><strong>展开：</strong>用上一节「短板四段式」回答，最后落到前三个月的学习计划。</p>
      <p><strong>避雷：</strong>不要只说「我可以学」；也不要夸大自己做过完整的测试体系。</p>
    </div>

    <h3>Q5：用一句话说服我，你的优势是什么？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「我能从代码和架构里预判风险，再把验证做成可执行的自动化，而不是只靠手工点。」</p>
      <p><strong>展开：</strong>「读调用链做影响面分析，看参数校验找边界，看异常分支找容错点，看依赖调用找超时和重试；
      然后把这些用例写成脚本或 AW，接进回归。」</p>
      <p><strong>避雷：</strong>不要只说「我学习能力强/抗压能力强」，这些不是岗位优势。</p>
    </div>

    <h3>Q6：未来 3 年怎么规划？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「第一年补业务和体系，第二年做深自动化/AW，第三年能承担版本质量评估。」</p>
      <p><strong>展开：</strong>「第一年吃透核心网业务、接口和现有验证流程，能独立负责一个特性；
      第二年把自动化框架、AW 和稳定性治理做深，提升回归效率；
      第三年希望能对版本质量、风险和准出做判断，带一个小方向。」</p>
      <p><strong>避雷：</strong>不要说「三年后转管理」或「三年后转回开发」；也不要用空泛的「成为专家」。</p>
    </div>

    <h3>Q7：如果让你做 AW 开发，你怎么上手？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「先读规范和现有框架，跑通一条最简用例，再从高频稳定接口开始沉淀 AW。」</p>
      <p><strong>展开：</strong>「我会先看现有 AW 的分层、命名、参数、断言、日志和清理规范；
      然后从注册、会话建立这类高频接口开始，按原子/业务/场景三层拆；
      统一失败信息和数据清理；最后接入 CI，统计稳定性和维护成本。」</p>
      <p><strong>避雷：</strong>不要一上来就说「重写框架」；也不要只讲语言和工具，不讲 AW 设计原则。</p>
    </div>

    <h3>Q8：你怎么看待开发和测试的合作？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「不是对立，是共同对质量负责。」</p>
      <p><strong>展开：</strong>「开发阶段我会尽早介入需求和设计评审，提可测试性、异常场景、日志和 trace；
      测试发现问题时，我会提供最小复现、日志和影响面，帮助开发快速定位，而不是只提一个 bug 单。」</p>
      <p><strong>避雷：</strong>不要说「测试就是给开发找茬」；也不要把开发和测试对立起来。</p>
    </div>

    <h3>Q9：讲一个你遇到过最难的问题。</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>用 STAR，重点讲「怎么定位、怎么验证、怎么防止复发」，不要只讲技术细节。</p>
      <p><strong>示例：</strong>「线上接口偶发超时和数据不一致。我先用日志和链路把范围缩到下游超时后的重试，
      然后写脚本模拟延迟和重复请求复现；修复后补了异常用例和回归自动化，并加了超时和重试的监控。
      结果定位时间从半天降到半小时，同类问题没有再逃逸。」</p>
      <p><strong>避雷：</strong>不要讲一个和验证完全无关的纯业务开发问题；尽量落到定位、复现、验证、预防。</p>
    </div>

    <h3>Q10：为什么选择华为 / 这个岗位？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>「这个岗位的复杂度和工程化程度，正好能用上我的全栈、接口、Linux 和脚本能力。」</p>
      <p><strong>展开：</strong>「核心网集成验证不是纯手工功能测试，要懂接口、流程、脚本和自动化；
      这个岗位明确要写测试脚本和 AW，和我想做的方向一致。我也愿意在上海长期发展。」</p>
      <p><strong>避雷：</strong>不要只说「平台大、稳定」；不要在技术面主动谈薪资；不要对岗位 JD 一无所知。</p>
    </div>

    <h2 class="section-title">🧾 STAR 案例模板</h2>
    <div class="section-content">
      <p>准备 1~2 个案例即可，最好同时覆盖「开发能力 + 验证价值」。每个案例控制在 90 秒内。</p>
    </div>

    <pre class="code-block">{{ starTemplate }}</pre>

    <div class="highlight-box">
      <strong>填案例时优先选：</strong>
      接口异常、线上问题定位、自动化脚本、日志分析、数据一致性、故障注入。
      这些都能自然映射到核心网集成验证。
    </div>

    <h2 class="section-title">🗣️ 10 句必须能脱口而出的话</h2>
    <div class="section-content">
      <p>面试前反复读，直到能自然说出，而不是背课文。</p>
      <p><strong>1.</strong> 我不是从零转测试，我是把开发能力迁移到验证。</p>
      <p><strong>2.</strong> 我能读代码、写脚本、搭环境、从架构预判风险。</p>
      <p><strong>3.</strong> 测试的核心是用有限用例覆盖关键风险。</p>
      <p><strong>4.</strong> 集成验证看接口、时序、数据一致性和异常回退。</p>
      <p><strong>5.</strong> 自动化不是 UI 点点点，接口和流程层性价比最高。</p>
      <p><strong>6.</strong> AW 要分层、参数化、幂等、可观测、失败可诊断。</p>
      <p><strong>7.</strong> 通过率高不等于质量好，要看高风险覆盖和缺陷收敛。</p>
      <p><strong>8.</strong> AI 负责候选集，人负责正确性和风险。</p>
      <p><strong>9.</strong> 我承认测试体系经验少，但我有方法和项目证据。</p>
      <p><strong>10.</strong> 我希望前三个月补齐业务，半年独立负责一个方向。</p>
    </div>

    <h2 class="section-title">🚫 话术雷区</h2>
    <div class="section-content">
      <p><strong>① 贬低测试：</strong>「测试就是点点点」——直接暴露认知错误。</p>
      <p><strong>② 贬低开发：</strong>为了讨好面试官说开发没价值，反而显得不真诚。</p>
      <p><strong>③ 只有态度没有证据：</strong>「我可以学」说三遍，不如讲一个做过的脚本。</p>
      <p><strong>④ 过度承诺：</strong>「我什么都能做」「三个月就能独当一面」——容易被追问翻车。</p>
      <p><strong>⑤ 背模板痕迹太重：</strong>答案要有自己的项目细节，不能全是通用句。</p>
      <p><strong>⑥ 抱怨前公司：</strong>负面情绪会降低可信度。</p>
      <p><strong>⑦ 技术面主动谈薪：</strong>薪资留到 HR 面，技术面先证明价值。</p>
      <p><strong>⑧ 对岗位不了解：</strong>说不出核心网验证和普通功能测试的区别，会很减分。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>
      转岗话术不是「编故事」，而是把真实的开发经历重新组织成验证价值。
      记住四段式：承认 → 迁移 → 证据 → 计划；
      准备一个 30 秒动机、一个 2 分钟 STAR、10 句能脱口而出的话。
    </div>
  </div>
</template>

<script setup lang="ts">
// 应答公式 SVG：纵向步骤轨道
const talkSteps = [
  { num: '1', title: '承认', desc: '不回避「专职测试经验少」，越坦诚越可信' },
  { num: '2', title: '迁移', desc: '把开发能力逐条映射到验证场景' },
  { num: '3', title: '证据', desc: '举一个实际做过的接口回归、脚本或故障注入' },
  { num: '4', title: '计划', desc: '说清楚前 3~6 个月怎么补业务、测试体系、自动化' },
]

const talkY = (i: number) => 60 + i * 76

const starTemplate = `STAR 案例模板（90 秒）

S - Situation（背景）
  什么项目 / 什么系统 / 发生了什么问题
  例：一个接口在测试环境正常，线上偶发超时和数据不一致

T - Task（目标）
  你负责什么 / 要解决什么问题
  例：定位问题，并避免同类问题再次发生

A - Action（动作）
  你怎么定位 / 怎么复现 / 怎么验证 / 怎么预防
  例：查日志和链路 → 缩小到下游超时重试 → 写脚本模拟延迟和重复请求
      → 补异常用例 → 做回归自动化 → 加监控

R - Result（结果）
  量化结果 / 沉淀了什么
  例：定位时间从半天降到半小时；回归从 1 天压到 10 分钟；
      同类问题没有再逃逸；脚本沉淀为团队回归用例

注意：
  · 不要只讲技术细节，要讲“怎么发现、怎么验证、怎么防止复发”
  · 结果尽量量化：时间、覆盖率、缺陷数、回归次数
  · 案例要能自然映射到核心网验证：接口、异常、数据一致性、自动化`
</script>
