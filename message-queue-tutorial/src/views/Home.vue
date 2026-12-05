<template>
  <div>
    <h1 class="page-title">消息队列 Message Queue</h1>
    <p class="page-subtitle">生产者往里放、消费者从里拿 —— 让系统"解耦、异步、削峰、广播"的中间件</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 320"
        role="img"
        aria-label="消息队列知识地图：中心为消息队列，按通用模型、两大引擎、保障与实战三个模块连接 5 个章节"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#ea580c" />
        <text
          x="122"
          :y="centerY - 10"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="20"
          font-weight="700"
        >消息队列 MQ</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffedd5"
          font-size="12.5"
        >5 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 是什么 ===== -->
    <h2 class="section-title">📦 消息队列是什么？</h2>
    <div class="highlight-box">
      <strong>一句话：</strong>消息队列（Message Queue，简称 MQ）就是一个<strong>"存消息的中间件"</strong>。<br/>
      生产者（Producer）把消息丢进去，消费者（Consumer）从里面把消息取出来处理，
      两边<strong>互相不认识、也不需要同时在线</strong>。
    </div>
    <div class="section-content">
      <p>你可以先把它想象成一个<strong>快递驿站</strong>：寄件的人把包裹放到驿站就走，不用等收件人在家；
      收件人什么时候方便什么时候去取。驿站就是那个"缓冲"，它让寄和收在时间上解耦。</p>
      <p>在系统里，这个"包裹"就是一条消息（通常是一段 JSON），"驿站"就是 Broker 服务端。
      它带来的是架构上的一次<strong>思维转变</strong>：从"我调用你、你必须马上响应"变成
      "我告诉你发生了什么，谁关心谁自己去处理"。</p>
    </div>

    <!-- ===== 为什么用 ===== -->
    <h2 class="section-title">🤔 为什么用 MQ？四大价值</h2>
    <div class="section-content">
      <p>面试常问"为什么要用 MQ"，标准答案就是这四个词：<strong>解耦、异步、削峰、广播</strong>。
      但光背没用，得知道它们各自对应什么业务场景。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">1️⃣ 解耦 —— 别让我改 N 处代码</div>
        <p>用户下单成功后，要发短信、加积分、发优惠券。如果直接调三个接口，那以后再加一个
        "送生日礼"就得回头改下单代码，还要重新发版。</p>
        <p>改成发一条 <code>ORDER_CREATED</code> 消息，谁关心谁去订阅。下单服务从此
        <strong>不用认识任何人</strong>。</p>
      </div>
      <div class="card">
        <div class="card-title">2️⃣ 异步 —— 别让用户等</div>
        <p>下单接口里同步调发短信（300ms）、加积分（200ms）、发券（100ms），
        用户要盯着转圈 <strong>600ms</strong>。</p>
        <p>把消息一推就返回，接口只要 <strong>50ms</strong>；短信和积分在后台慢慢跑，
        用户无感。</p>
      </div>
      <div class="card">
        <div class="card-title">3️⃣ 削峰填谷 —— 别把后端打死</div>
        <p>秒杀瞬间 <strong>10 万 QPS</strong> 涌进来，后端数据库根本扛不住。加机器？
        为了 1 秒的峰值买 100 台，剩下 23 小时全闲着。</p>
        <p>让 MQ 当缓冲池，后端按自己舒服的 <strong>1000 QPS</strong> 匀速消费，
        请求排队等一会儿，但系统不崩。</p>
      </div>
      <div class="card">
        <div class="card-title">4️⃣ 广播 —— 一条消息多个下游</div>
        <p>"用户注册成功"这件事，推荐系统要建画像、营销系统要发新人券、风控要建档、
        数据仓库要落库。</p>
        <p>发一条消息，<strong>每个下游各拿一份</strong>，互不影响、互不阻塞，
        新下游接入也不用改上游。</p>
      </div>
    </div>

    <div class="section-content" style="margin-top: 16px;">
      <p>下面这段代码把「同步调用」和「MQ 异步」的响应时间差直观跑一遍。点运行看看：</p>
    </div>

    <CodeRunner :initial-code="whyDemo" />

    <!-- ===== 代价 ===== -->
    <h2 class="section-title">⚖️ 代价与适用边界：什么时候<strong>不该</strong>用</h2>
    <div class="section-content">
      <p>MQ 不是银弹。引入它意味着你多了一个<strong>必须 7×24 稳定运行的关键组件</strong>，
      以及一堆新的问题要处理。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>付出的代价</th><th>具体表现</th><th>怎么缓解</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>系统复杂度上升</strong></td><td>多了一个中间件、多了一套部署/监控/告警</td><td>用云厂商托管版，或复用公司已有集群</td></tr>
        <tr><td><strong>一致性变弱</strong></td><td>本地事务提交了、消息可能没发出去；从"强一致"退化成"最终一致"</td><td>本地消息表 / Outbox / 事务消息（见第④页）</td></tr>
        <tr><td><strong>运维成本</strong></td><td>要盯着积压、磁盘、ISR、rebalance、慢消费</td><td>建监控大盘 + 告警阈值</td></tr>
        <tr><td><strong>关键路径风险</strong></td><td>MQ 挂了，整条业务链断掉</td><td>集群高可用、降级开关、本地兜底</td></tr>
        <tr><td><strong>排查变难</strong></td><td>问题从"一个请求"变成"一条消息的旅程"，链路变长</td><td>全链路 TraceId 透传</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 这些场景别用 MQ：</strong>
      <br/>· <strong>需要同步拿到结果</strong>：查用户余额、校验库存够不够 —— 这是 RPC 的活。
      <br/>· <strong>强一致要求的写操作</strong>：转账扣款，不能用"发消息最终一致"糊弄。
      <br/>· <strong>流量本来就很小</strong>：日活几百的系统，一个定时任务 + 一张表就够了。
      <br/>· <strong>只是想把方法调用拆开</strong>：没有异步/削峰的真实需求，硬上 MQ 是自找麻烦。
    </div>

    <!-- ===== Kafka vs RabbitMQ ===== -->
    <h2 class="section-title">🆚 Kafka vs RabbitMQ：一句话区分</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">Kafka —— 高吞吐的分布式日志</div>
        <p>本质是一条<strong>只能追加写的分布式提交日志（Commit Log）</strong>。
        消息不因消费而删除，靠 offset 记录读到哪。</p>
        <p>追求<strong>吞吐量</strong>：顺序写磁盘 + 零拷贝 + 批量压缩，单机轻松百万级 QPS。
        适合日志、埋点、流处理。</p>
      </div>
      <div class="card">
        <div class="card-title">RabbitMQ —— 灵活路由的消息代理</div>
        <p>基于 AMQP 0-9-1 协议的<strong>传统消息代理（Broker）</strong>，
        核心能力是 Exchange + Binding 构成的<strong>路由</strong>。</p>
        <p>追求<strong>功能与灵活</strong>：死信队列、延迟队列、优先级、细粒度 ACK。
        适合业务解耦、异步任务。</p>
      </div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>Kafka</th><th>RabbitMQ</th></tr>
      </thead>
      <tbody>
        <tr><td>核心抽象</td><td>Topic → Partition（日志）</td><td>Exchange → Binding → Queue</td></tr>
        <tr><td>消息消费后</td><td><strong>不删除</strong>，靠 offset 回溯</td><td><strong>删除</strong>（ack 后出队）</td></tr>
        <tr><td>顺序保证</td><td>分区内有序</td><td>队列内有序</td></tr>
        <tr><td>吞吐量</td><td>极高（10 万~百万级/s）</td><td>中等（万级/s）</td></tr>
        <tr><td>典型场景</td><td>日志采集、埋点、流计算、CDC</td><td>订单流程、延迟任务、服务解耦</td></tr>
      </tbody>
    </table>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🧭 本册学习路径</h2>
    <table class="data-table">
      <thead>
        <tr><th>页面</th><th>解决什么问题</th><th>关键产出</th></tr>
      </thead>
      <tbody>
        <tr><td>① MQ 通用模型</td><td>MQ 到底长什么样？有哪些通用概念？</td><td>手写一个迷你 MQ + 削峰演示</td></tr>
        <tr><td>② Kafka</td><td>百万吞吐怎么做到的？分区/副本/消费组是什么？</td><td>模拟分区路由 + Rebalance + 重复消费</td></tr>
        <tr><td>③ RabbitMQ</td><td>四种交换机怎么路由？延迟队列怎么做？</td><td>模拟 direct/fanout/topic 路由 + 死信队列</td></tr>
        <tr><td>④ 可靠性保障</td><td>怎么不丢、怎么去重、怎么保序？</td><td>至少一次投递 + 三种幂等方案对比</td></tr>
        <tr><td>⑤ 选型与实战</td><td>我该选哪个？三个真实场景怎么做？</td><td>选型决策树 + 积压扩容模拟</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>MQ 是"存消息的中间件"，价值四个词 ——
      <strong>解耦、异步、削峰、广播</strong>；<br/>
      代价四个词 —— <strong>复杂、弱一致、运维、关键路径</strong>；<br/>
      选型一句线 —— <strong>要吞吐找 Kafka，要路由找 RabbitMQ</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `消息队列知识体系
├─ ① MQ 通用模型
│  ├─ 角色：Producer / Broker / Consumer / Topic / Queue / Message
│  ├─ 点对点（Queue） vs 发布订阅（Topic）
│  ├─ 推 Push vs 拉 Pull ── 实时性 vs 消费者自控节奏
│  ├─ 存储模型：队列模型（消费即删） vs 日志模型（offset 读，Kafka）
│  ├─ 消费组 Consumer Group ── 组内分摊 · 组间各拿一份
│  ├─ 三大难题：丢消息 · 重复消费 · 顺序
│  └─ 应用场景：日志采集 · 埋点 · 异步任务 · 事件驱动 · CDC
├─ ② Kafka ── 高吞吐的分布式提交日志
│  ├─ Partition ── 并行与顺序的基本单位（同分区内严格有序）
│  ├─ 分区策略：无 key 轮询/黏性 · 有 key 取 hash(key) % N
│  ├─ 副本：leader / follower · ISR · acks=0/1/all · min.insync.replicas
│  ├─ HW / LEO · Leader 选举
│  ├─ 消费者组与 Rebalance：Range / RoundRobin / Sticky / CooperativeSticky
│  ├─ offset 提交：自动 vs 手动 · auto.offset.reset=earliest/latest
│  ├─ 为什么快：顺序写盘 · 页缓存 · 零拷贝 sendfile · 批量+压缩
│  ├─ 存储：segment + .index + .timeindex · delete / compact
│  └─ 应用场景：ELK 日志 · 埋点管道 · CDC · Kafka Streams · 事件溯源
├─ ③ RabbitMQ ── 灵活路由的消息代理（AMQP 0-9-1）
│  ├─ 组件：Exchange / Binding / Queue / VHost / Channel / Connection
│  ├─ 四种交换机：direct · fanout · topic（* 和 #）· headers
│  ├─ 持久化三件套：Exchange durable + Queue durable + delivery_mode=2
│  ├─ ACK / nack / reject · requeue · prefetch(QoS) 限流
│  ├─ 死信队列 DLX ── reject · TTL 过期 · 队列超长
│  ├─ TTL + DLX = 延迟队列 · 延迟插件 · 队头阻塞的坑
│  ├─ 惰性队列 · 优先级队列 · max-length · 内存/磁盘流控水位
│  └─ 应用场景：订单超时取消 · 任务分发 · RPC · 工作队列
├─ ④ 可靠性保障
│  ├─ 丢消息三环节：生产端 · Broker 端 · 消费端
│  ├─ 至少一次 At-Least-Once ── 重复不可避免，只能幂等兜底
│  ├─ 幂等手段：唯一索引 · 去重表 · Redis SETNX · 状态机 · 乐观锁
│  ├─ 顺序消费：同 key 同分区 + 单线程 ── 局部有序通常就够
│  ├─ 分布式事务：本地消息表 · Outbox · RocketMQ 事务消息 · 最大努力通知 · TCC
│  └─ 消息积压：定位（消费者挂了/下游慢/流量突增）→ 应急扩容 → 根治限流
└─ ⑤ 选型与实战
   ├─ 横向对比：Kafka / RabbitMQ / RocketMQ / Pulsar
   ├─ 决策树：日志走 Kafka · 路由走 RabbitMQ · 事务走 RocketMQ
   ├─ 实战：订单 30 分钟超时取消 · 用户行为埋点管道 · 微服务解耦
   └─ 运维：消费 lag 监控 · 告警阈值 · 消费不动的排查清单`

