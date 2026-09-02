<template>
  <div>
    <h1 class="page-title">原理：手写迷你打包器</h1>
    <p class="page-subtitle">在浏览器里亲手实现一个能用的极简打包器——看穿 webpack 的本质</p>

    <!-- ===== 三步理念 ===== -->
    <h2 class="section-title">💡 打包器只需三步</h2>
    <div class="section-content">
      <p>剥掉 Loader、Plugin、缓存这些外衣，任何打包器的内核都是同一件事：</p>
      <p>① <strong>构建模块图</strong>：从入口出发，递归解析 <code>require/import</code>，知道有哪些模块、谁依赖谁；<br/>
      ② <strong>包装模块</strong>：把每个模块包成 <code>function(module, exports, require) { ... }</code>，隔离作用域、注入能力；<br/>
      ③ <strong>运行时加载</strong>：用一张模块表 + 一个 <code>require</code> 函数 + 缓存，从入口把整张图"跑起来"。</p>
      <p>包装后与运行时长这样：</p>
    </div>
    <pre class="code-block">{{ wrapperShape }}</pre>

    <!-- ===== sim A ===== -->
    <h2 class="section-title">🤖 Sim A：模块图构建</h2>
    <div class="section-content">
      <p>内置几个"小文件"（源码字符串），用正则抓 <code>require('./x')</code>，从入口递归收集依赖，输出依赖图 JSON 与遍历顺序
      （真实 webpack 用 AST 解析而非正则，但心智完全一致）：</p>
    </div>

    <CodeRunner :initial-code="simA" />

    <!-- ===== sim B ===== -->
    <h2 class="section-title">🚀 Sim B：完整打包 + 执行</h2>
    <div class="section-content">
      <p>把模块包成 <code>function(module, exports, require)</code>，实现 <code>__modules</code> 表 + <code>miniRequire</code>（带缓存与相对路径解析），
      从入口 <code>index.js</code> 开始执行，算出真实结果并打印 bundle 片段：</p>
    </div>

    <CodeRunner :initial-code="simB" />

    <!-- ===== 真实 webpack 还做了什么 ===== -->
    <h2 class="section-title">🧩 真实 webpack 在此基础上多做的事</h2>
    <div class="section-content">
      <p>① <strong>Loader 转换</strong>：模块图收集前，先用各种 loader 把 TS/SCSS/图片翻译成 JS，让上面的"纯 JS 打包"能覆盖一切文件；<br/>
      ② <strong>Plugin 生命周期</strong>：在每步之间布满了 tapable 钩子（第③章），供插件干预构建；<br/>
      ③ <strong>模块缓存与循环依赖</strong>：我们的 miniRequire 已有 <code>cache</code>，天然防重复执行。循环依赖时，CJS 采用"临时导出"方案——<code>require</code> 立即返回尚未执行完的 <code>module.exports</code> 当前值：</p>
    </div>
    <pre class="code-block">{{ circularSample }}</pre>
    <div class="section-content">
      <p>④ <strong>Tree-shaking / 压缩 / 分包 / HMR</strong>：这些是加在"打包完成之后"或"编译期"的优化与增强，内核还是上面那三步。</p>
    </div>

    <div class="highlight-box success">
      <strong>🎉 到这里，webpack 的核心你已经亲手实现了。</strong>
      剩下的章节里你会看到：真实 webpack 只是把这三步做得更健壮、更可配置、更快而已。带着这个内核去读任何构建工具，都能一眼看穿。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

const wrapperShape = `// ===== 第二步：每个模块被包成一个函数 =====
function (module, exports, require) {
  // add.js 的原始代码被原样塞进来
  exports.add = (a, b) => a + b
}

// ===== 第三步：运行时的模块表 + require =====
(function (modules) {
  var cache = {}
  function require(id) {
    if (cache[id]) return cache[id].exports  // 命中缓存直接返回
    var module = (cache[id] = { exports: {} }) // 建新模块并缓存
    modules[id](module, module.exports, require) // 执行模块体
    return module.exports
  }
  require(0) // 从入口开始
})([
  /* 上面那种函数，按 id 排成一列 */
])`

const circularSample = `// a.js 与 b.js 相互引用 —— CJS 的"临时导出"机制
// a.js
exports.done = false
const b = require('./b.js') // b 此刻可能只执行到一半
exports.done = true

// b.js
const a = require('./a.js')
// 这里拿到的 a.done 是 false —— require 返回的是"执行到当前时刻"的
// module.exports（临时导出），而不是等整个模块跑完
// 所以工程上要避免"运行期才需要对方"的循环依赖，尽量让循环只发生在定义期`

