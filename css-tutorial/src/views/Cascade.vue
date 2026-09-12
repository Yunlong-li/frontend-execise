<template>
  <div>
    <h1 class="page-title">层叠与优先级</h1>
    <p class="page-subtitle">每个属性只有一个赢家 —— 档位 → 优先级 → 源码顺序，逐级比出来</p>

    <h1 class="page-title">层叠与优先级</h1>
    <p class="page-subtitle">样式"生效了但不是你要的值"—— 因为每个属性都只允许一个赢家，而赢家是算出来的</p>

    <div class="highlight-box">
      <strong>先记住一句话：</strong>CSS 里的 <em>Cascade（层叠）</em>不是"后面的覆盖前面的"这么简单。
      它是一套<strong>两级排序</strong>：
      <strong>① 先按"来源与重要性"分成 9 档</strong>（谁写的、有没有 <code>!important</code>）；
      <strong>② 同一档内再按"优先级 + 源码顺序"</strong>决胜。
      绝大多数"样式冲突"问题，都卡在没分清这两级。
    </div>

    <!-- ===== 优先级三元组 ===== -->
    <h2 class="section-title">🔢 优先级（Specificity）：三个数字，不进位</h2>
    <div class="section-content">
      <p>优先级只用三个数字描述，记作 <code>(A, B, C)</code>，比较时<strong>从左到右逐位比大小</strong>。
      关键点是<strong>不进位</strong>：B 位再大也追不上 A 位的一个 1，就像"百位、十位、个位"一样。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>位</th><th>算什么</th><th>常见写法</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>A</strong>（百位）</td><td>id 选择器数量</td><td><code>#app</code>、<code>#nav .link</code></td></tr>
        <tr><td><strong>B</strong>（十位）</td><td>类 / 属性 / 伪类数量</td><td><code>.btn</code>、<code>[type="text"]</code>、<code>:hover</code></td></tr>
        <tr><td><strong>C</strong>（个位）</td><td>类型 / 伪元素数量</td><td><code>div</code>、<code>::before</code></td></tr>
      </tbody>
    </table>

    <table class="data-table">
      <thead>
        <tr><th>选择器</th><th>A</th><th>B</th><th>C</th><th>记作</th></tr>
      </thead>
      <tbody>
        <tr><td><code>*</code></td><td>0</td><td>0</td><td>0</td><td>(0,0,0) —— 通配不贡献权重</td></tr>
        <tr><td><code>li</code></td><td>0</td><td>0</td><td>1</td><td>(0,0,1)</td></tr>
        <tr><td><code>ul li</code></td><td>0</td><td>0</td><td>2</td><td>(0,0,2) —— 两个类型</td></tr>
        <tr><td><code>ul li.active</code></td><td>0</td><td>1</td><td>2</td><td>(0,1,2)</td></tr>
        <tr><td><code>a:hover</code></td><td>0</td><td>1</td><td>1</td><td>(0,1,1) —— 伪类算 B 位</td></tr>
        <tr><td><code>li::marker</code></td><td>0</td><td>0</td><td>2</td><td>(0,0,2) —— 伪元素算 C 位</td></tr>
        <tr><td><code>.card .title</code></td><td>0</td><td>2</td><td>0</td><td>(0,2,0)</td></tr>
        <tr><td><code>#app .link</code></td><td>1</td><td>1</td><td>0</td><td>(1,1,0) —— <strong>一个 id 秒杀一堆类</strong></td></tr>
        <tr><td><code>style="…"</code>（行内）</td><td>—</td><td>—</td><td>—</td><td>不计三元组，单独高于所有选择器</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 不进位是理解的全部：</strong>
      <code>(0, 99, 0)</code> <strong>打不过</strong> <code>(1, 0, 0)</code>。
      所以 <code>.a.b.c.d.e.f</code>（6 个类）照样输给 <code>#x</code>。
      现实里这意味着：<strong>只要有人用 id 写样式，你想覆盖它就只能加 id、加行内、或上 <code>!important</code></strong>——
      这正是"别用 id 写样式"的根本原因，不是风格问题，是机制问题。
    </div>

    <!-- ===== 可运行：优先级计算器 ===== -->
    <h2 class="section-title">🧮 可运行：优先级计算器 + 层叠裁决</h2>
    <div class="section-content">
      <p>下面这段代码做了两件事：<strong>①</strong> 对任意选择器算出 <code>(A,B,C)</code>；
      <strong>②</strong> 模拟完整层叠算法，在一堆竞争声明中挑出真正的赢家。
      改改末尾的规则数组，就能验证你心里的答案。</p>
    </div>

    <CodeRunner :initial-code="cascadeEngine" />

    <div class="highlight-box success">
      <strong>🔍 观察重点：</strong>把 <code>.btn { color }</code> 写在 <code>#app .btn { color }</code> 后面，
      赢家依然是后者——<strong>源码顺序只在"优先级完全相同"时才起作用</strong>。
      再给前者加 <code>!important</code>，它会立刻反超（同一来源下 important 档更高）。
    </div>

    <!-- ===== 九级层叠顺序 ===== -->
    <h2 class="section-title">🥞 层叠顺序：9 档，从低到高</h2>
    <div class="section-content">
      <p>优先级只在"同一档"内比较。跨档时，<strong>档位说了算</strong>。完整顺序（由低到高）：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>来源</th><th>重要性</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>浏览器默认（UA）</td><td>normal</td><td>你不写 CSS 时看到的就是它</td></tr>
        <tr><td>2</td><td>用户样式</td><td>normal</td><td>浏览器设置里的自定义样式</td></tr>
        <tr><td>3</td><td><strong>作者（你）</strong></td><td>normal</td><td>日常写的所有样式都在这一档</td></tr>
        <tr><td>4</td><td><strong>作者（你）</strong></td><td><code>!important</code></td><td>你写的 important</td></tr>
        <tr><td>5</td><td>用户样式</td><td><code>!important</code></td><td>无障碍设置靠这一档"压过网站"</td></tr>
        <tr><td>6</td><td>浏览器默认</td><td><code>!important</code></td><td>极少见</td></tr>
        <tr><td>7</td><td>CSS 动画 <code>@keyframes</code></td><td>—</td><td>动画进行中的声明，高于普通 important</td></tr>
        <tr><td>8</td><td>过渡 <code>transition</code></td><td>—</td><td>过渡进行中的值，实际最高一档</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ normal 和 important 的来源顺序是"反"的：</strong>
      normal 时是 <code>作者 &gt; 用户 &gt; UA</code>；
      一旦加上 <code>!important</code>，顺序翻转为 <code>用户 &gt; 作者 &gt; UA</code>。
      这条反转不是笔误，是故意的设计。
    </div>

    <div class="highlight-box">
      <strong>💡 为什么"用户的 important"要排在"作者的 important"前面？</strong>
      因为这是<strong>留给用户的逃生通道</strong>：视力障碍用户可以用自定义样式表强行放大字体、提高对比度，
      网站作者无法用 <code>!important</code> 把它压回去。这是 CSS 设计上的"用户优先"原则。
    </div>

    <!-- ===== @layer ===== -->
    <h2 class="section-title">🧱 <code>@layer</code>：把"顺序之争"变成"结构声明"</h2>
    <div class="section-content">
      <p>没有 <code>@layer</code> 时，样式顺序取决于"文件谁先加载 / 谁写在后面"，
      这在多人协作 + 第三方库的环境里几乎无法控制。
      <code>@layer</code> 让你<strong>显式声明层次顺序</strong>：
      <strong>层的顺序决定一切，层内才比优先级</strong>。
      而且——<strong>层比"未分层的样式"优先级更低</strong>。</p>
    </div>

    <pre class="code-block">{{ layerExample }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 最容易踩的一条：</strong>未分层的样式<strong>永远赢过任何层</strong>（哪怕是后面的层）。
      所以迁移旧代码时，可以把第三方库塞进 <code>@layer vendor</code>，自己的业务样式保持不分层，
      就能"无痛覆盖"库样式，不用再堆优先级。
    </div>

    <!-- ===== :where / :is 降权重 ===== -->
    <h2 class="section-title">🪶 主动降权重：<code>:where()</code> 的工程价值</h2>
    <div class="section-content">
      <p>写组件库时你希望"我的默认样式好被覆盖"。用 <code>:where()</code> 包一层，
      整条规则的优先级就变成 <strong>0</strong>，使用方一个普通类名就能覆盖它。</p>
    </div>

    <pre class="code-block">{{ whereTrick }}</pre>

    <!-- ===== 实战排查 ===== -->
    <h2 class="section-title">🩺 覆盖问题实战排查</h2>
    <div class="section-content">
      <p>DevTools 的 <strong>Styles 面板</strong>就是层叠的"实时计算结果"：</p>
      <p>① 被<strong>删除线划掉</strong>的声明 → 匹配上了但输了，鼠标悬停会告诉你赢家在哪条规则；<br/>
      ② 规则左侧的<strong>小标签</strong>（如 <code>media</code>、<code>layer</code>）→ 说明它被条件包裹；<br/>
      ③ 属性完全<strong>不出现</strong> → 压根没匹配上，回去查选择器（第 ② 章）。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>症状</th><th>最可能的原因</th><th>解法</th></tr>
      </thead>
      <tbody>
        <tr><td>改了 CSS，页面没反应</td><td>选择器没匹配上 / 文件没加载 / 被缓存</td><td>看 Styles 面板有没有这条规则</td></tr>
        <tr><td>样式有，但被划掉</td><td>存在更高优先级的声明</td><td>看悬停提示的赢家；降对方权重或用 <code>@layer</code> 重排</td></tr>
        <tr><td>加 <code>!important</code> 后依然无效</td><td>对方也是 important 且来源更高（用户/UA），或属性本身不可动画/不支持</td><td>换思路：提高结构层权重，别硬拼</td></tr>
        <tr><td>本地好好的，构建后失效</td><td>CSS 打包顺序变了 / CSS Modules 改了类名 / 被 scope 隔离</td><td>显式用 <code>@layer</code> 声明顺序，别依赖打包顺序</td></tr>
        <tr><td>整块样式都不对</td><td>层叠上下文或继承问题</td><td>见第 ④、⑥ 章</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 关于 <code>!important</code> 的正确态度：</strong>
      它不是"更强的样式"，而是"<strong>放弃层叠机制的开关</strong>"。
      一旦用了，后续所有想改这个属性的人都得跟着用，最终演变成 <code>!important</code> 军备竞赛。
      只在两种情况下用：<strong>覆盖无法修改的第三方内联样式</strong>，或<strong>工具类（utility）</strong>本身就是"强制语义"（如 <code>.hidden</code>）。
    </div>

    <div class="highlight-box success">
      <strong>✅ 小结：</strong>层叠 = <strong>先比档位（来源 × 重要性），同档再比优先级三元组，全同才看源码顺序</strong>。
      能用结构（<code>@layer</code> + <code>:where()</code>）解决的问题，别用优先级硬拼；
      能用优先级解决的问题，别用 <code>!important</code>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const layerExample = `/* ① 先声明层的顺序：越靠前优先级越低 */
@layer reset, base, components, utilities;

/* ② 往层里写样式（顺序写反了也没关系，按声明来的顺序算） */
@layer components {
  .btn { background: #2563eb; padding: 8px 16px; }
}

@layer base {
  button { font: inherit; }
}

@layer utilities {
  .bg-red { background: #dc2626 !important; }
}

/* ③ 未分层的样式：优先级高于所有层 */
.btn { background: #059669; }        /* ← 它会赢过 @layer components 里的 .btn */

/* ④ 从外部引入时直接归层（配合 @import 或打包器） */
@import url("bootstrap.css") layer(vendor);
@import url("reset.css") layer(reset);

/* ⑤ layer 也可以嵌套 */
@layer components {
  @layer buttons, forms;      /* components.buttons 低于 components.forms */
  @layer buttons { .btn { border-radius: 6px; } }
}

/* 优先级速记（由低到高）：
   reset < base < components < utilities < 未分层样式 < 行内 style < !important */`

const whereTrick = `/* ❌ 组件库常见写法：优先级 (0,2,0)，
      使用方想改 padding 得写三个类或者 !important */
.card .card-header { padding: 16px; }

/* ✅ 用 :where() 包一层：优先级归零，使用方一个类名即可覆盖 */
:where(.card .card-header) { padding: 16px; }

/* 使用方这样写就能赢 */
.my-card-header { padding: 24px; }   /* (0,1,0) > (0,0,0) */

/* 另一个高频用法：把"全站默认样式"降到 0，避免影响业务覆盖 */
:where(h1, h2, h3, h4, h5, h6) {
  margin-block: 0;
  font-weight: 700;
}

/* 对照：:is() 会取参数里最高的优先级，做基础样式时反而添乱 */
:is(h1, h2, h3) { margin-block: 0; }        /* (0,0,1)，比 :where 高一档 */
:is(#hero, .banner) p { padding: 24px; }    /* (1,0,1)，一不小心就很重 */`

const cascadeEngine = `// ===== 优先级计算 + 完整层叠裁决（教学用简化实现） =====

// ---------- 1. 优先级三元组 ----------
// A=id  B=类/属性/伪类  C=类型/伪元素   伪元素 ::x 算 C，伪类 :x 算 B
function specificity(sel) {
  var s = sel
    .replace(/\\s*[>+~]\\s*/g, ' ')          // 组合器不影响权重
    .replace(/::[\\w-]+(\\([^)]*\\))?/g, ' ::PE')  // 先把伪元素抽出来计数
  var pe = (s.match(/::PE/g) || []).length
  s = s.replace(/::PE/g, '')
  var a = (s.match(/#[\\w-]+/g) || []).length
  var b = (s.match(/\\.[\\w-]+|\\[[^\\]]+\\]|:(?!:)[\\w-]+(\\([^)]*\\))?/g) || []).length
  var c = (s.match(/(^|[\\s])([a-zA-Z][\\w-]*)/g) || []).length + pe
  return [a, b, c]
}
function cmpSpec(x, y) {
  for (var i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]
  return 0
}

// ---------- 2. 层叠档位 ----------
// 数值越大越强。真实规范里动画(@keyframes)和过渡(transition)各占更高一档，这里先忽略。
// 关键：important 的来源顺序被"反转"—— 用户 important 高于作者 important。
var TIER = {
  'ua:normal': 0,
  'user:normal': 1,
  'author:normal': 2,
  'author:important': 3,
  'user:important': 4,
  'ua:important': 5
}
function tier(rule) {
  return TIER[rule.origin + ':' + (rule.important ? 'important' : 'normal')]
}

// ---------- 3. 一条声明的"战斗力"比较 ----------
function compare(x, y) {
  if (tier(x) !== tier(y)) return tier(x) - tier(y)               // 第一级：档位
  var si = cmpSpec(specificity(x.sel), specificity(y.sel))
  if (si !== 0) return si                                          // 第二级：优先级
  return x.order - y.order                                         // 第三级：源码顺序
}

// ---------- 4. 待裁决的声明（针对同一个元素上的 color） ----------
var decls = [
  { sel: 'button',          origin: 'ua',     important: false, order: 1, value: 'buttontext',  note: '浏览器默认' },
  { sel: 'button',          origin: 'author', important: false, order: 2, value: 'gray',        note: '作者基础样式' },
  { sel: '.btn',            origin: 'author', important: false, order: 3, value: 'blue',        note: '' },
  { sel: '.toolbar .btn',   origin: 'author', important: false, order: 4, value: 'green',       note: '' },
  { sel: '#app .btn',       origin: 'author', important: false, order: 5, value: 'purple',      note: '带 id' },
  { sel: '.btn',            origin: 'author', important: true,  order: 6, value: 'orange',      note: '!important' },
  { sel: '.btn',            origin: 'user',   important: true,  order: 7, value: 'hotpink',     note: '用户 important（无障碍）' }
]

log('=== 1. 每条声明的优先级与档位 ===')
decls.forEach(function (d) {
  var s = specificity(d.sel)
  log('  ' + d.sel.padEnd(16) +
      ' 优先级(' + s.join(',') + ')' +
      '  档位=' + tier(d) +
      '  ' + (d.important ? '[important] ' : '') +
      '  值=' + d.value.padEnd(11) + (d.note ? '  # ' + d.note : ''))
})

log('')
log('=== 2. 逐级裁决过程 ===')
var sorted = decls.slice().sort(compare)
var winner = sorted[sorted.length - 1]
log('  从弱到强排序：')
sorted.forEach(function (d, i) {
  log('    ' + (i + 1) + '. ' + d.value.padEnd(11) + ' 档位=' + tier(d) +
      ' 优先级(' + specificity(d.sel).join(',') + ')  来源=' + d.origin +
      (d.important ? ' !important' : ''))
})

log('')
logSuccess('最终生效：color = ' + winner.value + '   来自 "' + winner.sel + '"')
log('')
log('💡 注意三件事：')
log('   1) #app .btn 优先级 (1,1,0) 确实压过了 .toolbar .btn (0,2,0)；')
log('   2) 但 .btn 的 !important 直接跳到更高的档位，优先级再高也没用；')
log('   3) 用户样式的 !important（档位 4）排在作者 !important（档位 3）之上 ——')
log('      所以把上面那条改成 user + important，赢家会变成 hotpink。')

log('')
log('=== 3. 单独练优先级 ===')
var quiz = ['*', 'li', 'ul li', 'ul li.active', 'a:hover', 'li::marker', '.card .title', '#app .link', 'div#x.a.b[data-y]:hover::after']
quiz.forEach(function (s) {
  log('  ' + s.padEnd(34) + ' → (' + specificity(s).join(',') + ')')
})`
</script>
