<template>
  <div>
    <h1 class="page-title">⑩ 面试实战</h1>
    <p class="page-subtitle">把「我背过架构」变成「我做过判断」—— 包括如何诚实又有分量地讲你的简单架构</p>

    <h2 class="section-title">🎯 面试官在考什么</h2>
    <div class="section-content">
      <p>架构面试很少考「名词默写」。面试官真正想看的是四件事：</p>
      <p><strong>问题意识</strong>：你能不能从现象里认出瓶颈，而不是一上来就报方案；
      <strong>方案能力</strong>：你知道有哪些选项，分别解决什么；
      <strong>权衡能力</strong>：你能说清每个方案的代价，以及为什么在当前场景选它；
      <strong>落地能力</strong>：你知道怎么迁移、怎么验证、怎么回滚。</p>
      <p>所以答案的结构永远是：<strong>背景 → 瓶颈 → 方案 → 权衡 → 结果/复盘</strong>，
      而不是「微服务有注册中心、网关、熔断、限流、链路追踪……」。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 一个判断标准：</strong>如果你说出的每个方案都只有优点、没有代价，
      面试官会认为你只是背过名词。真正做过的人，一定会先讲「但是它也有 xxx 问题」。
    </div>

    <h2 class="section-title">🧭 通用答题框架：五步讲清一个架构决策</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="架构答题五步框架：背景、瓶颈、方案、权衡、结果与复盘"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line x1="52" :y1="answerY(0)" x2="52" :y2="answerY(answerSteps.length - 1)" stroke="#e2e8f0" stroke-width="3" />

        <g v-for="(step, i) in answerSteps" :key="step.num">
          <rect x="88" :y="answerY(i) - 31" width="832" height="62" rx="14" fill="#ffffff" stroke="#e2e8f0" stroke-width="1" />
          <rect x="88" :y="answerY(i) - 31" width="6" height="62" rx="3" fill="#4338ca" />
          <circle cx="52" :cy="answerY(i)" r="18" fill="#4338ca" />
          <text x="52" :y="answerY(i)" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-size="13" font-weight="700">{{ step.num }}</text>
          <text x="112" :y="answerY(i) - 9" dominant-baseline="central" fill="#3730a3" font-size="16" font-weight="700">{{ step.title }}</text>
          <text x="112" :y="answerY(i) + 14" dominant-baseline="central" fill="#475569" font-size="14">{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <h2 class="section-title">🗣️ 把你的「单服务 + Nginx + 数据库」讲出架构思维</h2>
    <div class="section-content">
      <p>你的真实架构不复杂，这不是短板；<strong>假装复杂才是短板</strong>。
      正确策略是：承认规模、展示判断、给出演进路径。面试官要的是「这个人能不能在约束下做对决策」，
      而不是「你司有没有几百个微服务」。</p>
    </div>

    <h3>30 秒版：先定调，不装大</h3>
    <div class="highlight-box">
      「我们公司目前是比较典型的单体：Nginx 托管前端并反向代理到一个应用服务，后端连一个 MySQL。
      规模不大，所以没有上微服务。我的架构工作主要是三件事：
      把单体内部的模块边界和发布流程理清；盯住数据库和接口的性能瓶颈；
      提前评估业务量上来后按什么顺序演进 —— 先缓存和读写分离，再按业务拆服务。
      我们的原则是不为了微服务而微服务。」
    </div>

    <h3>2 分钟版：用 STAR 讲一个真实的问题</h3>
    <div class="section-content">
      <p><strong>Situation：</strong>业务增长后，单个单体应用在高峰时接口变慢，多个团队一起发版也经常互相等待。</p>
      <p><strong>Task：</strong>我负责在不推翻现有系统的前提下，先提升稳定性和交付效率，并给出后续演进方案。</p>
      <p><strong>Action：</strong>我先用慢查询和监控定位瓶颈，确认是数据库读压力和少数热点接口；
      做了索引优化、缓存和读写分离评估，同时推动模块边界梳理和 CI/监控补齐；
      对需要拆的部分，先按业务边界做模块化，再用影子流量验证，避免一次性重写。</p>
      <p><strong>Result：</strong>高峰 P95 明显下降，发布等待减少，故障定位时间缩短；
      我也沉淀了一份「什么信号出现时拆什么」的演进清单，而不是拍脑袋上微服务。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 重要：</strong>上面是<strong>模板</strong>。请把 Action 和 Result 换成你真实做过的优化、排查和协作细节，
      <strong>不要编造没有发生过的项目</strong>。面试官追问细节时，真实经历才经得起三层深挖。
      哪怕只是「给慢查询加了索引、把报表改成异步」，也比虚构一套微服务体系可信得多。
    </div>

    <h3>被追问「架构这么简单，为什么叫架构师？」</h3>
    <div class="section-content">
      <p><strong>答题思路：</strong>不回避 title，也不夸大职责。把「架构师」翻译成<strong>具体职责</strong>：
      技术选型、边界划分、性能与稳定性、演进规划、跨团队技术决策。</p>
      <p><strong>场景示例：</strong>「我们公司规模不大，架构师 B 岗不是带一个大团队，
      而是负责技术方案和演进判断：比如这次数据库瓶颈，我要判断先加缓存还是先分表；
      多个团队发版冲突时，我要决定先模块化还是先拆服务；新功能引入中间件时，我要评估运维成本。
      系统简不代表决策简单 —— 小公司更需要有人判断『现在不该做什么』。」</p>
      <p><strong>避雷：</strong>不要说「我们其实没什么架构」—— 这会否定你自己的岗位价值；
      也不要硬吹成大规模分布式。诚实 + 具体职责 + 判断依据，是最稳的组合。</p>
    </div>

    <h2 class="section-title">💬 高频 10 问速答</h2>
    <div class="section-content">
      <p>每题按「一句话 → 展开 → 避雷」组织。面试时先给一句话，面试官追问再展开。</p>
    </div>

    <h3>Q1：为什么要用微服务？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>为了让多团队能独立开发、独立部署、独立伸缩，并隔离故障 —— 不是因为它先进。</p>
      <p><strong>展开：</strong>单体在团队变大后会出现发布耦合、故障扩散、伸缩不匹配。微服务按业务边界拆开，
      每个服务有独立发布和私有数据，团队可以自治；代价是分布式调用、事务、可观测性和运维复杂度。</p>
      <p><strong>避雷：</strong>不要答「微服务性能更好」—— 通常更差；也不要说「大公司都用」。</p>
    </div>

    <h3>Q2：微服务怎么拆分？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>按限界上下文/业务能力拆，不按表拆、不按代码行数拆。</p>
      <p><strong>展开：</strong>先做领域建模，看同一概念在不同上下文里含义是否不同；再用「能否独立部署、数据是否私有」检验边界；
      最后让团队边界与服务边界对齐。拆完用 API 和领域事件处理跨服务协作。</p>
      <p><strong>避雷：</strong>不要一上来就说「按功能模块拆」，要能说出边界判定标准。</p>
    </div>

    <h3>Q3：你们公司架构这么简单，为什么写架构师？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>架构师的职责是判断和取舍，不是系统规模本身。</p>
      <p><strong>展开：</strong>我负责技术选型、模块边界、性能与稳定性、演进路线和跨团队技术决策。
      系统简单时，最重要的能力是判断「现在不该做什么」，比如不盲目上微服务、先做缓存和模块化。</p>
      <p><strong>避雷：</strong>不要贬低自己的系统，也不要虚构大规模经验。</p>
    </div>

    <h3>Q4：单体架构是不是过时了？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>没有过时，只有匹不匹配。小团队、事务密集、发布节奏一致时，单体往往更优。</p>
      <p><strong>展开：</strong>单体的优势是事务简单、部署简单、调试简单；局限是发布耦合、整体扩容、故障不隔离。
      很多「单体问题」其实可以先通过模块化、缓存、CI/CD 解决，不必拆服务。</p>
      <p><strong>避雷：</strong>不要为了迎合面试官说「单体就是落后」，也不要拒绝承认它的局限。</p>
    </div>

    <h3>Q5：怎么防止服务雪崩？熔断和限流有什么区别？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>超时 + 重试预算 + 熔断 + 限流 + 降级隔离；熔断是下游坏了我别再打，限流是我自己容量有限。</p>
      <p><strong>展开：</strong>雪崩来自线程堆积和重试放大。先设超时，重试要限次数、退避、只重试可重试错误；
      失败率超阈值就熔断，冷却后半开探测；入口限流保护容量；非核心依赖降级，线程池隔离缩小故障半径。</p>
      <p><strong>避雷：</strong>不要把熔断和限流混为一谈；也不要说「加重试就能解决」。</p>
    </div>

    <h3>Q6：分布式事务怎么做？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>大多数场景用最终一致 + 幂等 + 对账，不强求 2PC；具体方案看业务。</p>
      <p><strong>展开：</strong>强一致可用 2PC/TCC；长流程用 Saga；可靠异步用本地消息表或事务消息。
      关键不是选哪个名词，而是能说清失败补偿、幂等、去重和对账怎么设计。</p>
      <p><strong>避雷：</strong>不要张口就说「用 Seata 解决」，面试官会追问异常场景和补偿。</p>
    </div>

    <h3>Q7：什么时候分库分表？分片键怎么选？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>单库单表真的到容量上限、且缓存和读写分离都不够时才分；分片键选最高频的查询维度。</p>
      <p><strong>展开：</strong>先索引/SQL、再缓存、再读写分离；分片后要处理跨片查询、全局 ID、分布式事务和扩容。
      订单常按 user_id 分片，商家/全站维度交给 ES 或数仓读模型。</p>
      <p><strong>避雷：</strong>不要一上来就答分库分表；也不要忽视跨片分页和扩容成本。</p>
    </div>

    <h3>Q8：滚动、蓝绿、金丝雀发布有什么区别？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>滚动是分批替换，蓝绿是整组切换，金丝雀是小流量验证后逐步放量。</p>
      <p><strong>展开：</strong>滚动省资源但故障会随批次扩散、回滚慢；蓝绿切换快但要双倍资源；
      金丝雀影响面最小但周期长、需要流量切分和观测。选择看故障承受面、资源和发布速度。</p>
      <p><strong>避雷：</strong>不要只说名词，要讲清「检测窗口」和「回滚」。</p>
    </div>

    <h3>Q9：微前端解决什么问题？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>让多个前端团队能独立开发、独立部署，并支持多技术栈共存和渐进迁移。</p>
      <p><strong>展开：</strong>实现方式有 iframe、single-spa、Module Federation、qiankun；核心要处理路由分发、沙箱、样式隔离和通信。
      如果只是代码大、构建慢，优先用 monorepo 和路由级代码分割，不要为了拆而拆。</p>
      <p><strong>避雷：</strong>不要把微前端说成性能优化，它通常更重。</p>
    </div>

    <h3>Q10：如果让你重构现有系统，怎么开始？</h3>
    <div class="section-content">
      <p><strong>一句话：</strong>不重写，先找低风险、边界清晰的模块，用绞杀者模式逐步替换。</p>
      <p><strong>展开：</strong>先补可观测性和测试，选一个读多写少、依赖少的模块；新实现用影子流量对拍，
      差异率达标后灰度切流，保留回滚；稳定后再迁下一个。老系统在无流量前不下线。</p>
      <p><strong>避雷：</strong>不要说「停掉重写半年再上线」，这是最容易被追问到崩的答案。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：输入变了，架构答案就变了</h2>
    <div class="section-content">
      <p>下面用三个场景给「模块化单体 / 垂直拆应用 / 微服务」打分。
      注意：没有放之四海皆准的答案，<strong>团队规模、流量、一致性、发布频率、运维能力</strong>
      任何一个变了，推荐结果都可能变。</p>
    </div>

    <CodeRunner :initial-code="architectureChooser" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>5 人小团队、强一致、周发布、运维弱 → 模块化单体得分最高；
      3 个团队、中等流量、运维中等 → 垂直拆应用性价比最高；
      8 个团队、2 万 QPS、日发布、运维强 → 微服务才真正划算。
      面试时把这张「输入 → 推荐」的逻辑讲出来，比背十套架构图更有说服力。
    </div>

    <h2 class="section-title">🚫 话术雷区</h2>
    <div class="section-content">
      <p><strong>① 名词堆砌：</strong>一口气报出注册中心、网关、熔断、链路追踪，却说不出为什么需要。</p>
      <p><strong>② 只讲优点：</strong>任何方案都有代价，讲不出代价 = 没落地过。</p>
      <p><strong>③ 编造经历：</strong>虚构大规模微服务，追问三层就露馅，得不偿失。</p>
      <p><strong>④ 贬低前公司/现公司：</strong>说「我们系统太烂了」不会显得你强，只会显得判断和沟通有问题。</p>
      <p><strong>⑤ 过度设计：</strong>小团队上来就微服务 + 服务网格，面试官会担心你只会堆技术。</p>
      <p><strong>⑥ 回避问题：</strong>被问「你们为什么不拆」时答「领导决定的」，等于放弃展示判断力。</p>
    </div>

    <h2 class="section-title">🗣️ 10 句必须能脱口而出的话</h2>
    <div class="section-content">
      <p><strong>1.</strong> 架构演进不是追新名词，是用可控复杂度换业务空间。</p>
      <p><strong>2.</strong> 先榨干单体，再谈拆分：索引、缓存、模块化往往更便宜。</p>
      <p><strong>3.</strong> 拆分的首要动因通常是组织和发布，不是性能。</p>
      <p><strong>4.</strong> 微服务的核心是边界自治和私有数据，不是「小」。</p>
      <p><strong>5.</strong> 分布式系统里，最终一致 + 幂等 + 对账往往比强一致更现实。</p>
      <p><strong>6.</strong> 熔断是下游坏了别再打，限流是我容量有限要拒绝。</p>
      <p><strong>7.</strong> 分库分表是最后手段，分片键要覆盖最高频查询。</p>
      <p><strong>8.</strong> 发布策略没有最优，只有和故障承受面、资源预算匹配。</p>
      <p><strong>9.</strong> 老系统演进用绞杀者：小步、可验证、可回滚，不重写。</p>
      <p><strong>10.</strong> 我们系统不复杂，但我知道它的瓶颈和下一步该做什么。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 全书小结：</strong>面试架构题的高分答案，永远不是「我知道最多名词」，
      而是「我能从问题推出方案，并说清代价和迁移路径」。
      把这本教程的因果链记住：<strong>瓶颈 → 方案 → 新代价 → 下一个瓶颈</strong>，
      你就能把任何一个架构问题讲成一个有逻辑的故事。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const answerSteps = [
  { num: '1', title: '背景', desc: '业务规模、团队结构、当前架构 —— 先给约束条件' },
  { num: '2', title: '瓶颈', desc: '具体现象与量化影响：发布等多久、P95 多高、故障影响多大' },
  { num: '3', title: '方案', desc: '有哪些选项，各自解决什么；为什么先选这个' },
  { num: '4', title: '权衡', desc: '新方案引入什么代价，怎么控制（一致性、运维、成本）' },
  { num: '5', title: '结果与复盘', desc: '量化结果、验证方式、如果重来会怎么改' },
]

const answerY = (i: number) => 60 + i * 76

const architectureChooser = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}
function cap(n) {
  return Math.max(0, Math.min(100, Math.round(n)))
}

