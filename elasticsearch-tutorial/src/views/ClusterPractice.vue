<template>
  <div>
    <h1 class="page-title">集群与实战</h1>
    <p class="page-subtitle">分片 · 副本 · 节点角色 · 健康状态 —— 以及一个商品搜索的完整落地</p>

    <!-- ===== 分片与副本 ===== -->
    <h2 class="section-title">🧱 分片（Shard）与副本（Replica）</h2>
    <div class="section-content">
      <p>ES 的分布式不是「把整份数据复制到多台机器」，而是<strong>先把数据切块（分片 Shard），
      再把块分散到各节点</strong>。一个索引在逻辑上是一个整体，物理上是一堆分片。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">主分片（Primary Shard）</div>
        <p>数据的<strong>源头</strong>，负责承载写入。索引被切成的份数就是主分片数。</p>
        <p><strong>建索引时定死，之后不能改。</strong>因为路由公式是
        <code>hash(routing) % 主分片数</code> —— 改了这个数，<strong>所有文档该去哪个分片全乱了</strong>，
        只能重建索引重新分配。</p>
        <p>想改：建一个新索引（新分片数）+ <code>_reindex</code> 搬数据 + 切别名。</p>
      </div>
      <div class="card">
        <div class="card-title">副本（Replica Shard）</div>
        <p>主分片的<strong>完整拷贝</strong>，可以<strong>随时增加或减少</strong>
        （<code>PUT /products/_settings {"number_of_replicas": 2}</code>）。</p>
        <p>作用有两个：<strong>高可用</strong>（主分片所在节点挂了，副本立刻晋升为主）、
        <strong>分担读</strong>（搜索请求会轮流打到主分片和副本上，读吞吐随副本数线性提升）。</p>
        <p>注意：副本<strong>不提升写入能力</strong>，反而要同步复制，副本越多写入越慢。</p>
      </div>
    </div>

    <div class="highlight-box">
      <strong>💡 为什么主分片数不能改？</strong>因为 ES 靠一个纯函数决定文档归属：
      <code>shard = hash(routing) % number_of_primary_shards</code>。
      每个节点不需要问任何人，自己算一下就知道「这条文档归我管」，
      省掉了中心化的元数据服务。代价就是<strong>除数必须永远不变</strong> ——
      这就是为什么官方一再强调「主分片数要一次规划好」。
    </div>

    <!-- ===== 路由 ===== -->
    <h2 class="section-title">🧭 分片路由：一条文档去哪了</h2>
    <pre class="code-block">{{ routingExample }}</pre>

    <!-- ===== 节点角色 ===== -->
    <h2 class="section-title">👥 节点角色：别再让一台机器全干</h2>
    <table class="data-table">
      <thead>
        <tr><th>角色</th><th>配置</th><th>职责</th><th>生产建议</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>master-eligible</strong></td><td><code>node.roles: [master]</code></td><td>管理集群元数据：建/删索引、分片分配、节点上下线。<strong>不存数据、不处理请求</strong></td><td>3 台专用（奇数），配置好但不要大</td></tr>
        <tr><td><strong>data</strong></td><td><code>node.roles: [data]</code></td><td>存分片、执行检索与聚合，是<strong>吃 CPU/内存/磁盘的主力</strong></td><td>数量最多，可再细分 hot/warm/cold 层</td></tr>
        <tr><td><strong>coordinating</strong></td><td>不给任何 data/master 角色</td><td>只做请求转发与<strong>结果归并</strong>，不存数据</td><td>查询压力大时单独部署，做「查询网关」</td></tr>
        <tr><td><strong>ingest</strong></td><td><code>node.roles: [ingest]</code></td><td>写入前做预处理（Pipeline：改字段、加时间戳、脱敏）</td><td>日志量大时单独部署</td></tr>
        <tr><td><strong>ml</strong></td><td><code>node.roles: [ml]</code></td><td>跑机器学习任务（异常检测、预测）</td><td>按需，独立部署避免抢资源</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 小集群不用纠结，大集群一定要分离。</strong>默认每个节点都是
      <code>[data, master, ingest]</code> 全能选手，3 个节点跑得好好的。
      但到了几十个节点，让 master 节点同时扛检索，会因为 GC 卡顿导致
      <strong>集群元数据更新超时、主节点被误判下线，进而触发重新选举</strong> —— 雪崩往往就是这么开始的。
    </div>

    <!-- ===== 健康状态 ===== -->
    <h2 class="section-title">🚦 集群健康状态：green / yellow / red 到底什么意思</h2>
    <table class="data-table">
      <thead>
        <tr><th>状态</th><th>准确含义</th><th>要么要紧吗</th><th>怎么处理</th></tr>
      </thead>
      <tbody>
        <tr><td><span class="badge badge-fulfilled">green</span></td><td><strong>所有主分片和所有副本分片都已分配</strong></td><td>正常</td><td>什么都不用做</td></tr>
        <tr><td><span class="badge badge-pending">yellow</span></td><td><strong>所有主分片都分配了，但有副本未分配</strong>（通常是单节点集群，副本没地方放）</td><td>数据<strong>没丢</strong>，读写都正常，但<strong>没有冗余</strong>——再挂一台就 red</td><td>加节点让副本分配出去，或把 <code>number_of_replicas</code> 设为 0</td></tr>
        <tr><td><span class="badge badge-rejected">red</span></td><td><strong>有主分片未分配</strong>，这部分数据<strong>读写不了</strong></td><td><strong>线上事故</strong>，相关分片的查询会直接报错</td><td>优先恢复节点；实在找不回数据就用 <code>allocate_stale_primary</code> 强推（会丢数据）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 最常见的误判：</strong>「我的单机 ES 是 yellow，是不是坏了？」
      <br/>不是。单节点集群里副本无处可放，必然是 yellow。
      <br/><strong>yellow ≠ 数据丢失</strong>，它只说明「冗余度不够」。
      真正要警惕的是 <strong>red</strong>。
    </div>

    <!-- ===== 读写流程 ===== -->
    <h2 class="section-title">🔄 读流程与写流程</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="读写流程四步：客户端请求任意节点、Coordinating 转发到目标分片、各分片并行执行、归并排序返回客户端"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="flowY(0)"
          x2="52"
          :y2="flowY(flowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in flowSteps" :key="step.num">
          <rect
            x="88"
            :y="flowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="flowY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="flowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="flowY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="flowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p><strong>写流程（带 routing）：</strong>请求打到任意节点，它充当 coordinating node，
      用 <code>hash(routing) % 主分片数</code> 算出目标分片，把请求转发给该分片的<strong>主分片</strong>；
      主分片本地写完，<strong>并行</strong>转发给所有副本分片；等副本都确认后，才返回成功。
      <strong>所以副本越多，写入延迟越高</strong>。可以用 <code>?wait_for_active_shards=1</code> 放宽要求。</p>
      <p><strong>读流程（搜索）：</strong>搜索请求<strong>不带 routing</strong>，coordinating node
      把请求广播给这个索引<strong>每个分片的一个副本</strong>（主或副本都行，这就是副本分担读的原理）；
      每个分片返回自己的 Top N 和统计信息；coordinating node 做<strong>归并排序、再取全局 Top N</strong>。
      这就是为什么分片数越多，搜索的扇出（fan-out）越大，归并开销也越高 ——
      <strong>分片不是越多越好</strong>。</p>
    </div>

    <!-- ===== 脑裂 ===== -->
    <h2 class="section-title">🧠 脑裂（Split Brain）与选举配置</h2>
    <div class="section-content">
      <p><strong>脑裂</strong>是分布式系统的经典灾难：网络分区导致集群<strong>选出了两个主节点</strong>，
      两边各自认为自己是正统，各自接受写入，最后数据彻底分叉，无法自动修复。</p>
      <p>ES 7.0 之前靠手工配置 <code>discovery.zen.minimum_master_nodes</code>（要设成
      <code>master 节点数 / 2 + 1</code>），配错了就是事故。<strong>7.0 之后这套机制被彻底移除</strong>，
      换成了内置的<strong>基于投票的 quorum 选举</strong>：节点必须获得超过半数 master-eligible
      节点的投票才能当选，从机制上杜绝了脑裂。</p>
    </div>

    <pre class="code-block">{{ clusterConfig }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 7.x / 8.x 的两条实践要点：</strong><br/>
      1. <strong><code>cluster.initial_master_nodes</code> 只在集群<u>首次启动</u>时用</strong>，
      集群成型后必须从配置里删掉，否则重启时可能错误地重新走一遍选举。<br/>
      2. <strong>不要用「多数节点」以外的任何技巧</strong>。给 master 节点数保持奇数（3、5），
      容忍损失 <code>(n-1)/2</code> 台。2 台的容忍度是 0，比 1 台还脆弱 ——
      所以要么 1 台，要么 3 台，<strong>永远不要 2 台</strong>。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：分片分配、路由与故障演练</h2>
    <div class="section-content">
      <p>下面用 JS 模拟一个 3 节点集群：<strong>把文档按路由公式分配到 3 个主分片、
      把分片分配到节点、跑一次分布式搜索归并、然后依次干掉节点看健康状态怎么变</strong>。
      这是理解 ES 分布式行为最直观的方式。</p>
    </div>

    <CodeRunner :initial-code="clusterSim" />

    <!-- ===== 优化清单 ===== -->
    <h2 class="section-title">⚡ 性能优化清单：按收益从高到低排</h2>
    <table class="data-table">
      <thead>
        <tr><th>优化项</th><th>做法</th><th>收益</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>批量写入</strong></td><td>用 <code>_bulk</code> 而不是逐条 index；一批 1000~5000 条、5~15MB 一次</td><td>吞吐提升可达几十倍，<strong>性价比第一</strong></td></tr>
        <tr><td><strong>调大 refresh_interval</strong></td><td>批量导入时设 <code>-1</code>，或在写入端用 <code>?refresh=false</code></td><td>减少段生成与合并，导入速度翻倍</td></tr>
        <tr><td><strong>用 filter 替代 query</strong></td><td>筛选条件放进 <code>bool.filter</code></td><td>省掉打分 + 命中 filter cache</td></tr>
        <tr><td><strong>_source 裁剪</strong></td><td><code>"_source": ["id","title","price"]</code>，或用 <code>_source: false</code> 只取聚合</td><td>网络传输量直降，列表页效果最明显</td></tr>
        <tr><td><strong>避免深分页</strong></td><td>用 <code>search_after</code> 替代 <code>from+size</code></td><td>从「可能拖垮集群」变成 O(1) 翻页</td></tr>
        <tr><td><strong>分片数规划</strong></td><td>单分片控制在 <strong>10~50GB</strong>；每 GB 堆内存对应 20 个以内分片</td><td>分片太少无法水平扩展，太多则扇出与元数据开销爆炸</td></tr>
        <tr><td><strong>关闭不需要的功能</strong></td><td>不写 <code>_source</code>、不需要的字段 <code>"index": false</code>、关闭 <code>doc_values</code></td><td>省磁盘省内存，写入更快</td></tr>
        <tr><td><strong>冷热分层</strong></td><td>新数据放 SSD 热节点，老数据迁移到大容量冷节点</td><td>成本显著下降，线上查询更快</td></tr>
        <tr><td><strong>副本按需</strong></td><td>读多写少的索引加副本（提升读吞吐），写多的索引减副本</td><td>用资源换吞吐</td></tr>
      </tbody>
    </table>

    <!-- ===== 实战 ===== -->
    <h2 class="section-title">🛒 实战：一个「商品搜索」的完整落地</h2>
    <div class="section-content">
      <p>把五章知识串起来，走一遍真实项目的全过程：<strong>建索引 → 定义 Mapping → 批量导入
      → 检索 → 聚合 → 高亮</strong>。</p>
    </div>

    <pre class="code-block">{{ practiceCreate }}</pre>
    <pre class="code-block">{{ practiceWriteAndSearch }}</pre>

    <!-- ===== 同步方案 ===== -->
    <h2 class="section-title">🔗 MySQL 与 ES 的数据同步：三种方案怎么选</h2>
    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>原理</th><th>优点</th><th>缺点</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>双写</strong></td><td>业务代码里写完 MySQL 再写 ES</td><td>简单直接、实时性最好、可控</td><td><strong>分布式事务问题</strong>：一边成功一边失败数据就不一致；ES 挂了会拖累业务写入；代码侵入强</td><td>数据量小、能接受偶发不一致</td></tr>
        <tr><td><strong>MQ 异步</strong></td><td>写完 MySQL 发消息到 Kafka/RocketMQ，消费者写 ES</td><td>解耦、削峰、可重试；ES 挂了不影响主流程</td><td>架构变复杂；<strong>需要保证消息不丢/不重复</strong>（幂等）；有秒级延迟</td><td>中大型电商的主流选择</td></tr>
        <tr><td><strong>Canal 订阅 binlog</strong></td><td>Canal 伪装成 MySQL 从库，解析 binlog 投递到 MQ / 直接写 ES</td><td><strong>零业务侵入</strong>，业务代码完全不用改；不会漏（binlog 是完备的）</td><td>需要运维 Canal 与 binlog（<code>ROW</code> 格式）；表结构变更要同步调整解析逻辑；延迟取决于 binlog 位点</td><td>存量系统改造、字段多的大宽表</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 无论选哪种，这三件事必须做：</strong><br/>
      ① <strong>对账任务</strong>：每天定时比对 MySQL 和 ES 的条数/关键字段，发现漂移自动修复。<br/>
      ② <strong>幂等写入</strong>：同步过来的文档用 MySQL 主键当 ES 的 <code>_id</code>，
      重复消费只会覆盖，不会产生重复文档。<br/>
      ③ <strong>可重建</strong>：永远保留「全量重建索引」的能力（写一个从 MySQL 扫全表的脚本 + reindex 切别名），
      这是出问题时的最后一道保险。
    </div>

    <!-- ===== 全教程总结 ===== -->
    <h2 class="section-title">📋 全教程总结</h2>
    <table class="data-table">
      <thead>
        <tr><th>章节</th><th>一句话核心</th><th>现实里解决什么</th></tr>
      </thead>
      <tbody>
        <tr><td>① 倒排索引</td><td>词 → 文档 id 列表，段不可变，refresh 1 秒可见</td><td>搜索框能按关键词秒级定位并排序</td></tr>
        <tr><td>② Mapping 与分词</td><td>text 管搜、keyword 管筛和统计，中文必装 IK</td><td>中文搜索不再逐字乱召回，筛选项能统计出数字</td></tr>
        <tr><td>③ Query DSL</td><td>打分用 must/should，筛选用 filter，深分页用 search_after</td><td>搜得准、排得对、翻页不把集群搞挂</td></tr>
        <tr><td>④ 聚合分析</td><td>Bucket 分桶 + Metric 指标 + 嵌套</td><td>实时销售看板、UV 去重、漏斗转化</td></tr>
        <tr><td>⑤ 集群与实战</td><td>主分片定死、副本可调，green/yellow/red 语义分明</td><td>撑住大促流量、故障时数据不丢</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀（整册）：</strong><br/>
      倒排索引是命根，<strong>词找文档</strong>才够快；段不可变靠标记，<strong>refresh 一秒</strong>才出来。<br/>
      Mapping 是表结构，<strong>text 搜、keyword 筛</strong>；中文必装 IK，<strong>索引 max、查询 smart</strong>。<br/>
      match 打分 filter 筛，<strong>should 加分</strong>要记牢；深分页上 search_after，高亮靠的是位置。<br/>
      Bucket 分组 Metric 算，<strong>聚合字段 keyword</strong>；cardinality 是近似，p99 才看得见长尾。<br/>
      主分片定死不能改，副本管<strong>高可用和读</strong>；<strong>yellow 不慌 red 慌</strong>，
      优化先上 <strong>bulk</strong> 和 filter。<br/>
      <br/>
      最后一句：<strong>MySQL 保不丢，ES 保好搜</strong>。别让 ES 当数据库，
      它的位置永远是数据库前面那层检索层。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 读写流程：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '客户端请求', desc: '任意节点', color: '#005571', text: '#003f54' },
  { num: '2', title: 'Coordinating', desc: '转发到目标分片', color: '#005571', text: '#003f54' },
  { num: '3', title: '各分片执行', desc: '并行', color: '#005571', text: '#003f54' },
  { num: '4', title: '归并排序', desc: '返回客户端', color: '#005571', text: '#003f54' },
]

