<template>
  <div>
    <h1 class="page-title">可靠性保障</h1>
    <p class="page-subtitle">丢消息、重复消费、顺序错乱 —— MQ 的三大坑和它们的填法</p>

    <!-- ===== 总纲 ===== -->
    <h2 class="section-title">🗂️ 总纲：三个问题、三个环节、十八般武器</h2>
    <div class="section-content">
      <p>前面两页讲了 Kafka 和 RabbitMQ 怎么用。但从"会用"到"敢上生产"之间，
      隔着的就是这一页。MQ 的可靠性问题本质上只有三个，把这张表刻进脑子里：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>问题</th><th>出问题的环节</th><th>根本原因</th><th>主要手段</th></tr>
      </thead>
      <tbody>
        <tr>
          <td rowspan="3"><strong>😱 消息丢了</strong></td>
          <td>生产端</td><td>发出去但 Broker 没收到，代码却以为成功了</td>
          <td>同步发送 + 确认机制（acks / publisher confirm）+ 本地消息表 + 失败重试</td>
        </tr>
        <tr>
          <td>Broker 端</td><td>消息还在内存里没落盘，机器宕机了</td>
          <td>刷盘策略 + 多副本（Kafka）/ 持久化三件套 + quorum 队列（RabbitMQ）</td>
        </tr>
        <tr>
          <td>消费端</td><td>消息拿到了、业务还没做完就 ack，然后进程挂了</td>
          <td><strong>手动 ack + 处理成功后再提交</strong></td>
        </tr>
        <tr>
          <td><strong>🔁 重复消费</strong></td>
          <td>投递环节</td><td>绝大多数 MQ 只保证「至少一次」，重试/rebalance 必然导致重投</td>
          <td><strong>幂等消费</strong>（唯一索引 / 去重表 / Redis SETNX / 状态机 / 乐观锁）</td>
        </tr>
        <tr>
          <td><strong>🔀 顺序错乱</strong></td>
          <td>消费环节</td><td>多分区 + 多消费者并发处理，谁先完成说不准</td>
          <td>同 key 同分区 + 单线程消费（<strong>只保证局部有序</strong>）</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🎯 先建立三个正确认知：</strong>
      <br/>· <strong>丢消息可以做到"几乎不丢"</strong>，代价是吞吐和复杂度 —— 这是可以买到的。
      <br/>· <strong>重复消费无法消除</strong>，只能靠幂等兜底 —— 这是必须接受的现实。
      <br/>· <strong>全局有序代价极高</strong>，99% 的业务其实只需要"局部有序" —— 别自己加戏。
    </div>

    <!-- ===== 丢消息 ===== -->
    <h2 class="section-title">😱 环节一：生产端丢消息</h2>
    <div class="section-content">
      <p>最常见的场景：业务代码 <code>producer.send(msg)</code> 一行写完就往下走了，
      但这行代码可能因为网络超时、Broker 繁忙而<strong>静默失败</strong>。
      更要命的是，业务数据库的事务已经提交了 —— <strong>订单创建成功，但下游谁都不知道</strong>。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Kafka 的做法</div>
        <p><code>acks=all</code> + <code>retries</code>（新版本是 <code>delivery.timeout.ms</code> 控制重试总时长）
        + <code>enable.idempotence=true</code>（幂等生产者，防止重试导致 Broker 侧重复）。</p>
        <p><strong>关键：一定要用带回调的异步发送，或同步发送，
        并在回调里判断是否成功。</strong>不要 fire-and-forget。</p>
      </div>
      <div class="card">
        <div class="card-title">RabbitMQ 的做法</div>
        <p><strong>publisher confirm</strong>：开启 <code>confirm.select</code> 后，
        Broker 会给每条消息回一个 ack/nack，生产者据此判断是否要重发。</p>
        <p>也可以用事务（<code>tx.select</code>），但<strong>性能下降非常严重</strong>，
        生产环境基本都用 confirm。</p>
      </div>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 光靠 confirm 还不够：</strong>如果生产者发出消息后<strong>进程直接崩了</strong>，
      哪来的回调？所以真正要保证"业务成功 = 消息一定发出去"，
      必须用<strong>本地消息表 / Outbox</strong> 把"写业务数据"和"记录待发消息"放进
      <strong>同一个本地事务</strong>。这是这一页最重要的知识点，下面会详细展开。
    </div>

    <!-- ===== Broker 端 ===== -->
    <h2 class="section-title">🏦 环节二：Broker 端丢消息</h2>
    <table class="data-table">
      <thead>
        <tr><th>MQ</th><th>丢的原因</th><th>对策</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Kafka</strong></td>
          <td>只写了 leader 就宕机，follower 还没同步；或者副本数不够，选出来的新 leader 缺数据</td>
          <td><code>replication.factor ≥ 3</code> + <code>min.insync.replicas ≥ 2</code> + 生产者 <code>acks=all</code>；禁止 <code>unclean.leader.election</code></td>
        </tr>
        <tr>
          <td><strong>RabbitMQ</strong></td>
          <td>队列没持久化、消息没设 delivery_mode=2；或者单节点机器挂了</td>
          <td>持久化三件套 + 用 <strong>quorum 队列</strong>（基于 Raft，3 副本起）替代老式镜像队列</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 关于"刷盘"：</strong>Kafka 依赖操作系统页缓存，靠多副本而不是每条刷盘来保证不丢
      —— 这是它高吞吐的关键取舍。RabbitMQ 的持久化消息也是先写内存再异步刷盘，
      所以<strong>单机场景下两者都无法保证"断电不丢"</strong>。
      结论：<strong>高可靠必须靠副本，而不是靠刷盘</strong>。
    </div>

    <!-- ===== 消费端 ===== -->
    <h2 class="section-title">📥 环节三：消费端丢消息</h2>
    <div class="section-content">
      <p>这个最好理解，也最容易犯：<strong>消息拿到手就 ack，然后才去处理业务。
      处理到一半进程挂了 —— 消息已经被删除，永远找不回来了。</strong></p>
    </div>

    <pre class="code-block">{{ consumeOrder }}</pre>

    <!-- ===== 重复消费 ===== -->
    <h2 class="section-title">🔁 为什么会重复消费？</h2>
    <div class="section-content">
      <p>因为要"不丢"，就必须"重试"；只要重试，就一定会重复。
      这不是谁的设计缺陷，而是分布式系统的底层约束 —— 你无法区分
      "<strong>消息丢了</strong>"和"<strong>消息处理了但确认丢了</strong>"。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 180"
        role="img"
        aria-label="重复消费的产生过程：消费者收到消息、业务处理成功、提交 ack 失败、消息被重投"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="mq-dedup-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="180" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <path
          v-for="(node, i) in dedupFlow.slice(0, -1)"
          :key="'dedup-arrow-' + node.title"
          :d="dedupArrow(i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#mq-dedup-arrow)"
        />
        <g v-for="node in dedupFlow" :key="'dedup-' + node.title">
          <rect
            :x="node.x"
            y="48"
            width="210"
            height="84"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 105"
            y="76"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="14.5"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 105"
            y="102"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>重复来源</th><th>具体过程</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>处理成功但提交失败</strong></td><td>业务已经写库，ack/offset 提交时网络超时 → 下次重拉 → 又处理一遍</td></tr>
        <tr><td><strong>Rebalance</strong></td><td>分区被转交给新消费者，新消费者从上一个已提交位置开始读，中间未提交的部分重复</td></tr>
        <tr><td><strong>消费者重启</strong></td><td>处理中进程被杀，没有 ack，消息回到队列被重投</td></tr>
        <tr><td><strong>生产者重试</strong></td><td>生产者没收到确认而重发，Broker 侧存了两条一样的消息</td></tr>
        <tr><td><strong>人为重放</strong></td><td>运维为了修数据，把 offset 往回挪 / 从 DLQ 重新投递</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 接受现实：</strong>MQ 的投递语义通常只有
      <strong>At-Most-Once（最多一次，可能丢）</strong>和
      <strong>At-Least-Once（至少一次，可能重）</strong>。
      "Exactly-Once（恰好一次）"在跨系统场景下<strong>不可能真正实现</strong>
      —— Kafka 的 EOS 只在 Kafka 内部的流处理链路成立，
      一旦你要写 MySQL，就必须自己保证幂等。
    </div>

    <!-- ===== 幂等 ===== -->
    <h2 class="section-title">🔐 幂等消费：五件武器</h2>
    <div class="section-content">
      <p><strong>幂等（Idempotent）</strong>的定义：同一个操作执行一次和执行 N 次，
      对系统状态的影响完全相同。下面五种方案，从最推荐到最复杂排列。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>怎么实现</th><th>优点</th><th>坑</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>① 数据库唯一索引</strong><br/><span class="badge badge-fulfilled">最推荐</span></td>
          <td>业务表加一个 <code>msg_id</code> 唯一索引，重复消息 INSERT 直接冲突报错</td>
          <td>最简单、最可靠、不怕并发、不怕重启</td>
          <td>要求消息有全局唯一 ID；冲突时要能优雅处理异常</td>
        </tr>
        <tr>
          <td><strong>② 去重表 / 消息表</strong></td>
          <td>单独建一张 <code>t_message_dedup(msg_id UNIQUE, status, created_at)</code>，处理前先插入</td>
          <td>不侵入业务表；可以顺便记录处理状态（用于重试）</td>
          <td>多一次写；表会越来越大，要定期清理</td>
        </tr>
        <tr>
          <td><strong>③ Redis SETNX</strong></td>
          <td><code>SET mq:dedup:{msgId} 1 NX EX 86400</code>，返回 0 说明处理过</td>
          <td>性能极高，扛得住海量并发</td>
          <td><strong>Redis 不可靠</strong>：宕机丢数据 / TTL 过期后有窗口期；不能当唯一防线</td>
        </tr>
        <tr>
          <td><strong>④ 状态机</strong></td>
          <td>只允许 <code>待支付 → 已支付</code>，重复消息到达时状态已经是"已支付"，条件更新失败</td>
          <td>零额外存储；天然贴合业务语义</td>
          <td>只适用于有明确状态流转的业务；<strong>必须用带条件的 UPDATE</strong></td>
        </tr>
        <tr>
          <td><strong>⑤ 乐观锁版本号</strong></td>
          <td><code>UPDATE ... SET version = version + 1 WHERE id = ? AND version = ?</code></td>
          <td>通用，适合更新类操作</td>
          <td>要业务表加 version 字段；只解决"更新"不解决"插入"</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ idempotentSql }}</pre>

    <div class="highlight-box">
      <strong>💡 选型建议：</strong>核心资金类业务 → <strong>唯一索引</strong>（①），
      简单粗暴但绝对不会错；高并发非资金类 → <strong>Redis SETNX</strong>（③）做第一道拦截 +
      唯一索引做兜底；订单状态流转 → <strong>状态机</strong>（④）最自然。
      <strong>千万不要只用 Redis 兜底。</strong>
    </div>

    <!-- ===== 顺序 ===== -->
    <h2 class="section-title">🔀 顺序消费：只求局部有序</h2>
    <div class="section-content">
      <p>先想清楚一个问题：<strong>你真的需要全局有序吗？</strong>
      全站所有消息严格按时间先后处理，意味着整个系统只能串行 —— 吞吐直接归零。
      现实中我们关心的永远是"<strong>同一个订单的三条消息别乱</strong>"，
      而不是"订单 A 的消息一定早于订单 B"。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>MQ</th><th>怎么保证局部有序</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Kafka</strong></td><td>用业务 ID 做 key（如 orderId）→ 同 key 同分区 → <strong>该分区由单个消费者单线程消费</strong></td><td>分区内串行，吞吐受单线程限制</td></tr>
        <tr><td><strong>RabbitMQ</strong></td><td>单队列 + 单消费者（<code>prefetch</code> 控制），或使用一致性哈希交换机把同 key 路由到同一队列</td><td>无法用多消费者提升吞吐</td></tr>
        <tr><td><strong>RocketMQ</strong></td><td>MessageQueueSelector 按 key 选队列 + 顺序消费监听器</td><td>同上</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🚨 顺序与并发的天然矛盾：</strong>只要你在消费者里开了线程池并行处理，
      顺序就没了。正确姿势是：<strong>拉取可以多线程，但落到具体分区的处理必须串行</strong>
      —— 常见做法是把消息按 key 分发到内存里的多个队列，每个队列一个线程，
      不同 key 之间并行、相同 key 严格串行。
    </div>

    <!-- ===== 分布式事务 ===== -->
    <h2 class="section-title">🤝 分布式事务与 MQ：为什么"本地事务 + 发消息"不是原子的</h2>
    <div class="section-content">
      <p>这是新手最容易忽略的问题。看下面的代码：</p>
    </div>

    <pre class="code-block">{{ transactionProblem }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>核心思路</th><th>一致性</th><th>优点</th><th>缺点</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>本地消息表</strong><br/><span class="badge badge-fulfilled">推荐</span></td>
          <td>业务数据 + 待发消息记录在<strong>同一个本地事务</strong>里落库，再由定时任务投递</td>
          <td>最终一致</td>
          <td>实现简单、不依赖 MQ 特性、什么 MQ 都能用</td>
          <td>要自己写扫表重试逻辑；消息有延迟（取决于扫描间隔）</td>
        </tr>
        <tr>
          <td><strong>事务性发件箱 Outbox</strong></td>
          <td>本质同本地消息表，但用 CDC（Debezium 抓 binlog）代替定时扫表</td>
          <td>最终一致</td>
          <td>近实时、不扫表、对业务无侵入</td>
          <td>要引入 CDC 组件，链路更长</td>
        </tr>
        <tr>
          <td><strong>RocketMQ 事务消息</strong></td>
          <td>先发 half message → 执行本地事务 → 提交/回滚；Broker 会<strong>回查</strong>本地事务状态</td>
          <td>最终一致</td>
          <td>最优雅，业务代码最干净</td>
          <td><strong>绑定 RocketMQ</strong>；要暴露回查接口</td>
        </tr>
        <tr>
          <td><strong>最大努力通知</strong></td>
          <td>业务做完后尽力通知，失败就定期重试 N 次，还失败就靠对账</td>
          <td>弱一致</td>
          <td>实现最简单</td>
          <td>不保证一定成功，只适合非核心场景（如通知类）</td>
        </tr>
        <tr>
          <td><strong>TCC / Seata</strong></td>
          <td>Try-Confirm-Cancel 三阶段，业务层手动实现补偿</td>
          <td>强一致倾向</td>
          <td>一致性强、不长时间锁资源</td>
          <td><strong>改造量大</strong>，每个业务都要写三个方法；运维成本高</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ localMessageTable }}</pre>

    <!-- ===== 消息积压 ===== -->
    <h2 class="section-title">📈 消息积压怎么办？</h2>
    <div class="section-content">
      <p>积压（Lag）是 MQ 最常见的线上问题。处理它要分三步：<strong>先定位、再应急、后根治</strong>。
      千万不要一上来就扩容 —— 先搞清楚为什么会积压。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>步骤</th><th>要问的问题</th><th>动作</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>1. 定位</strong></td>
          <td>消费者还在跑吗？TPS 掉了吗？<br/>下游（DB / 第三方接口）变慢了吗？<br/>是流量突增还是消费能力下降？</td>
          <td>看消费 lag 曲线、消费者日志、下游监控。<br/><strong>先确认消费者进程是否假死</strong>（最常见的元凶）</td>
        </tr>
        <tr>
          <td><strong>2. 应急</strong></td>
          <td>业务还能等多久？</td>
          <td>① 扩分区 + 扩消费者（<strong>必须一起扩</strong>）<br/>② 改成批量拉取 + 批量写库<br/>③ 临时丢弃非核心消息（如日志、埋点）<br/>④ 降级：先保证核心链路，非核心异步补偿</td>
        </tr>
        <tr>
          <td><strong>3. 根治</strong></td>
          <td>为什么会积压到这个程度？</td>
          <td>① 上游限流 / 熔断<br/>② 消费逻辑异步化，把耗时操作移出消费链路<br/>③ 做容量规划：按峰值的 1.5~2 倍配置消费能力<br/>④ 加积压告警阈值</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 应急扩容的三个陷阱：</strong>
      <br/>· <strong>只加消费者不加分区</strong>：Kafka 里多出来的消费者完全空转，白忙活。
      <br/>· <strong>消费者有顺序要求却盲目扩</strong>：一扩就乱序，修复数据比重跑还贵。
      <br/>· <strong>扩容后疯狂重放压垮下游</strong>：原本 DB 就慢，你又开 10 倍并发去打它 —— 直接从积压变成雪崩。
    </div>

    <!-- ===== Sim 1 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 一：至少一次投递 + 三种幂等方案实测</h2>
    <div class="section-content">
      <p>模拟一条"加积分"的消息因为网络抖动被投递了 3 次。
      我们分别用「没有幂等」「Redis SETNX」「数据库唯一索引」跑一遍，对比结果。</p>
    </div>

    <CodeRunner :initial-code="idempotentDemo" />

    <!-- ===== Sim 2 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 二：并发处理为什么必然乱序</h2>
    <div class="section-content">
      <p>同一个订单的三条事件：创建（耗时 60ms）、支付（20ms）、发货（40ms）。
      并发处理会发生什么？按 key 路由到同一分区再串行处理又会怎样？跑一下就知道：</p>
    </div>

    <CodeRunner :initial-code="orderDemo" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 这些技术的真实战场</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>要解决的问题</th><th>用到本页的哪些手段</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>支付回调</strong></td><td>支付平台可能重复回调，也可能回调丢</td><td>幂等（唯一索引用支付流水号）+ 主动查单补偿（本地消息表思想）</td></tr>
        <tr><td><strong>订单状态流转</strong></td><td>创建 → 支付 → 发货 顺序不能乱，且不能重复扣款</td><td>同 orderId 分区保序 + 状态机幂等</td></tr>
        <tr><td><strong>积分 / 优惠券发放</strong></td><td>活动期间消息量巨大，重复发放会造成资损</td><td>Redis SETNX 拦截 + 唯一索引兜底</td></tr>
        <tr><td><strong>跨系统数据同步</strong></td><td>订单库要同步到数仓、搜索、推荐</td><td>Outbox / CDC + 至少一次投递 + 下游幂等</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br/>
      不丢 —— <strong>生产端确认、Broker 端副本、消费端手动 ack 后再提交</strong>；<br/>
      会重 —— <strong>至少一次是常态，重复不可消除</strong>；<br/>
      防重 —— <strong>幂等五件套：唯一索引、去重表、SETNX、状态机、乐观锁</strong>；<br/>
      保序 —— <strong>同 key 同分区 + 单线程，只求局部有序</strong>；<br/>
      事务 —— <strong>本地消息表最实在，Outbox 最规范，RocketMQ 事务消息最优雅</strong>；<br/>
      积压 —— <strong>先定位、再应急（分区和消费者一起扩）、后根治</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 重复消费的产生过程：横向状态节点图
