<template>
  <div>
    <h1 class="page-title">握手</h1>
    <p class="page-subtitle">从 HTTP 到 WS 的"升级仪式" —— 一次握手，万次低延迟</p>

    <!-- ===== 握手 ===== -->
    <h2 class="section-title">🤝 一次握手三步走</h2>
    <div class="section-content">
      <p>WebSocket 不是凭空出现的协议——它<strong>从 HTTP 升级而来</strong>：
      客户端先发一个 HTTP 请求，带 <code>Upgrade: websocket</code> 头，
      服务器同意后，这条 TCP 连接就地"升级"成 WS 连接。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 240"
        role="img"
        aria-label="WebSocket 握手三步：客户端发 Upgrade 请求，服务器计算 Accept，返回 101 后连接升级"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="ws-hand-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="240" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in wsNodes.length - 1"
          :key="'arr-' + i"
          :d="wsArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#ws-hand-arrow)"
        />

        <g v-for="(node, i) in wsNodes" :key="'node-' + i">
          <rect
            :x="node.x"
            y="52"
            width="210"
            height="130"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 105"
            y="98"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="16"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 105"
            y="130"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="13"
          >{{ node.desc }}</text>
          <text
            v-show="i < wsNodes.length - 1"
            :x="node.x + 270"
            y="82"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="10.5"
          >{{ node.label }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ handshakeCode }}</pre>
    <h2 class="section-title">🔐 Sec-WebSocket-Accept 的来历</h2>
    <div class="section-content">
      <p>服务器把 <code>Sec-WebSocket-Key</code> 拼上魔数
      <code>258EAFA5-E914-47DA-95CA-C5AB0DC85B11</code>，做 SHA-1 再 Base64，
      得到 <code>Sec-WebSocket-Accept</code> 回给客户端——客户端据此确认
      「对面真的是我要连的服务器」，防止跨协议混淆攻击。</p>
    </div>

    <!-- ===== 演示 ===== -->
    <h2 class="section-title">🧪 演示：亲手算一次 Accept</h2>
    <div class="section-content">
      <p>沙盒没有 SHA-1，我们用 ASCII 码和<strong>简单的确定性校验函数</strong>
      模拟「密钥 + 魔数 → 签名」的过程，并把整条握手链路跑一遍：</p>
    </div>

    <CodeRunner :initial-code="handshakeDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 握手失败场景：</strong>① 服务器返回非 101（版本不匹配、Origin 被拒）；
      ② 升级后连接被网关超时。所以客户端要监听 <code>onerror / onclose</code>，
      把「连不上」当正常情况处理。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>「<strong>Key 出题、Accept 对答案、101 开场</strong>」。
      握手一次性完成，之后这条管道上跑的就是二进制帧了——下一章。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 握手三步：横向节点图（绿=成功/完成，灰=进行中）
const wsNodes = [
  { title: '客户端', desc: '发 Upgrade 请求', label: 'Sec-WebSocket-Key', x: 30, bg: '#dcfce7', border: '#86efac', text: '#166534' },
  { title: '服务器', desc: '计算 Accept', label: '101 Switching', x: 360, bg: '#f1f5f9', border: '#9ca3af', text: '#6b7280' },
  { title: '连接升级', desc: '进入二进制帧通信', label: '', x: 690, bg: '#dcfce7', border: '#86efac', text: '#166534' },
]

const wsArrow = (i: number) => {
  const from = wsNodes[i].x + 218
  const to = wsNodes[i + 1].x - 8
  return 'M ' + from + ' 117 L ' + to + ' 117'
}

const handshakeCode = `// 浏览器自动完成，但你应知道它长什么样
GET /chat HTTP/1.1
Host: example.com
Upgrade: websocket          // ① 声明升协议
Connection: Upgrade
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==

// 服务器响应：
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=`

const handshakeDemo = `// ============================================
// 握手全程仿真（含 Accept 校验）
// ============================================

// ---- 模拟 SHA-1 → Base64 的等价签名函数 ----
// 真实的计算：SHA1(key + 魔数) → Base64
// 这里用确定性伪函数演示"同一输入必得同一输出"
function wsAccept(key) {
  const MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
  let h = 0
  const s = key + MAGIC
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % 1000000007
  }
  return 'Accept-' + h.toString(16).toUpperCase()
}

// ---- 一次握手 ----
function handshake(clientKey) {
  log('① 客户端请求：')
  log('   GET /chat HTTP/1.1')
  log('   Upgrade: websocket')
  log('   Sec-WebSocket-Key: ' + clientKey)
  log('')
  log('② 服务器校验 + 计算：')
  const accept = wsAccept(clientKey)
  log('   Accept = f(Key + 魔数) = ' + accept)
  log('')
  log('③ 服务器响应：')
  log('   HTTP/1.1 101 Switching Protocols')
  log('   Sec-WebSocket-Accept: ' + accept)
  log('')
  log('④ 客户端自己也算一遍，比对：')
  const clientCheck = wsAccept(clientKey)
  const ok = (clientCheck === accept)
  log('   本地计算 = ' + clientCheck + ' → ' + (ok ? '✅ 一致，连接升级成功' : '❌ 不一致，拒绝连接'))
  log('')
  return ok
}

log('━━━ 正常握手 ━━━')
handshake('dGhlIHNhbXBsZSBub25jZQ==')
log('━━━ 假服务器攻击（无魔数算法）━━━')
// 攻击者不知道魔数，用另一种算法
function fakeAccept(key) {
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 1000000007
  return 'Accept-' + h.toString(16).toUpperCase()
}
const clientKey = 'dGhlIHNhbXBsZSBub25jZQ=='
const hijacked = fakeAccept(clientKey)
const legit = wsAccept(clientKey)
log('   攻击者返回: ' + hijacked)
log('   客户端期望: ' + legit)
log('   （不匹配 → 客户端拒绝连接 ✅）')
log('')
log('📌 握手的作用：确认对方是"真服务器"，')
log('   同时把 HTTP 升级成 WS —— 一次完成')`
</script>