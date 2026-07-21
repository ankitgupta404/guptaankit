import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

export const tagSlug = (tag: string) =>
  tag.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const byNewest = (a: Post, b: Post) =>
  b.data.published.valueOf() - a.data.published.valueOf();

export const visiblePosts = (posts: Post[]) => posts.filter((post) => !post.data.draft).sort(byNewest);

export const allTags = (posts: Post[]) => {
  const tags = new Map<string, { name: string; count: number }>();
  for (const post of posts) {
    for (const name of post.data.tags) {
      const slug = tagSlug(name);
      const current = tags.get(slug);
      tags.set(slug, { name, count: (current?.count ?? 0) + 1 });
    }
  }
  return [...tags.entries()]
    .map(([slug, value]) => ({ slug, ...value }))
    .sort((a, b) => a.name.localeCompare(b.name));
};
