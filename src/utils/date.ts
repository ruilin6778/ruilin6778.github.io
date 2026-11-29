const pad = (n: number) => String(n).padStart(2, '0');

/**
 * YYYY-MM-DD。frontmatter 里的 `2026-11-29` 会被解析成 UTC 零点，
 * 所以这里也用 UTC 取值，免得在不同时区下少一天。
 */
export function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function formatLongDate(date: Date): string {
  return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`;
}

/** 列表里的大号「日」 */
export function formatDay(date: Date): string {
  return pad(date.getUTCDate());
}

/** 2026.11 */
export function formatYearMonth(date: Date): string {
  return `${date.getUTCFullYear()}.${pad(date.getUTCMonth() + 1)}`;
}

/** 11 月 */
export function formatMonth(date: Date): string {
  return `${date.getUTCMonth() + 1} 月`;
}

export function formatYear(date: Date): string {
  return String(date.getUTCFullYear());
}

/** 两个日期之间隔了多少天（按 UTC 零点算） */
export function daysBetween(from: Date, to: Date): number {
  const start = Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate());
  const end = Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate());
  return Math.max(0, Math.round((end - start) / 86_400_000));
}
