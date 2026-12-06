<template>
  <div>
    <h1 class="page-title">④ 微服务基础设施</h1>
    <p class="page-subtitle">服务变多之后：怎么找到彼此、怎么统一入口、怎么统一下发配置</p>

    <h2 class="section-title">📒 注册中心：服务如何找到彼此</h2>
    <div class="section-content">
      <p>单体时代，调用一个方法就是进程内跳转；微服务时代，调用方必须先知道
      <strong>对方现在有哪些实例、地址是多少、哪个是健康的</strong>。这就是服务注册与发现。</p>
      <p>工作流程只有三步：<strong>注册 → 心跳 → 发现</strong>。服务启动时把自己的地址注册到注册中心；
      之后定期发心跳续约；调用方从注册中心拿到健康实例列表，再自己做负载均衡。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box pending">服务启动<br />注册地址</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">注册中心<br />维护实例列表</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">定期心跳<br />续约 / 剔除</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">调用方拉取<br />健康实例</div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>要点</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>心跳与 TTL</td><td>实例每几秒续约，超过 TTL 未续约就被标记不健康。TTL 决定故障发现速度。</td></tr>
        <tr><td>健康检查</td><td>除了心跳，还可主动探测端口/健康接口，避免「进程活着但业务不可用」。</td></tr>
        <tr><td>CP 还是 AP</td><td>ZK/etcd 偏 CP（强一致，网络分区时可能不可用）；Eureka/Nacos 偏 AP（可用优先，容忍短暂不一致）。</td></tr>
        <tr><td>客户端发现</td><td>调用方拿列表自己选实例（Ribbon 风格），少一跳但逻辑在客户端。</td></tr>
        <tr><td>服务端发现</td><td>由网关/负载均衡器转发，调用方只认一个入口。</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 注册中心的经典取舍：</strong>故障实例从「挂掉」到「被摘除」之间有一个窗口。
      窗口太短会误杀抖动实例，太长则请求继续打到坏实例。
      所以调用方还需要<strong>超时 + 重试 + 熔断</strong>作为兜底 —— 注册中心不是万能的。
    </div>

    <h2 class="section-title">🚪 API 网关：所有流量的统一入口</h2>
    <div class="section-content">
      <p>服务一多，如果让前端直接记住每个服务的地址，鉴权、限流、跨域、证书都要在每个服务重复做一遍。
      网关把这些<strong>横切关注点</strong>收敛到一个入口。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>网关职责</th><th>解决什么问题</th></tr>
      </thead>
      <tbody>
        <tr><td>路由转发</td><td>按路径/域名把请求转发到对应服务</td></tr>
        <tr><td>认证鉴权</td><td>统一校验 token、签名，业务服务不再重复实现</td></tr>
        <tr><td>限流熔断</td><td>在入口挡住突发流量，保护后端</td></tr>
        <tr><td>协议转换 / 聚合</td><td>对外 REST，对内 gRPC；把多个服务结果聚合成一个响应</td></tr>
        <tr><td>可观测性</td><td>统一记录访问日志、指标、traceId</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 网关反模式：</strong>把业务逻辑写进网关（比如「下单前先查库存再算优惠」）。
      网关应该薄，只做技术横切；业务编排放到 BFF 或专门的编排服务，
      否则网关会变成新的单体，而且是最难改的那个。
    </div>

    <h2 class="section-title">⚙️ 配置中心：配置与代码分离</h2>
    <div class="section-content">
      <p>微服务数量一多，配置会变成灾难：数据库地址、超时时间、开关、限流阈值散落在各服务的配置文件里，
      改一个参数就要重新打包发布。配置中心把配置抽出来，支持<strong>按环境隔离、动态刷新、灰度下发、版本回滚和审计</strong>。</p>
      <p>典型做法是「本地兜底 + 远程覆盖」：服务启动时拉取远程配置，运行时监听变更；
      配置中心不可用时回退到本地快照，避免配置中心本身成为单点。</p>
    </div>

    <h2 class="section-title">🧩 BFF：为前端定制的聚合层</h2>
    <div class="section-content">
      <p><strong>BFF（Backend for Frontend）</strong>是介于前端和微服务之间的一层聚合服务，
      通常由前端团队维护。它的职责不是业务逻辑，而是<strong>为某类客户端裁剪和聚合数据</strong>：
      手机端只要三个字段，PC 端要十个；一次页面加载需要调五个服务，BFF 合成一个响应。</p>
      <p>它和网关的区别是：网关面向<strong>流量治理</strong>（所有客户端共用），
      BFF 面向<strong>界面需求</strong>（按端定制，可以多个）。</p>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：实例挂掉后，请求怎么绕过去</h2>
    <div class="section-content">
      <p>假设订单服务有 A、B、C、D 四个实例，网关按轮询选健康实例。
      第 2 个请求到达前 B 崩溃，但健康检查还没发现。观察<strong>调用失败、重试、以及注册中心摘除坏实例</strong>的全过程。</p>
    </div>

    <CodeRunner :initial-code="discoveryDemo" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>第 2 个请求打到已崩溃但尚未被摘除的 B，靠<strong>重试</strong>落到 C 才成功；
      下一个周期健康检查把 B 摘除，之后轮询只在 A/C/D 之间进行。
      这说明注册中心、健康检查、客户端重试三者缺一不可。
    </div>

    <h2 class="section-title">🚀 再跑一个：一个请求穿过网关要过几道关</h2>
    <div class="section-content">
      <p>下面模拟网关的处理顺序：<strong>鉴权 → 限流 → 路由 → 转发</strong>。
      任何一关不通过，请求都不会到达后端。</p>
    </div>

    <CodeRunner :initial-code="gatewayPipeline" />

    <div class="highlight-box">
      <strong>💡 顺序很重要：</strong>鉴权放在限流前，未登录的请求不会占用限流配额；
      路由放在最后，只有合法且未超限的请求才会被转发。真实网关还会加
      <strong>traceId 注入、日志、指标</strong>等横切逻辑。
    </div>

    <h2 class="section-title">💬 面试视角：注册中心和网关分别解决什么？</h2>
    <div class="section-content">
      <p><strong>答题思路：</strong>用一句话区分 —— 注册中心解决「服务之间怎么找到彼此」（东西向流量），
      网关解决「外部怎么统一进来」（南北向流量）。再各补一个关键机制和取舍。</p>
      <p><strong>场景示例：</strong>「注册中心维护实例列表，靠心跳和健康检查剔除坏实例，
      调用方拿到列表后做客户端负载均衡。网关是所有外部流量的入口，统一做路由、鉴权、限流和可观测性。
      两者是互补的：网关自己也要从注册中心发现后端实例。我们还会用配置中心做动态开关，
      用 BFF 给不同客户端做数据聚合。」</p>
      <p><strong>避雷：</strong>不要把网关当成「反向代理」就结束 —— 要讲清横切关注点；
      也不要说「有了注册中心就不会调用失败」，故障发现是有窗口的，必须有超时重试兜底。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 本章小结：</strong>注册中心管「找得到」，网关管「进得来」，配置中心管「改得动」，
      BFF 管「前端拿得顺」。服务能被发现、能被访问之后，新的问题是：
      <strong>某个服务变慢或挂掉时，怎么防止整条链路被拖死？</strong> 下一章讲服务治理。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const discoveryDemo = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const instances = [
  { id: 'A', crashed: false, healthy: true },
  { id: 'B', crashed: false, healthy: true },
  { id: 'C', crashed: false, healthy: true },
  { id: 'D', crashed: false, healthy: true },
]

