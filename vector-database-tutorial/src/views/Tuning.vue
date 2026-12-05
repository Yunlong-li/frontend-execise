<template>
  <div>
    <h1 class="page-title">关键参数调优</h1>
    <p class="page-subtitle">索引给的是旋钮，调参调的是「召回 ↔ 延迟 ↔ 内存」这条三角关系</p>

    <!-- ===== 参数地图 ===== -->
    <h2 class="section-title">🎛️ 先分清：哪些是构建期参数，哪些是运行期参数</h2>
    <div class="section-content">
      <p>这是调参最容易白费力气的地方。构建期参数改一次要<strong>重建整个索引</strong>（几十分钟到几小时），
      运行期参数改一次<strong>当场生效</strong>。所以调参的顺序永远是：先固定构建期参数，再扫运行期参数。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>索引</th><th>构建期（改了就重建）</th><th>运行期（随时可调）</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>IVF</strong></td>
          <td><code>nlist</code> 桶数<br />训练样本量</td>
          <td><code>nprobe</code> 探测几个桶</td>
        </tr>
        <tr>
          <td><strong>HNSW</strong></td>
          <td><code>M</code> 每点邻居数<br /><code>efConstruction</code> 建图搜索深度</td>
          <td><code>efSearch</code> 查询候选集大小</td>
        </tr>
        <tr>
          <td><strong>PQ / SQ / BQ</strong></td>
          <td>分段数、比特数、码本</td>
          <td>是否开启 rescore（用原向量精排）</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 核心洞察：</strong>绝大多数线上调优，其实<strong>只动一个旋钮就够了 —— <code>efSearch</code></strong>。
      它是纯查询期参数、不碰索引、改了立刻生效，而且召回随它单调上升。
      只有当你发现「efSearch 拉满，延迟已经不能忍、召回还是不够」时，才值得去动 M / efConstruction / nlist 并重建索引。
    </div>

    <!-- ===== 逐个讲 ===== -->
    <h2 class="section-title">🔩 逐个旋钮：它到底在动什么</h2>

    <div class="section-content"><p><strong>IVF 的 nlist</strong></p></div>
    <pre class="code-block">{{ nlistNote }}</pre>

    <div class="section-content"><p><strong>IVF 的 nprobe</strong></p></div>
    <pre class="code-block">{{ nprobeNote }}</pre>

    <div class="section-content"><p><strong>HNSW 的 M</strong></p></div>
    <pre class="code-block">{{ mNote }}</pre>

    <div class="section-content"><p><strong>HNSW 的 efConstruction / efSearch</strong></p></div>
    <pre class="code-block">{{ efNote }}</pre>

    <!-- ===== 名称对照 ===== -->
    <h2 class="section-title">🔤 各产品的参数名对照（同一件事，八种写法）</h2>
    <div class="section-content">
      <p>这是从 FAISS 换到 pgvector、或从 Milvus 换到 Qdrant 时最费时间的一张表。
      概念完全一样，名字全不一样。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>含义</th><th>FAISS</th><th>pgvector</th><th>Milvus</th><th>Qdrant</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>IVF 桶数</td>
          <td><code>nlist</code></td><td><code>lists</code></td><td><code>nlist</code></td><td>自动</td>
        </tr>
        <tr>
          <td>IVF 探测桶数</td>
          <td><code>nprobe</code></td><td><code>ivfflat.probes</code></td><td><code>nprobe</code></td><td>—</td>
        </tr>
        <tr>
          <td>HNSW 邻居数</td>
          <td><code>M</code></td><td><code>m</code></td><td><code>M</code></td><td><code>m</code></td>
        </tr>
        <tr>
          <td>HNSW 建图深度</td>
          <td><code>efConstruction</code></td><td><code>ef_construction</code></td><td><code>efConstruction</code></td><td><code>ef_construct</code></td>
        </tr>
        <tr>
          <td>HNSW 查询深度</td>
          <td><code>efSearch</code></td><td><code>hnsw.ef_search</code></td><td><code>ef</code></td><td><code>hnsw_ef</code></td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ paramCheatSheet }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ pgvector 的两个坑：</strong>
      ① <code>ivfflat.probes</code> 的默认值是 <strong>1</strong> —— 只探一个桶，
      在没调它之前，IVFFlat 的召回通常难看得让人怀疑人生。
      它必须在<strong>会话/事务里</strong> <code>SET</code>，或写进连接池的初始化语句。
      ② <code>hnsw.ef_search</code> 默认 <strong>40</strong>；如果 <code>LIMIT 50</code>，那 <code>ef_search</code>
      至少要 ≥ 50，否则<strong>根本凑不齐 50 条</strong>（下一节的实验会复现这个 bug）。
    </div>

    <!-- ===== 实验 ===== -->
    <h2 class="section-title">📈 动手：扫一遍 efSearch，看边际收益什么时候归零</h2>
    <div class="section-content">
      <p>下面建一个小型 HNSW，把 <code>efSearch</code> 从小往大扫，
      观察 <strong>recall@10</strong> 和<strong>平均访问点数</strong>怎么变。
      重点看最后一列「边际收益」—— 它才是决定你该在哪停下的依据。</p>
    </div>

    <CodeRunner :initial-code="efSweep" />

    <div class="highlight-box success">
      <strong>✅ 结论三条：</strong><br />
      ① <strong>efSearch 必须 ≥ k</strong>。看第一行：<code>efSearch=4</code> 却要 <code>top-10</code>，
      平均只返回 4 条 —— 候选池根本装不下。<br />
      ② 召回随 efSearch 单调上升，但<strong>边际收益递减</strong>：前几档每多访问几百个点能换十几个百分点的召回，
      后面再加几千个点只换零点几个百分点。<br />
      ③ 那个「拐点」就是你的默认值。日常查询用它，少数对召回敏感的场景再单独调高。
    </div>

    <!-- ===== 工作流 ===== -->
    <h2 class="section-title">🧰 一套可落地的调参工作流</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="调参工作流四步：定延迟预算、备评测集、扫 efSearch 找拐点、不够才动构建期参数"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="tuneY(0)"
          x2="52"
          :y2="tuneY(tuneSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in tuneSteps" :key="step.num">
          <rect
            x="88"
            :y="tuneY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="tuneY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="tuneY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="tuneY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="tuneY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="tuneY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ tuningWorkflow }}</pre>

    <div class="highlight-box error">
      <strong>🚨 三个「假调参」陷阱：</strong><br />
      ① <strong>拿公开 benchmark 的参数复制粘贴</strong>。你的数据分布、维度、过滤条件都不一样，
      参数是要在自己数据上量出来的。<br />
      ② <strong>只看召回不看延迟分布</strong>。平均延迟好看、P99 爆炸是常态，
      向量检索的延迟长尾比平均值重要得多。<br />
      ③ <strong>忘了过滤会改变一切</strong>。加了 <code>WHERE tenant_id = 123</code> 之后，
      每桶里的有效点数骤降，原来的 <code>nprobe</code> / <code>efSearch</code> 可能就不够用了（第 ⑦ 章展开）。
    </div>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      <code>nlist</code> 决定桶有多少、<code>nprobe</code> 决定探几个桶；
      <code>M</code> 决定图有多稠（内存 O(N·M)）、<code>efConstruction</code> 决定图建得多好、
      <code>efSearch</code> 决定查询看多广。
      线上先扫 <code>efSearch</code> 找拐点，不够再动构建期参数并重建。
      记住 <strong>efSearch ≥ k</strong> 这条硬约束。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 可落地的调参工作流：先固定预算，再扫运行期参数
