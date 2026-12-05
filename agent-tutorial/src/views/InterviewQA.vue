<template>
  <div>
    <h1 class="page-title">⑨ 2026 Agent 岗面试高频题</h1>
    <p class="page-subtitle">从「知道 ReAct」到「能证明自己上过生产」—— 问题清单 + 答题骨架 + 反问</p>

    <h2 class="section-title">📈 2026 面试趋势：三个明显变化</h2>
    <table class="data-table">
      <thead>
        <tr><th>变化</th><th>表现</th><th>你要准备什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>从概念到生产</strong></td><td>不再问「什么是 Agent」，而是「你怎么让它稳定、便宜、可回归」</td><td>失败处理、评测、成本、Trace</td></tr>
        <tr><td><strong>上下文工程升温</strong></td><td>缓存、压缩、记忆、工具输出治理成为必问</td><td>前缀缓存、滑窗/摘要、按需检索</td></tr>
        <tr><td><strong>MCP / A2A 进入 JD</strong></td><td>工具治理、协议安全、企业网关</td><td>Host/Client/Server、审批、租户隔离</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🗂️ 高频题速查表</h2>
    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>考点</th><th>回答骨架</th></tr>
      </thead>
      <tbody>
        <tr><td>Agent 和 Workflow / Chatbot 的区别？</td><td>本质定义</td><td>流程由谁决定；是否循环；是否自主选工具；错误能否自恢复。</td></tr>
        <tr><td>ReAct / Plan-and-Execute / Reflection 怎么选？</td><td>范式</td><td>ReAct 适合边做边看；Plan 适合步骤可预估；Reflection 适合可验证任务，代价是 token。</td></tr>
        <tr><td>什么时候不该用 Agent？</td><td>边界</td><td>步骤固定/少于 3 步、要求 100% 确定、只是文本变换 —— 用代码或单次调用。</td></tr>
        <tr><td>多 Agent 什么时候值得？</td><td>成本</td><td>并行、工具隔离、上下文窗口、模型异构；否则单 Agent 更便宜，成本常 4–15 倍。</td></tr>
        <tr><td>工具 schema 怎么设计？</td><td>Tool Calling</td><td>描述具体、参数少、枚举约束、错误可读、幂等、按风险分级。</td></tr>
        <tr><td>模型并行调多个工具怎么处理？</td><td>协议细节</td><td>并发执行；所有 tool_result 放同一条 user 消息；失败也回 is_error。</td></tr>
        <tr><td>工具失败/超时怎么办？</td><td>可靠性</td><td>结构化错误回灌、重试/退避、降级、最大迭代、人工升级。</td></tr>
        <tr><td>上下文太长怎么管？</td><td>Context</td><td>稳定前缀 + 滑窗 + 摘要 + 按需检索 + 工具结果截断。</td></tr>
        <tr><td>Prompt Cache 为什么没命中？</td><td>缓存</td><td>前缀不匹配：改工具、塞时间、切模型、把易变内容放前面。</td></tr>
        <tr><td>RAG 还是微调？</td><td>选型</td><td>知识频繁变、要引用 → RAG；稳定格式/风格/领域语言 → 微调；可组合。</td></tr>
        <tr><td>幻觉怎么治理？</td><td>可信</td><td>检索支撑、引用、结构化输出、事实校验、拒答策略、人工复核。</td></tr>
        <tr><td>MCP 是什么？</td><td>协议</td><td>Agent 与工具/数据源的标准连接；JSON-RPC；Tools/Resources/Prompts；解决 N×M 集成。</td></tr>
        <tr><td>MCP 能保证安全吗？</td><td>安全</td><td>不能；协议不强制审批；治理在 Server 与后端之间：鉴权、租户、校验、审计、沙箱。</td></tr>
        <tr><td>怎么评估 Agent？</td><td>评测</td><td>组件/轨迹/端到端三层；golden set + 线上采样 + 人工复核。</td></tr>
        <tr><td>LLM-as-judge 怎么校准？</td><td>评测</td><td>跨模型、人工标签、rubric、长度偏好、抽样复核。</td></tr>
        <tr><td>Agent 卡在循环里怎么恢复？</td><td>故障</td><td>工具层错误、推理层最大迭代/循环检测、规划层换路径、最后人工升级。</td></tr>
        <tr><td>执行到一半服务重启怎么办？</td><td>状态</td><td>checkpoint / pending 状态持久化；恢复消息链、工具调用、迭代数和预算。</td></tr>
        <tr><td>怎么降成本/延迟？</td><td>性能</td><td>缓存、模型分级、并行、摘要、结果复用、P95 监控、每任务预算。</td></tr>
        <tr><td>怎么防越权/危险操作？</td><td>安全</td><td>最小权限、工具白名单、沙箱、写操作审批、幂等、审计。</td></tr>
        <tr><td>多租户怎么隔离？</td><td>平台</td><td>tenant_id 全链路、JWT、RBAC、配额、密钥隔离、审计。</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧯 必背框架 1：Agent 卡死怎么恢复</h2>
    <div class="section-content">
      <p>这是 2026 非常高频的场景题。不要只回答「加最大轮次」，要分四层：</p>
    </div>
    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + iqTrackH"
        role="img"
        aria-label="Agent 卡死的四层恢复：工具层、推理层、规划层，最后由人工升级兜底"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="iqTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(iqSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in iqSteps" :key="stage.title">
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
    <table class="data-table">
      <thead>
        <tr><th>层</th><th>具体动作</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td>工具层</td><td>工具异常不抛出到模型外；返回可读错误码和修复建议</td><td>模型能根据错误换参数</td></tr>
        <tr><td>推理层</td><td>最大迭代、重复调用检测、单任务 token 预算、熔断</td><td>防止无限循环烧钱</td></tr>
        <tr><td>规划层</td><td>Reflection 总结失败原因，换工具/换路径/拆子任务</td><td>从「重试」升级为「换策略」</td></tr>
        <tr><td>人工层</td><td>高风险或多次失败转人工，保留完整 Trace</td><td>安全与可解释</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🏗️ 必背框架 2：设计一个生产 Agent（45 分钟）</h2>
    <table class="data-table">
      <thead>
        <tr><th>时间</th><th>做什么</th><th>产出</th></tr>
      </thead>
      <tbody>
        <tr><td>0–5 min</td><td>澄清范围、规模、延迟、预算</td><td>约束清单</td></tr>
        <tr><td>5–12 min</td><td>单 Agent 还是多 Agent，给理由</td><td>拓扑决策</td></tr>
        <tr><td>12–22 min</td><td>画编排：中心调度/层级/黑板</td><td>架构图</td></tr>
        <tr><td>22–30 min</td><td>状态与记忆：短期/长期/共享/checkpoint</td><td>状态模型</td></tr>
        <tr><td>30–37 min</td><td>失败处理：超时、重试、熔断、循环、人工</td><td>可靠性方案</td></tr>
        <tr><td>37–43 min</td><td>评测与成本：golden set、指标、预算</td><td>验收标准</td></tr>
        <tr><td>43–45 min</td><td>10 倍规模改什么、最大风险</td><td>收尾</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🔍 项目深挖：面试官会追什么</h2>
    <table class="data-table">
      <thead>
        <tr><th>追问</th><th>想区分什么</th><th>回答建议</th></tr>
      </thead>
      <tbody>
        <tr><td>为什么用多 Agent？</td><td>是否盲目堆概念</td><td>给具体收益：并行/隔离/上下文/模型异构；给成本数字。</td></tr>
        <tr><td>记忆怎么设计？</td><td>是否只会塞历史</td><td>短期滑窗 + 摘要；长期向量库；工作记忆用状态图。</td></tr>
        <tr><td>最大的工程挑战？</td><td>是否真做过</td><td>讲一个具体 bug：Schema 召回错、SQL 越权、审批恢复丢状态。</td></tr>
        <tr><td>效果怎么衡量？</td><td>是否有数据意识</td><td>成功率、准确率、P95、tokens、人工介入率；给前后对比。</td></tr>
        <tr><td>如果重做会改什么？</td><td>反思能力</td><td>把 EventBus 换 MQ、把审批接工单、把 Trace 接 Langfuse/OTel。</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🙋 反问清单（显示你在想生产）</h2>
    <div class="highlight-box">
      · 团队现在 Agent 的线上成功率、P95 延迟、每任务成本大概是什么量级？<br/>
      · 评测是离线 golden set 为主，还是已经有线上采样和人工复核？<br/>
      · 工具接入是各团队自建，还是有统一的 MCP 网关/权限治理？<br/>
      · 高风险写操作现在怎么审批？失败恢复是重跑还是断点续跑？<br/>
      · 这个岗位前 3 个月最希望解决的一个具体问题是什么？
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章记忆点：</strong>面试官要听的是「约束 + 取舍 + 指标」，不是名词堆砌。
      每个方案都补一句「代价是什么、怎么验证」。
    </div>
  </div>
</template>

<script setup lang="ts">
// 本页以高频题与答题框架为主，不需要可运行示例。

// Agent 卡死的四层恢复：纵向步骤轨道
const iqSteps = [
  { title: '工具层', desc: 'try/catch + 结构化错误', tone: 'wait' },
  { title: '推理层', desc: '最大迭代 + 循环检测', tone: 'wait' },
  { title: '规划层', desc: 'Reflection 换路径', tone: 'wait' },
  { title: '人工升级', desc: '审批 / 兜底', tone: 'danger' },
]

const stepY = (i: number) => 56 + i * 74
const iqTrackH = 56 + (iqSteps.length - 1) * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  wait: { dot: '#7c3aed', title: '#5b21b6' },
  danger: { dot: '#dc2626', title: '#991b1b' },
}
</script>
