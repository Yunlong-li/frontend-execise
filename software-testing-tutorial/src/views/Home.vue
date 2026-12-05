<template>
  <div>
    <h1 class="page-title">软件测试</h1>
    <p class="page-subtitle">用有限的用例，换最大概率的缺陷发现 —— 测试不是「跑一遍看看」，而是一门设计学</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 480"
        role="img"
        aria-label="软件测试知识地图：中心为软件测试，按基础与层次、用例设计方法、落地与度量、策略实战四个模块连接 10 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="480" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            :y="leafY(i) - 15"
            width="370"
            height="30"
            rx="15"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="14.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 23" width="154" height="46" rx="13" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="15"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="11"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#65a30d" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="20"
          font-weight="700"
        >软件测试</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ecfccb"
          font-size="12"
        >10 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <div class="highlight-box">
      <strong>一句话定义：</strong>
      软件测试是<strong>用有限的用例，去最大化发现缺陷的概率</strong>的过程。
      注意这里有两个关键词：<strong>有限</strong>和<strong>概率</strong> ——
      输入空间几乎是无限的，穷举不可能；所以测试的核心不是「多跑」，而是「<strong>选得准</strong>」。
      这也是本教程的主线：<strong>用例设计方法</strong>。
    </div>

    <h2 class="section-title">🎯 测试到底在证明什么</h2>
    <div class="section-content">
      <p>很多人对测试有一个根本误解：<em>「测试通过了，说明没有 bug。」</em></p>
      <p>Dijkstra 早就说过：<strong>测试只能证明缺陷存在，永远不能证明缺陷不存在。</strong>
      你的用例覆盖了 100 个输入，第 101 个仍然可能崩溃。所以测试的目标不是「证明正确」，
      而是<strong>以尽可能低的成本，尽早暴露尽可能多的缺陷</strong>。</p>
      <p>这也解释了为什么「随手点几下」不能算测试：没有设计过的用例，
      只是在验证「我以为会走的那条路」，而缺陷恰恰喜欢躲在「我没想到的那条路」上。</p>
    </div>

    <h2 class="section-title">🧪 同一个 bug，三种测法</h2>
    <div class="section-content">
      <p>下面有一个真实到不能再真实的 bug：需求是「<strong>18 到 60 岁（含两端）</strong>可投保」，
      实现却写成了 <code>age &lt; 60</code>，漏掉了 60 岁这一个点。</p>
      <p>三种策略跑同一个函数，看看谁能抓住它：</p>
    </div>

    <CodeRunner :initial-code="threeStrategies" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意看：</strong>策略 A 和 B 都没有报错，但它们是<strong>「假绿」</strong>——
      不是代码没问题，而是用例没覆盖到出问题的地方。只有策略 C 用<strong>边界值</strong>精准命中了那一个点。
      <br/><br/>
      这就是本教程后面八章要反复训练的能力：<strong>从需求和代码结构里，推导出「最值得测的那几个点」</strong>。
      等价类、边界值、判定表、状态迁移、组合测试 —— 每一种方法都是在回答同一个问题：
      <strong>有限的用例预算，该花在哪？</strong>
    </div>

    <h2 class="section-title">🧭 和「前端测试」教程的分工</h2>
    <div class="section-content">
      <p>仓库里已经有一个 <code>testing-tutorial</code>（前端测试），它讲的是
      <strong>「用 JavaScript 怎么写测试」</strong>：断言、<code>describe/it</code>、Mock、组件测试、
      覆盖率工具、TDD 节奏。</p>
      <p>本教程讲的是更前面的一层：<strong>「测试该测什么、用例怎么设计」</strong>。
      它不依赖任何语言和框架 —— 等价类划分、边界值分析、判定表、状态迁移，
      无论你写的是前端、后端、嵌入式还是测试一个 Excel 表格，方法论都通用。</p>
      <p><strong>建议的阅读顺序：</strong>先学本教程（想清楚测什么），
      再去 <code>testing-tutorial</code> 学怎么把它写成自动化测试。方法在前，工具在后。</p>
    </div>

    <h2 class="section-title">📚 怎么读这本教程</h2>
    <div class="section-content">
      <p>每一章都遵循同一个节奏：<strong>讲概念 → 看反例 → 跑一个可执行的判定引擎 → 小结</strong>。
      页面里的示例都是真跑的，不是伪代码：等价类会真的统计用例数，状态迁移会真的生成路径，
      pairwise 会真的算出一组覆盖所有参数对的用例。</p>
      <p>配套的 <code>demo/</code> 目录里还有一个<strong>零依赖的 Node 示例</strong>：
      手写 mini 测试框架 + 用各章方法设计的用例，<code>node demo/demo.js</code> 就能看到
      哪种方法抓到了哪类 bug、哪种方法漏掉了。学完一章，去对照着跑一遍，印象会深得多。</p>
      <p>遇到不认识的英文缩写或测试黑话（比如 soak、SAST/DAST、走查、混沌工程），
      直接翻 <router-link to="/glossary">📖 术语表</router-link>：按主题分组，每个词都有中英对照和一句话解释。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 学完你应该能做到：</strong>
      拿到一份需求，能在 10 分钟内列出<strong>不是拍脑袋、而是有推导依据</strong>的用例集；
      能说清楚「为什么测这几个点、为什么不测那些点」；
      能识别「用例全绿但线上出事故」背后的设计盲区。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `软件测试：用有限的用例，换最大概率的缺陷发现
├─ ① 测试是什么
│  ├─ 目的：不是证明没 bug，而是尽早发现 bug
│  ├─ Error → Defect → Failure 三层模型
│  ├─ 七条原则：穷尽不可能 / 缺陷聚集 / 杀虫剂悖论
│  ├─ 缺陷成本曲线：越晚发现越贵
│  └─ 测试 ≠ 调试：一个是发现，一个是定位修复
├─ ② 层次与类型
│  ├─ 单元 → 集成 → 系统 → 验收（V 模型）
│  ├─ 测试金字塔 / 冰淇淋 / 沙漏
│  ├─ 功能 / 性能 / 安全 / 兼容 / 易用
│  └─ 主路径 / 异常路径 / 边界路径
├─ ③ 等价类与边界值
│  ├─ 有效等价类 / 无效等价类
│  ├─ 边界值：上点 / 离点 / 内点
│  ├─ 两值 vs 三值 vs 健壮性测试
│  └─ 有效类可组合，无效类要逐个击破
├─ ④ 判定表与因果图
│  ├─ 条件桩 / 动作桩 / 规则列
│  ├─ 全组合 → 合并 → 化简
│  ├─ 因果图约束：互斥 / 包含 / 唯一 / 要求
│  └─ 不可能规则必须显式标出
├─ ⑤ 状态迁移测试
│  ├─ 状态 / 事件 / 迁移 / 守卫条件
│  ├─ 0-switch：每条边至少走一次
│  ├─ 1-switch：连续两条边组合
│  ├─ 非法迁移：实现最容易漏的地方
│  └─ 路径爆炸与覆盖取舍
├─ ⑥ 正交与组合测试
│  ├─ 全组合爆炸：7 参数 × 3 值 = 2187
│  ├─ Pairwise：覆盖任意两参数的全部取值对
│  ├─ 正交表 L9 / L18
│  └─ 约束与禁止组合的处理
├─ ⑦ 白盒与覆盖率
│  ├─ 控制流图 / 圈复杂度
│  ├─ 语句 / 分支 / 条件 / 路径覆盖
│  ├─ MC/DC：航空级标准
│  └─ 覆盖率是下限，不是目标
├─ ⑧ 从需求到用例
│  ├─ 可测试性：「快速」「友好」必须量化
│  ├─ 用例要素：编号 / 前置 / 步骤 / 预期 / 优先级
│  ├─ 正向 / 异常 / 边界三分法
│  └─ 用例矩阵与需求追溯矩阵
├─ ⑨ 缺陷与度量
│  ├─ 生命周期：New → Assigned → Fixed → Verified → Closed
│  ├─ 严重度 vs 优先级：不是一回事
│  ├─ Bug 报告：可复现 / 最小化 / 有证据
│  ├─ 缺陷聚集：80% 的缺陷在 20% 的模块
│  └─ 逃逸率 / 缺陷密度 / 用例有效性
├─ ⑩ 测试策略与实战
│  ├─ 风险 = 发生可能性 × 影响程度
│  ├─ 用例预算按风险分配
│  ├─ 探索式测试：设计、执行、学习同时进行
│  └─ 发布门禁：满足什么条件才允许上线
└─ 📖 术语表
   ├─ 层次与模型：V 模型 / 金字塔 / 冰淇淋 / 沙漏 / E2E
   ├─ 黑盒与白盒：等价类 / 边界值 / 判定表 / 状态迁移 / pairwise / MC-DC
   ├─ 安全与可靠性：SAST / DAST / 混沌工程 / 故障注入 / soak / 走查
   ├─ 缺陷与度量：逃逸率 / 缺陷密度 / 重开率 / 准出门禁
   └─ 最容易混淆：SAST vs DAST / 故障注入 vs 混沌工程 / soak vs 压测`

