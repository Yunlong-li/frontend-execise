<template>
  <div>
    <h1 class="page-title">Docker</h1>
    <p class="page-subtitle">镜像分层 · Dockerfile · 隔离原理 · Compose —— 从「在我机器上是好的」说起</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 500"
        role="img"
        aria-label="Docker 知识地图：中心为 Docker，按镜像与构建、运行与隔离、网络与编排、生产与实战四个模块连接 10 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="500" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#2496ED" />
        <text
          x="122"
          :y="centerY - 9"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="21"
          font-weight="700"
        >Docker</text>
        <text
          x="122"
          :y="centerY + 17"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="12.5"
        >10 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 一句话讲清 ===== -->
    <h2 class="section-title">🧭 一句话讲清：容器不是「轻量虚拟机」，是一个被骗了的进程</h2>
    <div class="section-content">
      <p>很多资料把容器说成「轻量级虚拟机」，这个比喻会让你后面处处想不通。更准确的说法是：
      <strong>容器就是一个跑在宿主机上的普通进程</strong>，只不过内核给它戴了三副眼镜，
      让它<b>以为</b>自己独占了一台机器。</p>
      <p>这三副眼镜就是第 ④ 章要讲的 <code>namespace</code>（看不见别的进程和网络）、
      <code>cgroups</code>（用不掉超过配额的资源）、以及根文件系统切换（看到的是镜像里那套目录）。
      内核里<b>并没有</b>一个叫「容器」的对象 —— <code>docker ps</code> 看到的每一条记录，
      在 <code>ps aux</code> 里都只是几个普通进程。</p>
      <p>想清楚这一点，很多事情就顺了：为什么容器启动是毫秒级（因为不用启动操作系统）、
      为什么容器里的进程信号要靠 PID 1 转发、为什么容器一退出数据就没了。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 一句话记住：</strong>虚拟机虚拟的是<b>硬件</b>，所以每台都要装一个完整的操作系统；
      容器虚拟的是<b>操作系统本身</b>，大家共用宿主机内核。这就是「启动快」和「体积小」的全部来源 ——
      也是「只能用 Linux 内核」这个限制的来源。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>虚拟机</th><th>容器</th></tr>
      </thead>
      <tbody>
        <tr><td>隔离的是什么</td><td>硬件（CPU/内存/磁盘/网卡）</td><td>操作系统提供的视图（namespace）</td></tr>
        <tr><td>启动开销</td><td>几十秒（要引导 Guest OS）</td><td>几十毫秒（就是启动一个进程）</td></tr>
        <tr><td>体积</td><td>GB 级（含 Guest OS）</td><td>MB 级（不含内核）</td></tr>
        <tr><td>隔离强度</td><td>强，硬件级别</td><td>较弱，共享内核（内核漏洞可以逃逸）</td></tr>
        <tr><td>内核</td><td>各自一套，可以不同</td><td>共用宿主机的，<b>必须是 Linux</b></td></tr>
        <tr><td>一台机器跑几个</td><td>几个到几十个</td><td>几十到几百个</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 两个最常见的误解：</strong><br />
      ① 「容器里跑的是精简版 Linux」—— 不是。容器里<b>没有内核</b>，
      所谓 <code>alpine</code> 镜像里的那点东西是用户态工具，不是操作系统。<br />
      ② 「Mac/Windows 上也是原生跑容器」—— 不是。它们跑的是一个 Linux 虚拟机，
      你的容器其实在那个虚拟机里。这就是 Docker Desktop 要占那么多内存的原因。
    </div>

    <!-- ===== 三个词 ===== -->
    <h2 class="section-title">📦 先把三个词分清：镜像 / 容器 / 仓库</h2>
    <div class="section-content">
      <p>这三个词被混用得最厉害，但它们的关系其实很干净。用面向对象的说法：
      <strong>镜像是类，容器是实例，仓库是放类的地方。</strong></p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>概念</th><th>是什么</th><th>关键性质</th><th>对应命令</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>镜像 Image</code></td>
          <td>一堆<b>只读</b>层的叠加，是「模板」</td>
          <td>不可变。构建好之后内容不会变，变了就是新镜像</td>
          <td><code>docker build</code> / <code>docker pull</code></td>
        </tr>
        <tr>
          <td><code>容器 Container</code></td>
          <td>镜像之上加一个<b>可写层</b>，是「实例」</td>
          <td>可以有很多个，各自独立；删掉可写层就没了</td>
          <td><code>docker run</code> / <code>docker start</code></td>
        </tr>
        <tr>
          <td><code>仓库 Registry</code></td>
          <td>存放和分发镜像的服务</td>
          <td>按「名字:标签」寻址，标签是可变的指针</td>
          <td><code>docker push</code> / <code>docker pull</code></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>⛔ 最容易踩的坑：标签不是版本号，是一个可变的指针。</strong>
      <code>node:20</code> 今天和三个月后拉到的<b>很可能不是同一份内容</b> ——
      上游会把新的补丁版本重新打成 <code>20</code>。所以生产环境里
      <code>FROM node:20</code> 意味着「每次构建都可能拉到不一样的东西」，
      构建结果不可复现。稳妥做法是钉到更具体的版本甚至 digest（第 ⑧ 章细说）。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🚀 亲手跑一遍：分层共享到底省了多少</h2>
    <div class="section-content">
      <p>镜像分层最实际的收益是<b>复用</b>：三个基于同一个基础镜像的应用，
      那个公共底座在磁盘上只存一份、在网络上只下一次。下面按真实的层清单算一遍。</p>
    </div>

    <CodeRunner :initial-code="layerSharing" />

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      ① 容器是被 namespace/cgroups 限制住的普通进程，不是虚拟机；<br />
      ② 镜像是只读层的叠加，容器 = 镜像 + 一层可写层，仓库负责分发；<br />
      ③ 层可以共享，所以「多建几个镜像」的边际成本常常比想象中小很多；<br />
      ④ <code>:tag</code> 是可变指针，生产环境要钉到更确定的版本。<br />
      下一章拆开镜像，看看这些「层」到底是什么。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Docker
