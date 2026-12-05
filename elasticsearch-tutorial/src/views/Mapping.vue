<template>
  <div>
    <h1 class="page-title">Mapping 与分词</h1>
    <p class="page-subtitle">Mapping 决定字段「是什么类型」，分词器决定它「怎么被切」—— 这两件事定了就基本改不动</p>

    <!-- ===== Mapping 是什么 ===== -->
    <h2 class="section-title">📋 Mapping 是什么：ES 里的「表结构」</h2>
    <div class="section-content">
      <p>Mapping（映射）就是索引的<strong>字段定义 + 索引方式</strong>，地位等价于 MySQL 的
      <code>CREATE TABLE</code> 语句。它回答三个问题：这个字段<strong>是什么类型</strong>、
      <strong>要不要分词</strong>、<strong>能不能被排序和聚合</strong>。</p>
      <p>ES 有两种建 Mapping 的方式：</p>
      <p><strong>动态映射（Dynamic Mapping）</strong>：不写 Mapping 直接塞文档，ES 会根据第一条数据的值
      <strong>自动猜类型</strong>。方便是方便，但它是「用着爽、出事惨」的典型。</p>
      <p><strong>显式映射（Explicit Mapping）</strong>：建索引时手写 <code>mappings</code>，
      字段类型、分词器全部自己定。<strong>生产环境一律用显式映射</strong>。</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>JSON 里的值</th><th>动态映射猜出的类型</th><th>可能带来的坑</th></tr>
      </thead>
      <tbody>
        <tr><td><code>"2026-09-10"</code></td><td><code>date</code></td><td>如果这个字段本意是「型号」，会被当成日期</td></tr>
        <tr><td><code>"00123"</code></td><td><code>text</code> + <code>keyword</code></td><td>订单号被分词了，<code>term</code> 精确查会查不到</td></tr>
        <tr><td><code>18</code></td><td><code>long</code></td><td>后来出现小数 <code>18.5</code> 直接写入失败</td></tr>
        <tr><td><code>"待付款"</code></td><td><code>text</code> + <code>keyword</code></td><td>状态字段其实只该用 keyword</td></tr>
        <tr><td><code>{ "a": 1 }</code></td><td><code>object</code>（扁平化）</td><td>对象数组会丢失元素间的关联，需要 <code>nested</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 最要命的一点：字段类型一旦定下，<u>不能改</u>。</strong>
      ES 的字段类型是写进 Lucene 索引结构的，改类型等于重写所有数据。
      你能做的只有两件事：<strong>新增字段</strong>（老文档该字段为 null），或者
      <strong>reindex</strong>（建一个新索引把数据搬过去，再切别名）。所以——
      建索引前把 Mapping 想清楚，是 ES 使用中最省事的一条经验。
    </div>

    <pre class="code-block">{{ mappingExample }}</pre>

    <!-- ===== 字段类型 ===== -->
    <h2 class="section-title">🔠 核心字段类型速查</h2>
    <table class="data-table">
      <thead>
        <tr><th>类型</th><th>说明</th><th>典型用途</th></tr>
      </thead>
      <tbody>
        <tr><td><code>text</code></td><td><strong>会分词</strong>，倒排索引存的是切出来的词</td><td>商品标题、文章正文、评论内容</td></tr>
        <tr><td><code>keyword</code></td><td><strong>不分词</strong>，整个值当一个词存</td><td>类目、品牌、状态、标签、订单号、聚合/排序字段</td></tr>
        <tr><td><code>long</code> / <code>integer</code> / <code>short</code> / <code>byte</code></td><td>整数，按位宽选</td><td>库存、销量、数量</td></tr>
        <tr><td><code>double</code> / <code>float</code> / <code>scaled_float</code></td><td>浮点；金额推荐 <code>scaled_float</code>（乘 100 存整数）</td><td>价格、评分、经纬度分量</td></tr>
        <tr><td><code>date</code></td><td>支持毫秒或字符串格式，内部存 epoch millis</td><td>下单时间、上架时间</td></tr>
        <tr><td><code>boolean</code></td><td>布尔</td><td>是否上架、是否自营</td></tr>
        <tr><td><code>object</code></td><td>对象，<strong>会被扁平化</strong>，丢失数组内元素的对应关系</td><td>普通的嵌套结构</td></tr>
        <tr><td><code>nested</code></td><td>保留数组内每个对象的独立性，可单独查询</td><td>订单明细、多规格商品</td></tr>
        <tr><td><code>geo_point</code></td><td>经纬度点</td><td>门店位置、附近的人</td></tr>
        <tr><td><code>ip</code></td><td>IP 地址，支持网段查询</td><td>访问日志的来源 IP</td></tr>
      </tbody>
    </table>

    <!-- ===== text vs keyword ===== -->
    <h2 class="section-title">⭐ 全篇重点：text 与 keyword 的区别</h2>
    <div class="section-content">
      <p>这是 ES 新手最高频的踩坑点，几乎所有「为什么查不到」「为什么聚合报错」的问题，
      追到根上都是把 <code>text</code> 和 <code>keyword</code> 用反了。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">text —— 为「搜」而生</div>
        <p>写入时经过<strong>分词器</strong>切成一个个词，倒排索引里存的是<strong>词</strong>。</p>
        <p>所以它擅长「模糊的、按词的匹配」：搜「小米手机」能命中「小米 5G 手机 Pro」。</p>
        <p>代价是：原值被拆散了，<strong>没法精确匹配整个值</strong>，也<strong>不能直接排序或聚合</strong>。</p>
      </div>
      <div class="card">
        <div class="card-title">keyword —— 为「精确/统计」而生</div>
        <p>写入时<strong>不分词</strong>，整个字段值原封不动当成<strong>一个词</strong>存进倒排索引。</p>
        <p>所以它擅长<code>term</code> 精确匹配、<code>sort</code> 排序、<code>terms</code> 聚合分组 ——
        电商的「按品牌筛选」「按类目统计销量」全靠它。</p>
        <p>代价是：搜「小米手机」匹配不到「小米 5G 手机 Pro」，因为它要求值<strong>完全相等</strong>。</p>
      </div>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>对比项</th><th><code>text</code></th><th><code>keyword</code></th></tr>
      </thead>
      <tbody>
        <tr><td>是否分词</td><td>是（切成词）</td><td>否（整个值一个词）</td></tr>
        <tr><td>倒排索引里存什么</td><td>切出来的词</td><td>完整的字段值</td></tr>
        <tr><td><code>match</code> 查询</td><td>✅ 先分词再查，是它的主场</td><td>⚠️ 不分词，等价于精确匹配</td></tr>
        <tr><td><code>term</code> 精确查询</td><td>❌ 除非你手写分词后的词，否则查不到</td><td>✅ 正确用法</td></tr>
        <tr><td>排序 / 聚合</td><td>❌ 报错（除非开 fielddata，极不推荐）</td><td>✅ 正确用法</td></tr>
        <tr><td>典型字段</td><td>title、content、description</td><td>category、brand、status、tags</td></tr>
      </tbody>
    </table>

    <div class="highlight-box error">
      <strong>❌ 两个必背的报错：</strong><br/>
      1. 对 <code>text</code> 字段做聚合 → <code>Fielddata is disabled on text fields by default...
      Alternatively use a keyword field instead.</code><br/>
      2. 对 <code>text</code> 字段用 <code>term</code> 查中文 → 结果为空。
      因为 <code>term</code> 不分析查询词，而索引里存的是「被切碎的词」，两者对不上。<br/>
      <strong>记住一句话：term 只配 keyword，全文检索才用 text。</strong>
    </div>

    <!-- ===== Analyzer ===== -->
    <h2 class="section-title">🔧 分词器（Analyzer）的三段结构</h2>
    <div class="section-content">
      <p>一个 Analyzer 不是「一个切词函数」，而是<strong>三段流水线</strong>。理解这三段，
      你才知道「为什么我的查询词和索引词对不上」。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="分词器三段结构：Character Filter 字符过滤、Tokenizer 切成词元、Token Filter 小写去停用词与词干"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="analyzerY(0)"
          x2="52"
          :y2="analyzerY(analyzerSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in analyzerSteps" :key="step.num">
          <rect
            x="88"
            :y="analyzerY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="analyzerY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />
          <circle cx="52" :cy="analyzerY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="analyzerY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="analyzerY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="analyzerY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>做什么</th><th>例子</th></tr>
      </thead>
      <tbody>
        <tr><td>Character Filter</td><td>在切词<strong>之前</strong>整理原始字符</td><td>去掉 HTML 标签 <code>&lt;b&gt;</code>、把 <code>&amp;</code> 换成 <code>and</code>、全角转半角</td></tr>
        <tr><td>Tokenizer</td><td>把文本<strong>切成一个个词元</strong>（必须且只能有一个）</td><td>按空格切、按标点切、中文按词典切</td></tr>
        <tr><td>Token Filter</td><td>对切出来的词元<strong>逐个加工</strong>，可串联多个</td><td>转小写、去停用词（the/a/is）、词干还原（running→run）、加同义词</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 关键认知：<u>写入和查询走的是同一个分词器</u>。</strong>
      索引时 <code>"Xiaomi Phone"</code> 被切成 <code>[xiaomi, phone]</code>，
      查询 <code>"Phone"</code> 也被切成 <code>[phone]</code>，才能对上。
      如果你给写入和查询配了不同的 analyzer，就会出现「明明有这个数据却搜不到」的诡异现象。
    </div>

    <table class="data-table">
      <thead>
        <tr><th>内置分词器</th><th>切法</th><th>对 <code>"Xiaomi Phone 5G"</code> 的结果</th></tr>
      </thead>
      <tbody>
        <tr><td><code>standard</code>（默认）</td><td>按 Unicode 规则分词、转小写，中文<strong>逐字切</strong></td><td>[xiaomi, phone, 5g]</td></tr>
        <tr><td><code>simple</code></td><td>按非字母切 + 转小写</td><td>[xiaomi, phone, g]（5 被丢掉）</td></tr>
        <tr><td><code>whitespace</code></td><td>只按空格切，<strong>不转小写</strong></td><td>[Xiaomi, Phone, 5G]</td></tr>
        <tr><td><code>keyword</code></td><td>完全不分词</td><td>[Xiaomi Phone 5G]</td></tr>
      </tbody>
    </table>

    <!-- ===== 中文分词 ===== -->
    <h2 class="section-title">🀄 中文分词：为什么必须装 IK 插件</h2>
    <div class="section-content">
      <p><code>standard</code> 分词器对英文还行，对中文就<strong>基本等于没有</strong>——
      因为中文词之间没有空格，它会退化成<strong>逐字切</strong>：<code>"小米手机"</code> →
      <code>[小, 米, 手, 机]</code>。</p>
      <p>后果很严重：搜「手机」会被切成 <code>[手, 机]</code>，然后<strong>按 OR 匹配</strong>，
      于是「机械键盘」「手工皂」这些只要含「手」或「机」的文档全被捞出来，
      <strong>准确率雪崩</strong>，相关性打分也失去意义。</p>
      <p>生产环境的解法是装 <strong>IK 分词插件</strong>（analysis-ik），它提供两种模式：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>模式</th><th>切法</th><th>对 <code>"小米手机旗舰店"</code></th><th>用在哪</th></tr>
      </thead>
      <tbody>
        <tr><td><code>ik_smart</code></td><td>粗粒度，尽量切出<strong>最长</strong>的合理词，词少而准</td><td>[小米, 手机, 旗舰店]</td><td><strong>查询时</strong>用，召回精确</td></tr>
        <tr><td><code>ik_max_word</code></td><td>细粒度，穷举所有可能的词，词多覆盖全</td><td>[小米, 手机, 旗舰店, 旗舰, 店]</td><td><strong>索引时</strong>用，提高召回率</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 标准搭配：索引用 <code>ik_max_word</code>，查询用 <code>ik_smart</code>。</strong>
      索引时切得细一点，让更多词能命中；查询时切得粗一点，避免把用户意图切碎导致噪声。
      这也是 IK 官方 README 推荐的用法。
    </div>

    <h2 class="section-title">🧪 实验一：亲手跑一遍分词流水线</h2>
    <div class="section-content">
      <p>下面模拟了完整的分词流程：英文走「小写化 + 去停用词 + 词干还原」，
      中文走 <code>ik_smart</code> 的正向最大匹配，并和内置 <code>standard</code> 的逐字切对比。</p>
    </div>

    <CodeRunner :initial-code="analyzerSim" />

    <h2 class="section-title">🧪 实验二：text 与 keyword 建出来的索引差在哪</h2>
    <div class="section-content">
      <p>同一批商品数据，一个字段建成 <code>text</code>，一个建成 <code>keyword</code>，
      然后分别做<strong>全文搜索、精确查询、聚合</strong>三件事，看看结果差多少。</p>
    </div>

    <CodeRunner :initial-code="textVsKeywordSim" />

    <!-- ===== multi-field ===== -->
    <h2 class="section-title">🧩 multi-field：一个字段，既要检索又要聚合</h2>
    <div class="section-content">
      <p>现实需求往往是矛盾的：商品标题既要能被<strong>全文搜索</strong>（需要 text），
      又要能被<strong>精确匹配和聚合</strong>（需要 keyword）。怎么办？答案是
      <strong>multi-field（多字段）</strong>——同一份原始值，用两种方式各建一套索引。</p>
    </div>

    <pre class="code-block">{{ multiFieldExample }}</pre>

    <div class="highlight-box">
      <strong>💡 <code>ignore_above: 256</code> 是什么意思？</strong>
      超过 256 个字符的值，就<strong>不写进 keyword 子字段的索引</strong>（但 <code>_source</code> 里还留着）。
      它是为了防止超长文本把 keyword 索引撑爆。<code>256</code> 是 ES 动态映射的默认值。
      <br/><br/>
      <strong>注意这是静默行为</strong>：一条 300 字的标题不会报错，但你在 keyword 上做聚合时它<strong>不会出现</strong>，
      排查起来极其痛苦。所以标题类的 keyword 子字段，要么把 <code>ignore_above</code> 调大，
      要么干脆不设（表示永不忽略）。
    </div>

    <!-- ===== 常见坑 ===== -->
    <h2 class="section-title">🕳️ 高频踩坑清单</h2>
    <table class="data-table">
      <thead>
        <tr><th>坑</th><th>现象</th><th>正确做法</th></tr>
      </thead>
      <tbody>
        <tr><td>字段类型改不了</td><td>想给已有索引的字段换类型，报 <code>mapper_parsing_exception</code></td><td>新建索引 + reindex + 切换别名（alias），或用 <code>_update_by_query</code> 分批迁移</td></tr>
        <tr><td>对 text 聚合</td><td><code>Fielddata is disabled on text fields</code></td><td>加一个 <code>keyword</code> 子字段，聚合走 <code>title.keyword</code></td></tr>
        <tr><td>用 keyword 做搜索</td><td>用户搜「小米手机」搜不到「小米 5G 手机」</td><td>搜索用 text 字段，筛选/聚合用 keyword 字段</td></tr>
        <tr><td>忽略 <code>ignore_above</code></td><td>长文本在聚合结果里「凭空消失」</td><td>显式设置足够大的 <code>ignore_above</code>，或不设</td></tr>
        <tr><td>依赖动态映射</td><td>线上突然出现一个新的数字字段，导致非法值写入失败</td><td>索引模板（index template）+ 显式 Mapping，禁止随手加字段</td></tr>
        <tr><td>忘了 <code>dynamic: strict</code></td><td>上游多传了一个字段，整个 bulk 批次失败</td><td>用 <code>dynamic: "strict"</code> 在测试环境尽早暴露问题，生产用 <code>false</code> 忽略未知字段</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>Mapping 是表结构，定了就<strong>改不了类型</strong>，只能 reindex；
      <strong>text 管搜、keyword 管筛和统计</strong>；term 只配 keyword；
      Analyzer 三段「字符过滤 → 切词 → 词元加工」，<strong>索引和查询必须同一套</strong>；
      中文必装 IK，<strong>索引 ik_max_word、查询 ik_smart</strong>；
      想要两头兼顾就上 <strong>multi-field</strong>。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 分词器三段结构：纵向步骤轨道
