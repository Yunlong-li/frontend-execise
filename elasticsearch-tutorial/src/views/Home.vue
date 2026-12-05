<template>
  <div>
    <h1 class="page-title">Elasticsearch 搜索引擎</h1>
    <p class="page-subtitle">倒排索引 · 分词 · 聚合 · 集群 —— 把「搜得到、排得准、算得快」这件事做到极致</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 370"
        role="img"
        aria-label="Elasticsearch 知识地图：中心为 Elasticsearch 搜索引擎，按索引原理、映射与检索、聚合分析、集群实战四个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="370" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="14"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#005571" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="15"
          font-weight="700"
        >Elasticsearch</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#c9dfe8"
          font-size="11.5"
        >搜索引擎 · 5 章 4 模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== ES 是什么 ===== -->
    <h2 class="section-title">🤔 Elasticsearch 到底是什么？</h2>

    <div class="highlight-box">
      <strong>一句话定位：</strong>Elasticsearch（简称 ES）是一个基于 <strong>Lucene</strong> 的
      <strong>分布式搜索与分析引擎</strong>。<br/>
      它不是数据库的替代品，而是数据库前面的那一层 <strong>检索层</strong> —— 数据该存 MySQL 还存 MySQL，
      但「让用户能搜到」这件事交给 ES。
    </div>

    <div class="section-content">
      <p>很多同学第一次接触 ES，会把它当成「一个能用 SQL 查的 NoSQL」。这是个危险的误解。ES 的真正价值不在存储，
      而在于它解决了一个关系型数据库<strong>天生做不好</strong>的问题：<strong>全文检索与相关性排序</strong>。</p>
      <p>它的三大看家本领是：<strong>倒排索引</strong>（让「按词找文档」变成 O(1) 级别的定位）、
      <strong>相关性打分</strong>（BM25，把最该看到的排最前面）、<strong>分布式聚合</strong>
      （几亿条数据秒级算出分桶统计）。</p>
    </div>

    <!-- ===== 全文检索 vs 精确匹配 ===== -->
    <h2 class="section-title">🔍 全文检索 vs 精确匹配：根本差异在哪</h2>
    <div class="section-content">
      <p>数据库的索引（B+ 树）是为「<strong>等值 / 范围</strong>」查询设计的：<code>WHERE id = 1</code>、
      <code>WHERE price &gt; 100</code> 都能走索引，飞快。但搜索框里用户输入的是
      <code>"小米 手机 5G"</code> —— 这是<strong>模糊的、词序不定的、需要打分的自然语言</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>精确匹配（MySQL / B+ 树）</th><th>全文检索（ES / 倒排索引）</th></tr>
      </thead>
      <tbody>
        <tr><td>查询形态</td><td><code>=</code> / <code>&gt;</code> / <code>BETWEEN</code> / 前缀 <code>LIKE 'x%'</code></td><td>分词后的多词匹配、短语、模糊、同义词</td></tr>
        <tr><td>能否走索引</td><td>能（条件是「值整体」时）</td><td>能（条件是「词」时）</td></tr>
        <tr><td>排序依据</td><td>按字段值排（价格、时间）</td><td><strong>相关性打分</strong>（BM25），谁最匹配谁在前</td></tr>
        <tr><td>典型语句</td><td><code>title LIKE '%手机%'</code> ❌ 全表扫描</td><td><code>match: { title: "手机" }</code> ✅ 倒排定位</td></tr>
        <tr><td>擅长</td><td>事务、一致性、关联查询</td><td>海量数据的检索、聚合、排序</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 为什么 <code>LIKE '%手机%'</code> 不行？</strong>两点致命伤：<br/>
      1. <strong>用不上索引</strong>：前面带通配符 <code>%</code>，B+ 树的有序性完全失效，只能<strong>逐行读出来做字符串匹配</strong>，
      1000 万行就是 1000 万次扫描。<br/>
      2. <strong>没有相关性排序</strong>：就算匹配上了，返回的是「数据库觉得方便的顺序」，
      而用户想要的是「最相关的排最前」。ES 的 BM25 会综合考虑<strong>词频（TF）</strong>、
      <strong>逆文档频率（IDF）</strong>、<strong>字段长度归一化</strong>，把最该看到的顶上去。
    </div>

    <!-- ===== 分工表 ===== -->
    <h2 class="section-title">🤝 ES 与 MySQL 的分工：不是替代，是配合</h2>
    <table class="data-table">
      <thead>
        <tr><th>职责</th><th>交给谁</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr><td>订单/支付/库存等<strong>事务数据</strong></td><td>MySQL</td><td>需要 ACID、行锁、外键、强一致</td></tr>
        <tr><td>商品/文章的<strong>检索与筛选</strong></td><td>Elasticsearch</td><td>需要分词、相关性排序、多维过滤</td></tr>
        <tr><td>实时<strong>统计看板 / 分桶分析</strong></td><td>Elasticsearch</td><td>聚合（Aggregation）为大数据量分桶而生</td></tr>
        <tr><td>日志 / 埋点的<strong>海量写入与检索</strong></td><td>Elasticsearch</td><td>近实时、水平扩展、按天建索引滚动删除</td></tr>
        <tr><td><strong>数据的唯一真相源</strong></td><td>MySQL</td><td>ES 不做事务，写入可能丢失/延迟，不能当账本</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>最常见的生产架构是一条<strong>「写 MySQL、读 ES」</strong>的链路：业务写入 MySQL（保证数据不丢），
      再通过<strong>双写 / 消息队列 / Canal 订阅 binlog</strong> 把数据同步到 ES 建立索引；
      前端的搜索请求全部打到 ES，拿到文档 id 后再回 MySQL 取最新详情。这套组合既保住了事务安全，
      又拿到了检索性能。第 ⑤ 章会把这条链路完整讲一遍。</p>
    </div>

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 典型应用场景</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>用到了 ES 的什么能力</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>电商商品搜索</strong></td><td>分词匹配 + 类目/价格 filter + 销量排序 + 搜索词高亮</td></tr>
        <tr><td><strong>站内搜索 / 内容搜索</strong></td><td>multi_match 多字段（标题权重高于正文）+ 相关度排序</td></tr>
        <tr><td><strong>日志检索（ELK / EFK）</strong></td><td>Logstash/Filebeat 写入 → ES 存储检索 → Kibana 展示，TB 级日志秒查</td></tr>
        <tr><td><strong>监控指标分析</strong></td><td>date_histogram 按分钟/小时分桶，做时序曲线与告警阈值</td></tr>
        <tr><td><strong>推荐系统召回</strong></td><td>把用户画像当查询条件，从百万候选里捞出几百条再精排</td></tr>
        <tr><td><strong>附近的人 / 附近门店</strong></td><td>geo_point 字段 + geo_distance 半径过滤，按距离升序</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 别用 ES 干这些事：</strong>当主数据库（丢数据没得救）、做需要跨行事务的转账、
      存大字段（图片/视频，应该只存 URL）、做频繁更新的计数（每次更新都要重建索引，是写放大）。
    </div>

    <!-- ===== 概念对照 ===== -->
    <h2 class="section-title">📖 ES 核心概念 ↔ MySQL 概念对照</h2>
    <div class="section-content">
      <p>ES 里有一堆自己的黑话，用 MySQL 的词汇翻译一遍，记忆成本立刻降低。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>ES 概念</th><th>MySQL 类比</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Index 索引</strong></td><td>Database / Table</td><td>一类文档的集合，如 <code>products</code>；7.x 后一个索引只允许一种文档</td></tr>
        <tr><td><strong>Type 类型</strong></td><td>Table</td><td>7.x 已<strong>移除</strong>，8.x 彻底删除；旧教程里的 <code>index/type/id</code> 写法要改成 <code>index/_doc/id</code></td></tr>
        <tr><td><strong>Document 文档</strong></td><td>Row 行</td><td>一条 JSON 数据，是 ES 里最小的可检索单位</td></tr>
        <tr><td><strong>Field 字段</strong></td><td>Column 列</td><td>文档里的一个 key，类型由 Mapping 决定</td></tr>
        <tr><td><strong>Mapping 映射</strong></td><td>Schema / DDL</td><td>定义字段类型与分词器，<strong>决定一个字段能不能被聚合</strong></td></tr>
        <tr><td><strong>Shard 分片</strong></td><td>分库分表</td><td>把索引水平切成 N 份，分布到不同节点，是扩展性的来源</td></tr>
        <tr><td><strong>Replica 副本</strong></td><td>主从复制</td><td>分片的拷贝，提供高可用并分担读请求</td></tr>
      </tbody>
    </table>

    <!-- ===== CodeRunner ===== -->
    <h2 class="section-title">🧪 亲手比较：全表扫描 vs 倒排索引</h2>
    <div class="section-content">
      <p>下面这段代码造 1 万条商品数据，分别用「MySQL 的 LIKE 全表扫描」和「ES 的倒排索引」实现同一个搜索，
      看清楚两者的<strong>工作量差了几个数量级</strong>。点「运行」试试。</p>
    </div>

    <CodeRunner :initial-code="likeVsInverted" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>MySQL 存「事实」，ES 管「找到」；
      LIKE 加 <code>%</code> 就废，倒排一查就准；
      数据库保证不丢，搜索引擎保证好搜。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Elasticsearch 搜索引擎