const flowY = (i: number) => 60 + i * 76

const routingExample = `PUT /products/_doc/1001          // routing 默认就是 _id，也就是 "1001"
{
  "title": "小米手机 Pro 5G",
  "category": "手机"
}

// ES 内部算分片：
//   shard = hash("1001") % number_of_primary_shards
//         = hash("1001") % 3
//         = 1                       → 这条文档落在【主分片 1】上
//   真实实现用 MurmurHash3，这里只表达「纯函数 + 取模」的思想

// 指定 routing：让同一类数据落在同一个分片（提升查询效率）
PUT /orders/_doc/20260910001?routing=user_888
// 好处：查「某个用户的所有订单」时只打 1 个分片，而不是广播全部 N 个分片

// ⚠️ 代价：routing 不均衡会导致「热点分片」
//    比如按 userId 路由，几个大客户的数据可能全压在一个分片上
//    → 单分片过大、某个节点 CPU 打满，其他节点在摸鱼
//    → 所以 routing 要选「基数大且分布均匀」的字段`

const clusterConfig = `# ===== 生产集群的典型 elasticsearch.yml（节选）=====

# 节点角色分离：这是 master 专用节点，不存数据、不处理业务请求
node.name: master-01
node.roles: [ master ]

# 集群名必须完全一致，否则是两套集群
cluster.name: prod-search

# 7.x+ 推荐写法：列出所有 master-eligible 候选节点的地址
discovery.seed_hosts:
  - master-01:9300
  - master-02:9300
  - master-03:9300

# ⚠️ 只在【集群第一次启动】时写！
#    集群成型后必须删除，否则重启时可能重新触发一次选举
cluster.initial_master_nodes:
  - master-01
  - master-02
  - master-03

# 堆内存：物理内存的 50%，且不超过 31GB（超过会关闭指针压缩，反而变慢）
# 在 jvm.options 里设置，不是这里

# ===== 数据节点 =====
# node.roles: [ data, ingest ]
# ===== 协调节点（只做转发和归并，不存数据）=====
# node.roles: [ ]`

