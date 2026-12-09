import { defineConfig } from 'vitepress'
import container from 'markdown-it-container'

export default defineConfig({
  title: 'NatureTunnel 文档中心',
  description: 'NatureTunnel 内网穿透官方文档中心',
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: false,

  head: [
    ['link', { rel: 'icon', href: 'https://i.uz0.xyz/nrtun/logo.png' }],
  ],

  markdown: {
    config(md) {
      md.use(container, 'note', {
        render(tokens: any[], idx: number) {
          const token = tokens[idx]
          if (token.nesting === 1) {
            const info = token.info.trim().slice('note'.length).trim()
            const title = info || '备注'
            return `<div class="note custom-block"><p class="custom-block-title">${md.utils.escapeHtml(title)}</p>\n`
          }
          return '</div>\n'
        },
      })
    },
  },

  themeConfig: {
    logo: { light: '/logo-light.png', dark: '/logo-dark.png' },
    siteTitle: 'NatureTunnel 文档中心',

    nav: [
      { text: '首页', link: '/' },
      { text: '文档', link: '/intro' },
      { text: '控制台', link: 'https://console.nrtun.com' },
      { text: 'GitHub', link: 'https://github.com/YunvonNetwork/NrtunDocs' },
    ],

    sidebar: [
      { text: '开始', link: '/intro' },
      {
        text: '基础教程',
        collapsed: false,
        items: [
          {
            text: '客户端使用',
            collapsed: false,
            items: [
              {
                text: 'Windows',
                collapsed: false,
                items: [
                  {
                    text: '命令行客户端',
                    link: '/base_tutorials/client_usage/windows_cli/command_line',
                  },
                  {
                    text: '图形界面客户端',
                    link: '/base_tutorials/client_usage/windows_cli/gui',
                  },
                ],
              },
              {
                text: 'Linux 命令行',
                link: '/base_tutorials/client_usage/linux_cli',
              },
              {
                text: 'TUI 终端界面',
                link: '/base_tutorials/client_usage/tui',
              },
              {
                text: 'Docker 部署',
                link: '/base_tutorials/client_usage/docker',
              },
              {
                text: '飞牛 OS (fnOS)',
                link: '/base_tutorials/client_usage/fnos',
              },
            ],
          },
        ],
      },
      {
        text: '实践教程',
        collapsed: false,
        items: [
          {
            text: 'Minecraft 联机教程',
            link: '/app_delopy_tutorials/minecraft',
          },
          {
            text: 'Terraria 联机教程',
            link: '/app_delopy_tutorials/terraria',
          },
          {
            text: 'Web 服务部署',
            link: '/app_delopy_tutorials/web',
          },
        ],
      },
      {
        text: '开发者文档',
        collapsed: false,
        items: [
          {
            text: 'OAuth 与开放 API',
            link: '/developer/oauth-open-api',
          },
        ],
      },
      {
        text: '规范定义',
        collapsed: false,
        items: [
          {
            text: '关于大流量服务的定义',
            link: '/define/large_traffic_define',
          },
        ],
      },
      {
        text: '外部资源',
        collapsed: false,
        items: [
          {
            text: '提问的智慧',
            link: '/external/How-To-Ask-Questions-The-Smart-Way_ZHCN',
          },
        ],
      },
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/YunvonNetwork/NrtunDocs' },
    ],

    editLink: {
      pattern: 'https://github.com/YunvonNetwork/NrtunDocs/edit/main/docs/:path',
      text: '在 GitHub 上编辑此页',
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            noResultsText: '无法找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
  },
})
