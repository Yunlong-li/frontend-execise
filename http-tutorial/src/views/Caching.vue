<template>
  <div>
    <h1 class="page-title">缓存机制</h1>
    <p class="page-subtitle">前端性能优化里"性价比最高"的一件事 —— 一次配对，收益巨大，配错就是线上事故</p>

    <h1 class="page-title">缓存机制</h1>
    <p class="page-subtitle">前端性能优化里"性价比最高"的一件事 —— 一次配对，收益巨大，配错就是线上事故</p>

    <div class="highlight-box">
      <strong>缓存的本质是一次权衡：</strong>
      <strong>省掉一次网络往返</strong> ↔ <strong>承担"用户看到旧内容"的风险</strong>。
      所有缓存头都在回答同一个问题：<strong>这个响应可以旧多久？旧了以后怎么判断还能不能用？</strong>
      把这两个问题想清楚，<code>Cache-Control</code> 那一堆值就不再是死记硬背。
    </div>

    <!-- ===== 两级缓存 ===== -->
    <h2 class="section-title">🏗️ 两级缓存：强缓存 与 协商缓存</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 400"
        role="img"
        aria-label="缓存决策四步：有本地副本、是否还在新鲜期、过期后验证、返回 304 或 200"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="400" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="cacheY(0)"
          x2="52"
          :y2="cacheY(cacheSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in cacheSteps" :key="step.num">
          <rect
            x="88"
            :y="cacheY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="cacheY(i) - 31" width="6" height="62" rx="3" fill="#be3455" />
          <circle cx="52" :cy="cacheY(i)" r="18" fill="#be3455" />
          <text
            x="52"
            :y="cacheY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="cacheY(i) - 9"
            dominant-baseline="central"
            fill="#98233f"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="cacheY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th></th><th>强缓存（Fresh）</th><th>协商缓存（Validation）</th></tr>
      </thead>
      <tbody>
        <tr><td>靠什么</td><td><code>Cache-Control: max-age</code> / <code>immutable</code> / <code>Expires</code></td><td><code>ETag</code> / <code>Last-Modified</code> + 对应的条件请求头</td></tr>
        <tr><td>还发请求吗</td><td>❌ <strong>完全不发</strong></td><td>✅ 发（但不一定传 body）</td></tr>
        <tr><td>服务器知道吗</td><td>不知道（连日志都没有）</td><td>知道（能看到 304）</td></tr>
        <tr><td>省什么</td><td>省往返 + 省带宽</td><td>只省带宽</td></tr>
        <tr><td>响应码</td><td>Network 面板显示 <code>200 (from disk cache)</code></td><td><code>304 Not Modified</code></td></tr>
        <tr><td>适合</td><td>带指纹的静态资源</td><td>会变的接口数据 / HTML</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>📌 记忆：</strong>强缓存 = "<strong>别问了，直接用</strong>"；协商缓存 = "<strong>先问一句有没有变</strong>"。
      强缓存快但难更新，协商缓存总能拿到最新但每次都要往返。
      <strong>现实的最佳组合是"给静态资源上强缓存（配指纹），给数据接口上协商缓存"。</strong>
    </div>

    <!-- ===== Cache-Control ===== -->
    <h2 class="section-title">🎛️ <code>Cache-Control</code> 指令逐个说清</h2>

    <table class="data-table">
      <thead>
        <tr><th>指令</th><th>准确含义</th><th>常见误解</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>max-age=3600</code></td>
          <td>从响应生成算起，<strong>3600 秒内</strong>可直接用缓存</td>
          <td>"缓存的绝对过期时间"——❌ 是<strong>相对</strong>的，且用的是响应里的 <code>Date</code> / <code>Age</code></td>
        </tr>
        <tr>
          <td><code>no-cache</code></td>
          <td>可以存，但<strong>每次使用前必须向服务器验证</strong></td>
          <td>❌ 最常见的误解：它<strong>不是</strong>"不缓存"！它是"必须验证"</td>
        </tr>
        <tr>
          <td><code>no-store</code></td>
          <td><strong>完全不存储</strong>（连磁盘和内存都不写）</td>
          <td>这才是"不缓存"。用于含敏感信息的响应</td>
        </tr>
        <tr>
          <td><code>private</code></td>
          <td>只允许<strong>浏览器私有缓存</strong>存，CDN / 代理不许存</td>
          <td>带用户身份的响应<strong>必须</strong>用这个</td>
        </tr>
        <tr>
          <td><code>public</code></td>
          <td>允许任何缓存存（含 CDN / 代理）</td>
          <td>⚠️ 有 <code>Set-Cookie</code> 时用 public 是<strong>严重漏洞</strong></td>
        </tr>
        <tr>
          <td><code>immutable</code></td>
          <td>告诉浏览器"这个 URL 的内容<strong>永远不会变</strong>"，连刷新都不验证</td>
          <td>只能用于带内容哈希的文件名</td>
        </tr>
        <tr>
          <td><code>must-revalidate</code></td>
          <td>过期后<strong>必须</strong>去验证，不允许用过期内容</td>
          <td>配合 <code>max-age</code> 表达"可以旧，但不能太旧"</td>
        </tr>
        <tr>
          <td><code>stale-while-revalidate=60</code></td>
          <td>过期后 60 秒内，<strong>先用旧内容</strong>，同时后台去更新</td>
          <td>✅ 极佳的用户体验：不阻塞、不白屏</td>
        </tr>
        <tr>
          <td><code>s-maxage=600</code></td>
          <td>专门给<strong>共享缓存</strong>（CDN）用的 max-age，<strong>会覆盖 max-age</strong></td>
          <td>让"浏览器缓存 60 秒、CDN 缓存 10 分钟"成为可能</td>
        </tr>
        <tr>
          <td><code>no-transform</code></td>
          <td>禁止代理压缩/转码内容（如图片）</td>
          <td>需要保证字节完全一致时用</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ <code>no-cache</code> 和 <code>no-store</code> 混用是最高频的错误。</strong>
      <strong>判断方法：</strong>问自己"这个响应能不能存在用户的磁盘上？"
      <strong>能存但用前要问</strong> → <code>no-cache</code>；
      <strong>绝对不能存</strong>（如身份证照片、支付结果、登录响应） → <code>no-store</code>。
      <br/>
      很多项目给所有接口都写 <code>no-cache</code> 以为"禁用了缓存"，其实只是"每次都验证"——
      结果是<strong>每次都发请求，只是拿到了 304</strong>。想要真的省掉请求，得让响应能新鲜一段时间。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧪 可运行：缓存决策模拟器</h2>
    <div class="section-content">
      <p>下面这段代码按规范实现了一个<strong>缓存决策引擎</strong>：给定一个响应头和"距上次请求过了多久"，
      它会模拟出<strong>浏览器下一步会做什么</strong>——直接用缓存、发条件请求（拿 304）、还是老老实实重新下载。</p>
    </div>

    <CodeRunner :initial-code="cacheSimulator" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>
      <strong>①</strong> <code>max-age=60</code> 的响应在第 30 秒访问 → <code>200 (from cache)</code>，<strong>0 请求</strong>；
      第 90 秒访问 → 因为配了 <code>ETag</code>，发条件请求拿 <strong>304</strong>（省带宽）；
      <strong>②</strong> <code>no-store</code> 的响应无论过多久都<strong>重新下载</strong>；
      <strong>③</strong> <code>no-cache</code> 则会<strong>每次都验证</strong>——所以它省的是带宽不是请求；
      <strong>④</strong> <code>stale-while-revalidate</code> 让"过期后的第一秒"<strong>也不阻塞</strong>。
    </div>

    <!-- ===== 缓存键 ===== -->
    <h2 class="section-title">🔑 缓存键：什么算"同一个资源"</h2>
    <div class="section-content">
      <p>缓存查找是按<strong>键</strong>进行的。默认键是<strong>完整的请求 URL</strong>，
      但 <code>Vary</code> 头可以加入更多维度。理解缓存键，才能理解"为什么更新没生效"和"为什么串味了"。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>因素</th><th>进缓存键吗</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>完整 URL（含 query）</td><td>✅ 默认进</td><td><code>?v=1</code> 与 <code>?v=2</code> 是两份缓存</td></tr>
        <tr><td>请求方法</td><td>✅（GET/HEAD 才可缓存）</td><td>POST 响应默认不缓存</td></tr>
        <tr><td><code>Vary</code> 指定的头</td><td>✅ 进</td><td><code>Vary: Accept-Encoding</code> 让 gzip/br 各存一份</td></tr>
        <tr><td>其他请求头（Cookie、Authorization…）</td><td>❌ 默认不进</td><td>⚠️ 这正是"带身份的响应被 public 缓存"出事故的原因</td></tr>
        <tr><td>请求体</td><td>❌ 不进</td><td>所以 POST 无法按体区分缓存</td></tr>
        <tr><td>fragment（<code>#...</code>）</td><td>❌ 不进</td><td>浏览器根本不发给服务器</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ varyDemo }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ <code>Vary</code> 是双刃剑。</strong>
      <code>Vary: User-Agent</code> 会让几乎每个浏览器都单独一份缓存——<strong>缓存命中率趋近于 0</strong>，
      CDN 存储还会爆炸。<code>Vary: *</code> 更是等于"禁止缓存"。
      <strong>只 Vary 真正影响响应内容的维度</strong>，最常见的就是 <code>Accept-Encoding</code>。
      需要按设备返回不同内容时，用独立的 URL（<code>/m/</code> 前缀）而不是 <code>Vary: User-Agent</code>。
    </div>

    <!-- ===== 实战策略 ===== -->
    <h2 class="section-title">🍳 生产环境实战：一套可以直接抄的缓存策略</h2>

    <pre class="code-block">{{ bestPractice }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>资源类型</th><th>文件名</th><th><code>Cache-Control</code></th><th>理由</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>HTML 入口</td>
          <td><code>index.html</code></td>
          <td><code>no-cache</code>（或 <code>max-age=0, must-revalidate</code>）</td>
          <td>必须每次验证，否则用户永远拿不到新的资源引用</td>
        </tr>
        <tr>
          <td>带哈希的 JS/CSS</td>
          <td><code>app.a1b2c3d4.js</code></td>
          <td><code>public, max-age=31536000, immutable</code></td>
          <td>内容变了文件名就变，所以可以缓存一年</td>
        </tr>
        <tr>
          <td>图片/字体</td>
          <td><code>logo.a1b2c3d4.svg</code></td>
          <td><code>public, max-age=31536000, immutable</code></td>
          <td>同上；字体建议加 <code>Access-Control-Allow-Origin</code>（跨域字体）</td>
        </tr>
        <tr>
          <td>公共接口（不变的数据）</td>
          <td><code>/api/config</code></td>
          <td><code>public, max-age=300, s-maxage=3600</code></td>
          <td>浏览器 5 分钟，CDN 1 小时</td>
        </tr>
        <tr>
          <td>用户相关接口</td>
          <td><code>/api/me</code></td>
          <td><code>private, max-age=0, must-revalidate</code> + <code>ETag</code></td>
          <td>只能私有缓存，靠 304 省带宽</td>
        </tr>
        <tr>
          <td>敏感响应</td>
          <td><code>/api/pay/result</code></td>
          <td><code>no-store</code></td>
          <td>绝对不能落盘</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 为什么哈希要放在<strong>文件名</strong>里，而不是 query 里？</strong>
      <br/>
      <code>app.js?v=a1b2c3</code>（query 方案）与 <code>app.a1b2c3.js</code>（路径方案）都能打破缓存，
      但 query 方案有两个隐患：
      <strong>①</strong> 部分 CDN / 代理默认<strong>忽略 query</strong>（可配置，但容易漏）；
      <strong>②</strong> 有些老浏览器和爬虫对带 query 的静态资源处理不一致。
      路径方案没有这些歧义，所以是现代构建工具（Vite / webpack）的默认做法。
    </div>

    <!-- ===== 常见坑 ===== -->
    <h2 class="section-title">🕳️ 缓存相关的五个经典事故</h2>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>事故</th><th>原因</th><th>预防</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>发版后用户看到白屏 / 旧页面</td>
          <td>HTML 被强缓存了，引用的 JS 文件名已更新但 HTML 还是旧的</td>
          <td>HTML 用 <code>no-cache</code>；静态资源带哈希</td>
        </tr>
        <tr>
          <td>2</td>
          <td>接口返回了别人的数据</td>
          <td>带身份的响应配了 <code>public</code>，被 CDN 缓存后发给其他用户</td>
          <td>带身份一律 <code>private</code> 或 <code>no-store</code></td>
        </tr>
        <tr>
          <td>3</td>
          <td>老浏览器白屏，新浏览器正常</td>
          <td>CDN 缓存了 br 压缩版本，但客户端只支持 gzip</td>
          <td>响应必须带 <code>Vary: Accept-Encoding</code></td>
        </tr>
        <tr>
          <td>4</td>
          <td>改了数据但页面一直显示旧值</td>
          <td>接口被强缓存，或前端有内存缓存没清</td>
          <td>写操作后主动刷新；接口用 <code>no-cache</code> + ETag</td>
        </tr>
        <tr>
          <td>5</td>
          <td>CDN 缓存了 404 / 错误页</td>
          <td>错误响应也被缓存了</td>
          <td>错误响应用 <code>no-store</code>；CDN 配置"只缓存 200/301/404（可控）"</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ cacheDebug }}</pre>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      <strong>①</strong> 两级缓存：强缓存省请求，协商缓存省带宽；
      <strong>②</strong> <code>no-cache</code> ≠ 不缓存，<code>no-store</code> 才是不缓存；
      <strong>③</strong> 带身份用 <code>private</code>，压缩必配 <code>Vary</code>；
      <strong>④</strong> HTML 不缓存、带哈希的静态资源缓存一年（<code>immutable</code>）；
      <strong>⑤</strong> 排查缓存问题第一步永远是——<strong>看 DevTools 是 <code>from disk cache</code> 还是 304</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 缓存决策流程：纵向步骤轨道
