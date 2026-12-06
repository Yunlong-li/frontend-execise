<template>
  <div>
    <h1 class="page-title">架构演进</h1>
    <p class="page-subtitle">从一台服务器到微服务与云原生 —— 每个架构，都是被一个具体问题逼出来的</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；下图是速览，下面文字版展开每个分支的关键点，复习时扫一眼即可回忆整册体系。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 520"
        role="img"
        aria-label="架构演进知识地图：中心为架构演进，按演进主线、能力底座、数据与部署、前端与落地四个模块连接 10 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="520" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <!-- 模块底色带 -->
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

        <!-- 中心 → 模块连线 -->
        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <!-- 模块 → 章节连线 -->
        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.7"
          stroke-opacity="0.4"
        />

        <!-- 章节节点 -->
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

        <!-- 模块节点 -->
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

        <!-- 中心节点 -->
        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#4338ca" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >架构演进</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dcd9f7"
          font-size="12.5"
        >10 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 一句话讲清 ===== -->
    <h2 class="section-title">🧭 一句话讲清：架构演进是「用可控复杂度换业务空间」</h2>
    <div class="section-content">
      <p>架构不是一张静态的图，而是一组<strong>权衡</strong>。每次演进，都是先出现一个扛不住的瓶颈，
      再用一种新结构去换空间 —— 同时引入新的代价。所以判断一个架构好不好，不能问「先不先进」，
      而要问三件事：<strong>它解决了什么瓶颈？代价是什么？现在真的需要吗？</strong></p>
      <p>这门课顺着同一家电商系统的成长讲：订单、商品、库存、会员、支付、搜索、通知。
      一开始所有功能挤在一个应用里，随着团队变大、流量变高、发布变频繁，
      它会依次遇到发布耦合、故障扩散、数据量、伸缩、前端协作等问题 ——
      每一个问题，对应一次架构演进。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 主线：</strong>单体不是落后，微服务也不是终点。
      一个 20 人的公司上微服务可能是在制造问题；一个 200 人的多团队组织死守单体也确实会互相拖死。
      架构的答案永远取决于<strong>规模、团队、瓶颈和运维能力</strong>，而不是热搜名词。
    </div>

    <!-- ===== 演进全景 ===== -->
    <h2 class="section-title">🪜 演进全景：每一级台阶在解决什么</h2>
    <div class="section-content">
      <p>下面这张表是整册的骨架。注意最后一列：<strong>每上一级，都会多出一类需要管理的新复杂度</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>典型结构</th><th>解决的问题</th><th>新增的代价</th></tr>
      </thead>
      <tbody>
        <tr><td>单体应用</td><td>Nginx → 一个应用 → 一个数据库</td><td>起步快、事务简单、部署简单</td><td>发布耦合、整体扩容、故障不隔离</td></tr>
        <tr><td>分层与模块化</td><td>三层架构 / 模块化单体</td><td>代码边界清晰、可维护</td><td>只是代码层边界，部署仍是一体</td></tr>
        <tr><td>应用拆分 / SOA</td><td>按业务拆成若干应用 + 服务总线</td><td>独立发布、独立扩容、隔离故障</td><td>网络调用、分布式事务、联调运维</td></tr>
        <tr><td>微服务</td><td>按限界上下文拆服务，各自私有数据</td><td>团队自治、技术异构、精细伸缩</td><td>治理、可观测性、一致性、运维复杂度</td></tr>
        <tr><td>服务治理</td><td>注册中心、网关、熔断限流、链路追踪</td><td>让分布式系统「可控、可观测、可兜底」</td><td>中间件与平台成本</td></tr>
        <tr><td>数据层扩展</td><td>缓存、读写分离、分库分表、搜索/OLAP</td><td>扛住数据量与读写压力</td><td>一致性、跨片查询、迁移</td></tr>
        <tr><td>容器与云原生</td><td>Docker、K8s、服务网格</td><td>环境一致、弹性伸缩、自愈</td><td>学习曲线、平台建设</td></tr>
        <tr><td>微前端</td><td>主应用 + 子应用独立发布</td><td>前端多团队独立交付</td><td>沙箱、通信、样式隔离、依赖重复</td></tr>
      </tbody>
    </table>

    <!-- ===== 演进信号 ===== -->
    <h2 class="section-title">🚨 什么时候才该演进：先认信号，再谈方案</h2>
    <div class="section-content">
      <p>面试里最容易减分的回答，是「因为微服务流行，所以我们上了微服务」。
      真正站得住的理由，永远是<strong>某个信号已经出现，并且造成了可量化的损失</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>信号</th><th>具体表现</th><th>优先动作</th></tr>
      </thead>
      <tbody>
        <tr><td>发布互相阻塞</td><td>一个团队的小改动要等其他团队一起发版</td><td>模块化 → 按业务边界拆应用</td></tr>
        <tr><td>故障爆炸半径大</td><td>一个模块内存泄漏，整站不可用</td><td>隔离关键路径 → 拆分/舱壁</td></tr>
        <tr><td>只能整体扩容</td><td>只有下单模块忙，却要给整个应用加机器</td><td>拆出热点服务独立伸缩</td></tr>
        <tr><td>单库扛不住</td><td>连接数打满、写入排队、大表查询变慢</td><td>先索引/缓存/读写分离，再分库分表</td></tr>
        <tr><td>团队规模变大</td><td>一个仓库几十人同时改，冲突与沟通成本飙升</td><td>按团队边界拆分（康威定律）</td></tr>
        <tr><td>前端交付耦合</td><td>多团队共用一个前端，发版节奏互相牵制</td><td>微前端 / 独立子应用</td></tr>
        <tr><td>运维跟不上</td><td>服务一多就排障困难、发布靠手工</td><td>先补可观测性与自动化，再继续拆</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 反直觉但很重要：</strong>如果上面的信号一个都没出现，
      优化索引、加缓存、做模块化、补监控，往往比拆微服务收益高得多。
      <strong>先榨干单体，再谈拆分</strong> —— 这是面试官最想听到的判断力。
    </div>

    <!-- ===== 全书导航 ===== -->
    <h2 class="section-title">📚 全书导航</h2>
    <table class="data-table">
      <thead>
        <tr><th>#</th><th>章节</th><th>一句话</th></tr>
      </thead>
      <tbody>
        <tr><td>①</td><td>单体架构起步</td><td>一台服务器怎么撑起第一个版本，又会在哪里先撞墙</td></tr>
        <tr><td>②</td><td>应用拆分与 SOA</td><td>发布耦合与故障扩散，逼出了按业务拆应用</td></tr>
        <tr><td>③</td><td>微服务与 DDD</td><td>不是按表拆，而是按限界上下文拆</td></tr>
        <tr><td>④</td><td>微服务基础设施</td><td>注册中心、网关、配置中心：服务多了怎么找、怎么进、怎么配</td></tr>
        <tr><td>⑤</td><td>服务治理</td><td>雪崩、熔断、限流、链路追踪、分布式事务</td></tr>
        <tr><td>⑥</td><td>数据层演进</td><td>缓存、读写分离、分库分表、搜索与 OLAP</td></tr>
        <tr><td>⑦</td><td>部署与云原生</td><td>容器、K8s、滚动/蓝绿/金丝雀、可观测性</td></tr>
        <tr><td>⑧</td><td>前端架构演进</td><td>前后端分离、SPA、微前端，以及什么时候不该拆</td></tr>
        <tr><td>⑨</td><td>拆分策略与反模式</td><td>绞杀者模式、迁移安全网、分布式单体</td></tr>
        <tr><td>⑩</td><td>面试实战</td><td>把你的真实架构讲出架构思维，高频 10 问速答</td></tr>
      </tbody>
    </table>

    <!-- ===== 与其它教程的关系 ===== -->
    <h2 class="section-title">🔗 与仓库里其它教程的关系</h2>
    <div class="section-content">
      <p>这本教程讲「<strong>为什么演进、怎么演进、怎么权衡</strong>」，具体机制留给专题教程深挖，避免重复：</p>
      <p>微前端的 Module Federation、沙箱、通信细节 → <code>microfrontend-tutorial</code>；
      容器镜像、Dockerfile、网络与存储 → <code>docker-tutorial</code>；
      索引原理、执行计划、分库分表落地 → <code>database-optimization-tutorial</code>；
      消息队列、缓存、搜索 → <code>message-queue-tutorial</code>、<code>redis-tutorial</code>、<code>elasticsearch-tutorial</code>。</p>
    </div>

    <div class="highlight-box success">
      <strong>✅ 怎么用这本教程：</strong>第一遍顺着 ①→⑩ 看，重点理解「问题 → 方案 → 代价」的因果链；
      面试前重点复习第 ⑤、⑨、⑩ 章，并挑 2~3 个模拟亲手跑一遍。
      记住一句话：<strong>能说清「为什么现在不拆」，比能背出十个微服务名词更像架构师。</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
