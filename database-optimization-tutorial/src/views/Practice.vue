<template>
  <div>
    <h1 class="page-title">实战：把慢 SQL 调到毫秒级</h1>
    <p class="page-subtitle">一个线上案例的完整诊断 · 五步优化 · 对拍验证 · 可复用复盘清单</p>

    <h2 class="section-title">🎬 案例：订单列表页 P99 = 3.2 秒</h2>
    <div class="section-content">
      <p>前面九章把工具一件件讲完了。这一章把它们串起来，走一遍真实的过程 ——
      因为线上问题的难处从来不是「不知道索引」，而是
      <strong>面对一个慢接口，不知道先看哪里、下一步看什么</strong>。</p>
      <p><strong>现象：</strong>后台的「订单列表」页，商家反馈<strong>越来越卡</strong>，
      P99 已经到 3.2 秒，而且随着订单量增长还在恶化。</p>
    </div>

    <pre class="code-block">{{ theQuery }}</pre>

    <div class="highlight-box warning">
      <strong>⚠️ 先把已知条件摆清楚：</strong>
      表 <code>orders</code> 有 <strong>2000 万行</strong>；
      用户 <code>8823</code> 是个大客户，名下 <strong>30,000</strong> 个订单；
      <code>status = 3</code>（已完成）约占 <strong>1/5</strong>。
      表上只有一个索引 <code>idx_user(user_id)</code>。
      <strong>列表页支持翻到第 5000 页</strong>。
    </div>

    <h2 class="section-title">🧭 诊断流程：别跳步</h2>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 520"
        role="img"
        aria-label="慢 SQL 诊断六步流程：用户报卡、慢日志、EXPLAIN、定位瓶颈、改索引或 SQL、对拍验证"
        style="width: 100%; height: auto; display: block"
      >
        <!-- 卡片底 -->
        <rect x="0" y="0" width="960" height="520" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <!-- 纵向轨道 -->
        <line
          x1="52"
          :y1="flowY(0)"
          x2="52"
          :y2="flowY(flowSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in flowSteps" :key="step.num">
          <!-- 步骤卡片 -->
          <rect
            x="88"
            :y="flowY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="flowY(i) - 31" width="6" height="62" rx="3" :fill="step.color" />

          <!-- 编号圆点 -->
          <circle cx="52" :cy="flowY(i)" r="18" :fill="step.color" />
          <text
            x="52"
            :y="flowY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>

          <!-- 标题与说明 -->
          <text
            x="112"
            :y="flowY(i) - 9"
            dominant-baseline="central"
            :fill="step.text"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="flowY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box error">
      <strong>❌ 最常见的错误是「跳过 2、3 步，直接改索引」：</strong>一听用户说卡，立刻凭感觉加个索引。
      有时蒙对了，但更多时候是加了个用不上的索引 ——
      <strong>白白增加了写入成本，问题还在</strong>。
      <strong>慢日志和 EXPLAIN 这两步不能省。</strong>
    </div>

    <h2 class="section-title">🚀 亲手跑一遍：五次迭代的代价账</h2>
    <div class="section-content">
      <p>下面是这条查询从「3.2 秒」一步步走到「毫秒级」的全过程。
      每一步都算清楚<strong>到底读了多少页</strong>，这样你才能知道
      改进有多大、以及<strong>下一步该往哪改</strong>。</p>
      <p>注意看第 ③ 步：加完索引之后问题<strong>不但没有解决，反而暴露了第二个瓶颈</strong> ——
      这是真实优化过程里最典型的一幕。</p>
    </div>

    <CodeRunner :initial-code="fiveSteps" />

    <div class="highlight-box success">
      <strong>✅ 每一步在治什么：</strong>
      ① → ② 是<strong>建索引</strong>，治的是「过滤条件用不上」和「filesort」；
      ② → ③ 是<strong>问题暴露</strong> —— 索引救不了深分页；
      ③ → ④ 是<strong>改写 SQL</strong>（延迟关联），治的是「回表次数 = offset」；
      ④ → ⑤ 是<strong>改交互</strong>（游标分页），把「跳页」这个需求本身拿掉。
    </div>

    <h2 class="section-title">🔍 逐步拆解</h2>

    <h3 class="section-title">第 ① 步：为什么 3 万行回表这么贵</h3>
    <table class="data-table">
      <thead>
        <tr><th>发生了什么</th><th>代价</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>用 <code>idx_user</code> 找到这个用户的 3 万条索引条目</td>
          <td>75 个索引页（顺序读，便宜）</td>
        </tr>
        <tr>
          <td>索引里<strong>没有 status</strong>，没法过滤，只能<strong>逐条回表</strong>看真实行</td>
          <td><strong>30,000 次随机页读</strong> ← 真正的成本</td>
        </tr>
        <tr>
          <td>过滤后剩 6,000 行，还要按 <code>created_at</code> 排序</td>
          <td>6,000 行超过 sort_buffer 容量 → <strong>溢出到磁盘临时文件</strong></td>
        </tr>
        <tr>
          <td>排完序，只返回 20 条</td>
          <td>前面 5,980 行全是白读的</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 关键认识：</strong>慢的不是「找到了 3 万行」，而是
      <strong>「为了过滤和排序，不得不把这 3 万行的真实数据全翻一遍」</strong>。
      索引的价值就在于<strong>把过滤和排序都做在索引里</strong>，
      让回表次数等于「真正要返回的行数」。
    </div>

    <h3 class="section-title">第 ② 步：联合索引的列顺序是有讲究的</h3>
    <pre class="code-block">{{ indexOrder }}</pre>
    <div class="section-content">
      <p>三个条件的角色完全不同，这决定了索引列的顺序：</p>
    </div>
    <table class="data-table">
      <thead>
        <tr><th>列</th><th>在 WHERE / ORDER BY 里的角色</th><th>放第几位</th></tr>
      </thead>
      <tbody>
        <tr><td><code>user_id</code></td><td><strong>等值</strong>，选择性最高（3 万 / 2000 万）</td><td>第 1 位</td></tr>
        <tr><td><code>status</code></td><td><strong>等值</strong></td><td>第 2 位</td></tr>
        <tr><td><code>created_at</code></td><td><strong>排序</strong>（ORDER BY DESC）</td><td>最后一位</td></tr>
      </tbody>
    </table>
    <div class="highlight-box success">
      <strong>✅ 顺序规则：等值列在前，排序列在后。</strong>
      这样索引在 <code>(user_id, status)</code> 定死之后，
      剩下的部分<strong>天然按 <code>created_at</code> 有序</strong> ——
      <code>ORDER BY ... LIMIT 20</code> 变成「顺着索引读 20 条就停」，
      <strong>filesort 直接消失</strong>。
      这也是第 2 章讲的「最左前缀」和「排序列必须连续」的直接应用。
    </div>
    <div class="highlight-box warning">
      <strong>⚠️ 如果把 <code>created_at</code> 放到中间</strong>（比如
      <code>(user_id, created_at, status)</code>），那么 <code>status</code> 既不能用等值定位，
      排序列也被打断 —— 两边的好处全丢。这正好踩中第 2 章那个判定引擎的输出。
    </div>

    <h3 class="section-title">第 ③ 步：索引救不了深分页</h3>
    <div class="section-content">
      <p>加完索引第一页从 3.1 秒降到 2.4 毫秒，看起来很成功。
      但用户翻到第 5000 页时，接口又变成 10 秒 —— <strong>比优化前还慢</strong>。</p>
      <p>原因在第 4 章已经埋下伏笔：<code>LIMIT 100000, 20</code> 要求数据库
      <strong>先定位到第 100,000 条，再丢掉</strong>。
      而 <code>SELECT *</code> 意味着<strong>被跳过的每一行都得回表取一次</strong> ——
      于是回表次数从 20 变成了 100,020。
      <strong>索引没有失效，是用法不对。</strong></p>
    </div>

    <h3 class="section-title">第 ④ 步：延迟关联——只让该回表的行回表</h3>
    <pre class="code-block">{{ delayedJoin }}</pre>
    <div class="highlight-box success">
      <strong>✅ 子查询 <code>SELECT id</code> 是覆盖索引</strong>（id 隐含在每一个二级索引里），
      所以「跳过 10 万条」的代价从「10 万次回表」降成了「10 万条索引条目」——
      而索引页能装 400 个条目，数据页只能装 100 行。
      <strong>只有最终那 20 条才回表。</strong>
    </div>
    <div class="highlight-box error">
      <strong>❌ 一个必须注意的细节：</strong>子查询里写了 <code>ORDER BY</code>，
      但 <strong>JOIN 之后的外层结果顺序是不保证的</strong> ——
      MySQL 优化器可能合并、可能物化，版本之间行为也会变。
      所以外面必须补上 <code>ORDER BY o.created_at DESC</code>。
      反正只排 20 行，代价可以忽略，<strong>但正确性不能赌</strong>。
    </div>

    <h3 class="section-title">第 ⑤ 步：游标分页——把「跳页」这个需求拿掉</h3>
    <div class="highlight-box">
      <strong>💡 最彻底的优化是把需求改掉。</strong>
      用户真的需要「跳到第 5000 页」吗？绝大多数列表页，
      用户的行为是<strong>「一直往下翻」</strong>。
      一旦改成游标分页，代价就变成了<strong>和翻到第几页无关的常数</strong>。
      这是唯一一个「无论数据多大、翻得多深都不会变慢」的方案。
    </div>
    <div class="highlight-box warning">
      <strong>⚠️ 但它有硬限制：</strong>不能跳页、排序键必须唯一且单调
      （<code>created_at</code> 会有重复，所以要带上 <code>id</code> 做决胜），
      而且不显示总数。这些限制要和产品一起确认 ——
      <strong>这是产品决策，不是技术能单方面决定的。</strong>
    </div>

    <h2 class="section-title">✅ 上线前必须做的一件事：对拍</h2>
    <div class="section-content">
      <p>改了 SQL 却改变了查询结果，是比慢更严重的事故。
      所以<strong>任何 SQL 改写，上线前都必须证明「新旧结果完全一致」</strong> ——
      行数、每一行的值、以及<strong>顺序</strong>。</p>
    </div>

    <pre class="code-block">{{ diffCheck }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>要对的</th><th>为什么容易漏</th></tr>
      </thead>
      <tbody>
        <tr><td>行数</td><td>改了过滤条件、JOIN 类型（<code>LEFT</code> 写成 <code>INNER</code>）会悄悄少行</td></tr>
        <tr><td>每一列的值</td><td>改成只查部分列后，字段映射错了很难发现</td></tr>
        <tr><td><strong>顺序</strong></td><td>延迟关联 / 子查询后外层不写 ORDER BY，顺序可能变 —— 而且<strong>小数据量时看不出来</strong></td></tr>
        <tr><td>边界行</td><td><code>created_at</code> 相同的行怎么排？换写法后可能颠倒</td></tr>
      </tbody>
    </table>

    <div class="highlight-box success">
      <strong>✅ 做法：</strong>同一批参数（要覆盖冷门用户、大客户、空结果、
      正好在分页边界的情况）分别跑新旧 SQL，把结果集算成一个<strong>校验和</strong>比对。
      一致才允许上线；不一致就是改错了，别急着发。
    </div>

    <h2 class="section-title">📋 可复用的复盘清单</h2>
    <div class="section-content">
      <p>下次遇到慢接口，按这个顺序走，不要跳步：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>问题</th><th>去哪看</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>总耗时最高的是哪条 SQL？（不是单次最慢的）</td><td>慢日志 / 聚合统计 · <strong>第 4 章</strong></td></tr>
        <tr><td>2</td><td>它执行了多少次？一次请求里发了几条 SQL？</td><td>APM / ORM 日志（查 N+1）· <strong>第 7 章</strong></td></tr>
        <tr><td>3</td><td>访问类型是什么？扫了多少行、返回多少行？</td><td><code>EXPLAIN</code> 的 <code>type</code>/<code>rows</code> · <strong>第 3 章</strong></td></tr>
        <tr><td>4</td><td>Extra 里有没有 <code>filesort</code> / <code>temporary</code>？</td><td><code>EXPLAIN</code> · <strong>第 2、3 章</strong></td></tr>
        <tr><td>5</td><td>有没有 <code>Using index</code>？没有就意味着每次都要回表</td><td><code>EXPLAIN</code> · <strong>第 2 章</strong></td></tr>
        <tr><td>6</td><td>WHERE 里的条件能让索引用上吗？</td><td>函数 / 隐式转换 / 前导通配 / OR · <strong>第 2 章</strong></td></tr>
        <tr><td>7</td><td>索引列顺序对不对？等值在前、排序在后</td><td>最左前缀 · <strong>第 2 章</strong></td></tr>
        <tr><td>8</td><td>是不是 <code>SELECT *</code> 拖出了大字段？</td><td>行宽 / 大字段拆表 · <strong>第 5 章</strong></td></tr>
        <tr><td>9</td><td>是不是深分页？offset 多大？</td><td>延迟关联 / 游标 · <strong>第 4 章</strong></td></tr>
        <tr><td>10</td><td>改完之后，结果和原来完全一致吗？</td><td><strong>对拍</strong> —— 这一步永远不能省</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>💡 清单的用法：</strong>不是每次都走完 10 步，而是
      <strong>从第 1 步开始，走到哪一步发现"就是它"，就在那里停下动手</strong>。
      清单的作用是保证<strong>你不跳步、不凭感觉</strong>。
    </div>

    <h2 class="section-title">🎓 查询优化主线小结</h2>
    <div class="highlight-box success">
      <p>· <strong>索引原理（1）</strong>：B+ 树矮胖，点查高度决定一切；页分裂让随机主键膨胀 1.4 倍。</p>
      <p>· <strong>索引设计（2）</strong>：最左前缀；函数、隐式转换、前导通配、OR 会让索引失效；覆盖索引免回表。</p>
      <p>· <strong>执行计划（3）</strong>：优化器按代价选路，统计信息过期会选错，错一次可能慢几个数量级。</p>
      <p>· <strong>慢查询（4）</strong>：按<strong>总耗时</strong>排序，不是单次最慢；深分页三解法。</p>
      <p>· <strong>表结构（5）</strong>：主键宽度复制进每个二级索引；大字段拖垮排序缓冲；少建冗余索引。</p>
      <p>· <strong>事务与锁（6）</strong>：锁加在索引上，没索引就锁全表；长事务是万恶之源。</p>
      <p>· <strong>连接池与 N+1（7）</strong>：往返次数也是代价；池子大小有最优点。</p>
      <p>· <strong>缓存与读写分离（8）</strong>：先更库再删缓存；有 TTL 才有兜底；写后读要回主库。</p>
      <p>· <strong>分库分表（9）</strong>：最后手段；分片键是最重要的决定；扩容代价用预分片控制。</p>
      <p>· <strong>实战（10）</strong>：先找到、再看清、最后动手；改完必须对拍。</p>
      <p style="margin-top: 12px">
        <strong>贯穿全篇的一条主线：</strong>
        数据库优化不是「背下来该加什么索引」，
        而是<strong>学会用页读次数和行数去量化每一次代价</strong>。
        一旦你能量化，就不需要猜了 —— 你会知道瓶颈在哪、改哪一步、
        以及改完能好多少。</p>
    </div>

    <div class="highlight-box">
      <strong>💡 延伸：</strong>本章解决的是「单条 SQL 怎么调快」。
      如果多张表 join 本身就是业务常态、实时聚合成本太高，下一章讲怎么用预聚合结果表把计算提前 ——
      以及怎么保证定时跑批的数据一致。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 诊断流程 SVG：纵向步骤轨道
const flowSteps = [
  { num: '1', title: '用户报卡', desc: '现象：订单列表越来越卡，P99 已到 3.2 秒', color: '#64748b', text: '#334155' },
  { num: '2', title: '慢日志 / 聚合统计', desc: '按「总耗时」排序找出真正的元凶，而不是单次最慢的那条', color: '#2563eb', text: '#1e40af' },
  { num: '3', title: 'EXPLAIN', desc: '看 type / rows / Extra：扫了多少行、有没有回表和排序', color: '#2563eb', text: '#1e40af' },
  { num: '4', title: '定位瓶颈', desc: '索引？回表？filesort？深分页？先确认是哪一种', color: '#d97706', text: '#92400e' },
  { num: '5', title: '改索引 / 改 SQL', desc: '按瓶颈动手：联合索引、延迟关联、游标分页', color: '#7c3aed', text: '#5b21b6' },
  { num: '6', title: '对拍验证', desc: '同一批参数跑新旧 SQL：行数、每一列的值、顺序必须完全一致', color: '#16a34a', text: '#166534' },
]

const flowY = (i: number) => 60 + i * 76

const theQuery = `-- 出问题的查询（简化）
SELECT *
FROM orders
WHERE user_id = 8823 AND status = 3
ORDER BY created_at DESC
LIMIT 0, 20;

-- 表上现有的索引
KEY idx_user (user_id)
`

const indexOrder = `-- ❌ 顺序不对：排序列被夹在中间, status 用不上, ORDER BY 也被打断
KEY idx_bad (user_id, created_at, status)

-- ✅ 等值列在前, 排序列在后
KEY idx_good (user_id, status, created_at)
--            ^等值   ^等值   ^排序
-- (user_id, status) 定死之后, 剩余部分天然按 created_at 有序
-- -> ORDER BY created_at DESC LIMIT 20 = 顺着索引读 20 条就停, filesort 消失
`

const delayedJoin = `-- ❌ 深分页 + SELECT *: 被跳过的 10 万行也要逐条回表
SELECT * FROM orders
WHERE user_id = 8823 AND status = 3
ORDER BY created_at DESC
LIMIT 100000, 20;

-- ✅ 延迟关联: 子查询只读索引(覆盖, 不碰数据行), 只有最终 20 条回表
SELECT o.*
FROM orders o
JOIN (
  SELECT id FROM orders
  WHERE user_id = 8823 AND status = 3
  ORDER BY created_at DESC
  LIMIT 100000, 20
) t ON o.id = t.id
ORDER BY o.created_at DESC, o.id DESC;   -- 外层必须补, JOIN 不保证顺序

-- ✅ 游标分页: 代价和"翻到第几页"完全无关
SELECT * FROM orders
WHERE user_id = 8823 AND status = 3
  AND (created_at, id) < ('2026-03-01 10:00:00', 998877)
ORDER BY created_at DESC, id DESC
LIMIT 20;
-- 注意带上 id 做决胜: created_at 会重复, 只用它做游标会漏行/重复行
`

const diffCheck = `-- 对拍: 同一批参数, 新旧 SQL 各跑一遍, 把结果集算成校验和比对
-- 参数要覆盖: 冷门用户 / 大客户 / 空结果 / 正好落在分页边界的情况

-- 旧写法
SELECT MD5(GROUP_CONCAT(id ORDER BY created_at DESC, id DESC))
FROM (
  SELECT id, created_at FROM orders
  WHERE user_id = 8823 AND status = 3
  ORDER BY created_at DESC LIMIT 100000, 20
) old_way;

-- 新写法 -- 两边 MD5 相同 = 行数、每一行的值、顺序全都对得上
SELECT MD5(GROUP_CONCAT(id ORDER BY created_at DESC, id DESC))
FROM (
  SELECT o.id, o.created_at FROM orders o
  JOIN ( SELECT id FROM orders
         WHERE user_id = 8823 AND status = 3
         ORDER BY created_at DESC LIMIT 100000, 20 ) t
    ON o.id = t.id
  ORDER BY o.created_at DESC, o.id DESC
) new_way;

-- 一条条核对太慢, 而且人眼会漏。校验和会把"顺序变了"这类问题也抓出来。
`

const fiveSteps = `// ============ 一个线上案例的五次迭代 ============
// 表 orders 2000 万行。出问题的查询:
//   SELECT * FROM orders
//   WHERE user_id = ? AND status = 3
//   ORDER BY created_at DESC LIMIT ?, 20
// 用户 8823 是大客户, 名下有 30,000 个订单。

const TREE_HEIGHT = 3             // B+ 树高度: 每次查询固定要走的内部页
const IDS_PER_INDEX_PAGE = 400    // 一个二级索引页装多少个条目
const PAGE_MS = 0.1               // 一次随机页读的耗时
const SORT_ROWS_FIT = 1248        // sort_buffer 256KB / 每行约 210B

const USER_ORDERS = 30000         // 该用户名下的订单数
const STATUS_RATIO = 0.2          // status = 3 占 1/5
const SIZE = 20                   // 每页 20 条
const DEEP = 100000               // 列表页支持翻到第 5,000 页

function cost(indexPages, backRows, sortRows) {
  const pages = TREE_HEIGHT + indexPages + backRows
  let ms = pages * PAGE_MS
  let sortNote = '无'
  if (sortRows > 0) {
    if (sortRows > SORT_ROWS_FIT) {
      sortNote = '磁盘(' + sortRows.toLocaleString() + ' 行)'
      ms += sortRows * 0.02       // 溢出到磁盘的排序代价
    } else {
      sortNote = '内存(' + sortRows.toLocaleString() + ' 行)'
    }
  }
  return { pages: pages, ms: ms, sortNote: sortNote }
}

function human(ms) {
  return ms >= 1000 ? (ms / 1000).toFixed(2) + ' s' : ms.toFixed(1) + ' ms'
}

function pad(s, n) {
  s = String(s)
  let w = 0
  for (const ch of s) w += ch.charCodeAt(0) > 255 ? 2 : 1
  return s + ' '.repeat(Math.max(0, n - w))
}

// 五步的代价参数
const STEPS = [
  {
    label: '① 现状: 只有 idx_user',
    indexPages: Math.ceil(USER_ORDERS / IDS_PER_INDEX_PAGE),
    backRows: USER_ORDERS,
    sortRows: USER_ORDERS * STATUS_RATIO,
    note: '索引里没有 status, 只能把这个用户的 3 万行全捞回来再过滤',
  },
  {
    label: '② 加联合索引, 第 1 页',
    indexPages: 1,
    backRows: SIZE,
    sortRows: 0,
    note: '(user_id,status,created_at): 排序被索引满足, 回表只剩要返回的 20 行',
  },
  {
    label: '③ 翻到第 5,000 页 (SELECT *)',
    indexPages: Math.ceil((DEEP + SIZE) / IDS_PER_INDEX_PAGE),
    backRows: DEEP + SIZE,
    sortRows: 0,
    note: 'SELECT * 让被跳过的每一行都要回表 —— 索引没救它, 反而更慢',
  },
  {
    label: '④ 改延迟关联',
    indexPages: Math.ceil((DEEP + SIZE) / IDS_PER_INDEX_PAGE),
    backRows: SIZE,
    sortRows: 0,
    note: '子查询只读覆盖索引(不碰数据行), 只有最终 20 条回表',
  },
  {
    label: '⑤ 改游标分页',
    indexPages: 1,
    backRows: SIZE,
    sortRows: 0,
    note: '靠 (created_at,id) 直接定位起点, 代价与"第几页"完全无关',
  },
]

log('查询: user_id = 8823 AND status = 3, ORDER BY created_at DESC, LIMIT ?, 20')
log('')
log(pad('迭代', 30) + pad('合计页', 12) + pad('排序', 22) + '估算耗时')
log('-'.repeat(80))
for (const st of STEPS) {
  const r = cost(st.indexPages, st.backRows, st.sortRows)
  log(pad(st.label, 30) + pad(r.pages.toLocaleString(), 12) +
      pad(r.sortNote, 22) + human(r.ms))
  log('    ' + st.note)
}
log('')

const r1 = cost(STEPS[0].indexPages, STEPS[0].backRows, STEPS[0].sortRows)
const r2 = cost(STEPS[1].indexPages, STEPS[1].backRows, STEPS[1].sortRows)
const r3 = cost(STEPS[2].indexPages, STEPS[2].backRows, STEPS[2].sortRows)
const r4 = cost(STEPS[3].indexPages, STEPS[3].backRows, STEPS[3].sortRows)
const r5 = cost(STEPS[4].indexPages, STEPS[4].backRows, STEPS[4].sortRows)

log('👉 ① -> ②: 加一个联合索引, 第一页从 ' + human(r1.ms) + ' 降到 ' + human(r2.ms) + ',')
log('   快了约 ' + Math.round(r1.ms / r2.ms) + ' 倍。3 万次回表变成 20 次, filesort 也消失了。')
log('')
log('👉 但 ③ 出来打脸: 同一个索引, 翻到第 5,000 页又要 ' + human(r3.ms) + ' ——')
log('   比刚优化好的第 1 页慢了约 ' + Math.round(r3.ms / r2.ms) + ' 倍。')
log('   (不是"比优化前还慢": 优化前翻到第 5,000 页只会更慢, 这里只是说)')
log('   (索引带来的收益, 被深分页一个人吃光了。)')
log('   原因是 SELECT * 让"跳过的 10 万行"每行都要回表一次。')
log('   这一步教的是: 加索引只解决了"怎么找到", 解决不了"要跳过多少"。')
log('')
log('👉 ④ 只是改了 SQL, 没动索引, 深分页就从 ' + human(r3.ms) + ' 降到 ' + human(r4.ms) + ',')
log('   快约 ' + Math.round(r3.ms / r4.ms) + ' 倍。区别只有一个: 回表几次。')
log('')
log('👉 ⑤ 更彻底: ' + human(r5.ms) + ', 而且这个数字和数据量、和翻得多深都无关。')
log('')
log('👉 把这条链记住: ' + human(r1.ms) + '(建索引前) -> ' + human(r2.ms) + '(建索引)')
log('   -> ' + human(r3.ms) + '(深分页) -> ' + human(r4.ms) + '(改 SQL) -> ' +
    human(r5.ms) + '(改交互)。')
log('   真实优化很少是一击命中的, 通常是"改一步, 看一步, 再改一步"。')
log('   而每一步能看出来的原因, 是你能算清它读了多少页。')
`
</script>
