<template>
  <div>
    <h1 class="page-title">⑤ 交互与性能实战</h1>
    <p class="page-subtitle">点得到、跑得动 —— 从「能看」到「能用」的最后一公里</p>

    <!-- ===== 拾取 ===== -->
    <h2 class="section-title">🎯 拾取（Picking）：怎么知道用户点到了哪个 3D 物体</h2>
    <div class="section-content">
      <p>在 2D 页面里，点击事件是浏览器帮你派发的 —— <code>addEventListener</code> 到某个按钮上就行。
      但在 3D 里<strong>根本没有「按钮」这个概念</strong>：屏幕上那个像素只是某个三角形的一部分，
      浏览器不知道它属于哪个物体。<strong>你点到的从来不是物体，是像素。</strong></p>
      <p>所以必须自己反推：把鼠标的屏幕坐标，通过相机<strong>反向投影</strong>成一条从相机出发、
      穿过鼠标位置的射线（Ray），再拿它和场景里的物体做<strong>相交检测</strong>，
      取最近的那个交点所属的物体 —— 这就是<strong>射线拾取（Raycasting）</strong>。
      物理直觉就是：<strong>从眼睛出发，穿过鼠标位置射出一条激光，第一个被击中的就是你要的。</strong></p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 340"
        role="img"
        aria-label="射线拾取五步流程：鼠标事件、减去画布偏移、归一化到 NDC、相机反投影、相交检测"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="340" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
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
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" fill="#334155" />
          <circle cx="52" :cy="flowY(i)" r="18" fill="#334155" />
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
            fill="#334155"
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

    <!-- ===== NDC 公式 ===== -->
    <h2 class="section-title">🧮 NDC 归一化公式：必须背下来的那两行</h2>
    <div class="section-content">
      <p>这是 3D 交互里<strong>排名第一的踩坑点</strong>。鼠标坐标是「距离画布左上角的像素数」，
      而射线检测要的是「以画布中心为原点、范围 -1 ~ 1」的<strong>归一化设备坐标（NDC）</strong>。</p>
    </div>

    <pre class="code-block">{{ ndcFormula }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 三个最容易错的地方：</strong>
      ① <strong>忘记减 <code>rect.left</code> / <code>rect.top</code></strong> ——
      用 <code>clientX</code>（相对整个视口）就必须减去画布偏移，否则画布不在页面左上角时点位全偏；
      ② <strong>y 轴忘了取反</strong> —— 屏幕 y 向下为正、NDC y 向上为正，公式里的负号不能丢；
      ③ <strong>除以的是画布宽高而不是窗口宽高</strong> —— 3D 画布通常只占页面一部分。<br/>
      另外：如果用了 <code>EffectComposer</code> 或对 canvas 做过 CSS 缩放，还要考虑缩放比例。
    </div>

    <!-- ===== Raycaster API ===== -->
    <h2 class="section-title">🔧 Raycaster 的用法与返回值</h2>
    <div class="section-content">
      <p><code>raycaster.setFromCamera(ndcVector2, camera)</code> 根据 NDC 和相机算出射线，
      然后 <code>intersectObjects(objects, recursive)</code> 做相交检测。
      第二个参数 <code>recursive</code> 表示<strong>是否递归检测子物体</strong> ——
      如果你传的是 <code>scene.children</code> 而物体在 Group 里，不传 <code>true</code> 就点不到，
      这是第二个常见坑。返回值是<strong>按距离从近到远排好序的数组</strong>，所以 <code>[0]</code> 就是最前面那个。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>字段</th><th>含义</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>object</code></td><td>被击中的那个 Object3D</td><td>读它的 <code>userData</code> 拿到业务数据</td></tr>
        <tr><td><code>distance</code></td><td>相机到交点的距离</td><td>排序、或者只取近处的</td></tr>
        <tr><td><code>point</code></td><td>交点的世界坐标（Vector3）</td><td>在点击处放一个标记 / 特效</td></tr>
        <tr><td><code>face</code></td><td>被击中的三角形（含顶点索引）</td><td>在面上贴花、判断打中的是哪一面</td></tr>
        <tr><td><code>uv</code></td><td>交点在该三角形内的 UV</td><td>在贴图上精确定位（如在地面上放东西）</td></tr>
        <tr><td><code>instanceId</code></td><td>InstancedMesh 中的实例序号</td><td><strong>点中某栋楼时靠它知道是哪一栋</strong></td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ raycasterUsage }}</pre>

    <div class="highlight-box">
      <strong>💡 用 <code>userData</code> 把业务数据挂在物体上</strong>，是 3D 大屏的标准做法：
      把接口数据塞进 <code>mesh.userData = { id: 'A-01', name: 'A 栋', energy: 320 }</code>，
      拾取时直接 <code>hit.object.userData.name</code>，就不用另外维护一张 id → 数据的映射表了。
      <strong>用 InstancedMesh 时，用 <code>instanceId</code> 去索引你的数据数组即可。</strong>
    </div>

    <!-- ===== 悬停高亮 ===== -->
    <h2 class="section-title">✨ 悬停高亮：交互的高级感来源</h2>
    <div class="section-content">
      <p>「鼠标划过去，楼亮起来」是 3D 大屏最讨喜的小细节。套路只有三步：
      <code>mousemove</code> → 转 NDC → 射线检测 → 改物体的材质 / 加描边。
      重点在<strong>必须记录「上一个高亮物体」并在高亮新物体前把它恢复</strong>，
      否则你会得到一堆亮着的楼。</p>
      <p>但 <code>mousemove</code> 是<strong>每秒触发几十到上百次</strong>的高频事件，
      每次都做一次全场景射线检测会明显掉帧。<strong>必须做节流</strong>：
      常见做法是加一个时间戳判断（比如 30~50ms 最多检测一次），
      或者干脆把检测搬到渲染循环里，每帧只检测一次（鼠标位置已经存下来了）。</p>
    </div>

    <pre class="code-block">{{ hoverHighlight }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 拖拽和点击的冲突：</strong>用户按住鼠标拖拽旋转相机时，
      <code>mouseup</code> 也会触发一次「点击」，结果转完视角莫名其妙选中了一栋楼。
      解法：在 <code>pointerdown</code> 时记下坐标，<code>pointerup</code> 时算出<strong>位移量</strong>，
      超过阈值（比如 5px）就判定为拖拽、<strong>不执行拾取</strong>。
      这一招在任何「拖拽 + 点击」共存的场景里都通用。
    </div>

    <!-- ===== 性能优化清单 ===== -->
    <h2 class="section-title">⚡ 性能优化清单（按收益排序）</h2>
    <div class="section-content">
      <p>3D 项目上线前必做的一页。顺序很重要 —— <strong>按收益从高到低</strong>，
      先做第 1 条，如果还不够再往下做。别一上来就抠纹理尺寸。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>优先级</th><th>手段</th><th>怎么做</th><th>收益</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><span class="badge badge-fulfilled">★★★★★</span></td>
          <td>减少 draw call</td>
          <td><code>InstancedMesh</code> 画重复物体；<code>BufferGeometryUtils.mergeGeometries()</code>
          合并静态几何体</td>
          <td>最高。draw call 从 500 降到 5，帧率能翻好几倍</td>
        </tr>
        <tr>
          <td><span class="badge badge-fulfilled">★★★★★</span></td>
          <td>几何体 / 材质复用</td>
          <td>在循环外 <code>new</code> 一次，循环里只改 <code>position</code> / <code>scale</code></td>
          <td>省显存、省 CPU，也顺便减了 draw call</td>
        </tr>
        <tr>
          <td><span class="badge badge-fulfilled">★★★★</span></td>
          <td>按需渲染</td>
          <td>没有动画时别跑常驻 rAF 循环，只在
          <code>controls.change</code>、数据更新时调一次 <code>render()</code></td>
          <td>静态大屏能省 90% 的 GPU 占用和电量</td>
        </tr>
        <tr>
          <td><span class="badge badge-pending">★★★</span></td>
          <td>视锥剔除</td>
          <td>Three.js 默认开启（<code>object.frustumCulled</code> 默认 true），
          确保没误关它、且包围盒正确</td>
          <td>自动跳过镜头外的物体，零成本</td>
        </tr>
        <tr>
          <td><span class="badge badge-pending">★★★</span></td>
          <td>LOD（多级细节）</td>
          <td><code>new THREE.LOD()</code>，为同一物体准备高/中/低三档模型，按距离切换</td>
          <td>大场景显著减面，远景几乎看不出差别</td>
        </tr>
        <tr>
          <td><span class="badge badge-pending">★★★</span></td>
          <td>纹理优化</td>
          <td>用 2 的幂尺寸、开 mipmap、用 KTX2 / Basis 压缩纹理；
          <strong>别拿 4K 贴图当一个小图标用</strong></td>
          <td>省显存（显存爆了会直接崩，不是掉帧）</td>
        </tr>
        <tr>
          <td><span class="badge badge-rejected">★★</span></td>
          <td>关闭不必要的特性</td>
          <td><code>antialias</code> 按需、关阴影或降 <code>mapSize</code>、
          关后处理、限制 <code>pixelRatio</code> 上限</td>
          <td>每一项都是实打实的 GPU 时间</td>
        </tr>
        <tr>
          <td><span class="badge badge-rejected">★★</span></td>
          <td>内存管理（防泄漏）</td>
          <td>删物体时调 <code>geometry.dispose()</code> / <code>material.dispose()</code>
          / <code>texture.dispose()</code>，并从场景 <code>remove</code> 掉</td>
          <td>不做会<strong>显存泄漏</strong>，长时间运行必崩</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>🔥 dispose 是被低估的一条。</strong>Three.js 的几何体和纹理存在
      <strong>GPU 显存</strong>里，JS 的垃圾回收管不到它们。
      如果你做的是「切换模型」的功能（比如大屏里切换不同的园区），
      每一次切换都 <code>new</code> 一批新物体而不 <code>dispose</code> 旧的，
      显存就会一直涨，直到浏览器标签页崩溃。
      <strong>规则：凡是 <code>remove()</code> 掉的东西，顺手 dispose 一遍。</strong>
    </div>

    <!-- ===== 监控 ===== -->
    <h2 class="section-title">📊 性能监控：别靠感觉</h2>
    <div class="section-content">
      <p><strong>Stats.js</strong> 是最常用的面板：左上角一个小方块，按一下切 FPS / MS / MB。
      它直接告诉你「这一帧 CPU 花了多少毫秒」—— <strong>60fps 的预算是 16.7ms</strong>，
      超过就会掉帧，一眼就能看出瓶颈在不在 CPU。
      <strong>Chrome DevTools 的 Performance 面板</strong>能录一段帧，看到底是
      JS 执行久还是 GPU 等待久。</p>
      <p><code>renderer.info</code> 是另一个经常被忽略的宝库，它实时给出
      <code>render.calls</code>（本帧 draw call 数）、<code>render.triangles</code>（三角形数）、
      <code>memory.geometries</code> / <code>memory.textures</code>（显存里的对象数）。
      <strong>排查内存泄漏时，就盯着 <code>memory</code> 两个数字，反复切换功能看它是不是只涨不跌。</strong></p>
    </div>

    <pre class="code-block">{{ performanceMonitor }}</pre>

    <!-- ===== 移动端 ===== -->
    <h2 class="section-title">📱 移动端适配与降级</h2>
    <div class="section-content">
      <p>手机 GPU 和桌面独显不是一个量级，加上还要发热降频。同样的代码在电脑上 60 帧，
      在手机上可能是 20 帧。工程上的做法是<strong>按设备能力分档</strong>，而不是写死一套：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>档位</th><th>pixelRatio</th><th>阴影</th><th>后处理</th><th>模型</th></tr>
      </thead>
      <tbody>
        <tr><td>桌面独显</td><td>min(dpr, 2)</td><td>开，mapSize 2048</td><td>泛光 + 描边全开</td><td>高模</td></tr>
        <tr><td>桌面集显 / 老设备</td><td>1</td><td>开，mapSize 1024</td><td>只开描边</td><td>中模</td></tr>
        <tr><td>高端手机</td><td>min(dpr, 1.5)</td><td>关</td><td>关</td><td>中模</td></tr>
        <tr><td>低端手机 / 不支持 WebGL</td><td>1</td><td>关</td><td>关</td><td>低模 或 降级成 2D 图表</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ mobileFallback }}</pre>

    <!-- ===== 实战 ===== -->
    <h2 class="section-title">🏙️ 实战：智慧园区数字孪生</h2>
    <div class="section-content">
      <p>把本教程前四页的知识全串起来，写一个能直接改改就上项目的最小骨架：
      <strong>三件套 + 光照阴影 + 地面 + 200 栋楼（InstancedMesh）+ 自动巡航 +
      射线拾取高亮 + tooltip + 窗口自适应 + 性能面板 + dispose 清理</strong>。
      这就是「智慧园区大屏」的核心结构。</p>
    </div>

    <pre class="code-block">{{ digitalTwin }}</pre>

    <div class="highlight-box">
      <strong>💡 这份骨架里每一块都在前四页出现过：</strong>
      三件套（第②页）、光照与阴影四件套（第③页）、InstancedMesh 与材质复用（第③页）、
      纹理平铺与颜色空间（第④页）、帧率无关动画（第④页）、
      射线拾取与 NDC 公式、性能监控（第⑤页）。
      <strong>把这段代码吃透，你就已经能做真实的 3D 大屏项目了。</strong>
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰 sim：射线拾取与帧率统计</h2>
    <div class="section-content">
      <p>下面这段代码用纯数学实现两件事：
      <strong>① 射线与包围球（Bounding Sphere）、AABB 包围盒的相交检测</strong> ——
      这正是 Raycaster 内部做的粗筛（Three.js 会先测包围盒，命中才逐三角形精确检测，
      这就是「一次拾取不会卡」的原因）；
      <strong>② 一个帧率统计器</strong>，算平均 FPS、最慢帧和 P95 耗时，
      帮你判断到底是「偶发卡顿」还是「整体过载」。</p>
    </div>

    <CodeRunner :initial-code="pickingDemo" />

    <div class="highlight-box success">
      <strong>🎯 跑完请确认三件事：</strong>
      ① 同一个射线方向，<strong>命中距离最近的物体才是「点到」的那个</strong>
      —— 这就是为什么 <code>intersectObjects()</code> 返回的数组要取 <code>[0]</code>；
      ② 包围球 / 包围盒检测非常便宜（几次乘加），所以它适合做粗筛
      —— 先用它排除掉 99% 的物体，再做精确检测；
      ③ 平均 FPS 好看不代表流畅，<strong>P95 和「最慢帧」才能暴露卡顿</strong>
      —— 一个偶尔 100ms 的帧就会让用户明显感觉到「顿了一下」。
    </div>

    <div class="highlight-box warning">
      <strong>🫡 学习到这里，你已经掌握了 Three.js 的核心闭环。</strong>
      下一步建议：① 把官方 examples 里感兴趣的示例都跑一遍（每个都能在线改代码）；
      ② 自己动手把「数字孪生」那份骨架跑起来，把楼换成你自己的数据；
      ③ 想深入效果就学 GLSL 与 <code>ShaderMaterial</code>；
      ④ 想深入性能就啃「WebGL 渲染优化」与 Chrome DevTools 的 GPU 分析。
    </div>

    <div class="highlight-box success">
      <strong>🧠 全册记忆口诀：</strong><br/>
      ① <strong>WebGL 是能力，Three.js 是工具</strong>；3D 只做两件事 —— 顶点变换定形状、像素着色定颜色。<br/>
      ② <strong>场景是容器、相机是眼睛、渲染器是画布</strong>；子变换累乘父变换；改 aspect 必跟 updateProjectionMatrix。<br/>
      ③ <strong>几何体管形状、材质管皮肤、光照管明暗</strong>；阴影四件套缺一不可；性能三铁律：复用、复用、InstancedMesh。<br/>
      ④ <strong>UV 是展开图坐标</strong>；颜色贴图设 sRGB、数据贴图不设；<strong>位移 = 速度 × delta</strong>；泛光是大屏发光的灵魂。<br/>
      ⑤ <strong>射线拾取 = 屏幕坐标 → NDC → 反投影 → 相交检测取最近</strong>；
      优化先减 draw call，再谈其他；<strong>remove 之后记得 dispose</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 射线拾取流程：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '鼠标事件', desc: '拿到 clientX / clientY（相对整个视口）' },
  { num: '2', title: '减去画布偏移', desc: '用 getBoundingClientRect 换成画布内像素坐标' },
  { num: '3', title: '归一化到 NDC', desc: '映射到 -1 ~ 1，注意 y 轴要取反' },
  { num: '4', title: '相机反投影', desc: 'Raycaster.setFromCamera 由 NDC + 相机算出射线' },
  { num: '5', title: '相交检测', desc: '与场景物体求交，取距离最近的那个' },
]
const flowY = (i: number) => 55 + i * 72

