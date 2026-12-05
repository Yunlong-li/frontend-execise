<template>
  <div>
    <h1 class="page-title">HTTPS 与 TLS</h1>
    <p class="page-subtitle">HTTPS = HTTP + TLS —— 加密、防篡改、验身份，三件事一起解决</p>

    <h1 class="page-title">HTTPS 与 TLS</h1>
    <p class="page-subtitle">HTTPS = HTTP + TLS —— 加密、防篡改、验身份，三件事一起解决</p>

    <div class="highlight-box">
      <strong>为什么必须有 HTTPS：明文 HTTP 的三个致命问题。</strong>
      <strong>① 窃听</strong>——同一 WiFi 下任何人都能看到你的密码、Cookie、身份证号；
      <strong>② 篡改</strong>——运营商/黑客可以在页面里插入广告、替换下载链接、改 JS 逻辑；
      <strong>③ 冒充</strong>——伪造一个一模一样的"银行网站"骗走你的账号。
      TLS 恰好对应解决这三件事：<strong>加密、完整性校验、身份验证</strong>。
    </div>

    <!-- ===== 三个问题 ===== -->
    <h2 class="section-title">🕵️ 明文 HTTP 到底有多危险</h2>

    <table class="data-table">
      <thead>
        <tr><th>攻击</th><th>怎么做</th><th>后果</th><th>TLS 怎么防</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>窃听</strong>（被动）</td>
          <td>在同一局域网/公共 WiFi 抓包，直接读明文</td>
          <td>账号密码、Cookie、聊天内容全部泄露</td>
          <td>对称加密，中间人只看得到密文</td>
        </tr>
        <tr>
          <td><strong>篡改</strong>（主动）</td>
          <td>中间人修改经过的响应，插入广告或恶意脚本</td>
          <td>用户被注入广告、被偷 Cookie、被装木马</td>
          <td>完整性校验（MAC/AEAD），改一个字节就验不过</td>
        </tr>
        <tr>
          <td><strong>冒充</strong></td>
          <td>DNS 劫持 + 伪造站点，域名看起来完全一致</td>
          <td>钓鱼、账号被盗</td>
          <td>证书链验证 + CA 签名，拿不到对应证书就装不了</td>
        </tr>
        <tr>
          <td><strong>降级攻击</strong></td>
          <td>把 <code>https://</code> 请求拦下来，回一个 301 到 <code>http://</code></td>
          <td>用户以为还是安全站点，实际已明文</td>
          <td>HSTS：浏览器强制只用 HTTPS</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ "我的网站没有敏感数据，不需要 HTTPS"——这个想法已经过时了。</strong>
      即使没有登录功能，明文页面也会被<strong>插入广告/挖矿脚本</strong>；
      而且现代浏览器对这些 API 有<strong>硬性要求</strong>：
      地理定位、摄像头、麦克风、Service Worker、剪贴板、<code>crypto.subtle</code>、
      HTTP/2、大量 PWA 能力——<strong>统统只在 HTTPS 下可用</strong>。
      <code>localhost</code> 是唯一被豁免的例外。
    </div>

    <!-- ===== 混合加密 ===== -->
    <h2 class="section-title">🔐 核心设计：为什么"两种加密"都要用</h2>
    <div class="section-content">
      <p>这是 TLS 最巧妙的地方，也是理解 TLS 的关键：</p>
      <p><strong>非对称加密</strong>（RSA / ECDSA / ECDHE）：<strong>安全但慢</strong>（比对称慢几个数量级），
      而且有长度限制。<br/>
      <strong>对称加密</strong>（AES-GCM / ChaCha20-Poly1305）：<strong>快</strong>，适合加密大量数据，
      但问题是"双方怎么安全地约定同一个密钥"。</p>
      <p>TLS 的答案：<strong>用非对称加密，只做一件事——安全地协商出对称密钥；之后所有数据都用对称加密。</strong></p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 230"
        role="img"
        aria-label="混合加密三步：非对称加密协商会话密钥，再用对称加密传输数据"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="crypto-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="230" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in cryptoNodes.length - 1"
          :key="'arr-' + i"
          :d="cryptoArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#crypto-arrow)"
        />

        <g v-for="(node, i) in cryptoNodes" :key="'node-' + i">
          <rect
            :x="node.x"
            y="50"
            width="250"
            height="130"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 125"
            y="100"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="16"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 125"
            y="132"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="13"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ hybridCrypto }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么 <code>ECDHE</code> 比 <code>RSA</code> 密钥交换更好？</strong>
      因为它提供<strong>前向保密（Forward Secrecy）</strong>：
      每次会话用临时密钥，即使服务器的长期私钥将来泄露，
      <strong>攻击者也无法解密过去录下的流量</strong>。
      用纯 RSA 密钥交换则相反——私钥一泄露，历史上所有被抓的流量都能被解开。
      所以现代配置都优先 <code>ECDHE</code>（TLS 1.3 甚至<strong>只允许</strong>这类临时密钥交换）。
    </div>

    <!-- ===== 证书 ===== -->
    <h2 class="section-title">📜 证书链：信任是怎么建立的</h2>

    <pre class="code-block">{{ certChain }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>验证项</th><th>检查什么</th><th>失败时的浏览器报错</th></tr>
      </thead>
      <tbody>
        <tr><td>域名匹配</td><td>证书的 SAN 列表是否包含当前域名</td><td><code>NET::ERR_CERT_COMMON_NAME_INVALID</code></td></tr>
        <tr><td>有效期</td><td>当前时间是否在 notBefore ~ notAfter 之间</td><td><code>NET::ERR_CERT_DATE_INVALID</code>（最常见：忘续期）</td></tr>
        <tr><td>签名链完整</td><td>能否一路验到内置的根 CA</td><td><code>NET::ERR_CERT_AUTHORITY_INVALID</code>（少发中间证书）</td></tr>
        <tr><td>未被吊销</td><td>CRL / OCSP 查询</td><td><code>NET::ERR_CERT_REVOKED</code></td></tr>
        <tr><td>算法强度</td><td>是否用了已被弃用的弱算法（SHA-1、RSA-1024）</td><td><code>NET::ERR_CERT_WEAK_SIGNATURE_ALGORITHM</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ "证书链不完整"是自己部署时最常见的坑。</strong>
      服务器只发了自己的域名证书，<strong>忘了发中间 CA 证书</strong>。
      在电脑浏览器上可能正常（因为浏览器会自己去补下载中间证书并缓存），
      但<strong>手机 App、curl、Java 客户端、部分老设备会直接报错</strong>——
      于是出现"网页能开、App 请求失败"的诡异现象。
      <br/>
      <strong>检查方法：</strong><code>openssl s_client -connect yourdomain:443 -showcerts</code>，
      看返回了几张证书。正常应该至少 2 张（域名证书 + 中间证书）。
    </div>

    <div class="highlight-box">
      <strong>💡 证书类型与成本：</strong>
      <strong>DV</strong>（域名验证）——只验证域名所有权，几分钟签发，<strong>免费</strong>（Let's Encrypt），个人/小站首选；
      <strong>OV</strong>（组织验证）——验证企业身份，付费；
      <strong>EV</strong>（扩展验证）——最严格，但<strong>现代浏览器已不再显示绿色地址栏</strong>，
      所以"为了显示绿锁而买 EV"已经不值了。
      <strong>从加密强度看，三者完全一样。</strong>
    </div>

    <!-- ===== TLS 版本 ===== -->
    <h2 class="section-title">⚡ TLS 1.2 vs 1.3：快在哪里</h2>

    <table class="data-table">
      <thead>
        <tr><th></th><th>TLS 1.2</th><th>TLS 1.3</th></tr>
      </thead>
      <tbody>
        <tr><td>完整握手</td><td>2 RTT</td><td><strong>1 RTT</strong></td></tr>
        <tr><td>会话恢复</td><td>1 RTT（Session Ticket）</td><td>1 RTT，且支持 <strong>0-RTT</strong></td></tr>
        <tr><td>密钥交换</td><td>RSA 或 (EC)DHE</td><td><strong>只允许 (EC)DHE</strong>（强制前向保密）</td></tr>
        <tr><td>加密套件数</td><td>几十个（配置复杂、易配错）</td><td><strong>5 个</strong>（已剔除所有不安全组合）</td></tr>
        <tr><td>握手加密</td><td>证书等部分明文</td><td><strong>除了 SNI 基本全加密</strong></td></tr>
        <tr><td>压缩</td><td>有（已被证明不安全，禁用）</td><td>移除</td></tr>
        <tr><td>重协商</td><td>支持（有安全隐患）</td><td>移除（改用 KeyUpdate）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 0-RTT 不是"没有代价"。</strong>
      0-RTT 允许客户端在第一个包里就带上请求数据（省掉一个往返），
      但它<strong>可以被重放</strong>——攻击者录下这个包，再发一次，服务器会当成新请求处理。
      所以规范要求：<strong>0-RTT 只能用于幂等请求</strong>（GET 之类）。
      而且大多数服务器默认<strong>关闭</strong> 0-RTT，因为收益（省 1 RTT）和风险不成正比。
    </div>

    <!-- ===== HTTPS 带来的其他好处 ===== -->
    <h2 class="section-title">🎁 HTTPS 附带的隐藏福利</h2>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>为什么需要 HTTPS</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>HTTP/2 与 HTTP/3</strong></td><td>规范要求/浏览器实现上只支持加密版本（HTTP/2 over TLS）</td></tr>
        <tr><td><strong>Service Worker / PWA</strong></td><td>能拦截并改写所有请求的脚本，权限太大，必须限制在安全上下文</td></tr>
        <tr><td><strong>地理定位、摄像头、麦克风</strong></td><td>敏感能力，只在安全上下文暴露</td></tr>
        <tr><td><strong>剪贴板读写、Notification</strong></td><td>同上</td></tr>
        <tr><td><strong>Web Crypto API</strong></td><td><code>crypto.subtle</code> 只在安全上下文可用（是加密原语，本身就必须可信）</td></tr>
        <tr><td><strong>HTTP 压缩（Brotli）</strong></td><td>BREACH 攻击使得明文上启用压缩有风险，浏览器只对 HTTPS 开放 Brotli</td></tr>
        <tr><td><strong>Referer 完整传递</strong></td><td>HTTPS→HTTP 降级时 <code>Referer</code> 会被剥掉</td></tr>
        <tr><td><strong>SEO 与用户信任</strong></td><td>搜索引擎降权；浏览器对 HTTP 页面显示"不安全"警告</td></tr>
      </tbody>
    </table>

    <!-- ===== HSTS ===== -->
    <h2 class="section-title">🔒 HSTS：把"只用 HTTPS"变成硬约束</h2>

    <pre class="code-block">{{ hsts }}</pre>

    <div class="highlight-box error">
      <strong>❌ 只做 301 跳转是不够的。</strong>
      <code>http://example.com</code> → 301 → <code>https://example.com</code>
      看似安全，但<strong>第一次的那个明文请求可以被中间人拦下</strong>——
      攻击者不转发 301，而是直接冒充整个网站。
      <strong>HSTS 的价值就是消灭"第一次"</strong>：浏览器记住这个域名只能用 HTTPS，
      之后你在地址栏敲 <code>example.com</code>，浏览器<strong>在发请求之前</strong>就自己换成 <code>https://</code>，
      明文请求根本不会发出去。
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 上线 HSTS 的正确顺序（别一上来就写一年）：</strong>
      <strong>①</strong> 先确认全站（含所有子域）HTTPS 都正常，包括图片、API、第三方回调；
      <strong>②</strong> 用 <code>max-age=300</code> 试运行，观察有没有出问题；
      <strong>③</strong> 逐步加到 <code>86400</code> → <code>31536000</code>；
      <strong>④</strong> 最后才考虑 <code>includeSubDomains</code> 和 <code>preload</code>。
      <br/>
      <strong>原因：</strong>一旦写了 <code>includeSubDomains</code>，而你有个子域没配证书，
      那个子域就直接<strong>无法访问</strong>（用户连"忽略警告继续"的按钮都没有）。
      <code>preload</code> 更狠——提交到浏览器内置列表后，移除要等几个月。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧪 可运行：HTTPS 握手与证书校验模拟</h2>
    <div class="section-content">
      <p>下面这段代码模拟了 <strong>TLS 握手过程</strong>（对比 1.2 / 1.3 的往返次数）
      以及<strong>证书链校验</strong>：它会逐项检查域名匹配、有效期、签名链、吊销状态，
      并给出和浏览器一致的错误码。</p>
    </div>

    <CodeRunner :initial-code="tlsSim" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>模拟器会演示几个真实故障场景：
      <strong>①</strong> 证书过期（最常见的线上事故，因为忘了续期）；
      <strong>②</strong> 只发了域名证书、没发中间证书（表现为"浏览器正常、App 报错"）；
      <strong>③</strong> 域名不匹配（用了 <code>www</code> 证书访问裸域名）；
      <strong>④</strong> 自签名证书（内部系统常犯，浏览器直接拦截）。
    </div>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      <strong>①</strong> HTTPS 解决窃听、篡改、冒充三个问题，且是大量现代 Web API 的前提；
      <strong>②</strong> 混合加密：非对称只用来协商，对称用来传数据；
      <strong>③</strong> 证书信任来自 CA 链，<strong>中间证书必须一起发</strong>；
      <strong>④</strong> TLS 1.3 把握手砍到 1 RTT 并强制前向保密；
      <strong>⑤</strong> HSTS 消灭"第一次明文请求"，但上线要从小 max-age 开始。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 混合加密三步：横向节点图（灰=非对称，琥珀=协商密钥，绿=对称传输）
const cryptoNodes = [
  { title: '非对称加密', desc: '慢但安全', x: 50, bg: '#f1f5f9', border: '#9ca3af', text: '#6b7280' },
  { title: '协商出会话密钥', desc: '只在握手阶段做一次', x: 365, bg: '#dcfce7', border: '#86efac', text: '#166534' },
  { title: '对称加密传数据', desc: '快，全程使用', x: 680, bg: '#dcfce7', border: '#86efac', text: '#166534' },
]

const cryptoArrow = (i: number) => {
  const from = cryptoNodes[i].x + 256
  const to = cryptoNodes[i + 1].x - 6
  return 'M ' + from + ' 115 L ' + to + ' 115'
}

const hybridCrypto = `/* ========== 非对称加密：只用来"安全地约定密钥" ========== */
/* 特点：公钥加密 → 私钥解密（或反之）
   优点：不用事先共享密钥，能解决"第一次怎么安全通信"
   缺点：极慢（RSA-2048 大约是 AES 的 1/1000 速度），且有长度限制（一次只能加密几百字节）
   所以：绝不能用来加密整个页面 */

/* ========== 对称加密：用来加密真正的数据 ========== */
/* 特点：同一个密钥加密和解密
   优点：极快，硬件有 AES-NI 指令加速，能跑满网卡
   缺点：双方必须都有这把钥匙 —— 而"怎么安全地把钥匙给对方"就是难题 */

/* ========== TLS 的解法（以 TLS 1.3 为例） ========== */
客户端                                              服务器
  │                                                  │
  │  自己生成一个临时密钥对 (私钥a, 公钥A)             │
  │                                                  │
  │──── ClientHello + 公钥A ────────────────────────▶│
  │                                                  │  服务器也有临时密钥对 (私钥b, 公钥B)
  │                                                  │  用公钥A + 私钥b 算出共享秘密 S
  │◀─── ServerHello + 公钥B + 证书 ─────────────────│
  │                                                  │
  │  用公钥B + 私钥a 也算出同一个共享秘密 S            │
  │  （神奇之处：双方各自算，结果相同，而 S 从未在网络上传输过）│
  │                                                  │
  │  双方各自用 S 派生出会话密钥（对称密钥）           │
  │                                                  │
  │══════ 之后全部用对称加密（AES-GCM）通信 ═══════════│

/* 这个算法叫 ECDHE（椭圆曲线 Diffie-Hellman 临时密钥交换）
   · 临时（Ephemeral）= 每次握手都换新密钥对 → 前向保密
   · 网络上看不到共享秘密 S，只能看到两个公钥
   · 就算攻击者录下全部流量，没有私钥 a 或 b 就算不出 S

/* ========== 证书在这里的作用 ========== */
/* 上面的流程有个漏洞：客户端怎么知道"公钥B 真的是服务器的"？
   中间人完全可以自己生成一对密钥，把自己的公钥发给客户端。
   → 这就是【证书】的作用：
     服务器用证书把"公钥B"和自己的身份绑在一起，并由 CA 签名背书。
     客户端验证证书可信后，才相信"这个公钥属于这个域名"。

   ⚠️ 注意：TLS 1.3 里证书本身也是加密传输的（1.2 里是明文），
      所以中间人连"你在访问哪个网站"都不容易看出来（除了 SNI）。 */

/* ========== 性能开销实测参考（现代硬件） ========== */
/* TLS 握手（1.3，含证书验证）：约 1~5ms CPU 时间
   数据加密（AES-GCM）：吞吐可达数 GB/s，几乎不影响带宽
   → 结论："HTTPS 慢"在 TLS 1.3 + AES-NI 时代已经不成立。
     真正的开销是【额外的网络往返】，而不是 CPU。 */`

const certChain = `/* ========== 证书链的完整结构 ========== */
/* 服务器在握手时会发送【服务器证书 + 中间证书】，但通常【不发送根证书】
   （因为根证书已经在浏览器/操作系统的信任库里了） */

  ┌─────────────────────────────────────────────────┐
  │  根 CA 证书（Root CA）                          │
  │  · 自签名（自己给自己签名）                      │
  │  · 内置在浏览器/操作系统的信任库里                │
  │  · 私钥离线保存，极少使用                        │
  │  · 例：ISRG Root X1（Let's Encrypt）            │
  └───────────────────┬─────────────────────────────┘
                      │ 用私钥签名
                      ▼
  ┌─────────────────────────────────────────────────┐
  │  中间 CA 证书（Intermediate CA）                │
  │  · 由根 CA 签发                                 │
  │  · ⭐ 服务器必须把它一起发给客户端               │
  │  · 例：R3（Let's Encrypt 的中间证书）           │
  └───────────────────┬─────────────────────────────┘
                      │ 用私钥签名
                      ▼
  ┌─────────────────────────────────────────────────┐
  │  服务器证书（Leaf / End-entity Certificate）    │
  │  · 由中间 CA 签发                               │
  │  · 里面包含：                                  │
  │      - 域名列表（SAN：api.example.com, ...）    │
  │      - 有效期（notBefore / notAfter）           │
  │      - 服务器公钥                               │
  │      - 签发者信息、签名值                       │
  └─────────────────────────────────────────────────┘

/* ========== 客户端验证流程 ========== */
1. 取出服务器证书，检查域名是否匹配（看 SAN 字段，不再看 CN）
2. 检查当前时间是否在有效期内
3. 用【中间证书的公钥】验证【服务器证书的签名】是否有效
4. 用【根证书的公钥】验证【中间证书的签名】是否有效
5. 根证书是否在我的信任库里？（是 → 信任链成立）
6. 检查吊销状态（CRL / OCSP）
7. 检查算法强度（拒绝 SHA-1、RSA-1024 等）

/* 任何一步失败 → 浏览器整页警告，JS 拿不到响应 */

/* ========== 排查命令 ========== */
# 看服务器发了哪些证书（正常应该 ≥ 2 张）
openssl s_client -connect api.example.com:443 -showcerts

# 只看证书链的摘要
openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -subject -issuer -dates

# 检查证书里包含哪些域名（SAN）
openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -text | grep -A1 "Subject Alternative Name"

# 检查剩余有效期（监控告警应该做这件事）
openssl s_client -connect api.example.com:443 2>/dev/null | openssl x509 -noout -enddate

/* ========== 混合内容（Mixed Content）：HTTPS 页面的隐形杀手 ========== */
/* 页面是 HTTPS，但里面引用了 http:// 的资源：
   · <img src="http://...">     → 浏览器会【自动升级】成 https 尝试加载
   · <script src="http://...">  → ⛔ 浏览器【直接阻止】（因为会破坏整个页面的安全性）
   · fetch('http://...')        → ⛔ 直接阻止

   修法：全站资源都改成 https:// 或协议相对 // 或相对路径。
   排查：DevTools Console 里会明确报 "Mixed Content" 错误。 */`

const hsts = `/* ========== 服务端下发 HSTS ========== */
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

/* max-age          ：浏览器记住这个策略的秒数（每次收到响应都会刷新）
   includeSubDomains：所有子域也强制 HTTPS（⚠️ 危险，确保所有子域都有证书）
   preload          ：申请加入浏览器内置的预加载列表（⚠️ 极难撤销）

/* ========== 分级上线策略 ========== */
/* 第 1 步：小 max-age 试水，观察是否有人报错 */
Strict-Transport-Security: max-age=300

/* 第 2 步：确认没问题，加到一个小时 */
Strict-Transport-Security: max-age=3600

/* 第 3 步：稳定后加到一天、一个月 */
Strict-Transport-Security: max-age=2592000

/* 第 4 步：最终形态（只在所有子域都确认 HTTPS 正常后） */
Strict-Transport-Security: max-age=31536000; includeSubDomains

/* 第 5 步：谨慎考虑 preload
   提交地址：hstspreload.org
   ⚠️ 一旦进入 Chrome 内置列表，撤销需要等下一个 Chrome 版本发布
      并且要经过数月才能覆盖所有用户 */

/* ========== HSTS 生效后会发生什么 ========== */
/* 用户在地址栏输入：example.com            （没写协议！） */
/* 普通情况：浏览器默认用 http:// → 发一个明文请求 → 可能被劫持 */
/* 有 HSTS ：浏览器【在发请求之前】就改写成 https:// → 明文请求不存在 */

/* 更强的效果：即使页面里写了 http://example.com/logo.png，
   浏览器也会自动升级为 https://（307 Internal Redirect）
   → 连"混合内容"都被顺手解决了 */

/* ========== HSTS 的边界与坑 ========== */
/* ① 只对【有过 HSTS 记录的浏览器】生效 —— 所以第一次访问还是可能被劫持
      （preload 才能解决"第一次"，因为浏览器出厂就内置了策略） */
/* ② 只对 HTTPS 响应里下发的 HSTS 生效 —— 明文响应里的 HSTS 头会被【忽略】
      （否则攻击者可以伪造一个明文响应下发 HSTS 把网站搞坏） */
/* ③ 一旦 includeSubDomains，子域没有有效证书就完全无法访问 */
/* ④ 本地开发环境不要加 HSTS，否则 localhost 之外的测试域名会被强制跳 https */

/* ========== 其他相关安全头（配套使用） ========== */
/* 升级不安全请求（比 HSTS 更直接的"混合内容"方案） */
Content-Security-Policy: upgrade-insecure-requests

/* 禁止被 iframe 嵌入 */
Content-Security-Policy: frame-ancestors 'none'

/* 明确告知浏览器本站只支持 HTTPS（也影响浏览器地址栏的"不安全"提示） */
/* 现代浏览器：看到 HSTS 头后会移除"不安全"警告并锁定 https */

/* ========== 用 curl 验证 HSTS 是否生效 ========== */
# 应该能看到 strict-transport-security 头
curl -sI https://yourdomain.com | grep -i strict

# 验证 http 是否 301 跳到 https（并且这个 301 只是给老浏览器兜底）
curl -sI http://yourdomain.com | head -1`

const tlsSim = `// ===== TLS 握手 + 证书链校验模拟 =====

// ---------- ① 握手往返次数对比 ----------
function handshake(version, opts) {
  opts = opts || {}
  var steps = []
  if (version === '1.2') {
    steps.push({ msg: 'ClientHello', dir: '→', bytes: 512, note: '版本/加密套件列表 + 随机数 A' })
    steps.push({ msg: 'ServerHello', dir: '←', bytes: 256, note: '选定套件 + 随机数 B' })
    steps.push({ msg: 'Certificate', dir: '←', bytes: 3200, note: '服务器证书链（明文！）' })
    steps.push({ msg: 'ServerKeyExchange', dir: '←', bytes: 512, note: '密钥交换参数' })
    steps.push({ msg: 'ServerHelloDone', dir: '←', bytes: 4, note: '' })
    steps.push({ msg: '[客户端验证证书]', dir: '·', bytes: 0, note: '本地计算，不占往返' })
    steps.push({ msg: 'ClientKeyExchange', dir: '→', bytes: 512, note: '用公钥加密的预主密钥' })
    steps.push({ msg: 'ChangeCipherSpec + Finished', dir: '→', bytes: 64, note: '此后加密' })
    steps.push({ msg: 'ChangeCipherSpec + Finished', dir: '←', bytes: 64, note: '' })
    if (opts.resumed) {
      return { rtt: 1, steps: [
        { msg: 'ClientHello + SessionTicket', dir: '→', bytes: 600, note: '带上次的会话票据' },
        { msg: 'ServerHello + Finished', dir: '←', bytes: 300, note: '恢复会话，跳过证书与密钥交换 ✅' }
      ], encrypted: false }
    }
    return { rtt: 2, steps: steps, encrypted: false }
  }
  // TLS 1.3
  if (opts.resumed0RTT) {
    return { rtt: 0, steps: [
      { msg: 'ClientHello + KeyShare + 应用数据', dir: '→', bytes: 1200, note: '⚠️ 0-RTT：第一个包就带请求数据' },
      { msg: 'ServerHello + 响应数据', dir: '←', bytes: 900, note: '省掉全部握手往返' }
    ], encrypted: true }
  }
  if (opts.resumed) {
    return { rtt: 1, steps: [
      { msg: 'ClientHello + KeyShare + PSK', dir: '→', bytes: 700, note: '用上次的预共享密钥' },
      { msg: 'ServerHello + Finished', dir: '←', bytes: 300, note: '' },
      { msg: 'Finished + 应用数据', dir: '→', bytes: 200, note: '' }
    ], encrypted: true }
  }
  return { rtt: 1, steps: [
    { msg: 'ClientHello + KeyShare', dir: '→', bytes: 640, note: '⭐ 直接带上自己的公钥（省一个往返）' },
    { msg: 'ServerHello + KeyShare', dir: '←', bytes: 320, note: '' },
    { msg: '{EncryptedExtensions}', dir: '←', bytes: 64, note: '从这里开始全部加密' },
    { msg: '{Certificate}', dir: '←', bytes: 3200, note: '证书也是加密传输的（1.2 里是明文）' },
    { msg: '{CertificateVerify}', dir: '←', bytes: 264, note: '用私钥签名证明持有私钥' },
    { msg: '{Finished}', dir: '←', bytes: 64, note: '' },
    { msg: 'Finished + 应用数据', dir: '→', bytes: 512, note: '可以和请求一起发出' }
  ], encrypted: true }
}

function reportHandshake(title, version, opts, rttMs) {
  var r = handshake(version, opts)
  log('── ' + title)
  log('   TLS ' + version + '   往返次数: ' + r.rtt + ' RTT   ' +
      (rttMs ? '（RTT ' + rttMs + 'ms → 握手约 ' + (r.rtt * rttMs) + 'ms）' : ''))
  r.steps.forEach(function (s) {
    log('     ' + String(s.bytes).padStart(5) + 'B  ' + s.dir + '  ' + s.msg.padEnd(34) +
        (s.note ? '# ' + s.note : ''))
  })
  log('')
  return r
}

log('══════════ ① TLS 握手往返对比 ══════════')
log('')
reportHandshake('TLS 1.2 完整握手', '1.2', {}, 40)
reportHandshake('TLS 1.2 会话恢复', '1.2', { resumed: true }, 40)
reportHandshake('TLS 1.3 完整握手', '1.3', {}, 40)
reportHandshake('TLS 1.3 会话恢复', '1.3', { resumed: true }, 40)
reportHandshake('TLS 1.3 + 0-RTT', '1.3', { resumed0RTT: true }, 40)

log('💡 结论：')
log('   · TLS 1.3 完整握手只要 1 RTT（1.2 要 2 RTT）')
log('   · 会话恢复后两者都是 1 RTT，但 1.3 把证书也加密了')
log('   · 0-RTT 能省掉全部握手往返，但有重放风险，只用于幂等请求')

log('')
log('══════════ ② 证书链校验模拟 ══════════')
log('')

var ROOT_CA = { name: 'ISRG Root X1', selfSigned: true, inTrustStore: true }
var INT_CA = { name: 'R3 (Let\\'s Encrypt)', issuer: 'ISRG Root X1', valid: true }

function verifyCert(scenario) {
  var checks = []
  var now = scenario.now || Date.now()

  // ① 域名匹配
  if (scenario.san.indexOf(scenario.host) >= 0) {
    checks.push({ ok: true, item: '域名匹配', detail: '证书 SAN 包含 ' + scenario.host })
  } else if (scenario.san.indexOf('*.' + scenario.host.split('.').slice(1).join('.')) >= 0) {
    checks.push({ ok: true, item: '域名匹配', detail: '通配符证书匹配 ' + scenario.host })
  } else {
    checks.push({ ok: false, item: '域名匹配', detail: '证书只包含 [' + scenario.san.join(', ') + ']，不匹配 ' + scenario.host, code: 'NET::ERR_CERT_COMMON_NAME_INVALID' })
  }

  // ② 有效期
  if (now < scenario.notBefore) {
    checks.push({ ok: false, item: '有效期', detail: '证书尚未生效（notBefore 在未来）', code: 'NET::ERR_CERT_DATE_INVALID' })
  } else if (now > scenario.notAfter) {
    var days = Math.round((now - scenario.notAfter) / 86400000)
    checks.push({ ok: false, item: '有效期', detail: '证书已过期 ' + days + ' 天 ⚠️ 最常见的事故原因', code: 'NET::ERR_CERT_DATE_INVALID' })
  } else {
    var left = Math.round((scenario.notAfter - now) / 86400000)
    checks.push({ ok: true, item: '有效期', detail: '还有 ' + left + ' 天过期' + (left < 30 ? ' ⚠️ 建议尽快续期' : '') })
  }

  // ③ 签名链
  if (!scenario.selfSigned && scenario.hasIntermediate) {
    checks.push({ ok: true, item: '签名链完整', detail: '域名证书 ← R3 ← ISRG Root X1' })
  } else if (scenario.selfSigned) {
    checks.push({ ok: false, item: '签名链完整', detail: '自签名证书，不在信任库里', code: 'NET::ERR_CERT_AUTHORITY_INVALID' })
  } else {
    checks.push({ ok: false, item: '签名链完整', detail: '❌ 只发了域名证书，缺少中间证书 R3', code: 'NET::ERR_CERT_AUTHORITY_INVALID' })
  }

  // ④ 吊销状态
  if (scenario.revoked) {
    checks.push({ ok: false, item: '吊销状态', detail: '证书已被 CA 吊销', code: 'NET::ERR_CERT_REVOKED' })
  } else {
    checks.push({ ok: true, item: '吊销状态', detail: 'OCSP 检查通过（未吊销）' })
  }

  return checks
}

function reportCert(title, scenario) {
  log('── ' + title)
  var checks = verifyCert(scenario)
  var failed = checks.filter(function (c) { return !c.ok })
  checks.forEach(function (c) {
    log('   ' + (c.ok ? '✅' : '❌') + ' ' + c.item.padEnd(14) + c.detail)
  })
  if (failed.length) {
    log('   → 结果: 浏览器拦截整页，显示红色警告')
    log('   → 错误码: ' + failed[0].code)
    log('   → JS 层: fetch 会直接抛错，拿不到任何响应内容')
  } else {
    log('   → 结果: ✅ 验证通过，连接建立，浏览器地址栏显示锁标')
  }
  log('')
}

var DAY = 86400000
var now = Date.now()

reportCert('场景 A：正常证书', {
  host: 'api.example.com',
  san: ['api.example.com', 'www.example.com'],
  notBefore: now - 30 * DAY,
  notAfter: now + 60 * DAY,
  hasIntermediate: true,
  selfSigned: false,
  revoked: false
})

reportCert('场景 B：证书过期（忘续期）', {
  host: 'api.example.com',
  san: ['api.example.com'],
  notBefore: now - 120 * DAY,
  notAfter: now - 5 * DAY,
  hasIntermediate: true,
  selfSigned: false,
  revoked: false
})

reportCert('场景 C：缺少中间证书（App 报错、浏览器正常）', {
  host: 'api.example.com',
  san: ['api.example.com'],
  notBefore: now - 10 * DAY,
  notAfter: now + 80 * DAY,
  hasIntermediate: false,
  selfSigned: false,
  revoked: false
})
log('   💡 这就是"网页能打开但 App 请求失败"的典型原因：')
log('      浏览器会自动去补下载中间证书并缓存，而手机 App 的 HTTP 库不会。')

reportCert('场景 D：域名不匹配（用 www 证书访问裸域名）', {
  host: 'example.com',
  san: ['www.example.com'],
  notBefore: now - 10 * DAY,
  notAfter: now + 80 * DAY,
  hasIntermediate: true,
  selfSigned: false,
  revoked: false
})
log('   💡 解法：证书 SAN 里同时加 example.com 和 www.example.com，')
log('      或者用 *.example.com 通配符证书。')

reportCert('场景 E：自签名证书（内网系统的常见问题）', {
  host: 'internal.corp',
  san: ['internal.corp'],
  notBefore: now - 10 * DAY,
  notAfter: now + 365 * DAY,
  hasIntermediate: false,
  selfSigned: true,
  revoked: false
})
log('   💡 内网系统用自签名证书时有两种选择：')
log('      ① 把自签 CA 装进客户端信任库（浏览器/App/系统都要装）')
log('      ② 用内部 CA 签发（企业级方案，如 HashiCorp Vault PKI）')
log('      临时用 curl 测试可以加 -k 跳过验证，但绝不能写进生产代码。')

log('')
log('══════════ ③ 握手耗时对比（跨境 200ms RTT）══════════')
log('')
var scenarios = [
  { name: 'TLS 1.2 完整握手', rtt: 200, count: 2 },
  { name: 'TLS 1.2 会话恢复', rtt: 200, count: 1 },
  { name: 'TLS 1.3 完整握手', rtt: 200, count: 1 },
  { name: 'TLS 1.3 + 0-RTT', rtt: 200, count: 0 }
]
scenarios.forEach(function (s) {
  log('  ' + s.name.padEnd(22) + s.count + ' RTT × ' + s.rtt + 'ms = ' +
      String(s.count * s.rtt).padStart(4) + 'ms')
})
log('')
log('💡 跨境场景下，TLS 1.2 → 1.3 能省 200ms，0-RTT 再省 200ms。')
log('   但这些都是"每个新连接"的成本 —— 连接复用（keep-alive）能全部省掉，')
log('   所以实际优化顺序是：连接复用 > TLS 1.3 > 0-RTT。')

log('')
logSuccess('记住三条：握手越少越快、证书链必须完整、HSTS 消灭第一次明文。')`
</script>
