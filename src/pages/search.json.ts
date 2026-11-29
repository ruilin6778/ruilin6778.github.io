import type { APIRoute } from 'astro';
import { countWords, getPosts, plainText, readingTime } from '../utils/posts';
import { formatDate } from '../utils/date';

export const GET: APIRoute = async () => {
  const posts = await getPosts();

  const body = posts.map((post) => ({
    slug: post.id,
    href: `/posts/${post.id}/`,
    title: post.data.title,
    description: post.data.description,
    tags: post.data.tags,
    date: formatDate(post.data.pubDate),
    updated: post.data.updatedDate ? formatDate(post.data.updatedDate) : null,
    minutes: readingTime(post.body),
    words: countWords(post.body),
    body: plainText(post.body ?? ''),
  }));

  return new Response(JSON.stringify(body), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
