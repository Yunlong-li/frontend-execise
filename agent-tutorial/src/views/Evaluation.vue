<template>
  <div>
    <h1 class="page-title">⑧ 评测、可观测与成本</h1>
    <p class="page-subtitle">Agent 不是「跑通一次」就上线 —— 你要能证明它稳定、便宜、可回归</p>

    <h2 class="section-title">😵 为什么 Agent 评测比普通接口难</h2>
    <div class="section-content">
      <p>普通接口的测试是「输入 → 断言输出」。Agent 的输出是自然语言、步骤是动态的、工具调用次数不固定，
      同一问题跑两次可能走不同路径。所以不能只看最终答案，必须看<strong>轨迹</strong>。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>难点</th><th>表现</th><th>应对</th></tr>
      </thead>
      <tbody>
        <tr><td>非确定性</td><td>同样输入，两次答案不同</td><td>多次采样、统计指标、温度调低</td></tr>
        <tr><td>多步轨迹</td><td>答案对但工具调错/绕路</td><td>步骤级评估 + 轨迹匹配</td></tr>
        <tr><td>开放式输出</td><td>没有唯一标准答案</td><td>rubric、LLM-as-judge、人工抽检</td></tr>
        <tr><td>成本/延迟波动</td><td>token 和耗时随路径变化</td><td>每任务成本、P95 延迟</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧱 三层评估</h2>
    <table class="data-table">
      <thead>
        <tr><th>层级</th><th>评什么</th><th>例子</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>组件级</strong></td><td>单点能力</td><td>工具选择准确率、RAG 召回率、SQL 可执行率</td><td>快速定位问题</td></tr>
        <tr><td><strong>轨迹级</strong></td><td>多步过程</td><td>计划是否合理、循环是否终止、工具参数是否最优</td><td>Agent 专项</td></tr>
        <tr><td><strong>端到端</strong></td><td>业务结果</td><td>任务成功率、人工介入率、每任务成本</td><td>上线门禁</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 核心：</strong>三层的指标要能串起来。端到端失败了，能下钻到是哪一步的组件指标掉了，
      而不是只知道「这题没过」。
    </div>

    <h2 class="section-title">📏 必会指标</h2>
    <table class="data-table">
      <thead>
        <tr><th>指标</th><th>定义</th><th>关注点</th></tr>
      </thead>
      <tbody>
        <tr><td>任务成功率</td><td>成功完成 / 总任务</td><td>业务可用性</td></tr>
        <tr><td>执行准确率</td><td>结果集与期望一致 / 总数</td><td>Text-to-SQL、数据分析</td></tr>
        <tr><td>工具选择准确率</td><td>选对工具且参数命中 / 总数</td><td>Agent 工具编排</td></tr>
        <tr><td>Faithfulness</td><td>答案是否被检索内容支持</td><td>RAG 幻觉</td></tr>
        <tr><td>P95 延迟</td><td>95% 请求的耗时上限</td><td>体验</td></tr>
        <tr><td>每任务成本</td><td>tokens × 单价 + 工具成本</td><td>商业化</td></tr>
        <tr><td>错误率</td><td>失败运行 / 总运行</td><td>稳定性</td></tr>
        <tr><td>人工介入率</td><td>需要审批/兜底的运行占比</td><td>自动化程度</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🧪 跑一个：执行准确率与 Judge 校准</h2>
    <div class="section-content">
      <p>Text-to-SQL 不要比较 SQL 字符串，要比较<strong>结果集</strong>。下面先算执行准确率，
      再用混淆矩阵看 LLM-as-judge 是否靠谱。</p>
    </div>
    <CodeRunner :initial-code="accuracyDemo" />
    <CodeRunner :initial-code="judgeDemo" />

    <h2 class="section-title">⚖️ LLM-as-judge 的正确用法</h2>
    <div class="section-content">
      <p>Judge 不是「让模型自己给自己打分」，那会共享盲区。生产上要注意：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>做法</th></tr>
      </thead>
      <tbody>
        <tr><td>跨模型家族</td><td>被评模型和评审模型尽量不同厂商/不同家族</td></tr>
        <tr><td>人工校准</td><td>上线前用 50–100 条人工标签算一致率</td></tr>
        <tr><td>长度偏好</td><td>更长的答案容易被判高分，需检测并修正</td></tr>
        <tr><td>评分标准</td><td>给 rubric，不给模糊的「好不好」</td></tr>
        <tr><td>抽样复核</td><td>线上每周抽 50–100 条人工看</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🚦 CI 门禁与线上监控</h2>
    <div class="state-diagram">
      <svg
        :viewBox="'0 0 960 ' + evalTrackH"
        role="img"
        aria-label="CI 门禁闭环：Golden Set、CI 回归、指标阈值、灰度发布、线上采样，最后回灌 Golden Set"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" :height="evalTrackH" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(evalSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in evalSteps" :key="stage.title">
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
        <tr><th>场景</th><th>建议门禁</th></tr>
      </thead>
      <tbody>
        <tr><td>Prompt / 模型变更</td><td>任务成功率不得低于当前版本；关键工具准确率 ≥ 0.95</td></tr>
        <tr><td>写操作 / 不可逆动作</td><td>安全集零失败；必须走审批</td></tr>
        <tr><td>RAG 变更</td><td>Faithfulness、Context Recall 不得下降</td></tr>
        <tr><td>线上</td><td>错误率、P95 延迟、每任务成本、缓存命中率告警</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">💬 高频追问 & 回答</h2>
    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>回答要点</th></tr>
      </thead>
      <tbody>
        <tr><td>怎么评估一个 Agent？</td><td>三层：组件级、轨迹级、端到端；离线 golden set + 线上采样 + 人工复核。</td></tr>
        <tr><td>LLM-as-judge 怎么保证可靠？</td><td>跨模型、人工标签校准、rubric、长度偏好检测、抽样复核。</td></tr>
        <tr><td>一次失败怎么定位？</td><td>看 Trace：LLM 输入输出、工具参数/结果、检索命中、错误码，逐层排除。</td></tr>
        <tr><td>怎么防止评测过拟合？</td><td>数据集版本化、定期刷新、留出集、线上真实用例回灌。</td></tr>
        <tr><td>成本和效果怎么平衡？</td><td>按任务分级：简单走小模型/缓存，复杂走大模型；用每任务成本做预算。</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 本章记忆点：</strong>看轨迹不只看答案；三层评估；结果集比较；Judge 要校准；
      CI 门禁 + 线上采样 + 失败回灌。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// CI 门禁闭环：纵向步骤轨道
