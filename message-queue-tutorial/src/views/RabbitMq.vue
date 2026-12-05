<template>
  <div>
    <h1 class="page-title">RabbitMQ</h1>
    <p class="page-subtitle">基于 AMQP 0-9-1 的消息代理 —— 核心能力是「灵活的路由」</p>

    <!-- ===== 定位 ===== -->
    <h2 class="section-title">🎯 定位：一个"邮局"</h2>
    <div class="section-content">
      <p>RabbitMQ 是用 Erlang 写的开源消息代理（Broker），实现了
      <strong>AMQP 0-9-1（Advanced Message Queuing Protocol，高级消息队列协议）</strong>。
      和 Kafka 的"日志"内核完全不同，它的内核是<strong>路由</strong>。</p>
      <p>官方文档的比喻特别到位：RabbitMQ 就是一个<strong>邮局</strong>。
      你把信投进邮筒（Producer → Exchange），邮局根据信封上的地址（routing key）
      和分拣规则（Binding）决定这封信该进哪个信箱（Queue），最后收信人从自己的信箱里取信（Consumer）。
      生产者完全不需要知道有多少个信箱、谁在收信。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 和 Kafka 的最大差别：</strong>Kafka 里消息写进 topic 就完事了，
      "怎么分发给谁"是消费者自己的事；而 RabbitMQ 把<strong>分发逻辑前置到了 Broker 内部</strong>，
      由交换机 + 绑定规则决定。所以 RabbitMQ 能做的事情更精细，但也更"重"。
    </div>

    <!-- ===== 架构组件 ===== -->
    <h2 class="section-title">🏗️ 架构组件</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 400"
        role="img"
        aria-label="RabbitMQ 架构：消息从 Producer 经 Exchange、Binding、Queue 到 Consumer 的纵向流程"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="400" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="archY(0)"
          x2="52"
          :y2="archY(archSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in archSteps" :key="step.num">
          <rect
            x="88"
            :y="archY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="archY(i) - 31" width="6" height="62" rx="3" fill="#ea580c" />
          <circle cx="52" :cy="archY(i)" r="18" fill="#ea580c" />
          <text
            x="52"
            :y="archY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="archY(i) - 9"
            dominant-baseline="central"
            fill="#9a3412"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="archY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>组件</th><th>职责</th><th>要点</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Producer</strong></td><td>发消息，只发给 Exchange</td><td><strong>不直接发给 Queue</strong>，这是新手最容易搞错的点</td></tr>
        <tr><td><strong>Exchange</strong></td><td>交换机：按规则决定消息去哪些 Queue</td><td>有 4 种类型，路由能力的核心</td></tr>
        <tr><td><strong>Binding</strong></td><td>交换机与队列之间的绑定关系</td><td>可能带 routing key 或 headers 匹配条件</td></tr>
        <tr><td><strong>Queue</strong></td><td>真正存消息的地方，消费者从这里拿</td><td>消息被 ack 后从队列移除</td></tr>
        <tr><td><strong>Virtual Host</strong></td><td>虚拟主机，逻辑隔离单元</td><td>不同环境/团队用不同 vhost，权限、队列、交换机全部隔离</td></tr>
        <tr><td><strong>Connection</strong></td><td>客户端到 Broker 的 TCP 连接</td><td>建连接开销大，一个应用一般只建几条</td></tr>
        <tr><td><strong>Channel</strong></td><td>连接内的<strong>轻量级虚拟连接</strong></td><td>收发消息都走 Channel，多线程共享一个 Connection + 每线程一个 Channel</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ Channel 为什么重要：</strong>TCP 连接的建立成本很高，
      如果每个线程都开一条 Connection，几千并发就把 Broker 的连接数打满了。
      RabbitMQ 的设计是：<strong>一个应用共用少量 Connection，每个线程用自己的 Channel</strong>。
      注意 Channel 不是线程安全的，<strong>绝不能让多个线程共用一个 Channel</strong>。
    </div>

    <!-- ===== 四种交换机 ===== -->
    <h2 class="section-title">🔀 四种交换机（重点中的重点）</h2>

    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>路由规则</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>direct</strong></td><td>routing key <strong>完全相等</strong>才投递</td><td>按事件类型精确分发，如"只把支付成功给我"</td></tr>
        <tr><td><strong>fanout</strong></td><td><strong>忽略 routing key</strong>，广播给所有绑定的队列</td><td>广播通知：短信、邮件、App 推送都要发一份</td></tr>
        <tr><td><strong>topic</strong></td><td>routing key 按 <code>.</code> 分段做<strong>通配符匹配</strong></td><td>最灵活，按业务维度订阅，如"所有订单相关事件"</td></tr>
        <tr><td><strong>headers</strong></td><td>按消息<strong>头部的键值对</strong>匹配，忽略 routing key</td><td>匹配条件不是字符串而是复杂属性时用；性能较差，很少用</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ topicWildcard }}</pre>

    <div class="highlight-box">
      <strong>💡 topic 通配符记忆法：</strong><code>*</code> 星号短，只顶<strong>一个单词</strong>；
      <code>#</code> 井号长（像省略号），能顶<strong>零个或多个单词</strong>。<br/>
      <code>order.*.paid</code> 匹配 <code>order.wechat.paid</code>、<code>order.alipay.paid</code>；
      <code>order.#</code> 匹配 <code>order</code>、<code>order.paid</code>、<code>order.item.added</code>，全都匹配。
    </div>

    <h2 class="section-title">📮 默认交换机与内置交换机</h2>
    <table class="data-table">
      <thead>
        <tr><th>名称</th><th>类型</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><code>""</code>（空字符串）</td><td>direct</td><td><strong>默认交换机</strong>。发消息不指定 exchange 时就走它，routing key 直接当队列名用 —— 相当于"直连队列"</td></tr>
        <tr><td><code>amq.direct</code></td><td>direct</td><td>内置 direct 交换机</td></tr>
        <tr><td><code>amq.fanout</code></td><td>fanout</td><td>内置 fanout 交换机</td></tr>
        <tr><td><code>amq.topic</code></td><td>topic</td><td>内置 topic 交换机</td></tr>
        <tr><td><code>amq.headers</code></td><td>headers</td><td>内置 headers 交换机</td></tr>
        <tr><td><code>amq.rabbitmq.trace</code></td><td>topic</td><td>开启 Firehose tracer 后，所有消息的追踪副本会发到这里</td></tr>
      </tbody>
    </table>

    <!-- ===== 持久化 ===== -->
    <h2 class="section-title">💾 消息持久化三件套（缺一不可）</h2>
    <div class="section-content">
      <p>很多人以为"我把队列设成 durable 就不会丢消息了"——<strong>错</strong>。
      RabbitMQ 的持久化必须同时满足三个条件，少一个都会在重启后丢消息。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>条件</th><th>配置</th><th>不管会怎样</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>Exchange 持久化</td><td>声明时 <code>durable = true</code></td><td>重启后交换机没了，绑定关系也没了</td></tr>
        <tr><td>2</td><td>Queue 持久化</td><td>声明时 <code>durable = true</code></td><td>重启后队列没了，消息全丢</td></tr>
        <tr><td>3</td><td>消息持久化</td><td>发送时 <code>delivery_mode = 2</code></td><td>队列在，但队列里的消息没落盘，重启即丢</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 持久化 ≠ 一定不丢：</strong>消息是先写进内存再异步刷盘的，
      在刷盘之前 Broker 断电，这条"持久化"的消息还是会丢。要做到生产端不丢，
      还需要 <strong>publisher confirm（发布确认）</strong>机制：
      Broker 确认落盘后再回调生产者，生产者才认为发送成功。
    </div>

    <!-- ===== ACK ===== -->
    <h2 class="section-title">✅ ACK 机制与 prefetch 限流</h2>
    <div class="section-content">
      <p>RabbitMQ 默认是<strong>自动 ack</strong>：消息一推出去就当成消费成功了。
      消费者拿到消息后进程崩溃 → 消息就永远消失了。所以生产环境<strong>必须用手动 ack</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方法</th><th>作用</th><th>场景</th></tr>
      </thead>
      <tbody>
        <tr><td><code>basic.ack</code></td><td>确认消费成功，Broker 删除消息</td><td>业务处理完毕</td></tr>
        <tr><td><code>basic.nack</code></td><td>否认，可批量（multiple=true）</td><td>处理失败，配合 <code>requeue</code> 决定是否重新入队</td></tr>
        <tr><td><code>basic.reject</code></td><td>否认单条（不能批量）</td><td>同上，nack 的简化版</td></tr>
        <tr><td><code>requeue = true</code></td><td>消息<strong>重新回到队列头部</strong></td><td>临时故障（数据库连接超时）可以重试</td></tr>
        <tr><td><code>requeue = false</code></td><td>消息<strong>被丢弃或进死信队列</strong></td><td>业务性失败（参数非法），重试也没用</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ ackPattern }}</pre>

    <div class="highlight-box error">
      <strong>🚨 千万不要用 <code>requeue = true</code> 无脑重试：</strong>
      如果这条消息本身就是"毒消息"（代码 bug 导致必然失败），它会被无限重新入队，
      堵在队列头部反复投递，<strong>整个队列卡死</strong>，CPU 打满。
      正确做法是：<strong>重试有限次（利用消息头里的 retryCount），超过就 requeue=false 送进死信队列</strong>。
    </div>

    <h2 class="section-title">🚰 prefetch / QoS：给消费者限流</h2>
    <div class="section-content">
      <p>Broker 会尽可能快地把消息推给消费者，如果消费者很慢，内存里就堆满了未处理的消息。
      <code>basic.qos</code> 用来限制"<strong>同一时刻最多有多少条未 ack 的消息</strong>"。</p>
    </div>

    <pre class="code-block">{{ prefetchConfig }}</pre>

    <div class="highlight-box">
      <strong>💡 消费者重试与幂等的关系：</strong>只要用到 <code>requeue</code>
      或消费者崩溃导致消息重投，<strong>重复消费就不可避免</strong>。
      所以 RabbitMQ 的业务代码同样必须写成<strong>幂等</strong>的（见第④页）。
    </div>

    <!-- ===== 死信队列 ===== -->
    <h2 class="section-title">💀 死信队列 DLX（Dead Letter Exchange）</h2>
    <div class="section-content">
      <p>死信队列不是什么神秘的东西，它就是"<strong>处理不了的消息的垃圾回收站</strong>"。
      当一条消息在普通队列里变成"死信"时，RabbitMQ 会自动把它转发到一个指定的交换机上，
      这个交换机就叫死信交换机（DLX），转发到的队列就是死信队列（DLQ）。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>消息变成死信的三种情况</th><th>怎么触发</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>消费者 <strong>reject / nack 且 requeue=false</strong></td><td>业务判断这条消息没救了</td></tr>
        <tr><td>2</td><td>消息 <strong>TTL 过期</strong></td><td>消息在队列里躺太久，超过 <code>x-message-ttl</code></td></tr>
        <tr><td>3</td><td>队列<strong>长度超限</strong>被丢弃</td><td>设置了 <code>x-max-length</code>，新消息把老的挤出去</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ dlxConfig }}</pre>

    <div class="highlight-box">
      <strong>💡 死信队列的业务价值：</strong>失败消息<strong>不会凭空消失</strong>，
      也不会阻塞正常队列。运维可以从死信队列里捞出这些消息，
      人工排查后重新投递，或者定时任务做补偿。<strong>没有死信队列的系统，
      失败消息就是黑盒</strong>——出了问题你连"丢了哪些"都不知道。
    </div>

    <!-- ===== TTL 与延迟队列 ===== -->
    <h2 class="section-title">⏰ TTL 与延迟队列：订单超时取消的经典做法</h2>
    <div class="section-content">
      <p><strong>TTL（Time To Live，存活时间）</strong>就是消息的保质期，分两种：</p>
      <br/>· <strong>消息级 TTL</strong>：发送时给每条消息单独设 <code>expiration</code>，灵活但性能差
      （RabbitMQ 需要遍历队列找过期的）。
      <br/>· <strong>队列级 TTL</strong>：声明队列时设 <code>x-message-ttl</code>，整个队列统一，
      性能好，<strong>推荐用这个</strong>。
    </div>

    <pre class="code-block">{{ delayQueueFlow }}</pre>

    <div class="highlight-box error">
      <strong>🚨 TTL + DLX 做延迟队列的经典大坑 —— 队头阻塞：</strong>
      队列是<strong>先进先出</strong>的，RabbitMQ 只会检查<strong>队头</strong>消息是否过期。
      如果队列里有 5 分钟和 30 分钟两种 TTL 的消息，那条 30 分钟的排在队头，
      后面 5 分钟的就算过期了也<strong>出不来</strong>，得等队头先过期。<br/>
      <strong>对策：</strong>要么按延迟时长拆成多个队列（每个队列一个固定 TTL），
      要么直接用官方的 <code>rabbitmq_delayed_message_exchange</code> 插件
      —— 消息先存在交换机里，到期才投递到队列，<strong>精度更高且没有队头阻塞问题</strong>。
    </div>

    <!-- ===== 其它特性 ===== -->
    <h2 class="section-title">🧰 其它实用特性</h2>
    <table class="data-table">
      <thead>
        <tr><th>特性</th><th>怎么用</th><th>解决什么问题</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>惰性队列</strong>（Lazy Queue）</td><td>声明时 <code>x-queue-mode = lazy</code></td><td>消息<strong>直接落盘</strong>不驻留内存，堆积千万条也不怕把内存撑爆；代价是吞吐下降。<strong>RabbitMQ 3.12+ 起所有队列默认就是 lazy 行为</strong></td></tr>
        <tr><td><strong>优先级队列</strong></td><td><code>x-max-priority = 10</code></td><td>VIP 用户的消息先处理。注意只在堆积时才有意义</td></tr>
        <tr><td><strong>队列长度限制</strong></td><td><code>x-max-length</code> + <code>x-overflow</code></td><td>防止队列无限增长：<code>drop-head</code>（丢最老的）/ <code>reject-publish</code>（拒收新的）</td></tr>
        <tr><td><strong>流控水位</strong></td><td>配置内存/磁盘阈值</td><td>内存或磁盘到达水位时，Broker <strong>阻塞生产者</strong>（connection.blocked），先保命不 OOM</td></tr>
      </tbody>
    </table>

    <!-- ===== Sim 1 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 一：亲手实现三种交换机的路由</h2>
    <div class="section-content">
      <p>下面这段代码把 direct / fanout / topic 的路由规则完整实现了一遍，
      包括 topic 通配符的递归匹配算法（<code>*</code> 和 <code>#</code>）。
      用一个「订单事件」场景跑一遍，看看每个队列到底收到了什么。</p>
    </div>

    <CodeRunner :initial-code="routingDemo" />

    <!-- ===== Sim 2 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 二：消息怎么走进死信队列</h2>
    <div class="section-content">
      <p>模拟一条"永远处理失败"的毒消息，看它怎么被重试、怎么最终被送进死信队列，
      以及死信队列如何<strong>保护正常队列不被堵死</strong>。</p>
    </div>

    <CodeRunner :initial-code="dlxDemo" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 应用场景</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>怎么做</th><th>为什么用 RabbitMQ</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>订单超时自动取消</strong>（最经典）</td><td>下单时发一条 TTL=30min 的消息；未支付则到期进死信队列，消费者取消订单</td><td>TTL + DLX 原生支持，比定时扫表精确得多，且不给数据库压力</td></tr>
        <tr><td><strong>异步任务分发</strong></td><td>工作队列 + <code>prefetch</code> 控制并发</td><td>任务自动分摊到多个 worker，worker 挂了任务自动重投</td></tr>
        <tr><td><strong>服务间 RPC</strong></td><td>RPC 模式：请求方带 <code>replyTo</code> 和 <code>correlationId</code>，回调队列收结果</td><td>比同步 HTTP 更松耦合，能扛住下游抖动</td></tr>
        <tr><td><strong>工作队列（Task Queue）</strong></td><td>direct 交换机 + 多个消费者竞争同一队列</td><td>横向扩容 worker 就能提吞吐，代码不用改</td></tr>
        <tr><td><strong>广播配置刷新</strong></td><td>fanout 交换机，每个实例绑一个临时队列</td><td>新实例上线自动收到后续广播，下线队列自动删除</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br/>
      核心 —— <strong>不发给队列，只发给交换机</strong>；<br/>
      四种交换机 —— <strong>direct 精确、fanout 广播、topic 通配、headers 冷门</strong>；<br/>
      通配符 —— <strong>星号一个词、井号一串词</strong>；<br/>
      持久化 —— <strong>Exchange + Queue + delivery_mode=2，三件套缺一不可</strong>；<br/>
      不丢 —— <strong>手动 ack + publisher confirm</strong>；<br/>
      失败 —— <strong>requeue 三次就送 DLX，毒消息不堵队列</strong>；<br/>
      延迟 —— <strong>TTL + DLX，小心队头阻塞，能用插件就用插件</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// RabbitMQ 架构：纵向步骤轨道