const dedupFlow = [
  { title: '消费者收到消息', desc: '消息从队列投递过来', x: 20, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { title: '业务处理成功', desc: '已写库', x: 260, color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { title: '提交 ack 失败', desc: '网络抖动', x: 500, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { title: '消息被重投', desc: '重复消费', x: 740, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
]

const dedupArrow = (i: number) =>
  'M ' + (dedupFlow[i].x + 212) + ' 90 L ' + (dedupFlow[i + 1].x - 2) + ' 90'

const consumeOrder = `// ❌ 错误示范：先 ack 再处理
def on_message(channel, method, properties, body):
    channel.basic_ack(method.delivery_tag)   # 先确认！
    do_business(body)                        # 这里崩了 → 消息永远丢了

// ✅ 正确示范：先处理，成功了才 ack
def on_message(channel, method, properties, body):
    try:
        do_business(body)                    # 先把活干完
        channel.basic_ack(method.delivery_tag)          # 干完才确认
    except Exception:
        channel.basic_nack(method.delivery_tag, requeue=False)   # 失败 → 死信

// ✅ Kafka 的等价写法
while (true) {
    records = consumer.poll(Duration.ofMillis(100));
    for (record : records) {
        doBusiness(record);                  // 先处理
    }
    consumer.commitSync();                   // 全部处理完再提交 offset
    // ⚠️ 注意：这里 commit 的是「整批」，如果第 5 条失败，
    //    应该只提交前 4 条的 offset，或者让整批重来（配合幂等）`
const idempotentSql = `-- 方案一：业务表直接加唯一索引（最推荐）
ALTER TABLE t_user_points
  ADD COLUMN msg_id VARCHAR(64) NOT NULL COMMENT '来源消息 ID',
  ADD UNIQUE KEY uk_msg_id (msg_id);          -- ⬅️ 幂等的守门员

INSERT INTO t_user_points (user_id, points, msg_id, created_at)
VALUES (88, 100, 'msg_20260910_001', NOW());
-- 重复执行 → Duplicate entry 异常 → 捕获后直接忽略即可


-- 方案二：独立去重表
CREATE TABLE t_message_dedup (
  msg_id     VARCHAR(64) NOT NULL,
  topic      VARCHAR(128) NOT NULL,
  status     TINYINT     NOT NULL DEFAULT 0 COMMENT '0=处理中 1=已完成',
  created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (msg_id)
) ENGINE=InnoDB;
-- 处理前先 INSERT，成功才继续；冲突说明别人已经处理过


-- 方案四：状态机（订单支付场景）
UPDATE t_order
   SET status = 'PAID', paid_at = NOW()
 WHERE order_no = 'ORD1001'
   AND status = 'PENDING';        -- ⬅️ 关键：条件里带上原状态
-- 受影响行数 = 0 → 说明状态已经变过了 → 这条是重复消息，直接忽略

-- 方案五：乐观锁
UPDATE t_account
   SET balance = balance - 100, version = version + 1
 WHERE user_id = 88 AND version = 7;   -- ⬅️ 版本对不上就说明被别人改过了`

const transactionProblem = `// 看起来没问题的代码，其实埋着两颗雷
@Transactional
public void createOrder(OrderDTO dto) {
    orderMapper.insert(dto);                              // ① 写订单库
    kafkaTemplate.send("order.created", dto.toJson());    // ② 发消息
}

// 💣 雷 1：先提交事务还是先发消息？
//    - 先发消息再提交事务：消息可能先被消费，消费者去查订单查不到（脏读/查不到）
//    - 先提交事务再发消息：事务提交成功了，但发消息那一步抛异常 →
//      订单创建了，下游谁都没收到 → 数据不一致

// 💣 雷 2：事务回滚了，但消息已经发出去了
//    kafkaTemplate.send 不受 @Transactional 管辖！
//    orderMapper.insert 之后抛异常 → 订单回滚 → 但消息已经进 Kafka 了
//    → 下游收到一条"不存在的订单"的消息

// 结论：本地事务和"发消息"这两个动作跨了两个系统，
//       不可能靠一个 @Transactional 保证原子性。
//       → 必须引入「本地消息表 / Outbox / 事务消息」`

const localMessageTable = `-- 本地消息表：和业务表在同一个数据库，同一个本地事务
CREATE TABLE t_local_message (
  id            BIGINT       NOT NULL AUTO_INCREMENT,
  msg_id        VARCHAR(64)  NOT NULL COMMENT '全局唯一消息 ID（也是幂等键）',
  topic         VARCHAR(128) NOT NULL COMMENT '要投递的 MQ 主题',
  payload       TEXT         NOT NULL COMMENT '消息体 JSON',
  status        TINYINT      NOT NULL DEFAULT 0 COMMENT '0=待发送 1=已发送',
  retry_count   INT          NOT NULL DEFAULT 0,
  next_retry_at DATETIME     NOT NULL COMMENT '下次重试时间（指数退避）',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_msg_id (msg_id),
  KEY idx_status_retry (status, next_retry_at)          -- 扫表用的索引
) ENGINE=InnoDB;

-- ================= 写入侧：一个本地事务搞定 =================
BEGIN;
  INSERT INTO t_order (order_no, user_id, amount, status)
       VALUES ('ORD1001', 88, 19900, 'PENDING');

  INSERT INTO t_local_message (msg_id, topic, payload, status, next_retry_at)
       VALUES ('ORD1001_CREATED', 'order.created', '{"orderNo":"ORD1001"}', 0, NOW());
COMMIT;    -- ⬅️ 两条 INSERT 要么都成功，要么都失败，原子性由本地事务保证

-- ================= 投递侧：独立线程 / 定时任务 =================
每 100ms 执行一次：
  1. SELECT * FROM t_local_message
      WHERE status = 0 AND next_retry_at <= NOW() LIMIT 100;
  2. 逐条投递到 MQ
  3. 投递成功 → UPDATE t_local_message SET status = 1 WHERE id = ?;
  4. 投递失败 → UPDATE t_local_message
                   SET retry_count = retry_count + 1,
                       next_retry_at = NOW() + INTERVAL POW(2, retry_count) SECOND
                 WHERE id = ?;

-- ================= 消费侧：必须幂等 =================
消费到 msg_id = 'ORD1001_CREATED' 的消息时，
先用 msg_id 查去重表 / 插入唯一索引 —— 重复投递自动被挡住。`

const idempotentDemo = `// ================= 场景：支付成功后给用户加 100 积分 =================
// 由于「网络抖动 + 消费者重启」，同一条消息被投递了 3 次
const deliveries = ['msg_20260910_001', 'msg_20260910_001', 'msg_20260910_001']
log('MQ 投递记录：' + deliveries.join(' , '))
log('业务期望：用户只支付了一次，最终应该只加 100 积分')
log('')

// ---------- 版本 1：没有幂等（错误示范）----------
log('===== 版本 1：裸奔，没有任何幂等保护 =====')
let points1 = 0
for (const id of deliveries) {
  points1 += 100
  log('  收到 ' + id + ' → 加 100 积分，当前总积分 = ' + points1)
}
log('  ❌ 用户只支付了 1 次，却拿到 ' + points1 + ' 积分（应该是 100）')
log('')

// ---------- 版本 2：Redis SETNX 去重 ----------
log('===== 版本 2：Redis SETNX 去重 =====')
const redis = {}
function setnx(key) {          // 模拟 SET key 1 NX EX 86400
  if (redis[key]) return false
  redis[key] = 1
  return true
}
let points2 = 0
for (const id of deliveries) {
  const dedupKey = 'mq:dedup:' + id
  if (!setnx(dedupKey)) {
    log('  收到 ' + id + ' → SETNX ' + dedupKey + ' 返回 0（已存在）')
    log('     ⇒ 说明处理过了，直接 ack 丢弃，不做业务')
    continue
  }
  points2 += 100
  log('  收到 ' + id + ' → SETNX 成功（首次处理）→ 加 100 → 总积分 = ' + points2)
}
log('  ✅ 最终积分 = ' + points2 + '，正确')
log('')

// ---------- 版本 3：数据库唯一索引 ----------
log('===== 版本 3：数据库唯一索引（UNIQUE KEY uk_msg_id）=====')
const pointsTable = {}         // 相当于一行行记录，msg_id 上有唯一索引
let points3 = 0
for (const id of deliveries) {
  if (pointsTable[id]) {
    log('  收到 ' + id + ' → INSERT 触发 Duplicate entry 冲突')
    log('     ⇒ 说明这条业务已经做过了 → 回滚事务，忽略这条消息')
    continue
  }
  pointsTable[id] = 100
  points3 += 100
  log('  收到 ' + id + ' → INSERT 成功（同一事务里完成加分）→ 总积分 = ' + points3)
}
log('  ✅ 最终积分 = ' + points3 + '，正确')
log('')

logSuccess('幂等的定义：同一件事做 N 次，效果和做 1 次完全相同')
log('选型建议：唯一索引最可靠（资金类首选）；Redis SETNX 性能最好但不可靠，建议只做第一道拦截')`

const orderDemo = `// ================= 同一个订单的三条事件 =================
const events = [
  { name: '创建订单', cost: 60 },
  { name: '支付成功', cost: 20 },
  { name: '商品发货', cost: 40 },
]
log('业务正确顺序：创建订单 → 支付成功 → 商品发货')
log('')

// ---------- 方式 1：并发处理（多线程同时干）----------
log('===== 方式 1：多线程并发处理 =====')
const finished = []
await Promise.all(events.map(async function (e) {
  await delay(e.cost)                     // 模拟各自的处理耗时
  finished.push(e.name)
  log('  ⚡ ' + e.name + ' 处理完成（耗时 ' + e.cost + 'ms）')
}))
log('  观察到的完成顺序：' + finished.join(' → '))
const byCost = events.slice().sort(function (a, b) { return a.cost - b.cost })
log('  并发时谁先跑完取决于「耗时」：' + byCost.map(function (e) { return e.name }).join(' → '))
log('  ❌ 完成顺序和消息本来的先后顺序完全脱钩 → 状态机直接崩')
log('')

// ---------- 方式 2：按 key 路由到同一分区 + 单线程串行 ----------
log('===== 方式 2：同 key 同分区 + 单线程消费 =====')
for (const e of events) {
  await delay(e.cost)
  log('  🔒 ' + e.name + ' 处理完成（耗时 ' + e.cost + 'ms）')
}
log('  实际完成顺序：' + events.map(function (e) { return e.name }).join(' → '))
log('  ✅ 严格有序，状态机一路顺畅')
log('')

// ---------- 方式 3：按 key 分组并行 ----------
log('===== 方式 3：不同订单之间并行（局部有序 + 整体并发）=====')
log('  订单 A 的三条消息 → 分区 0 → 消费者 1 串行处理  ✅ 有序')
log('  订单 B 的三条消息 → 分区 1 → 消费者 2 串行处理  ✅ 有序')
log('  订单 C 的三条消息 → 分区 2 → 消费者 3 串行处理  ✅ 有序')
log('  ⇒ A、B、C 之间并行，各自内部有序 —— 这就是生产环境的正确姿势')
log('')
logSuccess('顺序消费的本质：用「key 的哈希」把需要有序的消息锁进同一个串行通道')
log('而不同 key 之间依然并行 —— 这就是"局部有序"，也是 99% 业务的真实需求')`
</script>
