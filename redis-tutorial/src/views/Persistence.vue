<template>
  <div>
    <h1 class="page-title">持久化 RDB / AOF</h1>
    <p class="page-subtitle">Redis 是内存数据库，凭什么重启之后数据还在？</p>

    <!-- ===== 为什么需要持久化 ===== -->
    <h2 class="section-title">🤔 为什么需要持久化</h2>
    <div class="section-content">
      <p>数据放在内存里既是 Redis 快的原因，也是它<strong>最脆弱的地方</strong>：
      进程一挂、机器一重启、机房一断电，内存里的东西<strong>全部蒸发</strong>。</p>
      <p>两条路：<strong>定期把内存拍张照存到磁盘（RDB）</strong>，
      或者<strong>把每条写命令都记下来、重启时重放一遍（AOF）</strong>。Redis 两个都实现了，还能混着用。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label="持久化流程三步：内存中的数据写入 RDB 快照或 AOF 日志，重启后加载恢复"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="280" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="persistY(0)"
          x2="52"
          :y2="persistY(persistSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in persistSteps" :key="step.num">
          <rect
            x="88"
            :y="persistY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="persistY(i) - 31" width="6" height="62" rx="3" :fill="persistColor" />
          <circle cx="52" :cy="persistY(i)" r="18" :fill="persistColor" />
          <text
            x="52"
            :y="persistY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="persistY(i) - 9"
            dominant-baseline="central"
            fill="#991b1b"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="persistY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== RDB ===== -->
    <h2 class="section-title">📸 RDB：给内存拍一张全量快照</h2>
    <div class="section-content">
      <p>RDB（Redis DataBase）把某一时刻的<strong>全量数据</strong>压缩成二进制文件
      <code>dump.rdb</code>。它记录的是「结果」而不是「过程」——文件里没有命令，只有数据本身。</p>
    </div>

    <pre class="code-block">{{ rdbCommands }}</pre>

    <div class="highlight-box">
      <strong>🔑 bgsave 不是「暂停服务再存盘」。</strong>
      它会 <code>fork()</code> 出一个子进程去写磁盘，<strong>主进程继续处理请求</strong>。
      这就是 Redis 持久化能做到「几乎无感」的秘密。
    </div>

    <h2 class="section-title">👨‍👦 fork 与写时复制（Copy-On-Write）</h2>
    <div class="section-content">
      <p><code>fork()</code> 的瞬间 Linux 并不会真的复制内存，而是让父子进程
      <strong>共享同一片物理内存页</strong>，只有「谁要改了」才把那一页复制出来——
      这就是<strong>写时复制（COW）</strong>。</p>
      <p>但 bgsave 期间只要主进程有<strong>写操作</strong>，被写到的页就会被复制，
      所以<strong>最坏情况下内存占用会翻倍</strong>。大促期间内存本来就紧张，
      这时再触发一次 bgsave 很可能直接 OOM 被打死——这是真实发生过的线上事故。
      另外 <code>fork()</code> 本身要复制页表，会短暂阻塞主进程，内存越大阻塞越久。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>RDB 的优点</th><th>RDB 的缺点</th></tr>
      </thead>
      <tbody>
        <tr><td>文件小（二进制 + 压缩），备份和传输方便</td><td><strong>会丢数据</strong>：只能恢复到最近一次快照</td></tr>
        <tr><td>恢复快（直接读进内存，不用重放命令）</td><td>快照频率高 → fork 频繁 → 性能抖动</td></tr>
        <tr><td>适合冷备份、主从全量同步</td><td>fork 时内存可能翻倍，大内存实例有 OOM 风险</td></tr>
      </tbody>
    </table>

    <!-- ===== AOF ===== -->
    <h2 class="section-title">📝 AOF：把每条写命令记下来</h2>
    <div class="section-content">
      <p>AOF（Append Only File）记录的是「<strong>过程</strong>」：每条改变数据的写命令都追加到文件末尾，
      重启时<strong>从头重放一遍</strong>。那命令写完了什么时候真正刷到磁盘？这就是 <code>appendfsync</code>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>appendfsync</th><th>行为</th><th>最多丢多少</th><th>用在哪</th></tr>
      </thead>
      <tbody>
        <tr><td><code>always</code></td><td>每条写命令都 fsync 一次</td><td><strong>几乎不丢</strong>，但最慢</td><td>金融级、绝不能丢</td></tr>
        <tr><td><code>everysec</code>（默认）</td><td>每秒 fsync 一次，由后台线程做</td><td><strong>最多丢 1 秒</strong>，性能几乎无影响</td><td>99% 的业务</td></tr>
        <tr><td><code>no</code></td><td>只写进 OS 缓冲区，刷盘交给操作系统</td><td>最多丢 30 秒（Linux 默认）</td><td>纯缓存，丢了能重建</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ everysec 的「最多丢 1 秒」有个坑：</strong>fsync 是<strong>后台线程</strong>做的。
      如果磁盘 IO 卡住，AOF 写入会被阻塞，Redis 甚至会在 2 秒内拒绝写请求来保护自己。
      上生产前一定要测磁盘的 fsync 性能。
    </div>

    <h2 class="section-title">🗜️ AOF 重写（rewrite）：日志会膨胀</h2>
    <div class="section-content">
      <p>一个计数器被 <code>INCR</code> 了 100 万次，AOF 里就有 100 万条命令，
      但恢复后的结果其实只是「<code>page:view = 1000000</code>」这一个值。
      AOF 重写就是<strong>读当前内存里的数据，反向生成「能重建当前数据集的最小命令集」</strong>，
      替换掉臃肿的老日志。重写同样 <code>fork</code> 子进程，不阻塞主进程。</p>
    </div>

    <pre class="code-block">{{ aofRewrite }}</pre>

    <h2 class="section-title">🧬 混合持久化：小孩子才做选择</h2>
    <div class="section-content">
      <p>RDB 恢复快但丢得多，AOF 丢得少但恢复慢。Redis 4.0 给出答案：
      <strong>混合持久化</strong>。开启 <code>aof-use-rdb-preamble yes</code>（4.0+ 默认开启）后，
      AOF 重写时生成的是<strong>「开头一段 RDB 格式的全量数据 + 后面追加的 AOF 增量命令」</strong>。
      重启时先加载 RDB 部分（快），再重放后面少量增量（丢得少）。</p>
    </div>

    <pre class="code-block">{{ hybridFile }}</pre>

    <!-- ===== 对比与选择 ===== -->
    <h2 class="section-title">⚖️ RDB vs AOF：怎么选</h2>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>RDB</th><th>AOF</th></tr>
      </thead>
      <tbody>
        <tr><td>记录内容</td><td>某一时刻的全量数据（快照）</td><td>所有的写命令（日志）</td></tr>
        <tr><td>文件大小</td><td><strong>小</strong>（二进制压缩）</td><td>大（重写后变小）</td></tr>
        <tr><td>恢复速度</td><td><strong>快</strong>（直接读内存）</td><td>慢（逐条重放）</td></tr>
        <tr><td>数据安全性</td><td>差，可能丢几分钟的数据</td><td><strong>好</strong>，everysec 最多丢 1 秒</td></tr>
        <tr><td>对性能影响</td><td>fork 时可能内存翻倍、短暂卡顿</td><td>持续写盘，everysec 下影响很小</td></tr>
        <tr><td>适合</td><td>冷备份、灾难恢复、主从全量同步</td><td>对数据安全性要求高的业务</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一句话决策法：问自己「能容忍丢多少数据」。</strong>
      丢几分钟没关系（纯缓存）→ <strong>只开 RDB</strong>；
      丢 1 秒都心疼（订单、支付、库存）→ <strong>RDB + AOF 混合持久化</strong>（生产标配）；
      绝对不能丢 → 别只靠 Redis，该落库的落库。<br/>
      <strong>重启时先加载谁？</strong>开了 AOF 就<strong>优先用 AOF</strong>（通常更完整），
      只有 AOF 关闭或文件不存在才加载 RDB。反直觉的坑：AOF 损坏时 Redis 宁愿启动失败
      也不偷偷退回用 RDB——因为那等于「悄悄丢数据」，得用 <code>redis-check-aof --fix</code> 修。
    </div>

    <!-- ===== 主从复制 ===== -->
    <h2 class="section-title">📡 主从复制：持久化的另一个用途</h2>
    <div class="section-content">
      <p>持久化解决「单机重启」，<strong>主从复制</strong>解决「单机挂掉」。
      从节点（replica）复制主节点（master）的全部数据，能做<strong>读扩展</strong>，
      也能在主机挂掉时顶上。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>做了什么</th><th>关键概念</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>全量同步</strong></td>
          <td>从节点发 <code>psync</code>；主节点回 <code>+FULLRESYNC replid offset</code>，
          再 <code>bgsave</code> 生成 RDB 发给它；从节点清空自己、加载 RDB</td>
          <td><strong>replid</strong>：复制流唯一标识（换主会变）；<strong>offset</strong>：同步到哪了</td>
        </tr>
        <tr>
          <td><strong>增量同步</strong></td>
          <td>全量期间主节点把新写命令写进 <code>repl_backlog</code>（环形缓冲区），
          全量传完后补发；断线重连时若 offset 还在 backlog 里，就能<strong>只补差量</strong></td>
          <td>repl_backlog 是<strong>环形</strong>的，写满就覆盖旧数据</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 最容易答错的面试题：主从复制是<u>异步</u>的。</strong>
      主节点把命令发给从节点后<strong>不等确认就返回给客户端</strong>。
      所以刚写成功的那批数据若还没传给从节点主就宕机了，这批数据就没了——
      这就是「主从切换会丢数据」的根源。要缓解就开 <code>min-replicas-to-write 1</code>
      （至少 1 个从节点确认才返回成功），代价是性能下降。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰 sim：模拟一次 Redis 断电重启</h2>
    <div class="section-content">
      <p>下面跑一条 10 条的写命令流，在第 4 条后拍一次 RDB 快照，然后「断电」。
      分别用 <strong>RDB 恢复</strong> 和 <strong>AOF 全量重放</strong> 把数据找回来，
      看看两者差多少、AOF 重写又能把日志压多短。</p>
    </div>

    <CodeRunner :initial-code="persistenceSim" />

    <!-- ===== 场景 ===== -->
    <h2 class="section-title">🎯 怎么配合业务：缓存能丢，锁和队列不能丢</h2>

    <table class="data-table">
      <thead>
        <tr><th>Redis 里存的东西</th><th>丢了会怎样</th><th>持久化建议</th></tr>
      </thead>
      <tbody>
        <tr><td>页面缓存、商品详情</td><td>没事，回源 DB 重新加载</td><td>只开 RDB，甚至显式关掉持久化</td></tr>
        <tr><td>分布式锁</td><td>严重：两个实例同时干活</td><td>锁自带 TTL 会自动过期；靠 Lua + 唯一 value 兜底</td></tr>
        <tr><td>延时队列（订单超时）</td><td><strong>严重</strong>：订单永远不会被关闭</td><td>必须 AOF everysec + 主从；关键任务要有 DB 兜底扫描</td></tr>
        <tr><td>Session / 登录态</td><td>用户被强制登出，不致命</td><td>RDB + AOF，或干脆换 JWT</td></tr>
        <tr><td>计数器（库存、额度）</td><td><strong>严重</strong>：可能超卖或算错账</td><td>AOF everysec 起，重要数据落库对账</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>RDB 拍快照（快、小、丢得多），AOF 记流水（慢、大、丢得少）；
      <code>bgsave</code> 靠 <strong>fork + 写时复制</strong>，所以内存可能翻倍；
      <code>appendfsync</code> 默认 <strong>everysec，最多丢 1 秒</strong>；
      重写把日志<strong>从「过程」压成「结果」</strong>；4.0 起用<strong>混合持久化</strong>两头都要；
      重启<strong>有 AOF 就用 AOF</strong>；主从复制是<strong>异步</strong>的，切换会丢数据。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 持久化流程：纵向步骤轨道