const archSteps = [
  { num: '1', title: 'Producer', desc: '发消息，只发给 Exchange（不直接发给 Queue）' },
  { num: '2', title: 'Exchange', desc: '交换机：按规则决定消息去哪些 Queue' },
  { num: '3', title: 'Binding', desc: '交换机与队列之间的绑定关系，可带 routing key 或 headers' },
  { num: '4', title: 'Queue', desc: '真正存消息的地方，消息被 ack 后从队列移除' },
  { num: '5', title: 'Consumer', desc: '从自己的队列里取消息并处理' },
]

const archY = (i: number) => 56 + i * 72

const topicWildcard = `routing key 用点分段，pattern 里两个通配符：

  *  ── 匹配「恰好一个」单词
  #  ── 匹配「零个或多个」单词

例如消息 routing key = order.wechat.paid

  绑定 pattern             匹配？    说明
  ─────────────────────────────────────────────────
  order.wechat.paid        ✅       完全一样
  order.*.paid             ✅       * 顶掉了 wechat
  order.#                  ✅       # 顶掉了 wechat.paid
  order.*                  ❌       段数不够，* 只能顶一个
  order.#.paid             ✅       # 顶零个也可以
  *.wechat.*               ✅
  order.alipay.paid        ❌       alipay ≠ wechat

绑定 pattern = order.# 时，这些 key 全都能匹配：
  order                  ✅（# 顶零个单词）
  order.paid             ✅
  order.item.added       ✅
  order.a.b.c.d.e        ✅`

