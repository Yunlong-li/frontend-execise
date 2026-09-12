const fs = require('fs')
const src = fs.readFileSync('css-tutorial/src/views/Basics.vue', 'utf8')
const startTag = src.match(/<script setup lang="ts">/)
const from = startTag.index + startTag[0].length
const end = src.indexOf('</script>', from)
const script = src.slice(from, end)
const head = new RegExp('const\\s+pipelineSim\\s*=\\s*', 'g')
const m = head.exec(script)
const start = m.index + m[0].length
console.log('script total length', script.length, 'start', start)
// 逐字符扫描，打印前 60 个 backtick 位置及其前一个字符
let ticks = 0
for (let i = start; i < script.length; i++) {
  if (script[i] === '`') {
    ticks++
    console.log('tick#' + ticks + ' at ' + i + ' prev=' + JSON.stringify(script[i - 1]) + ' next=' + JSON.stringify(script[i + 1]))
    if (ticks > 8) break
  }
}
console.log('--- tail of script ---')
console.log(JSON.stringify(script.slice(-260)))
