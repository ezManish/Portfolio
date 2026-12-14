# Manish Kumar — Portfolio

I build backend systems, data pipelines, and developer tools with Java and Python. This portfolio documents how my projects work, the design decisions behind them, and my open-source contributions.

[Projects](src/content/docs/projects/) · [Open source](src/content/docs/record/open-source.mdx) · [GitHub](https://github.com/ezManish)

The site uses Astro and Starlight. The TrafficControl guide includes an interactive simulator that shows how rate limits and concurrency limits affect incoming requests.

## Local development

Requires Node.js 22.23.4 or later and npm.

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321) to view the site.

## Production build

```sh
npm run build
npm run preview
```

Astro writes the static site to `dist/`. Use the production preview to test Pagefind search.
