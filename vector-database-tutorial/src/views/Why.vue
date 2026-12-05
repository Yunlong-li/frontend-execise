<template>
  <div>
    <h1 class="page-title">为什么需要向量库</h1>
    <p class="page-subtitle">从「字面对得上」到「意思听得懂」—— Embedding 与高维空间的第一课</p>

    <!-- ===== Embedding ===== -->
    <h2 class="section-title">🔢 Embedding：把内容变成坐标</h2>
    <div class="section-content">
      <p>Embedding 模型读入一段内容，输出一个<strong>固定长度的浮点数组</strong>。
      比如 <code>text-embedding-3-small</code> 输出 1536 个数，
      <code>bge-m3</code> 输出 1024 个数。这串数字不是随机的 ——
      模型在训练时被反复要求「让意思相近的内容靠得更近」，所以它被压进了一个有结构的空间。</p>
      <p>关键性质有两条：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 170"
        role="img"
        aria-label="Embedding 把文本变成向量，再用向量找到语义相近的文本"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="why-embed-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="170" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <path
          v-for="i in 2"
          :key="'embed-arrow-' + i"
          :d="embedArrow(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-end="url(#why-embed-arrow)"
        />
        <g v-for="(node, i) in embedNodes" :key="'embed-node-' + i">
          <rect
            :x="node.x"
            y="54"
            width="290"
            height="62"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 20"
            y="75"
            dominant-baseline="central"
            :fill="node.text"
            font-size="15"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            y="100"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12.5"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ embeddingFacts }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 最容易忽略的一条：</strong>向量空间是<strong>模型专属</strong>的。
      用模型 A 建的索引，用模型 B 编查询向量 —— 两个空间毫无关系，
      算出来的相似度是纯噪声。<strong>换模型 = 换空间 = 必须全量重建索引</strong>，
      这是线上迁移最常翻车的地方。
    </div>

    <!-- ===== 三级台阶 ===== -->
    <h2 class="section-title">🪜 检索的三级台阶</h2>
    <div class="section-content">
      <p>从「关键词」走到「语义」，中间其实隔了两个台阶。理解自己在哪一级，才知道该买什么工具。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>级别</th><th>做法</th><th>能解决</th><th>解决不了</th></tr>
      </thead>
      <tbody>
        <tr><td>L1 字面匹配</td><td>倒排索引 / <code>LIKE</code></td><td>精确词、专有名词</td><td>同义词、错别字、跨语言</td></tr>
        <tr><td>L2 同义扩展</td><td>同义词词典 + 人工规则</td><td>少量已知同义词</td><td>没见过的新说法，维护成本爆炸</td></tr>
        <tr><td>L3 语义向量</td><td>Embedding + ANN 检索</td><td>「意思相近」的一切</td><td>精确的 ID、数字、代码符号</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 注意 L3 的短板：</strong>向量检索<strong>不擅长精确匹配</strong>。
      搜订单号 <code>SO20261006001</code>、报错码 <code>E1042</code>、函数名 <code>useState</code>
      这类「必须一字不差」的东西，向量检索往往不如倒排索引准。
      这正是第 ⑦ 章要讲的<strong>混合检索</strong>存在的理由。
    </div>

    <!-- ===== 传统索引为何失灵 ===== -->
    <h2 class="section-title">🚧 传统索引为什么在高维失灵</h2>
    <div class="section-content">
      <p><strong>B+ 树</strong>依赖一件事：数据能排出一个全序（谁大谁小）。它是按第一维建的有序结构，
      可向量有 1536 维 —— 就算按第 1 维排好，剩下 1535 维仍然要全表扫。
      多维空间里没有天然的「先后」。</p>
      <p><strong>倒排索引</strong>依赖另一件事：查询能被拆成一组词，然后求这些词的交集。
      可「退货」和「退款」字面上毫无重合，倒排表里根本找不到对方。语义相近，
      恰恰意味着<strong>词面可以不重合</strong>。</p>
      <p>那退一步，暴力扫描总可以吧？可以，而且结果 100% 准确 —— 问题在于代价是
      <code>O(N × d)</code>：100 万条 × 1536 维，每次查询就是 15 亿次浮点乘加。
      单次几秒起步，QPS 上不去。于是只剩一条路：<strong>用近似换速度</strong>，这就是 ANN。</p>
    </div>

    <!-- ===== 维度灾难 ===== -->
    <h2 class="section-title">📉 亲测「维度灾难」</h2>
    <div class="section-content">
      <p>ANN 不是随便近似 —— 高维空间有个反直觉的性质：<strong>维度越高，
      「最相似的邻居」和「随便一个路人」的差别越小</strong>，所有距离都挤在一起。
      这就是<strong>距离集中现象</strong>（维度灾难的核心表现）。
      下面这个实验能把它测出来。</p>
    </div>

    <pre class="code-block">{{ experimentSetup }}</pre>

    <CodeRunner :initial-code="curseOfDimensionality" />

    <div class="highlight-box error">
      <strong>🔍 实验结果怎么读：</strong>看最后一列「突出度」。2 维时最近邻比平均值高出 0.5 以上，
      信号非常响亮；到 1536 维时只剩 0.05 左右 —— 真正相关的那个文档，
      和一堆无关文档的相似度<strong>几乎一样</strong>。
      这说明：高维下「排序」本身变得脆弱，所以索引参数（第 ④ 章）、
      重排（第 ⑦ 章）这些「精修」手段才如此重要。
    </div>

    <!-- ===== 什么时候不该用 ===== -->
    <h2 class="section-title">🙅 什么时候<em>不</em>该用向量库</h2>
    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>更该用什么</th><th>原因</th></tr>
      </thead>
      <tbody>
        <tr><td>查订单、查用户，条件明确</td><td>普通 B+ 树索引</td><td>精确匹配，向量检索反而更差更慢</td></tr>
        <tr><td>总量只有几千条</td><td>直接暴力算</td><td>毫秒级就扫完了，加索引是纯负担</td></tr>
        <tr><td>需要事务、强一致、多表 JOIN</td><td>Postgres（可加 pgvector）</td><td>向量库大多不做完整事务</td></tr>
        <tr><td>只要关键词搜索</td><td>倒排索引 / ES</td><td>没有语义需求就别引入复杂度</td></tr>
        <tr><td>要聚合、报表、范围统计</td><td>OLAP / 关系库</td><td>向量库的分析能力很弱</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      Embedding 把内容变成高维坐标；语义相近 = 坐标相近；
      传统索引（B+ 树、倒排）因为「没有全序」和「要求词面重合」而失灵；
      高维空间的距离集中现象又让暴力扫描既慢又不稳。
      于是向量库的核心命题变成：<strong>怎么在保证召回的前提下，少算一点</strong> —— 这就是第 ③ 章的索引。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// Embedding 语义映射图：文本 → 向量 → 相近文本
const embedNodes = [
  { x: 30, title: '「如何申请退款」', desc: '一段自然语言文本', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { x: 345, title: '[0.021, -0.088, 0.145, …]', desc: 'Embedding 输出的定长向量', bg: '#ecfeff', border: '#a5f3fc', text: '#0e7490' },
  { x: 660, title: '「退货流程说明」', desc: '语义相近 → 坐标相近', bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d' },
]
const embedArrow = (i: number) =>
  'M ' + (embedNodes[i].x + 290) + ' 85 L ' + (embedNodes[i + 1].x - 4) + ' 85'

const embeddingFacts = `# 1) 定长：不管输入多长，输出维度固定
emb("你好")                     -> [1536 个数]
emb("你好呀，今天天气真不错啊")   -> [1536 个数]

# 2) 语义相近 → 向量相近
cos(emb("怎么退款"), emb("退货流程"))   ≈ 0.86   ← 字面完全不同,但很近
cos(emb("怎么退款"), emb("今天天气"))   ≈ 0.11   ← 毫不相关

# 3) 向量能做算术(经典例子)
emb("国王") - emb("男人") + emb("女人") ≈ emb("女王")

# 4) 模型换了,整套向量作废
A 模型编出的 [0.1, 0.9, ...]  与  B 模型编出的 [0.1, 0.9, ...]
两个数组长得一样,含义毫无关系 —— 不能混用、不能混存。

# 5) 真实存储形态(以 pgvector 为例)
CREATE TABLE chunks (
  id        bigserial PRIMARY KEY,
  content   text,
  source    text,
  embedding vector(1536)      -- 维度必须写死
);`

const experimentSetup = `# 实验设计
1. 在高维空间里随机撒 200 个单位向量(长度都为 1)
2. 另取一个查询向量 q,和这 200 个分别算余弦相似度
3. 统计三个数: 最相似 / 平均值 / 最不相似
4. 观察 "最相似 − 平均值" 这个差值(突出度) 随维度怎么变

# 预期: 维度越高, 差值越小, 排序越没辨识度

# 注: 用固定种子的伪随机数, 保证每次运行结果一致`

const curseOfDimensionality = `// 固定种子的伪随机数，保证每次运行结果一致
let seed = 20261006
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648
  return seed / 2147483648
}
function unitVec(dim) {
  const v = []
  for (let i = 0; i < dim; i++) v.push(rnd() * 2 - 1)
  let n = 0
  for (let i = 0; i < dim; i++) n += v[i] * v[i]
  n = Math.sqrt(n)
  for (let i = 0; i < dim; i++) v[i] = v[i] / n
  return v
}
function cosine(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s   // 单位向量: 内积就等于余弦
}

log('实验: 高维空间撒 200 个随机单位向量, 看"最近邻"到底有多突出')
log('')
log('dim     top       bottom    mean      gap(top-mean)')
log('--------------------------------------------------')

const dims = [2, 8, 64, 256, 1536]
const N = 200
for (const d of dims) {
  const q = unitVec(d)
  const sims = []
  for (let i = 0; i < N; i++) sims.push(cosine(q, unitVec(d)))
  sims.sort(function (a, b) { return b - a })
  const top = sims[0]
  const bottom = sims[sims.length - 1]
  let sum = 0
  for (let i = 0; i < sims.length; i++) sum += sims[i]
  const mean = sum / sims.length
  log(
    String(d).padEnd(8) +
    top.toFixed(3).padEnd(10) +
    bottom.toFixed(3).padEnd(10) +
    mean.toFixed(3).padEnd(10) +
    (top - mean).toFixed(3)
  )
}

log('')
log('👉 看 gap 那一列: 2 维时还有 1.0 左右, 1536 维时只剩 0.06。')
log('   维度越高, "最相似的"和"随便一个路人"越难区分。')
log('   所以高维检索必须靠模型训练出的语义结构,')
log('   再配上 ANN 索引 + 重排, 才能把信号捞出来。')`
</script>
