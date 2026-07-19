import type { CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const tagSlug = (tag: string) =>
  tag.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const sortPosts = (posts: Post[]) =>
  posts.filter(({ data }) => !data.draft).sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(date);
