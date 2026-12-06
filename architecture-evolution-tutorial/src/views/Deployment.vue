<template>
  <div>
    <h1 class="page-title">⑦ 部署与云原生</h1>
    <p class="page-subtitle">服务变多之后：怎么打包、怎么编排、怎么发布、怎么在出问题时快速回滚</p>

    <h2 class="section-title">🖥️ 从物理机到容器：先解决「环境不一致」</h2>
    <div class="section-content">
      <p>单体时代，部署常常是「把包拷到服务器上、改改配置、重启」。机器一多，就会出现
      「测试环境能跑、线上跑不了」这类环境漂移问题，扩容也靠人工装机器。</p>
      <p><strong>容器</strong>把应用和它的依赖打成一个不可变镜像，任何环境跑的都是同一份产物；
      镜像分层让构建和分发更快，隔离性又比虚拟机轻。镜像、Dockerfile、网络与存储的细节在
      <code>docker-tutorial</code>，本章只讲它在架构演进里的位置：
      <strong>容器让「一份产物到处运行」成为默认，而不是例外。</strong></p>
    </div>

    <h2 class="section-title">☸️ Kubernetes：从「跑起来」到「自己维持状态」</h2>
    <div class="section-content">
      <p>容器解决了单机打包，但没有解决多机调度、故障自愈、扩缩容和服务发现。
      Kubernetes 的核心思想是<strong>声明式 + 控制器循环</strong>：你描述「期望状态」（比如 3 个副本），
      它持续把实际状态往期望状态拉。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>解决什么问题</th><th>典型对象</th></tr>
      </thead>
      <tbody>
        <tr><td>调度</td><td>把 Pod 放到合适的节点，考虑资源与亲和性</td><td>Scheduler / Node</td></tr>
        <tr><td>自愈</td><td>进程崩溃、节点故障时自动重建/迁移</td><td>Deployment / ReplicaSet</td></tr>
        <tr><td>服务发现与负载均衡</td><td>Pod IP 会变，调用方只认稳定入口</td><td>Service / Ingress</td></tr>
        <tr><td>弹性伸缩</td><td>按 CPU/内存/自定义指标自动增减副本</td><td>HPA</td></tr>
        <tr><td>滚动更新与回滚</td><td>发布过程不中断，出问题能回到上一版本</td><td>Deployment revision</td></tr>
        <tr><td>配置与密钥</td><td>配置与镜像解耦，敏感信息单独管理</td><td>ConfigMap / Secret</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 别把 K8s 当成万能药：</strong>它解决的是「编排与自愈」，不解决业务架构、数据一致性、可观测性。
      团队规模小、服务少时，一台机器 + Docker Compose 可能更划算。K8s 的复杂度本身就是成本。
    </div>

    <h2 class="section-title">🚀 发布策略：滚动、蓝绿、金丝雀</h2>
    <div class="section-content">
      <p>微服务可以独立发布，但「怎么发」决定了故障影响面。三种最常用的策略：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>策略</th><th>做法</th><th>优点</th><th>缺点</th></tr>
      </thead>
      <tbody>
        <tr><td>滚动发布</td><td>分批替换旧实例，新旧短暂共存</td><td>不额外占资源，平滑</td><td>故障会随批次扩散，回滚要逐批回退</td></tr>
        <tr><td>蓝绿发布</td><td>部署整组新环境，验证后一次性切流量</td><td>切换/回滚快，验证充分</td><td>需要双倍资源，切换瞬间影响全量</td></tr>
        <tr><td>金丝雀发布</td><td>先放小比例流量，观察指标再逐步放量</td><td>故障影响面最小</td><td>发布周期长，需要流量切分与观测能力</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">📈 可观测性：发布之后，你怎么知道它好不好</h2>
    <div class="section-content">
      <p>没有可观测性，发布就是「闭着眼睛开车」。三根支柱缺一不可：</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">指标 Metrics</div>
        <p>QPS、延迟分位、错误率、饱和度。用来做告警和容量判断，成本低、聚合快。</p>
      </div>
      <div class="card">
        <div class="card-title">日志 Logs</div>
        <p>结构化日志 + traceId，定位具体请求为什么失败。注意采集成本与脱敏。</p>
      </div>
      <div class="card">
        <div class="card-title">链路 Traces</div>
        <p>跨服务请求的完整路径与每一跳耗时，定位「慢在哪一跳」。</p>
      </div>
      <div class="card">
        <div class="card-title">SLO / 错误预算</div>
        <p>用可量化的目标管理稳定性：例如 99.9% 可用性，每月允许多少错误预算。</p>
      </div>
    </div>

    <h2 class="section-title">☁️ 云原生：服务网格与 Serverless（按需）</h2>
    <div class="section-content">
      <p><strong>服务网格</strong>把流量治理（mTLS、重试、超时、熔断、灰度切流）从业务代码下沉到 Sidecar，
      适合服务数量多、语言异构、需要统一治理的场景，代价是额外的代理和运维复杂度。
      <strong>Serverless</strong> 把「机器和扩缩容」也交给平台，适合事件驱动、流量波峰波谷明显的任务，
      但要接受冷启动、运行时长限制和厂商锁定。</p>
      <p>这两者都是<strong>加分项，不是必选项</strong>。面试时讲清「它解决什么、什么情况下不值得上」比背名词更重要。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：同样一个坏版本，三种发布策略差多少</h2>
    <div class="section-content">
      <p>假设 100 台实例、1000 QPS，新版本有 10% 的请求会失败。观察三种策略在「发现问题 → 回滚」过程中，
      累计有多少用户请求受到影响。注意金丝雀的观测对象是<strong>新版本这一小撮流量</strong>，而不是全站。</p>
    </div>

    <CodeRunner :initial-code="releaseStrategies" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>蓝绿发布如果检测慢，全量流量直接暴露在坏版本下；
      滚动发布随着批次扩大，错误请求逐步上升；金丝雀只把 5% 流量交出去，影响面最小。
      没有绝对最优：金丝雀发布周期长，蓝绿要双倍资源，滚动最省但回滚慢。
      <strong>选择取决于你能承受的故障面和资源预算。</strong>
    </div>

    <h2 class="section-title">💬 面试视角：三种发布策略怎么选？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>先讲三者本质区别（分批替换 / 整组切换 / 小流量验证），
      再从「故障影响面、资源成本、发布速度、回滚速度」四个维度对比，最后落到业务场景。</p>
      <p><strong>场景示例：</strong>「核心交易服务我会优先金丝雀：先把 1%~5% 流量打到新版本，
      盯错误率、延迟和关键业务指标，没问题再逐步放量；出问题也只影响一小部分用户。
      如果资源充足、需要快速切换和瞬间回滚，可以用蓝绿。滚动发布最省资源，
      适合非核心服务或内部系统。无论哪种，都依赖完善的可观测性和自动化回滚。」</p>
      <p><strong>避雷：</strong>不要说「金丝雀就是灰度」就结束 —— 要讲清流量切分和观测；
      也不要说「K8s 自带发布所以不用管」，滚动发布的故障扩散和回滚策略仍然要设计。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>容器解决「环境一致」，K8s 解决「编排与自愈」，
      发布策略解决「故障影响面」，可观测性解决「你能不能看见」。
      后端与部署都讲完后，回到前端：多个团队共用一个前端时，怎么独立交付？下一章讲微前端。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const releaseStrategies = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}
