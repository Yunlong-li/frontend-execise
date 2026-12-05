<template>
  <div>
    <h1 class="page-title">实战：RAG 检索链路</h1>
    <p class="page-subtitle">把前九章串起来 —— 从切块入库到混合检索、重排与量化评估</p>

    <!-- ===== 全链路 ===== -->
    <h2 class="section-title">🧭 全链路：写入一次，查询很多次</h2>
    <div class="section-content">
      <p>RAG 的检索部分只有两条链路，但每条上的每一步都会影响最终效果。
      前面九章分别讲了其中一环，这一章把它们接起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 590"
        role="img"
        aria-label="RAG 检索链路七步：切块、Embedding、入库建索引、查询改写、混合召回、重排、拼 Prompt"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="590" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="ragY(0)"
          x2="52"
          :y2="ragY(ragSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(step, i) in ragSteps" :key="step.num">
          <rect
            x="88"
            :y="ragY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="ragY(i) - 31" width="6" height="62" rx="3" fill="#0e7490" />
          <circle cx="52" :cy="ragY(i)" r="18" fill="#0e7490" />
          <text
            x="52"
            :y="ragY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="ragY(i) - 9"
            dominant-baseline="central"
            fill="#155e75"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="ragY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <pre class="code-block">{{ fullPipeline }}</pre>

    <!-- ===== 查询侧增强 ===== -->
    <h2 class="section-title">🔧 查询侧增强：用户的问题往往不是好的检索词</h2>
    <table class="data-table">
      <thead>
        <tr><th>手段</th><th>做法</th><th>解决什么</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>查询改写</strong></td>
          <td>用小模型把口语化问题改写成检索友好的表述</td>
          <td>「这玩意儿咋退啊」→「退款申请流程」</td>
          <td>一次额外的 LLM 调用</td>
        </tr>
        <tr>
          <td><strong>多查询（Multi-Query）</strong></td>
          <td>生成 3~5 个不同角度的子问题，各自检索后融合</td>
          <td>单一表述漏召回</td>
          <td>N 倍检索开销，用 RRF 合并</td>
        </tr>
        <tr>
          <td><strong>HyDE</strong></td>
          <td>先让 LLM 编一段「假想的答案」，再用它去检索</td>
          <td>问题与答案表述差异大时对齐分布</td>
          <td>一次生成，可能引入幻觉偏移</td>
        </tr>
        <tr>
          <td><strong>多轮改写</strong></td>
          <td>把「那它呢？」结合上文补全成完整问题</td>
          <td>多轮对话里的指代消解</td>
          <td>依赖对话历史，实现较复杂</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 顺序很重要：</strong>查询增强是<strong>在检索之前</strong>做的，
      每次改造都会放大后面的开销（多查询 = 多倍检索）。
      所以先确认<strong>基础检索本身是健康的</strong>（分块对、度量对、参数调过），
      再去加这些花活。基础不行的时候，加再多改写也只是在噪声里捞。
    </div>

    <!-- ===== 端到端 ===== -->
    <h2 class="section-title">🧪 端到端：搭一条完整的检索链路</h2>
    <div class="section-content">
      <p>下面把三件事真的实现一遍，用一个 12 篇文档的小语料：</p>
      <p><strong>稠密检索</strong>：用手工构造的「概念向量」代替真实 Embedding，所以它能处理同义词。<br />
      <strong>稀疏检索</strong>：真正实现一个 BM25，所以它能精确命中 <code>E1042</code> 这类词。<br />
      <strong>融合与重排</strong>：RRF 合并两路结果，再叠一层「模拟的重排器」。</p>
      <p>最后用 <strong>Recall@3</strong> 和 <strong>MRR</strong> 把四种方案量出来对比。</p>
    </div>

    <CodeRunner :initial-code="miniRag" />

    <div class="highlight-box success">
      <strong>✅ 这个实验最重要的结论：</strong>
      稠密和稀疏<strong>短板不在同一处</strong> ——
      稀疏听不懂「我不想要了」这种口语，<strong>一个词都匹配不上</strong>（Recall@3 只有 50%）；
      稠密虽然召回了精确报错码，却<strong>把泛泛的「权限申请流程」排在了前面</strong>（那一问 MRR 只有 0.5）。
      融合之后，Recall@3 回到 100%，MRR 从 0.800 / 0.900 一起抬到 1.000；
      再叠一层重排，名次接着被摆正。
      <strong>这就是「混合检索 + 重排」成为当前 RAG 默认形态的原因。</strong>
    </div>

    <!-- ===== 评估 ===== -->
    <h2 class="section-title">📏 怎么知道做得好不好：四个指标</h2>
    <table class="data-table">
      <thead>
        <tr><th>指标</th><th>问的问题</th><th>怎么算</th><th>注意</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Recall@k</strong></td>
          <td>该找到的答案，有没有进前 k？</td>
          <td>前 k 里的相关条数 ÷ 全部相关条数</td>
          <td>检索阶段最重要的指标。漏了就再也救不回来</td>
        </tr>
        <tr>
          <td><strong>Precision@k</strong></td>
          <td>前 k 条里有多少是真相关的？</td>
          <td>前 k 里的相关条数 ÷ k</td>
          <td>关心噪声和 token 成本时看它</td>
        </tr>
        <tr>
          <td><strong>MRR</strong></td>
          <td>第一条相关结果排在第几？</td>
          <td>1 ÷ 第一条相关结果的排名，再对查询取平均</td>
          <td>只奖励「第一条」，适合问答式场景</td>
        </tr>
        <tr>
          <td><strong>nDCG@k</strong></td>
          <td>整体排序质量如何（考虑相关程度分级）？</td>
          <td>DCG@k ÷ 理想排序的 IDCG@k</td>
          <td>能表达「很相关 / 有点相关」的差异</td>
        </tr>
      </tbody>
    </table>

    <CodeRunner :initial-code="metricsLab" />

    <div class="highlight-box error">
      <strong>🚨 评估最容易踩的三个坑：</strong><br />
      ① <strong>没有标准答案就调参</strong>。手动试几条查询觉得「好像变好了」，
      是最常见也最贵的自我欺骗。至少准备 100~200 条真实查询 + 标注。<br />
      ② <strong>只看检索指标，不看生成指标</strong>。检索对了，LLM 还是可能编。
      生成侧要看<strong>忠实度</strong>（答案是否只依据召回内容）和<strong>答案相关性</strong>。<br />
      ③ <strong>上线后就不再测</strong>。数据会漂移 —— 新文档、新说法、新用户行为，
      召回率会<strong>在没有任何代码改动的情况下悄悄下降</strong>。定期用评测集复算是必须的。
    </div>

    <!-- ===== 调优顺序 ===== -->
    <h2 class="section-title">🔧 调优顺序：别一上来就换库</h2>
    <div class="section-content">
      <p>RAG 效果不好时，改动项的性价比是<strong>极不均匀</strong>的。
      按下面的顺序排查，能省下大量时间和预算。</p>
    </div>

    <pre class="code-block">{{ tuningOrder }}</pre>

    <div class="highlight-box success">
      <strong>🧠 全书收束：</strong>
      向量库不是一个「装上去就好」的组件，它是一条链路上的一个环节 ——
      <strong>分块决定上限，模型决定语义质量，索引与参数决定能不能在预算内召回，
      过滤决定能不能只召回该看的内容，量化决定规模能不能撑住，
      混合检索与重排决定最终的排序质量</strong>。
      而贯穿这一切的，是<strong>先用评测集把指标量出来</strong>。
      没有度量，所有的「优化」都只是感觉。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// RAG 检索链路：写入三步 + 查询四步
