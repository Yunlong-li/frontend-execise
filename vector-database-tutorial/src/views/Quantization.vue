<template>
  <div>
    <h1 class="page-title">量化与内存估算</h1>
    <p class="page-subtitle">向量库最贵的资源是内存 —— 量化就是拿精度换内存的那门手艺</p>

    <!-- ===== 先算账 ===== -->
    <h2 class="section-title">💰 先算一笔账：向量到底吃多少内存</h2>
    <div class="section-content">
      <p>公式简单到有点残酷：</p>
    </div>

    <pre class="code-block">{{ memoryFormula }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 这就是为什么量化是刚需：</strong>100 万条 1536 维向量，光原始数据就要 5.7 GB，
      再加上 HNSW 的图结构（N × M × 2 × 4 字节，M=16 时约 128 MB），
      以及过滤用的元数据。一个 8 GB 内存的机器，跑 100 万条就已经告急了 ——
      而现实里动辄上千万条。不合量，规模就上不去。
    </div>

    <CodeRunner :initial-code="memoryCalculator" />

    <!-- ===== 量化家族 ===== -->
    <h2 class="section-title">🧊 量化家族：从 FP32 到 1 bit</h2>
    <table class="data-table">
      <thead>
        <tr><th>方式</th><th>每维</th><th>压缩比</th><th>原理</th><th>召回影响</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>FP32</strong></td><td>4 字节</td><td>1×</td>
          <td>原始浮点</td><td>基准</td>
        </tr>
        <tr>
          <td><strong>FP16 / halfvec</strong></td><td>2 字节</td><td>2×</td>
          <td>半精度浮点</td><td>几乎无损（通常 &lt; 0.1%）</td>
        </tr>
        <tr>
          <td><strong>SQ8</strong> 标量量化</td><td>1 字节</td><td>4×</td>
          <td>每维独立映射到 0~255 整数</td><td>很小，配 rescore 基本无损</td>
        </tr>
        <tr>
          <td><strong>PQ</strong> 乘积量化</td><td>1~8 字节/整条</td><td>8~64×</td>
          <td>切成 M 段，每段用码本里的质心 id 代替</td><td>中等，必须配 rescore</td>
        </tr>
        <tr>
          <td><strong>BQ</strong> 二值量化</td><td>1 bit</td><td>32×</td>
          <td>每维只留符号位，用汉明距离比</td><td>较大，必须配 rescore</td>
        </tr>
        <tr>
          <td><strong>RaBitQ</strong>（新）</td><td>1 bit</td><td>32×</td>
          <td>带随机旋转的改进版 1-bit 量化</td><td>比朴素 BQ 好很多</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 PQ 和 SQ 的区别一句话：</strong>
      <strong>SQ</strong> 是「每一维各自压缩」（保留每维的量级），
      <strong>PQ</strong> 是「把 1536 维切成 96 段，每段 16 维一起压缩成一个码本下标」。
      PQ 压缩比高得多，但因为它把一整段打包成一个 id，
      <strong>段内各维的关系被丢掉了</strong>，所以精度损失也更大。
    </div>

    <!-- ===== rescore ===== -->
    <h2 class="section-title">🔁 关键套路：粗排 + 精排（rescore）</h2>
    <div class="section-content">
      <p>量化会让距离算不准，但没人要求你「只用」量化结果。标准做法是两段式：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label="两段式检索：压缩向量粗排取 top-100、原始向量精算 100 条、返回真正的 top-10"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="280" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="rescoreY(0)"
          x2="52"
          :y2="rescoreY(rescoreSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in rescoreSteps" :key="step.num">
          <rect
            x="88"
            :y="rescoreY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="rescoreY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="rescoreY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="rescoreY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="rescoreY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="rescoreY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ rescoreCode }}</pre>

    <div class="highlight-box success">
      <strong>✅ 为什么这招有效：</strong>粗排的目的是「别把正确答案漏掉」（保<strong>召回</strong>），
      精排的目的是「把顺序排对」（保<strong>精度</strong>）。压缩向量虽然有噪声，
      但真正的近邻几乎总能排进前 100 —— 只要 oversample 倍数够大，
      最后用原始向量一比，顺序就回来了。<strong>这就是「压缩省内存 + 精排保质量」的组合拳。</strong>
    </div>

    <!-- ===== 实测 ===== -->
    <h2 class="section-title">🧪 动手：亲手做一遍 SQ8 / BQ，量一下代价</h2>
    <div class="section-content">
      <p>下面用 800 条 32 维向量（带簇结构，模拟真实语义分布），
      分别实现 SQ8 和二值量化，然后用 40 条查询测 recall@10。
      注意 BQ 之前先做了<strong>零中心化</strong> —— 这是 BQ 能用的前提。</p>
    </div>

    <CodeRunner :initial-code="quantDemo" />

    <div class="highlight-box error">
      <strong>🚨 关于 BQ 的一个常见误解：</strong>「32× 压缩」听起来很美，
      但 BQ 要求向量<strong>零中心化且各维同比</strong>，否则符号位严重偏斜、
      召回会崩。而且 <strong>BQ+rescore 必须同时保留原始 FP32 向量</strong>
      （放在内存、SSD 或对象存储里），否则无从精排 ——
      所以「32×」指的是<strong>常驻内存的那部分</strong>，不是总存储。
      真正靠 BQ 省钱的场景，是把原始向量放到便宜的磁盘上，只把 1-bit 码放内存里。
    </div>

    <!-- ===== 怎么选 ===== -->
    <h2 class="section-title">🎯 怎么选：一张决策表</h2>
    <table class="data-table">
      <thead>
        <tr><th>你的处境</th><th>选择</th><th>理由</th></tr>
      </thead>
      <tbody>
        <tr><td>内存够用，规模不大</td><td>不量化（FP32）</td><td>零精度损失，别自己找麻烦</td></tr>
        <tr><td>想省一半内存、几乎不损失</td><td>FP16 / halfvec</td><td>性价比最高的第一步</td></tr>
        <tr><td>要 4× 且不想动精度</td><td>SQ8 + rescore</td><td>简单、稳、几乎无损</td></tr>
        <tr><td>内存严重受限、追求极限压缩</td><td>BQ / RaBitQ + rescore</td><td>32× 压缩，但要配合磁盘存原始向量</td></tr>
        <tr><td>千万级以上、还要控延迟</td><td>PQ / IVF-PQ + rescore</td><td>经典组合，Milvus / FAISS 都成熟支持</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 量化的三个实操提醒：</strong><br />
      ① <strong>一定要开 rescore</strong>，除非你实测过不开也能接受。这是最常见的配置疏漏。<br />
      ② <strong>oversample 倍数是新旋钮</strong>：取少了召回上不去，取多了延迟又回去了。
      一般从 5~10 倍起步，自己扫。<br />
      ③ <strong>维度越高，量化越友好</strong>。1024 维以上的向量做 BQ 效果明显好于 384 维；
      低维向量做激进量化会掉得很惨。
    </div>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      内存 = <code>N × d × 每维字节数</code>，加上图结构和元数据。
      量化就是调「每维字节数」这个因子：FP16 省 2×，SQ8 省 4×，PQ/BQ 省 8~64×。
      所有有损量化都必须配 <strong>「量化粗排 → 原始向量精排」</strong> 的两段式，
      否则精度会掉得没法用。选型顺序建议：<strong>先 FP16，不够再 SQ8，还不够才上 BQ/PQ</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 两段式检索：量化粗排 + 原始向量精排
