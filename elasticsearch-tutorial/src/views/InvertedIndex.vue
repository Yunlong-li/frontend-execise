<template>
  <div>
    <h1 class="page-title">核心概念与倒排索引</h1>
    <p class="page-subtitle">倒排索引（Inverted Index）—— Elasticsearch 快，全靠这一张表</p>

    <!-- ===== 正排 vs 倒排 ===== -->
    <h2 class="section-title">🔁 正排索引 vs 倒排索引</h2>
    <div class="section-content">
      <p>先说清楚「正排」和「倒排」这两个词在说什么。它们描述的是<strong>索引的方向</strong>，
      也就是「你用什么去查什么」。</p>
      <p><strong>正排索引（Forward Index）</strong>的映射是「<strong>文档 → 内容</strong>」：
      我知道文档 id，就能拿到它的全部内容。这就是 MySQL 的主键索引、也是 ES 里 <code>_source</code> 的形态。
      按 id 取详情飞快，但你要问「哪些文档包含『手机』」，它只能一份份翻。</p>
      <p><strong>倒排索引（Inverted Index）</strong>把关系反过来，映射是「<strong>词 → 文档 id 列表</strong>」：
      先问词，直接拿到「含这个词的所有文档」。搜索框天生就是「给我词、还我文档」，
      所以倒排才是搜索的最优结构。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>对比项</th><th>正排索引（Forward Index）</th><th>倒排索引（Inverted Index）</th></tr>
      </thead>
      <tbody>
        <tr><td>映射方向</td><td>文档 id → 文档内容</td><td>词项 term → 文档 id 列表</td></tr>
        <tr><td>擅长查询</td><td>按 id 精确取一条</td><td>按关键词找一批文档</td></tr>
        <tr><td>查询复杂度</td><td>O(1) 定位</td><td>O(1) 定位到词，再读倒排列表</td></tr>
        <tr><td>典型代表</td><td>MySQL 聚簇索引、ES 的 <code>_source</code></td><td>Lucene 索引、ES 的检索核心</td></tr>
        <tr><td>搜索场景</td><td>不可用（要遍历全部文档）</td><td>这正是它被发明出来的原因</td></tr>
      </tbody>
    </table>

    <pre class="code-block">{{ forwardVsInverted }}</pre>

    <!-- ===== 结构 ===== -->
    <h2 class="section-title">🧱 倒排索引长什么样：词典 + 倒排列表</h2>
    <div class="section-content">
      <p>一张倒排索引由两部分组成，缺一不可：</p>
      <p><strong>① 词典（Term Dictionary）</strong>：所有出现过的词项，<strong>按字典序排好</strong>，
      底层是 FST（有限状态转换器），可以用很小的内存放下千万级词条，并且支持前缀查找。
      词典的作用是「快速判断这个词存在吗、它的倒排列表在哪」。</p>
      <p><strong>② 倒排列表（Posting List）</strong>：词典里每个词后面挂着的一串记录，
      每条记录是一个「倒排项（Posting）」，包含三个关键信息：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>Posting 里的字段</th><th>含义</th><th>拿来干什么</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>docId</strong></td><td>包含该词的文档编号</td><td>定位文档，做集合的交/并运算</td></tr>
        <tr><td><strong>词频 TF</strong>（Term Frequency）</td><td>该词在这篇文档里出现了几次</td><td><strong>相关性打分</strong>：出现越多越相关</td></tr>
        <tr><td><strong>位置 position</strong></td><td>该词在文档中是第几个词</td><td><strong>短语查询</strong>（match_phrase）和<strong>高亮</strong></td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 为什么 docId 要按升序存？</strong>因为查询天生是「求交集」——
      搜「手机 小米」就是拿「手机」的倒排列表和「小米」的倒排列表做<strong>有序链表归并求交</strong>。
      排好序才能用双指针 O(n+m) 扫一遍，这也是为什么 ES 的 <code>must</code> 条件越多、越能快速缩小候选集。
    </div>

    <pre class="code-block">{{ postingStructure }}</pre>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰实验：从零实现「分词 → 建索引 → 检索打分」</h2>
    <div class="section-content">
      <p>下面这段代码把 ES 的核心链路完整地走了一遍：<strong>分词器切词 → 建倒排索引（含 TF 与 position）
      → 用查询词去词典里找倒排列表 → 用简化版 BM25 打分排序</strong>。看完你就明白
      「搜『手机』为什么能秒回，而且第一条往往最该看」。</p>
    </div>

    <CodeRunner :initial-code="invertedIndexSim" />

    <div class="highlight-box warning">
      <strong>⚠️ 关于打分：</strong>上面用的是<strong>简化版 BM25</strong>。真实 ES 的打分公式还包含
      <strong>IDF</strong>（逆文档频率：越罕见的词权重越高）、<strong>字段长度归一化</strong>
      （短标题里的命中比长正文里的命中更值钱）以及 <code>boost</code> 人工提权。
      第 ③ 章会专门讲怎么调它。
    </div>

    <!-- ===== 段与不可变 ===== -->
    <h2 class="section-title">🧊 段（Segment）与不可变性：删改为什么是「标记 + 合并」</h2>
    <div class="section-content">
      <p>这是 ES 里最容易被忽略、但面试和排障都会踩到的机制。Lucene 的索引不是一个整体，
      而是由<strong>一堆段（Segment）</strong>拼起来的，每个段本质上是一个<strong>独立的、只读的小索引</strong>。</p>
      <p>为什么不许改？因为<strong>不可变（immutable）带来了一连串好处</strong>：不用加锁就能并发读、
      文件可以被操作系统缓存住、崩溃恢复简单（段写坏了丢掉重来即可）、还能安全地压缩存储。
      代价就是：<strong>你没法原地更新一条文档</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>操作</th><th>ES 实际做了什么</th><th>你要注意什么</th></tr>
      </thead>
      <tbody>
        <tr><td>新增</td><td>写进一个新的小段（或先落内存 buffer）</td><td>段太多会拖慢查询，靠后台合并收敛</td></tr>
        <tr><td><strong>删除</strong></td><td>在段的 <code>.del</code> 文件里<strong>标记</strong>该 docId 已删，查询时过滤掉</td><td>磁盘空间不会立刻释放，要等段合并</td></tr>
        <tr><td><strong>更新</strong></td><td>先把旧文档<strong>标记删除</strong>，再写入一条<strong>全新的文档</strong></td><td>更新 = 删 + 写，<strong>写放大严重</strong>，别拿 ES 当高频更新的计数器</td></tr>
        <tr><td>段合并（Merge）</td><td>后台把多个小段合并成大段，物理丢弃被标记的文档</td><td>合并会吃 IO/CPU，用 <code>_forcemerge</code> 要谨慎</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 常见误区：</strong>「我在 Kibana 里删了 100 万条，磁盘怎么没变小？」
      ——因为删除只是打了标记，只有段合并之后空间才会真正回收。这也是日志场景
      （按天建索引、过期直接删索引）比「在一个大索引里删数据」更受欢迎的原因。
    </div>

    <!-- ===== 写入链路 ===== -->
    <h2 class="section-title">⚡ 写入链路与近实时（NRT）</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 360"
        role="img"
        aria-label="写入链路四步：写入请求写入 buffer 与 translog、refresh 默认 1 秒、新段可见可被搜到、flush 与段合并落盘收敛"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="360" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="writeY(0)"
          x2="52"
          :y2="writeY(writeSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in writeSteps" :key="step.num">
          <rect
            x="88"
            :y="writeY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="writeY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="writeY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="writeY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="writeY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="writeY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="section-content">
      <p>一条文档写入 ES，要经过这么几步：</p>
      <p><strong>1. 进内存 buffer 并写 translog。</strong>此时数据还在内存里，
      就算机器突然断电，也能靠 translog（事务日志）重放恢复，数据不会丢。但此刻<strong>还搜不到</strong>。</p>
      <p><strong>2. refresh。</strong>默认每 <strong>1 秒</strong>把 buffer 里的内容生成一个新的段，
      打开给搜索用。这一步是「近实时（Near Real Time, NRT）」的来源 ——
      <strong>不是实时，是「1 秒内可见」</strong>。</p>
      <p><strong>3. flush。</strong>把内存里的段 fsync 到磁盘，清空 translog，保证持久化。</p>
      <p><strong>4. 段合并。</strong>后台线程持续把小段并成大段，回收被标记删除的空间。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 近实时不是实时 —— 这是排障时第一个要想到的点。</strong>
      用户下单后立刻去订单列表搜不到，很可能不是数据没写进去，而是 refresh 还没到。
      实时性要求高的场景可以写入时带 <code>?refresh=wait_for</code>（等下一次 refresh 再返回）
      或 <code>?refresh=true</code>（立刻刷新，但性能差，<strong>批量导入时千万别用</strong>）。
    </div>

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 应用场景：这套机制在现实中意味着什么</h2>
    <table class="data-table">
      <thead>
        <tr><th>现象</th><th>底层原因</th><th>处理方式</th></tr>
      </thead>
      <tbody>
        <tr><td>商品上架后，1 秒内就能被搜到</td><td>refresh_interval 默认 1s</td><td>正常现象，不用管</td></tr>
        <tr><td>刚写入的数据「搜不到」</td><td>refresh 还没触发，或同步链路（MQ/Canal）有延迟</td><td>写入带 <code>refresh=wait_for</code>；先查同步链路，再怀疑 ES</td></tr>
        <tr><td>批量导入 1000 万商品时集群卡死</td><td>每条都触发 refresh + 段合并风暴</td><td>导入前把 <code>refresh_interval</code> 设为 <code>-1</code>，导完再改回来</td></tr>
        <tr><td>删了数据磁盘却没释放</td><td>标记删除，等段合并</td><td>日志类数据按天建索引，过期直接 <code>DELETE /logs-2026-09-01</code></td></tr>
        <tr><td>文章频繁改标题，ES 写入压力大</td><td>更新 = 标记删除 + 重写整条文档</td><td>高频变动的字段（库存、销量）不要放 ES，或用 <code>_update</code> 局部更新</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>正排「文档找内容」，倒排「词找文档」；
      词典定位、倒排列表带 <strong>docId / TF / 位置</strong>；
      段不可变，删改靠<strong>标记删除 + 段合并</strong>；
      写入先落 buffer + translog，<strong>refresh 1 秒</strong>才可见 —— 是近实时，不是实时。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 写入链路：纵向步骤轨道