const persistSteps = [
  { num: '1', title: '内存中的数据', desc: 'Redis 运行时，所有数据都在内存里' },
  { num: '2', title: 'RDB 快照 / AOF 日志', desc: '定期拍照存盘，或把每条写命令追加记录' },
  { num: '3', title: '重启后加载恢复', desc: '重启时读取 RDB 文件，或重放 AOF 日志' },
]
const persistColor = '#dc382d'
const persistY = (i: number) => 60 + i * 76

const rdbCommands = `SAVE          # 主进程直接存盘，会阻塞所有请求 —— 生产环境禁用！
BGSAVE        # fork 子进程后台存盘 —— 用这个
LASTSAVE      # 查看最后一次成功保存的时间戳

# ---- 自动触发：redis.conf 里的「多少秒内有几次写」就拍一次 ----
save 900 1        # 900 秒内至少 1 个 key 变化
save 300 10       # 300 秒内至少 10 个 key 变化
save 60 10000     # 60 秒内至少 10000 个 key 变化
# 三个条件是「或」的关系，任意一个满足就触发
dbfilename dump.rdb
dir /var/lib/redis            # 快照文件放哪

SHUTDOWN      # 正常关闭会执行一次 save；kill -9 不会 —— 这就是 RDB 丢数据的场景`

