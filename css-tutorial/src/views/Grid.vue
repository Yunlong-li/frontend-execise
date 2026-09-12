<template>
  <div>
    <h1 class="page-title">Grid 布局</h1>
    <p class="page-subtitle">二维布局的正解 —— 行和列同时控制，布局终于可以"画出来"</p>

    <h1 class="page-title">Grid 布局</h1>
    <p class="page-subtitle">二维布局的正解 —— 行和列同时控制，布局终于可以"画出来"</p>

    <div class="highlight-box">
      <strong>Flex 与 Grid 的分工：</strong>
      <strong>Flex 是"一维"</strong>——内容决定怎么排，容器只负责沿一条线分配空间（内容驱动）。
      <strong>Grid 是"二维"</strong>——你先定义好骨架（几行几列），再往里放东西（布局驱动）。
      所以：<strong>导航栏、标签列表、纵向列表用 Flex；整页骨架、卡片网格、仪表盘用 Grid。</strong>
      两者不是替代关系，Grid 容器里的某个格子内部照样可以是 Flex。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>维度</th><th>选谁</th><th>典型场景</th></tr>
      </thead>
      <tbody>
        <tr><td>一行/一列的排列与对齐</td><td><strong>Flex</strong></td><td>导航栏、按钮组、表单行、标签云</td></tr>
        <tr><td>行列都要对齐</td><td><strong>Grid</strong></td><td>整页布局、卡片网格、后台仪表盘、图片墙</td></tr>
        <tr><td>内容长度差异大、想按内容自适应</td><td><strong>Flex</strong></td><td>聊天气泡、标签</td></tr>
        <tr><td>列要严格对齐（如表单标签列）</td><td><strong>Grid</strong></td><td>表单、数据面板</td></tr>
      </tbody>
    </table>

    <!-- ===== 基本语法 ===== -->
    <h2 class="section-title">🧱 基本骨架：先划线，再定位</h2>
    <div class="section-content">
      <p>Grid 的心智模型是<strong>线（line）+ 轨道（track）+ 单元格（cell）</strong>。
      线号<strong>从 1 开始</strong>，从左到右、从上到下数，所以 N 列有 N+1 条列线。</p>
    </div>

    <pre class="code-block">{{ gridBasics }}</pre>

    <div class="highlight-box">
      <strong>💡 <code>1 / 3</code> 是"线号"不是"数量"：</strong>
      <code>grid-column: 1 / 3</code> 表示"从第 1 条列线到第 3 条列线"，跨 <strong>2 列</strong>。
      写成 <code>span 2</code> 更不容易错：<code>grid-column: span 2</code>（"跨 2 列"）。
      负数线号从右往左数：<code>-1</code> 永远是最右边那条线。
    </div>

    <!-- ===== repeat / minmax / fr ===== -->
    <h2 class="section-title">🔁 <code>repeat()</code> / <code>minmax()</code> / <code>fr</code></h2>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>含义</th></tr>
      </thead>
      <tbody>
        <tr><td><code>repeat(3, 1fr)</code></td><td>重复 3 次 <code>1fr</code> → 三等分</td></tr>
        <tr><td><code>repeat(auto-fill, minmax(200px, 1fr))</code></td><td><strong>能塞几列就塞几列</strong>，每列至少 200px，剩余空间平分</td></tr>
        <tr><td><code>repeat(auto-fit, minmax(200px, 1fr))</code></td><td>同上，但<strong>多余的空轨道会被"收掉"</strong>，最后一个元素会拉伸</td></tr>
        <tr><td><code>minmax(200px, 1fr)</code></td><td>轨道最小 200px、最大按剩余空间分</td></tr>
        <tr><td><code>1fr</code></td><td>剩余空间的 1 份；<code>2fr</code> 就是 2 份</td></tr>
        <tr><td><code>fr</code> 的"陷阱"</td><td><code>1fr</code> 隐含 <code>minmax(auto, 1fr)</code>，<strong>auto 最小值 = 内容最小宽度</strong>，内容太宽时轨道会被撑开——要严格等分写 <code>minmax(0, 1fr)</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ <code>auto-fill</code> vs <code>auto-fit</code>：</strong>
      <strong><code>auto-fill</code></strong>：容器宽 1000px、每列最小 200px → 生成 5 条轨道；
      如果只有 3 个元素，<strong>剩下 2 条空轨道保留</strong>，所以 3 个元素挤在左边，右边留白。
      <br/>
      <strong><code>auto-fit</code></strong>：同样 5 条轨道，但空轨道会被合并，
      于是 3 个元素<strong>拉伸铺满整行</strong>。
      <br/>
      <strong>口诀：想让卡片"铺满"用 <code>auto-fit</code>；想让卡片保持固定列宽、不满就不满，用 <code>auto-fill</code>。</strong>
    </div>

    <pre class="code-block">{{ responsiveGrid }}</pre>

    <!-- ===== 可运行 ===== -->
    <h2 class="section-title">🧮 可运行：Grid 轨道求解 + auto-fill/auto-fit 对比</h2>
    <div class="section-content">
      <p>下面这段代码实现了 Grid 的轨道尺寸计算：<strong>展开 repeat() → 处理 minmax 与 fr → 分配剩余空间</strong>，
      并直观对比 <code>auto-fill</code> 和 <code>auto-fit</code> 在"元素不满一行"时的差别。</p>
    </div>

    <CodeRunner :initial-code="gridEngine" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong><code>repeat(3, 1fr)</code> 在 900px 容器 + 20px gap 下，
      每列 = (900 − 40) / 3 = 286.67px。
      <strong>gap 是先从容器宽度里扣掉的</strong>，再分给 fr——这一点和 Flex 一样。
    </div>

    <!-- ===== 命名区域 ===== -->
    <h2 class="section-title">🗺️ <code>grid-template-areas</code>：用"画图"的方式写布局</h2>
    <div class="section-content">
      <p>这是 Grid 最优雅的特性：布局直接在 CSS 里"画"出来，一眼就能看懂，改结构也只改这张图。</p>
    </div>

    <pre class="code-block">{{ areasDemo }}</pre>

    <div class="highlight-box">
      <strong>💡 为什么这个特性值得用？</strong>
      <strong>①</strong> 布局代码<strong>自解释</strong>，产品/设计师也能看懂；
      <strong>②</strong> 响应式改造只需<strong>重画一次网格</strong>（比如把三栏改成两行），不用改任何 HTML；
      <strong>③</strong> 配合 <code>grid-template-areas: none</code> 可以随时"关掉"布局。
      唯一要求：<code>grid-area</code> 的名字不能和字符串里的名字冲突（用 <code>-</code> 分隔更安全）。
    </div>

    <!-- ===== 定位与对齐 ===== -->
    <h2 class="section-title">🎯 子项定位与对齐</h2>

    <table class="data-table">
      <thead>
        <tr><th>需求</th><th>写法</th></tr>
      </thead>
      <tbody>
        <tr><td>跨 2 列</td><td><code>grid-column: span 2</code></td></tr>
        <tr><td>从第 2 条线到第 4 条线</td><td><code>grid-column: 2 / 4</code></td></tr>
        <tr><td>从第 2 条线开始跨 3 列</td><td><code>grid-column: 2 / span 3</code></td></tr>
        <tr><td>占据到最后一条线</td><td><code>grid-column: 2 / -1</code></td></tr>
        <tr><td>放进命名区域</td><td><code>grid-area: header</code></td></tr>
        <tr><td>容器内所有格子对齐</td><td><code>justify-items</code> / <code>align-items</code>（默认 <code>stretch</code>）</td></tr>
        <tr><td>轨道之间分布</td><td><code>justify-content</code> / <code>align-content</code>（轨道总宽小于容器时才有意义）</td></tr>
        <tr><td>单个子项覆盖对齐</td><td><code>justify-self</code> / <code>align-self</code></td></tr>
        <tr><td>间距</td><td><code>gap: 16px</code> 或 <code>gap: 16px 24px</code>（行 列）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 自动放置（auto-placement）的"坑"：</strong>
      不指定位置时，Grid 会按<strong>行优先</strong>依次填空。
      一旦你给某个子项指定了位置，光标会移动，后面的子项可能被挤到意外的地方。
      想精确控制就用 <code>grid-area</code> 全部显式指定；想让它自动排，就别混着写。
      另外 <code>grid-auto-flow: dense</code> 会让小格子"回填"空洞，视觉更紧凑但<strong>会打乱 DOM 顺序</strong>（无障碍不友好，慎用）。
    </div>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>
      <strong>①</strong> 先想清楚是"内容驱动"（Flex）还是"骨架驱动"（Grid）；
      <strong>②</strong> 列宽用 <code>repeat(auto-fit, minmax(240px, 1fr))</code> 一行搞定响应式卡片墙；
      <strong>③</strong> 整页布局用 <code>grid-template-areas</code>，可读性拉满；
      <strong>④</strong> 需要严格等分时写 <code>minmax(0, 1fr)</code> 防止内容撑破。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const gridBasics = `/* ① 定义骨架：3 列等宽，行高自动 */
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);   /* 三条等宽列轨道 */
  gap: 16px;                                /* 行、列间距都是 16px（老写法 grid-gap） */
}

/* ② 子项定位：用线号或 span */
.item-a {
  grid-column: 1 / 3;      /* 第 1 条线 → 第 3 条线，跨 2 列 */
  grid-row: 1 / 2;         /* 第 1 行 */
}
.item-b {
  grid-column: span 2;     /* 跨 2 列（推荐，不用数线号） */
}

/* ③ 混合轨道：固定 + 弹性 + 内容自适应 */
.layout {
  display: grid;
  grid-template-columns: 200px 1fr minmax(150px, auto);
  grid-template-rows: auto 1fr auto;   /* 头 自动 / 体 撑满 / 脚 自动 */
  min-height: 100vh;
}

/* ④ 线号图示（3 列 2 行）：
      列线 1     列线 2     列线 3     列线 4
        │          │          │          │
  行线1 ├──────────┼──────────┼──────────┤
        │  (1,1)   │  (2,1)   │  (3,1)   │
  行线2 ├──────────┼──────────┼──────────┤
        │  (1,2)   │  (2,2)   │  (3,2)   │
  行线3 ├──────────┼──────────┼──────────┤

  grid-column: 1 / 3  → 占 (1,1) 和 (2,1)
  grid-column: 2 / -1 → 从第 2 条线一直到最右（-1 表示最后一条线） */`

