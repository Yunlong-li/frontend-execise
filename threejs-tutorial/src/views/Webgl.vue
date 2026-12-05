<template>
  <div>
    <h1 class="page-title">① WebGL 与渲染管线</h1>
    <p class="page-subtitle">搞懂 GPU 那一侧到底发生了什么 —— 这是所有 3D 性能与效果的根</p>

    <!-- ===== WebGL 是什么 ===== -->
    <h2 class="section-title">🔌 WebGL 是什么</h2>
    <div class="section-content">
      <p><strong>WebGL（Web Graphics Library）</strong>是浏览器给你的一扇通往显卡的门。它不是一个 3D 引擎，
      而是一套<strong>底层绘图接口</strong> —— 标准由 Khronos 制定，是 OpenGL ES 2.0/3.0 在 Web 上的绑定，
      通过 JavaScript 调用。你拿到的是一个 <code>&lt;canvas&gt;</code> 上的绘图上下文，
      然后用它画<strong>点、线、三角形</strong>。</p>
      <p>版本上：<strong>WebGL 1</strong> 对应 OpenGL ES 2.0，2011 年就普及了；
      <strong>WebGL 2</strong> 对应 OpenGL ES 3.0，多了实例化渲染、3D 纹理、多重渲染目标（MRT）等能力。
      Three.js 的 <code>WebGLRenderer</code> 会自动优先用 WebGL2，不行才退回 WebGL1，所以你不用手动选。</p>
      <p>一句话对比记忆：<strong>Canvas 2D 让你画二维图形，WebGL 让你画三维图形，而且是用显卡画。</strong></p>
    </div>

    <!-- ===== CPU vs GPU ===== -->
    <h2 class="section-title">⚙️ CPU 与 GPU 的分工：为什么 3D 能这么快</h2>
    <div class="section-content">
      <p>一块 1080p 画面有 200 多万像素，每秒 60 帧就是<strong>每秒 1.2 亿次像素运算</strong>。
      用 JS 在主线程里 for 循环算？一帧都算不完。显卡却能轻松做到 —— 秘密在于两者设计目标完全不同。</p>
      <p><strong>CPU</strong> 有少数几个（4~16 个）非常聪明的核心：分支预测、乱序执行、大缓存，
      擅长「一堆逻辑判断和依赖关系」的<strong>串行</strong>任务。你的业务代码、接口请求、DOM 操作都是这类。</p>
      <p><strong>GPU</strong> 有成千上万个非常简单的小核心，每个只会做加减乘除，
      但它们能<strong>同时对海量数据执行同一段代码</strong>。顶点着色器对所有顶点跑同一段程序，
      片元着色器对所有像素跑同一段程序 —— 这正是 GPU 的主场。</p>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">🧠 CPU 适合</div>
        <p>少量、复杂、有依赖的串行逻辑。比如：判断用户点了哪个物体、算碰撞后的游戏状态、
        解析 glTF 模型文件、调度这一帧要画哪些东西。</p>
      </div>
      <div class="card">
        <div class="card-title">🎯 GPU 适合</div>
        <p>海量、简单、互不依赖的并行计算。比如：把 10 万个顶点乘上同一个矩阵、
        给 200 万个像素算光照颜色、给画面做泛光模糊。</p>
      </div>
    </div>

    <div class="highlight-box">
      <strong>💡 性能优化的一条重要直觉：</strong>凡是「每个顶点都要做」或「每个像素都要做」的事，
      写进着色器让 GPU 干；凡是「几个物体之间做决定」的事，留在 JS 里干。
      把 GPU 的活搬到 JS（比如每帧在 JS 里改几万个顶点坐标）是最典型的性能事故。
    </div>

    <!-- ===== 渲染管线 ===== -->
    <h2 class="section-title">🏭 渲染管线（Graphics Pipeline）全流程</h2>
    <div class="section-content">
      <p>这是本页最重要的图。WebGL 画一帧，数据会依次流过下面这些阶段，每个阶段只干一件事，
      上一阶段的输出就是下一阶段的输入：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 330"
        role="img"
        aria-label="渲染管线前半程：顶点数据、顶点着色器、图元装配、光栅化"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="330" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="trackY(0)"
          x2="52"
          :y2="trackY(pipelineStages1.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in pipelineStages1" :key="stage.num">
          <rect
            x="88"
            :y="trackY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="trackY(i) - 31" width="6" height="62" rx="3" fill="#334155" />
          <circle cx="52" :cy="trackY(i)" r="18" fill="#334155" />
          <text
            x="52"
            :y="trackY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ stage.num }}</text>
          <text
            x="112"
            :y="trackY(i) - 9"
            dominant-baseline="central"
            fill="#334155"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="trackY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 330"
        role="img"
        aria-label="渲染管线后半程：片元着色器、深度测试与混合、帧缓冲、屏幕"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="330" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="trackY(0)"
          x2="52"
          :y2="trackY(pipelineStages2.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in pipelineStages2" :key="stage.num">
          <rect
            x="88"
            :y="trackY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="trackY(i) - 31" width="6" height="62" rx="3" fill="#334155" />
          <circle cx="52" :cy="trackY(i)" r="18" fill="#334155" />
          <text
            x="52"
            :y="trackY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ stage.num }}</text>
          <text
            x="112"
            :y="trackY(i) - 9"
            dominant-baseline="central"
            fill="#334155"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="trackY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>阶段</th><th>输入 → 输出</th><th>谁来写</th><th>干什么</th></tr>
      </thead>
      <tbody>
        <tr><td>顶点数据</td><td>JS → 显存缓冲区</td><td>你（JS）</td><td>把坐标、法线、UV 塞进 GPU</td></tr>
        <tr><td>顶点着色器</td><td>1 个顶点 → 1 个顶点</td><td>你（GLSL）</td><td>算这个顶点在裁剪空间的位置</td></tr>
        <tr><td>图元装配</td><td>顶点 → 三角形</td><td>GPU 自动</td><td>把 3 个顶点拼成一个三角形</td></tr>
        <tr><td>光栅化</td><td>三角形 → 一堆像素</td><td>GPU 自动</td><td>算出三角形覆盖了哪些像素</td></tr>
        <tr><td>片元着色器</td><td>1 个像素 → 1 个颜色</td><td>你（GLSL）</td><td>算这个像素什么颜色（光照在这做）</td></tr>
        <tr><td>深度测试 / 混合</td><td>颜色 + 深度 → 最终颜色</td><td>GPU 自动</td><td>被挡住就不画，半透明就叠加</td></tr>
        <tr><td>帧缓冲 → 屏幕</td><td>整张图</td><td>GPU 自动</td><td>把结果送到显示器</td></tr>
      </tbody>
    </table>

    <div class="highlight-box warning">
      <strong>⚠️ 划重点：</strong>整条管线里，<strong>只有两个阶段是「可编程」的</strong> ——
      顶点着色器和片元着色器，这两个由你写 GLSL 决定。其余全是硬件固定功能，你只能通过开关参数影响它。
      所以「3D 效果不会做」时，答案通常就是「在这两个着色器里加代码」。
    </div>

    <!-- ===== 两个着色器 ===== -->
    <h2 class="section-title">✍️ 顶点着色器 vs 片元着色器</h2>
    <div class="section-content">
      <p>分工一句话就能分清：<strong>顶点着色器决定「顶点在哪」，片元着色器决定「像素什么颜色」</strong>。</p>
      <p>它们都用 <strong>GLSL（OpenGL Shading Language）</strong>写，语法像 C，跑在 GPU 上，
      不能用 <code>console.log</code> 调试（这点很痛苦）。三个关键限定符要认识：
      <code>attribute</code>（顶点着色器专属输入，每个顶点不同，如坐标 / 法线 / UV）、
      <code>uniform</code>（CPU 传进来的全局变量，一帧内所有顶点 / 像素共享，如 MVP 矩阵、光照颜色）、
      <code>varying</code>（顶点着色器传给片元着色器的插值数据）。</p>
      <p>最直观的例子：给三角形的三个顶点分别传红、绿、蓝，光栅化时 GPU 会自动<strong>插值</strong>，
      每个像素拿到一个渐变出来的颜色 —— 这就是 varying 的魔力。</p>
    </div>

    <pre class="code-block">{{ glslIntro }}</pre>

    <div class="highlight-box">
      <strong>💡 理解插值很关键：</strong>顶点着色器只跑 3 次（三角形 3 个顶点），
      片元着色器可能跑几十万次（覆盖的所有像素）。所以<strong>把能在顶点着色器算的算完、让 GPU 插值，
      是经典的成本优化手法</strong> —— 顶点光照比逐像素光照快但效果糙，就是这个原因。
    </div>

    <!-- ===== 手写原生 WebGL 的痛点 ===== -->
    <h2 class="section-title">😩 手写原生 WebGL 有多麻烦</h2>
    <div class="section-content">
      <p>下面是<strong>真实</strong>的原生 WebGL 骨架 —— 注意，这么多代码只是为了画「一个纯色三角形」，
      连立方体、光照、相机都还没有。</p>
    </div>

    <pre class="code-block">{{ rawWebgl }}</pre>

    <div class="highlight-box error">
      <strong>🔥 这就是 Three.js 存在的理由：</strong>上面 10 步里，真正跟「业务」有关的只有最后一步
      <code>drawArrays</code>。<code>createShader</code> / <code>compileShader</code> /
      <code>getAttribLocation</code> / <code>bindBuffer</code> / <code>vertexAttribPointer</code>
      全是仪式感。再想想加光照、加相机、加载模型、做阴影……手写简直是场灾难。
    </div>

    <!-- ===== MVP 变换 ===== -->
    <h2 class="section-title">🧮 坐标系与 MVP 变换（本页核心）</h2>
    <div class="section-content">
      <p>「顶点从哪来、到哪去」这个问题，答案就是 MVP 变换。一个顶点要经过四套坐标系、三次矩阵乘法，
      才能变成屏幕上的像素：</p>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 330"
        role="img"
        aria-label="MVP 变换前半程：局部坐标经 M 到世界坐标，经 V 到观察坐标，经 P 到裁剪坐标"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="330" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="trackY(0)"
          x2="52"
          :y2="trackY(mvpStages1.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in mvpStages1" :key="stage.num">
          <rect
            x="88"
            :y="trackY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="trackY(i) - 31" width="6" height="62" rx="3" fill="#334155" />
          <circle cx="52" :cy="trackY(i)" r="18" fill="#334155" />
          <text
            x="52"
            :y="trackY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ stage.num }}</text>
          <text
            x="112"
            :y="trackY(i) - 9"
            dominant-baseline="central"
            fill="#334155"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="trackY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <div class="state-diagram">
      <svg
        viewBox="0 0 960 330"
        role="img"
        aria-label="MVP 变换后半程：透视除法、NDC、视口变换、屏幕像素"
        style="width: 100%; height: auto; display: block"
      >
        <rect x="0" y="0" width="960" height="330" rx="20" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
        <line
          x1="52"
          :y1="trackY(0)"
          x2="52"
          :y2="trackY(mvpStages2.length - 1)"
          stroke="#e2e8f0"
          stroke-width="3"
        />
        <g v-for="(stage, i) in mvpStages2" :key="stage.num">
          <rect
            x="88"
            :y="trackY(i) - 31"
            width="832"
            height="62"
            rx="14"
            fill="#ffffff"
            stroke="#e2e8f0"
            stroke-width="1"
          />
          <rect x="88" :y="trackY(i) - 31" width="6" height="62" rx="3" fill="#334155" />
          <circle cx="52" :cy="trackY(i)" r="18" fill="#334155" />
          <text
            x="52"
            :y="trackY(i)"
            text-anchor="middle"
            dominant-baseline="central"
            fill="#ffffff"
            font-size="13"
            font-weight="700"
          >{{ stage.num }}</text>
          <text
            x="112"
            :y="trackY(i) - 9"
            dominant-baseline="central"
            fill="#334155"
            font-size="16"
            font-weight="700"
          >{{ stage.title }}</text>
          <text
            x="112"
            :y="trackY(i) + 14"
            dominant-baseline="central"
            fill="#475569"
            font-size="14"
          >{{ stage.desc }}</text>
        </g>
      </svg>
    </div>

    <table class="data-table">
      <thead>
        <tr><th>坐标系</th><th>原点在哪</th><th>矩阵</th><th>负责什么</th></tr>
      </thead>
      <tbody>
        <tr><td>局部 Local</td><td>模型自己的中心</td><td>—</td><td>建模时美术给的原始坐标</td></tr>
        <tr><td>世界 World</td><td>场景原点</td><td>模型矩阵 M</td><td>把模型摆到场景里的位置、角度、大小</td></tr>
        <tr><td>观察 View</td><td>相机位置</td><td>视图矩阵 V</td><td>把世界换算成「相机看到的样子」</td></tr>
        <tr><td>裁剪 Clip</td><td>—</td><td>投影矩阵 P</td><td>近大远小，并把范围压成 -w~w 方便裁剪</td></tr>
        <tr><td>NDC</td><td>屏幕中心</td><td>除以 w</td><td>三轴归一化到 -1~1，与分辨率无关</td></tr>
        <tr><td>屏幕 Screen</td><td>左上角</td><td>视口变换</td><td>映射成像素坐标（注意 y 轴要翻转）</td></tr>
      </tbody>
    </table>

    <div class="highlight-box">
      <strong>🔑 为什么 M、V、P 要乘成一个 MVP？</strong>因为矩阵乘法有<strong>结合律</strong>：
      <code>P × V × M × v</code> 等于 <code>(P×V×M) × v</code>。三个矩阵在 CPU 上乘一次（每帧每个物体一次），
      GPU 里每个顶点只需<strong>一次</strong>矩阵乘法，而不是三次。一个模型 10 万个顶点，
      这就省下 20 万次矩阵乘法。
    </div>

    <!-- ===== 齐次坐标 ===== -->
    <h2 class="section-title">4️⃣ 齐次坐标：为什么用 4 维表示 3D 点</h2>
    <div class="section-content">
      <p>三维点明明 3 个数就够了，为什么矩阵是 4x4、向量是 <code>(x, y, z, w)</code>？两个原因：</p>
      <p><strong>原因一：平移没法用 3x3 矩阵表达。</strong>3x3 只能表示旋转、缩放、错切，这些变换都保持原点不动，
      但平移要把原点挪走。用 4x4 + 第 4 个分量后，平移被放进矩阵的最后一列，
      旋转和平移就能合并成<strong>一次矩阵乘法</strong>，而不是每帧对每个顶点都「先乘一次、再加一次」。</p>
      <p><strong>原因二：w 分量承载了透视。</strong>投影矩阵把「距离」写进 w，之后做透视除法
      <code>(x/w, y/w, z/w)</code>，远的物体 w 大、坐标就小 —— 「近大远小」就是这么来的。
      另外 <code>w = 0</code> 表示向量（不受平移影响），<code>w = 1</code> 表示点。</p>
    </div>

    <pre class="code-block">{{ homogeneous }}</pre>

    <!-- ===== 深度缓冲与面剔除 ===== -->
    <h2 class="section-title">🕶️ 深度缓冲（Z-Buffer）与面剔除</h2>
    <div class="section-content">
      <p>光栅化之后问题来了：远处画的三角形和近处的，<strong>谁盖住谁</strong>？按绘制顺序覆盖不行，
      因为三角形会互相穿插，先画哪个都不对。</p>
      <p><strong>深度缓冲（Z-Buffer）</strong>的解法非常工程化：除了颜色缓冲，再开一块和屏幕一样大的缓冲区，
      每个像素存一个「当前最近的深度值」。每个片元算出来时跟它比一比，更近就写入颜色并更新深度，
      更远就<strong>直接丢弃</strong>。这样不管三角形以什么顺序绘制，结果都正确，而且每个像素只做一次比较。</p>
      <p><strong>z-fighting（深度冲突）</strong>是配套的经典 bug：当两个面在空间上非常接近
      （比如地面和地砖贴花），深度值在小数点后十几位才分得出胜负，而深度缓冲精度有限（通常 24 位）。
      结果是两块面争着胜出，渲染出一片闪烁的条纹。解法：把两个面拉开一点，
      或者调整相机的 <code>near</code> / <code>far</code> 让精度集中在你关心的区间
      （<strong>near 别设 0.0001</strong>，这会把精度全浪费掉）。</p>
      <p><strong>面剔除（Backface Culling）</strong>解决另一个浪费：一个闭合立方体有 3 个面背对着你，
      永远不会被看到，却仍会走完整条管线。开启 <code>FrontSide</code>（默认）后 GPU 直接扔掉背面三角形。
      判断正反靠<strong>顶点环绕顺序（winding order）</strong>：顶点按逆时针（CCW）排列的是正面。
      所以<strong>用自定义几何体时如果「面看不见」，八成是顶点顺序反了</strong>，
      改成 <code>DoubleSide</code> 能立刻验证这个猜想。</p>
    </div>

    <div class="highlight-box warning">
      <strong>⚠️ 三个「看不见」的排查顺序：</strong>
      ① 完全黑的 → 检查相机与物体位置、有没有光照；
      ② 有些面不见了 → 检查顶点环绕顺序 / <code>material.side</code>；
      ③ 闪烁的条纹 → 十有八九是 z-fighting，调 <code>near</code> / <code>far</code> 或拉开距离。
    </div>

    <!-- ===== 旗舰 sim ===== -->
    <h2 class="section-title">🧪 旗舰 sim：手写矩阵库，把立方体投影到屏幕</h2>
    <div class="section-content">
      <p>下面这段代码<strong>完全用纯 JavaScript 实现</strong>了 WebGL 里那几个矩阵函数
      （列主序，和 WebGL 内部布局一致），然后把一个立方体的 8 个顶点依次经过
      <strong>MVP 变换 → 透视除法 → NDC → 屏幕坐标</strong>，把每一步的数值都打印出来。
      跑一遍，你就真正「看见」了 3D 变 2D 的全过程。</p>
    </div>

    <CodeRunner :initial-code="pipelineDemo" />

    <div class="highlight-box success">
      <strong>🎯 跑完请确认三件事：</strong>
      ① 近处的顶点投影后离画面中心更远 —— 这就是近大远小；
      ② NDC 的 x / y 都被压在 -1~1 之间，超出的部分会被 GPU 裁掉（<strong>裁剪</strong>）；
      ③ 屏幕坐标的 y 是反的 —— NDC 的 y 向上为正，屏幕的 y 向下为正。
    </div>

    <!-- ===== 应用场景 ===== -->
    <h2 class="section-title">🎯 懂管线，现实中能解决什么问题</h2>
    <div class="section-content">
      <p><strong>大屏卡顿，帧率只有 15：</strong>不懂管线的人只会到处删模型；懂管线的人会先判断
      「是 draw call 太多（CPU 瓶颈）」还是「分辨率太高导致片元着色器跑太多像素（GPU 瓶颈）」——
      两者的解法完全相反，前者要合并物体，后者要降 pixelRatio。</p>
      <p><strong>甲方要一个「科技感流光」效果：</strong>现成材质做不出来，需要写自定义着色器。
      这时你得知道：颜色在片元着色器里算、时间用 uniform 传进去、UV 从顶点着色器 varying 过来。</p>
      <p><strong>模型加载出来「缺了几块面」：</strong>这不是加载失败，是面剔除 + 环绕顺序问题。
      知道原理 30 秒定位；不知道能查一整天。</p>
      <p><strong>调优 PBR 材质的真实感：</strong>为什么金属需要环境贴图才像金属？因为片元着色器里金属的
      漫反射被抑制，主要靠反射环境 —— 这同样是管线层面的知识。</p>
    </div>

    <div class="highlight-box success">
      <strong>🧠 记忆口诀：</strong>
      <strong>WebGL 是门，GPU 是引擎，着色器是两个可编程的钩子</strong>；
      MVP 一路走下来：<strong>局部 →(M) 世界 →(V) 观察 →(P) 裁剪 →(÷w) NDC → 屏幕</strong>；
      深度缓冲管遮挡、面剔除省算力、齐次坐标为了让平移也能乘矩阵。
    </div>
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