const ndcFormula = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM） =====
// 把鼠标的屏幕坐标转成 Raycaster 需要的 NDC 坐标（-1 ~ 1）
function toNDC(event, domElement) {
  const rect = domElement.getBoundingClientRect()          // ① 画布的位置和尺寸
  const px = event.clientX - rect.left                     // ② 鼠标在画布内的像素位置
  const py = event.clientY - rect.top

  const x = (px / rect.width) * 2 - 1                      // ③ 归一化：左 -1 → 右 +1
  const y = -(py / rect.height) * 2 + 1                    //    ★ y 要取反：屏幕向下、NDC 向上

  return { x: x, y: y }
}

// 直观验证：
//   画布中心   → x = 0,  y = 0
//   画布左上角 → x = -1, y = 1
//   画布右下角 → x = 1,  y = -1

// 如果用了 EffectComposer 或对 canvas 做过 CSS 缩放，还要乘以缩放比例还原：
//   const scaleX = domElement.clientWidth / rect.width`

const raycasterUsage = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM） =====
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()

function onPointerDown(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  raycaster.setFromCamera(pointer, camera)      // ① NDC + 相机 → 一条射线
  raycaster.far = 500                           // ② 限制有效距离，超出的直接不测
  // 如果只关心某几类物体，用 layers 过滤比全场景检测快得多：
  // raycaster.layers.set(LAYER_BUILDING)

  // ③ 第二个参数 true = 递归检测子物体（物体在 Group 里时必须传）
  const hits = raycaster.intersectObjects(scene.children, true)
  if (hits.length === 0) return console.log('点空了')

  const hit = hits[0]                           // ④ 数组已按距离排序，[0] 就是最前面那个
  console.log('距离：', hit.distance.toFixed(2))
  console.log('交点世界坐标：', hit.point)
  console.log('击中的物体：', hit.object.name)

  const data = hit.object.userData              // ⑤ 读挂在物体上的业务数据
  if (data && data.type === 'building') showTooltip(event.clientX, event.clientY, data)

  if (hit.instanceId !== undefined) {           // ⑥ InstancedMesh：靠 instanceId 定位
    console.log('这是第 ' + hit.instanceId + ' 个实例，数据是：', buildingData[hit.instanceId])
  }
}`

const hoverHighlight = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM） =====
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const COLOR_NORMAL = new THREE.Color(0x3b82f6)   // 复用颜色对象，别每次 new
const COLOR_HOVER = new THREE.Color(0xfbbf24)

let hovered = null               // ★ 记住上一个高亮的物体
let lastCheck = 0                // 节流用的时间戳

function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
}

function onPointerMove(event) {
  const now = performance.now()
  if (now - lastCheck < 40) {    // ★ 节流：最多每 40ms 检测一次
    updatePointer(event)         //   不检测也要更新坐标，渲染循环里能用最新位置
    return
  }
  lastCheck = now

  updatePointer(event)
  raycaster.setFromCamera(pointer, camera)
  raycaster.far = 300
  const hits = raycaster.intersectObjects(buildings.children, true)
  const target = hits.length > 0 ? hits[0].object : null
  if (target === hovered) return                 // 没变化就什么都不做

  if (hovered) hovered.material.color.copy(COLOR_NORMAL)   // ① 先恢复上一个
  hovered = target                                           // ② 再高亮新的
  if (hovered) {
    hovered.material.color.copy(COLOR_HOVER)
    // 也可以用 emissive 做自发光高亮，配合泛光更好看：
    // hovered.material.emissive.setHex(0x333300)
    renderer.domElement.style.cursor = 'pointer'
  } else {
    renderer.domElement.style.cursor = 'default'
  }
}

// ===== 区分「拖拽」和「点击」 =====
let downX = 0, downY = 0
renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX
  downY = e.clientY
})

renderer.domElement.addEventListener('pointerup', (e) => {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY)
  if (moved > 5) return          // ★ 位移超过 5px，判定为拖拽旋转相机，不拾取
  pickAt(e.clientX, e.clientY)   // 真正的点击逻辑
})`