const rescoreSteps = [
  { num: '1', title: '粗排：压缩向量取 top-100', desc: '用 1-bit 码 / 量化码快速过滤候选' },
  { num: '2', title: '精排：原始向量重算 100 条', desc: '用 FP32 精确计算距离，纠正顺序' },
  { num: '3', title: '返回真正的 top-10', desc: '粗排保召回，精排保精度' },
]
const rescoreY = (i: number) => 60 + i * 76

const memoryFormula = `# 原始向量占用的内存
memory = N × d × bytes_per_dim

# 例子: 100 万条, 1536 维
FP32  (4 字节/维):  1e6 × 1536 × 4 = 6.14 GB   (按 1024 进制约 5.7 GiB)
FP16  (2 字节/维):  1e6 × 1536 × 2 = 3.07 GB
SQ8   (1 字节/维):  1e6 × 1536 × 1 = 1.54 GB
BQ    (1 bit/维):   1e6 × 1536 / 8 = 0.19 GB   <- 约 192 MB

# 别忘了这些额外的开销
HNSW 图:    N × M × 2 × 4 字节     (双向边, M=16 -> 约 128 MB / 百万条)
IVF 质心:   nlist × d × 4 字节     (通常很小, 可忽略)
PQ 码本:    M × 256 × (d/M) × 4    (通常几十 MB)
元数据/负载: 取决你的 metadata 有多大, 有时比向量本身还占内存

真实经验: 每 100 万条 1536 维向量, 用 HNSW + FP32 大约需要 6~8 GB 内存。
         这就是为什么生产集群的机器通常 32 GB 起步。`

