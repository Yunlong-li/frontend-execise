<template>
  <div>
    <h1 class="page-title">主流方案选型</h1>
    <p class="page-subtitle">FAISS · Chroma · pgvector · Qdrant · Milvus · Weaviate —— 先分类，再谈选谁</p>

    <!-- ===== 先分类 ===== -->
    <h2 class="section-title">🗂️ 先分类：四种形态，成本差一个量级</h2>
    <div class="section-content">
      <p>把产品名先放一边。所有向量库其实只分四种形态，<strong>选型的第一步是选形态，不是选品牌</strong>。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="向量库四种形态：算法库、嵌入式、服务型、云托管"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="ecoY(0)"
          x2="52"
          :y2="ecoY(ecoSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in ecoSteps" :key="step.num">
          <rect
            x="88"
            :y="ecoY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="ecoY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="ecoY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="ecoY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="ecoY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="ecoY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>形态</th><th>代表</th><th>特点</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>算法库</strong></td><td>FAISS</td>
          <td>没有服务、没有网络协议、不负责持久化、过滤能力很弱，就是一个「索引数据结构」的库</td>
          <td>研究、离线批处理、自己写存储层</td>
        </tr>
        <tr>
          <td><strong>嵌入式</strong></td><td>Chroma、LanceDB</td>
          <td>进程内运行，数据落在本地文件（SQLite / Lance）；零运维</td>
          <td>本地原型、Notebook、桌面应用</td>
        </tr>
        <tr>
          <td><strong>服务型</strong></td><td>Milvus、Qdrant、Weaviate</td>
          <td>独立进程 / 集群，有网络 API、持久化、副本分片、监控</td>
          <td>生产环境、多语言客户端、需要水平扩展</td>
        </tr>
        <tr>
          <td><strong>云托管</strong></td><td>Pinecone、Zilliz Cloud、Qdrant Cloud</td>
          <td>零运维，按量付费，但数据出网、成本随规模上涨</td>
          <td>小团队快速上线、不想养人的场景</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 有一个特殊形态经常被忽略 —— 数据库扩展：</strong>
      <code>pgvector</code>（Postgres）、<code>Elasticsearch kNN</code>、<code>Redis Search</code>。
      它们不是「另一种向量库」，而是<strong>给已有数据库加了个向量索引</strong>。
      如果你已经有 Postgres 并且数据量在千万级以内，这通常是最省心的答案 —— 因为
      <strong>不用引入第二个存储系统</strong>。
    </div>

    <!-- ===== 逐个说 ===== -->
    <h2 class="section-title">🔍 逐个说：它们各自强在哪</h2>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">FAISS —— 算法最快，但不给你数据库</div>
        <div class="section-content">
          <p>Meta 出品，几乎所有 ANN 算法的<strong>参考实现</strong>，
          索引类型最全（Flat / IVF / HNSW / PQ / 各种组合 / GPU 版本）。
          但它是<strong>库</strong>：<strong>没有持久化</strong>（要自己 <code>write_index</code>）、
          <strong>没有并发服务</strong>、<strong>没有元数据过滤</strong>（只有很弱的 ID 过滤）、
          没有删除（只能靠 <code>remove_ids</code> 或重建）。</p>
          <p><strong>用在：</strong>离线构建索引、算法实验、自己封装服务。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Chroma —— 五分钟跑起来，别撑生产</div>
        <div class="section-content">
          <p>上手最快的方案：<code>pip install chromadb</code>，然后就能建集合、写文档、查相似。
          它的 1.0 版本（2025）把核心用 <strong>Rust 重写</strong>，本地读写快了数倍，
          并统一了「嵌入式 / 单机服务 / 云端」三种形态。</p>
          <p><strong>用在：</strong>原型验证、教学、Notebook、小规模应用。
          <strong>不要用在：</strong>需要水平扩展的生产负载。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">pgvector —— 已经在用 Postgres 就选它</div>
        <div class="section-content">
          <p>给 Postgres 加上 <code>vector</code> 类型和 <strong>HNSW / IVFFlat</strong> 索引，
          提供 <code>&lt;-&gt;</code> / <code>&lt;=&gt;</code> / <code>&lt;#&gt;</code> 三个距离操作符。
          0.8 版本带来了 <strong>halfvec</strong>（半精度，省一半内存）、
          <strong>二进制量化</strong>和并行 HNSW 构建。</p>
          <p><strong>最大的优势是「一个数据库搞定一切」</strong>：向量、业务数据、事务、JOIN、备份
          全在一套体系里，运维成本几乎为零。<strong>用在：</strong>已有 PG 且规模在千万级以内。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Qdrant —— 过滤能力和单机性能的标杆</div>
        <div class="section-content">
          <p>Rust 写的服务型库。它最有名的是 <strong>filter-aware HNSW</strong>：
          过滤条件直接融进图遍历，而不是搜完再筛 —— 这正是第 ⑦ 章那个难题的工程解。
          量化方案也齐（标量 / 乘积 / 二进制 / TurboQuant）。</p>
          <p><strong>用在：</strong>过滤条件复杂、又想要单机高性能的场景。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Milvus —— 冲着「亿级」去的分布式系统</div>
        <div class="section-content">
          <p>算法覆盖最广（HNSW / IVF-PQ / DiskANN / GPU 索引），
          天然支持分片副本、冷热分层存储。
          2.6 版本（2025-08）简化了架构，加入 <strong>RaBitQ 1-bit 量化</strong>、
          <strong>Sparse-BM25</strong> 原生混合检索和 <strong>tiered storage</strong>
          （热数据在内存、冷数据在对象存储）。</p>
          <p><strong>用在：</strong>千万到亿级、需要水平扩展。
          <strong>代价：</strong>自建通常要 Kubernetes，运维复杂度是这几个里最高的。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Weaviate / Elasticsearch —— 混合检索的舒适区</div>
        <div class="section-content">
          <p><strong>Weaviate</strong> 是 schema 驱动的服务型库，把
          <strong>BM25F + 向量 + 可调权重的混合检索</strong>做成一等公民，
          还能在入库时<strong>帮你调用模型生成向量</strong>。</p>
          <p><strong>Elasticsearch</strong> 从 8.x 起内置 <code>knn</code> 搜索（HNSW），
          并且原生支持把 BM25 和 kNN 用 <strong>RRF</strong> 融合 ——
          如果你的团队本来就在用 ES，这条路的迁移成本最低。</p>
        </div>
      </div>
    </div>

    <!-- ===== 大表 ===== -->
    <h2 class="section-title">📊 横向对比一张表</h2>
    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>形态</th><th>规模上限</th><th>过滤能力</th><th>持久化</th><th>运维成本</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>FAISS</strong></td><td>算法库</td><td>单机内存</td><td>很弱</td><td>需自己做</td><td>你自己就是运维</td></tr>
        <tr><td><strong>Chroma</strong></td><td>嵌入式 + 服务</td><td>百万级</td><td>中等</td><td>有（本地文件）</td><td>几乎为零</td></tr>
        <tr><td><strong>pgvector</strong></td><td>PG 扩展</td><td>千万级（可到更高）</td><td>强（就是 SQL）</td><td>有（PG 的）</td><td>低（复用现有 PG）</td></tr>
        <tr><td><strong>Qdrant</strong></td><td>服务型</td><td>千万~亿级</td><td>很强</td><td>有</td><td>中（Docker/K8s）</td></tr>
        <tr><td><strong>Milvus</strong></td><td>分布式服务</td><td>十亿级</td><td>强</td><td>有</td><td>高（要 K8s）</td></tr>
        <tr><td><strong>Weaviate</strong></td><td>服务型</td><td>千万~亿级</td><td>很强</td><td>有</td><td>中</td></tr>
        <tr><td><strong>Elasticsearch</strong></td><td>现有引擎扩展</td><td>亿级</td><td>强（原生 DSL）</td><td>有</td><td>中（已有 ES 则低）</td></tr>
        <tr><td><strong>Pinecone</strong></td><td>云托管</td><td>很高</td><td>强</td><td>托管</td><td>零（按量付费）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 别拿公开 benchmark 的 QPS 排名来选型。</strong>
      那些测试用的数据分布、维度、过滤条件和你完全不同 ——
      在同一份测试里，各家在<strong>对齐召回率之后</strong>的检索精度通常难分高下，
      真正拉开差距的是<strong>运维成本、成本曲线、过滤能力和生态</strong>。
      你自己的数据上测出来的数，才是唯一有效的数。
    </div>

    <!-- ===== 打分器 ===== -->
    <h2 class="section-title">🧮 动手：一个选型打分器</h2>
    <div class="section-content">
      <p>把选型规则写成一个可执行的打分函数：给它几个场景，
      让它按「规模 / 运维偏好 / 过滤强度 / 是否已有 Postgres / 是否需要事务」打分排序。
      下面的权重只是<strong>示例</strong>，你可以改成你自己的判断。</p>
    </div>

    <CodeRunner :initial-code="selectionScorer" />

    <div class="highlight-box success">
      <strong>✅ 注意这个打分器最有价值的输出不是排名，是「理由」。</strong>
      比如同一个 Milvus，在「亿级 + 有运维团队」场景排第一，
      在「5 万条 + 零运维」场景直接垫底。<strong>没有最好的库，只有最匹配你约束的库。</strong>
    </div>

    <!-- ===== 场景速查 ===== -->
    <h2 class="section-title">🚀 场景速查表</h2>
    <table class="data-table">
      <thead>
        <tr><th>你的情况</th><th>先考虑</th><th>也可以看看</th></tr>
      </thead>
      <tbody>
        <tr><td>本地跑个 demo，10 分钟要出结果</td><td>Chroma</td><td>FAISS + 自己写 20 行</td></tr>
        <tr><td>已经在用 Postgres，要加语义检索</td><td>pgvector</td><td>pgvectorscale（更大规模）</td></tr>
        <tr><td>已经有 ES 集群，要混合检索</td><td>Elasticsearch kNN + RRF</td><td>—</td></tr>
        <tr><td>单机 500 万条，过滤条件复杂</td><td>Qdrant</td><td>Weaviate</td></tr>
        <tr><td>亿级向量，有 K8s 团队</td><td>Milvus</td><td>Qdrant 集群 / Vespa</td></tr>
        <tr><td>不想运维，预算换时间</td><td>Pinecone / Zilliz Cloud / Qdrant Cloud</td><td>—</td></tr>
        <tr><td>纯离线算法实验、要试各种索引</td><td>FAISS</td><td>—</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 最后一条忠告：迁移是很贵的。</strong>
      一旦上千万条向量按某个引擎的分片、过滤、量化策略建好了索引，
      <strong>换库是一个项目，不是一次配置修改</strong>。
      所以选型时多花两天验证，比上线后花两个月迁移划算得多。
      好消息是：<strong>概念是通用的</strong> —— 你在这本书里学的
      IVF / HNSW / 量化 / 混合检索 / RRF，换到哪家都用得上，
      变的只是参数名（第 ④ 章那张对照表）。
    </div>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      先定形态（库 / 嵌入式 / 服务型 / 云托管），再选品牌。
      已有 Postgres 优先 pgvector，已有 ES 优先 ES kNN，
      本地原型用 Chroma，过滤复杂用 Qdrant，亿级规模用 Milvus，
      不想运维就上云。别信公开排行榜，用你自己的数据测。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 四种形态：从算法库到云托管的演进