const responsiveGrid = `/* ✅ 一行实现"响应式卡片墙"——不需要任何媒体查询 */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}
/* 容器宽 1000px 时：
     1000 / (240 + 20) ≈ 3.8 → 放 3 列，剩余空间平分给 3 列
   容器宽 600px 时：
     600 / 260 ≈ 2.3 → 放 2 列
   容器宽 300px 时：1 列 */

/* auto-fill：保留空轨道 → 元素不满一行时"留在左边、保持列宽" */
.grid-fill { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }

/* auto-fit：收掉空轨道 → 元素不满一行时"被拉伸铺满" */
.grid-fit { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }

/* ⚠️ 严格等分要用 minmax(0, 1fr)，否则长内容会把轨道撑开 */
.equal-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));   /* 而不是 repeat(3, 1fr) */
}

/* 经典后台三栏：侧边栏固定、内容弹性、右侧栏固定，中间区域分上下两行 */
.admin {
  display: grid;
  grid-template-columns: 220px 1fr 280px;
  grid-template-rows: 64px 1fr;
  grid-template-areas:
    "sidebar header  header"
    "sidebar content aside";
  gap: 16px;
  min-height: 100vh;
}
@media (max-width: 1024px) {
  .admin {
    grid-template-columns: 220px 1fr;
    grid-template-areas:
      "sidebar header"
      "sidebar content"
      "sidebar aside";
  }
}`

