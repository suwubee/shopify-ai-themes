# Architecture

One base, many themes. The base is a complete Shopify theme; a theme is only its difference from the base. Both are written so that a merchant, Shopify's Sidekick and a coding agent can change them safely.

## Decisions

| # | Decision | Why |
| --- | --- | --- |
| 1 | Online Store 2.0: JSON templates, section groups, sections, theme blocks | Targets Shopify’s theme editor, apps, CLI, ZIP and GitHub workflows. Check [Canvas eligibility and limits](docs/AI_EDITING.md) separately for each shop |
| 2 | No compile step in a theme: plain CSS, native custom elements, ES modules | Whatever a person or an AI edits takes effect at once, on every surface |
| 3 | One `color_palette` (`settings.palette`): `surface`, `surface_2`, `on_surface`, `brand`, `accent`, `tint_1` … `tint_6`. "Main colour", "primary", "主色调" = `brand` | One value changes the whole shop. Colours that exist twice drift apart |
| 4 | `snippets/theme-tokens.liquid` derives every other colour and guarantees contrast. No other file contains a colour | A merchant picks a colour, not a set of accessible colour pairs. Any palette stays readable |
| 5 | Regions have a `tone` (page, soft, brand, accent, ink, tint_1 … tint_6), not colours of their own | An AI changes a region with one word, and the result is readable by construction |
| 6 | Schemas own settings; the registry owns intent. `core/registry` says what each component is for, what merchants call it, where it may stand, what data it needs and what an AI may change, must ask about, and must never do | One source for the component map, the agent guide and the checks |
| 7 | Marketing components read facts and never invent them. No data, no output | A made-up countdown or review costs the merchant more than an empty slot |
| 8 | A theme prefers settings, `skin.css`, decor snippets and compositions. Replacing a base file needs an entry with a reason and the digest of the replaced file | A silent copy misses every later fix |
| 9 | Rules are executable: `npm run check` | A rule nobody runs is forgotten |
| 10 | Everything is written from zero under MIT | Shopify's own themes may not be redistributed freely |

## Folders

```text
core/theme/       the base: a complete, conventional theme
core/registry/    one JSON file per component, plus slots, tones and curated palettes
core/agents/      the hand-written parts of AGENTS.md and DESIGN.md of every built theme
themes/<name>/    theme.json (manifest), design.md, skin.css, files/ (hooks and justified replacements)
tools/            build (including ZIP), check, preview, shots, recolor, map, new-theme, upgrade
prompts/          recipes for people and agents, English and Chinese
evals/            requests to an AI with checks on what it changed
fixtures/         made-up shops for the preview and the tests
tests/            node:test
docs/             method, marketing rules, lessons, component map (generated)
dist/             built themes (not committed)
```

## Keep brand assets separate from shopping behaviour

Use the manifest for colors, settings, translations and section composition. The build also accepts a small set of optional snippets under each theme’s `files/snippets/` directory. A store can supply its own snippets and assets in a private overlay. The reference themes ship without merchant content.

| Hook | Responsibility |
| --- | --- |
| `mark` and `divider` | Decorative identity and separators |
| `brand-defaults` | Fallback wordmark, asset references, home metadata and an exact duplicate announcement check |
| `brand-navigation` | Optional header, footer and support links. Respect assigned merchant menus and retain policy and privacy links |
| `theme-media` | Optional banner and story assets with responsive markup and loading hints. Selected images have priority |

The core owns the collection, gallery, price, variant selection and purchase forms. Use `large_cards` for a wider desktop grid and the matching image sizes. Set `catalog_label` on the collection section for an optional heading at the all-products route. Keep individual collection titles. When the complete collection has one item, preserve controls for active filters.

During an upgrade, check the build’s `replacements` list and review any pinned file against the updated base. Rebuild with and without the private overlay. Verify a new store, a single item and multiple rows with both gallery and merchant artwork. Confirm that missing assets and navigation fall back to Shopify data. Validate the resulting ZIP in an unpublished theme before switching a storefront.

## Colour derivation

For every tone the fill `B` is a palette colour. `F` (text on `B`) is `on_surface` when its contrast with `B` is at least 4.6, otherwise black or white, whichever contrasts more; one of them always reaches 4.58. `ramp(X, F, T)` is the first of `X`, 10 % `F`, 20 % `F` … `F` whose contrast with `B` reaches `T`.

| Token | Value |
| --- | --- |
| `--color-surface` | `B` |
| `--color-text` | `F` |
| `--color-text-muted` | `ramp(65 % F on B, F, 4.6)` |
| `--color-link` | `ramp(brand, F, 4.6)` |
| `--color-border` | decorative line, `F` at 16 % on `B` |
| `--color-control-border` | `ramp(B, F, 3.1)`: outlines of inputs and options |
| `--color-action`, `--color-on-action` | `ramp(brand, F, 3.1)` and the text colour chosen for that fill |
| `--color-action-hover` | 12 % of the text colour mixed into the action, unless that breaks a limit |
| `--color-raised`, `--color-on-raised` | cards and panels inside the region |
| `--color-highlight`, `--color-on-highlight` | `accent` and its text: badges, sale |
| `--color-highlight-text` | `ramp(accent, F, 4.6)`: sale prices |
| `--color-focus` | `F` |

Every tone resets every token, so a region inside a region is right too.

## Product decisions stay in one order

What is it and what does it cost → what do others say → what is the benefit of buying now (one offer) → which one → how many, buy → when does it arrive, what if it does not fit → details → what goes with it. Marketing blocks have slots in this order; the purchase controls are not blocks a merchant can remove by accident.

### Variant changes and app controls

The purchase view supplies the versioned URL of `variant-select.js` through Liquid. On a choice, `product.js` disables the previous action and requests the module and the selected section together. The latest request owns the update. If the module is unavailable, the first attempt reports the problem and the next click follows the native variant link. A linked product always uses its own URL.

Keep app blocks outside the replaceable controls. The original form survives the swap so associated line properties and file inputs still belong to it. Scope the theme's pricing and quantity logic to its own fields. An associated app plan may carry no usable price allocation, so the theme suppresses its one-time total and accelerated checkout while the plan is active. Listen for the bubbling `product:changed` event on the purchase view to read the updated fields and URL.

## Updates keep the merchant's changes

`upgrade` merges three trees: the build the merchant installed, the theme as it is in the shop, and the new build. A value changes only where the merchant left it as it was installed. Conflicts stop and are listed. A successful merge writes a fresh local folder. Upload it separately for unpublished testing.