const practiceCreate = `// ==================== 1. 建索引：Mapping 定义（最关键的一步）====================
PUT /products
{
  "settings": {
    "number_of_shards": 3,               // 主分片：按数据量规划，10~50GB/分片
    "number_of_replicas": 1,             // 副本：1 份，保证高可用 + 分担读
    "refresh_interval": "1s",
    "analysis": {
      "analyzer": {
        "ik_index_analyzer": {
          "type": "custom",
          "tokenizer": "ik_max_word"     // 索引时细粒度，提高召回
        }
      }
    }
  },
  "mappings": {
    "dynamic": "strict",                 // 未定义字段直接报错，尽早暴露问题
    "properties": {
      "title": {
        "type": "text",
        "analyzer": "ik_max_word",       // 写入时用细粒度切
        "search_analyzer": "ik_smart",   // 查询时用粗粒度切
        "fields": {
          "keyword": { "type": "keyword", "ignore_above": 256 }   // 供排序/聚合
        }
      },
      "category": { "type": "keyword" },           // 类目：只筛不搜 → keyword
      "brand":    { "type": "keyword" },
      "price":    { "type": "scaled_float", "scaling_factor": 100 },  // 金额用整数存
      "sales":    { "type": "integer" },
      "inStock":  { "type": "boolean" },
      "status":   { "type": "keyword" },
      "createdAt":{ "type": "date", "format": "yyyy-MM-dd HH:mm:ss||epoch_millis" },
      "location": { "type": "geo_point" },         // geo_distance 附近搜索用
      "specs": {
        "type": "nested",                          // 数组内对象的关联必须用 nested
        "properties": {
          "name":  { "type": "keyword" },
          "value": { "type": "keyword" }
        }
      }
    }
  }
}`

