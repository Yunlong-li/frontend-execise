<template>
  <div>
    <h1 class="page-title">⑤ 服务治理</h1>
    <p class="page-subtitle">雪崩、熔断、限流、降级、链路追踪、分布式事务 —— 让分布式系统「坏得可控」</p>

    <h2 class="section-title">🌊 雪崩是怎么发生的</h2>
    <div class="section-content">
      <p>一个下游服务变慢，调用它的线程开始堆积；线程池被占满后，这个服务连别的请求也处理不了；
      它的上游又跟着堆积 —— 一级一级向上传导，最后整条链路甚至整站不可用。这就是<strong>雪崩</strong>。</p>
      <p>推动雪崩的往往不是最初那个慢请求，而是三个放大器：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">无超时</div>
        <p>调用方无限等待，线程和连接被长期占用，资源只出不进。</p>
      </div>
      <div class="card">
        <div class="card-title">无脑重试</div>
        <p>下游已经过载，上游还加倍重试，流量被放大数倍，直接把下游压死。</p>
      </div>
      <div class="card">
        <div class="card-title">无隔离</div>
        <p>所有依赖共用一个线程池，一个慢依赖拖垮全部请求。</p>
      </div>
      <div class="card">
        <div class="card-title">无兜底</div>
        <p>依赖失败就整个请求失败，没有降级数据或缓存兜底。</p>
      </div>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 重试的正确姿势：</strong>只重试<strong>可重试的失败</strong>（超时、连接失败、5xx），
      不重试参数错误；设置最大次数和退避（指数退避 + 抖动）；并且要有<strong>重试预算</strong>，
      否则「重试」会变成「对故障服务的 DDoS」。
    </div>

    <h2 class="section-title">⚡ 熔断器：与其等死，不如快速失败</h2>
    <div class="section-content">
      <p>熔断器像家里的保险丝：下游故障率超过阈值时自动「跳闸」，后面的请求<strong>不再发往下游</strong>，
      直接快速失败或走降级逻辑，保护调用方资源；过一段时间再放一个探针请求试试，好了就恢复。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box fulfilled">关闭 Closed<br />正常放行</div>
      <span class="state-arrow">→</span>
      <div class="state-box rejected">打开 Open<br />快速失败</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">半开 Half-Open<br />放行一个探针</div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>状态</th><th>行为</th><th>迁移条件</th></tr>
      </thead>
      <tbody>
        <tr><td>关闭</td><td>正常调用下游，统计失败率</td><td>窗口内失败率超阈值 → 打开</td></tr>
        <tr><td>打开</td><td>不调用下游，直接快速失败/降级</td><td>冷却时间结束 → 半开</td></tr>
        <tr><td>半开</td><td>只放一个探针请求</td><td>成功 → 关闭；失败 → 重新打开</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🚦 限流：把流量挡在系统之外</h2>
    <div class="section-content">
      <p>熔断是「下游坏了，别再打」；限流是「系统只能处理这么多，多的直接拒绝或排队」。
      常见四种算法，面试高频：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>算法</th><th>思路</th><th>优点</th><th>缺点</th></tr>
      </thead>
      <tbody>
        <tr><td>固定窗口</td><td>每个时间窗计数，超过阈值拒绝</td><td>实现最简单</td><td>窗口边界可能放过双倍流量</td></tr>
        <tr><td>滑动窗口</td><td>按最近一段时间精确计数</td><td>边界平滑，较准确</td><td>要存时间戳/分桶，成本略高</td></tr>
        <tr><td>令牌桶</td><td>按速率发令牌，有令牌才放行</td><td>允许短时突发，弹性好</td><td>参数需要调，突发上限要控制</td></tr>
        <tr><td>漏桶</td><td>请求先入桶，以固定速率流出</td><td>输出绝对平滑</td><td>不允许突发，可能增加延迟</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🛟 降级与隔离：坏的时候也要有兜底</h2>
    <div class="section-content">
      <p><strong>降级</strong>是给失败准备一个可接受的替代结果：推荐服务挂了就返回热门榜单，
      库存查询超时就显示「稍后确认」，非核心功能直接关闭。原则是
      <strong>保核心、舍边缘</strong>，而且降级逻辑要提前演练。</p>
      <p><strong>隔离</strong>是别让一个依赖拖垮全部：线程池隔离给每个下游独立资源，舱壁模式限制单个依赖的并发，
      信号量隔离控制同时进行的调用数。隔离的代价是资源利用率下降，换的是故障半径缩小。</p>
    </div>

    <h2 class="section-title">🔍 链路追踪：一次请求跨了哪些服务</h2>
    <div class="section-content">
      <p>分布式系统里，日志分散在多个进程，靠 grep 很难串起来。链路追踪给每个请求分配一个
      <strong>traceId</strong>，每个服务内的处理是一段 <strong>span</strong>，记录开始时间、耗时、父子关系。
      把这些 span 拼起来，就能看到完整调用树和每一跳的耗时。</p>
      <p>落地要点：traceId 在网关入口生成并透传到所有下游（HTTP header / MQ header / 线程上下文）；
      对高流量系统做<strong>采样</strong>（按比例或尾部采样），避免存储爆炸；常用标准是 OpenTelemetry。</p>
    </div>

    <h2 class="section-title">🔐 分布式事务：跨服务还要「一起成功」</h2>
    <div class="section-content">
      <p>订单服务扣库存、支付服务扣款，如果还要像单机事务那样「要么都成功、要么都失败」，
      成本会非常高。分布式场景下，CAP 决定了我们通常要在<strong>强一致</strong>和<strong>可用性</strong>之间做选择。
      常见方案：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>思路</th><th>一致性</th><th>适用 / 代价</th></tr>
      </thead>
      <tbody>
        <tr><td>2PC</td><td>协调者先让各方 Prepare，再统一 Commit</td><td>接近强一致</td><td>数据库层常见；同步阻塞、协调者单点</td></tr>
        <tr><td>TCC</td><td>Try 预留、Confirm 确认、Cancel 取消</td><td>最终一致</td><td>支付/库存；业务侵入大，必须幂等</td></tr>
        <tr><td>Saga</td><td>一串本地事务，失败时执行补偿</td><td>最终一致</td><td>长流程；补偿逻辑复杂，无隔离性</td></tr>
        <tr><td>本地消息表</td><td>业务和消息写入同一本地事务，再投递</td><td>最终一致</td><td>可靠异步通知；消费端要幂等去重</td></tr>
        <tr><td>事务消息</td><td>MQ 半消息 + 回查</td><td>最终一致</td><td>异步解耦；依赖 MQ 能力</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 面试要会说的一句：</strong>大多数业务场景不需要「强一致」，而是
      <strong>最终一致 + 幂等 + 对账补偿</strong>。真正要求强一致的（比如账户余额），
      要么收敛在单库本地事务里，要么用专门的强一致方案，而不是硬套分布式事务。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：熔断器的状态机</h2>
    <div class="section-content">
      <p>模拟一条依赖在 14 个请求周期里的健康变化：前 4 次正常，第 5~10 次故障，第 11 次恢复。
      熔断规则：最近 4 次调用失败率 ≥ 50% 就打开，冷却 3 次后进入半开，半开放行一个探针。</p>
    </div>

    <CodeRunner :initial-code="circuitBreaker" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>第 6 次失败率到 50% 触发熔断，之后 6 次请求被快速失败，
      没有继续打已经故障的下游；冷却结束后半开探针第一次仍失败（下游还没恢复），
      于是重新打开；直到第 14 次探针成功才关闭。这就是「快速失败 + 有限探测」的价值。
    </div>

    <h2 class="section-title">🚀 再跑一个：固定窗口、滑动窗口、令牌桶的差别</h2>
    <div class="section-content">
      <p>假设限流阈值是每秒 5 个请求，流量集中在两个相邻的 0.5 秒里：<code>0,5,5,0,0...</code>。
      前 5 个刚好卡在第一个窗口的末尾，后 5 个卡在第二个窗口的开头。
      看看三种算法分别会放行多少。</p>
    </div>

    <CodeRunner :initial-code="rateLimiters" />

    <div class="highlight-box warning">
      <strong>⚠️ 固定窗口的经典漏洞：</strong>它在两个窗口的交界处放过了 10 个请求 ——
      任意滑动的一秒内，实际流量是阈值的两倍。滑动窗口能修掉这个问题；
      令牌桶则允许一定突发，但会按速率持续补充，整体更平滑。
    </div>

    <h2 class="section-title">💬 面试视角：怎么防止服务雪崩？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先讲雪崩的传导机制（慢依赖 → 线程堆积 → 上游连锁），
      再按「超时 → 重试预算 → 熔断 → 限流 → 降级隔离」给一套组合拳，最后用链路追踪定位。</p>
      <p><strong>场景示例：</strong>「我们首先给所有跨服务调用设超时，绝不无限等待；
      重试只针对可重试错误，限制次数并加退避，避免重试风暴。
      对关键下游用熔断器，失败率超阈值就快速失败，过一段时间半开探测。
      入口和核心接口做限流，保护系统不被打穿。非核心依赖挂了就走降级兜底，
      用线程池隔离避免一个依赖拖垮全部。最后用 traceId 串起链路，定位是哪一跳先变慢。」</p>
      <p><strong>避雷：</strong>不要把熔断和限流混为一谈 —— 熔断是因为下游坏了而停止调用，
      限流是因为流量超过系统容量而拒绝；也不要说「加重试就能解决」，重试本身可能就是雪崩的推手。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>治理的目标不是「永不出错」，而是「出错时影响可控」：
      超时、重试预算、熔断、限流、降级隔离、链路追踪、最终一致事务。
      服务层稳定之后，压力会继续往<strong>数据层</strong>传导 —— 下一章看数据库怎么演进。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const circuitBreaker = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 前 4 次下游健康，第 5~10 次故障，第 11 次起恢复
