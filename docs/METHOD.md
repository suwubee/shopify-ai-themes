# Designing a theme around shopping decisions

[简体中文](METHOD.zh-CN.md) · [Marketing components](MARKETING.md) · [Lessons](LESSONS.md)

Take a shallow tray. Someone buying it for a drawer needs the **outside width**, including the lip. Someone buying it as a gift wants to see what fits in it and whether the box is included. Give them different ways into the catalogue. By the time either person adds the tray, both should know the size, finish, pack count and price of the exact item going into the cart.

This is our design method for a person or an AI agent working from the [shared base](../ARCHITECTURE.md). The order, dimensions and review criteria below are project conventions. We link platform requirements separately. Treat the numbers as design targets and worked examples. Measure each new composition.

## Start with the question

What an assistant can set must visibly do something. Ask for the least that makes sense, name what is missing. Check the storefront with minimal input and with optional pictures removed. Keep evidence requirements for claims.

Write a one-sentence thesis before choosing colours. For example, “Help people rule out storage products that won't fit before they open a second tab.” Pick a product that makes the thesis difficult to satisfy. Try two sizes, several finishes, a long model name and one unavailable combination. List what you can prove about it, who supplies each fact and which fields vary by option.

Sketch three journeys on the same data. Browse from home, search for a known model, then open a link to a particular finish. Sketch the return trip too. If opening a product loses the search term, filters or place in the list, comparison has become a memory test.

When space runs out, protect the facts of the transaction first, then the ability to act, then comparison, brand expression and optional promotion, in that order. Remove repeated words and decoration first. Keep restrictions where they can change the decision.

## Give each page a job

| Page | Questions in reading order | What to put in reach |
| --- | --- | --- |
| Home | What can I buy here? Where should I start? Is there a real example? | One lead with a clear action, useful shortcuts, then a shelf of products. Put a quiz, guide or campaign after that first shelf. |
| Collection directory | Which part of the catalogue has what I need? | Populated groups, recognisable labels and a route to all products. |
| Collection | Am I in the right range? What can I rule out? Which items deserve a closer look? | Heading and count, filters, sort, applied conditions, comparable cards, then pagination. Move long introductions below the grid. |
| Search | Did it understand my query? Which result matches? What can I change? | Keep the original query, exact matches and active filters visible. Separate alternatives from exact results. Give a failed request a retry and an empty result a way to broaden the search. |
| Product | What is it? What will this version cost? Is it right for me? Can I buy it? | Use the purchase sequence below. It must make sense when this is the first page visited. |
| Cart and drawer | Did I add the right thing? Can I correct it? What will I pay next? | Show item, options, plan, quantity, line amount and removal. Explain reductions, estimated costs and total. Put checkout before optional additions. |
| Guides, articles and policies | Does this apply to me? What are the exceptions? Where next? | One main heading, a direct answer, conditions, supporting detail and a relevant link. Use the same readable column for pasted content. |
| Contact, access and gift card | What do I need to enter or use? Did it work? | Label fields. Keep errors beside inputs. Show the balance and redemption details for a usable card. Provide a clear status otherwise. |
| Missing page or empty cart | What happened? Where can I go? | Explain briefly, then offer a working search, category or return link. |

Keep search, navigation and cart access familiar across pages. A campaign can add a route into the catalogue. Keep the ordinary category tree available when the campaign ends.

### Arrange information for the way it will be read

On a shelf, the eye moves sideways. Use one picture ratio and stable positions for names and prices. Use the shortest measurements that decide fit. Compare and Summary cards take one to three values from `custom.key_spec` in order. Use `spec_count` to limit them to what fits on one line. The first value also appears on the product page. Let the price follow the last real fact. A neighbouring card with reviews should never force a blank review line on this one. Group the selling price, valid reference price and unit. Show a range or a qualified starting price when no single price describes the choices.