const performanceMonitor = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM） =====
import Stats from 'three/examples/jsm/libs/stats.module.js'

const stats = new Stats()
stats.showPanel(0)               // 0: FPS  1: MS（每帧毫秒）  2: MB（内存）
document.body.appendChild(stats.dom)

function animate() {
  stats.begin()                  // 开始计时
  requestAnimationFrame(animate)
  update(clock.getDelta())
  renderer.render(scene, camera)
  stats.end()                    // 结束计时，面板上显示这一帧耗时
}

// ===== renderer.info：排查性能与内存泄漏的利器 =====
setInterval(() => {
  const info = renderer.info
  console.log('draw call 数：', info.render.calls)        // ★ 最重要的指标
  console.log('本帧三角形数：', info.render.triangles)
  console.log('显存里的几何体数：', info.memory.geometries)
  console.log('显存里的纹理数：', info.memory.textures)
  // ★ 排查泄漏：反复切换功能，看 memory.geometries / textures 是不是只涨不跌
}, 2000)

// ===== 按需渲染：静态大屏省电的关键 =====
// 没有动画时不要跑常驻 rAF 循环，改成「有事才画」
let needsRender = true
function renderLoop() {
  requestAnimationFrame(renderLoop)
  if (needsRender) {
    renderer.render(scene, camera)
    needsRender = false
  }
}
// 触发重绘的时机：
//   controls.addEventListener('change', () => { needsRender = true })
//   数据更新时、悬停高亮变化时、窗口 resize 时`

