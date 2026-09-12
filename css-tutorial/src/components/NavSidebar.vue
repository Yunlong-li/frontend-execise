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
      <h2>🎨 CSS 教程</h2>
      <p>层叠 · 选择器 · 布局 · 动画</p>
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
  { path: '/basics', icon: '①', label: 'CSS 怎么生效' },
  { path: '/selectors', icon: '②', label: '选择器' },
  { path: '/cascade', icon: '③', label: '层叠与优先级' },
  { path: '/inheritance', icon: '④', label: '继承与计算值' },
  { path: '/box-model', icon: '⑤', label: '盒模型' },
  { path: '/positioning', icon: '⑥', label: '定位与层叠上下文' },
  { path: '/flex', icon: '⑦', label: 'Flexbox 布局' },
  { path: '/grid', icon: '⑧', label: 'Grid 布局' },
  { path: '/responsive', icon: '⑨', label: '响应式与单位' },
  { path: '/colors-typography', icon: '⑩', label: '颜色与文字' },
  { path: '/animation', icon: '⑪', label: '过渡与动画' },
  { path: '/practice', icon: '⑫', label: '实战：工程化与调试' },
]
</script>
