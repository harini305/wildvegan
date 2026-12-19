// All copy and facts come from wildveganbali.com (see docs/source-audit/03-content-inventory.md).
// Prices are in thousands of rupiah, before 10% tax and 5% service, exactly as the source lists them.

export const WA = '62811383882';
export const PHONE = '+62 811-383-882';
export const EMAIL = 'eat@wildveganbali.com';
export const ADDRESS = 'Jl. Sugriwa No.16, Ubud, Gianyar, Bali 80571';
export const HOURS = 'Open daily 10:00–22:00';
export const MAP_Q = 'Wild Vegan, Jl. Sugriwa No.16, Ubud, Bali';
export const DIRECTIONS = 'https://www.google.com/maps/search/?api=1&query=Wild+Vegan+Jl.+Sugriwa+No.16+Ubud+Bali';

export const NAV = [
  ['story', 'Story'],
  ['menu', 'Menu'],
  ['desserts', 'Desserts'],
  ['drinks', 'Drinks'],
  ['know', 'Good to know'],
  ['visit', 'Visit'],
];

export const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/wildveganbali'],
  ['HappyCow', 'https://www.happycow.net/reviews/wild-vegan-ubud-347633'],
  ['TripAdvisor', 'https://www.tripadvisor.com/Restaurant_Review-g297701-d25547629-Reviews-Wild_Vegan-Ubud_Gianyar_Regency_Bali.html'],
];

export const img = (name, w) => `/img/${name}-${w}.webp`;

export const HERO = [
  { name: 'hero-flatlay', alt: 'Shared lunch on teak heart plates: salads, pumpkin soup, tofu skewers and a beetroot juice', pos: '50% 50%' },
  { name: 'hero-burger', alt: 'The green-bun vegan burger with a beetroot patty, split peas and tomato catsup', pos: '50% 52%' },
  { name: 'hero-hummus', alt: 'Hummus trio with flatbread on a teak heart plate over a jute mat', pos: '50% 50%' },
  { name: 'hero-tea', alt: 'Herbal tea service on heart plates with edible flowers', pos: '50% 44%' },
];

export const STORY = [
  {
    key: 'organic',
    label: 'Organic',
    text: 'Our wild greens are foraged in Bali by Made, a local herbalist whose knowledge of edible plants and medicinal herbs has been passed down through his family. He picks the freshest leaves, roots and seeds early each morning, and they come straight to our kitchen. Seasonal greens also come from our organic farm in Tabanan. Gotu kola and purslane, both used in traditional Balinese medicine, go into the Wild! salad.',
    photos: [
      { name: 'team-gate', w: [700, 1100], alt: 'The Wild Vegan team in sarongs at a carved Balinese gate' },
      { name: 'fruit-heart', w: [900], alt: 'Mangosteen, cacao, passion fruit and butterfly pea flowers on a heart plate' },
      { name: 'two-hearts', w: [900, 1400], alt: 'Nutri-Zen Ensemble and flatbread on two teak heart plates' },
    ],
  },
  {
    key: 'scratch',
    label: 'From scratch',
    text: 'Nothing here sits around. We cook every plate fresh when you order it, and we are strict about how clean our kitchen is. Every dish begins with organic ingredients and herbs chosen for what they do for your body, and we make all of it from scratch, from the house-fermented dill pickle in our burger to the kombucha, tepache, water kefir and ginger beer we brew on site.',
    photos: [
      { name: 'server', w: [700, 1100], alt: 'A Wild Vegan server arranging dishes on heart plates' },
      { name: 'herbal-tea', w: [700, 1100], alt: 'A pot of fresh herbal tea on a teak board' },
      { name: 'team-steps', w: [900, 1400], alt: 'The Wild Vegan team sitting together on the restaurant steps' },
    ],
  },
  {
    key: 'sugar',
    label: 'No white sugar',
    text: 'Leave room for dessert. Every sweet on our menu is made without refined sugar, using dates, maple syrup and bananas instead, and most are raw, so the nuts and fruit keep their goodness. The flowers decorating your dish are completely edible too. Many of our guests are not vegan or vegetarian at all. They just like the food, and the idea that you should feel better after you eat.',
    photos: [
      { name: 's-dragon', w: [800], alt: 'Raw dragon fruit cheesecake on a banana leaf' },
      { name: 's-strawberry', w: [800], alt: 'Raw strawberry cake with edible flowers' },
      { name: 'dessert-hearts', w: [900, 1300], alt: 'Desserts and tea laid out on teak heart plates' },
    ],
  },
];

