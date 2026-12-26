# Contributing

Start with a buyer decision or a reproducible defect. A good issue includes the theme and version, template, fixture, steps, expected result and affected viewport. Keep examples fictional and screenshots free of personal or merchant information.

## Local loop

Use Node 22 or later. Run `npm ci`, then `npx --no-install playwright-core install chromium`. Use `npm run preview -- --fixture full` for core, or build a theme and pass its directory to the preview. See [the developer guide](AGENTS.md) and [release checks](docs/RELEASE.md).

For a theme, start with `node tools/new-theme.mjs studio --from market`. Explain how search, browsing, comparison and purchase fit the audience. For a component, find the nearest [module](docs/COMPONENT_STATUS.md), specify its slot and data owner, and describe the empty state. Share behaviour in core. For a bug, add a regression case and one actionable [lesson](docs/LESSONS.md).

## Pull request

- Supply original work that you may contribute under MIT. Use Shopify documentation, public standards and permitted design references. Never copy other theme source.
- Keep generated maps current with `npm run map`. Include tests, `npm run check`, `npm test`, affected build results and what you could not verify. Keep build output out of version control.
- Include compact phone and desktop comparisons for a visual change. Check keyboard operation, long copy, an empty shop, an unavailable choice and script-free purchase. Explain measured tradeoffs.
- Include no credentials, private store data, third-party theme assets or local paths. Add dependency licences to [NOTICE](NOTICE).
