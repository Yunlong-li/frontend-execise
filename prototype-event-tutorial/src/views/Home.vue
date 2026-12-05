<template>
  <div>
    <h1 class="page-title">原型链 & 事件机制</h1>
    <p class="page-subtitle">深入理解 JavaScript 的两大核心机制：原型链（继承模型）与 DOM 事件流（冒泡 / 捕获 / 委托）—— 面试必考、工作必用</p>

    <!-- ===== 知识地图 ===== -->
    <h2 class="section-title">🗺️ 知识地图</h2>
    <div class="section-content">
      <p>先看全局再进细节；学完回头扫一眼，整章体系立刻回忆起来。</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 320"
        role="img"
        aria-label="原型链与事件机制知识地图：中心为原型链 & 事件机制，按原型链基础、事件机制、面试实战三个模块连接 5 个章节"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="320" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <rect
          v-for="(group, gi) in mapGroups"
          :key="'band-' + gi"
          x="548"
          :y="bandY(gi)"
          width="392"
          :height="bandH(gi)"
          rx="14"
          :fill="group.bg"
          opacity="0.7"
        />

        <path
          v-for="(group, gi) in mapGroups"
          :key="'root-' + gi"
          :d="rootConnector(gi)"
          fill="none"
          :stroke="group.color"
          stroke-width="2"
          stroke-opacity="0.6"
        />

        <path
          v-for="(node, i) in mapNodes"
          :key="'branch-' + i"
          :d="branchConnector(i)"
          fill="none"
          :stroke="mapGroups[node.group].color"
          stroke-width="1.6"
          stroke-opacity="0.4"
        />

        <g v-for="(node, i) in mapNodes" :key="'leaf-' + i">
          <rect
            x="560"
            :y="leafY(i) - 14"
            width="370"
            height="28"
            rx="14"
            fill="#ffffff"
            :stroke="mapGroups[node.group].border"
            stroke-width="1.2"
          />
          <text
            x="578"
            :y="leafY(i)"
            dominant-baseline="central"
            :fill="mapGroups[node.group].text"
            font-size="13.5"
            font-weight="600"
          >{{ node.num }} {{ node.label }}</text>
        </g>

        <g v-for="(group, gi) in mapGroups" :key="'group-' + gi">
          <rect x="300" :y="groupY(gi) - 22" width="154" height="44" rx="12" :fill="group.color" />
          <text
            x="377"
            :y="groupY(gi) - 6"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="14"
            font-weight="700"
          >{{ group.name }}</text>
          <text
            x="377"
            :y="groupY(gi) + 11"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            fill-opacity="0.78"
            font-size="10.5"
          >{{ groupCount(gi) }} 章</text>
        </g>

        <rect x="24" :y="centerY - 40" width="196" height="80" rx="18" fill="#6366f1" />
        <text
          x="122"
          :y="centerY - 8"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#ffffff"
          font-size="16"
          font-weight="700"
        >原型链 &amp; 事件机制</text>
        <text
          x="122"
          :y="centerY + 16"
          text-anchor="middle"
          dominant-baseline="central"
          fill="#e0e7ff"
          font-size="11.5"
        >5 章 · 3 个模块</text>
      </svg>
    </div>

    <pre class="code-block">{{ mindMap }}</pre>

    <h2 class="section-title">🤔 为什么要学这两个主题？</h2>
    <div class="section-content">
      <p><strong>原型链</strong> 是 JavaScript 实现继承的底层机制，理解它是理解 <code>class</code> 语法糖、<code>instanceof</code> 原理、以及为什么 <code>[]</code> 能调用 <code>.map()</code> 的关键。</p>
      <p style="margin-top: 12px;"><strong>事件机制</strong>（冒泡、捕获、委托）是 DOM 编程的核心。掌握它才能写出高性能的事件绑定、理解 React/Vue 的事件合成系统，以及解决各种事件相关的 Bug。</p>
    </div>

    <h2 class="section-title">📊 知识点全景图</h2>
    <table class="data-table">
      <thead>
        <tr>
          <th>模块</th>
          <th>核心概念</th>
          <th>面试高频</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>原型与原型链</strong></td>
          <td><code>__proto__</code> / <code>prototype</code> / <code>Object.create</code> / 属性查找链</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>原型式继承</strong></td>
          <td>构造函数继承 / 组合继承 / 寄生组合 / ES6 class</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>事件冒泡与捕获</strong></td>
          <td>三阶段模型 / <code>stopPropagation</code> / <code>target</code> vs <code>currentTarget</code></td>
          <td>⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>事件委托</strong></td>
          <td>委托模式 / <code>matches</code> / <code>closest</code> / 动态元素 / 性能优化</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
        <tr>
          <td><strong>面试实战</strong></td>
          <td>手写 new / instanceof / Object.create / 事件委托</td>
          <td>⭐⭐⭐⭐⭐</td>
        </tr>
      </tbody>
    </table>

    <h2 class="section-title">🔗 两个主题的关系</h2>
    <div class="section-content">
      <p>原型链和事件机制看似独立，但它们在 JavaScript 中共享一个核心理念：<strong>链式查找</strong>。</p>
    </div>
    <div class="grid-2">
      <div class="highlight-box">
        <strong>原型链 — 属性查找链</strong><br />
        对象 → 原型 → 原型的原型 → ... → <code>null</code><br />
        找不到属性时<strong>自动向上委托</strong>
      </div>
      <div class="highlight-box">
        <strong>事件流 — 事件传播链</strong><br />
        window → ... → target → ... → window<br />
        事件发生后<strong>自动向上冒泡</strong>
      </div>
    </div>
    <div class="highlight-box success" style="margin-top: 20px;">
      <strong>共同之处：</strong>两者都利用了"沿着一条链向上查找/传播"的机制。理解这一点，你就能把原型链和事件冒泡统一在"链式思维"框架下 —— 这也是为什么很多面试官喜欢把这两个主题放在一起考察。
    </div>

    <h2 class="section-title">🧭 学习路径建议</h2>
    <div class="section-content">
      <p>建议按侧边栏顺序依次学习：先扎实原型链（静态继承），再攻事件机制（动态传播），最后通过面试实战融会贯通。</p>
    </div>
    <div class="state-diagram">
      <svg
        viewBox="0 0 960 430"
        role="img"
        aria-label="学习路径建议：按原型与原型链、原型式继承、事件冒泡与捕获、事件委托、面试实战五步依次学习"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="430" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />

        <line
          x1="52"
          :y1="pathY(0)"
          x2="52"
          :y2="pathY(pathSteps.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />

        <g v-for="(step, i) in pathSteps" :key="step.num">
          <rect
            x="88"
            :y="pathY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="pathY(i) - 31" width="6" height="62" rx="3" fill="#6366f1" />
          <circle cx="52" :cy="pathY(i)" r="18" fill="#6366f1" />
          <text
            x="52"
            :y="pathY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ step.num }}</text>
          <text
            x="112"
            :y="pathY(i) - 9"
            dominant-baseline="central"
            fill="#4338ca"
            font-size="16"
            font-weight="700"
          >{{ step.title }}</text>
          <text
            x="112"
            :y="pathY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ step.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="highlight-box success" style="margin-top: 32px;">
      <strong>🎯 学完本教程你将能够：</strong><br />
      ✅ 画出完整的原型链图，解释 <code>instanceof</code> 原理<br />
      ✅ 手写寄生组合继承，对比 ES6 class 的底层实现<br />
      ✅ 解释事件三阶段，区分 <code>target</code> 和 <code>currentTarget</code><br />
      ✅ 写出高性能的事件委托方案，处理动态元素<br />
      ✅ 应对面试中 90% 的原型链 & 事件相关手写题
    </div>
  </div>
