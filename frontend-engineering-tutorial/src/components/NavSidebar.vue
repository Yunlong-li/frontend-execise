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
      <h2>⚙ 前端工程化</h2>
      <p>模块化 · 规范化 · 构建 · 部署</p>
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
  { path: '/modules', icon: '①', label: '模块化演进' },
  { path: '/packages', icon: '②', label: '包管理与依赖' },
  { path: '/quality', icon: '③', label: '代码规范与质量' },
  { path: '/build', icon: '④', label: '构建与产物' },
  { path: '/workflow', icon: '⑤', label: '开发工作流' },
  { path: '/cicd', icon: '⑥', label: '自动化与部署' },
  { path: '/practice', icon: '⑦', label: '实战：工程化模板' },
]
</script>
