import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

/**
 * useRetry — 失败重试
 *
 * 当异步操作失败时，自动按策略重试。
 *
 * 典型场景：网络请求可能因网络抖动失败，重试几次大概率成功。
 *
 * 🔥 面试高频：实现一个带重试的 fetch，支持指数退避
 *
 * @param fn - 需要重试的异步函数
 * @param options - 重试配置
 *
 * @example
 * ```ts
 * const { execute, data, loading, attempts, lastError } = useRetry(
 *   () => fetch('/api/unreliable').then(r => r.json()),
 *   { maxRetries: 3, backoff: 'exponential', baseDelay: 1000 }
 * )
 * await execute()
 * // 失败后会在 1s、2s、4s 后分别重试
 * ```
 */
export type BackoffStrategy = 'fixed' | 'linear' | 'exponential'

export interface UseRetryOptions {
  /** 最大重试次数（不包含第一次执行），默认 3 */
  maxRetries?: number
  /** 退避策略 */
  backoff?: BackoffStrategy
  /** 基础延迟（毫秒），默认 1000 */
  baseDelay?: number
  /** 最大延迟上限（毫秒），默认 30000 */
  maxDelay?: number
  /** 添加随机抖动因子（0-1），避免惊群效应，默认 0 */
  jitter?: number
  /** 判断错误是否应该重试，默认所有错误都重试 */
  shouldRetry?: (error: unknown, attempt: number) => boolean
  /** 每次重试前的回调 */
  onRetry?: (error: unknown, attempt: number, delay: number) => void
}

export interface UseRetryReturn<T> {
  /** 成功数据 */
  data: ShallowRef<T | undefined>
  /** 最后一次错误 */
  lastError: ShallowRef<unknown>
  /** 加载状态 */
  loading: Ref<boolean>
  /** 当前尝试次数（1-based） */
  attempts: Ref<number>
  /** 执行（会重置状态） */
  execute: () => Promise<T | undefined>
  /** 取消重试 */
  cancel: () => void
}

export function useRetry<T>(
  fn: () => Promise<T>,
  options: UseRetryOptions = {},
): UseRetryReturn<T> {
  const {
    maxRetries = 3,
    backoff = 'exponential',
    baseDelay = 1000,
    maxDelay = 30000,
    jitter = 0,
    shouldRetry = () => true,
    onRetry,
  } = options

  const data = shallowRef<T | undefined>(undefined)
  const lastError = shallowRef<unknown>(undefined)
  const loading = ref(false)
  const attempts = ref(0)

  let cancelled = false

  /**
   * 计算每次重试的延迟时间
   *
   * - fixed: 每次都是 baseDelay
   * - linear: baseDelay * attempt（1s, 2s, 3s, ...）
   * - exponential: baseDelay * 2^attempt（1s, 2s, 4s, 8s, ...）✅ 最常用
   */
  function calcDelay(attempt: number): number {
    let delay: number
    switch (backoff) {
      case 'fixed':
        delay = baseDelay
        break
      case 'linear':
        delay = baseDelay * attempt
        break
      case 'exponential':
      default:
        delay = baseDelay * Math.pow(2, attempt - 1)
        break
    }

    // 不超过上限
    delay = Math.min(delay, maxDelay)

    // 添加随机抖动（避免惊群）
    if (jitter > 0) {
      const jitterMs = delay * jitter * Math.random()
      delay = delay + jitterMs
    }

    return delay
  }

  function delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, ms)
    })
  }

  async function execute(): Promise<T | undefined> {
    cancelled = false
    loading.value = true
    attempts.value = 0
    lastError.value = undefined
    data.value = undefined

    for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
      if (cancelled) {
        loading.value = false
        return undefined
      }

      attempts.value = attempt

      try {
        const result = await fn()
        if (!cancelled) {
          data.value = result
          lastError.value = undefined
        }
        return result
      } catch (err) {
        lastError.value = err

        // 最后一次尝试（或不应该重试的错误）——真正失败
        if (attempt > maxRetries || !shouldRetry(err, attempt)) {
          loading.value = false
          throw err
        }

        // 计算延迟并等待
        const delayMs = calcDelay(attempt)
        onRetry?.(err, attempt, delayMs)

        await delay(delayMs)
        // 继续下一次循环
      }
    }

    loading.value = false
    return undefined
  }

  function cancel(): void {
    cancelled = true
    loading.value = false
  }

  return { data, lastError, loading, attempts, execute, cancel }
}
