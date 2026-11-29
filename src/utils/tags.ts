/**
 * 标签的说明和配色。
 * 没登记的标签会自动拿到一句通用说明和一个由名字决定的色相，
 * 所以新增标签不需要改这里。
 */
export const TAG_META: Record<string, { description: string }> = {
  Astro: {
    description: '静态站点生成器、内容集合，以及这个博客的地基。',
  },
  折腾: {
    description: '换主题、改配置，把能跑的东西再拆一遍。',
  },
  Markdown: {
    description: '写作格式、语法备忘，和排版这件小事。',
  },
  参考: {
    description: '留着以后回来查的东西。',
  },
  随笔: {
    description: '没什么用的想法，和不写下来就会忘的事。',
  },
  置顶: {
    description: '想让你先看到的那几篇。',
  },
};

export function tagDescription(tag: string): string {
  return TAG_META[tag]?.description ?? `关于「${tag}」的笔记与文章。`;
}

/** 用标签名生成一个稳定的色相，整体落在紫粉区间里，和站点的配色是同一套。 */
export function tagHue(tag: string): number {
  let hash = 0;
  for (const char of tag) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 100_000;
  }
  return 268 + (hash % 82);
}