├─ ① 核心概念与倒排索引
│  ├─ 正排索引 ── 文档 → 内容，按 id 查最快
│  ├─ 倒排索引 ── 词 → 文档id 列表，按词查最快
│  ├─ 词典(Term Dictionary) + 倒排列表(Posting List)
│  │  └─ posting 里存 docId / 词频 TF / 位置 position
│  ├─ 段(Segment) 不可变 ── 删改 = 标记删除 + 段合并
│  ├─ 写入链路：buffer + translog → refresh(1s) → flush → merge
│  ├─ 近实时 NRT ── 写入后默认 1 秒才可被搜到
│  └─ 应用场景：搜索框秒级搜到刚上架商品 / 新数据搜不到的排查
├─ ② Mapping 与分词
│  ├─ 动态映射 vs 显式映射 ── 生产必须显式定义
│  ├─ 字段类型：text / keyword / long / date / geo_point / nested
│  ├─ text vs keyword ── 分词检索 vs 精确匹配·排序·聚合
│  ├─ Analyzer 三段：Character Filter → Tokenizer → Token Filter
│  ├─ 中文分词：内置逐字切 vs IK 插件(ik_smart / ik_max_word)
│  ├─ multi-field ── 一个字段同时做检索与聚合
│  └─ 常见坑：类型不可改、text 聚合报错、ignore_above 含义
├─ ③ Query DSL 检索
│  ├─ query context(打分) vs filter context(不打分、可缓存)
│  ├─ 全文查询：match / match_phrase / multi_match
│  ├─ 精确查询：term / terms / range / exists / ids / prefix
│  ├─ 复合查询：bool(must / should / must_not / filter)
│  ├─ 排序与分页：sort、from+size、深分页上限 10000
│  ├─ 深分页解法：search_after(推荐) / scroll(导出)
│  ├─ 高亮 highlight、_source 字段裁剪
│  ├─ 相关性：BM25 一句话原理 + boost 权重提权
│  └─ 应用场景：电商搜索框完整查询链路
├─ ④ 聚合分析
│  ├─ 三分类：Bucket 分桶 / Metric 指标 / Pipeline 管道
│  ├─ Bucket：terms / date_histogram / range / histogram / nested
│  ├─ Metric：avg / sum / stats / cardinality / percentiles
│  ├─ 嵌套聚合 ── 类目 → 品牌 → 平均价
│  ├─ 聚合字段必须是 keyword，text 会直接报错
│  ├─ 先 query 过滤再 aggs 统计（缩小计算量）
│  ├─ 精度问题：cardinality 是近似(HLL)、shard_size、误差上界
│  └─ 应用场景：实时销售看板 / 客单价 / UV 去重 / 漏斗
└─ ⑤ 集群与实战
   ├─ 主分片数建索引时定死不可改，副本可动态调整
   ├─ 分片路由：shard = hash(routing) % 主分片数
   ├─ 节点角色：master-eligible / data / coordinating / ingest
   ├─ 集群健康：green 全绿 / yellow 副本缺失 / red 主分片缺失
   ├─ 读写流程：coordinating 转发 → 各分片返回 → 归并排序
   ├─ 脑裂与 quorum 选举、seed_hosts、initial_master_nodes
   ├─ 优化清单：bulk / refresh_interval / 分片 10~50GB / 避免深分页
   └─ 实战：商品搜索落地 + MySQL→ES 三种同步方案对比`

// 知识地图 SVG：中心 → 4 个模块 → 5 个章节
const mapGroups = [
  { name: '索引原理', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '映射与检索', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '聚合分析', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '集群实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '倒排索引', group: 0 },
  { num: '②', label: 'Mapping 与分词', group: 1 },
  { num: '③', label: 'Query DSL', group: 1 },
  { num: '④', label: '聚合分析', group: 2 },
  { num: '⑤', label: '集群与实战', group: 3 },
]

const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 2 },
  { from: 3, to: 3 },
  { from: 4, to: 4 },
]

const leafY = (i: number) => 44 + i * 66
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

const likeVsInverted = `// ===== 造 1 万条商品数据 =====
const cats = ['手机', '电脑', '耳机', '相机', '平板']
const brands = ['小米', '华为', '苹果', '索尼', '联想']
const suffixes = [' Pro 旗舰版', ' 标准版 国行', ' Max 长续航版', '']
const products = []
for (let i = 0; i < 10000; i++) {
  products.push({
    id: i + 1,
    // 尾部补一个定长编号，让每条标题都唯一（不影响长度差异的对比）
    title: brands[i % 5] + cats[i % 5] + suffixes[i % 4] + ' #' + String(i + 1).padStart(5, '0'),
    price: 999 + (i % 50) * 100
  })
}
log('商品总数：', products.length)

