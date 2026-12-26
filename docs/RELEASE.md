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
