<template>
  <div>
    <h1 class="page-title">连接管理 HTTP/1.1 → 3</h1>
    <p class="page-subtitle">从"一个请求一个连接"到"一个连接跑一切" —— 以及每个版本的性能优化该怎么做</p>

    <h1 class="page-title">连接管理 HTTP/1.1 → 3</h1>
    <p class="page-subtitle">从"一个请求一个连接"到"一个连接跑一切" —— 以及每个版本的性能优化该怎么做</p>

    <div class="highlight-box">
      <strong>为什么"连接"值得单独一章？</strong>因为<strong>建连接的代价远大于传数据</strong>。
      一次 TCP 握手要 1 RTT，加 TLS 又是 1~2 RTT。跨境 200ms 的情况下，
      光是握手就 600ms——而你传的那个 JSON 可能只有 2KB。
      <strong>HTTP 三代协议演进的主线，就是"如何用更少的连接跑更多的请求"。</strong>
    </div>

    <!-- ===== 短连接 ===== -->
    <h2 class="section-title">🔌 HTTP/1.0：一个请求一个连接（短连接）</h2>

    <pre class="code-block">{{ shortConnection }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>成本项</th><th>每请求付出</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>TCP 握手</td><td>1 RTT</td><td>三次握手</td></tr>
        <tr><td>慢启动</td><td>几个 RTT</td><td>TCP 拥塞窗口从小开始指数增长，小文件根本用不到大带宽</td></tr>
        <tr><td>TLS 握手（HTTPS）</td><td>1~2 RTT</td><td>证书验证 + 密钥协商</td></tr>
        <tr><td>服务器资源</td><td>TIME_WAIT 状态</td><td>大量短连接会耗尽服务器的端口和内存</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 为什么短连接在图片多的页面上是灾难。</strong>
      假设页面有 30 个资源、RTT 100ms：<code>30 × (1 + 2) RTT = 9 秒</code>——还没算传输时间。
      而且 TCP 的<strong>慢启动</strong>意味着每个新连接都要"重新热身"，
      一个 10KB 的图片往往在慢启动阶段就传完了，等于大带宽完全没用上。
    </div>

    <!-- ===== 长连接 ===== -->
    <h2 class="section-title">🔗 HTTP/1.1：keep-alive 长连接</h2>

    <pre class="code-block">{{ keepAlive }}</pre>

    <div class="highlight-box success">
      <strong>✅ keep-alive 的收益：</strong>握手只做一次，后续请求<strong>省掉 TCP + TLS 的全部往返</strong>。
      30 个资源 × 3 RTT 变成 3 RTT + 29 次复用 —— 从 9 秒降到 0.3 秒级别（不含传输）。
      这是 HTTP/1.1 相比 1.0 最大的改进。
    </div>

    <!-- ===== 队头阻塞 ===== -->
    <h2 class="section-title">🚧 HTTP/1.1 的死穴：队头阻塞（HOL Blocking）</h2>
    <div class="section-content">
      <p>keep-alive 解决了握手成本，但带来了新问题：<strong>一个连接同时只能处理一个请求</strong>。
      前一个响应没传完，后面的请求必须排队——即使服务器早就准备好了。</p>
      <p>更糟的是：<strong>请求是有顺序的</strong>。第一个请求要返回一个 5MB 的大文件，
      后面 20 个只有 1KB 的小接口就只能干等。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 240"
        role="img"
        aria-label="HTTP/1.1 队头阻塞：请求 A 正在传输占满带宽，请求 B、C 依次排队等待"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="conn-hol-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="240" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in holNodes.length - 1"
          :key="'arr-' + i"
          :d="holArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#conn-hol-arrow)"
        />

        <g v-for="(node, i) in holNodes" :key="'node-' + i">
          <rect
            :x="node.x"
            y="55"
            width="260"
            height="130"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 130"
            y="100"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="16"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 130"
            y="132"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="13"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 浏览器的应对：开 6 个并发连接。</strong>
      主流浏览器对同一域名允许 6 个 TCP 连接。这样能并行 6 个请求——
      但代价是<strong>6 次握手、6 份 TCP 慢启动、6 份服务器资源</strong>，
      而且第 7 个请求还是要排队。
      <br/><br/>
      <strong>HTTP/1.1 时代的所有"奇技淫巧"都是为了绕过这个 6 连接限制：</strong>
      <br/>
      · <strong>雪碧图</strong>（CSS Sprite）：把 20 个小图标合成 1 张大图 → 只占 1 个连接<br/>
      · <strong>域名分片</strong>（Domain Sharding）：用 4 个域名 → 4 × 6 = 24 个并发<br/>
      · <strong>资源合并</strong>：把 10 个 JS 合成 1 个 → 少占连接<br/>
      · <strong>内联</strong>（base64 / 内联 CSS）：干脆不发请求
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧪 可运行：队头阻塞与多路复用对比</h2>
    <div class="section-content">
      <p>下面这段代码模拟了三种连接策略在<strong>同一个页面资源列表</strong>上的总耗时：
      <strong>①</strong> HTTP/1.0 每个请求新建连接；
      <strong>②</strong> HTTP/1.1 keep-alive + 浏览器 6 并发；
      <strong>③</strong> HTTP/2 单连接多路复用。
      它会画出每个资源的时间占用，让你直观看到"排队"是怎么发生的。</p>
    </div>

    <CodeRunner :initial-code="holSim" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>把资源列表改成"第一个很大、后面都是小文件"，
      HTTP/1.1 的<strong>队头阻塞</strong>会立刻暴露——小文件被那个大文件堵住很久。
      HTTP/2 则不会，因为它把每个响应切成<strong>帧</strong>交替发送，
      小文件能"插队"先传完。
    </div>

    <!-- ===== HTTP/2 ===== -->
    <h2 class="section-title">⚡ HTTP/2：二进制分帧 + 多路复用</h2>

    <pre class="code-block">{{ http2Detail }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>特性</th><th>解决了什么</th><th>注意</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>二进制分帧</strong></td>
          <td>把报文切成带类型的帧（HEADERS / DATA / SETTINGS…），机器解析更快</td>
          <td>❌ 不能再像 HTTP/1.1 那样用 telnet 手工发请求了</td>
        </tr>
        <tr>
          <td><strong>多路复用</strong></td>
          <td>✅ <strong>一个连接并发任意多个请求</strong>，彻底消除应用层队头阻塞</td>
          <td>受 <code>SETTINGS_MAX_CONCURRENT_STREAMS</code> 限制（通常 100+）</td>
        </tr>
        <tr>
          <td><strong>流（Stream）与流 ID</strong></td>
          <td>每个请求/响应属于一个流，帧里带流 ID 便于交错重组</td>
          <td>流 ID 由客户端发起（奇数）</td>
        </tr>
        <tr>
          <td><strong>HPACK 头部压缩</strong></td>
          <td>✅ 静态表 + 动态表，重复头只发索引 → 头部从几百字节降到几字节</td>
          <td>⚠️ <code>set-cookie</code> 被禁止进入动态表（防攻击）</td>
        </tr>
        <tr>
          <td><strong>流优先级</strong></td>
          <td>告诉服务器"先给我 CSS，图片可以慢一点"</td>
          <td>⚠️ 实际效果有限，Chrome 已<strong>废弃</strong>优先级支持</td>
        </tr>
        <tr>
          <td><strong>服务端推送</strong></td>
          <td>服务器主动把"猜你需要"的资源推过来</td>
          <td>❌ <strong>已被废弃</strong>（Chrome 移除），因为很难猜对，反而浪费带宽</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ HTTP/1.1 时代的优化在 HTTP/2 下会变成负优化。</strong>
      <br/>
      <strong>雪碧图</strong> → 一张大图必须整体下载才能显示任何图标，反而更慢；且改一个图标就要整张图重新缓存。
      <br/>
      <strong>域名分片</strong> → 多开连接意味着<strong>多付 DNS + TCP + TLS 成本</strong>，而 HTTP/2 单连接已经能并发，
      分片纯属浪费。现在应该<strong>把资源收敛到同一个域名</strong>。
      <br/>
      <strong>资源合并</strong> → 合并成一个大 JS 会导致"改一行代码，整个包缓存失效"。
      HTTP/2 下应该<strong>拆成更小的模块</strong>，利用缓存粒度。
    </div>

    <!-- ===== TCP 层队头阻塞 ===== -->
    <h2 class="section-title">🧱 HTTP/2 的遗留问题：TCP 层队头阻塞</h2>
    <div class="section-content">
      <p>HTTP/2 解决了应用层排队，但<strong>底层还是 TCP</strong>，而 TCP 要求"字节必须按顺序交给上层"。
      一个 TCP 包丢了，<strong>后面所有已经到达的包都得在内核缓冲区里等着</strong>——
      哪怕它们属于完全不同的流。</p>
    </div>

    <pre class="code-block">{{ tcpHolDetail }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 这个问题的严重性取决于丢包率。</strong>
      在<strong>良好的网络（丢包率 0.01%）</strong>下，TCP 层队头阻塞几乎无感，HTTP/2 表现极好。
      但在<strong>移动网络（丢包率 1%~3%）</strong>下，频繁丢包会让所有流一起卡——
      这时 HTTP/2 的多路复用优势会被大幅抵消，甚至不如 HTTP/1.1 的多连接（因为多连接里丢包只影响那一个连接）。
      <strong>这正是 HTTP/3 要解决的核心问题。</strong>
    </div>

    <!-- ===== HTTP/3 ===== -->
    <h2 class="section-title">🚀 HTTP/3：QUIC 跑在 UDP 上</h2>

    <table class="data-table">
      <thead>
        <tr><th></th><th>HTTP/2 over TCP</th><th>HTTP/3 over QUIC(UDP)</th></tr>
      </thead>
      <tbody>
        <tr><td>丢包影响</td><td>⚠️ 一个包丢了，所有流一起等</td><td>✅ <strong>只影响丢失数据所在的那个流</strong></td></tr>
        <tr><td>握手</td><td>TCP 1 RTT + TLS 1~2 RTT</td><td>✅ <strong>合并成 1 RTT</strong>（首次），恢复时 <strong>0 RTT</strong></td></tr>
        <tr><td>头部压缩</td><td>HPACK（有顺序依赖）</td><td>QPACK（消除头部压缩带来的队头阻塞）</td></tr>
        <tr><td>连接迁移</td><td>❌ IP 变了连接就断（WiFi ↔ 4G 切换要重连）</td><td>✅ <strong>用 Connection ID 标识连接</strong>，切网不断连</td></tr>
        <tr><td>加密</td><td>TLS 可选（但浏览器只支持加密版）</td><td>✅ <strong>强制加密</strong>，QUIC 内置 TLS 1.3</td></tr>
        <tr><td>实现位置</td><td>内核（升级困难，受中间设备影响）</td><td>用户态（迭代快，不受中间设备僵化影响）</td></tr>
        <tr><td>部署障碍</td><td>—</td><td>⚠️ 部分企业防火墙/老设备<strong>封 UDP 443</strong>，需要回退到 HTTP/2</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 QUIC 为什么能"只影响一个流"？</strong>
      因为它在<strong>用户态自己实现了可靠传输</strong>——每个流独立维护序号和重传，
      不再依赖 TCP 那个"全局有序"的字节流语义。丢了一个包，只有那个流等重传，
      其他流的数据可以立刻交给应用层。
      <br/>
      代价是它在 UDP 之上"重新发明"了 TCP 的拥塞控制、流量控制，实现复杂度高——
      但换来的是可以<strong>自由演进</strong>（改算法不用等操作系统内核更新）。
    </div>

    <!-- ===== 版本与优化对照 ===== -->
    <h2 class="section-title">🍳 优化手段对照表（按协议版本）</h2>

    <table class="data-table">
      <thead>
        <tr><th>优化手段</th><th>HTTP/1.0</th><th>HTTP/1.1</th><th>HTTP/2</th><th>HTTP/3</th></tr>
      </thead>
      <tbody>
        <tr><td>keep-alive</td><td>❌ 不支持</td><td>✅ 必需</td><td>✅ 天然</td><td>✅ 天然</td></tr>
        <tr><td>雪碧图 / 资源合并</td><td>✅ 强烈推荐</td><td>✅ 推荐</td><td>❌ <strong>负优化</strong></td><td>❌ 负优化</td></tr>
        <tr><td>域名分片</td><td>✅ 推荐</td><td>✅ 推荐（突破 6 连接）</td><td>❌ <strong>负优化</strong></td><td>❌ 负优化</td></tr>
        <tr><td>内联小资源</td><td>✅ 推荐</td><td>✅ 推荐</td><td>⚠️ 谨慎（破坏缓存粒度）</td><td>⚠️ 谨慎</td></tr>
        <tr><td>CDN</td><td>✅</td><td>✅</td><td>✅</td><td>✅ 收益最大</td></tr>
        <tr><td>压缩（gzip/br）</td><td>✅</td><td>✅</td><td>✅</td><td>✅</td></tr>
        <tr><td>preconnect / dns-prefetch</td><td>✅</td><td>✅</td><td>⚠️ 收益变小（连接少了）</td><td>⚠️ 收益变小</td></tr>
        <tr><td>资源拆分（细粒度缓存）</td><td>⚠️</td><td>⚠️（受连接数限制）</td><td>✅ <strong>推荐</strong></td><td>✅ 推荐</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>📌 如何判断你的站点用的是哪个版本？</strong>
      DevTools → Network → 右键表头 → 勾选 "Protocol" 列。
      会显示 <code>http/1.1</code> / <code>h2</code> / <code>h3</code>。
      大多数站点现在是 <code>h2</code>；支持 <code>h3</code> 的站点在首次访问时用 h2，后续会用 h3（因为要记住"支持 QUIC"）。
    </div>

    <pre class="code-block">{{ connectionDebug }}</pre>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      <strong>①</strong> 建连接很贵（1 RTT TCP + 1~2 RTT TLS），所以 keep-alive 是收益最大的一步；
      <strong>②</strong> HTTP/1.1 的 6 连接限制催生了雪碧图/域名分片，这些在 HTTP/2 下都成了负优化；
      <strong>③</strong> HTTP/2 多路复用消除了应用层队头阻塞，但 TCP 层还在；
      <strong>④</strong> HTTP/3 用 QUIC 彻底解决丢包阻塞，并支持连接迁移与 0-RTT；
      <strong>⑤</strong> 优化手段必须和协议版本匹配，否则越"优化"越慢。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 队头阻塞示意：横向节点图，保留原状态色（红=传输中/阻塞，灰=排队等待）
const holNodes = [
  { title: '请求 A（5MB）', desc: '正在传输，占满带宽', x: 40, bg: '#fee2e2', border: '#dc2626', text: '#b91c1c' },
  { title: '请求 B（1KB）', desc: '等 A 传完', x: 360, bg: '#f1f5f9', border: '#9ca3af', text: '#6b7280' },
  { title: '请求 C（1KB）', desc: '等 B 传完', x: 680, bg: '#f1f5f9', border: '#9ca3af', text: '#6b7280' },
]

const holArrow = (i: number) => {
  const from = holNodes[i].x + 268
  const to = holNodes[i + 1].x - 8
  return 'M ' + from + ' 120 L ' + to + ' 120'
}

const shortConnection = `/* ========== HTTP/1.0 的默认行为：短连接 ========== */
浏览器                                   服务器
   │                                        │
   │──── TCP SYN ──────────────────────────▶│   ① 握手 1 RTT
   │◀─── SYN+ACK ───────────────────────────│
   │──── ACK ──────────────────────────────▶│
   │                                        │
   │──── GET /index.html ──────────────────▶│
   │◀─── 200 OK + HTML ─────────────────────│   ② 请求 + 响应
   │                                        │
   │──── FIN ──────────────────────────────▶│   ③ 关闭连接（又一个往返）
   │◀─── FIN+ACK ───────────────────────────│
   │                                        │
   │──── TCP SYN ──────────────────────────▶│   ❌ 下一个资源：全部重来一遍！
   │◀─── SYN+ACK ───────────────────────────│
   │──── ACK ──────────────────────────────▶│
   │──── GET /style.css ───────────────────▶│
   │◀─── 200 OK + CSS ──────────────────────│
   │──── FIN ──────────────────────────────▶│
   │◀─── FIN+ACK ───────────────────────────│

/* ========== 一个页面的真实代价 ========== */
/* 假设：30 个资源，RTT = 100ms */
/* 每个资源：TCP 握手(1 RTT) + 请求响应(1 RTT) + 关闭(1 RTT，有 TIME_WAIT 优化)
   → 30 × 2 RTT = 60 RTT = 6000ms = 6 秒（还不算数据传输和慢启动） */

/* ========== 额外问题：TCP 慢启动 ========== */
/* TCP 不是一上来就能跑满带宽的：
   初始拥塞窗口约 10 个 MSS（约 14KB），之后每个 RTT 翻倍
   → 一个新连接要经过几个 RTT 才能达到高吞吐
   → 而小文件（10KB 图片）往往在慢启动阶段就传完了，
     意味着【新连接的带宽利用率极低】 */

/* ========== 额外问题：TIME_WAIT ========== */
/* 主动关闭方会保持 TIME_WAIT 状态 2MSL（Linux 默认 60 秒）
   → 高并发短连接场景下，服务器会积累大量 TIME_WAIT
   → 占满本地端口（约 2.8 万个可用端口）
   → 报错 "Cannot assign requested address"
   解法：tcp_tw_reuse、增大端口范围、but 最好的解法是【用长连接】 */

/* ========== 现代浏览器还会用短连接吗？ ========== */
/* 不会。HTTP/1.1 起 keep-alive 是默认行为。
   但以下情况仍会新建连接：
   · 跨域资源（不同域名 = 不同连接池）
   · 连接空闲超时被服务器关闭
   · 服务器返回 Connection: close
   · 浏览器连接池满，且有空闲连接被回收 */`

const keepAlive = `/* ========== HTTP/1.1：keep-alive 长连接 ========== */
/* 默认开启，无需显式声明（但老代码里常见 Connection: keep-alive） */

GET /index.html HTTP/1.1
Host: example.com
Connection: keep-alive          ← HTTP/1.1 里这是默认值，可省略

HTTP/1.1 200 OK
Connection: keep-alive
Keep-Alive: timeout=5, max=100  ← 非标准头，告诉客户端空闲 5 秒后关闭、最多复用 100 次

/* ========== 复用后的时序 ========== */
浏览器                                   服务器
   │──── TCP + TLS 握手（只做一次）────────▶│  3 RTT（一次性成本）
   │◀───────────────────────────────────────│
   │──── GET /index.html ──────────────────▶│
   │◀─── 200 OK + HTML ─────────────────────│
   │──── GET /style.css ───────────────────▶│  复用！0 握手成本
   │◀─── 200 OK + CSS ──────────────────────│
   │──── GET /app.js ──────────────────────▶│  复用！
   │◀─── 200 OK + JS ───────────────────────│
   │──── GET /logo.png ────────────────────▶│  复用！
   │◀─── 200 OK + PNG ──────────────────────│

/* 总成本：3 RTT（握手）+ 4 RTT（请求响应）= 7 RTT
   对比短连接：4 × 5 RTT = 20 RTT
   → 节省近 3 倍，资源越多收益越大 */

/* ========== 服务器端配置（Nginx） ========== */
keepalive_timeout 65;             /* 空闲连接保持 65 秒 */
keepalive_requests 1000;          /* 一个连接最多处理 1000 个请求 */

/* ========== 什么时候会断开？ ========== */
/* ① 空闲超时（服务器配置的 keepalive_timeout）
   ② 达到 max requests
   ③ 服务器主动关闭（重启、负载均衡切换）
   ④ 客户端主动关闭（页面关闭、切换标签）
   ⚠️ 竞态问题：服务器刚好在你要发请求时关闭了连接 →
      客户端会收到 RST，请求失败，需要重试。
      浏览器会自己重试，但自己写 HTTP 客户端时要注意这个边界。 */

/* ========== Connection: close 的含义 ========== */
HTTP/1.1 200 OK
Connection: close
/* 服务器说："这个响应发完我就关连接"。客户端看到后不应再复用。
   什么时候该用：服务器要重启、请求处理出了严重问题、
   或者客户端发的是 HTTP/1.0 请求。 */`

const http2Detail = `/* ========== 一个 HTTP/2 连接里跑着什么 ========== */
/* 所有请求共用一个 TCP 连接，请求被切成【帧】，帧里带【流 ID】 */

连接建立
  │
  ├─ Stream 1 (GET /index.html)   ─┐
  ├─ Stream 3 (GET /style.css)    ─┤
  ├─ Stream 5 (GET /app.js)       ─┤  客户端发起的流 ID 都是奇数
  ├─ Stream 7 (GET /logo.png)     ─┤  （偶数留给服务端推送，已废弃）
  └─ Stream 9 (GET /api/data)     ─┘

/* 实际在网络上跑的是帧序列（示意）： */
[HEADERS stream=1][HEADERS stream=3][HEADERS stream=5][HEADERS stream=7][HEADERS stream=9]
[DATA stream=3 len=1200][DATA stream=1 len=16384][DATA stream=5 len=8192]
[DATA stream=9 len=120][DATA stream=3 len=200][DATA stream=1 len=16384]
[DATA stream=7 len=4096]...
/* ⭐ 注意：小响应（stream 9、stream 3）能先传完，
   不需要等 stream 1 那个大文件 —— 这就是多路复用。
   HTTP/1.1 里 stream 9 必须排在 stream 1 后面等完。 */

/* ========== 帧的类型（了解） ========== */
HEADERS   头部（含 HPACK 压缩后的字段）
DATA      响应体/请求体数据
SETTINGS  连接级配置（MAX_CONCURRENT_STREAMS、INITIAL_WINDOW_SIZE…）
WINDOW_UPDATE  流量控制
PRIORITY  优先级（已废弃）
RST_STREAM 中止某个流（不影响其他流）
PING      心跳
GOAWAY    优雅关闭（告诉对端"别再开新流了，但现有流会处理完"）
/* GOAWAY 是优雅重启的关键：负载均衡下线一个实例时用它，不会切断进行中的请求 */

/* ========== 头部压缩 HPACK ========== */
/* 请求 1（未压缩，约 400 字节）：
   :method: GET
   :scheme: https
   :authority: api.example.com
   :path: /v1/users
   user-agent: Mozilla/5.0 ...
   accept: application/json
   accept-encoding: gzip, deflate, br
   cookie: session_id=abc123
   ... */

/* 请求 2（HPACK 压缩后，约 20 字节）：
   静态表索引 ×5 + 动态表索引 ×4 + 少量字面量
   → 因为大部分头在请求 1 里已经出现过，HPACK 用【索引】代替整个字段 */

/* HPACK 的组成：
   ① 静态表：61 个最常见的头（:method: GET 等），协议内置
   ② 动态表：连接运行中累积的"最近用过的头"，两端同步维护
   ③ 霍夫曼编码：对字面量部分做编码

   ⚠️ 为什么 set-cookie 不能进动态表：
      HPACK 压缩有"上下文依赖"，如果攻击者能注入并观察压缩后长度，
      就可能推断出 Cookie 内容（类似 BREACH 攻击）。
      所以规范禁止把 set-cookie 放进动态表。 */

/* ========== 流优先级（已废弃，但要知道为什么） ========== */
/* 初衷：告诉服务器"先给我 CSS，图片可以慢点"
   实际：① 浏览器和服务器的实现不一致
        ② 依赖头部信息，而头部可能还没到达
        ③ HTTP/3 重新设计了（用"紧急程度 + 增量"模型）
   现状：Chrome 从 2020 年起不再发送 PRIORITY 帧，
        改为用自己的启发式规则（按资源类型和位置排） */

/* ========== 服务端推送（已废弃） ========== */
/* 初衷：服务器主动把 index.html 里引用的 CSS/JS 一起推过去，省掉客户端的发现过程
   问题：① 很难猜对（推了用户不需要的，反而浪费带宽和缓存）
        ② 客户端可能已经有缓存了，推送等于白推
        ③ 和缓存、优先级、流控的交互非常复杂
   现状：Chrome 在 2022 年彻底移除了 HTTP/2 推送。
        替代方案：<link rel="preload"> 由【客户端】决定要什么，更可控。 */`

const tcpHolDetail = `/* ========== TCP 层队头阻塞是怎么发生的 ========== */
/* HTTP/2 把多个响应切成帧交替发送，但 TCP 要求"字节流必须按顺序交付" */

网络上传送的 TCP 包（按序）：
  [包1: DATA stream=1][包2: DATA stream=3][包3: DATA stream=5][包4: DATA stream=7]
                                  ↓
                             ❌ 包2 丢失了！

内核缓冲区（TCP 收到的）：
  [包1 ✅][    ][包3 ✅ 等着][包4 ✅ 等着]
              ↑
        缺了包2，TCP 无法把它后面的数据交给 HTTP/2 层
        因为 TCP 保证的是"有序的字节流"

结果：
  · stream 1 的数据虽然到了，但必须等包2重传
  · stream 3、5、7 全部卡住
  · 明明是不同的流，却因为 TCP 的全局有序语义而互相牵连

/* ========== 丢包率对 HTTP/2 的影响 ========== */
丢包率 0.01%（优质有线网络）
  → 每 10000 个包丢 1 个，重传很快，影响可忽略 ✅ HTTP/2 表现极好

丢包率 0.5%（一般移动网络）
  → 每 200 个包丢 1 个，遇到一次就全连接停顿一下 ⚠️ 性能明显下降

丢包率 2%~3%（弱网/电梯/地铁）
  → ❌ HTTP/2 可能反而不如 HTTP/1.1 的多连接方案
     因为 6 个连接里丢包只影响那 1 个连接，其他 5 个照常跑
     而 HTTP/2 单连接丢包会让【所有流】一起等

/* ========== 这也解释了为什么"HTTP/2 总是更快"是错的 ========== */
/* 在良好网络 + 高并发小请求的场景：HTTP/2 大幅领先
   在弱网 + 少量大请求的场景：HTTP/2 可能持平甚至更差
   → 所以需要 HTTP/3 */

/* ========== HTTP/3 怎么解的 ========== */
/* QUIC 在 UDP 之上自己实现了可靠传输，但【每个流独立维护序号和重传】
   → 包2 丢了，只有 stream 3 需要重传
   → stream 1、5、7 的数据可以【立刻】交给应用层

   [stream1 数据 交付 ✅]
   [stream3 等包2重传 ⏳]
   [stream5 数据 交付 ✅]
   [stream7 数据 交付 ✅]

/* ========== 但 QUIC 也有代价 ========== */
/* · UDP 可能被企业防火墙拦截（需要回退 HTTP/2）
   · 用户态实现意味着更多 CPU 开销（不过现代网卡有 UDP 卸载）
   · 调试工具链不如 TCP 成熟（tcpdump 看到的全是加密的 UDP）
   · 部分 CDN 支持还不完整 */

/* ========== 结论：什么时候用哪个？ ========== */
/* 有 CDN 且支持 h3 → 让浏览器自动协商（写 Alt-Svc 头）
   内网/低丢包环境 → h2 完全够用
   弱网/移动端为主 → h3 收益明显
   无论如何：都必须先有 HTTPS（h2/h3 都要求加密） */`

const connectionDebug = `/* ========== 用 DevTools 看连接复用情况 ========== */
/* Network 面板 → 点开某个资源 → Timing 标签 */

Queued                排队等待（连接池满 或 该域名已达 6 个并发上限）
Stalled               被浏览器暂缓（等待其他更高优先级请求）
DNS Lookup            0ms 表示用了 DNS 缓存
Initial connection    0ms 表示复用了已有连接 ✅
SSL                   0ms 表示复用了 TLS 会话 ✅
Request sent
Waiting (TTFB)        ⭐ 到首字节，含服务器处理
Content Download

/* 判断技巧：
   · 大量请求的 Initial connection / SSL 都是 0ms → 连接复用良好
   · 某些请求的 Initial connection 很大 → 新建了连接（跨域、池满、被服务器关）
   · 一堆请求的 Queued/Stalled 很大 → 6 连接限制导致的排队（HTTP/1.1）
                                     或流控限制（HTTP/2） */

/* ========== Network 面板的 Connection ID 列 ========== */
/* 右键表头 → 勾选 "Connection ID"
   同一个 Connection ID 的资源 = 复用了同一个 TCP 连接
   → 一眼看出复用情况 */

/* ========== 用 curl 看协议版本与连接复用 ========== */
# 看协议版本（返回 HTTP/2 说明用了 h2）
curl -sI --http2 https://example.com | head -1

# 看是否支持 HTTP/3（看 Alt-Svc 头）
curl -sI https://example.com | grep -i alt-svc
# 输出示例：alt-svc: h3=":443"; ma=86400
# → 表示服务器说"我也支持 h3，你可以记住 86400 秒"

# 一次请求多个 URL 看复用（-v 会打印 "Re-using existing connection"）
curl -v https://example.com/a https://example.com/b 2>&1 | grep -i "re-using\\|Connected to"

/* ========== 检查 HTTP/2 是否真的启用 ========== */
# nginx 配置里要有：
listen 443 ssl http2;      # 老写法
# 或（Nginx 1.25.1+）
listen 443 ssl;
http2 on;
# 并且必须配 TLS（浏览器不支持明文 h2c）

/* ========== 检查 HTTP/3 (QUIC) 是否启用 ========== */
# nginx 需要额外模块：
listen 443 quic reuseport;
add_header Alt-Svc 'h3=":443"; ma=86400';
# 注意：还要放行 UDP 443 端口（很多防火墙默认只开 TCP 443）

/* ========== Chrome 里强制验证 HTTP/3 ========== */
chrome://flags/#enable-quic          → Enabled
DevTools → Network → Protocol 列     → 应显示 h3
/* 如果一直显示 h2：
   · 服务器没发 Alt-Svc 头
   · UDP 443 被防火墙拦截
   · 浏览器还没记住（首次访问用 h2，二次才用 h3） */

/* ========== 服务器端的连接数监控（重要） ========== */
# 看当前 ESTABLISHED 连接数
ss -tan state established | wc -l

# 看 TIME_WAIT 数量（短连接过多时会很高，说明客户端没复用）
ss -tan state time-wait | wc -l

# 看每个域名的连接数（排查某个客户端是否在疯狂新建连接）
ss -tan | awk '{print $5}' | cut -d: -f1 | sort | uniq -c | sort -rn | head`

const holSim = `// ===== 队头阻塞 vs 多路复用：三种连接策略的耗时模拟 =====

// 资源列表（单位 KB）
var RESOURCES = [
  { name: 'index.html', kb: 8 },
  { name: 'main.css', kb: 45 },
  { name: 'app.js', kb: 320 },       // ← 大文件，队头阻塞的元凶
  { name: 'vendor.js', kb: 180 },
  { name: 'logo.svg', kb: 3 },
  { name: 'api.json', kb: 2 },
  { name: 'avatar.png', kb: 12 },
  { name: 'font.woff2', kb: 28 }
]

var RTT = 60                  // ms
var BANDWIDTH = 1.5           // KB/ms（1.5 KB/ms ≈ 12 Mbps 下载带宽）
var MAX_CONNECTIONS = 6       // HTTP/1.1 浏览器并发上限

// 传输一个响应体需要的毫秒数
function transferMs(kb) {
  return kb / BANDWIDTH
}

// ---------- 策略 1：HTTP/1.0 短连接（每请求新建连接） ----------
function shortConnection() {
  var t = 0
  var timeline = []
  RESOURCES.forEach(function (r) {
    var handshake = RTT * 2       // TCP 握手 1 RTT + 关闭/TIME_WAIT 计 1 RTT
    var total = handshake + RTT + transferMs(r.kb)
    timeline.push({ name: r.name, start: t, end: t + total, phases: { handshake: handshake, wait: RTT, transfer: transferMs(r.kb) } })
    t += total
  })
  return { total: t, timeline: timeline, connections: RESOURCES.length }
}

// ---------- 策略 2：HTTP/1.1 keep-alive + 6 并发 ----------
// 每个连接=一条队列，队列内【严格串行】（这就是队头阻塞）
function keepAlive() {
  var conns = []                 // 每个元素是该连接的"当前可用时间"
  for (var i = 0; i < MAX_CONNECTIONS; i++) conns.push({ freeAt: RTT * 3, items: [] })   // 首次要 TCP+TLS
  var timeline = []
  RESOURCES.forEach(function (r) {
    // 选最早空闲的连接（浏览器大致如此；实际还有优先级）
    var best = conns[0]
    conns.forEach(function (c) { if (c.freeAt < best.freeAt) best = c })
    var start = best.freeAt
    var cost = RTT + transferMs(r.kb)         // 复用连接：只有 1 RTT
    best.freeAt = start + cost
    best.items.push(r.name)
    timeline.push({ name: r.name, start: start, end: best.freeAt, conn: conns.indexOf(best), phases: { wait: RTT, transfer: transferMs(r.kb) } })
  })
  var total = Math.max.apply(null, conns.map(function (c) { return c.freeAt }))
  return { total: total, timeline: timeline, connections: MAX_CONNECTIONS, connItems: conns.map(function (c) { return c.items }) }
}

// ---------- 策略 3：HTTP/2 单连接多路复用 ----------
// 所有响应切成帧交替发送，带宽被所有活跃流【共享】
// 简化模型：总时间 = 握手 + 所有字节的总传输时间 + 最大 RTT（复用同一连接）
function multiplexed() {
  var handshake = RTT * 3                       // TCP 1 + TLS 1.3 1 + 请求 1
  var totalBytes = RESOURCES.reduce(function (a, r) { return a + r.kb }, 0)
  // 总字节数不变，但所有流共享同一条带宽 → 全部传完的总时间仍然是 totalBytes/BANDWIDTH
  var busy = totalBytes / BANDWIDTH
  var timeline = []
  var cursor = 0
  // 简化的"公平轮转"模型：每个流的完成时刻 ≈ 它前面所有流字节之和 / 带宽
  var served = 0
  RESOURCES.forEach(function (r) {
    var startAt = handshake + served / BANDWIDTH * 0.6
    served += r.kb
    var endAt = handshake + served / BANDWIDTH
    timeline.push({ name: r.name, start: startAt, end: endAt, phases: { transfer: endAt - startAt } })
    cursor = Math.max(cursor, endAt)
  })
  return { total: cursor, timeline: timeline, connections: 1 }
}

// ---------- 打印结果 ----------
function bar(start, end, total, width) {
  var a = Math.round(start / total * width)
  var b = Math.max(a + 1, Math.round(end / total * width))
  return ' '.repeat(a) + '█'.repeat(b - a)
}

function report(title, result, note) {
  log('══════ ' + title + ' ══════')
  log('  总耗时: ' + Math.round(result.total) + 'ms   连接数: ' + result.connections)
  if (note) log('  ' + note)
  log('')
  log('  ' + '资源'.padEnd(14) + '时间轴（总长 ' + Math.round(result.total) + 'ms）')
  result.timeline.forEach(function (item) {
    log('  ' + item.name.padEnd(14) + bar(item.start, item.end, result.total, 46) +
        '  ' + Math.round(item.start) + '→' + Math.round(item.end) + 'ms')
  })
  log('')
  return result
}

log('页面资源：' + RESOURCES.map(function (r) { return r.name + '(' + r.kb + 'KB)' }).join('  '))
log('网络条件：RTT ' + RTT + 'ms，带宽 ' + (BANDWIDTH * 1000 * 8 / 1000000).toFixed(1) + ' Mbps（' + BANDWIDTH + ' KB/ms）')
log('')

var a = report('策略 1：HTTP/1.0 短连接（每请求新建）', shortConnection(),
  '每个资源都要 TCP 握手 + 关闭，握手成本占了大头')
var b = report('策略 2：HTTP/1.1 keep-alive + 6 并发', keepAlive(),
  '连接复用省掉握手，但每条连接内部【严格串行】→ 注意 app.js 把同连接的小文件堵住了')
var c = report('策略 3：HTTP/2 单连接多路复用', multiplexed(),
  '握手只做一次，所有响应并行交错，小文件不再被大文件堵住')

log('══ 对比总结 ══')
log('  HTTP/1.0 短连接      : ' + Math.round(a.total) + 'ms  (基准)')
log('  HTTP/1.1 keep-alive : ' + Math.round(b.total) + 'ms  (' +
    ((1 - b.total / a.total) * 100).toFixed(0) + '% 提升)')
log('  HTTP/2 多路复用      : ' + Math.round(c.total) + 'ms  (' +
    ((1 - c.total / a.total) * 100).toFixed(0) + '% 提升)')
log('')

log('══ 队头阻塞在哪里发生 ══')
log('  看策略 2 的输出：app.js (320KB) 需要约 ' +
    Math.round(transferMs(320)) + 'ms 传输，')
log('  和它共用同一条连接的小资源必须等它传完才能开始。')
log('  HTTP/1.1 的"6 并发"只是把队列从 1 条变成 6 条，')
log('  每条队列内部的队头阻塞依然存在。')
log('')
log('  HTTP/2 把这些字节切成帧交替发送，')
log('  小响应可以"插队"先传完 —— 这就是多路复用的价值。')
log('')

log('══ 换个资源顺序，看看 HTTP/1.1 有多脆弱 ══')
var originalRes = RESOURCES.slice()
// 把大文件放第一个（很常见：SPA 的 vendor chunk 在 head 里）
RESOURCES = [
  { name: 'vendor.js', kb: 500 },    // 500KB 的大包
  { name: 'index.html', kb: 8 },
  { name: 'main.css', kb: 45 },
  { name: 'api.json', kb: 2 },
  { name: 'logo.svg', kb: 3 }
]
log('  新的资源顺序：' + RESOURCES.map(function (r) { return r.name + '(' + r.kb + 'KB)' }).join('  '))
log('')
var b2 = report('HTTP/1.1 遇到"大文件排最前"', keepAlive(), '注意后面那些小资源要等多久')
var c2 = report('HTTP/2 遇到同样的情况', multiplexed(), '多路复用让小资源不必等大文件')
log('  HTTP/1.1: ' + Math.round(b2.total) + 'ms')
log('  HTTP/2  : ' + Math.round(c2.total) + 'ms')
log('')
log('💡 结论：HTTP/1.1 的性能【依赖资源顺序】，')
log('   所以那时候要做"关键 CSS 内联、JS 放 body 末尾"这些手工优化；')
log('   HTTP/2 之后这些小技巧的收益大幅下降（但顺序仍然有一点影响）。')

RESOURCES = originalRes

log('')
log('══════ 换个更真实的场景：很多小接口 + 高延迟 ══════')
log('')
RTT = 120                        // 高延迟（跨境/移动网络）
RESOURCES = []
for (var i = 1; i <= 24; i++) RESOURCES.push({ name: 'api/' + i, kb: 2 })
log('  24 个 2KB 的小接口 + RTT ' + RTT + 'ms')
log('  这是 HTTP/2 真正大显身手的场景（HTTP/1.1 的"6 连接串行"会很惨）')
log('')
var h1 = report('HTTP/1.1：6 条连接，每条串行 4 个请求', keepAlive(),
  '每条连接 4 个请求 × (RTT + 传输) —— 存在 4 轮往返')
var h2 = report('HTTP/2：单连接全部并行', multiplexed(),
  '握手一次，24 个请求同时发出去')

log('  HTTP/1.1: ' + Math.round(h1.total) + 'ms')
log('  HTTP/2  : ' + Math.round(h2.total) + 'ms')
log('  提升: ' + ((1 - h2.total / h1.total) * 100).toFixed(0) + '%')
log('')
log('💡 这才是 HTTP/2 的主战场：')
log('   · 请求数量多（并发度高）')
log('   · 每个请求都很小（RTT 占主导，而非带宽）')
log('   · RTT 高（跨境、移动网络）')
log('')
log('   反过来，如果只是下载一个大文件，HTTP/2 和 HTTP/1.1 几乎没有差别 ——')
log('   因为瓶颈是带宽而不是连接数。')
log('')
logSuccess('记住演进主线：短连接(握手太贵) → keep-alive(队头阻塞) → 多路复用(TCP 阻塞) → QUIC(全解决)')`
</script>
