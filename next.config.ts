import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    // Ignore test dependencies
    config.resolve.fallback = {
      ...config.resolve.fallback,
      '@react-native-async-storage/async-storage': false,
      'pino-pretty': false,
      'tap': false,
      'tape': false,
      'desm': false,
      'fastbench': false,
      'pino-elasticsearch': false,
      'why-is-node-running': false,
    };

    // Ignore test files from node_modules
    const { IgnorePlugin } = require('webpack');
    config.plugins.push(
      new IgnorePlugin({
        resourceRegExp: /\/test\//,
        contextRegExp: /node_modules/,
      })
    );

    return config;
  },
};

export default nextConfig;
