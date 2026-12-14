// Carry Markdown column names into the compact layout at build time.
export default {
  name: 'responsive-tables',
  element: {
    filter: ['table'],
    visit(table, ctx) {
      const head = table.children.find((child) => child.tagName === 'thead');
      const body = table.children.find((child) => child.tagName === 'tbody');
      const titles = head?.children.find((row) => row.tagName === 'tr')
        ?.children.filter((cell) => cell.tagName === 'th').map((cell) => ctx.textContent(cell));
      if (!titles?.length || !body) return;
      ctx.setProperty(table, 'data-columns', String(titles.length));
      for (const row of body.children) {
        row.children?.filter((cell) => cell.tagName === 'td').forEach((cell, index) => {
          ctx.setProperty(cell, 'data-label', titles[index]);
        });
      }
    },
  },
};
