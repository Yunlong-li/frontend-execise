<template>
  <div class="code-runner">
    <div class="code-runner-header">
      <span class="lang-label">{{ lang }}</span>
      <div style="display: flex; gap: 8px;">
        <button class="btn btn-secondary" @click="reset" :disabled="running">
          ↺ 重置
        </button>
        <button class="btn btn-primary" @click="runCode" :disabled="running">
          {{ running ? '⏳ 执行中...' : '▶ 运行' }}
        </button>
      </div>
    </div>
    <textarea
      ref="textareaRef"
      v-model="code"
      spellcheck="false"
      @keydown="handleKeydown"
    />
    <div class="code-runner-output" v-if="logs.length > 0 || error">
      <div v-for="(entry, i) in logs" :key="i" :class="['log-line', `log-${entry.type}`]">
        <span class="log-time">[{{ entry.time }}ms]</span> {{ entry.text }}
      </div>
      <div v-if="error" class="log-line log-error">
        ❌ {{ error }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  initialCode?: string
  lang?: string
}>(), {
  initialCode: '',
  lang: 'JavaScript',
})

const code = ref(props.initialCode)
const running = ref(false)
const logs = ref<{ text: string; time: number; type: string }[]>([])
const error = ref('')
let startTime = 0

/**
 * 安全执行用户代码
 *
 * 使用 new Function() 构造一个异步函数来执行用户代码。
 * 注入：
 * - log(): 捕获输出
 * - delay(): 便捷的 setTimeout 包装
 * - Promise 全局: 用户可以直接使用
 *
 * 安全说明：new Function() 在浏览器沙箱中运行，
 * 无法访问 Node.js API 或文件系统，比 eval() 稍安全，
 * 但仍应仅用于受信任的代码。
 */
async function runCode(): Promise<void> {
  // 直接操作 logs.value（Vue 响应式数组），异步回调中的 log 也能实时显示
  logs.value = []
  error.value = ''
  running.value = true
  startTime = performance.now()

  const pushLog = (text: string, elapsed: number, type: string) => {
    logs.value.push({ text, time: elapsed, type })
  }

  function log(...args: unknown[]): void {
    pushLog(args.map(a => formatArg(a)).join(' '), Math.round(performance.now() - startTime), 'info')
  }
  function logError(...args: unknown[]): void {
    pushLog(args.map(a => formatArg(a)).join(' '), Math.round(performance.now() - startTime), 'error')
  }
  function logSuccess(...args: unknown[]): void {
    pushLog(args.map(a => formatArg(a)).join(' '), Math.round(performance.now() - startTime), 'success')
  }

  const wrappedCode = `
    "use strict";
    return (async () => {
      ${code.value}
    })();
  `

  try {
    const fn = new Function('log', 'delay', 'logError', 'logSuccess', wrappedCode)

    const start = performance.now()
    const result = await fn(log, delayUtil, logError, logSuccess)
    const elapsed = Math.round(performance.now() - start)

    if (result !== undefined) {
      pushLog(`↳ 返回值: ${formatArg(result)}`, elapsed, 'success')
    }
    pushLog(`✓ 完成，总耗时 ${elapsed}ms`, elapsed, 'success')
  } catch (err) {
    const elapsedMs = Math.round(performance.now() - startTime)
    const msg = err instanceof Error ? err.message : String(err)
    pushLog(`✗ ${msg}`, elapsedMs, 'error')
    error.value = msg
  } finally {
    running.value = false
  }
}

/**
 * 格式化任意值为可读字符串
 */
function formatArg(arg: unknown): string {
  if (arg === null) return 'null'
  if (arg === undefined) return 'undefined'
  if (typeof arg === 'object') {
    try {
      return JSON.stringify(arg, null, 2)
    } catch {
      return String(arg)
    }
  }
  return String(arg)
}

/**
 * 工具函数：延迟 ms 毫秒
 */
function delayUtil(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Ctrl/Cmd + Enter 快速运行
 */
function handleKeydown(e: KeyboardEvent): void {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault()
    runCode()
  }
}

function reset(): void {
  code.value = props.initialCode
  logs.value = []
  error.value = ''
}

// 暴露方法给父组件
defineExpose({ runCode, reset })
</script>