const analyzerSteps = [
  { num: '1', title: 'Character Filter', desc: '字符过滤', color: '#005571', text: '#003f54' },
  { num: '2', title: 'Tokenizer', desc: '切成词元', color: '#005571', text: '#003f54' },
  { num: '3', title: 'Token Filter', desc: '小写/去停用词/词干', color: '#005571', text: '#003f54' },
]

const analyzerY = (i: number) => 60 + i * 76

const mappingExample = `PUT /products
{
  "settings": {
    "number_of_shards": 3,          // 主分片，建索引时定死，之后不能改
    "number_of_replicas": 1,        // 副本，可以随时调整
    "refresh_interval": "1s"
  },
  "mappings": {
    "dynamic": "strict",            // 出现未定义字段就报错，尽早暴露问题
    "properties": {
      "title":     { "type": "text", "analyzer": "ik_max_word",
                     "search_analyzer": "ik_smart",
                     "fields": { "keyword": { "type": "keyword", "ignore_above": 256 } } },
      "category":  { "type": "keyword" },        // 只做筛选和聚合 → keyword
      "brand":     { "type": "keyword" },
      "price":     { "type": "scaled_float", "scaling_factor": 100 },
      "stock":     { "type": "integer" },
      "onSale":    { "type": "boolean" },
      "createdAt": { "type": "date", "format": "yyyy-MM-dd HH:mm:ss||epoch_millis" },
      "location":  { "type": "geo_point" },
      "specs":     { "type": "nested",            // 数组内对象的关联需要 nested
                     "properties": {
                       "name":  { "type": "keyword" },
                       "value": { "type": "keyword" }
                     } }
    }
  }
}`

