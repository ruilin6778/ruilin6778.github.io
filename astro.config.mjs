// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // rss / sitemap / canonical / 分享图都靠它，必须和 src/site.ts 的 url 一致
  site: 'https://ruilin6778.github.io',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      // 不强行折行：窄屏上代码横向滚动，比把 `astro/loaders` 拆成两行好看
      wrap: false,
    },
  },
});
