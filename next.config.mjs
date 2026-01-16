/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for optimized Docker/Railway deployments
  // This creates a self-contained build with minimal dependencies
  output: 'standalone',

  // Configure image optimization for production
  images: {
    // Add remote patterns for any external image domains if needed
    remotePatterns: [
      // Example: Supabase storage
      // {
      //   protocol: 'https',
      //   hostname: '*.supabase.co',
      //   pathname: '/storage/v1/object/public/**',
      // },
    ],
  },

  // Disable x-powered-by header for security
  poweredByHeader: false,
};

export default nextConfig;
