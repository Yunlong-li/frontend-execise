<template>
  <div>
    <h1 class="page-title">索引原理与 B+ 树</h1>
    <p class="page-subtitle">为什么是 B+ 树 · 聚簇索引与回表 · 覆盖索引 · 页分裂</p>

    <h2 class="section-title">🤔 索引到底在解决什么问题</h2>
    <div class="section-content">
      <p>没有索引时，数据库只能<strong>全表扫描</strong>：从第一个页读到最后一个页，
      逐行比对。数据量一大，这个代价就是线性的，几百万行直接不可用。</p>
      <p>索引做的事情就是<strong>把「找一行」从 O(N) 降到 O(log N)</strong>。
      它的做法很朴素：把要查的列排好序，做成一个可以快速下降的多叉树。
      排序本身不神奇，神奇的是「排好序之后，一次比较就能排除掉绝大多数数据」。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 前提：</strong>这一章的所有讨论都以「数据存在磁盘上、读写单位是页」为前提。
      如果数据全在内存里，全表扫描也不慢，索引的价值会小很多 ——
      数据库索引的一切设计，都是在跟磁盘 IO 打交道。
    </div>

    <h2 class="section-title">🌲 为什么是 B+ 树，不是二叉树或哈希</h2>
    <div class="section-content">
      <p>核心矛盾是：<strong>树越高，查一次要读的页越多</strong>。二叉树在 100 万行上高度接近 20，
      意味着 20 次随机页读；而 B+ 树每个节点能塞几百个 key，高度只有 3 层。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>结构</th><th>点查</th><th>范围查 <code>BETWEEN</code></th><th>排序 <code>ORDER BY</code></th><th>为什么不用</th></tr>
      </thead>
      <tbody>
        <tr><td>哈希表</td><td>O(1) 很快</td><td>完全不行</td><td>不行</td><td>无序，范围查要全扫</td></tr>
        <tr><td>二叉树 / 红黑树</td><td>O(log N) 但树太高</td><td>可以</td><td>可以</td><td>100 万行要 20 层 = 20 次页读</td></tr>
        <tr><td>B 树</td><td>矮胖，页读少</td><td>可以但绕路</td><td>差</td><td>数据散落在所有节点，范围查要来回跳</td></tr>
        <tr><td><strong>B+ 树</strong></td><td>矮胖，页读少</td><td><strong>叶子成链表，顺序扫</strong></td><td><strong>天然有序</strong></td><td>—— 这就是答案</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ B+ 树的两个关键设计：</strong>
      ① <strong>只有叶子节点存数据</strong>，内部节点只存 key 和指针 ——
      所以一个内部节点能塞下几百个分支，树被压得很矮；
      ② <strong>叶子节点之间用链表串起来</strong> —— 所以范围查询只要找到起点，
      顺着链表往后读就行，不用回到根节点重新下降。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：一次查找在树里走了哪几步</h2>
    <div class="section-content">
      <p>下面按「每层节点能放 4 个 key」造一棵小 B+ 树（真实是几百，这里缩小到能打印出来），
      然后把一次查找的下降过程逐层打出来。注意每次比较<strong>排除掉了多少数据</strong>。</p>
    </div>

    <CodeRunner :initial-code="btreeTrace" />

    <h2 class="section-title">🗂️ 聚簇索引 vs 二级索引：回表从哪来</h2>
    <div class="section-content">
      <p>MySQL InnoDB 里，<strong>主键索引的叶子节点直接就是整行数据</strong>（这叫聚簇索引 / 聚集索引）。
      也就是说，表本身就是一棵按主键排序的 B+ 树 —— 没有额外一份「数据文件」。</p>
      <p>而你在 <code>email</code> 上建的索引是<strong>二级索引</strong>，
      它的叶子节点只存两样东西：<code>email</code> 的值 + 对应的<strong>主键</strong>。
      所以查 <code>WHERE email = ?</code> 拿到主键之后，还要<strong>再回到主键树里查一次</strong>
      才能拿到整行 —— 这个动作就叫<strong>回表</strong>。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box fulfilled">二级索引树<br />email → id</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">拿到主键 id</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">主键树（聚簇索引）<br />id → 整行</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">返回整行</div>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 回表的代价：</strong>回表是一次<strong>随机页读</strong>，而且<strong>每返回一行就要回一次</strong>。
      查 1 行无所谓，查 10 万行就是 10 万次随机 IO ——
      这是「明明走了索引却还是慢」最常见的原因。
    </div>

    <pre class="code-block">{{ coveringIndex }}</pre>

    <div class="highlight-box success">
      <strong>✅ 覆盖索引：</strong>如果查询要的列<strong>全都在索引里</strong>，
      数据库就不用回表了 —— 这叫覆盖索引，EXPLAIN 的 Extra 会显示
      <code>Using index</code>。它是把「有索引但慢」救回来的第一选择，
      代价只是索引变宽、占更多空间。
    </div>

    <h2 class="section-title">🧩 页分裂：为什么随机主键会拖垮写入</h2>
    <div class="section-content">
      <p>B+ 树不是静态的。往一个已经装满的叶子节点里插数据，它必须<strong>分裂</strong>：
      把一半数据挪到一个新页里，再在父节点加一个分隔键 —— 严重时还会一路向上分裂到根。</p>
      <p>关键区别在于<strong>往哪插</strong>：</p>
      <p>· <strong>自增主键</strong>：新数据永远插在最右边。数据库有个优化叫「右侧分裂」，
      左边保持装满，新页从空开始 —— 页填充率接近 100%，写入也是顺序的（只追加）。</p>
      <p>· <strong>UUID / 随机主键</strong>：新数据随机落在树的各个位置。每次都走标准 50/50 分裂，
      页平均填充率掉到 ~69%，而且<strong>写入变成了随机 IO</strong>，还会产生页碎片。</p>
    </div>

    <CodeRunner :initial-code="pageSplit" />

    <div class="highlight-box error">
      <strong>❌ 结论：</strong>用 UUID 做主键，表会<strong>凭空膨胀 1.4 倍左右</strong>，
      写入变成随机 IO，范围扫描也要读更多页 —— 三个代价同时发生。
      真需要全局唯一 ID 时，用<strong>有序的</strong>雪花 ID（趋势递增），
      或者保留自增主键、把 UUID 放在业务列上建唯一索引。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· B+ 树为了「少读页」而矮胖，为了「范围查快」而叶子成链。</p>
      <p>· 主键索引即数据（聚簇索引）；二级索引只存主键，查非索引列要回表。</p>
      <p>· 查询列全在索引里 → 覆盖索引，不回表，这是最有效的优化之一。</p>
      <p>· 主键有序（自增 / 雪花）→ 页填满、写入顺序；主键随机（UUID）→ 页半空、写入随机。</p>
      <p>下一页我们讲<strong>怎么设计索引</strong>，以及为什么你明明建了索引却没走上。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const coveringIndex = `-- 场景：按邮箱查用户，只需要 id 和昵称

-- ① 只有 email 索引：二级索引拿到主键 → 回表拿整行
SELECT id, nickname FROM users WHERE email = 'a@b.com';
--   Extra: Using where
--   1 次索引下降 + 1 次回表随机读

-- ② 改成联合索引，把要查的列也放进去
ALTER TABLE users ADD INDEX idx_email_nickname (email, nickname);
SELECT id, nickname FROM users WHERE email = 'a@b.com';
--   Extra: Using index          ← 覆盖索引
--   只在索引树上完成，完全不回表

-- ③ 注意：一旦多查一列没在索引里，覆盖就失效了
SELECT id, nickname, created_at FROM users WHERE email = 'a@b.com';
--   Extra: Using where         ← 又要回表了
`

