<template>
  <div>
    <h1 class="page-title">向量数据库</h1>
    <p class="page-subtitle">把「语义」存进数据库 —— Embedding · ANN 索引 · 混合检索 · RAG</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 480"
        role="img"
        aria-label="向量数据库知识地图：中心为向量数据库，按基础原理、索引与调优、数据与检索、选型与实战四个模块连接 10 个章节"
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
          stroke-width="1.7"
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
            font-size="14"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#0e7490" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="20"
          font-weight="700"
        >向量数据库</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#cffafe"
          font-size="12.5"
        >10 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 一句话讲清 ===== -->
    <h2 class="section-title">🧭 一句话讲清：向量库到底解决什么</h2>
    <div class="section-content">
      <p>传统数据库回答的是「哪条记录等于这个值」或「哪些记录包含这个词」。
      <strong>向量数据库回答的是「哪些记录和这个意思最接近」</strong>。</p>
      <p>做法是：先用一个 Embedding 模型把每段内容压成一串浮点数（比如 1536 个），
      这串数就是这段内容在「语义空间」里的坐标。意思相近的内容，坐标就靠得近。
      于是「找相似」就变成了「在几何空间里找最近的邻居」。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 类比：</strong>关键词检索像<strong>查字典</strong>——必须字面对得上；
      向量检索像<strong>问路</strong>——你说「我想退货」，对方能听懂并指出「退款申请」那页，
      哪怕你们的用词完全不一样。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>传统检索（B+ 树 / 倒排）</th><th>向量检索</th></tr>
      </thead>
      <tbody>
        <tr><td>匹配依据</td><td>值的大小、词是否出现</td><td>语义向量的距离</td></tr>
        <tr><td>能否处理同义词</td><td>要靠人工词典、同义表</td><td>天然支持（模型学出来的）</td></tr>
        <tr><td>能否跨模态</td><td>不能（文本只能配文本）</td><td>能（文字搜图、图搜图）</td></tr>
        <tr><td>查询代价</td><td>O(log N) 精确命中</td><td>ANN 索引换取近似最近邻</td></tr>
        <tr><td>典型结果</td><td>精确、可解释</td><td>模糊、按相关性排序</td></tr>
      </tbody>
    </table>

    <!-- ===== 两条链路 ===== -->
    <h2 class="section-title">🔁 两条链路：写入 &amp; 查询</h2>
    <div class="section-content">
      <p>所有向量库的 API 都能归到这两条链路上。搞清楚它们，后面各个产品的差异就只是实现细节了。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="写入链路五步：原始文本、分块、Embedding、upsert、建索引落盘"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="pipelineY(0)"
          x2="52"
          :y2="pipelineY(pipelineSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in pipelineSteps" :key="step.num">
          <rect
            x="88"
            :y="pipelineY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="pipelineY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="pipelineY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="pipelineY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="pipelineY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="pipelineY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ twoPipelines }}</pre>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🚀 亲手跑一遍：关键词检索 vs 向量检索</h2>
    <div class="section-content">
      <p>下面手写 3 维的「语义向量」（三个维度分别代表：退款 / 物流 / 账号）。
      真实系统里这些数字由 Embedding 模型产出，这里手写是为了让你看清每一步。
      用户问「我想退货」，注意三个文档里<strong>一个「退货」字都没有</strong>。</p>
    </div>

    <CodeRunner :initial-code="miniSearch" />

    <!-- ===== 导航 ===== -->
    <h2 class="section-title">📚 全书导航</h2>
    <table class="data-table">
      <thead>
        <tr><th>#</th><th>章节</th><th>一句话</th></tr>
      </thead>
      <tbody>
        <tr><td>①</td><td>为什么需要向量库</td><td>Embedding 是什么，传统索引为何在高维失灵</td></tr>
        <tr><td>②</td><td>相似度度量与归一化</td><td>余弦 / 内积 / 欧氏距离，以及它们的关系</td></tr>
        <tr><td>③</td><td>索引原理</td><td>Flat 暴力、IVF 倒排、HNSW 分层图、PQ 量化</td></tr>
        <tr><td>④</td><td>关键参数调优</td><td>nlist/nprobe、M/efConstruction/efSearch</td></tr>
        <tr><td>⑤</td><td>分块与 Embedding</td><td>切多长、要不要重叠、模型怎么挑</td></tr>
        <tr><td>⑥</td><td>量化与内存估算</td><td>SQ / PQ / BQ，一张表算清要多少内存</td></tr>
        <tr><td>⑦</td><td>过滤与混合检索</td><td>pre-filter / post-filter、BM25 + 向量、RRF</td></tr>
        <tr><td>⑧</td><td>主流方案选型</td><td>FAISS / Chroma / pgvector / Milvus / Qdrant</td></tr>
        <tr><td>⑨</td><td>生产实践</td><td>增量更新、删除、分片副本、一致性与监控</td></tr>
        <tr><td>⑩</td><td>实战：RAG 检索链路</td><td>端到端串起来，并用 Recall@k / MRR 评估</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 先记住三句话：</strong>
      ① 向量库 = 存向量 + 近似最近邻索引 + 元数据过滤，三件事缺一不可；
      ② 它不负责生成向量，Embedding 模型才负责 —— 模型换了，索引必须重建；
      ③ 真实世界里，「距离度量 + 索引参数 + 过滤策略」比「选哪个产品」更影响效果。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `向量数据库（Vector Database）
├─ ① 为什么需要向量库
│  ├─ Embedding：文本/图片 → 固定维度浮点数组（如 1536 维）
│  ├─ 语义相近 ≠ 字面相同："怎么退款" ≈ "退货流程说明"
│  ├─ 传统索引失灵：B+ 树只比大小；倒排索引要求词面重合
│  ├─ 维度灾难：维度越高，"最近邻"越不突出 → 必须靠 ANN
│  └─ 应用场景：RAG 召回 · 推荐粗排 · 相似去重 · 以图搜图
├─ ② 相似度度量与归一化
│  ├─ 余弦 cosθ：只看方向不看长度（文本检索默认）
│  ├─ 内积 IP：方向 × 长度（推荐常用，可放大"热度"）
│  ├─ 欧氏 L2：绝对距离（图像、聚类常用）
│  ├─ 恒等式：归一化后 内积 ≡ 余弦；L2² = 2 − 2·cos
│  └─ 铁律：度量必须与建索引时一致，否则排序整体错乱
├─ ③ 索引原理：Flat / IVF / HNSW / PQ
│  ├─ Flat 暴力：O(N·d)、召回 100%、只适合小库
│  ├─ IVF 倒排：k-means 聚成 nlist 簇，查询只扫 nprobe 簇
│  ├─ HNSW 分层图：上层稀疏"高速公路" → 下层稠密，贪心下行
│  │  ├─ 构建：逐点插入，每层选 M 个邻居 + 启发式剪枝
│  │  └─ 查询：入口点 → 逐层贪心 → 底层 ef 候选集回溯
│  ├─ PQ 乘积量化：切成 M 段各查码本，32× 压缩换一点精度
│  └─ 组合拳：IVF-PQ（省内存）· HNSW+SQ（快且准）· DiskANN（上磁盘）
├─ ④ 关键参数调优
│  ├─ IVF：nlist（簇数）↑ 训练慢；nprobe ↑ 召回高、延迟高
│  ├─ HNSW：M（每点邻居数）↑ 内存 O(N·M)、召回高
│  │  ├─ efConstruction：建图搜索深度，只影响构建
│  │  └─ efSearch：查询候选集大小，运行时唯一旋钮
│  ├─ 经验值：nlist ≈ 4·√N；nprobe 16~64；M 16~32；efSearch 64~256
│  └─ 调参目标：在"延迟预算"内把 recall@10 顶到 0.95 以上
├─ ⑤ 分块与 Embedding 选型
│  ├─ Chunk 是召回的最小单位，切错了一切白搭
│  ├─ 中文 300~500 字/块、英文 200~400 token、重叠 10~20%
│  ├─ 结构优先：按标题/段落/代码块切，别硬按固定长度切
│  ├─ 模型选型：维度、上下文长度、中英能力、是否本地部署
│  └─ 换了模型 = 换了向量空间 → 必须全量重建
├─ ⑥ 量化与内存估算
│  ├─ FP32 基线：N × d × 4 字节；1536 维 × 100 万 ≈ 5.7 GB
│  ├─ SQ8 标量量化：4× 压缩，几乎不掉召回（需 rescore）
│  ├─ PQ 乘积量化：8~64×；BQ 二值量化：32×，需高维归一化向量
│  ├─ 通用套路：量化向量做粗排 → 原始向量（或磁盘）做精排
│  └─ 把"内存"换成"精度"或"延迟"，永远是这三个的三角权衡
├─ ⑦ 过滤与混合检索
│  ├─ 元数据过滤：pre-filter（先过滤）/ post-filter（先召回）
│  ├─ 高选择性过滤用 pre-filter，否则容易"召回不够 k 条"
│  ├─ 混合检索：BM25 稀疏 + 向量稠密，各取所长
│  ├─ 融合算法：RRF（按名次倒数加权）· 加权求和（需归一化）
│  └─ 再上一层：Cross-Encoder 重排（rerank），质量提升最猛的一步
├─ ⑧ 主流方案选型
│  ├─ FAISS：库不是库，无服务无持久化，适合研究/嵌入式
│  ├─ Chroma：轻量嵌入式，本地原型首选，不适合生产规模
│  ├─ pgvector：Postgres 扩展，已有 PG 且 < 千万级直接上
│  ├─ Qdrant：Rust 单机强，filter-aware HNSW + 量化
│  ├─ Milvus：分布式大规模（亿级）、算法最全、支持 GPU
│  └─ 选型依据：规模 · 运维成本 · 过滤能力 · 一致性要求
├─ ⑨ 生产实践
│  ├─ 写入：批量 upsert > 单条插入；先攒批再入库
│  ├─ 更新：改文本必须重新 Embedding，id 不变做覆盖
│  ├─ 删除：标记删除 + 后台 compaction，删多了要重建
│  ├─ 扩展：分片（shard）切数据 + 副本（replica）扛读
│  ├─ 一致性：多数库是"最终一致"，写完立刻查可能查不到
│  └─ 监控：QPS · P99 延迟 · 召回率 · 内存水位 · 索引构建时长
└─ ⑩ 实战：RAG 检索链路
   ├─ 全链路：切块 → 向量化 → 入库 → 查询改写 → 召回 → 重排 → 拼 Prompt
   ├─ 检索质量指标：Recall@k（该找的找到没）· MRR（排得靠前没）
   ├─ 生成质量：忠实度（有无幻觉）· 答案相关性
   └─ 调优顺序：先修分块 → 再上混合检索 → 最后才换库/换模型`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 10 个章节
