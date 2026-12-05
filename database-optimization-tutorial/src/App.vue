<template>
  <NavSidebar />
  <main class="main-content">
    <a v-if="tutorialListHref" class="tutorial-list-link" :href="tutorialListHref">
      <span aria-hidden="true">←</span> 返回教程列表
    </a>
    <div class="content-layout">
      <div ref="contentEl" class="content-body">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
      <PageToc :content="contentEl" />
    </div>

    <div class="page-actions" aria-label="页面快捷操作">
      <a
        v-if="tutorialListHref"
        class="page-action"
        :href="tutorialListHref"
        data-label="返回主页"
        aria-label="返回教程主页"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
          <path d="M9 21v-6h6v6" />
        </svg>
      </a>
      <a
        class="page-action"
        href="https://www.bilibili.com"
        target="_blank"
        rel="noopener noreferrer"
        data-label="支持一下"
        aria-label="支持一下"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      </a>
      <button
        class="page-action"
        type="button"
        data-label="TOP"
        aria-label="回到顶部"
        @click="scrollToTop"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5" />
          <path d="m5 12 7-7 7 7" />
        </svg>
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import NavSidebar from './components/NavSidebar.vue'
import PageToc from './components/PageToc.vue'

// 部署时 BASE_URL 形如 /tutorials/react-tutorial/，去掉最后一段即教程列表；
// 本地 dev 时 BASE_URL 为 /，开发服务器没有列表页，因此不显示返回入口。
const base = import.meta.env.BASE_URL
const tutorialListHref = /^\/.+\/$/.test(base) ? base.replace(/[^/]+\/$/, '') : ''
const contentEl = ref<HTMLElement | null>(null)

function scrollToTop() {
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<style scoped>
.tutorial-list-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 24px;
  padding: 5px 12px;
  border: 1px solid var(--color-border, #e2e5ea);
  border-radius: 999px;
  color: var(--color-text-muted, #6b7280);
  background: var(--color-card, #ffffff);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.6;
  text-decoration: none;
  transition: color .15s, border-color .15s, background .15s, transform .15s;
}
.tutorial-list-link:hover {
  color: var(--color-primary, #1a7fd4);
  border-color: var(--color-primary, #1a7fd4);
  background: rgba(26, 127, 212, .06);
  transform: translateX(-2px);
}
.tutorial-list-link:focus-visible {
  outline: 2px solid var(--color-primary, #1a7fd4);
  outline-offset: 2px;
}
.content-body { min-width: 0; }

/* 右下角快捷操作 */
.page-actions {
  position: fixed;
  right: 28px;
  bottom: 28px;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.page-action {
  position: relative;
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid var(--color-border, #e2e5ea);
  border-radius: 50%;
  background: var(--color-card, #ffffff);
  color: var(--color-text-muted, #6b7280);
  box-shadow: 0 6px 18px rgba(15, 23, 42, .08);
  cursor: pointer;
  text-decoration: none;
  transition: color .15s, border-color .15s, background .15s, transform .15s;
}
.page-action:hover {
  color: var(--color-primary, #1a7fd4);
  border-color: var(--color-primary, #1a7fd4);
  transform: translateY(-2px);
}
.page-action svg {
  width: 18px;
  height: 18px;
}
.page-action::after {
  content: attr(data-label);
  position: absolute;
  right: calc(100% + 10px);
  top: 50%;
  transform: translateY(-50%);
  padding: 4px 8px;
  border-radius: 6px;
  white-space: nowrap;
  background: var(--color-text, #1a1d26);
  color: #ffffff;
  font-size: 12px;
  line-height: 1.4;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s;
}
.page-action:hover::after,
.page-action:focus-visible::after {
  opacity: 1;
}
.page-action:focus-visible {
  outline: 2px solid var(--color-primary, #1a7fd4);
  outline-offset: 2px;
}
@media (max-width: 768px) {
  .tutorial-list-link { margin-bottom: 16px; }
  .page-actions { right: 16px; bottom: 16px; gap: 8px; }
  .page-action { width: 38px; height: 38px; }
  .page-action::after { display: none; }
}
/* 宽屏时为右侧页内目录预留空间，正文保持舒适阅读宽度 */
@media (min-width: 1360px) {
  .main-content {
    max-width: none;
    padding-right: 300px;
  }
  .content-body { max-width: 960px; }
}
</style>
