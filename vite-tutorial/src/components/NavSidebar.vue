<template>
  <button
    v-show="!isOpen"
    class="sidebar-toggle"
    aria-label="打开菜单"
    @click="isOpen = true"
  >
    <span>☰</span>
  </button>

  <div v-if="isOpen" class="sidebar-backdrop" @click="isOpen = false"></div>

  <aside class="sidebar" :class="{ open: isOpen }">
    <div class="sidebar-header">
      <h2>⚡ Vite 构建工具</h2>
      <p>ESM · 预构建 · HMR · 插件</p>
      <button class="sidebar-close" aria-label="关闭菜单" @click="isOpen = false">✕</button>
    </div>
    <ul class="sidebar-nav">
      <li v-for="item in navItems" :key="item.path">
        <router-link :to="item.path" @click="isOpen = false">
          <span class="icon">{{ item.icon }}</span>
          {{ item.label }}
        </router-link>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)

const navItems = [
  { path: '/', icon: '🏠', label: '概述' },
  { path: '/why-fast', icon: '①', label: '为什么快：ESM' },
  { path: '/pre-bundling', icon: '②', label: '依赖预构建' },
  { path: '/dev-server', icon: '③', label: '开发服务器' },
  { path: '/hmr', icon: '④', label: 'HMR 热更新' },
  { path: '/env-assets', icon: '⑤', label: '环境变量与资源' },
  { path: '/plugins', icon: '⑥', label: '插件机制' },
  { path: '/build', icon: '⑦', label: '生产构建与实战' },
]
</script>
