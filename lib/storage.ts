export const PRODUCT_IMAGES_BUCKET = 'product-images';

export function getProductImageUrl(
  imagePath: string | null | undefined
): string | null {
  if (!imagePath) return null;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) return null;
  const baseUrl = supabaseUrl.replace(/\/+$/, '');
  const cleanPath = imagePath.replace(/^\/+/, '');
  return `${baseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${cleanPath}`;
}