const mobileFallback = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM） =====
// 1. 检测 WebGL 支持，不支持就给 2D 降级方案
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return !!(window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch (e) {
    return false
  }
}
if (!isWebGLAvailable()) showFallbackChart()   // ★ 别给用户留一块黑屏
else initThreeScene()

// 2. 按设备能力分档
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const isLowEnd = isMobile && (navigator.hardwareConcurrency || 4) <= 4

const config = {
  pixelRatio: isMobile ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2),
  shadows: !isMobile,             // ★ 移动端直接关阴影，收益最大
  antialias: !isMobile,           // ★ 移动端关抗锯齿
  postProcessing: !isMobile,      // ★ 移动端关后处理
  shadowMapSize: isLowEnd ? 512 : 1024,
  maxBuildings: isLowEnd ? 60 : 200
}

// 3. 上下文丢失（移动端切后台回来常见）
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  console.warn('WebGL 上下文丢失，等待恢复')
})
renderer.domElement.addEventListener('webglcontextrestored', () => {
  rebuildScene()                 // ★ 所有 GPU 资源都没了，必须重建
})

// 4. 页面隐藏时停掉渲染循环（省电、省流量）
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopRenderLoop()
  else startRenderLoop()
})`

const digitalTwin = `// ===== 以下为真实代码，浏览器里跑不了（需要 DOM 与网络） =====
// 智慧园区数字孪生 · 最小可用骨架（可直接改改上项目）
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import Stats from 'three/examples/jsm/libs/stats.module.js'

