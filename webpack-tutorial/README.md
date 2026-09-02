# webpack 交互式教程

一个基于 Vue 3 + TypeScript + Vite 的 webpack 交互式学习教程。
教程应用本身用 Vite 驱动（方便你边读边在页面里跑代码），但教授的内容是 **webpack 5** 打包：核心概念、Loader、Plugin、DevServer/HMR、优化、原理与实战。

## 内容概览

1. **核心概念** —— 入口 → 依赖图 → Chunk → 产物 的心智模型，最小配置与五大概念
2. **Loader 详解** —— 源码→源码的翻译流水线、常用 loader 矩阵与自定义 loader
3. **Plugin 机制** —— 生命周期钩子（tapable）、常用插件、Loader vs Plugin
4. **DevServer 与 HMR** —— `webpack serve`、sourcemap、热更新边界传播
5. **代码分割与优化** —— tree-shaking、分包、contenthash、filesystem cache
6. **原理：迷你打包器** —— 在浏览器里手写模块图构建 + 完整打包执行
7. **实战：完整配置** —— 一份可抄可跑的 TS 工程 webpack 配置

## 运行方式

```bash
# 安装依赖（推荐 pnpm，也可用 npm/yarn）
pnpm install

# 启动教程开发服务器
pnpm dev
```

## 说明

- 页面里凡是带「▶ 运行」的代码块都可以在浏览器内直接执行，无需任何环境。
- 第⑥章「手写迷你打包器」提供了两个可运行的模拟器：Sim A 构建模块图、Sim B 完整打包并执行出真实计算结果，强烈建议亲手点一遍。
- 校验构建：`pnpm build`（vue-tsc + vite build）。
