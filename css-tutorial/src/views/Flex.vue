<template>
  <div>
    <h1 class="page-title">Flexbox 布局</h1>
    <p class="page-subtitle">一维排布的默认答案 —— 把"主轴、flex:1、对齐"三件事彻底搞懂</p>

    <h1 class="page-title">Flexbox 布局</h1>
    <p class="page-subtitle">一维排布的默认答案 —— 把"主轴、<code>flex: 1</code>、对齐"三件事彻底搞懂</p>

    <div class="highlight-box">
      <strong>Flex 的核心心智模型：</strong>容器把子项排成<strong>一条线</strong>（叫<strong>主轴</strong>），
      然后做三件事：<strong>① 决定每个子项的基础尺寸</strong>（<code>flex-basis</code>）→
      <strong>② 把多余或不足的空间分给它们</strong>（<code>grow</code> / <code>shrink</code>）→
      <strong>③ 在主轴和交叉轴上对齐</strong>（<code>justify-content</code> / <code>align-*</code>）。
      90% 的 Flex 困惑，都来自"主轴是哪条"和"空间怎么分"这两点没对齐。
    </div>

    <!-- ===== 主轴 ===== -->
    <h2 class="section-title">🧭 第一步：谁是主轴</h2>
    <div class="section-content">
      <p><code>flex-direction</code> 决定主轴方向，而<strong>所有对齐属性都是相对主轴命名的</strong>。
      所以"<code>justify-content</code> 是水平还是垂直"没有固定答案——取决于主轴。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th><code>flex-direction</code></th><th>主轴</th><th>交叉轴</th><th><code>justify-content</code> 控制</th><th><code>align-items</code> 控制</th></tr>
      </thead>
      <tbody>
        <tr><td><code>row</code>（默认）</td><td>水平 →</td><td>垂直 ↓</td><td>水平对齐</td><td>垂直对齐</td></tr>
        <tr><td><code>column</code></td><td>垂直 ↓</td><td>水平 →</td><td><strong>垂直对齐</strong></td><td><strong>水平对齐</strong></td></tr>
        <tr><td><code>row-reverse</code></td><td>水平 ←</td><td>垂直 ↓</td><td>反向水平</td><td>垂直对齐</td></tr>
        <tr><td><code>column-reverse</code></td><td>垂直 ↑</td><td>水平 →</td><td>反向垂直</td><td>水平对齐</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 最常见的误区：</strong>在 <code>flex-direction: column</code> 的容器上写
      <code>justify-content: center</code> 想"水平居中"——其实是<strong>垂直居中</strong>。
      column 布局里水平居中要用 <code>align-items: center</code>。
      <strong>报出"主轴是谁"再选属性，就不会错。</strong>
    </div>

    <!-- ===== 对齐属性 ===== -->
    <h2 class="section-title">📏 对齐三兄弟：<code>justify-content</code> / <code>align-items</code> / <code>align-content</code></h2>

    <table class="data-table">
      <thead>
        <tr><th>属性</th><th>作用于</th><th>常用值</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>justify-content</code></td>
          <td><strong>主轴</strong>上，所有子项作为一组如何分布</td>
          <td><code>flex-start</code> · <code>center</code> · <code>flex-end</code> · <code>space-between</code> · <code>space-around</code> · <code>space-evenly</code></td>
        </tr>
        <tr>
          <td><code>align-items</code></td>
          <td><strong>交叉轴</strong>上，每个子项自己如何对齐（单行）</td>
          <td><code>stretch</code>（默认）· <code>flex-start</code> · <code>center</code> · <code>flex-end</code> · <code>baseline</code></td>
        </tr>
        <tr>
          <td><code>align-content</code></td>
          <td><strong>交叉轴</strong>上，<strong>多行之间</strong>如何分布（只在 <code>flex-wrap: wrap</code> 且换行后有效）</td>
          <td>与 <code>justify-content</code> 同名的那组值</td>
        </tr>
        <tr>
          <td><code>align-self</code></td>
          <td>写在<strong>子项</strong>上，覆盖容器的 <code>align-items</code></td>
          <td>同上那组值</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 <code>align-items</code> 的默认值是 <code>stretch</code>（拉伸），不是 <code>flex-start</code>。</strong>
      所以父容器高度 300px、子项没写高度时，子项会被拉成 300px 高——很多人以为"flex 子项默认顶对齐"，其实是被拉伸了。
      想做"内容多高就多高"，显式写 <code>align-items: flex-start</code> 或给子项 <code>align-self: flex-start</code>。
    </div>

    <!-- ===== flex 简写 ===== -->
    <h2 class="section-title">⚖️ <code>flex</code> 简写：<code>grow</code> / <code>shrink</code> / <code>basis</code></h2>
    <div class="section-content">
      <p><code>flex: &lt;grow&gt; &lt;shrink&gt; &lt;basis&gt;</code>，默认值是 <code>0 1 auto</code>。日常最常用的几个简写：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>简写</th><th>展开为</th><th>行为</th><th>用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>flex: 1</code></td><td><code>1 1 0%</code></td><td>可以长大、可以缩小、<strong>基础尺寸按 0 算</strong></td><td>✅ <strong>等分剩余空间</strong>（最常用）</td></tr>
        <tr><td><code>flex: auto</code></td><td><code>1 1 auto</code></td><td>可以长大、可以缩小、基础尺寸按<strong>内容宽</strong>算</td><td>按内容分配剩余空间</td></tr>
        <tr><td><code>flex: none</code></td><td><code>0 0 auto</code></td><td>不长大、不缩小，按内容宽度</td><td>固定宽度侧栏、图标按钮</td></tr>
        <tr><td><code>flex: 0 1 auto</code>（默认）</td><td>同上</td><td>不长大，空间不够会缩</td><td>默认行为</td></tr>
        <tr><td><code>flex: 2</code></td><td><code>2 1 0%</code></td><td>按比例拿 2 份</td><td><code>flex: 1</code> 和 <code>flex: 2</code> 混用做 1:2 分栏</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ <code>flex: 1</code> 与 <code>flex: auto</code> 的关键差别在 <code>basis</code>：</strong>
      <code>flex: 1</code> 的 basis 是 <code>0%</code>，所有子项<strong>从零开始等分</strong>，
      所以"一长一短两段文字"也会被分成完全相同的宽度；
      <code>flex: auto</code> 的 basis 是 <code>auto</code>（内容宽），
      所以内容长的分到更多。<strong>要真正等宽就用 <code>flex: 1</code>；要按内容比例就用 <code>flex: auto</code>。</strong>
      <br/><br/>
      还有一条容易忽略的：<code>flex: 1</code> 展开后的 <code>flex-basis: 0%</code> 会<strong>覆盖</strong>你写的 <code>width</code>。
      想让 <code>width</code> 生效，就写 <code>flex: 1 1 auto</code>。
    </div>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧮 可运行：Flex 空间分配算法</h2>
    <div class="section-content">
      <p>下面这段代码实现了 Flex 的核心算法：<strong>按 basis 定基础尺寸 → 空间有富余就按 grow 分 → 空间不够就按 shrink × basis 加权压缩</strong>。
      它把每一步都打印出来，你可以直接看到"为什么这个盒子最后是 250px"。</p>
    </div>

    <CodeRunner :initial-code="flexEngine" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>第二组例子里两个子项 <code>flex: 1</code> 和 <code>flex: 2</code>，
      容器 600px、gap 20px → 可分空间 580px → 按 1:2 分成 193.3 和 386.7。
      <strong>grow 分的是"减去 basis 之后的剩余空间"</strong>，不是容器总宽。
    </div>

    <!-- ===== min-width: auto 陷阱 ===== -->
    <h2 class="section-title">🕳️ 最大的坑：<code>min-width: auto</code></h2>
    <div class="section-content">
      <p>Flex 子项的 <code>min-width</code> 默认值是 <code>auto</code>，
      意思是"<strong>不能小于内容的 min-content 宽度</strong>"。
      于是当子项里有长文本、长 URL、或者 <code>white-space: nowrap</code> 时，
      它<strong>拒绝收缩</strong>，直接把容器撑破——这就是"flex 布局溢出、出现横向滚动条"的根本原因。</p>
    </div>

    <pre class="code-block">{{ minWidthTrap }}</pre>

    <div class="highlight-box error">
      <strong>❌ 症状与解法：</strong>
      <strong>症状：</strong>左侧 <code>flex: 1</code> 的内容区里有长文本，导致整个页面出现横向滚动条；
      给子项写 <code>overflow: hidden</code> 也没用。
      <br/>
      <strong>解法：</strong>给那个子项加 <code>min-width: 0</code>（column 方向则是 <code>min-height: 0</code>）。
      这一行是 Flex 布局里最重要的"咒语"，几乎所有溢出问题都和它有关。
    </div>

    <!-- ===== 高频套路 ===== -->
    <h2 class="section-title">🍳 Flex 高频套路（可以直接抄）</h2>

    <pre class="code-block">{{ flexRecipes }}</pre>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      <strong>①</strong> 先判断主轴（<code>flex-direction</code>），再选对齐属性；
      <strong>②</strong> 等宽用 <code>flex: 1</code>，按内容用 <code>flex: auto</code>，固定用 <code>flex: none</code>；
      <strong>③</strong> 遇到溢出先想 <code>min-width: 0</code>；
      <strong>④</strong> 用 <code>gap</code> 代替给子项写 margin——不用处理"最后一个不要 margin"。
      下一章 Grid 会解决 Flex 做不到的<strong>二维</strong>问题。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const minWidthTrap = `<!-- 经典两栏：左侧自适应，右侧固定 240px -->
<div class="layout">
  <main class="content">
    <p>一段很长很长很长很长很长很长很长很长很长很长很长的文字……</p>
  </main>
  <aside class="sidebar">侧栏</aside>
</div>

<style>
  .layout { display: flex; gap: 16px; }
  .content { flex: 1; }            /* 期望：占满剩余空间，并能收缩 */
  .sidebar { flex: none; width: 240px; }

  /* ❌ 问题：.content 的 min-width 默认是 auto，
     长文本（或 nowrap、长 URL、宽表格）会拒绝收缩，把容器撑破 */

  /* ✅ 解法：允许它缩到比内容更窄 */
  .content { flex: 1; min-width: 0; }

  /* 如果内容本身需要截断，再配合溢出处理 */
  .content p {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>

/* 同理，column 方向的溢出用 min-height: 0 */
.scroll-col { display: flex; flex-direction: column; height: 100vh; }
.scroll-col > .body { flex: 1; min-height: 0; overflow-y: auto; }

/* 长 URL / 代码块不换行的情况，也可以从根上解决 */
.prose { overflow-wrap: anywhere; }   /* 允许在任意位置断行 */`

