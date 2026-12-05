<template>
  <div>
    <h1 class="page-title">华为软件验证工程师 · 技术面复习纲要</h1>
    <p class="page-subtitle">3 年全栈转验证 · 核心网集成与验证 · 测试分析 / 设计 / 评估 / 自动化 / AI 辅助</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节。复习时扫一眼这张图，就能把测试分析、四个考点和两套话术串起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 400"
        role="img"
        aria-label="华为软件验证工程师知识地图：中心为软件验证工程师，按测试核心方法、工程化与 AI、面试表达三个模块连接 7 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="400" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            font-size="14"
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

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#cf0a2c" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >华为软件验证工程师</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#fecdd3"
          font-size="11.5"
        >7 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <div class="highlight-box">
      <strong>一句话主线：</strong>
      我不是从零转测试，而是把开发能力迁移到验证 ——
      <strong>能读代码、能写脚本、能搭环境、能从架构预判风险</strong>；
      传统测试体系我在补，而且我能用自动化把重复验证固化下来。
      所有回答都尽量落到这句话上。
    </div>

    <h2 class="section-title">📌 前置信息回顾</h2>
    <div class="section-content">
      <p>面试前先把「我是谁、面什么、对方要什么」三件事对齐，避免答着答着变成开发面或纯手工测试面。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>信息</th><th>面试含义</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>求职者背景</td>
          <td>3 年+ 全栈开发，苏州大学计算机硕士，当前税前年薪 22w</td>
          <td>用「工程能力 + 学习能力」立住，不要把自己包装成资深测试专家</td>
        </tr>
        <tr>
          <td>目标岗位</td>
          <td>华为 ICT BG 研发族 · 分组核心网集成与验证部 · 软件验证工程师（正编，非 OD）</td>
          <td>岗位是「集成 + 验证」，不是普通业务功能测试；要突出接口、流程、脚本</td>
        </tr>
        <tr>
          <td>工作地点</td>
          <td>上海练秋湖</td>
          <td>可主动表达稳定性与到岗意愿，但不要在技术面过度展开</td>
        </tr>
        <tr>
          <td>JD 核心</td>
          <td>产品测试执行、测试脚本 / AW 开发责任人</td>
          <td>「会写脚本」只是入场券，「能设计可持续的 AW 体系」才是加分项</td>
        </tr>
        <tr>
          <td>HR 明确考点</td>
          <td>测试设计、测试评估、自动化测试、AI 辅助研发测试（测试分析是前置基础）</td>
          <td>四个考点 + 测试分析都要能讲，不能只押自动化</td>
        </tr>
        <tr>
          <td>优势</td>
          <td>全栈、前后端、服务开发、Linux、数据库、脚本开发</td>
          <td>把开发能力翻译成验证价值：影响面分析、接口契约、故障注入、自动化</td>
        </tr>
        <tr>
          <td>短板</td>
          <td>传统测试体系经验偏少</td>
          <td>主动承认，但用「方法论 + 项目证据 + 补课计划」补齐，不回避</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🎯 面试策略：五条主线</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">主线 0：先分析再设计</div>
        <p>拿到需求或变更，先做<strong>测试分析</strong>：明确对象、收集输入、建模型、输出测试点和风险，再把测试点交给测试设计变成用例。不要一上来就写用例。</p>
      </div>
      <div class="card">
        <div class="card-title">主线 1：从开发视角讲验证</div>
        <p>不要背「等价类、边界值」的定义就结束。要讲清楚：<strong>我会先读代码和调用链，找出参数校验、异常分支、状态变化和依赖超时，再用测试设计方法把它们变成可执行的用例。</strong></p>
      </div>
      <div class="card">
        <div class="card-title">主线 2：从集成视角讲核心网</div>
        <p>核心网验证的重点不是单个网元「点得动」，而是<strong>网元之间的接口契约、消息时序、数据一致性、异常回退和并发行为</strong>。答题时尽量落到 N1/N2/N4/N11 这类接口和注册、会话建立这类流程上。</p>
      </div>
      <div class="card">
        <div class="card-title">主线 3：从工程视角讲自动化</div>
        <p>不要停留在「我会用 pytest/Postman」。要讲<strong>框架分层、AW 设计、数据治理、稳定性、CI 门禁和 ROI</strong>，让面试官相信你能对「测试脚本 / AW 开发责任人」负责。</p>
      </div>
      <div class="card">
        <div class="card-title">主线 4：从风险视角讲评估</div>
        <p>测试做完了不等于可以发布。用<strong>覆盖证据、缺陷收敛、遗留风险、回滚与监控</strong>回答「能不能发」，而不是只报一个通过率。</p>
      </div>
    </div>

    <h2 class="section-title">🧭 优先级与复习路线</h2>
    <div class="section-content">
      <p>⭐ 数量代表面试出现的概率和权重，不代表学习难度。时间有限时，先保证三个五星模块能讲透。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模块</th><th>优先级</th><th>必须能做到</th><th>建议投入</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>① 测试分析</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>拿到需求或变更，能说出分析输入、四类分析、测试点、风险优先级和待确认问题</td>
          <td>20%</td>
        </tr>
        <tr>
          <td>② 测试设计</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>拿到一个接口或流程，10 分钟内说出测试模型、覆盖维度、异常场景和优先级</td>
          <td>25%</td>
        </tr>
        <tr>
          <td>③ 测试评估</td>
          <td>⭐⭐⭐⭐</td>
          <td>用证据回答「能不能发布」，能讲风险矩阵、准出门禁、事故复盘</td>
          <td>15%</td>
        </tr>
        <tr>
          <td>④ 自动化测试</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>讲清框架分层、AW 设计、接口自动化、flaky 治理和 CI 接入</td>
          <td>25%</td>
        </tr>
        <tr>
          <td>⑤ AI 辅助研发测试</td>
          <td>⭐⭐⭐</td>
          <td>讲清适用场景、闭环流程、Prompt 设计、校验闸门和效果度量</td>
          <td>10%</td>
        </tr>
        <tr>
          <td>⑥ 开发转验证话术</td>
          <td>⭐⭐⭐</td>
          <td>动机、优势、短板、规划四类问题能脱口而出</td>
          <td>3%</td>
        </tr>
        <tr>
          <td>⑦ 反问面试官</td>
          <td>⭐⭐</td>
          <td>准备 3 个技术反问 + 2 个团队/成长反问，能根据面试官角色切换</td>
          <td>2%</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 三天冲刺版：</strong>
      Day 1：模块① + ② + ③，做一次「N4 会话变更」的影响面分析，画一遍「UE 初始注册」时序，写 5 条准出门禁；
      Day 2：模块④ + ⑤，手写一个最小 AW 框架，准备一个 AI 辅助测试闭环案例；
      Day 3：模块⑥ + ⑦，把 10 个高频追问录音口述一遍，每个控制在 60~90 秒。
    </div>

    <h2 class="section-title">⭐ 知识点优先级速查：背什么 / 了解什么</h2>
    <div class="section-content">
      <p>时间有限时按这张表分配精力。⭐ 越多越优先；⭐ 及以下知道概念、能接住话即可，不要陷进细节。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>知识点</th><th>优先级</th><th>要求</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>测试分析五步法 + 四类分析（需求 / 接口协议 / 影响面 / 风险缺陷日志）</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>必须能脱稿口述；先讲测什么、为什么测、风险在哪，再讲用例</td>
        </tr>
        <tr>
          <td>测试设计四步法（拆流程 / 建模型 / 定覆盖 / 排优先级）</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>必须能脱稿口述，并能套到注册、会话、切换等核心网流程</td>
        </tr>
        <tr>
          <td>接口 / 流程 / 异常 / 回退场景设计</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>必须能说出六类异常：输入、时序、状态、依赖、资源、并发</td>
        </tr>
        <tr>
          <td>自动化五层架构 + AW 三层六原则</td>
          <td>⭐⭐⭐⭐⭐</td>
          <td>必须能讲清分层和 AW 设计，贴合 JD 的脚本/AW 职责</td>
        </tr>
        <tr>
          <td>测试评估准出门禁四问 + 三档结论</td>
          <td>⭐⭐⭐⭐</td>
          <td>必须能用证据回答「能不能发布」，能讲遗留风险</td>
        </tr>
        <tr>
          <td>接口自动化、flaky 治理、CI 质量门禁</td>
          <td>⭐⭐⭐⭐</td>
          <td>重点掌握，能举核心网接口和回归流水线的例子</td>
        </tr>
        <tr>
          <td>AI 辅助测试闭环 + 三道闸门</td>
          <td>⭐⭐⭐</td>
          <td>掌握流程和风险控制，能讲一个具体场景</td>
        </tr>
        <tr>
          <td>质量指标：覆盖、逃逸率、重开率、flaky 率</td>
          <td>⭐⭐⭐</td>
          <td>能说 5~6 个并解释局限，不要只背缩写</td>
        </tr>
        <tr>
          <td>Pairwise / 正交表 / 判定表 / 状态迁移</td>
          <td>⭐⭐⭐</td>
          <td>掌握思想并能举例；不必现场手推复杂正交表</td>
        </tr>
        <tr>
          <td>Prompt 的 few-shot、Schema、温度参数等细节</td>
          <td>⭐⭐</td>
          <td>了解即可，能说清「为什么要结构化输出和校验」</td>
        </tr>
        <tr>
          <td>具体 3GPP 协议章节号、消息字段逐条细节</td>
          <td>⭐</td>
          <td>了解即可；面试更看重设计思路，不会要求背协议</td>
        </tr>
        <tr>
          <td>具体工具 API、命令行参数、框架源码</td>
          <td>⭐</td>
          <td>了解即可；能讲清选型、分层和落地方式更重要</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🔗 开发能力 → 验证价值映射</h2>
    <div class="section-content">
      <p>这是开发转验证最值钱的一张表。面试官问「你有什么优势」时，不要只说「我学习能力强」，要按能力逐条映射到验证场景。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>你的开发能力</th><th>迁移到验证的价值</th><th>可讲的场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>读源码、追调用链</td>
          <td>精准做影响面分析，设计灰盒用例，不靠猜</td>
          <td>代码变更后，根据调用链判定回归范围，而不是全量重跑</td>
        </tr>
        <tr>
          <td>接口开发经验</td>
          <td>懂契约、参数校验、错误码、幂等和并发</td>
          <td>针对 N4/N11 接口设计正常、缺参、非法枚举、重复请求、超时用例</td>
        </tr>
        <tr>
          <td>后端服务经验</td>
          <td>理解线程池、连接池、超时、重试、日志和链路追踪</td>
          <td>设计故障注入：依赖超时、连接耗尽、下游 5xx、重试风暴</td>
        </tr>
        <tr>
          <td>Linux / 脚本</td>
          <td>能搭环境、抓日志、造数据、写自动化，不依赖别人</td>
          <td>写一键部署、日志采集、消息构造、批量回归脚本</td>
        </tr>
        <tr>
          <td>数据库能力</td>
          <td>懂事务、一致性、数据清理和测试数据构造</td>
          <td>验证签约数据、会话上下文、计费话单在多网元间的一致性</td>
        </tr>
        <tr>
          <td>前端 / 端到端</td>
          <td>理解用户场景和全链路，能补端到端验证</td>
          <td>从操作台到后端服务的完整链路验证，定位前后端边界问题</td>
        </tr>
        <tr>
          <td>架构理解</td>
          <td>能从架构预判高风险点，设计非功能测试</td>
          <td>高并发注册、主备倒换、跨网元回退、版本兼容性</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🚫 三类最危险的回答</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">❌「开发做腻了 / 测试轻松」</div>
        <p><strong>问题：</strong>动机不成立，面试官会担心你干不久。<br/>
        <strong>改成：</strong>「我在开发中发现自己更擅长从系统角度找风险，也愿意把重复验证工程化，所以选择验证方向。」</p>
      </div>
      <div class="card">
        <div class="card-title">❌「测试就是点点点 / 找 bug」</div>
        <p><strong>问题：</strong>暴露对岗位认知错误，尤其不符合核心网集成验证。<br/>
        <strong>改成：</strong>「测试的核心是用有限用例覆盖关键风险，集成验证更关注接口契约、流程时序、数据一致性和异常回退。」</p>
      </div>
      <div class="card">
        <div class="card-title">❌「我没测试经验，但我可以学」</div>
        <p><strong>问题：</strong>只有态度，没有证据。<br/>
        <strong>改成：</strong>「我确实缺少专职测试团队经历，但我系统补了测试设计方法，并在项目里用脚本做过接口回归和故障注入，我可以具体讲一个例子。」</p>
      </div>
      <div class="card">
        <div class="card-title">❌「AI 能自动生成所有用例」</div>
        <p><strong>问题：</strong>把 AI 当裁判，忽视校验和风险。<br/>
        <strong>改成：</strong>「AI 负责扩大候选集，人负责定义约束、校验事实、做风险评估，最后还要用执行结果闭环。」</p>
      </div>
    </div>

    <h2 class="section-title">📚 怎么用这本教程</h2>
    <div class="section-content">
      <p>每一章的结构都是：<strong>考点拆解 → 核心知识点 → 答题框架 → 核心网场景 → 高频题 + 避雷 → 可运行模拟</strong>。
      模拟不是装饰：测试分析页会真的算影响面和风险排序，测试设计页会真的做 pairwise 组合，
      评估页会真的跑发布门禁，自动化页会真的执行一个 mini AW 框架，
      AI 页会真的跑一遍「生成 → 校验 → 评审」流水线。</p>
      <p>建议先通读一遍，再把每章的「高频题」遮住答案，自己口述 60 秒；说不顺的地方再回到知识点。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 面试前最后检查：</strong>
      测试分析 + 四个考点各准备一个「核心网场景 + 你的做法 + 结果」的故事；
      准备一个开发转验证的动机故事；准备三个反问。
      不要背长段模板，记住每段的<strong>第一句和结构</strong>，现场自然展开。
    </div>
  </div>
