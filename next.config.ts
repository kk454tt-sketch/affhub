import type { NextConfig } from 'next';
import type { RemotePattern } from 'next/dist/shared/lib/image-config';

function buildRemotePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [
    {
      protocol: 'https',
      hostname: '*.supabase.co',
      pathname: '/storage/v1/object/public/product-images/**',
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabaseUrl) {
    try {
      const parsed = new URL(supabaseUrl);
      const protocol = parsed.protocol === 'http:' ? 'http' : 'https';
      const pattern: RemotePattern = {
        protocol,
        hostname: parsed.hostname,
        pathname: '/storage/v1/object/public/product-images/**',
      };
      if (parsed.port) {
        pattern.port = parsed.port;
      }
      patterns.unshift(pattern);
    } catch {
      // Ignore malformed env URL at config evaluation time
    }
  }

  return patterns;
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: buildRemotePatterns(),
  },
};

export default nextConfig;