├─ ① 镜像与分层
│  ├─ UnionFS：多个只读层叠加成一套目录树
│  ├─ 写时复制 CoW ── 容器改文件时只复制那一份
│  ├─ 层 = 一组文件增删 ── 所以「删了文件」镜像反而变大
│  └─ 镜像 ID vs 标签：ID 是内容哈希，标签是可变指针
├─ ② Dockerfile 指令
│  ├─ FROM / RUN / COPY / ADD ── 构建期执行，每条 RUN 生成一层
│  ├─ CMD vs ENTRYPOINT ── 默认参数 vs 固定入口
│  ├─ exec form ["a","b"] vs shell form a b ── 影响信号与变量展开
│  └─ WORKDIR / ENV / ARG / USER / EXPOSE
├─ ③ 构建缓存与多阶段
│  ├─ 缓存命中规则：从第一条变化的指令起，后面全部失效
│  ├─ 指令顺序决定缓存命中率 ── 先 COPY 依赖清单再装依赖
│  ├─ .dockerignore ── 别把 node_modules 和 .git 送进构建上下文
│  └─ 多阶段构建：builder 阶段装编译器，运行阶段只搬产物
├─ ④ 隔离原理
│  ├─ namespace：PID / NET / MNT / UTS / IPC / USER ── 看不见
│  ├─ cgroups：CPU / 内存配额 ── 用不掉
│  ├─ chroot / pivot_root：根文件系统切换 ── 看到的是镜像
│  └─ PID 1 与信号：容器里第一个进程要负责转发和回收
├─ ⑤ 存储与数据
│  ├─ 容器可写层 ── 随容器删除而消失
│  ├─ 数据卷 volume ── 由 Docker 管理，容器删了还在
│  ├─ 绑定挂载 bind mount ── 挂宿主机目录，开发时最常用
│  └─ tmpfs ── 只放内存，适合敏感临时文件
├─ ⑥ 网络模型
│  ├─ bridge（默认）/ host / none / overlay
│  ├─ 端口映射 -p ── 把容器端口暴露到宿主机
│  ├─ 自定义网络内的自动 DNS ── 用服务名互相访问
│  └─ 默认 bridge 没有 DNS ── 这是「为什么连不上」的头号原因
├─ ⑦ Compose 编排
│  ├─ compose.yml：services / networks / volumes
│  ├─ depends_on + healthcheck ── 等「健康」而不是等「启动」
│  ├─ 环境变量与 .env ── 配置不进镜像
│  └─ profile / override ── 开发与生产的差异分层
├─ ⑧ 瘦身与安全
│  ├─ 基础镜像选择：alpine / slim / distroless
│  ├─ 以非 root 运行 ── USER 指令 + 文件属主
│  ├─ 密钥不落层 ── 用 build secret，别用 ENV 或 COPY
│  └─ 漏洞扫描 + 镜像 tag 策略
├─ ⑨ 生产实践与排障
│  ├─ 资源限制 -m / --cpus ── 不限制会拖垮宿主机
│  ├─ 日志：json-file 的坑与大小限制
│  ├─ 健康检查与重启策略
│  └─ 常见故障：端口占用、OOMKilled、DNS、时区
└─ ⑩ 实战：容器化一个应用
   ├─ 从「能跑」到「生产可用」的完整 Dockerfile
   ├─ 多阶段 + 非 root + 健康检查 + 精简镜像
   └─ 配套 compose.yml 一键起全套`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 各章节
const mapGroups = [
  { name: '镜像与构建', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '运行与隔离', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '网络与编排', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '生产与实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '镜像与分层', group: 0 },
  { num: '②', label: 'Dockerfile', group: 0 },
  { num: '③', label: '构建缓存', group: 0 },
  { num: '④', label: '隔离原理', group: 1 },
  { num: '⑤', label: '存储与数据', group: 1 },
  { num: '⑥', label: '网络模型', group: 2 },
  { num: '⑦', label: 'Compose', group: 2 },
  { num: '⑧', label: '瘦身与安全', group: 3 },
  { num: '⑨', label: '生产排障', group: 3 },
  { num: '⑩', label: '实战', group: 3 },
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

const layerSharing = `// 三个应用，各自一个镜像。看看它们的层有多少是重复的。
// 每一层的体积按真实的 npm 依赖量级估算。
const images = [
  {
    name: 'web-frontend:1.0',
    layers: [
      ['node:20-alpine  基础层', 48],
      ['apk add 系统依赖', 12],
      ['npm ci 第三方依赖', 186],
      ['COPY 构建产物', 4],
    ],
  },
  {
    name: 'web-admin:1.0',
    layers: [
      ['node:20-alpine  基础层', 48],
      ['apk add 系统依赖', 12],
      ['npm ci 第三方依赖', 186],
      ['COPY 构建产物', 3],
    ],
  },
  {
    name: 'api-server:1.0',
    layers: [
      ['node:20-alpine  基础层', 48],
      ['apk add 系统依赖', 12],
      ['npm ci 第三方依赖', 186],
      ['COPY 构建产物', 5],
    ],
  },
]

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.codePointAt(0) > 0xff ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