// 渲染管线 / MVP 变换：纵向步骤轨道
const pipelineStages1 = [
  { num: '1', title: '顶点数据', desc: '把坐标 / 法线 / UV 塞进显存缓冲区（attributes / buffer）' },
  { num: '2', title: '顶点着色器', desc: '每个顶点跑一次，算出它在裁剪空间的位置' },
  { num: '3', title: '图元装配', desc: 'GPU 自动把 3 个顶点拼成一个三角形' },
  { num: '4', title: '光栅化', desc: '算出三角形覆盖了屏幕上的哪些像素' },
]
const pipelineStages2 = [
  { num: '5', title: '片元着色器', desc: '每个像素跑一次，算出它的颜色（光照在这里算）' },
  { num: '6', title: '深度测试 / 混合', desc: '被挡住就不画，半透明就叠加' },
  { num: '7', title: '帧缓冲', desc: '把整帧颜色写进 FrameBuffer' },
  { num: '8', title: '屏幕', desc: '送到显示器，就是你看到的画面' },
]
const mvpStages1 = [
  { num: '1', title: '局部坐标 Local', desc: '建模时模型自己的中心' },
  { num: '2', title: '世界坐标 World', desc: '经模型矩阵 M 摆到场景里的位置、角度、大小' },
  { num: '3', title: '观察坐标 View', desc: '经视图矩阵 V 换算成「相机看到的样子」' },
  { num: '4', title: '裁剪坐标 Clip', desc: '经投影矩阵 P 产生近大远小，并把范围压到 -w~w' },
]
const mvpStages2 = [
  { num: '5', title: '透视除法', desc: '裁剪坐标三个分量都除以 w（÷ w）' },
  { num: '6', title: 'NDC', desc: '三轴归一化到 -1 ~ 1，与分辨率无关' },
  { num: '7', title: '视口变换', desc: '把 NDC 映射成像素坐标（Viewport）' },
  { num: '8', title: '屏幕像素 Screen', desc: '屏幕 y 轴朝下，映射时注意翻转' },
]
const trackY = (i: number) => 50 + i * 72

