<template>
  <div>
    <h1 class="page-title">大屏实战</h1>
    <p class="page-subtitle">把前面四页拼成一块能上墙的屏 —— 适配、联动、刷新、踩坑全流程</p>

    <h2 class="section-title">📐 大屏适配：三种方案，先选一条路</h2>
    <div class="section-content">
      <p>大屏最大的特殊之处是<strong>分辨率不可控</strong>：设计师给你 1920×1080 的稿子，用户却可能在 2K、4K、
      21:9 超宽屏、甚至嵌入式窄屏上打开它。适配方案必须一开始就定，中途改等于重做。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>做法</th><th>优点</th><th>缺点</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>等比缩放</strong><br/><code>transform: scale</code></td>
          <td>写死设计稿尺寸，按比例整体缩放</td>
          <td>最简单；<strong>100% 还原设计稿</strong>，一像素不差</td>
          <td>非 16:9 有留白；字体缩放后可能发虚</td></tr>
        <tr><td><strong>rem / vw 弹性布局</strong></td>
          <td>按视口宽度动态设根字号，尺寸全用 rem / vw</td>
          <td>没有留白，任何比例都铺满</td>
          <td>极端比例下元素拉伸变形</td></tr>
        <tr><td><strong>响应式 grid</strong></td>
          <td>百分比 / flex 布局 + 尺寸变化时 <code>chart.resize()</code></td>
          <td>最灵活，真正的自适应</td>
          <td>工作量最大，视觉难完全一致</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 选型建议：</strong>工期紧、要求「和设计稿一模一样」——<strong>直接上等比缩放</strong>，
      90% 的交付型大屏都用它。要求「任何屏幕都铺满、不留黑边」——rem / vw 混合。
      只有做成产品化、长期维护的大屏平台，才值得投入响应式 grid。
    </div>

    <h2 class="section-title">🔧 等比缩放的完整实现</h2>
    <div class="section-content">
      <p>核心三步：<strong>算 scale、应用 transform、把留白平分成居中偏移</strong>。别忘 <code>transform-origin</code>
      和防抖——resize 一秒能触发几十次，每次都写 style 会明显卡。</p>
    </div>

    <pre class="code-block">{{ scaleScreen }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 三个容易翻车的细节：</strong>① <strong>必须用 <code>Math.min</code> 取小值</strong>——只按宽度算，
      1366×768 这类矮屏上内容会高出视口被裁；② <code>transform-origin</code> 设 <code>left top</code>，
      再用 JS 算偏移居中，比设 <code>center</code> 好控制；③ 缩放容器<strong>尺寸写死 1920×1080</strong>，
      里面元素全用 px，千万别混百分比——否则二次变形。
    </div>

    <h2 class="section-title">🔁 自适应封装：ResizeObserver + 防抖 + 批量 resize</h2>
    <div class="section-content">
      <p>大屏上通常有十几个图表。每个都各自监听窗口 resize，一次拖拽就是几十次 × 十几个图表的计算，卡到没朋友。
      正确做法是<strong>建一个图表管理器</strong>：统一监听、统一防抖、统一批量 resize，卸载时统一 dispose——
      顺带把「忘记清理」这个坑也堵上。</p>
    </div>

    <pre class="code-block">{{ chartManager }}</pre>

    <h2 class="section-title">🎨 大屏视觉规范（不用设计师也能看）</h2>
    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>规范</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>底色</strong></td>
          <td>深色 <code>#0a1a2f</code> / <code>#0f172a</code>，不要纯黑</td>
          <td>纯黑上亮色会「发光溢出」显脏；带蓝调的深色更有科技感</td></tr>
        <tr><td><strong>主色数量</strong></td>
          <td>不超过 5 个；大面积低饱和，小面积高饱和点缀</td>
          <td>颜色一多就变成 Excel 图表，重点全没了</td></tr>
        <tr><td><strong>发光与渐变</strong></td>
          <td>柱/线用 <code>LinearGradient</code>，关键数字加 <code>textShadow</code></td>
          <td>深色底上渐变比纯色更有层次，是大屏质感的关键</td></tr>
        <tr><td><strong>字体层级</strong></td>
          <td>标题 24~32px／指标 32~48px／轴标签 12~14px</td>
          <td>大屏是「三米外看」的，字号比网页大一圈才读得清</td></tr>
        <tr><td><strong>留白节奏</strong></td>
          <td>卡片间距统一（如 16px）</td>
          <td>大屏最忌「塞满」，留白是高级感的来源</td></tr>
        <tr><td><strong>网格线</strong></td>
          <td><code>splitLine</code> 用 <code>rgba(148,163,184,0.15)</code></td>
          <td>深色底上的实线网格会喧宾夺主</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ darkThemeOption }}</pre>

    <h2 class="section-title">🚀 实战 1：实时监控大屏</h2>
    <div class="section-content">
      <p>典型布局：顶部标题栏 + 中间地图 + 左右两侧指标卡与趋势图，数据靠 WebSocket 或轮询推过来，每 5 秒刷新一次。
      关键是<strong>「定时刷新 + 增量更新 + 卸载清理」</strong>三件套。注意刷新时<strong>不能全量 setOption</strong>——
      那会把用户拖过的 dataZoom 位置、点掉的图例全部重置，tooltip 还会闪一下。</p>
    </div>

    <pre class="code-block">{{ realtimeDashboard }}</pre>

    <h2 class="section-title">🚀 实战 2：销售数据看板</h2>
    <div class="section-content">
      <p>比监控大屏多一层复杂度：<strong>图表之间要联动</strong>。点地图上的「广东」，右边的趋势、排行、漏斗全部跟着过滤。
      实现要点：<strong>业务代码只广播一个「筛选条件」，每个图表各自决定怎么响应</strong>。不要把
      「点地图 → 改趋势 → 改排行 → 改漏斗」写成一条长长的函数——那样每加一个图表就要改一次业务逻辑，很快就失控。</p>
    </div>

    <pre class="code-block">{{ salesDashboard }}</pre>

    <h2 class="section-title">🧪 旗舰模拟 ①：大屏等比缩放计算</h2>
    <div class="section-content">
      <p>把上面那段适配代码的<strong>数学部分</strong>单独拎出来跑一遍：输入设计稿和真实窗口尺寸，输出 scale、
      居中偏移、留白占比，覆盖 4K、超宽屏、嵌入式窄屏这些边界情况。</p>
    </div>

    <CodeRunner :initial-code="scaleDemo" />

    <h2 class="section-title">🧪 旗舰模拟 ②：图表联动总线</h2>
    <div class="section-content">
      <p>大屏联动的标准架构：<strong>一个事件中心 + 一张图表注册表</strong>。每个图表注册时交出
      「收到筛选条件后怎么更新」的函数，业务代码只负责广播——加图表不用改任何已有逻辑。</p>
    </div>

    <CodeRunner :initial-code="linkageDemo" />

    <h2 class="section-title">💀 大屏常见坑清单（照着排一遍）</h2>
    <table class="data-table">
      <thead>
        <tr><th>#</th><th>坑</th><th>症状</th><th>解法</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>DOM 没挂载就 <code>init</code></td>
          <td>报 <code>Initialize failed: invalid dom</code></td>
          <td>放在 <code>onMounted</code> / <code>nextTick</code> 后；Vue 里用模板 ref 而非 <code>querySelector</code></td></tr>
        <tr><td>2</td><td>容器隐藏时 <code>init</code></td>
          <td>不报错，但图空白或挤成一条线</td>
          <td><code>display:none</code> 时量到 0×0；先展示再 init，或展示后补一次 <code>resize()</code></td></tr>
        <tr><td>3</td><td><code>resize</code> 没防抖</td>
          <td>拖窗口时明显卡顿</td>
          <td>防抖 100~200ms；多图表用统一管理器批量 resize</td></tr>
        <tr><td>4</td><td>卸载没清理</td>
          <td>切路由几十次后越来越卡，内存阶梯式上涨</td>
          <td><code>dispose</code> + 断 <code>ResizeObserver</code> + 清定时器 + <code>off</code>，顺序别反</td></tr>
        <tr><td>5</td><td>地图 JSON 没注册</td>
          <td>地图空白，报 <code>Map china not exists</code></td>
          <td>先 <code>registerMap('china', geoJson)</code>，注册名与 <code>series.map</code> 必须一致</td></tr>
        <tr><td>6</td><td><code>series.name</code> 与 <code>legend.data</code> 不匹配</td>
          <td>图例是灰的、点不动，或点一个消失两个</td>
          <td>名字一字不差且唯一；不想手写就用 <code>legend: &#123;&#125;</code> 自动收集</td></tr>
        <tr><td>7</td><td>刷新时全量 <code>setOption</code></td>
          <td>tooltip 闪、dataZoom 被重置、图例选中态丢失</td>
          <td>只传变化部分（<code>&#123; series: [&#123; data &#125;] &#125;</code>），靠默认合并保留其它配置</td></tr>
      </tbody>
    </table>

    <h2 class="section-title">📤 图表导出与打印</h2>
    <div class="section-content">
      <p>大屏交付后，「把这块屏导成一张图发群里」是必然需求。几个 API 覆盖全部场景：</p>
    </div>

    <pre class="code-block">{{ exportApi }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 导出图片的两个坑：</strong>① <strong>背景透明</strong>——深色大屏导出的 PNG 若没有背景色，
      贴到白色文档里什么都看不见，记得配 <code>backgroundColor</code>；② <strong>跨域资源</strong>——canvas 里
      有跨域图片会污染画布，<code>getDataURL</code> 直接报错。地图 GeoJSON 从同源接口拿，或让后端配好 CORS。
    </div>

    <h2 class="section-title">🎓 全册回顾：五页串成一条线</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="全册回顾五步：会写 option、选对图、能交互、扛住量、上大屏"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="recapY(0)"
          x2="52"
          :y2="recapY(recapSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in recapSteps" :key="step.num">
          <rect
            x="88"
            :y="recapY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="recapY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="recapY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="recapY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="recapY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="recapY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🧠 全册记忆口诀：</strong><br/>
      <strong>① 配置</strong>：<code>init</code> 建实例、<code>setOption</code> 配图、<code>resize</code> 应变、
      <code>dispose</code> 收尾；默认合并、series 变少要 <code>replaceMerge</code>；数据放 <code>dataset</code>。<br/>
      <strong>② 选图</strong>：趋势折线、比较柱、占比饼、相关散点、多维雷达、达成仪表、转化漏斗、地理地图、
      关系 graph、流向桑基。<br/>
      <strong>③ 交互</strong>：tooltip 看细节、legend 靠 name、dataZoom 管窗口、<code>on</code> 接事件、
      <code>dispatchAction</code> 主动发起。<br/>
      <strong>④ 性能</strong>：关动画、降采样、走 large、分帧画、拖窗口、追增量、限频率——但最好的优化永远是
      「后端先聚合」。<br/>
      <strong>⑤ 大屏</strong>：等比缩放 <code>Math.min</code> 取小值、ResizeObserver 统一防抖、业务广播 +
      图表各自响应、卸载必清理。<br/><br/>
      最后一句话：<strong>ECharts 不难在写，难在「选」和「调」</strong>——选对图、调对参数、想清楚性能上限。
      剩下的，查文档就够了。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 全册回顾：纵向步骤轨道
const recapSteps = [
  { num: '1', title: '会写 option', desc: '① 配置体系', color: '#c026d3', text: '#86198f' },
  { num: '2', title: '选对图', desc: '② 类型决策', color: '#c026d3', text: '#86198f' },
  { num: '3', title: '能交互', desc: '③ 事件与筛选', color: '#c026d3', text: '#86198f' },
  { num: '4', title: '扛住量', desc: '④ 性能优化', color: '#c026d3', text: '#86198f' },
  { num: '5', title: '上大屏', desc: '⑤ 适配与联动', color: '#c026d3', text: '#86198f' },
]

const recapY = (i: number) => 60 + i * 76

const scaleScreen = `<!-- ---------- 以下为真实代码 ---------- -->
<!-- 外层铺满视口，内层写死设计稿尺寸 -->
<div id="screen" class="screen">
  <div id="screen-inner" class="screen-inner"><!-- 所有图表在这里，全部 px 写死 --></div>
</div>

<style>
.screen { width: 100vw; height: 100vh; overflow: hidden; background: #0a1a2f; position: relative; }
.screen-inner {
  width: 1920px; height: 1080px;      /* 设计稿尺寸，写死 */
  position: absolute; left: 0; top: 0;
  transform-origin: left top;         /* 配合 JS 算的偏移量做居中 */
}
</style>

<script>
const DESIGN_W = 1920
const DESIGN_H = 1080

function resizeScreen() {
  // 关键：Math.min 取小值，保证内容完整落在视口内（防溢出）
  const scale = Math.min(window.innerWidth / DESIGN_W, window.innerHeight / DESIGN_H)
  const el = document.getElementById('screen-inner')
  el.style.transform = 'scale(' + scale + ')'
  // 把缩放后多出来的空间平分成两半，内容就居中了
  el.style.left = (window.innerWidth  - DESIGN_W * scale) / 2 + 'px'
  el.style.top  = (window.innerHeight - DESIGN_H * scale) / 2 + 'px'
}

let resizeTimer = null
window.addEventListener('resize', function () {
  if (resizeTimer) clearTimeout(resizeTimer)        // 防抖：一秒触发几十次，不防抖会卡
  resizeTimer = setTimeout(resizeScreen, 150)
})
resizeScreen()                                       // 首次执行
// 卸载时记得 window.removeEventListener('resize', onResize)
<\/script>`

const chartManager = `// ---------- 以下为真实代码：大屏图表统一管理器 ----------
const registry = new Map()      // key -> chart 实例
let ro = null, resizeTimer = null

export function registerChart(key, dom, option) {
  const chart = echarts.init(dom)
  chart.setOption(option)
  registry.set(key, chart)
  return chart
}
export function getChart(key) { return registry.get(key) }

// 尺寸变化 → 统一防抖 → 批量 resize
function resizeAll() {
  if (resizeTimer) clearTimeout(resizeTimer)
  resizeTimer = setTimeout(function () {
    // requestAnimationFrame 包一层：等浏览器算完布局再 resize，避免读到中间态尺寸
    requestAnimationFrame(function () {
      registry.forEach(function (chart) { if (!chart.isDisposed()) chart.resize() })
    })
  }, 150)
}

export function startAutoResize() {
  // ResizeObserver 比 window.resize 准：侧边栏折叠、Tab 切换导致容器变窄也能感知
  ro = new ResizeObserver(resizeAll)
  ro.observe(document.getElementById('screen-inner'))
}

// 卸载时一次性清空 —— 再也不会"漏掉某个图表"
export function disposeAll() {
  ro?.disconnect(); ro = null
  if (resizeTimer) { clearTimeout(resizeTimer); resizeTimer = null }
  registry.forEach(function (chart) {
    chart.off()        // 解绑实例上的事件
    chart.dispose()    // 释放 canvas / 内存
  })
  registry.clear()
}`

const darkThemeOption = `// ---------- 以下为真实代码：大屏深色主题 option 片段 ----------
option = {
  backgroundColor: '#0a1a2f',           // 深色底（带蓝调，别用纯黑）
  color: ['#c026d3', '#22d3ee', '#34d399', '#facc15', '#fb7185'],   // 主色 ≤ 5
  textStyle: { fontFamily: 'PingFang SC, Microsoft YaHei, sans-serif' },

  title: {
    text: '全国订单实时看板', left: 'center', top: 16,
    textStyle: { color: '#e2e8f0', fontSize: 28, fontWeight: 600,
      textShadowColor: 'rgba(34,211,238,0.8)', textShadowBlur: 12 },
  },
  legend: { textStyle: { color: '#94a3b8', fontSize: 13 }, top: 60 },
  grid: { left: 40, right: 30, top: 100, bottom: 40, containLabel: true },

  xAxis: {
    axisLine: { lineStyle: { color: 'rgba(148,163,184,0.3)' } },
    axisLabel: { color: '#94a3b8', fontSize: 12 },
    splitLine: { show: false },
  },
  yAxis: {
    axisLine: { show: false },
    axisLabel: { color: '#94a3b8', fontSize: 12 },
    // 几乎看不见但存在的网格线
    splitLine: { lineStyle: { color: 'rgba(148,163,184,0.12)', type: 'dashed' } },
  },

  series: [{
    type: 'bar', data: [320, 400, 380, 520, 610], barWidth: 16,
    itemStyle: {
      borderRadius: [8, 8, 0, 0],
      // 渐变柱：大屏质感的来源
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: '#e879f9' },
        { offset: 1, color: 'rgba(192,38,211,0.15)' },
      ]),
    },
  }],
}`

const realtimeDashboard = `// ---------- 以下为真实代码：实时监控大屏骨架 ----------
import { onMounted, onBeforeUnmount, ref } from 'vue'
import * as echarts from 'echarts/core'

const mapEl = ref<HTMLDivElement>()
const trendEl = ref<HTMLDivElement>()
let mapChart = null, trendChart = null, timer = null, disposed = false

onMounted(async () => {
  // ① 先拿静态底图数据把"壳"画出来（用户立刻看到东西，而不是空白）
  const geoJson = await fetch('/geo/china.json').then(r => r.json())
  echarts.registerMap('china', geoJson)

  mapChart = echarts.init(mapEl.value)
  mapChart.setOption({
    backgroundColor: 'transparent',
    visualMap: { min: 0, max: 1000, inRange: { color: ['#1e3a8a', '#ef4444'] },
                 left: 20, bottom: 20, text: ['高', '低'], calculable: true },
    series: [{ type: 'map', map: 'china', roam: true, data: [] }],   // 先给空数据
  })

  trendChart = echarts.init(trendEl.value)
  trendChart.setOption({
    animation: false,                    // 大屏常年开着，别把性能浪费在动画上
    backgroundColor: 'transparent',
    grid: { left: 40, right: 20, top: 30, bottom: 30, containLabel: true },
    xAxis: { type: 'category', data: [] },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(148,163,184,0.12)' } } },
    series: [{ type: 'line', data: [], smooth: true, symbol: 'none',
               areaStyle: { opacity: 0.2 }, lineStyle: { width: 2, color: '#22d3ee' } }],
  })

  await refresh()                        // ② 首次拉数
  timer = setInterval(refresh, 5000)     // ③ 定时刷新
})

async function refresh() {
  if (disposed) return                   // ← 双保险：卸载后不再触发
  try {
    const data = await fetch('/api/dashboard/realtime').then(r => r.json())
    // 关键：增量更新！只传变化的部分，其它配置靠"合并"保留
    mapChart.setOption({ series: [{ data: data.provinces }] })
    // 不传 type / lineStyle，它们还在
    trendChart.setOption({ xAxis: { data: data.hours }, series: [{ data: data.values }] })
    animateNumber(gmvEl, Number(gmvEl.dataset.value || 0), data.gmv)
    gmvEl.dataset.value = String(data.gmv)
  } catch (e) {
    console.error('刷新失败，保留上一次的数据', e)   // 失败时别清空，上一次的数据还在图上
  }
}

// 数字滚动动画：自己写个 requestAnimationFrame 补间
function animateNumber(el, from, to) {
  const start = performance.now(), dur = 800
  function step(now) {
    const t = Math.min((now - start) / dur, 1)
    const eased = 1 - Math.pow(1 - t, 3)            // easeOutCubic
    el.textContent = Math.round(from + (to - from) * eased).toLocaleString('zh-CN')
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

// ④ 卸载清理：顺序 = 先停输入，再销毁
onBeforeUnmount(() => {
  disposed = true
  if (timer) { clearInterval(timer); timer = null }
  mapChart?.dispose(); mapChart = null
  trendChart?.dispose(); trendChart = null
})`

const salesDashboard = `// ---------- 以下为真实代码：销售看板的联动下钻 ----------

// ===== 定义"全局筛选状态"和一张"图表响应表" =====
const filters = { province: null, range: '30d' }
const responders = []                  // 每项是一个"收到筛选后怎么更新"的函数
function registerResponder(fn) { responders.push(fn); return fn }
function broadcast() { responders.forEach(function (fn) { fn(filters) }) }

// ===== 各图表分别注册自己的响应逻辑 =====

// 地图：高亮选中省份，其它省份降透明度
registerResponder(function (f) {
  mapChart.setOption({
    series: [{
      label: { show: false },
      emphasis: { label: { show: true } },
      data: provinceData.map(function (d) {
        return {
          name: d.name, value: d.value,
          itemStyle: f.province && d.name !== f.province ? { opacity: 0.25 } : undefined,
        }
      }),
    }],
  })
})

// 趋势图：重新拉该省份的数据（增量替换）
registerResponder(async function (f) {
  const res = await fetch('/api/sales/trend?province=' + (f.province || 'all') + '&range=' + f.range)
  const data = await res.json()
  trendChart.setOption({ xAxis: { data: data.days }, series: [{ data: data.values }] })
})

// 排行榜：过滤出该省份的城市 TOP10
registerResponder(function (f) {
  const rows = allCities
    .filter(function (c) { return !f.province || c.province === f.province })
    .sort(function (a, b) { return b.gmv - a.gmv })
    .slice(0, 10)
  rankChart.setOption({
    yAxis: { data: rows.map(c => c.name).reverse() },
    series: [{ data: rows.map(c => c.gmv).reverse() }],
  })
})

// 漏斗：按省份重算转化率
registerResponder(function (f) {
  funnelChart.setOption({ series: [{ data: f.province ? funnelByProvince[f.province] : funnelAll }] })
})

// 指标卡：更新数字
registerResponder(function (f) {
  gmvCard.textContent = (f.province ? gmvByProvince[f.province] : gmvTotal) + ' 万'
})

// ===== 业务代码只负责"广播一个事件" =====
mapChart.on('click', function (params) {
  // 再点一次同一个省份 = 取消选中（回到全国）
  filters.province = filters.province === params.name ? null : params.name
  broadcast()
  mapChart.dispatchAction({ type: 'highlight', name: params.name })   // 同步高亮态
})

// 时间范围选择器（外部的原生 select）
rangeSelect.addEventListener('change', function (e) { filters.range = e.target.value; broadcast() })`

const exportApi = `// ---------- 以下为真实代码 ----------

// ① 导出单个图表
const url = chart.getDataURL({
  type: 'png',                    // 'png' | 'jpeg'
  pixelRatio: 2,                  // 2 倍图，贴到文档里不糊
  backgroundColor: '#0a1a2f',     // ⚠️ 一定要给！否则深色大屏导出是透明的
})
const a = document.createElement('a')
a.href = url; a.download = '销售看板.png'; a.click()

// ② 多个图表拼成一张图（大屏截图最实用）
const merged = echarts.getConnectedDataURL({
  type: 'png', pixelRatio: 2, backgroundColor: '#0a1a2f',
  excludeComponents: ['toolbox'],   // 别把右上角工具条也导进去
})
// 前置条件：这些图表必须在同一个 group 里
// echarts.init(dom1, null, { group: 'screen' })
// echarts.init(dom2, null, { group: 'screen' })

// ③ 直接调起浏览器打印（大屏周报场景）
window.print()

// ④ 导出数据而不是图片：配合 toolbox 的 dataView，用户点开就能看表格并复制`

const scaleDemo = `// 大屏等比缩放的数学部分：给定设计稿和真实窗口，算出实际参数
const DESIGN = { w: 1920, h: 1080 }

function calcScale(winW, winH) {
  // 关键：取小值，保证内容完整落在视口内（防止溢出被裁）
  const scaleW = winW / DESIGN.w
  const scaleH = winH / DESIGN.h
  const scale = Math.min(scaleW, scaleH)

  const contentW = DESIGN.w * scale
  const contentH = DESIGN.h * scale
  // 缩放后多出来的空间平分成两半 → 内容居中
  const offsetX = (winW - contentW) / 2
  const offsetY = (winH - contentH) / 2

  return {
    scale: scale, scaleW: scaleW, scaleH: scaleH,
    contentW: contentW, contentH: contentH,
    offsetX: offsetX, offsetY: offsetY,
    waste: 1 - (contentW * contentH) / (winW * winH),   // 留白占比
  }
}

const screens = [
  { name: '设计稿本身（基准）',   w: 1920, h: 1080 },
  { name: '1080P 笔记本（全屏）', w: 1920, h: 937  },
  { name: '2K 显示器',           w: 2560, h: 1440 },
  { name: '4K 显示器',           w: 3840, h: 2160 },
  { name: '超宽屏 21:9',         w: 3440, h: 1440 },
  { name: 'iPad 横屏',           w: 1180, h: 820  },
  { name: '嵌入式窄屏（很方）',   w: 1024, h: 1000 },
]

log('设计稿：' + DESIGN.w + ' × ' + DESIGN.h)
log('')

for (const s of screens) {
  const r = calcScale(s.w, s.h)
  log(s.name + '  （' + s.w + ' × ' + s.h + '）')
  log('  scale = Math.min(' + r.scaleW.toFixed(3) + ', ' + r.scaleH.toFixed(3) + ') = ' + r.scale.toFixed(3))
  log('  缩放后内容 = ' + Math.round(r.contentW) + ' × ' + Math.round(r.contentH))
  log('  居中偏移 left = ' + Math.round(r.offsetX) + 'px，top = ' + Math.round(r.offsetY) + 'px')
  const wastePct = (r.waste * 100).toFixed(1)
  if (r.waste > 0.15) {
    log('  ⚠️ 留白占 ' + wastePct + '% —— 黑白边很明显，要么加装饰背景铺满，要么改用 rem/vw 方案')
  } else if (r.waste > 0.001) {
    log('  留白占 ' + wastePct + '%（可接受，用背景图/光效补一下）')
  } else {
    log('  ✅ 留白 0% —— 完美铺满')
  }
  log('')
}

log('几个结论：')
log('  · 4K 正好是 1080P 的 2 倍 → scale = 2，留白 0%，是最理想的适配场景')
log('  · 只要宽高比和 16:9 不一致，就一定有留白；差别越大留白越多')
log('  · 最"方"的屏留白最严重（1024×1000 那种），这种必须用背景铺满')
log('  · 所以 scale 必须用 Math.min —— 只按宽度算的话，矮屏上内容会超出视口被裁掉')
log('')
logSuccess('一行 Math.min + 两个偏移量，就是等比缩放的全部数学')`

const linkageDemo = `// 大屏联动的架构：事件中心 + 图表注册表
// 业务代码只广播"筛选条件变了"，每个图表自己决定怎么响应

function createDashboard() {
  const charts = []          // 图表注册表
  const handlers = {}        // 事件中心

  const bus = {
    // ① 注册图表：交出"收到筛选条件后怎么更新"的函数
    register: function (name, onFilter) {
      charts.push({ name: name, onFilter: onFilter })
      log('  📌 注册图表：' + name)
      return bus
    },
    // ② 标准的 on / emit
    on: function (type, fn) {
      if (!handlers[type]) handlers[type] = []
      handlers[type].push(fn)
      return bus
    },
    emit: function (type, payload) {
      const list = handlers[type] || []
      log('  📣 广播 "' + type + '" → ' + list.length + ' 个响应者')
      list.forEach(function (fn) { fn(payload) })
      return bus
    },
    // ③ 把筛选条件推给所有图表，返回被更新的图表名单
    updateAll: function (filters) {
      const touched = []
      charts.forEach(function (c) { c.onFilter(filters); touched.push(c.name) })
      return touched
    },
  }
  return bus
}

const bus = createDashboard()

// ===== 各图表注册自己的响应逻辑，互不耦合 =====
bus.register('地图-省份色阶', function (f) {
  if (f.province === '全国') {
    log('    🗺️  清除高亮，所有省份恢复正常色阶')
  } else {
    log('    🗺️  高亮 ' + f.province + '，其它省份 itemStyle.opacity = 0.25')
  }
})
bus.register('折线-近 30 天趋势', function (f) {
  const q = f.province === '全国' ? 'all' : f.province
  log('    📈 拉取 province=' + q + ' 的数据，增量 setOption({ series:[{ data }] })')
})
bus.register('柱状-城市 TOP10', function (f) {
  if (f.province === '全国') {
    log('    📊 不加过滤，取全国城市 TOP10')
  } else {
    log('    📊 过滤 condition: c.province === "' + f.province + '"，取前 10 名')
  }
})
bus.register('漏斗-转化', function (f) {
  log('    🔻 按 ' + f.province + ' 重算 曝光→点击→下单→支付 的转化率')
})
bus.register('指标卡-总 GMV', function (f) {
  log('    💰 数字滚动到 ' + f.gmv + ' 万')
})

// ===== 业务代码只负责广播 =====
bus.on('provinceChange', function (f) {
  const touched = bus.updateAll(f)
  log('  ✅ 本次联动更新了 ' + touched.length + ' 个图表：' + touched.join('、'))
})

log('用户点击地图上的「广东」：')
bus.emit('provinceChange', { province: '广东', gmv: 8620 })
log('')
log('用户又点了「浙江」：')
bus.emit('provinceChange', { province: '浙江', gmv: 5140 })
log('')
log('用户点「重置」回到全国视角：')
bus.emit('provinceChange', { province: '全国', gmv: 38600 })
log('')
log('这个架构的好处：')
log('  · 加一个新图表 = register 一次，不用改任何已有代码')
log('  · 图表之间零耦合，谁都看不见谁')
log('  · 每个图表只管"我怎么响应筛选"，职责单一好维护')
log('')
logSuccess('大屏联动的本质：状态集中管理 + 图表各自响应，而不是一条长长的函数链条')`
</script>
