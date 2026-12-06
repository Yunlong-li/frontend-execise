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
      <h2>⌗ 数据库优化</h2>
      <p>索引 · 执行计划 · 事务锁 · 分库分表</p>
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
  { path: '/index-basics', icon: '①', label: '索引原理与 B+ 树' },
  { path: '/index-design', icon: '②', label: '索引设计与失效场景' },
  { path: '/explain', icon: '③', label: '读懂执行计划' },
  { path: '/slow-query', icon: '④', label: '慢查询定位与改写' },
  { path: '/schema', icon: '⑤', label: '表结构设计' },
  { path: '/transactions', icon: '⑥', label: '事务与锁' },
  { path: '/connection', icon: '⑦', label: '连接池与 N+1' },
  { path: '/caching', icon: '⑧', label: '缓存与读写分离' },
  { path: '/sharding', icon: '⑨', label: '分库分表与扩容' },
  { path: '/database-engines', icon: '⑩', label: '主流数据库原理与选型' },
  { path: '/practice', icon: '⑪', label: '实战：调到毫秒级' },
  { path: '/preaggregation', icon: '⑫', label: '预聚合与结果表' },
]
</script>