const aofRewrite = `appendonly yes                # 开启 AOF（默认 no，要手动打开）
appendfilename "appendonly.aof"
appendfsync everysec          # 每秒刷一次，最多丢 1 秒

# ---- 重写前：AOF 里是这样（10 万条命令）----
INCR page:view
INCR page:view
...（省略 99998 条）
SET user:1:name Alice

# ---- 重写后：只剩「能重建当前数据集的最小命令集」----
SET page:view 100000
SET user:1:name Alice
# （文件里其实是 RESP 协议格式，形如 *3 $3 SET $11 user:1:name $5 Alice）

# ---- 什么时候触发重写 ----
auto-aof-rewrite-percentage 100   # AOF 比上次重写后增长 100% 就触发
auto-aof-rewrite-min-size 64mb    # 且文件至少 64MB，避免小文件频繁重写
BGREWRITEAOF                      # 也可以手动触发`

const hybridFile = `aof-use-rdb-preamble yes      # 混合持久化开关（4.0+，默认就是 yes）

# 开启后 appendonly.aof 的内部结构变成了：
# ┌────────────────────────────┬──────────────────────────┐
# │  前半段：RDB 格式的全量数据   │  后半段：AOF 格式的增量命令  │
# └────────────────────────────┴──────────────────────────┘
#          ↑ 重写那一刻的内存快照        ↑ 重写之后新来的写命令

# 重启加载流程：
# 1. 读到文件头是 "REDIS" 魔数 → 按 RDB 格式解析（快！）
# 2. 剩余部分按 AOF 命令逐条重放（量少，很快）
# 结果：既有 RDB 的恢复速度，又有 AOF 的低丢数据量。`

