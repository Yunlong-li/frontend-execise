<template>
  <div>
    <h1 class="page-title">一次请求的旅程</h1>
    <p class="page-subtitle">从敲下回车到页面出现 —— 每一跳发生了什么、哪一跳最慢、能省掉哪一跳</p>

    <h1 class="page-title">一次请求的旅程</h1>
    <p class="page-subtitle">从敲下回车到页面出现 —— 每一跳发生了什么、哪一跳最慢、能省掉哪一跳</p>

    <div class="highlight-box">
      <strong>为什么要学"旅程"？</strong>因为<strong>前端性能优化 80% 的收益来自"减少或复用这几跳"</strong>，
      而不是把 JS 写得更快。一个 200KB 的图片晚到 300ms，比你把 50KB 的 JS 优化掉 10ms 重要得多。
      这一章把链路上的每一跳拆开，标出"能省"和"不能省"。
    </div>

    <!-- ===== URL ===== -->
    <h2 class="section-title">🔗 第 0 跳：URL 的解剖</h2>

    <pre class="code-block">{{ urlAnatomy }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>部分</th><th>作用</th><th>注意</th></tr>
      </thead>
      <tbody>
        <tr><td><code>scheme</code>（协议）</td><td><code>http</code> / <code>https</code></td><td>决定默认端口（80 / 443）和是否走 TLS</td></tr>
        <tr><td><code>host</code>（主机）</td><td>域名或 IP</td><td>域名要做 DNS；IP 跳过 DNS</td></tr>
        <tr><td><code>port</code>（端口）</td><td>默认省略</td><td><strong>同源策略会把端口算进去</strong>：<code>:8080</code> 和 <code>:80</code> 不同源</td></tr>
        <tr><td><code>path</code>（路径）</td><td>资源位置</td><td>区分大小写</td></tr>
        <tr><td><code>query</code>（查询串）</td><td>参数</td><td>需要编码（encodeURIComponent）；<strong>会进缓存键</strong>（默认按完整 URL 缓存）</td></tr>
        <tr><td><code>fragment</code>（片段）</td><td>页内锚点</td><td>❌ <strong>不会发给服务器</strong>！SPA 的 hash 路由就靠这个特性</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 两个容易忽略的点：</strong><br/>
      <strong>① <code>#fragment</code> 不上行。</strong>所以 <code>/page?a=1#b=2</code> 发给服务器的是 <code>/page?a=1</code>，
      fragment 只在浏览器本地用（滚动定位、hash 路由）。
      <br/>
      <strong>② query 会影响缓存键。</strong>CDN 默认 <code>?v=1</code> 和 <code>?v=2</code> 是两份缓存。
      做静态资源时用 <code>?v=hash</code>（查询串方案）或文件名哈希（路径方案），后者缓存命中率更稳
      ——因为有些 CDN/代理会<strong>忽略 query</strong>，导致版本更新不生效。
    </div>

    <!-- ===== DNS ===== -->
    <h2 class="section-title">🔍 第 1 跳：DNS 解析（域名 → IP）</h2>
    <div class="section-content">
      <p>浏览器不知道 <code>api.example.com</code> 在哪，必须先问出一串 IP。这个"问"的过程有<strong>多级缓存</strong>，
      命中的越靠前越快：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 400"
        role="img"
        aria-label="DNS 多级缓存查询顺序：浏览器缓存、操作系统缓存、路由器本地 DNS、根至顶级至权威服务器"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="400" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="dnsY(0)"
          x2="52"
          :y2="dnsY(dnsSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in dnsSteps" :key="step.num">
          <rect
            x="88"
            :y="dnsY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="dnsY(i) - 31" width="6" height="62" rx="3" fill="#be3455" />
          <circle cx="52" :cy="dnsY(i)" r="18" fill="#be3455" />
          <text
            x="52"
            :y="dnsY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="dnsY(i) - 9"
            dominant-baseline="central"
            fill="#98233f"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="dnsY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>记录类型</th><th>含义</th><th>用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>A</code></td><td>域名 → IPv4</td><td>最常用</td></tr>
        <tr><td><code>AAAA</code></td><td>域名 → IPv6</td><td>双栈</td></tr>
        <tr><td><code>CNAME</code></td><td>域名 → 另一个域名</td><td>把 <code>www</code> 指向 CDN 提供的域名</td></tr>
        <tr><td><code>MX</code></td><td>邮件服务器</td><td>发邮件</td></tr>
        <tr><td><code>TXT</code></td><td>文本记录</td><td>域名所有权验证、SPF 反垃圾邮件</td></tr>
        <tr><td><code>NS</code></td><td>该域名的权威服务器</td><td>DNS 委派</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 前端能做的一件事：<code>dns-prefetch</code> 和 <code>preconnect</code>。</strong>
      提前把第三方域名的 DNS 查好、把握手做完，等真正需要时直接发请求：
      <br/>
      <code>&lt;link rel="dns-prefetch" href="//cdn.example.com"&gt;</code>（只解析 DNS，成本最低）<br/>
      <code>&lt;link rel="preconnect" href="//api.example.com" crossorigin&gt;</code>（DNS + TCP + TLS，成本高但收益大）
      <br/>
      对"首屏之后马上要用的关键第三方域名"用 preconnect，对"可能用到的一堆域名"用 dns-prefetch。
      <strong>别给 20 个域名都加 preconnect</strong>——每个都会占用连接资源。
    </div>

    <!-- ===== TCP ===== -->
    <h2 class="section-title">🤝 第 2 跳：TCP 三次握手（一个往返）</h2>

    <pre class="code-block">{{ tcpHandshake }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 为什么是三次，不是两次？</strong>
      两次的话，服务器无法确认"客户端<strong>已经知道</strong>我收到了它的请求"。
      如果客户端发了一个因为网络延迟而"过期"的旧 SYN，两次握手会让服务器白白建立一个没人用的连接；
      三次握手能让双方都确认"对面在线且知道我在线"。
      <br/><br/>
      <strong>代价：一个完整往返（RTT）。</strong>同城机房约 1~10ms，跨省 20~40ms，跨境 150ms+。
      所以"连接复用"（keep-alive）能省掉的是<strong>实打实的 RTT</strong>——这是它价值最大的地方。
    </div>

    <!-- ===== TLS ===== -->
    <h2 class="section-title">🔐 第 3 跳：TLS 握手（HTTPS 独有）</h2>

    <pre class="code-block">{{ tlsHandshake }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>TLS 版本</th><th>握手往返次数</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>TLS 1.2</td><td>2 RTT</td><td>完整握手需要两个往返</td></tr>
        <tr><td>TLS 1.2 + 会话恢复</td><td>1 RTT</td><td>复用上次的会话密钥材料</td></tr>
        <tr><td>TLS 1.3</td><td><strong>1 RTT</strong></td><td>默认就是一次往返（合并了密钥协商）</td></tr>
        <tr><td>TLS 1.3 + 0-RTT</td><td><strong>0 RTT</strong></td><td>复用时可以在第一个包里就带请求数据（有重放风险，只用于幂等请求）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 TLS 1.3 为什么能砍掉一个往返？</strong>
      它把"密钥协商"和"参数确认"合并了：客户端在第一个消息里就把<strong>自己的密钥共享</strong>发出去，
      服务器算完直接返回<strong>自己的共享 + 证书 + 完成</strong>，客户端验证后即可发数据。
      代价是它不兼容一些老旧的中间设备，所以 TLS 1.0/1.1 已被主流浏览器彻底弃用。
    </div>

    <!-- ===== 请求与响应 ===== -->
    <h2 class="section-title">📨 第 4~5 跳：发请求、等处理、收响应</h2>

    <pre class="code-block">{{ requestResponse }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 一个常见误解：<code>TTFB</code> 不是"服务器处理时间"。</strong>
      TTFB（Time To First Byte，首字节时间）从"发起请求"算到"收到第一个字节"，
      它<strong>包含</strong>了 DNS + TCP + TLS + 服务器处理 + 首字节网络传输。
      所以要优化 TTFB，得先用 DevTools 的 Timing 面板<strong>把这几段拆开看</strong>，
      别一上来就怀疑后端慢。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧪 可运行：请求时间线 + 优化对比</h2>
    <div class="section-content">
      <p>这段代码实现了完整的<strong>请求时间线模拟器</strong>：给定网络条件（RTT、带宽、资源大小）
      和优化开关（DNS 预解析、连接复用、TLS 1.3、强缓存、CDN 就近接入），
      算出各阶段耗时并画出瀑布图。</p>
    </div>

    <CodeRunner :initial-code="timelineSim" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>把"连接复用"打开后，DNS + TCP + TLS 三段直接归零——
      这就是 keep-alive 的价值。把"强缓存"打开，整个请求消失（连服务器都不问）。
      <strong>再看"跨境 RTT 150ms"那一组</strong>：光是握手就要 450ms 以上，
      这时 CDN 的价值就极其明显了——它不是"加速传输"，而是<strong>把 RTT 从 150ms 降到 10ms</strong>。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>优化手段</th><th>省掉哪一段</th><th>效果</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr><td><code>dns-prefetch</code></td><td>DNS 解析</td><td>省 20~120ms</td><td>几乎为零</td></tr>
        <tr><td><code>preconnect</code></td><td>DNS + TCP + TLS</td><td>省 1~3 RTT</td><td>占用连接资源，别滥用</td></tr>
        <tr><td>keep-alive（连接复用）</td><td>TCP + TLS 握手</td><td>✅ 最大收益之一</td><td>服务器要维持连接</td></tr>
        <tr><td>强缓存 <code>max-age</code></td><td><strong>整次请求</strong></td><td>✅ 最快（0 请求）</td><td>更新要及时改文件名</td></tr>
        <tr><td>协商缓存 <code>ETag</code></td><td>响应体传输</td><td>省带宽，不省 RTT</td><td>仍有一次往返</td></tr>
        <tr><td>CDN</td><td><strong>所有阶段的 RTT</strong></td><td>✅ 跨境场景收益最大</td><td>成本、缓存一致性问题</td></tr>
        <tr><td>HTTP/2 多路复用</td><td>并发排队</td><td>消除应用层队头阻塞</td><td>需要全站 HTTPS</td></tr>
        <tr><td>压缩（gzip/br）</td><td>传输体积</td><td>文本类减少 60%~80%</td><td>CPU 开销</td></tr>
      </tbody>
    </table>

    <!-- ===== 渲染 ===== -->
    <h2 class="section-title">🖥️ 最后一跳：浏览器拿到响应之后</h2>

    <pre class="code-block">{{ renderingPipeline }}</pre>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>一次请求的旅程是
      <strong>URL 解析 → DNS → TCP → TLS → 请求 → 服务器处理 → 响应 → 渲染</strong>。
      前四跳都可以被<strong>缓存、复用或就近接入</strong>省掉，
      "服务器处理"是唯一逃不掉的一跳（也是后端优化的重点），
      "渲染"则是前端真正的主场（见 <code>browser-rendering-tutorial</code>）。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// DNS 查询顺序：纵向步骤轨道
const dnsSteps = [
  { num: '1', title: '浏览器 DNS 缓存', desc: '几十秒~几分钟' },
  { num: '2', title: '操作系统缓存', desc: 'hosts 文件 + DNS Client' },
  { num: '3', title: '路由器 / 本地 DNS', desc: 'ISP 递归解析器' },
  { num: '4', title: '根 → 顶级 → 权威', desc: '最终真源' },
]

const dnsY = (i: number) => 60 + i * 76

const urlAnatomy = `https://api.example.com:8443/v1/users?page=2&size=20#section-3
└─┬─┘   └──────┬───────┘└┬─┘└───┬────┘└──────┬──────┘└───┬───┘
  │            │         │     │            │           │
scheme       host      port  path         query      fragment
协议         域名/IP          资源路径      查询参数     页内锚点
  │            │         │     │            │           │
  │            │         │     │            │           └─ ❌ 不发给服务器
  │            │         │     │            └─ 会影响缓存键（同一 URL 一份缓存）
  │            │         │     └─ 区分大小写
  │            │         └─ 同源策略算端口：:8443 与 :443 不同源
  │            └─ 需要 DNS 解析（若写 IP 则跳过 DNS）
  └─ 决定默认端口与是否走 TLS

/* ===== 常用 scheme ===== */
http://       → 80 端口，明文
https://      → 443 端口，TLS 加密
//example.com → 协议相对 URL：跟随当前页面协议（老写法，现在不推荐）
data:text/plain;base64,SGVsbG8=        → 内联数据，无网络请求
blob:https://example.com/uuid          → 内存中的 blob 对象
file:///Users/me/index.html            → 本地文件

/* ===== 前端编码要点 ===== */
encodeURIComponent('a b&c=d')   // "a%20b%26c%3Dd"  ← 参数值必须编码
encodeURI('https://a.com/b c')  // "https://a.com/b%20c"  ← 整条 URL 用这个（不编码 :/?&=）

/* ⚠️ 常见 bug：query 里传了未编码的 & 或 =，参数被截断 */
'/search?q=' + keyword            // ❌ keyword 含 & 就出错
'/search?q=' + encodeURIComponent(keyword)   // ✅
/* 更推荐用 URLSearchParams */
new URLSearchParams({ q: keyword, page: '1' }).toString()   // ✅ 自动编码

/* ⚠️ 相对路径基准：<base href> 会改变所有相对 URL 的解析基准 */
<base href="/app/">
<a href="page.html">      → 解析成 /app/page.html`

const tcpHandshake = `客户端                          服务器
   │                              │
   │──── SYN (seq=x) ────────────▶│   ① 我想连你，我的初始序号是 x
   │                              │
   │◀─── SYN+ACK (seq=y, ack=x+1)─│   ② 收到，我同意；我的序号是 y
   │                              │
   │──── ACK (ack=y+1) ──────────▶│   ③ 收到你的同意，连接建立
   │                              │
   │═══════ 数据可以开始传了 ══════│
   
   时间成本：1 个 RTT（往返时间）

/* ===== RTT 参考值（同一时刻同一条链路）===== */
同机房内网        0.5 ~ 2 ms
同城              2 ~ 10 ms
跨省              20 ~ 40 ms
国内跨运营商      30 ~ 60 ms
中美跨境          150 ~ 250 ms

/* ===== 为什么 1 个 RTT 值得省 ===== */
/* 假设跨境 200ms RTT，一个页面要请求 20 个资源：
   · 每个资源都新建连接（HTTP/1.0 风格）= 20 × (1 RTT TCP + 2 RTT TLS) = 60 RTT = 12 秒
   · 复用 6 个连接（浏览器默认）= 6 × 3 RTT + 其余复用 = 约 3.6 秒
   · HTTP/2 单连接多路复用 = 3 RTT 一次性 + 并发传 = 约 1 秒内
   这就是"连接管理"这一章为什么重要（见第 ⑨ 章）。 */

/* ===== SYN 洪水攻击 ===== */
/* 攻击者发大量 SYN 但不回 ACK，服务器为每个半连接分配资源 → 耗尽。
   防御：SYN cookies（不保存状态，把信息编码进序号）。 */`

const tlsHandshake = `/* ===== TLS 1.2：两次往返 ===== */
客户端                                    服务器
   │──── ClientHello ───────────────────▶│  支持的版本/加密套件 + 随机数 A
   │                                     │
   │◀─── ServerHello ────────────────────│  选定套件 + 随机数 B
   │◀─── Certificate ────────────────────│  ⭐ 服务器证书（含公钥）
   │◀─── ServerKeyExchange ──────────────│  密钥交换参数
   │◀─── ServerHelloDone ────────────────│
   │                                     │
   │  ── 验证证书链是否可信（关键！）──     │
   │                                     │
   │──── ClientKeyExchange ─────────────▶│  用服务器公钥加密的预主密钥
   │──── ChangeCipherSpec + Finished ───▶│  之后都加密
   │◀─── ChangeCipherSpec + Finished ────│
   │                                     │
   │═══════ 加密通道建立，开始传输 ═══════│
   成本：2 RTT

/* ===== TLS 1.3：一次往返 ===== */
客户端                                    服务器
   │──── ClientHello + KeyShare ────────▶│  ⭐ 直接带上自己的密钥共享
   │                                     │
   │◀─── ServerHello + KeyShare ─────────│
   │◀─── {EncryptedExtensions} ──────────│  从这里开始就已经加密了
   │◀─── {Certificate} ──────────────────│
   │◀─── {CertificateVerify} ────────────│
   │◀─── {Finished} ─────────────────────│
   │                                     │
   │──── {Finished} ────────────────────▶│
   │═══════ 可以发应用数据了 ═════════════│
   成本：1 RTT（握手和应用数据可以同时发）

/* ===== 证书链：信任是怎么建立的 ===== */
   根 CA 证书（浏览器/系统内置，绝对信任）
        │ 签发
        ▼
   中间 CA 证书（服务器在握手中一起发）
        │ 签发
        ▼
   服务器证书（api.example.com）
        │
        └─ 验证内容：域名匹配？未过期？未被吊销？签名链完整？

/* 为什么需要中间 CA：根 CA 的私钥离线保存（极安全），
   日常签发由中间 CA 完成。浏览器只内置根证书，中间证书由服务器提供。*/

/* ===== 关键：非对称加密只用来"协商"，不用来传数据 ===== */
/* 非对称（RSA/ECDHE）：安全但慢，用于交换密钥
   对称（AES-GCM/ChaCha20）：快，用于加密实际数据
   所以 TLS = 用非对称安全地商定一个对称密钥，之后全用对称加密 */

/* ===== 常被忽略的三个扩展 ===== */
SNI    : 客户端在 ClientHello 里明文告知要访问哪个域名
         → 服务器才能选对证书（一台机器托管多个 HTTPS 站点）
         → 副作用：SNI 是明文的，能被中间人看到你在访问哪个域名
           （ECH 扩展正在解决这个问题）
ALPN   : 协商应用层协议（h2 / http/1.1），HTTP/2 就靠它自动启用
OCSP Stapling: 服务器把证书吊销状态一起发过来，省掉客户端再去查一次`

const requestResponse = `# ============ 请求（客户端 → 服务器） ============
GET /v1/users?page=2 HTTP/1.1                    ← 请求行
Host: api.example.com                            ← 必需（HTTP/1.1 起）
User-Agent: Mozilla/5.0 ...
Accept: application/json
Accept-Encoding: gzip, br
Accept-Language: zh-CN,zh;q=0.9
Authorization: Bearer eyJhbGci...
Origin: https://app.example.com
Referer: https://app.example.com/users
If-None-Match: W/"list-v42"
                                                 ← 空行（分隔头和体）
                                                 ← GET 通常没有 body

# ============ 响应（服务器 → 客户端） ============
HTTP/1.1 200 OK                                  ← 状态行
Date: Wed, 01 Oct 2025 12:00:00 GMT
Server: nginx/1.25.3
Content-Type: application/json; charset=utf-8
Content-Length: 1024
Content-Encoding: br
Cache-Control: private, max-age=30
ETag: W/"list-v43"
Vary: Accept-Encoding, Authorization
X-Request-Id: 7f3c1e9a-4b2d-4c8e-9f1a-2b3c4d5e6f70
                                                 ← 空行
{"code":0,"data":{"items":[...],"total":135}}    ← 响应体

/* ============ 服务器处理阶段发生了什么 ============ */
1. 反向代理 / 负载均衡（Nginx）转发到某个应用实例
2. 应用框架路由到对应 handler
3. 鉴权中间件校验 Token
4. 业务逻辑 + 查数据库 / Redis
5. 序列化成 JSON
6. 反向代理压缩（br/gzip）+ 加缓存头
7. 写回 socket

/* 每一步都可能慢。用响应头里的 X-Request-Id 把
   前端看到的请求和后端日志关联起来，是最基本的排错能力。 */

/* ============ Timing 面板各段含义（DevTools → Network → Timing） ============ */
Queued/Stalled      排队等待（浏览器并发上限、连接池满）
DNS Lookup          DNS 解析
Initial connection  TCP 握手
SSL                 TLS 握手
Request sent        发出请求
Waiting (TTFB)      ⭐ 到首字节，含服务器处理
Content Download    下载响应体

/* 记忆：DNS / connection / SSL 三段归零 = 连接被复用了
         Waiting 特别大 = 后端慢 或 网络到服务器慢
         Content Download 大 = 响应体太大 或 带宽不够 */`

const renderingPipeline = `收到 HTML 响应后的渲染流程（前端主战场）：

1. 解析 HTML → 构建 DOM 树
2. 遇到 <link rel="stylesheet"> → 下载 CSS → 构建 CSSOM
3. 遇到 <script>（无 async/defer）→ ⛔ 阻塞解析，下载并执行
4. DOM + CSSOM → 渲染树（Render Tree）
5. Layout（布局）：算每个盒子的位置和尺寸
6. Paint（绘制）：填充像素
7. Composite（合成）：分层合并，交给 GPU 上屏

/* ============ 网络与渲染的衔接点 ============ */
关键渲染路径（Critical Rendering Path）：
   HTML 到达 → 首字节(TTFB) → 首个元素渲染(FP) → 首屏内容渲染(FCP) → 可交互(TTI)

/* 每个指标对应能做的优化 */
TTFB 大      → 服务端优化、CDN、缓存
FCP 慢       → 关键 CSS 内联、减少阻塞资源、preload 关键字体
FCP 到 TTI 长 → 拆分 JS、延迟非关键脚本、SSR/预渲染
CLS 高       → 给图片/广告位写死宽高、字体用 font-display: optional

/* 网络侧最有效的三件事（按性价比排序） */
1. 减少请求数量   —— 缓存、合并、懒加载
2. 减少传输字节   —— 压缩、图片格式（WebP/AVIF）、按需加载
3. 减少往返次数   —— 连接复用、HTTP/2、CDN 就近、preconnect

/* ⚠️ HTTP/1.1 时代的"优化技巧"在 HTTP/2 下可能有害 */
雪碧图（CSS sprite） → 一张大图反而阻塞更久，且缓存粒度变粗 → 改用小图 + HTTP/2
域名分片             → 多开连接在 HTTP/2 下无意义，还会多付 DNS/TLS 成本
内联小资源           → 无法单独缓存，更新即失效 → 交给 HTTP/2 多路复用`

const timelineSim = `// ===== 请求时间线模拟器 =====

// 网络条件预设
var NETWORKS = {
  '同城光纤': { rtt: 5,   bandwidth: 50 * 1024 * 1024 },   // 50 MB/s
  '跨省':     { rtt: 35,  bandwidth: 8 * 1024 * 1024 },
  '跨境':     { rtt: 200, bandwidth: 2 * 1024 * 1024 }
}

// 一次请求要做的阶段（每项返回耗时 ms）
function buildTimeline(opts) {
  var net = NETWORKS[opts.network]
  var sizeKB = opts.sizeKB
  var phases = []

  if (opts.strongCache) {
    phases.push({ name: '强缓存命中（不发请求）', ms: 1, note: '直接读本地磁盘缓存' })
    return { phases: phases, net: net }
  }

  if (!opts.connectionReused) {
    if (!opts.dnsPrefetched) {
      phases.push({ name: 'DNS 解析', ms: opts.dnsCacheHit ? 1 : net.rtt * 1.2, note: opts.dnsCacheHit ? '本地缓存命中' : '多级递归查询' })
    } else {
      phases.push({ name: 'DNS 解析', ms: 0, note: '已被 dns-prefetch 提前完成 ✅' })
    }
    phases.push({ name: 'TCP 三次握手', ms: net.rtt, note: '1 RTT' })
    if (opts.https) {
      var tlsRtt = opts.tls13 ? 1 : 2
      phases.push({ name: 'TLS 握手 (TLS 1.' + (opts.tls13 ? '3' : '2') + ')', ms: net.rtt * tlsRtt, note: tlsRtt + ' RTT' })
    }
  } else {
    phases.push({ name: '连接复用', ms: 0, note: 'keep-alive：跳过 DNS/TCP/TLS ✅' })
  }

  phases.push({ name: '发送请求', ms: net.rtt * 0.5, note: '上行报文很小' })
  phases.push({ name: '服务器处理', ms: opts.serverMs, note: '业务 + 数据库' })

  if (opts.negotiated304) {
    phases.push({ name: '返回 304', ms: net.rtt * 0.5, note: '不传 body ✅' })
  } else {
    var transferMs = (sizeKB * 1024) / net.bandwidth * 1000
    var compressedFactor = opts.compressed ? 0.25 : 1     // 文本类压缩到 1/4
    phases.push({
      name: '传输响应体',
      ms: transferMs * compressedFactor,
      note: sizeKB + 'KB' + (opts.compressed ? ' → 压缩后约 ' + Math.round(sizeKB * compressedFactor) + 'KB' : '')
    })
  }

  // CDN 就近接入：等价于把 RTT 和带宽都换成本地水平
  if (opts.cdn) {
    var localRtt = 5, localBw = 50 * 1024 * 1024
    phases = phases.map(function (p) {
      if (p.name.indexOf('DNS') >= 0) return p
      if (/握手|发送请求|返回 304/.test(p.name)) {
        return Object.assign({}, p, { ms: p.ms / net.rtt * localRtt, note: p.note + '（CDN 就近）' })
      }
      if (p.name === '传输响应体') {
        return Object.assign({}, p, { ms: (sizeKB * 1024) / localBw * 1000 * (opts.compressed ? 0.25 : 1), note: p.note + '（CDN 就近）' })
      }
      return p
    })
  }

  return { phases: phases, net: net }
}

function report(title, opts) {
  var r = buildTimeline(opts)
  var total = r.phases.reduce(function (a, p) { return a + p.ms }, 0)
  log('── ' + title)
  log('   条件: ' + opts.network + '  RTT=' + r.net.rtt + 'ms  资源=' + opts.sizeKB + 'KB' +
      (opts.https ? '  HTTPS' : '  HTTP') +
      (opts.connectionReused ? '  连接复用' : '') +
      (opts.strongCache ? '  强缓存' : '') +
      (opts.negotiated304 ? '  304' : '') +
      (opts.cdn ? '  CDN' : ''))
  r.phases.forEach(function (p) {
    var bar = '█'.repeat(Math.max(0, Math.round(p.ms / Math.max(1, total) * 40)))
    log('     ' + p.name.padEnd(24) + String(Math.round(p.ms)).padStart(5) + 'ms  ' + bar)
    if (p.note) log('     ' + ' '.repeat(24) + '        └ ' + p.note)
  })
  log('     ' + '─'.repeat(40))
  log('     ' + '总计'.padEnd(24) + String(Math.round(total)).padStart(5) + 'ms')
  log('')
  return total
}

var base = { network: '跨省', sizeKB: 200, https: true, tls13: true, serverMs: 60, compressed: true }

log('══════ 同一份资源，优化开关逐个打开 ══════')
log('')
var t1 = report('① 最差情况：首次访问，什么都没优化', Object.assign({}, base, {
  dnsCacheHit: false, connectionReused: false, compressed: false
}))
var t2 = report('② 加上压缩', Object.assign({}, base, {
  dnsCacheHit: false, connectionReused: false
}))
var t3 = report('③ 加上连接复用（keep-alive）', Object.assign({}, base, {
  connectionReused: true
}))
var t4 = report('④ 加上协商缓存（304）', Object.assign({}, base, {
  connectionReused: true, negotiated304: true
}))
var t5 = report('⑤ 换成强缓存（连请求都不发）', Object.assign({}, base, {
  strongCache: true
}))

log('══════ 跨境场景：CDN 的价值 ══════')
log('')
var cross = { network: '跨境', sizeKB: 500, https: true, tls13: true, serverMs: 80, compressed: true, dnsCacheHit: false }
var c1 = report('① 跨境直连', Object.assign({}, cross, { connectionReused: false }))
var c2 = report('② 接入 CDN', Object.assign({}, cross, { connectionReused: false, cdn: true }))
log('减少 ' + Math.round(c1 - c2) + 'ms（' + ((1 - c2 / c1) * 100).toFixed(0) + '%）—— ')
log('注意 CDN 省掉的不是"传输速度"，而是【RTT】：把 200ms 的跨境往返变成 5ms 的同城往返。')
log('')

log('══════ 优化收益排名（相对于 ①） ══════')
var gains = [
  { name: '压缩（gzip/br）', from: t1, to: t2 },
  { name: '连接复用 keep-alive', from: t2, to: t3 },
  { name: '协商缓存 304', from: t3, to: t4 },
  { name: '强缓存', from: t4, to: t5 }
]
gains.sort(function (a, b) { return (b.from - b.to) - (a.from - a.to) }).forEach(function (g, i) {
  var saved = g.from - g.to
  log('  ' + (i + 1) + '. ' + g.name.padEnd(22) + '省 ' + String(Math.round(saved)).padStart(5) + 'ms  ' +
      ((saved / t1) * 100).toFixed(0) + '%')
})

log('')
logSuccess('结论：优先做"能省掉整跳"的优化（缓存 > 连接复用 > CDN），再考虑"把一跳做快"（压缩、HTTP/2）。')`
</script>
