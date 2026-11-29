import { getCollection, type CollectionEntry } from 'astro:content';
import { tagDescription } from './tags';

export type Post = CollectionEntry<'posts'>;

/** 按发布时间倒序；草稿只在 dev 环境里出现 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    'posts',
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

const CJK = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f]/g;

/** 中文按字、英文按词折算，粗糙但够用 */
export function readingTime(body: string | undefined): number {
  const text = body ?? '';
  const cjkChars = (text.match(CJK) ?? []).length;
  const words = (text.replace(CJK, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return Math.max(1, Math.ceil(cjkChars / 350 + words / 200));
}

/** 近似字数：一个汉字算一个字，一串英文/数字算一个词。 */
export function countWords(body: string | undefined): number {
  const text = body ?? '';
  const cjkChars = (text.match(CJK) ?? []).length;
  const words = (text.replace(CJK, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return cjkChars + words;
}

const numberFormat = new Intl.NumberFormat('zh-CN');

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** 侧边栏那种位置有限的地方用，1.2k / 3.4w */
export function formatCompactNumber(value: number): string {
  if (value < 1000) return String(value);
  if (value < 10_000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${(value / 10_000).toFixed(1).replace(/\.0$/, '')}w`;
}

export interface SiteStats {
  posts: number;
  tags: number;
  words: number;
  minutes: number;
  first: Post['data']['pubDate'] | null;
  latest: Post['data']['pubDate'] | null;
  spanDays: number;
}

export function getSiteStats(posts: Post[]): SiteStats {
  const words = posts.reduce((sum, post) => sum + countWords(post.body), 0);
  const minutes = posts.reduce((sum, post) => sum + readingTime(post.body), 0);
  const first = posts.length > 0 ? posts[posts.length - 1].data.pubDate : null;
  const latest = posts[0]?.data.pubDate ?? null;
  return {
    posts: posts.length,
    tags: collectTags(posts).length,
    words,
    minutes,
    first,
    latest,
    spanDays: first && latest ? Math.max(1, Math.round((latest.valueOf() - first.valueOf()) / 86_400_000)) : 0,
  };
}

export function collectTags(posts: Post[]): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export interface TagStat {
  tag: string;
  count: number;
  words: number;
  minutes: number;
  description: string;
  latest: Post | null;
}

export function getTagStats(posts: Post[]): TagStat[] {
  return collectTags(posts).map(({ tag, count }) => {
    const tagged = posts.filter((post) => post.data.tags.includes(tag));
    return {
      tag,
      count,
      words: tagged.reduce((sum, post) => sum + countWords(post.body), 0),
      minutes: tagged.reduce((sum, post) => sum + readingTime(post.body), 0),
      description: tagDescription(tag),
      latest: tagged[0] ?? null,
    };
  });
}

export interface ArchiveMonth {
  month: number;
  posts: Post[];
}

export interface ArchiveYear {
  year: number;
  count: number;
  words: number;
  minutes: number;
  months: ArchiveMonth[];
}

/** 归档：年 → 月 → 文章，全部保持发布时间倒序。 */
export function groupByYear(posts: Post[]): ArchiveYear[] {
  const years: ArchiveYear[] = [];
  for (const post of posts) {
    const date = post.data.pubDate;
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;

    let yearEntry = years.find((entry) => entry.year === year);
    if (!yearEntry) {
      yearEntry = { year, count: 0, words: 0, minutes: 0, months: [] };
      years.push(yearEntry);
    }

    let monthEntry = yearEntry.months.find((entry) => entry.month === month);
    if (!monthEntry) {
      monthEntry = { month, posts: [] };
      yearEntry.months.push(monthEntry);
    }

    monthEntry.posts.push(post);
    yearEntry.count += 1;
    yearEntry.words += countWords(post.body);
    yearEntry.minutes += readingTime(post.body);
  }
  return years;
}

/**
 * 相关文章：优先同标签，其次时间上靠近的。
 * 标签完全对不上时也会退回「其他文章」，页面上不会出现空区块。
 */
export function relatedPosts(current: Post, posts: Post[], limit = 3): Post[] {
  const currentTags = new Set(current.data.tags);
  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => {
      const shared = post.data.tags.filter((tag) => currentTags.has(tag)).length;
      const distance = Math.abs(post.data.pubDate.valueOf() - current.data.pubDate.valueOf());
      return { post, shared, distance };
    })
    .sort((a, b) => b.shared - a.shared || a.distance - b.distance)
    .slice(0, limit)
    .map(({ post }) => post);
}

/** 找了和某个标签经常一起出现的标签，用来做「相关标签」。 */
export function relatedTags(tag: string, posts: Post[], limit = 6): { tag: string; count: number }[] {
  const map = new Map<string, number>();
  for (const post of posts) {
    if (!post.data.tags.includes(tag)) continue;
    for (const other of post.data.tags) {
      if (other === tag) continue;
      map.set(other, (map.get(other) ?? 0) + 1);
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ tag: name, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'))
    .slice(0, limit);
}

/** 把 Markdown 粗加工成纯文本，给搜索索引和摘要用。 */
export function plainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~`>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
