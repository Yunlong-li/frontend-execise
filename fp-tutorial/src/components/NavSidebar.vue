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
      <h2>λ FP 函数式教程</h2>
      <p>闭包 · 高阶函数 · 柯里化</p>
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
  { path: '/closures', icon: '①', label: '闭包 Closures' },
  { path: '/higher-order', icon: '②', label: '高阶函数' },
  { path: '/currying', icon: '③', label: '函数柯里化' },
  { path: '/composition', icon: '④', label: '偏函数 & 组合' },
  { path: '/patterns', icon: '⑤', label: '实战模式' },
]
</script>
