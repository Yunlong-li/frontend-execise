<template>
  <div>
    <h1 class="page-title">Redis 核心知识</h1>
    <p class="page-subtitle">内存数据库 · 数据结构是真正的武器 · 缓存三大问题 · 分布式锁 · 高可用</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 320"
        role="img"
        aria-label="Redis 知识地图：中心为 Redis 核心知识，按数据结构、持久化、缓存与锁、高可用四个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="320" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#dc382d" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="19"
          font-weight="700"
        >Redis 核心知识</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#fee2e2"
          font-size="12"
        >5 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== Redis 是什么 ===== -->
    <h2 class="section-title">🤔 Redis 是什么？</h2>
    <div class="highlight-box">
      <strong>Redis = Remote Dictionary Server（远程字典服务）</strong><br/>
      它是一个把数据放在<strong>内存</strong>里的 Key-Value 数据库。全称里的「字典」就是 Key-Value，
      「远程」说明它是独立的服务进程，你的 Java / Node / Go 应用都要通过网络去访问它。<br/>
      三个关键词：<strong>内存存储</strong>（所以快）、<strong>数据结构丰富</strong>（所以好用）、
      <strong>支持持久化</strong>（所以重启不一定是空的）。
    </div>

    <div class="section-content">
      <p>很多人的第一印象是「Redis 就是给 MySQL 挡一层的缓存」。这只说对了一半——
      Redis 确实常被当缓存用，但它真正的价值在于<strong>它自带一整套数据结构</strong>：
      排行榜、计数器、签到、限流、消息队列、附近的人……这些在 MySQL 里要写一堆 SQL 甚至根本做不好的事，
      在 Redis 里就是一条命令。</p>
    </div>

    <!-- ===== 为什么快 ===== -->
    <h2 class="section-title">⚡ 为什么 Redis 这么快？</h2>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">🧠 纯内存操作</div>
        <p>内存读写是纳秒级，磁盘（哪怕是 SSD）是微秒到毫秒级，差着好几个数量级。
        Redis 的绝大部分命令不碰磁盘，所以单次操作通常在 <code>10 万 QPS</code> 以上。</p>
      </div>
      <div class="card">
        <div class="card-title">🔒 单线程处理命令</div>
        <p>命令是一条一条串行执行的，<strong>天然没有锁竞争、没有线程切换开销</strong>，
        也不用担心并发写坏数据。注意：Redis 6.0 之后网络 IO 用了多线程，
        但<strong>执行命令仍然是单线程</strong>。</p>
      </div>
      <div class="card">
        <div class="card-title">🔀 IO 多路复用（epoll）</div>
        <p>一个线程用 <code>epoll</code> 同时监听几万个连接，谁有数据到了就处理谁，
        不需要为每个连接开一个线程去阻塞等待。</p>
      </div>
      <div class="card">
        <div class="card-title">📦 高效的底层编码</div>
        <p>数据量小的时候用 <code>listpack</code>（紧凑连续内存，CPU 缓存友好），
        变大了才转成 <code>hashtable</code> / <code>skiplist</code>。这个「按需升级」的策略省了大量内存。</p>
      </div>
    </div>

    <!-- ===== 应用场景全景 ===== -->
    <h2 class="section-title">🎯 应用场景全景</h2>
    <div class="section-content">
      <p>下面这张表建议背下来。面试被问「Redis 能干什么」，能一条条报出来就很稳了。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>业务需求</th><th>用哪个结构</th><th>关键命令</th><th>为什么合适</th></tr>
      </thead>
      <tbody>
        <tr><td>热点数据缓存</td><td>String / Hash</td><td><code>SET</code> / <code>GET</code></td><td>把 DB 查询结果放内存里，读请求直接命中</td></tr>
        <tr><td>分布式会话（Session）</td><td>String / Hash</td><td><code>SETEX</code></td><td>多台服务器共享同一份登录态，天然支持过期</td></tr>
        <tr><td>排行榜</td><td>ZSet</td><td><code>ZREVRANGE</code></td><td>带分数自动排序，取 TOP N 是 O(log N)</td></tr>
        <tr><td>计数器（阅读量/点赞数）</td><td>String</td><td><code>INCR</code></td><td>原子自增，并发下不会算错</td></tr>
        <tr><td>分布式锁</td><td>String</td><td><code>SET NX EX</code></td><td>一条命令「占坑 + 超时」，多实例互斥</td></tr>
        <tr><td>限流（防刷）</td><td>String / ZSet</td><td><code>INCR</code> / <code>ZREMRANGEBYSCORE</code></td><td>固定窗口用计数器，滑动窗口用 ZSet</td></tr>
        <tr><td>消息队列</td><td>Stream</td><td><code>XADD</code> / <code>XREADGROUP</code></td><td>有消费者组 + ACK，比 List 更像正经 MQ</td></tr>
        <tr><td>附近的人 / 附近门店</td><td>GEO</td><td><code>GEOSEARCH</code></td><td>底层是 ZSet，按经纬度算距离排序</td></tr>
        <tr><td>签到打卡</td><td>Bitmap</td><td><code>SETBIT</code> / <code>BITCOUNT</code></td><td>一个人一年只占 46 字节</td></tr>
        <tr><td>UV 基数统计</td><td>HyperLogLog</td><td><code>PFADD</code> / <code>PFCOUNT</code></td><td>固定 12KB 估上亿 UV，误差 0.81%</td></tr>
        <tr><td>延时队列（订单超时关闭）</td><td>ZSet</td><td><code>ZRANGEBYSCORE</code></td><td>score 存执行时间戳，轮询取到期的</td></tr>
      </tbody>
    </table>

    <!-- ===== 一句话扫盲 ===== -->
    <h2 class="section-title">💡 一句话扫盲</h2>
    <div class="highlight-box warning">
      <strong>Redis 不是「只有字符串的缓存」。</strong><br/>
      只会 <code>SET</code> / <code>GET</code>，你就只用了 Redis 10% 的能力。
      真正让 Redis 无可替代的，是它那套<strong>数据结构 + 原子命令</strong>的组合——
      很多在数据库里要加锁、要写复杂 SQL 的事情，在 Redis 里一条命令就解决了。
    </div>

    <div class="section-content">
      <p>所以本教程的顺序是：<strong>先学数据结构</strong>（这是地基），
      再学<strong>持久化</strong>（数据怎么才不丢），然后才是<strong>缓存三大问题</strong>和
      <strong>分布式锁</strong>（怎么在真实业务里用对它），最后用<strong>高可用架构</strong>把它撑起来。</p>
    </div>

    <!-- ===== 速查表 ===== -->
    <h2 class="section-title">🧭 遇到 X 问题该用哪个数据结构</h2>

    <table class="data-table">
      <thead>
        <tr><th>你遇到的问题（关键词）</th><th>第一反应</th><th>一句话理由</th></tr>
      </thead>
      <tbody>
        <tr><td>「按名次排序」「TOP 10」</td><td><strong>ZSet</strong></td><td>带 score 的有序集合，天生为排名而生</td></tr>
        <tr><td>「不要重复」「去重」「共同关注」</td><td><strong>Set</strong></td><td>集合天然去重，<code>SINTER</code> 求交集</td></tr>
        <tr><td>「先进先出」「队列」「最新 N 条」</td><td><strong>List</strong></td><td><code>LPUSH</code> + <code>RPOP</code> 就是队列</td></tr>
        <tr><td>「一个对象的多个字段」</td><td><strong>Hash</strong></td><td>可以只改一个字段，比整个 JSON 重写省</td></tr>
        <tr><td>「就存一个值」「计数」</td><td><strong>String</strong></td><td>最简单也最快，<code>INCR</code> 原子自增</td></tr>
        <tr><td>「是/否」「今天有没有签到」</td><td><strong>Bitmap</strong></td><td>一个 bit 存一天，极其省内存</td></tr>
        <tr><td>「大概有多少个不重复的」</td><td><strong>HyperLogLog</strong></td><td>不要精确值、只要量级时最划算</td></tr>
        <tr><td>「离我多远」「附近」</td><td><strong>GEO</strong></td><td>内置经纬度距离计算</td></tr>
        <tr><td>「消息不能丢」「要能重发」</td><td><strong>Stream</strong></td><td>消费者组 + ACK，比 List 可靠</td></tr>
      </tbody>
    </table>

    <!-- ===== 可运行示例 ===== -->
    <h2 class="section-title">🧪 跑一下：场景 → 数据结构 决策助手</h2>
    <div class="section-content">
      <p>下面这段代码把上面两张表变成了一个可以用的小工具。改一改 <code>questions</code> 数组，
      加上你自己业务里的场景试试。</p>
    </div>

    <CodeRunner :initial-code="pickDemo" />

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>Redis 是「内存里的数据结构服务器」——
      快在<strong>内存 + 单线程 + epoll</strong>，强在<strong>数据结构</strong>；
      排序找 <strong>ZSet</strong>，去重找 <strong>Set</strong>，队列找 <strong>List</strong>，
      对象找 <strong>Hash</strong>，计数找 <strong>String</strong>，签到找 <strong>Bitmap</strong>，
      估数找 <strong>HLL</strong>，位置找 <strong>GEO</strong>，消息找 <strong>Stream</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Redis 核心知识