const ackPattern = `// 消费端伪代码（手动 ack + 有限重试）
def handle(msg):
    retry = msg.headers.get("retryCount", 0)
    try:
        business.process(msg)          # 真正的业务逻辑
        channel.basic_ack(msg.delivery_tag)          # ✅ 成功了才 ack
    except BusinessError as e:                       # 业务性失败，重试也没用
        channel.basic_nack(msg.delivery_tag, requeue=False)   # → 进死信队列
    except TransientError as e:                      # 临时性失败（DB 抖动）
        if retry >= 3:
            channel.basic_nack(msg.delivery_tag, requeue=False)  # 重试够了 → DLX
        else:
            msg.headers["retryCount"] = retry + 1
            channel.basic_nack(msg.delivery_tag, requeue=True)   # 重新入队

// 客户端收到消息后如果没有 ack 就断开连接（进程崩溃 / 网络断），
// Broker 会认为这条消息「没被消费」，自动重新投递给其他消费者 —— 这就是「至少一次」。`

const prefetchConfig = `// Java 客户端：一次最多预取 10 条未确认的消息
channel.basicQos(10);          // prefetchCount = 10

// 含义：Broker 最多同时给这个消费者 10 条「还没 ack」的消息，
//       ack 掉一条才会再推一条过来。

// 怎么定这个值？
//   prefetch = 1   → 最公平，消费者之间负载最均衡，但吞吐最低
//   prefetch = 10  → 常见折中值
//   prefetch = 100 → 吞吐高，但消息分配不均，慢消费者会堆积
//   prefetch = 0   → 不限制（危险！消费者会被压垮，内存爆掉）

// 更精细的写法：对 channel 生效 vs 对 consumer 生效
channel.basicQos(0, 10, false);   // (prefetchSize, prefetchCount, global)`

