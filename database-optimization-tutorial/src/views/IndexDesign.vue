<template>
  <div>
    <h1 class="page-title">索引设计与失效场景</h1>
    <p class="page-subtitle">最左前缀 · 联合索引顺序 · 索引下推 · 区分度 · 写放大</p>

    <h2 class="section-title">🤔 单列索引不够用：为什么要联合索引</h2>
    <div class="section-content">
      <p>一张订单表，最常见的查询是「查某个用户的、某个状态的订单」。
      如果只在 <code>user_id</code> 和 <code>status</code> 上各建一个单列索引，
      数据库<strong>一次查询只能用其中一个</strong> —— 另一个条件只能在回表之后过滤掉。</p>
      <p>联合索引 <code>(user_id, status)</code> 把两列<strong>拼在一起排序</strong>，
      一次就能把两个条件都用在定位上。理解它的关键，是把「索引」想成一本书的
      <strong>排序方式</strong>：先按 user_id 排，user_id 相同的再按 status 排。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 最左前缀原则：</strong>就像查电话簿 —— 你可以按「姓」查、按「姓+名」查，
      但<strong>不能只按「名」查</strong>。联合索引 <code>(a, b, c)</code> 的可用规则完全一样：
      从最左列开始<strong>连续</strong>匹配，中间断了一列，后面的列就用不上了。
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：用了几列，一眼判定</h2>
    <div class="section-content">
      <p>下面写一个「最左前缀判定引擎」：给它一个联合索引和一段 WHERE 条件，
      它算出来<strong>索引的哪几列真正参与了定位</strong>。</p>
    </div>

    <CodeRunner :initial-code="leftmostRule" />

    <div class="highlight-box warning">
      <strong>⚠️ 注意第 3 条：</strong><code>a = 1 AND c = 3</code> 只用到 <code>a</code> 一列。
      因为 <code>b</code> 断了，<code>c</code> 就接不上 —— 联合索引是<strong>字典序</strong>，
      不是「按列独立生效」。很多人以为多建几列就能覆盖更多查询，其实顺序错了等于白建。
    </div>

    <h2 class="section-title">📐 联合索引的列顺序怎么定</h2>
    <div class="section-content">
      <p>记住一句话：<strong>等值条件在前，范围条件在后，排序列跟上</strong>。原因是：
      等值条件能让索引<strong>精确定位</strong>到一小段；一旦某列是范围条件，
      它后面的列在索引里就<strong>不再有序</strong>了，没法继续用来定位。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>规则</th><th>怎么做</th><th>为什么</th></tr>
      </thead>
      <tbody>
        <tr><td>等值列放最左</td><td><code>(a, b, c)</code> 中 a、b 是等值</td><td>每一列等值都能把范围缩到 1/基数</td></tr>
        <tr><td>范围列放最后</td><td><code>b &gt; 10</code> 里的 b 往后放</td><td>范围列之后，索引不再有序，无法定位</td></tr>
        <tr><td>排序列跟上</td><td><code>ORDER BY created_at</code> 放最后</td><td>索引本身有序，省掉一次 filesort</td></tr>
        <tr><td>区分度高的在前</td><td>同是等值列，先放重复值少的</td><td>同样的页读次数，能过滤掉更多行</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 举个具体的：</strong>查询是
      <code>WHERE tenant_id = ? AND status = ? AND created_at &gt; ? ORDER BY created_at</code>，
      正确的索引是 <code>(tenant_id, status, created_at)</code> ——
      两个等值列在前，范围列 + 排序列是同一个，放最后。
    </div>

    <h2 class="section-title">❌ 索引失效清单：为什么你的索引没走上</h2>
    <div class="section-content">
      <p>「我明明建了索引，EXPLAIN 里 type 却是 <code>ALL</code>」——
      绝大多数情况是下面几种写法之一。核心原因只有一个：
      <strong>索引是按「列的值」排好序的，你对列做了任何加工，排序就失效了</strong>。</p>
    </div>

    <CodeRunner :initial-code="failJudger" />

    <table class="data-table">
      <thead>
        <tr><th>失效写法</th><th>为什么失效</th><th>怎么改</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>WHERE YEAR(t) = 2026</code></td>
          <td>对索引列用了函数，排序结果不适用</td>
          <td>改成 <code>t &gt;= '2026-01-01' AND t &lt; '2027-01-01'</code></td>
        </tr>
        <tr>
          <td><code>WHERE phone = 13800000000</code><br />（phone 是 VARCHAR）</td>
          <td>隐式类型转换 = 对列做了一次函数运算</td>
          <td>加引号：<code>phone = '13800000000'</code></td>
        </tr>
        <tr>
          <td><code>WHERE name LIKE '%涛'</code></td>
          <td>前缀不确定，无法在有序索引上定位</td>
          <td>换全文索引；或改成 <code>LIKE '张%'</code></td>
        </tr>
        <tr>
          <td><code>WHERE a = 1 OR b = 2</code><br />（b 无索引）</td>
          <td>OR 要求两边都能走索引，否则退化成全扫</td>
          <td>给 b 也建索引，或拆成两次查询再 UNION</td>
        </tr>
        <tr>
          <td><code>WHERE a != 1</code> / <code>NOT IN</code></td>
          <td>需要的是「补集」，无法用有序性定位</td>
          <td>尽量改成等值或范围；这类条件本身区分度也低</td>
        </tr>
        <tr>
          <td><code>WHERE a = 1 AND c = 3</code><br />（索引是 <code>(a,b,c)</code>）</td>
          <td>最左前缀断了</td>
          <td>调整索引列顺序，或补一个 <code>(a,c)</code></td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 但别死记：</strong>「不等于一定不走索引」是<strong>经验不是定律</strong>。
      如果 <code>a != 1</code> 过滤后只剩 1% 的数据，优化器完全可能选索引。
      最终<strong>永远以 EXPLAIN 为准</strong>，不要背结论。
    </div>

    <h2 class="section-title">🔽 索引下推（ICP）：把过滤下推到索引层</h2>
    <div class="section-content">
      <p>联合索引 <code>(name, age)</code>，查询 <code>WHERE name LIKE '张%' AND age = 25</code>。</p>
      <p>没有 ICP 时：先用 <code>name</code> 在索引上找到所有「张」姓的人，
      <strong>逐个回表</strong>拿到整行，再看 <code>age</code> 是不是 25 —— 一百个「张」就回表一百次。</p>
      <p>有了 ICP（MySQL 5.6+）：<code>age</code> 虽然无法用来<strong>定位</strong>，
      但它就在索引里。数据库直接在<strong>索引层</strong>先判断 age，不满足的直接丢弃，
      只有通过的才回表。回表次数大幅下降。</p>
    </div>

    <div class="state-diagram">
      <div class="state-box rejected">无 ICP<br />100 次回表</div>
      <span class="state-arrow">→</span>
      <div class="state-box pending">索引层过滤 age</div>
      <span class="state-arrow">→</span>
      <div class="state-box fulfilled">有 ICP<br />8 次回表</div>
    </div>

    <div class="highlight-box success">
      <strong>✅ 怎么确认：</strong>EXPLAIN 的 Extra 出现 <code>Using index condition</code>
      就是 ICP 生效了。<strong>注意它和 <code>Using index</code> 不是一回事</strong> ——
      前者是「少回表」，后者是「完全不回表」。
    </div>

    <h2 class="section-title">🎯 区分度：不是所有列都值得建索引</h2>
    <div class="section-content">
      <p><strong>区分度（选择性）= 不重复值的个数 ÷ 总行数</strong>。越接近 1 越好。
      区分度低的列建索引，等于把索引当全表用 —— 扫的页没少，还多了维护成本。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>列</th><th>总行数</th><th>不重复值</th><th>区分度</th><th>值不值得单独建索引</th></tr>
      </thead>
      <tbody>
        <tr><td>id（主键）</td><td>1000 万</td><td>1000 万</td><td>1.000</td><td>已经是主键</td></tr>
        <tr><td>email</td><td>1000 万</td><td>1000 万</td><td>1.000</td><td>✅ 非常值得</td></tr>
        <tr><td>created_at</td><td>1000 万</td><td>约 500 万</td><td>0.500</td><td>✅ 范围查很值</td></tr>
        <tr><td>city</td><td>1000 万</td><td>340</td><td>0.000034</td><td>⚠️ 单独建意义不大</td></tr>
        <tr><td>status</td><td>1000 万</td><td>5</td><td>0.0000005</td><td>❌ 单独建等于白建</td></tr>
        <tr><td>gender</td><td>1000 万</td><td>3</td><td>0.0000003</td><td>❌ 扫描一半的表，不如不建</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 怎么算才算「够用」：</strong>粗算一下 —— 查询命中 <code>n</code> 行，
      大概率要回表 <code>n</code> 次。如果 <code>n</code> 占了全表的 20% 以上，
      全表扫描反而更划算（顺序读 vs 随机回表）。所以经验阈值是
      <strong>区分度低于 0.01~0.05 的列，别单独建索引</strong>。
      正确做法是把它作为联合索引的一列（<code>status</code> 放在 <code>user_id</code> 后面）。
    </div>

    <h2 class="section-title">⚖️ 索引的代价：写放大与冗余</h2>
    <div class="section-content">
      <p>索引不是免费的。每建一个索引，就是<strong>多维护一棵 B+ 树</strong>：</p>
      <p>· <strong>写入变慢</strong>：每插一行，所有索引都要跟着插入 + 可能分裂。
      5 个索引意味着一次 INSERT 要做 5 次树维护。</p>
      <p>· <strong>占空间</strong>：索引可能比数据本身还大。</p>
      <p>· <strong>优化器更纠结</strong>：候选索引太多，选错计划的概率反而上升。</p>
    </div>

    <pre class="code-block">{{ redundantIndex }}</pre>

    <div class="highlight-box error">
      <strong>❌ 最常见的浪费：</strong><code>(a)</code> 和 <code>(a, b)</code> 同时存在 ——
      前者完全是后者的前缀，可以直接删掉。清理顺序是：先删
      <strong>被其它索引完全包含的</strong>，再删<strong>从未被使用过的</strong>
      （MySQL 用 <code>sys.schema_unused_indexes</code> 可以查）。
    </div>

    <h2 class="section-title">📐 小结</h2>
    <div class="highlight-box success">
      <p>· 联合索引 = 按列拼起来的字典序；最左前缀断了，后面的列就用不上。</p>
      <p>· 顺序口诀：<strong>等值在前、范围在后、排序列跟上、区分度高的靠前</strong>。</p>
      <p>· 索引失效的本质是「对列做了加工」；但最终判断一律以 EXPLAIN 为准。</p>
      <p>· ICP 能把过滤下推到索引层，减少回表，识别标志是 <code>Using index condition</code>。</p>
      <p>· 区分度低的列别单独建；冗余索引要定期清理，它们在偷偷拖慢每一次写入。</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const redundantIndex = `-- 冗余索引：前者的列完全是后者的前缀，留着只有害没有利
INDEX idx_a     (user_id)
INDEX idx_a_b   (user_id, status)     -- 这一条已经能服务所有 idx_a 的查询

-- 清理：
ALTER TABLE orders DROP INDEX idx_a;

-- 另一种冗余：列相同但顺序不同，大多只有一个有用
INDEX idx_ab (a, b)
INDEX idx_ba (b, a)      -- 除非确实有只按 b 查的场景，否则删掉一个

-- 查从未被用过的索引（MySQL 8）：
SELECT * FROM sys.schema_unused_indexes
WHERE object_schema = 'your_db';
`

