// ============================================================
// demo2-lib.js —— 被 demo2.js 导入的模块（ESM 导出）
// 单独运行无输出，配合 demo2.js 使用
// ============================================================

// 命名导出
export function add(a, b) {
  return a + b
}

export function multiply(a, b) {
  return a * b
}

export const PI = 3.14159

// 默认导出（一个模块只能有一个 default）
export default function greet(name) {
  return '你好, ' + name
}
