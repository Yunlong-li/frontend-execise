const fs = require('fs')
function show(file, needle) {
  const buf = fs.readFileSync(file)
  const i = buf.indexOf(Buffer.from(needle))
  if (i < 0) return console.log(file + ': needle not found')
  const seg = buf.slice(i, i + needle.length + 12)
  console.log('--- ' + file + ' ---')
  console.log('utf8:', JSON.stringify(seg.toString('utf8')))
  console.log('hex :', seg.toString('hex'))
}
show('.scratch/tmp/page-css-selectors.cjs', 'while (j < str.length')
show('.scratch/tmp/page-css-selectors.json', 'while (j < str.length')
show('css-tutorial/src/views/Selectors.vue', 'while (j < str.length')
