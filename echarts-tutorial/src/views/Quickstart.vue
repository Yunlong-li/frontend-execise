<template>
  <div>
    <h1 class="page-title">快速上手与 option 体系</h1>
    <p class="page-subtitle">三步走 API + 一棵配置树 + 一条合并规则 —— 这三件事撑起 ECharts 的全部用法</p>

    <!-- ===== 引入方式 ===== -->
    <h2 class="section-title">📦 先解决「怎么把 ECharts 装进来」</h2>
    <div class="section-content">
      <p>早期（ECharts 4 时代）只有全量引入：一个 <code>import * as echarts from 'echarts'</code>
      把几十种图表、所有组件、两个渲染器全打进包里，未压缩 1MB+，gzip 后约 300KB。
      从 <strong>ECharts 5 开始官方推荐按需引入</strong>：入口换成 <code>echarts/core</code>，
      再用 <code>use([...])</code> 注册真正用到的那几个，体积能压到 <strong>100KB 级</strong>。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">❌ 全量引入（不推荐）</div>
        <pre class="code-block">{{ fullImport }}</pre>
      </div>
      <div class="card">
        <div class="card-title">✅ 按需引入（推荐）</div>
        <pre class="code-block">{{ treeShakingImport }}</pre>
      </div>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 按需引入最常见的两个坑：</strong><br/>
      ① <strong>忘了注册组件</strong>——图能出来但没有标题、没有 tooltip，控制台还会报
      <code>Component series.bar not exists</code>。记住<strong>用啥注册啥</strong>：
      <code>title</code>/<code>tooltip</code>/<code>legend</code>/<code>grid</code>/<code>dataset</code>
      都是「组件」，都要 <code>use</code>。<br/>
      ② <strong>忘了注册渲染器</strong>——一个 <code>CanvasRenderer</code> 都没 <code>use</code>，页面直接白屏。
    </div>

    <!-- ===== 三步走 ===== -->
    <h2 class="section-title">🚶 三步走：核心 API 只有三个</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="三步走：init 拿容器建实例、setOption 把配置塞进去、resize 容器变了就调"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="stepY(0)"
          x2="52"
          :y2="stepY(apiSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in apiSteps" :key="step.num">
          <rect
            x="88"
            :y="stepY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="stepY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="stepY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="stepY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="stepY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="stepY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>API</th><th>干什么</th><th>关键点</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>echarts.init(dom, theme?, opts?)</code></td>
          <td>在 DOM 容器上创建图表实例</td>
          <td><code>opts.renderer</code> 选 <code>'canvas'</code>（默认）或 <code>'svg'</code>；
              <code>theme</code> 传主题名（如 <code>'dark'</code>）</td>
        </tr>
        <tr>
          <td><code>chart.setOption(option, opts?)</code></td>
          <td>设置 / 更新配置</td>
          <td>默认<strong>合并</strong>；第二参数控制 <code>notMerge</code> / <code>replaceMerge</code> / <code>lazyUpdate</code></td>
        </tr>
        <tr>
          <td><code>chart.resize()</code></td>
          <td>重新测量容器、重算布局</td>
          <td><strong>不调就会拉伸变形</strong>。容器尺寸变了必须调</td>
        </tr>
        <tr>
          <td><code>chart.dispose()</code></td>
          <td>销毁实例、释放 canvas 与事件</td>
          <td>组件卸载时<strong>必须</strong>调，否则内存泄漏</td>
        </tr>
        <tr>
          <td><code>chart.getOption()</code></td>
          <td>取出当前完整配置</td>
          <td>调试神器：想知道「合并之后到底长啥样」就打印它</td>
        </tr>
        <tr>
          <td><code>chart.clear()</code></td>
          <td>清空图表内容（实例还在）</td>
          <td>和 <code>dispose</code> 不同，clear 之后还能继续 setOption</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ threeSteps }}</pre>

    <!-- ===== 容器宽高 ===== -->
    <h2 class="section-title">📐 经典第一坑：容器必须有宽高</h2>
    <div class="section-content">
      <p>ECharts 是<strong>量着容器尺寸来画图</strong>的。容器高度为 <code>0</code>（没设 <code>height</code>、
      或父元素是 <code>display:none</code>）时，它会算出 0×0 的画布——
      <strong>不报错、不警告，就是什么都不显示</strong>。新手 90% 的「ECharts 不显示」都是这个原因。</p>
    </div>

    <pre class="code-block">{{ containerSize }}</pre>

    <div class="highlight-box error">
      <strong>🚑 已经踩坑了怎么救？</strong>① 容器从 <code>display:none</code> 切回可见后，补调一次
      <code>chart.resize()</code>；② 用 <code>chart.getWidth()</code> / <code>chart.getHeight()</code>
      确认实例量到的尺寸是不是 0。注意 <code>visibility:hidden</code> 能量到尺寸，<code>display:none</code> 量不到。
    </div>

    <!-- ===== option 配置树 ===== -->
    <h2 class="section-title">🌳 option 的配置树结构（本章最重要的图）</h2>
    <div class="section-content">
      <p>不管多复杂的图表，<code>option</code> 永远是下面这四层拼起来的。
      记住这棵树，你就知道「某个配置该往哪儿写」——这比背配置项重要一百倍。</p>
    </div>

    <pre class="code-block">{{ optionTree }}</pre>

    <div class="highlight-box">
      <strong>🔑 三个必须记住的结构细节：</strong><br/>
      ① <strong><code>xAxis</code> / <code>yAxis</code> 写对象或数组都行</strong>——写单个对象时自动当成
      <code>[{}]</code>；但凡要<strong>双 Y 轴</strong>，就必须写数组，再用 series 的
      <code>yAxisIndex</code> 指定用哪根。<br/>
      ② <strong><code>series</code> 永远是数组</strong>，每项用 <code>type</code> 声明自己是什么图，
      一个图表里可以混搭多种 type（柱 + 线 + 饼同屏）。<br/>
      ③ <strong>组件靠 <code>name</code> 互相找</strong>——<code>legend.data</code> 里写的是 series 的
      <code>name</code>，<code>dataset</code> 的列名靠 <code>encode</code> 映射。名字对不上，图例就点不动。
    </div>

    <!-- ===== dataset + encode ===== -->
    <h2 class="section-title">💎 dataset + encode：ECharts 5 最优雅的设计</h2>
    <div class="section-content">
      <p>传统写法把数据<strong>揉碎</strong>塞进每个 series 的 <code>data</code> 里。问题是：
      同一份数据想「柱状看排名 + 折线看趋势」，你得写两遍数据。
      <code>dataset</code> 把数据<strong>提到顶层统一管理</strong>，series 只用 <code>encode</code>
      声明「我这一系列 x 取哪列、y 取哪列」。于是<strong>换图表类型只需要改一个 <code>type</code> 字段</strong>，
      数据、坐标、图例全不用动。</p>
      <p>现实收益：后台报表里「切换图表类型」是高频需求。用 <code>dataset</code>，切换就是一行
      <code>series[0].type = 'line'</code>；不用 dataset，你得重新组织一遍数据数组。</p>
    </div>

    <pre class="code-block">{{ datasetEncode }}</pre>

    <!-- ===== setOption 合并规则 ===== -->
    <h2 class="section-title">🔀 setOption 的合并规则（必考）</h2>
    <div class="section-content">
      <p>这是新手最困惑、老手也偶尔翻车的地方。核心结论只有一句：
      <strong><code>setOption</code> 默认是「合并」而不是「替换」</strong>。
      所以第二次调用只传 <code>&#123; series: [&#123; data: 新数据 &#125;] &#125;</code>，
      之前的 <code>title</code>、<code>tooltip</code>、<code>color</code> 全都还在——
      这正是增量更新能成立的原因。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>调用方式</th><th>行为</th><th>什么时候用</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>setOption(patch)</code></td>
          <td><strong>深合并</strong>：对象按 key 递归合并，数组默认按<strong>索引</strong>合并
              （series 会优先按 <code>id</code> 匹配）</td>
          <td>默认；增量更新（只改数据、只改某个样式）</td>
        </tr>
        <tr>
          <td><code>setOption(option, &#123; notMerge: true &#125;)</code></td>
          <td><strong>完全替换</strong>：旧配置全丢掉，等价于重建</td>
          <td>切换完全不同的图表；不想保留任何旧状态时</td>
        </tr>
        <tr>
          <td><code>setOption(patch, &#123; replaceMerge: ['series'] &#125;)</code></td>
          <td><strong>指定组件整体替换</strong>，其它照常合并</td>
          <td><strong>series 数量变少时必用</strong>——否则旧 series 会残留</td>
        </tr>
        <tr>
          <td><code>setOption(option, &#123; lazyUpdate: true &#125;)</code></td>
          <td>不立即重绘，等下一帧再更新</td>
          <td>一帧内要连续 setOption 好几次时，避免重复重绘</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>💀 最经典的坑：series 数量变少，旧图不消失。</strong><br/>
      第一次画了「线上/线下/其它」三条柱，第二次只想画「线上」一条。
      结果调完 <code>setOption</code> 图上还是三条——因为合并模式把你没提的
      <code>series[1]</code>、<code>series[2]</code> 原样留下了。
      修复：给 series 加稳定的 <code>id</code>，然后
      <code>setOption(patch, &#123; replaceMerge: ['series'] &#125;)</code>。
    </div>

    <CodeRunner :initial-code="mergeDemo" />

    <!-- ===== 响应式 ===== -->
    <h2 class="section-title">📱 响应式与生命周期：封装一个 BaseChart</h2>
    <div class="section-content">
      <p>真实项目里，<code>init / setOption / resize / dispose</code> 会重复出现在十几个页面里。
      标准做法是<strong>封一个通用图表组件</strong>，把生命周期全包掉，业务层只负责传 <code>option</code>。</p>
      <p>监听尺寸变化要用 <code>ResizeObserver</code> 而不是 <code>window.resize</code>：侧边栏折叠、
      Tab 切换、容器被别的元素挤窄——这些场景窗口尺寸根本没变，<code>window.resize</code> 收不到通知。
      <strong>再叠加防抖</strong>，因为拖拽窗口时这个回调一秒能触发几十次。</p>
    </div>

    <pre class="code-block">{{ baseChart }}</pre>

    <!-- ===== 主题 ===== -->
    <h2 class="section-title">🎨 主题与调色板</h2>
    <div class="section-content">
      <p>三种改法，从轻到重：① <strong>只改调色板</strong>——option 顶层写
      <code>color: ['#c026d3', '#38bdf8', ...]</code>，series 按顺序自动取色；
      ② <strong>用内置主题</strong>——<code>echarts.init(dom, 'dark')</code> 一行切深色，大屏最省事；
      ③ <strong>注册自定义主题</strong>——<code>echarts.registerTheme(name, themeObj)</code>，
      适合公司有一套统一设计规范、十几个项目共用的场景。</p>
    </div>

    <pre class="code-block">{{ themeDemo }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ v5 → v6 的主题变化：</strong>v6 换了全新默认主题（基于 design token 重建），
      <strong>图例默认位置挪到了画布底部</strong>。想保持 v5 的样子，引入 <code>echarts/theme/v5</code>
      后 <code>init(dom, 'v5')</code>。另外 v6 支持<strong>运行时切主题</strong>——
      不用再 dispose 重建实例，也就没有「重新 init 又播一遍入场动画」的问题了。
    </div>

    <!-- ===== 小结 ===== -->
    <h2 class="section-title">📋 快速上手速查表</h2>
    <table class="data-table">
      <thead>
        <tr><th>我想……</th><th>怎么写</th></tr>
      </thead>
      <tbody>
        <tr><td>创建一个图表</td><td><code>echarts.init(el)</code>（el 必须有宽高）</td></tr>
        <tr><td>画出来</td><td><code>chart.setOption(option)</code></td></tr>
        <tr><td>只更新数据、保留其它配置</td><td><code>chart.setOption(&#123; series: [&#123; data: newData &#125;] &#125;)</code></td></tr>
        <tr><td>整体换掉 series</td><td><code>chart.setOption(opt, &#123; replaceMerge: ['series'] &#125;)</code></td></tr>
        <tr><td>容器尺寸变了</td><td><code>chart.resize()</code>（加防抖）</td></tr>
        <tr><td>组件卸载</td><td><code>chart.dispose()</code> + 断开 ResizeObserver + 清定时器</td></tr>
        <tr><td>调试合并结果</td><td><code>console.log(chart.getOption())</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong><code>init</code> 建实例、<code>setOption</code> 配图、
      <code>resize</code> 应变、<code>dispose</code> 收尾；
      <strong>默认合并是福利也是坑，series 变少记得 <code>replaceMerge</code></strong>；
      数据放 <code>dataset</code>、映射靠 <code>encode</code>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 三步走：纵向步骤轨道
const apiSteps = [
  { num: '1', title: 'init', desc: '拿容器建实例', color: '#c026d3', text: '#86198f' },
  { num: '2', title: 'setOption', desc: '把配置塞进去', color: '#c026d3', text: '#86198f' },
  { num: '3', title: 'resize', desc: '容器变了就调', color: '#c026d3', text: '#86198f' },
]

const stepY = (i: number) => 60 + i * 76

const fullImport = `// 老写法：一次全进来（未压缩 1MB+ / gzip 约 300KB）
import * as echarts from 'echarts'

const chart = echarts.init(document.getElementById('main'))
chart.setOption({ /* ... */ })`

const treeShakingImport = `// 新写法：用什么注册什么（gzip 后可到 100KB 级）
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import {
  TitleComponent, TooltipComponent, GridComponent,
  LegendComponent, DatasetComponent, TransformComponent,
} from 'echarts/components'
import { LabelLayout, UniversalTransition } from 'echarts/features'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([
  BarChart, LineChart,
  TitleComponent, TooltipComponent, GridComponent,
  LegendComponent, DatasetComponent, TransformComponent,
  LabelLayout, UniversalTransition,
  CanvasRenderer,
])`

const threeSteps = `// ---------- 以下为真实代码 ----------
const dom = document.getElementById('main')

// ① init：拿 DOM 容器建实例
const chart = echarts.init(dom, null, {
  renderer: 'canvas',   // 'canvas'（默认，大数据量快） | 'svg'（矢量清晰）
  devicePixelRatio: window.devicePixelRatio,   // 默认就是它，高分屏更清晰
})

// ② setOption：把配置塞进去
chart.setOption({
  title: { text: '本周订单量' },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
  yAxis: { type: 'value' },
  series: [{ name: '订单', type: 'bar', data: [120, 200, 150] }],
})

// ③ resize：容器尺寸变了必须调，否则图会被拉伸变形
window.addEventListener('resize', () => chart.resize())

// 其它常用
chart.getOption()   // 取当前完整配置（调试合并结果神器）
chart.clear()       // 清空内容，实例还在，可以继续 setOption
chart.dispose()     // 销毁实例，释放 canvas / 事件 / 缓存`

const containerSize = `<!-- ❌ 只给了宽度，高度为 0 → ECharts 算出 0×0，什么都不显示 -->
<div id="main" style="width: 100%;"></div>

<!-- ✅ 明确给出高度（px / vh / flex 撑开都行） -->
<div id="main" class="chart-box"></div>

<style>
.chart-box {
  width: 100%;
  height: 400px;        /* 关键：一定要有确定的高度 */
  min-height: 200px;    /* 防止被 flex 压扁到 0 */
}
</style>

<!-- 💀 最容易中招的写法：父级隐藏时 init -->
<div v-show="isLoaded">   <!-- v-show 就是 display:none，量到的尺寸是 0 -->
  <div id="main" class="chart-box"></div>
</div>`

const optionTree = `option
├─ 【顶层：全局设定】—— 不分坐标系，影响整张图
│  ├─ title       标题（含 subtext 副标题、left/right 定位）
│  ├─ legend      图例（data 里写 series 的 name，点一下就隐藏该系列）
│  ├─ tooltip     悬浮提示（trigger: 'item' 单项 / 'axis' 同轴全部）
│  ├─ toolbox     右上角工具条（保存图片 / 数据视图 / 还原）
│  ├─ grid        直角坐标系的绘图区域（控制上下左右留白）
│  ├─ color       调色板数组，series 按顺序取色
│  ├─ backgroundColor  背景色
│  └─ dataset     统一的数据源（推荐写这里，而不是塞进 series）
│
├─ 【坐标系：决定"数据画在哪儿"】—— 图表的骨架
│  ├─ xAxis / yAxis   直角坐标系两根轴（数组！双轴时传两个）
│  ├─ polar + radiusAxis + angleAxis   极坐标（玫瑰图、极坐标柱）
│  ├─ geo            地理坐标系（配 map 用，也能单独铺底图画散点）
│  ├─ radar          雷达坐标系（配 indicator 用）
│  ├─ calendar       日历坐标系（做 GitHub 那种提交热力图）
│  └─ singleAxis     单轴（主题河流、时间轴）
│
├─ 【series：真正的主角】—— 数组，每项 = 一个图表系列
│  └─ {
│       id: 'online',      // 稳定标识，增量更新时靠它匹配（强烈建议加）
│       name: '线上',       // 会被 legend / tooltip 引用，务必唯一
│       type: 'bar',       // 图表类型：line / bar / pie / scatter / map ...
│       data: [...],       // 或用 dataset + encode 代替
│       encode: { x: '月份', y: '销量' },
│       ...                // 该 type 的专属配置：smooth / stack / radius ...
│     }
│
└─ 【交互组件：让图"能玩"】
   ├─ dataZoom    缩放（inside 滚轮 / slider 滑块）
   ├─ visualMap   视觉映射（数值 → 颜色 / 大小）
   ├─ brush       框选（框中的点会触发 brushselected 事件）
   └─ graphic     原生图形元素（自由画线、画文字、画水印）`

const datasetEncode = `// ---------- 以下为真实代码 ----------
// 一份数据源，series 只声明"我取哪两列"
option = {
  dataset: {
    source: [
      ['product', '一季度', '二季度'],
      ['手机',      120,      180],
      ['电脑',       90,      140],
      ['配件',       60,       95],
    ],
  },
  tooltip: { trigger: 'axis' },
  legend: {},
  xAxis: { type: 'category' },   // 类别轴数据自动来自 dataset 第 0 列
  yAxis: {},
  series: [
    { name: '一季度', type: 'bar', encode: { x: 'product', y: '一季度' } },
    { name: '二季度', type: 'bar', encode: { x: 'product', y: '二季度' } },
  ],
}

// 🎉 想改成折线图？只改 type，数据和映射一个字都不用动：
// option.series[0].type = 'line'`

const mergeDemo = `// 模拟 setOption 的合并规则 —— ECharts 最容易翻车的地方

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}
function deepClone(v) {
  if (Array.isArray(v)) return v.map(deepClone)
  if (isPlainObject(v)) {
    const o = {}
    for (const k in v) o[k] = deepClone(v[k])
    return o
  }
  return v
}

// 递归深合并：对象按 key 合并
function mergeOption(base, patch) {
  const out = deepClone(base)
  for (const key in patch) {
    const pv = patch[key]
    if (isPlainObject(pv) && isPlainObject(out[key])) {
      out[key] = mergeOption(out[key], pv)
    } else if (Array.isArray(pv) && Array.isArray(out[key])) {
      out[key] = mergeArray(out[key], pv)
    } else {
      out[key] = deepClone(pv)
    }
  }
  return out
}

// 数组合并：ECharts 优先按 id 匹配，匹配不到才退回"按索引"
function mergeArray(base, patch) {
  const out = base.map(deepClone)
  patch.forEach(function (item, i) {
    let idx = i
    if (item && item.id !== undefined) {
      const found = out.findIndex(function (o) { return o && o.id === item.id })
      if (found >= 0) idx = found
    }
    if (out[idx] === undefined) out[idx] = deepClone(item)
    else if (isPlainObject(out[idx]) && isPlainObject(item)) out[idx] = mergeOption(out[idx], item)
    else out[idx] = deepClone(item)
  })
  return out
}

const baseOption = {
  title: { text: '周销售趋势', left: 'center' },
  color: ['#c026d3', '#38bdf8', '#facc15'],
  tooltip: { trigger: 'axis' },
  legend: { data: ['线上', '线下', '其它'] },
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed'] },
  yAxis: { type: 'value' },
  series: [
    { id: 'online',  name: '线上', type: 'bar', data: [120, 200, 150] },
    { id: 'offline', name: '线下', type: 'bar', data: [80, 90, 110] },
    { id: 'other',   name: '其它', type: 'bar', data: [20, 30, 40] },
  ],
}

log('初始 option：3 条 series / 有 title / 有 tooltip')
log('')

// ---- 场景 ①：只 patch 数据，配置应当全部保留 ----
log('① setOption({ series: [{ id: "online", data: [...] }] })')
const merged1 = mergeOption(baseOption, { series: [{ id: 'online', data: [300, 250, 400] }] })
log('   title 还在吗？', merged1.title.text)
log('   tooltip 还在吗？', JSON.stringify(merged1.tooltip))
log('   series 数量 =', merged1.series.length)
log('   online 的新数据 =', merged1.series[0].data)
log('   offline 没被碰过 =', merged1.series[1].data)
log('')

// ---- 场景 ②：合并模式下 series 数量变少 —— 经典坑 ----
log('② 想只留 1 条 series，直接 setOption({ series: [online] })：')
const patch2 = { series: [{ id: 'online', data: [999, 999, 999] }] }
const merged2 = mergeOption(baseOption, patch2)
log('   series 数量 =', merged2.series.length, '← 旧 series 残留在图上了！')
log('   名字列表 =', merged2.series.map(function (s) { return s.name }).join(', '))
log('')

// ---- 场景 ③：replaceMerge 指定整体替换 ----
function setOptionWithReplaceMerge(base, patch, replaceKeys) {
  const out = mergeOption(base, patch)
  replaceKeys.forEach(function (k) {
    if (patch[k] !== undefined) out[k] = deepClone(patch[k])
  })
  return out
}

log('③ setOption(patch, { replaceMerge: ["series"] })：')
const merged3 = setOptionWithReplaceMerge(baseOption, patch2, ['series'])
log('   series 数量 =', merged3.series.length, '← 干净了')
log('   title 依然保留 =', merged3.title.text)
log('   xAxis 依然保留 =', JSON.stringify(merged3.xAxis.data))
log('')
logSuccess('口诀：默认合并会"叠加"，要整体换掉用 replaceMerge')`

const baseChart = `<!-- ---------- 以下为真实代码：BaseChart.vue ---------- -->
<template>
  <div ref="el" class="chart-box"></div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import * as echarts from 'echarts/core'

const props = defineProps<{ option: Record<string, unknown> }>()
const el = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null
let ro: ResizeObserver | null = null
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  if (!el.value) return
  chart = echarts.init(el.value)          // 此时 el 已挂到 DOM，能量到宽高
  chart.setOption(props.option)

  // 监听"容器自己"的尺寸变化，比 window.resize 准得多
  ro = new ResizeObserver(() => {
    clearTimeout(timer)                   // 防抖：拖窗口时一秒能触发几十次
    timer = setTimeout(() => chart?.resize(), 100)
  })
  ro.observe(el.value)
})

// option 变化就增量更新（默认合并，不会丢配置）
watch(() => props.option, (opt) => chart?.setOption(opt), { deep: true })

// 卸载：先停监听，再销毁实例
onBeforeUnmount(() => {
  ro?.disconnect(); ro = null
  clearTimeout(timer)
  chart?.dispose(); chart = null
})
<\/script>`

const themeDemo = `// ---------- 以下为真实代码 ----------

// ① 最轻：只改调色板（写在 option 顶层）
chart.setOption({
  color: ['#c026d3', '#38bdf8', '#facc15', '#34d399', '#fb7185'],
  series: [{ type: 'bar', data: [1, 2, 3, 4, 5] }],   // 自动按顺序取上面 5 个颜色
})

// ② 中等：用内置主题，一行切深色（大屏项目最省事的一招）
const darkChart = echarts.init(document.getElementById('main'), 'dark')

// ③ 最重：注册公司统一的设计规范主题，十几个项目共用
echarts.registerTheme('corp-dark', {
  color: ['#c026d3', '#22d3ee', '#facc15'],
  backgroundColor: '#0a1a2f',
  textStyle: { fontFamily: 'PingFang SC, Microsoft YaHei, sans-serif' },
  title: { textStyle: { color: '#e2e8f0', fontSize: 16 } },
  splitLine: { lineStyle: { color: 'rgba(148,163,184,0.15)' } },
})
const corpChart = echarts.init(document.getElementById('main'), 'corp-dark')

// ④ v6 新增：运行时切主题，不用 dispose 重建（也就不会重播入场动画）
// chart.setTheme('corp-dark')`
</script>
