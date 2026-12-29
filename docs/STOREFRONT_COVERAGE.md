# Storefront template coverage

The comparison uses the root templates in [Shopify Dawn](https://github.com/Shopify/dawn/tree/main/templates) and [Shopify Horizon](https://github.com/Shopify/horizon/tree/main/templates). The links follow the upstream main branches. Check again when upgrading. Shared filenames establish which page types are present. They do not establish feature parity or Shopify Theme Store approval.

## Standard storefront pages

All three skins inherit these files from the core. Use a private theme preview, real shop resources and the shop's own policies. Keep the current theme and resource assignments unchanged during a preview.

| Root template | What to verify | Useful regression |
| --- | --- | --- |
| `index.json` | Hero, ordered destinations, optional blog and populated shelves | Home page with one product and a shop without a menu |
| `list-collections.json` | Choose store order or sort by name, product count or publication date in either direction | Check both sides of the 24-item page boundary |
| `collection.json` | Facets, sorting, pricing and return to a previously opened product | Open a product from page two, then go back |
| `product.json` | Media, variant selection, price, inventory feedback and add to cart | Try keyboard zoom and an unavailable variant |
| `search.json` | Product cards, distinct articles and pages, suggestions and empty results | Include a page without a description, an article with an image and a non-matching query |
| `cart.json` | Quantity, remove, discounts, notes and checkout entry | Verify empty and filled carts in a test shop |
| `page.json` | One primary heading and merchant content | Check a body that starts with the same heading |
| `page.contact.json` | Labeled native contact fields and feedback | Inspect without submitting a customer message |
| `blog.json` | Article cards, tag archives, clear filters, pagination | Check zero, one and many posts, with and without covers |
| `article.json` | Cover, byline, related topics, comments when enabled, adjacent posts | Open a tag and return to the blog |
| `404.json` | Search, home and a catalog link when populated | Request an unknown path and verify HTTP 404 |
| `password.json` | Shop access and newsletter states | Use a development shop with its own password protection |
| `gift_card.liquid` | Balance, expiry, QR, copy, print and wallet availability | Use isolated fixtures for active and inactive gift cards |

For directory sorting see [Dawn's directory section](https://github.com/Shopify/dawn/blob/main/sections/main-list-collections.liquid). In the editor, choose **Collection order** on the collection directory. Its sorting scope is the directory. Individual collection product sort settings remain independent. An empty collection is skipped when rendering a tile and can still occupy a Shopify pagination slot.

The [blog tag route](https://shopify.dev/docs/storefronts/themes/architecture/templates/blog) uses real article tags. With no tags, the topic bar stays absent. A selected topic offers a link back to the unfiltered blog. When the blog is the first section, its first two covers load early. Lower home page rows keep lazy loading. Search cards use the result type and plain text from the excerpt or body. Only product cards offer purchasing controls.

## Eight alternate views

Open an unpublished preview first. Use an existing page, article, product or collection and [select its alternate view](https://shopify.dev/docs/storefronts/themes/architecture/templates/alternate-templates) with the query shown below. Preserve the preview session. Selecting the view does not create a page, assign a template to shop resources or add a menu link.

| File | Preview query | Merchant input |
| --- | --- | --- |
| `page.faq.json` | `?view=faq` | Add questions with complete answers under the FAQ block. A native contact form follows the answers. No answers are supplied. |
| `page.about.json` | `?view=about` | Pair a picture with verified copy, complete timeline entries and optionally select a journal. Empty blocks stay out of the storefront. |
| `page.guide.json` | `?view=guide` | Order related collections and choose a blog. |
| `page.campaign.json` | `?view=campaign` | Use eligible offers, evidence and real terms. |
| `collection.guide.json` | `?view=guide` | Write the description and check the skip link, filters and product list. |
| `article.shop.json` | `?view=shop` | Assign a collection or a per-article single collection reference at `custom.featured_collection`. |
| `product.bundle.json` | `?view=bundle` | Check the configured product and the actual purchase choices. |
| `product.launch.json` | `?view=launch` | Supply launch content and check eligibility before displaying an offer. |

## Platform boundary

Shopify renders [new customer account pages](https://shopify.dev/docs/apps/build/customer-accounts) and [checkout](https://shopify.dev/docs/apps/build/checkout). These storefront builds link to the platform. Custom account UI, payment processing and order creation require separate verification. Legacy account templates and shop-specific metaobject definitions are outside this comparison.

## Reproducing the checks

Use the setup in the root README, then run the following commands from the repository root.

```sh
npm run check
node --test --test-concurrency=1 tests/template-completeness.test.mjs tests/blog-topics.test.mjs tests/market-details.test.mjs tests/trail-details.test.mjs tests/pages.test.mjs
npm run build -- joy
npm run build -- market
npm run build -- trail
```

The across-theme checks use local fixtures. Inspect the built themes again with real portrait images, long product names and real navigation in an unpublished preview. Use the [release checklist](RELEASE.md) for the additional steps before publishing.
