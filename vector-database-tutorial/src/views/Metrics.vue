<template>
  <div>
    <h1 class="page-title">相似度度量与归一化</h1>
    <p class="page-subtitle">余弦 · 内积 · 欧氏距离 —— 三种尺子量出的「近」，含义并不相同</p>

    <!-- ===== 三种度量 ===== -->
    <h2 class="section-title">📐 三种度量，三种「近」</h2>
    <div class="section-content">
      <p>向量库必须先回答一个问题：两个向量怎么算「近」？主流的尺子只有三把。
      它们的公式都很短，但<strong>各自关心的事情不一样</strong>，选错了排序就会整体跑偏。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>度量</th><th>公式</th><th>关心什么</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>余弦</strong> cosine</td>
          <td><code>a·b / (|a|·|b|)</code></td>
          <td><strong>只看方向</strong>，完全不管长度</td>
          <td>文本语义检索（绝对主流）</td>
        </tr>
        <tr>
          <td><strong>内积</strong> inner product</td>
          <td><code>a·b</code></td>
          <td>方向 <strong>×</strong> 长度，向量越长分越高</td>
          <td>推荐召回、多模态（长度可当「热度」）</td>
        </tr>
        <tr>
          <td><strong>欧氏</strong> L2</td>
          <td><code>√Σ(aᵢ−bᵢ)²</code></td>
          <td><strong>绝对距离</strong>，方向和长度都算</td>
          <td>图像、聚类、特征本来就有量纲时</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一句话记法：</strong>
      余弦问「<strong>像不像</strong>」，内积问「<strong>像 + 强不强</strong>」，L2 问「<strong>离多远</strong>」。
      文本检索用余弦，是因为一段长文本和一段短文本只要意思一样，
      就该被判为相似 —— 长度不该影响得分。
    </div>

    <!-- ===== 实测差异 ===== -->
    <h2 class="section-title">🔬 实测：同一组数据，三种尺子给出三种排名</h2>
    <div class="section-content">
      <p>下面用 2 维向量（方便脑内画图）。查询向量 <code>q = [1, 0]</code>，
      候选 A 的方向和它<strong>完全一致但很短</strong>，B 稍微偏了一点但<strong>非常长</strong>，C 偏得最多。
      猜猜三种度量分别会选谁当第一名？</p>
    </div>

    <pre class="code-block">{{ geometrySketch }}</pre>

    <CodeRunner :initial-code="threeMetricsRanking" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意内积的结果：</strong>A 和查询<strong>方向完全相同</strong>（余弦 = 1.000），
      但内积排名垫底；B 只是「又长又稍微沾点边」，内积却拿了第一。
      这不是 bug —— 在推荐系统里，向量长度常常被故意用来承载「热度 / 置信度」，
      所以内积正是想要的效果。但如果你要的是纯语义相似，<strong>就必须先把向量归一化</strong>。
    </div>

    <!-- ===== 归一化 ===== -->
    <h2 class="section-title">⚖️ 归一化：三把尺子其实是一把</h2>
    <div class="section-content">
      <p>把每个向量都除以自己的长度（模长变成 1），就得到<strong>单位向量</strong>。
      这时三个度量之间出现了漂亮的恒等关系：</p>
    </div>

    <pre class="code-block">{{ normalizationMath }}</pre>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="归一化推导：原始向量、单位向量、内积等价余弦、L2 平方与余弦对应"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="metricY(0)"
          x2="52"
          :y2="metricY(metricSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in metricSteps" :key="step.num">
          <rect
            x="88"
            :y="metricY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="metricY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="metricY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="metricY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="metricY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="metricY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <CodeRunner :initial-code="normalizationProof" />

    <div class="highlight-box success">
      <strong>✅ 实践结论：</strong>既然归一化后三者单调等价，
      很多工程上的做法就是 —— <strong>入库前统一归一化，然后用内积（IP）建索引</strong>。
      内积的实现最简单、SIMD 最快，而效果等价于余弦。
      这也是为什么不少模型的文档会写「本模型请配合归一化 + 内积使用」。
    </div>

    <!-- ===== 选哪个 ===== -->
    <h2 class="section-title">🎯 该选哪个：一张决策表</h2>
    <table class="data-table">
      <thead>
        <tr><th>你的情况</th><th>选择</th></tr>
      </thead>
      <tbody>
        <tr><td>文本 / 文档语义检索</td><td>余弦（或归一化 + 内积）</td></tr>
        <tr><td>推荐召回，希望热门内容更容易被召回</td><td>内积（保留模长）</td></tr>
        <tr><td>向量已经归一化过</td><td>内积（最快）或余弦，等价</td></tr>
        <tr><td>图像特征、聚类、KNN 分类</td><td>欧氏 L2</td></tr>
        <tr><td>模型文档明确指定了度量</td><td><strong>照它说的做</strong>，别自作主张</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 三条铁律（踩过都疼）：</strong><br />
      ① <strong>度量必须与建索引时一致</strong>。用 cosine 建的 HNSW 索引，查询时传 L2，
      拿到的是一堆看似正常、实际全错的结果 —— 它不会报错，只会静默地烂掉。<br />
      ② <strong>建表、建索引、查询，三处的度量要一模一样</strong>。很多框架的默认值不同，
      跨语言 SDK 的默认值也可能不同。<br />
      ③ <strong>混用不同模型的向量</strong>是另一个同款陷阱：长度都是 1536 不代表能比。
    </div>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      余弦看方向、内积看方向加长度、L2 看绝对距离；
      归一化之后内积等于余弦，L2 也与余弦单调对应。
      选错尺子不会报错，只会让结果悄悄变错 —— 所以务必让
      <strong>建表 / 建索引 / 查询三处的度量保持一致</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 归一化推导：三把尺子归一到同一把
