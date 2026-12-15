import type { NextConfig } from 'next';

// Static export: every title and character is its own HTML page in out/, so any static host works.
// BASE_PATH is for hosts that serve the site from a sub-folder (GitHub Pages: /Marvel-Sacred-Timeline).
const base = process.env.BASE_PATH ?? '';

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: base,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: base },
};

export default config;