const glslIntro = `// ===== 顶点着色器：每个顶点跑一次，决定「顶点在哪」 =====
attribute vec3 position;       // 顶点坐标（每个顶点不同）
uniform mat4 modelViewMatrix;  // 模型视图矩阵（一帧内共享）
uniform mat4 projectionMatrix; // 投影矩阵（一帧内共享）
varying vec2 vUv;              // 传给片元着色器，会被自动插值

void main() {
  vUv = uv;
  // gl_Position 是内置变量，必须赋值，它是裁剪空间坐标
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// ===== 片元着色器：每个像素跑一次，决定「像素什么颜色」 =====
uniform sampler2D map;
uniform vec3 lightColor;
varying vec2 vUv;

void main() {
  vec4 texColor = texture2D(map, vUv);   // 按 UV 采样纹理
  gl_FragColor = vec4(texColor.rgb * lightColor, texColor.a);
}

// attribute → 只有顶点着色器有，每个顶点一份（position / normal / uv）
// uniform   → 顶点和片元都能读，一帧内全局共享（矩阵 / 时间 / 光照）
// varying   → 顶点写、片元读，中间由 GPU 自动插值（uv / 法线）`

const rawWebgl = `// 真实的原生 WebGL：画一个纯色三角形要这么多步（节选自 MDN 示例）
const gl = canvas.getContext('webgl')        // 1. 拿上下文

const vsSource = '...vertex shader...'       // 2. 准备两段 GLSL 源码
const fsSource = '...fragment shader...'

const vertexShader = gl.createShader(gl.VERTEX_SHADER)      // 3. 编译顶点着色器
gl.shaderSource(vertexShader, vsSource)
gl.compileShader(vertexShader)
if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
  throw new Error(gl.getShaderInfoLog(vertexShader))        // 编译失败只能看日志
}

const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER)  // 4. 片元着色器同上一轮
gl.shaderSource(fragmentShader, fsSource)
gl.compileShader(fragmentShader)

const program = gl.createProgram()                          // 5. 链接成着色器程序
gl.attachShader(program, vertexShader)
gl.attachShader(program, fragmentShader)
gl.linkProgram(program)
gl.useProgram(program)

// 6. 靠字符串名字去查 attribute 位置
const positionLocation = gl.getAttribLocation(program, 'aVertexPosition')
gl.enableVertexAttribArray(positionLocation)

const positionBuffer = gl.createBuffer()                    // 7. 创建缓冲区并上传数据
gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([1,1, 0,-1, -1,1]), gl.STATIC_DRAW)

// 8. 描述这份数据怎么读（每次 2 个 float）
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0)

gl.clearColor(0.0, 0.0, 0.0, 1.0)                           // 9. 设置各种开关
gl.clear(gl.COLOR_BUFFER_BIT)
gl.viewport(0, 0, canvas.width, canvas.height)
gl.enable(gl.DEPTH_TEST)

gl.drawArrays(gl.TRIANGLES, 0, 3)                           // 10. 终于可以画了

// 以上只是「画一个三角形」，没有相机、光照、模型加载、阴影、拾取。
// 而且改变换要自己改矩阵、resize 要自己重设视口、每加一种效果都要改 GLSL。`

