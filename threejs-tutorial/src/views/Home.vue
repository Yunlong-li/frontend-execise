<template>
  <div>
    <h1 class="page-title">Three.js / WebGL 三维渲染</h1>
    <p class="page-subtitle">在二维屏幕上「画出」一个有深度感的三维世界 —— 从像素怎么来，到怎么调好性能</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 380"
        role="img"
        aria-label="Three.js 知识地图：中心为 Three.js / WebGL 三维渲染，按渲染管线、场景与几何、纹理与动画、交互与性能四个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="380" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
          stroke-width="1.6"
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
            font-size="14"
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

        <rect x="24" :y="centerY - 42" width="196" height="84" rx="18" fill="#334155" />
        <text
          x="122"
          :y="centerY - 14"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="17"
          font-weight="700"
        >Three.js / WebGL</text>
        <text
          x="122"
          :y="centerY + 6"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#f1f5f9"
          font-size="14"
          font-weight="700"
        >三维渲染</text>
        <text
          x="122"
          :y="centerY + 27"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#cbd5e1"
          font-size="11.5"
        >5 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 什么是三维渲染 ===== -->
    <h2 class="section-title">🎬 三维渲染到底在干什么</h2>
    <div class="section-content">
      <p>你的屏幕是<strong>平的</strong>，只有 x / y 两个方向。但你想让用户看到一个「能转、有远近、会遮挡」的立体世界。
      三维渲染（3D Rendering）解决的唯一问题就是：<strong>把三维空间里的点，算成二维屏幕上的像素</strong>。</p>
      <p>这个过程没那么玄乎：一个方块有 8 个顶点，把每个顶点从「模型自己的坐标」一步步换算到「屏幕上的像素位置」，
      再把顶点围成的三角形内部<strong>填上颜色</strong>，你就看到了一个立方体。
      剩下的所有复杂度，都来自「怎么填颜色才像真的」。</p>
    </div>

    <CodeRunner :initial-code="homeDemo" />

    <div class="highlight-box">
      <strong>💡 一句话抓住本质：</strong>3D 渲染 = <strong>顶点变换</strong>（决定形状在哪） + <strong>像素着色</strong>（决定看起来什么样）。
      后面四页，全都是在给这两件事加细节。
    </div>

    <!-- ===== Three.js 与 WebGL ===== -->
    <h2 class="section-title">🧩 Three.js 与 WebGL 是什么关系</h2>
    <div class="section-content">
      <p>这是新手最容易混淆的一对概念。记住一句话：<strong>WebGL 是能力，Three.js 是工具</strong>。</p>
      <p><strong>WebGL（Web Graphics Library）</strong>是浏览器提供的底层绘图接口，跑在 <code>&lt;canvas&gt;</code> 上，
      本质是 OpenGL ES 的 JavaScript 绑定。它给不了你「立方体」这种东西 —— 只给你「点、线、三角形」和一堆
      <strong>状态开关</strong>。要画一个立方体，你得自己写两段 GLSL 着色器 → 编译 → 链接 → 查 attribute 位置 →
      创建缓冲区 → 传顶点数据 → 设置各种开关 → 最后 <code>drawArrays</code>。
      它相当于「3D 版的 Canvas 2D API」：能力齐全，但什么都要自己来。</p>
      <p><strong>Three.js</strong> 是建立在它之上的高层库，把上面那堆样板代码封装成了
      <strong>场景图（Scene Graph）+ 相机 + 材质 + 光照 + 加载器</strong>。
      同一个立方体，Three.js 里是「new 一个 Mesh，加进 Scene，render 一下」三行代码。
      它不是唯一选择，还有 <strong>Babylon.js</strong>（微软系，游戏化能力更强）、
      <strong>PlayCanvas</strong>（编辑器驱动），但论<strong>生态、文档、示例数量、招聘提及率</strong>，
      Three.js 是压倒性的第一，国内 3D 大屏项目也基本以它为主。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>对比项</th><th>原生 WebGL</th><th>Three.js</th></tr>
      </thead>
      <tbody>
        <tr><td>抽象层级</td><td>底层 GPU 接口</td><td>高层 3D 引擎 / 库</td></tr>
        <tr><td>画一个立方体</td><td>约 80~120 行样板代码</td><td>3~5 行</td></tr>
        <tr><td>光照 / 阴影</td><td>自己在着色器里算</td><td>加一个 Light 对象</td></tr>
        <tr><td>模型加载</td><td>自己解析二进制格式</td><td><code>GLTFLoader</code> 一行</td></tr>
        <tr><td>适合谁</td><td>写引擎的人、极端性能场景</td><td>99% 的业务开发者</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 常见误区：</strong>「WebGL 和 Three.js 是两个竞品，选一个学」—— 错。
      Three.js 内部<strong>就是用 WebGL 画的</strong>。知道 WebGL 那层发生了什么（第①页），
      才能在做性能优化和写自定义着色器时不抓瞎。
    </div>

    <!-- ===== 能做什么 ===== -->
    <h2 class="section-title">🚀 能做什么（这些是真金白银的岗位）</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">🏙️ 数字孪生 / 智慧城市大屏</div>
        <p>园区、工厂、地铁线路做成可交互 3D 模型，实时叠加数据：楼宇能耗、设备状态、车流热力。
        国内 3D 岗位需求最大的一块，技术栈就是 Three.js + 可视化大屏。</p>
      </div>
      <div class="card">
        <div class="card-title">🚗 产品 3D 配置器</div>
        <p>买车选颜色轮毂、买手机选配色、买家具摆进户型。用户拖拽旋转、实时换材质，
        PBR + 环境贴图让预览图和实拍一样真，转化率能直接算成钱。</p>
      </div>
      <div class="card">
        <div class="card-title">📊 三维数据可视化</div>
        <p>3D 地图（飞线、轨迹）、力导向关系图、分子结构、网络拓扑。
        相比 2D 图表能多表达一个维度的信息密度。</p>
      </div>
      <div class="card">
        <div class="card-title">🎮 网页小游戏 / 互动营销</div>
        <p>H5 小游戏、品牌互动页（转盘、开箱动画）、在线展厅、虚拟展馆。
        不用装 App、点开就能玩，是营销页面的常客。</p>
      </div>
      <div class="card">
        <div class="card-title">🥽 VR / AR（WebXR）</div>
        <p>同一套 Three.js 代码可以跑在 VR 头显和手机 AR 里。
        工业巡检、远程培训、虚拟看房都在用。</p>
      </div>
      <div class="card">
        <div class="card-title">🏗️ BIM / 建筑与工业</div>
        <p>把 Revit / CAD 导出的模型搬进浏览器，做碰撞检查、施工进度模拟、设备定位。
        模型动辄几十万面，性能优化在这里是硬功夫。</p>
      </div>
    </div>

    <h2 class="section-title">🤔 为什么前端工程师要学它</h2>
    <div class="section-content">
      <p><strong>第一，它是岗位需求。</strong>会写 Vue 的人多、同时懂三维数学的人少，
      这是一个能明显拉开薪资差距的技能点。</p>
      <p><strong>第二，它的思维方式和 2D 前端不一样，值得练。</strong>写 2D 页面时你想的是「DOM 树 + 样式」；
      写 3D 时你想的是「坐标系 + 变换矩阵 + 每帧重算」。这套思维一旦建立，
      你在性能、渲染、动画这些问题上会看得比同事深一层。</p>
      <p><strong>第三，它和现有技能是叠加的，不是替换的。</strong>大屏项目里 90% 的工作仍然是
      Vue 写 UI、调接口，Three.js 只负责中间那块画布，两者用事件和数据通信。</p>
    </div>

    <div class="highlight-box">
      <strong>🔑 2D 与 3D 的思维差异速览：</strong>
      ① 2D 里元素位置由 CSS 说了算，3D 里位置是<strong>矩阵运算</strong>算出来的；
      ② 2D 里改样式浏览器帮你重绘，3D 里你得<strong>每帧主动调用 render</strong>；
      ③ 2D 性能瓶颈在 DOM 数量，3D 瓶颈在 <strong>draw call 数量</strong>。
    </div>

    <h2 class="section-title">🧭 学习路径与前置知识</h2>
    <div class="section-content">
      <p>前置知识不用多，但有两样必须有：<strong>向量与矩阵</strong>（点积、叉积、4x4 矩阵乘法、齐次坐标），
      以及<strong>坐标系概念</strong>（局部 / 世界 / 相机 / 屏幕四套坐标怎么互相转换）。
      这两样第①页会讲到够用为止，不需要去啃线性代数教材。至于图形学，
      <strong>先不学也没关系</strong>，走完本教程你就有直觉了，再去补《Real-Time Rendering》会顺很多。</p>
    </div>

    <pre class="code-block">{{ learningPath }}</pre>

    <div class="highlight-box warning">
      <strong>🫡 诚实提醒：</strong>3D 的上手曲线确实比普通前端框架陡 —— 你会遇到「屏幕一片黑」
      「模型加载不出来」「帧率掉到 12」这些抓狂时刻，原因往往只是一个矩阵或一个开关。
      好消息是：<strong>只要掌握「场景 - 相机 - 渲染器」三件套，你就能做出很多让人眼前一亮的东西</strong>，
      剩下的都是渐进增强。别一开始就想着写 PBR 着色器。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>WebGL 是<strong>能力</strong>，Three.js 是<strong>工具</strong>；
      3D 渲染只有两件事 —— <strong>顶点变换</strong>定形状，<strong>像素着色</strong>定颜色；
      学它先拿三件套（场景 / 相机 / 渲染器），再谈性能与效果。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `Three.js / WebGL 三维渲染
├─ ① WebGL 与渲染管线
│  ├─ WebGL = 浏览器里的 OpenGL ES（WebGL1 / WebGL2）
│  ├─ CPU 擅长串行逻辑 vs GPU 擅长海量并行
│  ├─ 渲染管线：顶点数据 → 顶点着色器 → 图元装配 → 光栅化
│  │  → 片元着色器 → 深度测试 / 混合 → 帧缓冲 → 屏幕
│  ├─ MVP 变换：Local →(M) World →(V) View →(P) Clip → NDC → 屏幕
│  ├─ 齐次坐标：用 4 维向量把旋转和平移统一成一次矩阵乘法
│  ├─ 深度缓冲 Z-Buffer 决定谁挡住谁，z-fighting 的成因
│  ├─ 面剔除 Backface Culling 与顶点环绕顺序
│  └─ 应用场景：懂管线才能定位性能瓶颈、写自定义着色器
├─ ② 场景 / 相机 / 渲染器
│  ├─ 三件套：Scene（容器）+ Camera（看哪里）+ Renderer（画出来）
│  ├─ 场景图 Scene Graph：父子树，子变换累乘父变换
│  ├─ 透视相机 PerspectiveCamera(fov, aspect, near, far)
│  ├─ 正交相机 OrthographicCamera：平行投影，2.5D 大屏常用
│  ├─ 控制器：OrbitControls + enableDamping 阻尼手感
│  ├─ resize 必须同步更新 aspect 与 updateProjectionMatrix()
│  ├─ 辅助对象：AxesHelper / GridHelper / CameraHelper
│  └─ 应用场景：大屏自动巡航、产品展示 360° 查看
├─ ③ 几何体与材质
│  ├─ BufferGeometry 取代老 Geometry，用 TypedArray 存顶点
│  ├─ 属性 attributes：position / normal / uv / color / index
│  ├─ 内置几何体：Box / Sphere / Plane / Torus / Extrude / Lathe
│  ├─ 自定义几何：setAttribute + setIndex + computeVertexNormals
│  ├─ 材质阶梯：Basic → Lambert → Phong → Standard(PBR) → Physical
│  ├─ PBR 双参数：metalness 金属度 / roughness 粗糙度
│  ├─ 光照：Ambient / Directional / Point / Spot / Hemisphere
│  ├─ 阴影四件套：shadowMap + 光源 castShadow + 物体 castShadow + 接收面 receiveShadow
│  ├─ 性能铁律：几何体复用、材质复用、海量重复物体用 InstancedMesh
│  └─ 应用场景：产品配置器换色、建筑打光、大屏发光效果
├─ ④ 纹理与动画
│  ├─ TextureLoader 异步加载图片贴到几何体表面
│  ├─ UV 映射：u 水平 / v 垂直，取值 0~1
│  ├─ 纹理类型：map / normalMap / roughnessMap / envMap(HDRI)
│  ├─ 动态纹理：CanvasTexture / VideoTexture / DataTexture
│  ├─ 颜色空间：颜色贴图设 SRGBColorSpace，数据贴图不能设
│  ├─ 动画：requestAnimationFrame + clock.getDelta()
│  ├─ 帧率无关：位移 = 速度 × delta，绝不能写死 0.1
│  ├─ 骨骼动画：AnimationMixer + AnimationClip + GLTFLoader
│  ├─ 后处理：EffectComposer + UnrealBloomPass 泛光
│  └─ 应用场景：加载动画、大屏呼吸光效、产品旋转过渡
└─ ⑤ 交互与性能实战
   ├─ Raycaster 拾取：屏幕坐标 → NDC → 反投影射线 → 相交检测
   ├─ NDC 归一化公式：x=(cx-l)/w*2-1，y=-(cy-t)/h*2+1
   ├─ 悬停高亮 + mousemove 节流 + 包围球粗筛 + 把 far 设小
   ├─ 拖拽 vs 点击：比对 mousedown / mouseup 的位移
   ├─ 优化顺序：减 draw call > 复用资源 > 按需渲染 > 视锥剔除 > LOD
   ├─ 内存管理：geometry / material / texture 都必须 dispose()
   ├─ 监控：Stats.js 看 FPS / MS，DevTools Performance 面板
   ├─ 移动端降级：降 pixelRatio、关阴影、换低模
   └─ 实战：智慧园区数字孪生（InstancedMesh 两百栋楼 + 拾取）`