</template>

<script setup lang="ts">
const mindMap = `华为软件验证工程师 · 核心网集成与验证
├─ ① 测试分析 ⭐⭐⭐⭐⭐
│  ├─ 定义：测什么 / 为什么测 / 风险在哪 / 先测什么
│  ├─ 输入：需求 / 协议 / 架构 / 代码 diff / 历史缺陷 / 日志
│  ├─ 输出：范围 / 测试点 / 风险清单 / 优先级 / 待确认问题
│  ├─ 四类分析：需求 / 接口协议 / 影响面 / 风险缺陷日志
│  ├─ 五步法：明确对象 → 收集输入 → 建模型 → 输出 → 评审
│  └─ 核心网：N4 变更影响 SMF/UPF/计费/存量会话
├─ ② 测试设计 ⭐⭐⭐⭐⭐
│  ├─ 本质：输入空间 → 模型 → 覆盖准则 → 用例 → 优先级
│  ├─ 三层模型：业务流程 / 接口契约 / 字段数据
│  ├─ 四步法：拆流程 → 建模型 → 定覆盖 → 排优先级
│  ├─ 覆盖维度：正常 / 异常 / 边界 / 并发 / 时序 / 回退
│  ├─ 核心网：注册、PDU 会话、切换、N4/N2/N11 接口
│  └─ 避雷：只测 happy path、用例无断言、把联调当集成测试
├─ ③ 测试评估 ⭐⭐⭐⭐
│  ├─ 三层：结果评估 / 质量评估 / 风险评估
│  ├─ 指标：覆盖、通过率、缺陷密度、逃逸率、重开率
│  ├─ 准出门禁四问：测全了吗 / 结果可信吗 / 收敛了吗 / 风险可控吗
│  ├─ 风险 = 发生概率 × 影响程度
│  ├─ 事故复盘：时间线 → 根因 → 为什么没测到 → 改进
│  └─ 避雷：拿通过率当质量、隐瞒遗留风险、复盘甩锅
├─ ④ 自动化测试 ⭐⭐⭐⭐⭐
│  ├─ 自动化边界：高频回归 / 稳定接口 / 可断言 / 高价值
│  ├─ 框架五层：用例 / AW / 协议驱动 / 数据环境 / 基础设施
│  ├─ AW 设计：原子 / 业务 / 场景三层，单一职责、幂等、可组合
│  ├─ 接口自动化：契约、参数、错误码、幂等、数据清理
│  ├─ 稳定性：条件等待、数据隔离、重试归因、隔离区
│  ├─ CI/CD：分层流水线、质量门禁、并行、报告
│  └─ 避雷：自动化=UI、sleep、强依赖、弱断言、不治理 flaky
├─ ⑤ AI 辅助研发测试 ⭐⭐⭐
│  ├─ 定位：AI 扩大候选集，人负责判断与风险
│  ├─ 场景：用例生成 / 脚本骨架 / 日志分析 / 缺陷定位 / 报告
│  ├─ 闭环：输入 → 生成 → 校验 → 执行 → 反馈 → 沉淀
│  ├─ Prompt 五要素：角色 / 上下文 / 任务 / 约束 / 输出格式
│  ├─ 三道闸门：事实校验 / 可执行校验 / 人工评审
│  └─ 避雷：当权威、不校验、泄露数据、只讲概念不举例
├─ ⑥ 开发转验证话术
│  ├─ 总公式：承认 → 迁移 → 证据 → 计划
│  ├─ 动机：不是逃离开发，而是能力迁移 + 价值认同
│  ├─ 优势：读代码、写脚本、搭环境、预判风险
│  └─ 短板：承认测试体系经验少，用方法论 + 项目证据补
└─ ⑦ 反问面试官
   ├─ 技术面：日常验证、AW 框架、环境、CI、最大质量挑战
   ├─ 主管面：团队目标、成功标准、路线图、协作方式
   ├─ HR 面：培养、绩效、地点、流程
   └─ 加分反问：前三个月优先解决什么 / 团队最大痛点是什么`

// 知识地图 SVG：中心 → 3 个模块 → 7 个章节
const mapGroups = [
  { name: '测试核心方法', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '工程化与 AI', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '面试表达', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: '测试分析 ⭐⭐⭐⭐⭐', group: 0 },
  { num: '②', label: '测试设计 ⭐⭐⭐⭐⭐', group: 0 },
  { num: '③', label: '测试评估 ⭐⭐⭐⭐', group: 0 },
  { num: '④', label: '自动化测试 ⭐⭐⭐⭐⭐', group: 1 },
  { num: '⑤', label: 'AI 辅助 ⭐⭐⭐', group: 1 },
  { num: '⑥', label: '转岗话术', group: 2 },
  { num: '⑦', label: '反问清单', group: 2 },
]

const groupRanges = [
  { from: 0, to: 2 },
  { from: 3, to: 4 },
  { from: 5, to: 6 },
]

const leafY = (i: number) => 34 + i * 52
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

// 说明：本页为总览，不加载 CodeRunner；测试分析、测试设计、测试评估、自动化、AI 五个核心页各有一个可运行模拟。
</script>
