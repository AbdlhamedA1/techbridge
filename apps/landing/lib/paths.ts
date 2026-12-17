/**
 * GitHub Pages serves this site from a subpath, so an internal link has to carry
 * the base path with it. Next rewrites its own <Link> and router pushes; plain
 * anchors and the design system's link component need this helper.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function href(path: string): string {
  return `${BASE_PATH}${path}`;
}
