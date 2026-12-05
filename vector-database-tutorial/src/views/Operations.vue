<template>
  <div>
    <h1 class="page-title">生产实践</h1>
    <p class="page-subtitle">能查通只是开始 —— 写入、更新、删除、扩展、监控才是长期的战场</p>

    <!-- ===== 写入 ===== -->
    <h2 class="section-title">📥 写入：批量永远是第一优化</h2>
    <div class="section-content">
      <p>向量库的写入成本里，<strong>「一条向量本身」反而最便宜</strong>。
      真正贵的是每批次固定的那些事：建连接、提交事务、刷盘、同步副本、更新索引结构。
      所以单条循环写入会把这些固定开销乘以 N 倍，慢到离谱。</p>
    </div>

    <pre class="code-block">{{ writeCode }}</pre>

    <CodeRunner :initial-code="batchWrite" />

    <div class="highlight-box warning">
      <strong>⚠️ 但批量也不是越大越好：</strong>批太大会遇到
      <strong>请求体大小上限</strong>（很多服务端有 4~32 MB 的 body 限制）、
      <strong>内存峰值</strong>（一条 1536 维向量 + 元数据，10 万条就是一次几百 MB 的分配）、
      <strong>超时与重传成本</strong>（一批失败要整批重来），
      以及「一批失败导致整批不可见」的原子性问题。
      实践中最常见的起点是<strong>每批 100~1000 条</strong>，再按你的实测微调。
    </div>

    <!-- ===== 更新与删除 ===== -->
    <h2 class="section-title">🔄 更新与删除：向量库最不擅长的事</h2>
    <div class="section-content">
      <p><strong>更新</strong>在向量库里其实没有「就地改」这回事。文本改了 → 向量必然变了 →
      而索引里的位置是基于旧向量算出来的。所以真实流程永远是<strong>「删旧 + 插新」</strong>，
      只是很多客户端把它封装成了看起来像 UPSERT 的接口。</p>
      <p><strong>删除</strong>更麻烦。ANN 索引（尤其是 HNSW 这种图）
      <strong>没法从图里优雅地摘掉一个节点</strong> —— 摘掉会让其他节点的邻居指针悬空，
      破坏图的连通性。所以主流做法是：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="删除流程：delete 请求、打墓碑逻辑删除、查询时跳过、后台 compaction 或重建"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="opY(0)"
          x2="52"
          :y2="opY(opSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in opSteps" :key="step.num">
          <rect
            x="88"
            :y="opY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="opY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="opY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="opY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="opY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="opY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box error">
      <strong>🚨 墓碑的代价是「隐性膨胀」。</strong>
      被删的向量还占着内存、还参与图遍历 —— 查询变慢了，但你看不出来，
      因为返回的结果是对的。<strong>「内容频繁更新」的系统特别容易在这里翻车</strong>：
      每次更新都产生一个墓碑，跑几个月之后物理数据量可能是有效数据量的很多倍。
      下面这个实验把这个过程量化出来。
    </div>

    <CodeRunner :initial-code="tombstoneExpansion" />

    <div class="highlight-box">
      <strong>💡 三条实操建议：</strong>
      ① <strong>监控「物理条数 / 有效条数」这个比值</strong>，它是早期预警信号；
      ② 比值超过 2~3 倍就该安排 <strong>compaction</strong>，很多引擎有手动触发命令；
      ③ <strong>别指望增量重建</strong>。换 embedding 模型、改维度、改量化方式 ——
      都只能<strong>全量重灌</strong>。所以设计时就要把「一次全量重建要多久」算进容量规划里
      （比如选一个能把重建时间压到可接受窗口的方案，或者准备双集合切换）。
    </div>

    <!-- ===== 扩展 ===== -->
    <h2 class="section-title">🧩 扩展、一致性与容量</h2>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">分片（Shard）与副本（Replica）</div>
        <div class="section-content">
          <p><strong>分片</strong>解决「装不下、算不快」：把向量按某个键切成若干份，
          每份是一个独立的索引，查询时并行打给所有分片再归并。
          注意：<strong>过滤条件会穿过所有分片</strong>，所以分片键选得好不好，
          直接决定过滤查询的代价。</p>
          <p><strong>副本</strong>解决「读不过来」和「挂了怎么办」：
          每个分片多放几份，读请求分散过去。代价是写入要同步到所有副本，
          写入吞吐会下降。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">一致性：多数向量库是「最终一致」</div>
        <div class="section-content">
          <p>想清楚这个场景：用户刚上传了文档，立刻搜索 —— <strong>能搜到吗？</strong></p>
          <p>大多数服务型向量库的答案是<strong>「可能搜不到」</strong>：
          新数据先进入一个「可搜索但未建索引」的区域，
          后台再慢慢合并进 ANN 索引。这期间它<strong>可以被暴力扫到，但不一定被索引命中</strong>。</p>
          <p>如果你的业务不能接受，就得选一个支持<strong>强一致 / 事务内可见</strong>的方案
          （这也是 pgvector 的独特价值：它的写入和查询在同一个事务语义里）。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">内存、磁盘与冷热分层</div>
        <div class="section-content">
          <p>向量检索的性能上限几乎总是<strong>内存</strong>。第 ⑥ 章算过：
          1000 万条 1536 维，FP32 要 57 GiB。所以大库普遍走向分层：</p>
          <p><strong>热</strong>（最近常查的）放内存 → <strong>温</strong>放 SSD →
          <strong>冷</strong>放对象存储，按需加载。
          Milvus 2.6 的 tiered storage 就是把这件事做成产品能力，
          冷数据不进内存、查到了再拉。</p>
        </div>
      </div>

      <div class="card">
        <div class="card-title">要盯住的监控指标</div>
        <div class="section-content">
          <p>向量库的监控比普通服务多几个独特项：</p>
          <p>· <strong>P99 延迟</strong>（不要只看平均值，长尾才是真面目）<br />
          · <strong>召回率</strong>（定期用标准答案集复算，这是唯一能发现「悄悄变差」的手段）<br />
          · <strong>内存水位</strong>（向量库的 OOM 通常是致命的）<br />
          · <strong>物理/有效条数比</strong>（墓碑膨胀预警）<br />
          · <strong>索引构建时长</strong>（重建窗口能不能赶上变更节奏）<br />
          · <strong>分片倾斜度</strong>（某个分片特别大 → 热点）</p>
        </div>
      </div>
    </div>

    <pre class="code-block">{{ opsChecklist }}</pre>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      写入靠<strong>批量</strong>（每批 100~1000 条），更新本质是<strong>删旧插新</strong>，
      删除靠<strong>墓碑 + 后台整理</strong>并会产生<strong>隐性膨胀</strong>。
      扩展靠<strong>分片扛容量、副本扛读</strong>；
      一致性上要接受「写后未必立刻可搜」；
      资源上记住<strong>内存是天花板</strong>，大库要么量化要么分层。
      最后，一定要把「全量重建一次要多久」算进你的架构里。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 删除流程：墓碑 + 后台整理的纵向步骤