const multiFieldExample = `// 一个 title 字段，两套索引
"title": {
  "type": "text",                  // ① 主字段：分词，供 match 全文检索
  "analyzer": "ik_max_word",
  "search_analyzer": "ik_smart",
  "fields": {                      // ② 子字段：同一份原始值，另建一套 keyword 索引
    "keyword": { "type": "keyword", "ignore_above": 256 }
  }
}

// 全文检索 → 用主字段 title
{ "query": { "match": { "title": "小米手机" } } }

// 精确匹配 / 排序 / 聚合 → 用子字段 title.keyword
{ "query": { "term": { "title.keyword": "小米手机 Pro 5G 旗舰" } } }
{ "aggs":  { "hot": { "terms": { "field": "title.keyword", "size": 10 } } } }
{ "sort":  [{ "title.keyword": "asc" }] }

// 注意：子字段默认叫 keyword，访问时要写全 "title.keyword"（点号）
// 这是新手最常写错的地方：写了 "title" 去聚合 → fielddata 报错`

const analyzerSim = `// ============ 一、英文分词器：三段流水线 ============
const STOP_WORDS = ['the', 'a', 'an', 'is', 'are', 'was', 'of', 'and', 'for', 'with', 'to']

// ① Character Filter：切词前的字符整理（这里是模拟 html_strip 去掉 HTML 标签）
function charFilter(text) {
  let out = ''
  let inTag = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '<') { inTag = true; continue }
    if (ch === '>') { inTag = false; continue }
    if (!inTag) out += ch
  }
  return out
}

// ② Tokenizer：按空格和常见标点切成词元，并转小写
function tokenizer(text) {
  const seps = [',', '.', '!', '?', ';', ':', '(', ')', '/', '-', '"']
  let normalized = text.toLowerCase()
  for (const s of seps) normalized = normalized.split(s).join(' ')
  return normalized.split(' ').filter(function (w) { return w.length > 0 })
}

// ③ Token Filter：去停用词 + 词干还原
//    真实场景用 Porter Stemmer，这里用一张小表模拟原理
const STEM_MAP = {
  phones: 'phone', cases: 'case', cameras: 'camera', laptops: 'laptop',
  running: 'run', runs: 'run', charging: 'charge', chargers: 'charger'
}
function tokenFilter(tokens) {
  const out = []
  for (const t of tokens) {
    if (STOP_WORDS.indexOf(t) !== -1) continue        // 停用词丢掉
    out.push(STEM_MAP[t] || t)                        // 词干还原
  }
  return out
}

function analyzeEnglish(text) {
  const afterCharFilter = charFilter(text)
  const tokens = tokenizer(afterCharFilter)
  return { tokens: tokens, final: tokenFilter(tokens) }
}

const sample = 'The Xiaomi <b>Phones</b> are Running with Fast Chargers!'
const step = analyzeEnglish(sample)
log('原文        : ' + sample)
log('① 字符过滤后: ' + charFilter(sample))
log('② 切词后    : [' + step.tokens.join(', ') + ']')
log('③ 词元加工后: [' + step.final.join(', ') + ']')
log('   ↑ the / are / with 被停用词干掉，phones→phone、chargers→charger')
log('')

// ============ 二、中文分词：standard 逐字 vs IK ============
// 内置 standard 对中文 = 逐字切（因为中文没有空格）
function standardCJK(text) {
  return text.split('')
}

// IK ik_smart：基于词典的正向最大匹配（尽量切出最长且存在的词）
const IK_DICT = ['小米', '手机', '手机壳', '华为', '苹果', '平板', '电脑',
  '笔记本', '耳机', '相机', '保护套', '旗舰', '旗舰店', '蓝牙', '降噪',
  '大屏', '系列', '硅胶', '桌面', '支架', '套装']

function ikSmart(text) {
  const t = text.split(' ').join('')          // 中文先去掉空格
  const out = []
  let i = 0
  while (i < t.length) {
    let matched = ''
    for (let len = 4; len >= 2; len--) {      // 从最长开始试，能匹配就收
      const cand = t.slice(i, i + len)
      if (cand.length === len && IK_DICT.indexOf(cand) !== -1) { matched = cand; break }
    }
    if (matched) { out.push(matched); i += matched.length }
    else { out.push(t.slice(i, i + 2) || t[i]); i += 2 }   // 词典里没有 → 退化成 2-gram
  }
  return out
}

log('中文分词对比：')
const cjkSamples = ['小米手机旗舰店', '硅胶手机保护套', '蓝牙耳机降噪']
for (const s of cjkSamples) {
  log('  ' + s)
  log('    standard(逐字) : [' + standardCJK(s).join(', ') + ']')
  log('    ik_smart       : [' + ikSmart(s).join(', ') + ']')
}
log('')

// ============ 三、逐字切带来的「假命中」 ============
const docs = [
  '小米手机 Pro 5G 旗舰',
  '机械键盘 带手托',          // 含"机"和"手"，但不是手机！
  '手机壳 硅胶保护套',
  '华为手机 Mate 系列'
]

// 用某种分词方式建索引，再按 OR 语义搜索（模拟 ES 的 match 查询）
function searchWith(tokenizeFn, query) {
  const qTokens = tokenizeFn(query)
  const hits = []
  for (const doc of docs) {
    const dTokens = tokenizeFn(doc)
    for (const q of qTokens) {
      if (dTokens.indexOf(q) !== -1) { hits.push(doc); break }
    }
  }
  return hits
}

log('搜索「手机」：')
log('  用 standard 逐字索引：[手, 机] → OR 匹配 →')
for (const h of searchWith(standardCJK, '手机')) log('     命中 ' + h)
log('  ⚠️ "机械键盘 带手托" 被误召回 —— 这就是逐字切的准确率灾难')
log('')
log('  用 ik_smart 索引：[手机] → 精确命中 →')
for (const h of searchWith(ikSmart, '手机')) log('     命中 ' + h)
log('')
logSuccess('结论：中文不装 IK，搜索结果基本不可用')`