// slot: cooked | raw | drink | dessert. kcal and benefit lines come from each dish page.
export const MENU = {
  mains: [
    { id: 'burger', name: 'Vegan Burger', price: 75, tag: 'Cooked', img: 'd-burger', kcal: 306, benefit: 'Beetroot, carrot and oats: vitamins A, C, K, E, B and folate' },
    { id: 'nutrizen', name: 'Nutri-Zen Ensemble', price: 115, tag: 'Cooked', img: 'd-nutrizen', kcal: 932, benefit: 'High in fibre for digestion, with protein and vitamins for immunity' },
    { id: 'tempeh', name: 'Tempeh Potato Steak', price: 75, tag: 'Cooked', img: 'd-tempeh', kcal: 384, benefit: 'Vitamins B2, B6, B12, C and K, with magnesium and potassium' },
    { id: 'jackfruit', name: 'Pulled Jackfruit', price: 80, tag: 'Cooked', img: 'd-jackfruit', kcal: 270, benefit: 'Low in fat, a good source of fibre, vitamin C and potassium' },
    { id: 'bbq', name: 'Fire Grilled-BBQ Tofu and Vegetables', price: 75, tag: 'Cooked', img: 'd-skewers', kcal: 309, benefit: 'Three skewers: protein, vitamin C, B vitamins and iron' },
    { id: 'salad', name: 'Wild! Signature Medicinal Salad', price: 75, tag: 'Raw', img: 'd-salad', kcal: 273, benefit: 'Wild greens such as gotu kola and purslane, foraged by Made' },
    { id: 'kale', name: 'Kale Power Blend', price: 85, tag: 'Raw', img: 'd-kale', kcal: 301, benefit: 'Four kales: vitamins B6, B9, C and E, iron and magnesium' },
    { id: 'wrap', name: 'Raw Collard Green Wrap', price: 65, tag: 'Raw', img: 'd-wrap', benefit: 'Vitamins A, C and K, with healthy fats from avocado' },
    { id: 'lasagna', name: 'Raw Vegan Lasagna', price: 80, tag: 'Raw', img: 'd-lasagna', kcal: 255, benefit: 'Zucchini noodles and two pestos: healthy fats and plenty of fibre' },
  ],
  starters: [
    { id: 'pumpkin', name: 'Pumpkin Soup', price: 45, tag: 'Cooked', img: 'd-pumpkin', kcal: 195, benefit: 'Pumpkin and carrot with cinnamon and star anise in coconut cream' },
    { id: 'corn', name: 'Corn Soup', price: 45, tag: 'Cooked', img: 'd-corn', kcal: 339, benefit: 'Corn, potato and garlic in coconut cream; 8.4 g protein' },
    { id: 'hummus', name: 'Hummus Trio', price: 65, tag: 'Cooked', img: 'd-hummus', kcal: 795, benefit: 'Chickpea, tahini and lemon: 27 g protein and 23 g fibre' },
    { id: 'skewer', name: 'Fire Grilled-BBQ Tofu skewer', price: 45, tag: 'Cooked', img: 'd-skewer', benefit: 'Tofu, mushroom, pineapple and capsicum: protein and vitamin C' },
    { id: 'salad-s', name: 'Wild! Signature Medicinal Salad', price: 35, tag: 'Raw', img: 'd-salad', benefit: 'Seasonal wild greens from the organic farm in Tabanan' },
    { id: 'kale-s', name: 'Kale Power Blend', price: 45, tag: 'Raw', img: 'd-kale', benefit: 'Four types of kale plus baby spinach' },
  ],
};

