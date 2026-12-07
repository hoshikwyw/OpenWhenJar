/**
 * A photo or voice note path as written in messages.js ("/photos/us.jpg"),
 * made to work wherever the site is served from. A leading "/" means the
 * domain's root, which on a GitHub Pages project site is the wrong place
 * (the app lives at /repo-name/), so it is read as the site's own folder.
 * Full addresses ("https://…") are left alone.
 *
 * @param {string} path
 */
export function assetUrl(path) {
  return path.startsWith("/") && !path.startsWith("//") ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
}
