import { ref, computed, type Ref } from 'vue'

/**
 * usePromiseQueue — 带并发限制的 Promise 队列
 *
 * 🔥 面试高频考点：实现一个并发请求控制
 *
 * 场景：有 100 个任务要执行，但最多同时跑 3 个。
 * 每完成一个，自动从队列取下一个执行。
 *
 * @param options.concurrency - 最大并发数（默认 3）
 *
 * @example
 * ```ts
 * const queue = usePromiseQueue({ concurrency: 3 })
 *
 * // 添加任务
 * queue.enqueue(() => fetch('/api/1'))
 * queue.enqueue(() => fetch('/api/2'))
 * queue.enqueue(() => fetch('/api/3'))
 * // ... 任意多个
 *
 * // running: 当前正在执行的数量
 * // completed: 已完成数量
 * ```
 */
export interface UsePromiseQueueOptions {
  /** 最大并发数 */
  concurrency: number
  /** 失败时是否继续执行后续任务 */
  continueOnError?: boolean
}

export interface QueueTask<T = unknown> {
  id: number
  fn: () => Promise<T>
  status: 'waiting' | 'running' | 'fulfilled' | 'rejected'
  result?: T
  error?: unknown
}

export interface UsePromiseQueueReturn {
  /** 所有任务 */
  tasks: Ref<QueueTask[]>
  /** 正在执行的任务数 */
  running: Ref<number>
  /** 已完成的任务数 */
  completed: Ref<number>
  /** 是否全部完成 */
  allDone: Ref<boolean>
  /** 等待中的数量 */
  waiting: Ref<number>
  /** 添加任务 */
  enqueue: <T>(fn: () => Promise<T>) => Promise<T>
  /** 批量添加 */
  enqueueAll: <T>(fns: (() => Promise<T>)[]) => Promise<T[]>
  /** 清空等待队列 */
  clear: () => void
}

export function usePromiseQueue(
  options: UsePromiseQueueOptions = { concurrency: 3 },
): UsePromiseQueueReturn {
  const { concurrency, continueOnError = true } = options

  const tasks = ref<QueueTask[]>([])
  const running = ref(0)
  const completed = ref(0)
  let nextId = 0

  // 等待队列（不在 tasks 中暴露的底层队列）
  const waitQueue: { task: QueueTask; resolve: (v: unknown) => void; reject: (e: unknown) => void }[] = []

  const allDone = computed(() => tasks.value.length > 0 && running.value === 0 && waitQueue.length === 0)
  const waiting = computed(() => waitQueue.length)

  /**
   * 从等待队列中取出下一个任务执行
   */
  function pump(): void {
    while (running.value < concurrency && waitQueue.length > 0) {
      const item = waitQueue.shift()!
      executeTask(item.task, item.resolve, item.reject)
    }
  }

  async function executeTask(
    task: QueueTask,
    resolve: (value: unknown) => void,
    reject: (reason: unknown) => void,
  ): Promise<void> {
    task.status = 'running'
    running.value++
    tasks.value = [...tasks.value] // 触发响应式

    try {
      const result = await task.fn()
      task.status = 'fulfilled'
      task.result = result as unknown
      resolve(result)
    } catch (err) {
      task.status = 'rejected'
      task.error = err
      if (!continueOnError) {
        // 失败中断：清空等待队列
        while (waitQueue.length > 0) {
          const item = waitQueue.shift()!
          item.reject(new Error('Queue aborted due to previous error'))
        }
      }
      reject(err)
    } finally {
      running.value--
      completed.value++
      tasks.value = [...tasks.value]
      pump() // 尝试执行下一个
    }
  }

  function enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const task: QueueTask = {
      id: ++nextId,
      fn,
      status: 'waiting',
    }
    tasks.value = [...tasks.value, task]

    return new Promise<T>((resolve, reject) => {
      waitQueue.push({
        task,
        resolve: resolve as (v: unknown) => void,
        reject,
      })
      pump()
    })
  }

  function enqueueAll<T>(fns: (() => Promise<T>)[]): Promise<T[]> {
    return Promise.all(fns.map((fn) => enqueue(fn)))
  }

  function clear(): void {
    while (waitQueue.length > 0) {
      const item = waitQueue.shift()!
      item.reject(new Error('Queue cleared'))
      item.task.status = 'rejected'
      item.task.error = new Error('Queue cleared')
    }
    tasks.value = [...tasks.value]
  }

  return {
    tasks,
    running,
    completed,
    allDone,
    waiting,
    enqueue,
    enqueueAll,
    clear,
  }
}