const ragSteps = [
  { num: '1', title: '切块', desc: '按结构切成召回的最小单位' },
  { num: '2', title: 'Embedding', desc: '逐块编码成固定维度向量' },
  { num: '3', title: '入库 + 建索引', desc: '批量 upsert 并训练 ANN 索引' },
  { num: '4', title: '查询改写', desc: '把口语问题改成检索友好表述' },
  { num: '5', title: '混合召回', desc: '稠密 + 稀疏两路，各取 top-100' },
  { num: '6', title: '重排', desc: 'Cross-Encoder 精排取 top-10' },
  { num: '7', title: '拼 Prompt', desc: '按 token 预算裁剪并标注来源' },
]
const ragY = (i: number) => 60 + i * 76

const fullPipeline = `# ================= 写入链路(离线 / 增量) =================
原始文档
  -> 清洗(去页眉页脚、去重、修表格)
  -> 切块(按结构切, 小块检索 + 父块生成)
  -> 给每块补上下文前缀("《员工手册》第3章 报销流程 | " + text)
  -> Embedding(写入和查询必须用同一个模型 + 同一份配置)
  -> upsert(id, vector, metadata{ source, title, page, tenant, lang, updated_at })
  -> 建索引(HNSW / IVF, 参数见第 4 章)
  -> 可选: 量化(见第 6 章)

# ================= 查询链路(在线, 毫秒级) =================
用户问题
  -> [可选] 查询改写 / 多查询 / HyDE
  -> 并行两路召回:
       稠密: Embedding -> ANN 检索 top-100 (带 pre-filter)
       稀疏: BM25 / 倒排 -> top-100
  -> RRF 融合 -> 候选 100 条
  -> [可选] Cross-Encoder 重排 -> top-10
  -> 按 parent_id 去重, 展开成父块
  -> 按 token 预算裁剪, 拼接成 Prompt(带来源标注)
  -> LLM 生成(要求"只依据给定资料回答, 不知道就说不知道")
  -> 输出 + 引用来源

# ================= 贯穿全链路 =================
评测集: 200 条真实查询 + 标注答案
定期复算: Recall@k / MRR / nDCG@k / 忠实度
监控: P99 延迟 / 召回率 / 内存水位 / 物理有效条数比`

