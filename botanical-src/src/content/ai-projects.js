// The two illustrated studies load on demand in EvaluationStory.
export const aiProjects = [
  {
    route: '#project-shopping-agent',
    title: 'AI Shopping Agent',
    category: 'POIZON · AI Product & Strategy',
    color: '#7399fd',
    dates: '2026.01 — 2026.04',
    role: 'AI Product Intern',
    evaluation: 'shopping',
    zh: {
      title: 'AI 购物助手',
      category: '得物 · AI 产品与策略',
      role: 'AI 产品实习生',
    },
  },
  {
    route: '#project-agent-operations',
    title: 'Agent Operations Platform',
    category: 'NIO · AI Product & Strategy',
    color: '#7fc5d8',
    dates: '2026.09 — present',
    role: 'AI Data Product Intern',
    summary: 'NIO’s internal platform lets teams move from usage trends across three clients to the conversation behind a problem, inspect its trace and compare how different agent versions handled it.',
    outcome: 'I independently owned the platform’s development and maintenance. I worked with colleagues to understand their needs, weighed design options, used Codex to implement changes, and handled acceptance testing, releases and production support.',
    details: [
      { heading: 'Agent usage and performance', modules: [
        ['Dashboard', 'I worked with business teams to define metrics and bring usage trends across three clients into one view.'],
        ['Conversation Explorer', 'Reviewers can filter conversations, inspect individual queries and responses, and export records for analysis.'],
      ] },
      { heading: 'Issue analysis and version evaluation', modules: [
        ['Bad Case Analysis', 'Link a query to its execution trace and event logs to locate the first sign of failure and classify the issue.'],
        ['Auto Evaluation', 'Use a language model to flag answers that miss the expected outcome and queue them for review.'],
        ['Human Review', 'Review the conversation, check the model’s labels and record the reason for each correction.'],
        ['Version Comparison', 'Compare responses across agent versions and revisit flagged cases to verify fixes.'],
      ] },
      { heading: 'Reporting and release management', paragraphs: [
        'I used the CLI to generate daily and weekly reports and send Feishu notifications. I verified changes locally and in TEST, released them to PROD and investigated issues after each release.',
      ] },
    ],
    zh: {
      title: 'Agent 运营平台',
      category: '蔚来 · AI 产品与策略',
      dates: '2026.09 — 至今',
      role: 'AI 数据产品实习生',
      summary: '在蔚来数灵的内部运营平台上，团队可以从三端使用趋势追到一条具体对话，沿着调用链定位问题，再对比不同版本的回答，验证改动是否有效。',
      outcome: '我独立负责 Agent 运营平台的迭代与维护。从同事的实际需求出发，权衡方案，用 Codex 辅助开发，并负责功能验收、上线发布和后续故障处理。',
      details: [
        { heading: 'Agent 使用与效果分析', modules: [
          ['Dashboard', '我与业务团队统一指标口径，将三端使用数据汇总到同一张看板，便于对照各端的使用趋势。'],
          ['Conversation Explorer', '按条件检索和筛选对话，查看单条 Query 的提问与回答，导出明细做进一步分析。'],
        ] },
        { heading: '问题归因与版本评测', modules: [
          ['Bad Case Analysis', '将 Query 关联到执行链路（Trace），结合埋点记录定位最早出错的环节，归类失败原因。'],
          ['Auto Evaluation', '基于评测标准，用大模型自动标记未达到预期的回答，筛出需要人工复核的对话。'],
          ['Human Review', '回看上下文，复核模型给出的标签，补充人工标注，记录判定依据和需要修改的地方。'],
          ['Version Comparison', '对比不同版本的 Agent 回答，回查已标记的问题，验证修复效果。'],
        ] },
        { heading: '运营自动化与发布维护', paragraphs: [
          '我通过命令行工具（CLI）生成日报和周报，并发送飞书通知。每次迭代先在本地和 TEST 环境验证，再发布到 PROD，跟进上线后的问题排查与修复。',
        ] },
      ],
    },
  },
  {
    route: '#project-knowledge-pipeline',
    title: 'AI Knowledge Pipeline',
    category: 'Zhihuishu · AI Product & Strategy',
    color: '#b1a1eb',
    dates: '2025.08 — 2025.11',
    role: 'AI Product Intern',
    evaluation: 'knowledge',
    zh: {
      title: 'AI 知识生产流程',
      category: '智慧树 · AI 产品与策略',
      role: 'AI 产品实习生',
    },
  },
];
