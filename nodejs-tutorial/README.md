# Node.js 交互式教程

一个基于 Vue 3 + TypeScript + Vite 的 Node.js 交互式学习教程，配套可运行的 Node.js demo 脚本。

## 内容概览

交互式教程（浏览器内运行）涵盖：

1. **概述** —— 什么是 Node.js、架构（V8 + libuv）、非阻塞 I/O
2. **模块系统** —— CommonJS（require）vs ESM（import/export）
3. **核心模块** —— fs、path、os、url
4. **事件循环** —— 微任务 vs 宏任务、nextTick / setImmediate
5. **异步编程** —— 回调 → Promise → async/await
6. **HTTP 服务器** —— createServer、路由、读取请求体
7. **流 Streams** —— 读写流、pipe、背压
8. **实战** —— 原生 REST API

## 运行交互式教程

```bash
# 安装依赖（推荐 pnpm，也可用 npm/yarn）
pnpm install

# 启动开发服务器
pnpm dev
```

## 运行 Node.js demo 脚本

`demo*.js` 是真正运行在 Node.js 环境的代码（浏览器无法使用 `fs`、`http` 等模块），
直接 `node` 运行即可：

```bash
node demo1.js   # 入门：process / 全局对象 / 路径
node demo2.js   # 模块系统（配合 demo2-lib.js）
node demo3.js   # 核心模块 fs 与 path
node demo4.js   # 事件循环执行顺序
node demo5.js   # 异步编程三代写法
node demo6.js   # HTTP 服务器
node demo7.js   # 流 Streams
node demo8.js   # 实战：REST API
```

> 提示：`demo6.js`、`demo8.js` 会占用 3000 端口，运行时会自动向自己发请求并关闭，无需手动访问浏览器。
