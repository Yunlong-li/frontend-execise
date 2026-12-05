<template>
  <div>
    <h1 class="page-title">分布式锁</h1>
    <p class="page-subtitle">SET NX EX + Lua 释放 + 看门狗续期 —— 多实例部署下的互斥</p>

    <!-- ===== 为什么需要 ===== -->
    <h2 class="section-title">🤔 为什么单机锁不够用</h2>
    <div class="section-content">
      <p><code>synchronized</code> / <code>ReentrantLock</code> 的锁对象活在
      <strong>JVM 进程内部</strong>。服务部署 3 个实例就是 3 个 JVM，各自的锁互相看不见，
      结果<strong>3 个实例同时扣同一件商品的库存</strong>，超卖就发生了。
      要跨进程互斥，锁必须放在<strong>所有实例都能访问到的公共地方</strong>——
      Redis 因为「单线程 + 原子命令 + 够快」成了最主流的选择。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 260"
        role="img"
        aria-label="多实例抢锁：实例1 和实例2 都向 Redis 发起 SET NX EX，只有一个能拿到锁"
        style="width: 100%; height: auto; display: block"
      >
        <defs>
          <marker id="redis-lock-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 Z" fill="#94a3b8" />
          </marker>
        </defs>
        <rect x="0" y="0" width="960" height="260" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <path
          v-for="i in lockInputs.length"
          :key="'lock-path-' + i"
          :d="lockPath(i - 1)"
          fill="none"
          stroke="#94a3b8"
          stroke-width="2"
          stroke-opacity="0.6"
          marker-end="url(#redis-lock-arrow)"
        />

        <g v-for="(node, i) in lockInputs" :key="'lock-node-' + i">
          <rect
            :x="node.x"
            :y="node.y"
            :width="node.w"
            :height="node.h"
            rx="14"
            fill="#fffbeb"
            stroke="#fde68a"
            stroke-width="1.3"
          />
          <text
            :x="node.x + node.w / 2"
            :y="node.y + 30"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#92400e"
            font-size="17"
            font-weight="700"
          >{{ node.title }}</text>
          <text
            :x="node.x + node.w / 2"
            :y="node.y + 56"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#a16207"
            font-size="12.5"
          >{{ node.sub }}</text>
        </g>

        <rect
          :x="lockCenter.x"
          :y="lockCenter.y"
          :width="lockCenter.w"
          :height="lockCenter.h"
          rx="16"
          fill="#16a34a"
        />
        <text
          :x="lockCenter.x + lockCenter.w / 2"
          :y="lockCenter.y + 45"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="19"
          font-weight="700"
        >{{ lockCenter.title }}</text>
        <text
          :x="lockCenter.x + lockCenter.w / 2"
          :y="lockCenter.y + 78"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#dcfce7"
          font-size="12.5"
        >{{ lockCenter.sub }}</text>
      </svg>
    </div>

    <!-- ===== 最小正确实现 ===== -->
    <h2 class="section-title">🔑 最小正确实现：一条命令搞定</h2>

    <pre class="code-block">{{ minCommand }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>参数</th><th>不加会怎样</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><code>NX</code>（Not eXists）</td>
          <td>不加就变成普通 <code>SET</code>，后到的实例会<strong>直接覆盖</strong>前面的锁，互斥失效。
          「设置成功 = 抢到锁」全靠它。</td>
        </tr>
        <tr>
          <td><code>EX 30</code>（过期时间）</td>
          <td>不加的话，实例抢到锁之后<strong>崩了</strong>，这个 key 就永远留在 Redis 里，
          <strong>所有人都再也拿不到锁</strong>——这就是死锁。</td>
        </tr>
        <tr>
          <td><strong>唯一 value</strong>（UUID）</td>
          <td>如果所有实例写的 value 都一样，你就<strong>无法判断这把锁是不是自己的</strong>，
          释放时可能删掉别人的锁。</td>
        </tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 为什么必须是一条命令？</strong>
      <code>SETNX</code> 成功之后、<code>EXPIRE</code> 之前若崩溃，就留下一个
      <strong>没有过期时间的锁</strong> → 死锁。所以要用
      <code>SET key value NX EX 30</code> 这一条<strong>原子命令</strong>，
      而不是 <code>SETNX</code> + <code>EXPIRE</code> 两条。
    </div>

    <!-- ===== 释放锁 ===== -->
    <h2 class="section-title">🔓 释放锁：必须用 Lua 保证原子</h2>
    <div class="section-content">
      <p>释放锁有<strong>两个动作</strong>：「判断这把锁是不是我的」+「删掉它」。
      它们必须<strong>原子</strong>完成，所以要用 Lua 脚本——Redis 执行 Lua 时是单线程不可打断的。</p>
    </div>

    <pre class="code-block">{{ luaScript }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>写法</th><th>问题</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>❌ 直接 <code>DEL lockKey</code></td>
          <td><strong>可能删掉别人的锁。</strong>我的业务跑太久、锁已自动过期并被实例 B 拿到，
          这时我才 <code>DEL</code> —— 删掉的是 <strong>B 的锁</strong>，B 以为还持有锁，
          C 又趁机抢了进来，互斥彻底失效。</td>
        </tr>
        <tr>
          <td>❌ 先 <code>GET</code> 再 <code>DEL</code></td>
          <td><strong>非原子。</strong>GET 完发现 value 是自己的，正要 DEL 的那一瞬间锁过期、
          被别人抢走，你这一 DEL 删的还是别人的锁。这类「检查完再执行」的竞态是最经典的坑。</td>
        </tr>
        <tr>
          <td>✅ Lua 脚本</td>
          <td>比对和删除在 Redis 内部<strong>一口气做完</strong>，中间插不进其他命令，
          别人抢锁只能发生在脚本执行之前或之后。</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 看门狗 ===== -->
    <h2 class="section-title">🐕 锁续期与看门狗（Watchdog）</h2>
    <div class="section-content">
      <p>锁设了 30 秒过期，但业务跑了 40 秒怎么办？TTL 太短 → 业务没跑完锁就没了；
      TTL 太长 → 实例崩了别人要白等很久。</p>
      <p>解法是<strong>看门狗</strong>：加锁成功后起一个后台任务，<strong>在锁快过期时自动续期</strong>。
      业务还在跑，锁就一直续；进程一挂，续期跟着停，锁自然过期——两头都占。</p>
    </div>

    <div class="highlight-box">
      <strong>🐕 Redisson 的默认行为：</strong>锁默认 TTL <code>30 秒</code>
      （配置项 <code>lockWatchdogTimeout</code>），看门狗每 <code>10 秒</code>（TTL 的 1/3）检查一次，
      业务没结束就把 TTL 重置回 30 秒。
      <br/>⚠️ 关键前提：<strong>不能显式指定 leaseTime</strong>。你一旦写了
      <code>tryLock(3, 30, TimeUnit.SECONDS)</code>，Redisson 就认为「你自己管过期」，
      <strong>看门狗不生效</strong>，业务超过 30 秒锁就丢了。
    </div>

    <!-- ===== Redlock ===== -->
    <h2 class="section-title">⚔️ Redlock 与它的争议</h2>
    <div class="section-content">
      <p>单节点 Redis 挂了怎么办？用了主从的话，主节点刚把锁写进内存、还没同步给从节点就宕机，
      从节点升为主后<strong>锁丢了</strong>——两个实例同时持有锁。</p>
      <p>Redis 作者 antirez 提出的 <strong>Redlock</strong>：向 <strong>N 个互相独立的 Redis 节点</strong>
      （一般 5 个）同时加锁，只有在<strong>超过半数（≥3）</strong>节点上加锁成功、
      且总耗时小于锁的有效时间，才算真正拿到锁。</p>
    </div>

    <div class="highlight-box error">
      <strong>❌ 著名的技术争论：Martin Kleppmann vs antirez</strong><br/>
      Kleppmann（《数据密集型应用系统设计》作者）指出：Redlock
      <strong>依赖各节点时钟不能漂移太多</strong>，而分布式系统里时钟不可靠（GC 停顿、时钟跳变），
      所以它无法提供真正的安全性保证。antirez 反驳说这些场景过于极端。
      <br/><strong>结论：这场争论没有公认的胜负。</strong>工程上的启示是——
      <strong>不要指望分布式锁提供绝对的正确性</strong>。锁只是降低冲突概率，
      真正的正确性要靠<strong>数据库唯一索引、乐观锁版本号、幂等设计</strong>在数据层兜底。
    </div>

    <!-- ===== Redisson ===== -->
    <h2 class="section-title">🏭 生产实践：直接用 Redisson</h2>
    <div class="section-content">
      <p>自己手写「加锁 + Lua 释放 + 看门狗 + 可重入计数」很容易写出 bug，
      生产上直接用 <strong>Redisson</strong> 的 <code>RLock</code>。</p>
    </div>

    <pre class="code-block">{{ redissonCode }}</pre>

    <table class="data-table">
      <thead>
        <tr><th>能力</th><th>说明</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>可重入</strong></td><td>同一线程可重复加锁，内部用 Hash 记重入次数，减到 0 才真删</td></tr>
        <tr><td><strong>看门狗续期</strong></td><td>不传 leaseTime 时自动续期，业务跑多久锁就续多久</td></tr>
        <tr><td><strong>公平锁</strong></td><td><code>getFairLock()</code> 按请求顺序排队，避免饥饿</td></tr>
        <tr><td><strong>读写锁</strong></td><td><code>getReadWriteLock()</code> 读读不互斥、读写互斥，适合读多写少</td></tr>
        <tr><td><strong>联锁 / 红锁</strong></td><td><code>getMultiLock()</code> / <code>getRedLock()</code></td></tr>
      </tbody>
    </table>

    <!-- ===== 方案对比 ===== -->
    <h2 class="section-title">📊 分布式锁方案对比</h2>

    <table class="data-table">
      <thead>
        <tr><th>方案</th><th>优点</th><th>缺点</th><th>适用</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>数据库唯一索引</td>
          <td>最简单，不引入新组件</td>
          <td>依赖 DB 可用性；无自动续期；删记录才能释放；性能差</td>
          <td>并发量小、偶尔用一次</td>
        </tr>
        <tr>
          <td>数据库悲观锁<br/><code>select … for update</code></td>
          <td>简单、强一致</td>
          <td>长事务占着连接；性能很差；容易死锁</td>
          <td>几乎不推荐</td>
        </tr>
        <tr>
          <td><strong>Redis SET NX EX</strong></td>
          <td><strong>性能高（10 万 QPS）、实现简单、生态成熟</strong></td>
          <td>主从异步复制，极端情况可能丢锁</td>
          <td><strong>绝大多数业务的首选</strong></td>
        </tr>
        <tr>
          <td>ZooKeeper 临时顺序节点</td>
          <td>强一致（ZAB）、会话断开自动释放、天然公平锁</td>
          <td>性能比 Redis 低；要额外维护 ZK 集群；有羊群效应</td>
          <td>对一致性要求极高的场景</td>
        </tr>
        <tr>
          <td>etcd</td>
          <td>Raft 强一致、lease 租约自动续期</td>
          <td>生态不如 Redis / ZK 丰富</td>
          <td>云原生 / K8s 体系</td>
        </tr>
      </tbody>
    </table>

    <!-- ===== 锁 vs 幂等 ===== -->
    <h2 class="section-title">🎯 分布式锁 vs 幂等：两码事</h2>
    <div class="highlight-box">
      <strong>它们解决的问题完全不同，不能互相替代：</strong><br/>
      <strong>分布式锁</strong>解决「<u>并发</u>」——同一时刻只能有一个人操作，把并行变成串行。<br/>
      <strong>幂等</strong>解决「<u>重复</u>」——同一次请求被发了多次（用户连点、网络重试、MQ 重投），
      结果也要和执行一次一样。<br/><br/>
      典型反例：用户连点两次「提交订单」。加锁只保证两次请求不<strong>同时</strong>执行，
      第一次执行完锁就释放了，第二次照样进来<strong>再下一单</strong>。
      要挡住它必须靠<strong>幂等</strong>：唯一订单号 + 数据库唯一索引，第二次插入直接失败。
      <br/><strong>正确姿势：锁 + 幂等一起上。</strong>
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰 sim：手写一个 Redis 分布式锁</h2>
    <div class="section-content">
      <p>下面用 JS 模拟 Redis，实现 <code>setNxEx</code>（原子占坑 + TTL）、唯一 value、
      Lua 式原子释放、看门狗续期，然后让 3 个「实例」并发抢锁跑四个场景。</p>
    </div>

    <CodeRunner :initial-code="lockSim" />

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🛒 应用场景</h2>

    <table class="data-table">
      <thead>
        <tr><th>场景</th><th>用锁保护什么</th><th>锁粒度</th></tr>
      </thead>
      <tbody>
        <tr><td><strong>防止重复下单</strong></td><td>同一用户对同一商品只能提交一次</td><td><code>lock:order:{userId}:{skuId}</code></td></tr>
        <tr><td><strong>定时任务只跑一次</strong></td><td>多实例下每天 0 点的对账任务只有一个执行</td><td><code>lock:job:daily-bill</code></td></tr>
        <tr><td><strong>库存扣减</strong></td><td>避免多实例同时扣同一件商品导致超卖</td><td><code>lock:stock:{skuId}</code></td></tr>
        <tr><td><strong>缓存击穿重建</strong></td><td>热点 key 过期时只让一个线程去查 DB</td><td><code>lock:rebuild:{key}</code></td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 锁的粒度要尽量小。</strong><code>lock:stock</code> 会让所有商品互相排队，
      <code>lock:stock:{skuId}</code> 才只影响同一件商品。锁范围内也<strong>不要做耗时操作</strong>
      （发短信、调第三方接口），否则并发全被这把锁堵住了。
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>加锁 <code>SET key value NX EX 30</code>
      （<strong>NX 互斥、EX 防死锁、唯一 value 认自己</strong>）；
      释放<strong>必须用 Lua</strong>「比对 value + 删除」原子完成，
      不能 <code>DEL</code>、也不能 <code>GET</code> 再 <code>DEL</code>；
      业务可能超时就上<strong>看门狗</strong>（Redisson 默认 30 秒、每 10 秒续一次，
      且<strong>不能自己指定 leaseTime</strong>）；生产直接用 <strong>Redisson</strong>；
      锁解决<strong>并发</strong>、幂等解决<strong>重复</strong>，两个都要有。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 多实例抢锁：横向节点图，两个实例汇入同一个 Redis 锁
const lockInputs = [
  { title: '实例1', sub: '并发抢锁', x: 40, y: 90, w: 220, h: 80 },
  { title: '实例2', sub: '并发抢锁', x: 700, y: 90, w: 220, h: 80 },
]
const lockCenter = { title: 'Redis', sub: 'SET NX EX · 只有一把锁', x: 370, y: 70, w: 220, h: 120 }
const lockPath = (i: number) => {
  const n = lockInputs[i]
  const y = n.y + n.h / 2
  if (i === 0) return 'M ' + (n.x + n.w) + ' ' + y + ' C 310 ' + y + ', 335 ' + y + ', 368 ' + y
  return 'M ' + n.x + ' ' + y + ' C 650 ' + y + ', 625 ' + y + ', 592 ' + y
}

const minCommand = `# ==== 加锁：一条原子命令 ====
SET lock:order:9527 "a3f9c1e8-uuid" NX EX 30
#   ↑ key            ↑ 唯一 value     ↑   ↑ 30 秒后自动过期（防死锁）
#                                     ↑ 只在 key 不存在时才设置成功（互斥）
# 返回 OK  = 抢到锁；返回 nil = 没抢到，别人正在执行

# ==== 解锁：Lua 脚本（原子） ====
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end" 1 lock:order:9527 "a3f9c1e8-uuid"

# ==== 常见错误写法 ====
SETNX lock:order:9527 "1"      # ❌ 没有 EX，进程崩了就是死锁
EXPIRE lock:order:9527 30      # ❌ 两条命令不原子，中间崩了同样死锁
SET lock:order:9527 "1" EX 30  # ❌ 没有 NX，后到的会覆盖前者的锁
DEL lock:order:9527            # ❌ 直接删，可能删掉别人的锁`

const luaScript = `-- release_lock.lua
-- KEYS[1] = 锁的 key     ARGV[1] = 我加锁时写入的唯一 value（UUID）
-- 语义：只有当锁的 value 等于"我的 value"时，才删除它。

if redis.call('get', KEYS[1]) == ARGV[1] then
    return redis.call('del', KEYS[1])
else
    return 0
end

-- ============================================================
-- 为什么这两行必须写在一个 Lua 脚本里？
--   Redis 执行 Lua 脚本时是「单线程、不可打断」的，
--   GET 和 DEL 之间插不进任何其他客户端的命令，
--   所以「判断 + 删除」这两步整体是原子的。
--
-- 用 EVAL 调用：
--   EVAL "脚本内容" 1 lock:order:9527 "a3f9c1e8-uuid"
--        └ 脚本    └ key 个数  └ KEYS[1]        └ ARGV[1]
-- 返回值：1 = 成功删掉了自己的锁；0 = 锁不是自己的，什么也没做
-- ============================================================`

const redissonCode = `// ============ Spring Boot + Redisson 的标准写法 ============
@Autowired
private RedissonClient redisson;

public void createOrder(String userId, String skuId) {
    RLock lock = redisson.getLock("lock:order:" + userId + ":" + skuId);
    try {
        // tryLock(等待时间, 时间单位) —— 注意：没有传 leaseTime！
        // 不传才会启用看门狗自动续期（默认 30 秒 TTL，每 10 秒续一次）
        if (!lock.tryLock(3, TimeUnit.SECONDS)) {
            throw new BizException("操作太频繁，请稍后再试");
        }
        orderService.doCreate(userId, skuId);   // 临界区：越短越好
    } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        throw new BizException("获取锁被中断");
    } finally {
        if (lock.isHeldByCurrentThread()) {     // Redisson 内部用 Lua 保证原子
            lock.unlock();
        }
    }
}

// 可重入：同一个线程可以重复加锁
RLock lock = redisson.getLock("lock:demo");
lock.lock();      // 第一次加锁，Redis 里是一个 Hash: {uuid:1}
lock.lock();      // 同一线程重入，次数变成 2（不是死锁！）
lock.unlock();    // 减到 1，锁还在
lock.unlock();    // 减到 0，真正删除 key
// ⚠️ 自己用 SET NX 实现的锁是不可重入的，同一线程第二次加锁会失败并把自己卡死。`

const lockSim = `// ============================================================
// 旗舰 sim：用 JS 模拟 Redis + 分布式锁
// 覆盖：SET NX EX / 唯一 value / Lua 原子释放 / 看门狗续期
// ============================================================

let clock = 0                            // 虚拟时钟，让并发场景可控可读
async function tick(ms) {
  await delay(1)                         // 让出执行权
  clock += ms
}

class MockRedis {
  constructor() { this.store = new Map() }

  // SET key value NX EX ttl —— 一条命令完成「不存在才设置」+「设置过期」
  setNxEx(key, value, ttl) {
    if (this.get(key) !== null) return false      // 已经有人占了
    this.store.set(key, { value: value, expireAt: clock + ttl })
    return true
  }
  get(key) {
    const item = this.store.get(key)
    if (!item) return null
    if (item.expireAt !== null && item.expireAt <= clock) {
      this.store.delete(key)                      // 过期了，顺手清掉
      return null
    }
    return item.value
  }
  pexpire(key, ttl) {
    const item = this.store.get(key)
    if (item) item.expireAt = clock + ttl
  }
  del(key) { return this.store.delete(key) }

  // 模拟 Lua 脚本：GET 比对 + DEL，两步原子完成
  evalReleaseScript(key, expectedValue) {
    if (this.get(key) === expectedValue) { this.del(key); return 1 }
    return 0
  }
}

// ===== 场景 A：没有锁，3 个实例同时被定时任务唤醒 =====
async function sceneNoLock() {
  log('===== 场景 A：没有锁 =====')
  clock = 0
  let executed = 0
  async function worker(name) {
    await tick(0)
    executed++
    log('  [' + name + '] 开始生成今天的对账单 ……')
    await tick(50)
    log('  [' + name + '] 生成完毕')
  }
  await Promise.all([worker('实例A'), worker('实例B'), worker('实例C')])
  logError('  结果：任务被执行了 ' + executed + ' 次（应该只有 1 次）—— 对账单发了三份！')
  log('')
}

// ===== 场景 B：SET NX EX + Lua 释放 =====
async function sceneWithLock() {
  log('===== 场景 B：加锁（SET NX EX + Lua 释放）=====')
  clock = 0
  const redis = new MockRedis()
  const KEY = 'lock:job:daily-bill'
  let executed = 0

  async function worker(name) {
    const myValue = name + '-' + Math.random().toString(36).slice(2, 8)   // 唯一 value
    await tick(0)
    if (!redis.setNxEx(KEY, myValue, 30)) {
      log('  [' + name + '] SET ' + KEY + ' NX EX 30 → nil（没抢到），跳过本次任务')
      return
    }
    logSuccess('  [' + name + '] 抢到锁！value = ' + myValue)
    executed++
    await tick(20)          // 业务 20ms，比锁的 30ms TTL 短，来得及自己释放
    const r = redis.evalReleaseScript(KEY, myValue)
    log('  [' + name + '] 执行完毕 → Lua 释放锁返回 ' + r + '（1 = 删掉了自己的锁）')
  }

  await Promise.all([worker('实例A'), worker('实例B'), worker('实例C')])
  log('  结果：任务只被执行了 ' + executed + ' 次 ✅')
  log('')
}

// ===== 场景 C：业务比锁的 TTL 还久 —— 看门狗续期 =====
// 真实实现里看门狗是后台定时任务（Redisson 每 10 秒跑一次），
// 这里拆成一个可手动触发的步骤，演示得更清楚。
function watchdogOnce(redis, key, myValue) {
  if (redis.get(key) === myValue) {
    redis.pexpire(key, 30)
    log('  t=' + clock + '   [看门狗] 锁还是我的 → PEXPIRE 续期，TTL 重置为 30ms')
  } else {
    log('  t=' + clock + '   [看门狗] 锁已经不属于我了，停止续期')
  }
}

async function sceneWatchdog() {
  log('===== 场景 C：业务跑 100ms，锁的 TTL 只有 30ms =====')
  log('')
  const valueA = '实例A-uuid-a1'

  // C1 没有看门狗
  clock = 0
  log('【C1 没有看门狗】')
  let redis = new MockRedis()
  let KEY = 'lock:slow-job'
  redis.setNxEx(KEY, valueA, 30)
  log('  t=0    实例A 拿到锁（TTL 30ms），开始跑一个 100ms 的慢任务')
  await tick(35)
  log('  t=35   锁已经自动过期了，但实例A 还在跑……')
  if (redis.setNxEx(KEY, '实例B-uuid-b2', 30)) {
    logError('         实例B 来抢锁 → 抢到了！两个实例在同时跑同一个任务 💥')
  }
  await tick(65)
  log('  t=100  实例A 跑完，想释放锁 → Lua 返回 ' + redis.evalReleaseScript(KEY, valueA) +
      '（0 = 这把锁早就不属于它了，什么也删不掉）')
  log('')

  // C2 有看门狗
  clock = 0
  log('【C2 有看门狗】')
  redis = new MockRedis()
  KEY = 'lock:slow-job'
  redis.setNxEx(KEY, valueA, 30)
  log('  t=0    实例A 拿到锁，同时启动看门狗（每 10ms 检查一次）')
  await tick(20)
  watchdogOnce(redis, KEY, valueA)
  const stolen = redis.setNxEx(KEY, '实例B-uuid-b2', 30)
  log('  t=' + clock + '   实例B 来抢锁 → ' + (stolen ? '抢到了（不该发生）' : '失败，锁还在实例A 手里 ✅'))
  await tick(20); watchdogOnce(redis, KEY, valueA)
  await tick(20); watchdogOnce(redis, KEY, valueA)
  await tick(20); watchdogOnce(redis, KEY, valueA)
  await tick(20)
  log('  t=' + clock + '  实例A 跑完（100ms），Lua 释放锁 → 返回 ' +
      redis.evalReleaseScript(KEY, valueA) + '（1 = 成功释放）')
  log('')
  log('  看门狗的本质：业务没结束就一直续 TTL；进程一挂，续期也停了。')
  log('')
}

// ===== 场景 D：为什么释放锁必须用 Lua =====
async function sceneWrongRelease() {
  log('===== 场景 D：直接 DEL 会删掉别人的锁 =====')
  clock = 0
  const redis = new MockRedis()
  const KEY = 'lock:order:9527'
  redis.setNxEx(KEY, 'A-uuid', 30)
  log('  t=0    实例A 拿到锁（value = A-uuid，TTL 30ms）')
  await tick(35)
  log('  t=35   实例A 的业务卡住了（GC / 慢 SQL），锁自动过期')
  redis.setNxEx(KEY, 'B-uuid', 30)
  log('         实例B 趁机拿到锁（现在锁的 value = B-uuid）')
  await tick(5)
  log('  t=40   实例A 终于跑完了，它想释放锁')
  redis.del(KEY)                                  // ❌ 错误姿势
  logError('         ❌ 直接 DEL → 锁被删掉了！实例B 的锁没了，C 可以再抢进来')
  redis.setNxEx(KEY, 'B-uuid', 30)                // 复原，演示正确姿势
  const corrected = redis.evalReleaseScript(KEY, 'A-uuid')
  logSuccess('         ✅ 用 Lua → GET 到的是 B-uuid ≠ A-uuid，返回 ' + corrected + '，什么也没删')
  log('')
  log('  为什么不能 GET 再 DEL？两条命令之间有空隙，锁可能恰好在这空隙里')
  log('  过期并被别人抢走 —— 你删掉的还是别人的锁。')
  log('')
}

async function main() {
  await sceneNoLock()
  await sceneWithLock()
  await sceneWatchdog()
  await sceneWrongRelease()
  log('===== 总结 =====')
  log('  加锁：SET key uniqueValue NX EX 30   （一条命令，原子）')
  log('  释放：Lua 脚本「比对 value + DEL」   （一条命令，原子）')
  log('  续期：看门狗后台定时 PEXPIRE         （业务没跑完就不让它过期）')
  log('  生产：直接用 Redisson 的 RLock，别自己造轮子')
  log('')
  logSuccess('✅ 锁解决的是"并发"，不是"重复"——幂等还得靠唯一索引这类手段兜底。')
}

await main()`
</script>
