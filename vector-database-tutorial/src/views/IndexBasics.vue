<template>
  <div>
    <h1 class="page-title">索引原理：Flat / IVF / HNSW</h1>
    <p class="page-subtitle">ANN 的全部秘密就是一句话：别扫全部 —— 但怎么"别扫"，有几种截然不同的思路</p>

    <!-- ===== 三条路 ===== -->
    <h2 class="section-title">🛣️ 三条路：分桶、建图、压缩</h2>
    <div class="section-content">
      <p>暴力扫描（Flat）给出 100% 准确的答案，代价是 <code>O(N·d)</code>。
      所有 ANN 索引都在回答同一个问题：<strong>怎么在少看一部分数据的情况下，仍然把真正最近的那些捞回来</strong>。
      目前只有三种基本思路，其余都是它们的排列组合。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>思路</th><th>代表</th><th>怎么少看</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>分桶</strong>（划分）</td>
          <td>IVF、IVF-PQ</td>
          <td>聚类成若干桶，查询只看最近几个桶</td>
          <td>候选点落在邻桶时会被漏掉</td>
        </tr>
        <tr>
          <td><strong>建图</strong>（导航）</td>
          <td>HNSW、DiskANN</td>
          <td>把点连成图，从入口"跳"到最近邻</td>
          <td>内存占用高（边要占空间）</td>
        </tr>
        <tr>
          <td><strong>压缩</strong>（降精度）</td>
          <td>SQ、PQ、BQ</td>
          <td>用更少的比特存向量，加快每次比较</td>
          <td>距离算得不准（需重排补救）</td>
        </tr>
        <tr>
          <td>不索引</td>
          <td>Flat</td>
          <td>不省，全扫一遍</td>
          <td>慢，但召回 100%、可作为基准答案</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一个贯穿全章的比喻：</strong>
      <strong>Flat</strong> = 一家一家敲门问；<strong>IVF</strong> = 先看小区地图，只敲最近两个小区；
      <strong>HNSW</strong> = 有熟人带路，从主干道一路问到目标楼栋；
      <strong>PQ</strong> = 把每家门牌压缩成两三个字，问起来快，但可能认错门。
    </div>

    <!-- ===== Flat ===== -->
    <h2 class="section-title">📏 Flat：简单的基准线</h2>
    <div class="section-content">
      <p>Flat 就是「一条条算距离，排序取前 k」。它没有任何近似，因此是衡量其它索引好坏的<strong>标准答案</strong>
      —— 所谓 recall，就是「ANN 的结果里有多少条出现在 Flat 的前 k 名里」。</p>
      <p>什么时候 Flat 就够了？数据量小（几万条以内）、或者对召回有洁癖、
      或者需要给别的方法当对照组。FAISS 里的 <code>IndexFlatL2</code> / <code>IndexFlatIP</code> 就是它。</p>
    </div>

    <pre class="code-block">{{ flatCode }}</pre>

    <!-- ===== IVF ===== -->
    <h2 class="section-title">🗂️ IVF：先聚类，再只扫几个桶</h2>
    <div class="section-content">
      <p>IVF（Inverted File，倒排文件）的思路是「划分空间」：</p>
      <p><strong>① 训练：</strong>拿一批样本做 k-means，把空间切成 <code>nlist</code> 个簇，得到 <code>nlist</code> 个质心。<br />
      <strong>② 入库：</strong>每个向量找到最近的质心，挂到那个簇的「倒排链表」后面。<br />
      <strong>③ 查询：</strong>先算查询向量到 <code>nlist</code> 个质心的距离，选出最近的 <code>nprobe</code> 个簇，
      只在这些簇的链表里做精确比较。</p>
      <p>于是扫描量从 <code>N</code> 变成大约 <code>N × nprobe / nlist</code>。省了多少，一目了然。</p>
    </div>

    <pre class="code-block">{{ ivfCode }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ IVF 的固有缺陷：</strong>如果一个点的真实最近邻<strong>恰好落在隔壁簇</strong>，
      <code>nprobe=1</code> 时你根本看不到它。这不是实现 bug，而是「划分」这种思路的代价。
      所以 <code>nprobe</code> 永远要在「扫得少」和「召得全」之间权衡 —— 下面这个实验就是量这个权衡的。
    </div>

    <h2 class="section-title">🧪 动手实现一个 IVF</h2>
    <div class="section-content">
      <p>下面从零实现 k-means + 倒排桶 + nprobe 检索，用 600 个 2 维点（方便理解，真实是 1536 维），
      并用暴力扫描的结果当作标准答案，量出每个 <code>nprobe</code> 下的<strong>扫描比例</strong>和 <strong>recall@5</strong>。</p>
    </div>

    <CodeRunner :initial-code="ivfDemo" />

    <div class="highlight-box success">
      <strong>✅ 怎么读结果：</strong>看最后两列。扫描比例是「省了多少」，
      recall@5 是「丢了多少」。可以清楚看到 <code>nprobe</code> 从 1 涨到 16 时，
      扫描量线性上升，而召回先快速爬升、随后趋于饱和。
      <strong>生产上调参就是找那个「拐点」</strong>：再加大 nprobe，召回没长多少，延迟却一路涨。
    </div>

    <!-- ===== HNSW ===== -->
    <h2 class="section-title">🕸️ HNSW：用一张分层图做导航</h2>
    <div class="section-content">
      <p>HNSW（Hierarchical Navigable Small World）是目前综合表现最好的索引，
      也是绝大多数向量库的<strong>默认选项</strong>（Chroma、Qdrant、pgvector、Milvus 都用它）。
      它的思路非常像「坐飞机转地铁」：</p>
      <p><strong>① 分层：</strong>最上层点最少、边最长，像全国航线图；越往下点越密、边越短；
      最底层（Layer 0）包含<strong>全部</strong>数据点，是「最后一公里」。<br />
      <strong>② 构建：</strong>每个新点先随机决定它能出现在哪几层（层数服从指数衰减，
      所以越往上人越少），然后从顶层入口点开始贪心下降，每层连 <code>M</code> 个最近的邻居。<br />
      <strong>③ 查询：</strong>从顶层入口开始，每层做贪心搜索（只看邻居，谁的邻居更近就往哪走，
      直到没人更近），然后带着当前最优点进入下一层；到 Layer 0 后用大小为 <code>efSearch</code>
      的候选集做一次更细致的搜索。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label="HNSW 分层图：Layer 2 点最少、跨度大，Layer 1 更密，Layer 0 包含全部点做精搜"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="280" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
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
          <rect x="88" :y="layerY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="layerY(i)" r="18" fill="#0e7490" />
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
            fill="#155e75"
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

    <pre class="code-block">{{ hnswCode }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么快：</strong>每一层的贪心都只用看「当前点 + 它的 M 个邻居」，
      常数级的比较。层数是对数级的（<code>O(log N)</code>），底层再用 <code>efSearch</code> 控制搜索广度。
      于是总访问量远小于 <code>N</code> —— 下面的实验会把这个数字打出来。
    </div>

    <h2 class="section-title">🧪 动手实现一个迷你 HNSW</h2>
    <div class="section-content">
      <p>建两层图（Layer 1 随机抽 15% 的点），然后跑标准的两段式查询：
      上层贪心 + 底层 best-first 搜索。对比不同 <code>efSearch</code> 下
      <strong>实际访问了多少个点</strong>，以及 recall 是多少。</p>
    </div>

    <CodeRunner :initial-code="hnswDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意这个实验里的构建是「简化版」：</strong>真实 HNSW 选邻居时用的是
      <strong>启发式剪枝</strong>（优先保留方向分散的邻居，而不是最近的 M 个），
      目的是让图保持「可导航」而不是挤成一团。这里为了代码好读，只连了最近的 M 个，
      所以召回会略低于生产实现 —— 但「访问点数远小于 N」这个核心结论是真实的。
    </div>

    <!-- ===== 组合与对比 ===== -->
    <h2 class="section-title">🧬 组合拳与特性对比</h2>
    <div class="section-content">
      <p>三种思路可以叠加。最常见的组合是<strong>先用压缩把内存降下来做粗筛，再用原始向量做精排</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>索引</th><th>内存</th><th>查询速度</th><th>构建成本</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr><td><code>IndexFlatL2 / IP</code></td><td>N×d×4 B</td><td>慢（全扫）</td><td>无</td><td>小库、基准对照</td></tr>
        <tr><td><code>IndexIVFFlat</code></td><td>N×d×4 B + 质心</td><td>快（可调）</td><td>需训练</td><td>大批量、可接受批量重建</td></tr>
        <tr><td><code>IndexHNSWFlat</code></td><td>高（多 ~M×4 B/点）</td><td>最快</td><td>慢（建图）</td><td>低延迟、增量写入</td></tr>
        <tr><td><code>IndexIVFPQ</code></td><td>很低（8~64×压缩）</td><td>快</td><td>训练 + 压缩</td><td>内存受限的大库</td></tr>
        <tr><td><code>IndexHNSWPQ / HNSWSQ</code></td><td>中</td><td>快</td><td>建图 + 压缩</td><td>想要 HNSW 又想省内存</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      ANN 只有三条路 —— <strong>分桶（IVF）、建图（HNSW）、压缩（PQ）</strong>，其余都是组合。
      IVF 省在「只扫几个桶」，HNSW 省在「顺藤摸瓜只访问很少的点」，
      PQ 省在「每次比较只用到几个字节」。
      下一章要讲的参数（nlist/nprobe/M/efSearch）就是给这三种思路装上的旋钮。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// HNSW 分层：从最上层稀疏图逐层下降到最底层全量精搜
const layerSteps = [
  { num: '1', title: 'Layer 2', desc: '3 个点，跨度大，像全国航线图' },
  { num: '2', title: 'Layer 1', desc: '几十个点，边更短、连接更密' },
  { num: '3', title: 'Layer 0', desc: '包含全部点，用 efSearch 做精搜' },
]
const layerY = (i: number) => 60 + i * 76

const flatCode = `# 伪代码: Flat 暴力检索
best = []                        # 一个大小为 k 的最大堆
for v in all_vectors:            # 遍历全部 N 条
    d = distance(query, v)       # 每次计算都是 d 次浮点乘加
    if len(best) < k or d < worst(best):
        push(best, (d, v))
        if len(best) > k: pop_worst(best)
return sorted(best)

# 时间复杂度: O(N × d)
# N = 1,000,000, d = 1536  ->  每次查询约 15 亿次乘加
# 这就是为什么必须要有 ANN`

const ivfCode = `# 伪代码: IVF 三阶段

# ---- 阶段 1: 训练(离线, 只做一次) ----
sample = 随机采样一批向量            # 一般取 39×nlist ~ 256×nlist 个
centroids = kmeans(sample, nlist)   # 切成 nlist 个簇

# ---- 阶段 2: 入库 ----
for v in all_vectors:
    c = argmin_c distance(v, centroids[c])
    lists[c].append(v)              # 挂到第 c 个倒排链表
# 数据结构: nlist 个链表, 每个链表存 (id, 向量)

# ---- 阶段 3: 查询 ----
probe = topk_nearest_centroids(query, nprobe)   # 先挑最近 nprobe 个簇
candidates = concat(lists[c] for c in probe)    # 只取这些簇里的点
return topk_by_distance(query, candidates, k)

# 扫描量: 约 N × nprobe / nlist
# 常见配置: nlist ≈ 4×√N, nprobe = 16~64`

const hnswCode = `# 伪代码: HNSW

# ---- 构建: 逐点插入 ----
for v in all_vectors:
    l = floor(-ln(uniform()) * mL)   # 该点出现在哪几层(指数衰减)
    ep = entry_point                 # 从顶层入口开始
    for layer from top down to l+1:
        ep = greedy_search_layer(v, ep, layer)   # 每层贪心逼近
    for layer from min(l, top) down to 0:
        neighbors = search_layer(v, ep, ef_construction, layer)
        connect(v, select_neighbors_heuristic(neighbors, M))  # 关键: 启发式剪枝
        ep = neighbors

# ---- 查询: 两段式 ----
ep = entry_point
for layer from top down to 1:
    ep = greedy_search_layer(query, ep, layer)    # 只看邻居, 谁近走谁
W = search_layer(query, ep, ef_search, 0)         # 底层最佳优先, 维护 ef 大小的候选集
return top_k(W, k)

# 关键参数: M(每点邻居数) / efConstruction(建图搜索深度) / efSearch(查询搜索深度)`

const ivfDemo = `// ============ 造数据 ============
let seed = 12345
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function dist2(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i])
  return s
}

// 8 个天然簇, 再加噪声; 一共 600 个点
const centers = [[0,0],[10,0],[0,10],[10,10],[5,5],[2,8],[8,2],[15,5]]
const N = 600
const pts = []
for (let i = 0; i < N; i++) {
  const c = centers[i % centers.length]
  pts.push([c[0] + (rnd() - 0.5) * 3, c[1] + (rnd() - 0.5) * 3])
}

// ============ k-means: 训练 nlist 个质心 ============
const nlist = 16
function kmeans(data, k, iters) {
  const cents = []
  for (let i = 0; i < k; i++) cents.push(data[Math.floor(i * data.length / k)].slice())
  const assign = new Array(data.length).fill(0)
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < data.length; i++) {
      let best = 0, bd = Infinity
      for (let c = 0; c < k; c++) {
        const d = dist2(data[i], cents[c])
        if (d < bd) { bd = d; best = c }
      }
      assign[i] = best
    }
    const sum = []
    for (let c = 0; c < k; c++) sum.push([0, 0, 0])
    for (let i = 0; i < data.length; i++) {
      const a = assign[i]
      sum[a][0] += data[i][0]
      sum[a][1] += data[i][1]
      sum[a][2]++
    }
    for (let c = 0; c < k; c++) {
      if (sum[c][2] > 0) {
        cents[c][0] = sum[c][0] / sum[c][2]
        cents[c][1] = sum[c][1] / sum[c][2]
      }
    }
  }
  return { cents: cents, assign: assign }
}

const km = kmeans(pts, nlist, 12)
const lists = []
for (let c = 0; c < nlist; c++) lists.push([])
for (let i = 0; i < N; i++) lists[km.assign[i]].push(i)

log('数据: ' + N + ' 个 2 维点, 真实聚类数 8, 但故意切成 nlist=' + nlist + ' 个桶')
log('桶大小分布: ' + lists.map(function (l) { return l.length }).join(', '))
log('')

// ============ 暴力检索: 标准答案 ============
function bruteTopK(q, k) {
  const arr = []
  for (let i = 0; i < N; i++) arr.push({ id: i, d: dist2(q, pts[i]) })
  arr.sort(function (a, b) { return a.d - b.d })
  return arr.slice(0, k)
}

// ============ IVF 检索 ============
function ivfTopK(q, k, nprobe) {
  const cd = []
  for (let c = 0; c < nlist; c++) cd.push({ c: c, d: dist2(q, km.cents[c]) })
  cd.sort(function (a, b) { return a.d - b.d })
  const cand = []
  let scanned = 0
  for (let p = 0; p < nprobe; p++) {
    const bucket = lists[cd[p].c]
    for (let t = 0; t < bucket.length; t++) {
      const i = bucket[t]
      cand.push({ id: i, d: dist2(q, pts[i]) })
      scanned++
    }
  }
  cand.sort(function (a, b) { return a.d - b.d })
  return { top: cand.slice(0, k), scanned: scanned }
}

// ============ 跑 40 个查询, 统计 ============
const Q = 40
const K = 5
const queries = []
for (let i = 0; i < Q; i++) queries.push([rnd() * 16 - 0.5, rnd() * 12 - 1])

function recallAt(ivfTop, truth) {
  let hit = 0
  for (let i = 0; i < truth.length; i++) {
    for (let j = 0; j < ivfTop.length; j++) {
      if (ivfTop[j].id === truth[i].id) { hit++; break }
    }
  }
  return hit / truth.length
}

log('nprobe   平均扫描点数   扫描比例     recall@5')
log('------------------------------------------------')
const probes = [1, 2, 4, 8, 16]
for (let p = 0; p < probes.length; p++) {
  const nprobe = probes[p]
  let sumScan = 0, sumRecall = 0
  for (let i = 0; i < queries.length; i++) {
    const q = queries[i]
    const res = ivfTopK(q, K, nprobe)
    sumScan += res.scanned
    sumRecall += recallAt(res.top, bruteTopK(q, K))
  }
  const avgScan = sumScan / queries.length
  const avgRecall = sumRecall / queries.length
  log(
    String(nprobe).padEnd(9) +
    avgScan.toFixed(0).padEnd(14) +
    ((avgScan / N * 100).toFixed(1) + '%').padEnd(12) +
    ((avgRecall * 100).toFixed(1) + '%').padEnd(6)
  )
}

log('')
log('👉 nprobe=1 只扫 1/16 的点, recall 却已经有 6~8 成;')
log('   nprobe 涨到 16 时退化成暴力扫描(100%), recall 回到 100%。')
log('   生产上就在这条曲线上找拐点 —— 通常是 recall 到 0.95 的那个位置。')`

const hnswDemo = `let seed = 999
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function dist2(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) * (a[i] - b[i])
  return s
}

// ============ 造 600 个点 ============
const N = 600
const pts = []
for (let i = 0; i < N; i++) pts.push([rnd() * 100, rnd() * 100])

// ============ 建两层图 (简化版) ============
const M = 6                 // 每点连接数
const L1_RATIO = 0.15       // 有多少点出现在上层
const inL1 = pts.map(function () { return rnd() < L1_RATIO })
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
    g0[i].push(j)
    g0[j].push(i)
    if (inL1[i] && inL1[j]) { g1[i].push(j); g1[j].push(i) }
  }
}
const l1Count = inL1.filter(Boolean).length

// ============ 查询: 上层贪心 -> 底层 best-first ============
function hnswSearch(q, k, ef, counter) {
  // --- Layer 1: 贪心下降 ---
  let cur = 0
  while (!inL1[cur]) cur++
  let improved = true
  while (improved) {
    improved = false
    for (let t = 0; t < g1[cur].length; t++) {
      const nb = g1[cur][t]
      counter.visited++
      if (dist2(pts[nb], q) < dist2(pts[cur], q)) { cur = nb; improved = true }
    }
  }

  // --- Layer 0: best-first, 维护 ef 大小的候选集 ---
  const seen = {}
  seen[cur] = true
  let cands = [{ j: cur, d: dist2(pts[cur], q) }]
  let W = [{ j: cur, d: dist2(pts[cur], q) }]

  while (cands.length > 0) {
    cands.sort(function (a, b) { return a.d - b.d })
    const c = cands.shift()
    W.sort(function (a, b) { return a.d - b.d })
    if (W.length >= ef && c.d > W[W.length - 1].d) break

    const nbs = g0[c.j]
    for (let t = 0; t < nbs.length; t++) {
      const nb = nbs[t]
      counter.visited++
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
  return W.slice(0, k)
}

function bruteTopK(q, k) {
  const arr = []
  for (let i = 0; i < N; i++) arr.push({ j: i, d: dist2(q, pts[i]) })
  arr.sort(function (a, b) { return a.d - b.d })
  return arr.slice(0, k)
}

log('图结构: ' + N + ' 个点, 上层 ' + l1Count + ' 个点(占 ' + (L1_RATIO * 100) + '%), M=' + M)
log('        Layer 0 总边数约 ' + (g0.reduce(function (s, a) { return s + a.length }, 0)) + ' 条')
log('')
log('efSearch   平均访问点数   访问比例     recall@10')
log('---------------------------------------------------')

const Q = 20
const K = 10
const queries = []
for (let i = 0; i < Q; i++) queries.push([rnd() * 100, rnd() * 100])

const efs = [10, 30, 60, 120]
for (let e = 0; e < efs.length; e++) {
  const ef = efs[e]
  let sumVisited = 0, sumRecall = 0
  for (let i = 0; i < queries.length; i++) {
    const q = queries[i]
    const counter = { visited: 0 }
    const got = hnswSearch(q, K, ef, counter)
    const truth = bruteTopK(q, K)
    let hit = 0
    for (let t = 0; t < truth.length; t++) {
      for (let g = 0; g < got.length; g++) {
        if (got[g].j === truth[t].j) { hit++; break }
      }
    }
    sumVisited += counter.visited
    sumRecall += hit / truth.length
  }
  const avgVisited = sumVisited / queries.length
  log(
    String(ef).padEnd(11) +
    avgVisited.toFixed(0).padEnd(15) +
    ((avgVisited / N * 100).toFixed(1) + '%').padEnd(12) +
    ((sumRecall / queries.length * 100).toFixed(1) + '%').padEnd(6)
  )
}

log('')
log('👉 无论 efSearch 多大, 访问点数都远小于 ' + N + ' 个点。')
log('   这就是 HNSW 的核心: 靠图的连通性"跳"到附近, 而不是扫全表。')
log('   efSearch 越大 -> 看得越广 -> 召回越高, 访问点数也越多。')`
</script>
