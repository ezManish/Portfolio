import { defineConfig, passthroughImageService } from 'astro/config';
import starlight from '@astrojs/starlight';
import react from '@astrojs/react';
import { satteri } from '@astrojs/markdown-satteri';
import responsiveTables from './src/utils/responsive-tables.mjs';
import externalLinks from './src/utils/external-links.mjs';

export default defineConfig({
  markdown: { processor: satteri({ hastPlugins: [responsiveTables, externalLinks] }) },
  image: {
    service: passthroughImageService(),
  },
  integrations: [
    starlight({
      title: 'Manish Kumar',
      description:
        'Technical documentation portfolio for Manish Kumar (ezManish) — Backend Systems, Java/Spring Boot, Python/FastAPI, C++, and SQL.',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/ezManish',
        },
        {
          icon: 'email',
          label: 'Email',
          href: 'mailto:manishkumarmgs019@gmail.com',
        },
        {
          icon: 'linkedin',
          label: 'LinkedIn',
          href: 'https://www.linkedin.com/in/manish-kumar-16a2b932a/',
        },
      ],
      expressiveCode: {
        defaultProps: { frame: 'terminal' },
        frames: { removeCommentsWhenCopyingTerminalFrames: false },
      },
      customCss: ['./src/styles/custom.css', './src/styles/motion.css'],
      head: [
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' } },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap',
          },
        },
      ],
      components: {
        PageFrame: './src/components/PageFrame.astro',
        Header: './src/components/Header.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        Hero: './src/components/Hero.astro',
        Footer: './src/components/Footer.astro',
      },
      sidebar: [
        {
          label: 'Getting Started',
          items: [
            { label: 'Overview & Bio', slug: 'getting-started/overview' },
            { label: 'Tech Stack & Fundamentals', slug: 'getting-started/tech-stack' },
          ],
        },
        {
          label: 'Projects',
          items: [
            { label: 'Compare projects', slug: 'projects/overview' },
            { label: 'TrafficControl', slug: 'projects/trafficcontrol' },
            { label: 'TRAJECT', slug: 'projects/traject' },
            { label: 'pdf-to-images-cli', slug: 'projects/pdf-to-images-cli' },
            { label: 'CuratiX Vault', slug: 'projects/curatix-vault' },
            { label: 'Memoize', slug: 'projects/memoize' },
            { label: 'Aegis', slug: 'projects/aegis' },
          ],
        },
        {
          label: 'Contributions & Education',
          items: [
            { label: "Open Source (GSSoC '26)", slug: 'record/open-source' },
            { label: 'Education & Credentials', slug: 'record/credentials' },
          ],
        },
      ],
    }),
    react(),
  ],
});
