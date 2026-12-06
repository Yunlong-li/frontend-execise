<template>
  <div>
    <h1 class="page-title">⑨ 拆分策略与反模式</h1>
    <p class="page-subtitle">演进不是推倒重来 —— 用绞杀者模式和安全网，把风险切成一小步一小步</p>

    <h2 class="section-title">🌿 绞杀者模式：不重写，逐步替换</h2>
    <div class="section-content">
      <p><strong>绞杀者模式（Strangler Fig）</strong>的名字来自热带雨林：藤蔓绕着老树生长，
      等它足够强壮，老树被逐渐取代。落到系统上就是：<strong>新服务一点点接管旧系统的功能，
      两者长期共存，直到旧系统没有流量，再下线</strong>。</p>
      <p>它和「大爆炸重写」的关键区别是：任何时刻系统都在正常工作，
      每一步都可以回滚，风险被切成很多个小步骤。老系统越复杂，这个差别越致命 ——
      一次性重写往往低估了那些「没人记得为什么这么写」的隐性规则。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box fulfilled">旧系统<br />承载 100%</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">新旧共存<br />按比例切流</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">新系统<br />承载 100%</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">旧系统<br />下线</div>
    </div>

    <h2 class="section-title">🧪 迁移安全网：没有对拍，不要切流</h2>
    <div class="section-content">
      <p>绞杀者能成立，靠的是一整套「验证新实现和旧实现一致」的手段：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>手段</th><th>做法</th><th>解决的问题</th></tr>
      </thead>
      <tbody>
        <tr><td>防腐层 ACL</td><td>新旧系统之间加一层适配，隔离模型差异</td><td>老系统模型不直接污染新服务</td></tr>
        <tr><td>双写</td><td>一段时间内同时写新旧两套，对比结果</td><td>验证写路径一致，便于回滚</td></tr>
        <tr><td>影子流量</td><td>把真实请求复制一份给新系统，只观察不返回</td><td>用生产流量验证，不影响用户</td></tr>
        <tr><td>对拍 / Diff</td><td>同一输入分别跑新旧实现，比较输出</td><td>发现行为差异，量化差异率</td></tr>
        <tr><td>灰度切流</td><td>1% → 10% → 50% → 100% 逐步放量</td><td>把故障影响面限制在小范围</td></tr>
        <tr><td>一键回滚</td><td>保留旧路径，切流开关可随时退回</td><td>出问题时分钟级恢复</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 最危险的一步是「第一次切流」：</strong>切之前必须用影子流量跑过足够多的真实场景，
      并把差异率压到可接受范围。差异率没达标就切，等于拿用户做测试。
    </div>

    <h2 class="section-title">👥 团队拓扑：拆服务之前先拆组织</h2>
    <div class="section-content">
      <p>架构跟着组织走（康威定律）。微服务落地时常见的四类团队：</p>
      <p><strong>业务团队</strong>端到端负责一个业务域（含前后端、数据、on-call）；
      <strong>平台团队</strong>提供部署、监控、消息、网关等自助能力；
      <strong>赋能团队</strong>短期帮业务团队补齐能力（比如教他们做可观测性）；
      <strong>复杂子系统团队</strong>负责需要专门知识的组件（如搜索、推荐引擎）。</p>
      <p>如果服务拆了，但平台能力和团队 owner 没跟上，业务团队会被运维压垮 ——
      这也是很多微服务落地失败的真实原因。</p>
    </div>

    <h2 class="section-title">🕳️ 反模式：这些坑几乎每个团队都会踩</h2>
    <div class="section-content">
      <p><strong>① 分布式单体</strong>：拆了进程，却共享数据库、同步串调用、必须一起发布。
      它比单体更糟：既没有单体的简单，又多了分布式的不可靠。</p>
      <p><strong>② 纳米服务</strong>：为了「小」把服务拆得过细，一次请求跨十几个服务，
      网络开销、故障点、运维成本一起爆炸。服务边界应该由业务能力决定，不是代码行数。</p>
      <p><strong>③ 共享数据库</strong>：多个服务直接读写同一张表，schema 一变全体受影响，
      数据所有权形同虚设。</p>
      <p><strong>④ 大爆炸重写</strong>：停掉老系统，花半年重写一个新系统再上线。需求在变、隐性规则丢失、
      上线前无法验证 —— 失败率极高。</p>
      <p><strong>⑤ 简历驱动设计</strong>：为了用上某个新技术而引入它，而不是因为业务真的需要。
      技术选型的第一依据永远是问题，不是热度。</p>
      <p><strong>⑥ 没有可观测性就拆</strong>：服务一多，排障全靠猜。拆之前先把日志、指标、链路补齐。</p>
    </div>

    <h2 class="section-title">🧭 决策清单：什么时候先别演进</h2>
    <div class="section-content">
      <p>面试里最能体现判断力的，不是「遇到问题就拆」，而是知道<strong>先做更便宜的事</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>观察到的现象</th><th>先做什么（通常比拆架构更划算）</th></tr>
      </thead>
      <tbody>
        <tr><td>接口慢、数据库压力大</td><td>索引、SQL 改写、缓存、读写分离</td></tr>
        <tr><td>代码乱、新人上手慢</td><td>模块化、分层、代码规范、文档</td></tr>
        <tr><td>发布慢但团队小</td><td>CI/CD 自动化、构建缓存、灰度能力</td></tr>
        <tr><td>偶发故障难定位</td><td>日志、指标、链路追踪、告警</td></tr>
        <tr><td>团队边界不清</td><td>先调整组织与职责，再谈服务边界</td></tr>
        <tr><td>确实多团队互相阻塞</td><td>按业务边界拆分 + 绞杀者迁移</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">🚀 亲手跑一遍：绞杀者迁移如何被安全网拦住</h2>
    <div class="section-content">
      <p>计划按「低风险、读多写少」的顺序迁移 6 个模块。每次先接影子流量对拍，
      差异率 ≤ 1% 才灰度切流；超过阈值就回退，继续修。看看哪一步会被拦下。</p>
    </div>

    <CodeRunner :initial-code="stranglerMigration" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>搜索、商品、会员、优惠券、订单依次通过影子验证并切流；
      「通知」的差异率 1.2% 超过阈值，被安全网拦下，继续留在单体里修复。
      如果没有对拍和回退，这个差异会直接暴露给用户。
      <strong>绞杀者的价值不是快，而是每一步都可验证、可回滚。</strong>
    </div>

    <h2 class="section-title">💬 面试视角：老系统怎么演进？为什么不重写？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先否定大爆炸重写（风险、隐性规则、无法验证），
      再给绞杀者路径（按业务切、新旧共存、逐步切流），最后讲安全网（影子流量、对拍、灰度、回滚）。</p>
      <p><strong>场景示例：</strong>「我不会停掉老系统重写。我的做法是先选一个边界清晰、风险低的模块，
      在新服务里实现一份，用影子流量和老系统对拍；差异率达标后按 1%→10%→50%→100% 灰度切流，
      随时保留回滚开关。一个模块稳定运行一段时间，再迁下一个。
      这样任何时刻系统都在正常工作，风险被切成很多小步。」</p>
      <p><strong>避雷：</strong>不要说「重写一遍更快更干净」—— 面试官会追问隐性规则和上线风险；
      也不要说「拆了就完事」，要讲迁移期间的新旧共存、数据同步和回滚。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>演进的正确姿势是「小步、可验证、可回滚」：
      绞杀者模式 + 防腐层 + 影子流量 + 对拍 + 灰度 + 回滚。
      下一章把整册串起来，变成面试里能说出口的答案。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const stranglerMigration = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const THRESHOLD = 1.0   // 影子流量差异率阈值（%）