// 知识地图 SVG 思维导图：中心 → 4 个模块 → 5 个章节
const mapGroups = [
  { name: '渲染管线', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '场景与几何', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '纹理与动画', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '交互与性能', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: 'WebGL 与渲染管线', group: 0 },
  { num: '②', label: '场景 / 相机 / 渲染器', group: 1 },
  { num: '③', label: '几何体与材质', group: 1 },
  { num: '④', label: '纹理与动画', group: 2 },
  { num: '⑤', label: '交互与性能实战', group: 3 },
]

const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 2 },
  { from: 3, to: 3 },
  { from: 4, to: 4 },
]

const leafY = (i: number) => 45 + i * 72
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

const learningPath = `第 0 步（半天）：向量点积/叉积、4x4 矩阵乘法、齐次坐标
第 1 步（第①页）：渲染管线全流程 + 亲手跑一遍 MVP 变换
第 2 步（第②页）：三件套 + 场景图 + 相机参数 + 窗口自适应
第 3 步（第③页）：几何体与材质选型 + 光照阴影 + 性能三铁律
第 4 步（第④页）：纹理与 UV + 帧率无关动画 + 模型加载 + 后处理
第 5 步（第⑤页）：射线拾取交互 + 性能优化清单 + 数字孪生实战
第 6 步（持续）：ShaderMaterial / 自定义 GLSL / 读官方 examples

资料：Three.js 官方文档与 examples（最好的教材）、
      GAMES101 公开课、Real-Time Rendering`

