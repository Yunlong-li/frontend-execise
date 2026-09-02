# 前端工程化全景（交互式教程）

一个基于 Vue 3 + TypeScript + Vite 的「前端工程化」交互式学习教程。
用一章一个页面的方式，把「写页面」升级成「做工程」：模块化、包管理、规范、构建、工作流、CI/CD，最后动手搭出一套可直接用的工程模板。

## 内容概览

1. **模块化演进** —— 全局 script → IIFE → CommonJS → ESM，理解「为什么需要构建工具」
2. **包管理与依赖** —— package.json、semver、pnpm、锁文件、monorepo
3. **代码规范与质量** —— ESLint / Prettier、Git Hooks、Conventional Commits、测试分层
4. **构建与产物** —— 转译 / 打包 / 压缩 / 指纹（contenthash）、dist 产物解读
5. **开发工作流** —— 脚手架、多环境、Mock / 代理联调、Git 协作与版本发布
6. **自动化与部署** —— GitHub Actions CI/CD、静态托管 / CDN、缓存与回滚
7. **实战：工程化模板** —— 把前六章串起来，产出一份可直接抄的 Vue + TS 工程模板

每章都配有**可运行的浏览器示例**（点「运行」即可看到结果），方便边看边玩。

## 运行交互式教程

```bash
# 安装依赖（推荐 pnpm）
pnpm install

# 启动开发服务器
pnpm dev
```

## 校验

```bash
pnpm build   # vue-tsc 类型检查 + vite 生产构建
```
