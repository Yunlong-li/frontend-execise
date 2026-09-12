/**
 * 修正 assemble.cjs 写出的 .vue：把 <script setup> 里模板字面量内的
 * 「单反斜杠」补成「双反斜杠」，使其在运行时还原成正则里的 \w \s \. 等。
 * 只处理反引号模板字面量（smoke-test 提取的就是这些），普通字符串不动。
 */
const fs = require('fs')

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8')
  const anchor = src.indexOf('<script setup lang="ts">')
  if (anchor < 0) { console.log('skip (no script setup): ' + file); continue }
  const end = src.indexOf('</script>', anchor)

  const head = src.slice(0, anchor)
  const body = src.slice(anchor, end)
  const tail = src.slice(end)

  let out = ''
  let i = 0
  let fixed = 0
  while (i < body.length) {
    const ch = body[i]
    if (ch !== '`') { out += ch; i++; continue }
    // 找到字面量结束（跳过转义对）
    out += '`'
    i++
    while (i < body.length) {
      const c = body[i]
      if (c === '\\') {
        const nxt = body[i + 1]
        if (nxt === '`' || nxt === '\\' || nxt === '$') {
          out += c + nxt; i += 2; continue          // 已有转义，原样保留
        }
        out += '\\\\'; fixed++; i++; continue        // 单反斜杠 → 补成双反斜杠
      }
      out += c
      i++
      if (c === '`') break
    }
  }

  fs.writeFileSync(file, head + out + tail)
  console.log('escaped ' + fixed + ' backslashes in ' + file)
}