function scoreModular(c) {
  let s = 95
  s -= Math.max(0, c.teams - 1) * 15
  if (c.qps > 5000) s -= 15
  if (c.qps > 15000) s -= 15
  if (c.release !== '周发布') s -= 10
  if (c.ops === '弱') s += 10
  if (c.consistency === '强一致') s += 5
  return cap(s)
}
function scoreVertical(c) {
  let s = 50
  s += Math.min(c.teams, 4) * 5
  if (c.release !== '周发布') s += 10
  if (c.qps > 5000) s += 5
  if (c.ops === '中') s += 5
  if (c.ops === '强') s += 5
  if (c.consistency === '强一致') s -= 5
  return cap(s)
}
function scoreMicro(c) {
  let s = 40
  s += c.teams * 5
  if (c.release !== '周发布') s += 10
  if (c.qps > 5000) s += 10
  if (c.qps > 15000) s += 5
  if (c.ops === '强') s += 15
  else if (c.ops === '中') s += 5
  else s -= 10
  if (c.consistency === '强一致') s -= 10
  if (c.teams >= 5) s += 10
  return cap(s)
}

const scenarios = [
  { name: 'A 初创团队', teams: 1, qps: 500, consistency: '强一致', release: '周发布', ops: '弱' },
  { name: 'B 成长型公司', teams: 3, qps: 5000, consistency: '最终一致', release: '周发布', ops: '中' },
  { name: 'C 多团队大促', teams: 8, qps: 20000, consistency: '混合', release: '日发布', ops: '强' },
]