const leftmostRule = `// 联合索引 (a, b, c)，判定一段 WHERE 能用上几列
const INDEX = ['a', 'b', 'c']
// 每列的字节宽度，用来算 key_len —— INT=4, VARCHAR(20) utf8mb4 = 20*4+2+1
const COL_BYTES = { a: 4, b: 4, c: 83 }

function analyze(where) {
  // 把 "a = 1 AND b > 2" 拆成 [{col,op}, ...]
  const conds = where.split(/\\s+AND\\s+/i).map(function (part) {
    const m = part.match(/^\\s*(\\w+)\\s*(<=|>=|<>|!=|=|<|>)\\s*(.+?)\\s*$/)
    return m ? { col: m[1], op: m[2] } : null
  }).filter(Boolean)

  let used = 0
  let keyLen = 0
  let stoppedAt = null
  for (let i = 0; i < INDEX.length; i++) {
    const col = INDEX[i]
    const c = conds.find(function (x) { return x.col === col })
    if (!c) { stoppedAt = col + ' 上没有条件'; break }
    used++
    keyLen += COL_BYTES[col]
    if (c.op !== '=') { stoppedAt = col + ' 是范围条件(' + c.op + ')，排在它后面的列无法用于定位'; break }
  }
  return { used: used, keyLen: keyLen, stoppedAt: stoppedAt }
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

const CASES = [
  'a = 1',
  'a = 1 AND b = 2',
  'a = 1 AND b = 2 AND c = 3',
  'a = 1 AND c = 3',
  'b = 2',
  'a = 1 AND b > 2 AND c = 3',
]

log('联合索引: (' + INDEX.join(', ') + ')')
log('')
log(pad('WHERE 条件', 34) + pad('用到几列', 12) + pad('key_len', 11) + '说明')
log('-'.repeat(74))
for (const w of CASES) {
  const r = analyze(w)
  let note = r.stoppedAt ? r.stoppedAt : '全部用上'
  log(pad(w, 34) + pad(r.used, 12) + pad(r.keyLen + ' B', 11) + note)
}

log('')
log('👉 第 4 条 a = 1 AND c = 3 只用到 1 列：b 断了，c 就接不上。')
log('   这不是数据库偷懒，是索引本身按 (a,b,c) 的字典序排的 —— ')
log('   在 a 相同的那些行里，c 并不是有序的，所以没法用 c 来定位。')
log('')
log('👉 第 5 条 b = 2 一列都用不上：最左前缀必须从第一列开始。')
log('')
log('👉 第 6 条 a = 1 AND b > 2 AND c = 3 用到 2 列：')
log('   b 是范围条件，虽然 b 本身还能用，但它后面的 c 已经无序了。')
log('   这就是「范围列要放在联合索引最后」的原因。')
`