const ecoSteps = [
  { num: '1', title: '算法库 FAISS', desc: '只有索引数据结构，无服务、无持久化' },
  { num: '2', title: '嵌入式 Chroma / LanceDB', desc: '进程内运行，数据落本地文件，零运维' },
  { num: '3', title: '服务型 Milvus / Qdrant', desc: '独立进程 / 集群，网络 API + 副本分片' },
  { num: '4', title: '云托管 Pinecone / Zilliz', desc: '零运维按量付费，数据出网、成本随规模上涨' },
]
const ecoY = (i: number) => 60 + i * 76

const selectionScorer = `// ============ 候选引擎的"性格"档案 ============
// 分数越高 = 越适合该类场景; 后面括号里是给出这个分的理由
const engines = [
  {
    name: 'FAISS',
    small: 3, mid: 1, large: 0,          // 规模适应性
    opsLow: 4, opsHigh: 2,               // 零运维 / 有运维团队
    filter: 0,                           // 强过滤需求
    pgBonus: 0, txn: 0, managed: 0,
    reasons: { small: '零依赖, 写 20 行就能跑', mid: '没有持久化和服务层, 要自己封装',
               large: '单机内存装不下, 无分片', filter: '过滤能力几乎为零',
               txn: '完全没有事务' },
  },
  {
    name: 'Chroma',
    small: 5, mid: 2, large: 0,
    opsLow: 5, opsHigh: 1,
    filter: 2, pgBonus: 0, txn: 0, managed: 2,
    reasons: { small: 'pip 装完就能用, 零运维', mid: '缺少水平扩展和副本',
               large: '明确不适合生产规模', filter: '过滤能力一般' },
  },
  {
    name: 'pgvector',
    small: 4, mid: 5, large: 2,
    opsLow: 3, opsHigh: 4,
    filter: 5, pgBonus: 6, txn: 5, managed: 0,
    reasons: { small: '杀鸡用牛刀, 但也不亏', mid: '千万级以内最省心',
               large: '上亿条需要分片, 要额外方案', filter: '过滤就是 SQL, 最强',
               pgBonus: '已经在用 Postgres -> 不用引入第二个存储',
               txn: 'ACID 事务原生支持' },
  },
  {
    name: 'Qdrant',
    small: 3, mid: 5, large: 4,
    opsLow: 3, opsHigh: 4,
    filter: 5, pgBonus: 0, txn: 0, managed: 3,
    reasons: { small: '要起服务, 略重', mid: '单机性能与过滤都是第一梯队',
               large: '集群可用, 但不如 Milvus 成熟', filter: 'filter-aware HNSW 是看家本领' },
  },
  {
    name: 'Milvus',
    small: 1, mid: 4, large: 6,
    opsLow: 0, opsHigh: 5,
    filter: 4, pgBonus: 0, txn: 0, managed: 4,
    reasons: { small: '架构太重, K8s 起步', mid: '能用, 但运维成本不划算',
               large: '亿级向量 + 分片副本, 这是它的主场',
               opsLow: '自建需要 Kubernetes 运维能力' },
  },
  {
    name: 'Elasticsearch',
    small: 2, mid: 4, large: 5,
    opsLow: 2, opsHigh: 4,
    filter: 5, pgBonus: 0, txn: 2, managed: 3,
    reasons: { small: '为一个 demo 起 ES 太重', mid: '原生 BM25 + kNN + RRF 混合检索',
               large: '亿级可行, 成本偏高', filter: 'DSL 过滤非常成熟' },
  },
]

// ============ 打分 ============
function scoreEngine(e, s) {
  let sc = 0
  const why = []

  // 1) 规模
  if (s.vectors < 1e6) { sc += e.small; why.push('小规模: ' + e.reasons.small) }
  else if (s.vectors < 1e8) { sc += e.mid }
  else { sc += e.large; why.push('大规模: ' + e.reasons.large) }

  // 2) 运维偏好
  if (s.ops === 'low') {
    sc += e.opsLow
    if (e.reasons.opsLow) why.push(e.reasons.opsLow)
  } else {
    sc += e.opsHigh
  }

  // 3) 过滤强度
  if (s.heavyFilter) {
    sc += e.filter
    if (e.reasons.filter) why.push(e.reasons.filter)
  }

  // 4) 已有 Postgres
  if (s.hasPostgres) {
    sc += e.pgBonus
    if (e.reasons.pgBonus) why.push(e.reasons.pgBonus)
  }

  // 5) 需要事务
  if (s.needTxn) {
    sc += e.txn
    if (e.reasons.txn) why.push(e.reasons.txn)
  }

  // 6) 不想自建
  if (s.managedOnly) {
    sc += e.managed
    if (e.managed === 0) why.push('没有托管形态, 必须自己运维')
  }

  return { score: sc, why: why }
}

const scenarios = [
  { name: '场景 A: 个人知识库原型', vectors: 5e4,  ops: 'low',  heavyFilter: false, hasPostgres: false, needTxn: false, managedOnly: false },
  { name: '场景 B: SaaS 多租户(已有 PG)', vectors: 3e6, ops: 'low', heavyFilter: true,  hasPostgres: true,  needTxn: true,  managedOnly: false },
  { name: '场景 C: 电商推荐召回', vectors: 5e7, ops: 'high', heavyFilter: true,  hasPostgres: false, needTxn: false, managedOnly: false },
  { name: '场景 D: 亿级图文检索', vectors: 5e8, ops: 'high', heavyFilter: false, hasPostgres: false, needTxn: false, managedOnly: false },
]

for (let i = 0; i < scenarios.length; i++) {
  const s = scenarios[i]
  const rows = engines.map(function (e) {
    const r = scoreEngine(e, s)
    return { name: e.name, score: r.score, why: r.why }
  })
  rows.sort(function (a, b) { return b.score - a.score })

  log('==============================================')
  log(s.name)
  log('  向量量级: ' + s.vectors.toExponential(0) +
      ' | 运维偏好: ' + s.ops + ' | 强过滤: ' + s.heavyFilter +
      ' | 已有PG: ' + s.hasPostgres + ' | 需事务: ' + s.needTxn)
  log('----------------------------------------------')
  for (let r = 0; r < rows.length; r++) {
    log('  ' + (r + 1) + '. ' + rows[r].name.padEnd(15) + rows[r].score + ' 分')
    for (let w = 0; w < rows[r].why.length; w++) {
      log('       - ' + rows[r].why[w])
    }
  }
  log('')
}

log('👉 同一个 Milvus, 在场景 D 排第一, 在场景 A 直接垫底。')
log('   排名从来不反映"哪个库更好", 只反映"哪个库更匹配你的约束"。')
log('   把上面的权重改成你自己的判断, 这个脚本就能直接用来做技术选型记录。')`
</script>
