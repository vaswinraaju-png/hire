module.exports = {
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    serverComponentsExternalPackages: ['mammoth', 'unpdf', '@react-pdf/renderer'],
    outputFileTracingIncludes: { '/api/cvs/[id]/download': ['./assets/fonts/**/*'] },
  },
};