const opSteps = [
  { num: '1', title: 'delete(id)', desc: '客户端发起删除请求' },
  { num: '2', title: '打墓碑标记', desc: '逻辑删除，物理数据仍然保留' },
  { num: '3', title: '查询时跳过', desc: '结果被过滤，但仍参与图遍历被扫描' },
  { num: '4', title: '后台 compaction / 重建', desc: '物理清理墓碑，或全量重建索引' },
]
const opY = (i: number) => 60 + i * 76

const writeCode = `# ❌ 反模式: 一条一条写
for doc in documents:            # 10 万次网络往返
    collection.add(ids=[doc.id], embeddings=[doc.vec], metadatas=[doc.meta])
# 每条都要: 建/借连接 -> 提交 -> 刷盘 -> 同步副本
# 固定开销 × 100000

# ✅ 正确姿势: 攒批写
BATCH = 500
for i in range(0, len(documents), BATCH):
    batch = documents[i : i + BATCH]
    collection.add(
        ids       = [d.id for d in batch],
        embeddings= [d.vec for d in batch],
        metadatas = [d.meta for d in batch],
    )

# ✅ 更工程化一点: 限制并发 + 失败重试 + 背压
sem = asyncio.Semaphore(8)          # 最多 8 个批次同时在飞
async def push(batch):
    async with sem:
        for attempt in range(3):
            try:
                await client.add(batch)
                return
            except RateLimitError:
                await asyncio.sleep(2 ** attempt)

# 关键点
#   1. 攒批, 但别无限攒 —— 攒批期间的数据是"不可见"的
#   2. 限制并发, 否则会把服务端打爆(很多引擎写入是单线程的)
#   3. 幂等: 用稳定的 id, 重试才不会写出重复数据`

const opsChecklist = `# 上线前 / 上线后的核对清单

[写入]
[ ] 用批量接口, 每批 100~1000 条
[ ] 并发数设上限, 失败有指数退避重试
[ ] id 稳定且幂等, 重试不会产生重复

[更新与删除]
[ ] 明确"更新 = 删旧 + 插新", 并知道一次更新的真实成本
[ ] 监控 物理条数 / 有效条数 的比值
[ ] 有定期 compaction 或重建的计划与脚本

[容量]
[ ] 算过内存: N × d × 每维字节数 + 图结构 + 元数据
[ ] 算过"一次全量重建"要多久, 以及能不能接受这个停机/双写窗口
[ ] 知道换 embedding 模型时必须全量重灌, 并有双集合切换方案

[一致性]
[ ] 明确"写完多久能被搜到", 并在业务上接受或规避
[ ] 关键路径考虑写后主动 invalidate 缓存

[可观测]
[ ] QPS / P50 / P99 延迟
[ ] 召回率(用固定评测集定期复算)
[ ] 内存水位、索引构建时长、分片倾斜度
[ ] 慢查询日志(记下查询向量和过滤条件)

[应急]
[ ] 备份策略与恢复演练
[ ] 降级方案(比如索引挂了能不能退化成暴力扫描)`

