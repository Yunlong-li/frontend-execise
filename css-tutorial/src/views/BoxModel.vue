<template>
  <div>
    <h1 class="page-title">盒模型</h1>
    <p class="page-subtitle">"我设了 width: 100px，为什么实际占了 140px？" —— 所有布局问题的起点</p>

    <h1 class="page-title">盒模型</h1>
    <p class="page-subtitle">"我设了 width: 100px，为什么实际占了 140px？" —— 所有布局问题的起点</p>

    <div class="highlight-box">
      <strong>一句话：</strong>页面上每个元素都是一个<strong>矩形盒子</strong>，由内到外四层组成：
      <code>content</code> → <code>padding</code> → <code>border</code> → <code>margin</code>。
      你写的 <code>width</code> 到底指哪一层，取决于 <code>box-sizing</code>。这一章就是把这四层和这一个开关说透。
    </div>

    <!-- ===== 四层结构 ===== -->
    <h2 class="section-title">📦 四层结构：从里到外</h2>

    <pre class="code-block">{{ boxLayers }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>层</th><th>是什么</th><th>参与背景绘制？</th><th>会影响别人位置？</th></tr>
      </thead>
      <tbody>
        <tr><td><code>content</code></td><td>内容区（文字/图片的可用空间）</td><td>—（背景默认也不画这里之外）</td><td>由内容或 width/height 决定</td></tr>
        <tr><td><code>padding</code></td><td>内边距，内容与边框之间的"缓冲"</td><td>✅ 背景会延伸到 padding</td><td>✅ 撑大盒子</td></tr>
        <tr><td><code>border</code></td><td>边框</td><td>✅ 边框有自己的颜色</td><td>✅ 撑大盒子</td></tr>
        <tr><td><code>margin</code></td><td>外边距，盒子与邻居之间的"空白"</td><td>❌ 永远透明</td><td>✅ 推开邻居</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ padding 和 margin 都撑开距离，区别是什么？</strong>
      <strong>padding 在盒子内部</strong>：背景色会覆盖到它，点它也属于这个元素（点击区域变大）。
      <strong>margin 在盒子外部</strong>：永远透明，点它不算点到这个元素。
      所以"想让按钮更容易点中"用 padding；"想让两个卡片分开"用 margin。
      <br/><br/>
      顺手记住一组数字（width=300, padding=20, border=5, margin=24）：
      <strong>content 盒 300 → padding 盒 340 → border 盒 350 → margin 盒 398</strong>。
      我们平时说"这个卡片多宽"，通常指 <strong>border 盒（350）</strong>。
    </div>

    <!-- ===== box-sizing ===== -->
    <h2 class="section-title">🔀 <code>box-sizing</code>：width 到底指哪一层</h2>

    <table class="data-table">
      <thead>
        <tr><th>取值</th><th><code>width</code> 指的是</th><th>实际占宽（width=100, padding=20, border=5）</th><th>评价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>content-box</code>（默认）</td>
          <td>只算 content 层</td>
          <td>100 + 20×2 + 5×2 = <strong>150px</strong></td>
          <td>❌ 加 padding 会撑破 100% 宽度的布局</td>
        </tr>
        <tr>
          <td><code>border-box</code></td>
          <td>content + padding + border 全包</td>
          <td><strong>100px</strong>（content 自动缩到 50px）</td>
          <td>✅ 直觉、可控，<strong>项目默认选择</strong></td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ boxSizingDemo }}</pre>

    <div class="highlight-box success">
      <strong>📌 项目标配的一段 CSS：</strong>
      <code>*, *::before, *::after { box-sizing: border-box }</code>。
      加上它之后，"width: 100% 再加 padding" 不会再溢出——这是现代 CSS 最划算的一行设置。
    </div>

    <!-- ===== 可运行：盒模型计算器 ===== -->
    <h2 class="section-title">🧮 可运行：盒模型计算器</h2>
    <div class="section-content">
      <p>这段代码把两种 <code>box-sizing</code> 下"声明尺寸 → 实际占位尺寸"的换算完整算出来，
      包括内容区被压缩后的实际大小。改改参数就能验证你心里的答案。</p>
    </div>

    <CodeRunner :initial-code="boxModelCalc" />

    <div class="highlight-box">
      <strong>🔍 观察重点：</strong><code>border-box</code> 下如果你把 padding 加到超过 width，
      内容区会<strong>被压成 0</strong>（不会变负），此时盒子实际占位会<strong>超过</strong>声明的 width——
      这是规范里一个容易被忽略的边界情况。
    </div>

    <!-- ===== 外边距合并 ===== -->
    <h2 class="section-title">🧲 外边距合并（margin collapsing）</h2>
    <div class="section-content">
      <p>这是 CSS 里最"反直觉"的机制之一：<strong>垂直方向的相邻 margin 不会相加，而是合并成一个（取较大者）</strong>。
      只在<strong>普通流（block 布局）</strong>里发生，Flex/Grid 子项和 BFC 内部不会。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>场景</th><th>结果</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>相邻兄弟</strong></td>
          <td><code>.a { margin-bottom: 30px }</code> 后接 <code>.b { margin-top: 20px }</code></td>
          <td>间距 = <strong>30px</strong>（不是 50px），取较大者</td>
        </tr>
        <tr>
          <td><strong>父子穿透</strong></td>
          <td>父元素没有 padding/border/内容，子元素 <code>margin-top: 40px</code></td>
          <td>子元素的 margin <strong>"漏"到父元素外面</strong>，父元素整体被推下去</td>
        </tr>
        <tr>
          <td><strong>空元素</strong></td>
          <td>一个高度为 0 且没有内容的元素，自己的 margin-top 与 margin-bottom 相邻</td>
          <td>两者合并为一个</td>
        </tr>
        <tr>
          <td><strong>负 margin</strong></td>
          <td><code>margin-bottom: -20px</code> 与 <code>margin-top: 30px</code></td>
          <td>相加：30 + (−20) = 10px</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ marginCollapseDemo }}</pre>

    <div class="highlight-box error">
      <strong>❌ 父子穿透最常见的表现：</strong>
      "我给子元素写了 <code>margin-top: 40px</code>，结果整个父容器被顶下去了，
      子元素却没有和父容器拉开距离。" —— 这就是父子 margin 合并。
      解法（任选其一）：给父元素加 <code>padding-top: 1px</code>、<code>border-top: 1px solid transparent</code>、
      或 <code>overflow: hidden</code> / <code>display: flow-root</code>（现代写法，最干净）。
    </div>

    <!-- ===== BFC ===== -->
    <h2 class="section-title">🧱 BFC：块级格式化上下文，以及"高度塌陷"</h2>
    <div class="section-content">
      <p><strong>高度塌陷</strong>是初学者遇到的第二个经典问题：父元素里全是浮动子元素时，父元素高度算成 0。</p>
    </div>

    <pre class="code-block">{{ bfcDemo }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>怎么建立 BFC</th><th>写法</th><th>副作用</th></tr>
      </thead>
      <tbody>
        <tr><td>✅ 推荐</td><td><code>display: flow-root</code></td><td>几乎没有，专门为这个场景设计</td></tr>
        <tr><td>⚠️ 可用</td><td><code>overflow: hidden</code> / <code>auto</code></td><td>会裁剪溢出的内容（阴影、下拉菜单、tooltip 会被切掉）</td></tr>
        <tr><td>⚠️ 可用</td><td><code>display: inline-block</code> / <code>flex</code> / <code>grid</code></td><td>改变了布局模式，子元素行为会变</td></tr>
        <tr><td>⚠️ 可用</td><td><code>position: absolute/fixed</code>、<code>float</code></td><td>脱离了普通流，通常不是你要的</td></tr>
        <tr><td>✅ 当代表达式</td><td><code>contain: layout</code> / <code>contain: paint</code></td><td>同时带来渲染性能收益</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 现代建议：</strong>既然 Flex/Grid 布局自带"父容器包住子项"的行为，
      <strong>能用 Flex/Grid 就不用浮动</strong>。只在必须用浮动时（如文字环绕图片）才需要关心 BFC。
      需要清浮动就用 <code>display: flow-root</code>，别名清楚还不裁剪内容。
    </div>

    <!-- ===== overflow ===== -->
    <h2 class="section-title">🌊 <code>overflow</code>：内容装不下时怎么办</h2>

    <table class="data-table">
      <thead>
        <tr><th>值</th><th>行为</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr><td><code>visible</code>（默认）</td><td>溢出到盒子外面，照样显示</td><td>需要元素"越界"时（如放大镜）</td></tr>
        <tr><td><code>hidden</code></td><td>裁掉溢出部分</td><td>配合 <code>border-radius</code> 做圆角裁剪、清除浮动（有副作用）</td></tr>
        <tr><td><code>scroll</code></td><td>总是显示滚动条</td><td>少见（滚动条常驻很丑）</td></tr>
        <tr><td><code>auto</code></td><td>需要时才显示滚动条</td><td>可滚动区域的首选</td></tr>
        <tr><td><code>clip</code></td><td>裁剪，且<strong>禁止滚动</strong>（现代值）</td><td>性能更好、语义更明确的裁剪</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ overflowDemo }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 一个真实踩坑：</strong>给容器加了 <code>overflow: hidden</code> 之后，
      里面绝对定位的下拉菜单 / tooltip 被裁掉了。
      解决：把下拉菜单挂到 <code>body</code> 上用 Portal（Vue 的 <code>&lt;Teleport&gt;</code>），
      或干脆不用 <code>overflow: hidden</code>，改用 <code>display: flow-root</code> 达到同样目的。
    </div>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>盒模型四层从里到外是 content / padding / border / margin；
      <code>box-sizing: border-box</code> 让 width 包含 padding 和 border，是项目标配；
      垂直 margin 会合并（相邻取大、父子穿透）；父元素高度塌陷用 BFC（首选 <code>flow-root</code>）解决。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const boxLayers = `/* 一个"看起来简单"的盒子 */
.card {
  width: 300px;              /* ← 到底指哪一层？取决于 box-sizing */
  height: 200px;
  padding: 20px;             /* 内边距：背景会画到这里 */
  border: 5px solid #2563eb; /* 边框：自己有颜色，也算尺寸 */
  margin: 24px;              /* 外边距：永远透明，只负责推别人 */
  background: #eff6ff;
}

/* 由内到外的四层（content-box 模式下，width 只算最里面那层）：
   ┌───────────────────────────────┐  ← margin 外边界（透明）
   │ ┌───────────────────────────┐ │  ← border 外边界
   │ │ ┌───────────────────────┐ │ │  ← padding 外边界
   │ │ │                       │ │ │
   │ │ │      content          │ │ │  ← width / height 描述的就是这一层
   │ │ │                       │ │ │
   │ │ └───────────────────────┘ │ │
   │ └───────────────────────────┘ │
   └───────────────────────────────┘

   实际占位宽度 = width + padding×2 + border×2 + margin×2
                = 300   + 40        + 10       + 48      = 398px   */`