const writeSteps = [
  { num: '1', title: '写入请求', desc: 'buffer + translog', color: '#005571', text: '#003f54' },
  { num: '2', title: 'refresh', desc: '默认 1 秒', color: '#005571', text: '#003f54' },
  { num: '3', title: '新段可见', desc: '可以被搜到', color: '#005571', text: '#003f54' },
  { num: '4', title: 'flush + 段合并', desc: '落盘收敛', color: '#005571', text: '#003f54' },
]

const writeY = (i: number) => 60 + i * 76

const forwardVsInverted = `【正排索引】文档 → 内容
  doc_1 → "小米手机 Pro 5G 旗舰"
  doc_2 → "华为手机 Mate 系列"
  doc_3 → "手机壳 硅胶保护套"
  查 "手机"：只能把 3 条都读出来逐个 contains  →   O(文档总数)

【倒排索引】词 → 文档 id 列表
  手机  → [1, 2, 3, 4, 5, 7]
  pro   → [1]
  小米  → [1, 6]
  华为  → [2, 7]
  查 "手机"：词典里 O(1) 命中"手机" → 直接读出 [1,2,3,4,5,7]  →   O(命中文档数)`

const postingStructure = `词典 (Term Dictionary)           倒排列表 (Posting List)
┌────────┬──────────────────────────────────────────────────┐
│  手机  │ → (docId:1, tf:1, pos:[1])  (docId:2, tf:1, pos:[1]) ... │
│  pro   │ → (docId:1, tf:1, pos:[2])                        │
│  小米  │ → (docId:1, tf:1, pos:[0])  (docId:6, tf:1, pos:[0]) │
│  华为  │ → (docId:2, tf:1, pos:[0])                        │
└────────┴──────────────────────────────────────────────────┘
   ↑ 按字典序排列，底层 FST          ↑ 按 docId 升序，便于求交集

查 "小米 手机"：
  读「小米」→ [1, 6]     读「手机」→ [1, 2, 3, 4, 5, 7]
  双指针归并求交 → [1]   ← doc_1 同时命中两个词，得分最高`

