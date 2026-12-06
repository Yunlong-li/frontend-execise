<template>
  <div>
    <h1 class="page-title">数据库优化</h1>
    <p class="page-subtitle">索引 · 执行计划 · 事务锁 · 分库分表 —— 让一条 SQL 从 3 秒到 3 毫秒</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；下图是速览，下面文字版展开每个分支的细节，学完回头扫一眼即可回忆整章体系。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 560"
        role="img"
        aria-label="数据库优化知识地图：中心为数据库优化，按查询基础、结构与事务、架构扩展、引擎与落地四个模块连接 12 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <!-- 卡片底 -->
        <rect x="0" y="0" width="960" height="560" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <!-- 模块底色带 -->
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

        <!-- 中心 → 模块连线 -->
        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <!-- 模块 → 章节连线 -->
        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.7"
          stroke-opacity="0.4"
        />

        <!-- 章节节点 -->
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
            font-size="14.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <!-- 模块节点 -->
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

        <!-- 中心节点 -->
        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#336791" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >数据库优化</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#cfe0ee"
          font-size="12.5"
        >12 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 一句话讲清 ===== -->
    <h2 class="section-title">🧭 一句话讲清：优化的本质是「少读几页」</h2>
    <div class="section-content">
      <p>数据库优化的绝大部分招数，最后都收敛到同一件事：
      <strong>让这条 SQL 少读几个磁盘页</strong>。加索引是为了少读，改写 SQL 是为了少读，
      分库分表还是为了少读 —— 因为磁盘随机 IO 比内存慢了大约五个数量级，
      它才是真正的瓶颈。</p>
      <p>所以这门课的主线只有一条：<strong>看一条 SQL 到底读了多少页，
      以及为什么读了这么多</strong>。想清楚这一点，后面每个章节都只是它的特例。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 尺子：</strong>一个 16KB 的页大约能装 120 行数据、500 个索引 key。
      记住这两个数字，你就能在脑子里估算出「这条 SQL 大概要读几页」——
      这是优化的第一步。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>层次</th><th>手段</th><th>典型收益</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td>SQL 层面</td><td>改写语句、加/改索引</td><td>秒 → 毫秒（1000x）</td><td>几乎为零，优先做</td></tr>
        <tr><td>结构层面</td><td>表结构、范式/反范式、分区</td><td>毫秒 → 亚毫秒</td><td>要改代码，有迁移成本</td></tr>
        <tr><td>架构层面</td><td>缓存、读写分离、分库分表</td><td>扛住量级增长</td><td>一致性变复杂，谨慎</td></tr>
        <tr><td>硬件层面</td><td>SSD、加内存、升配</td><td>线性提升</td><td>最贵，最后才考虑</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 顺序别搞反：</strong>绝大多数「数据库太慢」其实是「SQL 没写好」。
      先用最便宜的手段（加对索引、改对写法）榨干单机，再谈缓存和分片 ——
      顺序反了，你会花钱买一堆复杂度，却还在同一个地方卡着。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🚀 亲手跑一遍：一次点查到底读几页</h2>
    <div class="section-content">
      <p>下面按真实数据库的页大小和扇出，估算 100 万行表上三种查询各要读多少个
      磁盘页。<strong>页读次数就是代价</strong>，跑完你会明白为什么索引能把查询从「不可能」
      变成「随手就能做」。</p>
    </div>

    <CodeRunner :initial-code="pageCost" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>全表扫描和索引点查之间差了三个数量级 —— 这就是为什么
      「没建索引」不是慢一点，而是慢到不可用。下一章我们把这棵树拆开看。
    </div>

    <!-- ===== 导航 ===== -->
    <h2 class="section-title">📚 全书导航</h2>
    <table class="data-table">
      <thead>
        <tr><th>#</th><th>章节</th><th>一句话</th></tr>
      </thead>
      <tbody>
        <tr><td>①</td><td>索引原理与 B+ 树</td><td>B+ 树为什么矮胖，回表是什么</td></tr>
        <tr><td>②</td><td>索引设计与失效场景</td><td>联合索引顺序怎么定，为什么你的索引没走上</td></tr>
        <tr><td>③</td><td>读懂执行计划</td><td>EXPLAIN 每个字段在说什么，优化器怎么会选错</td></tr>
        <tr><td>④</td><td>慢查询定位与改写</td><td>从慢日志找到慢 SQL，再把它改对</td></tr>
        <tr><td>⑤</td><td>表结构设计</td><td>字段类型、范式反范式、冷热分离</td></tr>
        <tr><td>⑥</td><td>事务与锁</td><td>隔离级别、MVCC、死锁与长事务</td></tr>
        <tr><td>⑦</td><td>连接池与 N+1</td><td>连接是稀缺资源，往返次数是隐形杀手</td></tr>
        <tr><td>⑧</td><td>缓存与读写分离</td><td>缓存一致性、主从延迟、读到旧数据</td></tr>
        <tr><td>⑨</td><td>分库分表与扩容</td><td>什么时候分、按什么分、怎么扩容</td></tr>
        <tr><td>⑩</td><td>主流数据库原理与选型</td><td>聚簇/堆表/LSM/列存，八大引擎的差异与选型</td></tr>
        <tr><td>⑪</td><td>实战：调到毫秒级</td><td>把前面所有招数用在一个真实案例上</td></tr>
        <tr><td>⑫</td><td>预聚合与结果表</td><td>表太多时用定时跑批/预聚合，以及怎么保证批次一致</td></tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `数据库优化
├─ ① 索引原理与 B+ 树
│  ├─ 为什么是 B+ 树 ── 矮胖(读页少) + 叶子有序(范围查快)
│  ├─ 聚簇索引 ── 主键即数据，叶子节点就是整行
│  ├─ 二级索引 ── 叶子存主键，查非索引列要「回表」
│  ├─ 覆盖索引 ── 索引里就有全部要的列，不回表
│  └─ 页分裂与碎片 ── 自增主键 vs UUID 的写入代价
├─ ② 索引设计与失效场景
│  ├─ 联合索引 ── 最左前缀原则，顺序由「等值 → 范围 → 排序」决定
│  ├─ 索引失效 ── 函数/隐式转换/前导通配/OR/NOT IN
│  ├─ 索引下推 ICP ── 把 WHERE 条件下推到索引层过滤
│  ├─ 区分度 ── 选择性低的列(性别/状态)不适合单独建索引
│  └─ 维护成本 ── 每个索引都在拖慢写入，冗余索引要清理
├─ ③ 读懂执行计划
│  ├─ type 等级 ── const > eq_ref > ref > range > index > ALL
│  ├─ key / key_len ── 实际用了哪个索引、用了联合索引的几列
│  ├─ rows / filtered ── 估算扫多少行、过滤后剩多少
│  ├─ Extra ── Using index(好) / filesort(警惕) / temporary(警惕)
│  └─ 优化器选错 ── 统计信息不准 → ANALYZE TABLE / FORCE INDEX
├─ ④ 慢查询定位与改写
│  ├─ 慢日志 ── long_query_time、按「总耗时」排序而非单次
│  ├─ 深分页 ── LIMIT 1000000,20 → 延迟关联 / keyset 分页
│  ├─ 子查询 → JOIN、IN 大列表 → 临时表
│  └─ 大事务 / 批量插入 / COUNT(*) 的代价
├─ ⑤ 表结构设计
│  ├─ 字段类型 ── 能用小的不用大的，VARCHAR 长度要合理
│  ├─ NULL 的代价 ── 索引与统计的额外负担
│  ├─ 范式 vs 反范式 ── 什么时候该冗余
│  └─ 大字段拆分 / 冷热分离 / JSON 的取舍
├─ ⑥ 事务与锁
│  ├─ 隔离级别 ── 脏读 / 不可重复读 / 幻读各由谁防住
│  ├─ MVCC ── undo 版本链 + read view，判断版本可见性
│  ├─ 锁 ── 行锁/表锁/间隙锁/意向锁，加锁范围怎么定
│  └─ 死锁与长事务 ── 加锁顺序、undo 膨胀、主从延迟
├─ ⑦ 连接池与 N+1
│  ├─ 建连开销 ── TCP + 认证 + 会话初始化
│  ├─ 池参数 ── max/min/idle/超时，池不是越大越好
│  └─ N+1 ── 1 次查列表 + N 次查详情 → JOIN / 批量 IN
├─ ⑧ 缓存与读写分离
│  ├─ Cache Aside ── 先更库还是先删缓存
│  ├─ 穿透/击穿/雪崩 ── 与数据库配合的三种崩法
│  ├─ 主从复制 ── binlog 回放与复制延迟
│  └─ 读写分离 ── 写后立即读的坑、强制走主库
├─ ⑨ 分库分表与扩容
│  ├─ 何时分 ── 数据量 / 写入 QPS / 连接数
│  ├─ 怎么分 ── 垂直(按业务/按列) vs 水平(按行)
│  ├─ 分片键 ── 覆盖大多数查询，避免跨片
│  └─ 扩容迁移 ── 成倍扩容 + 双写，全局 ID(雪花)
├─ ⑩ 主流数据库：原理、差异与选型
│  ├─ 两大阵营 ── OLTP 行存 / OLAP 列存，HTAP 在中间
│  ├─ 存储形态 ── 聚簇 B+ 树 / 堆表+二级索引 / 文档 B 树 / LSM / 列存 MPP
│  ├─ 事务实现 ── InnoDB undo 版本链 / PG xmin-xmax / Oracle undo+SCN
│  ├─ 八个引擎 ── MySQL、PostgreSQL、Oracle、MongoDB、金仓、达梦、OceanBase、Impala
│  ├─ 优化抓手 ── EXPLAIN / autovacuum / compaction / 分区 / 列存统计
│  └─ 选型 ── 先看读写形态与一致性，再看生态与合规，最后看团队
├─ ⑪ 实战：把慢 SQL 调到毫秒级
│  ├─ 现象 → 慢日志 → EXPLAIN → 定位瓶颈
│  ├─ 建联合索引 + 改写深分页
│  └─ 验证与回归 ── 优化前后必须能对拍
└─ ⑫ 预聚合与结果表
   ├─ 何时用 ── 表天然太多 / 多表 join / 跨片聚合
   ├─ 方案 ── 定时跑批 / 物化视图 / CDC 流式 / OLAP / 读模型
   ├─ 增量 vs 全量 ── 增量省成本，全量可自愈，混合最常见
   ├─ 一致性 ── 同一快照 + 原子可见 + 版本号 + 幂等重跑
   └─ 兜底 ── 迟到数据重算 / 对账 / 读时兜底
`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 各章节
const mapGroups = [
  { name: '查询基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '结构与事务', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '架构扩展', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '引擎与落地', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '索引原理与 B+ 树', group: 0 },
  { num: '②', label: '索引设计与失效场景', group: 0 },
  { num: '③', label: '读懂执行计划', group: 0 },
  { num: '④', label: '慢查询定位与改写', group: 0 },
  { num: '⑤', label: '表结构设计', group: 1 },
  { num: '⑥', label: '事务与锁', group: 1 },
  { num: '⑦', label: '连接池与 N+1', group: 2 },
  { num: '⑧', label: '缓存与读写分离', group: 2 },
  { num: '⑨', label: '分库分表与扩容', group: 2 },
  { num: '⑩', label: '主流数据库原理与选型', group: 3 },
  { num: '⑪', label: '实战：调到毫秒级', group: 3 },
  { num: '⑫', label: '预聚合与结果表', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 8 },
  { from: 9, to: 11 },
]

const leafY = (i: number) => 38 + i * 44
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

const pageCost = `// 中文字符在终端里占两个字符宽，按显示宽度补齐才能对齐
function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const ROWS = 1000000          // 100 万行
const ROWS_PER_PAGE = 120     // 16KB 数据页，行宽约 130 字节
const KEYS_PER_NODE = 500     // 16KB 索引页，key+指针约 32 字节

const dataPages = Math.ceil(ROWS / ROWS_PER_PAGE)

// B+ 树有多高：从叶子层往上，每层除以扇出，直到收敛成 1 个根
let nodes = ROWS
let height = 0
while (nodes > 1) {
  nodes = Math.ceil(nodes / KEYS_PER_NODE)
  height++
}

log('表规模: ' + ROWS.toLocaleString() + ' 行')
log('数据页数: ' + dataPages.toLocaleString() + ' 页')
log('B+ 树高度: ' + height + ' 层 (扇出 ' + KEYS_PER_NODE + ')')
log('')
log(pad('查询方式', 24) + pad('需要读的页', 14) + '相对开销')
log('------------------------------------------------')

function row(name, pages) {
  log(pad(name, 24) + pad(pages, 14) + (pages / height).toFixed(0) + 'x')
}

// 1. 全表扫描：把每一个数据页都读一遍
row('全表扫描', dataPages)

// 2. 主键点查：聚簇索引的叶子就是数据本身，只要自上而下走 height 层
row('主键点查 WHERE id=?', height)

// 3. 二级索引点查：走索引 height 层拿到主键，再回表读 1 次数据页
row('二级索引点查', height + 1)

// 4. 二级索引查 50 行：索引层 + 50 次回表(每次 1 页)
row('二级索引查 50 行', height + 1 + 50)

log('')
log('👉 全表扫描读了 ' + dataPages.toLocaleString() + ' 页，索引点查只读 ' + height + ' 页。')
log('   假定一次页读 0.1ms，前者要 ' + (dataPages * 0.1 / 1000).toFixed(1) + ' 秒，后者 0.3 毫秒 —— ')
log('   这就是「没建索引」和「建了索引」之间的差距。')
log('')
log('👉 注意最后一行：一旦要回表，页读次数就随结果行数线性上涨。')
log('   所以「查 1 行」和「查 1 万行」是两种完全不同的查询 —— ')
log('   后者即使走了索引也可能很慢，这时就要考虑覆盖索引了。')
`
</script>