const btreeTrace = `// 用「有序数组 + 分层分组」造一棵 B+ 树（真实实现靠插入分裂建树，
// 这里直接从静态数据建，效果一样、代码短得多）
// 约定：内部节点的 keys[i] 是 children[i] 里的最小值。
// 于是「找最后一个 keys[i] <= 目标」就能定位该走哪个孩子。
const ORDER = 4
const KEYS = [2, 5, 9, 13, 18, 22, 27, 31, 36, 40, 45, 49, 54, 58, 63, 67]

function buildTree(keys, order) {
  let level = []
  for (let i = 0; i < keys.length; i += order) {
    level.push({ leaf: true, keys: keys.slice(i, i + order), children: [] })
  }
  const levels = [level]
  while (level.length > 1) {
    const parent = []
    for (let i = 0; i < level.length; i += order) {
      const group = level.slice(i, i + order)
      parent.push({ leaf: false, keys: group.map(function (n) { return n.keys[0] }), children: group })
    }
    levels.push(parent)
    level = parent
  }
  return levels
}

const levels = buildTree(KEYS, ORDER)

log('叶子层 ' + KEYS.length + ' 个 key，每页最多 ' + ORDER + ' 个 -> ' + levels[0].length + ' 个叶页')
log('整棵树压成 ' + levels.length + ' 层（根 + ' + (levels.length - 1) + ' 层叶子）')
log('')

const TARGET = 45
log('查找 ' + TARGET + ' 的路径:')
log('------------------------------------------------')
let node = levels[levels.length - 1][0]
let depth = levels.length - 1
let step = 0
let leafKeys = null
while (true) {
  let idx = -1
  for (let i = 0; i < node.keys.length; i++) if (node.keys[i] <= TARGET) idx = i
  step++
  log('第 ' + step + ' 步 L' + depth + '  ' + (node.leaf ? '叶页' : '内部页'))
  log('        keys = [' + node.keys.join(', ') + ']')
  if (node.leaf) {
    leafKeys = node.keys
    log('        ' + TARGET + ' 落在 keys[' + idx + '] 这一格 -> 命中 ✓')
    break
  }
  log('        最后一个 <= ' + TARGET + ' 的是 keys[' + idx + ']=' + node.keys[idx] +
      ' -> 下降第 ' + idx + ' 个孩子')
  node = node.children[idx]
  depth--
}
log('------------------------------------------------')
log('落点: 叶页 [' + leafKeys.join(', ') + ']')
log('')
log('👉 全程只读了 ' + step + ' 个页 —— 索引的页读次数就等于树高。')
log('   如果换成有序数组做二分，比较次数其实是差不多的，')
log('   但数组的一次比较是内存操作，B+ 树的一次比较 = 读一个磁盘页。')
log('   所以把树压矮（增大扇出）才是一切的重点。')
log('')
log('👉 再注意叶页里的 key 是有序的：找到起点后要往后扫（比如查 45~58），')
log('   顺着叶子链表往下读就行，不需要回到根节点重新下降。')
`

