<template>
  <div>
    <h1 class="page-title">MQ 通用模型</h1>
    <p class="page-subtitle">不管 Kafka 还是 RabbitMQ，都是同一套骨架 —— 先把通用语言学会</p>

    <!-- ===== 核心角色 ===== -->
    <h2 class="section-title">🎭 核心角色：六个名词</h2>
    <div class="section-content">
      <p>各家 MQ 的术语略有差异，但抽象下来就是下面这几个角色。先记住它们，后面看 Kafka
      和 RabbitMQ 就不会晕。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>角色</th><th>英文</th><th>一句话职责</th><th>类比</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>生产者</strong></td><td>Producer</td><td>往 MQ 里写消息的一方</td><td>寄件人</td></tr>
        <tr><td><strong>服务端</strong></td><td>Broker</td><td>存消息、管队列、应答收发的中间件进程</td><td>快递驿站</td></tr>
        <tr><td><strong>消费者</strong></td><td>Consumer</td><td>从 MQ 里取消息并处理的一方</td><td>收件人</td></tr>
        <tr><td><strong>主题</strong></td><td>Topic</td><td>消息的逻辑分类，比如 <code>order.created</code></td><td>按品类分的货架</td></tr>
        <tr><td><strong>队列</strong></td><td>Queue</td><td>真正存放消息的容器（RabbitMQ 里 Queue 才是实体）</td><td>具体的储物格</td></tr>
        <tr><td><strong>消息</strong></td><td>Message</td><td>一条数据，通常 = 消息头 + 一段 JSON 体</td><td>包裹本身</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ messageShape }}</pre>

    <div class="highlight-box">
      <strong>💡 关键认知：</strong>生产者和消费者<strong>都不知道对方是谁</strong>。
      生产者只知道"我往 <code>order.created</code> 发了一条消息"，
      消费者只知道"我订阅了 <code>order.created</code>"。
      这种"只认主题、不认人"的设计，就是解耦的全部秘密。
    </div>

    <!-- ===== 两种消费模型 ===== -->
    <h2 class="section-title">🔀 两种消费模型：点对点 vs 发布订阅</h2>
    <div class="section-content">
      <p>同样是"发一条消息"，它到底该被<strong>一个人拿到</strong>还是<strong>所有人各拿一份</strong>？
      这是 MQ 最基础的分叉。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 160"
        role="img"
        aria-label="点对点模型：Producer 通过 Queue 到 Consumer A，一条消息只被一个消费者拿到"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="mq-p2p-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="160" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <path
          v-for="(node, i) in p2pNodes.slice(0, -1)"
          :key="'p2p-arrow-' + node.title"
          :d="modelArrow(p2pNodes, i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#mq-p2p-arrow)"
        />
        <g v-for="node in p2pNodes" :key="'p2p-' + node.title">
          <rect
            :x="node.x"
            y="36"
            width="270"
            height="88"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 20"
            y="68"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15.5"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            y="94"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 160"
        role="img"
        aria-label="发布订阅模型：Producer 通过 Topic 到订阅者 A、B、C，每人各拿一份"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="mq-pubsub-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="160" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <path
          v-for="(node, i) in pubsubNodes.slice(0, -1)"
          :key="'pubsub-arrow-' + node.title"
          :d="modelArrow(pubsubNodes, i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#mq-pubsub-arrow)"
        />
        <g v-for="node in pubsubNodes" :key="'pubsub-' + node.title">
          <rect
            :x="node.x"
            y="36"
            width="270"
            height="88"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 20"
            y="68"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15.5"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            y="94"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模型</th><th>英文</th><th>语义</th><th>典型实现</th><th>业务例子</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>点对点</strong></td><td>Point-to-Point</td><td>一条消息只被<strong>一个</strong>消费者消费，消费完删除</td><td>RabbitMQ 的 Queue（无多队列绑定）</td><td>任务分发：10 个 worker 抢一个队列里的任务</td></tr>
        <tr><td><strong>发布订阅</strong></td><td>Pub/Sub</td><td>一条消息被<strong>每个订阅者</strong>各拿一份</td><td>Kafka 的 Consumer Group、RabbitMQ 的 fanout</td><td>订单创建：库存、积分、通知服务都要知道</td></tr>
      </tbody>
    </table>

    <!-- ===== Push vs Pull ===== -->
    <h2 class="section-title">📤 推（Push） vs 拉（Pull）</h2>
    <div class="section-content">
      <p>消息是 Broker 主动塞给消费者（推），还是消费者主动来要（拉）？这决定了
      <strong>谁掌握节奏</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>推 Push</th><th>拉 Pull</th></tr>
      </thead>
      <tbody>
        <tr><td>实时性</td><td>好，消息一到立刻送达</td><td>取决于拉取频率，会有轮询空转</td></tr>
        <tr><td>消费者压力</td><td><strong>容易被打垮</strong>：Broker 不知道你处理得过来吗</td><td>消费者按自己的处理能力拉，天然背压</td></tr>
        <tr><td>批量能力</td><td>差，一条一条推</td><td>好，一次拉一批，吞吐高</td></tr>
        <tr><td>主流实现</td><td>RabbitMQ 的 <code>basic.consume</code> 推送模式</td><td>Kafka 原生是拉；RabbitMQ 也可以用 <code>basic.get</code> 拉</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 反直觉的真相：</strong>Kafka 官方在 0.9 版本之后<strong>彻底去掉了 Push 模式</strong>，
      只保留 Pull。原因就是"推"会让 Broker 变成瓶颈：它得给每个消费者维护推送窗口，
      消费者一慢就雪崩。而"拉"虽然有空轮询的问题，但用长轮询（long poll）就解决了。
      <strong>所以主流其实都是拉。</strong>
    </div>

    <!-- ===== 两种存储模型 ===== -->
    <h2 class="section-title">💾 两种存储模型（本节最关键）</h2>
    <div class="section-content">
      <p>这是 Kafka 和传统 MQ 的<strong>根本分野</strong>，也直接决定了"能不能重复消费""能不能回溯"。</p>
    </div>

    <pre class="code-block">{{ storageModels }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>队列模型（RabbitMQ / 传统 MQ）</th><th>日志模型（Kafka）</th></tr>
      </thead>
      <tbody>
        <tr><td>消费后消息</td><td><strong>删除</strong>（ack 后出队）</td><td><strong>保留</strong>到过期或压缩</td></tr>
        <tr><td>重复消费</td><td>不行，消息已经没了</td><td>可以，把 offset 往回挪就行</td></tr>
        <tr><td>历史回溯</td><td>不支持</td><td>支持，换个消费组从头读</td></tr>
        <tr><td>多下游消费同一批数据</td><td>要绑多个队列，各存一份</td><td>天然支持，各消费组维护自己的 offset</td></tr>
        <tr><td>堆积能力</td><td>弱，堆积压内存/磁盘但结构不擅长</td><td>强，顺序追加写，天生适合堆积</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 一句话记住：</strong>队列模型是"<strong>传送带</strong>"，东西拿走了就没了；
      日志模型是"<strong>录像带</strong>"，录像一直在那，谁想回看就调进度条（offset）。
    </div>

    <!-- ===== 消费组 ===== -->
    <h2 class="section-title">👥 消费组 Consumer Group</h2>
    <div class="section-content">
      <p>消费组是"<strong>我全都要，但我不想重复干活</strong>"的解法，一句话概括规则：</p>
      <p><strong>组内分摊，组间各拿一份。</strong></p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 240"
        role="img"
        aria-label="消费组：一个 Topic 的 3 个分区同时被消费组 A（组内分摊）和消费组 B（独立一份）消费"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="mq-group-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="240" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <path
          v-for="(link, i) in consumerGroupLinks"
          :key="'group-arrow-' + i"
          :d="groupLinkPath(link.y)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#mq-group-arrow)"
        />
        <g v-for="node in consumerGroupNodes" :key="'group-' + node.title">
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.w"
            :height="node.h"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.4"
          />
          <text
            :x="node.x + 20"
            :y="node.y + 28"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15.5"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            :y="node.y + 54"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ groupExample }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 最常踩的坑：</strong>消费者数量 <strong>&gt;</strong> 分区数时，
      多出来的消费者会<strong>完全空转</strong>。因为 Kafka 里"一个分区同一时刻只能被组内一个消费者消费"。
      所以想靠加消费者提升消费能力，必须<strong>先扩分区</strong>。
    </div>

    <!-- ===== 三大难题 ===== -->
    <h2 class="section-title">🧨 MQ 三大难题总览</h2>
    <div class="section-content">
      <p>用上 MQ 的那一刻，你就同时签下了三个"售后问题"的合同。第④页会逐个击破，
      这里先建立心理预期。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>难题</th><th>为什么会出现</th><th>核心对策（详见第④页）</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>消息会不会丢？</strong></td><td>生产端发失败、Broker 没落盘、消费端提前 ack</td><td>确认机制 + 副本 + 手动 ack</td></tr>
        <tr><td><strong>消息会不会重复？</strong></td><td>超时重试、rebalance、ack 丢失导致重投</td><td>幂等消费（唯一索引 / 去重表 / SETNX）</td></tr>
        <tr><td><strong>顺序还保得住吗？</strong></td><td>多分区、多消费者并发处理</td><td>同 key 同分区 + 单线程消费</td></tr>
      </tbody>
    </table>

    <!-- ===== 削峰量化 ===== -->
    <h2 class="section-title">📊 削峰填谷的量化账</h2>
    <div class="section-content">
      <p>秒杀场景：瞬时 <strong>10 万 QPS</strong> 持续 1 秒，之后回落到 1000 QPS。
      后端单机处理能力 1000 QPS。算一笔账看看差别有多大。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>后端瞬时压力</th><th>要几台机器</th><th>用户响应时间</th><th>结果</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>不用 MQ</strong></td><td>10 万 QPS</td><td>100 台（按峰值买）</td><td>直接超时/502</td><td>数据库被打崩，机器 99% 时间闲置</td></tr>
        <tr><td><strong>用 MQ</strong></td><td>恒定 1000 QPS</td><td>2 台（1 主 1 备）</td><td>大部分用户 0.1~10 秒内完成，少数排队更久</td><td>10 万条消息 100 秒消化完，系统不崩</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 代价交换：</strong>削峰的本质是<strong>用"部分用户的等待时间"换取"系统不崩"</strong>。
      10 万条消息、消费能力 1000/s，全部消化完需要 100 秒 —— 排最后的用户等 100 秒。
      业务上通常可以接受（用户看到"排队中"），但如果不能接受，就得做<strong>限流 + 快速失败</strong>。
    </div>

    <!-- ===== 家族速览 ===== -->
    <h2 class="section-title">👨‍👩‍👧‍👦 消息中间件家族速览</h2>

    <table class="data-table">
      <thead>
        <tr><th>产品</th><th>出身</th><th>一句话定位</th><th>典型用户</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>Kafka</strong></td><td>LinkedIn → Apache</td><td>高吞吐分布式提交日志，流平台的事实标准</td><td>LinkedIn、Uber、Netflix、几乎所有大厂</td></tr>
        <tr><td><strong>RabbitMQ</strong></td><td>Rabbit Technologies → VMware</td><td>基于 AMQP 的灵活路由消息代理，功能最全</td><td>中小型业务系统、金融、电信</td></tr>
        <tr><td><strong>RocketMQ</strong></td><td>阿里巴巴 → Apache</td><td>Java 生态、事务消息 + 延迟消息开箱即用</td><td>阿里、京东、大部分国内电商</td></tr>
        <tr><td><strong>Pulsar</strong></td><td>Yahoo → Apache</td><td>云原生、存算分离（Broker + BookKeeper），多租户</td><td>雅虎、腾讯部分业务、云厂商</td></tr>
        <tr><td><strong>NSQ</strong></td><td>bitly → 社区</td><td>Go 写的极简分布式队列，部署比 Kafka 简单得多</td><td>中小规模、想快速上手的团队</td></tr>
      </tbody>
    </table>

    <!-- ===== 旗舰 sim 1 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 一：手写一个迷你 MQ</h2>
    <div class="section-content">
      <p>现在我们把 Broker、Producer、Consumer、消费组、发布订阅全部实现一遍。
      代码不长，但 MQ 的全部核心语义都在里面了。点运行看看：</p>
    </div>

    <CodeRunner :initial-code="miniMqDemo" />

    <div class="highlight-box">
      <strong>💡 注意两个细节：</strong>
      <br/>· <code>logs[topic]</code> 只追加、<strong>从不删除</strong> —— 这就是日志模型；
      <br/>· offset 记在<strong>"主题 + 消费组"</strong>这个维度上，所以不同消费组能各读各的、互不干扰。
    </div>

    <!-- ===== 旗舰 sim 2 ===== -->
    <h2 class="section-title">🛠️ 旗舰 Sim 二：削峰填谷到底怎么运作</h2>
    <div class="section-content">
      <p>生产者瞬时推 100 条，消费者每秒只能处理 10 条。看看队列长度是怎么变化的：</p>
    </div>

    <CodeRunner :initial-code="peakShavingDemo" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 应用场景</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>谁生产</th><th>谁消费</th><th>用 MQ 解决什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>日志采集</strong></td><td>各服务节点的 Filebeat</td><td>Logstash → Elasticsearch</td><td>削峰 + 解耦，机器扩缩容不影响下游</td></tr>
        <tr><td><strong>用户行为埋点</strong></td><td>Web / App 上报网关</td><td>Flink 实时计算 → ClickHouse</td><td>超高吞吐写入，按用户 ID 保序</td></tr>
        <tr><td><strong>异步任务</strong></td><td>业务服务</td><td>Worker 集群</td><td>耗时任务（导报表、发邮件）不阻塞主流程</td></tr>
        <tr><td><strong>事件驱动微服务</strong></td><td>订单 / 支付服务</td><td>库存 / 积分 / 通知服务</td><td>解耦，新服务接入不用改上游</td></tr>
        <tr><td><strong>CDC 数据同步</strong></td><td>Canal / Debezium 抓 binlog</td><td>数据仓库 / 缓存刷新</td><td>数据库变更实时同步，不用双写</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><br/>
      角色六件套 —— <strong>生产者、Broker、消费者、Topic、Queue、Message</strong>；<br/>
      消费两模型 —— <strong>Queue 抢一条，Topic 人手一份</strong>；<br/>
      存储两模型 —— <strong>队列是传送带（拿了就没），日志是录像带（随时回看）</strong>；<br/>
      消费组 —— <strong>组内分摊，组间各拿一份，消费者多于分区就空转</strong>；<br/>
      三大难题 —— <strong>丢、重、序</strong>，第④页见。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 点对点模型：Producer → Queue → Consumer A
const p2pNodes = [
  { title: 'Producer', desc: '生产者', x: 36, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { title: 'Queue', desc: '点对点：一条消息只给一个人', x: 345, color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { title: 'Consumer A', desc: '只有一个人拿到', x: 654, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
]

// 发布订阅模型：Producer → Topic → 订阅者 A / B / C
const pubsubNodes = [
  { title: 'Producer', desc: '生产者', x: 36, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { title: 'Topic', desc: '发布订阅：每个订阅者各拿一份', x: 345, color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { title: '订阅者 A / B / C', desc: '每人各拿一份', x: 654, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
]

const modelArrow = (nodes: { x: number }[], i: number) => {
  const from = nodes[i].x + 272
  const to = nodes[i + 1].x - 2
  return 'M ' + from + ' 80 L ' + to + ' 80'
}

// 消费组：一个 Topic 分给两个消费组
const consumerGroupNodes = [
  { title: 'Topic', desc: '3 个分区', x: 40, y: 80, w: 250, h: 80, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { title: '消费组 A', desc: 'c1 / c2 / c3 分摊 3 个分区', x: 640, y: 24, w: 280, h: 72, color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { title: '消费组 B', desc: '自己再独立消费一份', x: 640, y: 144, w: 280, h: 72, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
]

const consumerGroupLinks = [{ y: 60 }, { y: 180 }]

const groupLinkPath = (y: number) =>
  'M 290 120 C 430 120, 500 ' + y + ', 636 ' + y

const messageShape = `// 一条消息长什么样（以 JSON 为例）
{
  "topic": "order.created",          // 主题：往哪儿发
  "key": "order_1001",               // 分区键：决定去哪个分区（Kafka 用）
  "headers": {                       // 消息头：元数据
    "traceId": "a1b2c3d4",           // 全链路追踪 ID
    "retryCount": 0,
    "contentType": "application/json"
  },
  "body": {                          // 消息体：真正的业务数据
    "orderId": 1001,
    "userId": "u_88",
    "amount": 19900,
    "createdAt": "2026-09-10T10:00:00Z"
  }
}`

const storageModels = `【队列模型】RabbitMQ / 传统 MQ
  Producer ──▶  [ msg1 | msg2 | msg3 ]  ──▶  Consumer
                        ▲
                   消费者 ack 后，消息从队列里删除

  → 消息是一次性的：消费完就没了
  → 想重新消费？没门，只能让生产者重发


【日志模型】Kafka
  Producer ──▶  分区日志（只追加，永不因消费而删除）
                offset:  0      1      2      3      4      5
                        [msg1] [msg2] [msg3] [msg4] [msg5] [msg6]

  消费组 A 的 offset = 4  ──▶ 下次从 offset 4 开始读
  消费组 B 的 offset = 1  ──▶ 两个组互不影响，各读各的

  → 消息是"录像"：读完还在，可以倒回去重读
  → 多个消费组天然能消费同一批数据`

const groupExample = `Topic: order.created（3 个分区）

消费组：order-service（订单服务）
  ├─ 消费者 c1  ←→  分区 0
  ├─ 消费者 c2  ←→  分区 1
  └─ 消费者 c3  ←→  分区 2
  ⇒ 3 个消费者分摊，每条消息只被处理一次

消费组：data-warehouse（数仓）
  ├─ 消费者 d1  ←→  分区 0 + 1
  └─ 消费者 d2  ←→  分区 2
  ⇒ 自己维护一套 offset，把同样的数据又消费了一遍

消费组：monitor（监控）
  └─ 消费者 m1  ←→  分区 0 + 1 + 2
  ⇒ 单消费者也能读全量`

const miniMqDemo = `// ============ 手写一个迷你 MQ Broker ============
function createBroker() {
  const logs = {}     // topic -> 消息数组（只追加，不删除）
  const offsets = {}  // "topic/group" -> 下一条要读的位置
  const members = {}  // "topic/group" -> 消费者列表

  return {
    declareTopic(topic) {
      if (!logs[topic]) { logs[topic] = []; offsets[topic] = {}; members[topic] = {} }
    },
    // 消费者订阅：加入某个消费组
    subscribe(topic, group, consumerId) {
      this.declareTopic(topic)
      if (!members[topic][group]) { members[topic][group] = []; offsets[topic][group] = 0 }
      members[topic][group].push(consumerId)
    },
    // 生产者发消息：追加到日志末尾，返回 offset
    produce(topic, value) {
      this.declareTopic(topic)
      logs[topic].push(value)
      return logs[topic].length - 1
    },
    // 消费者拉消息：同一个组共享一个 offset → 天然"组内分摊"
    poll(topic, group, consumerId) {
      const msgs = logs[topic] || []
      const pos = offsets[topic][group]
      if (pos >= msgs.length) return null
      offsets[topic][group] = pos + 1
      return { offset: pos, value: msgs[pos], consumer: consumerId }
    },
    // 积压量 = 日志长度 - 已读位置
    lag(topic, group) { return (logs[topic] || []).length - offsets[topic][group] }
  }
}

// ============ 用起来 ============
const broker = createBroker()
const TOPIC = 'order.created'

// 两个消费组各自订阅
broker.subscribe(TOPIC, 'order-service', 'c1')
broker.subscribe(TOPIC, 'order-service', 'c2')
broker.subscribe(TOPIC, 'data-warehouse', 'dw1')

// 生产者发 6 条消息
for (let i = 1; i <= 6; i++) {
  const off = broker.produce(TOPIC, 'order-' + (1000 + i))
  log('📤 生产 order-' + (1000 + i) + ' → offset=' + off)
}
log('')

// ---- 消费组 order-service：c1、c2 轮流拿，组内分摊 ----
log('===== 消费组 order-service（2 个消费者分摊）=====')
let msg
let turn = 0
while ((msg = broker.poll(TOPIC, 'order-service', turn % 2 === 0 ? 'c1' : 'c2'))) {
  log('  [' + msg.consumer + '] 拿到 ' + msg.value + ' (offset=' + msg.offset + ')')
  turn++
}
log('  order-service 处理完，lag = ' + broker.lag(TOPIC, 'order-service'))
log('')

// ---- 消费组 data-warehouse：自己从头读一遍 ----
log('===== 消费组 data-warehouse（独立 offset，全量重读）=====')
while ((msg = broker.poll(TOPIC, 'data-warehouse', 'dw1'))) {
  log('  [' + msg.consumer + '] 拿到 ' + msg.value + ' (offset=' + msg.offset + ')')
}
log('  data-warehouse 处理完，lag = ' + broker.lag(TOPIC, 'data-warehouse'))
log('')

log('日志里现存消息数 = ' + 6 + '（一条都没删，两个组都读完了）')
logSuccess('组内分摊 → 每条只被处理一次；组间各拿一份 → 每个下游都能拿到全量')`

const peakShavingDemo = `// ===== 削峰填谷：队列当缓冲池 =====
const queue = []
const BURST = 100          // 秒杀瞬间涌入 100 条
const SPEED = 10           // 后端每秒只能处理 10 条

// 第 0 秒：生产者瞬间把 100 条推入队列
for (let i = 1; i <= BURST; i++) queue.push('order-' + i)
log('⚡ 秒杀开始：瞬间涌入 ' + BURST + ' 条请求，全部进 MQ 排队')
log('   后端消费能力：' + SPEED + ' 条/秒（恒定，不会被压垮）')
log('')

let second = 0
let peakBacklog = queue.length
while (queue.length > 0) {
  second++
  const take = Math.min(SPEED, queue.length)   // 后端一次只拿得动这么多
  for (let i = 0; i < take; i++) queue.shift()
  log('第 ' + String(second).padStart(2, ' ') + ' 秒：消费 ' + String(take).padStart(2, ' ') +
      ' 条，队列剩余 ' + String(queue.length).padStart(3, ' ') + ' 条')
}

log('')
log('峰值积压 = ' + peakBacklog + ' 条，但后端压力始终是 ' + SPEED + ' 条/秒')
log('最后一条消息等待了 ' + second + ' 秒才被处理')
logSuccess('削峰的本质：用「排队等待」换「系统不崩」')
log('')
log('对比：如果没有 MQ，这 100 条会同一瞬间打到数据库上，')
log('      数据库连接池直接耗尽 → 大量请求 502，甚至连正常请求也一起挂掉。')`
</script>