const container = document.getElementById('scene')   // 必须有确定高度
let width = container.clientWidth
let height = container.clientHeight

// ---------- 1. 三件套 ----------
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x0b1220)
scene.fog = new THREE.Fog(0x0b1220, 120, 400)         // 雾：让远处自然融进背景

const camera = new THREE.PerspectiveCamera(50, width / height, 1, 2000)
camera.position.set(80, 60, 90)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(width, height)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
container.appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.maxPolarAngle = Math.PI / 2 - 0.05

// ---------- 2. 光照：环境光打底 + 平行光当太阳（阴影四件套） ----------
scene.add(new THREE.AmbientLight(0xffffff, 0.6))
scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.8))

const sun = new THREE.DirectionalLight(0xffffff, 2.2)
sun.position.set(60, 100, 40)
sun.castShadow = true
sun.shadow.mapSize.set(1024, 1024)
sun.shadow.camera.left = -120
sun.shadow.camera.right = 120
sun.shadow.camera.top = 120
sun.shadow.camera.bottom = -120
sun.shadow.bias = -0.0005
scene.add(sun)

// ---------- 3. 地面：纹理平铺，别拉伸 ----------
const groundMap = new THREE.TextureLoader().load('/textures/grid.png')
groundMap.wrapS = groundMap.wrapT = THREE.RepeatWrapping
groundMap.repeat.set(30, 30)
groundMap.colorSpace = THREE.SRGBColorSpace            // ★ 颜色贴图必须设

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  new THREE.MeshStandardMaterial({ map: groundMap, roughness: 0.95 })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

