# Recolour one shop or a family

## Provide

Provide target names or backup folders, colour or palette, protected overrides and a return point.

## Paste

> Use [forest green #21553b] for primary actions in [targets]. Preserve unrelated colours, copy, app settings and discount terms. Show the palette diff and contrast results. Log one line per change.

## Expect

In the theme editor, ask Sidekick for the palette change or set Brand manually. In Canvas ask Sidekick on a duplicate. Locally run a dry run first.

```sh
npm run recolor -- --theme joy --brand "#21553b"
npm run recolor -- --all --palette fennel
npm run recolor -- --set "brand=#21553b" "surface=#fff7eb" shop-a shop-b
```

For folders, use quoted hex including the hash if needed. Append `--write` to the selected command only after reviewing conflicts. Rebuild source targets.

## Check

Read each before/after and every tone. Verify the saved palette, primary and hover states, and previous value in DESIGN.md. A low-contrast suggestion is optional.