const metricSteps = [
  { num: '1', title: '原始向量 a, b', desc: '模长各异，三种度量结果不同' },
  { num: '2', title: '归一化 a/|a|, b/|b|', desc: '每个向量除以自身长度，模长变成 1' },
  { num: '3', title: '内积 ≡ 余弦', desc: '单位向量的内积就等于余弦' },
  { num: '4', title: 'L2² = 2 − 2·cos', desc: 'L2 距离平方与余弦一一对应' },
]
const metricY = (i: number) => 60 + i * 76

const geometrySketch = `# 把向量画在平面上: x 轴 = "退款"方向, y 轴 = "物流"方向
#
#   y
#   ^
#   |            C [1, 3]      偏得最多, 但不算长
#   |
#   |          B [4, 1.2]      只偏一点点, 但非常长
#   |
#   |    A [0.2, 0]           方向与 q 完全一致, 但很短
#   +----------------------> x
#      q [1, 0]

# 三种度量会给出三种不同的冠军:
#   余弦   -> A (方向完全一致, 长度被约掉)
#   内积   -> B (长度 4.2 倍于 A, 直接把分数顶上去)
#   L2     -> A (离 q 最近, 只有 0.8)`

const normalizationMath = `# 归一化: v_hat = v / |v|, 结果的模长恒为 1

# 恒等式 1: 单位向量的内积 就等于 余弦
#   a_hat · b_hat
#   = (a/|a|) · (b/|b|)
#   = (a·b) / (|a|·|b|)
#   = cos(a, b)                                  ✔

# 恒等式 2: 单位向量的 L2 距离平方 与 余弦 一一对应
#   |a_hat - b_hat|²
#   = |a_hat|² + |b_hat|² - 2·(a_hat·b_hat)
#   = 1 + 1 - 2·cos
#   = 2 - 2·cos                                  ✔

# 含义: L2 越小 ⇔ cos 越大 ⇔ 内积越大
#       三把尺子对"谁更近"的判断完全一致, 只是刻度不同`

const threeMetricsRanking = `// 2 维向量, 方便脑内画图
const q = [1, 0]
const items = [
  { name: 'A 方向一致但很短', vec: [0.2, 0.0] },
  { name: 'B 偏一点但非常长', vec: [4.0, 1.2] },
  { name: 'C 偏得最多',       vec: [1.0, 3.0] },
]

function dot(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}
function norm(a) { return Math.sqrt(dot(a, a)) }
function cosine(a, b) { return dot(a, b) / (norm(a) * norm(b)) }
function l2(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i])
  return Math.sqrt(s)
}

log('查询 q = [' + q.join(', ') + ']    |q| = ' + norm(q).toFixed(2))
log('')
log('候选向量:')
items.forEach(function (it) {
  log('  ' + it.name + '  vec=[' + it.vec.join(', ') + ']  模长=' + norm(it.vec).toFixed(2))
})
log('')

function rank(metricName, scoreFn, higherIsBetter) {
  const rows = items.map(function (it) {
    return { name: it.name, score: scoreFn(q, it.vec) }
  })
  rows.sort(function (a, b) {
    return higherIsBetter ? b.score - a.score : a.score - b.score
  })
  log('🏆 ' + metricName + ' 排名:')
  rows.forEach(function (r, i) {
    log('   ' + (i + 1) + '. ' + r.name + '  = ' + r.score.toFixed(3))
  })
  log('')
}

rank('余弦 cosine (越大越近)', cosine, true)
rank('内积 inner product (越大越近)', dot, true)
rank('欧氏 L2 (越小越近)', l2, false)

log('👉 余弦和 L2 都选了 A(方向完全一致), 内积选了 B(因为 B 长)。')
log('   长度该不该影响得分, 决定了你该用哪把尺子。')`

const normalizationProof = `let seed = 7
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function randVec(d) {
  const v = []
  for (let i = 0; i < d; i++) v.push(rnd() * 6 - 3)   // 故意让模长差异很大
  return v
}
function dot(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}
function norm(a) { return Math.sqrt(dot(a, a)) }
function normalize(a) {
  const n = norm(a)
  return a.map(function (x) { return x / n })
}
function l2sq(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i])
  return s
}

log('验证: 归一化之后, 内积 ≡ 余弦, 且 L2² = 2 − 2·cos')
log('')
log(
  'pair'.padEnd(6) + '    ' + 'cos(a,b)'.padEnd(10) +
  'ip(a_hat,b_hat)'.padEnd(18) + 'L2²(hat)'.padEnd(11) + '2-2cos'
)
log('--------------------------------------------------------')

for (let t = 0; t < 4; t++) {
  const a = randVec(8)
  const b = randVec(8)
  const ah = normalize(a)
  const bh = normalize(b)

  const cos = dot(a, b) / (norm(a) * norm(b))
  const ipHat = dot(ah, bh)
  const d2 = l2sq(ah, bh)

  log(
    ('#' + t).padEnd(6) +
    '    ' + cos.toFixed(6).padEnd(10) +
    ipHat.toFixed(6).padEnd(18) +
    d2.toFixed(6).padEnd(11) +
    (2 - 2 * cos).toFixed(6)
  )
}

log('')
log('👉 第 2 列和第 3 列完全相同, 第 4 列和第 5 列完全相同。')
log('   所以: 入库前统一归一化 + 用内积建索引, 效果等价于余弦,')
log('   而且内积的乘加实现最简单, 也最快。')`
</script>