export const DESSERTS = [
  { id: 'dragon', name: 'Raw Vegan Dragon Fruit Cheese Cake', price: 55, tag: 'Raw', img: 's-dragon', back: 'Date, cashew nut, walnut, goji berry, orange, lime and dragon fruit.' },
  { id: 'orange', name: 'Raw Vegan Orange Cheese Cake', price: 50, tag: 'Raw', img: 's-orange', back: 'A raw orange cheesecake from our sugar-free dessert menu.' },
  { id: 'dates', name: 'Date Stuffed With Orange Peels', price: 35, tag: 'Raw', img: 's-dates', back: 'Date and orange peel. A simple raw sweet with no added sugar.' },
  { id: 'strawberry', name: 'Raw Vegan Strawberry Cake', price: 50, tag: 'Raw', img: 's-strawberry', back: 'Date, cashew nuts, walnut, agar agar and fresh strawberries.' },
  { id: 'roll', name: 'Banana Cinnamon Roll', price: 30, tag: 'Cooked', img: 's-roll', back: 'Banana, cinnamon and date. Life is short, but cinnamon rolls are forever.' },
].map((d) => ({ ...d, benefit: 'No refined sugar' }));

// colour = the drink's own tint, used by the fizz background
export const DRINKS = {
  ferments: {
    label: 'Ferments',
    line: 'Wild fermentation turns fruit into a living drink through the microorganisms already in it. We brew all five in house.',
    items: [
      { id: 'mango', name: 'Mango Passion Fruit Kombucha', price: 35, img: 'k-mango', color: '#E39A3B', note: 'Ripe mango and tangy passion fruit', benefit: 'Probiotics, enzymes and antioxidants' },
      { id: 'grape', name: 'Grape Kombucha', price: 35, img: 'k-grape', color: '#E0705A', note: 'Bali grapes in our tart house kombucha', benefit: 'A bubbly probiotic, antioxidant drink' },
      { id: 'kefir', name: 'Strawberry Lemonade Water Kefir', price: 35, img: 'k-grape', color: '#EE8A80', note: 'Juicy strawberries fermented with water kefir grains', benefit: 'Rich in probiotics' },
      { id: 'ginger', name: 'Nonalchohol Ginger Beer', price: 35, img: 'k-ginger', color: '#E8E2C4', note: 'Light, dry and effervescent', benefit: 'A probiotic drink for refreshment' },
      { id: 'tepache', name: 'Tapache', price: 35, img: 'k-tepache', color: '#E6DA6A', note: 'Pineapple, star anise, cinnamon, clove, ginger, a hint of chili', benefit: 'Fermented for gut health' },
    ],
  },
  teas: {
    label: 'Teas',
    line: 'Herbal and medicinal blends from traditional Balinese and global herbal practice, well suited to Bali’s tropical climate.',
    items: [
      { id: 'rosella', name: 'Rosella Tea', price: 30, img: 't-rosella', color: '#D2463F', note: 'Renowned for its anti-aging properties', benefit: 'Traditionally taken for hormonal balance' },
      { id: 'chocmint', name: 'Chocolate Mint', price: 30, img: 't-herbal', color: '#B9D88A', note: 'An aroma of chocolate, with a taste of orange citrus', benefit: 'Traditionally used to settle digestion' },
      { id: 'peppermint', name: 'Peppermint', price: 35, img: 't-service', color: '#A8DDA0', note: 'A classic after-meal tea', benefit: 'Traditionally used to support digestion' },
      { id: 'lemonbalm', name: 'Lemon Balm', price: 35, img: 't-herbal', color: '#E4E08A', note: 'Its name comes from the Greek word for honeybee', benefit: 'Traditionally used to calm stress and help sleep' },
    ],
  },
  juice: {
    label: 'Juice and coolers',
    line: 'Coolers made with tropical fruit and fresh herbs, and a super juice of eleven fruits and vegetables.',
    items: [
      { id: 'radiant', name: 'Radiant Health SuperJuice 280ml', price: 48, img: 'j-red', color: '#D8344F', note: 'Carrot, beetroot, apple, kale, spinach, ginger and more', benefit: 'Eleven fruits and vegetables: eat the rainbow' },
      { id: 'tamarillo', name: 'Tamarillo Passion Fizz', img: 'j-six', color: '#E05A4A', note: 'Fresh tamarillo and passion fruit' },
      { id: 'guava', name: 'Guava Mint Cooler', img: 'j-mocktail', color: '#F08C8C', note: 'Fresh guava and mint, served chilled' },
      { id: 'aztec', name: 'Aztec Mango Fizz', img: 'j-six', color: '#F2B13C', note: 'Ripe mango, Mexican mint and sparkling soda' },
    ],
  },
};