</template>

<script setup lang="ts">
const mindMap = `原型链 & 事件机制（JS 的两条「链」）
├─ ① 原型与原型链（属性查找链）
│  ├─ 每个对象都有内部属性 [[Prototype]]，指向它的原型对象
│  ├─ __proto__（隐式原型）：每个对象都有，用于属性查找
│  ├─ prototype（显式原型）：只有函数才有；箭头函数没有
│  ├─ 核心等式：实例.__proto__ === 构造函数.prototype
│  ├─ 原型链：arr → Array.prototype → Object.prototype → null
│  ├─ 属性遮蔽 Shadowing：自身属性盖住原型属性，delete 后回退
│  ├─ instanceof 原理：沿 __proto__ 链查找 Constructor.prototype
│  └─ 陷阱：别直接改 __proto__（性能差）、for...in 要配 hasOwnProperty
├─ ② 原型式继承（五种方案的演进）
│  ├─ ① 原型链继承：Child.prototype = new Parent()
│  │  └─ 缺点：引用类型属性被所有实例共享，无法传参
│  ├─ ② 构造函数继承：Parent.call(this, ...)
│  │  └─ 缺点：拿不到父类原型上的方法
│  ├─ ③ 组合继承：两招合用，但父类构造函数被调用两次
│  ├─ ④ 寄生组合继承：Object.create(Parent.prototype)，只调一次父类
│  │  └─ 面试手写标准答案，ES6 之前的最佳实践
│  ├─ ⑤ ES6 class / extends / super：本质还是原型链的语法糖
│  └─ Object.create(proto)：临时构造函数 F 挂 prototype，再 new F()
├─ ③ 事件冒泡与捕获（事件流三阶段）
│  ├─ 捕获阶段（window → target）→ 目标阶段 → 冒泡阶段（target → window）
│  ├─ addEventListener 第三个参数：capture / once / passive / signal
│  ├─ event.target：触发事件的源头，整个事件流中始终不变
│  ├─ event.currentTarget：当前处理函数绑定的元素（= this），随传播变化
│  ├─ stopPropagation：阻止继续传播，但同级监听器照常触发
│  ├─ stopImmediatePropagation：阻止传播 + 阻止同级监听器
│  ├─ preventDefault：只阻止浏览器默认行为，不影响传播
│  └─ 记忆口诀：target 源头永不变，currentTarget 当前绑定找
├─ ④ 事件委托（用冒泡把监听器收拢到父级）
│  ├─ 思路：父元素只绑一个监听器，靠 event.target 判断来源
│  ├─ matches(selector)：精确匹配目标元素
│  ├─ closest(selector)：处理 li > span > em 这类嵌套结构
│  ├─ 动态元素：后添加的子元素自动生效，无需重新绑定
│  ├─ data-* 属性：把数据写在 DOM 上，配合委托优雅传参
│  ├─ 不能委托的事件：focus / blur / scroll / mouseenter / mouseleave / load
│  │  └─ 替代：focusin / focusout / mouseover / mouseout，或改用捕获阶段
│  └─ 应用场景：列表项、表格行操作、工具栏按钮组、动态加载内容
└─ ⑤ 面试实战（高频手写题与陷阱）
   ├─ 手写 new：创建对象 → 链接原型 → 执行构造函数 → 返回对象
   ├─ 手写 instanceof：循环 getPrototypeOf 与 prototype 比较
   ├─ 手写 Object.create：临时构造函数挂 prototype 再 new
   ├─ 手写事件委托 delegate：从 target 向上找匹配 selector 的元素
   ├─ 手写寄生组合继承：call 继承属性 + Object.create 继承方法
   ├─ 陷阱：原型上的引用类型被共享、箭头函数没有 prototype
   ├─ 陷阱：Function.__proto__ === Function.prototype（鸡生蛋问题）
   └─ 陷阱：事件处理函数里的 this —— 普通函数 vs 箭头函数`

