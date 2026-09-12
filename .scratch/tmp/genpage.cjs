/**
 * 一条命令跑完「生成 spec → 组装 .vue → 真实执行每个 demo 检查」。
 * 用法: node .scratch/tmp/genpage.cjs <repoRoot> <pageGen.cjs> [more...]
 */
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const ROOT = process.argv[2]
const gens = process.argv.slice(3)

function extractTemplateLiteral(script, name) {
  const head = new RegExp('const\\s+' + name + '\\s*=\\s*', 'g')
  const m = head.exec(script)
  if (!m) return null
  let i = m.index + m[0].length
  if (script[i] !== '`') return null
  const start = i
  i++
  while (i < script.length) {
    if (script[i] === '\\') { i += 2; continue }
    if (script[i] === '`') return script.slice(start, i + 1)
    i++
  }
  return null
}

let failures = 0
let checked = 0

for (const gen of gens) {
  const abs = path.resolve(gen)
  const before = new Date()
  require(abs)
  // 找到该生成器刚写出的 spec 文件
  const dir = path.dirname(abs)
  const specFile = fs.readdirSync(dir)
    .filter(f => f.startsWith('page-') && f.endsWith('.json'))
    .map(f => path.join(dir, f))
    .filter(f => fs.statSync(f).mtime >= before - 1000)
    .sort((a, b) => fs.statSync(b).mtime - fs.statSync(a).mtime)[0]
  if (!specFile) { console.error('✗ 找不到 ' + gen + ' 写出的 spec'); failures++; continue }

  execFileSync(process.execPath, ['.scratch/tmp/assemble.cjs', ROOT, specFile], { stdio: 'inherit' })

  const spec = JSON.parse(fs.readFileSync(specFile, 'utf8'))
  // 组装完立刻做一次幂等的转义补全（模板字面量里的 \w \s \. 必须是 \\w）
  const vueFiles = spec.map(p => path.join(ROOT, p.path))
  execFileSync(process.execPath, ['.scratch/tmp/fix-escapes.cjs', ...vueFiles], { stdio: 'inherit' })

  for (const page of spec) {
    const vuePath = path.join(ROOT, page.path)
    const src = fs.readFileSync(vuePath, 'utf8')
    const anchor = src.indexOf('<script setup lang="ts">')
    const script = src.slice(anchor, src.indexOf('</script>', anchor))
    const used = [...src.matchAll(/:initial-code="(\w+)"/g)].map(m => m[1])
    for (const name of used) {
      const literal = extractTemplateLiteral(script, name)
      if (!literal) { console.error('✗ ' + page.path + ' :: ' + name + ' 提取失败'); failures++; continue }
      let code
      try { code = new Function('return ' + literal)() }
      catch (e) { console.error('✗ ' + page.path + ' :: ' + name + ' 字面量解析失败: ' + e.message); failures++; continue }
      try {
        const fn = new Function('log', 'delay', 'logError', 'logSuccess',
          '"use strict";\nreturn (async () => {\n' + code + '\n})();')
        fn(() => {}, () => Promise.resolve(), () => {}, () => {})
        checked++
        console.log('  ✓ ' + page.path + ' :: ' + name)
      } catch (e) {
        console.error('  ✗ ' + page.path + ' :: ' + name + ' 执行失败: ' + e.message)
        failures++
      }
    }
  }
}

console.log('\n检查 demo ' + checked + ' 个，失败 ' + failures + ' 个')
process.exit(failures ? 1 : 0)