const areasDemo = `<div class="page">
  <header>头部</header>
  <nav>导航</nav>
  <main>内容</main>
  <aside>侧栏</aside>
  <footer>页脚</footer>
</div>

<style>
  .page {
    display: grid;
    grid-template-columns: 200px 1fr 240px;
    grid-template-rows: 64px 1fr 56px;
    gap: 12px;
    min-height: 100vh;

    /* 用"画图"的方式描述布局：每个字符串是一行，每个单词是一列的格子 */
    grid-template-areas:
      "header  header  header"
      "nav     main    aside"
      "footer  footer  footer";
  }

  /* 把元素"放进"图里对应的名字 */
  header { grid-area: header; }
  nav    { grid-area: nav; }
  main   { grid-area: main; }
  aside  { grid-area: aside; }
  footer { grid-area: footer; }

  /* 响应式：窄屏时重画一次网格就够了，HTML 完全不用动 */
  @media (max-width: 768px) {
    .page {
      grid-template-columns: 1fr;
      grid-template-rows: 56px auto 1fr auto 48px;
      grid-template-areas:
        "header"
        "nav"
        "main"
        "aside"
        "footer";
    }
  }
</style>

/* 想用 . 表示"这个格子留空" */
/* grid-template-areas:
     "header header"
     "main   ."        ← 右下角留空
     "footer footer";  */`

