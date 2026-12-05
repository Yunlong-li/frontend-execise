<template>
  <div>
    <h1 class="page-title">ECharts 数据可视化</h1>
    <p class="page-subtitle">一份 option 配置，渲染出任意图表 —— option 体系 · 图表类型 · 交互 · 大屏实战</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 370"
        role="img"
        aria-label="ECharts 知识地图：中心为 ECharts 数据可视化，按上手基础、图表与交互、性能优化、大屏实战四个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="370" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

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
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="14"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#c026d3" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >ECharts 数据可视化</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#f5d0fe"
          font-size="11.5"
        >5 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 是什么 ===== -->
    <h2 class="section-title">📊 ECharts 是什么？</h2>
    <div class="highlight-box">
      <strong>一句话：</strong>ECharts 是百度开源、现已成为 <strong>Apache 顶级项目（Apache Top-Level Project）</strong>
      的 JavaScript 数据可视化库。你<strong>不画图</strong>，只写一份 <code>option</code> 描述「图长什么样」，剩下的交给它。<br/>
      核心心智模型：<strong>一份 option 配置，渲染出任意图表。</strong>
    </div>

    <div class="section-content">
      <p>它最常出现在<strong>数据大屏</strong>和<strong>后台管理系统</strong>里：1920×1080 的深色大屏上，
      地图、折线、柱状、漏斗、排行榜密密麻麻铺满，全部由 ECharts 驱动。
      国内做数据可视化的岗位，ECharts 基本是默认技能——这也是它值得单独学一遍的原因。</p>
    </div>

    <!-- ===== 核心特点 ===== -->
    <h2 class="section-title">✨ 核心特点</h2>
    <table class="data-table">
      <thead>
        <tr><th>特点</th><th>一句话解释</th><th>对你的意义</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>声明式配置</strong></td><td>写 <code>option</code> 描述图长什么样，不用管怎么画</td><td>不碰 Canvas API，改配置就改图</td></tr>
        <tr><td><strong>Canvas + SVG 双渲染器</strong></td><td><code>init</code> 第三个参数 <code>opts.renderer</code> 切换</td><td>大数据量用 canvas，要 CSS 交互用 svg</td></tr>
        <tr><td><strong>内置几十种图表</strong></td><td>折线/柱/饼/散点/雷达/地图/关系图/桑基/漏斗/K 线……</td><td>大屏上一整套图，一个库全包</td></tr>
        <tr><td><strong>跨端</strong></td><td>PC、移动端、小程序、Node 端 SSR 字符串渲染</td><td>同一份 option 复用到多个端</td></tr>
        <tr><td><strong>交互开箱即用</strong></td><td>tooltip、图例开关、缩放拖拽、数据框选全部内置</td><td>不用自己写悬浮提示和数据筛选</td></tr>
        <tr><td><strong>中文文档一流</strong></td><td>官方文档 + Examples 示例库质量极高</td><td>遇到问题查得动，这是最大的护城河</td></tr>
      </tbody>
    </table>

    <!-- ===== 版本 ===== -->
    <h2 class="section-title">📌 版本：5 还是 6？</h2>
    <div class="section-content">
      <p>ECharts <strong>5</strong> 于 2020 年发布，是目前生态最成熟、项目里跑得最多的版本。
      它带来的重要特性有：<strong><code>dataset</code> 数据集</strong>、<strong><code>transform</code> 数据转换</strong>、
      <strong>按需引入</strong>（体积从 1MB+ 降到 100KB 级）、<strong>主题机制</strong>、
      <strong>SSR 字符串渲染</strong>、<strong><code>graphic</code> 组件</strong>。</p>
      <p><strong>ECharts 6</strong> 已于 2025 年发布（距 5.0 相隔约五年），带来 12 项重大升级：
      全新默认主题、运行时动态切主题、断轴（Broken Axis）、和弦图（Chord）、蜂群图（Beeswarm）、
      <code>matrix</code> 矩阵坐标系、可复用自定义系列等。</p>
      <p>好消息：<strong>核心 API <code>init</code> / <code>setOption</code> / <code>resize</code> /
      <code>dispose</code> / <code>on</code> 在 5 和 6 中完全一致</strong>，本教程讲的 option 体系两边通用。</p>
    </div>

    <pre class="code-block">{{ versionNote }}</pre>

    <!-- ===== 对比表 ===== -->
    <h2 class="section-title">⚖️ 和别的图表库比，它强在哪？</h2>
    <table class="data-table">
      <thead>
        <tr><th>库</th><th>定位</th><th>优势</th><th>什么时候选它</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>ECharts</strong></td><td>全家桶式图表库</td><td>图表最全、交互内置、中文文档好、大屏生态成熟</td><td>后台报表、数据大屏、要快速出效果的业务系统</td></tr>
        <tr><td><strong>Chart.js</strong></td><td>轻量图表库</td><td>体积小（约 70KB）、API 简单、几行出图</td><td>只要几根柱/一条线的小页面</td></tr>
        <tr><td><strong>D3.js</strong></td><td>数据驱动的 DOM 操作库</td><td>最灵活，能画出任何图形</td><td>非常规可视化、要完全自定义；门槛极高</td></tr>
        <tr><td><strong>AntV G2 / G6</strong></td><td>蚂蚁的可视化体系</td><td>G2 语法化、G6 专注关系图与大图</td><td>阿里系技术栈、需要图分析/图编辑器</td></tr>
        <tr><td><strong>Highcharts</strong></td><td>老牌商业图表库</td><td>成熟稳定、金融图表强</td><td>能接受商业授权、有合规要求的海外项目</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 怎么选：</strong>要快、要全、要中文文档——<strong>选 ECharts</strong>；
      要极致灵活、愿意付学习成本——选 D3；只要一根柱子——选 Chart.js。
      工程里更常见的是「ECharts 打底 + 个别图表用 D3 定制」的混搭。
    </div>

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 典型应用场景（重点）</h2>
    <div class="grid-2">
      <div class="card">
        <div class="card-title">🖥️ 数据大屏</div>
        <p>指挥中心、展厅那种 1920×1080 深色大屏，一屏十几个图表，要<strong>定时刷新、互相联动、适配各种分辨率</strong>。第 ⑤ 页整页讲它。</p>
      </div>
      <div class="card">
        <div class="card-title">📡 监控看板</div>
        <p>CPU/QPS、接口成功率、慢查询趋势。数据<strong>高频推送</strong>，图要动起来但不能卡。第 ④ 页专治这个。</p>
      </div>
      <div class="card">
        <div class="card-title">📈 后台 BI 报表</div>
        <p>订单趋势、渠道占比、商品排行、转化漏斗。要<strong>能筛、能点、能下钻</strong>——点「华东」，其它图全跟着变。第 ③ 页讲交互。</p>
      </div>
      <div class="card">
        <div class="card-title">🗺️ 地图可视化</div>
        <p>全国订单分布、物流轨迹、门店覆盖。地图 + <code>visualMap</code> 做省份色阶，加 <code>lines</code> 飞线画流向。</p>
      </div>
      <div class="card">
        <div class="card-title">🕸️ 关系图谱</div>
        <p>风控的「谁给谁转过账」、微服务调用链。用 <code>graph</code> 关系图或 <code>sankey</code> 桑基图表达流向与层级。</p>
      </div>
      <div class="card">
        <div class="card-title">📋 日志分析</div>
        <p>按小时统计的错误数热力图、按接口分组的耗时分布。常见组合是「折线看趋势 + 热力图看密度 + 表格看明细」。</p>
      </div>
    </div>

    <!-- ===== 为什么单独学 ===== -->
    <h2 class="section-title">🤔 为什么值得单独学一遍？</h2>
    <div class="section-content">
      <p>因为 <strong>ECharts 的难点从来不是「不会用」，而是「用不好」</strong>。
      <code>init</code> + <code>setOption</code> 两行谁都会写，但真实需求是这样的：
      「折线要能拖着看、10 万个点不能卡、点某个省份所有图要联动、图例默认只显示两条、
      导出的图片要带背景、切页面别内存泄漏」——这些对应的是 option 里成千上万个配置项。</p>
      <p>本教程不打算把配置项列一遍（那叫文档）。目标是让你建立<strong>「配置体系」的全局观</strong>：
      option 分几层、数据怎么进来、图表怎么选、交互怎么接、性能怎么救。有了体系，细节查文档就行——
      这叫<strong>举一反三</strong>。</p>
    </div>

    <!-- ===== CodeRunner ===== -->
    <h2 class="section-title">🧪 先感受一下「声明式」是什么意思</h2>
    <div class="section-content">
      <p>下面这段是纯 JS（<strong>沙盒里跑不了真 ECharts</strong>，它需要真实的 DOM 容器）。
      它模拟的正是 ECharts 内部最核心的一步：<strong>把数据按比例映射成图形坐标</strong>。
      你只给数据和一个 <code>type</code>，几何计算全是库做的——这就是「声明式」。</p>
    </div>

    <CodeRunner :initial-code="declarativeDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 关于本教程的所有 CodeRunner：</strong>浏览器沙盒里<strong>没有 DOM、不能 import 包</strong>，
      所以真实 ECharts 代码一律放在 <code>pre.code-block</code> 里展示，标注「以下为真实代码」；
      CodeRunner 里跑的是<strong>用纯 JS 模拟 ECharts 核心机制</strong>的代码——option 合并、坐标系匹配、
      事件系统、降采样算法、大屏缩放计算。机制看懂了，真代码只是换个 API 名字。
    </div>

    <!-- ===== 学习路径 ===== -->
    <h2 class="section-title">🧭 学习路径与前置知识</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="学习路径四步：会写 option、能接数据与交互、敢上大数据量、做得出大屏"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="pathY(0)"
          x2="52"
          :y2="pathY(pathSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in pathSteps" :key="step.num">
          <rect
            x="88"
            :y="pathY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="pathY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="pathY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="pathY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="pathY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="pathY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>前置知识</th><th>要到什么程度</th><th>为什么需要</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>JavaScript 基础</strong></td><td>对象/数组、<code>map</code>/<code>filter</code>、回调函数</td><td>option 就是个嵌套对象，数据预处理全靠它</td></tr>
        <tr><td><strong>JSON 结构</strong></td><td>看懂多层嵌套，分清数组和对象</td><td>option 本质是一棵 JSON 树</td></tr>
        <tr><td><strong>坐标系直觉</strong></td><td>知道 x 横 y 竖，知道「归一化」是什么</td><td>理解数据 → 像素的映射（第 ④ 页 LTTB 会用到）</td></tr>
        <tr><td><strong>Canvas 意识</strong></td><td>知道 canvas 是「画完就是像素」的一块布</td><td>理解为什么 canvas 快、svg 清晰</td></tr>
        <tr><td><strong>Vue/React 基础</strong></td><td>会用生命周期钩子</td><td>init / resize / dispose 都要挂在生命周期上</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>ECharts 是「<strong>配置驱动</strong>」不是「代码驱动」——
      <strong>数据进来（dataset）、形状描述（series.type）、样子调优（各项样式）、交互挂上（tooltip/dataZoom/on）</strong>。
      学它别背配置项，要背<strong>配置树的结构</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `ECharts 数据可视化
├─ ① 快速上手与 option 体系
│  ├─ 引入方式演进：全量 init → 按需 echarts/core + use([])（100KB 级）
│  ├─ 三步走：init(dom, theme, opts) → setOption(option) → resize()
│  ├─ 生命周期：dispose 销毁 / getOption 取配置 / clear 清空
│  ├─ 容器必须有宽高（0×0 渲染空白 = 新手第一坑）
│  ├─ option 配置树
│  │  ├─ 顶层：title / legend / tooltip / toolbox / grid / color / dataset
│  │  ├─ 坐标系：xAxis+yAxis / polar / geo / calendar / radar / singleAxis
│  │  ├─ series：type + data + 专属配置（真正的主角）
│  │  └─ 交互件：dataZoom / visualMap / brush / graphic
│  ├─ dataset + encode：数据与配置分离，换 type 就换图
│  ├─ setOption 合并规则：默认 merge / notMerge / replaceMerge（series 变少的坑）
│  └─ 应用场景：封装通用 BaseChart 组件（init+resize+dispose 全自动）
├─ ② 图表类型与配置
│  ├─ 决策表：趋势 line / 比较 bar / 占比 pie / 相关 scatter / 多维 radar
│  ├─ 进阶型：funnel 漏斗 / gauge 仪表 / map 地图 / graph 关系 / sankey 桑基
│  ├─ line：smooth 平滑 / areaStyle 面积 / step 阶梯 / connectNulls 断点连接
│  ├─ bar：stack 堆叠 / barWidth 宽度 / itemStyle 圆角与 LinearGradient 渐变
│  ├─ pie：radius 环形 / roseType 玫瑰 / label 位置 / center 圆心
│  ├─ 坐标系：直角 grid / 极坐标 polar / calendar 日历 / singleAxis 单轴
│  ├─ 双 Y 轴：yAxis 传数组 + series.yAxisIndex 指定
│  ├─ 联动：echarts.connect([chart1, chart2]) 或 connect(groupId)
│  └─ 应用场景：BI 报表选型、大屏的图表组合搭配
├─ ③ 数据与交互
│  ├─ tooltip：trigger item/axis · axisPointer · formatter 三写法（b/c/d 占位符）
│  ├─ legend：data / selected / legendselectchanged 事件 · 靠 name 绑定系列
│  ├─ dataZoom：inside 滚轮 / slider 滑块 · filterMode 四档
│  ├─ toolbox：saveAsImage 导出 / dataView 数据视图 / restore 还原
│  ├─ 事件：on('click'|'finished') · off 解绑 · dispatchAction 主动触发
│  ├─ 异步：showLoading / hideLoading · 增量 setOption({series:[{data}]})
│  ├─ dataset.transform：filter / sort 在配置层做数据转换
│  └─ 应用场景：报表点击下钻、大屏联动、导出图片、时间范围筛选
├─ ④ 性能优化
│  ├─ 瓶颈：每点建图形对象 + 逐帧动画 → 1 万点起卡、10 万点卡死
│  ├─ 一刀见效：animation:false · 增量 setOption · 刷新节流
│  ├─ large + largeThreshold：切简化绘制路径（bar 默认 400 / scatter 2000）
│  ├─ progressive + progressiveThreshold：分帧渐进渲染，不阻塞主线程
│  ├─ sampling:'lttb'：降采样保留极值与形状，视觉几乎无差别
│  ├─ appendData：流式追加，适合实时推送
│  ├─ 渲染器：canvas 快省内存 / svg 清晰但 DOM 多会慢
│  └─ 善后：dispose + off + 清定时器，否则必内存泄漏
└─ ⑤ 大屏实战
   ├─ 适配三方案：transform:scale 等比缩放 / rem·vw 弹性 / 响应式 grid
   ├─ 等比缩放：Math.min 取小值防溢出 + 居中偏移 + 防抖
   ├─ 自适应封装：ResizeObserver → 防抖 → 批量 chart.resize()
   ├─ 视觉规范：深色底 / 发光渐变 / 主色 ≤5 / 字体与留白层级
   ├─ 实战 1：实时监控大屏（定时刷新 + 增量更新 + 卸载清理）
   ├─ 实战 2：销售看板（地图色阶 + 飞线 + 联动下钻）
   └─ 收尾：7 个经典坑清单 + getDataURL / getConnectedDataURL 导出`

