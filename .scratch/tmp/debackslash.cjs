const fs = require('fs')
for (const f of ['.scratch/tmp/page-css-basics.cjs', '.scratch/tmp/page-css-home.cjs']) {
  let s = fs.readFileSync(f, 'utf8')
  const before = (s.match(/\\\\/g) || []).length
  s = s.split('\\\\').join('\\')
  fs.writeFileSync(f, s)
  console.log(f + ': 替换 ' + before + ' 处 \\\\ → \\')
}