let rr = 0

function healthyList() {
  return instances.filter(function (i) { return i.healthy })
}
function pickFrom(list) {
  const inst = list[rr % list.length]
  rr++
  return inst
}
function names(list) {
  return list.map(function (i) { return i.id }).join(',')
}

log(pad('请求', 8) + pad('健康实例', 16) + pad('选中', 10) + '结果')
log('------------------------------------------------------')

for (let tick = 1; tick <= 8; tick++) {
  // 第 2 个请求前，B 崩溃；健康检查要到第 3 个请求前才摘除
  if (tick === 2) instances[1].crashed = true
  if (tick === 3) instances[1].healthy = false

  let list = healthyList()
  let chosen = pickFrom(list)
  let result

  if (chosen.crashed) {
    result = chosen.id + ' 已崩溃 → 失败，重试'
    list = healthyList()
    const retry = pickFrom(list)
    chosen = retry
    result += ' → ' + retry.id + ' 成功'
  } else {
    result = chosen.id + ' 成功'
  }

  log(pad('#' + tick, 8) + pad(names(list), 16) + pad(chosen.id, 10) + result)
}

log('')
log('👉 故障发现存在窗口：B 崩溃后仍可能被选中一次，靠客户端重试兜底。')
log('👉 健康检查摘除后，轮询只在 A/C/D 之间进行，不再命中坏实例。')
log('👉 所以注册中心 + 健康检查 + 超时重试 + 熔断，是一套组合拳，不是单点方案。')
`

const gatewayPipeline = `function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const routes = {
  '/order': { upstream: 'order-service', limit: 2 },
  '/inventory': { upstream: 'inventory-service', limit: 1 },
}

const counters = { '/order': 0, '/inventory': 0 }

const requests = [
  { id: 'r1', token: 'u-1001', path: '/order' },
  { id: 'r2', token: '', path: '/order' },
  { id: 'r3', token: 'u-1001', path: '/order' },
  { id: 'r4', token: 'u-1001', path: '/order' },
  { id: 'r5', token: 'u-1001', path: '/unknown' },
  { id: 'r6', token: 'u-1001', path: '/inventory' },
  { id: 'r7', token: 'u-1001', path: '/inventory' },
]

log(pad('请求', 6) + pad('路径', 14) + pad('鉴权', 10) + pad('限流', 18) + '结果')
log('--------------------------------------------------------------------')

for (const req of requests) {
  let auth = req.token ? '通过' : '失败'
  let rate = '-'
  let result = ''

  if (!req.token) {
    result = '401 Unauthorized，不占用限流配额'
  } else if (!routes[req.path]) {
    result = '404 路由不存在'
  } else {
    const route = routes[req.path]
    counters[req.path] += 1
    if (counters[req.path] > route.limit) {
      rate = '超限（' + counters[req.path] + '/' + route.limit + '）'
      result = '429 Too Many Requests'
    } else {
      rate = '通过（' + counters[req.path] + '/' + route.limit + '）'
      result = '转发到 ' + route.upstream
    }
  }

  log(pad(req.id, 6) + pad(req.path, 14) + pad(auth, 10) + pad(rate, 18) + result)
}

log('')
log('👉 顺序：鉴权 → 路由匹配 → 限流 → 转发。')
log('👉 未登录请求在鉴权就被拦下，不会消耗后端配额。')
log('👉 /order 的配额是 2，第 3 次被 429；/inventory 的配额是 1，第 2 次被 429。')
log('👉 真实网关还会注入 traceId、记录指标与访问日志，并对后端做超时和熔断。')
`
</script>