function dependencyHealthy(tick) {
  return tick < 5 || tick >= 11
}

let state = 'closed'
let cooldown = 0
const recent = []       // 最近 4 次调用的结果
let fastFailed = 0

log(pad('请求', 6) + pad('进入状态', 14) + pad('动作', 14) + pad('下游结果', 14) + '离开状态')
log('--------------------------------------------------------------------------')

for (let tick = 1; tick <= 14; tick++) {
  const before = state
  let action = ''
  let outcome = ''

  if (state === 'open') {
    action = '快速失败'
    outcome = '未调用下游'
    fastFailed++
    cooldown--
    if (cooldown <= 0) {
      state = 'half-open'
    }
  } else if (state === 'half-open') {
    action = '探针请求'
    const ok = dependencyHealthy(tick)
    outcome = ok ? '成功' : '失败'
    if (ok) {
      state = 'closed'
      recent.length = 0
    } else {
      state = 'open'
      cooldown = 3
    }
  } else {
    action = '正常请求'
    const ok = dependencyHealthy(tick)
    outcome = ok ? '成功' : '失败'
    recent.push(ok)
    if (recent.length > 4) recent.shift()

    let fails = 0
    for (const r of recent) if (!r) fails++
    if (recent.length >= 3 && fails / recent.length >= 0.5) {
      state = 'open'
      cooldown = 3
    }
  }

  log(pad('#' + tick, 6) + pad(before, 14) + pad(action, 14) + pad(outcome, 14) + state)
}