const dlxConfig = `// 1. 声明死信交换机与死信队列
channel.exchangeDeclare("dlx.exchange", "direct", true);        // durable = true
channel.queueDeclare("dlq.order", true, false, false, null);
channel.queueBind("dlq.order", "dlx.exchange", "order.dead");

// 2. 声明业务队列时，通过参数指定它的死信交换机
Map<String, Object> args = new HashMap<>();
args.put("x-dead-letter-exchange", "dlx.exchange");   // 死信往哪送
args.put("x-dead-letter-routing-key", "order.dead");  // 转发时用什么 routing key
args.put("x-message-ttl", 1800000);                   // 队列级 TTL：30 分钟
args.put("x-max-length", 100000);                     // 最多存 10 万条
channel.queueDeclare("order.delay", true, false, false, args);

// 3. 之后凡是：被 nack 且 requeue=false / TTL 到期 / 队列超长被挤出的消息，
//    都会自动经 dlx.exchange 进入 dlq.order，一条都不会凭空消失。`

const delayQueueFlow = `【方案：TTL + DLX 实现订单 30 分钟未支付自动取消】

  用户下单
     │
     ▼
  ┌──────────────────────────────────────────────┐
  │ 业务队列 order.delay                          │
  │   x-message-ttl        = 1800000 (30 分钟)    │
  │   x-dead-letter-exchange = dlx.exchange       │
  │                                               │
  │  [msg: order_1001]  ← 静静躺着 30 分钟         │
  └──────────────────────────────────────────────┘
     │ 30 分钟后 TTL 到期 → 自动变成死信被转发
     ▼
  ┌──────────────────────────────────────────────┐
  │ dlx.exchange (direct)  ──binding──▶ dlq.order │
  └──────────────────────────────────────────────┘
     │
     ▼
  取消服务消费 dlq.order
     ├─ 查一下订单现在的状态
     ├─ 如果还是「待支付」→ 执行取消 + 释放库存
     └─ 如果已经「已支付」→ 什么都不做（消息直接丢弃）

注意最后一步：TTL 到期的消息「不代表订单一定没付款」，
用户很可能在第 29 分钟付了款。所以消费端必须「先查状态再决定」。`