const practiceWriteAndSearch = `// ==================== 2. 批量写入（bulk）====================
// 导入前先关掉 refresh 和副本，导入完再打开 —— 能快好几倍
PUT /products/_settings
{ "refresh_interval": -1, "number_of_replicas": 0 }

POST /_bulk
{ "index": { "_index": "products", "_id": "1001" } }
{ "title": "小米手机 Pro 5G 旗舰", "category": "手机", "brand": "小米", "price": 4299,
  "sales": 8200, "inStock": true, "status": "在售", "createdAt": "2026-09-01 10:00:00",
  "location": { "lat": 31.23, "lon": 121.47 } }
{ "index": { "_index": "products", "_id": "1002" } }
{ "title": "华为手机 Mate 60", "category": "手机", "brand": "华为", "price": 5999,
  "sales": 7300, "inStock": true, "status": "在售", "createdAt": "2026-09-02 11:30:00",
  "location": { "lat": 39.90, "lon": 116.40 } }
// 一批建议 1000~5000 条 / 5~15MB；太大会撑爆请求体，太小则网络开销占比过高
PUT /products/_settings
{ "refresh_interval": "1s", "number_of_replicas": 1 }

// ==================== 3. 检索：电商搜索框的完整查询 ====================
GET /products/_search
{
  "from": 0, "size": 20,
  "_source": ["id", "title", "price", "picUrl", "sales"],   // 只取列表页要用的字段
  "query": {
    "bool": {
      "must":     [ { "multi_match": { "query": "小米 手机", "fields": ["title^3", "brand^2"] } } ],
      "filter":   [ { "term":  { "category": "手机" } },       // 筛选一律进 filter
                    { "range": { "price": { "gte": 1000, "lte": 6000 } } },
                    { "term":  { "inStock": true } } ],
      "must_not": [ { "term": { "status": "下架" } } ],
      "should":   [ { "term": { "brand": { "value": "小米", "boost": 2 } } } ]
    }
  },
  "sort": [ { "sales": "desc" }, { "_score": "desc" } ],      // 销量优先，相同再看相关度
  "highlight": { "pre_tags": ["<em class='kw'>"], "post_tags": ["</em>"],
                 "fields": { "title": { "number_of_fragments": 1 } } },
  "aggs": {
    "brand_filter": { "terms": { "field": "brand", "size": 20 } },   // 「品牌(32) 小米(12)…」
    "price_stats":  { "stats": { "field": "price" } }
  }
}

// ==================== 4. 附近的门店（geo 场景）====================
GET /products/_search
{
  "query": { "bool": { "filter": [
      { "geo_distance": { "distance": "5km", "location": { "lat": 31.23, "lon": 121.47 } } } ] } },
  "sort": [ { "_geo_distance": { "location": { "lat": 31.23, "lon": 121.47 }, "order": "asc" } } ]
}`