// ---------- 4. 两百栋楼：InstancedMesh，1 次 draw call 画完 ----------
const COUNT = 200
const buildings = new THREE.InstancedMesh(
  new THREE.BoxGeometry(1, 1, 1),                      // ★ 几何体只造一份
  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.3 }),
  COUNT
)
buildings.castShadow = true
buildings.receiveShadow = true

const buildingData = []                                // 业务数据，下标 = 实例序号
const m4 = new THREE.Matrix4()
const pos = new THREE.Vector3()
const scale = new THREE.Vector3()
const color = new THREE.Color()
const NORMAL = new THREE.Color(0x3b82f6)

for (let i = 0; i < COUNT; i++) {
  const h = 6 + Math.random() * 32
  pos.set((Math.random() - 0.5) * 220, h / 2, (Math.random() - 0.5) * 220)
  scale.set(4 + Math.random() * 4, h, 4 + Math.random() * 4)
  m4.compose(pos, new THREE.Quaternion(), scale)       // 位置 + 旋转 + 缩放 → 一个矩阵
  buildings.setMatrixAt(i, m4)
  color.copy(NORMAL).offsetHSL(0, 0, (Math.random() - 0.5) * 0.2)
  buildings.setColorAt(i, color)
  buildingData.push({ id: 'B-' + i, name: (i + 1) + ' 号楼', energy: Math.round(Math.random() * 500) })
}
buildings.instanceMatrix.needsUpdate = true            // ★ 必须标记，否则 GPU 收不到
if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true
scene.add(buildings)

// ---------- 5. 拾取 + 悬停高亮（instanceId → 业务数据） ----------
const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
raycaster.far = 400
let hoveredId = -1

function setHover(id, event) {
  if (id === hoveredId) return
  if (hoveredId >= 0) buildings.setColorAt(hoveredId, color.copy(NORMAL))
  hoveredId = id
  if (hoveredId >= 0) {
    buildings.setColorAt(hoveredId, color.setHex(0xfbbf24))
    showTooltip(event.clientX, event.clientY, buildingData[hoveredId])   // 自研 tooltip
  } else {
    hideTooltip()
  }
  if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true
}

renderer.domElement.addEventListener('pointermove', (event) => {
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)

  // ★ 只测 buildings 这一个物体，比 intersectObjects(scene.children) 省得多
  const hits = raycaster.intersectObject(buildings)
  const id = hits.length > 0 && hits[0].instanceId !== undefined ? hits[0].instanceId : -1
  setHover(id, event)
})
renderer.domElement.addEventListener('pointerleave', () => setHover(-1, null))

// ---------- 6. 窗口自适应 + 渲染循环（自动巡航） ----------
window.addEventListener('resize', () => {
  width = container.clientWidth
  height = container.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()                      // ★ 必须有
  renderer.setSize(width, height)
})

const clock = new THREE.Clock()
const stats = new Stats()
container.appendChild(stats.dom)

function animate() {
  requestAnimationFrame(animate)
  stats.begin()

  const t = clock.getElapsedTime()
  camera.position.x = Math.cos(t * 0.08) * 120         // 绕园区慢慢巡航
  camera.position.z = Math.sin(t * 0.08) * 120
  camera.position.y = 60 + Math.sin(t * 0.3) * 8       // 轻微上下浮动
  camera.lookAt(0, 10, 0)

  controls.update()
  renderer.render(scene, camera)
  stats.end()
}
animate()

// ---------- 7. 清理：切换场景 / 离开页面时必须做，否则显存泄漏 ----------
function disposeScene() {
  scene.traverse((obj) => {
    if (obj.isMesh || obj.isInstancedMesh) {
      obj.geometry.dispose()
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose() })
    }
  })
  controls.dispose()
  renderer.dispose()
  renderer.domElement.remove()
}`

const pickingDemo = `// ============================================================
// 纯数学模拟射线拾取 + 帧率统计
// ============================================================
function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z } }
function dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z }
function normalize(v) {
  const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) || 1
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}
function fmt(v) { return '(' + v.x.toFixed(2) + ', ' + v.y.toFixed(2) + ', ' + v.z.toFixed(2) + ')' }

// ============================================================
// ① 射线 vs 包围球：设 P = O + tD，代入 |P - C|² = r²，得一元二次方程
//     oc = O - C;  b = dot(oc, D);  c = dot(oc, oc) - r*r
//     判别式 disc = b*b - c；disc < 0 → 不相交；否则 t = -b - sqrt(disc)
// ============================================================
function raySphere(origin, dir, center, radius) {
  const oc = sub(origin, center)
  const b = dot(oc, dir)
  const c = dot(oc, oc) - radius * radius
  const disc = b * b - c
  if (disc < 0) return null                    // 射线从球旁边擦过去了

  const sq = Math.sqrt(disc)
  let t = -b - sq                              // 先取近交点
  if (t < 0) t = -b + sq                       // 近交点在身后，试远交点
  if (t < 0) return null                       // 两个交点都在身后，球在背面
  return { t: t, point: { x: origin.x + dir.x * t, y: origin.y + dir.y * t, z: origin.z + dir.z * t } }
}

