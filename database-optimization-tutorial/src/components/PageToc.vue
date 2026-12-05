<template>
  <nav v-if="items.length > 1" class="page-toc" aria-label="本页目录">
    <p class="page-toc-title">本页目录</p>
    <ul class="page-toc-list">
      <li
        v-for="item in items"
        :key="item.id"
        :class="['level-' + item.level, { active: item.id === activeId }]"
      >
        <a :href="'#' + encodeId(item.id)" @click.prevent="jump(item)">{{ item.text }}</a>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRoute } from 'vue-router'

type TocItem = { id: string; text: string; level: number; el: HTMLElement }

const props = defineProps<{ content: HTMLElement | null }>()
const route = useRoute()

const items = shallowRef<TocItem[]>([])
const activeId = ref('')

let observer: MutationObserver | null = null
let timer: number | undefined
let frame = 0
let didInitialHash = false
const assigned = new WeakMap<HTMLElement, string>()

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function encodeId(id: string) {
  return encodeURIComponent(id)
}

function slugify(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w一-龥-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function uniqueId(el: HTMLElement, text: string) {
  const known = assigned.get(el) || el.id
  if (known) return known

  const base = slugify(text) || 'section'
  let candidate = base
  let n = 1
  while (document.getElementById(candidate) && document.getElementById(candidate) !== el) {
    n += 1
    candidate = `${base}-${n}`
  }
  el.id = candidate
  el.style.scrollMarginTop = '24px'
  assigned.set(el, candidate)
  return candidate
}

function collect() {
  const root = props.content
  if (!root) return

  const next: TocItem[] = []
  for (const el of root.querySelectorAll<HTMLElement>('h2, h3')) {
    if (el.closest('[data-toc-skip]')) continue
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim()
    if (!text) continue
    next.push({
      id: uniqueId(el, text),
      text,
      level: el.tagName === 'H3' ? 3 : 2,
      el,
    })
  }

  const signature = next.map((i) => `${i.id}:${i.text}`).join('|')
  const current = items.value.map((i) => `${i.id}:${i.text}`).join('|')
  if (signature !== current) items.value = next

  updateActive()
  maybeScrollToHash()
}

function scheduleCollect() {
  if (timer) window.clearTimeout(timer)
  timer = window.setTimeout(collect, 80)
}

function updateActive() {
  if (!items.value.length) return
  const list = items.value
  const doc = document.documentElement

  // 页面已经滚到底时，最后几个章节可能永远到不了顶部判定线，
  // 直接高亮最后一项，避免最后一个锚点无法自动点亮。
  const atBottom =
    window.innerHeight + window.scrollY >= doc.scrollHeight - 8
  if (atBottom) {
    const last = list[list.length - 1].id
    if (activeId.value !== last) activeId.value = last
    return
  }

  const offset = 96
  let current = list[0].id
  for (const item of list) {
    if (item.el.getBoundingClientRect().top <= offset) current = item.id
    else break
  }
  if (activeId.value !== current) activeId.value = current
}

function onScroll() {
  if (frame) return
  frame = window.requestAnimationFrame(() => {
    frame = 0
    updateActive()
  })
}

function maybeScrollToHash() {
  if (didInitialHash || !location.hash) return
  let id = ''
  try {
    id = decodeURIComponent(location.hash.slice(1))
  } catch {
    return
  }
  const el = document.getElementById(id)
  if (!el || !props.content?.contains(el)) return
  didInitialHash = true
  activeId.value = id
  el.scrollIntoView({ block: 'start' })
}

function jump(item: TocItem) {
  activeId.value = item.id
  item.el.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  })
  try {
    history.replaceState(null, '', '#' + encodeId(item.id))
  } catch {
    /* ignore */
  }
}

function startObserving(el: HTMLElement | null) {
  observer?.disconnect()
  if (!el) return
  observer = new MutationObserver(scheduleCollect)
  observer.observe(el, { childList: true, subtree: true })
}

onMounted(() => {
  collect()
  startObserving(props.content)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})

watch(
  () => props.content,
  (el) => {
    startObserving(el)
    collect()
  }
)

watch(
  () => route.fullPath,
  () => nextTick(scheduleCollect)
)

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  if (timer) window.clearTimeout(timer)
  if (frame) window.cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<style scoped>
.page-toc {
  position: fixed;
  top: 96px;
  right: 28px;
  z-index: 10;
  width: 224px;
  max-height: calc(100vh - 300px);
  overflow-y: auto;
  padding-left: 14px;
  border-left: 1px solid var(--color-border, #e2e5ea);
  font-size: 12.5px;
  line-height: 1.5;
  scrollbar-width: thin;
}
.page-toc::-webkit-scrollbar { width: 6px; }
.page-toc::-webkit-scrollbar-thumb {
  background: var(--color-border, #e2e5ea);
  border-radius: 3px;
}
.page-toc-title {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--color-text-muted, #6b7280);
}
.page-toc-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.page-toc-list li { margin: 0; }
.page-toc a {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-left: -15px;
  padding: 4px 8px 4px 12px;
  border-left: 2px solid transparent;
  border-radius: 0 6px 6px 0;
  color: var(--color-text-muted, #6b7280);
  text-decoration: none;
  line-height: 1.45;
  transition: color .15s, border-color .15s, background .15s;
}
.page-toc a:hover {
  color: var(--color-primary, #1a7fd4);
  background: color-mix(in srgb, var(--color-primary, #1a7fd4) 7%, transparent);
}
.page-toc li.active > a {
  color: var(--color-primary, #1a7fd4);
  border-left-color: var(--color-primary, #1a7fd4);
  background: color-mix(in srgb, var(--color-primary, #1a7fd4) 10%, transparent);
}
.page-toc li.level-3 a {
  padding-left: 22px;
  font-size: 12px;
}
@media (max-width: 1359px) {
  .page-toc { display: none; }
}
@media print {
  .page-toc { display: none; }
}
</style>
