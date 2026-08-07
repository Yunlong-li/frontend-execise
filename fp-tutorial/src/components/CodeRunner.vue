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

async function runCode(): Promise<void> {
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

function delayUtil(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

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

defineExpose({ runCode, reset })
</script>