// 知识地图 SVG：中心 → 4 个模块 → 10 个章节
const mapGroups = [
  { name: '基础与层次', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '用例设计', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '落地与度量', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '策略实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '测试是什么', group: 0 },
  { num: '②', label: '层次与类型', group: 0 },
  { num: '③', label: '等价类与边界值', group: 1 },
  { num: '④', label: '判定表与因果图', group: 1 },
  { num: '⑤', label: '状态迁移', group: 1 },
  { num: '⑥', label: '组合测试', group: 1 },
  { num: '⑦', label: '白盒与覆盖率', group: 1 },
  { num: '⑧', label: '需求到用例', group: 2 },
  { num: '⑨', label: '缺陷与度量', group: 2 },
  { num: '⑩', label: '策略与实战', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 6 },
  { from: 7, to: 8 },
  { from: 9, to: 9 },
]

const leafY = (i: number) => 38 + i * 42
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 20
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2

const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)

const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

const threeStrategies = `// 需求：18 到 60 岁（含两端）可投保
// 实现：漏掉了 60 岁这个边界
function canInsure(age) {
  return age >= 18 && age < 60
}

function truth(age) {
  return age >= 18 && age <= 60
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

function run(title, cases) {
  log('【' + title + '】')
  log('  年龄    预期      实际      结果')
  let caught = 0
  for (const age of cases) {
    const expected = truth(age)
    const actual = canInsure(age)
    const ok = expected === actual
    if (!ok) caught++
    log('  ' + pad(age, 8) + pad(expected ? '可以投保' : '不能投保', 10) + pad(actual ? '可以投保' : '不能投保', 10) + (ok ? 'pass' : 'FAIL ← 抓到缺陷'))
  }
  log('  → 本次发现缺陷：' + caught + ' 个')
  log('')
}

run('策略 A：随手挑几个正常值', [25, 30, 45])
run('策略 B：等价类（一个有效 + 一个无效）', [30, 10])
run('策略 C：等价类 + 边界值', [17, 18, 59, 60, 61])

log('结论：')
log('  A 和 B 的用例都「跑通了」，但代码里的 bug 原封不动。')
log('  它们只证明了「挑中的那几条路是对的」，没证明别的路也对。')
log('  C 多花了两条边界用例，就命中了 age = 60 这个唯一的漏洞。')
log('')
log('用例数：A 花 3 条，B 花 2 条，C 花 5 条。')
log('缺陷发现率：A 0%，B 0%，C 100%。')
log('这就是「用例设计」和「随便点点」的区别。')`
</script>