const homeDemo = `// 三维渲染最核心的一件事：把 3D 坐标投影到 2D 屏幕

// 观察者站在 z = 5，看向原点，视野 60 度
const eye = { x: 0, y: 0, z: 5 }
const fovDeg = 60
const width = 800
const height = 600

// z = 0 平面上摆一个正方形（4 个三维点）
const points = [
  { x: -1, y: -1, z: 0 }, { x: 1, y: -1, z: 0 },
  { x: 1, y: 1, z: 0 },   { x: -1, y: 1, z: 0 }
]

const f = 1 / Math.tan((fovDeg * Math.PI / 180) / 2)   // 由 fov 算出的「焦距」
const aspect = width / height

log('相机在 z=' + eye.z + '，视野 ' + fovDeg + ' 度，屏幕 ' + width + 'x' + height)
log('---')

for (let i = 0; i < points.length; i++) {
  const p = points[i]

  // ① 视图变换：把世界坐标转成「以相机为原点」的坐标
  const vx = p.x - eye.x
  const vy = p.y - eye.y
  const vz = eye.z - p.z                 // 相机前方为正

  // ② 透视投影：除以 vz —— 越远 vz 越大、结果越小，这就是「近大远小」
  const ndcX = (vx * f / aspect) / vz
  const ndcY = (vy * f) / vz

  // ③ 视口变换：NDC(-1~1) → 屏幕像素（屏幕 y 轴朝下，要翻转）
  const screenX = (ndcX * 0.5 + 0.5) * width
  const screenY = (1 - (ndcY * 0.5 + 0.5)) * height

  log('点 ' + i + '  3D(' + p.x + ', ' + p.y + ', ' + p.z + ')' +
      '  →  NDC(' + ndcX.toFixed(3) + ', ' + ndcY.toFixed(3) + ')' +
      '  →  屏幕(' + screenX.toFixed(1) + ', ' + screenY.toFixed(1) + ')')
}

log('---')
log('再看「近大远小」：把同一个点推远，屏幕坐标会向中心靠拢')
const zs = [1, 3, 5, 10, 50]
for (let i = 0; i < zs.length; i++) {
  const vz = eye.z + zs[i]
  log('  距离 ' + vz + ' 时，y=1 的点投影到 NDC y = ' + (1 * f / vz).toFixed(3))
}

logSuccess('两个关键结论：① 投影 = 除以深度；② 屏幕坐标要翻转 y 轴')`
</script>
