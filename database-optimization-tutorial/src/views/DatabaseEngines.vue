<template>
  <div>
    <h1 class="page-title">主流数据库：原理、差异与选型</h1>
    <p class="page-subtitle">同一套优化原理，在 MySQL · PostgreSQL · Oracle · MongoDB · 人大金仓 · 达梦 · OceanBase · Impala 上是不一样的实现取舍</p>

    <!-- ===== 1 ===== -->
    <h2 class="section-title">🤔 为什么优化到深处，必须知道是哪个数据库</h2>
    <div class="section-content">
      <p>前面九章一直用 MySQL / InnoDB 当参考实现，讲的是<strong>跨数据库共通的原理</strong>：
      索引为什么快、执行计划怎么读、事务和锁的边界在哪。但当你真正去调一个 PostgreSQL、
      Oracle 或 OceanBase 时，会发现同样是「走索引」，计划里的措辞、读写路径、加锁行为都不一样。</p>
      <p>原因很简单：<strong>原理相同，实现不同</strong>。数据库把同一行数据放在什么样的「树」上、
      用什么记录多版本、靠什么清理旧数据，决定了它读得省不省、写得贵不贵、该往哪儿优化。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 本章的目标：</strong>不背参数，而是建立一张「引擎地图」——
      看到一条 SQL，先判断它在哪类引擎上、走的是哪条存储路径，
      再把前面学过的优化招数<strong>对上号</strong>。
    </div>

    <!-- ===== 2 ===== -->
    <h2 class="section-title">🗂️ 先分类：OLTP / OLAP / 文档模型，与存储形态</h2>
    <div class="section-content">
      <p>谈引擎差异前，先按负载分类。注意这是<strong>光谱而不是互斥标签</strong>：
      一个系统往往同时有交易与分析流量，HTAP 产品就落在中间。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>类别</th><th>典型代表</th><th>读写特征</th><th>优化重点</th></tr>
      </thead>
      <tbody>
        <tr><td>OLTP 事务型</td><td>MySQL/InnoDB、PostgreSQL、Oracle、达梦、金仓、OceanBase</td><td>高频小事务、点查与短范围、强一致</td><td>索引、执行计划、锁与事务、连接池</td></tr>
        <tr><td>OLAP 分析型</td><td>Impala、ClickHouse、Doris、Greenplum</td><td>大范围扫描、聚合、批量导入</td><td>分区与列存、统计信息、join 策略、并行度</td></tr>
        <tr><td>文档 / NoSQL</td><td>MongoDB</td><td>半结构化文档、灵活 schema、横向扩展</td><td>索引设计（ESR）、分片键、文档建模</td></tr>
        <tr><td>缓存 / 键值</td><td>Redis、Memcached（见 redis 教程）</td><td>极低延迟 KV 读写</td><td>内存模型、淘汰策略、持久化</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>再往下看一层，<strong>存储形态</strong>才是决定读写代价的根：同一行数据，可能被存在
      聚簇 B+ 树的叶子上、藏在堆表的某个页里、以文档形式躺在一棵 B 树里，或者被拆成列压缩后顺序存放。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>存储形态</th><th>代表</th><th>一句话</th><th>写放大主要来源</th></tr>
      </thead>
      <tbody>
        <tr><td>聚簇 B+ 树（索引组织表）</td><td>MySQL/InnoDB</td><td>主键索引的叶子就是整行数据</td><td>页分裂、每个二级索引都携带主键</td></tr>
        <tr><td>堆表 + 二级索引</td><td>PostgreSQL、Oracle、金仓</td><td>行按插入顺序放，索引指过去</td><td>更新产生新版本、vacuum / undo 维护</td></tr>
        <tr><td>文档 B 树</td><td>MongoDB</td><td>整篇文档存在一起，按文档读写</td><td>文档变大搬迁、无界数组膨胀</td></tr>
        <tr><td>LSM 树</td><td>OceanBase、RocksDB 系</td><td>先写内存再顺序落盘，后台合并</td><td>compaction 反复重写、读放大</td></tr>
        <tr><td>列存 + MPP</td><td>Impala、ClickHouse</td><td>按列压缩，多节点并行扫描</td><td>不适合频繁更新，靠批量导入</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 别把 Impala 当成数据库：</strong>它是 MPP SQL 查询引擎，自己不负责 OLTP 存储，
      读的是 HDFS / Kudu / S3 上的列式文件。它可以做报表，但不能替代订单库。
    </div>

    <!-- ===== 3 ===== -->
    <h2 class="section-title">🧱 核心差异：同一行数据存在不同的「树」上</h2>

    <h3 class="section-title">InnoDB：索引即数据</h3>
    <div class="section-content">
      <p>MySQL 的 InnoDB 是<strong>索引组织表</strong>：主键聚簇索引的叶子节点直接存放整行，
      所以主键点查只要在树上走几层就能拿到全部列。二级索引的叶子存的是<strong>主键值</strong>，
      查非索引列时要再按主键回表 —— 这就是你熟悉的「回表」。</p>
      <p>代价也在这里：<strong>主键宽度会放大到每一个二级索引</strong>；用 UUID 这类随机值做主键，
      插入会打散页、引发页分裂。所以前面反复强调「主键要窄、最好自增」。</p>
    </div>

    <h3 class="section-title">PostgreSQL / Oracle / 金仓：堆表 + 二级索引</h3>
    <div class="section-content">
      <p>它们默认用<strong>堆表</strong>：行按插入顺序堆放，索引是独立结构，叶子存<strong>行位置</strong>
      （PG 叫 TID，Oracle 叫 ROWID），查询先走索引再按位置取行。好处是二级索引不必携带整行、
      不受主键宽度拖累；代价是每次索引查找之后还要多一次「堆访问」。</p>
      <p>更新时 PostgreSQL 会写入一个<strong>新版本元组</strong>，旧版本靠 autovacuum / VACUUM 回收，
      所以 PG 要盯「表膨胀」；Oracle 则用 undo + SCN 实现语句级读一致，另外也支持索引组织表（IOT）。</p>
    </div>

    <h3 class="section-title">MongoDB：文档 B 树</h3>
    <div class="section-content">
      <p>MongoDB 默认存储引擎是 WiredTiger，以<strong>文档</strong>为单位存放在 B 树页里，并发粒度到文档级。
      它没有「跨表 join」的强约束，核心建模问题是<strong>嵌入还是引用</strong>：把常一起读的数据嵌进一篇文档，
      一次读取就够；但文档一旦无界增长（比如不断 push 的数组），更新和搬迁都会变贵。</p>
    </div>

    <h3 class="section-title">OceanBase：LSM 树</h3>
    <div class="section-content">
      <p>OceanBase 用 <strong>LSM 树</strong>：写入先落到内存 MemTable，写满后转成不可变的 SSTable
      顺序落盘，后台再通过 compaction 合并。它把随机写变成了顺序写，所以写吞吐高；
      代价是读可能要跨多层查找，并且 compaction 会持续消耗 IO 和 CPU。</p>
    </div>

    <h3 class="section-title">Impala：列存 + MPP</h3>
    <div class="section-content">
      <p>Impala 按<strong>列</strong>读取和压缩（Parquet / ORC 等），查询只扫用到的列，
      再由多个 executor 并行扫描、并行聚合。这对大数据分析非常划算，但它没有 OLTP 的二级索引，
      也不擅长点查与频繁更新 —— 定位是「分析引擎」，不是「事务数据库」。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>引擎</th><th>主键点查路径</th><th>二级索引叶子存什么</th><th>写放大主要来源</th></tr>
      </thead>
      <tbody>
        <tr><td>MySQL/InnoDB</td><td>聚簇索引 B+ 树 → 叶子即整行</td><td>主键值</td><td>页分裂、二级索引维护、redo</td></tr>
        <tr><td>PostgreSQL</td><td>索引 → TID → 堆页取元组</td><td>TID（页号 + 行号）</td><td>元组更新产生新版本、vacuum</td></tr>
        <tr><td>Oracle</td><td>B* 树 → ROWID → 堆块（也支持 IOT）</td><td>ROWID</td><td>undo / redo、行迁移</td></tr>
        <tr><td>MongoDB</td><td><code>_id</code> 索引 → 文档</td><td>文档位置 / 键</td><td>文档增长搬迁、索引维护</td></tr>
        <tr><td>KingbaseES</td><td>同 PG：索引 → TID → 堆页</td><td>TID</td><td>同 PG（vacuum）</td></tr>
        <tr><td>达梦 DM</td><td>B+ 树 → 行定位</td><td>行地址</td><td>索引维护、redo</td></tr>
        <tr><td>OceanBase</td><td>MemTable / SSTable 内索引</td><td>LSM 内索引</td><td>compaction 重写</td></tr>
        <tr><td>Impala</td><td>无 OLTP 点查索引</td><td>无</td><td>批量导入，无 OLTP 更新</td></tr>
      </tbody>
    </table>

    <!-- ===== 4 ===== -->
    <h2 class="section-title">🔐 事务与并发：MVCC 的不同实现</h2>
    <div class="section-content">
      <p>MVCC（多版本并发控制）是「读写不互相阻塞」的基础，但各家把版本信息存在哪、怎么清，差别很大。
      这直接决定了你该盯膨胀、盯 undo、还是盯 compaction。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>引擎</th><th>版本信息放哪</th><th>旧版本怎么清</th><th>默认隔离级别</th></tr>
      </thead>
      <tbody>
        <tr><td>MySQL/InnoDB</td><td>undo log + 隐藏事务 ID / 回滚指针；read view 判可见</td><td>purge 线程</td><td>REPEATABLE READ</td></tr>
        <tr><td>PostgreSQL</td><td>元组头 <code>xmin / xmax</code></td><td>autovacuum / VACUUM</td><td>READ COMMITTED</td></tr>
        <tr><td>Oracle</td><td>undo 段 + SCN</td><td>undo 自动管理</td><td>READ COMMITTED</td></tr>
        <tr><td>MongoDB</td><td>WiredTiger 快照</td><td>引擎自动回收</td><td>快照隔离（读关注可调）</td></tr>
        <tr><td>OceanBase</td><td>多版本 + 全局时间戳</td><td>合并 / 回收</td><td>以版本与兼容模式为准</td></tr>
        <tr><td>Impala</td><td>无通用 OLTP 事务（Kudu 表有有限能力）</td><td>—</td><td>—</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p>记住三点就够了：<strong>InnoDB 靠 undo 版本链</strong>，要防长事务让 undo 膨胀；
      <strong>PG 靠元组自身标记</strong>，要防死元组堆积（膨胀）；<strong>OceanBase 靠 LSM 多版本</strong>，
      要关注合并与读放大。同一个「可重复读」，背后的账本完全不同。</p>
    </div>

    <!-- ===== 5 ===== -->
    <h2 class="section-title">🧬 八个引擎画像</h2>
    <div class="section-content">
      <p>把八个常见引擎放在一起对照。每张卡都按同一结构：出身、存储、事务、强项短板、
      <strong>优化抓手</strong>、典型场景 —— 重点看「优化抓手」这一栏，它对回前面的章节。</p>
    </div>

    <div class="card">
      <h3 class="card-title">MySQL / InnoDB</h3>
      <p><strong>出身：</strong>Oracle 旗下，GPL / 商业双许可；InnoDB 自 5.5 起为默认引擎。</p>
      <p><strong>存储与索引：</strong>聚簇主键 B+ 树；二级索引叶子存主键；redo / undo、doublewrite、buffer pool。</p>
      <p><strong>事务与并发：</strong>默认 REPEATABLE READ，用间隙锁防幻读；MVCC = undo 版本链 + read view。</p>
      <p><strong>强项 / 短板：</strong>生态、复制、运维最成熟，Web OLTP 事实标准；复杂分析偏弱，二级索引都要背主键。</p>
      <p><strong>优化抓手：</strong><code>EXPLAIN</code> / <code>EXPLAIN ANALYZE</code>（8.0.18+）、覆盖索引、ICP、直方图（8.0）、不可见索引、慢日志与 sys 库。</p>
      <p><strong>典型场景：</strong>高并发 Web 业务、订单 / 用户中心、需要成熟中间件生态的系统。</p>
    </div>

    <div class="card">
      <h3 class="card-title">PostgreSQL</h3>
      <p><strong>出身：</strong>UC Berkeley Postgres 血统，PostgreSQL License（类 BSD）。</p>
      <p><strong>存储与索引：</strong>堆表 + 独立二级索引（叶子存 TID）；MVCC 用元组 <code>xmin / xmax</code>，无 undo；<code>CLUSTER</code> 只是一次性重排。</p>
      <p><strong>事务与并发：</strong>默认 READ COMMITTED；REPEATABLE READ 即快照隔离；SERIALIZABLE 用 SSI；DDL 可事务化。</p>
      <p><strong>强项 / 短板：</strong>SQL 标准、复杂查询、扩展能力（PostGIS / JSONB / pgvector）强；表膨胀与 autovacuum 需要调，进程模型连接开销大。</p>
      <p><strong>优化抓手：</strong><code>EXPLAIN (ANALYZE, BUFFERS)</code>、autovacuum 阈值、VACUUM 回收膨胀、ANALYZE 统计目标、pg_stat_statements、并行查询、分区。</p>
      <p><strong>典型场景：</strong>复杂报表、GIS、JSON 混合负载、对 SQL 标准与扩展要求高的系统。</p>
    </div>

    <div class="card">
      <h3 class="card-title">MongoDB</h3>
      <p><strong>出身：</strong>MongoDB Inc.，文档数据库，社区版 SSPL、企业版商业许可。</p>
      <p><strong>存储与索引：</strong>默认 WiredTiger，文档级并发、B 树页、压缩；副本集 + 原生分片。</p>
      <p><strong>事务与并发：</strong>单文档原子性一直有；多文档事务 4.0（副本集）、4.2（分片集群）；读写关注可调。</p>
      <p><strong>强项 / 短板：</strong>灵活 schema、内建水平分片、开发效率高；<code>$lookup</code> 不如关系库 JOIN 成熟，大文档 / 数组膨胀代价高，分析能力有限。</p>
      <p><strong>优化抓手：</strong><code>explain("executionStats")</code> 的 winningPlan、复合索引 ESR 规则（Equality → Sort → Range）、覆盖查询、分片键选择、避免无界数组。</p>
      <p><strong>典型场景：</strong>内容 / 商品 / 用户画像等半结构化数据，快速迭代、需要横向扩展的服务。</p>
    </div>

    <div class="card">
      <h3 class="card-title">Oracle</h3>
      <p><strong>出身：</strong>Oracle 公司，商业闭源，企业级数据库的老牌标准之一。</p>
      <p><strong>存储与索引：</strong>默认堆表（也支持索引组织表 IOT、簇表）；undo / redo、buffer cache、shared pool；RAC、Data Guard。</p>
      <p><strong>事务与并发：</strong>语句级读一致性，undo + SCN；默认 READ COMMITTED，无脏读。</p>
      <p><strong>强项 / 短板：</strong>CBO 成熟、企业功能全、高可用与分析能力强；许可成本高、体系复杂。</p>
      <p><strong>优化抓手：</strong>DBMS_STATS 统计信息与直方图、AWR / ASH / ADDM、DBMS_XPLAN、SQL Monitor、SQL Plan Baseline、分区。</p>
      <p><strong>典型场景：</strong>金融、电信等核心交易系统，复杂企业应用，Oracle 生态存量系统。</p>
    </div>

    <div class="card">
      <h3 class="card-title">人大金仓 KingbaseES</h3>
      <p><strong>出身：</strong>人大金仓，基于 PostgreSQL 内核二次开发，商业许可，信创主力之一。</p>
      <p><strong>存储与索引：</strong>PG 风格堆表 + MVCC；B-tree / GIN / GiST 等索引；提供 Oracle 兼容模式（部分版本也有 MySQL 模式，以所装版本为准）。</p>
      <p><strong>事务与并发：</strong>继承 PG 的 RC / RR / SSI；兼容模式会改变部分类型、函数与 PL 行为。</p>
      <p><strong>强项 / 短板：</strong>信创合规、PG 生态 + Oracle 迁移路径成熟；社区与人才规模小于 MySQL / PG，版本特性相对主 PG 有滞后。</p>
      <p><strong>优化抓手：</strong>PG 系 <code>EXPLAIN</code> / ANALYZE / VACUUM；迁移 Oracle 时重点核对隐式转换、统计信息与兼容模式差异。</p>
      <p><strong>典型场景：</strong>政务、金融信创，Oracle / PG 替换与国产化改造。</p>
    </div>

    <div class="card">
      <h3 class="card-title">达梦 DM</h3>
      <p><strong>出身：</strong>达梦数据（武汉），自研内核，商业许可，信创主力之一；DM8 为主流版本。</p>
      <p><strong>存储与索引：</strong>自研 B+ 树索引与存储引擎，不是 PG / MySQL 分支；支持共享存储 / MPP 集群形态。</p>
      <p><strong>事务与并发：</strong>Oracle 风格并发控制与语法；隔离级别与特性以版本文档为准。</p>
      <p><strong>强项 / 短板：</strong>Oracle 兼容度高、信创认证齐全、核心系统案例多；生态与工具链小于开源双雄，迁移边界需实测。</p>
      <p><strong>优化抓手：</strong>执行计划与统计信息、索引与分区设计、DM 自带性能诊断工具；Oracle 迁移时核对 hint / 函数 / 隐式转换。</p>
      <p><strong>典型场景：</strong>信创核心业务系统、Oracle 替代、党政与行业国产化项目。</p>
    </div>

    <div class="card">
      <h3 class="card-title">OceanBase</h3>
      <p><strong>出身：</strong>蚂蚁集团自研分布式数据库；社区版开源（许可以官网为准），另有商业版。</p>
      <p><strong>存储与索引：</strong>LSM 树（MemTable + SSTable + minor / major compaction）；Paxos 多副本、多租户；SQL 层与存储层分离；支持 MySQL 模式与 Oracle 模式；HTAP。</p>
      <p><strong>事务与并发：</strong>分布式事务 + Paxos 强一致 + MVCC 快照。</p>
      <p><strong>强项 / 短板：</strong>高可用、水平扩展、金融级一致性、双兼容模式；运维与合并调优复杂、资源占用较大。</p>
      <p><strong>优化抓手：</strong>分区设计（hash / range）、主键防热点、major freeze / 合并调优、计划缓存、统计信息、并行执行、租户资源隔离。</p>
      <p><strong>典型场景：</strong>金融核心、超大规模 OLTP、信创 + MySQL / Oracle 平滑迁移。</p>
    </div>

    <div class="card">
      <h3 class="card-title">Impala</h3>
      <p><strong>出身：</strong>Cloudera 主导，Apache 2.0；MPP SQL-on-Hadoop 查询引擎。</p>
      <p><strong>存储与索引：</strong><strong>不是存储引擎</strong>，读 HDFS（Parquet / ORC 等列式文件）、Kudu、S3，由 Hive Metastore 管理元数据；没有 OLTP 二级索引。</p>
      <p><strong>事务与并发：</strong>无通用 OLTP 事务（Kudu 表有有限能力），主要面向分析读。</p>
      <p><strong>强项 / 短板：</strong>大数据集上的交互式分析、MPP 并行、列存扫描快；不适合点查 / 高频更新，内存消耗大。</p>
      <p><strong>优化抓手：</strong><code>COMPUTE STATS</code> / <code>INVALIDATE METADATA</code>、分区裁剪、文件格式与文件大小、broadcast vs shuffle join、runtime filter、join 顺序。</p>
      <p><strong>典型场景：</strong>数据仓库即席查询、BI 报表、ETL 校验；<strong>不能</strong>替代 MySQL 这类 OLTP 库。</p>
    </div>

    <!-- ===== 6 ===== -->
    <h2 class="section-title">📊 同一件事，不同引擎怎么做</h2>
    <div class="section-content">
      <p>把日常优化最常问的五件事横向摆开。不要背结论，记住它们<strong>为什么不同</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>引擎</th><th>主键点查</th><th>二级索引查找</th><th>聚合分析</th><th>水平扩展</th><th>优化主抓手</th></tr>
      </thead>
      <tbody>
        <tr><td>MySQL/InnoDB</td><td>聚簇索引 3–4 层直取整行</td><td>叶子存主键，需回表</td><td>行存逐行，偏弱</td><td>分库分表 / 中间件</td><td>EXPLAIN、覆盖索引、ICP</td></tr>
        <tr><td>PostgreSQL</td><td>索引 → TID → 堆页</td><td>同左，另一次堆访问</td><td>较强，可并行</td><td>分区 / 扩展 / 分片中间件</td><td>autovacuum、ANALYZE、BUFFERS</td></tr>
        <tr><td>MongoDB</td><td><code>_id</code> 索引 → 文档</td><td>复合 / 多键索引</td><td>聚合管道，有限</td><td>原生分片</td><td>winningPlan、ESR、分片键</td></tr>
        <tr><td>Oracle</td><td>B* 树 → ROWID → 堆块</td><td>同左，可走 IOT</td><td>强，可并行</td><td>RAC / 分区</td><td>CBO 统计、AWR、XPLAN</td></tr>
        <tr><td>KingbaseES</td><td>PG 同款堆表路径</td><td>同 PG</td><td>同 PG</td><td>分区 / 集群方案</td><td>PG 系 EXPLAIN / VACUUM</td></tr>
        <tr><td>达梦 DM</td><td>B+ 树 → 行定位</td><td>同左，可分区裁剪</td><td>较强</td><td>DM MPP</td><td>执行计划、统计、分区</td></tr>
        <tr><td>OceanBase</td><td>MemTable / SSTable 查找</td><td>LSM 内索引</td><td>HTAP</td><td>Paxos + 分区</td><td>分区、合并、计划缓存</td></tr>
        <tr><td>Impala</td><td>无 OLTP 点查索引</td><td>无二级索引</td><td>列存 MPP 强项</td><td>加 executor</td><td>COMPUTE STATS、分区裁剪、join 策略</td></tr>
      </tbody>
    </table>

    <!-- ===== 7 ===== -->
    <h2 class="section-title">🎯 选型速查：场景 → 推荐</h2>
    <div class="section-content">
      <p>真实选型不会只看性能，但可以先从场景缩小范围，再用 POC 定案。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>首选</th><th>备选 / 注意</th></tr>
      </thead>
      <tbody>
        <tr><td>高并发 Web OLTP、生态成熟</td><td>MySQL/InnoDB</td><td>超大规模可考虑 OceanBase MySQL 模式</td></tr>
        <tr><td>复杂 SQL、GIS / JSON、混合负载</td><td>PostgreSQL</td><td>信创场景可考虑人大金仓</td></tr>
        <tr><td>半结构化、快速迭代、海量文档</td><td>MongoDB</td><td>注意 schema 治理与事务成本</td></tr>
        <tr><td>金融核心、强一致、高可用</td><td>Oracle / OceanBase</td><td>信创核心可评估达梦</td></tr>
        <tr><td>Oracle 迁移 + 信创</td><td>人大金仓 / 达梦 / OceanBase Oracle 模式</td><td>兼容度必须用真实业务 POC 实测</td></tr>
        <tr><td>大数据交互分析</td><td>Impala</td><td>ClickHouse / Doris 等同赛道，按生态选</td></tr>
        <tr><td>海量写入 + 水平扩展 + HTAP</td><td>OceanBase</td><td>TiDB 等同类方案，按团队与生态选</td></tr>
      </tbody>
    </table>

    <div class="section-content">
      <p><strong>选型五步：</strong></p>
      <ol>
        <li>先看<strong>数据模型与读写比例</strong>：关系型 / 文档 / 列式，读多写少还是写多。</li>
        <li>再看<strong>一致性与事务边界</strong>：是否必须强一致、跨行跨文档事务。</li>
        <li>再看<strong>规模与增长曲线</strong>：单机能撑多久，扩展靠分区、分片还是加机器。</li>
        <li>最后看<strong>生态、运维与合规</strong>：工具链、人才、信创 / 等保要求。</li>
        <li>用<strong>真实数据与查询做 POC</strong>：benchmark 要用自家负载，不看厂商跑分。</li>
      </ol>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 没有银弹：</strong>所有选型都是取舍。同一个库，在你这里快，在别人那里慢，
      差别往往在数据分布、查询模式和运维水平 —— 所以最终一定要 POC。
    </div>

    <!-- ===== 8 ===== -->
    <h2 class="section-title">⚠️ 别被过时的结论带偏</h2>
    <table class="data-table">
      <thead>
        <tr><th>常见说法</th><th>更准确的表述</th></tr>
      </thead>
      <tbody>
        <tr><td>「MongoDB 没有事务」</td><td>单文档原子性一直有；多文档事务 4.0（副本集）/ 4.2（分片）起支持，只是成本与使用方式不同。</td></tr>
        <tr><td>「PostgreSQL 不能聚簇」</td><td>PG 没有 InnoDB 式索引组织表，但 <code>CLUSTER</code> 可按索引做一次性重排；主键在 PG 里不是存储结构。</td></tr>
        <tr><td>「国产库都是套壳」</td><td>金仓基于 PG 内核二次开发；达梦是自研内核；OceanBase 是自研分布式架构。定位不同，别一概而论。</td></tr>
        <tr><td>「Impala 能替代 MySQL」</td><td>Impala 是分析查询引擎，没有 OLTP 二级索引，不擅长点查与频繁更新，不能替代事务库。</td></tr>
        <tr><td>「OceanBase 是 MySQL 分支」</td><td>它自研 LSM + Paxos 架构，只是提供 MySQL / Oracle 兼容模式方便迁移。</td></tr>
        <tr><td>「某国产库 100% 兼容 Oracle」</td><td>高兼容不等于零改造，类型、函数、优化器行为与 hint 都要实测；以具体版本为准。</td></tr>
      </tbody>
    </table>

    <!-- ===== 9 ===== -->
    <h2 class="section-title">🚀 亲手跑一遍：同一个查询，不同引擎怎么走</h2>
    <div class="section-content">
      <p>下面用一张规则表模拟八个引擎对三类查询的执行路径。<strong>重点不是谁最快，
      而是同一种查询意图在不同存储形态上被翻译成了什么动作。</strong>点「运行」看结果。</p>
    </div>

    <CodeRunner :initial-code="sameQueryDifferentEngines" />

    <div class="highlight-box">
      <strong>💡 怎么读：</strong>点查和范围查询看「路径长短与回表」；聚合看「行存逐行还是列存并行」；
      写多的系统则要反过来看 LSM 的 compaction 代价。把路径和前面章节的优化招数对上号，
      你就知道这个引擎该先动哪里。
    </div>

    <!-- ===== 10 ===== -->
    <h2 class="section-title">🧭 亲手跑一遍：把需求翻译成选型</h2>
    <div class="section-content">
      <p>再做一个思维练习：给每个业务场景在 8 个维度上设定重视程度，给每个引擎打分，加权求和后排序。
      <strong>分数本身是人为设定的，重要的是这套「先量化需求、再对照能力」的方法。</strong></p>
    </div>

    <CodeRunner :initial-code="chooseDatabase" />

    <div class="highlight-box">
      <strong>💡 注意：</strong>这只是把选型思路跑一遍。真实决策还要看团队、成本、生态与合规，
      并且必须用自己的数据做 POC —— 千万别拿演示里的分数当结论。
    </div>

    <!-- ===== 11 ===== -->
    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <strong>✅ 六条铁律：</strong>
      <ol>
        <li><strong>原理相通，实现不同</strong>：B+ 树、MVCC、执行计划在每个引擎里都有各自的版本，先分清存储形态再谈优化。</li>
        <li><strong>存储形态决定读写账本</strong>：聚簇 B+ 树、堆表、文档 B 树、LSM、列存，读放大与写放大此消彼长。</li>
        <li><strong>MVCC 的清理方式不同</strong>：InnoDB 盯 undo、PG 盯膨胀、OceanBase 盯 compaction，抓手不能照搬。</li>
        <li><strong>优化抓手要对号入座</strong>：MySQL 看 EXPLAIN / 覆盖索引，PG 看 autovacuum / BUFFERS，Oracle 看 CBO / AWR，MongoDB 看 winningPlan，Impala 看统计与分区。</li>
        <li><strong>Impala 是分析引擎，不是 OLTP 库</strong>：别用它替订单库，也别拿 MySQL 硬扛大数据分析。</li>
        <li><strong>选型没有银弹</strong>：先量化需求，再对照能力，最后用真实负载 POC —— 兼容性、性能和稳定性都要实测。</li>
      </ol>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const sameQueryDifferentEngines = `// 中文字符按显示宽度补齐，保证表格对齐
function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const ENGINES = {
  'MySQL/InnoDB': {
    point: '聚簇索引 3~4 层 → 叶子即整行',
    range: '二级索引叶子拿主键 → 逐行回表',
    agg: '全表 / 覆盖索引扫描，逐行聚合',
    lever: 'EXPLAIN、覆盖索引、ICP、直方图',
  },
  'PostgreSQL': {
    point: '索引 → TID → 堆页取元组',
    range: '索引 → 批量堆访问（bitmap 可加速）',
    agg: '并行 Seq / Index Scan + 聚合',
    lever: 'EXPLAIN (ANALYZE, BUFFERS)、autovacuum、ANALYZE',
  },
  'MongoDB': {
    point: '_id 索引 → 文档',
    range: '复合 / 多键索引 → 取文档',
    agg: '集合扫描 + 聚合管道',
    lever: 'explain winningPlan、ESR、分片键',
  },
  'Oracle': {
    point: 'B* 树 → ROWID → 堆块（也支持 IOT）',
    range: '索引 → 堆块，可走索引组织表',
    agg: 'CBO + 并行执行 / 物化视图',
    lever: 'DBMS_STATS、AWR、DBMS_XPLAN',
  },
  '人大金仓 KingbaseES': {
    point: '同 PG：索引 → TID → 堆页',
    range: '同 PG：索引 → 堆页',
    agg: '同 PG：并行扫描 + 聚合',
    lever: 'PG 系 EXPLAIN / ANALYZE / VACUUM',
  },
  '达梦 DM': {
    point: 'B+ 树 → 行定位',
    range: 'B+ 树 → 行定位，可分区裁剪',
    agg: '行存扫描 / MPP 集群并行',
    lever: '执行计划、统计信息、索引与分区',
  },
  'OceanBase': {
    point: 'MemTable / SSTable 内索引 → 行',
    range: 'LSM 内索引 + 多版本合并',
    agg: 'LSM + 并行执行，HTAP',
    lever: '分区、防热点、合并调优、计划缓存',
  },
  'Impala': {
    point: '无 OLTP 点查索引',
    range: '分区裁剪 + 列存扫描',
    agg: 'MPP 并行扫描列存文件',
    lever: 'COMPUTE STATS、分区、join 策略',
  },
}

const QUERIES = [
  { name: '主键点查 WHERE id = ?', key: 'point' },
  { name: '二级索引等值 + 范围', key: 'range' },
  { name: 'GROUP BY 聚合统计', key: 'agg' },
]

log('同一个查询意图，不同引擎的执行路径')
log('================================================')
for (const q of QUERIES) {
  log('')
  log('【' + q.name + '】')
  for (const name of Object.keys(ENGINES)) {
    const e = ENGINES[name]
    log('  ' + pad(name, 24) + e[q.key])
    log('    ' + ' '.repeat(24) + '抓手：' + e.lever)
  }
  await delay(150)
}

log('')
logSuccess('读多写少 + 点查：看路径长短与回表次数（InnoDB / PG / Oracle 各有做法）。')
logSuccess('写多：LSM 把随机写变顺序写，代价是 compaction 与读放大。')
logSuccess('分析：列存 + MPP 只扫用到的列，远胜行存逐行读。')
log('')
log('👉 结论：没有「通用最快」，只有「在某种访问模式下最划算」。')
`