const rescoreCode = `# 两段式检索(以 BQ 为例)

# ---- 第一段: 粗排 (用 1-bit 码, 极快) ----
candidates = hamming_topk(query_bits, all_bits, k = 100)
# 用 XOR + popcount 算汉明距离, 一条指令能比几十个维度
# 100 条候选, 而不是全量 100 万条 -> 已经砍掉 99.99%

# ---- 第二段: 精排 (用原始 FP32 向量, 极准) ----
result = []
for id in candidates:
    score = cosine(query_fp32, vectors_fp32[id])   # 精确计算
    result.push((score, id))
result.sort_desc()
return result[:10]        # 真正的 top-10

# ---- 参数 ----
# oversample 倍数 = 100 / 10 = 10 倍
#   太小 -> 正确的答案没进候选池 -> 召回上不去
#   太大 -> 精排的条数变多 -> 延迟又回来了
# 经验起点: 5 ~ 10 倍, 然后在你自己的数据上扫一遍

# ---- Qdrant 的 Query API 就是这个模式的显式化 ----
# POST /points/query
# { "prefetch": { "query": [...], "limit": 100, "params": {"quantization": {"rescore": false}} },
#   "query": { "rescore": true }, "limit": 10 }`

const memoryCalculator = `// 输入: 向量条数 N、维度 d、每维字节数
function human(gib) {
  if (gib >= 1) return gib.toFixed(2) + ' GiB'
  return (gib * 1024).toFixed(0) + ' MiB'
}

const schemes = [
  { name: 'FP32', bytes: 4 },
  { name: 'FP16', bytes: 2 },
  { name: 'SQ8',  bytes: 1 },
  { name: 'BQ',   bytes: 1 / 8 },
]

const datasets = [
  { label: '10 万 × 1536 维',   N: 100000,  d: 1536 },
  { label: '100 万 × 1536 维',  N: 1000000, d: 1536 },
  { label: '1000 万 × 1536 维', N: 10000000, d: 1536 },
  { label: '1000 万 × 1024 维', N: 10000000, d: 1024 },
]

log('向量本体占用的内存 (不含图结构 / 元数据)')
log('')
log('数据集'.padEnd(24) + schemes.map(function (s) { return s.name.padEnd(12) }).join(''))
log('----------------------------------------------------------------------')

for (let i = 0; i < datasets.length; i++) {
  const ds = datasets[i]
  let row = ds.label.padEnd(24)
  for (let j = 0; j < schemes.length; j++) {
    const bytes = ds.N * ds.d * schemes[j].bytes
    row += human(bytes / 1024 / 1024 / 1024).padEnd(12)
  }
  log(row)
}

log('')
log('再加上 HNSW 图结构 (N × M × 2 × 4 字节, M=16):')
for (let i = 0; i < datasets.length; i++) {
  const ds = datasets[i]
  const graph = ds.N * 16 * 2 * 4
  log('  ' + ds.label.padEnd(24) + human(graph / 1024 / 1024 / 1024))
}

log('')
log('👉 FP32 下, 1000 万条 1536 维要 57 GiB —— 单机根本放不下。')
log('   换成 SQ8 (4×) 只要 14 GiB, BQ (32×) 只要 1.8 GiB。')
log('   这就是量化存在的理由: 它决定了你的规模上限。')`