const tuneSteps = [
  { num: '1', title: '定延迟预算', desc: '例如 P99 < 50ms、单机 QPS > 200' },
  { num: '2', title: '备 200 条真实查询', desc: '从真实日志抽样，并附标准答案' },
  { num: '3', title: '扫 efSearch 找拐点', desc: '记录 recall@k、P99 与访问点数' },
  { num: '4', title: '不够才动 M / nlist', desc: '调构建期参数并重建索引' },
]
const tuneY = (i: number) => 60 + i * 76

const nlistNote = `nlist: 把空间切成多少个桶
------------------------------------
太小   -> 每个桶很大, 扫描量降不下来, 索引形同虚设
太大   -> 每桶很小, 但"最近邻落在隔壁桶"的概率暴涨, 召回下降

经验公式:  nlist ≈ 4 × √N   ~   16 × √N
   N = 10 万   ->  nlist ≈ 1300 ~ 5000
   N = 100 万  ->  nlist ≈ 4000 ~ 16000

训练样本量(FAISS 建议):  至少 39 × nlist, 推荐 256 × nlist
   样本不够 -> 质心训练不好 -> 分桶歪掉 -> 召回整体偏低

注意: nlist 影响的是"内存占用"(质心表)和"训练时长",
      真正的召回/延迟权衡在 nprobe 上。`

const nprobeNote = `nprobe: 查询时探测最近几个桶
------------------------------------
nprobe = 1        -> 只扫 1/nlist 的数据, 最快, 召回最低
nprobe = nlist    -> 退化成暴力扫描, 100% 召回, 最慢

扫描量 ≈ N × nprobe / nlist

典型区间: 16 ~ 64  (或 nlist 的 5% ~ 20%)
"nlist 的平方根"是个流传很广的经验起点, 但请自己扫一遍曲线确认。

线上做法:
  SET ivfflat.probes = 32;   -- 每个连接都要设!
  或者写进连接池的 afterConnect 钩子里。`