const tuningOrder = `# RAG 效果不好的排查顺序(按性价比从高到低)

# 1. 【先修分块】—— 收益最大, 成本最低
#    症状: 召回的块里"就是没有答案"
#    做法: 打印出召回的原文看一眼。十有八九是答案被切断了,
#          或者块里塞了太多无关内容。改切法, 不用改模型不用换库。

# 2. 【检查度量与归一化】—— 便宜且致命
#    症状: 结果看起来"完全随机", 相关的排很后
#    做法: 确认建表 / 建索引 / 查询三处的度量一致;
#          确认写入和查询用的是同一个模型、同样的归一化。

# 3. 【调 efSearch / nprobe】—— 一个参数, 立刻生效
#    症状: 正确答案明明在库里, 就是没被召回
#    做法: 按第 4 章的流程扫一遍, 找召回拐点。

# 4. 【上混合检索 + RRF】—— 中等成本, 稳定收益
#    症状: 精确词(报错码/型号/人名)搜不到; 或口语化问题搜不到
#    做法: 两路召回 + RRF, 不用调权重。

# 5. 【上重排模型】—— 成本上升, 但质量提升最猛的一步
#    症状: 答案在前 20 条里, 但就是进不了前 3
#    做法: 召回 100 条, Cross-Encoder 精排取 10 条。

# 6. 【最后才考虑换库 / 换模型】
#    症状: 前面全做完了, 指标还是上不去
#    做法: 换 embedding 模型(要全量重灌)或换引擎(迁移是大项目)。
#    注意: 这一步最贵, 却最常被当成第一步。

# 每一步都要用评测集量一遍, 否则你不知道自己是在前进还是后退。`