// 知识地图 SVG 思维导图：中心 → 3 个模块 → 各章节
const mapGroups = [
  { name: '通用模型', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '两大引擎', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '保障与实战', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: 'MQ 通用模型', group: 0 },
  { num: '②', label: 'Kafka', group: 1 },
  { num: '③', label: 'RabbitMQ', group: 1 },
  { num: '④', label: '可靠性保障', group: 2 },
  { num: '⑤', label: '选型与实战', group: 2 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 2 },
  { from: 3, to: 4 },
]

const leafY = (i: number) => 44 + i * 56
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

const whyDemo = `// 模拟三个下游服务各自的处理耗时
async function sendSms() { await delay(300); return '短信已发送' }
async function addPoints() { await delay(200); return '积分已到账' }
async function sendCoupon() { await delay(100); return '优惠券已发放' }

log('场景：用户下单成功，要触发 3 个下游动作')
log('')

// ---------- 方案 A：同步串行调用 ----------
const t0 = Date.now()
await sendSms()
await addPoints()
await sendCoupon()
const syncCost = Date.now() - t0
log('【同步调用】下单接口实测耗时 = ' + syncCost + 'ms（= 300 + 200 + 100，三段串行相加）')
log('  用户一直盯着转圈，三个下游挂一个，下单就失败')
log('')

// ---------- 方案 B：只发一条消息 ----------
const t1 = Date.now()
const msg = { type: 'ORDER_CREATED', orderId: 1001, userId: 'u_88' }
// 所谓"发消息"就是往 Broker 丢一个对象/一段 JSON
log('【MQ 方案】把消息投给 Broker：' + JSON.stringify(msg))
const mqCost = Date.now() - t1
log('下单接口实测耗时 = ' + mqCost + 'ms（几乎只花了序列化 + 网络的时间）')
log('')

log('下游订阅 ORDER_CREATED 的三个服务各自异步处理：')
const results = await Promise.all([sendSms(), addPoints(), sendCoupon()])
for (const r of results) log('  ✅ ' + r)
log('')

const MODELED_SYNC = 300 + 200 + 100
const MODELED_MQ = 5
logSuccess('响应时间：约 ' + MODELED_SYNC + 'ms → 约 ' + MODELED_MQ + 'ms，大概快了 ' +
           Math.round(MODELED_SYNC / MODELED_MQ) + ' 倍')
log('注意：下游仍然是异步完成的，用户先拿到"下单成功"，其余动作后台慢慢做。')`
</script>