const mNote = `M: 每个点在每层最多连多少个邻居
------------------------------------
M 是 HNSW 里最重要的构建期参数, 因为它直接决定内存:

  图的额外内存 ≈ N × M × 2 × 4 字节        (双向边, int32 存 id)
  100 万点, M=16  ->  约 128 MB
  100 万点, M=32  ->  约 256 MB
  100 万点, M=64  ->  约 512 MB

(再叠加向量本身: 100 万 × 1536 维 × 4 字节 = 5.7 GB, M 的开销其实不算大)

M 太小  -> 图不连通, 贪心容易走进死胡同, 召回上限被卡住
M 太大  -> 内存涨、建图慢, 单次扩展开销也涨, 收益递减

常见取值: 16(默认起点) / 32(推荐) / 48~64(追求高召回)

注意: M 的影响在"难查询"(数据分布复杂、查询落在稀疏区)时最明显,
      平均召回可能只差 1%, 但 P99 召回可能差很多。`

const efNote = `efConstruction: 建图时每层的搜索深度
------------------------------------
越大 -> 邻居选得更准 -> 图质量更好 -> 召回上限更高
代价: 只在"构建时"付出。建图慢几倍, 查询完全不受影响。

常见取值: 100(快) / 200(推荐) / 400~500(追求质量)

一句话: efConstruction 是"一次性投资", 预算够就往大调。


efSearch: 查询时底层候选集的大小
------------------------------------
这是唯一一个"改了立刻生效"的 HNSW 参数, 也是线上调优的主力。

越大 -> 看得越广 -> 召回越高, 延迟越高
硬约束: efSearch >= k    (否则候选池装不下 k 条结果)
        实际建议 efSearch >= 2×k, 留出筛选余量

常见取值: 64 / 128 / 256

pgvector 默认 hnsw.ef_search = 40 (偏低, 建议按需调)
  SET hnsw.ef_search = 128;`

const paramCheatSheet = `-- ========== pgvector ==========
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);     -- 构建期

SET hnsw.ef_search = 128;                  -- 运行期(会话级)

CREATE INDEX ON chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 1000);                     -- 构建期

SET ivfflat.probes = 32;                   -- 运行期(默认才 1!)

-- ========== FAISS ==========
index = faiss.IndexHNSWFlat(d, M)          # M 在构造时定
index.hnsw.efConstruction = 200            # 构建期
index.hnsw.efSearch = 128                  # 运行期

quantizer = faiss.IndexFlatL2(d)
index = faiss.IndexIVFFlat(quantizer, d, nlist)
index.train(samples)                       # 必须先训练
index.add(vectors)
index.nprobe = 32                          # 运行期

-- ========== Qdrant ==========
PUT /collections/chunks
{ "vectors": { "size": 1536, "distance": "Cosine" },
  "hnsw_config": { "m": 16, "ef_construct": 100 } }   // 构建期

POST /collections/chunks/points/search
{ "vector": [...], "limit": 10, "params": { "hnsw_ef": 128 } }  // 运行期

-- ========== Milvus ==========
index_params = {
  "index_type": "HNSW", "metric_type": "COSINE",
  "params": { "M": 16, "efConstruction": 200 } }      # 构建期
search_params = { "params": { "ef": 128 } }           # 运行期`

const tuningWorkflow = `# 一套可落地的调参流程

# 0) 准备"评测集"—— 这一步省了, 后面全是盲调
#    从真实日志里抽 200 条查询
#    对每条查询用 Flat(暴力) 算出真正的 top-k, 作为标准答案
#    这样才有客观的 recall 可量

# 1) 定延迟预算
#    例如: P99 < 50ms, 单机 QPS > 200

# 2) 从小到大扫 efSearch, 记录 (recall@k, P99, 平均访问点数)
for ef in [16, 32, 64, 128, 256, 512]:
    recall, p99 = evaluate(ef_search=ef)

# 3) 找拐点: 取"再往上调, 召回涨不到 1% 却让 P99 明显上升"的那个值

# 4) 拐点处召回仍不达标? 才动构建期参数并重建:
#    HNSW:  efConstruction 200 -> 400,  M 16 -> 32
#    IVF :  nlist 调大, 并确保训练样本 >= 39 × nlist

# 5) 重建后回到第 2 步重新扫 —— 参数之间有交互, 不能只改一个就完事

# 6) 把最终参数写进代码/配置, 并加监控:
#    线上持续采样真实查询, 定期复算 recall, 防止数据漂移导致召回悄悄下降`