const mindMap = `架构演进
├─ ① 单体架构起步 —— 阶段 0：一台服务器
│  ├─ 典型拓扑 ── 浏览器 → Nginx → 应用服务 → 数据库
│  ├─ 单体内部 ── 分层(MVC/三层) + 模块化(模块化单体)
│  ├─ 优点 ── 事务简单 / 部署简单 / 调试简单 / 起步快
│  ├─ 瓶颈信号 ── 发布耦合 / 整体扩容 / 故障爆炸半径 / 技术栈锁定
│  └─ 第一条分叉 ── 先榨干单体(缓存/索引/加机器) 再谈拆分
├─ ② 应用拆分与 SOA
│  ├─ 拆分动因 ── 团队变大 / 发布互相阻塞 / 独立扩容 / 隔离故障
│  ├─ 垂直拆分 vs 水平拆分
│  ├─ SOA ── 服务总线 ESB / SOAP / 中心化治理
│  ├─ 康威定律 ── 系统结构映射组织的沟通结构
│  └─ 新代价 ── 网络调用 / 分布式事务 / 联调与运维
├─ ③ 微服务与 DDD
│  ├─ 微服务特征 ── 独立部署 / 私有数据 / 按业务组织
│  ├─ DDD 限界上下文 ── 统一语言 + 领域边界
│  ├─ 子域 ── 核心域 / 支撑域 / 通用域
│  ├─ 拆分粒度 ── 按业务能力与团队，不按表
│  └─ 反模式 ── 分布式单体 / 纳米服务 / 共享数据库
├─ ④ 微服务基础设施
│  ├─ 注册中心 ── 注册/心跳/健康检查/服务发现
│  ├─ API 网关 ── 路由/鉴权/限流/聚合
│  ├─ 配置中心 ── 配置与代码分离 / 动态刷新 / 灰度
│  └─ BFF ── 为前端定制的后端聚合层
├─ ⑤ 服务治理
│  ├─ 雪崩 ── 超时 / 重试风暴 / 线程耗尽
│  ├─ 熔断 ── 关闭 → 打开 → 半开 状态机
│  ├─ 限流 ── 固定窗口 / 滑动窗口 / 令牌桶 / 漏桶
│  ├─ 降级与隔离 ── 兜底 / 舱壁 / 线程池隔离
│  ├─ 链路追踪 ── traceId + spanId + 采样
│  └─ 分布式事务 ── 2PC / TCC / Saga / 本地消息表
├─ ⑥ 数据层演进
│  ├─ 单库瓶颈 ── 连接数 / IO / 存储
│  ├─ 读写分离 ── 主从复制 + 复制延迟
│  ├─ 缓存 ── Cache Aside / 穿透 / 击穿 / 雪崩
│  ├─ 分库分表 ── 分片键 / 跨片查询 / 全局 ID / 扩容
│  ├─ 搜索与 OLAP ── ES 倒排 / 列存 / 读写模型分离
│  └─ 一致性 ── 最终一致 / Outbox / CDC
├─ ⑦ 部署与云原生
│  ├─ 容器 ── 镜像 / 环境一致 / 密度
│  ├─ K8s ── 调度 / 自愈 / 服务发现 / 弹性伸缩
│  ├─ 发布策略 ── 滚动 / 蓝绿 / 金丝雀
│  ├─ 可观测性 ── 指标 / 日志 / 链路 / SLO
│  └─ 云原生 ── 服务网格 / Serverless(按需)
├─ ⑧ 前端架构演进
│  ├─ SSR → SPA ── 前后端分离 / 首屏与 SEO 取舍
│  ├─ 单体前端 ── 一个仓 / 一次发布 / 团队互相阻塞
│  ├─ 微前端 ── iframe / single-spa / Module Federation / qiankun
│  ├─ 何时拆 ── 多团队 / 多技术栈 / 独立发布
│  └─ 代价 ── 沙箱 / 通信 / 样式隔离 / 依赖重复
├─ ⑨ 拆分策略与反模式
│  ├─ 绞杀者模式 ── 逐步替换，不重写
│  ├─ 安全网 ── 防腐层 / 双写 / 影子流量 / 对拍 / 灰度 / 回滚
│  ├─ 团队拓扑 ── 业务团队 / 平台团队 / 赋能团队
│  ├─ 反模式 ── 分布式单体 / 过度拆分 / 简历驱动设计
│  └─ 决策清单 ── 先问瓶颈，再问方案
└─ ⑩ 面试实战
   ├─ 考什么 ── 问题 → 方案 → 权衡 → 结果
   ├─ 答题框架 ── 背景 / 瓶颈 / 方案 / 权衡 / 复盘
   ├─ 简单架构怎么讲 ── 诚实 + 瓶颈分析 + 演进计划
   ├─ 高频 10 问 ── 微服务 / 拆分 / 雪崩 / 分布式事务 / 分库分表
   └─ 雷区 ── 名词堆砌 / 过度设计 / 编造经历
`

// 知识地图 SVG：中心 → 4 个模块 → 10 个章节
const mapGroups = [
  { name: '演进主线', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '能力底座', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '数据与部署', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '前端与落地', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '单体架构起步', group: 0 },
  { num: '②', label: '应用拆分与 SOA', group: 0 },
  { num: '③', label: '微服务与 DDD', group: 0 },
  { num: '④', label: '微服务基础设施', group: 1 },
  { num: '⑤', label: '服务治理', group: 1 },
  { num: '⑥', label: '数据层演进', group: 2 },
  { num: '⑦', label: '部署与云原生', group: 2 },
  { num: '⑧', label: '前端架构演进', group: 3 },
  { num: '⑨', label: '拆分策略与反模式', group: 3 },
  { num: '⑩', label: '面试实战', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 2 },
  { from: 3, to: 4 },
  { from: 5, to: 6 },
  { from: 7, to: 9 },
]

const leafY = (i: number) => 38 + i * 44
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 20
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 40

const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2

const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)

const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}
</script>
