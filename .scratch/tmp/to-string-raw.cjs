/**
 * 把生成器里的代码常量改成 String.raw`...`：
 *   - 源码里的单反斜杠原样保留（String.raw 不做转义）
 *   - assemble.cjs 负责在最终 .vue 里翻倍成 \\，浏览器求值后还原成 \
 * 同时把模板字面量内部的反斜杠压回单份。
 */
const fs = require('fs')

const TARGETS = {
  'page-css-home.cjs': ['DEMO'],
  'page-css-basics.cjs': ['THREE_WAYS', 'PIPELINE', 'IMPORT_VS_LINK', 'SIM'],
  'page-css-selectors.cjs': ['BASIC_SELECTORS', 'COMBINATORS', 'IS_WHERE', 'LAB'],
}

for (const [file, names] of Object.entries(TARGETS)) {
  const p = '.scratch/tmp/' + file
  let s = fs.readFileSync(p, 'utf8')
  for (const name of names) {
    const head = 'const ' + name + ' = `'
    const at = s.indexOf(head)
    if (at < 0) { console.log('  ! ' + file + ' :: ' + name + ' 未找到'); continue }
    const start = at + head.length
    let i = start
    while (i < s.length) {
      if (s[i] === '\\') { i += 2; continue }
      if (s[i] === '`') break
      i++
    }
    let value = s.slice(start, i)
    // 反斜杠压回单份（String.raw 语义 = 原样）
    value = value.replace(/\\(?!\\)/g, '\\').replace(/\\\\/g, '\\')
    s = s.slice(0, at) + 'const ' + name + ' = String.raw`' + value + '`' + s.slice(i + 1)
  }
  fs.writeFileSync(p, s)
  console.log(file + ': 已改为 String.raw（' + names.length + ' 个常量）')
}