const chooseDatabase = `const DIMS = ['OLTP', '写入', '一致性', '扩展', '分析', '文档', 'Oracle兼容', '信创']

// 场景对 8 个维度的重视程度（0~3）
const SCENARIOS = [
  {
    name: '电商订单（高并发事务）',
    weight: { OLTP: 3, '写入': 3, '一致性': 3, '扩展': 2, '分析': 1, '文档': 0, 'Oracle兼容': 0, '信创': 1 },
  },
  {
    name: '政务系统（信创 + 迁移）',
    weight: { OLTP: 2, '写入': 1, '一致性': 3, '扩展': 1, '分析': 1, '文档': 0, 'Oracle兼容': 3, '信创': 3 },
  },
  {
    name: '内容平台（半结构化）',
    weight: { OLTP: 2, '写入': 2, '一致性': 1, '扩展': 3, '分析': 1, '文档': 3, 'Oracle兼容': 0, '信创': 0 },
  },
  {
    name: '实时报表（海量分析）',
    weight: { OLTP: 0, '写入': 1, '一致性': 0, '扩展': 2, '分析': 3, '文档': 0, 'Oracle兼容': 0, '信创': 0 },
  },
]

// 引擎在各维度上的能力（0~5）
const ENGINES = [
  { name: 'MySQL/InnoDB', score: { OLTP: 5, '写入': 4, '一致性': 4, '扩展': 3, '分析': 2, '文档': 1, 'Oracle兼容': 1, '信创': 1 }, why: 'Web OLTP 事实标准，生态最成熟' },
  { name: 'PostgreSQL', score: { OLTP: 4, '写入': 4, '一致性': 5, '扩展': 4, '分析': 4, '文档': 3, 'Oracle兼容': 2, '信创': 2 }, why: '复杂 SQL / JSONB / 扩展能力最强' },
  { name: 'MongoDB', score: { OLTP: 3, '写入': 5, '一致性': 3, '扩展': 5, '分析': 2, '文档': 5, 'Oracle兼容': 0, '信创': 0 }, why: '灵活 schema，原生分片' },
  { name: 'Oracle', score: { OLTP: 5, '写入': 4, '一致性': 5, '扩展': 4, '分析': 5, '文档': 2, 'Oracle兼容': 5, '信创': 0 }, why: '企业级功能最全，CBO 成熟' },
  { name: '人大金仓 KingbaseES', score: { OLTP: 4, '写入': 3, '一致性': 4, '扩展': 3, '分析': 3, '文档': 2, 'Oracle兼容': 4, '信创': 5 }, why: 'PG 内核 + Oracle 兼容，信创主力' },
  { name: '达梦 DM', score: { OLTP: 4, '写入': 3, '一致性': 4, '扩展': 3, '分析': 3, '文档': 1, 'Oracle兼容': 4, '信创': 5 }, why: '自研内核，Oracle 迁移路径成熟' },
  { name: 'OceanBase', score: { OLTP: 5, '写入': 5, '一致性': 5, '扩展': 5, '分析': 3, '文档': 1, 'Oracle兼容': 4, '信创': 4 }, why: 'LSM + Paxos，金融级强一致与扩展' },
  { name: 'Impala', score: { OLTP: 0, '写入': 2, '一致性': 1, '扩展': 4, '分析': 5, '文档': 0, 'Oracle兼容': 0, '信创': 0 }, why: 'MPP 列存分析，不承担 OLTP' },
]

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

for (const sc of SCENARIOS) {
  const ranked = ENGINES.map(function (e) {
    let total = 0
    for (const d of DIMS) total += (sc.weight[d] || 0) * e.score[d]
    return { name: e.name, total: total, why: e.why }
  })
  ranked.sort(function (a, b) { return b.total - a.total })

  log('')
  log('【' + sc.name + '】')
  for (let i = 0; i < 3; i++) {
    const r = ranked[i]
    log('  ' + (i + 1) + '. ' + pad(r.name, 22) + '得分 ' + pad(r.total, 4) + ' —— ' + r.why)
  }
  await delay(200)
}

log('')
log('⚠️ 分数是人为设定的思维练习，不是 benchmark。')
log('   真实选型必须用自己的数据与查询做 POC。')
logSuccess('没有银弹，只有取舍：先看数据模型与读写形态，再看一致性与生态合规。')
`
</script>