// /herbal-tea-blends, verbatim notes
export const TEAS_ALL = [
  ['Red Ginger', 'Spicy and warming, a Balinese favorite for settling the stomach.'],
  ['Indian Borage', 'Minty and herbal, a local favorite for coughs and colds.'],
  ['Peppermint', 'Refreshing and cooling, a classic after-meal tea.'],
  ['Roselle', 'A vibrant hibiscus-based tea rich in antioxidants.'],
  ['Lemon Balm', 'A calming herb traditionally used to ease stress and support sleep.'],
  ['Lemongrass', 'A gentle, citrusy tea traditionally used to support digestion.'],
  ['Pandan', 'Naturally fragrant, with a soft, sweet, vanilla-like aroma.'],
  ['Chamomile', 'A classic evening tea, traditionally used to wind down before sleep.'],
  ['Kencur', 'A traditional Jamu ingredient with a warm, earthy, peppery flavor.'],
  ['Ginger', 'Warming and spicy, traditionally used to settle the stomach.'],
  ['Soursop', 'A tropical leaf tea with a mild, earthy flavor.'],
  ['Butterfly Pea', 'Vivid blue, mild and floral, and rich in antioxidants.'],
  ['Rooibos', 'Naturally caffeine-free, with a smooth, slightly sweet taste.'],
  ['Sage', 'Earthy and aromatic, a traditional herbal tea in many cultures.'],
  ['Echinacea', 'A popular herbal tea, traditionally drunk during cold season.'],
  ['Rose Hip', 'Tangy and fruity, and naturally high in vitamin C.'],
  ['Mangosteen Peel', 'Made from the peel of the tropical mangosteen fruit, rich in xanthones.'],
  ['Passion Flower', 'Gentle and calming, traditionally used in the evening.'],
];

export const QUOTE = 'Very relaxing atmosphere, amazing service, and marvelous food. You can tell everything it’s made with devotion and love. It is pure medicine';

export const FAQ = [
  ['Is everything vegan?', 'Yes, 100%. No meat, dairy, eggs or animal products go into any dish, drink or dessert.'],
  ['Is the food halal-friendly?', 'Yes. The kitchen is fully plant-based and no alcohol goes into our cooking. We do serve beer and wine to guests who want it.'],
  ['Is it kosher-friendly?', 'Our plant-based menu may suit kosher-friendly dining, but we are not kosher-certified and cannot guarantee separate utensils. Please ask us about ingredients before ordering.'],
  ['Do you have gluten-free options?', 'Many dishes are naturally gluten-free or easily adapted, including the raw menu, salads, lentil curry and most drinks. Tell us about any intolerance when you order.'],
  ['Where does the produce come from?', 'Many vegetables come from a certified local organic farm, and our wild greens are foraged by Made, a local herbalist. Seasonal, locally grown and chemical-free.'],
  ['What should I order on a first visit?', 'The Vegan Burger with a Guava Mint Cooler or house kombucha, then a sugar-free raw dessert. We also cook Jackfruit Rendang and two Persian dishes: Green Persian Harmony and the Persian Protein Bowl.'],
  ['Do you serve breakfast?', 'No. We are open daily from 10:00 to 22:00 for lunch and dinner.'],
  ['Do I need to book?', 'Booking ahead is recommended in July, August and December. Walk-in guests are welcome, subject to availability.'],
];

export const SLOTS = {
  cooked: 'Cooked dish',
  raw: 'Raw dish',
  drink: 'Drink',
  dessert: 'Dessert',
};
export const slotOf = (item, kind) => (kind === 'drink' ? 'drink' : kind === 'dessert' ? 'dessert' : item.tag === 'Raw' ? 'raw' : 'cooked');
export const fmtK = (k) => `${k}K`;
export const fmtIDR = (n) => `IDR ${Math.round(n).toLocaleString('en-US')}`;