On a product page, lead with the category and the difference that matters. Write “Outside width including rim” beside the measurement. Leave usable inside width unknown until measured. Put pack size, model and fit in visible text even if the photo shows them. Align units down a comparison table. Make the first sentence of a longer section answer its heading.

Try 8 px between related items and 12 px between groups. Hide the borders. Can you still tell which amount belongs to which product? Shrink the screenshot. Can you still point to the next action?

### Find and return

Keep one working search field at each width, including shops with articles alone. Put Shopify’s returned total beside the listing heading. Keep text beside samples. Clear criteria without losing the query or sort. A sparse directory page can lead to another page of groups or to all products. Keep full names on cards. In the 200-character fixture four complete listing pictures fit at 390 × 844 across all three themes. The ordinary target stays six.

Use the grouped menu for deep trees and the returning header when people repeatedly switch categories. Check the last leaf, Escape, focus and the original scroll position. Test a portrait logo, a wide logo and the shop name. Use the shop footer menu once. Supply only verified social links. Confirm Shop eligibility and account navigation in a draft.

### Arrange content in the editor

Start with Picture beside text, Equal columns or Rich text in Add section. For a sequence, alternate the picture side and set the first item on phones independently. Keep only complete links. Use two to four columns for comparable subjects and reading width for longer copy. Room above and below follow the store rhythm by default. Start or centre applies locally. Preserve the existing lead and first shelf when adding editorial content.

Brand timeline shows up to eight real events in editor order, across on desktop and down on phones. A title or sentence is enough. Show the year when supplied. A year alone stays hidden. Leave the heading blank to keep the translated title.

Collection tiles follow a hand-picked list or up to six populated collections from the first 50. Each uses its own picture, then its first product’s picture, then a box symbol. Product grid spacing on search and collection pages is independent of storewide density. Latest articles follows the chosen blog’s publication order. Dates use the store language. Authors are optional on each surface. Comment pages follow the blog’s moderation policy.

Promotional slides move by hand. Check the first image, phone crop, last link and reduced motion. Video demonstration accepts an upload or an external link. Title and poster are optional. Featured product keeps the gallery, terms and purchasing together. Custom Liquid is for reviewed integrations. Select a hidden slide, question, card or drawer in the editor, move the section and verify its state after deselection.

## Spend the first screen in CSS pixels

Measure at scroll position zero after fonts and images settle. Check loading separately. Record the visible viewport and subtract any covered area, including bottom bars and safe areas, once. Record the bottom edge of the actual button and test that a tap reaches it. Count a product picture only if it loaded and its entire frame is in view. Exclude banner art, placeholders, duplicates and fragments of the next row. Count complete cards with names and prices separately.

Use a populated catalogue with ordinary names for this baseline. These are minimum picture counts for a new design. The tablet listing target applies our two-row rule at three columns.

| Viewport | Home, first shelf | Collection and search | Main banner ceiling |
| --- | ---: | ---: | ---: |
| 390 × 844 | 2 | 6 (3 rows of 2) | 422 px |
| 768 × 1024 | 6 | 6 (2 rows of 3) | 512 px |
| 1440 × 900 | 6 | 8 with eight results, aim for 10 with two full rows of five | 450 px |

Keep the lead within half the screen at heights of 800 px or more. Its ceiling is only one constraint. The shelf must still fit. Give a full catalogue at least three useful shopping entrances. At 375 × 667 keep the home action complete, start the shelf in view and aim for four complete listing pictures. With two active filter chips allow four on the reference phone. Record any further loss with the exact content that caused it. Show a small catalogue honestly.

### Home height budget

Start with the [component registry](../core/registry/) and add up the blocks that can appear together. Here is one phone allocation.

| Part | Height | Running bottom edge |
| --- | ---: | ---: |
| Linked announcement | 44 | 44 |
| Navigation header | 60 | 104 |
| Main banner including action | 311 | 415 |
| Shortcuts | 44 | 459 |
| First shelf including heading and first row | 325 | 784 |

