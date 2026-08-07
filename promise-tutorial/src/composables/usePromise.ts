import { ref, shallowRef, type Ref, type ShallowRef } from 'vue'

/**
 * Promise 状态
 * - idle: 尚未执行
 * - pending: 执行中
 * - fulfilled: 成功
 * - rejected: 失败
 */
export type PromiseState = 'idle' | 'pending' | 'fulfilled' | 'rejected'

export interface UsePromiseReturn<T, E = unknown> {
  /** 当前状态 */
  state: Ref<PromiseState>
  /** 是否空闲（未执行） */
  isIdle: Ref<boolean>
  /** 是否执行中 */
  isLoading: Ref<boolean>
  /** Promise 成功后的数据 */
  data: ShallowRef<T | undefined>
  /** Promise 失败后的错误 */
  error: ShallowRef<E | undefined>
  /** 手动触发执行 */
  execute: (...args: unknown[]) => Promise<T | undefined>
  /** 重置到 idle 状态 */
  reset: () => void
}

/**
 * usePromise — 跟踪一个返回 Promise 的函数的完整生命周期
 *
 * 这是最基础的 Promise hook，核心功能：
 * 1. 跟踪 Promise 的三种状态（pending/fulfilled/rejected）
 * 2. 保存成功数据和失败错误
 * 3. 可手动触发执行
 * 4. 可重置状态
 *
 * @param fn - 返回 Promise 的异步函数
 *
 * @example
 * ```ts
 * const { data, error, isLoading, execute } = usePromise(
 *   (id: number) => fetch(`/api/user/${id}`).then(r => r.json())
 * )
 * // 点击按钮时调用
 * await execute(1)
 * ```
 */
export function usePromise<T, E = unknown>(
  fn: (...args: unknown[]) => Promise<T>,
): UsePromiseReturn<T, E> {
  const state = ref<PromiseState>('idle')
  const isIdle = ref(true)
  const isLoading = ref(false)
  const data = shallowRef<T | undefined>(undefined)
  const error = shallowRef<E | undefined>(undefined)

  async function execute(...args: unknown[]): Promise<T | undefined> {
    state.value = 'pending'
    isIdle.value = false
    isLoading.value = true
    error.value = undefined
    // 注意：不清除 data，让上次成功的数据保留到下次成功

    try {
      const result = await fn(...args)
      data.value = result
      state.value = 'fulfilled'
      return result
    } catch (err) {
      error.value = err as E
      state.value = 'rejected'
      return undefined
    } finally {
      isLoading.value = false
    }
  }

  function reset() {
    state.value = 'idle'
    isIdle.value = true
    isLoading.value = false
    data.value = undefined
    error.value = undefined
  }

  return { state, isIdle, isLoading, data, error, execute, reset }
}