const boxSizingDemo = `/* 未加全局设置时的经典 bug */
.sidebar {
  width: 300px;
  padding: 16px;
  border: 1px solid #e5e7eb;
}
/* 实际占宽 = 300 + 32 + 2 = 334px，和设计稿对不上 */

/* 两栏布局直接溢出 */
.layout { display: flex; }        /* 或者用 float，问题一样 */
.left  { width: 30%; padding: 16px; }
.right { width: 70%; padding: 16px; }
/* 30% + 16×2 + 70% + 16×2 > 100% → 换行/横向滚动条 */

/* ✅ 项目标配：全局 border-box */
*, *::before, *::after {
  box-sizing: border-box;
}

/* 现在 width 就是"最终占位宽度"，padding/border 都算在里面 */
.sidebar { width: 300px; padding: 16px; border: 1px solid #e5e7eb; }  /* 正好 300px */

/* 单独给某个元素换回 content-box（很少需要） */
.legacy { box-sizing: content-box; }`

const boxModelCalc = `// ===== 盒模型计算器：声明值 → 实际占位值 =====
function boxModel(opts) {
  var boxSizing = opts.boxSizing || 'content-box'
  var w = opts.width, h = opts.height
  var pt = opts.paddingTop || 0, pr = opts.paddingRight || 0
  var pb = opts.paddingBottom || 0, pl = opts.paddingLeft || 0
  var bt = opts.borderTop || 0, br = opts.borderRight || 0
  var bb = opts.borderBottom || 0, bl = opts.borderLeft || 0
  var mt = opts.marginTop || 0, mr = opts.marginRight || 0
  var mb = opts.marginBottom || 0, ml = opts.marginLeft || 0

  var padW = pl + pr, padH = pt + pb
  var borW = bl + br, borH = bt + bb
  var marW = ml + mr, marH = mt + mb

  var contentW, contentH
  if (boxSizing === 'border-box') {
    // width 包含 padding + border；内容区 = width - padding - border（不小于 0）
    contentW = Math.max(0, w - padW - borW)
    contentH = Math.max(0, h - padH - borH)
  } else {
    // width 只算内容区
    contentW = w
    contentH = h
  }
  var borderBoxW = contentW + padW + borW
  var borderBoxH = contentH + padH + borH
  return {
    contentW: contentW, contentH: contentH,
    paddingBoxW: contentW + padW, paddingBoxH: contentH + padH,
    borderBoxW: borderBoxW, borderBoxH: borderBoxH,
    marginBoxW: borderBoxW + marW, marginBoxH: borderBoxH + marH
  }
}

function report(title, opts) {
  var r = boxModel(opts)
  log('')
  log('=== ' + title + ' ===')
  log('  声明: width=' + opts.width + ' height=' + opts.height +
      '  padding=' + (opts.paddingLeft || 0) + '  border=' + (opts.borderLeft || 0) +
      '  margin=' + (opts.marginLeft || 0) + '  box-sizing=' + (opts.boxSizing || 'content-box'))
  log('  ┌ content 区      : ' + r.contentW + ' × ' + r.contentH)
  log('  ├ padding 盒      : ' + r.paddingBoxW + ' × ' + r.paddingBoxH)
  log('  ├ border 盒       : ' + r.borderBoxW + ' × ' + r.borderBoxH + '   ← 屏幕上的"实际占位"')
  log('  └ margin 盒       : ' + r.marginBoxW + ' × ' + r.marginBoxH + '   ← 连外边距一起算的占位')
  return r
}

log('设置：width=300 height=200 padding=20 border=5 margin=24')
var base = { width: 300, height: 200, paddingTop: 20, paddingRight: 20, paddingBottom: 20, paddingLeft: 20,
             borderTop: 5, borderRight: 5, borderBottom: 5, borderLeft: 5,
             marginTop: 24, marginRight: 24, marginBottom: 24, marginLeft: 24 }

var a = report('content-box（浏览器默认）', Object.assign({}, base, { boxSizing: 'content-box' }))
var b = report('border-box（项目标配）', Object.assign({}, base, { boxSizing: 'border-box' }))

log('')
log('两者相差 ' + (a.borderBoxW - b.borderBoxW) + 'px 宽 —— ')
log('用 content-box 时"300px 的卡片"其实占了 ' + a.borderBoxW + 'px，')
log('这就是两栏布局写成 30% + 70% 会溢出的原因。')

log('')
log('=== 边界情况：padding 之和超过声明宽度（border-box） ===')
var c = report('padding 40×2 + border 10×2 = 100 > width 80', {
  width: 80, height: 80, paddingLeft: 40, paddingRight: 40,
  borderLeft: 10, borderRight: 10, boxSizing: 'border-box'
})
log('')
log('内容区被压成 0（不会变负），但 border 盒反而膨胀到 ' + c.borderBoxW + 'px，')
log('也就是说：border-box 也不能保证"占位永远等于 width"，规范只保证内容区不小于 0。')

log('')
log('=== 两栏布局对比 ===')
;[['content-box', 'content-box'], ['border-box', 'border-box']].forEach(function (pair) {
  var left = boxModel({ width: 300, paddingLeft: 16, paddingRight: 16, boxSizing: pair[1] })
  var right = boxModel({ width: 700, paddingLeft: 16, paddingRight: 16, boxSizing: pair[1] })
  var total = left.borderBoxW + right.borderBoxW
  log('  ' + pair[0].padEnd(14) + ' 左=' + left.borderBoxW + 'px  右=' + right.borderBoxW +
      'px  合计=' + total + 'px  ' + (total > 1000 ? '❌ 溢出容器(1000px)' : '✅ 正好放下'))
})

log('')
logSuccess('结论：项目里统一 box-sizing: border-box，宽度计算才符合直觉。')`

