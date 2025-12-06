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

    // Ignore test files and non-code files from node_modules
    const { IgnorePlugin } = require('webpack');
    
    // Ignore all test directories and files
    config.plugins.push(
      new IgnorePlugin({
        resourceRegExp: /\/test\//,
      }),
      // Ignore LICENSE files that are being parsed as code
      new IgnorePlugin({
        resourceRegExp: /LICENSE$/,
      }),
      // Ignore bench files
      new IgnorePlugin({
        resourceRegExp: /bench\.js$/,
      })
    );

    return config;
  },
};

export default nextConfig;