for (const c of scenarios) {
  log('=== ' + c.name + ' ===')
  log('输入：' + c.teams + ' 个团队 / 峰值 ' + c.qps + ' QPS / ' +
      c.consistency + ' / ' + c.release + ' / 运维' + c.ops)
  const scores = [
    { name: '模块化单体', score: scoreModular(c) },
    { name: '垂直拆应用', score: scoreVertical(c) },
    { name: '微服务', score: scoreMicro(c) },
  ]
  scores.sort(function (a, b) { return b.score - a.score })
  for (const s of scores) {
    log('  ' + pad(s.name, 14) + pad(s.score + ' 分', 8) + '#' +
        '#'.repeat(Math.round(s.score / 5)))
  }
  const best = scores[0].name
  if (best === '模块化单体') {
    log('  推荐：模块化单体 —— 团队小、强一致、运维弱，拆分收益覆盖不了分布式成本。')
  } else if (best === '垂直拆应用') {
    log('  推荐：垂直拆应用 —— 团队已多、需要独立发布，但还不到必须全面微服务的规模。')
  } else {
    log('  推荐：微服务 —— 多团队、高流量、发布频繁且运维成熟，分布式成本扛得住。')
  }
  log('')
}

log('👉 同一个问题，输入不同，答案就不同。')
log('👉 面试时不要直接报「应该用微服务」，先问清楚团队、流量、一致性、发布和运维。')
log('👉 这就是架构判断力：不是知道更多名词，而是知道在什么约束下选什么。')
`
</script>
