<template>
  <div>
    <h1 class="page-title">⑨ 缺陷与度量</h1>
    <p class="page-subtitle">发现缺陷只是开始 —— 能不能被复现、被修复、被度量，才决定测试的最终价值</p>

    <h2 class="section-title">🐞 缺陷生命周期</h2>
    <div class="section-content">
      <p>一条缺陷从被发现到关闭，会经过几个明确的状态。状态流转本身就能暴露流程问题 ——
      比如大量缺陷长期停在「已修复未验证」，说明<strong>验证环节没人负责</strong>。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label="缺陷生命周期状态机：New 新建 → Assigned 已分配 → Fixed 已修复 → Verified 已验证 → Closed 已关闭，并有一条从 Verified 回到 Assigned 的 Reopen 回边"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="defect-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
          <marker id="defect-reopen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#dc2626" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="280" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in 4"
          :key="'state-arrow-' + i"
          :d="stateArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="2"
          stroke-opacity="0.6"
          marker-end="url(#defect-arrow)"
        />

        <path
          :d="reopenPath()"
          fill="none"
          stroke="#dc2626"
          stroke-width="1.8"
          stroke-opacity="0.7"
          stroke-dasharray="6 5"
          marker-end="url(#defect-reopen)"
        />
        <text
          x="480"
          y="214"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#b91c1c"
          font-size="12.5"
          font-weight="600"
        >Reopen 重新打开（修复无效）</text>

        <g v-for="(state, i) in lifecycle" :key="state.title">
          <rect
            :x="stateX(i)"
            :y="stateTop"
            :width="stateW"
            :height="stateH"
            rx="14"
            :fill="state.done ? '#16a34a' : '#fffbeb'"
            :stroke="state.done ? '#16a34a' : '#fde68a'"
            stroke-width="1.3"
          />
          <text
            :x="stateCenter(i)"
            :y="stateTop + stateH / 2"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="state.done ? '#ffffff' : '#92400e'"
            font-size="14.5"
            font-weight="700"
          >{{ state.title }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p>中间还有两条回边：<strong>Reopen（重新打开）</strong>从 Verified 回到 Assigned，表示修复无效；
      <strong>Rejected / Duplicate</strong> 表示不是缺陷或重复提交。
      统计 <strong>Reopen 率</strong>能看出修复质量 —— 如果 30% 的缺陷修完又被打开，
      说明开发只改了现象，没找到根因。</p>
    </div>

    <h2 class="section-title">⚖️ 严重度 vs 优先级：两个维度，别混为一谈</h2>
    <div class="section-content">
      <p><strong>严重度（Severity）</strong>是缺陷本身对系统的破坏程度，由测试判定；
      <strong>优先级（Priority）</strong>是修复的紧急程度，由业务/产品判定。两者经常不一致：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th></th><th>高优先级</th><th>低优先级</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>高严重度</strong></td>
          <td>支付扣款后订单未生成 —— 立刻修</td>
          <td>某个冷门机型崩溃 —— 影响面小，排期修</td>
        </tr>
        <tr>
          <td><strong>低严重度</strong></td>
          <td>首页错别字 —— 严重度低但对外影响大，马上改</td>
          <td>后台日志格式不统一 —— 有空再说</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 常见错误：把「我觉得严重」当成「优先级高」。</strong>
      严重度是<strong>技术判断</strong>（数据丢了、流程断了、安全漏洞），
      优先级是<strong>业务判断</strong>（影响多少用户、是否阻断发布、有没有临时方案）。
      让测试定义严重度、让业务定义优先级，两边都别越界。
    </div>

    <h2 class="section-title">📝 一条能「直接开工」的 Bug 报告</h2>
    <div class="section-content">
      <p>测试的价值不只在「发现」，还在「让别人能高效地修」。一条低质量报告会让开发来回问三轮，
      而一轮沟通的成本往往比修复本身还高。高质量报告有六个硬指标：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>要素</th><th>要求</th><th>反例</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>标题</strong></td><td>「在什么条件下，什么操作，出现什么异常」</td><td>「下单有问题」</td></tr>
        <tr><td><strong>复现步骤</strong></td><td>编号 + 精确输入，任何人照着能重现</td><td>「按正常流程操作」</td></tr>
        <tr><td><strong>预期结果</strong></td><td>依据需求写，唯一可判定</td><td>「应该正常」</td></tr>
        <tr><td><strong>实际结果</strong></td><td>现象 + 错误信息，不夹带猜测</td><td>「反正就是不对」</td></tr>
        <tr><td><strong>环境</strong></td><td>版本、浏览器/系统、账号、数据</td><td>什么都不写</td></tr>
        <tr><td><strong>证据</strong></td><td>截图 / 录屏 / 日志 / 请求 ID / 时间点</td><td>「我这儿能看到」</td></tr>
      </tbody>
    </table>

    <CodeRunner :initial-code="bugReportLab" />

    <div class="highlight-box">
      <strong>💡 注意第三条：</strong>它看起来「信息不少」，但全是<strong>用户转述 + 现象描述</strong> ——
      没有一次自己复现过。这样的报告开发拿到后，第一步不是修，而是<strong>先花半天复现</strong>。
      高质量报告的标准不是「写得长」，而是<strong>「看完就能直接动手」</strong>。
    </div>

    <h2 class="section-title">📊 度量：别让数字骗了你</h2>
    <div class="section-content">
      <p>测试团队最常汇报的指标是<strong>用例通过率</strong>。它看起来直观，但几乎不能说明质量 ——
      因为<strong>你可以通过写一堆永远不会失败的用例，把它刷到 100%</strong>。</p>
      <p>真正有信息量的指标是这几个：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>指标</th><th>公式</th><th>回答什么问题</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>缺陷逃逸率</strong></td><td>上线后发现的缺陷 ÷（上线前 + 上线后）</td><td>我们的测试漏了多少？</td></tr>
        <tr><td><strong>用例有效性</strong></td><td>发现的缺陷数 ÷ 执行的用例数</td><td>用例是在找 bug，还是在走过场？</td></tr>
        <tr><td><strong>缺陷密度</strong></td><td>缺陷数 ÷ 代码规模（KLOC）</td><td>哪块代码最危险？</td></tr>
        <tr><td><strong>Reopen 率</strong></td><td>重新打开的缺陷 ÷ 已关闭的缺陷</td><td>修复是否触及根因？</td></tr>
        <tr><td><strong>平均修复时长</strong></td><td>从 Assigned 到 Verified 的平均时间</td><td>流程堵在哪一环？</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>看一个真实到有点扎心的对比：三个迭代的通过率、逃逸率和用例有效性。</p>
    </div>

    <CodeRunner :initial-code="metricsLab" />

    <div class="highlight-box warning">
      <strong>⚠️ 迭代 A 的通过率是 100%，但它不是最好的。</strong>
      <br/>· 100% 通过率只说明「写了的用例都没失败」，不说明「该写的用例都写了」。
      <br/>· 迭代 B 的 300 条用例只发现了 6 个缺陷 —— <strong>平均 50 条用例才抓到一个</strong>，
      大量用例在重复验证同一件事。用例数不是 KPI。
      <br/>· 迭代 C 的通过率最低（97.5%），但逃逸率最低、有效性最高 ——
      它把力气花在了真正有风险的地方。
      <br/><br/>
      更合理的组合是：<strong>逃逸率 + 缺陷密度 + 用例有效性</strong>，
      再配一个<strong>「高危场景覆盖率」</strong>，而不是只盯通过率。
    </div>

    <h2 class="section-title">🎯 缺陷聚集：把力气花在对的地方</h2>
    <div class="section-content">
      <p>第 ① 章提过的「二八定律」在缺陷上体现得尤其明显：<strong>大约 80% 的缺陷集中在 20% 的模块</strong>。
      原因通常是模块本身复杂、改动频繁、或者缺少设计评审。</p>
      <p>所以测试策略应该是：<strong>按模块统计历史缺陷密度 → 高风险模块加测 → 每次发版后重新统计</strong>。
      这比「平均分配测试时间」有效得多，也是下一章「风险驱动测试」的数据基础。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>
      缺陷要能复现、能判定、能追溯；严重度归测试，优先级归业务；
      Bug 报告的目标是「看完就能动手」；
      通过率是最容易造假的指标，逃逸率、有效性和缺陷密度才真正反映测试质量；
      缺陷是聚集的，测试资源应该跟着风险走。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 缺陷生命周期：横向状态机节点图
const lifecycle = [
  { title: 'New 新建', done: false },
  { title: 'Assigned 已分配', done: false },
  { title: 'Fixed 已修复', done: false },
  { title: 'Verified 已验证', done: true },
  { title: 'Closed 已关闭', done: true },
]
const stateW = 150
const stateH = 64
const stateTop = 70
const stateX = (i: number) => 25 + i * 190
const stateCenter = (i: number) => stateX(i) + stateW / 2
const stateArrow = (i: number) => {
  const r = stateX(i) + stateW
  const nl = stateX(i + 1)
  return 'M ' + (r + 2) + ' 102 C ' + (r + 14) + ' 102, ' + (nl - 14) + ' 102, ' + (nl - 4) + ' 102'
}
const reopenPath = () =>
  'M ' + stateCenter(3) + ' ' + (stateTop + stateH + 2) +
  ' C ' + stateCenter(3) + ' 210, ' + stateCenter(1) + ' 210, ' + stateCenter(1) + ' ' + (stateTop + stateH + 4)

const bugReportLab = `// 三条 Bug 报告，按六个硬指标打分
// 每个指标合格得 1 分，满分 6 分

const RULES = [
  '标题说清条件+操作+异常',
  '有可复现的编号步骤',
  '预期结果唯一可判定',
  '实际结果含错误信息',
  '环境信息完整',
  '附带证据（截图/日志/ID）',
]

const reports = [
  {
    id: 'BUG-101',
    title: '下单有问题',
    text: '用户说下不了单，你们看看。',
    checks: [false, false, false, false, false, false],
  },
  {
    id: 'BUG-102',
    title: '点击支付后页面白屏',
    text: '复现：1. 加入商品 2. 使用券 A 3. 点支付\\n预期：跳转收银台\\n实际：白屏，控制台 TypeError\\n环境：v2.3.1 / Chrome 131 / 账号 u1001\\n证据：见附件录屏 + 请求 ID req_8f2a',
    checks: [true, true, true, true, true, true],
  },
  {
    id: 'BUG-103',
    title: '优惠券用不了（偶现）',
    text: '有用户反馈优惠券点了没反应，刷新一下有时候又好了。',
    checks: [false, false, false, true, false, false],
  },
]

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log(pad('报告', 10) + pad('标题', 26) + pad('得分', 8) + '缺失项')
log('──────────────────────────────────────────────────────────────────')
for (const r of reports) {
  const score = r.checks.filter(Boolean).length
  const missing = []
  for (let i = 0; i < RULES.length; i++) {
    if (!r.checks[i]) missing.push(RULES[i])
  }
  log(pad(r.id, 10) + pad(r.title, 26) + pad(score + ' / 6', 8) + (missing.length ? missing.join('；') : '无'))
}
log('')
log('BUG-102 可以直接开工：开发照着步骤就能复现，')
log('错误信息、环境、请求 ID 都在，定位时间可能只要 10 分钟。')
log('')
log('BUG-101 和 BUG-103 拿到手，开发的第一步不是修，是复现。')
log('测试省下的 10 分钟，会变成开发多花的 2 小时。')
log('')
log('记住：Bug 报告的目标不是「记下来」，而是「让别人能立刻动手」。')`

const metricsLab = `// 三个迭代的真实指标对比
const releases = [
  { name: '迭代 A', cases: 120, executed: 120, passed: 120, found: 30, escaped: 3 },
  { name: '迭代 B', cases: 300, executed: 300, passed: 299, found: 6,  escaped: 12 },
  { name: '迭代 C', cases: 80,  executed: 80,  passed: 78,  found: 45, escaped: 2 },
]

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log(pad('迭代', 9) + pad('用例数', 8) + pad('通过率', 9) + pad('发现缺陷', 10) + pad('逃逸率', 9) + pad('用例有效性', 12))
log('──────────────────────────────────────────────────────────────────────')
for (const r of releases) {
  const passRate = (r.passed / r.executed * 100).toFixed(1) + '%'
  const escapeRate = (r.escaped / (r.found + r.escaped) * 100).toFixed(0) + '%'
  const effectiveness = (r.found / r.cases * 100).toFixed(0) + '%'
  log(pad(r.name, 9) + pad(r.cases, 8) + pad(passRate, 9) + pad(r.found, 10) + pad(escapeRate, 9) + pad(effectiveness, 12))
}
log('')
log('迭代 A：通过率 100%，看起来完美。')
log('  但 120 条用例只发现了 30 个缺陷，还漏了 3 个到线上。')
log('  「全绿」只说明用例没失败，不说明用例够不够。')
log('')
log('迭代 B：300 条用例，通过率 99.7%，但漏了 12 个到线上。')
log('  通过率几乎满分，逃逸率却是 67% ——')
log('  平均 50 条用例才抓到一个缺陷，大量用例在重复验证同一件事。')
log('  用例数量不是质量，只会把「通过率」这个数字稀释得更好看。')
log('')
log('迭代 C：通过率最低（97.5%），但逃逸率最低（4%）、有效性最高。')
log('  它把用例集中在了高风险区域，失败的 2 条恰恰是有价值的信号。')
log('')
log('结论：')
log('  通过率回答「写了的用例过得怎么样」，')
log('  逃逸率和有效性回答「我们到底有没有用」。')
log('  只看通过率，等于只看体温计没插进嘴里。')`
</script>