const routingDemo = `// ============ 1. topic 通配符匹配算法 ============
function matchTopic(pattern, key) {
  const p = pattern.split('.')
  const k = key.split('.')
  function dfs(i, j) {
    if (i === p.length) return j === k.length
    if (p[i] === '#') {
      // # 可以吞掉 0 ~ N 个单词，逐个尝试
      for (let skip = 0; skip <= k.length - j; skip++) {
        if (dfs(i + 1, j + skip)) return true
      }
      return false
    }
    if (j >= k.length) return false
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1)
    return false
  }
  return dfs(0, 0)
}

// 先验证一下通配符规则
log('===== topic 通配符自测 =====')
const cases = [
  ['order.#', 'order', true],
  ['order.#', 'order.paid', true],
  ['order.#', 'order.item.added', true],
  ['order.*', 'order.paid', true],
  ['order.*', 'order.item.added', false],
  ['order.*.paid', 'order.wechat.paid', true],
  ['order.*.paid', 'order.paid', false],
]
for (const c of cases) {
  const got = matchTopic(c[0], c[1])
  log('  pattern=' + c[0] + '  key=' + c[1] + '  →  ' + got + '  期望 ' + c[2] +
      (got === c[2] ? '  ✅' : '  ❌'))
}
log('')

// ============ 2. 声明交换机与绑定关系 ============
const exchanges = {
  'order.direct': {
    type: 'direct',
    bindings: [
      { queue: 'q.finance',  key: 'order.paid' },
      { queue: 'q.refund',   key: 'order.refunded' },
    ],
  },
  'order.topic': {
    type: 'topic',
    bindings: [
      { queue: 'q.audit',    key: 'order.#' },      // 审计：要全部订单事件
      { queue: 'q.finance2', key: 'order.paid' },   // 财务：只要支付
      { queue: 'q.legacy',   key: 'order.*' },      // 老系统：只认两段式 key
    ],
  },
  'notify.fanout': {
    type: 'fanout',
    bindings: [
      { queue: 'q.sms' }, { queue: 'q.email' }, { queue: 'q.push' },
    ],
  },
}

// ============ 3. 路由函数 ============
function route(exchangeName, routingKey) {
  const ex = exchanges[exchangeName]
  if (!ex) return []
  return ex.bindings
    .filter(function (b) {
      if (ex.type === 'fanout') return true                 // 广播：忽略 key
      if (ex.type === 'direct') return b.key === routingKey // 精确相等
      return matchTopic(b.key, routingKey)                  // topic：通配匹配
    })
    .map(function (b) { return b.queue })
}

// ============ 4. 跑一个「订单事件」场景 ============
const routingKeys = ['order.created', 'order.paid', 'order.refunded', 'order.item.added']
for (const exName of ['order.direct', 'order.topic', 'notify.fanout']) {
  log('===== 交换机 ' + exName + '（' + exchanges[exName].type + '）=====')
  for (const key of routingKeys) {
    const hit = route(exName, key)
    log('  📨 ' + key + '  →  ' + (hit.length ? hit.join(' , ') : '（没有队列匹配，消息被丢弃）'))
  }
  log('')
}

// ============ 5. 绑定关系总览 ============
log('===== 最终每个队列收到哪些消息 =====')
for (const exName of Object.keys(exchanges)) {
  for (const b of exchanges[exName].bindings) {
    const received = routingKeys.filter(function (k) { return route(exName, k).indexOf(b.queue) >= 0 })
    log('  ' + b.queue + '（绑定 ' + exName + ' : ' + (b.key || '(fanout 忽略 key)') + '）')
    log('      → 收到 ' + received.length + ' 条：' + (received.join(', ') || '无'))
  }
}
log('')
logSuccess('topic 交换机的价值：一次投递，多个下游按自己的粒度订阅，生产者完全不用改')`

