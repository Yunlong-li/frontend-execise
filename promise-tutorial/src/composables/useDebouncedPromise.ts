import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

/**
 * useDebouncedPromise — 防抖异步调用
 *
 * 典型场景：搜索框输入 → 后端搜索 API。
 * 用户快速输入 "react" 时，不会发 5 次请求，
 * 只有在停止输入 300ms 后才发一次 "react" 的请求。
 *
 * 和 useAsync 的 debounce 选项的区别：
 * - useDebouncedPromise 不会立即发起调用，总是等待延迟
 * - useAsync 的 debounce 也是在 run 层面防抖，两者类似
 * - useDebouncedPromise 提供更明确的防抖语义和 cancel 方法
 *
 * @param fn - 要防抖的异步函数
 * @param delay - 防抖延迟（毫秒），默认 300
 *
 * @example
 * ```ts
 * const { run, loading, cancel } = useDebouncedPromise(
 *   (keyword: string) => fetch(`/api/search?q=${keyword}`).then(r => r.json()),
 *   300
 * )
 * // <input @input="e => run(e.target.value)" />
 * // 停止输入 300ms 后才发请求
 * ```
 */
export interface UseDebouncedPromiseOptions {
  /** 是否在首次调用时立即执行（即 leading edge），默认 false */
  leading?: boolean
  /** 最大等待时间（ms），超过后强制执行。0 表示不限制 */
  maxWait?: number
}

export interface UseDebouncedPromiseReturn<T, Args extends unknown[] = unknown[]> {
  data: ShallowRef<T | undefined>
  error: ShallowRef<unknown>
  loading: Ref<boolean>
  /** 调用 run 的次数 */
  callCount: Ref<number>
  run: (...args: Args) => Promise<T | undefined>
  /** 取消防抖中的调用 */
  cancel: () => void
  /** 立即执行 pending 的调用（刷新） */
  flush: () => Promise<T | undefined>
}

export function useDebouncedPromise<T, Args extends unknown[] = unknown[]>(
  fn: (...args: Args) => Promise<T>,
  delay: number = 300,
  options: UseDebouncedPromiseOptions = {},
): UseDebouncedPromiseReturn<T, Args> {
  const { leading = false, maxWait = 0 } = options

  const data = shallowRef<T | undefined>(undefined)
  const error = shallowRef<unknown>(undefined)
  const loading = ref(false)
  const callCount = ref(0)

  let timer: ReturnType<typeof setTimeout> | undefined
  let maxTimer: ReturnType<typeof setTimeout> | undefined
  let pendingArgs: Args | undefined
  let pendingResolve: ((v: T | undefined) => void) | undefined
  let firstCallTime: number | undefined
  let isLeadingCalled = false

  async function invoke(args: Args): Promise<T | undefined> {
    loading.value = true
    error.value = undefined
    try {
      const result = await fn(...args)
      data.value = result
      return result
    } catch (err) {
      error.value = err
      return undefined
    } finally {
      loading.value = false
    }
  }

  function clearTimers(): void {
    if (timer !== undefined) {
      clearTimeout(timer)
      timer = undefined
    }
    if (maxTimer !== undefined) {
      clearTimeout(maxTimer)
      maxTimer = undefined
    }
  }

  function run(...args: Args): Promise<T | undefined> {
    callCount.value++
    pendingArgs = args

    // leading edge：第一次调用立即执行
    if (leading && !isLeadingCalled) {
      isLeadingCalled = true
      firstCallTime = Date.now()
      if (maxWait > 0) {
        maxTimer = setTimeout(() => {
          if (pendingResolve && pendingArgs) {
            invoke(pendingArgs).then(pendingResolve)
            pendingResolve = undefined
            pendingArgs = undefined
          }
        }, maxWait)
      }
      return invoke(args)
    }

    return new Promise<T | undefined>((resolve) => {
      // 先 reject 上一个等待者
      pendingResolve?.(undefined)
      pendingResolve = resolve

      // 清除之前的普通定时器
      if (timer !== undefined) clearTimeout(timer)

      // 设置最大等待定时器
      if (maxWait > 0 && firstCallTime === undefined) {
        firstCallTime = Date.now()
      }
      if (maxWait > 0 && maxTimer === undefined && firstCallTime !== undefined) {
        const elapsed = Date.now() - firstCallTime
        const remaining = maxWait - elapsed
        if (remaining <= 0) {
          // 已经超过最大等待时间
          const argsToUse = pendingArgs!
          pendingArgs = undefined
          pendingResolve = undefined
          resolve(invoke(argsToUse))
          return
        }
        maxTimer = setTimeout(() => {
          if (pendingResolve && pendingArgs) {
            const a = pendingArgs
            const r = pendingResolve
            pendingArgs = undefined
            pendingResolve = undefined
            invoke(a).then(r)
          }
        }, remaining)
      }

      // 设置普通防抖定时器
      timer = setTimeout(() => {
        timer = undefined
        clearTimers()
        const argsToUse = pendingArgs ?? args
        pendingArgs = undefined
        const currentResolve = pendingResolve ?? resolve
        if (pendingResolve === resolve) {
          pendingResolve = undefined
        }
        invoke(argsToUse).then(currentResolve)
      }, delay)
    })
  }

  function cancel(): void {
    clearTimers()
    pendingArgs = undefined
    if (pendingResolve) {
      pendingResolve(undefined)
      pendingResolve = undefined
    }
    firstCallTime = undefined
    isLeadingCalled = false
  }

  async function flush(): Promise<T | undefined> {
    if (pendingArgs) {
      clearTimers()
      const args = pendingArgs
      pendingArgs = undefined
      const r = pendingResolve
      pendingResolve = undefined
      const result = await invoke(args)
      r?.(result)
      return result
    }
    return undefined
  }

  return { data, error, loading, callCount, run, cancel, flush }
}
