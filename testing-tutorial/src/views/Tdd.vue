<template>
  <div>
    <h1 class="page-title">TDD：红-绿-重构</h1>
    <p class="page-subtitle">先写测试，再写实现 —— 让每一个功能都从"失败"开始长出来</p>

    <!-- ===== TDD 循环 ===== -->
    <h2 class="section-title">🔁 TDD 三色循环</h2>
    <div class="section-content">
      <p>测试驱动开发不是测试技巧，是<strong>开发节奏</strong>。每一步都很小，循环往复：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 280"
        role="img"
        aria-label="TDD 三色循环：红（先写会失败的测试）→ 绿（最小实现通过）→ 重构（保持全绿），再回到红进入下一轮"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="tdd-step-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
          <marker id="tdd-loop-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#16a34a" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="280" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(node, i) in tddSteps.slice(0, -1)"
          :key="'tdd-arrow-' + node.title"
          :d="tddArrow(i)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#tdd-step-arrow)"
        />
        <text
          v-for="(t, i) in tddTransitions"
          :key="'tdd-label-' + i"
          :x="tddTransitionX(i)"
          y="108"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#64748b"
          font-size="11.5"
        >{{ t.label }}</text>

        <g v-for="node in tddSteps" :key="'tdd-' + node.title">
          <rect
            :x="node.x"
            y="70"
            width="210"
            height="100"
            rx="16"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.6"
          />
          <text
            :x="node.x + 105"
            y="104"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="node.text"
            font-size="18"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 105"
            y="138"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#64748b"
            font-size="12"
          >{{ node.desc }}</text>
        </g>

        <path
          d="M 805 170 C 805 245, 155 245, 155 170"
          fill="none"
          stroke="#16a34a"
          stroke-width="1.8"
          stroke-opacity="0.7"
          marker-end="url(#tdd-loop-arrow)"
        />
        <text
          x="480"
          y="250"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#16a34a"
          font-size="12"
        >下一轮：从红重新开始</text>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>做什么</th><th>铁律</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>红</strong></td><td>写一个描述需求的最小测试</td><td>先确认它真的失败（证明测试有效）</td></tr>
        <tr><td><strong>绿</strong></td><td>写刚好够让它通过的最小实现</td><td>不写多余代码，不提前设计</td></tr>
        <tr><td><strong>重构</strong></td><td>在测试保护下优化结构</td><td>每步都重跑测试，绿着前进</td></tr>
      </tbody>
    </table>

    <!-- ===== 演示 ===== -->
    <h2 class="section-title">🧪 全程演示：用 TDD 写一个换行格式化函数</h2>
    <div class="section-content">
      <p>任务：<code>formatWords(words)</code> —— 把单词数组拼成「用逗号分隔，最后两个用 and 连接」的句子。
      跟着红-绿-重构走完三轮：</p>
    </div>

    <CodeRunner :initial-code="tddDemo" />

    <div class="highlight-box warning">
      <strong>⚠️ 别把 TDD 当"先写测试再写代码"的形式：</strong>
      关键是<strong>每一步反馈都很小</strong>——红的瞬间你就知道设计的下一步。
      大而全的测试、一口气的实现，都会丢掉 TDD 的节奏感。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>「<strong>红 → 绿 → 重构，循环往复</strong>」。
      测试先行不是为了流程好看，是为了每次只解决一个问题、每步都有安全网。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// TDD 三色循环：横向状态节点图 + 回环箭头
const tddSteps = [
  { title: '🔴 红', desc: '先写一条会失败的测试', x: 50, color: '#dc2626', bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  { title: '🟢 绿', desc: '最小实现通过测试', x: 375, color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0', text: '#166534' },
  { title: '🔵 重构', desc: '改善实现，保持全绿', x: 700, color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
]

const tddTransitions = [{ label: '实现让它过' }, { label: '整理代码' }]

const tddArrow = (i: number) =>
  'M ' + (tddSteps[i].x + 212) + ' 120 L ' + (tddSteps[i + 1].x - 2) + ' 120'

const tddTransitionX = (i: number) =>
  (tddSteps[i].x + 210 + tddSteps[i + 1].x) / 2

const tddDemo = `// ============================================
// TDD 全程演示：formatWords(['a','b','c'])
// 期望 → "a, b and c"
// ============================================

// ------- mini 测试工具 -------
let pass = 0, fail = 0
function test(name, fn) {
  try { fn(); pass++ }
  catch (e) { fail++; log('   ✘ ' + name + ' → ' + e.message) }
}
function expectEq(actual, expected) {
  if (actual !== expected) {
    throw new Error('期望 "' + expected + '"，实际 "' + actual + '"')
  }
}

// 占位实现（还没写，先红）
function formatWords(words) {
  return ''   // ← 假装还没实现
}

log('━━━ 第 1 轮：RED 先写测试 ━━━')
log('  需求：两个单词 → "a and b"')
test('两个单词用 and 连接', function () {
  expectEq(formatWords(['a', 'b']), 'a and b')
})
log('  ❌ 失败 —— 符合预期，测试先红了')
log('  （现在才写最小实现：）')

// ---- 最小实现 ----
function formatWords_v2(words) {
  if (words.length === 2) return words[0] + ' and ' + words[1]
  return words.join(', ')
}

log('')
log('━━━ 第 2 轮：GREEN 实现通过 ━━━')
test('两个单词用 and 连接', function () {
  expectEq(formatWords_v2(['a', 'b']), 'a and b')
})
test('三个单词: a, b and c', function () {
  expectEq(formatWords_v2(['a', 'b', 'c']), 'a, b and c')
})

log('  通过 ✓ 接下来写多条测试细化规则（继续 RED）')

// ---- 新需求：1 个单词 / 空数组 ----
log('')
log('━━━ 第 3 轮：边界 RED → GREEN ━━━')
log('  新测试：单个单词、空数组')

function formatWords_v3(words) {
  if (words.length === 0) return ''
  if (words.length === 1) return words[0]
  if (words.length === 2) return words[0] + ' and ' + words[1]
  const head = words.slice(0, -1).join(', ')
  return head + ' and ' + words[words.length - 1]
}

test('单个单词原样返回', function () {
  expectEq(formatWords_v3(['only']), 'only')
})
test('空数组返回空串', function () {
  expectEq(formatWords_v3([]), '')
})
test('四个单词: a, b, c and d', function () {
  expectEq(formatWords_v3(['a', 'b', 'c', 'd']), 'a, b, c and d')
})

// ---- 重构 ----
log('')
log('━━━ 第 4 轮：REFACTOR 重构保持全绿 ━━━')
log('  把 if 链整理成统一算法，逻辑等价：')

function formatWords_final(words) {
  if (words.length <= 1) return words.join('')
  const last = words.pop()
  return words.join(', ') + ' and ' + last
}

test('重构后两个单词', function () {
  expectEq(formatWords_final(['a', 'b']), 'a and b')
})
test('重构后三个单词', function () {
  expectEq(formatWords_final(['a', 'b', 'c']), 'a, b and c')
})
test('重构后单个单词', function () {
  expectEq(formatWords_final(['x']), 'x')
})

log('  全部通过 —— 重构没有破坏行为 ✓')
log('')
log('🏁 最终 TDD 循环：')
log('   RED（先写失败测试）→ GREEN（最小实现）')
log('   → 边界 RED → GREEN → REFACTOR（保持全绿）')
log('   每个功能都从"被验证"开始生长')`
</script>