// 知识地图 SVG：中心 → 3 个模块 → 5 个章节
const mapGroups = [
  { name: '原型链基础', color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
  { name: '事件机制', color: '#0d9488', bg: '#f0fdfa', border: '#99f6e4', text: '#115e59' },
  { name: '面试实战', color: '#d97706', bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
]

const mapNodes = [
  { num: '①', label: '原型与原型链', group: 0 },
  { num: '②', label: '原型式继承', group: 0 },
  { num: '③', label: '事件冒泡与捕获', group: 1 },
  { num: '④', label: '事件委托', group: 1 },
  { num: '⑤', label: '面试实战', group: 2 },
]

const groupRanges = [
  { from: 0, to: 1 },
  { from: 2, to: 3 },
  { from: 4, to: 4 },
]

const leafY = (i: number) => 30 + i * 60
const groupY = (g: number) => (leafY(groupRanges[g].from) + leafY(groupRanges[g].to)) / 2
const groupCount = (g: number) => groupRanges[g].to - groupRanges[g].from + 1
const bandY = (g: number) => leafY(groupRanges[g].from) - 18
const bandH = (g: number) => leafY(groupRanges[g].to) - leafY(groupRanges[g].from) + 36
const centerY = (groupY(0) + groupY(mapGroups.length - 1)) / 2
const rootConnector = (g: number) =>
  'M 220 ' + centerY + ' C 250 ' + centerY + ', 255 ' + groupY(g) + ', 300 ' + groupY(g)
const branchConnector = (i: number) => {
  const y = leafY(i)
  const gy = groupY(mapNodes[i].group)
  return 'M 454 ' + gy + ' C 500 ' + gy + ', 510 ' + y + ', 560 ' + y
}

// 学习路径 SVG：纵向步骤轨道
const pathSteps = [
  { num: '1', title: '原型与原型链', desc: '先吃透属性查找链：__proto__、prototype、instanceof' },
  { num: '2', title: '原型式继承', desc: '对比五种继承方案，手写寄生组合继承' },
  { num: '3', title: '事件冒泡与捕获', desc: '掌握三阶段模型和 target / currentTarget 的区别' },
  { num: '4', title: '事件委托', desc: '用冒泡把监听器收拢到父级，处理动态元素' },
  { num: '5', title: '面试实战', desc: '手写 new / instanceof / Object.create / 委托，扫清陷阱' },
]

const pathY = (i: number) => 60 + i * 76
</script>
