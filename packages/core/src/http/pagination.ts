/**
 * Keyset pagination, exactly as the backend implements it (NFR-004):
 * every list endpoint answers `{ items, nextCursor }`, `limit` defaults to 25
 * and never exceeds 100, and `nextCursor` is an opaque token that is null on
 * the last page. Clients never send offsets.
 */

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface PageQuery {
  limit?: number;
  cursor?: string | null;
}

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;

export function clampLimit(limit: number | undefined): number {
  if (!limit || !Number.isFinite(limit)) return DEFAULT_PAGE_SIZE;
  return Math.min(Math.max(Math.trunc(limit), 1), MAX_PAGE_SIZE);
}

export function queryFrom(page: PageQuery = {}): Record<string, string | number> {
  const query: Record<string, string | number> = { limit: clampLimit(page.limit) };
  if (page.cursor) query.cursor = page.cursor;
  return query;
}

/**
 * Walk a keyset endpoint to the end. `maxPages` is a guard, not a page size:
 * it stops a runaway loop when a server keeps returning a cursor.
 */
export async function collectPages<T>(
  load: (cursor: string | null) => Promise<Page<T>>,
  options: { maxPages?: number } = {},
): Promise<T[]> {
  const maxPages = options.maxPages ?? 20;
  const items: T[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < maxPages; page += 1) {
    const result: Page<T> = await load(cursor);
    items.push(...result.items);
    if (!result.nextCursor) break;
    cursor = result.nextCursor;
  }

  return items;
}

/**
 * A cursor holder for infinite lists: the screen renders `items`, calls
 * `loadMore()` at the end of the list, and reads `hasMore`.
 */
export class KeysetPager<T> {
  private cursor: string | null = null;
  private done = false;
  private readonly loadPage: (cursor: string | null) => Promise<Page<T>>;

  constructor(loadPage: (cursor: string | null) => Promise<Page<T>>) {
    this.loadPage = loadPage;
  }

  get hasMore(): boolean {
    return !this.done;
  }

  async loadMore(): Promise<T[]> {
    if (this.done) return [];
    const result = await this.loadPage(this.cursor);
    this.cursor = result.nextCursor;
    this.done = result.nextCursor === null;
    return result.items;
  }

  reset(): void {
    this.cursor = null;
    this.done = false;
  }
}
