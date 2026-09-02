<template>
  <div>
    <h1 class="page-title">环境变量与静态资源</h1>
    <p class="page-subtitle">.env 怎么分层、import.meta.env 能用什么、public 和 import 资源怎么选</p>

    <!-- ===== 环境文件加载 ===== -->
    <h2 class="section-title">📁 环境文件加载与优先级</h2>
    <div class="section-content">
      <p>Vite 启动时会从项目根目录读取一组 <code>.env</code> 文件，<strong>后者覆盖前者</strong>。
      命令决定默认模式：<code>vite</code>（dev）→ <code>development</code>，
      <code>vite build</code> → <code>production</code>；也可以 <code>--mode staging</code> 指定自定义模式，
      对应加载 <code>.env.staging</code>。</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>文件</th><th>说明</th><th>优先级</th></tr>
      </thead>
      <tbody>
        <tr><td><code>.env</code></td><td>所有模式共用的基础变量</td><td>低</td></tr>
        <tr><td><code>.env.local</code></td><td>本地覆盖，<strong>不进版本库</strong>（已在 .gitignore）</td><td>↑</td></tr>
        <tr><td><code>.env.[mode]</code></td><td>模式专用，如 <code>.env.development</code></td><td>↑</td></tr>
        <tr><td><code>.env.[mode].local</code></td><td>模式专用 + 本地，也不入库</td><td>高</td></tr>
      </tbody>
    </table>
    <div class="highlight-box warning">
      <strong>⚠️ 不该入库的：</strong><code>*.local</code> 文件含个人密钥，应写进 <code>.gitignore</code>。
      想给别人一份「该填什么」的模板？提交一个 <code>.env.example</code> 即可。
    </div>

    <!-- ===== 暴露规则 ===== -->
    <h2 class="section-title">🔑 暴露规则：只有 VITE_ 前缀会进客户端</h2>
    <div class="section-content">
      <p>为了避免把密钥打到浏览器里，Vite <strong>只会把 <code>VITE_</code> 开头的变量注入客户端</strong>，
      在代码里通过 <code>import.meta.env</code> 读取。这些值在生产构建时会被<strong>静态替换成字面量写死</strong>。
      构建工具侧（vite.config、插件）想读全部变量，要自己调 <code>loadEnv(mode, envDir)</code>。</p>
    </div>

    <div class="grid-2">
      <div>
        <pre class="code-block">{{ envExample }}</pre>
      </div>
      <div>
        <pre class="code-block">{{ envDts }}</pre>
      </div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>内置字段</th><th>含义</th></tr>
      </thead>
      <tbody>
        <tr><td><code>import.meta.env.MODE</code></td><td>当前模式名（development / production / 自定义）</td></tr>
        <tr><td><code>import.meta.env.DEV / PROD</code></td><td>是否 dev / 生产构建（按命令区分）</td></tr>
        <tr><td><code>import.meta.env.BASE_URL</code></td><td>等于配置里的 <code>base</code>，拼资源前缀用</td></tr>
        <tr><td><code>import.meta.env.SSR</code></td><td>是否运行在服务端渲染</td></tr>
        <tr><td><code>import.meta.env.VITE_xxx</code></td><td>你自定义的、暴露到客户端的变量</td></tr>
      </tbody>
    </table>

    <!-- ===== 静态资源 ===== -->
    <h2 class="section-title">🖼️ 静态资源两条路：public/ 还是 import？</h2>
    <table class="data-table">
      <thead>
        <tr><th>方式</th><th>行为</th><th>适合</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>public/ 目录</strong><br/><code>public/logo.png</code> → 用 <code>/logo.png</code></td>
          <td>原样复制到 dist 根路径，<strong>不参与打包、不做 hash</strong>，按 URL 直接引用</td>
          <td>favicon、robots.txt、不被 import 的静态文件</td>
        </tr>
        <tr>
          <td><strong>从源码 import</strong><br/><code>import logo from './logo.png'</code></td>
          <td>参与打包，得到<strong>带内容 hash 的 URL</strong>；小于 <code>assetsInlineLimit</code>（默认 4KB）会 base64 内联</td>
          <td>需要指纹缓存、会随组件打包的图片资源</td>
        </tr>
      </tbody>
    </table>
    <div class="section-content">
      <p>动态/批量场景用 <code>new URL('../../assets/' + name, import.meta.url)</code> 交给 Vite 解析；
      CSS 里的 <code>url(./bg.png)</code> 相对路径也会被正常解析/内联。
      <strong>经验法则：</strong>能被源码引用到的资源就走 import（拿指纹缓存），只是「占位/固定」的文件放 public。</p>
    </div>

    <!-- ===== CSS ===== -->
    <h2 class="section-title">🎨 CSS 全家桶</h2>
    <div class="section-content">
      <p>CSS 开箱支持 <code>PostCSS</code>（有 <code>postcss.config.js</code> 就自动启用）；
      <code>*.module.css</code> 直接获得 CSS Modules（类名局部化）；要写 SCSS / Less 需要先安装对应依赖
      （如 <code>pnpm add -D sass</code>），之后 <code>.scss</code> 文件与 Vue 组件里的
      <code>&lt;style lang="scss"&gt;</code> 都能直接用。</p>
    </div>

    <!-- ===== base ===== -->
    <h2 class="section-title">📐 base：部署到子路径时改一个值</h2>
    <div class="section-content">
      <p>当产物部署在域名子路径（如 <code>https://cdn.example.com/my-app/</code>）或 OSS 上时，
      设置 <code>base: '/my-app/'</code>，所有资源 URL、路由 base 都会自动加上此前缀：
      <code>&lt;script src="/my-app/assets/index-xxx.js"&gt;</code>。默认是 <code>'/'</code>。</p>
    </div>

    <!-- ===== sim ===== -->
    <h2 class="section-title">🧪 模拟 .env 合并与 VITE_ 过滤</h2>
    <div class="section-content">
      <p>把几个环境文件按「后者覆盖前者」依次 merge，再演示「只有 VITE_ 前缀暴露给客户端」的过滤逻辑。</p>
    </div>
    <CodeRunner :initial-code="envSim" />

    <!-- ===== 小结 ===== -->
    <div class="highlight-box success">
      <strong>🎯 一句话小结：</strong>开发用 .env 分层配变量，客户端只认 <code>VITE_</code> 前缀；
      资源能 import 就 import（拿指纹），不能/不必处理才丢 public；部署子路径改 <code>base</code>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const envExample = `# .env.example —— 提交到仓库当模板
# 复制一份为 .env 再填真实值
VITE_API_BASE=/api
VITE_TITLE=我的应用

# 注意：没有 VITE_ 前缀的变量不会注入浏览器
DB_PASSWORD=只存在于构建机`

