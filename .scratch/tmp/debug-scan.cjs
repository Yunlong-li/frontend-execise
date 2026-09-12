const fs = require('fs')
const src = fs.readFileSync('css-tutorial/src/views/Basics.vue', 'utf8')
const startTag = src.match(/<script setup lang="ts">/)
console.log('startTag:', !!startTag)
const from = startTag.index + startTag[0].length
const end = src.indexOf('</script>', from)
const script = src.slice(from, end)
console.log('script length:', script.length)
const re = new RegExp('const\\s+' + 'pipelineSim' + '\\s*=\\s*', 'g')
const m = re.exec(script)
console.log('regex match:', m && m.index)
if (m) {
  const i = m.index + m[0].length
  console.log('char after =', JSON.stringify(script[i]))
}
console.log('--- script head ---')
console.log(JSON.stringify(script.slice(0, 200)))