const cacheSteps = [
  { num: '1', title: '有本地副本？', desc: '没有 → 直接发请求' },
  { num: '2', title: '还在新鲜期？', desc: '是 → 直接用缓存（0 请求）' },
  { num: '3', title: '过期了', desc: '带验证头问服务器' },
  { num: '4', title: '304 或 200', desc: '协商缓存的结果：没变回 304，变了回 200' },
]

const cacheY = (i: number) => 60 + i * 76

const varyDemo = `/* ========== Vary 决定"同一 URL 要存几份" ========== */

# 场景：同一个 /api/greeting 要根据语言返回不同文案
GET /api/greeting HTTP/1.1
Host: api.example.com
Accept-Language: zh-CN

HTTP/1.1 200 OK
Content-Language: zh-CN
Vary: Accept-Language          ← ⭐ 关键：告诉缓存"按语言分开存"
Cache-Control: public, max-age=600

{"message":"你好"}

# 现在另一个英文用户来请求
GET /api/greeting HTTP/1.1
Accept-Language: en-US
# 缓存会为这个组合单独存一份 → 拿到 {"message":"Hello"}

/* ❌ 如果漏了 Vary: Accept-Language */
/* CDN 会把中文版本缓存下来，然后原样发给英文用户 —— 语言串味 */

/* ========== Vary 的代价：缓存碎片化 ========== */
/* Vary: Accept-Encoding              → 通常 2~3 份（gzip/br/zstd）✅ 可接受 */
/* Vary: Accept-Language              → 有多少种语言就多少份 ⚠️ 注意语言种类 */
/* Vary: User-Agent                   → 几乎每个浏览器版本一份 ❌ 命中率趋近 0 */
/* Vary: Cookie                       → 每个用户一份 ❌ CDN 存储爆炸 */
/* Vary: *                            → 等价于禁止缓存 ❌ */
/* Vary: Origin                       → 跨域接口常用，可控（来源数量有限） */

/* ========== 更聪明的替代方案 ========== */
/* 需要按设备/UA 返回不同内容时：
   ❌ Vary: User-Agent（碎片化）
   ✅ 用不同的 URL：/m/page（移动端）与 /page（桌面）
   ✅ 或者前端自适应（同一份 HTML + CSS 媒体查询）

/* 需要按用户返回不同内容时：
   ❌ Vary: Cookie
   ✅ Cache-Control: private（让 CDN 直接不缓存）

/* ========== 另一个容易漏的：Age 头 ========== */
HTTP/1.1 200 OK
Date: Wed, 01 Oct 2025 12:00:00 GMT
Age: 300                        ← 这个响应已经在缓存里放了 300 秒了
Cache-Control: max-age=600
/* 剩余新鲜度 = 600 - 300 = 300 秒。
   浏览器/CDN 用 Date 和 Age 一起算，所以两个头都要正确。 */`

