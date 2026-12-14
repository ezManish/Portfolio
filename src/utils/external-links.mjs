// Markdown links are rendered separately from Astro's social icons and project buttons.
export default {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(link, ctx) {
      if (!/^https?:\/\//i.test(link.properties.href)) return;
      ctx.setProperty(link, 'target', '_blank');
      ctx.setProperty(link, 'rel', 'noopener noreferrer');
    },
  },
};
