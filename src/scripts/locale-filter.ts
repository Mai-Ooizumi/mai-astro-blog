import fs from 'node:fs';
import yaml from 'js-yaml';

const SITE_CONFIG_PATH = 'config/site.yaml';
const CONTENT_BASE = 'src/content/blog';

/** Glob pattern matching Markdown and MDX blog posts. */
export const BLOG_CONTENT_GLOB = `${CONTENT_BASE}/**/*.{md,mdx}`;

/**
 * Read non-default locale glob patterns from site config.
 * Used by generate scripts to skip translation files (they share slugs with originals).
 */
function getNonDefaultLocaleGlobs(): string[] {
  const raw = fs.readFileSync(SITE_CONFIG_PATH, 'utf-8');
  const config = yaml.load(raw) as { i18n?: { defaultLocale?: string; locales?: { code: string }[] } };

  const defaultLocale = config?.i18n?.defaultLocale ?? 'zh';
  const allCodes = config?.i18n?.locales?.map((l) => l.code) ?? [];

  return allCodes.filter((code) => code !== defaultLocale).map((code) => `${CONTENT_BASE}/${code}/**`);
}

/**
 * Ignore patterns for blog content generation scripts:
 * skips underscore-prefixed files/directories and non-default locale translations.
 */
export function getBlogContentIgnoreGlobs(): string[] {
  return [`${CONTENT_BASE}/**/_*/**`, `${CONTENT_BASE}/**/_*.{md,mdx}`, ...getNonDefaultLocaleGlobs()];
}

/**
 * Extract normalized post slug from frontmatter link or file path.
 */
export function extractPostSlug(filePath: string, link?: string): string {
  if (link) return link.toLowerCase();
  const normalizedPath = filePath.replace(/\\/g, '/');
  const relativePath = normalizedPath.replace(/^src\/content\/blog\//, '').replace(/\.(md|mdx)$/i, '');
  return relativePath.toLowerCase();
}