const persistenceSim = `// ============================================================
// 旗舰 sim：模拟一次 Redis 断电重启
// 同一条命令流，分别用 RDB 和 AOF 找回数据，看看差多少
// ============================================================

const commandStream = [
  'SET user:1:name Alice',
  'SET page:view 1',
  'INCR page:view',
  'SET cart:1 3',
  'INCR page:view',
  'DEL cart:1',
  'SET session:abc token-1',
  'INCR page:view',
  'SET user:1:vip 1',
  'INCR page:view'
]

// 极简 Redis：既能"存数据"，也能"记 AOF 日志"
class MiniRedis {
  constructor() { this.data = new Map(); this.aof = [] }

  exec(line) {
    const p = line.split(' ')
    const cmd = p[0].toUpperCase()
    if (cmd === 'SET') this.data.set(p[1], p[2])
    else if (cmd === 'INCR') this.data.set(p[1], Number(this.data.get(p[1]) || 0) + 1)
    else if (cmd === 'DEL') this.data.delete(p[1])
    this.aof.push(line)                       // 每条写命令都追加进 AOF
    return this.data.get(p[1])
  }
  dump() {
    const obj = {}
    this.data.forEach((v, k) => { obj[k] = v })
    return obj
  }
  // BGSAVE：把当前内存全量拷一份（真实 Redis 是 fork 子进程写文件）
  bgsave() { return new Map(this.data) }
  // AOF 重写：把日志压成"重建当前数据集所需的最小命令集"
  rewriteAof() {
    this.aof = []
    this.data.forEach((v, k) => this.aof.push('SET ' + k + ' ' + v))
    return this.aof.length
  }
}

// ---------- 第 1 步：在线运行，中间拍一次 RDB 快照 ----------
const server = new MiniRedis()
const SNAPSHOT_AFTER = 4
let rdbSnapshot = null
log('=== 第 1 步：Redis 在线运行，执行写命令 ===')
for (let i = 0; i < commandStream.length; i++) {
  server.exec(commandStream[i])
  log('  [' + (i + 1) + '] ' + commandStream[i])
  if (i + 1 === SNAPSHOT_AFTER) {
    rdbSnapshot = server.bgsave()
    log('  📸 第 4 条命令后，bgsave 拍下一份 RDB 快照')
  }
}
log('')
log('10 条命令执行完毕，此刻内存里的真实数据：')
log(server.dump())
logError('⚡ 就在这一刻，Redis 进程被 kill -9（快照之后再也拍过第二次）')
log('')

// ---------- 第 2 步：用 RDB 恢复 ----------
log('=== 第 2 步：用 RDB 快照恢复 ===')
log(JSON.stringify(Object.fromEntries(rdbSnapshot), null, 0))
const missing = [], outdated = [], stale = []
server.data.forEach((v, k) => {
  if (!rdbSnapshot.has(k)) missing.push(k)
  else if (rdbSnapshot.get(k) !== v) outdated.push(k + '（快照里是 ' + rdbSnapshot.get(k) + '，实际是 ' + v + '）')
})
rdbSnapshot.forEach((v, k) => { if (!server.data.has(k)) stale.push(k + '（早就被 DEL 了）') })
log('')
log('和真实数据一比，问题有 ' + (missing.length + outdated.length + stale.length) + ' 处：')
missing.forEach(x => logError('  ❌ 整个 key 丢失：' + x))
outdated.forEach(x => logError('  ⚠️ 数据是旧的：' + x))
stale.forEach(x => logError('  ⚠️ 脏数据（已删除的又活过来了）：' + x))
log('原因：RDB 只记录了「第 4 条命令那一刻」的状态，后面的写入全没进快照。')
log('')

// ---------- 第 3 步：用 AOF 恢复 ----------
log('=== 第 3 步：用 AOF 日志全量重放恢复 ===')
log('AOF 里一共记了 ' + server.aof.length + ' 条命令，逐条重放：')
const fromAof = new MiniRedis()
for (const line of server.aof) fromAof.exec(line)
log(fromAof.dump())
if (fromAof.data.size === server.data.size &&
    [...server.data].every(([k, v]) => fromAof.data.get(k) === v)) {
  logSuccess('✅ 和真实数据完全一致 —— 一条都没丢')
}
log('')

// ---------- 第 4 步：AOF 重写 ----------
log('=== 第 4 步：AOF 重写，把日志压短 ===')
const beforeLen = server.aof.length
const afterLen = server.rewriteAof()
log('重写前：' + beforeLen + ' 条命令（page:view 被 INCR 了好几次，全都记着）')
log('重写后：' + afterLen + ' 条命令：')
server.aof.forEach(l => log('  ' + l))
log('')
logSuccess('数据还是同一份数据，但日志从 ' + beforeLen + ' 条压到了 ' + afterLen + ' 条。')
log('真实场景里几千万条命令重写后往往只剩几十万条，这就是重写的价值。')
log('')
log('=== 结论 ===')
log('  RDB ：备份快、体积小、恢复快，但会丢「最后一次快照之后」的全部写入')
log('  AOF ：一条不丢（everysec 最多丢 1 秒），代价是文件大、恢复慢')
log('  生产标配：RDB + AOF 混合持久化，两者兼得')`
</script>
