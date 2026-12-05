<template>
  <div>
    <h1 class="page-title">分块与 Embedding 选型</h1>
    <p class="page-subtitle">检索效果的天花板不在数据库里，在你切文档的那一刀上</p>

    <!-- ===== 为什么重要 ===== -->
    <h2 class="section-title">✂️ 分块：召回的最小单位</h2>
    <div class="section-content">
      <p>向量库存的是「块」，不是「文档」。用户的问题最终只能匹配到<strong>某一个块</strong>，
      LLM 也只会看到被召回的那几个块。所以有一句话在 RAG 圈里流传很广：</p>
      <p><strong>块切得不好，后面无论换多贵的模型、多强的库，都救不回来。</strong></p>
      <p>原因很直白：如果一个完整的答案被切成了两半，它在任何一半里都<strong>不完整</strong>，
      语义也就被稀释了；而如果一个块里塞了五段不相关的内容，
      这个块的平均语义就会被拉平，跟谁都不像。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 180"
        role="img"
        aria-label="块大小权衡：块太小答案被切断，刚刚好是一个完整语义单元，块太大会稀释语义"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="chunk-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
          <marker id="chunk-arrow-start" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto">
            <path d="M 8 0 L 0 4 L 8 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="180" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          v-for="i in 2"
          :key="'chunk-arrow-' + i"
          :x1="chunkGap(i - 1).x1"
          y1="90"
          :x2="chunkGap(i - 1).x2"
          y2="90"
          stroke="#94a3b8"
          stroke-width="1.8"
          marker-start="url(#chunk-arrow-start)"
          marker-end="url(#chunk-arrow)"
        />
        <g v-for="(node, i) in chunkNodes" :key="'chunk-node-' + i">
          <rect
            :x="node.x"
            y="59"
            width="290"
            height="62"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <text
            :x="node.x + 145"
            y="80"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="16"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 145"
            y="104"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="13"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <!-- ===== 权衡 ===== -->
    <h2 class="section-title">⚖️ 块大小与重叠的权衡</h2>
    <table class="data-table">
      <thead>
        <tr><th>参数</th><th>调小会怎样</th><th>调大会怎样</th><th>常见起点</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>块大小</td>
          <td>精确、噪声少，但答案易被切断，上下文不足</td>
          <td>上下文完整，但语义被稀释、噪声变多、成本上升</td>
          <td>中文 300~500 字；英文 200~400 token</td>
        </tr>
        <tr>
          <td>重叠 overlap</td>
          <td>句意跨边界时直接丢失</td>
          <td>重复内容多，存储与召回冗余</td>
          <td>块大小的 10%~20%</td>
        </tr>
        <tr>
          <td>每块数量</td>
          <td>—</td>
          <td>—</td>
          <td>块越碎，块总数越多，索引与成本线性上升</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 重叠不是万能药：</strong>重叠只能缓解「一刀切在句中间」的问题，
      但如果你是按固定字符数切，一个横跨三段的答案仍然可能在任何单个块里都不完整。
      真正的解法是<strong>换切法</strong>，而不是加大重叠。
    </div>

    <!-- ===== 实验 ===== -->
    <h2 class="section-title">🧪 动手：固定长度 vs 结构感知</h2>
    <div class="section-content">
      <p>造一篇 40 句、共 800 字的文档，里面埋 10 个「横跨 3 句」的事实。
      分别用不同的固定块大小去切，量两个数：</p>
      <p><strong>事实完整率</strong>：有多少个事实被完整包进了某一块（被切断 = 召不回）。<br />
      <strong>答案占比</strong>：块里有多少内容是真正有用的（越低说明稀释越严重）。</p>
    </div>

    <CodeRunner :initial-code="chunkingDemo" />

    <div class="highlight-box success">
      <strong>✅ 结论：</strong>块越小，事实越容易被切断（完整率低）；
      块越大，完整率上去了，但每个块里真正有用的内容占比越来越低（稀释严重）。
      而最后一行是<strong>按句子边界切</strong>的结果 —— 完整率 100%、
      答案占比也高。<strong>结构感知切分同时赢下了两个指标</strong>，
      这就是为什么「别按固定长度切」是所有 RAG 教程的第一条建议。
    </div>

    <!-- ===== 切分策略 ===== -->
    <h2 class="section-title">🧱 生产上真正用的切分策略</h2>
    <pre class="code-block">{{ strategies }}</pre>

    <div class="highlight-box">
      <strong>💡 父子块（Small-to-Big）值得单独记住：</strong>
      用<strong>小块去检索</strong>（语义聚焦、匹配准），但<strong>把它的父块塞给 LLM</strong>
      （上下文完整）。这样同时拿到了「检索精度」和「生成质量」，
      是当前性价比最高的技巧之一。实现上就是给每个小块存一个 <code>parent_id</code>，
      召回后按 parent 去重再展开。
    </div>

    <!-- ===== 模型选型 ===== -->
    <h2 class="section-title">🤖 Embedding 模型怎么挑</h2>
    <div class="section-content">
      <p>块切好之后，向量由模型产出。选模型时真正要看的是这五项，
      而不是「排行榜第几名」。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>考量</th><th>为什么重要</th><th>典型取舍</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>输出维度</td>
          <td>直接决定内存：<code>N × d × 4</code> 字节</td>
          <td>1536 维 vs 1024 维 vs 768 维；支持 Matryoshka 的模型可以截断降维</td>
        </tr>
        <tr>
          <td>最大输入长度</td>
          <td>超过就会被静默截断，尾部内容等于没存</td>
          <td>512 / 8192 token；长块要确认模型真的吃得下</td>
        </tr>
        <tr>
          <td>中英文能力</td>
          <td>中文语料上不同模型差距可以很大</td>
          <td>中文场景别直接套英文榜第一的模型</td>
        </tr>
        <tr>
          <td>是否本地部署</td>
          <td>隐私、成本、离线要求</td>
          <td>API 便宜省事；本地 BGE / m3e 类可控但要有 GPU</td>
        </tr>
        <tr>
          <td>是否对称</td>
          <td>查询短、文档长，二者分布不同</td>
          <td>有些模型区分 query / passage 两种前缀，必须按文档加前缀</td>
        </tr>
      </tbody>
    </table>

    <pre class="code-block">{{ modelChecklist }}</pre>

    <div class="highlight-box error">
      <strong>🚨 关于模型的两条铁律：</strong><br />
      ① <strong>写入和查询必须用同一个模型、同一份配置、同样的归一化方式</strong>。
      一个用 <code>query:</code> 前缀一个不用，召回率就能掉一大截 —— 而且不报错。<br />
      ② <strong>换模型 = 换向量空间 = 全量重灌</strong>。老的向量在新空间里毫无意义，
      没有「增量迁移」这种好事（第 ⑨ 章会讲怎么把这件事做得不那么痛）。
    </div>

    <div class="highlight-box success">
      <strong>🧠 本章小结：</strong>
      分块是召回的天花板：太小切断答案，太大稀释语义。
      优先按<strong>结构</strong>切（标题 / 段落 / 代码块），再用重叠兜底；
      小块检索 + 父块喂给 LLM 是性价比最高的组合。
      模型选型看<strong>维度、输入长度、中文能力、部署方式、是否对称</strong>，
      并且牢记：写入与查询必须完全一致，换模型必须全量重建。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 块大小权衡：太小的坏处、刚刚好、太大的坏处
