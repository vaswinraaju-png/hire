module.exports = {
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverComponentsExternalPackages: ['mammoth', 'unpdf', '@react-pdf/renderer'],
    outputFileTracingIncludes: { '/api/**/*': ['./assets/fonts/**/*'] },
  },
};
