<template>
  <div>
    <h1 class="page-title">HTTP 协议</h1>
    <p class="page-subtitle">从"敲下回车"到"页面出现" —— 把网络请求这条链路彻底走一遍</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。
      HTTP 看起来是"一堆头和状态码"，本质只有一句话：
      <strong>客户端用一段有格式的文本，向服务器要一个资源；服务器用同样格式的文本回答。</strong>
      其余全都是围绕"<strong>这段文本怎么传得可靠、怎么传得快、怎么不被篡改</strong>"展开的。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 520"
        role="img"
        aria-label="HTTP 知识地图：中心为 HTTP 协议，按基础与报文、头部与缓存、安全与状态、连接与实战四个模块连接 11 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="520" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#be3455" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >HTTP 协议</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#f6d9e1"
          font-size="12.5"
        >11 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 一句话本质 ===== -->
    <div class="highlight-box">
      <strong>HTTP 的三个本质特征（先记住，后面每一章都在展开它们）：</strong><br/>
      <strong>① 无状态</strong>——服务器不记得你上次来过。所以需要 Cookie / Token 来"记住"登录态；
      <strong>② 文本协议</strong>——请求和响应都是可读的纯文本（HTTP/2 起头部做了二进制压缩，但语义不变）；
      <strong>③ 请求-响应模型</strong>——客户端主动发起，服务器被动回答。服务器<strong>不能主动推消息</strong>给客户端
      （WebSocket / SSE 就是为绕开这条限制而生的）。
    </div>

    <!-- ===== 一次请求的全景 ===== -->
    <h2 class="section-title">🚀 先看全景：一次请求要经过多少关</h2>
    <div class="section-content">
      <p>在浏览器地址栏敲下回车，到页面出现，中间发生了这些事。后面每一章拆开讲其中一环：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 660"
        role="img"
        aria-label="一次请求的八个阶段：输入 URL、DNS、TCP 握手、TLS 握手、发请求、服务器处理、收响应、浏览器渲染"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="660" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="flowY(0)"
          x2="52"
          :y2="flowY(flowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in flowSteps" :key="step.num">
          <rect
            x="88"
            :y="flowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" fill="#be3455" />
          <circle cx="52" :cy="flowY(i)" r="18" fill="#be3455" />
          <text
            x="52"
            :y="flowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="flowY(i) - 9"
            dominant-baseline="central"
            fill="#98233f"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="flowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 一个被严重低估的事实：</strong>上面每一步都有"可以省掉"的优化空间。
      DNS 有缓存、TCP 连接可以复用（keep-alive）、TLS 会话可以恢复、响应可以缓存——
      <strong>一次"重复访问"的请求，可能只走了最后两步</strong>。
      这就是为什么<a href="/caching">第 ⑥ 章（缓存）</a>和<a href="/connections">第 ⑨ 章（连接管理）</a>是性能优化的主战场。
    </div>

    <!-- ===== 三个必须分清的"层级" ===== -->
    <h2 class="section-title">🧭 别把 HTTP 和别的概念混在一起</h2>
    <div class="section-content">
      <p>初学者最容易糊成一团的几个词。它们在<strong>不同层</strong>，各管一段：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>在哪一层</th><th>管什么</th><th>和 HTTP 的关系</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>DNS</strong></td>
          <td>应用层（辅助）</td>
          <td>域名 → IP 地址</td>
          <td>HTTP 之前的一步，和 HTTP 无关但必须先做</td>
        </tr>
        <tr>
          <td><strong>TCP / UDP</strong></td>
          <td>传输层</td>
          <td>把字节可靠（或不可靠）地送到对面</td>
          <td>HTTP/1.1、HTTP/2 跑在 TCP 上；<strong>HTTP/3 跑在 UDP 上</strong></td>
        </tr>
        <tr>
          <td><strong>TLS</strong></td>
          <td>传输层之上、HTTP 之下</td>
          <td>加密 + 身份验证 + 完整性</td>
          <td>HTTPS = HTTP over TLS，<strong>HTTP 本身完全不知道 TLS 的存在</strong></td>
        </tr>
        <tr>
          <td><strong>HTTP</strong></td>
          <td>应用层</td>
          <td>定义"请求长什么样、响应长什么样"</td>
          <td>—</td>
        </tr>
        <tr>
          <td><strong>CORS</strong></td>
          <td>浏览器行为（不是协议层）</td>
          <td>限制 JS 跨域读取响应</td>
          <td>❌ 不是 HTTP 规范的一部分，是<strong>浏览器的安全策略</strong></td>
        </tr>
        <tr>
          <td><strong>REST</strong></td>
          <td>设计风格（约定）</td>
          <td>怎么用 HTTP 动词和路径表达业务</td>
          <td>❌ 不是协议，只是一套<strong>使用 HTTP 的约定</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>📌 分清这三件事，很多"诡异问题"就通了：</strong>
      <strong>① CORS 报错不是"服务器不允许"，而是"浏览器不给你看"</strong>——请求其实发出去了，服务器也响应了，
      只是浏览器拦住了 JS 读取结果（用 curl 能拿到数据就是证据）。
      <strong>② "HTTPS 慢"的旧印象过时了</strong>——TLS 1.3 + 会话恢复后，握手开销已经很小。
      <strong>③ "HTTP 无状态"不代表"不能保持登录"</strong>——无状态说的是协议层，登录态靠 Cookie 这个"外挂"实现。
    </div>

    <!-- ===== 版本演进 ===== -->
    <h2 class="section-title">📜 版本演进：每个版本在解决什么问题</h2>

    <table class="data-table">
      <thead>
        <tr><th>版本</th><th>传输层</th><th>解决的核心问题</th><th>关键特性</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>HTTP/0.9</strong></td>
          <td>TCP</td>
          <td>—</td>
          <td>只有 <code>GET</code>，只有 HTML，没有头（1991）</td>
        </tr>
        <tr>
          <td><strong>HTTP/1.0</strong></td>
          <td>TCP</td>
          <td>支持多种内容类型</td>
          <td>引入请求头/响应头、状态码；<strong>每个请求一个新连接</strong>（很慢）</td>
        </tr>
        <tr>
          <td><strong>HTTP/1.1</strong><br/>（用了 20 多年）</td>
          <td>TCP</td>
          <td>连接复用</td>
          <td><code>keep-alive</code> 默认开启、<code>Host</code> 头（虚拟主机）、分块传输、缓存体系（ETag）、
          <code>Range</code> 断点续传。<strong>遗留问题：队头阻塞</strong></td>
        </tr>
        <tr>
          <td><strong>HTTP/2</strong></td>
          <td>TCP</td>
          <td>1.1 的应用层队头阻塞</td>
          <td>二进制分帧、<strong>多路复用</strong>（一个连接并发多请求）、头部压缩 HPACK、
          服务端推送（已被废弃）。<strong>遗留问题：TCP 层队头阻塞</strong></td>
        </tr>
        <tr>
          <td><strong>HTTP/3</strong></td>
          <td><strong>UDP（QUIC）</strong></td>
          <td>TCP 层队头阻塞</td>
          <td>QUIC 在用户态实现可靠传输，<strong>丢包只影响那一个流</strong>；
          连接迁移（切 WiFi 不断连）、0-RTT 建连</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 为什么"多路复用"是分水岭？</strong>
      HTTP/1.1 一个连接同时只能处理一个请求——前一个没回来，后面的必须排队（<strong>队头阻塞</strong>）。
      浏览器只好开 6 个并发连接来缓解，但连接本身有成本，而且域名多了更糟。
      HTTP/2 把请求切成"帧"打上流 ID，在一个连接上交替发送，<strong>彻底解决了应用层排队</strong>。
      这也是为什么 HTTP/2 普及后，"雪碧图、域名分片、内联小图片"这些 HTTP/1.1 时代的优化手段<strong>反而变成了负优化</strong>。
    </div>

    <!-- ===== 一个可跑的直觉 ===== -->
    <h2 class="section-title">🧪 可运行：同一个请求，缓存与否差多少</h2>
    <div class="section-content">
      <p>这段小程序模拟了"首次访问"和"再次访问"两条时间线的各阶段耗时，
      直观看到缓存和连接复用能省掉多少步骤。</p>
    </div>

    <CodeRunner :initial-code="timelinePreview" />

    <div class="highlight-box success">
      <strong>🎯 学习建议：</strong>把 ①~④ 当地基（报文格式、方法语义、状态码），
      必须能手写出来；⑤~⑩ 是日常排错最常用的部分（看请求头、查缓存、定位跨域）；
      ⑪ 把前面所有知识拼成一个可用的接口设计规范。
      <strong>每读一章，都拿浏览器 DevTools 的 Network 面板对照看一遍真实请求。</strong>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `HTTP 协议
├─ ① HTTP 是什么
│  ├─ 应用层协议 ── 定义"请求/响应长什么样"
│  ├─ 无状态 ── 服务器不记得你，靠 Cookie/Token 补
│  ├─ 请求-响应模型 ── 服务器不能主动推（WebSocket/SSE 绕开）
│  ├─ 分层别混：DNS / TCP / TLS / HTTP / CORS / REST 各在哪一层
│  └─ 版本演进：1.0 短连接 → 1.1 keep-alive → 2 多路复用 → 3 QUIC
├─ ② 一次请求的旅程
│  ├─ URL 解析：scheme / host / port / path / query / fragment
│  ├─ DNS 查询 + 多级缓存（浏览器/系统/路由器/ISP）
│  ├─ TCP 三次握手 ── SYN / SYN-ACK / ACK
│  ├─ TLS 握手（HTTPS）── 证书验证 + 密钥协商
│  ├─ 发送请求 → 服务器处理 → 返回响应
│  └─ 性能视角：哪些步骤可以被缓存/复用省掉
├─ ③ 报文与方法
│  ├─ 请求行：方法 + 路径 + 版本
│  ├─ 响应行：版本 + 状态码 + 原因短语
│  ├─ 头部字段：名: 值，大小写不敏感，可重复
│  ├─ 空行 + 消息体（body）
│  ├─ 方法语义：安全(safe) 与 幂等(idempotent)
│  ├─ GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS
│  └─ 常见误区：GET 也能带 body、POST 不等于"创建"
├─ ④ 状态码
│  ├─ 1xx 信息：100 Continue、101 Switching Protocols
│  ├─ 2xx 成功：200 / 201 / 202 / 204 / 206
│  ├─ 3xx 重定向：301 / 302 / 303 / 304 / 307 / 308
│  ├─ 4xx 客户端错：400 / 401 / 403 / 404 / 405 / 409 / 422 / 429
│  ├─ 5xx 服务端错：500 / 502 / 503 / 504
│  └─ 排错口诀：4xx 查自己，5xx 查后端；304 是好事
├─ ⑤ 请求头与响应头
│  ├─ 内容协商：Accept / Accept-Encoding / Accept-Language
│  ├─ 内容描述：Content-Type / Content-Length / Content-Encoding
│  ├─ 身份与来源：Authorization / Cookie / Origin / Referer
│  ├─ 缓存相关：Cache-Control / ETag / Last-Modified / Vary / Age
│  ├─ 连接与代理：Connection / Host / X-Forwarded-For / Via
│  └─ 自定义头：X- 前缀的由来与现状
├─ ⑥ 缓存机制
│  ├─ 强缓存：Cache-Control: max-age / immutable
│  ├─ 协商缓存：ETag → If-None-Match、Last-Modified → If-Modified-Since
│  ├─ 304 Not Modified ── 省带宽不省请求
│  ├─ no-store / no-cache / must-revalidate 的区别
│  ├─ private vs public、s-maxage 与 CDN
│  ├─ Vary ── 同一 URL 多份缓存的关键
│  └─ 指纹文件名 ── 内容哈希 + 长期强缓存的最佳实践
├─ ⑦ HTTPS 与 TLS
│  ├─ 明文 HTTP 的三个风险：窃听 / 篡改 / 冒充
│  ├─ 对称加密 vs 非对称加密 ── 为什么两者都要用
│  ├─ 证书链与 CA ── 信任是怎么建立的
│  ├─ TLS 1.2 两次往返 vs TLS 1.3 一次往返
│  ├─ 会话恢复 / 0-RTT、SNI、ALPN
│  └─ HSTS ── 强制浏览器只用 HTTPS
├─ ⑧ Cookie 与登录态
│  ├─ Set-Cookie 属性：Expires / Max-Age / Domain / Path
│  ├─ Secure / HttpOnly / SameSite ── 三个安全开关
│  ├─ 会话 Cookie 与持久 Cookie
│  ├─ Session + Cookie vs JWT Token
│  ├─ CSRF 攻击原理与 SameSite 防御
│  └─ 存储选型：Cookie / localStorage / sessionStorage
├─ ⑨ 连接管理 HTTP/1.1 → 3
│  ├─ 短连接 vs 长连接 keep-alive
│  ├─ HTTP/1.1 队头阻塞与浏览器 6 连接限制
│  ├─ HTTP/2 二进制分帧 + 多路复用 + HPACK
│  ├─ TCP 层队头阻塞 → HTTP/3 QUIC（UDP）
│  ├─ 连接迁移、0-RTT、QPACK
│  └─ 不同版本下的优化手段差异（雪碧图/域名分片已过时）
├─ ⑩ 跨域与 CORS
│  ├─ 同源策略 ── 协议 + 域名 + 端口 三者全同
│  ├─ 简单请求 vs 预检请求 preflight（OPTIONS）
│  ├─ Access-Control-Allow-* 系列响应头
│  ├─ 携带凭证：credentials + 通配符不能共存
│  ├─ 常见误区：CORS 不是服务器拒绝，是浏览器不让读
│  └─ 替代方案：同源代理 / 网关 / JSONP（历史）
└─ ⑪ 实战：接口设计
   ├─ RESTful 资源命名与动词映射
   ├─ 统一响应结构 + 分页 + 错误码
   ├─ 幂等性设计：幂等键 / PUT / 去重表
   ├─ 版本管理：URL 版本 vs Header 版本
   ├─ 鉴权：Session / JWT / OAuth2 的取舍
   └─ 可观测：请求 ID、超时、重试与退避`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 11 个章节
