# Building and releasing

## Validate a candidate

Use a clean checkout, Node 22 or later, npm, Git and Chromium. The lockfile pins preview dependencies. The CI runtime is Node 24.

```sh
npm ci
npx --no-install playwright-core install --with-deps chromium
npm run check
npm test
npm run build
for theme in themes/*/; do
  node tools/build.mjs "$(basename "$theme")"
done
version=$(node -p "require('./package.json').version")
(cd dist && sha256sum *-"$version".zip > SHA256SUMS && sha256sum --check SHA256SUMS)
```

The examples use a POSIX shell and GNU sha256sum. The builder prints the archive filename and digest. For 0.1.0 expect `dist/core-0.1.0.zip`, `dist/joy-0.1.0.zip`, `dist/market-0.1.0.zip` and `dist/trail-0.1.0.zip`. Inspect `theme_info` in each built settings schema for the correct display name, version, author and repository links. Match the package, lockfile, core schema, overlay manifests and [changelog](../CHANGELOG.md). The repository check also verifies local Markdown links and anchors. Review external links manually before tagging.

Run `shopify theme check --path dist/joy` and repeat for core and every other theme with a temporary, empty CLI home. Compare SHA-256 results on a repeat build. Inspect archive roots for the theme directories, AGENTS.md and DESIGN.md. Exclude preview assets, development tools and local configuration. Review any replacement reasons, stale maps, dependency or licence changes and the package version. Update manifest versions and the release notes intentionally.

Preview the new, one, normal, long and sale shops at 390 and 1440 in each preset. Check the first row, no overflow, prices, focus, forms and no-script purchase. Also inspect the announcement, two options, shipping and cart errors in full. Use an authorised unpublished Shopify theme to verify upload, real filters, translations, app placements, consent and checkout handoff. Document any missing verification. A local preview cannot certify the store.

## Compare Liquid on an unpublished draft

Run `node tools/diagnostic.mjs joy` with the desired theme name. It prints the simulator result for `one-frontpage` and writes `dist/diagnostics/joy-diagnostic.zip` with the same probe first on the home page. Normal builds exclude the section.

Upload only as an authorised unpublished copy. Compare the preview with the printed values and the [measured example](LESSONS.md#measure-liquid-in-a-draft). For a direct comparison use one available single-variant product and an empty `frontpage` collection. Record discrepancies privately. Never publish or distribute the diagnostic copy. Use a fresh standard archive for the checklist.

## Real-store checklist

On 2026-12-27 Shopify accepted an unpublished Joy 0.1.0 draft in a development store. [Sidekick in the theme editor](../prompts/sidekick-phrases.md#tried-with-the-real-sidekick) changed colour, corners, returns and FAQs, and declined two false claims. Shipping needed a hint and spacing needed clarification. Repeat the checks below with the candidate. Canvas, live shops, payments and third-party apps were outside that trial.

- [ ] Before publishing, review [customer account migration](https://shopify.dev/docs/storefronts/themes/architecture/templates). These themes omit classic customer templates. Publishing can upgrade a shop’s account experience. Test [Shopify account access](https://shopify.dev/docs/storefronts/themes/customer-engagement/account-component) signed in, signed out and with the component delayed. Check the selected menu, focus return and any legacy handoff.
- [ ] Check the real footer menu, profile URLs, Shop eligibility, payment marks and policy links. On a locked draft test failed then successful password entry and newsletter consent separately. Submit the second of two forms and check the returned fragment and focus.
- [ ] Check translated suggestions, a facet with over 50 values, one-sided price bounds and a page of empty collections. Open a shared variant link and compare its price, image, canonical link and structured data with the store. Repeat for a published article.
- [ ] Verify [model controls and device viewing](https://shopify.dev/docs/storefronts/themes/product-merchandising/media/support-media) on supported phones. Check media playback, poster fallback, native sharing, font requests and focal points with a cold cache. Record mobile and desktop transfer timing and browser results.
- [ ] The editor opens on every template, tested in a visible browser tab.
- [ ] On home try zero products, one product and an offset past the last product. Select each empty shelf in the editor and verify it disappears for visitors.
- [ ] Scan the full HTML of every page type for `Liquid error`, `Liquid syntax error` and missing translations. Include a missing home collection, empty cart, 404, empty search, no matches and positive results. Verify the lone product appears in the hero and recovery shelves.
- [ ] Check quantity, Add to cart, unbranded Buy it now, More payment options and available branded wallets at phone and desktop widths. Switch variants, tab through actions and verify disabled states. Record any unavailable payment methods.
- [ ] With a real storewide threshold, check the cart page and drawer below, at and above it. Confirm the amount matches checkout and disappears in a different currency. Try a product without a picture and save a note.
- [ ] Try the [Sidekick phrases](../prompts/sidekick-phrases.md) on a duplicate. Include spacing, shipping progress, returns and one FAQ. Check saved settings, storefront placement, refusals and any follow-up needed. Record which browsers and integrations remain untested.

## Distribute

Only a maintainer approving a public release should push a tag matching the package version, such as `v0.1.0`. The release workflow runs checks and browser tests, requires matching versioned archives, verifies the checksums and publishes those ZIPs and SHA256SUMS on GitHub Releases. It uses the workflow token with repository contents write permission. Check the published assets against the candidate. Upload the chosen ZIP to an unpublished theme first. Keep the live theme available for rollback.

## Upgrade an edited theme

Save the exact extracted archive originally installed, an independent current shop export and the extracted target archive. Keep backups outside build directories. The destination must be a fresh path with an existing parent outside all inputs.

```sh
node tools/upgrade.mjs installed current-shop next-release draft
node tools/check.mjs draft
npm run preview -- --dir draft --fixture full
```

The report lists updates, preserved files, removals, JSON merges and conflicts. Untouched values take upstream changes. Merchant edits and extra blocks survive. ID lists retain the edited ordering with new neighbours inserted. Ambiguous order changes, simultaneous edits to one value, or different edits to the same non-JSON file stop the merge. No draft is created on conflict. Reconcile conflicting edits in disposable copies and rerun. Inspect merchant and app blocks manually, including any beyond this project's registry. The checker can flag unfamiliar merchant code. Test the resulting copy unpublished before switching. To roll back, republish the previous theme. Canvas has separate [export limits](AI_EDITING.md).