const simA = `// ===== 迷你打包器 · Sim A：从入口递归构建模块图 =====
// 内置几个"小文件"（源码字符串模拟磁盘文件）
const files = [
  { file: 'add.js', code: 'exports.add = (a, b) => a + b' },
  { file: 'math.js', code: "var add = require('./add.js'); exports.triple = function (n) { return add(n, add(n, n)); }" },
  { file: 'utils.js', code: "exports.greet = function () { return 'hi'; }" },
  { file: 'index.js', code: "var math = require('./math.js'); var utils = require('./utils.js'); console.log(math.triple(3), utils.greet())" },
]

const sourceById = {}
files.forEach(function (f) { sourceById[f.file] = f.code })

// 抓 require('./x') 依赖（真实场景用 AST，这里用正则示意）
function getDeps(code) {
  const deps = []
  const re = /require\\(\\s*['"]([^'"]+)['"]\\s*\\)/g
  let m
  // './math.js' -> 'math.js'（相对路径统一成模块 id）
  while ((m = re.exec(code))) deps.push(m[1].replace(/^\\.\\//, ''))
  return deps
}

// 从入口递归收集（DFS）
const graph = {}
const order = []
const visited = new Set()

function collect(file) {
  if (visited.has(file)) return      // 去重，防循环
  visited.add(file)
  order.push(file)
  const code = sourceById[file] || ''
  const deps = getDeps(code)
  graph[file] = deps
  deps.forEach(collect)              // 先走完子树再回来
}

collect('index.js')

log('===== 模块遍历顺序 =====')
log(order.join(' → '))
log('')
log('===== 依赖图 JSON =====')
log(JSON.stringify(graph, null, 2))
log('')
log('✅ 有了这张图，下一步就是把每个文件包成函数。')`

const simB = `// ===== 迷你打包器 · Sim B：打包 + 执行（能跑出真实结果）=====
// 1) 模块表：id -> 源码（用对象模拟文件系统）
const rawModules = {
  'add.js': 'module.exports = { add: function (a, b) { return a + b; } }',
  'math.js': "var add = require('./add.js').add; module.exports = { triple: function (n) { return add(n, add(n, n)); } }",
  'index.js': "var math = require('./math.js'); module.exports = { answer: math.triple(2) }",
}

// 2) 每个模块包装成 function(module, exports, require)
const fnMap = {}
Object.keys(rawModules).forEach(function (id) {
  fnMap[id] = new Function('module', 'exports', 'require', rawModules[id])
})

// 3) 运行时：模块缓存 + miniRequire（含相对路径 -> 模块 id 的解析）
const cache = {}
function resolveId(currentId, spec) {
  const clean = spec.replace(/^\\.\\//, '')          // './add.js' -> 'add.js'
  const parts = currentId.split('/')
  parts.pop()                                        // 去掉文件名，剩目录
  const dir = parts.join('/')
  return dir ? dir + '/' + clean : clean
}
function miniRequire(id) {
  if (cache[id]) return cache[id].exports            // 命中缓存
  const module = { exports: {} }
  cache[id] = module
  const requireLocal = function (spec) {
    const abs = resolveId(id, spec)
    if (!fnMap[abs]) throw new Error('找不到模块 ' + spec + '（解析为 ' + abs + '）')
    return miniRequire(abs)
  }
  fnMap[id](module, module.exports, requireLocal)    // 执行模块体
  return module.exports
}

// 4) 从入口开始执行
const result = miniRequire('index.js')
logSuccess('从入口 index.js 执行，answer = math.triple(2) = ' + result.answer)

// 5) 打印生成的 bundle 文本片段（真实 webpack 产物长得基本一样）
log('')
log('===== bundle 文本片段 =====')
let s = '(function (modules) {\\n'
s += '  var cache = {};\\n'
s += '  function require(id) {\\n'
s += '    if (cache[id]) return cache[id].exports;\\n'
s += '    var module = cache[id] = { exports: {} };\\n'
s += '    modules[id](module, module.exports, require);\\n'
s += '    return module.exports;\\n'
s += '  }\\n'
s += '  require("index.js");\\n'
s += '})({\\n'
Object.keys(rawModules).forEach(function (id) {
  s += '  "' + id + '": function (module, exports, require) {\\n'
  s += '    ' + rawModules[id] + '\\n'
  s += '  },\\n'
})
s += '});'
log(s)`
</script>
