# Changelog

## Unreleased

- Load variant switching code with the first option request. Product pages now have a 25,000-byte compressed budget for initial scripts, styles and inline CSS in the normal and campaign fixtures.
- Preserve app controls, linked product properties and subscription choices. A product change event exposes the restored quantity, selection and URL.
- Merge independent additions to previously empty block lists and preserve app embed settings. Flag an application replacement that competes with merchant edits.
- Show stock errors while the cart checks for partially accepted quantities. A recovery read never repeats the original add.
- Fixed cart edits that could block the next addition after closing or replacing a drawer. A quantity restored during a save respects the latest edit.
- Kept the shopper's position when they interact during a slow return to search or collection results.
- Removed listing assets from missing pages, moved article and password styling out of the shared bundle and skipped phone purchase bar measurements on desktop.
- Restored keyboard scrolling on wide tables after section reloads and released listeners for expired promotions.
- Protected source trees and the previous build on failed ZIP replacement. Upgrades now flag conflicting block placements and deletions of moved IDs.
- Fixed quoted font family names on uploaded themes. Portrait collection images used automatically in a hero keep their proportions.
- Added FAQ and About page views, native blog topics, collection directory sorting, richer search results and a recovery search on missing pages.
- Refined Joy product prices, Market short searches and keyboard focus, and Trail price alignment and wrapping headings.
- Added guide pages, collection guides and shoppable articles to the shared theme. The shortcut row accepts ordered collections, a guide page, a blog and a directory link. Product pages can show their own collections.
- Added a responsive journal row to the home page, adjacent article links and collection directory fallbacks for shops without a configured menu. Single posts and posts without covers use the space available.
- Added phone and desktop coverage for the new templates, including translated links, empty collections, portrait photos and unconfigured article shelves.

## 0.1.0 (preview, 2026-12-27)

See the [release notes](docs/releases/v0.1.0.md) for what has not been tested yet.

- Product forms show named options, including a single size, and preserve the selected variant ID. Galleries have a pointer magnifier, touch and keyboard controls, and a full-image link if the viewer cannot load.
- Collection and search results keep portraits at full width beside square photos without cropping. Trail scales its default heading on narrow screens in all six languages.
- Coupons now need a code and either a headline or terms. Matching lines display once in coupons, deadlines, promises, milestones, steps, banners, story copy and footer text.
- The third draft confirmed timeline headings, short events and text logo sizing on the storefront. Documented when to retry Sidekick after uploading a theme.
- Fixed text logo sizing and milestones with just a title or sentence. Added optional headings to Brand timeline, Specifications, In the box and Size guide.
- Made short instructions, promises, unitless specifications, collection choices and videos visible with minimal input. Editor hints identify missing fields. Added a themed search clear button and more room in multiline fields.
- Recorded the second development-store draft, added two editing requests and tested settings and Add section presets against rendered output.

- Added the Brand timeline block and section preset with up to eight merchant-supplied events. Documented the 2026-12-27 Sidekick and Canvas trials and added editing evaluations for timelines and unnamed coupons.
- Aligned desktop product galleries and search suggestions, separated password signup from the introduction and suppressed duplicate quantity pricing. Kept sharing on the product page and loaded optional gallery and shelf assets only when needed.
- Added labelled listing counts, filter samples, clear-all links, mixed search suggestions and full product names. Improved return position and sparse collection navigation.
- Added header account access, sized logos, grouped menus, a phone drawer and optional navigation on upward scroll. Added footer menu fallback, social icons, Follow on Shop and a compact empty notice hint.
- Updated page headings, form feedback, password signup, font faces, larger text, optional variant sharing, model controls, link previews and image loading.

- Added page layout presets and local spacing controls, collection tiles, article rows, publication details and moderated comment feedback. Added manual slides, external video on request, independent featured products, Custom Liquid and editor selection handling.
- Shared purchasing rules across featured products and product pages. Kept form IDs and selections local to each instance.
- Fitted picture backgrounds to the image, unified toned section spacing and preserved the banner gap across empty shelves. Updated play controls, volume pricing and specification labels.
- Named built-in components in both Sidekick phrase lists.
- Initial MIT release with Core, Joy, Market and Trail. Each builds a versioned upload archive with theme metadata and editing guides.
- Added Trail’s hiking catalogue, three palettes and a fictional outdoor preview. Compare and Summary cards can show up to three measurements from a single value or list.
- Tests discover themes and read layout settings from each build. New scaffolds include three presets. Scrolling shortcuts have navigation controls and desktop shelf widths account for fractional gaps.
- Fixed the hero and recovery shelves when a collection or menu is missing. The preview and checker now catch unsafe numeric comparisons on resource lookups.
- Clarified storewide settings after a Sidekick trial. Added selectable editor hints for empty shelves, matched purchase controls, removed empty FAQ spacing and folded order notes in both carts.
- Fixed the one-product hero, shelves and paginated search by stripping captured handles and looping over results. Added simulator coverage, checks and a separate draft diagnostic archive command.
- Shared browsing, product and cart flows, six storefront languages, campaign blocks and a bilingual component catalogue.
- Preserved product colours on tinted tiles, aligned campaign and shelf content, localised dates and limited live countdowns to the last 14 days.
- Unified corner settings across skins, added optional cart app placements and clarified how agents apply stated shop terms.
- Added page or drawer selection, eligible express checkout on both carts, variant payment terms, named line prices and estimated costs. Cart edits wait for confirmation before checkout.
- Distinguished unavailable combinations from sold-out variants. Added cart-aware limits, plan choices, optional vendor and SKU, personalisation for marked products, recipient recovery, issued card actions and explicit form labels.
- Split lightweight product facts from campaign assets.
- Updated the editing guide with what Shopify documents for Sidekick in the theme editor: global settings, existing sections and blocks, and saving.
- Added fixture previews, browser tests, documentation link checks, recolouring, scaffolding, three-way upgrades and a local editing evaluation harness.

See the [release checklist](docs/RELEASE.md) for store verification still required.