That leaves **60 px** for any additional gaps or wrapping. An empty announcement costs zero. A single plain line can take 34 px. Give a linked line the full 44 px target. A denser header can drop from 60 to 52 px with a notice if the controls still fit. Try a single 76–81 px row on desktop. If a long menu needs 138 px over two rows, measure again with the announcement. On a portrait tablet put copy beside the picture before enlarging the phone stack.

For a two-column listing, start the grid at y = 163. A 160 px picture, 69 px of information and 12 px gap give a row pitch of 241. The third picture ends at **163 + 2 × 241 + 160 = 805**. Only 39 px remain. A separate 44 px filter row costs two complete pictures. An extra 10 px on every card costs 20 px before the third row. This is why a short collection description can belong after the products.

### Fit the purchase form, including the button

At **390 × 844**, test a buyable item with a linked announcement, rating, one offer and two option groups. Require the main picture, name, price, evidence, offer, all choices, quantity and **the full inline Add to cart button** above the usable bottom edge. A floating shortcut cannot pass this test for the inline form.

A worked layout uses 44 px for the announcement, 52 for navigation, 305 for media, 32 for identity, 24 for evidence, 72 for the offer, 44 per option group and 56 for the quantity and purchase row. Allow 53 for all gaps. The button ends at **726 px**. The remaining 118 px can absorb wrapping and larger text. Recalculate when a plan selector, app or required input appears.

At 375 × 667 or 320 × 568 the action may need a bottom bar. Show the price and a button at least 44 px tall when the inline action is out of reach. Use the same form, variant, plan, quantity, price and errors. Guide incomplete choices back to the first missing field. Yield to the keyboard, dialogs and footer. Hide the bar when the original action returns. Apply the same logic to checkout. With two ordinary cart lines on the reference phone, fit the heading, total and full checkout action.

Never clip a price, renewal term, delivery restriction or required choice to meet a target. For extreme titles, zoom or translation, let the layout grow and report what moved below the fold.

## Assign slots before adding components

A slot describes a shopper's question, its position, permitted content and height allowance. It can share a line with another slot. It costs nothing when empty. The labels below describe the design. Check the registry for the actual component hosts and their allowed settings.

- **Home** moves from lead (H1) to shortcuts (H2) to first shelf (H3). Follow with an optional question or coupon (H4), a supported ranking (H5), another shelf (H6) and service information (H7).
- **Listing** moves from title and optional short introduction (L1–L2) to controls (L3), grid (L4) and pagination (L5). Empty results get recovery actions (L6). Long copy goes last (L7).
- **Product** starts with media (S0), name and price (S1), rating and a decisive fact (S2), one offer (S3), options and availability (S4), then quantity and purchase (S5). Follow with delivery and returns (S6), full reviews (S7), details and answers (S8), compatible additions (S9) and alternatives (S10). Move any disqualifying condition ahead of submission.
- **Cart** keeps editable lines, progress if justified, totals and checkout together. At most two relevant extras follow. Nothing is preselected.

### Eight rules for combining modules

1. **Remove empty slots.** Omit heading, wrapper, gap and any link to missing details. Keep setup instructions in the editor.
2. **Give each decision one main offer.** Choose the first eligible offer in the [priority order](MARKETING.md). Several quantity tiers can explain one deal.
3. **Give each card one signal.** Sold out takes precedence over sale and low stock. A second promotional chip beside the price also counts.
4. **Respect the slot.** Check page, parent and data requirements. Keep essential purchase controls fixed. Give extensions deliberate positions.
5. **Pay for every row.** Add its height and margins to the budget. Move a coupon after the first shelf if it displaces products.
6. **Read each fact from one source.** Share the price, shipping threshold and rating across all appearances. Recheck hand-written announcements when terms change.
7. **Keep decision order.** Removing reviews may bring options closer. It should never move a recommendation ahead of the buy button.
8. **Require evidence.** Ask who measured the claim, for which item and market, over what period. Suppress expired, conflicting or unsupported claims.

