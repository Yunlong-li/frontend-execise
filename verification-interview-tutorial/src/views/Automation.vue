<template>
  <div>
    <h1 class="page-title">④ 自动化测试 ⭐⭐⭐⭐⭐</h1>
    <p class="page-subtitle">从「会写脚本」到「能设计可持续的自动化体系」，AW 是岗位的核心抓手</p>

    <h2 class="section-title">🎯 面试官在考什么</h2>
    <div class="section-content">
      <p>JD 明确写了「测试脚本 / AW 开发责任人」，所以面试官不会只问「你会不会 Python」。
      他们更想确认三件事：</p>
      <p><strong>① 你知道什么该自动化、什么不该；② 你能设计可维护的框架和 AW；③ 你能把自动化接进 CI，并治理稳定性。</strong></p>
      <p>开发转验证在这里是明显优势：你写过服务、调过接口、搭过环境、看过日志，能自己把一条链路自动化起来，
      而不是等测试工具或别人支持。</p>
    </div>

    <div class="highlight-box">
      <strong>答题总公式：</strong>
      选型（四象限）→ 架构（五层）→ AW（三层六原则）→ 数据与环境 → 稳定性 → CI 门禁 → ROI。
      讲任何一个自动化问题，都尽量落到这七步里，不要只讲工具名。
    </div>

    <h2 class="section-title">🧠 核心知识点：自动化的边界</h2>
    <div class="section-content">
      <p>自动化不是「把所有手工用例翻译成脚本」。它有自己的经济边界：<strong>高频、稳定、可断言、高价值</strong>的场景优先；一次性、探索性、界面频繁变化、无法客观断言的场景不适合。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>测试层级</th><th>自动化适合度</th><th>核心网例子</th><th>风险/注意点</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>单元测试</td>
          <td>高</td>
          <td>消息编解码、参数校验、工具函数</td>
          <td>覆盖业务路径有限，不能替代集成</td>
        </tr>
        <tr>
          <td>接口/协议测试</td>
          <td>最高</td>
          <td>N4/N2/N11 消息、Cause、字段、超时、幂等</td>
          <td>需要稳定的协议栈、测试数据和断言库</td>
        </tr>
        <tr>
          <td>集成/流程测试</td>
          <td>高</td>
          <td>注册、PDU 会话、切换、回退</td>
          <td>环境依赖多，失败定位成本高</td>
        </tr>
        <tr>
          <td>UI/操作台测试</td>
          <td>中低</td>
          <td>网管操作台、配置页面</td>
          <td>界面变化快、定位慢，优先下沉到接口</td>
        </tr>
        <tr>
          <td>性能/稳定性</td>
          <td>专项自动化</td>
          <td>高并发注册、长稳、信令风暴</td>
          <td>需要压测工具、监控和数据分析</td>
        </tr>
        <tr>
          <td>探索式测试</td>
          <td>低</td>
          <td>新特性探索、异常组合发现</td>
          <td>依赖人的经验和判断，不适合脚本化</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 不要把自动化等同于 UI 自动化。</strong>
      核心网验证的主战场在<strong>接口、协议和流程</strong>层。UI 自动化成本高、稳定性差，
      能用接口验证的，尽量下沉到接口层。
    </div>

    <h2 class="section-title">🏗️ 自动化框架五层架构 ⭐⭐⭐⭐⭐</h2>
    <div class="section-content">
      <p>面试官问「你怎么设计自动化框架」时，不要从工具开始讲，从分层开始讲。分层清楚，框架才可维护。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="自动化框架五层架构：用例层、AW / 业务层、协议 / 驱动层、数据 / 环境层、基础设施层"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="layerY(0)"
          x2="52"
          :y2="layerY(layerSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in layerSteps" :key="step.num">
          <rect
            x="88"
            :y="layerY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="layerY(i) - 31" width="6" height="62" rx="3" fill="#cf0a2c" />
          <circle cx="52" :cy="layerY(i)" r="18" fill="#cf0a2c" />
          <text
            x="52"
            :y="layerY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="layerY(i) - 9"
            dominant-baseline="central"
            fill="#9f1239"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="layerY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>层</th><th>职责</th><th>产出/例子</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>用例层</td>
          <td>描述测什么，数据驱动，不关心怎么发消息</td>
          <td>registration_normal、registration_timeout</td>
        </tr>
        <tr>
          <td>AW / 业务层</td>
          <td>封装业务动作，组合原子操作，提供稳定语义</td>
          <td>registerUE、establishSession、assertCause</td>
        </tr>
        <tr>
          <td>协议 / 驱动层</td>
          <td>消息编解码、接口调用、CLI、SDK、Mock</td>
          <td>NGAP/PFCP 消息、HTTP 客户端、SSH 执行器</td>
        </tr>
        <tr>
          <td>数据 / 环境层</td>
          <td>测试数据构造、拓扑准备、配置、清理</td>
          <td>签约数据、用户标识、网元配置、数据工厂</td>
        </tr>
        <tr>
          <td>基础设施层</td>
          <td>执行器、断言、日志、报告、重试、CI</td>
          <td>pytest/JUnit、Allure 报告、Jenkins/GitLab CI</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>口述示范：</strong>
      「我会把框架分成五层：用例层只描述场景和数据；AW 层封装业务动作；协议驱动层负责消息和接口；
      数据环境层负责准备和清理；基础设施层负责执行、断言、报告和 CI。
      这样用例变化不影响驱动，接口变化只改驱动层，AW 可以复用，失败也容易定位。」
    </div>

    <h2 class="section-title">🧱 AW 设计：JD 的核心关键词 ⭐⭐⭐⭐⭐</h2>
    <div class="section-content">
      <p><strong>AW（Action Word）</strong>是关键字驱动测试里的「动作词」：把一段可复用、业务语义明确的操作封装起来，
      用例通过组合 AW 来表达测试意图。它不是随便写个函数，而是<strong>测试资产</strong>。</p>
      <p>在核心网场景里，AW 可以是「发送一条 N4 消息」「配置一个签约用户」「注册一个 UE」「断言 Cause 为 200」，
      也可以是「建立一次 PDU 会话」这种业务动作。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>AW 层级</th><th>职责</th><th>核心网例子</th><th>复用范围</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>原子 AW</td>
          <td>一个最小可观测动作</td>
          <td>sendPFCPMessage、querySessionState、assertCause</td>
          <td>跨用例、跨特性</td>
        </tr>
        <tr>
          <td>业务 AW</td>
          <td>组合原子 AW，完成一个业务动作</td>
          <td>registerUE、establishPDUSession、releaseSession</td>
          <td>跨场景</td>
        </tr>
        <tr>
          <td>场景 AW</td>
          <td>组合业务 AW，表达端到端流程</td>
          <td>initialRegistrationWithAuthFailure、handoverWithN4Failure</td>
          <td>少量、高价值</td>
        </tr>
      </tbody>
    </table>

    <h3>AW 设计六原则</h3>
    <div class="section-content">
      <p><strong>① 单一职责：</strong>一个 AW 只做一件事，名字能说清楚意图。</p>
      <p><strong>② 参数化：</strong>IMSI、TAI、切片、定时器、期望 Cause 都通过参数传入，不硬编码。</p>
      <p><strong>③ 幂等可重复：</strong>重复执行不产生脏数据，失败后能清理，不依赖上一次执行结果。</p>
      <p><strong>④ 可组合：</strong>原子 AW 能组合成业务 AW，业务 AW 能组合成场景 AW。</p>
      <p><strong>⑤ 可观测：</strong>每一步有日志、上下文、关键字段，失败时能定位到消息和状态。</p>
      <p><strong>⑥ 失败可诊断：</strong>错误信息包含期望值、实际值、请求/响应、trace 或日志位置，而不是只抛「失败」。</p>
    </div>

    <pre class="code-block">{{ awBadGood }}</pre>

    <div class="highlight-box">
      <strong>面试可以这样讲 AW：</strong>
      「我不会把一条用例写成一个大函数。我会先拆原子 AW，再组合业务 AW；每个 AW 参数化、幂等、有日志和明确断言；
      失败时能直接看到期望值、实际值和消息内容。这样用例可读、可复用，维护成本也低。」
    </div>

    <h2 class="section-title">🔌 接口自动化怎么做</h2>
    <div class="section-content">
      <p>接口自动化是核心网验证性价比最高的层。设计时不要只发一个请求看 200，要覆盖契约、异常和状态。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>要做什么</th><th>核心网例子</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>契约</td>
          <td>请求/响应结构、必填字段、类型、枚举、Schema 校验</td>
          <td>PFCP 消息字段、Cause、IE 组合</td>
        </tr>
        <tr>
          <td>状态码/错误码</td>
          <td>成功、参数错误、鉴权失败、资源不足、超时</td>
          <td>Cause 200/204/504、HTTP 4xx/5xx</td>
        </tr>
        <tr>
          <td>幂等</td>
          <td>重复请求、重复消息、重复会话建立</td>
          <td>重复 Registration Request、重复 PFCP 建链</td>
        </tr>
        <tr>
          <td>时序/超时</td>
          <td>延迟响应、超时重试、乱序、提前到达</td>
          <td>UDM 延迟、N4 响应超时、信令乱序</td>
        </tr>
        <tr>
          <td>数据一致性</td>
          <td>接口返回与数据库/上下文/下游消息一致</td>
          <td>会话建立后 SMF/UPF 上下文、计费话单</td>
        </tr>
        <tr>
          <td>清理</td>
          <td>用例结束释放会话、删除签约、恢复配置</td>
          <td>去注册、删会话、清理测试用户</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🔁 稳定性治理：flaky 是自动化的头号敌人</h2>
    <div class="section-content">
      <p>自动化最怕的不是失败，而是<strong>时好时坏</strong>。flaky 会让团队不再相信结果，最后整套自动化形同虚设。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>常见原因</th><th>表现</th><th>治理手段</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>固定 sleep</td>
          <td>环境慢时失败，快时通过</td>
          <td>条件等待：轮询状态/消息，而不是睡固定时间</td>
        </tr>
        <tr>
          <td>数据耦合</td>
          <td>用例互相影响，单独跑能过</td>
          <td>数据隔离、唯一标识、按需创建、执行后清理</td>
        </tr>
        <tr>
          <td>环境不稳定</td>
          <td>网络抖动、依赖服务重启</td>
          <td>环境健康检查、失败分类、必要重试</td>
        </tr>
        <tr>
          <td>异步/时序</td>
          <td>消息还没到就断言</td>
          <td>事件等待、超时上限、最终一致性断言</td>
        </tr>
        <tr>
          <td>断言太弱</td>
          <td>请求成功就判过，没看业务结果</td>
          <td>断言业务状态、Cause、上下文、下游消息</td>
        </tr>
        <tr>
          <td>资源泄漏</td>
          <td>会话/连接/进程累积，越跑越慢</td>
          <td>清理钩子、资源配额、长稳监控</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 重试不是修复。</strong>
      重试只能处理<strong>基础设施抖动</strong>，不能掩盖产品 bug。要区分「环境失败」和「产品失败」，
      对重试次数、重试原因做统计和告警；持续 flaky 的用例要隔离、定位、修复，而不是无限重试。
    </div>

    <h2 class="section-title">🚀 CI/CD 与质量门禁</h2>
    <div class="section-content">
      <p>自动化的价值在<strong>持续反馈</strong>。如果只在本地跑，收益有限；接进 CI 才能形成门禁。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>跑什么</th><th>目标时长</th><th>失败处理</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>提交/合并前</td>
          <td>单元测试、静态检查、接口冒烟</td>
          <td>分钟级</td>
          <td>阻塞合并</td>
        </tr>
        <tr>
          <td>每日构建</td>
          <td>核心接口回归、主流程集成</td>
          <td>半小时级</td>
          <td>通知责任人，阻断版本准入</td>
        </tr>
        <tr>
          <td>版本准入</td>
          <td>全量回归、高风险场景、兼容性</td>
          <td>小时级</td>
          <td>不达标不允许进入下一阶段</td>
        </tr>
        <tr>
          <td>长稳/性能</td>
          <td>稳定性、压力、故障注入</td>
          <td>天级</td>
          <td>单独门禁，按风险决策</td>
        </tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>门禁建议和测试评估章保持一致：<strong>P0 通过率 100%、P1 通过率不低于阈值、高风险覆盖 100%、不新增 P0/P1、flaky 率低于阈值</strong>。
      门禁不是越严越好，要在反馈速度和风险之间平衡。</p>
    </div>

    <h2 class="section-title">🧪 模拟：手写一个 mini AW 测试框架</h2>
    <div class="section-content">
      <p>下面的代码真的实现了一个最小可用的关键字驱动框架：<strong>AW 注册 → 用例编排 → 断言 → 预期失败 → 重试 → 数据驱动 → 报告</strong>。
      它同时模拟了核心网场景：创建签约、发送注册、断言注册状态、释放会话。</p>
      <p>重点看四件事：AW 怎么分层、用例怎么组合、失败怎么定位、重试怎么统计。</p>
    </div>

    <CodeRunner :initial-code="awFramework" />

    <div class="highlight-box success">
      <strong>这个模拟对应面试里的哪些点：</strong>
      <br/>· AW 注册与分层 —— 回答「AW 怎么设计」；
      <br/>· 用例编排与数据驱动 —— 回答「自动化框架怎么组织」；
      <br/>· 预期失败 —— 回答「异常用例怎么断言」；
      <br/>· 重试与统计 —— 回答「flaky 怎么治理」；
      <br/>· 失败步骤和错误信息 —— 回答「失败怎么定位」。
    </div>

    <h2 class="section-title">💬 高频面试题 + 答题思路</h2>

    <h3>Q1：自动化测试框架怎么设计？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>从五层架构讲：用例层、AW/业务层、协议/驱动层、数据/环境层、基础设施层。
      每层职责单一，接口变化只改驱动层，用例和 AW 可复用；再讲数据驱动、断言、报告和 CI。</p>
      <p><strong>场景示例：</strong>「核心网接口自动化，我会把消息编解码放在驱动层，把注册/会话封装成业务 AW，
      用例只写场景和数据；环境层负责拓扑和数据准备，基础设施层接 CI 和报告。」</p>
      <p><strong>避雷：</strong>不要一上来只报工具名（pytest/Postman/Jenkins）；也不要把所有逻辑堆在一个脚本里。</p>
    </div>

    <h3>Q2：什么该自动化，什么不该自动化？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>四象限：高频回归 × 稳定接口 × 可断言 × 高价值，优先自动化；
      一次性、探索性、UI 频繁变化、无法客观断言的，手工或暂不自动化。还要算 ROI。</p>
      <p><strong>场景示例：</strong>「注册、会话建立、Cause 校验这种高频回归，我会优先自动化；
      新特性的探索式测试先手工，等场景稳定后再沉淀成 AW。」</p>
      <p><strong>避雷：</strong>不要说「所有测试都应该自动化」；也不要说「UI 自动化最直观所以优先做」。</p>
    </div>

    <h3>Q3：接口自动化怎么做？怎么保证稳定？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>契约、参数、错误码、幂等、时序、数据一致性、清理；稳定性靠条件等待、数据隔离、环境健康检查、失败分类和必要重试。</p>
      <p><strong>场景示例：</strong>「我不会只断言 HTTP 200，会校验 Cause、会话状态、下游消息和数据库上下文；
      每条用例用唯一 IMSI，结束后释放会话，避免互相污染。」</p>
      <p><strong>避雷：</strong>不要用固定 sleep 等消息；也不要不清理测试数据。</p>
    </div>

    <h3>Q4：AW 怎么设计？粒度怎么把握？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>三层：原子、业务、场景；六原则：单一职责、参数化、幂等、可组合、可观测、失败可诊断。
      粒度以「能复用、语义清晰、失败可定位」为准，太粗难复用，太细用例难读。</p>
      <p><strong>场景示例：</strong>「发送消息、断言 Cause 是原子 AW；注册 UE、建立会话是业务 AW；
      带鉴权失败的注册是场景 AW。」</p>
      <p><strong>避雷：</strong>不要把一条用例写成一个巨型 AW；也不要为了拆而拆，导致用例全是底层细节。</p>
    </div>

    <h3>Q5：自动化用例不稳定（flaky）怎么治理？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>先分类：环境、数据、时序、断言、产品缺陷。再治理：条件等待、数据隔离、环境健康检查、
      失败重试与告警、隔离区、长期 flaky 必须定位修复。</p>
      <p><strong>场景示例：</strong>「如果注册用例偶发失败，我会看是 UDM 响应慢、消息没等到、还是测试数据冲突；
      先加条件等待和唯一数据，再统计重试原因，不能直接无限重试。」</p>
      <p><strong>避雷：</strong>不要用「加重试」掩盖所有失败；也不要把 flaky 当正常现象。</p>
    </div>

    <h3>Q6：测试数据怎么准备和清理？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>按需创建、唯一标识、数据工厂、环境隔离、执行后清理、敏感数据脱敏；避免用例之间共享可变数据。</p>
      <p><strong>场景示例：</strong>「每条用例生成唯一 IMSI 和会话标识，注册前创建签约，结束后去注册并删除数据；
      失败也要走清理钩子。」</p>
      <p><strong>避雷：</strong>不要依赖固定测试数据；也不要把清理只写在成功路径里。</p>
    </div>

    <h3>Q7：怎么接 CI/CD？质量门禁怎么设？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>分层流水线：提交前冒烟、每日回归、版本准入、长稳/性能；门禁按风险设硬门槛和软门槛；
      并行执行、失败通知、报告沉淀。</p>
      <p><strong>场景示例：</strong>「提交前跑单元和接口冒烟，几分钟内反馈；每日跑核心回归；版本准入跑全量和高风险场景，
      不达标不允许进入下一阶段。」</p>
      <p><strong>避雷：</strong>不要把全量回归放在每次提交；也不要门禁太松，失去意义。</p>
    </div>

    <h3>Q8：自动化收益怎么量化？</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>节省时间 = 手工执行时长 × 回归次数 - 自动化维护成本；再看缺陷发现提前量、覆盖率提升、反馈速度、flaky 成本和资源占用。</p>
      <p><strong>场景示例：</strong>「一个回归套件手工跑 2 天，自动化后 2 小时，按每周一次回归算，一个月就回本；
      维护成本主要来自接口变化和 flaky，要单独统计。」</p>
      <p><strong>避雷：</strong>不要只说「自动化提升效率」；也不要把用例数量当收益。</p>
    </div>

    <h3>Q9：讲一个你写过的脚本或工具。</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>用 STAR：背景、目标、你的动作、结果。重点讲<strong>为什么写、怎么设计、解决了什么问题、怎么验证有效</strong>。
      即使不是测试工具，也可以讲开发时写的自动化脚本、日志分析工具、数据构造工具，并映射到验证场景。</p>
      <p><strong>场景示例：</strong>「我写过一个接口回归脚本，把手工 1 天的回归压到 10 分钟；用配置文件管理环境和数据，
      失败时输出请求/响应和日志位置；后来接进 CI，每次提交自动跑冒烟。」</p>
      <p><strong>避雷：</strong>不要编造没做过的项目；也不要把「用过某工具」说成「设计过框架」。</p>
    </div>

    <h2 class="section-title">🕳️ 本章雷区</h2>
    <div class="section-content">
      <p><strong>① 把自动化等同于 UI 自动化。</strong>核心网验证的重点在接口、协议和流程层。</p>
      <p><strong>② 只讲工具，不讲架构。</strong>工具是手段，分层、AW、数据、CI 才是能力。</p>
      <p><strong>③ 用固定 sleep 等待。</strong>这是 flaky 的头号来源。</p>
      <p><strong>④ 用例之间强依赖。</strong>单独跑能过、一起跑就挂，说明数据或状态没隔离。</p>
      <p><strong>⑤ 断言太弱。</strong>只看请求成功，不看业务状态、Cause、上下文和下游消息。</p>
      <p><strong>⑥ 追求用例数量。</strong>低价值、重复、难维护的用例越多，负担越重。</p>
      <p><strong>⑦ 不治理 flaky。</strong>失败不被信任，自动化就失去意义。</p>
      <p><strong>⑧ 不做数据清理。</strong>测试数据污染会让后续执行越来越不稳定。</p>
      <p><strong>⑨ AW 粒度失控。</strong>太粗难复用，太细用例不可读。</p>
      <p><strong>⑩ 不计成本。</strong>自动化的维护成本要算进 ROI，不能只算节省的执行时间。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>
      自动化能力 = 选型 + 分层架构 + AW 设计 + 数据环境 + 稳定性 + CI 门禁 + ROI。
      记住五层架构和 AW 三层六原则；答题时一定要落到核心网接口/流程，并说明你怎么治理 flaky、怎么接 CI。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 自动化框架五层架构 SVG：纵向步骤轨道
