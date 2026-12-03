export function getProductCode(slug: string): string {
  return `CG-${slug.toUpperCase()}`;
}
