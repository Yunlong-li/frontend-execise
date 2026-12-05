<template>
  <div>
    <h1 class="page-title">实战：搜索框</h1>
    <p class="page-subtitle">把前面所有概念串起来 —— 防抖 · 竞态守卫 · 缓存 · staleTime · 去重</p>

    <!-- ===== 需求 ===== -->
    <h2 class="section-title">🎯 需求：一个"不犯错"的搜索框</h2>
    <div class="section-content">
      <p>用户输入关键词 → 请求 <code>/api/search?q=...</code>。看似简单，却藏着 <strong>4 个坑</strong>：</p>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>#</th><th>坑</th><th>后果</th><th>解法</th></tr>
      </thead>
      <tbody>
        <tr><td>1</td><td>每敲一个字发一次请求</td><td>打字快时请求洪水</td><td><strong>防抖</strong> 300ms 后才发</td></tr>
        <tr><td>2</td><td>响应乱序</td><td>先发的后返回，旧结果覆盖新结果</td><td><strong>竞态守卫</strong>：只认最新请求</td></tr>
        <tr><td>3</td><td>搜索相同词重复请求</td><td>浪费带宽</td><td>query key 缓存命中</td></tr>
        <tr><td>4</td><td>返回上一页数据消失</td><td>体验差</td><td>缓存 + <code>staleTime</code>（5 秒内直接复用）</td></tr>
      </tbody>
    </table>

    <!-- ===== 原生实现 ===== -->
    <h2 class="section-title">🔧 反向教材：手写版（问题版）</h2>
    <div class="section-content">
      <p>纯手写时最容易写出的"问题版"——<strong>没有防抖、没有竞态守卫</strong>：</p>
    </div>

    <pre class="code-block">{{ naiveVersion }}</pre>

    <div class="highlight-box warning">
      <strong>❌ 问题：</strong>①每次输入都发请求；②响应可能乱序——
      慢的旧请求最后返回，把新结果覆盖掉。<strong>这两个 bug 在真实项目里非常常见。</strong>
    </div>

    <!-- ===== 正确实现 ===== -->
    <h2 class="section-title">✅ 正确实现：搜索 hook 四件套</h2>

    <CodeRunner :initial-code="searchHook" />

    <!-- ===== 状态机总结 ===== -->
    <h2 class="section-title">🧭 状态流：一次完整搜索</h2>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 300"
        role="img"
        aria-label="一次完整搜索的状态流：输入变化经防抖进入 pending，命中缓存后成功展示结果，再次输入触发失效重取并回到 pending"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="search-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
          <marker id="search-arrow-purple" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#7c3aed" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="300" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="(edge, i) in flowEdges"
          :key="'edge-' + i"
          :d="edge.d"
          fill="none"
          :stroke="edge.color"
          :stroke-width="1.8"
          :stroke-opacity="edge.opacity"
          :stroke-dasharray="edge.dash"
          :marker-end="edge.marker"
        />
        <text
          v-for="(edge, i) in flowEdges"
          :key="'edge-label-' + i"
          :x="edge.lx"
          :y="edge.ly"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#475569"
          font-size="11.5"
          font-weight="600"
        >{{ edge.label }}</text>

        <g v-for="node in flowNodes" :key="node.key">
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.w"
            :height="node.h"
            rx="14"
            :fill="node.bg"
            :stroke="node.border"
            stroke-width="1.3"
          />
          <rect :x="node.x" :y="node.y" width="6" :height="node.h" rx="3" :fill="node.accent" />
          <text
            :x="node.x + 20"
            :y="node.y + 23"
            dominant-baseline="central"
            :fill="node.text"
            font-size="14"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + 20"
            :y="node.y + 44"
            dominant-baseline="central"
            fill="#475569"
            font-size="12"
          >{{ node.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success">
      <strong>🧠 总口诀：</strong>「<strong>防抖为省流量，守卫防乱序，缓存免重复，staleTime 保速度</strong>」。
      这四个词，就是数据获取实战的全部精华。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 搜索状态流：横向节点图（绿=成功 / 黄=进行中）
const flowNodes = [
  { key: 'input', title: '输入变化', desc: 'q = "vue"', x: 40, y: 112, w: 190, h: 64, bg: '#ecfeff', border: '#a5f3fc', text: '#0e7490', accent: '#06b6d4' },
  { key: 'pending', title: 'pending', desc: '发出请求', x: 280, y: 112, w: 190, h: 64, bg: '#fffbeb', border: '#fde68a', text: '#92400e', accent: '#d97706' },
  { key: 'success', title: '成功', desc: '展示结果', x: 520, y: 112, w: 190, h: 64, bg: '#dcfce7', border: '#86efac', text: '#166534', accent: '#16a34a' },
  { key: 'refetch', title: '失效重取', desc: '守卫接管', x: 760, y: 112, w: 190, h: 64, bg: '#f5f3ff', border: '#ddd6fe', text: '#5b21b6', accent: '#7c3aed' },
]
const flowEdges = [
  { d: 'M 230 144 C 245 144, 265 144, 280 144', color: '#94a3b8', label: '防抖 300ms', lx: 255, ly: 128, dash: '', opacity: 0.8, marker: 'url(#search-arrow)' },
  { d: 'M 470 144 C 485 144, 505 144, 520 144', color: '#94a3b8', label: '命中缓存', lx: 495, ly: 128, dash: '', opacity: 0.8, marker: 'url(#search-arrow)' },
  { d: 'M 710 144 C 725 144, 745 144, 760 144', color: '#94a3b8', label: '再次输入', lx: 735, ly: 128, dash: '', opacity: 0.8, marker: 'url(#search-arrow)' },
  { d: 'M 855 176 C 855 240, 830 252, 790 252 L 440 252 C 400 252, 375 230, 375 176', color: '#7c3aed', label: '重新请求', lx: 615, ly: 270, dash: '5 5', opacity: 0.55, marker: 'url(#search-arrow-purple)' },
]

const naiveVersion = `// ❌ 问题版：没有防抖、没有竞态守卫
const inputEl = document.getElementById('search')
inputEl.addEventListener('input', function (e) {
  const q = e.target.value
  // 每敲一个字就发一次请求！
  fetch('/api/search?q=' + q)
    .then(r => r.json())
    .then(data => {
      // 谁最后返回就显示谁 —— 可能被旧请求覆盖！
      renderResults(data)
    })
})`

const searchHook = `// ✅ 正确实现：useSearch 四件套
// 1. 防抖 → 2. 守卫 → 3. 缓存 → 4. staleTime

// ---------- 简易缓存层 ----------
const cache = new Map()   // key: q  →  value: 结果

// staleTime 模拟：5 秒内的缓存视为"新鲜"，直接复用
const STALE_MS = 5000

// ---------- 模拟服务器 ----------
const server = (function () {
  const db = {
    'vue': ['Vue 3 响应式', 'Vue Router', 'Vuex → Pinia'],
    'react': ['React Hooks', 'React Router', 'Next.js'],
    'sw': ['Service Worker', '离线缓存'],
  }
  return function (q) {
    // 服务器搜索（区分大小写不敏感，这边就不做了）
    return new Promise(function (resolve) {
      const delay = 150 + Math.random() * 200   // 随机延迟（模拟网络抖动）
      setTimeout(function () {
        resolve(db[q] || ['（无结果）找不到：' + q])
      }, delay)
    })
  }
})()

// ---------- 把服务器调用包装成"可缓存" ----------
let querySeq = 0
function search(q) {
  const key = 'q:' + q
  const hit = cache.get(key)
  if (hit && (Date.now() - hit.time) < STALE_MS) {
    // ① 缓存命中且新鲜 → 直接返回（不会真的发请求）
    return Promise.resolve({ from: 'cache', data: hit.data })
  }
  // ② 缓存过期或不存在 → 请求服务器
  const mySeq = ++querySeq
  return server(q).then(function (data) {
    cache.set(key, { data: data, time: Date.now() })
    return { from: 'server', data: data }
  }).catch(function (e) {
    return { from: 'error', data: e }
  })
}

// ---------- useSearch hook ----------
function useSearch() {
  let timer = null
  let latestSeq = 0        // ⭐ 竞态守卫：记录"最新一次"请求

  return function (rawQ) {
    const q = rawQ.trim()
    if (!q) return Promise.resolve({ from: 'skip', data: [] })

    return new Promise(function (resolveOuter) {
      // ③ 防抖：清掉上一个定时器，300ms 后才真正执行
      clearTimeout(timer)
      timer = setTimeout(async function () {
        // ④ 竞态守卫：本次请求的序号
        const seq = ++latestSeq
        const res = await search(q)
        // ⑤ ⭐ 只认最新：如果期间又来了新输入，丢弃旧结果
        if (seq !== latestSeq) {
          resolveOuter({ from: 'stale', data: [] })
          return
        }
        resolveOuter(res)
      }, 300)
    })
  }
}

// ---------- 演练 ----------
async function main() {
  const searchFn = useSearch()
  log('用户开始输入 "v" ... 还没到 300ms')

  // 模拟快速输入 v → vu → vue
  const r1 = await searchFn('v')
  log('输入 "v"：' + (r1.from === 'skip' ? '（防抖中，未发请求）' : JSON.stringify(r1.data)))
  const r2 = await searchFn('vu')
  log('输入 "vu"：' + (r2.from === 'skip' ? '（防抖中，未发请求）' : JSON.stringify(r2.data)))

  // 300ms 后真正执行（本次输入是 "vue"）
  const r3 = await searchFn('vue')
  log('输入 "vue"（防抖结束）：来自 ' + r3.from + ' → ' + JSON.stringify(r3.data))

  // 再次搜索相同关键词 → 缓存直接命中（没有真的发请求）
  const r4 = await searchFn('vue')
  log('再次搜 "vue"：来自 ' + r4.from + '（缓存命中，未请求服务器） → ' + JSON.stringify(r4.data))

  // 输入别的词，验证竞态守卫不误伤
  const r5 = await searchFn('sw')
  log('输入 "sw"：来自 ' + r5.from + ' → ' + JSON.stringify(r5.data))

  log('')
  log('✅ 观察点：')
  log('  · "v"、"vu" 都被防抖吞掉，只发了一次请求')
  log('  · 第二次搜 vue 走缓存：from=cache，服务器没被打')
  log('  · 若输入期间有旧响应返回，会被 seq 守卫丢弃')
}

main()`
</script>