## Make a style that survives a change of colour

Return to the thesis. A fit-first design could open with model search, use aligned rows and show a dimension drawing second in the gallery. A gift guide could open with recipient and budget, use square scenes and follow the first photograph with a view of the packaging. Use the same product facts in both.

| Decision | What to specify in the design brief |
| --- | --- |
| Palette | Set reading surfaces, text, primary action, highlight and tints. In this project “main colour” means `settings.palette.brand`. Derive readable pairs in the shared token snippet. |
| Tone | Choose a regional role such as `page`, `soft`, `ink` or `brand`. Check nested cards, links, errors and focus after recolouring. Also choose a voice for labels and help. |
| Type | Set display, body, price and model styles. Start long text at 16 px with 1.5 line height. Check real scripts, fallback fonts and wide numerals. |
| Shape | Specify corners, borders and selected states for panels, cards and controls. Keep controls recognisable without colour. |
| Pictures | Choose ratio, framing and sequence. Keep opaque photos untinted. Fit transparent cutouts inside the frame. Check tall products, pale finishes and the selected colour. |
| Density | Choose a spacing unit, padding and columns after subtracting any sidebar. Start at 148 px per ordinary card or 280 px per specification row. |
| One memorable detail | Repeat one useful motif sparingly. A ruler tick can join dimensions to a drawing. A ticket notch can identify a copyable code. |

**Test for a recolour.** Give every theme identical products, hide the marks and turn the screens grey. Point to differences in at least three of five areas — home structure, card composition, gallery, type hierarchy and density. Swap palettes and repeat. If the only clue is the logo, revisit the thesis.

For an agent, read the schema for settings and the registry for intent. Prefer settings, composition, `skin.css` and decoration hooks. Keep merchant selections and stable identifiers. Document the reason and original digest for a necessary base replacement. Ask for missing commercial facts before changing terms. A request to change the main colour needs only the palette edit and checks of the resulting states.

The saved `corner_style` sets panel radius, pill and round control roles in `theme-tokens`. Sharp sets all three to zero and removes Joy’s ticket cutouts. Soft uses 8 px throughout. Round uses 24 px, 100 px and 50% respectively. Only the colour sample and draggable comparison thumb retain a circular shape under sharp. Apply these roles in both shared styles and skins.

### Check the object against its source

A tile sits behind a cutout. Use normal compositing and keep the original ground on every opaque image. For white on white use a fine frame. Choose **contain** to preserve the whole picture. **Cover** crops the frame. The showroom uses transparent versions of the fixture illustrations. Nothing removes a background in the shop.

In Chromium, compare a tile with the same unstyled picture at equal scale. Mask the ground using opaque subject pixels from the matching cutout, or exclude near-white pixels on the white-ground JPEG. Average each sRGB channel, convert each mean to CIELAB under D65 and measure ΔE76. Require at most 3 **per image per tint**. Inspect details separately because a mean can hide a local change.

## Review the states that change the answer

| Try | What a shopper should see or be able to do |
| --- | --- |
| New shop, no setup | Use existing menus and products. With no products, give a short welcome and a useful destination if one exists. Hide empty collections and unconfigured claims. |
| One product or a short row | Show one deliberate feature or a smaller grid. Omit “View all” when it leads to nothing more. |
| No photos | Collapse the split banner into a compact text panel. Use a recognisable placeholder on cards, in the gallery and in the cart. |
| Long names | Try 100 and 200 characters with the widest price pair. Give the title its own line. Check suggestions, breadcrumbs, drawer, cart and sticky bar too. Keep identifying options readable. |
| Sold out | Open the unavailable option directly. Preserve its name, price and picture, explain why buying is disabled and let the shopper choose another. |
| Sale or foreign currency | Change variant, quantity, language and market. Recheck units, reference price, savings and cart total. Hide thresholds in an incompatible currency. |
| Slow or lost connection | Keep the last confirmed state, prevent duplicate submits, read the cart after an uncertain result and clear old errors after success. |
| JavaScript off | Follow real links, submit search and filters, paginate, select an option, add, edit and reach checkout with ordinary forms. |

