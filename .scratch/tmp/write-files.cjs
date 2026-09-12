/**
 * 通用文件写入器：从 JSON 文件读取 [{path, content}] 并写入仓库。
 * 用法: node write-files.cjs <repoRoot> <specJson>
 */
const fs = require('fs')
const path = require('path')

const ROOT = process.argv[2]
const spec = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))

for (const f of spec) {
  const dest = path.join(ROOT, f.path)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.writeFileSync(dest, f.content)
  console.log('wrote ' + f.path + '  (' + f.content.split('\n').length + ' lines)')
}
