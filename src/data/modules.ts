import type { CaseCard, InterviewQuestion, SkillNode, StarTemplate } from "@/types";

export const SKILL_TREE: SkillNode[] = [
  {
    id: "sql",
    name: "SQL 与数据提取",
    dimension: "sql",
    mastery: 45,
    description: "从业务库中准确、高效地取数与核对数据。",
    children: [
      { id: "sql-basic", name: "基础查询与过滤", dimension: "sql", mastery: 55, description: "SELECT、WHERE、排序与分页。" },
      { id: "sql-join", name: "多表关联", dimension: "sql", mastery: 45, description: "INNER / LEFT JOIN 与关联口径核对。" },
      { id: "sql-window", name: "窗口函数", dimension: "sql", mastery: 30, description: "ROW_NUMBER、LAG、累计与分组排名。" },
      { id: "sql-optimize", name: "查询性能优化", dimension: "sql", mastery: 25, description: "执行计划、索引与分区裁剪。" },
    ],
  },
  {
    id: "stats",
    name: "统计与推断",
    dimension: "stats",
    mastery: 40,
    description: "用统计方法判断差异是否真实、结论是否可靠。",
    children: [
      { id: "stats-desc", name: "描述统计", dimension: "stats", mastery: 50, description: "均值、中位数、分位数与分布。" },
      { id: "stats-infer", name: "假设检验", dimension: "stats", mastery: 38, description: "t 检验、卡方检验与 p 值解读。" },
      { id: "stats-reg", name: "回归分析", dimension: "stats", mastery: 28, description: "线性回归与多变量控制。" },
    ],
  },
  {
    id: "business",
    name: "业务分析",
    dimension: "business",
    mastery: 48,
    description: "把业务问题拆解成可分析、可行动的假设。",
    children: [
      { id: "biz-metric", name: "指标体系", dimension: "business", mastery: 55, description: "北极星指标与指标树拆解。" },
      { id: "biz-funnel", name: "漏斗分析", dimension: "business", mastery: 48, description: "转化路径与流失节点定位。" },
      { id: "biz-attribution", name: "归因分析", dimension: "business", mastery: 36, description: "异动归因与贡献度拆解。" },
      { id: "biz-segment", name: "用户分群", dimension: "business", mastery: 40, description: "分层、分群与生命周期运营。" },
    ],
  },
  {
    id: "visualization",
    name: "可视化与报表",
    dimension: "visualization",
    mastery: 42,
    description: "用图表和看板让数据被快速理解与使用。",
    children: [
      { id: "viz-chart", name: "图表选型", dimension: "visualization", mastery: 48, description: "按分析目的选择合适图表。" },
      { id: "viz-dashboard", name: "看板设计", dimension: "visualization", mastery: 40, description: "信息层级与指标监控布局。" },
      { id: "viz-narrative", name: "数据叙事", dimension: "visualization", mastery: 32, description: "用视觉节奏支撑结论表达。" },
    ],
  },
  {
    id: "experiment",
    name: "实验与策略评估",
    dimension: "experiment",
    mastery: 35,
    description: "用实验和策略评估验证方案的真实效果。",
    children: [
      { id: "exp-design", name: "实验设计", dimension: "experiment", mastery: 38, description: "分组、对照与指标定义。" },
      { id: "exp-sample", name: "样本量估算", dimension: "experiment", mastery: 30, description: "功效、显著性水平与最小可检测效应。" },
      { id: "exp-eval", name: "策略评估", dimension: "experiment", mastery: 32, description: "收益测算与风险权衡。" },
    ],
  },
  {
    id: "communication",
    name: "沟通与表达",
    dimension: "communication",
    mastery: 44,
    description: "让分析结论被听懂、被信任、被采纳。",
    children: [
      { id: "comm-require", name: "需求澄清", dimension: "communication", mastery: 48, description: "识别真实问题与决策场景。" },
      { id: "comm-report", name: "结构化汇报", dimension: "communication", mastery: 42, description: "结论先行与金字塔表达。" },
      { id: "comm-interview", name: "面试沟通", dimension: "communication", mastery: 40, description: "STAR 陈述与追问应对。" },
    ],
  },
];

