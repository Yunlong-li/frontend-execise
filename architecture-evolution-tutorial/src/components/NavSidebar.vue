<template>
  <button v-show="!isOpen" class="sidebar-toggle" aria-label="打开菜单" @click="isOpen = true">
    <span>☰</span>
  </button>

  <div v-if="isOpen" class="sidebar-backdrop" @click="isOpen = false"></div>

  <aside class="sidebar" :class="{ open: isOpen }">
    <div class="sidebar-header">
      <h2>🏛 架构演进</h2>
      <p>单体 · 微服务 · 微前端 · 云原生</p>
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
  { path: '/monolith', icon: '①', label: '单体架构起步' },
  { path: '/application-split', icon: '②', label: '应用拆分与 SOA' },
  { path: '/microservices', icon: '③', label: '微服务与 DDD' },
  { path: '/infrastructure', icon: '④', label: '微服务基础设施' },
  { path: '/governance', icon: '⑤', label: '服务治理' },
  { path: '/data-evolution', icon: '⑥', label: '数据层演进' },
  { path: '/deployment', icon: '⑦', label: '部署与云原生' },
  { path: '/frontend-evolution', icon: '⑧', label: '前端架构演进' },
  { path: '/evolution-strategy', icon: '⑨', label: '拆分策略与反模式' },
  { path: '/interview', icon: '⑩', label: '面试实战' },
]
</script>