## Before calling a page finished

1. **Can I tell what I am buying, which version, how much and what happens next?** Read the page without the surrounding journey. Check every visible claim against its source.
2. **Can I reach the action?** Measure the baseline, then add a notice, long menu, filters, translation and an app. Check 320 px, both tablet orientations and 200% zoom. Aim for 44 × 44 px touch targets, 4.5:1 ordinary text contrast and 3:1 for large text and essential control boundaries. Check keyboard focus, Escape, reduced motion and overlap.
3. **Does it still work after another action?** Search, filter, load more, go back, change options, scroll, double-click, edit one of two personalised lines and remove the last item. Inspect the whole page after each step.
4. **What did we actually verify?** Separate fixtures, an authorised unpublished preview with real catalogue content, real devices and any authorised live checks. Record viewport, language, currency, configuration, picture count, button edge and usable edge. Mark each result passed, failed, untested or awaiting merchant data.

Turn a defect into a [lesson](LESSONS.md). For example, a collection introduction moves below the grid visually but stays above it in reading order. Appending products now jumps past them. Reproduce with a short introduction. Align reading and visual order, then check the first new card's position and focus. Test with and without the introduction. Run the check against the broken and fixed versions. Look for other pages using the same pattern. Keep the general rule here and the exact dimensions with the style.

### Check loading on a saved draft

- Use the same URLs, locale and device profile for the baseline and draft. Confirm the theme ID and record the preview bar. Repeat cold loads of home, collection, product, search and cart. Report the median, run count and failures. Keep lab timings separate from field interaction data.
- Compare the grid position before and after filters initialize. Inspect the selected variant's first photo in the network panel. Check its requested width at device scale, hidden thumbnail requests, keyboard selection, zoom and the fallback with JavaScript disabled. Repeat with one portrait, a full mixed grid and a final page of one.
- Check [theme performance guidance](https://shopify.dev/docs/storefronts/themes/best-practices/performance) and [Theme Store review requirements](https://shopify.dev/docs/storefronts/themes/store/requirements) separately. Keep the same products and theme when measuring an [app's storefront impact](https://shopify.dev/docs/apps/build/performance/storefront). Load extension assets with the blocks that use them. Keep catalog imports and background synchronization out of the storefront request.

## Applying the method to different catalogues

**Two shelves serve different purposes.** The first gives an overview. Change the rhythm for the next decision with larger pictures, a compact list or a scrolling row. Use populated collections or the real catalogue. For one source, set the second shelf’s `start_after` to the number shown on the first. Reset it to zero for a different collection. Hide a shelf with nothing left. Never invent categories or duplicate products to fill a row.

Joy leads with a single purchasable object, a price and a gift menu. Its first shelf ends after six products. A second pair ends with a browse link when there is more to see. Market puts desktop search 10 px from the top in an 84 px two-row header and keeps the catalogue lead within 320 px for ordinary content. A comparison grid gives way to a small-picture list. Trail puts two measurements above the price and follows its six-item grid with a scrolling shelf. Its full table opens beneath the purchase controls when data exists. Every theme uses the shared card, product form and cart.

The test suite discovers folders under `themes/`. It reads the built templates, section defaults and saved settings to predict shelf counts, image loading and gallery position. A new theme needs no entry in a test file. The same limits on header height, complete pictures and compressed assets apply to every theme.

Measure the built themes after the selected fonts settle. Include saved palettes, long names, real evidence and missing photos. Budget and occasion shortcuts require a menu with working destinations. Without it, show populated collections. Show a discount code with a merchant headline or terms. Use an absolute end only for a real deadline.
