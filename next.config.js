/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: false },
  webpack: (config, { isServer }) => {
    // @xenova/transformers browser compatibility
    config.resolve.alias = {
      ...config.resolve.alias,
      'onnxruntime-node': false,
      'sharp': false,
    };
    config.module.rules.push({
      test: /\.node$/,
      use: 'null-loader',
    });
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;
