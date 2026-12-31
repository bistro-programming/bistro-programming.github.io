import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bistro-programming.github.io',
  trailingSlash: 'ignore',
  image: { layout: 'constrained', responsiveStyles: true },
  markdown: { shikiConfig: { theme: 'github-light', wrap: true } },
});
