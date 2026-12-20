export const ARCHIVE_PAGE_SIZE = 24;

export function archiveHref(page: number) {
  return page === 1 ? "/blog?view=all" : `/blog?view=all&page=${page}`;
}
