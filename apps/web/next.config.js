/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@video-editor/core', '@video-editor/renderer', '@video-editor/ui-kit'],
  webpack: (config) => {
    // Add GLSL shader loader
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      use: ['raw-loader'],
    });

    return config;
  },
};

module.exports = nextConfig;