const flexRecipes = `/* ① 完美居中（一行搞定） */
.center { display: flex; align-items: center; justify-content: center; }

/* ② 两端对齐的导航栏：中间自动撑开 */
.navbar { display: flex; align-items: center; gap: 16px; }
.navbar .spacer { flex: 1; }              /* 或者给右侧那组加 margin-left: auto */

/* ③ 圣杯 / 三栏：左右固定，中间自适应 */
.holy-grail { display: flex; gap: 16px; }
.holy-grail .left, .holy-grail .right { flex: none; width: 200px; }
.holy-grail .main { flex: 1; min-width: 0; }

/* ④ 移动端优先的三栏：窄屏换行 */
.layout { display: flex; flex-wrap: wrap; gap: 16px; }
.layout .main { flex: 1 1 320px; }        /* basis 320px：够宽就并排，不够就换行 */
.layout .side { flex: 1 1 200px; }

/* ⑤ 卡片等宽网格（用 flex 实现）：让每行数量随宽度变化 */
.cards { display: flex; flex-wrap: wrap; gap: 16px; }
.cards > * { flex: 1 1 240px; }           /* 每张卡最小 240px，剩余空间平分 */

/* ⑥ 表单行：label 固定，input 撑满 */
.field { display: flex; align-items: center; gap: 8px; }
.field label { flex: none; width: 80px; text-align: right; }
.field input { flex: 1; min-width: 0; }

/* ⑦ 垂直列表 + 底部固定操作区 */
.panel { display: flex; flex-direction: column; max-height: 80vh; }
.panel .list { flex: 1; min-height: 0; overflow-y: auto; }
.panel .actions { flex: none; padding: 12px; border-top: 1px solid #e5e7eb; }

/* ⑧ 图标与文字基线对齐 */
.icon-text { display: flex; align-items: center; gap: 6px; }

/* ⑨ 用 gap 而不是 margin —— 不用处理最后一个元素 */
.tags { display: flex; flex-wrap: wrap; gap: 8px; }
/* 对比老写法：.tags > * + * { margin-left: 8px } 换行后会错乱 */`