const envDts = `// src/env.d.ts —— 给 import.meta.env 补类型
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE: string
  readonly VITE_TITLE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}`

const envSim = `// ===== 模拟 .env 文件加载：合并 + 优先级 + VITE_ 过滤 =====
// 按 Vite 的真实加载顺序排列（越靠后优先级越高）
const envFiles = [
  {
    file: '.env',
    vars: { VITE_API_BASE: '/api', VITE_TITLE: '我的应用', SECRET_KEY: 's-1' },
  },
  {
    file: '.env.development',
    vars: { VITE_TITLE: '开发版', VITE_DEBUG: 'true' },
  },
  {
    file: '.env.local',
    vars: { VITE_API_BASE: 'http://localhost:3000', LOCAL_TOKEN: 't-9' },
  },
]

// ---------- 1. 按顺序合并，后者覆盖前者 ----------
const merged = {}       // 变量名 -> 值
const origin = {}       // 变量名 -> 来自哪个文件
for (let i = 0; i < envFiles.length; i++) {
  const f = envFiles[i]
  const keys = Object.keys(f.vars)
  for (let j = 0; j < keys.length; j++) {
    const k = keys[j]
    merged[k] = f.vars[k]
    origin[k] = f.file
  }
}

log('① 合并结果（按优先级 .env < .env.development < .env.local）：')
log('   变量名                值                        来自')
log('   --------------------------------------------------------------')
const allKeys = Object.keys(merged)
for (let i = 0; i < allKeys.length; i++) {
  const k = allKeys[i]
  log('   ' + k.padEnd(22) + String(merged[k]).padEnd(24) + origin[k])
}
log('')

// ---------- 2. 只暴露 VITE_ 前缀给客户端 ----------
function exposeToClient(env) {
  const result = {}
  const keys = Object.keys(env)
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].startsWith('VITE_')) result[keys[i]] = env[keys[i]]
  }
  return result
}

const clientEnv = exposeToClient(merged)
log('② 注入浏览器的 import.meta.env（仅 VITE_ 前缀）：')
log('   ' + JSON.stringify(clientEnv))
log('')
log('   SECRET_KEY / LOCAL_TOKEN 没有 VITE_ 前缀，被安全过滤，不会进客户端代码。')`
</script>