├─ ① 数据结构与场景 —— 这才是 Redis 的真本事
│  ├─ String ── 缓存 / 计数器 / SET NX EX（锁的雏形）/ 限流
│  ├─ Hash ── 对象缓存（可单字段更新）/ 购物车
│  ├─ List ── 简易队列 / 时间线 / 最新 N 条
│  ├─ Set ── 去重（点赞用户）/ 共同好友 / 抽奖
│  ├─ ZSet ── 排行榜 / 延时队列（score=时间戳）/ 滑动窗口限流
│  ├─ Bitmap ── 签到打卡 / 日活统计 / 布隆过滤器基础
│  ├─ HyperLogLog ── UV 基数统计（12KB，误差 0.81%）
│  ├─ GEO ── 附近的人 / 附近门店
│  ├─ Stream ── 带消费者组的正经消息队列
│  ├─ 底层编码 ── SDS / listpack / quicklist / intset / skiplist
│  └─ 应用场景：电商首页一次用上 5 种结构
├─ ② 持久化 RDB/AOF —— 内存数据库怎么不丢数据
│  ├─ RDB ── 全量快照 / save 与 bgsave / fork + 写时复制
│  ├─ AOF ── 写命令日志 / appendfsync 三档（always/everysec/no）
│  ├─ AOF 重写 ── 把膨胀的日志压成最小命令集
│  ├─ 混合持久化 ── RDB 头 + AOF 增量（4.0+ 默认）
│  ├─ 恢复顺序 ── 有 AOF 优先用 AOF
│  └─ 主从复制 ── psync / replid + offset / repl_backlog 增量
├─ ③ 缓存三大问题 —— 缓存用错了比不用更可怕
│  ├─ Cache Aside ── 读：先缓存后 DB；写：更新 DB 再删缓存
│  ├─ 穿透 ── 查不存在的数据 → 空值缓存 / 布隆过滤器 / 参数校验
│  ├─ 击穿 ── 热点 key 过期 → 互斥锁重建 / 逻辑过期
│  ├─ 雪崩 ── 大量 key 同时失效 → TTL 打散 / 多级缓存 / 熔断降级
│  └─ 一致性 ── 延时双删 / 订阅 binlog（Canal）/ 最终一致
├─ ④ 分布式锁 —— 多实例部署下的互斥
│  ├─ 最小正确实现 ── SET lockKey uniqueValue NX EX 30
│  ├─ 释放锁 ── Lua 脚本原子「比对 value + 删除」
│  ├─ 看门狗 ── 业务没跑完就自动续期（Redisson 默认 10s 续一次）
│  ├─ Redlock 争议 ── Kleppmann vs antirez
│  ├─ 生产选型 ── Redisson RLock（可重入 / 公平锁 / 读写锁）
│  └─ 锁 vs 幂等 ── 锁解决并发，幂等解决重复，不能互替
└─ ⑤ 高可用与实战 —— 单机 Redis 是玩具
   ├─ 哨兵 Sentinel ── 监控 / 主观下线 vs 客观下线 / 自动 failover
   ├─ Cluster 集群 ── 16384 个槽 / CRC16 / MOVED 重定向 / hash tag
   ├─ 过期删除 ── 惰性删除 + 定期抽样删除
   ├─ 内存淘汰 ── 8 种策略 / LRU vs LFU
   ├─ 事务与批量 ── MULTI/EXEC/WATCH / Lua / Pipeline
   └─ 实战架构 ── 客户端 → 本地缓存 → Redis 集群 → MySQL`

// 知识地图 SVG：中心 → 4 个模块 → 5 个章节
const mapGroups = [
  { name: '数据结构', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '持久化', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '缓存与锁', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '高可用', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '数据结构与场景', group: 0 },
  { num: '②', label: '持久化 RDB/AOF', group: 1 },
  { num: '③', label: '缓存三大问题', group: 2 },
  { num: '④', label: '分布式锁', group: 2 },
  { num: '⑤', label: '高可用与实战', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 4 },
]

const leafY = (i: number) => 38 + i * 56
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

const pickDemo = `// ============ 场景 → 数据结构 决策小助手 ============
const rules = [
  { kw: ['UV', '基数', '独立访客'], ds: 'HyperLogLog（PFADD / PFCOUNT）', why: '固定 12KB 估上亿 UV，标准误差 0.81%' },
  { kw: ['排行榜', '前 10', '销量榜', '名次'], ds: 'ZSet（ZADD / ZREVRANGE）', why: '带 score 的有序集合，天生按名次排序' },
  { kw: ['签到', '打卡', '连续登录'], ds: 'Bitmap（SETBIT / BITCOUNT）', why: '一天一个 bit，一个人一年只占 46 字节' },
  { kw: ['购物车', '用户资料', '商品字段'], ds: 'Hash（HSET / HGETALL）', why: '可以只改一个字段，不用整份重写' },
  { kw: ['附近', '门店', '距离'], ds: 'GEO（GEOADD / GEOSEARCH）', why: '底层还是 ZSet，按经纬度算距离排序' },
  { kw: ['超时', '延时', '定时关闭'], ds: 'ZSet（score = 到期时间戳）', why: '轮询 ZRANGEBYSCORE 取出到期的任务' },
  { kw: ['队列', '消息', '异步'], ds: 'Stream（XADD / XREADGROUP）', why: '带消费者组 + ACK，比 List 更像正经 MQ' },
  { kw: ['限流', '防刷', '秒杀'], ds: 'String INCR + EXPIRE（或 ZSet 滑动窗口）', why: '固定窗口用计数器，滑动窗口用 ZSet' },
  { kw: ['锁', '只能一个', '互斥', '定时任务'], ds: 'String（SET key value NX EX 30）', why: '一条命令原子占坑，配 Lua 脚本原子释放' },
  { kw: ['缓存', '详情页'], ds: 'String / Hash', why: '把 DB 查询结果放内存，读请求直接命中' }
]

const questions = [
  '统计商品详情页 UV',
  '实时销量排行榜前 10',
  '用户每天签到打卡',
  '存储用户的购物车',
  '查找我附近的门店',
  '订单超时自动关闭',
  '秒杀接口限流防刷',
  '多实例部署下只能一个实例跑定时任务'
]

log('=== 场景决策助手 ===')
log('')
for (let i = 0; i < questions.length; i++) {
  const q = questions[i]
  let hit = null
  for (const rule of rules) {
    for (const k of rule.kw) {
      if (q.indexOf(k) >= 0) { hit = rule; break }
    }
    if (hit) break
  }
  log((i + 1) + '. ' + q)
  if (hit) {
    logSuccess('   → ' + hit.ds)
    log('   理由：' + hit.why)
  } else {
    log('   → 没匹配上，先想清楚要用「排序 / 去重 / 队列 / 计数」里的哪一种')
  }
}
log('')
log('提示：把 questions 换成你自己业务里的场景，再跑一次。')`
</script>