// ============================================================
// ② 射线 vs AABB 轴对齐包围盒（Slab 方法）
//     盒子 = 三对平行平面，算出射线穿过每一对的 t 区间，三者的交集就是命中区间
// ============================================================
function rayAABB(origin, dir, min, max) {
  let tMin = -Infinity
  let tMax = Infinity
  const axes = ['x', 'y', 'z']

  for (let i = 0; i < 3; i++) {
    const ax = axes[i]
    const o = origin[ax]
    const d = dir[ax]
    if (Math.abs(d) < 1e-8) {
      if (o < min[ax] || o > max[ax]) return null      // 射线与该轴平行且起点在板外
    } else {
      const inv = 1 / d
      let t1 = (min[ax] - o) * inv
      let t2 = (max[ax] - o) * inv
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp }
      if (t1 > tMin) tMin = t1
      if (t2 < tMax) tMax = t2
      if (tMin > tMax) return null                     // 区间没有交集，没命中
    }
  }
  if (tMax < 0) return null                            // 盒子整个在身后
  const t = tMin >= 0 ? tMin : tMax                    // 起点在盒内时用 tMax
  return { t: t, point: { x: origin.x + dir.x * t, y: origin.y + dir.y * t, z: origin.z + dir.z * t } }
}

// ============================================================
// ③ 模拟一次完整的鼠标拾取：AABB 粗筛 + 按距离排序
// ============================================================
// 场景里的「楼」用 AABB 表示（min / max 是盒子的两个对角）
const objects = [
  { id: 'B-0', name: '1 号楼', min: { x: -8,  y: 0, z: -35 }, max: { x: 8,   y: 20, z: -18 } },
  { id: 'B-1', name: '2 号楼', min: { x: 22,  y: 0, z: -45 }, max: { x: 38,  y: 18, z: -25 } },
  { id: 'B-2', name: '3 号楼', min: { x: -45, y: 0, z: -60 }, max: { x: -25, y: 30, z: -35 } },
  { id: 'B-3', name: '4 号楼', min: { x: -12, y: 0, z: -85 }, max: { x: 12,  y: 25, z: -65 } },
  { id: 'B-4', name: '5 号楼', min: { x: -18, y: 0, z: -18 }, max: { x: -6,  y: 12, z: -6 } }
]

const camPos = { x: 0, y: 20, z: 0 }        // 相机在 (0, 20, 0)，朝 -Z 看

// 三个不同的鼠标位置（已转成 NDC），看射线分别打中谁
const picks = [
  { label: '鼠标在画面中心', ndc: { x: 0, y: -0.1 } },
  { label: '鼠标偏右下',     ndc: { x: 0.75, y: -0.1 } },
  { label: '鼠标偏左上',     ndc: { x: -0.75, y: 0.05 } }
]

log('=== 模拟射线拾取：相机在 ' + fmt(camPos) + '，屏幕 800 x 600 ===')
log('')

for (let p = 0; p < picks.length; p++) {
  const pick = picks[p]
  const ndc = pick.ndc
  // 用 NDC 反推射线方向（简化版；真实情况要用相机的逆投影矩阵）
  const dir = normalize({ x: ndc.x, y: ndc.y * 0.75, z: -1 })
  log('--- ' + pick.label + '：NDC (' + ndc.x + ', ' + ndc.y + ')，射线方向 ' + fmt(dir) + ' ---')

  // 粗筛：先用 AABB 快速排除掉绝大部分物体
  const candidates = []
  for (let i = 0; i < objects.length; i++) {
    const hit = rayAABB(camPos, dir, objects[i].min, objects[i].max)
    if (hit) candidates.push({ obj: objects[i], t: hit.t, point: hit.point })
  }

  if (candidates.length === 0) {
    log('  没有命中任何物体（点空了）')
    log('')
    continue
  }

  // 按距离从近到远排序 —— 这就是 intersectObjects() 返回值的顺序
  candidates.sort(function (a, b) { return a.t - b.t })

  log('  命中 ' + candidates.length + ' 个物体，按距离排序后：')
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i]
    log('    ' + (i + 1) + '. ' + c.obj.name + '  距离 t = ' + c.t.toFixed(2) +
        '  交点 ' + fmt(c.point) +
        (i === 0 ? '  ★ 这就是「点到的那个」（取 [0]）' : '  （被前面的挡住了）'))
  }
  log('  → 最终选中：' + candidates[0].obj.id + ' / ' + candidates[0].obj.name)
  log('')
}

// ============================================================
// ④ 换包围球再筛一遍，对比两种粗筛
// ============================================================
log('=== 包围球检测（更便宜的粗筛，适合做第一轮剔除） ===')
log('')

const spheres = [
  { name: '1 号楼', center: { x: 0, y: 10, z: -26.5 }, radius: 15 },
  { name: '2 号楼', center: { x: 30, y: 9, z: -35 }, radius: 12 },
  { name: '3 号楼', center: { x: -35, y: 15, z: -47.5 }, radius: 15 },
  { name: '4 号楼', center: { x: 0, y: 12.5, z: -75 }, radius: 16 },
  { name: '5 号楼', center: { x: -12, y: 6, z: -12 }, radius: 9 }
]

const forward = { x: 0, y: 0, z: -1 }
for (let i = 0; i < spheres.length; i++) {
  const s = spheres[i]
  const hit = raySphere(camPos, forward, s.center, s.radius)
  if (hit) {
    log(s.name + '  ⭕ 命中，最近交点距离 = ' + hit.t.toFixed(2) + '  交点 ' + fmt(hit.point))
  } else {
    log(s.name + '  ❌ 未命中（射线从旁边过去了）')
  }
}