const textVsKeywordSim = `// 同一批商品，title 字段分别用 text / keyword 建索引
const products = [
  { id: 1, title: 'Xiaomi Phone Pro 5G', category: '手机' },
  { id: 2, title: 'Xiaomi Pad 6 Big Screen', category: '平板' },
  { id: 3, title: 'Huawei Phone Mate', category: '手机' },
  { id: 4, title: 'Apple Phone iPhone 15', category: '手机' },
  { id: 5, title: 'Xiaomi Band 8', category: '穿戴' }
]

function tokenize(text) {
  return text.toLowerCase().split(' ').filter(function (w) { return w.length > 0 })
}

// ---- 建两套倒排索引：text 分词建，keyword 整个值当一个词 ----
const textIndex = {}
const keywordIndex = {}
const push = function (map, key, id) { (map[key] = map[key] || []).push(id) }

for (const p of products) {
  for (const t of tokenize(p.title)) push(textIndex, t, p.id)
  push(keywordIndex, p.title, p.id)
}

log('text 索引的词典大小 =', Object.keys(textIndex).length, '（被拆成了词）')
log('keyword 索引的词典大小 =', Object.keys(keywordIndex).length, '（每条标题一行）')
log('text 索引里的 "phone" → 文档 [' + textIndex['phone'] + ']')
log('keyword 索引里有 "phone" 这个词吗？' + (keywordIndex['phone'] || '没有！'))
log('')

// ============ 场景 1：全文搜索「phone」 ============
log('---------- 场景 1：全文搜索 phone ----------')
log('[text 字段]    命中文档 [' + (textIndex['phone'] || []) + ']')
log('[keyword 字段] 命中文档 [' + (keywordIndex['phone'] || []) + ']  ← term 精确匹配，查不到')
log('')

// ============ 场景 2：精确匹配整条标题 ============
log('---------- 场景 2：精确匹配整条标题 ----------')
const exact = 'Xiaomi Phone Pro 5G'
log('[text 字段]    ' + (textIndex[exact.toLowerCase()] || '查不到') + '  ← 索引里只有词，没有整句')
log('[keyword 字段] 命中文档 [' + keywordIndex[exact] + ']  ← keyword 的主场')
log('')

// ============ 场景 3：按类目聚合 ============
log('---------- 场景 3：按 category 做 terms 聚合 ----------')
const buckets = {}
for (const p of products) buckets[p.category] = (buckets[p.category] || 0) + 1
log('category 是 keyword → 聚合结果：')
for (const k in buckets) log('   ' + k + ' : ' + buckets[k] + ' 件')
log('')

// 对 text 字段聚合会发生什么（用 logError 模拟 ES 的报错）
log('如果 category 被建成 text，ES 会直接拒绝：')
logError('Fielddata is disabled on text fields by default. Set fielddata=true on ' +
  '[category] in order to load field data in memory by uninverting the inverted index. ' +
  'Alternatively use a keyword field instead.')
log('')
log('（text 字段的索引里只有"手机"被切成的词，没有原始值，无法按值分组；')
log('  强行开 fielddata 会把正排索引全量加载进堆内存，OOM 风险极高）')
log('')
logSuccess('text 管搜、keyword 管筛与统计；要两头兼顾就用 multi-field')`
</script>
