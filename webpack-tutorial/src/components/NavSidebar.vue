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
      <h2>📦 webpack 教程</h2>
      <p>Loader · Plugin · DevServer · 优化</p>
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
  { path: '/concepts', icon: '①', label: '核心概念' },
  { path: '/loaders', icon: '②', label: 'Loader 详解' },
  { path: '/plugins', icon: '③', label: 'Plugin 机制' },
  { path: '/dev-server', icon: '④', label: 'DevServer 与 HMR' },
  { path: '/optimization', icon: '⑤', label: '代码分割与优化' },
  { path: '/principles', icon: '⑥', label: '原理：迷你打包器' },
  { path: '/practice', icon: '⑦', label: '实战：完整配置' },
]
</script>