const efSweep = `let seed = 4242
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function dist2(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i])
  return s
}

// ---------- 造数据 + 建一个简化版 HNSW ----------
const N = 500
const pts = []
for (let i = 0; i < N; i++) pts.push([rnd() * 100, rnd() * 100])

const M = 8
const inL1 = pts.map(function () { return rnd() < 0.15 })
inL1[0] = true
const g0 = pts.map(function () { return [] })
const g1 = pts.map(function () { return [] })

for (let i = 0; i < N; i++) {
  const cand = []
  for (let j = 0; j < i; j++) cand.push({ j: j, d: dist2(pts[i], pts[j]) })
  cand.sort(function (a, b) { return a.d - b.d })
  const m = Math.min(M, cand.length)
  for (let t = 0; t < m; t++) {
    const j = cand[t].j
    g0[i].push(j); g0[j].push(i)
    if (inL1[i] && inL1[j]) { g1[i].push(j); g1[j].push(i) }
  }
}

// ---------- 查询: 返回候选池 W(注意它的长度上限就是 ef) ----------
function search(q, ef) {
  let cur = 0
  while (!inL1[cur]) cur++
  let improved = true
  let visited = 0
  while (improved) {
    improved = false
    for (let t = 0; t < g1[cur].length; t++) {
      const nb = g1[cur][t]
      visited++
      if (dist2(pts[nb], q) < dist2(pts[cur], q)) { cur = nb; improved = true }
    }
  }
  const seen = {}
  seen[cur] = true
  const cands = [{ j: cur, d: dist2(pts[cur], q) }]
  let W = [{ j: cur, d: dist2(pts[cur], q) }]

  while (cands.length > 0) {
    cands.sort(function (a, b) { return a.d - b.d })
    const c = cands.shift()
    W.sort(function (a, b) { return a.d - b.d })
    if (W.length >= ef && c.d > W[W.length - 1].d) break
    const nbs = g0[c.j]
    for (let t = 0; t < nbs.length; t++) {
      const nb = nbs[t]
      visited++
      if (seen[nb]) continue
      seen[nb] = true
      const d = dist2(pts[nb], q)
      W.sort(function (a, b) { return a.d - b.d })
      if (W.length < ef || d < W[W.length - 1].d) {
        cands.push({ j: nb, d: d })
        W.push({ j: nb, d: d })
        if (W.length > ef) { W.sort(function (a, b) { return a.d - b.d }); W.pop() }
      }
    }
  }
  W.sort(function (a, b) { return a.d - b.d })
  return { W: W, visited: visited }
}

function bruteTopK(q, k) {
  const arr = []
  for (let i = 0; i < N; i++) arr.push({ j: i, d: dist2(q, pts[i]) })
  arr.sort(function (a, b) { return a.d - b.d })
  return arr.slice(0, k)
}

// ---------- 扫描 efSearch ----------
const Q = 20, K = 10
const queries = []
for (let i = 0; i < Q; i++) queries.push([rnd() * 100, rnd() * 100])

log('目标: k = ' + K + ' (top-10),  索引: 简化版 HNSW, N = ' + N + ', M = ' + M)
log('')
log('efSearch  返回条数   recall@10   平均访问   边际收益(每+1000次访问的召回增益)')
log('---------------------------------------------------------------------------')

const efs = [4, 8, 16, 40, 80, 160]
let prevRecall = 0, prevVisited = 0
for (let e = 0; e < efs.length; e++) {
  const ef = efs[e]
  let sumRecall = 0, sumVisited = 0, sumReturned = 0
  for (let i = 0; i < queries.length; i++) {
    const q = queries[i]
    const res = search(q, ef)
    const got = res.W.slice(0, K)
    const truth = bruteTopK(q, K)
    let hit = 0
    for (let t = 0; t < truth.length; t++) {
      for (let g = 0; g < got.length; g++) {
        if (got[g].j === truth[t].j) { hit++; break }
      }
    }
    sumRecall += hit / truth.length
    sumVisited += res.visited
    sumReturned += got.length
  }
  const recall = sumRecall / queries.length
  const visited = sumVisited / queries.length
  const returned = sumReturned / queries.length

  let marginal = '-'
  if (e > 0 && visited > prevVisited) {
    marginal = ((recall - prevRecall) * 100 / ((visited - prevVisited) / 1000)).toFixed(2) + ' %pt/1k'
  }
  prevRecall = recall
  prevVisited = visited

  log(
    String(ef).padEnd(10) +
    returned.toFixed(1).padEnd(11) +
    ((recall * 100).toFixed(1) + '%').padEnd(12) +
    visited.toFixed(0).padEnd(11) +
    marginal
  )
}

log('')
log('👉 第一行 efSearch=4 < k=10: 候选池只有 4 个位置,')
log('   所以"返回条数"只有 4.0 —— 你连 10 条结果都拿不到。')
log('   这就是 efSearch 必须 >= k 的原因。')
log('')
log('👉 看最后一列: 前半段每多访问 1000 个点能换回好几个百分点,')
log('   后半段几乎归零。那个拐点就是你该设的默认值。')`
</script>
