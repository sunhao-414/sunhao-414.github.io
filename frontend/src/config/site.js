/**
 * 博客站点配置
 * Giscus: https://giscus.app/zh-CN → 选仓库 sunhao-414/sunhao-414.github.io 获取 repoId / categoryId
 */
export const siteConfig = {
  title: '孙浩的博客',
  description: '记录思考与代码的个人空间',
  author: '孙浩',
  /** 仅在使用自定义域名时填写，如 blog.example.com（默认 Pages 地址无需填） */
  domain: '',
  github: 'sunhao-414',

  giscus: {
    enabled: false,
    repo: 'sunhao-414/sunhao-414.github.io',
    repoId: '',
    category: 'Announcements',
    categoryId: '',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'top',
    lang: 'zh-CN',
  },

  busuanzi: {
    enabled: true,
  },

  /** GitHub Pages 为静态站，无后端 API，关闭本站统计 */
  apiStats: {
    enabled: true,
  },

  weather: {
    enabled: true,
    city: '北京',
  },
}