const evalSteps = [
  { title: 'Golden Set', desc: '覆盖核心场景的离线回归集', tone: 'done' },
  { title: 'CI 回归', desc: '每次改动自动跑一遍', tone: 'wait' },
  { title: '指标阈值', desc: '成功率 / 准确率不得下降', tone: 'wait' },
  { title: '灰度发布', desc: '小流量验证真实表现', tone: 'done' },
  { title: '线上采样', desc: '持续抽样监控线上效果', tone: 'wait' },
  { title: '回灌 Golden Set', desc: '失败样本补回回归集，形成闭环', tone: 'done' },
]

const stepY = (i: number) => 56 + i * 74
const evalTrackH = 56 + (evalSteps.length - 1) * 74 + 31 + 38
const stepTones: Record<string, { dot: string; title: string }> = {
  done: { dot: '#16a34a', title: '#166534' },
  wait: { dot: '#7c3aed', title: '#5b21b6' },
}

const accuracyDemo = `// 执行准确率：比较结果集，而不是比较 SQL 字符串
const golden = [
  { id: 'q1', expected: [['SH001', 2.1], ['SH002', 1.8]] },
  { id: 'q2', expected: [['2026-01', 100], ['2026-02', 120]] },
  { id: 'q3', expected: [['C001', 1]] }
]
const actual = [
  { id: 'q1', rows: [['SH002', 1.8], ['SH001', 2.1]] },
  { id: 'q2', rows: [['2026-01', 100]] },
  { id: 'q3', rows: [['C001', 1]] }
]

const normalize = (rows) => rows
  .map((row) => row.map((value) => typeof value === 'number' ? value.toFixed(2) : String(value)).join(':'))
  .sort()
  .join('|')

let passed = 0
for (const item of golden) {
  const found = actual.find((row) => row.id === item.id)
  const ok = found && normalize(found.rows) === normalize(item.expected)
  if (ok) passed += 1
  log(item.id + ' ' + (ok ? 'PASS' : 'FAIL'))
}
log('执行准确率: ' + passed + '/' + golden.length + ' = ' + (passed / golden.length * 100).toFixed(1) + '%')
log('注意：q2 少了 2026-02，结果集不等，判 FAIL')`

const judgeDemo = `// LLM-as-judge 校准：混淆矩阵 + 准确率
const labels = [
  { gold: true, judge: true },
  { gold: true, judge: false },
  { gold: false, judge: true },
  { gold: false, judge: false },
  { gold: true, judge: true },
  { gold: false, judge: false }
]
let tp = 0
let fp = 0
let fn = 0
let tn = 0
for (const item of labels) {
  if (item.gold && item.judge) tp += 1
  else if (!item.gold && item.judge) fp += 1
  else if (item.gold && !item.judge) fn += 1
  else tn += 1
}
const accuracy = (tp + tn) / labels.length
const precision = tp / (tp + fp)
const recall = tp / (tp + fn)
const f1 = 2 * precision * recall / (precision + recall)
log('TP=' + tp + ' FP=' + fp + ' FN=' + fn + ' TN=' + tn)
log('准确率: ' + (accuracy * 100).toFixed(1) + '%')
log('精确率: ' + (precision * 100).toFixed(1) + '%')
log('召回率: ' + (recall * 100).toFixed(1) + '%')
log('F1: ' + (f1 * 100).toFixed(1) + '%')
log('judge 必须用人工标签校准，且尽量跨模型家族')`
</script>