const dlxDemo = `// ================= 模拟 RabbitMQ 的重试与死信流程 =================
const MAIN_QUEUE = ['order-1001', 'order-BAD-1002', 'order-1003', 'order-BAD-1004', 'order-1005']
const DEAD_LETTER_QUEUE = []
const MAX_RETRY = 3
let processed = 0

// 业务处理：订单号里带 BAD 的永远会失败（模拟"毒消息"）
function process(msg) {
  return msg.indexOf('BAD') < 0
}

log('主队列初始消息：[' + MAIN_QUEUE.join(', ') + ']')
log('重试上限：' + MAX_RETRY + ' 次，超过就 nack(requeue=false) → DLX')
log('')

for (const msg of MAIN_QUEUE) {
  log('📥 消费者拿到 ' + msg)
  let attempt = 0
  let ok = false

  while (attempt < MAX_RETRY && !ok) {
    attempt++
    ok = process(msg)
    if (ok) {
      log('   ✅ 第 ' + attempt + ' 次处理成功 → basic_ack → 消息从队列删除')
      processed++
    } else {
      log('   ❌ 第 ' + attempt + ' 次处理失败（业务异常）')
    }
  }

  if (!ok) {
    log('   💀 重试 ' + MAX_RETRY + ' 次仍然失败 → basic_nack(requeue=false)')
    log('      → 经 dlx.exchange 进入死信队列')
    DEAD_LETTER_QUEUE.push(msg)
  }
  log('')
}

log('===== 最终结果 =====')
log('正常处理成功：' + processed + ' 条')
log('进入死信队列：' + DEAD_LETTER_QUEUE.length + ' 条 → [' + DEAD_LETTER_QUEUE.join(', ') + ']')
log('')
log('关键：主队列已经清空了，后面的 order-1003 / order-1005 没有被毒消息堵住')
log('')
logSuccess('死信队列 = 失败消息的回收站。有它，你才知道"到底失败了哪些、为什么失败"')
log('运维可以：从 DLQ 捞出来人工排查 → 修复 bug → 重新投递回主队列做补偿')`
</script>
