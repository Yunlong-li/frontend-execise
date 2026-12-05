<template>
  <div>
    <h1 class="page-title">① 测试分析 ⭐⭐⭐⭐⭐</h1>
    <p class="page-subtitle">先回答「测什么、为什么测、风险在哪」，再谈用例怎么写</p>

    <h2 class="section-title">🎯 面试官在考什么</h2>
    <div class="section-content">
      <p>很多候选人一被问「怎么做测试」就直接讲用例设计，这跳过了最关键的一步：<strong>测试分析</strong>。
      测试分析是测试设计和测试评估之间的桥梁，它决定了你后面测的方向对不对。</p>
      <p>面试官想确认：你能不能从需求、协议、代码、历史缺陷和现网数据里，<strong>识别测试范围、测试点、风险和依赖</strong>，
      而不是拿到需求就闷头写用例。</p>
    </div>

    <div class="highlight-box">
      <strong>一句话定义：</strong>
      测试分析是对被测对象做<strong>结构化拆解</strong>，输出「测什么、为什么测、风险在哪、先测什么」，
      为测试设计提供可执行的输入。
      它不是写用例，也不是跑测试，而是<strong>在动手之前把问题想清楚</strong>。
    </div>

    <h2 class="section-title">🧠 核心知识点：测试分析 vs 测试设计 vs 测试评估</h2>
    <table class="data-table">
      <thead>
        <tr><th>活动</th><th>核心问题</th><th>典型输入</th><th>典型输出</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>测试分析</strong></td>
          <td>测什么？为什么测？风险在哪？先测什么？</td>
          <td>需求、协议、架构、代码变更、历史缺陷、现网日志</td>
          <td>测试范围、测试点、风险清单、优先级、待确认问题</td>
        </tr>
        <tr>
          <td><strong>测试设计</strong></td>
          <td>怎么把这些测试点变成可执行用例？</td>
          <td>测试点、等价类、边界、状态机、判定表</td>
          <td>用例、数据、预期结果、断言</td>
        </tr>
        <tr>
          <td><strong>测试评估</strong></td>
          <td>测得够不够？结果可不可信？能不能发布？</td>
          <td>执行结果、缺陷、覆盖、风险</td>
          <td>测试报告、准出结论、遗留风险</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong>
      「测试分析」不是把需求文档拆成一条条用例。它更重要的是<strong>识别需求没写、但系统会出问题的地方</strong>：
      异常、时序、并发、依赖失败、回退、版本兼容、数据一致性。
    </div>

    <h2 class="section-title">📥 测试分析的输入与输出</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">输入：从哪里找信息</div>
        <p><strong>需求/规格：</strong>验收标准、业务规则、约束、边界。</p>
        <p><strong>协议/接口：</strong>消息字段、Cause、定时器、重传、状态机。</p>
        <p><strong>架构/代码：</strong>调用链、依赖、配置、数据流、变更 diff。</p>
        <p><strong>历史数据：</strong>历史缺陷、现网事故、日志、trace、监控告警。</p>
        <p><strong>环境/数据：</strong>拓扑、版本、配置差异、测试数据约束。</p>
      </div>
      <div class="card">
        <div class="card-title">输出：分析完要交付什么</div>
        <p><strong>测试范围：</strong>测什么、不测什么、为什么。</p>
        <p><strong>测试点清单：</strong>按功能、接口、状态、异常、非功能分类。</p>
        <p><strong>风险清单：</strong>高/中/低风险项、影响面、发生概率。</p>
        <p><strong>优先级：</strong>P0/P1/P2，先测什么。</p>
        <p><strong>待确认问题：</strong>需求歧义、协议版本、兼容性、数据约束。</p>
        <p><strong>追溯关系：</strong>需求 → 测试点 → 用例 → 缺陷。</p>
      </div>
    </div>

    <h2 class="section-title">🔍 四类核心分析 ⭐⭐⭐⭐⭐</h2>

    <h3>① 需求分析</h3>
    <div class="section-content">
      <p>目标是把「模糊需求」变成「可测试的验收标准」。重点看四件事：</p>
      <p><strong>显式规则：</strong>需求明确写了什么。</p>
      <p><strong>隐式规则：</strong>空值、超长、非法类型、重复请求、权限、并发等没写但必须处理的情况。</p>
      <p><strong>可测试性：</strong>「快速」「稳定」「友好」能不能量化？不能量化就无法断言。</p>
      <p><strong>歧义与冲突：</strong>需求之间是否矛盾？和协议/现有行为是否一致？</p>
    </div>

    <h3>② 接口/协议分析</h3>
    <div class="section-content">
      <p>核心网验证的主战场。不要只看「接口能不能调通」，要分析：</p>
      <p><strong>字段：</strong>必填/可选、类型、枚举、长度、默认值、组合约束。</p>
      <p><strong>错误码/Cause：</strong>成功、参数错误、鉴权失败、资源不足、超时分别怎么返回。</p>
      <p><strong>时序：</strong>消息顺序、请求/响应配对、重传、乱序、延迟。</p>
      <p><strong>状态：</strong>接口调用前后，网元状态和上下文怎么变化。</p>
      <p><strong>幂等：</strong>重复请求、重复消息、重复会话建立会怎样。</p>
    </div>

    <h3>③ 影响面分析</h3>
    <div class="section-content">
      <p>这是开发转验证的最强项。拿到一个代码变更，不要只测改动的函数，要沿着<strong>调用链、接口、数据、配置</strong>扩散：</p>
      <p><strong>代码：</strong>改了哪些文件、函数、分支？有没有公共组件？</p>
      <p><strong>调用链：</strong>谁调用它、它调用谁？上游/下游哪些模块受影响？</p>
      <p><strong>接口：</strong>哪些对外接口、消息字段、Cause 会变？</p>
      <p><strong>数据：</strong>数据库表、缓存、会话上下文、计费话单是否受影响？</p>
      <p><strong>配置/版本：</strong>配置项、兼容性、升级/回滚是否受影响？</p>
    </div>

    <h3>④ 风险 / 缺陷 / 日志分析</h3>
    <div class="section-content">
      <p><strong>历史缺陷：</strong>哪些模块缺陷密集？有没有重复出现的模式？</p>
      <p><strong>现网事故：</strong>过去出过什么问题？为什么没测到？</p>
      <p><strong>日志/trace：</strong>异常模式、超时、重试、错误码分布、慢调用。</p>
      <p><strong>风险排序：</strong>发生概率 × 影响程度。核心网的影响要考虑用户数、计费、现网、可回退性。</p>
    </div>

    <h2 class="section-title">🧩 测试分析五步法：可以直接口述的框架 ⭐⭐⭐⭐⭐</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="测试分析五步法：明确对象、收集输入、建模型、输出测试点、评审闭环"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="analysisY(0)"
          x2="52"
          :y2="analysisY(analysisSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in analysisSteps" :key="step.num">
          <rect
            x="88"
            :y="analysisY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="analysisY(i) - 31" width="6" height="62" rx="3" fill="#cf0a2c" />
          <circle cx="52" :cy="analysisY(i)" r="18" fill="#cf0a2c" />
          <text
            x="52"
            :y="analysisY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="analysisY(i) - 9"
            dominant-baseline="central"
            fill="#9f1239"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="analysisY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>步骤</th><th>做什么</th><th>核心问题</th><th>产出</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>1. 明确对象与目标</td>
          <td>确认版本、特性、接口、验收标准</td>
          <td>这次要验证什么？什么算通过？</td>
          <td>分析范围、目标、边界</td>
        </tr>
        <tr>
          <td>2. 收集输入</td>
          <td>需求、协议、架构、代码 diff、历史缺陷、日志</td>
          <td>信息够不够？哪里不确定？</td>
          <td>输入清单、待确认问题</td>
        </tr>
        <tr>
          <td>3. 建分析模型</td>
          <td>流程、状态、数据、依赖、风险模型</td>
          <td>系统怎么走？哪里可能失败？</td>
          <td>时序图、状态机、依赖图、风险表</td>
        </tr>
        <tr>
          <td>4. 输出测试点与风险</td>
          <td>按功能/接口/异常/非功能分类，排优先级</td>
          <td>测什么？先测什么？为什么？</td>
          <td>测试点清单、风险清单、优先级</td>
        </tr>
        <tr>
          <td>5. 评审与闭环</td>
          <td>和开发/产品/测试评审，补盲区，关联用例</td>
          <td>有没有漏？假设是否成立？</td>
          <td>评审记录、追溯关系、更新后的分析</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>口述示范：</strong>
      「拿到一个特性或变更，我会先明确验证对象和验收标准；然后收集需求、协议、代码 diff、历史缺陷和日志；
      接着建流程、状态、依赖和风险模型；再输出测试点、风险清单和 P0/P1/P2 优先级；
      最后和开发、产品评审，把不确定的假设和问题闭环。测试设计是在这个输出上再做用例。」
    </div>

    <h2 class="section-title">📡 核心网场景：N4 会话管理变更怎么分析</h2>
    <div class="section-content">
      <p>假设 SMF 的会话管理模块有变更，涉及 N4 接口和计费。不要只回归「会话建立成功」，
      要按四类分析展开：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>分析类型</th><th>分析内容</th><th>输出</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>需求分析</td>
          <td>本次变更改变了什么行为？验收标准是什么？旧会话是否兼容？</td>
          <td>变更点、验收标准、兼容性假设</td>
        </tr>
        <tr>
          <td>接口/协议分析</td>
          <td>N4 消息字段、Cause、定时器、重传、会话状态是否变化？</td>
          <td>接口测试点、异常 Cause、超时/幂等场景</td>
        </tr>
        <tr>
          <td>影响面分析</td>
          <td>SMF → UPF / 计费 / 会话上下文 / 现网存量会话是否受影响？</td>
          <td>受影响模块、接口、流程、回归范围</td>
        </tr>
        <tr>
          <td>风险/缺陷/日志分析</td>
          <td>历史会话类缺陷、超时、上下文泄漏、计费不一致是否集中在这些模块？</td>
          <td>高风险模块、P0/P1 优先级、重点断言</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>面试时的加分点：</strong>
      不要只说「回归会话建立」。要说清楚：<strong>为什么</strong>这次变更会影响计费/存量会话/回退，
      <strong>哪些</strong>接口和流程受影响，<strong>哪些</strong>高风险点必须 P0 覆盖。
      这就是测试分析和「按需求点一遍」的区别。
    </div>

    <h2 class="section-title">🧪 模拟：变更影响面分析与风险排序</h2>
    <div class="section-content">
      <p>下面模拟一次「SMF 会话管理模块变更」的测试分析：从变更模块出发，沿调用图计算影响面，
      结合历史缺陷、变更规模、复杂度和业务影响算风险分，最后输出测试点、回归范围和待确认问题。</p>
      <p>重点看：<strong>影响面是算出来的，不是拍脑袋列的；优先级是按风险排的，不是按需求顺序排的。</strong></p>
    </div>

    <CodeRunner :initial-code="analysisDemo" />

    <div class="highlight-box">
      <strong>怎么在面试里讲这个模拟：</strong>
      「我会先列出变更模块和调用图，算传递依赖；再看这些模块暴露了哪些接口、支撑哪些业务流程；
      然后结合历史缺陷和业务影响算风险，高风险模块优先回归；
      最后输出测试点、回归范围和待确认问题，和开发/产品评审。」
    </div>

    <h2 class="section-title">💬 高频面试题 + 答题思路</h2>

    <h3>Q1：你怎么做测试分析？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>直接背五步法：明确对象 → 收集输入 → 建模型 → 输出测试点和风险 → 评审闭环。
      再补四类分析：需求、接口/协议、影响面、风险/缺陷/日志。</p>
      <p><strong>场景示例：</strong>「以 N4 会话管理变更为例，我会先确认变更点和验收标准，
      再收集协议、代码 diff、历史缺陷和日志；建调用链和会话状态模型；
      输出正常、异常、超时、并发、回退测试点，按影响面排 P0/P1/P2；最后和开发、产品评审兼容性和回滚假设。」</p>
      <p><strong>避雷：</strong>不要一上来就讲等价类、边界值；那是测试设计，不是测试分析。</p>
    </div>

    <h3>Q2：测试分析和测试设计有什么区别？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>分析回答「测什么、为什么测、风险在哪」；设计回答「怎么把这些测试点变成可执行用例」。
      分析是输入，设计是加工，评估是输出判断。</p>
      <p><strong>场景示例：</strong>「分析阶段我会识别出『N4 建链超时后要回滚会话』这个测试点；
      设计阶段才决定用等价类、边界值还是状态迁移来生成具体用例和数据。」</p>
      <p><strong>避雷：</strong>不要把两者混为一谈；也不要说「分析就是写用例」。 </p>
    </div>

    <h3>Q3：需求不清晰、信息不全，怎么做分析？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先列出假设和问题清单；用协议、代码、历史行为作为补充依据；
      按风险优先覆盖不确定的地方；把未确认项标出来，和产品/开发评审闭环。</p>
      <p><strong>场景示例：</strong>「需求只说『支持异常场景』，我会追问：哪些异常、期望什么 Cause、是否回滚、是否告警；
      如果暂时没有答案，我先按协议默认行为和最高风险场景设计，并标注假设。」</p>
      <p><strong>避雷：</strong>不要闷头猜；也不要把「需求没写」当成不测的理由。</p>
    </div>

    <h3>Q4：怎么识别高风险模块？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>风险 = 发生概率 × 影响程度。概率看变更规模、复杂度、历史缺陷、依赖数量；
      影响看用户数、计费、现网、是否可回退、是否影响主流程。</p>
      <p><strong>场景示例：</strong>「会话管理模块变更大、历史缺陷多、影响计费和存量会话，我会定为 P0；
      一个边缘查询字段可以定为 P2。」</p>
      <p><strong>避雷：</strong>不要只按模块大小排；也不要所有模块都标 P0。</p>
    </div>

    <h3>Q5：代码变更怎么做影响面分析？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>看 diff → 找调用链 → 找接口/消息 → 找数据/配置 → 找依赖 → 定回归范围。
      开发背景在这里是优势。</p>
      <p><strong>场景示例：</strong>「这次改了会话管理的一个公共函数，我沿着调用图找到 N4 编解码、计费和 UPF 适配层，
      再确认它们暴露的接口和业务流程，回归范围就出来了，而不是全量重跑。」</p>
      <p><strong>避雷：</strong>不要只看改动文件本身；也不要说「全量回归最保险」却不考虑成本。</p>
    </div>

    <h3>Q6：怎么用历史缺陷和日志做分析？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>历史缺陷做聚类：哪些模块、哪些类型、是否重复；日志找异常模式：超时、重试、错误码、慢调用；
      把模式转成测试点和断言。</p>
      <p><strong>场景示例：</strong>「如果历史缺陷集中在会话超时后的上下文清理，我会重点设计超时、重试、回滚用例，
      并断言上下文和资源是否释放。」</p>
      <p><strong>避雷：</strong>不要把日志只当排障工具；日志也是测试分析的输入。</p>
    </div>

    <h3>Q7：开发转验证，测试分析上有什么优势？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>能读代码和调用链，影响面分析更准；懂接口和异常分支，能预判失败模式；
      能看日志/trace，定位问题更快；能把分析结果直接转成自动化。</p>
      <p><strong>场景示例：</strong>「我做接口开发时就知道哪些参数、超时和并发最容易出问题，
      所以分析时不会只按需求文档列测试点，而是会从代码和依赖里找风险。」</p>
      <p><strong>避雷：</strong>不要只说「我懂代码」；要落到具体的分析方法和输出。</p>
    </div>

    <h2 class="section-title">🕳️ 本章雷区</h2>
    <div class="section-content">
      <p><strong>① 把测试分析当成写用例。</strong>分析是识别测试点和风险，不是直接产出用例。</p>
      <p><strong>② 只看需求文档。</strong>协议、代码、架构、历史缺陷、日志都是分析输入。</p>
      <p><strong>③ 不做影响面分析。</strong>只测改动点，漏掉上下游和存量数据。</p>
      <p><strong>④ 不排风险优先级。</strong>所有测试点平铺，资源不够时先砍掉高风险的。</p>
      <p><strong>⑤ 没有输出和评审。</strong>分析停留在脑子里，无法追溯、无法复用。</p>
      <p><strong>⑥ 过度分析。</strong>在低风险模块上花太多时间，影响整体进度。</p>
      <p><strong>⑦ 忽略兼容性和回退。</strong>核心网版本变更必须分析存量数据、升级和回滚。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>
      测试分析 = 明确对象 + 收集输入 + 建模型 + 输出测试点/风险 + 评审闭环。
      记住四类分析：需求、接口/协议、影响面、风险/缺陷/日志。
      答题时先讲「测什么、为什么测、风险在哪」，再讲测试设计，顺序不要反。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 测试分析五步法 SVG：纵向步骤轨道