const bestPractice = `/* ========== Nginx 版本（最常用的落地方式） ========== */

# ① HTML：永不强缓存，每次验证（用 ETag）
location = /index.html {
  add_header Cache-Control "no-cache";
  etag on;
}

# ② 带内容哈希的静态资源：缓存一年，且刷新也不验证
location ~* \\.[0-9a-f]{8,}\\.(js|css|woff2?|png|jpe?g|svg|webp|avif)$ {
  add_header Cache-Control "public, max-age=31536000, immutable";
  access_log off;                  # 静态资源不用记日志，省 IO
  etag on;
}

# ③ 不带哈希的静态资源（如 favicon、老图片）：给个短缓存
location ~* \\.(ico|png|svg)$ {
  add_header Cache-Control "public, max-age=86400";
}

# ④ 接口：默认不缓存，但允许协商缓存
location /api/ {
  add_header Cache-Control "private, no-cache, must-revalidate";
  # 后端返回 ETag 时，浏览器会带 If-None-Match 来验证 → 304
}

# ⑤ 敏感接口：绝不落盘
location /api/pay/ {
  add_header Cache-Control "no-store";
}

# ⑥ 压缩 + Vary（不要漏 Vary！）
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;
brotli on;                          # 需要模块支持
brotli_types text/css application/javascript application/json image/svg+xml;
add_header Vary "Accept-Encoding";  # ⭐ 有压缩就必须有它

/* ========== 前端构建产物示例（Vite） ========== */
dist/
├─ index.html                       ← 入口：no-cache
├─ assets/
│  ├─ index-D4aK9x2p.js            ← 带哈希：immutable, 1 年
│  ├─ vendor-B7cQ1m3z.js
│  ├─ Home-C9dE5f7g.js
│  └─ index-A2bC4d6e.css
└─ favicon.svg                      ← 不带哈希：1 天

/* ========== 一次发版的完整时序 ========== */
1. 构建产出新的哈希文件名（app.D4aK9x2p.js）
2. index.html 里的引用指向新文件名
3. 用户刷新页面：
   · index.html 因为 no-cache → 发条件请求 → 内容变了 → 200 + 新 HTML
   · 新的 app.D4aK9x2p.js 是全新 URL → 缓存未命中 → 下载
   · 旧的 app.A1b2C3d4.js 还在缓存里（但已不再被引用）
4. 结果：用户立刻拿到新版本，无需强刷，也没有白屏

/* ⚠️ 关键前提：index.html 必须真的每次都验证。
   如果 CDN 把 index.html 缓存了 1 小时，用户就会在 1 小时内
   一直请求【已被删除的旧 JS 文件】→ 404 → 白屏。
   这是"发版后部分用户白屏"的最常见原因。 */

/* ========== CDN 层的额外考量 ========== */
/* · 用 s-maxage 给 CDN 一个不同于浏览器的时长 */
/* · 发版时主动"刷新/预热" CDN 上的 index.html */
/* · 静态资源目录用"内容哈希"命名，CDN 可永久缓存 */
/* · 配置"回源失败时的过期内容兜底"（stale-if-error） */`

