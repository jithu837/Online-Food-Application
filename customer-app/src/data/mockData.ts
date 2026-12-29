import { Address, CuisineKey, FilterKey, Order, Restaurant } from '@/types';

export const CUISINE_ITEMS: { key: CuisineKey; label: string }[] = [
  { key: 'All', label: 'All Curated' },
  { key: 'Artisan Bakery', label: 'Artisan Bakery' },
  { key: 'Japanese', label: 'Japanese' },
  { key: 'Modern Indian', label: 'Modern Indian' },
  { key: 'Pasta', label: 'Pasta' },
  { key: 'Desserts', label: 'Desserts' },
  { key: 'Mediterranean', label: 'Mediterranean' },
];

export const FILTER_CHIPS: { key: FilterKey; label: string }[] = [
  { key: 'under30', label: 'Under 30 min' },
  { key: 'topRated', label: '4.5+ Rated' },
  { key: 'pureVeg', label: 'Pure Veg' },
  { key: 'curated', label: 'Curated Picks' },
];

export const SAVED_ADDRESSES: Address[] = [
  {
    id: 'addr-indiranagar',
    label: 'Home — 12th Main',
    shortName: 'Indiranagar',
    line1: '18, 12th Main Road, HAL 2nd Stage',
    line2: 'Indiranagar, Bengaluru 560038',
    landmark: 'Opposite Third Wave Courtyard',
    etaNote: '18–25 min avg.',
    type: 'home',
  },
  {
    id: 'addr-lavelle',
    label: 'Studio — Lavelle Road',
    shortName: 'Lavelle Rd',
    line1: 'Suite 4B, The Courtyard Residences',
    line2: 'Lavelle Road, Bengaluru 560001',
    landmark: 'Near UB City Amphitheatre',
    etaNote: '25–32 min avg.',
    type: 'work',
  },
  {
    id: 'addr-koramangala',
    label: 'Residence — 3rd Block',
    shortName: 'Koramangala',
    line1: '402, Banyan Terrace Apartments',
    line2: 'Koramangala 3rd Block, Bengaluru 560034',
    landmark: 'Behind Raheja Arcade',
    etaNote: '22–28 min avg.',
    type: 'other',
  },
  {
    id: 'addr-sadashiva',
    label: 'Parents — Sankey Tank',
    shortName: 'Sadashivanagar',
    line1: '7, Gulmohar Lane, Armane Nagar',
    line2: 'Sadashivanagar, Bengaluru 560080',
    landmark: 'Next to Sankey promenade',
    etaNote: '30–38 min avg.',
    type: 'other',
  },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'maison-verbena',
    name: 'Maison Verbena',
    tagline: 'Laminated viennoiserie & seasonal French tarts baked at dawn.',
    cuisine: 'Artisan Bakery',
    cuisineSubtitle: 'French Patisserie · Sourdough · Single-Origin Coffee',
    rating: 4.9,
    reviewCount: 412,
    etaMin: 20,
    etaMax: 25,
    distanceKm: 1.4,
    priceTier: '₹₹₹',
    costForTwo: 1600,
    isPureVeg: true,
    isCurated: true,
    badge: 'Atelier Pick',
    neighborhood: '12th Main, Indiranagar',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464839/foodexpress/menu/gxrs0zrae709ve5u7oqs.jpg',
    openHours: '07:30 AM – 09:30 PM',
    chefNote: 'All butter viennoiserie is fermented for 48 hours using Normandy cultured butter.',
    categories: ['Viennoiserie', 'Tartines & Loaves', 'Patisserie'],
    dishes: [
      {
        id: 'mv-croissant',
        restaurantId: 'maison-verbena',
        category: 'Viennoiserie',
        name: 'Beurre de Baratte Croissant',
        description:
          'Twenty-seven delicate honeycomb layers of cultured butter pastry, baked to a deep amber shatter.',
        price: 340,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464840/foodexpress/menu/ibmve1sicl7ehwwqyuuw.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '12 min',
        calories: '310 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'single', label: 'Single Pastry', serves: '1 piece', priceDelta: 0 },
          { id: 'pair', label: 'Morning Duo', serves: '2 pieces', priceDelta: 300 },
          { id: 'box4', label: 'Boutique Box of 4', serves: '4 pieces', priceDelta: 880 },
        ],
        addOns: [
          { id: 'whipped-butter', label: 'Sea Salt Whipped Butter', price: 85, isVeg: true },
          { id: 'fig-compote', label: 'Wild Fig & Honey Compote', price: 120, isVeg: true },
          { id: 'hazelnut-praline', label: 'Piedmont Hazelnut Praline', price: 150, isVeg: true },
        ],
      },
      {
        id: 'mv-pistachio-escargot',
        restaurantId: 'maison-verbena',
        category: 'Viennoiserie',
        name: 'Iranian Pistachio & Orange Blossom Roll',
        description:
          'Crisp laminated swirl filled with roasted Bronte pistachio frangipane and a veil of blossom glaze.',
        price: 420,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464842/foodexpress/menu/c28ilad7wyjxkisi21co.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '15 min',
        calories: '390 kcal',
        allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
        portions: [
          { id: 'single', label: 'Individual Roll', serves: '1 piece', priceDelta: 0 },
          { id: 'pair', label: 'Shared Pair', serves: '2 pieces', priceDelta: 380 },
        ],
        addOns: [
          { id: 'espresso-pour', label: 'Cold Brew Pairing (180ml)', price: 240, isVeg: true },
          { id: 'mascarpone', label: 'Vanilla Bean Mascarpone', price: 110, isVeg: true },
        ],
      },
      {
        id: 'mv-burrata-tartine',
        restaurantId: 'maison-verbena',
        category: 'Tartines & Loaves',
        name: 'Heirloom Tomato & Burrata Tartine',
        description:
          'Charred country sourdough draped in creamy artisanal burrata, confit cherry tomatoes, and aged balsamic.',
        price: 680,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464843/foodexpress/menu/dsjmmfzqt3y143npoukt.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '18 min',
        calories: '460 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'half', label: 'Solo Slice', serves: '1 slice', priceDelta: 0 },
          { id: 'full', label: 'Atelier Platter', serves: '2 slices', priceDelta: 460 },
        ],
        addOns: [
          { id: 'truffle-oil', label: 'White Truffle Oil Drizzle', price: 140, isVeg: true },
          { id: 'avocado', label: 'Smashed Hass Avocado', price: 160, isVeg: true },
          { id: 'micro-basil', label: 'Pine Nut Pesto Side', price: 120, isVeg: true },
        ],
      },
      {
        id: 'mv-country-loaf',
        restaurantId: 'maison-verbena',
        category: 'Tartines & Loaves',
        name: 'Heritage Levain Country Loaf',
        description:
          'Stone-milled heirloom wheat boule with a caramelized blistered crust and open, tender crumb.',
        price: 390,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464844/foodexpress/menu/cuqlqxnm6ltanjefmhcs.jpg',
        isVeg: true,
        prepTime: '10 min',
        calories: '1240 kcal (whole loaf)',
        allergens: ['Gluten'],
        portions: [
          { id: 'whole', label: 'Whole Loaf (650g)', serves: '6–8 slices', priceDelta: 0 },
          { id: 'sliced', label: 'Thick-Sliced Whole Loaf', serves: '10 slices', priceDelta: 0 },
        ],
        addOns: [
          { id: 'cultured-butter', label: 'Rosemary Cultured Butter', price: 120, isVeg: true },
          { id: 'olive-tapenade', label: 'Kalamata Olive Tapenade', price: 160, isVeg: true },
        ],
      },
      {
        id: 'mv-lemon-tart',
        restaurantId: 'maison-verbena',
        category: 'Patisserie',
        name: 'Meyer Lemon & Yuzu Meringue Tart',
        description:
          'Silky citrus curd encased in toasted almond sablé, crowned with softly torched Italian meringue.',
        price: 490,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464846/foodexpress/menu/tcwxd9vw5ncnkvbo7yxv.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '12 min',
        calories: '360 kcal',
        allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
        portions: [
          { id: 'individual', label: 'Individual Tart', serves: '1 guest', priceDelta: 0 },
          { id: 'duo', label: 'Celebration Box of 2', serves: '2 guests', priceDelta: 440 },
        ],
        addOns: [
          { id: 'gift-note', label: 'Handwritten Wax-Seal Card', price: 60, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'kuro-atelier',
    name: 'Kuro Atelier',
    tagline: 'Seasonal Edomae omakase boxes and wood-fired robata.',
    cuisine: 'Japanese',
    cuisineSubtitle: 'Omakase · Artisanal Ramen · Matcha Bar',
    rating: 4.8,
    reviewCount: 289,
    etaMin: 25,
    etaMax: 30,
    distanceKm: 2.3,
    priceTier: '₹₹₹₹',
    costForTwo: 3400,
    isPureVeg: false,
    isCurated: true,
    badge: 'Chef’s Table',
    neighborhood: 'Lavelle Road',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464848/foodexpress/menu/bu312kqj2tnyr5a4f2kr.jpg',
    openHours: '12:00 PM – 11:00 PM',
    chefNote: 'Sushi rice is seasoned with three-year aged red akazu vinegar and served slightly warm.',
    categories: ['Omakase Boxes', 'Small Plates', 'Signature Ramen'],
    dishes: [
      {
        id: 'ka-omakase-box',
        restaurantId: 'kuro-atelier',
        category: 'Omakase Boxes',
        name: 'Twelve-Piece Chef Omakase Box',
        description:
          'Curated selection of bluefin akami, seared Hokkaido scallop, hamachi yuzu, and truffle avocado nigiri.',
        price: 2150,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464848/foodexpress/menu/axn7mykoli1rd3ls7a6w.jpg',
        isVeg: false,
        isSignature: true,
        isBestseller: true,
        prepTime: '22 min',
        calories: '620 kcal',
        allergens: ['Fish', 'Shellfish', 'Soy'],
        portions: [
          { id: '12pc', label: '12-Piece Solo Box', serves: '1 guest', priceDelta: 0 },
          { id: '20pc', label: '20-Piece Atelier Box', serves: '2 guests', priceDelta: 1250 },
        ],
        addOns: [
          { id: 'fresh-wasabi', label: 'Freshly Grated Shizuoka Wasabi', price: 180, isVeg: true },
          { id: 'yuzu-soy', label: 'Aged Yuzu Ponzu Vial', price: 110, isVeg: true },
          { id: 'miso-soup', label: 'Akadashi Red Miso Soup', price: 240, isVeg: true },
        ],
      },
      {
        id: 'ka-truffle-avocado',
        restaurantId: 'kuro-atelier',
        category: 'Omakase Boxes',
        name: 'Black Truffle Avocado & Asparagus Uramaki',
        description:
          'Tempura-kissed green asparagus, silky Hass avocado, toasted sesame, and shaved Périgord truffle.',
        price: 920,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464850/foodexpress/menu/m8wsriysslmdesldnhqa.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '18 min',
        calories: '410 kcal',
        allergens: ['Soy', 'Sesame', 'Gluten'],
        portions: [
          { id: '6pc', label: '6 Pieces', serves: '1 guest', priceDelta: 0 },
          { id: '10pc', label: '10 Pieces', serves: '2 guests', priceDelta: 540 },
        ],
        addOns: [
          { id: 'crispy-garlic', label: 'Toasted Garlic Chili Crisp', price: 95, isVeg: true },
          { id: 'ginger', label: 'House Pickled Gari', price: 60, isVeg: true },
        ],
      },
      {
        id: 'ka-edamame',
        restaurantId: 'kuro-atelier',
        category: 'Small Plates',
        name: 'Charred Maldon Edamame',
        description:
          'Blistered Japanese edamame pods tossed in smoked sea salt, yuzu zest, and subtle shichimi warmth.',
        price: 480,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464850/foodexpress/menu/rdzijqruqdjmrf1eayli.jpg',
        isVeg: true,
        prepTime: '12 min',
        calories: '240 kcal',
        allergens: ['Soy'],
        portions: [
          { id: 'reg', label: 'Sharing Bowl', serves: '1–2 guests', priceDelta: 0 },
          { id: 'lg', label: 'Table Bowl', serves: '3–4 guests', priceDelta: 320 },
        ],
        addOns: [
          { id: 'yuzu-butter', label: 'Yuzu Kosho Dip', price: 110, isVeg: true },
        ],
      },
      {
        id: 'ka-black-garlic-ramen',
        restaurantId: 'kuro-atelier',
        category: 'Signature Ramen',
        name: 'Kuro Shoyu & Black Garlic Ramen',
        description:
          'Eighteen-hour dashi broth enriched with roasted black garlic oil, springy house noodles, and ajitsuke egg.',
        price: 1120,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464851/foodexpress/menu/bdminijoetnskbugmxiz.jpg',
        isVeg: false,
        isSignature: true,
        prepTime: '20 min',
        calories: '680 kcal',
        allergens: ['Gluten', 'Soy', 'Egg'],
        portions: [
          { id: 'classic', label: 'Standard Bowl', serves: '1 guest', priceDelta: 0 },
          { id: 'extra', label: 'Extra Noodles & Broth', serves: 'Generous', priceDelta: 240 },
        ],
        addOns: [
          { id: 'ajitama', label: 'Extra Soft-Boiled Ajitama', price: 130, isVeg: false },
          { id: 'shiitake', label: 'Braised Shiitake Confit', price: 170, isVeg: true },
          { id: 'nori', label: 'Toasted Ariake Nori Sheets', price: 90, isVeg: true },
        ],
      },
      {
        id: 'ka-shiitake-ramen',
        restaurantId: 'kuro-atelier',
        category: 'Signature Ramen',
        name: 'Smoked Kombu & Wild Mushroom Ramen',
        description:
          'Umami-deep plant broth infused with Hokkaido kombu, maitake tempura, sweet corn, and scallion oil.',
        price: 980,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464853/foodexpress/menu/bpt7lrxl39po2bf63z1u.jpg',
        isVeg: true,
        prepTime: '20 min',
        calories: '540 kcal',
        allergens: ['Gluten', 'Soy'],
        portions: [
          { id: 'classic', label: 'Standard Bowl', serves: '1 guest', priceDelta: 0 },
          { id: 'extra', label: 'Generous Bowl', serves: 'Hearty', priceDelta: 220 },
        ],
        addOns: [
          { id: 'chili-oil', label: 'Artisanal Rayu Chili Oil', price: 90, isVeg: true },
          { id: 'tofu', label: 'Silken Seared Tofu', price: 150, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'aangan-veranda',
    name: 'Aangan Veranda',
    tagline: 'Regional Indian heirloom recipes plated with modern quietude.',
    cuisine: 'Modern Indian',
    cuisineSubtitle: 'Contemporary Indian · Small Plates · Tandoor',
    rating: 4.8,
    reviewCount: 534,
    etaMin: 28,
    etaMax: 35,
    distanceKm: 2.1,
    priceTier: '₹₹₹',
    costForTwo: 2200,
    isPureVeg: false,
    isCurated: true,
    badge: 'Heritage Edit',
    neighborhood: 'Defence Colony',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464855/foodexpress/menu/be0wwkunix7cvr4a3dgd.jpg',
    openHours: '12:30 PM – 11:00 PM',
    chefNote: 'Spices are dry-roasted daily over tamarind wood embers.',
    categories: ['Small Plates', 'Clay Oven & Mains', 'Breads & Rice'],
    dishes: [
      {
        id: 'av-truffle-kulcha',
        restaurantId: 'aangan-veranda',
        category: 'Small Plates',
        name: 'Wild Morel & Aged Cheddar Kulcha',
        description:
          'Crisp tandoor flatbread stuffed with Himalayan gucchi mushrooms, melted cheddar, and black truffle butter.',
        price: 690,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464856/foodexpress/menu/rpijuvamoxpvwp1wcnzm.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '18 min',
        calories: '480 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: '2pc', label: 'Two Quarters', serves: '1 guest', priceDelta: 0 },
          { id: '4pc', label: 'Whole Kulcha (4 pcs)', serves: '2 guests', priceDelta: 420 },
        ],
        addOns: [
          { id: 'mint-chutney', label: 'Kumaoni Mint & Peach Chutney', price: 85, isVeg: true },
          { id: 'truffle-ghee', label: 'Smoked Desi Ghee Side', price: 110, isVeg: true },
        ],
      },
      {
        id: 'av-dal-veranda',
        restaurantId: 'aangan-veranda',
        category: 'Clay Oven & Mains',
        name: '36-Hour Slow-Simmered Black Dal',
        description:
          'Whole urad lentils simmered overnight over charcoal with vine tomato reduction and cultured white butter.',
        price: 780,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464857/foodexpress/menu/ymcrrfed2z1hrvk3wcuf.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '20 min',
        calories: '510 kcal',
        allergens: ['Dairy'],
        portions: [
          { id: 'solo', label: 'Individual Handi', serves: '1–2 guests', priceDelta: 0 },
          { id: 'family', label: 'Table Handi', serves: '3–4 guests', priceDelta: 520 },
        ],
        addOns: [
          { id: 'garlic-naan', label: 'Burnt Garlic Naan', price: 140, isVeg: true },
          { id: 'laccha', label: 'Flaky Saffron Laccha Paratha', price: 165, isVeg: true },
        ],
      },
      {
        id: 'av-malabar-lamb',
        restaurantId: 'aangan-veranda',
        category: 'Clay Oven & Mains',
        name: 'Tellicherry Pepper Lamb Chops',
        description:
          'Pasture-raised rack marinated in crushed black pepper, curry leaf emulsion, and smoked over white oak.',
        price: 1380,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464858/foodexpress/menu/dmldkq1tsrhnxfz3b8si.jpg',
        isVeg: false,
        isSignature: true,
        prepTime: '26 min',
        calories: '620 kcal',
        portions: [
          { id: '3pc', label: 'Three Chops', serves: '1–2 guests', priceDelta: 0 },
          { id: '5pc', label: 'Five Chops Platter', serves: '2–3 guests', priceDelta: 760 },
        ],
        addOns: [
          { id: 'kokum-glaze', label: 'Kokum & Jaggery Jus', price: 120, isVeg: true },
        ],
      },
      {
        id: 'av-burrata-chaat',
        restaurantId: 'aangan-veranda',
        category: 'Small Plates',
        name: 'Heirloom Fig & Burrata Chaat',
        description:
          'Crisp lotus stem rounds layered with whipped burrata, tamarind reduction, roasted cumin, and jewel pomegranate.',
        price: 620,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464859/foodexpress/menu/qv21mskceublfqzyqcj3.jpg',
        isVeg: true,
        prepTime: '15 min',
        calories: '380 kcal',
        allergens: ['Dairy'],
        portions: [
          { id: 'single', label: 'Small Plate', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'sev', label: 'Extra Crisp Lotus Chips', price: 90, isVeg: true },
        ],
      },
      {
        id: 'av-jackfruit-biryani',
        restaurantId: 'aangan-veranda',
        category: 'Breads & Rice',
        name: 'Awadhi Saffron Jackfruit Biryani',
        description:
          'Aged Dehradun basmati dum-cooked under pastry seal with tender raw jackfruit, rose water, and crisp shallots.',
        price: 890,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464860/foodexpress/menu/yb6x0dwbubsim9keuvcm.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '25 min',
        calories: '610 kcal',
        allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
        portions: [
          { id: 'solo', label: 'Solo Clay Pot', serves: '1 guest', priceDelta: 0 },
          { id: 'share', label: 'Shared Clay Pot', serves: '2–3 guests', priceDelta: 680 },
        ],
        addOns: [
          { id: 'burhani-raita', label: 'Smoked Garlic Burhani Raita', price: 110, isVeg: true },
          { id: 'mirch-salan', label: 'Roasted Peanut Salan', price: 130, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'osteria-siena',
    name: 'Osteria Siena',
    tagline: 'Hand-rolled heritage pastas & Piedmontese sauces made fresh hourly.',
    cuisine: 'Pasta',
    cuisineSubtitle: 'Fresh Hand-Cut Pasta · Tuscan Classics · Aperitivo',
    rating: 4.7,
    reviewCount: 368,
    etaMin: 22,
    etaMax: 28,
    distanceKm: 1.8,
    priceTier: '₹₹₹',
    costForTwo: 2100,
    isPureVeg: false,
    isCurated: true,
    badge: 'Handmade Daily',
    neighborhood: '100ft Road, Indiranagar',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464862/foodexpress/menu/bk5gguieugfqip9ukhnq.jpg',
    openHours: '12:00 PM – 11:30 PM',
    chefNote: 'Our semolina dough rests overnight and is cut on warm olive-wood boards before service.',
    categories: ['Fresh Pasta', 'Antipasti', 'Dolci'],
    dishes: [
      {
        id: 'os-truffle-tagliolini',
        restaurantId: 'osteria-siena',
        category: 'Fresh Pasta',
        name: 'Tajarin al Tartufo Nero',
        description:
          'Silky forty-yolk hand-cut ribbons emulsified in cultured alpine butter, 24-month Parmigiano, and black truffle.',
        price: 1180,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464864/foodexpress/menu/tehetahls35e4exnavcv.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '18 min',
        calories: '640 kcal',
        allergens: ['Gluten', 'Dairy', 'Egg'],
        portions: [
          { id: 'reg', label: 'Primo Plate', serves: '1 guest', priceDelta: 0 },
          { id: 'large', label: 'Abbondante Bowl', serves: 'Generous', priceDelta: 380 },
        ],
        addOns: [
          { id: 'extra-truffle', label: 'Fresh Shaved Black Truffle', price: 320, isVeg: true },
          { id: 'parmigiano', label: '36-Month Parmigiano Tuile', price: 140, isVeg: true },
          { id: 'burrata-top', label: 'Warm Creamy Burrata Heart', price: 220, isVeg: true },
        ],
      },
      {
        id: 'os-cacio-e-pepe',
        restaurantId: 'osteria-siena',
        category: 'Fresh Pasta',
        name: 'Tonnarelli Cacio e Pepe',
        description:
          'Roman-style squared spaghetti glossy with aged Pecorino Romano and toasted Sarawak black peppercorns.',
        price: 840,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464866/foodexpress/menu/zzaibfnxyx3adrljssmm.jpg',
        isVeg: true,
        prepTime: '16 min',
        calories: '580 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'reg', label: 'Classic Bowl', serves: '1 guest', priceDelta: 0 },
          { id: 'gf', label: 'Gluten-Free Chickpea Pasta', serves: '1 guest', priceDelta: 120 },
        ],
        addOns: [
          { id: 'lemon-zest', label: 'Amalfi Lemon Zest Oil', price: 90, isVeg: true },
          { id: 'pangrattato', label: 'Toasted Herb Pangrattato', price: 80, isVeg: true },
        ],
      },
      {
        id: 'os-ragu-pappardelle',
        restaurantId: 'osteria-siena',
        category: 'Fresh Pasta',
        name: 'Slow-Braised Chianti Ragù Pappardelle',
        description:
          'Broad egg ribbons tossed with eight-hour Sangiovese braised lamb ragù, rosemary, and aged pecorino.',
        price: 1240,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464868/foodexpress/menu/kgfnprlyumtxoxe3mnp0.jpg',
        isVeg: false,
        isBestseller: true,
        prepTime: '20 min',
        calories: '710 kcal',
        allergens: ['Gluten', 'Dairy', 'Egg'],
        portions: [
          { id: 'reg', label: 'Standard Plate', serves: '1 guest', priceDelta: 0 },
          { id: 'share', label: 'Family Sharing Pan', serves: '2 guests', priceDelta: 860 },
        ],
        addOns: [
          { id: 'focaccia', label: 'Warm Rosemary Focaccia', price: 180, isVeg: true },
        ],
      },
      {
        id: 'os-focaccia',
        restaurantId: 'osteria-siena',
        category: 'Antipasti',
        name: 'Blistered Rosemary & Sea Salt Focaccia',
        description:
          '72-hour cold-fermented Ligurian flatbread glazed with first-press olive oil and flaky sea salt.',
        price: 420,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464869/foodexpress/menu/kkhrr0ipskzvg9suivda.jpg',
        isVeg: true,
        prepTime: '12 min',
        calories: '420 kcal',
        allergens: ['Gluten'],
        portions: [
          { id: 'half', label: 'Half Slab', serves: '2 guests', priceDelta: 0 },
          { id: 'full', label: 'Full Slab', serves: '4 guests', priceDelta: 340 },
        ],
        addOns: [
          { id: 'ricotta-honey', label: 'Whipped Ricotta & Truffle Honey', price: 190, isVeg: true },
        ],
      },
      {
        id: 'os-tiramisu',
        restaurantId: 'osteria-siena',
        category: 'Dolci',
        name: 'Venetian Espresso Tiramisù',
        description:
          'Featherlight mascarpone zabaglione layered with savoiardi soaked in dark roast espresso and Dutch cocoa.',
        price: 540,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464871/foodexpress/menu/rk3oukfhk6ykf86bbssn.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '10 min',
        calories: '430 kcal',
        allergens: ['Gluten', 'Dairy', 'Egg'],
        portions: [
          { id: 'single', label: 'Individual Tin', serves: '1 guest', priceDelta: 0 },
          { id: 'share', label: 'Atelier Tin for Two', serves: '2 guests', priceDelta: 460 },
        ],
        addOns: [
          { id: 'espresso-shot', label: 'Extra Ristretto Drizzle', price: 75, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'atelier-sucre',
    name: 'Atelier Sucré',
    tagline: 'Single-origin chocolate entremets, choux & afternoon tea boxes.',
    cuisine: 'Desserts',
    cuisineSubtitle: 'Fine Patisserie · Single-Origin Cacao · Gelato',
    rating: 4.9,
    reviewCount: 295,
    etaMin: 18,
    etaMax: 24,
    distanceKm: 1.2,
    priceTier: '₹₹₹',
    costForTwo: 1400,
    isPureVeg: true,
    isCurated: true,
    badge: 'Pure Veg',
    neighborhood: 'HAL 2nd Stage',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464873/foodexpress/menu/nyatobvw3xebbalqsh4v.jpg',
    openHours: '11:00 AM – 11:00 PM',
    chefNote: 'Crafted with single-estate Idukki cacao and Madagascar Bourbon vanilla.',
    categories: ['Entremets', 'Petits Gâteaux', 'Artisanal Gelato'],
    dishes: [
      {
        id: 'as-noisette-entremet',
        restaurantId: 'atelier-sucre',
        category: 'Entremets',
        name: 'Noisette & 70% Idukki Chocolate Entremet',
        description:
          'Velvety dark cacao mousse over crunchy hazelnut feuilletine and mirror-glazed praline core.',
        price: 560,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464874/foodexpress/menu/wvtnqbxv4zmctt18va0n.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '10 min',
        calories: '410 kcal',
        allergens: ['Gluten', 'Dairy', 'Tree Nuts'],
        portions: [
          { id: 'slice', label: 'Individual Entremet', serves: '1 guest', priceDelta: 0 },
          { id: 'petit-cake', label: 'Celebration Cake (500g)', serves: '4–5 guests', priceDelta: 1580 },
        ],
        addOns: [
          { id: 'gold-leaf', label: '24K Edible Gold Leaf Finish', price: 180, isVeg: true },
          { id: 'note-card', label: 'Calligraphed Gift Card', price: 60, isVeg: true },
        ],
      },
      {
        id: 'as-raspberry-pav',
        restaurantId: 'atelier-sucre',
        category: 'Entremets',
        name: 'Wild Berry & Rosewater Panna Cotta',
        description:
          'Silky vanilla bean cream kissed with Damask rose, fresh raspberries, and crushed pistachio tuile.',
        price: 440,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464875/foodexpress/menu/rrbj3x0ide6tavtkgtze.jpg',
        isVeg: true,
        prepTime: '10 min',
        calories: '290 kcal',
        allergens: ['Dairy', 'Tree Nuts'],
        portions: [
          { id: 'jar', label: 'Glass Jar', serves: '1 guest', priceDelta: 0 },
          { id: 'duo', label: 'Box of Two Jars', serves: '2 guests', priceDelta: 390 },
        ],
        addOns: [
          { id: 'berry-coulis', label: 'Warm Berry Reduction', price: 90, isVeg: true },
        ],
      },
      {
        id: 'as-macaron-box',
        restaurantId: 'atelier-sucre',
        category: 'Petits Gâteaux',
        name: 'Signature Macaron Coffret',
        description:
          'Delicate almond meringue shells filled with salted caramel, earl grey ganache, pistachio, and yuzu curd.',
        price: 780,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464877/foodexpress/menu/v0mo7kgokimuylonvwo6.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '10 min',
        calories: '480 kcal',
        allergens: ['Tree Nuts', 'Dairy'],
        portions: [
          { id: 'box6', label: 'Coffret of 6', serves: '2–3 guests', priceDelta: 0 },
          { id: 'box12', label: 'Grand Coffret of 12', serves: '4–6 guests', priceDelta: 690 },
        ],
        addOns: [
          { id: 'ribbon', label: 'Champagne Satin Ribbon Wrap', price: 50, isVeg: true },
        ],
      },
      {
        id: 'as-pistachio-gelato',
        restaurantId: 'atelier-sucre',
        category: 'Artisanal Gelato',
        name: 'Roasted Bronte Pistachio Gelato Tub',
        description:
          'Small-batch slow-churned Sicilian pistachio gelato folded with lightly salted caramelized nibs.',
        price: 620,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464878/foodexpress/menu/omh93sxueayrwgyjxamm.jpg',
        isVeg: true,
        prepTime: '8 min',
        calories: '520 kcal (tub)',
        allergens: ['Dairy', 'Tree Nuts'],
        portions: [
          { id: '350ml', label: '350 ml Insulated Tub', serves: '2–3 scoops', priceDelta: 0 },
          { id: '500ml', label: '500 ml Atelier Tub', serves: '4–5 scoops', priceDelta: 260 },
        ],
        addOns: [
          { id: 'waffle-cones', label: 'Hand-Rolled Waffle Cones (2)', price: 90, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'solis-mezze',
    name: 'Solis Mezze House',
    tagline: 'Sun-warmed Levantine dips, wood-fired flatbreads & botanical bowls.',
    cuisine: 'Mediterranean',
    cuisineSubtitle: 'Levantine · Wood-Fired Pita · Botanical Bowls',
    rating: 4.6,
    reviewCount: 214,
    etaMin: 24,
    etaMax: 30,
    distanceKm: 1.9,
    priceTier: '₹₹',
    costForTwo: 1350,
    isPureVeg: true,
    isCurated: false,
    badge: 'Pure Veg',
    neighborhood: 'Koramangala 3rd Block',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464884/foodexpress/menu/qxx7vt2zakvjzyfdt8ov.jpg',
    openHours: '11:30 AM – 10:30 PM',
    chefNote: 'Chickpeas are soaked 24 hours and whipped over crushed ice for cloud-soft hummus.',
    categories: ['Mezze & Dips', 'Bowls & Plates', 'Wood-Fired Flatbreads'],
    dishes: [
      {
        id: 'sm-truffle-hummus',
        restaurantId: 'solis-mezze',
        category: 'Mezze & Dips',
        name: 'Whipped Heirloom Hummus & Pine Nuts',
        description:
          'Velvety tahini-whipped chickpeas finished with cold-pressed olive oil, za’atar, and toasted pine nuts.',
        price: 490,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464887/foodexpress/menu/or1s2bmrs0o2jsm2tnqg.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '12 min',
        calories: '370 kcal',
        allergens: ['Sesame', 'Tree Nuts'],
        portions: [
          { id: 'reg', label: 'Mezze Bowl + 2 Pita', serves: '1–2 guests', priceDelta: 0 },
          { id: 'lg', label: 'Feast Bowl + 4 Pita', serves: '3–4 guests', priceDelta: 340 },
        ],
        addOns: [
          { id: 'roasted-garlic', label: 'Confit Garlic Cloves', price: 85, isVeg: true },
          { id: 'extra-pita', label: 'Extra Wood-Fired Pita (2)', price: 110, isVeg: true },
        ],
      },
      {
        id: 'sm-harvest-bowl',
        restaurantId: 'solis-mezze',
        category: 'Bowls & Plates',
        name: 'Charred Halloumi & Farro Harvest Bowl',
        description:
          'Golden seared Cypriot halloumi, ancient farro grains, blistered heirloom squash, pomegranate, and herb labneh.',
        price: 720,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464888/foodexpress/menu/wjhbzxdh5teiamu7yevd.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '18 min',
        calories: '490 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'solo', label: 'Signature Bowl', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'avocado', label: 'Sliced Hass Avocado', price: 140, isVeg: true },
          { id: 'falafel', label: 'Crispy Herb Falafel (3)', price: 160, isVeg: true },
        ],
      },
      {
        id: 'sm-muhammara',
        restaurantId: 'solis-mezze',
        category: 'Mezze & Dips',
        name: 'Smoked Pepper Muhammara',
        description:
          'Charred red bell peppers folded with crushed walnuts, pomegranate molasses, and subtle Aleppo warmth.',
        price: 460,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464891/foodexpress/menu/m8yjjhvfylt5rahpbubq.jpg',
        isVeg: true,
        prepTime: '10 min',
        calories: '320 kcal',
        allergens: ['Tree Nuts', 'Gluten'],
        portions: [
          { id: 'reg', label: 'Mezze Bowl', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'seed-crackers', label: 'Lavash Seed Crackers', price: 95, isVeg: true },
        ],
      },
      {
        id: 'sm-zaatar-manakeesh',
        restaurantId: 'solis-mezze',
        category: 'Wood-Fired Flatbreads',
        name: 'Wild Za’atar & Labneh Manakeesh',
        description:
          'Blistered stone-oven flatbread brushed with fragrant mountain za’atar, topped with strained yogurt and mint.',
        price: 540,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464893/foodexpress/menu/m9mcomo4ybyz7g2uyu68.jpg',
        isVeg: true,
        prepTime: '16 min',
        calories: '440 kcal',
        allergens: ['Gluten', 'Dairy', 'Sesame'],
        portions: [
          { id: 'whole', label: 'Whole Flatbread', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'olives', label: 'Marinated Castelvetrano Olives', price: 130, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'matcha-house-sora',
    name: 'Sora Matcha & Bakehouse',
    tagline: 'Ceremonial Uji matcha, milk bread sandos & chiffon clouds.',
    cuisine: 'Japanese',
    cuisineSubtitle: 'Ceremonial Matcha · Japanese Bakery · Sandos',
    rating: 4.7,
    reviewCount: 186,
    etaMin: 18,
    etaMax: 24,
    distanceKm: 1.5,
    priceTier: '₹₹',
    costForTwo: 1100,
    isPureVeg: true,
    isCurated: true,
    badge: 'Pure Veg',
    neighborhood: 'Indiranagar 6th Main',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464894/foodexpress/menu/xku5wnrskb116w4d1yw4.jpg',
    openHours: '08:00 AM – 09:00 PM',
    chefNote: 'Every matcha beverage is bamboo-whisked to order using first-harvest Uji cultivar leaves.',
    categories: ['Matcha Bar', 'Shokupan Sandos', 'Chiffon Cakes'],
    dishes: [
      {
        id: 'sr-ceremonial-latte',
        restaurantId: 'matcha-house-sora',
        category: 'Matcha Bar',
        name: 'First-Harvest Uji Matcha Oat Latte',
        description:
          'Bright jade stone-milled Uji matcha whisked gently over silky barista oat milk and crystal ice.',
        price: 380,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464895/foodexpress/menu/gwvfqxrcghvohlsttewt.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '8 min',
        calories: '140 kcal',
        allergens: [],
        portions: [
          { id: 'iced', label: 'Iced (300ml)', serves: '1 guest', priceDelta: 0 },
          { id: 'hot', label: 'Hot (240ml)', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'extra-whisk', label: 'Double Ceremonial Shot', price: 110, isVeg: true },
          { id: 'yuzu-foam', label: 'Salted Yuzu Cream Cap', price: 90, isVeg: true },
        ],
      },
      {
        id: 'sr-strawberry-sando',
        restaurantId: 'matcha-house-sora',
        category: 'Shokupan Sandos',
        name: 'Mahabaleshwar Strawberry Cream Sando',
        description:
          'Cloud-soft Hokkaido milk bread enveloping ripe ruby strawberries and barely sweetened Chantilly cream.',
        price: 460,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464897/foodexpress/menu/xtiqng28vhlpguyhevy7.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '10 min',
        calories: '320 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'pair', label: 'Halved Sando (2 pcs)', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'matcha-dust', label: 'Light Uji Matcha Dusting', price: 50, isVeg: true },
        ],
      },
      {
        id: 'sr-yuzu-chiffon',
        restaurantId: 'matcha-house-sora',
        category: 'Chiffon Cakes',
        name: 'Hojicha & Caramel Chiffon Slice',
        description:
          'Airy roasted green tea sponge layered with whisper-light kuromitsu black sugar cream.',
        price: 420,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464897/foodexpress/menu/iicsame8qavz3ttfkxpt.jpg',
        isVeg: true,
        prepTime: '10 min',
        calories: '280 kcal',
        allergens: ['Gluten', 'Dairy'],
        portions: [
          { id: 'slice', label: 'Single Slice', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'hojicha-sauce', label: 'Warm Hojicha Crème Anglaise', price: 95, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'eatinn-love-trattoria',
    name: "Eatinn' Love Trattoria",
    tagline:
      'India’s first Pala Romana — 100% vegetarian wood-fired sourdough pizzeria & Italian trattoria.',
    cuisine: 'Pasta',
    cuisineSubtitle: 'Wood-Fired Sourdough Pizza · Pala Romana · Fresh Pasta',
    rating: 4.6,
    reviewCount: 760,
    etaMin: 25,
    etaMax: 30,
    distanceKm: 3.1,
    priceTier: '₹₹₹',
    costForTwo: 1500,
    isPureVeg: true,
    isCurated: true,
    badge: 'Pure Veg',
    neighborhood: '9th Main, Jayanagar 5th Block',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465262/foodexpress/menu/wsrczygzxu2jtltaxuls.jpg',
    openHours: '11:30 AM – 10:30 PM',
    chefNote:
      'Slow-fermented 48-hour sourdough crusts baked in a roaring wood oven. Vegan, Jain & gluten-free options available.',
    categories: ['Wood-Fired Pizzas', 'Pasta & Mains', 'Starters & Sides', 'Dessert'],
    dishes: [
      {
        id: 'elt-margherita',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'Margherita',
        description:
          '48-hour fermented Neapolitan sourdough crust topped with slow-simmered tomato, fior di latte, and fresh basil.',
        price: 625,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465266/foodexpress/menu/wjrdjbrpugylag1tvckt.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '18 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
          { id: 'gf', label: 'Gluten-Free Crust', serves: '1–2 guests', priceDelta: 140 },
        ],
        addOns: [
          { id: 'vegan-cheese', label: 'House Vegan Cheese Swap', price: 90, isVeg: true },
          { id: 'chili-oil', label: 'Infused Chili Olive Oil', price: 65, isVeg: true },
          { id: 'burrata', label: 'Fresh Burrata Heart', price: 195, isVeg: true },
        ],
      },
      {
        id: 'elt-la-nonna',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'La Nonna',
        description:
          'Traditional Italian grandmother-style wood-fired comfort pie with rich herb tomato base and creamy mozzarella.',
        price: 695,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465262/foodexpress/menu/wsrczygzxu2jtltaxuls.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '20 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
        ],
        addOns: [
          { id: 'olives', label: 'Kalamata Olives', price: 85, isVeg: true },
          { id: 'garlic-dip', label: 'Roasted Garlic Aioli', price: 75, isVeg: true },
        ],
      },
      {
        id: 'elt-rocambolesco',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'Rocambolesco',
        description:
          'Playful chef’s creation bursting with roasted seasonal vegetables, tangy sauce, and melted artisan cheese.',
        price: 745,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465268/foodexpress/menu/k7q0aabzfrpstzitbjtn.jpg',
        isVeg: true,
        prepTime: '20 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
        ],
        addOns: [
          { id: 'chili-oil', label: 'Infused Chili Olive Oil', price: 65, isVeg: true },
        ],
      },
      {
        id: 'elt-verdure-pesto',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'Verdure Pesto',
        description:
          'Fragrant house-made basil pesto base layered with charred garden vegetables and fior di latte.',
        price: 765,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465270/foodexpress/menu/xwxc1qy0r2swazoaiw8z.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '20 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
        ],
        addOns: [
          { id: 'pine-nuts', label: 'Toasted Pine Nut Sprinkle', price: 95, isVeg: true },
        ],
      },
      {
        id: 'elt-fungo',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'Fungo',
        description:
          'Earthy roasted wild mushrooms over blistering wood-fired sourdough with garlic oil and Italian herbs.',
        price: 725,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465272/foodexpress/menu/sr0bhgffpghxui16uepn.jpg',
        isVeg: true,
        prepTime: '19 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
        ],
        addOns: [
          { id: 'truffle-oil', label: 'White Truffle Oil Drizzle', price: 130, isVeg: true },
        ],
      },
      {
        id: 'elt-broccolini',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Wood-Fired Pizzas',
        name: 'Broccolini',
        description:
          'Wood-charred tender broccolini florets paired with rich creamy cheese and subtle chili warmth.',
        price: 895,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465274/foodexpress/menu/yfqytpt1hvjrnoj7beaj.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '22 min',
        portions: [
          { id: 'neapolitan', label: '10" Neapolitan Sourdough', serves: '1–2 guests', priceDelta: 0 },
          { id: 'pala', label: 'Pala Romana (Roman Style)', serves: '2–3 guests', priceDelta: 220 },
        ],
        addOns: [
          { id: 'vegan-cheese', label: 'House Vegan Cheese Swap', price: 90, isVeg: true },
        ],
      },
      {
        id: 'elt-spaghetti-tartufo',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Pasta & Mains',
        name: 'Spaghetti al Tartufo',
        description:
          'Al dente hand-prepared spaghetti folded in velvety truffle-infused cream sauce and aged hard cheese.',
        price: 790,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465276/foodexpress/menu/gpqxipicpob5ino8mo4w.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '18 min',
        portions: [
          { id: 'regular', label: 'Classic Bowl', serves: '1 guest', priceDelta: 0 },
          { id: 'share', label: 'Sharing Bowl', serves: '2 guests', priceDelta: 420 },
        ],
        addOns: [
          { id: 'garlic-toast', label: 'Sourdough Garlic Toast (2)', price: 110, isVeg: true },
        ],
      },
      {
        id: 'elt-cacio-e-pepe',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Pasta & Mains',
        name: 'Cacio e Pepe',
        description:
          'Timeless Roman classic emulsified with cracked black pepper and nutty aged Italian cheese.',
        price: 680,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465277/foodexpress/menu/zevlbcpulz4vmg3v0r6o.jpg',
        isVeg: true,
        prepTime: '16 min',
        portions: [
          { id: 'regular', label: 'Classic Bowl', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'truffle-oil', label: 'Black Truffle Oil Drizzle', price: 120, isVeg: true },
        ],
      },
      {
        id: 'elt-lasagna',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Pasta & Mains',
        name: 'Vegetarian Lasagna',
        description:
          'Slow-baked layers of delicate pasta sheets, roasted vegetable ragù, silky béchamel, and golden cheese.',
        price: 645,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465280/foodexpress/menu/cdtdqal40xpm7xe2vokf.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '22 min',
        portions: [
          { id: 'single', label: 'Baked Tray', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'side-salad', label: 'Arugula & Cherry Tomato Salad', price: 140, isVeg: true },
        ],
      },
      {
        id: 'elt-garlic-bread',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Starters & Sides',
        name: 'Garlic Bread',
        description:
          'Warm house sourdough baked golden with roasted garlic herb butter and a blistered crust.',
        price: 420,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465282/foodexpress/menu/eikhg4twcplzaoqwpxwh.jpg',
        isVeg: true,
        prepTime: '12 min',
        portions: [
          { id: 'classic', label: '4 Warm Slices', serves: '2 guests', priceDelta: 0 },
          { id: 'cheesy', label: 'With Melted Fior di Latte', serves: '2 guests', priceDelta: 90 },
        ],
        addOns: [
          { id: 'marinara', label: 'Slow-Cooked Tomato Dip', price: 75, isVeg: true },
        ],
      },
      {
        id: 'elt-olive-fritters',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Starters & Sides',
        name: 'Olive Fritters',
        description:
          'Crisp golden Italian-style breaded olives served piping hot for sharing before the main event.',
        price: 390,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465285/foodexpress/menu/q2e6wweijb7qu3utfzyi.jpg',
        isVeg: true,
        prepTime: '14 min',
        portions: [
          { id: 'bowl', label: 'Sharing Bowl', serves: '2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'garlic-dip', label: 'Roasted Garlic Aioli', price: 75, isVeg: true },
        ],
      },
      {
        id: 'elt-dolce-ricotta',
        restaurantId: 'eatinn-love-trattoria',
        category: 'Dessert',
        name: 'Dolce Ricotta',
        description:
          'Delicate house-made sweet ricotta finale — light, velvety, and crafted fresh daily.',
        price: 460,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798465287/foodexpress/menu/cwrgngxyl9vc3a8wdtqs.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '10 min',
        portions: [
          { id: 'single', label: 'Individual Bowl', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'pistachio', label: 'Crushed Pistachio Garnish', price: 70, isVeg: true },
        ],
      },
    ],
  },
  {
    id: 'kapoors-cafe-yelahanka',
    name: "Kapoor's Cafe - Yelahanka",
    tagline:
      '100% pure vegetarian Punjabi dhaba classics, stuffed parathas & Patiala matka lassi.',
    cuisine: 'Modern Indian',
    cuisineSubtitle: 'Punjabi Dhaba · Pure Veg · Parathas & Patiala Lassi',
    rating: 4.6,
    reviewCount: 7200,
    etaMin: 25,
    etaMax: 30,
    distanceKm: 4.2,
    priceTier: '₹₹',
    costForTwo: 900,
    isPureVeg: true,
    isCurated: true,
    badge: 'Pure Veg',
    neighborhood: 'BB Road, Yelahanka New Town',
    coverImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478685/foodexpress/menu/rdu62tiepzrxuve0b3ak.jpg',
    openHours: '09:30 AM – 11:00 PM',
    chefNote:
      'Rustic North Indian comfort served hot with white butter, homemade achar, and thick Patiala lassi. No-onion-no-garlic options available.',
    categories: [
      'Punjabi Parathas',
      'Chole & Street Classics',
      'Masti Starters',
      'Dals & Kadai Mains',
      'Matke Di Lassi & Drinks',
    ],
    dishes: [
      {
        id: 'kc-aloo-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Whole Wheat Aloo Paratha',
        description:
          'Hearty tawa-cooked whole wheat paratha stuffed with spiced potato mash, served with curd, butter & green chutney.',
        price: 135,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '14 min',
        portions: [
          { id: 'single', label: 'Single Paratha + Curd', serves: '1 guest', priceDelta: 0 },
          { id: 'pair', label: 'Combo of 2 Parathas', serves: 'Hearty meal', priceDelta: 120 },
        ],
        addOns: [
          { id: 'white-butter', label: 'Extra White Butter Scoop', price: 35, isVeg: true },
          { id: 'extra-curd', label: 'Extra Thick Curd Bowl', price: 45, isVeg: true },
          { id: 'desi-ghee', label: 'Desi Ghee Finish', price: 40, isVeg: true },
        ],
      },
      {
        id: 'kc-aloo-pyaz-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Aloo Pyaz Paratha',
        description:
          'Golden crisp wheat flatbread packed with homestyle potato and crunchy caramelized onions.',
        price: 145,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        prepTime: '14 min',
        portions: [
          { id: 'single', label: 'Single Paratha', serves: '1 guest', priceDelta: 0 },
          { id: 'pair', label: 'Combo of 2 Parathas', serves: 'Hearty meal', priceDelta: 130 },
        ],
        addOns: [
          { id: 'white-butter', label: 'Extra White Butter Scoop', price: 35, isVeg: true },
        ],
      },
      {
        id: 'kc-gobi-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Whole Wheat Gobi Paratha',
        description:
          'Signature grated cauliflower stuffing seasoned with ajwain and green chili, finished with white butter.',
        price: 160,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '15 min',
        portions: [
          { id: 'single', label: 'Single Paratha', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'extra-curd', label: 'Extra Thick Curd Bowl', price: 45, isVeg: true },
        ],
      },
      {
        id: 'kc-mixed-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Whole Wheat Mixed Paratha',
        description:
          'Generous medley of seasonal vegetables, paneer, and roasted dhaba spices folded in flaky whole wheat.',
        price: 180,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        prepTime: '16 min',
        portions: [
          { id: 'single', label: 'Single Paratha', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'desi-ghee', label: 'Desi Ghee Finish', price: 40, isVeg: true },
        ],
      },
      {
        id: 'kc-paneer-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Whole Wheat Paneer Paratha',
        description:
          'Rich crumbly cottage cheese stuffing with coriander and cumin, served hot with pickle & thick curd.',
        price: 190,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '16 min',
        portions: [
          { id: 'single', label: 'Single Paratha', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'white-butter', label: 'Extra White Butter Scoop', price: 35, isVeg: true },
        ],
      },
      {
        id: 'kc-methi-paratha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Punjabi Parathas',
        name: 'Methi Khasta Paratha',
        description:
          'Crisp layered fenugreek paratha brushed generously with desi ghee for authentic roadside warmth.',
        price: 150,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478686/foodexpress/menu/ojgcyeawwpicbbempmid.jpg',
        isVeg: true,
        prepTime: '14 min',
        portions: [
          { id: 'single', label: 'Single Paratha', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'achar', label: 'House Mango Pickle', price: 25, isVeg: true },
        ],
      },
      {
        id: 'kc-chole-bhature',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Chole & Street Classics',
        name: 'Chole Bhature (2 Pcs)',
        description:
          'Pillow-soft golden bhature served with tangy slow-simmered Punjabi chole and pickled onions.',
        price: 210,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478688/foodexpress/menu/z3tul2ybbozefmdnjrla.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '16 min',
        portions: [
          { id: 'plate', label: '2 Bhature + Chole', serves: '1 guest', priceDelta: 0 },
          { id: 'extra', label: '3 Bhature + Large Chole', serves: '2 guests', priceDelta: 110 },
        ],
        addOns: [
          { id: 'extra-bhatura', label: 'Extra Bhatura (1 Pc)', price: 55, isVeg: true },
          { id: 'sweet-lassi', label: 'Add Chilled Sweet Lassi', price: 110, isVeg: true },
        ],
      },
      {
        id: 'kc-pindi-chole-bhature',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Chole & Street Classics',
        name: 'Pindi Chole Bhature (2 Pcs)',
        description:
          'Dark, aromatic Amritsari pindi chole paired with two puffed bhature and spiced carrot pickle.',
        price: 230,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478688/foodexpress/menu/z3tul2ybbozefmdnjrla.jpg',
        isVeg: true,
        prepTime: '16 min',
        portions: [
          { id: 'plate', label: '2 Bhature + Pindi Chole', serves: '1 guest', priceDelta: 0 },
        ],
        addOns: [
          { id: 'extra-bhatura', label: 'Extra Bhatura (1 Pc)', price: 55, isVeg: true },
        ],
      },
      {
        id: 'kc-pindi-chole-kulcha',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Chole & Street Classics',
        name: 'Pindi Chole Kulcha (3 Pcs)',
        description:
          'Three soft buttered kulchas paired with slow-cooked pindi chole and mint chutney.',
        price: 200,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478690/foodexpress/menu/qtcaes8sgbxrxlh6ctpq.jpg',
        isVeg: true,
        prepTime: '14 min',
        portions: [
          { id: 'plate', label: '3 Kulchas + Chole', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'extra-kulcha', label: 'Extra Buttered Kulcha', price: 45, isVeg: true },
        ],
      },
      {
        id: 'kc-maharaja-thali',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Chole & Street Classics',
        name: 'Maharaja Punjabi Thali',
        description:
          'Royal feast with Dal Makhani, Shahi Paneer, Pindi Chole, jeera rice, buttered breads, raita & sweet.',
        price: 390,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478685/foodexpress/menu/rdu62tiepzrxuve0b3ak.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '22 min',
        portions: [
          { id: 'classic', label: 'Classic Maharaja Thali', serves: '1 generous meal', priceDelta: 0 },
          { id: 'jain', label: 'Jain (No Onion / Garlic)', serves: '1 generous meal', priceDelta: 0 },
        ],
        addOns: [
          { id: 'patiala-lassi', label: 'Pair with Patiala Lassi', price: 140, isVeg: true },
        ],
      },
      {
        id: 'kc-paneer-tikka',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Masti Starters',
        name: 'Tawa Paneer Tikka',
        description:
          'Thick cottage cheese cubes marinated in hung curd and Punjabi spices, seared golden with peppers.',
        price: 290,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478692/foodexpress/menu/x2wvoknyksxu5ke6ozj3.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '18 min',
      },
      {
        id: 'kc-hara-bhara',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Masti Starters',
        name: 'Hara Bhara Kebab',
        description:
          'Crisp emerald spinach and green pea patties studded with roasted cashew and mint chutney dip.',
        price: 260,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478693/foodexpress/menu/cdxgcnliyiz6rgdzocy4.jpg',
        isVeg: true,
        prepTime: '16 min',
      },
      {
        id: 'kc-paneer-pakora',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Masti Starters',
        name: 'Special Paneer Pakora Platter',
        description:
          'Golden gram-flour fritters stuffed with spiced masala paneer, served piping hot with tamarind dip.',
        price: 250,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478693/foodexpress/menu/cdxgcnliyiz6rgdzocy4.jpg',
        isVeg: true,
        prepTime: '15 min',
      },
      {
        id: 'kc-crispy-corn',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Masti Starters',
        name: 'Crispy Corn Punjabi Style',
        description:
          'Crunchy golden corn kernels tossed in tangy chaat masala, fresh lime, onion, and coriander.',
        price: 230,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478694/foodexpress/menu/yfk4vnfrnmzhzlgstha0.jpg',
        isVeg: true,
        prepTime: '12 min',
      },
      {
        id: 'kc-dal-makhani',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Veg Dal Makhani',
        description:
          'Velvety whole black lentils slow-cooked overnight with ripe tomatoes, cream, and cultured butter.',
        price: 330,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478696/foodexpress/menu/mie8lifzuesszblsdfdy.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '18 min',
        portions: [
          { id: 'regular', label: 'Classic Handi', serves: '1–2 guests', priceDelta: 0 },
          { id: 'jain', label: 'No Onion / No Garlic', serves: '1–2 guests', priceDelta: 0 },
        ],
        addOns: [
          { id: 'missi-roti', label: 'Buttered Missi Roti', price: 65, isVeg: true },
          { id: 'lachha', label: 'Whole Wheat Lachha Paratha', price: 75, isVeg: true },
        ],
      },
      {
        id: 'kc-dhaba-dal',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Dhaba Ki Dal (6-Dal Blend)',
        description:
          'Signature rustic blend of six lentils tempered with sizzling desi ghee, garlic, and red chilies.',
        price: 225,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478698/foodexpress/menu/aee5lmkta1ikbq3nwerg.png',
        isVeg: true,
        prepTime: '16 min',
      },
      {
        id: 'kc-dal-tadka',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Punjabi Dal Tadka',
        description:
          'Comforting yellow lentils crowned with aromatic cumin, fried garlic, and smoked hing tadka.',
        price: 205,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478698/foodexpress/menu/aee5lmkta1ikbq3nwerg.png',
        isVeg: true,
        prepTime: '14 min',
      },
      {
        id: 'kc-paneer-butter-masala',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Paneer Butter Masala',
        description:
          'Soft paneer simmered in silky buttery tomato-cashew gravy finished with kasuri methi.',
        price: 300,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478700/foodexpress/menu/cniwwsulosfiavfy3oae.jpg',
        isVeg: true,
        isBestseller: true,
        prepTime: '18 min',
      },
      {
        id: 'kc-shahi-paneer',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Shahi Paneer',
        description:
          'Royal saffron-kissed almond and cream curry enveloping tender cottage cheese medallions.',
        price: 350,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478700/foodexpress/menu/cniwwsulosfiavfy3oae.jpg',
        isVeg: true,
        prepTime: '18 min',
      },
      {
        id: 'kc-kadai-paneer',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Dals & Kadai Mains',
        name: 'Spicy Kadai Paneer',
        description:
          'Cottage cheese wok-tossed with bell peppers, crushed coriander seeds, and fiery red chili masala.',
        price: 320,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478702/foodexpress/menu/ayau7izbzbbobc9u9yhg.jpg',
        isVeg: true,
        prepTime: '18 min',
      },
      {
        id: 'kc-gud-lassi',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Matke Di Lassi & Drinks',
        name: 'Gud (Jaggery) Lassi',
        description:
          'Signature churned Punjabi yogurt drink sweetened naturally with earthy organic jaggery.',
        price: 150,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478704/foodexpress/menu/rykg5csvxlzhhhts2fjl.jpg',
        isVeg: true,
        isSignature: true,
        isBestseller: true,
        prepTime: '8 min',
      },
      {
        id: 'kc-lassi-patiala',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Matke Di Lassi & Drinks',
        name: 'Lassi Patiala (Tall Glass)',
        description:
          'Iconic thick, creamy malai-topped sweet lassi served chilled in classic Patiala style.',
        price: 160,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478704/foodexpress/menu/rykg5csvxlzhhhts2fjl.jpg',
        isVeg: true,
        prepTime: '8 min',
      },
      {
        id: 'kc-dry-fruit-lassi',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Matke Di Lassi & Drinks',
        name: 'Dry Fruit Patiala Lassi',
        description:
          'Rich slow-churned malai lassi generously loaded with sliced almonds, pistachios, cashews & raisins.',
        price: 240,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478704/foodexpress/menu/rykg5csvxlzhhhts2fjl.jpg',
        isVeg: true,
        isSignature: true,
        prepTime: '8 min',
      },
      {
        id: 'kc-thandai',
        restaurantId: 'kapoors-cafe-yelahanka',
        category: 'Matke Di Lassi & Drinks',
        name: 'Refreshing Punjabi Thandai',
        description:
          'Chilled almond milk infused with fennel, rose petals, green cardamom, saffron, and melon seeds.',
        price: 170,
        image:
          'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798478706/foodexpress/menu/c10bwdgyxlje81irhutz.jpg',
        isVeg: true,
        prepTime: '8 min',
      },
    ],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-live-01',
    orderNumber: 'CB-8492',
    restaurantId: 'maison-verbena',
    restaurantName: 'Maison Verbena',
    restaurantImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464839/foodexpress/menu/gxrs0zrae709ve5u7oqs.jpg',
    items: [
      {
        dishId: 'mv-croissant',
        name: 'Beurre de Baratte Croissant',
        quantity: 2,
        unitPrice: 340,
        portionLabel: 'Single Pastry',
        addOnLabels: ['Wild Fig & Honey Compote'],
      },
      {
        dishId: 'mv-burrata-tartine',
        name: 'Heirloom Tomato & Burrata Tartine',
        quantity: 1,
        unitPrice: 680,
      },
    ],
    subtotal: 1480,
    deliveryFee: 0,
    packagingFee: 45,
    taxes: 76,
    tip: 50,
    total: 1651,
    addressLabel: 'Home — 12th Main',
    addressShort: 'Indiranagar',
    placedAt: '2026-12-28T17:18:00+05:30',
    etaLabel: 'Arriving in 14 min',
    status: 'on_the_way',
    conciergeNote: 'Please leave at the courtyard desk.',
  },
  {
    id: 'ord-past-01',
    orderNumber: 'CB-8310',
    restaurantId: 'osteria-siena',
    restaurantName: 'Osteria Siena',
    restaurantImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464862/foodexpress/menu/bk5gguieugfqip9ukhnq.jpg',
    items: [
      {
        dishId: 'os-truffle-tagliolini',
        name: 'Tajarin al Tartufo Nero',
        quantity: 1,
        unitPrice: 1180,
      },
      {
        dishId: 'os-tiramisu',
        name: 'Venetian Espresso Tiramisù',
        quantity: 1,
        unitPrice: 540,
      },
    ],
    subtotal: 1720,
    deliveryFee: 0,
    packagingFee: 55,
    taxes: 89,
    tip: 0,
    total: 1864,
    addressLabel: 'Studio — Lavelle Road',
    addressShort: 'Lavelle Rd',
    placedAt: '2026-12-22T20:15:00+05:30',
    etaLabel: 'Delivered',
    status: 'delivered',
  },
  {
    id: 'ord-past-02',
    orderNumber: 'CB-8144',
    restaurantId: 'kuro-atelier',
    restaurantName: 'Kuro Atelier',
    restaurantImage:
      'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464848/foodexpress/menu/bu312kqj2tnyr5a4f2kr.jpg',
    items: [
      {
        dishId: 'ka-omakase-box',
        name: 'Twelve-Piece Chef Omakase Box',
        quantity: 1,
        unitPrice: 2150,
      },
    ],
    subtotal: 2150,
    deliveryFee: 0,
    packagingFee: 65,
    taxes: 111,
    tip: 100,
    total: 2426,
    addressLabel: 'Home — 12th Main',
    addressShort: 'Indiranagar',
    placedAt: '2026-12-16T19:40:00+05:30',
    etaLabel: 'Delivered',
    status: 'delivered',
  },
];

export const TRENDING_SEARCHES = [
  'Truffle Pasta',
  'Croissant',
  'Omakase',
  'Matcha',
  'Burrata',
  'Black Dal',
  'Macarons',
  'Hummus',
];