const analysisSteps = [
  { num: '1', title: '明确对象与目标', desc: '确认版本、特性、接口、验收标准，划清分析边界' },
  { num: '2', title: '收集输入', desc: '需求、协议、架构、代码 diff、历史缺陷、日志' },
  { num: '3', title: '建分析模型', desc: '流程、状态、数据、依赖、风险五类模型' },
  { num: '4', title: '输出测试点与风险', desc: '按功能 / 接口 / 异常 / 非功能分类，排优先级' },
  { num: '5', title: '评审与闭环', desc: '和开发、产品、测试评审，补盲区，关联用例' },
]

const analysisY = (i: number) => 60 + i * 76

const analysisDemo = `// ===== 变更影响面 + 风险排序（教学模拟）=====
const change = {
  name: 'SMF 会话管理模块变更',
  modules: ['session-mgr', 'n4-codec'],
  flows: ['PDU 会话建立', 'PDU 会话释放'],
  changedFiles: 12,
  complexity: 4,       // 1~5
  configChanged: true,
}

// 调用图：谁依赖谁（用于计算传递影响）
const callGraph = {
  'session-mgr': ['n4-codec', 'charging', 'upf-adapter'],
  'n4-codec': ['pfcp-parser'],
  'charging': ['cdr-writer'],
  'upf-adapter': ['n4-codec'],
  'pfcp-parser': [],
  'cdr-writer': [],
}

// 模块暴露的接口
const moduleInterfaces = {
  'session-mgr': ['N4', 'N11'],
  'n4-codec': ['N4'],
  'charging': ['N4', 'CDR'],
  'upf-adapter': ['N4'],
  'pfcp-parser': ['N4'],
  'cdr-writer': ['CDR'],
}

// 业务流程依赖哪些模块
const flowDeps = {
  'PDU 会话建立': ['session-mgr', 'n4-codec', 'upf-adapter', 'charging'],
  'PDU 会话释放': ['session-mgr', 'n4-codec', 'upf-adapter', 'charging'],
  '计费话单生成': ['charging', 'cdr-writer'],
  'UE 注册': ['n11-codec', 'amf-adapter'],
}

// 历史缺陷数（用于概率评估）
const history = {
  'session-mgr': 6,
  'n4-codec': 4,
  'charging': 2,
  'upf-adapter': 3,
  'pfcp-parser': 1,
  'cdr-writer': 1,
}

// 业务影响权重（1~5）
const impact = {
  users: 5,          // 影响用户数
  billing: 4,        // 计费影响
  reversibility: 4,  // 可回退性（越高越难回退）
}

// 1. 计算传递依赖：从变更模块出发，沿调用图扩散
function closure(start, graph) {
  const seen = new Set()
  const stack = [...start]
  while (stack.length) {
    const m = stack.pop()
    if (seen.has(m)) continue
    seen.add(m)
    for (const next of (graph[m] || [])) stack.push(next)
  }
  return [...seen]
}

const impactedModules = closure(change.modules, callGraph)

// 2. 受影响接口
const impactedInterfaces = new Set()
for (const m of impactedModules) {
  for (const i of (moduleInterfaces[m] || [])) impactedInterfaces.add(i)
}

// 3. 受影响流程：依赖模块与影响模块有交集
const impactedFlows = Object.keys(flowDeps).filter(flow =>
  flowDeps[flow].some(m => impactedModules.includes(m))
)

// 4. 风险评分：概率 × 影响
const historyTotal = impactedModules.reduce((n, m) => n + (history[m] || 0), 0)
const probability = Math.min(5,
  change.complexity * 0.5 +
  Math.min(5, change.changedFiles / 4) * 0.3 +
  Math.min(5, historyTotal / 3) * 0.2
)
const impactScore = (impact.users + impact.billing + impact.reversibility) / 3
const riskScore = probability * impactScore

let riskLevel = 'P2'
if (riskScore >= 15) riskLevel = 'P0'
else if (riskScore >= 9) riskLevel = 'P1'

// 5. 生成测试点（按流程 × 六类场景）
const categories = [
  { name: '正常', focus: '主流程走通、状态正确', priority: riskLevel },
  { name: '异常', focus: '错误码/Cause、非法字段、失败分支', priority: riskLevel },
  { name: '边界', focus: '字段边界、容量边界、定时器临界', priority: riskLevel === 'P0' ? 'P1' : 'P2' },
  { name: '超时', focus: '依赖超时、重试、最终失败', priority: 'P0' },
  { name: '并发', focus: '并发建立、重复请求、幂等', priority: 'P1' },
  { name: '回退', focus: '失败回滚、上下文清理、资源释放', priority: 'P0' },
]

const testPoints = []
for (const flow of impactedFlows) {
  for (const c of categories) {
    testPoints.push({
      flow,
      category: c.name,
      priority: c.priority,
      focus: c.focus,
    })
  }
}

// 6. 按优先级排序（P0 → P1 → P2）
const order = { P0: 0, P1: 1, P2: 2 }
testPoints.sort((a, b) => order[a.priority] - order[b.priority])

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('【变更】' + change.name)
log('影响模块（含传递依赖）：' + impactedModules.join(', '))
log('影响接口：' + [...impactedInterfaces].join(', '))
log('影响流程：' + impactedFlows.join(', '))
log('')
log('风险评分：概率 ' + probability.toFixed(1) + ' × 影响 ' +
    impactScore.toFixed(1) + ' = ' + riskScore.toFixed(1) + ' → ' + riskLevel)
log('历史缺陷合计：' + historyTotal + ' 个（按模块：' +
    impactedModules.map(m => m + '=' + (history[m] || 0)).join(', ') + '）')
log('')
log('高风险模块（历史缺陷 ≥ 3）：')
for (const m of impactedModules) {
  if ((history[m] || 0) >= 3) log('  ⚠ ' + m + '：' + history[m] + ' 个历史缺陷')
}
log('')
log('建议回归范围：')
const p0 = testPoints.filter(t => t.priority === 'P0')
const p1 = testPoints.filter(t => t.priority === 'P1')
log('  P0（必须先测）：' + p0.map(t => t.flow + '/' + t.category).join('；'))
log('  P1（重点回归）：' + p1.map(t => t.flow + '/' + t.category).join('；'))
log('  P2（版本内覆盖）：字段边界、非主流程')
log('')
log('测试点（按风险排序，前 12 条）：')
log(pad('优先级', 8) + pad('流程', 18) + pad('场景', 8) + '断言重点')
log('─'.repeat(70))
for (const t of testPoints.slice(0, 12)) {
  log(pad(t.priority, 8) + pad(t.flow, 18) + pad(t.category, 8) + t.focus)
}
log('')
log('待确认问题（分析输出必须包含）：')
log('  1. 存量会话在升级后是否兼容？是否需要迁移或清理？')
log('  2. 计费话单的生成时序是否变化？失败重试会不会重复计费？')
log('  3. 回滚时已建立的 N4 会话如何释放？')
log('  4. 配置变更是否需要同步到 UPF？')
log('')
log('结论：')
log('  影响面是沿调用图算出来的，不是拍脑袋列的；')
log('  优先级是按“概率 × 影响”排的，不是按需求顺序排的。')
log('  测试分析输出测试点、风险、回归范围和待确认问题，')
log('  测试设计再把这些测试点变成具体用例和断言。')`
</script>
