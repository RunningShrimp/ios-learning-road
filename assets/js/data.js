/* 站点唯一数据源：学习地图 / 思维导图 / 进度统计 / 页面面包屑与翻页都从这里读取 */
const SITE_DATA = {
  site: { title: 'iOS 开发成长之路', subtitle: '从零基础到架构师的交互式学习地图' },
  layers: [
    {
      id: 'l1', name: 'L1 入门', dir: 'l1-basics', color: '#0a84ff',
      goal: '目标：能独立写出一个小 App。掌握 Swift 语法、Xcode 工具链与 SwiftUI 界面搭建。',
      modules: [
        {
          id: 'swift-basics', name: 'Swift 语言基础',
          desc: '变量、集合、函数、闭包、可选与类型系统：Swift 的地基',
          points: [
            { id: 'swift-vars', title: '变量、常量与基本类型', file: 'swift-vars.html', tags: ['面试高频'], mins: 15, desc: 'let/var、类型推断与四种基本类型，一切代码的起点' },
            { id: 'swift-collections', title: '集合：数组、字典与集合', file: 'swift-collections.html', tags: ['面试高频'], mins: 20, desc: 'Array/Dictionary/Set 的选择与日常操作' },
            { id: 'swift-functions', title: '函数与参数', file: 'swift-functions.html', tags: ['面试高频'], mins: 15, desc: '参数标签、默认参数与返回值' },
            { id: 'swift-closures', title: '闭包', file: 'swift-closures.html', tags: ['面试高频', '进阶'], mins: 25, desc: '匿名函数、尾随闭包与变量捕获' },
            { id: 'swift-optionals', title: '可选类型与安全解包', file: 'swift-optionals.html', tags: ['面试高频'], mins: 20, desc: 'Optional 的本质与 if let/guard let' },
            { id: 'swift-oop', title: '类、结构体与枚举', file: 'swift-oop.html', tags: ['面试高频'], mins: 25, desc: '三种自定义类型的差异与选择' }
          ]
        },
        {
          id: 'xcode-essentials', name: 'Xcode 与工程结构',
          desc: '工欲善其事：认识工具、工程与调试',
          points: [
            { id: 'xcode-ide', title: '认识 Xcode', file: 'xcode-ide.html', tags: ['进阶'], mins: 15, desc: '编辑器、调试区与常用快捷键' },
            { id: 'xcode-project', title: '工程结构与 Info.plist', file: 'xcode-project.html', tags: ['进阶'], mins: 20, desc: 'Project/Target/Bundle 与权限配置' },
            { id: 'xcode-debug', title: '断点与调试入门', file: 'xcode-debug.html', tags: ['进阶'], mins: 20, desc: '断点、lldb 常用命令与视图调试' },
            { id: 'app-lifecycle', title: 'App 生命周期', file: 'app-lifecycle.html', tags: ['面试高频'], mins: 20, desc: '从点图标到进入前台的状态流转' }
          ]
        },
        {
          id: 'swiftui-ui', name: 'SwiftUI 基础 UI',
          desc: '声明式 UI 入门：从第一个页面到表单交互',
          points: [
            { id: 'swiftui-view', title: '第一个 SwiftUI 页面', file: 'swiftui-view.html', tags: ['进阶'], mins: 15, desc: 'View 协议、body 与声明式思维' },
            { id: 'swiftui-layout', title: '布局：Stack 与 Frame', file: 'swiftui-layout.html', tags: ['进阶'], mins: 20, desc: 'HStack/VStack/ZStack、Spacer 与 frame' },
            { id: 'swiftui-state', title: '@State 与 @Binding', file: 'swiftui-state.html', tags: ['面试高频'], mins: 25, desc: '状态驱动 UI 与单向数据流' },
            { id: 'swiftui-list-nav', title: 'List 与 NavigationStack', file: 'swiftui-list-nav.html', tags: ['进阶'], mins: 20, desc: '列表渲染与页面跳转' },
            { id: 'swiftui-forms', title: '表单与用户交互', file: 'swiftui-forms.html', tags: ['进阶'], mins: 20, desc: 'Button、TextField 与 Alert' }
          ]
        }
      ]
    },
    {
      id: 'l2', name: 'L2 进阶', dir: 'l2-advanced', color: '#af52de',
      goal: '目标：理解 App 运行的底层机制。内存、线程、网络与存储，面试与实战的主战场。',
      modules: [
        {
          id: 'memory-arc', name: '内存管理与 ARC',
          desc: '搞懂 iOS 内存的心脏：引用计数',
          points: [
            { id: 'value-reference', title: '值类型与引用类型', file: 'value-reference.html', tags: ['面试高频'], mins: 20, desc: '栈与堆、拷贝语义与共享语义' },
            { id: 'arc-basics', title: 'ARC 引用计数原理', file: 'arc-basics.html', tags: ['面试高频', '架构必会'], mins: 25, desc: '计数何时加减、对象何时释放' },
            { id: 'retain-cycle', title: '循环引用与 weak/unowned', file: 'retain-cycle.html', tags: ['面试高频'], mins: 25, desc: '引用环的形成与打破' },
            { id: 'closure-capture', title: '闭包捕获与 @escaping', file: 'closure-capture.html', tags: ['面试高频', '进阶'], mins: 25, desc: '捕获列表 [weak self] 与逃逸闭包' }
          ]
        },
        {
          id: 'concurrency-gcd', name: '多线程与 GCD',
          desc: '让 App 又快又稳：队列、并发与线程安全',
          points: [
            { id: 'thread-basics', title: '进程、线程与队列', file: 'thread-basics.html', tags: ['进阶'], mins: 15, desc: '为什么卡 UI、主队列与队列类型' },
            { id: 'gcd-sync-async', title: '串行/并发与 sync/async', file: 'gcd-sync-async.html', tags: ['面试高频'], mins: 25, desc: '四种组合的执行顺序推演' },
            { id: 'gcd-deadlock', title: '死锁与主线程阻塞', file: 'gcd-deadlock.html', tags: ['面试高频'], mins: 20, desc: '经典死锁案例与避坑' },
            { id: 'gcd-group-semaphore', title: 'DispatchGroup 与信号量', file: 'gcd-group-semaphore.html', tags: ['进阶'], mins: 25, desc: '多任务编队与并发数控制' },
            { id: 'thread-safety', title: '线程安全与锁', file: 'thread-safety.html', tags: ['面试高频', '架构必会'], mins: 25, desc: '数据竞争与 NSLock/串行队列' },
            { id: 'swift-concurrency', title: 'async/await 与 actor', file: 'swift-concurrency.html', tags: ['进阶'], mins: 25, desc: '现代 Swift 并发初识' }
          ]
        },
        {
          id: 'networking-json', name: '网络请求与 JSON',
          desc: '和服务器打交道：请求、解析与封装',
          points: [
            { id: 'urlsession-basics', title: 'HTTP 与 URLSession', file: 'urlsession-basics.html', tags: ['面试高频'], mins: 25, desc: '请求响应模型与 dataTask' },
            { id: 'codable-json', title: 'Codable 与 JSON 解析', file: 'codable-json.html', tags: ['面试高频'], mins: 25, desc: '模型建模、CodingKeys 与嵌套' },
            { id: 'error-handling', title: '错误处理与 Result', file: 'error-handling.html', tags: ['进阶'], mins: 20, desc: 'do-catch 与 Result 双态返回' },
            { id: 'api-client-design', title: '网络层封装', file: 'api-client-design.html', tags: ['架构必会', '进阶'], mins: 30, desc: 'Endpoint 抽象与统一回调约定' }
          ]
        },
        {
          id: 'persistence', name: '数据持久化',
          desc: '把数据留下来：沙盒、轻量存储与数据库',
          points: [
            { id: 'sandbox', title: '沙盒与目录结构', file: 'sandbox.html', tags: ['面试高频'], mins: 20, desc: 'Documents/Library/tmp 的分工' },
            { id: 'userdefaults', title: 'UserDefaults 轻量存储', file: 'userdefaults.html', tags: ['面试高频'], mins: 15, desc: '适合存什么、不适合存什么' },
            { id: 'file-archive', title: '文件读写与归档', file: 'file-archive.html', tags: ['进阶'], mins: 20, desc: '用 Codable 把模型写进文件' },
            { id: 'coredata-intro', title: 'Core Data 初识', file: 'coredata-intro.html', tags: ['进阶'], mins: 25, desc: '什么时候需要数据库' },
            { id: 'keychain', title: 'Keychain 与敏感数据', file: 'keychain.html', tags: ['架构必会', '进阶'], mins: 20, desc: '为什么密码不能存 UserDefaults' }
          ]
        }
      ]
    },
    {
      id: 'l3', name: 'L3 架构', dir: 'l3-architecture', color: '#ff9500',
      goal: '目标：具备架构师视角。组织代码、治理模块、优化性能、保障稳定、完成发布。',
      modules: [
        {
          id: 'architecture-patterns', name: '架构模式',
          desc: '代码的组织艺术：MVC/MVVM/VIPER 与解耦',
          points: [
            { id: 'what-is-architecture', title: '为什么需要架构', file: 'what-is-architecture.html', tags: ['架构必会'], mins: 20, desc: '分层与职责：从面条代码说起' },
            { id: 'mvc-pattern', title: 'MVC 模式', file: 'mvc-pattern.html', tags: ['面试高频', '架构必会'], mins: 25, desc: '三角色与 Massive View Controller' },
            { id: 'mvvm-pattern', title: 'MVVM 与数据绑定', file: 'mvvm-pattern.html', tags: ['面试高频', '架构必会'], mins: 25, desc: 'ViewModel、绑定与可测试性' },
            { id: 'viper-pattern', title: 'VIPER 与分层', file: 'viper-pattern.html', tags: ['进阶'], mins: 25, desc: '五角色、路由与代价' },
            { id: 'dependency-injection', title: '依赖注入与协议解耦', file: 'dependency-injection.html', tags: ['架构必会', '进阶'], mins: 25, desc: '面向协议编程与 Mock 测试' }
          ]
        },
        {
          id: 'reactive-modular', name: '响应式与组件化',
          desc: '进阶武器库：Combine、模块化与通信',
          points: [
            { id: 'combine-intro', title: '响应式编程与 Combine', file: 'combine-intro.html', tags: ['进阶'], mins: 25, desc: 'Publisher/Subscriber 与数据流思维' },
            { id: 'modularization', title: '模块化与组件化', file: 'modularization.html', tags: ['架构必会'], mins: 25, desc: '拆分原则与依赖方向' },
            { id: 'module-communication', title: '组件间通信与路由', file: 'module-communication.html', tags: ['架构必会', '进阶'], mins: 25, desc: '路由、协议与通知的取舍' },
            { id: 'package-management', title: '依赖管理 SPM 与 CocoaPods', file: 'package-management.html', tags: ['进阶'], mins: 20, desc: '依赖图与版本策略' }
          ]
        },
        {
          id: 'quality-release', name: '性能、稳定性与上架',
          desc: '走向生产：优化、监控与发布',
          points: [
            { id: 'launch-performance', title: '启动优化与卡顿监控', file: 'launch-performance.html', tags: ['架构必会', '面试高频'], mins: 25, desc: '启动阶段归因与掉帧原理' },
            { id: 'memory-optimization', title: '内存优化与泄漏排查', file: 'memory-optimization.html', tags: ['架构必会', '进阶'], mins: 25, desc: 'Memory Graph 与 Instruments' },
            { id: 'crash-monitoring', title: '崩溃监控与稳定性', file: 'crash-monitoring.html', tags: ['架构必会'], mins: 25, desc: '崩溃采集、符号化与治理' },
            { id: 'app-release', title: '证书签名与上架', file: 'app-release.html', tags: ['架构必会'], mins: 25, desc: '签名链、TestFlight 与审核' }
          ]
        }
      ]
    },
    {
      id: 'l4', name: 'L4 前沿', dir: 'l4-frontier', color: '#30d158',
      goal: '目标：掌握 2025-2026 iOS 生态最新演进。Swift 6 严格并发、端侧大模型、WWDC 新能力与新面试风向（内容均来自 2026-09 检索确证来源）。',
      modules: [
        {
          id: 'swift-language', name: 'Swift 语言前沿',
          desc: 'Swift 6 严格并发、迁移策略与官方测试框架',
          points: [
            { id: 'swift6-strict-concurrency', title: 'Swift 6 严格并发与数据竞争安全', file: 'swift6-strict-concurrency.html', tags: ['2026 新知', '面试高频'], mins: 25, desc: '语言模式开启数据竞争检查，警告变错误' },
            { id: 'swift-concurrency-migration', title: '严格并发迁移策略', file: 'swift-concurrency-migration.html', tags: ['2026 新知', '进阶'], mins: 25, desc: 'MainActor 默认隔离与逐模块迁移' },
            { id: 'typed-throws-and-new-syntax', title: 'typed throws 与新语法速览', file: 'typed-throws-and-new-syntax.html', tags: ['2026 新知', '进阶'], mins: 20, desc: '错误也带类型：typed throws 与近年新特性' },
            { id: 'swift-testing', title: 'Swift Testing 官方测试框架', file: 'swift-testing.html', tags: ['2026 新知', '面试高频'], mins: 25, desc: '#expect、参数化与异步测试' }
          ]
        },
        {
          id: 'ai-on-device', name: 'Apple Intelligence 与端侧 AI',
          desc: '系统智能、Foundation Models 与 App Intents',
          points: [
            { id: 'apple-intelligence-overview', title: 'Apple Intelligence 全景', file: 'apple-intelligence-overview.html', tags: ['2026 新知', '进阶'], mins: 20, desc: '系统级个人智能的组成与现状' },
            { id: 'foundation-models-api', title: 'Foundation Models API', file: 'foundation-models-api.html', tags: ['2026 新知', '面试高频'], mins: 25, desc: '端侧大模型的免费 Swift API（iOS 26+）' },
            { id: 'guided-generation-tools', title: '引导式生成与工具调用', file: 'guided-generation-tools.html', tags: ['2026 新知', '进阶'], mins: 25, desc: '让模型输出结构化结果并调用工具' },
            { id: 'app-intents-ai', title: 'App Intents 与系统智能', file: 'app-intents-ai.html', tags: ['2026 新知', '进阶'], mins: 20, desc: '让 App 被 Siri 与系统智能调用' }
          ]
        },
        {
          id: 'wwdc-ui-trends', name: 'WWDC 与 UI 工程前沿',
          desc: 'Liquid Glass、SwiftUI 新能力、Xcode AI 与面试风向',
          points: [
            { id: 'liquid-glass-design', title: 'Liquid Glass 设计适配', file: 'liquid-glass-design.html', tags: ['2026 新知', '进阶'], mins: 20, desc: 'iOS 26 新设计语言的适配要点' },
            { id: 'swiftui-2026-features', title: 'SwiftUI 最新能力盘点', file: 'swiftui-2026-features.html', tags: ['2026 新知'], mins: 20, desc: 'WWDC25/26 的新能力与被解决的旧痛点' },
            { id: 'xcode-ai-coding', title: 'Xcode AI 辅助编码', file: 'xcode-ai-coding.html', tags: ['2026 新知', '面试高频'], mins: 15, desc: 'Xcode 26/27 内置编码智能' },
            { id: 'ios-interview-trends-2026', title: '2026 iOS 面试新趋势', file: 'ios-interview-trends-2026.html', tags: ['面试高频', '2026 新知'], mins: 20, desc: '牛客面经风向：新考点与传统题变化（面经归纳）' }
          ]
        }
      ]
    }
  ]
};

/* 拍平出全量知识点列表与索引，供进度、翻页、思维导图使用 */
SITE_DATA.points = [];
SITE_DATA.byId = {};
SITE_DATA.layers.forEach(function (layer) {
  layer.modules.forEach(function (module) {
    module.points.forEach(function (p) {
      p.layer = layer;
      p.module = module;
      p.path = layer.dir + '/' + module.id + '/' + p.file;
      SITE_DATA.points.push(p);
      SITE_DATA.byId[p.id] = p;
    });
  });
});

/* 桥接：顶层 const 不挂 window，共享给以 window.SITE_DATA 取数的脚本（浏览器环境） */
if (typeof window !== 'undefined') { window.SITE_DATA = SITE_DATA; }
