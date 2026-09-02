# Vite 交互式教程

一个基于 Vue 3 + TypeScript + Vite 的 Vite 构建工具交互式学习教程，讲解 ESM、依赖预构建、开发服务器、HMR、环境变量、插件机制与生产构建。

## 内容概览

1. **为什么快：ESM** —— 原生 ES Modules 如何让「开发不打包」成为可能
2. **依赖预构建** —— node_modules 里的库为什么开发前要先被打一遍
3. **开发服务器** —— vite.config、按需转译、import 重写、代理
4. **HMR 热更新** —— `import.meta.hot` 与模块热替换原理
5. **环境变量与资源** —— `.env`、`import.meta.env`、public 与打包资源
6. **插件机制** —— Vite/Rollup 共用一套钩子，手写一个小插件
7. **生产构建与实战** —— Rolldown 打包、分包、指纹、legacy 与完整配置

## 运行

```bash
# 安装依赖（推荐 pnpm，也可用 npm/yarn）
pnpm install

# 启动开发服务器
pnpm dev

# 类型检查 + 生产构建
pnpm build

# 本地预览构建产物
pnpm preview
```

> 本教程自身就是一个 Vite 应用，所有示例代码都可在页面内直接运行。