const layerSteps = [
  { num: '1', title: '用例层', desc: '描述测什么，数据驱动，不关心怎么发消息' },
  { num: '2', title: 'AW / 业务层', desc: '封装业务动作，组合原子操作，提供稳定语义' },
  { num: '3', title: '协议 / 驱动层', desc: '消息编解码、接口调用、CLI、SDK、Mock' },
  { num: '4', title: '数据 / 环境层', desc: '测试数据构造、拓扑准备、配置、清理' },
  { num: '5', title: '基础设施层', desc: '执行器、断言、日志、报告、重试、CI' },
]

const layerY = (i: number) => 60 + i * 76

const awBadGood = `// ❌ 反面：一个 AW 做到底，硬编码、无断言、无清理、难定位
async function testAll() {
  send('REGISTER')
  await sleep(3000)
  if (result === 'OK') console.log('pass')
}

// ✅ 正面：分层、参数化、可组合、可观测
defineAW('createSubscriber', async ({ imsi, slice }, ctx) => {
  // 原子动作：准备签约数据，返回上下文
  ctx.imsi = imsi
  return { imsi, slice, state: 'provisioned' }
})

defineAW('sendRegistrationRequest', async ({ imsi, tai }, ctx) => {
  // 原子动作：发送消息，记录请求/响应
  const resp = await protocol.send({ imsi, tai })
  ctx.lastResponse = resp
  return resp
})

defineAW('assertRegistrationAccepted', async ({ cause }, ctx) => {
  // 原子动作：断言业务结果，失败信息包含期望/实际
  const actual = ctx.lastResponse && ctx.lastResponse.cause
  if (actual !== cause) {
    throw new Error('Cause 不符：期望 ' + cause + '，实际 ' + actual)
  }
})

defineAW('registerUE', async ({ imsi, tai, slice }, ctx) => {
  // 业务 AW：组合原子动作，表达一个完整业务意图
  await runAW('createSubscriber', { imsi, slice }, ctx)
  await runAW('sendRegistrationRequest', { imsi, tai }, ctx)
  await runAW('assertRegistrationAccepted', { cause: '200' }, ctx)
})`