log('')
log('👉 第 6 次：最近 4 次失败 2 次，失败率 50%，触发熔断。')
log('👉 打开期间共 ' + fastFailed + ' 次请求被快速失败，没有继续压垮下游。')
log('👉 冷却后第一次探针仍失败，说明下游没恢复，于是重新打开；')
log('   第二次探针成功才真正关闭 —— 半开状态的探针必须是「有限、可回退」的。')
`

const rateLimiters = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const LIMIT = 5           // 每秒最多 5 个
const arrivals = [0, 5, 5, 0, 0, 0, 0, 0, 0, 0]  // 每 0.5 秒的到达量

// 1) 固定窗口：每两个 0.5 秒槽位算一个 1 秒窗口
const fixed = []
let fixedAllowed = 0
for (let w = 0; w < 5; w++) {
  let used = 0
  let allowed = 0
  for (let k = 0; k < 2; k++) {
    const a = arrivals[w * 2 + k]
    const pass = Math.min(a, LIMIT - used)
    used += pass
    allowed += pass
  }
  fixed.push(allowed)
  fixedAllowed += allowed
}

// 2) 滑动窗口：只统计最近 2 个槽位（1 秒）内已放行的请求
const sliding = []
const acceptedSlots = []
let slidingAllowed = 0
for (let i = 0; i < arrivals.length; i++) {
  let inWindow = 0
  for (const t of acceptedSlots) if (t >= i - 1) inWindow++
  const pass = Math.min(arrivals[i], LIMIT - inWindow)
  for (let n = 0; n < pass; n++) acceptedSlots.push(i)
  sliding.push(pass)
  slidingAllowed += pass
}

// 3) 令牌桶：容量 5，每 0.5 秒补 2.5 个令牌
const token = []
let tokens = LIMIT
let tokenAllowed = 0
for (let i = 0; i < arrivals.length; i++) {
  tokens = Math.min(LIMIT, tokens + 2.5)
  const pass = Math.min(arrivals[i], Math.floor(tokens))
  tokens -= pass
  token.push(pass)
  tokenAllowed += pass
}

log(pad('槽位(0.5s)', 14) + pad('到达', 8) + pad('固定窗口', 12) + pad('滑动窗口', 12) + '令牌桶')
log('----------------------------------------------------------------')
for (let i = 0; i < arrivals.length; i++) {
  log(pad('#' + (i + 1), 14) + pad(arrivals[i], 8) + pad(fixed[Math.floor(i / 2)], 12) +
      pad(sliding[i], 12) + token[i])
}

log('')
log('注：固定窗口列显示的是该 1 秒窗口的总放行量，其余两列是每个 0.5 秒槽位。')
log('窗口 1（槽 1-2）放行 5，窗口 2（槽 3-4）又放行 5 ——')
log('在跨越两个窗口的那一秒里，实际放过了 10 个，正好是阈值的两倍。')
log('滑动窗口只认最近 1 秒，槽 3 时前 1 秒已经满额，因此只放行 ' + sliding[2] + ' 个。')
log('令牌桶按速率补充，允许小突发，但总量被持续约束。')
`
</script>