export const CASE_CARDS: CaseCard[] = [
  {
    id: "case-1",
    title: "客服咨询转化率连续三周下降",
    background:
      "某在线教育平台发现客服咨询到付费的转化率连续三周下降 12%，业务方希望尽快定位原因并给出改进建议。",
    framework: [
      "明确口径：确认转化率定义、统计周期与数据链路是否变化。",
      "拆解维度：按渠道、课程、客服团队、时段拆分，定位下降集中在哪里。",
      "排查内外部因素：流量结构变化、活动节奏、产品改版、客服排班。",
      "形成假设并验证：用分群对比与前后对照验证关键假设。",
      "给出行动建议：明确责任方、预期收益与验证指标。",
    ],
    tags: ["异动归因", "转化分析", "客服业务"],
  },
  {
    id: "case-2",
    title: "会员续费率提升策略评估",
    background:
      "会员业务希望将次月续费率提升 3 个百分点，需要评估「提前提醒 + 专属权益」组合策略的效果与成本。",
    framework: [
      "明确目标与约束：续费率提升目标、可用预算、触达资源。",
      "设计评估方案：A/B 实验或历史对照，确定样本与实验周期。",
      "拆解影响链路：触达率 → 查看率 → 权益领取率 → 续费转化率。",
      "评估收益与成本：增量续费收入、权益成本、触达成本。",
      "输出决策建议：是否全量、分群策略与后续监测指标。",
    ],
    tags: ["策略评估", "实验设计", "会员业务"],
  },
  {
    id: "case-3",
    title: "新客首单转化漏斗异常",
    background:
      "新用户从注册到首单的转化率低于预期，运营团队希望找到关键流失环节并制定优化方案。",
    framework: [
      "搭建漏斗：注册 → 完善信息 → 浏览商品 → 加购 → 提交订单 → 支付成功。",
      "定位流失：对比各环节转化率与历史基线、竞品基准。",
      "分群下钻：按渠道、设备、新老客、地域拆分。",
      "验证原因：结合埋点、客服记录与用户访谈交叉验证。",
      "优化与复盘：确定优先级最高的环节，设定实验与跟踪指标。",
    ],
    tags: ["漏斗分析", "新客增长"],
  },
  {
    id: "case-4",
    title: "报表需求堆积与口径不一致",
    background:
      "业务方反馈同一指标在不同报表中数值不一致，且临时取数需求堆积，数据团队需要重构报表体系。",
    framework: [
      "盘点现状：梳理现有报表、指标口径与使用人群。",
      "统一口径：建立指标字典，明确定义、计算逻辑与负责人。",
      "分层设计：战略层、管理层、执行层报表分层与权限。",
      "自动化建设：沉淀数据集与定时任务，减少重复取数。",
      "运营机制：需求受理、变更管理与定期评审。",
    ],
    tags: ["报表体系", "数据治理"],
  },
  {
    id: "case-5",
    title: "客服团队人效与满意度平衡",
    background:
      "客服团队人效提升后客户满意度出现下滑，管理层希望找到兼顾效率与体验的排班与激励方案。",
    framework: [
      "定义指标：人均处理量、首次解决率、满意度、响应时长。",
      "分析关系：用相关性分析与分层对比识别人效与满意度的权衡点。",
      "识别约束：高峰时段、复杂问题占比、新人占比。",
      "设计策略：动态排班、技能分组、激励机制优化。",
      "验证效果：小范围试点并对比试点前后核心指标。",
    ],
    tags: ["客服业务", "人效分析"],
  },
  {
    id: "case-6",
    title: "渠道投放 ROI 归因与预算分配",
    background:
      "市场投放渠道增多，但各渠道归因口径不一，无法判断预算应如何分配。",
    framework: [
      "统一归因口径：首次触点、末次触点与线性归因对比。",
      "评估渠道贡献：增量转化、获客成本与生命周期价值。",
      "识别作弊与浪费：异常流量、低质量线索排查。",
      "预算优化：基于边际 ROI 的预算再分配建议。",
      "监测与迭代：建立渠道效果周报与预警机制。",
    ],
    tags: ["归因分析", "商业决策"],
  },
];

