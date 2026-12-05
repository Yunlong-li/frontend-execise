<template>
  <div>
    <h1 class="page-title">CSS 层叠样式表</h1>
    <p class="page-subtitle">从"为什么这条样式没生效"到"我就是要它这样排" —— 把 CSS 当成一门有规则的语言来学</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。
      CSS 的表面是"一堆属性"，内核其实是三台机器：<strong>匹配器</strong>（选择器）、
      <strong>裁决器</strong>（层叠与优先级）、<strong>排版器</strong>（盒模型 + 布局算法）。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 500"
        role="img"
        aria-label="CSS 知识地图：中心为 CSS，按基础与选择器、布局与响应式、表现力、工程化四个模块连接 12 个章节"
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

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#1a7fd4" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="17"
          font-weight="700"
        >CSS 层叠样式表</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="11.5"
        >12 章 · 4 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <!-- ===== 三台机器 ===== -->
    <h2 class="section-title">⚙️ CSS 的三台机器</h2>
    <div class="section-content">
      <p>初学者把 CSS 当成"属性字典"，于是永远在猜"为什么没生效"。<strong>真正要建立的是流程感</strong>：
      浏览器拿到 HTML 和 CSS 之后，会依次做三件事。每一步出问题，表现都不一样。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>机器</th><th>干什么</th><th>出问题时的症状</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>① 匹配器</strong><br/>选择器</td>
          <td>把每条规则和 DOM 节点对上号，算出「哪些声明应用到哪个元素」</td>
          <td>样式<strong>完全没反应</strong>：选择器写错、类名拼错、作用域隔离、被 <code>@layer</code> 或打包器隔离</td>
        </tr>
        <tr>
          <td><strong>② 裁决器</strong><br/>层叠 / 优先级</td>
          <td>同一个属性被多条规则声明时，挑出唯一赢家</td>
          <td>样式<strong>生效了但不是你要的值</strong>：被更具体的选择器、<code>!important</code>、后来加载的文件覆盖</td>
        </tr>
        <tr>
          <td><strong>③ 排版器</strong><br/>盒模型 / 布局</td>
          <td>把每个盒子算出尺寸和位置（静态流 → 浮动 → Flex → Grid → 绝对定位）</td>
          <td>样式<strong>都在、值也对，但位置尺寸不是你想象的</strong>：宽高被 padding 撑开、父元素高度塌陷、z-index 不灵</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 调试心法：</strong>样式不对时先问自己"卡在哪台机器"。
      用 DevTools 看 <strong>Computed</strong> 面板：如果目标属性压根不在里面 → 第 ① 或 ② 台机器的问题；
      如果值在但布局不对 → 第 ③ 台机器的问题，去 <strong>Layout</strong> 面板看盒模型和 flex/grid 覆盖层。
    </div>

    <!-- ===== 优先级直觉 ===== -->
    <h2 class="section-title">🥊 先感受一下"裁决器"</h2>
    <div class="section-content">
      <p>下面这个小程序就是第 ② 台机器的最小实现：它把几条规则按<strong>层叠优先级</strong>排序，算出最终生效的值。
      现在不用看懂算法，先感受一下"谁赢"这件事有多反直觉——尤其是 <code>!important</code> 和
      <code>id</code> 选择器的"重量级"。</p>
    </div>

    <CodeRunner :initial-code="cascadePreview" />

    <div class="highlight-box warning">
      <strong>⚠️ 反直觉点：</strong><code>.nav .item .link</code>（三个类）也打不过一个 <code>#app .link</code>，
      因为 <strong>id 的权重(100) 高于类(10) 的累加</strong>——优先级的三个数字是"分位制"，不进位。
      这条规则在第 ③ 章会算得明明白白。
    </div>

    <!-- ===== 学习路线 ===== -->
    <h2 class="section-title">🧭 怎么学这一册</h2>
    <div class="section-content">
      <p><strong>①~④ 是地基</strong>，决定你"能不能让样式生效"——跳过它们，后面每一章都会反复卡住。
      <strong>⑤~⑥ 是坐标</strong>，讲清楚每个盒子在哪儿、谁盖住谁。
      <strong>⑦~⑨ 是排布</strong>，Flex 和 Grid 是现代 CSS 真正的主力，响应式则是把前两者接上真实设备。
      <strong>⑩~⑪ 是表现力</strong>：颜色、字体、动效决定"好不好看"。
      <strong>⑫ 是工程</strong>：让一大坨 CSS 在团队里不腐烂。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">🔥 必学（面试 + 实战都绕不开）</div>
        <div class="section-content">
          <p>层叠与优先级 · 盒模型（<code>box-sizing</code>）· 定位与 <code>z-index</code> ·
          Flex 的 <code>flex: 1</code> 到底怎么算 · Grid 的 <code>fr</code> 与 <code>auto-fit</code> ·
          单位 <code>rem / em / % / vw</code> 的区别</p>
        </div>
      </div>
      <div class="card">
        <div class="card-title">🎯 能用上就值（体验差距）</div>
        <div class="section-content">
          <p>自定义属性（变量）· <code>clamp()</code> 流体排版 · <code>@layer</code> 与
          <code>:where()</code> 降权重 · <code>transform / opacity</code> 做高性能动画 ·
          <code>prefers-reduced-motion</code> 无障碍</p>
        </div>
      </div>
    </div>

    <!-- ===== 一个总纲 ===== -->
    <h2 class="section-title">📐 一张图记住"样式从哪来"</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="样式来源：作者样式、用户样式、UA 默认样式三路汇入层叠裁决"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="css-merge-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(src, i) in cascadeSources"
          :key="'merge-' + i"
          :d="mergePath(i)"
          fill="none"
          :stroke="src.color"
          stroke-width="1.8"
          stroke-opacity="0.5"
          marker-end="url(#css-merge-arrow)"
        />

        <g v-for="(src, i) in cascadeSources" :key="'src-' + i">
          <rect
            x="40"
            :y="sourceY(i) - 24"
            width="300"
            height="48"
            rx="12"
            :fill="src.bg"
            :stroke="src.border"
            stroke-width="1.3"
          />
          <text
            x="60"
            :y="sourceY(i) - 4"
            dominant-baseline="central"
            :fill="src.text"
            font-size="14.5"
            font-weight="700"
          >{{ src.title }}</text>
          <text
            x="60"
            :y="sourceY(i) + 15"
            dominant-baseline="central"
            fill="#64748b"
            font-size="11.5"
          >{{ src.desc }}</text>
        </g>

        <rect x="560" y="110" width="340" height="80" rx="16" fill="#1a7fd4" />
        <text
          x="730"
          y="142"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="18"
          font-weight="700"
        >层叠裁决</text>
        <text
          x="730"
          y="168"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dbeafe"
          font-size="12"
        >每个属性一个赢家</text>
      </svg>
    </div>

    <div class="section-content">
      <p>哪怕你一行 CSS 都不写，<code>&lt;h1&gt;</code> 也是粗体、<code>&lt;ul&gt;</code> 也有圆点——
      这就是 <strong>UA 默认样式</strong>。所以"样式从哪来"的完整答案是三条来源叠在一起：
      作者（你）&gt; 用户 &gt; UA。<code>reset.css</code> / <code>normalize.css</code>
      干的就是"把 UA 样式抹平"，让各端表现一致。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎯 一句话总结：</strong>CSS 不难在属性多，难在<strong>规则之间的相互作用</strong>。
      把「选择器匹配 → 层叠裁决 → 盒模型布局」这条链路想清楚，你就从"试出来"变成"算出来"。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const mindMap = `CSS 层叠样式表
├─ ① CSS 怎么生效
│  ├─ 三种引入：外链 link / 内嵌 style / 行内 style 属性
│  ├─ 浏览器流水线：HTML → DOM，CSS → CSSOM → 合成渲染树
│  ├─ 阻塞渲染：link 放 head、避免 FOUC / 白屏
│  ├─ @import 与 link 的区别 ── 串行请求 vs 并行
│  └─ 调试三件套：Elements / Computed / Layout 面板
├─ ② 选择器
│  ├─ 基础：类型 / 类 / id / 通配 / 属性
│  ├─ 组合器：后代（空格） 子(>) 相邻(+) 通用兄弟(~)
│  ├─ 伪类：:hover :focus-visible :nth-child :not :is :where
│  ├─ 伪元素：::before ::after ::placeholder ::selection
│  └─ 三大坑：后代选择器误伤、:not 参数、属性选择器大小写
├─ ③ 层叠与优先级（面试高频）
│  ├─ 优先级三元组 (id, class, type) ── 按位比较，不进位
│  ├─ 行内 style 视为 1000 档，!important 单独一档
│  ├─ 同权重看源码顺序 ── 后写的赢
│  ├─ 层叠顺序：UA/用户/作者 × normal/important 共 9 级
│  └─ @layer 显式分层 + :where() 零权重兜底
├─ ④ 继承与计算值
│  ├─ 可继承：color / font-* / line-height / visibility
│  ├─ 不可继承：margin / border / padding / width
│  ├─ 关键字 initial / inherit / unset / revert
│  ├─ em（相对父级字号）vs rem（相对根字号）── 嵌套放大陷阱
│  └─ 百分比参照谁 ── width 参照父宽，height 参照父高
├─ ⑤ 盒模型
│  ├─ content → padding → border → margin 四层结构
│  ├─ box-sizing: content-box（默认，宽高不含内边距与边框）
│  ├─ box-sizing: border-box ── 几乎所有项目的全局设置
│  ├─ 垂直外边距合并（相邻兄弟 / 父子穿透）
│  └─ overflow 与 BFC ── 父元素高度塌陷的解法
├─ ⑥ 定位与层叠上下文
│  ├─ static / relative / absolute / fixed / sticky
│  ├─ 包含块 ── absolute 找最近的 positioned 祖先
│  ├─ z-index 只对 positioned 或 flex/grid 子项生效
│  ├─ 层叠上下文 ── transform、opacity<1、filter、isolation
│  └─ 应用场景：吸顶表头、模态框、下拉菜单被遮挡
├─ ⑦ Flexbox 布局
│  ├─ 主轴与交叉轴 ── flex-direction 决定谁是主轴
│  ├─ justify-content / align-items / align-content 的分工
│  ├─ flex: grow shrink basis 简写 ── flex:1 展开是什么
│  ├─ flex-basis auto 与 0 ── 等分列的关键差别
│  ├─ min-width:auto 陷阱 ── 长文本不换行导致溢出
│  └─ 高频套路：居中 / 两端对齐 / 圣杯 / 自适应侧栏
├─ ⑧ Grid 布局
│  ├─ 二维 vs Flex 一维 ── 何时选谁
│  ├─ grid-template-columns / rows 与 fr 单位
│  ├─ repeat() / minmax() / auto-fit 与 auto-fill
│  ├─ 线号定位 grid-column: 1 / 3 与 span
│  ├─ grid-template-areas ── 用"画图"的方式写布局
│  └─ 高频套路：卡片自适应网格 / 后台三栏 / 圣杯
├─ ⑨ 响应式与单位
│  ├─ 移动优先 ── min-width 断点向上叠加
│  ├─ 视口 meta 与移动端 1px、安全区
│  ├─ 单位选型：px / % / em / rem / vw / vh / dvh
│  ├─ clamp() / min() / max() ── 流体排版免断点
│  ├─ 容器查询 @container ── 组件级响应式
│  └─ 媒体特性：prefers-color-scheme / prefers-reduced-motion
├─ ⑩ 颜色与文字
│  ├─ 颜色写法：#hex / rgb() / hsl() / oklch()
│  ├─ 现代语法：rgb(0 0 0 / 50%)、color-mix()
│  ├─ 渐变：linear / radial / conic + 渐变文字
│  ├─ 字体栈、font-display、可变字体
│  ├─ line-height 用无单位值 ── 唯一推荐的写法
│  └─ 文字溢出省略：单行 ellipsis / 多行 line-clamp
├─ ⑪ 过渡与动画
│  ├─ transition 四要素：property duration timing delay
│  ├─ 可动画属性 ── transform/opacity 走合成器不重排
│  ├─ @keyframes + animation 简写与 fill-mode
│  ├─ transform：translate / scale / rotate / skew
│  ├─ will-change 的正确用法与性能取舍
│  └─ 无障碍：prefers-reduced-motion 降级
└─ ⑫ 实战：工程化与调试
   ├─ 命名：BEM / CSS Modules / 原子化 CSS
   ├─ @layer 分层：reset → base → components → utilities
   ├─ 自定义属性做设计令牌（Design Token）
   ├─ DevTools 排查：覆盖、盒模型、层叠上下文、布局覆盖层
   └─ 性能：避免布局抖动、content-visibility、contain`

