// ============================================================
// demo2.js —— 模块系统（ESM）：import / export
// 运行方式：node demo2.js
//
// 注意：本项目 package.json 里 "type": "module"，
// 所以 .js 文件默认是 ES Module（用 import/export）。
// 传统 CommonJS 用 require/module.exports，写 .cjs 文件时可用。
// ============================================================
import greet, { add, multiply, PI } from './demo2-lib.js'
import * as math from './demo2-lib.js'
import path from 'node:path'
import os from 'node:os'

const { log } = console

log('===== 模块系统（ESM）=====')

// 命名导入
log('add(1, 2) =', add(1, 2))
log('multiply(3, 4) =', multiply(3, 4))
log('PI =', PI)

// 默认导入
log(greet('Alice'))

// 整体导入（命名空间）
log('math.PI =', math.PI)
log('math.add(10, 20) =', math.add(10, 20))

// 内置模块
log('path.join("a", "b") =', path.join('a', 'b'))
log('当前平台 =', os.platform())

log('')
log('===== CommonJS 写法（仅供参考，需 .cjs 文件）=====')
log('// const math = require("./demo2-lib.cjs")')
log('// module.exports = { add, multiply }')
log('// 两者底层都是"闭包 + 只暴露需要的部分"')