export const STAR_TEMPLATES: StarTemplate[] = [
  {
    id: "star-conversion",
    title: "转化率提升项目",
    prompt: "围绕一次转化率或留存率提升的分析项目，梳理背景、目标、行动与结果。",
    hint: "结果尽量量化，例如转化率提升 X 个百分点、带来 Y 万元增量收入。",
  },
  {
    id: "star-report",
    title: "报表体系或看板建设",
    prompt: "围绕一次报表体系重构或自动化看板建设，说明你如何识别需求并推动落地。",
    hint: "突出需求调研、口径统一、跨团队协作与使用效果。",
  },
  {
    id: "star-strategy",
    title: "策略评估与决策支持",
    prompt: "围绕一次策略评估、实验分析或经营决策支持，说明你的分析过程与影响。",
    hint: "突出假设、验证方法、风险权衡与业务采纳情况。",
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "iq-1",
    category: "SQL",
    question: "如何用 SQL 计算每个用户的首单时间以及首单后 7 天内的复购率？",
    points: [
      "用 MIN(order_time) 按用户分组得到首单时间，或使用窗口函数 ROW_NUMBER。",
      "将订单表与首单时间关联，筛选 order_time > first_order_time 且 <= first_order_time + 7 天。",
      "按用户统计是否复购，再汇总复购用户数 / 首单用户数。",
      "注意口径：是否排除退款、是否按支付时间统计。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-2",
    category: "SQL",
    question: "窗口函数 ROW_NUMBER、RANK 与 DENSE_RANK 有什么区别？",
    points: [
      "ROW_NUMBER 对并列值依次编号，不重复。",
      "RANK 并列值名次相同，后续名次跳号。",
      "DENSE_RANK 并列值名次相同，后续名次不跳号。",
      "结合 PARTITION BY 与 ORDER BY 说明典型场景，如取每组最新一条记录。",
    ],
    difficulty: "基础",
  },
  {
    id: "iq-3",
    category: "业务分析",
    question: "某天核心指标突然下降 20%，你会如何排查？",
    points: [
      "先确认数据本身：口径、埋点、任务延迟、统计周期。",
      "确认是整体下降还是局部下降：按渠道、地区、产品、用户分层拆解。",
      "区分外部因素与内部变化：活动结束、竞品动作、产品发版、政策变化。",
      "定位到具体环节后用漏斗或归因方法验证假设。",
      "输出结论、影响评估与可执行的改进建议。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-4",
    category: "业务分析",
    question: "如何为一个新业务设计指标体系？",
    points: [
      "明确业务阶段与北极星指标。",
      "用 OSM 或 AARRR 拆解用户旅程与业务目标。",
      "区分结果指标与过程指标、先行指标与滞后指标。",
      "定义清晰口径、数据来源、更新频率与负责人。",
      "定期评审指标有效性，避免指标过多失焦。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-5",
    category: "统计与实验",
    question: "A/B 实验结果显示指标提升 2% 但不显著，你会如何判断是否上线？",
    points: [
      "先检查实验设计：样本量、实验周期、分流是否均匀、是否有干扰。",
      "评估统计功效与置信区间，判断是否是真阴性还是样本不足。",
      "结合业务意义：2% 提升的业务价值与上线成本、风险。",
      "查看分群异质性：是否有特定人群显著受益或受损。",
      "必要时延长实验或补充实验，不直接以不显著为由贸然上线。",
    ],
    difficulty: "高阶",
  },
  {
    id: "iq-6",
    category: "统计与实验",
    question: "p 值的含义是什么？常见误用有哪些？",
    points: [
      "p 值是在原假设成立时，观察到当前或更极端结果的概率。",
      "它不等于原假设为真的概率，也不等于效应大小。",
      "常见误用：p < 0.05 即认为效果显著且重要、多次比较不校正、只看显著性不看置信区间。",
      "应结合效应量、置信区间与业务价值综合判断。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-7",
    category: "项目与行为",
    question: "请用 STAR 法则介绍一个你最有代表性的数据分析项目。",
    points: [
      "Situation：业务背景与问题的重要性。",
      "Task：你承担的具体目标与职责。",
      "Action：你如何拆解问题、取数、分析、验证与推动落地。",
      "Result：量化结果、业务影响与复盘沉淀。",
      "准备 1-2 个追问细节，如口径选择与替代方案。",
    ],
    difficulty: "基础",
  },
  {
    id: "iq-8",
    category: "项目与行为",
    question: "当业务方不认可你的分析结论时，你会怎么处理？",
    points: [
      "先确认双方对问题、口径与目标的定义是否一致。",
      "检查数据与方法的可复现性，主动暴露假设与局限。",
      "用业务语言解释结论，补充分群或案例证据。",
      "必要时设计小范围验证或实验来达成共识。",
      "把分歧转化为共同决策，而不是争论对错。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-9",
    category: "汇报表达",
    question: "如何向非数据背景的管理层汇报一份复杂分析？",
    points: [
      "结论先行：第一页给出核心结论与建议。",
      "结构化：用 3 个以内的关键论据支撑结论。",
      "少即是多：每页一个核心信息，图表突出对比与变化。",
      "讲清影响：把数据结论翻译成收入、成本或体验影响。",
      "准备附录与追问材料，现场聚焦决策。",
    ],
    difficulty: "进阶",
  },
  {
    id: "iq-10",
    category: "汇报表达",
    question: "如何判断一个分析需求是否值得投入？",
    points: [
      "明确需求背后的决策场景与预期行动。",
      "评估影响范围、决策价值与所需成本。",
      "判断是否有现成数据与可行方法。",
      "与需求方对齐优先级和交付时间。",
      "对低价值需求给出轻量替代方案或拒绝理由。",
    ],
    difficulty: "基础",
  },
  {
    id: "iq-11",
    category: "SQL",
    question: "如何排查一段 SQL 查询变慢的问题？",
    points: [
      "查看执行计划，定位全表扫描、笛卡尔积与大表 JOIN。",
      "检查过滤条件是否命中分区或索引，避免在字段上做函数运算。",
      "减少不必要的数据扫描：先过滤再关联、使用 CTE 复用中间结果。",
      "检查数据倾斜与膨胀，必要时拆分或预聚合。",
      "对比优化前后的执行时间与扫描量。",
    ],
    difficulty: "高阶",
  },
  {
    id: "iq-12",
    category: "业务分析",
    question: "如何评估一次运营活动的效果？",
    points: [
      "明确活动目标与核心指标，区分增量与自然增长。",
      "设置对照组或使用历史基线、双重差分等方法估计增量。",
      "拆解活动链路：曝光、点击、参与、转化、留存。",
      "评估成本与收益，计算 ROI 与单位增量成本。",
      "复盘可复用经验与下次优化点。",
    ],
    difficulty: "进阶",
  },
];
