import { ref, computed, type Ref } from 'vue'

/**
 * 单个 Promise 的执行结果
 */
export interface PromiseResult<T> {
  status: 'fulfilled' | 'rejected'
  value?: T
  reason?: unknown
}

/**
 * usePromiseAll — 响应式的 Promise.all
 *
 * 和原生 Promise.all 的区别：
 * 1. 不会因为一个失败就全部失败 — 所有结果都会保留（类似 allSettled）
 * 2. 响应式：每个 promise 完成时 UI 都能立即看到更新
 * 3. 可以查看中间状态：哪些完成了、哪些还在跑
 *
 * @example
 * ```ts
 * const { results, loading, doneCount, totalCount } = usePromiseAll([
 *   fetch('/api/a'),
 *   fetch('/api/b'),
 *   fetch('/api/c'),
 * ])
 * // doneCount 从 0 → 1 → 2 → 3，UI 实时更新
 * ```
 */
export interface UsePromiseAllReturn<T> {
  /** 所有结果（按输入顺序） */
  results: Ref<PromiseResult<T>[]>
  /** 是否正在执行 */
  loading: Ref<boolean>
  /** 是否全部完成 */
  completed: Ref<boolean>
  /** 已完成数量 */
  doneCount: Ref<number>
  /** 总数量 */
  totalCount: Ref<number>
  /** 成功数量 */
  fulfilledCount: Ref<number>
  /** 失败数量 */
  rejectedCount: Ref<number>
  /** 启动执行 */
  execute: () => Promise<PromiseResult<T>[]>
}

export function usePromiseAll<T>(
  promiseFns: (() => Promise<T>)[],
): UsePromiseAllReturn<T> {
  const totalCount = ref(promiseFns.length)
  const results = ref<PromiseResult<T>[]>([]) as Ref<PromiseResult<T>[]>
  const loading = ref(false)
  const doneCount = ref(0)
  const fulfilledCount = ref(0)
  const rejectedCount = ref(0)

  const completed = computed(() => doneCount.value === totalCount.value)

  async function execute(): Promise<PromiseResult<T>[]> {
    // 初始化结果数组
    const arr: PromiseResult<T>[] = new Array(promiseFns.length)
    results.value = arr
    loading.value = true
    doneCount.value = 0
    fulfilledCount.value = 0
    rejectedCount.value = 0

    // 并发执行所有 promise，每个完成立刻更新
    const running = promiseFns.map((fn, index) => {
      return fn()
        .then((value) => {
          arr[index] = { status: 'fulfilled', value }
          fulfilledCount.value++
          return arr[index]
        })
        .catch((err) => {
          arr[index] = { status: 'rejected', reason: err }
          rejectedCount.value++
          return arr[index]
        })
        .finally(() => {
          doneCount.value++
          results.value = [...arr] // 触发响应式更新
        })
    })

    await Promise.all(running)
    loading.value = false
    return results.value
  }

  return {
    results,
    loading,
    completed,
    doneCount,
    totalCount,
    fulfilledCount,
    rejectedCount,
    execute,
  }
}