const clusterSim = `// ==================== 集群拓扑 ====================
const NODES = ['node-1', 'node-2', 'node-3']
const PRIMARY_COUNT = 3          // 主分片数：建索引时定死，之后不可改
const REPLICA_COUNT = 1          // 副本数：可动态调整

// 分片分配（真实 ES 的简化版）：主分片 i → node-(i%3)；副本 i → 下一个节点
function buildShards() {
  const list = []
  for (let i = 0; i < PRIMARY_COUNT; i++) {
    list.push({ id: 'P' + i, shardNo: i, primary: true, node: NODES[i % NODES.length] })
    if (REPLICA_COUNT > 0) {
      list.push({ id: 'R' + i, shardNo: i, primary: false, node: NODES[(i + 1) % NODES.length] })
    }
  }
  return list
}
const shards = buildShards()
const dead = []

// ==================== 分片路由：hash(routing) % 主分片数 ====================
// 真实 ES 用 MurmurHash3；这里用简单字符串哈希表达同样的「纯函数 + 取模」思想
function hashOf(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 2147483647
  return h
}
function routeTo(id) { return hashOf(String(id)) % PRIMARY_COUNT }
// 某个分片当前还活着的所有拷贝（主分片挂了，副本会顶上来）
function aliveCopies(shardNo) {
  return shards.filter(function (s) { return s.shardNo === shardNo && dead.indexOf(s.node) === -1 })
}

log('============ 一、分片怎么摆在节点上 ============')
for (const n of NODES) {
  const own = shards.filter(function (s) { return s.node === n })
  const desc = own.map(function (s) { return s.id + '(' + (s.primary ? '主' : '副') + ')' })
  log('  ' + n + '：' + desc.join('  '))
}
log('  → 3 主 3 副共 6 个分片，每个节点各扛 1 主 1 副，负载均匀')
log('')

log('============ 二、文档去哪了（路由）============')
const dist = [0, 0, 0]
for (let i = 1001; i <= 1008; i++) {
  const s = routeTo(i)
  dist[s]++
  log('  doc ' + i + ' → 主分片 ' + s)
}
log('  分布：分片0=' + dist[0] + ' 条，分片1=' + dist[1] + ' 条，分片2=' + dist[2] + ' 条')
log('  ⚠️ 只有 8 条数据时分布可能不均，真实数据量下哈希才趋于均匀。')
log('     正因为「不能保证均匀」，主分片数才必须一次规划好、之后不能改')
log('')

log('============ 三、一次分布式搜索 ============')
log('  搜索 "手机"：coordinating node 广播到【每个分片的一个副本】')
let total = 0
for (let s = 0; s < PRIMARY_COUNT; s++) {
  const copies = aliveCopies(s)
  if (copies.length === 0) { log('    分片 ' + s + '：❌ 无可用副本，该分片查询失败'); continue }
  total += dist[s]
  log('    分片 ' + s + ' @' + copies[0].node + '（' + (copies[0].primary ? '主' : '副') +
      '）返回本地 Top N，候选 ' + dist[s] + ' 条')
}
log('  → coordinating node 归并 ' + total + ' 条候选并重排，返回全局 Top N')
log('  → 分片越多扇出越大、归并越贵 —— 所以分片不是越多越好')
log('')

// ==================== 故障演练 ====================
function health() {
  // 只要有一个分片连副本都不剩 → 主分片丢失 → red
  for (let i = 0; i < PRIMARY_COUNT; i++) if (aliveCopies(i).length === 0) return 'red'
  const left = shards.filter(function (s) { return dead.indexOf(s.node) === -1 })
  return left.length === shards.length ? 'green' : 'yellow'
}

function killNode(n) {
  dead.push(n)
  log('')
  log('💥 干掉 ' + n + ' → 健康状态变为 ' + health().toUpperCase())
  for (let i = 0; i < PRIMARY_COUNT; i++) {
    const a = aliveCopies(i)
    if (a.length === 0) {
      log('   分片 ' + i + '：主副全丢 → 这部分数据【读写不了】')
    } else if (a.length === 1 && a[0].primary) {
      log('   分片 ' + i + '：主分片还在（' + a[0].id + ' @' + a[0].node + '），但副本已丢 → 【没有冗余了】')
    } else if (a.length === 1) {
      log('   分片 ' + i + '：副本（' + a[0].id + ' @' + a[0].node + '）自动晋升为主 → 读写不受影响，但【没有冗余了】')
    }
  }
}

log('============ 四、故障演练 ============')
log('初始健康状态 = ' + health().toUpperCase())
killNode('node-1')
killNode('node-2')
log('')
log('  green  = 主分片 + 副本全部就位')
log('  yellow = 主分片都在，但有副本没分配 → 数据没丢，只是没冗余')
log('  red    = 有主分片彻底丢了         → 这部分数据读写不了，是线上事故')
log('')
logSuccess('主分片定死、副本可调；green / yellow / red = 齐全 / 缺副本 / 缺主分片')`
</script>
