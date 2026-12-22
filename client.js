window.__ModuleLoader__.load({
  id: 'aditzeb-llm-harness',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useRef, useState } = React
    const NS = 'aditzeb'
    const API = '/aditzeb/api'

    const EN = {
      'brand.title': 'Aditzeb',
      'brand.for': 'for LLM Harness',
      'settings.title': 'Aditzeb',
      'settings.subtitle': 'for LLM Harness · winter edition',
      'settings.description': 'Pair a frontier planner with a fast executor for delegated work, or hand a neatly divisible task to the local CLI’s Swarm.',
      'section.orchestration': 'Orchestrator settings',
      'section.orchestration.hint': 'Default roles for aditzeb_run. Chat turns use the model selected in the composer.',
      'field.orchestrator': 'Orchestrator model',
      'field.orchestrator.hint': 'Plans the work, makes design decisions, and reviews the result.',
      'field.executor': 'Executor model',
      'field.executor.hint': 'Carries out the plan: searches, edits, builds, and tests.',
      'field.strategy': 'Default delegation strategy',
      'strategy.single': 'Single agent',
      'strategy.orchestrator': 'Orchestrator',
      'strategy.swarm': 'Swarm',
      'strategy.single.hint': 'One CLI turn with the orchestrator model. No planning/execution split.',
      'strategy.orchestrator.hint': 'The CLI plans, delegates execution to the chosen executor, and reviews progress.',
      'strategy.swarm.hint': 'The CLI’s named workers, shared board, and verifier. Uses quota much faster.',
      'section.access': 'Execution',
      'field.fullAccess': 'Full access for the CLI',
      'field.fullAccess.hint': 'Passes the CLI’s skip-permissions flag for delegated turns.',
      'field.fullAccess.caution': 'CLI tools run without per-call prompts. The harness records the final answer, not the CLI’s internal tool calls.',
      'field.fullAccess.shortCaution': 'CLI tools run without per-call prompts.',
      'section.bridge': 'Local CLI bridge',
      'bridge.description': 'LLM Harness streams your turn to the signed-in local CLI. Configured models pass through the local agy-byom gateway.',
      'bridge.gateway': 'Gateway',
      'bridge.gateway.online': 'Online',
      'bridge.gateway.offline': 'Offline',
      'bridge.gateway.checking': 'Checking…',
      'bridge.models': 'models',
      'bridge.source': 'Model source',
      'bridge.account': 'CLI account',
      'bridge.signedIn': 'Signed in',
      'bridge.signedOut': 'Sign-in not confirmed',
      'bridge.unknown': 'Sign-in not checked yet',
      'bridge.refresh': 'Refresh',
      'bridge.refreshing': 'Refreshing…',
      'bridge.unavailable': 'Local CLI gateway is not reachable.',
      'bridge.fallback': 'bundled fallback',
      'bridge.discovered': 'local CLI',
      'menu.title': 'Aditzeb orchestration',
      'menu.row': 'Aditzeb',
      'menu.loading': 'Checking the local CLI…',
      'menu.offline': 'Gateway offline',
      'menu.orchestrator': 'Orchestrator',
      'menu.swarm': 'Swarm',
      'menu.single': 'Single',
      'dock.connecting': 'Connecting to the local CLI…',
      'dock.offline': 'Local CLI gateway offline',
      'dock.ready': 'Aditzeb',
      'dock.configure': 'Configure Aditzeb defaults in the model menu',
      'dock.defaultSuffix': ' default',
      'pane.hint': 'Defaults for aditzeb_run. Chat turns use the model picked in the composer.',
      'pane.loading': 'Reading Aditzeb settings…',
      'pane.needStatus': 'Use Refresh to check the local CLI again.',
      'error.save': 'Could not save Aditzeb settings',
      'error.load': 'Could not read Aditzeb status',
      'save.saved': 'Saved',
      'settings.autosave': 'Autosaved',
      'loading': 'Loading…',
      'option.planner': 'Orchestrator model',
      'option.executor': 'Executor model',
      'option.strategy': 'Delegation default',
      'option.fullAccess': 'Full access',
      'option.fullAccess.on': 'On',
      'option.fullAccess.off': 'Off',
      'badge.orchestrator': 'Orchestrator',
      'badge.native': 'Native',
      'badge.byom': 'BYOM',
      'pane.badge': 'Winter',
      'pane.planner.role': 'plans & reviews',
      'pane.executor.role': 'builds & verifies',
      'theme.restore': 'Restore Aditzeb winter theme',
    }

    const ZH = {
      'brand.title': 'Aditzeb',
      'brand.for': 'for LLM Harness',
      'settings.title': 'Aditzeb',
      'settings.subtitle': 'for LLM Harness · 冬季版',
      'settings.description': '为委托任务搭配前沿规划模型与快速执行模型，或把可拆分的大任务交给本地 CLI 的 Swarm。',
      'section.orchestration': 'Orchestrator 设置',
      'section.orchestration.hint': 'aditzeb_run 的默认角色。聊天回合使用输入框中选中的模型。',
      'field.orchestrator': 'Orchestrator 模型',
      'field.orchestrator.hint': '规划工作、做设计决策并审阅结果。',
      'field.executor': 'Executor 模型',
      'field.executor.hint': '执行计划：搜索、编辑、构建与测试。',
      'field.strategy': '默认委托策略',
      'strategy.single': '单智能体',
      'strategy.orchestrator': 'Orchestrator',
      'strategy.swarm': 'Swarm',
      'strategy.single.hint': '使用 Orchestrator 模型完成单个 CLI 回合，不拆分规划与执行。',
      'strategy.orchestrator.hint': '由 CLI 规划、交给所选 Executor 执行，并审阅进展。',
      'strategy.swarm.hint': 'CLI 的具名工作代理、共享消息板和验证器。配额消耗快得多。',
      'section.access': '执行',
      'field.fullAccess': 'CLI 完全访问',
      'field.fullAccess.hint': '委托运行时向 CLI 传递跳过权限确认的参数。',
      'field.fullAccess.caution': 'CLI 工具将不再逐次确认。Harness 记录最终答复，而不是 CLI 内部的工具调用。',
      'field.fullAccess.shortCaution': 'CLI 工具将不再逐次确认。',
      'section.bridge': '本地 CLI 桥接',
      'bridge.description': 'LLM Harness 将你的回合流式交给已登录的本地 CLI。已配置的模型经由本地 agy-byom 网关。',
      'bridge.gateway': '网关',
      'bridge.gateway.online': '在线',
      'bridge.gateway.offline': '离线',
      'bridge.gateway.checking': '检查中…',
      'bridge.models': '个模型',
      'bridge.source': '模型来源',
      'bridge.account': 'CLI 账户',
      'bridge.signedIn': '已登录',
      'bridge.signedOut': '未确认登录',
      'bridge.unknown': '尚未检查登录状态',
      'bridge.refresh': '刷新',
      'bridge.refreshing': '刷新中…',
      'bridge.unavailable': '无法连接本地 CLI 网关。',
      'bridge.fallback': '内置备用列表',
      'bridge.discovered': 'local CLI',
      'menu.title': 'Aditzeb 编排',
      'menu.row': 'Aditzeb',
      'menu.loading': '正在检查本地 CLI…',
      'menu.offline': '网关离线',
      'menu.orchestrator': 'Orchestrator',
      'menu.swarm': 'Swarm',
      'menu.single': '单智能体',
      'dock.connecting': '正在连接本地 CLI…',
      'dock.offline': '本地 CLI 网关离线',
      'dock.ready': 'Aditzeb',
      'dock.configure': '在模型菜单中配置 Aditzeb 默认值',
      'dock.defaultSuffix': '（默认）',
      'pane.hint': 'aditzeb_run 的默认值。聊天回合使用输入框中选中的模型。',
      'pane.loading': '正在读取 Aditzeb 设置…',
      'pane.needStatus': '使用“刷新”重新检查本地 CLI。',
      'error.save': '无法保存 Aditzeb 设置',
      'error.load': '无法读取 Aditzeb 状态',
      'save.saved': '已保存',
      'settings.autosave': '已自动保存',
      'loading': '加载中…',
      'option.planner': 'Orchestrator 模型',
      'option.executor': '执行模型',
      'option.strategy': '委托默认值',
      'option.fullAccess': '完全访问',
      'option.fullAccess.on': '开',
      'option.fullAccess.off': '关',
      'badge.orchestrator': 'Orchestrator',
      'badge.native': 'Native',
      'badge.byom': 'BYOM',
      'pane.badge': '冬季',
      'pane.planner.role': '规划与审阅',
      'pane.executor.role': '构建与验证',
      'theme.restore': '恢复 Aditzeb 冬季主题',
    }

    // -- Aditzeb winter palette over DSH's supported theme token seam ------
    // Deep spruce shadows, daylight snow, and a narrow arctic-blue accent.
    // Components consume only the same --dsw-* semantic tokens as DSH.
    const THEME_TOKENS = {
      '--dsw-alias-bg-base': '#0f1720',
      '--dsw-alias-bg-layer-1': '#131e29',
      '--dsw-alias-bg-layer-2': '#1b2c3a',
      '--dsw-alias-bg-layer-3': '#243a4b',
      '--dsw-alias-bg-overlay': '#142230',
      '--dsw-alias-bg-document-preview': '#0d151d',
      '--dsw-alias-bg-module-platform': '#14212d',
      '--dsw-alias-bg-presentation-stage': '#0a1119',
      '--dsw-alias-bg-skeleton': 'rgba(192, 225, 255, 0.07)',
      '--dsw-alias-bg-multi-select': '#1f3344',
      '--dsw-alias-bg-mask-1': 'rgba(3, 9, 16, 0.62)',
      '--dsw-alias-bg-mask-2': 'rgba(3, 9, 16, 0.28)',
      '--dsw-alias-bg-mask-3': 'rgba(3, 9, 16, 0.68)',
      '--dsw-alias-bg-mask-photo': '#050b12',
      '--dsw-alias-bg-mask-drop': 'rgba(12, 22, 33, 0.88)',
      '--dsw-alias-border-inverted': 'rgba(194, 226, 255, 0.08)',
      '--dsw-alias-border-inverted2': 'rgba(194, 226, 255, 0.12)',
      '--dsw-alias-border-l1': 'rgba(194, 226, 255, 0.08)',
      '--dsw-alias-border-l2-darkmode-thin': 'rgba(194, 226, 255, 0.09)',
      '--dsw-alias-border-l2': 'rgba(194, 226, 255, 0.14)',
      '--dsw-alias-border-l3': 'rgba(194, 226, 255, 0.20)',
      '--dsw-alias-border-l4': 'rgba(194, 226, 255, 0.28)',
      '--dsw-alias-border-selected': '#8acaff',
      '--dsw-alias-brand-primary': '#edf6ff',
      '--dsw-alias-brand-primary-invert': '#0d151e',
      '--dsw-alias-brand-primary-new-colorprimary-new-color': '#8acaff',
      '--dsw-alias-brand-text': '#edf6ff',
      '--dsw-alias-button-primary-fill': '#e8f3ff',
      '--dsw-alias-button-primary-hover': '#ffffff',
      '--dsw-alias-button-primary-dimmed': '#30475a',
      '--dsw-alias-button-info-fill': '#8acaff',
      '--dsw-alias-button-info-hover': '#a9d9ff',
      '--dsw-alias-button-contrast-fill': '#e8f3ff',
      '--dsw-alias-button-elevated-fill': '#1e3040',
      '--dsw-alias-button-floating-fill': '#1a2b3a',
      '--dsw-alias-button-floating-hover': '#243b4d',
      '--dsw-alias-button-ghost-active-fill': '#203646',
      '--dsw-alias-button-ghost-active-hover': '#294558',
      '--dsw-alias-button-ghost-active-border': '#45677f',
      '--dsw-alias-button-tool-bar-fill': 'rgba(37, 59, 77, 0.72)',
      '--dsw-alias-button-tool-bar-hover': 'rgba(49, 78, 100, 0.78)',
      '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(10, 20, 30, 0.4)',
      '--dsw-alias-interactive-bg-hover': 'rgba(192, 226, 255, 0.08)',
      '--dsw-alias-interactive-bg-active': 'rgba(192, 226, 255, 0.14)',
      '--dsw-alias-interactive-bg-hover-solid': '#21384a',
      '--dsw-alias-interactive-bg-hover-accent': 'rgba(126, 198, 255, 0.2)',
      '--dsw-alias-interactive-bg-hover-danger': 'rgba(255, 134, 134, 0.14)',
      '--dsw-alias-label-primary': '#edf5fd',
      '--dsw-alias-label-primary-dimmed': '#f7fbff',
      '--dsw-alias-label-primary-bluish': '#eef8ff',
      '--dsw-alias-label-primary-foreground': '#0c141c',
      '--dsw-alias-label-primary-inverted': '#0f1720',
      '--dsw-alias-label-secondary': '#afc3d5',
      '--dsw-alias-label-tertiary': '#8fa6ba',
      '--dsw-alias-label-caption': '#7e95aa',
      '--dsw-alias-label-dimmed': '#3d5062',
      '--dsw-alias-label-on-color': '#ffffff',
      '--dsw-alias-label-shimmer': 'rgba(210, 236, 255, 0.32)',
      '--dsw-alias-label-deep-diving': '#8ab6e8',
      '--dsw-alias-label-deep-diving-shimmer': '#c0e1ff',
      '--dsw-alias-menu-icon': '#d4e4f3',
      '--dsw-alias-link': '#8fd0ff',
      '--dsw-alias-state-business-primary': '#84c9ff',
      '--dsw-alias-state-business-tertiary': '#1b3853',
      '--dsw-alias-state-success-primary': '#73d7b4',
      '--dsw-alias-state-success-secondary': '#9ae6cb',
      '--dsw-alias-state-success-tertiary': '#143a34',
      '--dsw-alias-state-warn-primary': '#f0b86d',
      '--dsw-alias-state-warn-secondary': '#f8cc90',
      '--dsw-alias-state-warn-tertiary': '#423222',
      '--dsw-alias-state-warn-label': '#f5c581',
      '--dsw-alias-state-error-primary': '#ff8a8a',
      '--dsw-alias-state-error-secondary': '#ffadad',
      '--dsw-alias-state-idle-primary': '#5d7285',
      '--dsw-alias-state-done-primary': '#98caff',
      '--dsw-alias-chart-messages': '#84c9ff',
      '--dsw-alias-chart-system': '#91a9bd',
      '--dsw-alias-chart-tools': '#c4a8ff',
      '--dsw-alias-card-fill': '#131e29',
      '--dsw-alias-card-fill-hover': '#1a2a38',
      '--dsw-alias-card-tile-fill': 'rgba(226, 243, 255, 0.045)',
      '--dsw-alias-markdown-code-block': '#0b131c',
      '--dsw-alias-markdown-code-block-banner': '#121e29',
      '--dsw-alias-markdown-code-segment-selected': '#223748',
      '--dsw-alias-markdown-code-segment-unselected': '#101a24',
      '--dsw-alias-markdown-inline-code': '#1c2e3d',
      '--dsw-alias-markdown-placeholder': '#172530',
      '--dsw-alias-markdown-tag': '#1d3141',
      '--dsw-alias-markdown-citation': '#1a3045',
      '--dsw-alias-hovercard-bg': '#1a2c3b',
      '--dsw-alias-hovercard-label-primary': '#eff8ff',
      '--dsw-alias-hovercard-label-secondary': '#b0c6d8',
      '--dsw-alias-hovercard-label-tertiary': '#859db1',
      '--dsw-alias-hovercard-state-done': '#98caff',
      '--dsw-alias-hovercard-state-error': '#ff9d9d',
      '--dsw-alias-toast-bg': '#203545',
      '--dsw-alias-toast-label': '#eff8ff',
      '--dsw-alias-toast-action': '#8fd0ff',
      '--dsw-alias-tooltip-bg': '#293f51',
      '--dsw-alias-tooltip-label': '#eff8ff',
      '--dsw-alias-tooltip-key-bg': '#39556a',
      '--dsw-alias-scrollbar-bg-l1': '#324a5d',
      '--dsw-alias-scrollbar-bg-l2': '#3d596e',
      '--dsw-alias-scrollbar-hover-l1': '#4b6c84',
      '--dsw-alias-scrollbar-hover-l2': '#587d96',
      '--dsw-alias-switch-thumb': '#f4faff',
      '--dsw-alias-turn-trigger-bg': '#162430',
      '--dsw-alias-turn-trigger-bg-hover': '#1f3343',
      '--dsw-alias-trajectory-accent': '#84c9ff',
      '--dsw-alias-illustration-background': '#172631',
      '--dsw-alias-illustration-backing': '#243b4d',
      '--dsw-alias-illustration-detail': '#49657b',
      '--dsw-alias-illustration-inset': '#172631',
      '--dsw-alias-illustration-shadow': '#172631',
      '--dsw-alias-illustration-surface': '#1e3344',
      '--dsw-alias-appearance-selected-fill': '#20394a',
      '--dsw-alias-appearance-selected-border': '#8acaff',
      '--dsw-specific-bubble': '#1c3345',
      '--dsw-specific-bubble-highlight': '#2b4d65',
      '--dsw-specific-file-upload-track': 'rgba(193, 226, 255, 0.09)',
      '--dsw-specific-guide-hero': '#14232f',
      '--dsw-specific-sidebar-right-flash': '#edf6ff',
      '--dsw-specific-input-major': '#121e2a',
      '--dsw-specific-login-input': '#121e2a',
      '--dsw-specific-selector': '#121e2a',
      '--dsw-specific-sidebar-fill': '#0a1118',
      '--dsw-specific-sidebar-nav-item-active': '#152533',
      '--dsw-specific-sidebar-nav-item-active-accent': '#1c3040',
      '--dsw-specific-tip': '#182a38',
      '--dsw-menu-surface-fill': 'rgba(17, 29, 40, 0.97)',
      '--dsw-alias-menu-group-header-fill': 'rgba(14, 24, 34, 0.98)',
      '--dsw-specific-menu': 'rgba(15, 25, 35, 0.98)',
      '--dsw-elevation-stroke-color': 'rgba(170, 215, 255, 0.13)',
      '--dsw-font-family': '"Segoe UI Variable", "Segoe UI", Inter, system-ui, -apple-system, sans-serif',
      '--ds-font-family-code': '"Cascadia Code", "JetBrains Mono", Consolas, "Courier New", monospace',
      '--dsw-focus-ring-color': '#a1d9ff',
    }

    const GLOBAL_CSS = `
      body[data-ds-dark-theme] {
        background-color: var(--dsw-alias-bg-base);
        font-feature-settings: "cv11" 1, "ss01" 1;
      }
      body[data-ds-dark-theme] ::selection {
        background: rgba(126, 198, 255, 0.30);
        color: var(--dsw-alias-label-primary);
      }
      .adz-snow {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        pointer-events: none;
        z-index: 40;
      }
      .adz-hero-mark {
        display: inline-flex;
        transform-origin: 50% 50%;
        animation: adz-hero-sway 8s ease-in-out infinite;
      }
      @keyframes adz-hero-sway {
        0%, 100% { transform: rotate(-4deg) translateY(0); }
        50% { transform: rotate(4deg) translateY(-3px); }
      }
      @keyframes adz-snow-arrive {
        0% { opacity: 0; transform: translate3d(0, 13px, 0); }
        100% { opacity: 1; transform: translate3d(0, 0, 0); }
      }
      @keyframes adz-gust-arrive {
        0% { opacity: 0; transform: translate3d(18px, 7px, 0) scale(0.985); }
        100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
      }
      @keyframes adz-caret-breathe {
        0%, 48% { opacity: 1; }
        52%, 100% { opacity: 0.15; }
      }
      :where([data-chat-flow]) > :where([data-chat-flow-key]) {
        animation: adz-snow-arrive 460ms cubic-bezier(0.2, 0.72, 0.2, 1) both;
      }
      :where([data-chat-flow]) > :where([data-chat-flow-kind="user"]) {
        animation: adz-gust-arrive 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
      }
      :where([data-streaming="true"]) > p:last-child::after {
        content: "";
        display: inline-block;
        width: 2px;
        height: 1em;
        margin-left: 3px;
        border-radius: 1px;
        vertical-align: -0.12em;
        background: var(--dsw-alias-state-business-primary);
        animation: adz-caret-breathe 1.05s steps(2, jump-none) infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        .adz-hero-mark { animation: none; }
        :where([data-chat-flow]) > :where([data-chat-flow-key]) { animation: none; }
        :where([data-streaming="true"]) > p:last-child::after { animation: none; opacity: 0.65; }
      }
      .adz-brand {
        display: inline-flex;
        align-items: baseline;
        gap: 5px;
        min-width: 0;
        white-space: nowrap;
      }
      .adz-brand-title {
        font-family: "Segoe UI Variable Display", "Segoe UI", Inter, system-ui, sans-serif;
        font-size: 20px;
        line-height: 1;
        font-weight: 550;
        letter-spacing: -0.035em;
        color: var(--dsw-alias-label-primary);
      }
      .adz-brand-for {
        font-size: 10.5px;
        letter-spacing: 0.01em;
        color: var(--dsw-alias-label-tertiary);
      }
      .adz-mark-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
      }
      .adz-dock {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 24px;
        padding: 4px 10px 1px;
        box-sizing: border-box;
        color: var(--dsw-alias-label-tertiary);
        font-size: 11.5px;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
      }
      .adz-dock-main {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .adz-signal {
        display: inline-flex;
        align-items: flex-end;
        justify-content: center;
        gap: 2px;
        width: 13px;
        height: 13px;
        flex: none;
        color: var(--dsw-alias-label-tertiary);
      }
      .adz-signal span {
        display: block;
        width: 2px;
        border-radius: 1px;
        background: currentColor;
      }
      .adz-signal.is-online { color: var(--dsw-alias-state-success-primary); }
      .adz-signal.is-offline { color: var(--dsw-alias-state-error-primary); }
      .adz-dock-badge {
        color: var(--dsw-alias-label-secondary);
        font-weight: 500;
        letter-spacing: 0.02em;
      }
      .adz-dock-sep {
        width: 1px;
        height: 10px;
        background: var(--dsw-alias-border-l2);
      }
      .adz-dock-mode {
        padding: 1px 6px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 999px;
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        letter-spacing: 0.02em;
      }
      .adz-menu-row {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-height: 32px;
        padding: 4px 8px;
        box-sizing: border-box;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 12px;
        text-align: left;
        cursor: pointer;
      }
      .adz-menu-row:hover:not(:disabled) {
        background: var(--dsw-alias-interactive-bg-hover);
      }
      .adz-menu-row:focus-visible,
      .adz-switch-row:focus-visible,
      .adz-link-button:focus-visible,
      .adz-primary-button:focus-visible,
      .adz-segment button:focus-visible {
        outline: 2px solid var(--dsw-alias-state-business-primary);
        outline-offset: 2px;
      }
      .adz-menu-row:disabled { opacity: 0.55; cursor: default; }
      .adz-menu-row-title { flex: 0 0 auto; min-width: 0; max-width: 55%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .adz-menu-row-state {
        flex: 1 1 0;
        min-width: 0;
        max-width: 58%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
        color: var(--dsw-alias-label-tertiary);
        font-size: 11.5px;
      }
      .adz-menu-row-chevron { color: var(--dsw-alias-label-tertiary); flex: none; }
      .adz-pane {
        display: flex;
        flex-direction: column;
        width: 100%;
        box-sizing: border-box;
        padding: 8px 9px 8px;
        border-radius: 12px;
        background:
          radial-gradient(120% 70% at 12% 0%, rgba(124, 196, 255, 0.12), transparent 62%),
          linear-gradient(180deg, rgba(160, 213, 255, 0.055), transparent 100%);
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        line-height: 1.4;
      }
      .adz-pane-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
      }
      .adz-pane-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        color: var(--dsw-alias-label-primary);
        font-size: 12.5px;
        white-space: nowrap;
        font-weight: 560;
        letter-spacing: -0.01em;
      }
      .adz-pane-season {
        flex: none;
        padding: 1px 6px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 999px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 9px;
        white-space: nowrap;
        font-weight: 500;
        letter-spacing: 0.07em;
        text-transform: uppercase;
      }
      .adz-role { display: flex; flex-direction: column; }
      .adz-role-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        margin: 0 2px 3px;
      }
      .adz-role-label {
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        font-weight: 500;
        letter-spacing: 0.01em;
      }
      .adz-role-meta {
        color: var(--dsw-alias-label-caption);
        font-size: 9.5px;
        letter-spacing: 0.015em;
        text-align: right;
        white-space: nowrap;
      }
      .adz-flow {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 13px;
        margin: 1px 2px 0;
        color: var(--dsw-alias-label-caption);
      }
      .adz-flow-rule {
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--dsw-alias-border-l2));
      }
      .adz-flow-rule:last-child {
        background: linear-gradient(90deg, var(--dsw-alias-border-l2), transparent);
      }
      .adz-flow-mark {
        width: 6px;
        height: 6px;
        box-sizing: border-box;
        border-right: 1px solid var(--dsw-alias-label-tertiary);
        border-bottom: 1px solid var(--dsw-alias-label-tertiary);
        transform: translateY(-1.5px) rotate(45deg);
      }
      .adz-pane-section {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .adz-section-label {
        display: block;
        margin: 0 2px 4px;
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        font-weight: 500;
        letter-spacing: 0.01em;
      }
      .adz-select {
        width: 100%;
        min-height: 30px;
        box-sizing: border-box;
        padding: 4px 28px 4px 9px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 9px;
        background-color: var(--dsw-alias-bg-layer-1);
        background-image: linear-gradient(45deg, transparent 50%, var(--dsw-alias-label-tertiary) 50%), linear-gradient(135deg, var(--dsw-alias-label-tertiary) 50%, transparent 50%);
        background-position: calc(100% - 14px) 50%, calc(100% - 10px) 50%;
        background-size: 4px 4px, 4px 4px;
        background-repeat: no-repeat;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 12px;
        font-weight: 500;
        line-height: 1.35;
        color-scheme: dark;
        appearance: none;
        outline: none;
        transition: border-color 120ms ease, background-color 120ms ease;
      }
      .adz-pane .adz-select { background-color: var(--dsw-alias-bg-base); }
      .adz-select:hover:not(:disabled) { border-color: var(--dsw-alias-border-l3); background-color: var(--dsw-alias-bg-layer-2); }
      .adz-select:focus-visible { border-color: var(--dsw-alias-border-selected); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-border-selected) 28%, transparent); }
      .adz-select:disabled { opacity: 0.6; }
      .adz-pane-note { margin: 4px 2px 0; color: var(--dsw-alias-label-tertiary); font-size: 10.5px; line-height: 1.42; }
      .adz-pane-error {
        margin: 0;
        padding: 6px 7px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 35%, transparent);
        border-radius: 6px;
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
        color: var(--dsw-alias-state-error-primary);
        font-size: 11px;
      }
      .adz-segment {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 2px;
        padding: 3px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 11px;
        background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent);
      }
      .adz-segment button {
        min-height: 24px;
        padding: 2px 3px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-tertiary);
        font: inherit;
        font-size: 11px;
        cursor: pointer;
      }
      .adz-segment button:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }
      .adz-segment button[aria-pressed="true"] {
        background: var(--dsw-alias-interactive-bg-active);
        box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2);
        color: var(--dsw-alias-label-primary);
        font-weight: 550;
      }
      .adz-segment button:disabled { opacity: 0.55; }
      .adz-switch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        width: 100%;
        min-height: 26px;
        padding: 1px 0;
        box-sizing: border-box;
        border: 0;
        border-radius: 5px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 11.5px;
        text-align: left;
        cursor: pointer;
      }
      .adz-switch-row:disabled { opacity: 0.55; cursor: default; }
      .adz-switch {
        display: inline-block;
        position: relative;
        width: 30px;
        height: 17px;
        flex: none;
        border-radius: 999px;
        background: var(--dsw-alias-button-primary-dimmed);
        transition: background 120ms ease;
      }
      .adz-switch::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background: var(--dsw-alias-label-secondary);
        transition: transform 120ms ease, background 120ms ease;
      }
      .adz-switch.is-on { background: var(--dsw-alias-state-business-primary); }
      .adz-switch.is-on::after { transform: translateX(13px); background: #ffffff; }
      .adz-pane > .adz-state-line { margin-top: 7px; padding-top: 7px; }
      .adz-pane > .adz-pane-error, .adz-pane > .adz-pane-note { margin-top: 6px; }
      .adz-pane .adz-caution { margin: 4px 2px 0; }
      .adz-state-line {
        display: flex;
        align-items: center;
        gap: 7px;
        padding-top: 8px;
        border-top: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-tertiary);
        font-size: 11.5px;
        line-height: 1.4;
      }
      .adz-state-line strong { color: var(--dsw-alias-label-secondary); font-weight: 550; }
      .adz-link-button {
        display: inline-flex;
        align-items: center;
        min-height: 22px;
        margin: -2px -4px;
        padding: 2px 4px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--dsw-alias-link);
        font: inherit;
        font-size: inherit;
        cursor: pointer;
      }
      .adz-link-button:hover { color: var(--dsw-alias-label-primary); }
      .adz-link-button:disabled { opacity: 0.5; cursor: default; }
      .adz-settings {
        box-sizing: border-box;
        width: 100%;
        max-width: 780px;
        margin: 0 auto;
        padding: 26px 28px 72px;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.5;
      }
      .adz-settings-head { display: flex; align-items: center; gap: 12px; margin-bottom: 5px; }
      .adz-saved-badge {
        display: inline-flex;
        align-items: center;
        flex: none;
        margin-left: auto;
        padding: 3px 8px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 999px;
        color: var(--dsw-alias-label-tertiary);
        font-size: 11px;
        line-height: 1.35;
        white-space: nowrap;
      }
      .adz-settings-feedback { margin: -14px 0 16px; font-size: 11.5px; line-height: 1.4; color: var(--dsw-alias-state-success-primary); }
      .adz-settings-feedback.is-error { color: var(--dsw-alias-state-error-primary); }
      .adz-settings-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 21px; line-height: 1.2; font-weight: 560; letter-spacing: -0.025em; }
      .adz-settings-sub { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
      .adz-settings-lede { margin: 0 0 25px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
      .adz-settings-section { margin: 25px 0 9px; color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 560; letter-spacing: -0.01em; }
      .adz-settings-hint { margin: -3px 0 9px; color: var(--dsw-alias-label-tertiary); font-size: 12.5px; }
      .adz-card {
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-card-fill);
      }
      .adz-card-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 22px;
        padding: 14px 16px;
      }
      .adz-card-row + .adz-card-row { border-top: 1px solid var(--dsw-alias-border-l1); }
      .adz-card-copy { min-width: 0; flex: 1; }
      .adz-card-title { margin: 0 0 2px; color: var(--dsw-alias-label-primary); font-size: 13px; font-weight: 550; }
      .adz-card-desc { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.45; }
      .adz-card-select { width: min(245px, 44%); flex: none; }
      .adz-card-select .adz-select { min-height: 31px; }
      .adz-settings .adz-segment { max-width: 390px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
      .adz-strategy-row { display: flex; align-items: center; justify-content: space-between; gap: 22px; padding: 14px 16px; }
      .adz-strategy-row .adz-segment { flex: 1; }
      .adz-access-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 22px; padding: 14px 16px; }
      .adz-access-row .adz-switch-row { width: auto; flex: none; gap: 9px; padding-top: 1px; }
      .adz-caution { margin: 2px 0 0; color: var(--dsw-alias-state-warn-label); font-size: 11.5px; line-height: 1.45; }
      .adz-bridge-card { padding: 14px 16px; }
      .adz-bridge-line { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; }
      .adz-bridge-status { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .adz-bridge-meta { display: flex; flex-wrap: wrap; gap: 15px; margin-top: 11px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
      .adz-bridge-meta strong { color: var(--dsw-alias-label-secondary); font-weight: 550; }
      .adz-bridge-url { margin-top: 9px; color: var(--dsw-alias-label-caption); font-size: 11px; font-family: var(--ds-font-family-code); overflow-wrap: anywhere; }
      .adz-primary-button {
        min-height: 29px;
        padding: 4px 11px;
        border: 1px solid var(--dsw-alias-border-l3);
        border-radius: 7px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 11.5px;
        cursor: pointer;
      }
      .adz-primary-button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-3); }
      .adz-primary-button:disabled { opacity: 0.55; cursor: default; }
      @media (max-width: 620px) {
        .adz-settings { padding: 18px 16px 56px; }
        .adz-card-row, .adz-strategy-row, .adz-access-row { flex-direction: column; align-items: stretch; gap: 10px; }
        .adz-card-select { width: 100%; }
        .adz-access-row .adz-switch-row { align-self: flex-start; }
      }
    `

    function makeGradientId(prefix) {
      if (typeof React.useId === 'function') {
        return prefix + '-' + React.useId().replace(/[^a-zA-Z0-9_-]/g, '')
      }
      return prefix + '-gradient'
    }

    function AdzMark({ size = 22 }) {
      const rawId = makeGradientId('adz-brand')
      const blade = 'M18 2.5 20 14.7 18 18 16 14.7Z'
      return h('svg', {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        fill: 'none',
        'aria-hidden': 'true',
        style: { display: 'block', flex: 'none' },
      },
      h('defs', null,
        h('linearGradient', { id: rawId, x1: '5', y1: '31', x2: '31', y2: '5', gradientUnits: 'userSpaceOnUse' },
          h('stop', { stopColor: '#79d8ff' }),
          h('stop', { offset: '0.45', stopColor: '#a6adff' }),
          h('stop', { offset: '0.8', stopColor: '#74e3d0' }),
          h('stop', { offset: '1', stopColor: '#e8faff' }),
        ),
      ),
      h('g', { fill: `url(#${rawId})` },
        [0, 60, 120].map(angle => h('path', {
          key: angle,
          d: blade,
          transform: `rotate(${angle} 18 18)`,
        })),
      ),
      h('path', {
        fill: '#f4fbff',
        fillOpacity: '0.94',
        d: 'M18 12.3 19.65 16.35 23.7 18 19.65 19.65 18 23.7 16.35 19.65 12.3 18 16.35 16.35Z',
      }))
    }

    function BrandMark({ size = 26 }) {
      return h('span', { className: 'adz-mark-wrap' }, h(AdzMark, { size }))
    }

    function HeroMark({ size = 26 }) {
      return h('span', { className: 'adz-hero-mark' }, h(AdzMark, { size: Math.round(size * 1.3) }))
    }

    function BrandName({ t }) {
      return h('span', { className: 'adz-brand' },
        h('span', { className: 'adz-brand-title' }, t('brand.title')),
        h('span', { className: 'adz-brand-for' }, t('brand.for')),
      )
    }

    function Skin() {
      return h(React.Fragment, null,
        h('style', { 'data-adz-skin': '1' }, GLOBAL_CSS),
        h(WinterSnow),
      )
    }

    function WinterSnow() {
      const canvasRef = useRef(null)
      useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas || typeof canvas.getContext !== 'function') return undefined
        const ctx = canvas.getContext('2d')
        if (!ctx) return undefined
        const reduced = typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const tones = ['#eaf7ff', '#cbe8ff', '#b7d9ff', '#dbeaff']
        let width = 1
        let height = 1
        let flakes = []
        let raf = 0
        let lastTime = 0

        const paint = (flake) => {
          ctx.save()
          ctx.translate(flake.x, flake.y)
          ctx.rotate(flake.rotation)
          ctx.globalAlpha = flake.alpha
          ctx.fillStyle = flake.color
          ctx.strokeStyle = flake.color
          if (flake.crystal) {
            ctx.lineWidth = 0.8
            ctx.lineCap = 'round'
            for (let arm = 0; arm < 6; arm++) {
              ctx.rotate(Math.PI / 3)
              ctx.beginPath()
              ctx.moveTo(0, 0)
              ctx.lineTo(0, -flake.r * 2.3)
              ctx.stroke()
              if (flake.r > 2.7) {
                ctx.beginPath()
                ctx.moveTo(0, -flake.r * 1.45)
                ctx.lineTo(-flake.r * 0.55, -flake.r * 1.95)
                ctx.moveTo(0, -flake.r * 1.45)
                ctx.lineTo(flake.r * 0.55, -flake.r * 1.95)
                ctx.stroke()
              }
            }
          } else {
            ctx.beginPath()
            ctx.ellipse(0, 0, flake.r, flake.r * 0.78, 0, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }

        const draw = (time) => {
          const dt = lastTime === 0 ? 0 : Math.min(0.05, (time - lastTime) / 1000)
          lastTime = time
          ctx.clearRect(0, 0, width, height)
          for (const flake of flakes) {
            flake.y += flake.speed * dt
            flake.x += (flake.drift + Math.sin((time / 1000) * flake.swayRate + flake.phase) * flake.sway) * 0.55 * dt
            flake.rotation += flake.spin * dt
            if (flake.y > height + 18) {
              flake.y = -18
              flake.x = Math.random() * width
            }
            if (flake.x < -28) flake.x = width + 28
            else if (flake.x > width + 28) flake.x = -28
            paint(flake)
          }
        }

        const loop = (time) => {
          draw(time)
          raf = window.requestAnimationFrame(loop)
        }

        const reset = () => {
          width = Math.max(1, window.innerWidth)
          height = Math.max(1, window.innerHeight)
          const dpr = Math.min(2, window.devicePixelRatio || 1)
          canvas.width = Math.round(width * dpr)
          canvas.height = Math.round(height * dpr)
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          const count = Math.max(28, Math.min(84, Math.round((width * height) / 26_000)))
          flakes = Array.from({ length: count }, (_, index) => {
            const crystal = index % 5 === 0
            return {
              x: Math.random() * width,
              y: Math.random() * height,
              r: crystal ? 2.1 + Math.random() * 1.8 : 0.55 + Math.pow(Math.random(), 2) * 1.9,
              speed: crystal ? 9 + Math.random() * 16 : 12 + Math.random() * 24,
              drift: -5 + Math.random() * 14,
              sway: 5 + Math.random() * 19,
              swayRate: 0.35 + Math.random() * 0.65,
              phase: Math.random() * Math.PI * 2,
              spin: (Math.random() * 2 - 1) * 0.3,
              rotation: Math.random() * Math.PI * 2,
              alpha: crystal ? 0.26 + Math.random() * 0.22 : 0.22 + Math.random() * 0.46,
              color: tones[Math.floor(Math.random() * tones.length)],
              crystal,
            }
          })
          lastTime = 0
          if (reduced) draw(0)
        }

        reset()
        window.addEventListener('resize', reset)
        if (!reduced) raf = window.requestAnimationFrame(loop)
        return () => {
          window.cancelAnimationFrame(raf)
          window.removeEventListener('resize', reset)
        }
      }, [])
      return h('canvas', { ref: canvasRef, className: 'adz-snow', 'aria-hidden': 'true' })
    }

    function createStore() {
      let state = { status: null, error: null, loading: true, saving: false }
      const listeners = new Set()
      let sequence = 0
      let refs = 0
      let timer = null
      let inFlight = null
      const emit = () => { for (const listener of listeners) listener(state) }
      const setState = (patch) => { state = { ...state, ...patch }; emit() }

      const read = async (refresh = false, quiet = false) => {
        if (inFlight && !refresh) return inFlight
        const my = ++sequence
        if (!quiet) setState({ loading: true })
        const task = (async () => {
          try {
            const response = await fetch(`${API}/status${refresh ? '?refresh=1' : ''}`, {
              method: 'GET',
              credentials: 'same-origin',
              headers: { accept: 'application/json' },
            })
            const payload = await response.json().catch(() => ({}))
            if (!response.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${response.status}`)
            if (my === sequence) setState({ status: payload, error: null, loading: false })
            return payload
          } catch (error) {
            if (my === sequence) setState({
              status: state.status,
              error: error?.message || String(error),
              loading: false,
            })
            return null
          } finally {
            if (my === sequence) inFlight = null
          }
        })()
        inFlight = task
        return task
      }

      const save = async (patch) => {
        setState({ saving: true })
        try {
          const response = await fetch(`${API}/config`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { accept: 'application/json', 'content-type': 'application/json' },
            body: JSON.stringify(patch),
          })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${response.status}`)
          setState({ status: payload, error: null, saving: false })
          return payload
        } catch (error) {
          setState({ saving: false })
          throw error
        }
      }

      const refresh = async () => {
        // The refresh route forces an `agy models` and login-state reread.
        setState({ loading: true })
        try {
          const response = await fetch(`${API}/refresh`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { accept: 'application/json' },
          })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok || payload.ok === false) throw new Error(payload.error || `HTTP ${response.status}`)
          setState({ status: payload, error: null, loading: false })
          return payload
        } catch (error) {
          setState({ error: error?.message || String(error), loading: false })
          return null
        }
      }

      const subscribe = (listener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      }

      const mount = () => {
        refs += 1
        if (refs === 1) {
          void read(false, state.status !== null)
          timer = window.setInterval(() => { void read(false, true) }, 20_000)
        }
      }
      const unmount = () => {
        refs = Math.max(0, refs - 1)
        if (refs === 0 && timer !== null) {
          window.clearInterval(timer)
          timer = null
        }
      }

      return {
        getSnapshot: () => state,
        subscribe,
        mount,
        unmount,
        read,
        refresh,
        save,
      }
    }

    function useAdzStore(store) {
      const [snapshot, setSnapshot] = useState(() => store.getSnapshot())
      useEffect(() => {
        const unsubscribe = store.subscribe(setSnapshot)
        store.mount()
        return () => {
          unsubscribe()
          store.unmount()
        }
      }, [store])
      return snapshot
    }

    function strategyLabel(t, strategy) {
      if (strategy === 'swarm') return t('menu.swarm')
      if (strategy === 'single') return t('menu.single')
      return t('menu.orchestrator')
    }

    function statusSummary(t, status) {
      if (!status) return t('menu.loading')
      if (!status.gateway?.online) return t('menu.offline')
      return `${status.config.orchestratorName || status.config.orchestrator} → ${status.config.executorName || status.config.executor}`
    }

    function AdzSignal({ state = 'idle' }) {
      const bars = state === 'online' ? [4, 7, 11] : state === 'offline' ? [11, 7, 4] : [4, 7, 4]
      const tone = state === 'online' ? ' is-online' : state === 'offline' ? ' is-offline' : ''
      return h('span', { className: 'adz-signal' + tone, 'aria-hidden': 'true' },
        bars.map((height, index) => h('span', { key: index, style: { height: `${height}px` } })),
      )
    }

    function AdzDock({ store, t }) {
      const snap = useAdzStore(store)
      const status = snap.status
      const online = status?.gateway?.online === true
      let body
      if (!status && snap.error) body = `${t('dock.offline')}`
      else if (!status) body = t('dock.connecting')
      else if (!online) body = `${t('dock.offline')} · ${status.gateway?.detail || ''}`.trim()
      else body = `${status.config.orchestratorName} → ${status.config.executorName}`
      return h('div', { className: 'adz-dock', 'data-adz-dock': '1', title: t('dock.configure') },
        h('span', { className: 'adz-dock-main' },
          h(AdzSignal, { state: online ? 'online' : status ? 'offline' : 'idle' }),
          h('span', { className: 'adz-dock-badge' }, t('dock.ready')),
          h('span', { className: 'adz-dock-sep', 'aria-hidden': 'true' }),
          h('span', null, body),
        ),
        status?.gateway?.online ? h('span', { className: 'adz-dock-mode' }, `${strategyLabel(t, status.config.strategy)}${t('dock.defaultSuffix')}`) : null,
      )
    }

    function AdzMenuOption({ store, t, openPane, locked }) {
      const snap = useAdzStore(store)
      const status = snap.status
      return h('button', {
        type: 'button',
        role: 'menuitem',
        className: 'adz-menu-row',
        'data-model-menu-pane': 'aditzeb',
        'aria-haspopup': 'dialog',
        disabled: locked,
        onClick: () => openPane({ key: 'aditzeb', title: t('menu.title') }),
      },
      h(AdzMark, { size: 15 }),
      h('span', { className: 'adz-menu-row-title' }, t('menu.row')),
      h('span', { className: 'adz-menu-row-state' }, statusSummary(t, status)),
      h('svg', { className: 'adz-menu-row-chevron', width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': 'true' },
        h('path', { d: 'm4.5 2.5 3.5 3.5-3.5 3.5', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      ))
    }

    function useSave(store, reportFailure, t) {
      const [busy, setBusy] = useState(false)
      const [notice, setNotice] = useState('')
      const save = async (patch) => {
        if (busy) return
        setBusy(true)
        setNotice('')
        try {
          await store.save(patch)
          setNotice(t('save.saved'))
          window.setTimeout(() => setNotice(''), 1800)
          // Saving recomposes the plugin row. Refresh the sign-in state after
          // the new Host activation has finished its cheap status check.
          window.setTimeout(() => { void store.read(false, true) }, 2200)
        } catch (error) {
          const message = `${t('error.save')}: ${error?.message || String(error)}`
          setNotice(message)
          if (reportFailure) reportFailure(message)
        } finally {
          setBusy(false)
        }
      }
      return { busy, notice, save }
    }

    function AdzSwitchRow({ checked, onChange, label, text, disabled }) {
      return h('button', {
        type: 'button',
        className: 'adz-switch-row',
        role: 'switch',
        'aria-checked': checked ? 'true' : 'false',
        'aria-label': label,
        disabled,
        onClick: () => onChange(!checked),
      },
      h('span', null, text),
      h('span', { className: checked ? 'adz-switch is-on' : 'adz-switch', 'aria-hidden': 'true' }))
    }

    function AdzSelect({ id, value, onChange, options, label, disabled, autoFocus }) {
      return h('select', {
        id,
        className: 'adz-select',
        value,
        'aria-label': label,
        disabled,
        autoFocus: autoFocus === true,
        onChange: event => onChange(event.target.value),
      }, options.map(option => h('option', { key: option.id, value: option.id }, option.name)))
    }

    function StrategySegment({ value, onChange, t, disabled }) {
      const kinds = ['single', 'orchestrator', 'swarm']
      return h('div', { className: 'adz-segment', role: 'group', 'aria-label': t('option.strategy') },
        kinds.map(kind => h('button', {
          key: kind,
          type: 'button',
          'aria-pressed': value === kind ? 'true' : 'false',
          disabled,
          onClick: () => { if (value !== kind) onChange(kind) },
        }, strategyLabel(t, kind))),
      )
    }

    function BridgeState({ status, snap, active, busy, onRefresh, t, compact }) {
      const online = status?.gateway?.online === true
      const signalState = online ? 'online' : status ? 'offline' : 'idle'
      const count = status?.models?.length ?? 0
      const signedText = status?.agy?.signedIn === true
        ? t('bridge.signedIn')
        : status?.agy?.signedIn === false ? t('bridge.signedOut') : t('bridge.unknown')
      if (compact) {
        return h('div', { className: 'adz-state-line', 'data-adz-status': online ? 'online' : 'offline' },
          h(AdzSignal, { state: signalState }),
          h('span', null,
            online
              ? h(React.Fragment, null, h('strong', null, `${count} ${t('bridge.models')}`), ` · ${signedText}`)
              : (snap.error || status?.gateway?.detail || t('bridge.unavailable')),
          ),
          h('span', { style: { flex: 1 } }),
          h('button', { type: 'button', className: 'adz-link-button', disabled: busy || active, onClick: onRefresh },
            active ? t('bridge.refreshing') : t('bridge.refresh')),
        )
      }
      return h('div', { className: 'adz-bridge-card' },
        h('div', { className: 'adz-bridge-line' },
          h('div', { className: 'adz-bridge-status' },
            h(AdzSignal, { state: signalState }),
            h('strong', { style: { color: 'var(--dsw-alias-label-primary)', fontWeight: 550 } }, `${t('bridge.gateway')} · ${online ? t('bridge.gateway.online') : status ? t('bridge.gateway.offline') : t('bridge.gateway.checking')}`),
            h('span', null, online ? `· ${count} ${t('bridge.models')}` : (status?.gateway?.detail || '')),
          ),
          h('button', { type: 'button', className: 'adz-primary-button', disabled: busy || active, onClick: onRefresh },
            active ? t('bridge.refreshing') : t('bridge.refresh')),
        ),
        h('div', { className: 'adz-bridge-meta' },
          h('span', null, `${t('bridge.account')}: `, h('strong', null, signedText)),
          h('span', null, `${t('bridge.source')}: `, h('strong', null, status?.modelSource === 'agy models' ? t('bridge.discovered') : t('bridge.fallback'))),
        ),
        h('div', { className: 'adz-bridge-url' }, status?.gateway?.url || 'http://127.0.0.1:24180'),
        !online ? h('p', { className: 'adz-pane-error', style: { marginTop: 10 } }, snap.error || status?.gateway?.detail || t('bridge.unavailable')) : null,
      )
    }

    function AdzPane({ store, t, locked, reportFailure }) {
      const snap = useAdzStore(store)
      const status = snap.status
      const { busy, notice, save } = useSave(store, reportFailure, t)
      const [active, setActive] = useState(false)
      const refresh = async () => {
        if (active) return
        setActive(true)
        await store.refresh()
        setActive(false)
      }
      const head = h('div', { className: 'adz-pane-head' },
        h('span', { className: 'adz-pane-title' }, h(AdzMark, { size: 15 }), h('span', null, t('menu.title'))),
        h('span', { className: 'adz-pane-season' }, t('pane.badge')),
      )
      if (!status) {
        return h('div', { className: 'adz-pane', 'data-adz-pane': 'aditzeb' },
          head,
          h('p', { className: snap.error ? 'adz-pane-error' : 'adz-pane-note' }, snap.error || t('pane.loading')),
          snap.error ? h('button', { type: 'button', className: 'adz-link-button', onClick: refresh, disabled: active }, active ? t('bridge.refreshing') : t('bridge.refresh')) : null,
        )
      }
      const cfg = status.config
      const selections = status.selections || []
      const disabled = locked || busy
      return h('div', { className: 'adz-pane', 'data-adz-pane': 'aditzeb' },
        head,
        h('div', { className: 'adz-role' },
          h('div', { className: 'adz-role-head' },
            h('label', { className: 'adz-role-label', htmlFor: 'adz-pane-planner' }, t('option.planner')),
            h('span', { className: 'adz-role-meta' }, t('pane.planner.role')),
          ),
          h(AdzSelect, {
            id: 'adz-pane-planner',
            label: t('option.planner'),
            value: cfg.orchestrator,
            options: selections,
            disabled,
            autoFocus: true,
            onChange: value => save({ orchestrator: value }),
          }),
        ),
        h('div', { className: 'adz-flow', 'aria-hidden': 'true' },
          h('span', { className: 'adz-flow-rule' }),
          h('span', { className: 'adz-flow-mark' }),
          h('span', { className: 'adz-flow-rule' }),
        ),
        h('div', { className: 'adz-role' },
          h('div', { className: 'adz-role-head' },
            h('label', { className: 'adz-role-label', htmlFor: 'adz-pane-executor' }, t('option.executor')),
            h('span', { className: 'adz-role-meta' }, t('pane.executor.role')),
          ),
          h(AdzSelect, {
            id: 'adz-pane-executor',
            label: t('option.executor'),
            value: cfg.executor,
            options: selections,
            disabled,
            onChange: value => save({ executor: value }),
          }),
        ),
        h('div', { className: 'adz-pane-section' },
          h('span', { className: 'adz-section-label' }, t('option.strategy')),
          h(StrategySegment, {
            value: cfg.strategy,
            t,
            disabled,
            onChange: value => save({ strategy: value }),
          }),
          h('p', { className: 'adz-pane-note' }, t(`strategy.${cfg.strategy}.hint`)),
        ),
        h('div', { className: 'adz-pane-section' },
          h(AdzSwitchRow, {
            checked: cfg.fullAccess,
            label: t('field.fullAccess'),
            text: t('field.fullAccess'),
            disabled,
            onChange: value => save({ fullAccess: value }),
          }),
          cfg.fullAccess ? h('p', { className: 'adz-caution' }, t('field.fullAccess.shortCaution')) : null,
        ),
        notice ? h('p', { className: notice.startsWith(t('error.save')) ? 'adz-pane-error' : 'adz-pane-note', role: 'status' }, notice) : null,
        h(BridgeState, { status, snap, active, busy: disabled, onRefresh: refresh, t, compact: true }),
      )
    }

    function AdzSettings({ store, t }) {
      const snap = useAdzStore(store)
      const status = snap.status
      const { busy, notice, save } = useSave(store, null, t)
      const [active, setActive] = useState(false)
      const [message, setMessage] = useState('')
      const refresh = async () => {
        if (active) return
        setActive(true)
        setMessage('')
        await store.refresh()
        setActive(false)
      }
      const commit = async (patch) => {
        setMessage('')
        try { await save(patch) } catch (error) { setMessage(`${t('error.save')}: ${error?.message || String(error)}`) }
      }
      const cfg = status?.config
      const selections = status?.selections || []
      const disabled = !status || snap.saving
      return h('div', { className: 'adz-settings', 'data-adz-settings': '1' },
        h('div', { className: 'adz-settings-head' },
          h(AdzMark, { size: 28 }),
          h('div', null,
            h('h1', { className: 'adz-settings-title' }, t('settings.title')),
            h('p', { className: 'adz-settings-sub' }, t('settings.subtitle')),
          ),
          h('span', { className: 'adz-saved-badge' }, t('settings.autosave')),
        ),
        h('p', { className: 'adz-settings-lede' }, t('settings.description')),
        (message || notice) ? h('p', {
          className: message ? 'adz-settings-feedback is-error' : 'adz-settings-feedback',
          role: 'status',
        }, message || notice) : null,
        !status ? h('div', { className: 'adz-card', style: { padding: '14px 16px' } },
          h('p', { className: snap.error ? 'adz-pane-error' : 'adz-card-desc' }, snap.error || t('loading')),
          snap.error ? h('button', { type: 'button', className: 'adz-primary-button', style: { marginTop: 10 }, onClick: refresh, disabled: active }, active ? t('bridge.refreshing') : t('bridge.refresh')) : null,
        ) : h(React.Fragment, null,
          h('h2', { className: 'adz-settings-section' }, t('section.orchestration')),
          h('p', { className: 'adz-settings-hint' }, t('section.orchestration.hint')),
          h('div', { className: 'adz-card' },
            h('div', { className: 'adz-card-row' },
              h('div', { className: 'adz-card-copy' },
                h('p', { className: 'adz-card-title' }, t('field.orchestrator')),
                h('p', { className: 'adz-card-desc' }, t('field.orchestrator.hint')),
              ),
              h('div', { className: 'adz-card-select' },
                h(AdzSelect, { label: t('field.orchestrator'), value: cfg.orchestrator, options: selections, disabled, onChange: value => commit({ orchestrator: value }) }),
              ),
            ),
            h('div', { className: 'adz-card-row' },
              h('div', { className: 'adz-card-copy' },
                h('p', { className: 'adz-card-title' }, t('field.executor')),
                h('p', { className: 'adz-card-desc' }, t('field.executor.hint')),
              ),
              h('div', { className: 'adz-card-select' },
                h(AdzSelect, { label: t('field.executor'), value: cfg.executor, options: selections, disabled, onChange: value => commit({ executor: value }) }),
              ),
            ),
          ),
          h('div', { className: 'adz-card', style: { marginTop: 10 } },
            h('div', { className: 'adz-strategy-row' },
              h('div', { className: 'adz-card-copy' },
                h('p', { className: 'adz-card-title' }, t('field.strategy')),
                h('p', { className: 'adz-card-desc' }, t(`strategy.${cfg.strategy}.hint`)),
              ),
              h(StrategySegment, { value: cfg.strategy, t, disabled, onChange: value => commit({ strategy: value }) }),
            ),
          ),
          h('h2', { className: 'adz-settings-section' }, t('section.access')),
          h('div', { className: 'adz-card' },
            h('div', { className: 'adz-access-row' },
              h('div', { className: 'adz-card-copy' },
                h('p', { className: 'adz-card-title' }, t('field.fullAccess')),
                h('p', { className: 'adz-card-desc' }, t('field.fullAccess.hint')),
                cfg.fullAccess ? h('p', { className: 'adz-caution' }, t('field.fullAccess.caution')) : null,
              ),
              h(AdzSwitchRow, {
                checked: cfg.fullAccess,
                label: t('field.fullAccess'),
                text: t(`option.fullAccess.${cfg.fullAccess ? 'on' : 'off'}`),
                disabled,
                onChange: value => commit({ fullAccess: value }),
              }),
            ),
          ),
          h('h2', { className: 'adz-settings-section' }, t('section.bridge')),
          h('p', { className: 'adz-settings-hint' }, t('bridge.description')),
          h('div', { className: 'adz-card' },
            h(BridgeState, { status, snap, active, busy, onRefresh: refresh, t, compact: false }),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'theme', 'locale'],
      apply(ctx) {
        const store = createStore()
        const t = ctx.locale.bind(NS)

        ctx.effect(() => {
          const english = ctx.locale.register(NS, 'en', EN)
          const chinese = ctx.locale.register(NS, 'zh', ZH)
          return () => { english(); chinese() }
        }, 'aditzeb: locale')

        ctx.effect(() => {
          const previous = ctx.theme.getTheme().preference
          const dispose = ctx.theme.register({
            id: 'aditzeb',
            colorScheme: 'dark',
            tokens: THEME_TOKENS,
          })
          ctx.theme.setTheme('aditzeb')
          let active = true
          // ui-theme adopts the persisted DSH preference whenever a settings
          // section is pushed. Reassert the in-process Aditzeb skin without
          // writing that preference, so saving a plugin setting never drops
          // the user back to the light base palette.
          const off = ctx.on('theme/change', (snapshot) => {
            if (active && snapshot.preference !== 'aditzeb') {
              try { ctx.theme.setTheme('aditzeb') } catch { /* theme is tearing down */ }
            }
          })
          return () => {
            active = false
            off()
            try {
              if (ctx.theme.getTheme().preference === 'aditzeb') {
                ctx.theme.setTheme(previous === 'aditzeb' ? 'dark' : previous)
              }
            } catch { /* theme service may already be tearing down */ }
            dispose()
          }
        }, 'aditzeb: theme')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'aditzeb.skin',
        }, Skin))

        ctx.slots.inject('sidebar.brand.mark', () => ctx.slots.register({
          name: 'sidebar.brand.mark', priority: -10,
        }, BrandMark))

        ctx.slots.inject('sidebar.brand.name', () => ctx.slots.register({
          name: 'sidebar.brand.name', locale: NS, priority: -10,
        }, BrandName))

        ctx.slots.inject('conversation.hero.brand.mark', () => ctx.slots.register({
          name: 'conversation.hero.brand.mark', priority: -10,
        }, HeroMark))

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock', id: 'aditzeb.dock', order: 25, locale: NS,
          inject: () => ({ store }),
        }, AdzDock))

        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options', id: 'aditzeb', order: 25, locale: NS,
          inject: () => ({ store }),
        }, AdzMenuOption))

        ctx.slots.inject('conversation.input.model.pane', () => ctx.slots.register({
          name: 'conversation.input.model.pane', key: 'aditzeb', locale: NS,
          inject: () => ({ store }),
        }, AdzPane))

        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'aditzeb', order: 15, locale: NS,
          label: () => t('settings.title'),
          inject: () => ({ store }),
        }, AdzSettings))
      },
    }
  },
})