const miniRag = `// ================= 语料 =================
const CORPUS = [
  { id: 'c1',  text: '如何申请退款：进入订单详情页，点击申请退款，填写原因后提交。' },
  { id: 'c2',  text: '退货流程说明：商品签收后 7 天内可以退货，退回的商品需保持完好。' },
  { id: 'c3',  text: '物流时效：普通快递一般 3-5 天送达，偏远地区可能需要 7 天。' },
  { id: 'c4',  text: '修改登录密码：在账号设置中选择安全中心，即可重设密码。' },
  { id: 'c5',  text: '账号被锁定怎么办：连续输错密码 5 次会锁定账号，30 分钟后自动解锁。' },
  { id: 'c6',  text: '发票开具流程：结算时填写发票信息，电子发票会发送到邮箱。' },
  { id: 'c7',  text: '报销凭证：申请报销需要上传发票原件和费用明细。' },
  { id: 'c8',  text: '权限申请流程：访问内部系统需要先在权限平台提交申请并由主管审批。' },
  { id: 'c9',  text: '订单状态说明：订单分为待付款、待发货、已发货、已完成、已取消。' },
  { id: 'c10', text: '付款方式与账单：支持多种付款方式，账单可在订单页查看。' },
  { id: 'c11', text: 'E1042 报错：权限不足，请检查 API Key 的作用域配置。' },
  { id: 'c12', text: 'API Key 权限配置指南：为 Key 分配最小必要权限。' },
]

// ================= 稀疏侧: 真正的 BM25 =================
const TERMS = ['退款','退货','退回','物流','快递','配送','发货','账号','密码','登录',
               '锁定','发票','报销','权限','E1042','订单','付款','账单']

function countTerm(text, term) {
  let c = 0, i = 0
  while (true) {
    const p = text.indexOf(term, i)
    if (p < 0) break
    c++
    i = p + term.length
  }
  return c
}

const df = {}
for (let t = 0; t < TERMS.length; t++) {
  let n = 0
  for (let d = 0; d < CORPUS.length; d++) if (countTerm(CORPUS[d].text, TERMS[t]) > 0) n++
  df[TERMS[t]] = n
}
const N = CORPUS.length
const avgLen = CORPUS.reduce(function (s, d) { return s + d.text.length }, 0) / N
const K1 = 1.2, B = 0.75

function bm25(query, doc) {
  let score = 0
  for (let t = 0; t < TERMS.length; t++) {
    const term = TERMS[t]
    if (query.indexOf(term) < 0) continue        // 只考虑查询里出现的词
    const tf = countTerm(doc.text, term)
    if (tf === 0) continue
    const idf = Math.log(1 + (N - df[term] + 0.5) / (df[term] + 0.5))
    const norm = 1 - B + B * (doc.text.length / avgLen)
    score += idf * (tf * (K1 + 1)) / (tf + K1 * norm)
  }
  return score
}

// ================= 稠密侧: 用"概念向量"代替真 embedding =================
// 概念维: 退款 / 物流 / 账号 / 发票 / 权限
const CONCEPTS = ['退款', '物流', '账号', '发票', '权限']
// 同义词表 —— 真实系统里, 这层能力是 embedding 模型"学"出来的
const SYNONYM = {
  '退款': '退款', '退货': '退款', '退回': '退款', '退': '退款', '不想要': '退款',
  '物流': '物流', '快递': '物流', '配送': '物流', '发货': '物流', '到货': '物流', '没到': '物流',
  '账号': '账号', '密码': '账号', '登录': '账号', '锁定': '账号', '冻结': '账号',
  '发票': '发票', '报销': '发票', '开票': '发票',
  '权限': '权限', 'E1042': '权限', '报错': '权限', 'API': '权限',
}

function conceptVec(text) {
  const v = [0, 0, 0, 0, 0]
  const keys = Object.keys(SYNONYM)
  for (let k = 0; k < keys.length; k++) {
    const kw = keys[k]
    const idx = CONCEPTS.indexOf(SYNONYM[kw])
    if (idx < 0) continue
    const c = countTerm(text, kw)
    if (c > 0) v[idx] += c
  }
  // 归一化
  let n = 0
  for (let i = 0; i < v.length; i++) n += v[i] * v[i]
  n = Math.sqrt(n)
  if (n === 0) return v
  for (let i = 0; i < v.length; i++) v[i] = v[i] / n
  return v
}
function cosine(a, b) {
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}

const DOC_VEC = {}
const DOC_SPARSE_CACHE = {}
for (let d = 0; d < CORPUS.length; d++) {
  DOC_VEC[CORPUS[d].id] = conceptVec(CORPUS[d].text)
}

// ================= RRF 融合 =================
const RRF_K = 60
function rrf(lists) {
  const score = {}
  for (let l = 0; l < lists.length; l++) {
    for (let i = 0; i < lists[l].length; i++) {
      const id = lists[l][i]
      score[id] = (score[id] || 0) + 1 / (RRF_K + i + 1)
    }
  }
  const ids = Object.keys(score)
  ids.sort(function (a, b) { return score[b] - score[a] })
  return ids
}

// ================= "模拟重排" =================
// 真实系统里这一步是 Cross-Encoder 神经网络。
// 这里用 归一化稠密分 + 归一化稀疏分 + 稀有词命中 来近似它的判别能力。
function rerank(ids, query) {
  let maxD = 0, maxS = 0
  const qv = conceptVec(query)
  const dens = {}, spar = {}
  for (let i = 0; i < ids.length; i++) {
    const doc = CORPUS.filter(function (d) { return d.id === ids[i] })[0]
    dens[ids[i]] = cosine(qv, DOC_VEC[ids[i]])
    spar[ids[i]] = bm25(query, doc)
    if (dens[ids[i]] > maxD) maxD = dens[ids[i]]
    if (spar[ids[i]] > maxS) maxS = spar[ids[i]]
  }
  const out = ids.map(function (id) {
    const doc = CORPUS.filter(function (d) { return d.id === id })[0]
    let rareHit = 0
    for (let t = 0; t < TERMS.length; t++) {
      const term = TERMS[t]
      if (query.indexOf(term) >= 0 && df[term] <= 2 && countTerm(doc.text, term) > 0) rareHit = 1
    }
    const s =
      (maxD > 0 ? dens[id] / maxD : 0) * 0.6 +
      (maxS > 0 ? spar[id] / maxS : 0) * 0.4 +
      rareHit * 0.5
    return { id: id, s: s }
  })
  out.sort(function (a, b) { return b.s - a.s })
  return out.map(function (x) { return x.id })
}

// ================= 评测 =================
const CASES = [
  { q: '我不想要了，怎么退',      gold: ['c1', 'c2'] },
  { q: 'E1042 报错怎么解决',      gold: ['c11', 'c12'] },
  { q: '发票报销要准备什么材料',  gold: ['c7', 'c6'] },
  { q: '登录不上了怎么办',        gold: ['c4', 'c5'] },
  { q: '快递一直没到',            gold: ['c3', 'c9'] },
]

const K = 3
function recallAt(ids, gold, k) {
  const top = ids.slice(0, k)
  let hit = 0
  for (let i = 0; i < gold.length; i++) if (top.indexOf(gold[i]) >= 0) hit++
  return hit / gold.length
}
function reciprocalRank(ids, gold) {
  for (let i = 0; i < ids.length; i++) {
    if (gold.indexOf(ids[i]) >= 0) return 1 / (i + 1)
  }
  return 0
}

const agg = { dense: { r: 0, m: 0 }, sparse: { r: 0, m: 0 }, rrf: { r: 0, m: 0 }, rer: { r: 0, m: 0 } }

log('语料 ' + CORPUS.length + ' 篇, ' + CASES.length + ' 条查询, 评估前 ' + K + ' 条')
log('')

for (let c = 0; c < CASES.length; c++) {
  const query = CASES[c].q
  const gold = CASES[c].gold
  const qv = conceptVec(query)

  // 注意: 两边都"只返回真正匹配的文档" —— 分数为 0 的文档不算命中,
  // 这跟真实的 BM25 / 向量检索行为一致(不匹配就不进结果列表)。
  const denseList = CORPUS.map(function (d) {
    return { id: d.id, s: cosine(qv, DOC_VEC[d.id]) }
  }).filter(function (x) { return x.s > 1e-9 })
    .sort(function (a, b) { return b.s - a.s }).map(function (x) { return x.id })

  const sparseList = CORPUS.map(function (d) {
    return { id: d.id, s: bm25(query, d) }
  }).filter(function (x) { return x.s > 1e-9 })
    .sort(function (a, b) { return b.s - a.s }).map(function (x) { return x.id })

  const fusedList = rrf([denseList.slice(0, 20), sparseList.slice(0, 20)])
  const rerankedList = rerank(fusedList.slice(0, 10), query)

  agg.dense.r += recallAt(denseList, gold, K);  agg.dense.m += reciprocalRank(denseList, gold)
  agg.sparse.r += recallAt(sparseList, gold, K); agg.sparse.m += reciprocalRank(sparseList, gold)
  agg.rrf.r += recallAt(fusedList, gold, K);    agg.rrf.m += reciprocalRank(fusedList, gold)
  agg.rer.r += recallAt(rerankedList, gold, K); agg.rer.m += reciprocalRank(rerankedList, gold)

  function show(list) {
    return list.length ? list.slice(0, 3).join(', ') : '(无命中)'
  }
  log('查询: "' + query + '"   标准答案: ' + gold.join(', '))
  log('   稠密   top3 = ' + show(denseList) + '    recall=' + recallAt(denseList, gold, K).toFixed(2))
  log('   稀疏   top3 = ' + show(sparseList) + '    recall=' + recallAt(sparseList, gold, K).toFixed(2))
  log('   RRF    top3 = ' + show(fusedList) + '    recall=' + recallAt(fusedList, gold, K).toFixed(2))
  log('   +重排  top3 = ' + show(rerankedList) + '    recall=' + recallAt(rerankedList, gold, K).toFixed(2))
  log('')
}

log('================ 汇总 (' + CASES.length + ' 条查询平均) ================')
log('方案          Recall@' + K + '    MRR')
log('-------------------------------------')
function row(name, a) {
  log(name.padEnd(14) + ((a.r / CASES.length * 100).toFixed(0) + '%').padEnd(11) +
      (a.m / CASES.length).toFixed(3))
}
row('稠密检索', agg.dense)
row('稀疏检索(BM25)', agg.sparse)
row('RRF 融合', agg.rrf)
row('RRF + 重排', agg.rer)
log('')
log('👉 两边的盲区不在同一处, 这正是互补的来源:')
log('   "我不想要了" 这种口语 —— BM25 一个词都匹配不上, 直接(无命中), recall=0;')
log('   "E1042" 这种精确码 —— 稠密其实召回了, 但它把泛泛的"权限申请流程"(c8)')
log('   排在了精确报错(c11) 前面, 名次是错的(那一问 MRR 只有 0.5)。')
log('')
log('👉 融合之后: Recall@3 从稀疏的 50% 拉回 100%;')
log('   MRR 从 稠密 0.900 / 稀疏 0.800 一起抬到 1.000。')
log('   既补上了"漏", 又把名次摆正了 —— 这就是混合检索的全部意义。')`

