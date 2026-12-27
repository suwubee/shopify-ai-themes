// Compose examples in memory so the shipping templates stay untouched.
export const documentFor = sections => ({ sections, order: Object.keys(sections) })
export const section = (type, settings = {}, blocks = {}) => ({ type, settings, blocks, block_order: Object.keys(blocks) })
export const appType = 'shopify://apps/example/blocks/extra/fixture'
export const appBlocks = { [appType]: ({section}) => '<p data-example>' + section.id + '</p>' }
const copy = (title, image, text, link) => ({ title, image, text: '<p>' + text + '</p>', label: 'Explore', link })
const column = (...parts) => section('_column', copy(...parts))
const slide = (title, image, phone_image = null) => section('_slide', { title, image, phone_image, label: 'Shop the collection', link: '/collections/kitchen' })
export const promotions = section('slideshow', {}, {
  first: slide('Make space for a slow morning', 'studio', 'mug1'),
  next: slide('An evening by the window', 'lamp1'),
  last: slide('Take your music outside', 'speaker1')
})
export const editorial = documentFor({
  promotions,
  tiles: section('collection-tiles', { title: 'Shop by collection', selection: ['kitchen','living','audio','travel'] }),
  split: section('picture-text', {
    ...copy('Around the table', 'studio', 'A warm light, a favourite cup and a little music. Find the pieces that bring the room together.', '/collections/living'),
    tone: 'soft', picture_side: 'right', phone_first: 'copy'
  }),
  columns: section('columns', {}, {
    one: column('Start with colour', 'mug1', 'Bring a narrow stripe to the breakfast table.', '/collections/kitchen'),
    two: column('Choose your light', 'lamp1', 'A reading corner of your own.', '/collections/lighting'),
    three: column('Set the mood', 'speaker1', 'Small speakers that travel from room to room.', '/collections/audio')
  }),
  rich: section('content', { alignment: 'center', section_width: 'reading', tone: 'tint_2' }, {
    heading: section('heading', { title: 'The everyday edit' }),
    body: section('text', { text: '<p>A closer look at the things we reach for every day.</p>' })
  }),
  posts: section('article-row', { journal: 'journal', show_author: true }),
  movie: section('content', { tone: 'ink' }, {
    video: section('video', { tone: 'ink', display: 'showcase', heading: 'Inside the studio', poster: 'studio', external_film: 'https://vimeo.com/123456' })
  }),
  feature: section('featured-product', { featured_item: 'mug1' }, { extra: {type:appType} }),
  second: section('featured-product', { featured_item: 'lamp1', tone:'soft' }),
  answers: section('content', {}, { faq: section('faq', {}, {
    first: section('_question',{question:'What is included?', answer:'<p>Check the details for each item.</p>'}),
    second: section('_question',{question:'How do I clean it?', answer:'<p>Follow the care label.</p>'})
  }) }),
  rail: section('featured-products', { rail:true }),
  custom: section('custom-liquid', { custom_liquid:'<p>End of the collection</p>', alignment:'center' })
})