const cacheDebug = `/* ========== 排查缓存问题的固定流程 ========== */

/* ① DevTools → Network → 看 Size 列 */
200 (from disk cache)   → 强缓存命中，没发请求
200 (from memory cache) → 内存缓存命中（更近的，通常同一次会话内）
304                     → 协商缓存命中，发了请求但没传 body
200（无标注）+ 有耗时   → 真的重新下载了
(disk cache) 但内容是旧的 → 需要改 max-age 或文件名

/* ② 看 Response Headers 里到底是谁决定了缓存 */
Cache-Control: ?????        ← 服务端/CDN 给的
Age: ???                    ← 在共享缓存里待了多久
ETag / Last-Modified        ← 有没有协商缓存的资本

/* ③ 强制绕过本地缓存（验证"是不是缓存的锅"） */
DevTools → Network → ☑ Disable cache     ← 只在 DevTools 打开时生效
Ctrl+Shift+R（Win）/ Cmd+Shift+R（Mac）  ← 硬刷新，绕过强缓存但仍带验证头
Ctrl+F5 的准确行为：跳过强缓存，但仍然可能拿到 304

/* ④ 用 curl 精确验证（最可靠，不受浏览器缓存影响） */
curl -I https://example.com/app.js
# -I 就是 HEAD，只看头
curl -I -H "Accept-Encoding: br" https://example.com/app.js
# 验证 Vary 是否生效：换个 Accept-Encoding 看响应头是否不同

curl -s -o /dev/null -w "%{http_code} %{size_download}\\n" \\
     -H 'If-None-Match: W/"abc"' https://example.com/api/data
# 验证协商缓存：手动带 ETag，看是否返回 304 且下载 0 字节

/* ⑤ 验证 CDN 是否缓存了不该缓存的东西 */
curl -I https://cdn.example.com/index.html
# 看 X-Cache: HIT / MISS、Age、Cache-Control
# 如果 Age 在增长 → 被 CDN 缓存了 ⚠️

/* ========== 一个极简的诊断脚本（Node） ========== */
const res = await fetch(url, { method: 'HEAD' })
console.log('Cache-Control:', res.headers.get('cache-control'))
console.log('Age          :', res.headers.get('age'))
console.log('ETag         :', res.headers.get('etag'))
console.log('Vary         :', res.headers.get('vary'))
console.log('X-Cache      :', res.headers.get('x-cache'))

/* ========== 一键禁用缓存（开发期，注意别带上生产！） ========== */
/* Nginx 调试配置 */
add_header Cache-Control "no-store, no-cache, must-revalidate, max-age=0";
add_header Pragma "no-cache";

/* Vite 开发服务器默认已经不做缓存，所以"开发正常、生产出错"
   这类问题，十有八九是缓存或构建产物差异导致的。 */`