const mapGroups = [
  { name: '基础原理', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '索引与调优', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '数据与检索', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '选型与实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '为什么需要向量库', group: 0 },
  { num: '②', label: '度量与归一化', group: 0 },
  { num: '③', label: '索引原理', group: 1 },
  { num: '④', label: '参数调优', group: 1 },
  { num: '⑤', label: '分块与 Embedding', group: 2 },
  { num: '⑥', label: '量化与内存', group: 2 },
  { num: '⑦', label: '过滤与混合检索', group: 2 },
  { num: '⑧', label: '方案选型', group: 3 },
  { num: '⑨', label: '生产实践', group: 3 },
  { num: '⑩', label: '实战 RAG', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 6 },
  { from: 7, to: 9 },
]

const leafY = (i: number) => 30 + i * 44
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

// 两条链路：写入链路的纵向步骤轨道
const pipelineSteps = [
  { num: '1', title: '原始文本', desc: '用户上传、爬取或入库的原始文档' },
  { num: '2', title: '分块 Chunk', desc: '按标题 / 段落切成召回的最小单位' },
  { num: '3', title: 'Embedding 模型', desc: '逐块编码成固定维度的浮点向量' },
  { num: '4', title: 'upsert（向量 + 元数据）', desc: '批量写入，带上 source / page 等元数据' },
  { num: '5', title: '建索引 / 落盘', desc: '库内部训练 ANN 索引并持久化' },
]
const pipelineY = (i: number) => 60 + i * 76

const twoPipelines = `# 写入链路（离线/实时摄取）
原始文档
  └─ 清洗 → 分块(chunk) → 逐块调用 Embedding 模型
       └─ 得到 (id, vector[], metadata{source, page, ...})
            └─ 批量 upsert 到向量库
                 └─ 库内部：入库 → 训练/构建 ANN 索引 → 持久化

# 查询链路（在线服务）
用户提问 "报销流程是什么"
  └─ 用【同一个】Embedding 模型编码 → query_vector
       └─ 向量库 ANN 检索 top-k（可带 metadata 过滤）
            └─ 得到候选 chunk + 相似度分数
                 └─（可选）Cross-Encoder 重排，取 top-n
                      └─ 拼进 Prompt → 交给 LLM 生成答案

# 一句话：写入把"内容"变成"坐标"，查询把"问题"变成"坐标"，
#         剩下的全是在几何空间里找邻居。`

const miniSearch = `// 3 个"语义维度"：退款 / 物流 / 账号
// 真实系统里这些数字由 Embedding 模型产出，这里手写方便观察
const docs = [
  { text: '如何申请退款',     vec: [0.95, 0.10, 0.05] },
  { text: '快递几天能送到',   vec: [0.10, 0.95, 0.05] },
  { text: '怎么修改登录密码', vec: [0.05, 0.10, 0.95] },
]

const query = '我想退货'
const queryVec = [0.90, 0.35, 0.05]   // "退货"的主要意图是退款，也沾一点物流

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

log('📝 用户查询：' + query)
log('')
log('① 关键词检索（倒排索引）：分词后去匹配文档里出现过的词')
log('   查询分词 = [我, 想, 退货]')
docs.forEach(function (d) {
  const hit = d.text.indexOf('退货') >= 0 || d.text.indexOf('退回') >= 0
  log('   ' + (hit ? '✅ 命中' : '❌ 未命中') + '  ' + d.text)
})
log('   ⚠️ 三个文档全部落空 —— 字面不重合，倒排索引无能为力')
log('')
log('② 向量检索：比较语义向量的方向')
const scored = docs.map(function (d) {
  return { text: d.text, score: cosine(queryVec, d.vec) }
})
scored.sort(function (a, b) { return b.score - a.score })
scored.forEach(function (d, i) {
  const bar = '█'.repeat(Math.round(d.score * 30))
  log('   ' + (i + 1) + '. ' + d.text + '  cos=' + d.score.toFixed(3) + '  ' + bar)
})
log('')
log('✅ 排第一的正是「如何申请退款」—— 全文没有一个「退货」,')
log('   但它和查询的语义方向最接近,这就是向量检索的价值。')`
</script>