log('三个镜像的层清单：')
log('')
for (const img of images) {
  const total = img.layers.reduce((a, l) => a + l[1], 0)
  log('  ' + img.name + '   共 ' + total + ' MB')
  for (const [name, size] of img.layers) {
    log('      ├─ ' + pad(name, 26) + size + ' MB')
  }
}
log('')

// 不共享：每个镜像各存各的
const naive = images.reduce((a, img) => a + img.layers.reduce((b, l) => b + l[1], 0), 0)

// 共享：按「层名 + 体积」去重，同样的层只存一份
const unique = new Map()
for (const img of images) {
  for (const [name, size] of img.layers) {
    unique.set(name + '|' + size, size)
  }
}
const shared = [...unique.values()].reduce((a, b) => a + b, 0)

log('若每个镜像各存一份：     ' + naive + ' MB')
log('层去重之后实际占用：     ' + shared + ' MB')
log('省下：                   ' + (naive - shared) + ' MB  （' +
    Math.round((1 - shared / naive) * 100) + '%）')
log('')

// 拉取成本：第二个、第三个镜像只需要下一一两个新层
log('拉取成本（假设本地已经有 web-frontend:1.0）：')
log('')
let pulled = 0
for (const img of images.slice(1)) {
  const fresh = img.layers.filter(l => l[0] === 'COPY 构建产物')
  const mb = fresh.reduce((a, l) => a + l[1], 0)
  pulled += mb
  log('  ' + pad(img.name, 20) + '需要新下载的层：' +
      fresh.map(l => l[0]).join('、') + '  = ' + mb + ' MB')
}
log('')
log('👉 三个镜像的层加起来是 ' + naive + ' MB，但磁盘上只占 ' + shared + ' MB。')
log('   拉开差距的就是下面三层 —— 它们逐字节相同，所以只存一份。')
log('👉 拉取同理：本地已经有第一个镜像时，后两个只需要补各自那几 MB。')
log('   这正是 CI 里「基础镜像一层，几十个服务共享」能省下大量时间的原理。')
log('')
log('⚠️ 注意「省下」这一栏有个反直觉的前提：层能共享，靠的是')
log('   「逐字节完全相同」。任何一点差异（哪怕只差一个字符）都会')
log('   产生一个全新的层，共享立刻失效。')
log('   这也是为什么 Dockerfile 里改一个注释、换个依赖版本，')
log('   就可能让下游几十个镜像全部重新下载依赖层。')`
</script>
