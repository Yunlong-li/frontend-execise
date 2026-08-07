import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

/**
 * useAsync — 增强版异步操作封装
 *
 * 相比 usePromise 的增强点：
 * 1. **竞态处理 (race condition)**：如果快速连续调用，只保留最后一次的结果，
 *    之前的请求结果会被丢弃。这对搜索框输入场景非常重要。
 * 2. 自动去重：相同参数的并发调用会被合并
 * 3. 返回 run 函数更方便作为事件处理函数
 *
 * @param fn - 异步函数
 * @param options.debounce - 防抖延迟（毫秒），0 表示不防抖
 *
 * @example
 * ```ts
 * // 搜索框场景 — 自动丢弃过时的请求
 * const { data, loading, run } = useAsync(
 *   (keyword: string) => fetch(`/api/search?q=${keyword}`).then(r => r.json())
 * )
 * // <input @input="e => run(e.target.value)" />
 * // 快速输入 "hello" 时，只有 "hello" 的结果会显示，
 * // "h", "he", "hel", "hell" 的结果会被丢弃
 * ```
 */
export interface UseAsyncOptions {
  /** 防抖延迟（ms），0 = 不防抖 */
  debounce?: number
  /** 是否在调用时立即清除旧数据 */
  clearOnExecute?: boolean
}

export interface UseAsyncReturn<T, Args extends unknown[] = unknown[]> {
  data: ShallowRef<T | undefined>
  error: ShallowRef<unknown>
  loading: Ref<boolean>
  /** 当前正在执行的版本号（用于调试竞态） */
  version: Ref<number>
  run: (...args: Args) => Promise<T | undefined>
  reset: () => void
}

export function useAsync<T, Args extends unknown[] = unknown[]>(
  fn: (...args: Args) => Promise<T>,
  options: UseAsyncOptions = {},
): UseAsyncReturn<T, Args> {
  const { debounce = 0, clearOnExecute = false } = options

  const data = shallowRef<T | undefined>(undefined)
  const error = shallowRef<unknown>(undefined)
  const loading = ref(false)
  const version = ref(0)

  // ==== 竞态处理核心 ====
  // 每次调用 run 时，currentVersion 递增。
  // 当 Promise 完成时，检查自己的版本号是否和 currentVersion 一致，
  // 不一致说明有更新的调用，丢弃当前结果。
  let currentVersion = 0

  // ==== 去重：相同参数的进行中请求共享同一个 Promise ====
  const pendingMap = new Map<string, Promise<T | undefined>>()
  const stringifyArgs = (args: Args): string => {
    try {
      return JSON.stringify(args)
    } catch {
      return String(args)
    }
  }

  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  function runImmediate(...args: Args): Promise<T | undefined> {
    const myVersion = ++currentVersion

    // 清除错误
    error.value = undefined

    // 检查是否有相同参数的进行中请求——去重
    const key = stringifyArgs(args)
    const existing = pendingMap.get(key)
    if (existing) {
      // 复用已有请求，但我们自己来跟踪竞态
      return existing.then((result) => {
        if (myVersion === currentVersion && result !== undefined) {
          data.value = result
        }
        return result
      })
    }

    if (clearOnExecute) {
      data.value = undefined
    }

    loading.value = true
    version.value = myVersion

    const promise: Promise<T | undefined> = fn(...args)
      .then((result) => {
        // ✅ 竞态检查：只有最新版本的调用结果才更新 data
        if (myVersion === currentVersion) {
          data.value = result
          error.value = undefined
        }
        return result
      })
      .catch((err) => {
        if (myVersion === currentVersion) {
          error.value = err
        }
        return undefined
      })
      .finally(() => {
        pendingMap.delete(key)
        if (myVersion === currentVersion) {
          loading.value = false
        }
      })

    pendingMap.set(key, promise)
    return promise
  }

  function run(...args: Args): Promise<T | undefined> {
    if (debounce > 0) {
      // 有防抖：清除之前的定时器，重新计时
      if (debounceTimer !== undefined) {
        clearTimeout(debounceTimer)
      }
      return new Promise<T | undefined>((resolve) => {
        debounceTimer = setTimeout(() => {
          debounceTimer = undefined
          resolve(runImmediate(...args))
        }, debounce)
      })
    }
    return runImmediate(...args)
  }

  function reset() {
    data.value = undefined
    error.value = undefined
    loading.value = false
    currentVersion++
    pendingMap.clear()
    if (debounceTimer !== undefined) {
      clearTimeout(debounceTimer)
      debounceTimer = undefined
    }
  }

  return { data, error, loading, version, run, reset }
}