const homogeneous = `// 3x3 矩阵做不到平移，4x4 才可以 —— 这是齐次坐标的第一个理由

// 点 (x, y, z, 1)   → w=1，会被平移影响
// 向量 (x, y, z, 0) → w=0，平移不该影响「方向」

// 平移矩阵（列主序，最后一列是平移量）
const translate = [
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  5, 3, 2, 1      // ← 平移 (5, 3, 2) 就住在这里
]

// 点   (1, 1, 1, 1) 左乘它 → (6, 4, 3, 1)  ✅ 被平移了
// 向量 (0, 1, 0, 0) 左乘它 → (0, 1, 0, 0)  ✅ 没被平移，方向还是朝上

// 第二个理由：投影矩阵把「距离」写进 w，之后统一除以它
//   clip = (x*w, y*w, z*w, w)  →  ndc = clip / w
//   物体越远 w 越大，ndc 的 x/y 越小 → 屏幕上看起来越小（近大远小）`

const pipelineDemo = `// ============================================================
// 迷你矩阵库（列主序 column-major，和 WebGL 内部布局一致）
// 4x4 矩阵用长度 16 的普通数组存，索引规则：m[col * 4 + row]
// ============================================================
function mat4Identity() {
  return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
}

// out = a × b（几何含义：先做 b 的变换，再做 a 的变换）
function mat4Multiply(a, b) {
  const out = new Array(16).fill(0)
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0
      for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[col * 4 + k]
      out[col * 4 + row] = sum
    }
  }
  return out
}

// 平移：三个平移量住在最后一列（索引 12/13/14）
function mat4Translate(x, y, z) {
  const m = mat4Identity()
  m[12] = x; m[13] = y; m[14] = z
  return m
}

// 绕 Y 轴旋转 rad 弧度
function mat4RotateY(rad) {
  const c = Math.cos(rad), s = Math.sin(rad)
  const m = mat4Identity()
  m[0] = c; m[2] = -s; m[8] = s; m[10] = c
  return m
}

// 透视投影：fov 决定视野角，aspect 决定宽高比
function mat4Perspective(fovyDeg, aspect, near, far) {
  const f = 1 / Math.tan((fovyDeg * Math.PI / 180) / 2)
  const m = new Array(16).fill(0)
  m[0] = f / aspect
  m[5] = f
  m[10] = (far + near) / (near - far)
  m[11] = -1                                  // ★ 把深度写进 w 的开关
  m[14] = (2 * far * near) / (near - far)
  return m
}

// 向量小工具
function vecSub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z } }
function vecCross(a, b) {
  return { x: a.y*b.z - a.z*b.y, y: a.z*b.x - a.x*b.z, z: a.x*b.y - a.y*b.x }
}
function vecNormalize(v) {
  const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}

// LookAt：构建一套「以相机为原点」的坐标系
// 思路：先定朝向 z，再用 up 叉乘 z 得到右方向 x，最后 z 叉乘 x 得到上方向 y
function mat4LookAt(eye, target, up) {
  const zA = vecNormalize(vecSub(eye, target))   // 相机 +Z 指向身后
  const xA = vecNormalize(vecCross(up, zA))      // 右
  const yA = vecCross(zA, xA)                    // 上
  return [
    xA.x, yA.x, zA.x, 0,
    xA.y, yA.y, zA.y, 0,
    xA.z, yA.z, zA.z, 0,
    -(xA.x*eye.x + xA.y*eye.y + xA.z*eye.z),
    -(yA.x*eye.x + yA.y*eye.y + yA.z*eye.z),
    -(zA.x*eye.x + zA.y*eye.y + zA.z*eye.z),
    1
  ]
}

// 用矩阵变换一个 4 维向量
function transformVec4(m, v) {
  const out = [0, 0, 0, 0]
  for (let row = 0; row < 4; row++) {
    out[row] = m[row] * v[0] + m[4 + row] * v[1] + m[8 + row] * v[2] + m[12 + row] * v[3]
  }
  return out
}

// ============================================================
// 立方体的 8 个顶点（局部坐标）+ 三个矩阵
// ============================================================
const S = 1
const cube = [
  { x: -S, y: -S, z: -S }, { x:  S, y: -S, z: -S },
  { x:  S, y:  S, z: -S }, { x: -S, y:  S, z: -S },
  { x: -S, y: -S, z:  S }, { x:  S, y: -S, z:  S },
  { x:  S, y:  S, z:  S }, { x: -S, y:  S, z:  S }
]

const width = 800, height = 600
const eye = { x: 4, y: 3, z: 6 }              // 相机站在 (4, 3, 6)，看向原点

const M = mat4Multiply(mat4Translate(0, 0, 0), mat4RotateY(30 * Math.PI / 180))
const V = mat4LookAt(eye, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 })
const P = mat4Perspective(60, width / height, 0.1, 100)
const MVP = mat4Multiply(P, mat4Multiply(V, M))   // ★ 三个矩阵先乘成一个

function fmt(v) { return '(' + v.x + ', ' + v.y + ', ' + v.z + ')' }
function f3(arr) { return arr.map(function (n) { return n.toFixed(3) }).join(', ') }
function toNDC(m, p) {
  const c = transformVec4(m, [p.x, p.y, p.z, 1])
  return [c[0] / c[3], c[1] / c[3], c[2] / c[3]]
}
function toScreen(n) {
  return { x: (n[0] * 0.5 + 0.5) * width, y: (1 - (n[1] * 0.5 + 0.5)) * height }
}

log('=== 相机与矩阵就绪 ===')
log('相机位置 ' + fmt(eye) + ' 看向原点；模型绕 Y 轴旋转 30 度')
log('投影矩阵 P 的 m[11] = ' + P[11] + ' —— 这个 -1 就是把「深度写进 w」的开关')
log('')

log('=== 第 0 号顶点逐步展开：局部 ' + fmt(cube[0]) + ' ===')
const world = transformVec4(M, [cube[0].x, cube[0].y, cube[0].z, 1])
log('① 世界坐标 (M): (' + f3(world) + ')')
const view = transformVec4(V, world)
log('② 观察坐标 (V): (' + f3(view) + ')')
const clip = transformVec4(P, view)
log('③ 裁剪坐标 (P): (' + f3(clip) + ')   其中 w = ' + clip[3].toFixed(3))
const ndc0 = [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]]
log('④ 透视除法 ÷w → NDC: (' + f3(ndc0) + ')')
log('   w 就是相机到该顶点的距离 —— 除以它，「近大远小」就发生了')
const scr0 = toScreen(ndc0)
log('⑤ 视口变换 → 屏幕像素: (' + scr0.x.toFixed(1) + ', ' + scr0.y.toFixed(1) + ')')
log('')

log('=== 8 个顶点的完整变换表（局部 → NDC → 屏幕） ===')
for (let i = 0; i < cube.length; i++) {
  const n = toNDC(MVP, cube[i])          // ★ 有了 MVP，每个顶点只做一次矩阵乘法
  const s = toScreen(n)
  log('  ' + i + '  ' + fmt(cube[i]).padEnd(16) +
      ' → NDC (' + n[0].toFixed(3) + ', ' + n[1].toFixed(3) + ')' +
      ' → 屏幕 (' + s.x.toFixed(0) + ', ' + s.y.toFixed(0) + ')')
}

log('')
log('=== 验证近大远小：同一个点放得越远，投影越向画面中心靠拢 ===')
const dists = [5, 8, 12, 20, 40]
for (let i = 0; i < dists.length; i++) {
  const c = transformVec4(P, [1, 1, -dists[i], 1])
  const s = toScreen([c[0] / c[3], c[1] / c[3]])
  log('  相机前方 ' + dists[i] + ' 处 → 屏幕 (' + s.x.toFixed(0) + ', ' + s.y.toFixed(0) + ')')
}

log('')
logSuccess('3D 变 2D 的秘密全在这：三次矩阵乘法 + 一次除法 + 一次映射。')
logSuccess('GPU 把这件事对成千上万个顶点并行做，所以我们才有实时的三维画面。')`
</script>