const failJudger = `// 索引失效判定器：给出索引列和条件写法，判断能不能用上索引
function judge(indexCols, cond) {
  const c = cond
  if (c.fn) return { ok: false, why: '对索引列用了函数 ' + c.fn + '()，排序被破坏' }
  if (c.cast) return { ok: false, why: '隐式类型转换 = 对列做了一次转换运算' }
  if (c.like && c.like[0] === '%') return { ok: false, why: 'LIKE 以 % 开头，前缀不确定' }
  if (c.or && !c.orEveryColIndexed)
    return { ok: false, why: 'OR 有一侧没索引，只能退化成全表扫描' }
  if (c.op === '!=' || c.op === 'NOT IN')
    return { ok: 'maybe', why: '需要看区分度：过滤后剩得少才可能走索引' }
  const pos = indexCols.indexOf(c.col)
  if (pos < 0) return { ok: false, why: '这一列不在索引里' }
  if (pos > 0 && !c.prefixOk)
    return { ok: false, why: '最左前缀断了（索引是 ' + indexCols.join(',') + '）' }
  return { ok: true, why: '可以走索引' }
}

const CASES = [
  { w: "WHERE a = 1", idx: ['a'], c: { col: 'a', op: '=' } },
  { w: "WHERE YEAR(created_at) = 2026", idx: ['created_at'], c: { col: 'created_at', op: '=', fn: 'YEAR' } },
  { w: "WHERE phone = 13800000000 (VARCHAR)", idx: ['phone'], c: { col: 'phone', op: '=', cast: true } },
  { w: "WHERE name LIKE '%涛'", idx: ['name'], c: { col: 'name', op: 'LIKE', like: '%涛' } },
  { w: "WHERE name LIKE '张%'", idx: ['name'], c: { col: 'name', op: 'LIKE', like: '张%' } },
  { w: "WHERE a = 1 OR b = 2  (b 无索引)", idx: ['a'], c: { col: 'a', op: '=', or: true, orEveryColIndexed: false } },
  { w: "WHERE a != 1", idx: ['a'], c: { col: 'a', op: '!=' } },
  { w: "WHERE c = 3   (索引是 a,b,c)", idx: ['a', 'b', 'c'], c: { col: 'c', op: '=' } },
]

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

for (const item of CASES) {
  const r = judge(item.idx, item.c)
  const mark = r.ok === true ? '✅ 走索引' : (r.ok === 'maybe' ? '⚠️ 看情况' : '❌ 不走索引')
  log(pad(item.w, 40) + mark)
  log('   ' + r.why)
}

log('')
log('👉 第 2~4 条是同一个根因：索引是一份「按列值排好的目录」，')
log('   你对列做任何加工(函数、类型转换、前缀模糊)，这份目录就对不上了。')
log('')
log('👉 第 7 条 a != 1 被标成「看情况」而不是「一定不行」—— ')
log('   如果符合条件的数据只剩 1%，优化器很可能照样走索引。')
log('   所以「!= 一定不走索引」是经验，不是定律，一切以 EXPLAIN 为准。')
`
</script>