const awFramework = `// ===== mini AW 测试框架 =====
// 能力：AW 注册 / 用例编排 / 断言 / 预期失败 / 重试 / 数据驱动 / 报告

const registry = {}
const subscribers = {}
const flakyCounter = {}
let totalRetries = 0

function defineAW(name, fn) {
  registry[name] = fn
}

async function runAW(name, params, ctx) {
  const fn = registry[name]
  if (!fn) throw new Error('AW 未注册: ' + name)
  return await fn(params || {}, ctx || {})
}

async function withRetry(name, params, maxAttempts, ctx) {
  let lastError
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await runAW(name, params, ctx)
    } catch (e) {
      lastError = e
      if (attempt < maxAttempts) {
        totalRetries++
        await delay(1)
      }
    }
  }
  throw lastError
}

// ===== 被测系统的模拟 AW =====
defineAW('createSubscriber', async (p, ctx) => {
  if (!p.imsi || p.imsi.length < 6) {
    throw new Error('IMSI 非法: ' + p.imsi)
  }
  subscribers[p.imsi] = { slice: p.slice || 'default', state: 'provisioned' }
  ctx.imsi = p.imsi
  return { imsi: p.imsi, state: 'provisioned' }
})

defineAW('sendRegistration', async (p, ctx) => {
  await delay(1)
  const imsi = p.imsi || ctx.imsi
  if (!subscribers[imsi]) {
    const e = new Error('签约数据不存在 (Cause 204)')
    e.code = '204'
    throw e
  }
  if (String(imsi).endsWith('0000')) {
    const e = new Error('UDM 响应超时 (Cause 504)')
    e.code = '504'
    throw e
  }
  const resp = { imsi, state: 'registered', cause: '200' }
  ctx.lastResponse = resp
  return resp
})

defineAW('assertRegistration', async (p, ctx) => {
  const actual = ctx.lastResponse
  if (!actual) throw new Error('没有注册结果，无法断言')
  if (actual.state !== p.state) {
    throw new Error('状态不符：期望 ' + p.state + '，实际 ' + actual.state)
  }
  if (actual.cause !== p.cause) {
    throw new Error('Cause 不符：期望 ' + p.cause + '，实际 ' + actual.cause)
  }
  return true
})

defineAW('releaseSession', async (p, ctx) => {
  const imsi = p.imsi || ctx.imsi
  if (subscribers[imsi]) delete subscribers[imsi]
  return { imsi, released: true }
})

defineAW('flakyHeartbeat', async (p, ctx) => {
  const key = p.imsi || ctx.imsi || 'default'
  flakyCounter[key] = (flakyCounter[key] || 0) + 1
  await delay(1)
  if (flakyCounter[key] <= 2) {
    throw new Error('模拟网络抖动（第 ' + flakyCounter[key] + ' 次）')
  }
  return { heartbeat: 'ok' }
})

// ===== 用例执行器 =====
async function runCase(name, steps) {
  const ctx = {}
  const started = performance.now()
  const results = []
  let passed = true

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    try {
      if (step.retry) {
        await withRetry(step.aw, step.params || {}, step.retry, ctx)
      } else {
        await runAW(step.aw, step.params || {}, ctx)
      }
      if (step.expectFail) {
        // 期望失败，但实际成功 —— 用例失败
        results.push({ n: i + 1, aw: step.aw, status: 'FAIL', error: '期望失败但实际成功' })
        passed = false
        break
      }
      results.push({ n: i + 1, aw: step.aw, status: 'PASS' })
    } catch (e) {
      if (step.expectFail && String(e.message).includes(step.expectFail)) {
        results.push({ n: i + 1, aw: step.aw, status: 'PASS(预期失败)' })
      } else {
        results.push({ n: i + 1, aw: step.aw, status: 'FAIL', error: e.message })
        passed = false
        break
      }
    }
  }

  return {
    name,
    passed,
    results,
    ms: Math.round(performance.now() - started),
  }
}

function printCase(r) {
  log((r.passed ? '✓ ' : '✗ ') + r.name + '  (' + r.ms + 'ms)')
  for (const s of r.results) {
    let line = '    ' + s.n + '. ' + s.aw + ' → ' + s.status
    if (s.error) line += '：' + s.error
    log(line)
  }
  log('')
}

// ===== 用例 1：正常注册 =====
const happy = await runCase('正常注册', [
  { aw: 'createSubscriber', params: { imsi: '460001234567001', slice: 'eMBB' } },
  { aw: 'sendRegistration', params: { imsi: '460001234567001', tai: '460-00-1' } },
  { aw: 'assertRegistration', params: { state: 'registered', cause: '200' } },
  { aw: 'releaseSession', params: { imsi: '460001234567001' } },
])
printCase(happy)

// ===== 用例 2：签约不存在（预期失败）=====
const negative = await runCase('签约不存在', [
  { aw: 'sendRegistration', params: { imsi: '460001234567002' }, expectFail: '204' },
])
printCase(negative)

// ===== 用例 3：UDM 超时（预期失败）=====
const timeout = await runCase('UDM 超时', [
  { aw: 'createSubscriber', params: { imsi: '460001234560000', slice: 'eMBB' } },
  { aw: 'sendRegistration', params: { imsi: '460001234560000' }, expectFail: '504' },
])
printCase(timeout)

// ===== 用例 4：flaky AW + 重试 =====
const flaky = await runCase('网络抖动 + 重试', [
  { aw: 'createSubscriber', params: { imsi: '460001234567003', slice: 'eMBB' } },
  { aw: 'flakyHeartbeat', params: { imsi: '460001234567003' }, retry: 3 },
])
printCase(flaky)

// ===== 用例 5：断言写错（演示失败定位）=====
// 故意把期望 Cause 写成 201，实际是 200，用来看失败信息是否可诊断
const badAssert = await runCase('断言错误（故意写错预期）', [
  { aw: 'createSubscriber', params: { imsi: '460001234567004', slice: 'eMBB' } },
  { aw: 'sendRegistration', params: { imsi: '460001234567004' } },
  { aw: 'assertRegistration', params: { state: 'registered', cause: '201' } },
])
printCase(badAssert)

// ===== 用例 6：数据驱动 =====
log('数据驱动用例：')
const rows = [
  { imsi: '460001234567101', provision: true, expectFail: '', state: 'registered', cause: '200' },
  { imsi: '460001234567102', provision: false, expectFail: '204', state: '', cause: '' },
  { imsi: '460001234560000', provision: true, expectFail: '504', state: '', cause: '' },
]
const dataResults = []
for (const row of rows) {
  const steps = []
  if (row.provision) {
    steps.push({ aw: 'createSubscriber', params: { imsi: row.imsi, slice: 'eMBB' } })
  }
  steps.push({ aw: 'sendRegistration', params: { imsi: row.imsi }, expectFail: row.expectFail })
  if (!row.expectFail) {
    steps.push({ aw: 'assertRegistration', params: { state: row.state, cause: row.cause } })
  }
  const r = await runCase('数据行 ' + row.imsi, steps)
  dataResults.push(r)
  printCase(r)
}

const all = [happy, negative, timeout, flaky, badAssert, ...dataResults]
const passed = all.filter(r => r.passed).length
const failed = all.length - passed
const totalSteps = all.reduce((n, r) => n + r.results.length, 0)

log('=== 执行报告 ===')
log('用例：' + all.length + '  通过：' + passed + '  失败：' + failed)
log('步骤：' + totalSteps + '  重试：' + totalRetries)
log('')
log('这个框架体现了 5 个设计点：')
log('  1. AW 注册与分层：原子 AW 可组合成业务用例。')
log('  2. 断言明确：失败信息包含期望值、实际值和步骤号。')
log('  3. 预期失败：异常用例也能自动判定，而不是靠人工看。')
log('  4. 重试可统计：重试次数单独计数，便于治理 flaky。')
log('  5. 数据驱动：同一套步骤跑多组数据，减少重复代码。')`
</script>