// 知识地图 SVG：中心 → 4 个模块 → 12 个章节
const mapGroups = [
  { name: '基础与选择器', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '布局与响应式', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '表现力', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
  { name: '工程化', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6' },
]

const mapNodes = [
  { num: '①', label: '怎么生效', group: 0 },
  { num: '②', label: '选择器', group: 0 },
  { num: '③', label: '层叠优先级', group: 0 },
  { num: '④', label: '继承与值', group: 0 },
  { num: '⑤', label: '盒模型', group: 1 },
  { num: '⑥', label: '定位', group: 1 },
  { num: '⑦', label: 'Flex', group: 1 },
  { num: '⑧', label: 'Grid', group: 1 },
  { num: '⑨', label: '响应式', group: 1 },
  { num: '⑩', label: '颜色与文字', group: 2 },
  { num: '⑪', label: '过渡与动画', group: 2 },
  { num: '⑫', label: '工程化与调试', group: 3 },
]

const groupRanges = [
  { from: 0, to: 3 },
  { from: 4, to: 8 },
  { from: 9, to: 10 },
  { from: 11, to: 11 },
]

const leafY = (i: number) => 30 + i * 38
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 36
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 样式来源合并图
const cascadeSources = [
  { title: '作者样式', desc: '你写的 CSS', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { title: '用户样式', desc: '浏览器设置', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { title: 'UA 默认样式', desc: 'user agent', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]
const sourceY = (i: number) => 50 + i * 80
const mergeY = 150
const mergePath = (i: number) =>
  'M 340 ' + sourceY(i) + ' C 430 ' + sourceY(i) + ', 450 ' + mergeY + ', 558 ' + mergeY

const cascadePreview = `// ===== 第 ② 台机器：层叠裁决的最小实现 =====
// 优先级三元组 [id, class/属性/伪类, 类型/伪元素]，按位比较，不进位
function weight(sel) {
  var ids = (sel.match(/#[A-Za-z0-9_-]+/g) || []).length
  var classes = (sel.match(/\\.[A-Za-z0-9_-]+|\\[[^\\]]+\\]|:(?!:)[A-Za-z-]+/g) || []).length
  var types = (sel.match(/(^|[\\s>+~])[a-zA-Z][A-Za-z0-9-]*/g) || []).length
  return [ids, classes, types]
}
function cmp(a, b) {
  var wa = weight(a), wb = weight(b)
  for (var i = 0; i < 3; i++) {
    if (wa[i] !== wb[i]) return wa[i] - wb[i]
  }
  return 0   // 权重相同 → 由源码顺序决定
}

var rules = [
  { sel: 'div',              color: 'gray'   },
  { sel: '.nav .item .link', color: 'green'  },
  { sel: '#app .link',       color: 'purple' },
  { sel: 'a.link',           color: 'blue'   }
]

log('四条规则，按源码顺序出场（后写的才有机会赢）:')
for (var i = 0; i < rules.length; i++) {
  var w = weight(rules[i].sel)
  log('  ' + rules[i].sel.padEnd(20) + '  权重 [' + w.join(', ') + ']  →  ' + rules[i].color)
}

var winner = rules[0]
for (var j = 1; j < rules.length; j++) {
  if (cmp(rules[j].sel, winner.sel) >= 0) winner = rules[j]
}
log('')
logSuccess('最终生效：color: ' + winner.color + '   来自 "' + winner.sel + '"')

log('')
log('💡 .nav .item .link 有三个类 (0,3,0)，')
log('   却输给 #app .link (1,1,0) —— id 那一档是"高位"，不进位。')

log('')
log('===== !important 是单独一档，无视权重 =====')
log('a.link { color: blue !important }  会击败  #app .link { color: purple }')
log('所以 !important 是"最后手段"，不是"更强"的意思。')`
</script>