log('')
log('★ 同样打中 1 号楼，包围球报的距离是 15.32，AABB 报的是 18.05 ——')
log('  因为「球」比长方体的楼胖了一圈，射线还没碰到真正的墙面，就先进了包围球。')
log('  这就是「粗筛」的含义：它只负责排除「肯定没打中」的物体，')
log('  命中结果必须再走一步精确检测才作数。')
log('')
log('两种粗筛的取舍：')
log('  · 包围球：算得最快（几次乘加，连除法都少），但包得松，容易多留候选')
log('  · AABB  ：算得稍慢（要除以方向分量），但贴合度好很多')
log('  Three.js 内部两套都用：先测包围球（最便宜），过了再逐三角形精确检测。')
log('  这也解释了为什么一次鼠标拾取不会卡 —— 99% 的物体在第一轮就被排除了。')
log('')

// ============================================================
// ⑤ 帧率统计器：为什么不能只看平均 FPS
// ============================================================
class FrameStats {
  constructor() { this.frames = [] }

  push(deltaMs) {                                        // 记录一帧的耗时（毫秒）
    this.frames.push(deltaMs)
    if (this.frames.length > 300) this.frames.shift()    // 只保留最近 300 帧
  }

  get count() { return this.frames.length }

  get avgMs() {
    if (this.frames.length === 0) return 0
    let sum = 0
    for (let i = 0; i < this.frames.length; i++) sum += this.frames[i]
    return sum / this.frames.length
  }

  get maxMs() {
    let m = 0
    for (let i = 0; i < this.frames.length; i++) if (this.frames[i] > m) m = this.frames[i]
    return m
  }

  // P95：排序后取第 95% 位置的值，含义是「95% 的帧都比它快」
  get p95Ms() {
    if (this.frames.length === 0) return 0
    const sorted = this.frames.slice().sort(function (a, b) { return a - b })
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]
  }

  report(label) {
    const avgFps = this.avgMs > 0 ? 1000 / this.avgMs : 0
    log(label)
    log('  采样帧数 = ' + this.count)
    log('  平均耗时 = ' + this.avgMs.toFixed(2) + ' ms  →  平均 FPS = ' + avgFps.toFixed(1))
    log('  最慢一帧 = ' + this.maxMs.toFixed(2) + ' ms  →  最低瞬时 FPS = ' + (1000 / this.maxMs).toFixed(1))
    log('  P95 耗时 = ' + this.p95Ms.toFixed(2) + ' ms  →  P95 FPS = ' + (1000 / this.p95Ms).toFixed(1))
    if (this.avgMs <= 20 && this.p95Ms <= 20) {
      log('  ✅ 稳定流畅（60fps 的预算是 16.7ms，这里基本贴着满帧）')
    } else if (this.avgMs <= 20) {
      log('  ⚠️ 平均还行，但有偶发卡顿（P95 明显超标），用户会感觉「顿一下」')
    } else {
      log('  ❌ 整体过载，需要减少 draw call 或降低渲染分辨率')
    }
    log('')
  }
}

// 三种设备表现：稳定 60fps、稳定 30fps、平均还行但偶发卡顿
const scenarios = [
  { label: '设备 A：稳定的 60fps', base: 16.6, jitter: 0.5, spike: 0 },
  { label: '设备 B：稳定的 30fps', base: 33.3, jitter: 1.5, spike: 0 },
  { label: '设备 C：平均 60fps，但每 20 帧卡一次', base: 15.0, jitter: 1.0, spike: 60 }
]

log('=== ⑤ 帧率统计器：为什么不能只看平均 FPS ===')
log('')

for (let s = 0; s < scenarios.length; s++) {
  const sc = scenarios[s]
  const stats = new FrameStats()
  for (let f = 0; f < 120; f++) {
    let ms = sc.base + (Math.random() - 0.5) * sc.jitter
    if (sc.spike > 0 && f % 20 === 0) ms += sc.spike     // 每隔 20 帧来一次长卡顿
    stats.push(ms)
  }
  stats.report(sc.label)
}

log('看清楚设备 C：平均 FPS 看起来有 55 左右，很好对吧？')
log('但它的 P95 是 75ms 上下 —— 每 20 帧就卡一次，用户玩起来就是「一顿一顿的」。')
log('所以优化时不能只盯平均 FPS，要看最慢帧和 P95。')
log('')
log('再补一个 60fps 的预算概念：')
log('  每秒 60 帧 → 每一帧只有 16.7ms，要装下 JS 逻辑 + 矩阵计算 + draw call + GPU 渲染')
log('  CPU 部分超过 16.7ms 就掉帧，这时减 draw call 最有效；')
log('  如果 CPU 很闲但 GPU 忙（DevTools 里能看到），那就要降分辨率或关后处理。')
log('')
logSuccess('拾取的本质：屏幕坐标 → NDC → 射线 → 相交检测 → 取最近。')
logSuccess('优化的本质：先减 draw call，再问 CPU 还是 GPU 瓶颈，最后才抠细节。')`
</script>