const flexEngine = `// ===== Flex 主轴空间分配算法（教学实现，忽略 min/max 约束） =====
function flexLayout(items, containerSize, gap) {
  gap = gap || 0
  var n = items.length
  var gaps = n > 1 ? gap * (n - 1) : 0
  var available = containerSize - gaps

  function basisOf(it) {
    if (it.basis !== undefined) return it.basis
    if (it.width !== undefined) return it.width
    return it.content !== undefined ? it.content : 0
  }

  var base = items.map(basisOf)
  var totalBase = base.reduce(function (a, b) { return a + b }, 0)
  var free = available - totalBase

  log('容器 ' + containerSize + 'px  |  gap ' + gap + 'px × ' + (n - 1) + ' = ' + gaps + 'px')
  log('可用空间 = ' + containerSize + ' - ' + gaps + ' = ' + available + 'px')
  log('各子项 basis: ' + items.map(function (it, i) {
    return it.name + '=' + base[i]
  }).join(', ') + '   合计 ' + totalBase + 'px')
  log('剩余空间 free = ' + available + ' - ' + totalBase + ' = ' + free + 'px')
  log('')

  var sizes = base.slice()

  if (free > 0) {
    // ① 富余：只有 grow > 0 的子项参与分配
    var growSum = items.reduce(function (a, it) { return a + (it.grow || 0) }, 0)
    if (growSum <= 0) {
      log('所有子项 grow 都是 0 → 不分配，靠 justify-content 处理剩余 ' + free + 'px 空白')
    } else {
      log('按 grow 分配剩余空间（grow 合计 = ' + growSum + '）：')
      items.forEach(function (it, i) {
        if (!it.grow) { log('  ' + it.name + '  grow=0 → 保持 ' + sizes[i] + 'px'); return }
        var add = free * it.grow / growSum
        sizes[i] += add
        log('  ' + it.name + '  grow=' + it.grow + ' → ' + base[i] + ' + ' + free + '×' +
            it.grow + '/' + growSum + ' = ' + sizes[i].toFixed(2) + 'px')
      })
    }
  } else if (free < 0) {
    // ② 不足：只有 shrink > 0 的子项参与压缩，按 shrink × basis 加权
    var scaled = items.map(function (it, i) { return (it.shrink || 0) * base[i] })
    var sum = scaled.reduce(function (a, b) { return a + b }, 0)
    if (sum <= 0) {
      log('所有子项 shrink 都是 0 → 拒绝压缩，内容会溢出 ' + Math.abs(free) + 'px')
    } else {
      log('空间不足，按 shrink × basis 加权压缩（合计权 = ' + sum + '）：')
      items.forEach(function (it, i) {
        var w = scaled[i] / sum
        var minus = Math.abs(free) * w
        sizes[i] = base[i] - minus
        log('  ' + it.name + '  权=' + (it.shrink || 0) + '×' + base[i] + '=' + scaled[i] +
            ' → ' + base[i] + ' - ' + Math.abs(free) + '×' + w.toFixed(4) + ' = ' +
            sizes[i].toFixed(2) + 'px')
      })
    }
  } else {
    log('空间刚好，谁都不用动')
  }

  log('')
  var total = sizes.reduce(function (a, b) { return a + b }, 0) + gaps
  log('最终尺寸: ' + items.map(function (it, i) {
    return it.name + '=' + sizes[i].toFixed(1) + 'px'
  }).join(', '))
  log('占位合计 ' + total.toFixed(1) + 'px  (容器 ' + containerSize + 'px)')
  return sizes
}

log('══════ 例 1：三个子项 flex: 1，等分容器 600px ══════')
flexLayout([
  { name: 'A', grow: 1, shrink: 1, basis: 0, content: 100 },
  { name: 'B', grow: 1, shrink: 1, basis: 0, content: 50 },
  { name: 'C', grow: 1, shrink: 1, basis: 0, content: 200 }
], 600, 0)
log('')
log('💡 basis=0 意味着"内容多长都不管，先当作 0"，所以三项完全等宽 200px。')
log('   这就是 flex:1 能做出"真等宽"的原因。')

log('')
log('══════ 例 2：flex: 1 与 flex: 2，容器 600px + gap 20px ══════')
flexLayout([
  { name: 'A(flex:1)', grow: 1, shrink: 1, basis: 0 },
  { name: 'B(flex:2)', grow: 2, shrink: 1, basis: 0 }
], 600, 20)
log('')
log('💡 grow 分的是"减掉 basis 之后的剩余空间"，比例 1:2 → 193.3 : 386.7。')

log('')
log('══════ 例 3：内容超宽，shrink 加权压缩 ══════')
flexLayout([
  { name: 'A(width 400)', grow: 0, shrink: 1, width: 400 },
  { name: 'B(width 400)', grow: 0, shrink: 1, width: 400 }
], 600, 0)
log('')
log('💡 缺 200px，两者 basis 相同所以各让 100px，最终都是 300px。')
log('   如果 B 的 shrink 改成 2，B 会让 2/3（133.3px），A 只让 1/3（66.7px）。')

log('')
log('══════ 例 4：flex: none 的固定侧栏 + flex: 1 的内容区 ══════')
flexLayout([
  { name: '侧栏(flex:none)', grow: 0, shrink: 0, basis: 240 },
  { name: '内容(flex:1)', grow: 1, shrink: 1, basis: 0 }
], 1000, 16)
log('')
logSuccess('规则总结：free>0 按 grow 分；free<0 按 shrink×basis 加权压；grow/shrink 为 0 就不参与。')`
</script>