const marginCollapseDemo = `/* ① 相邻兄弟：取较大者，不叠加 */
.a { margin-bottom: 30px; }
.b { margin-top: 20px; }
/* 实际间距 = max(30, 20) = 30px，不是 50px */

/* ② 父子穿透：父元素没有 padding/border，子元素的 margin-top 会穿出去 */
.parent { background: #f3f4f6; }        /* 注意：父元素被整体推下来了 */
.parent > .first { margin-top: 40px; }

/* 解法 A：给父元素一个"阻挡物" */
.parent { border-top: 1px solid transparent; }
/* 解法 B：给父元素加最小内边距 */
.parent { padding-top: 0.02px; }
/* 解法 C（推荐）：建立 BFC，margin 就出不去了 */
.parent { display: flow-root; }

/* ③ 负 margin：直接相加 */
.a { margin-bottom: -10px; }
.b { margin-top: 20px; }        /* 净间距 = 10px */

/* ④ 这些情况【不会】合并：
   - Flex / Grid 容器的子项之间
   - 建立了 BFC 的容器内部
   - 有 padding / border 隔开时
   - 浮动、绝对定位、inline-block 元素 */

/* ⑤ 现代替代：直接用 gap，彻底绕开 margin 合并 */
.stack {
  display: flex;
  flex-direction: column;
  gap: 20px;              /* 干净、可预测、不会合并 */
}`

