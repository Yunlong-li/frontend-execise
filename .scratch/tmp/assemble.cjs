/**
 * 组装器：把「结构化输入」拼成教程 .vue 页面。
 * 输入 JSON: { path, title, subtitle, body, consts: [{name, value}] }
 * 不用字符串 replace —— 先把内容写成数组再 join，彻底避免 $ 与反引号的转义问题。
 */
const fs = require('fs')
const path = require('path')

const ROOT = process.argv[2]
const spec = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))

function build(page) {
  const parts = []
  parts.push('<template>')
  parts.push('  <div>')
  parts.push('    <h1 class="page-title">' + page.title + '</h1>')
  parts.push('    <p class="page-subtitle">' + page.subtitle + '</p>')
  parts.push('')
  parts.push(page.body)
  parts.push('  </div>')
  parts.push('</template>')
  parts.push('')
  parts.push('<script setup lang="ts">')
  if (page.consts.length > 0) parts.push("import CodeRunner from '../components/CodeRunner.vue'")
  parts.push('')
  page.consts.forEach((c, i) => {
    // 作者视角的原值 → 模板字面量源码（反斜杠翻倍），浏览器求值后还原成原值
    parts.push('const ' + c.name + ' = `' + toTemplateLiteral(c.value) + '`')
    if (i < page.consts.length - 1) parts.push('')
  })
  parts.push('</script>')
  parts.push('')
  return parts.join('\n')
}

/**
 * 把「作者视角的字符串」转成 JS 模板字面量源码：
 * 反斜杠翻倍、反引号转义、$ 后跟 { 时打断插值。
 * 用逐字符拼接，避免 String.replace 的 $ 替换语义陷阱。
 */
function toTemplateLiteral(value) {
  let out = ''
  for (let i = 0; i < value.length; i++) {
    const ch = value[i]
    if (ch === '\\') out += '\\\\'
    else if (ch === '`') out += '\\`'
    else if (ch === '$' && value[i + 1] === '{') out += '\\$'
    else out += ch
  }
  return out
}

for (const page of spec) {
  const dest = path.join(ROOT, page.path)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const content = build(page)
  fs.writeFileSync(dest, content)
  console.log('wrote ' + page.path + '  (' + content.split('\n').length + ' lines)')
}