// 按「低风险、读多写少」排序的迁移计划
const plan = [
  { name: '搜索', mismatch: 0.2 },
  { name: '商品', mismatch: 0.3 },
  { name: '会员', mismatch: 0.5 },
  { name: '优惠券', mismatch: 0.8 },
  { name: '通知', mismatch: 1.2 },
  { name: '订单', mismatch: 0.4 },
]

const migrated = []

log(pad('迭代', 8) + pad('模块', 10) + pad('影子差异率', 14) + pad('判定', 12) + '动作')
log('----------------------------------------------------------------------------')

for (let i = 0; i < plan.length; i++) {
  const m = plan[i]
  const pass = m.mismatch <= THRESHOLD
  let decision
  let action

  if (pass) {
    decision = '通过'
    action = '1% → 10% → 50% → 100% 灰度切流'
    migrated.push(m.name)
  } else {
    decision = '超阈值'
    action = '回退到单体，继续修复后再验证'
  }

  log(pad('#' + (i + 1), 8) + pad(m.name, 10) + pad(m.mismatch + '%', 14) +
      pad(decision, 12) + action)
}

log('')
log('👉 已迁移到新服务：' + migrated.join('、'))
log('👉 仍留在单体：' + plan.filter(function (m) { return m.mismatch > THRESHOLD })
  .map(function (m) { return m.name }).join('、'))
log('👉 「通知」差异率 1.2% 被安全网拦下 —— 这是好事，不是失败。')
log('👉 每一步都保留回滚开关：出问题切回旧路径，用户几乎无感。')
log('👉 大爆炸重写没有这些中间状态，一旦上线出问题，只能整体回滚甚至停服。')
`
</script>
