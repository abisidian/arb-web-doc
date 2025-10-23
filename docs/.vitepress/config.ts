import { defineConfig } from 'vitepress'

export default defineConfig({
  title: '资金费率监控平台',
  description: '多交易所资金费率监控与套利机会分析平台',
  lang: 'zh-CN',
  base: '/',
  lastUpdated: true,
  cleanUrls: true,

  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '产品介绍', link: '/guide/' },
      { text: '功能特性', link: '/features/' },
      { text: 'API文档', link: '/api/' },
      { text: '部署指南', link: '/deploy/' }
    ],

    sidebar: [
      {
        text: '产品介绍',
        items: [
          { text: '概述', link: '/guide/' },
          { text: '快速开始', link: '/guide/getting-started' },
          { text: '核心概念', link: '/guide/concepts' }
        ]
      },
      {
        text: '功能特性',
        items: [
          { text: '实时监控', link: '/features/monitoring' },
          { text: '即时套利分析', link: '/features/arbitrage' },
          { text: '实时预警系统', link: '/features/alerts' }
        ]
      },
      {
        text: 'API文档',
        items: [
          { text: '接口总览', link: '/api/' },
          { text: '交易所接口', link: '/api/exchanges' },
          { text: '数据接口', link: '/api/data' },
          { text: 'WebSocket', link: '/api/websocket' }
        ]
      },
      {
        text: '部署指南',
        items: [
          { text: '环境要求', link: '/deploy/' },
          { text: '安装部署', link: '/deploy/installation' },
          { text: '配置说明', link: '/deploy/configuration' }
        ]
      }
    ],

    footer: {
      message: '基于 VitePress 构建',
      copyright: '© 2024 资金费率监控平台'
    },

    search: {
      provider: 'local'
    },

    editLink: {
      pattern: 'https://github.com/your-org/funding-rate-monitor/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页面'
    },

    docFooter: {
      prev: '上一页',
      next: '下一页'
    },

    outline: {
      label: '页面导航'
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式'
  },

  markdown: {
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    },
    lineNumbers: true,
    config: (md) => {
      // 可以在这里添加 markdown-it 插件
    }
  },

  vite: {
    define: {
      __VUE_OPTIONS_API__: false
    },
    server: {
      host: true,
      port: 5173
    },
    build: {
      minify: 'terser',
      chunkSizeWarningLimit: 1000
    }
  }
})