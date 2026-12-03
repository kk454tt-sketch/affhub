export function slugifyName(name: string): string {
  const normalized = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'product';
}

export function appendSlugSuffix(baseSlug: string, suffix: string): string {
  return `${baseSlug}-${suffix}`;
}
