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
      <h2>TS TypeScript 教程</h2>
      <p>类型系统 · 泛型 · 工具类型</p>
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
  { path: '/basic-types', icon: '①', label: '基础类型' },
  { path: '/interfaces', icon: '②', label: '接口与类型别名' },
  { path: '/functions', icon: '③', label: '函数类型' },
  { path: '/generics', icon: '④', label: '泛型' },
  { path: '/narrowing', icon: '⑤', label: '类型收窄' },
  { path: '/utility-types', icon: '⑥', label: '工具类型' },
  { path: '/practice', icon: '⑦', label: '实战：构建类型' },
]
</script>