const pageSplit = `// 中文按两个字符宽补齐，保证终端里表格对齐
function pad(s, n) {
  s = String(s)
  let w = 0
  for (const c of s) w += c.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 模拟往 B+ 树里插入 N 个 key，观察页分裂与填充率
const ORDER = 100     // 每个叶页最多放 100 个 key
const N = 50000

function simulate(keys, rightSplit) {
  const pages = [{ keys: [] }]
  let splits = 0
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]
    // 找到该去的叶页：最后一个「最小值 <= k」的页
    let p = pages.length - 1
    while (p > 0 && pages[p].keys[0] > k) p--
    const page = pages[p]
    // 插入到有序位置
    let at = page.keys.length
    while (at > 0 && page.keys[at - 1] > k) at--
    page.keys.splice(at, 0, k)

    if (page.keys.length > ORDER) {
      splits++
      let right
      if (rightSplit) {
        right = page.keys.splice(ORDER)   // 右侧分裂：左边留满，新页从空开始
      } else {
        right = page.keys.splice(Math.ceil(page.keys.length / 2))  // 50/50 分裂
      }
      pages.splice(p + 1, 0, { keys: right })
    }
  }
  let used = 0
  for (let i = 0; i < pages.length; i++) used += pages[i].keys.length
  return { pages: pages.length, splits: splits, fill: used / (pages.length * ORDER) }
}

const seq = []
for (let i = 0; i < N; i++) seq.push(i + 1)

const rnd = seq.slice()
let seed = 42
for (let i = rnd.length - 1; i > 0; i--) {       // 确定性洗牌，保证每次跑结果一样
  seed = (seed * 1103515245 + 12345) % 2147483648
  const j = seed % (i + 1)
  const t = rnd[i]; rnd[i] = rnd[j]; rnd[j] = t
}

const a = simulate(seq, true)     // 自增主键：右侧分裂
const b = simulate(rnd, false)    // 随机主键：50/50 分裂

log('插入 ' + N.toLocaleString() + ' 行，叶页容量 ' + ORDER + ' 个 key')
log('')
log(pad('主键类型', 20) + pad('叶页数', 10) + pad('分裂次数', 12) +
    pad('平均填充率', 14) + '范围扫 1000 行读几页')
log('----------------------------------------------------------------------')
function row(name, r) {
  const pagesFor1000 = Math.ceil(1000 / (ORDER * r.fill))
  log(pad(name, 20) + pad(r.pages, 10) + pad(r.splits, 12) +
      pad((r.fill * 100).toFixed(1) + '%', 14) + pagesFor1000)
}
row('自增 1,2,3...', a)
row('随机 UUID 类', b)

log('')
log('👉 同样 5 万行，随机主键多占了 ' + (b.pages - a.pages) + ' 个页 = 多了 ' +
    ((b.pages / a.pages - 1) * 100).toFixed(0) + '%。')
log('   原因就在填充率：随机插入只能做 50/50 分裂，页长期停在七成满；')
log('   而右侧分裂让左边的页一直保持装满。')
log('')
log('👉 更麻烦的是「范围扫 1000 行读几页」这一列 —— ')
log('   索引里 key 仍然有序，但你读的页在磁盘上是东一个西一个，')
log('   顺序读变成了随机读。SSD 上差距还能忍，机械盘上就是几十倍。')
`
</script>