const quantDemo = `let seed = 321
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function dot(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}
function norm(a) { return Math.sqrt(dot(a, a)) }
function normalize(a) {
  const n = norm(a)
  const out = []
  for (let i = 0; i < a.length; i++) out.push(a[i] / n)
  return out
}

// ---------- 造数据: 8 个语义簇, 800 条 32 维向量 ----------
const N = 800, D = 32, CLUSTERS = 8
const centers = []
for (let c = 0; c < CLUSTERS; c++) {
  const v = []
  for (let i = 0; i < D; i++) v.push((rnd() - 0.5) * 2)
  centers.push(v)
}
const raw = []
for (let i = 0; i < N; i++) {
  const c = centers[i % CLUSTERS]
  const v = []
  for (let j = 0; j < D; j++) v.push(c[j] + (rnd() - 0.5) * 0.8)
  raw.push(v)
}

// ---------- 零中心化 + 归一化 (BQ 能用的前提) ----------
const mean = new Array(D).fill(0)
for (let i = 0; i < N; i++) for (let j = 0; j < D; j++) mean[j] += raw[i][j] / N
const vecs = []
for (let i = 0; i < N; i++) {
  const v = []
  for (let j = 0; j < D; j++) v.push(raw[i][j] - mean[j])
  vecs.push(normalize(v))
}

// ---------- SQ8: 每一维独立映射到 0~255 ----------
const mins = new Array(D).fill(Infinity)
const maxs = new Array(D).fill(-Infinity)
for (let i = 0; i < N; i++) {
  for (let j = 0; j < D; j++) {
    if (vecs[i][j] < mins[j]) mins[j] = vecs[i][j]
    if (vecs[i][j] > maxs[j]) maxs[j] = vecs[i][j]
  }
}
const sq8 = []
for (let i = 0; i < N; i++) {
  const q = []
  for (let j = 0; j < D; j++) {
    q.push(Math.round((vecs[i][j] - mins[j]) / (maxs[j] - mins[j]) * 255))
  }
  sq8.push(q)
}
function sq8Decode(q) {
  const v = []
  for (let j = 0; j < D; j++) v.push(mins[j] + q[j] / 255 * (maxs[j] - mins[j]))
  return v
}

// ---------- BQ: 每维只留符号位 ----------
const bits = []
for (let i = 0; i < N; i++) {
  const b = []
  for (let j = 0; j < D; j++) b.push(vecs[i][j] >= 0 ? 1 : 0)
  bits.push(b)
}
function hamming(a, b) {
  let c = 0
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) c++
  return c
}

// ---------- 查询 ----------
const Q = 40, K = 10
const queries = []
for (let i = 0; i < Q; i++) {
  const c = centers[Math.floor(rnd() * CLUSTERS)]
  const v = []
  for (let j = 0; j < D; j++) v.push(c[j] + (rnd() - 0.5) * 0.8 - mean[j])
  queries.push(normalize(v))
}

function topKByScore(scoreFn, asc) {
  const arr = []
  for (let i = 0; i < N; i++) arr.push({ i: i, s: scoreFn(i) })
  arr.sort(function (a, b) { return asc ? a.s - b.s : b.s - a.s })
  return arr.slice(0, K)
}

function recall(got, truth) {
  let hit = 0
  for (let t = 0; t < truth.length; t++) {
    for (let g = 0; g < got.length; g++) {
      if (got[g].i === truth[t].i) { hit++; break }
    }
  }
  return hit / truth.length
}

// ---------- 评估 ----------
const stats = { fp32: 0, sq8: 0, bq: 0, bqr: 0 }

for (let q = 0; q < queries.length; q++) {
  const query = queries[q]
  const qBits = []
  for (let j = 0; j < D; j++) qBits.push(query[j] >= 0 ? 1 : 0)

  const truth = topKByScore(function (i) { return dot(query, vecs[i]) }, false)
  const gotFp32 = truth

  const gotSq8 = topKByScore(function (i) { return dot(query, sq8Decode(sq8[i])) }, false)
  const gotBq = topKByScore(function (i) { return hamming(qBits, bits[i]) }, true)

  // BQ 粗排 top-100 -> 用 FP32 精排 top-10
  const coarse = []
  for (let i = 0; i < N; i++) coarse.push({ i: i, s: hamming(qBits, bits[i]) })
  coarse.sort(function (a, b) { return a.s - b.s })
  const re = []
  for (let t = 0; t < 100; t++) re.push({ i: coarse[t].i, s: dot(query, vecs[coarse[t].i]) })
  re.sort(function (a, b) { return b.s - a.s })
  const gotBqRescore = re.slice(0, K)

  stats.fp32 += recall(gotFp32, truth)
  stats.sq8 += recall(gotSq8, truth)
  stats.bq += recall(gotBq, truth)
  stats.bqr += recall(gotBqRescore, truth)
}

log('数据: ' + N + ' 条 × ' + D + ' 维, 查询 ' + Q + ' 条, 目标 recall@' + K)
log('(所有向量先零中心化再归一化)')
log('')
log('方式          每向量字节   压缩比   recall@10')
log('-------------------------------------------------')
function row(name, bytes, rec) {
  log(
    name.padEnd(14) +
    String(bytes).padEnd(13) +
    ((D * 4 / bytes).toFixed(0) + 'x').padEnd(9) +
    (rec * 100).toFixed(1) + '%'
  )
}
row('FP32 基准', D * 4, stats.fp32 / Q)
row('SQ8', D * 1, stats.sq8 / Q)
row('BQ', D / 8, stats.bq / Q)
row('BQ + rescore', D / 8, stats.bqr / Q)

log('')
log('👉 SQ8 只占 1/4 内存, 召回几乎不掉 (甚至可能因为"去噪"而略高)。')
log('   BQ 只占 1/32, 单用时召回明显下降;')
log('   但加上"粗排 100 条 -> FP32 精排取 10 条"之后, 召回被救回来一大截。')
log('')
log('⚠️ 注意: BQ+rescore 仍然需要原始 FP32 向量 (放在内存/SSD/对象存储),')
log('   32x 指的是常驻内存的那部分, 不是总存储。')`
</script>