// 知识地图 SVG：中心 → 4 个模块 → 5 个章节
const mapGroups = [
  { name: '上手基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '图表与交互', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '性能优化', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '大屏实战', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '快速上手与 option', group: 0 },
  { num: '②', label: '图表类型与配置', group: 1 },
  { num: '③', label: '数据与交互', group: 1 },
  { num: '④', label: '性能优化', group: 2 },
  { num: '⑤', label: '大屏实战', group: 3 },
]

const groupRanges = [
  { from: 0, to: 0 },
  { from: 1, to: 2 },
  { from: 3, to: 3 },
  { from: 4, to: 4 },
]

const leafY = (i: number) => 44 + i * 66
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

// 学习路径：纵向步骤轨道
const pathSteps = [
  { num: '1', title: '会写 option', desc: '第 ① ② 页', color: '#c026d3', text: '#86198f' },
  { num: '2', title: '能接数据与交互', desc: '第 ③ 页', color: '#c026d3', text: '#86198f' },
  { num: '3', title: '敢上大数据量', desc: '第 ④ 页', color: '#c026d3', text: '#86198f' },
  { num: '4', title: '做得出大屏', desc: '第 ⑤ 页', color: '#c026d3', text: '#86198f' },
]

const pathY = (i: number) => 60 + i * 76

const versionNote = `// 1) v6 换了默认主题：图例默认位置挪到画布底部，配色也变了。
//    想沿用 v5 的样子：
import 'echarts/theme/v5'
const chart = echarts.init(document.getElementById('main'), 'v5')
// （v5 源码里的 echarts/src/theme/light.ts，在 v6 里挪到了 echarts/theme/rainbow.js）

// 2) v6 的 grid 默认开启"防溢出"和"轴名/标签防重叠"，轴位置可能比 v5 略偏。想关掉：
option = {
  grid: { outerBoundsMode: 'none' },   // 关防溢出
  xAxis: { nameMoveOverlap: false },   // 关轴名防重叠
}

// 3) v6 是纯 ESM 包（"type": "module"），旧的 export assignment 写法没了：
import * as echarts from 'echarts'     // ✅
import { init, use } from 'echarts'    // ✅ 更推荐，利于 tree-shaking

// 4) 类型定义拆得更细，可以按需 import type：
import type { EChartsOption } from 'echarts/types/dist/all'

// 5) 升级 v6 建议同步升 zrender：v6.0.0 依赖 zrender@6.0.0`

const declarativeDemo = `// 模拟 ECharts 内部最核心的一步：数据 → 图形坐标的映射
// 你只写 option，几何计算是库做的 —— 这就是"声明式"
const option = {
  xAxis: { type: 'category', data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  yAxis: { type: 'value', min: 0, max: 250 },
  series: [{ type: 'bar', data: [120, 200, 150, 80, 70, 110, 130] }],
}

log('=== 我写的 option 里，没有任何一个像素坐标 ===')
log('series[0].type =', option.series[0].type)
log('series[0].data =', option.series[0].data)
log('')

// 假设画布高 300px（真 ECharts 会去量容器高度，这里先写死）
const CHART_H = 300
const yMin = option.yAxis.min
const yMax = option.yAxis.max

log('=== ECharts 内部算出来的几何信息（这里我自己算一遍给你看）===')
log(option.series[0].data.map(function (value, i) {
  const height = Math.round((value - yMin) / (yMax - yMin) * CHART_H)
  return {
    类别: option.xAxis.data[i],
    数值: value,
    高度: height + 'px',
    顶部y: (CHART_H - height) + 'px',
  }
}))
log('')

log('=== 把 type 从 bar 改成 line，数据一个没动 ===')
option.series[0].type = 'line'
log('series[0].type =', option.series[0].type)
log('series[0].data 长度 =', option.series[0].data.length, '（原封不动）')
log('')
logSuccess('同一份数据 + 不同的 type = 不同的图。这就是"一份 option 配置，渲染出任意图表"')`
</script>