const mapGroups = [
  { name: '基础与报文', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '头部与缓存', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '安全与状态', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '连接与实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '是什么', group: 0 },
  { num: '②', label: '请求的旅程', group: 0 },
  { num: '③', label: '报文与方法', group: 0 },
  { num: '④', label: '状态码', group: 0 },
  { num: '⑤', label: '请求头响应头', group: 1 },
  { num: '⑥', label: '缓存', group: 1 },
  { num: '⑦', label: 'HTTPS', group: 2 },
  { num: '⑧', label: 'Cookie', group: 2 },
  { num: '⑨', label: '连接管理', group: 3 },
  { num: '⑩', label: '跨域 CORS', group: 3 },
  { num: '⑪', label: '接口设计实战', group: 3 },
]

// 每个模块包含的章节下标区间
const groupRanges = [
  { from: 0, to: 3 },
  { from: 4, to: 5 },
  { from: 6, to: 7 },
  { from: 8, to: 10 },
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

// 一次请求的旅程：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '输入 URL', desc: '解析出 scheme / host / path' },
  { num: '2', title: 'DNS', desc: '域名 → IP' },
  { num: '3', title: 'TCP 握手', desc: '三次握手建连接' },
  { num: '4', title: 'TLS 握手', desc: 'HTTPS 才需要' },
  { num: '5', title: '发请求', desc: '报文 + 请求头' },
  { num: '6', title: '服务器处理', desc: '业务逻辑 / DB' },
  { num: '7', title: '收响应', desc: '状态码 + 头 + 体' },
  { num: '8', title: '浏览器渲染', desc: '解析 HTML / CSS / JS' },
]

const flowY = (i: number) => 60 + i * 76

const timelinePreview = `// ===== 一次请求的耗时构成：首次 vs 再次访问 =====
var steps = [
  { name: 'DNS 解析',         cold: 20, warm: 0,  note: '域名 → IP；有缓存就能省' },
  { name: 'TCP 三次握手',      cold: 30, warm: 0,  note: '建立连接；keep-alive 可复用' },
  { name: 'TLS 握手',          cold: 40, warm: 0,  note: '仅 HTTPS；会话恢复可省一轮' },
  { name: '发送请求',          cold: 2,  warm: 2,  note: '上行报文，很小' },
  { name: '服务器处理',        cold: 60, warm: 60, note: '业务逻辑 + 查库，通常是大头' },
  { name: '传输响应体',        cold: 50, warm: 5,  note: '受体积和带宽影响；304 时几乎没有' }
]

function total(profile) {
  return steps.reduce(function (a, s) { return a + s[profile] }, 0)
}

log('=== 首次访问（冷启动，什么都得从头来）===')
steps.forEach(function (s) {
  log('  ' + s.name.padEnd(14) + String(s.cold).padStart(4) + 'ms   # ' + s.note)
})
var cold = total('cold')
log('  ' + '─'.repeat(30))
log('  ' + '合计'.padEnd(14) + String(cold).padStart(4) + 'ms')

log('')
log('=== 再次访问（DNS 有缓存 + 连接复用 + 协商缓存命中 304）===')
steps.forEach(function (s) {
  var saved = s.cold - s.warm
  log('  ' + s.name.padEnd(14) + String(s.warm).padStart(4) + 'ms   ' +
      (saved > 0 ? '省掉 ' + saved + 'ms ✅' : '省不掉'))
})
var warm = total('warm')
log('  ' + '─'.repeat(30))
log('  ' + '合计'.padEnd(14) + String(warm).padStart(4) + 'ms')

log('')
log('  冷启动 ' + cold + 'ms  →  热路径 ' + warm + 'ms  ' +
    '（快了 ' + (cold / warm).toFixed(1) + ' 倍）')
log('')
log('💡 看出关键了吗：')
log('   · DNS / TCP / TLS 这三步可以被【连接复用 + 会话恢复】完全省掉')
log('   · 响应体传输可以被【强缓存】直接省掉（连请求都不发）')
log('   · 或退一步用【协商缓存】省掉传输，但请求还是要发（304）')
log('   · 唯一省不掉的是"服务器处理"——所以它才是后端优化的重点')

log('')
log('=== 各阶段在"首次访问"里的占比 ===')
steps.slice().sort(function (a, b) { return b.cold - a.cold }).forEach(function (s) {
  var pct = s.cold / cold * 100
  var bar = '█'.repeat(Math.max(1, Math.round(pct / 3)))
  log('  ' + s.name.padEnd(14) + pct.toFixed(1).padStart(5) + '%  ' + bar)
})
log('')
logSuccess('优化思路：先砍占比最大的（服务器处理），再消灭能省掉的（连接与传输）。')`
</script>