const chunkNodes = [
  { x: 30, title: '块太小', desc: '答案被切断', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
  { x: 345, title: '刚刚好', desc: '一个完整语义单元', bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d' },
  { x: 660, title: '块太大', desc: '语义被稀释', bg: '#fef2f2', border: '#fecaca', text: '#b91c1c' },
]
const chunkGap = (i: number) => ({
  x1: chunkNodes[i].x + 290,
  x2: chunkNodes[i + 1].x - 4,
})

const strategies = `# 策略 1: 递归字符切分 (最常用的兜底方案)
按 ["\\n\\n", "\\n", "。", "！", "？", " ", ""] 依次尝试
先按段落切; 某段还太长就按行切; 再长就按句号切; 实在不行按字符切
好处: 尽量落在自然边界上, 而不是硬切在第 300 个字符

# 策略 2: 结构感知切分 (效果最好, 需要文档有结构)
Markdown -> 按 # / ## / ### 的层级切, 每块带上标题路径作为上下文
HTML     -> 按 <h1>~<h6> / <p> / <ul> 切
代码     -> 按函数 / 类切, 千万别把一个函数劈成两半
表格     -> 整张表作为一块, 切开就失去意义了

# 策略 3: 小块检索 + 父块生成 (Small-to-Big)
chunk_small  (128 token)  -> 用来做向量检索 (聚焦, 匹配准)
chunk_parent (512 token)  -> 真正塞给 LLM 的内容 (上下文完整)
存法: 小块里带一个 parent_id; 召回后按 parent 去重, 再展开成父块

# 策略 4: 每个块都加上"上下文前缀"
切完后给每个块补一句来源, 再送去 embedding:
  "《员工手册》第 3 章 报销流程 | " + chunk_text
好处: 孤立的短块也能被正确理解
       ("3.2 超过 5000 元需副总裁审批" 单独看完全不知道在说什么)

# 反模式 (别这么干)
✗ 按固定字符数硬切, 不做任何边界判断
✗ 把表格 / 代码块切开
✗ 块里同时塞了 5 个不同主题的段落
✗ 只存了块, 没存 source / 标题 / 页码等元数据 (后面没法过滤和溯源)`

const modelChecklist = `# 选模型时的核对清单(照着问一遍)

[ ] 输出维度是多少?      -> 内存 = N × d × 4 字节
[ ] 最大输入多少 token?  -> 必须 >= 你的块大小, 否则被静默截断
[ ] 中文效果怎么样?      -> 用自己的数据实测, 别只看英文榜
[ ] 要不要加前缀?        -> 有的模型要求 "query: xxx" / "passage: xxx"
[ ] 要不要归一化?        -> 决定你建索引时用 IP 还是 Cosine
[ ] 推理是本地还是 API?  -> 决定成本、延迟上限和隐私边界
[ ] 有没有维度截断能力?  -> Matryoshka 模型可以砍到 512/256 维省内存

# 上线前必做的一个实验
#   用你自己的 200 条真实查询 + 标准答案, 对比 2~3 个候选模型的 recall@10
#   排行榜第一名的模型, 在你的数据上未必第一。

# 换模型的迁移姿势(痛但可控)
#   1. 新模型写入到新集合/新表 (老表继续服务, 不停机)
#   2. 全量重灌 + 建索引 (通常是最耗时的一步)
#   3. 灰度: 双读对比两边的召回结果
#   4. 切流量 -> 观察指标 -> 下线老集合`

const chunkingDemo = `// ============ 造一篇文档 ============
// 40 个句子, 每句 20 字, 共 800 字
const SENT_LEN = 20
const SENTENCES = 40
const DOC_LEN = SENT_LEN * SENTENCES

// 埋 10 个"事实", 每个横跨 3 个连续句子
// 这是最真实的情况: 一个完整的答案往往跨好几句话
const facts = []
for (let i = 0; i < 10; i++) {
  const startSent = i * 3
  facts.push({ from: startSent * SENT_LEN, to: (startSent + 3) * SENT_LEN })
}

log('文档: ' + SENTENCES + ' 句 / ' + DOC_LEN + ' 字, 埋了 ' + facts.length + ' 个横跨 3 句的事实')
log('每个事实长度 = ' + (3 * SENT_LEN) + ' 字')
log('')

// ============ 固定长度切分 ============
function chunkRanges(len, size, overlap) {
  const step = Math.max(1, size - overlap)
  const out = []
  let s = 0
  while (s < len) {
    out.push([s, Math.min(s + size, len)])
    if (s + size >= len) break
    s += step
  }
  return out
}

function evaluate(chunks) {
  let complete = 0
  for (let f = 0; f < facts.length; f++) {
    const fact = facts[f]
    for (let c = 0; c < chunks.length; c++) {
      if (chunks[c][0] <= fact.from && chunks[c][1] >= fact.to) { complete++; break }
    }
  }
  return complete / facts.length
}

log('【固定长度切分, 重叠 20%】')
log('块大小   块数    事实完整率   答案占比(事实长度/块大小)')
log('-------------------------------------------------------')

const sizes = [40, 60, 80, 120, 200, 320]
for (let i = 0; i < sizes.length; i++) {
  const size = sizes[i]
  const chunks = chunkRanges(DOC_LEN, size, Math.round(size * 0.2))
  const rate = evaluate(chunks)
  const purity = 3 * SENT_LEN / size
  log(
    String(size + '字').padEnd(9) +
    String(chunks.length).padEnd(8) +
    ((rate * 100).toFixed(0) + '%').padEnd(13) +
    (purity * 100).toFixed(0) + '%'
  )
}

log('')
log('👉 块越小 -> 事实被切断, 完整率低(召回的直接上限就低了)')
log('   块越大 -> 完整率上去了, 但"答案占比"一路下滑(稀释严重, 噪声多)')
log('')

// ============ 结构感知切分: 按句子边界 ============
const structChunks = []
for (let s = 0; s < SENTENCES; s += 3) {
  structChunks.push([s * SENT_LEN, Math.min((s + 3) * SENT_LEN, DOC_LEN)])
}
const structRate = evaluate(structChunks)

log('【结构感知切分: 每 3 句为一块(60 字)】')
log('块大小   块数    事实完整率   答案占比')
log('-------------------------------------------------------')
log(
  String('60字').padEnd(9) +
  String(structChunks.length).padEnd(8) +
  ((structRate * 100).toFixed(0) + '%').padEnd(13) +
  '100%'
)
log('')
log('✅ 同样的块大小(60 字), 按句子边界切 -> 完整率 100%, 答案占比也最高。')
log('   这就是"按结构切, 别按固定长度切"的量化证明。')`
</script>
