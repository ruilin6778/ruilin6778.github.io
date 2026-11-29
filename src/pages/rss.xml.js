import rss from '@astrojs/rss';
import { getPosts } from '../utils/posts';
import { SITE } from '../site';

export async function GET(context) {
  const posts = await getPosts();
  const latest = posts[0];
  const year = new Date().getFullYear();

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/posts/${post.id}/`,
      author: `${SITE.email} (${SITE.author})`,
      categories: post.data.tags,
    })),
    customData: [
      '<language>zh-cn</language>',
      `<copyright>© ${year} ${SITE.author}</copyright>`,
      latest ? `<lastBuildDate>${latest.data.pubDate.toUTCString()}</lastBuildDate>` : '',
    ].join(''),
  });
}
