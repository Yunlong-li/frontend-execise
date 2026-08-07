<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2>🌐 浏览器原理</h2>
      <p>渲染 · 事件循环 · 任务队列</p>
    </div>
    <ul class="sidebar-nav">
      <li v-for="item in navItems" :key="item.path">
        <router-link :to="item.path">
          <span class="icon">{{ item.icon }}</span>
          {{ item.label }}
        </router-link>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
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