const cacheSimulator = `// ===== 缓存决策模拟器（按规范实现） =====

// 解析 Cache-Control
function parseCC(value) {
  var out = {}
  String(value || '').split(',').forEach(function (part) {
    part = part.trim()
    if (!part) return
    var i = part.indexOf('=')
    if (i < 0) out[part.toLowerCase()] = true
    else out[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim()
  })
  return out
}

// 决定一次请求的行为
function decide(res, secondsSince) {
  var cc = parseCC(res.cacheControl)
  var maxAge = cc['max-age'] !== undefined ? Number(cc['max-age']) : null
  var swr = cc['stale-while-revalidate'] !== undefined ? Number(cc['stale-while-revalidate']) : null
  var noStore = !!cc['no-store']
  var noCache = !!cc['no-cache']
  var immutable = !!cc['immutable']
  var mustRevalidate = !!cc['must-revalidate']
  var hasValidator = !!(res.etag || res.lastModified)
  var age = maxAge === null ? null : maxAge - secondsSince   // 剩余新鲜度

  if (noStore) {
    return { action: '重新下载', code: '200', traffic: '完整响应体', why: 'no-store：压根不存储，每次都重新请求' }
  }
  if (noCache) {
    return hasValidator
      ? { action: '发条件请求', code: '304（未变）或 200', traffic: hasValidator ? '仅响应头' : '完整响应体', why: 'no-cache：可以存，但每次用前必须验证' }
      : { action: '重新下载', code: '200', traffic: '完整响应体', why: 'no-cache 且没有 ETag/Last-Modified，无法验证，只能重下' }
  }
  if (maxAge === null) {
    // 没有缓存头：浏览器会用启发式缓存（通常按 Last-Modified 的 10%）
    return hasValidator
      ? { action: '发条件请求', code: '304 或 200', traffic: '仅响应头（若 304）', why: '没有 Cache-Control，走启发式缓存 + 验证' }
      : { action: '重新下载', code: '200', traffic: '完整响应体', why: '没有缓存头也没有验证器，无法缓存' }
  }

  if (secondsSince < maxAge) {
    return {
      action: immutable ? '直接用缓存（连刷新都不验证）' : '直接用缓存（0 请求）',
      code: '200 (from cache)',
      traffic: '无网络流量',
      why: '还在新鲜期内（剩余 ' + age + ' 秒）' + (immutable ? '；immutable 让刷新也跳过验证' : '')
    }
  }

  // 已过期
  if (swr !== null && secondsSince < maxAge + swr) {
    return {
      action: '先用旧内容，后台静默更新',
      code: '200 (from cache, revalidating)',
      traffic: '无阻塞流量',
      why: '过期 ' + (secondsSince - maxAge) + ' 秒，仍在 stale-while-revalidate(' + swr + 's) 窗口内'
    }
  }
  if (hasValidator) {
    return {
      action: '发条件请求验证',
      code: '304（未变）或 200（变了）',
      traffic: '304 时仅响应头',
      why: '已过期 ' + (secondsSince - maxAge) + ' 秒' + (mustRevalidate ? '，且 must-revalidate 强制验证' : '，用 ETag/Last-Modified 验证')
    }
  }
  return { action: '重新下载', code: '200', traffic: '完整响应体', why: '已过期且没有验证器，只能重下' }
}

function report(title, res, seconds) {
  log('── ' + title)
  log('   响应头: Cache-Control: ' + res.cacheControl +
      (res.etag ? '  ETag: ' + res.etag : '') +
      (res.lastModified ? '  Last-Modified: ' + res.lastModified : ''))
  log('   距上次请求: ' + seconds + ' 秒')
  var d = decide(res, seconds)
  log('   → 浏览器行为: ' + d.action)
  log('   → 状态码     : ' + d.code)
  log('   → 网络流量   : ' + d.traffic)
  log('   → 原因       : ' + d.why)
  log('')
  return d
}

log('══════════ 场景 A：带哈希的静态资源（最佳实践） ══════════')
log('')
var staticAsset = { cacheControl: 'public, max-age=31536000, immutable', etag: 'W/"a1b2c3"' }
report('A1 刚下载完立刻访问', staticAsset, 5)
report('A2 一年内任意时刻', staticAsset, 86400 * 100)
report('A3 超过一年（理论上）', staticAsset, 31536001)
log('  💡 immutable 的含义：连用户按 Ctrl+R 刷新都直接用缓存。')
log('     这是安全的，因为文件名带内容哈希 —— 内容变了文件名就变了，是全新 URL。')

log('══════════ 场景 B：HTML 入口（绝不能强缓存） ══════════')
log('')
var html = { cacheControl: 'no-cache', etag: 'W/"html-v9"' }
report('B1 每次访问都要验证', html, 1)
report('B2 过了很久', html, 99999)
log('  💡 no-cache 在这里是正确的选择：每次都验证，')
log('     但只有 304（几十字节）的开销，换来"永远能拿到新版本的资源引用"。')

log('══════════ 场景 C：数据接口的三种配置对比 ══════════')
log('')
var apiNoCache = { cacheControl: 'private, no-cache', etag: 'W/"data-v3"' }
var apiShort = { cacheControl: 'private, max-age=60', etag: 'W/"data-v3"' }
var apiSWR = { cacheControl: 'private, max-age=60, stale-while-revalidate=300', etag: 'W/"data-v3"' }

log('【配置 1】private, no-cache（每次验证）')
;[0, 30, 120].forEach(function (s) { report('  第 ' + s + ' 秒', apiNoCache, s) })

log('【配置 2】private, max-age=60（1 分钟新鲜期内直接用）')
;[0, 30, 120].forEach(function (s) { report('  第 ' + s + ' 秒', apiShort, s) })

log('【配置 3】private, max-age=60, stale-while-revalidate=300（推荐）')
;[0, 30, 90, 200, 400].forEach(function (s) { report('  第 ' + s + ' 秒', apiSWR, s) })

log('💡 三者的用户感受差别：')
log('   配置 1：每次都等一下网络（虽然只有几十毫秒）')
log('   配置 2：60 秒内秒开；60 秒后要等一次网络')
log('   配置 3：60 秒内秒开；60~360 秒内也秒开（先显示旧数据，后台更新）')
log('           只有超过 360 秒才需要等网络 —— 体验最好')

log('')
log('══════════ 场景 D：危险配置（会出事故） ══════════')
log('')
var dangerous = { cacheControl: 'public, max-age=3600, s-maxage=86400' }
report('D1 带用户身份的接口配了 public', dangerous, 100)
log('  💥 灾难：CDN 会把 A 用户的数据缓存 24 小时，然后发给 B 用户。')
log('     修法：private（浏览器可存）+ no-cache 或短 max-age，让 CDN 不缓存。')

log('')
var noStoreRes = { cacheControl: 'no-store' }
report('D2 敏感响应（身份证照片）', noStoreRes, 1)
report('D2 敏感响应（1 小时后）', noStoreRes, 3600)
log('  ✅ no-store 在任何时间点都重新下载 —— 这是敏感数据的正确配置。')

log('')
log('══════════ 场景 E：没有缓存头会怎样 ══════════')
log('')
var missingCases = ['', null]
missingCases.forEach(function (v) {
  var label = v === null ? 'E1 Cache-Control 缺失（值为 null）' : 'E1 Cache-Control 缺失（空字符串）'
  report(label, { cacheControl: v, lastModified: 'Wed, 01 Oct 2025 10:00:00 GMT' }, 3600)
})
log('  💡 没有 Cache-Control 时，浏览器会"启发式缓存"：')
log('     通常取 (Date - Last-Modified) 的 10% 作为新鲜期。')
log('     这完全是浏览器自行决定的，不可控 —— 所以别省略缓存头。')

log('')
log('══════════ 决策规则速查（本模拟器的依据） ══════════')
var rules = [
  { cond: 'no-store', res: '永不缓存，每次重新下载' },
  { cond: 'no-cache', res: '可缓存，但每次使用前必须验证（304）' },
  { cond: '无 Cache-Control', res: '启发式缓存（浏览器自行决定，不可控）' },
  { cond: 'max-age 且未过期', res: '直接用本地缓存，0 请求' },
  { cond: 'immutable', res: '未过期时连刷新都不验证' },
  { cond: '过期 + stale-while-revalidate 窗口内', res: '先返回旧内容，后台更新' },
  { cond: '过期 + 有 ETag/Last-Modified', res: '发条件请求 → 304 或 200' },
  { cond: '过期 + 无验证器', res: '只能重新下载' }
]
rules.forEach(function (r) {
  log('  ' + r.cond.padEnd(38) + ' → ' + r.res)
})

log('')
logSuccess('记住这个判断顺序，你就能预测任何一次请求的缓存行为。')`
</script>