const batchWrite = `// 模型: 写入耗时 = 批数 × (每批固定开销 + 每批条数 × 每条开销)
// 这是一个简化的成本模型, 用来讲清"固定开销被摊薄"这件事
const TOTAL = 5000
const FIXED_MS = 8        // 每批固定开销: 建连/提交/刷盘/同步副本
const PER_ITEM_MS = 0.06  // 每条向量自身的编码与写入成本

log('要写入 ' + TOTAL + ' 条向量')
log('模型参数: 每批固定开销 ' + FIXED_MS + 'ms, 每条 ' + PER_ITEM_MS + 'ms')
log('')
log('批量大小   批数     总耗时       吞吐(条/秒)   单批耗时')
log('--------------------------------------------------------------')

const sizes = [1, 10, 50, 100, 500, 1000, 5000]
for (let i = 0; i < sizes.length; i++) {
  const size = sizes[i]
  const batches = Math.ceil(TOTAL / size)
  const perBatch = FIXED_MS + size * PER_ITEM_MS
  const totalMs = batches * perBatch
  const tps = TOTAL / (totalMs / 1000)

  log(
    String(size).padEnd(11) +
    String(batches).padEnd(9) +
    (totalMs.toFixed(0) + 'ms').padEnd(13) +
    tps.toFixed(0).padEnd(15) +
    perBatch.toFixed(1) + 'ms'
  )
}

log('')
log('👉 单条写入 124 条/秒, 每批 500 条时涨到 13000+ 条/秒 —— 快上百倍。')
log('   差距全部来自"固定开销"被摊薄, 而不是向量本身变便宜了。')
log('')
log('👉 但注意"单批耗时"那一列也在涨: 批越大, 单批越慢,')
log('   而且请求体越来越大、内存峰值越来越高、失败重传越来越亏。')
log('   所以真实取值通常在 100~1000 之间, 再按实测微调。')`

const tombstoneExpansion = `// 场景: 一个"内容频繁更新"的知识库
// 每轮: 有 1000 篇文档内容变了 -> 删掉旧版本, 插入新版本
// (有效条数永远是 1000, 但物理上会越堆越多)

const PER_ROUND = 1000
const ROUNDS = 12
const COMPACT_EVERY = 4      // 每 4 轮做一次整理

let liveCount = 0            // 有效条数
let physicalNoCompact = 0    // 不整理的物理条数
let physicalCompact = 0      // 定期整理的物理条数

log('每轮更新 ' + PER_ROUND + ' 篇文档 (删旧 + 插新)')
log('')
log('轮次   有效条数   物理条数(不整理)   扫描放大   物理条数(定期整理)')
log('----------------------------------------------------------------------')

for (let r = 1; r <= ROUNDS; r++) {
  liveCount = PER_ROUND                       // 有效内容始终是 1000 篇
  physicalNoCompact += PER_ROUND              // 旧版本变墓碑, 新版本追加
  physicalCompact += PER_ROUND
  if (r % COMPACT_EVERY === 0) {
    physicalCompact = liveCount               // 整理后墓碑被真正清除
  }

  const amplification = physicalNoCompact / liveCount
  log(
    String(r).padEnd(7) +
    String(liveCount).padEnd(11) +
    String(physicalNoCompact).padEnd(19) +
    (amplification.toFixed(1) + 'x').padEnd(11) +
    String(physicalCompact)
  )
}

log('')
log('👉 不整理的情况下: 12 轮之后物理上存了 12000 条, 有效只有 1000 条。')
log('   每次查询要扫描 12 倍的死数据 —— 扫描量涨 12 倍, 延迟和内存跟着遭殃。')
log('   而且返回结果是"对"的, 所以你从外面完全看不出来。')
log('')
log('👉 定期整理(每 4 轮一次)之后: 放大倍数被压在 4x 以内,')
log('   并且每整理一次就回落到 1x —— 代价那条曲线变成了锯齿, 而不是斜线。')
log('   这就是为什么"物理条数 / 有效条数"必须进监控面板:')
log('   它是墓碑膨胀唯一的早期信号, 也直接决定你该多久整理一次。')`
</script>