const metricsLab = `// 一次检索的结果(按名次排好), 以及每条的相关程度
const ranked = ['d3', 'd1', 'd7', 'd2', 'd5']
// 相关程度分级: 2 = 高度相关, 1 = 部分相关; 没列出的 = 不相关(0)
const rel = { d1: 2, d2: 1, d5: 2, d7: 1 }
const K = 5

function grade(id) { return rel[id] || 0 }
const relevantSet = Object.keys(rel)

log('检索结果(依次): ' + ranked.join(' > '))
log('相关程度: d1=2, d2=1, d5=2, d7=1  (其余为 0)')
log('')

// ---------- 1) Recall@k ----------
const K3 = 3
let inTop3 = 0
for (let i = 0; i < K3; i++) if (grade(ranked[i]) > 0) inTop3++
log('【Recall@3】')
log('  前 3 条里相关的有 ' + inTop3 + ' 条, 总相关 ' + relevantSet.length + ' 条')
log('  Recall@3 = ' + inTop3 + ' / ' + relevantSet.length + ' = ' + (inTop3 / relevantSet.length).toFixed(3))
log('  -> 漏掉的再也救不回来了, 所以这是检索阶段最重要的指标')
log('')

// ---------- 2) Precision@k ----------
let inTop5 = 0
for (let i = 0; i < K; i++) if (grade(ranked[i]) > 0) inTop5++
log('【Precision@5】')
log('  前 5 条里相关的有 ' + inTop5 + ' 条')
log('  Precision@5 = ' + inTop5 + ' / 5 = ' + (inTop5 / K).toFixed(3))
log('  -> 关心噪声和 token 成本时看它')
log('')

// ---------- 3) MRR ----------
let rr = 0, firstRel = -1
for (let i = 0; i < ranked.length; i++) {
  if (grade(ranked[i]) > 0) { rr = 1 / (i + 1); firstRel = i + 1; break }
}
log('【MRR】')
log('  第一条相关结果出现在第 ' + firstRel + ' 位')
log('  RR = 1/' + firstRel + ' = ' + rr.toFixed(3))
log('  -> 只奖励"第一条", 适合问答式场景')
log('')

// ---------- 4) nDCG@k ----------
function dcg(list) {
  let s = 0
  for (let i = 0; i < list.length; i++) {
    const g = grade(list[i])
    s += (Math.pow(2, g) - 1) / Math.log2(i + 2)   // i+2 = log2(rank+1), rank 从 1 开始
  }
  return s
}
function idealOrder() {
  const ids = ranked.slice()
  ids.sort(function (a, b) { return grade(b) - grade(a) })
  return ids
}
const dcgVal = dcg(ranked)
const idcgVal = dcg(idealOrder())
log('【nDCG@5】')
log('  DCG@5  = ' + dcgVal.toFixed(4) + '   (按实际排序算)')
log('  IDCG@5 = ' + idcgVal.toFixed(4) + '   (按理想排序算)')
log('  nDCG@5 = ' + (dcgVal / idcgVal).toFixed(4))
log('  -> 能表达"很相关 / 有点相关"的差异, 对名次也敏感')
log('')

log('👉 四个指标各回答一个不同的问题:')
log('   Recall   该找到的找到没(兜底能力)')
log('   Precision 找回来的有多少是有用的(纯度)')
log('   MRR      第一个对的排得够不够靠前(响应速度)')
log('   nDCG     整体排序质量好不好(综合)')
log('   做检索调优时, 通常以 Recall@k 为主线, 用 MRR/nDCG 看排序质量。')`
</script>