const bfcDemo = `<!-- 高度塌陷：父元素里只有浮动子元素 -->
<div class="wrapper">
  <div class="float-box">浮动 1</div>
  <div class="float-box">浮动 2</div>
</div>

<style>
  .float-box { float: left; width: 120px; height: 100px; }

  /* ❌ 问题：.wrapper 高度算成 0，背景色看不见，下面的内容还会压上来 */
  .wrapper { background: #eff6ff; }

  /* ✅ 解法 1（推荐）：flow-root 建立 BFC，专门为这个场景而生 */
  .wrapper { display: flow-root; }

  /* ⚠️ 解法 2：overflow 也能建立 BFC，但会裁剪溢出内容 */
  .wrapper { overflow: hidden; }

  /* ⚠️ 解法 3：伪元素清除浮动（BFC 之前的经典写法，现在基本不需要了） */
  .wrapper::after {
    content: "";
    display: block;
    clear: both;
  }

  /* ✅ 解法 4（现代正统）：改用 Flex，根本不会有浮动 */
  .wrapper { display: flex; gap: 12px; }
</style>

/* 顺带一提：BFC 还能解决另一个问题 —— 阻止元素被浮动"环绕" */
.article-text { overflow: hidden; }   /* 让文字区域自己成为一个 BFC，不再绕图 */`

const overflowDemo = `/* 圆角裁剪：overflow: hidden 最常见的正当用途 */
.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  overflow: hidden;        /* 让里面的 <img> 也被裁成圆 */
}

/* 单行文本溢出省略：三个属性缺一不可 */
.ellipsis {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* 多行文本省略（-webkit-line-clamp） */
.clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;      /* 最多显示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 可滚动区域 */
.scroll-area {
  max-height: 320px;
  overflow-y: auto;
  overscroll-behavior: contain;   /* 滚到底不要"传染"给页面 */
}

/* ⚠️ 踩坑：overflow: hidden 会裁掉绝对定位的下拉菜单 */
.dropdown-wrap { overflow: hidden; }
.dropdown { position: absolute; top: 100%; }   /* ← 被裁掉了！ */

/* 解法：用 Teleport 把浮层挂到 body */
/* <Teleport to="body"><div class="dropdown">…</div></Teleport> */`
</script>