// ===== 方案 A：MySQL 的 LIKE '%手机%' =====
// 通配符在前面 —— B+ 树索引用不上，只能逐行读出来做字符串匹配
let scanned = 0
const hitsA = []
for (let i = 0; i < products.length; i++) {
  scanned++                                  // 每一行都逃不掉
  if (products[i].title.indexOf('手机') !== -1) {
    hitsA.push(products[i].id)
  }
}
log('---- MySQL LIKE ----')
log('扫描行数 =', scanned, '｜命中 =', hitsA.length)
log('结果顺序 = 数据库物理顺序，和相关性无关')

// ===== 方案 B：ES 的倒排索引 =====
// 写入时就把 title 切词，建一张「词 -> 文档id 列表」的表
const inverted = {}
for (const p of products) {
  const title = p.title.toLowerCase()
  for (let i = 0; i < title.length - 1; i++) {
    const term = title.slice(i, i + 2)     // 简易 2-gram 切词
    if (!inverted[term]) inverted[term] = []
    inverted[term].push(p.id)
  }
}
log('')
log('---- ES 倒排索引 ----')
log('词典词条数 =', Object.keys(inverted).length)
const postings = inverted['手机'] || []
log('查 "手机" 只需读倒排列表，长度 =', postings.length)
log('前 10 个命中文档 id = ' + postings.slice(0, 10).join(', ') + ' ...')

// ===== 打分排序：ES 会按相关性把结果排好 =====
// 简化版打分：词频 TF 越高越相关；标题越短，命中也越"专注"（长度归一化）
const scored = postings.map(function (id) {
  const doc = products[id - 1]
  let tf = 0
  for (let i = 0; i < doc.title.length - 1; i++) {
    if (doc.title.slice(i, i + 2) === '手机') tf++
  }
  return { id: id, title: doc.title, score: tf * 0.5 + 1 / doc.title.length }
})
scored.sort(function (a, b) { return b.score - a.score })
log('')
log('按相关性打分排序后 Top5（分数高的排前面）：')
for (let i = 0; i < 5; i++) {
  log('  ' + (i + 1) + '. [' + scored[i].score.toFixed(4) + '] ' + scored[i].title)
}
log('')
log('注意第一名是标题最短的那条 —— 同样是命中一次，')
log('短标题里的命中"更专注"，BM25 会给它更高的分。')
log('MySQL 的 LIKE 永远给不出这种顺序：它只会按物理存储顺序返回。')
log('')
logSuccess('一次扫描 vs 一次定位 —— 这就是倒排索引的价值')`
</script>