const gridEngine = `// ===== Grid 轨道求解 + auto-fill/auto-fit 对比 =====

// 顶层按空格切分（跳过 () 内部），否则 "minmax(200px, 1fr)" 会被切开
function splitTopLevel(str, sep) {
  var isSep = sep
    ? function (ch) { return ch === sep }
    : function (ch) { return /\\s/.test(ch) }
  var out = [], buf = '', depth = 0
  for (var i = 0; i < str.length; i++) {
    var ch = str[i]
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (depth === 0 && isSep(ch)) {
      if (buf) out.push(buf)
      buf = ''
      continue
    }
    buf += ch
  }
  if (buf) out.push(buf)
  return out
}

// ---------- 解析工具：支持嵌套括号 ----------
// 从 str[openIdx]（必须是 '('）开始找配对的 ')'
function matchParen(str, openIdx) {
  var depth = 0
  for (var i = openIdx; i < str.length; i++) {
    if (str[i] === '(') depth++
    else if (str[i] === ')') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}
// 拆函数调用：name '(' args ')' → { name, args }
// 注意 repeat(auto-fit, minmax(240px, 1fr)) 里 minmax 的括号必须一起带上，
// 用正则 [^)]+ 会在第一个 ')' 处提前截断 —— 这是本演示最容易踩的坑。
function unwrapFunction(str) {
  str = str.trim()
  var open = str.indexOf('(')
  if (open < 0 || str[str.length - 1] !== ')') return null
  var close = matchParen(str, open)
  if (close !== str.length - 1) return null
  return { name: str.slice(0, open).trim(), args: splitTopLevel(str.slice(open + 1, close), ',') }
}

// 把 "repeat(3, 1fr)" / "repeat(auto-fit, minmax(240px, 1fr))" 展开成轨道数组
function expandTracks(template, containerSize) {
  var tracks = []
  splitTopLevel(template).forEach(function (token) {
    var fn = unwrapFunction(token)
    if (!fn || fn.name !== 'repeat') { tracks.push(token); return }

    var count = fn.args[0]
    // 第二个参数可能是多个轨道，如 repeat(2, 100px 1fr)
    var innerTracks = fn.args.slice(1)
    if (!count || innerTracks.length === 0) { tracks.push(token); return }

    if (count === 'auto-fill' || count === 'auto-fit') {
      var spec = unwrapFunction(innerTracks[0])
      var min = 100, maxPart = '1fr'
      if (spec && spec.name === 'minmax') {
        var lo = spec.args[0], hi = spec.args[1]
        min = /px$/.test(lo) ? parseFloat(lo) : 100
        maxPart = hi
      }
      var GAP = 20
      var n = Math.max(1, Math.floor((containerSize + GAP) / (min + GAP)))
      // 校验：n 条轨道 + (n-1) 个 gap 必须放得下
      while (n > 1 && n * min + (n - 1) * GAP > containerSize) n--
      for (var i = 0; i < n; i++) tracks.push('minmax(' + min + 'px, ' + String(maxPart).trim() + ')')
      return
    }

    var times = Number(count)
    if (!isFinite(times) || times < 1) { tracks.push(token); return }
    for (var j = 0; j < times; j++) {
      for (var k = 0; k < innerTracks.length; k++) tracks.push(innerTracks[k])
    }
  })
  return { tracks: tracks, mode: null }
}

// 解一条轨道的尺寸：px / % / fr / auto / minmax()
// 采用规范的两步走简化版：① 先用最小值定基础尺寸 ② 把剩余空间分给 fr 轨道，
// 分的过程中如果某条轨道要先撞到 max 上限，就先把它"冻结"，剩下的继续分。
function parseTrack(token) {
  var uf = unwrapFunction(token)
  if (uf && uf.name === 'minmax') {
    var lo = uf.args[0].trim(), hi = uf.args[1].trim()
    return { raw: token, lo: lo, hi: hi, isMinmax: true }
  }
  return { raw: token, lo: token, hi: token, isMinmax: false }
}

function lengthToPx(v, containerSize) {
  if (/px$/.test(v)) return parseFloat(v)
  if (/%$/.test(v)) return parseFloat(v) / 100 * containerSize
  return null            // fr / auto 交给后面算
}

function solveTracks(tracks, containerSize, gap) {
  var n = tracks.length
  var gaps = n > 1 ? gap * (n - 1) : 0
  var available = containerSize - gaps
  var parsed = tracks.map(parseTrack)

  // ① 基础尺寸：px / % 直接定；min 是 px 的按 min；其余 0
  var base = parsed.map(function (t) {
    var fixed = lengthToPx(t.hi, containerSize)
    if (fixed !== null) return fixed
    if (t.isMinmax) {
      var lo = lengthToPx(t.lo, containerSize)
      return lo === null ? 0 : lo
    }
    return 0
  })
  var baseSum = base.reduce(function (a, b) { return a + b }, 0)

  // ② 弹性轨道：hi 是 fr 的那些
  var flexIdx = []
  var frTotal = 0
  parsed.forEach(function (t, i) {
    if (/fr$/.test(t.hi)) { flexIdx.push(i); frTotal += parseFloat(t.hi) }
  })

  var sizes = base.slice()
  var free = available - baseSum
  var trace = []

  if (flexIdx.length === 0) {
    trace.push('没有 fr 轨道 → 固定轨道总宽 ' + baseSum + 'px，剩余 ' + free + 'px 由 justify-content 处理')
  } else if (free <= 0) {
    trace.push('没有剩余空间给 fr（free=' + free + 'px）→ 各轨道保持基础尺寸')
  } else {
    var frozen = {}
    var remainingFree = free
    var remainingFr = frTotal
    for (var pass = 1; pass <= 4; pass++) {
      if (remainingFr <= 0 || remainingFree <= 0) break
      trace.push('第 ' + pass + ' 轮：可用 ' + remainingFree.toFixed(2) + 'px 按 fr 总计 ' +
                 remainingFr + ' 分配')
      var per = remainingFree / remainingFr
      var grew = false
      var newlyFrozen = 0
      flexIdx.forEach(function (i) {
        if (frozen[i]) return
        var t = parsed[i]
        var maxPx = lengthToPx(t.hi, containerSize)
        if (maxPx === null) maxPx = Infinity      // 1fr 没有上限
        var fr = parseFloat(t.hi)
        var want = sizes[i] + per * fr
        if (want >= maxPx) {
          want = maxPx
          frozen[i] = true
          newlyFrozen += fr
          trace.push('  轨道 ' + (i + 1) + '：先撞到上限 ' + maxPx + 'px，冻结')
        } else {
          trace.push('  轨道 ' + (i + 1) + '：' + sizes[i].toFixed(2) + ' + ' + per.toFixed(2) +
                     '×' + fr + ' = ' + want.toFixed(2) + 'px')
        }
        remainingFree -= (want - sizes[i])
        sizes[i] = want
        grew = true
      })
      remainingFr -= newlyFrozen
      if (!grew || newlyFrozen === 0) break
    }
  }

  return {
    n: n, gaps: gaps, available: available, baseSum: baseSum,
    frTotal: frTotal, free: free, sizes: sizes, parsed: parsed, trace: trace
  }
}

function reportGrid(title, template, containerSize) {
  log('══════ ' + title + ' ══════')
  var ex = expandTracks(template, containerSize)
  log('容器宽度 ' + containerSize + 'px   声明: grid-template-columns: ' + template)
  log('  展开后的轨道: ' + ex.tracks.map(function (t) { return t.trim() }).join(' | '))
  var r = solveTracks(ex.tracks, containerSize, 20)
  log('  gap 合计 ' + r.gaps + 'px → 可用 ' + r.available + 'px')
  log('  基础尺寸合计 ' + r.baseSum.toFixed(2) + 'px，其余 ' + r.free.toFixed(2) +
      'px 可分配给 ' + r.frTotal + ' 份 fr')
  r.trace.forEach(function (line) { log('  ' + line) })
  log('  ---- 最终每列宽度 ----')
  r.sizes.forEach(function (size, i) {
    log('    轨道 ' + (i + 1) + ' (' + ex.tracks[i].trim() + '): ' + size.toFixed(2) + 'px')
  })
  var total = r.sizes.reduce(function (a, b) { return a + b }, 0) + r.gaps
  log('  合计 ' + total.toFixed(2) + 'px  （容器 ' + containerSize + 'px）')
  log('')
  return r
}

reportGrid('例 1：三列等分', 'repeat(3, 1fr)', 900)
log('💡 (900 - 20×2) / 3 = 286.67px —— gap 先扣掉再分 fr。')

reportGrid('例 2：固定 + 弹性 + 固定', '200px 1fr 300px', 1000)
log('💡 固定轨道先占 500px，剩下 1000-40(gap)-500 = 460px 全给 1fr。')

reportGrid('例 3：minmax 限制最小值', 'minmax(200px, 1fr) minmax(300px, 1fr)', 900)
log('💡 两条轨道的 fr 都是 1，所以平分可用空间；每个都有 min 下限保护，')
log('   容器再窄也不会小于 200px / 300px（代价是溢出容器）。')

reportGrid('例 4：auto-fit —— 1000px 容器，卡片最小 240px', 'repeat(auto-fit, minmax(240px, 1fr))', 1000)
log('💡 轨道数 = floor((1000 + 20) / (240 + 20)) = 3 条，每列 (1000 - 40) / 3 = 320px。')

reportGrid('例 5：同样的容器，auto-fill', 'repeat(auto-fill, minmax(240px, 1fr))', 1000)

log('══ auto-fill 与 auto-fit 的差别到底在哪 ══')
log('两者生成的轨道数是一样的（都是 3 条）。区别在于：')
log('  · 如果只有 2 个元素：')
log('    auto-fill → 保留 3 条轨道，两个元素各 320px，右边留 320px 空白')
log('    auto-fit  → 收掉空轨道，两个元素各摊满一半（约 490px）')
log('  · 也就是说 auto-fit 让"不满一行"的内容拉伸铺满，auto-fill 让它保持列宽。')
log('')
logSuccess('记忆：repeat(auto-fit, minmax(最小宽, 1fr)) = 响应式卡片墙的标准写法。')`
</script>