const invertedIndexSim = `// ================= 1. 语料：几条商品标题 =================
const docs = [
  { id: 1, title: '小米手机 Pro 5G 旗舰' },
  { id: 2, title: '华为手机 Mate 系列' },
  { id: 3, title: '手机壳 硅胶保护套' },
  { id: 4, title: '苹果手机 iPhone 15' },
  { id: 5, title: '手机支架 桌面懒人' },
  { id: 6, title: '小米平板 6 大屏' },
  { id: 7, title: '华为手机 手机壳 套装' },
  { id: 8, title: '蓝牙耳机 主动降噪' }
]

// ================= 2. 分词器（Analyzer 的极简版）=================
// 中文按 2-gram 切（模拟 ik_smart 的粗粒度），英文数字整体当一个词
function tokenize(text) {
  const lower = text.toLowerCase()
  const out = []
  let ascii = ''
  let cjk = ''
  const flushAscii = function () { if (ascii) { out.push(ascii); ascii = '' } }
  const flushCjk = function () {
    if (!cjk) return
    if (cjk.length === 1) out.push(cjk)
    for (let i = 0; i < cjk.length - 1; i++) out.push(cjk.slice(i, i + 2))
    cjk = ''
  }
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i]
    const code = ch.charCodeAt(0)
    if (code >= 0x4e00 && code <= 0x9fa5) { flushAscii(); cjk += ch }
    else if (code === 32 || code === 45) { flushAscii(); flushCjk() }
    else { flushCjk(); ascii += ch }
  }
  flushAscii(); flushCjk()
  return out
}
log('标题 "小米手机 Pro 5G" 的分词：', tokenize('小米手机 Pro 5G'))

// ================= 3. 建倒排索引 =================
// index: term -> { docId: { tf, positions } }
const index = {}
const docLen = {}
for (const d of docs) {
  const tokens = tokenize(d.title)
  docLen[d.id] = tokens.length
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (!index[t]) index[t] = {}
    if (!index[t][d.id]) index[t][d.id] = { tf: 0, positions: [] }
    index[t][d.id].tf++
    index[t][d.id].positions.push(i)      // 记录位置，供短语查询/高亮用
  }
}
log('')
log('词典词条数 =', Object.keys(index).length)
log('词条 "手机" 的倒排列表：')
for (const id in index['手机']) {
  const p = index['手机'][id]
  log('   docId=' + id + '  tf=' + p.tf + '  positions=[' + p.positions.join(',') + ']')
}

// ================= 4. 检索 + 简化 BM25 打分 =================
const N = docs.length
let totalLen = 0
for (const d of docs) totalLen += docLen[d.id]
const avgdl = totalLen / N
const K1 = 1.2
const B = 0.75

function search(query) {
  const tokens = tokenize(query)
  const terms = []
  for (const t of tokens) { if (terms.indexOf(t) === -1) terms.push(t) }   // 去重
  const scores = {}
  const matched = {}
  for (const t of terms) {
    const entry = index[t]
    if (!entry) continue
    const df = Object.keys(entry).length
    // IDF：越罕见的词，权重越高
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5))
    for (const idStr in entry) {
      const id = Number(idStr)
      const tf = entry[idStr].tf
      const norm = 1 - B + B * (docLen[id] / avgdl)   // 字段长度归一化
      scores[id] = (scores[id] || 0) + idf * (tf * (K1 + 1)) / (tf + K1 * norm)
      matched[id] = (matched[id] || 0) + 1
    }
  }
  const list = []
  for (const id in scores) {
    list.push({ id: Number(id), score: scores[id], hit: matched[id] })
  }
  list.sort(function (a, b) { return b.score - a.score })
  return { terms: terms, list: list }
}

function pad(s, n) {
  let str = String(s)
  while (str.length < n) str += ' '
  return str
}

function report(query) {
  const r = search(query)
  log('')
  log('========== 查询：' + query + ' ==========')
  log('分词结果：[' + r.terms.join(', ') + ']  → 命中 ' + r.list.length + ' 篇')
  if (r.list.length === 0) { log('（无结果）'); return }
  log(pad('排名', 6) + pad('docId', 8) + pad('得分', 10) + pad('命中词数', 10) + '标题')
  for (let i = 0; i < r.list.length; i++) {
    const it = r.list[i]
    log(pad(i + 1, 6) + pad(it.id, 8) + pad(it.score.toFixed(4), 10) + pad(it.hit, 10) + docs[it.id - 1].title)
  }
}

report('手机')
report('小米 手机')      // 两个词都命中的 doc_1 会被顶到第一 —— 这就是 should 的加分
report('手机壳')

log('')
logSuccess('倒排索引 = 词典 + 倒排列表；打分 = IDF × 词频饱和 × 长度归一化')`
</script>
