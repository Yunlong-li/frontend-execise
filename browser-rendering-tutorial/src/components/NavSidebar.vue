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
      <h2>🌐 浏览器原理</h2>
      <p>渲染 · 事件循环 · 任务队列</p>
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
  { path: '/rendering-pipeline', icon: '①', label: '渲染流水线' },
  { path: '/critical-path', icon: '②', label: '关键渲染路径' },
  { path: '/reflow-repaint', icon: '③', label: '重排 重绘 合成' },
  { path: '/event-loop', icon: '④', label: '事件循环' },
  { path: '/tasks-microtasks', icon: '⑤', label: 'Task & Microtask' },
  { path: '/raf', icon: '⑥', label: 'requestAnimationFrame' },
  { path: '/practice', icon: '⑦', label: '综合实战' },
]
</script>