function fmt(n) {
  const s = String(Math.round(n))
  let out = ''
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) out += ','
    out += s[i]
  }
  return out
}

const TRAFFIC = 1000
const ERROR_RATE = 0.1

// fractions[i] = 第 i 个观测周期里，打到坏版本的流量比例
const strategies = [
  { name: '滚动发布', fractions: [0.2, 0.4, 0.2, 0, 0], rollback: '2 个周期', extra: '0%' },
  { name: '蓝绿发布', fractions: [1, 0, 0, 0, 0], rollback: '1 个周期', extra: '100%' },
  { name: '金丝雀发布', fractions: [0.05, 0.05, 0, 0, 0], rollback: '1 个周期', extra: '5%~25%' },
]

log(pad('策略', 14) + pad('坏版本流量比例', 30) + pad('累计错误请求', 16) + pad('回滚耗时', 14) + '额外资源')
log('--------------------------------------------------------------------------------------------')

for (const st of strategies) {
  const seq = []
  let total = 0
  for (const f of st.fractions) {
    const errors = TRAFFIC * f * ERROR_RATE
    total += errors
    seq.push((f * 100).toFixed(0) + '%')
  }
  log(pad(st.name, 14) + pad(seq.join(' → '), 30) + pad(fmt(total), 16) +
      pad(st.rollback, 14) + st.extra)
}

log('')
log('👉 蓝绿：检测慢一拍，全量流量就完整暴露一个周期，错误请求最多。')
log('👉 滚动：分批替换，错误请求随批次扩大而增加，回滚也要逐批进行。')
log('👉 金丝雀：只把 5% 流量交给新版本，且按新版本自身错误率判断，')
log('   影响面最小，但验证周期更长、需要流量切分能力。')
log('👉 没有最优策略，只有和业务风险、资源预算匹配的策略。')
`
</script>
