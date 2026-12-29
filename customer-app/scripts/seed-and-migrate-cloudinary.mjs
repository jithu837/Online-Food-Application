/**
 * Seed CraveBite boutique restaurants & dishes into MongoDB via the Admin Backend API,
 * uploading every restaurant cover and dish photo to Cloudinary first.
 *
 * Usage:
 *   1) Signed backend upload (once backend/.env has CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET):
 *        node scripts/seed-and-migrate-cloudinary.mjs
 *
 *   2) Direct unsigned Cloudinary preset upload (no backend secret needed):
 *        node scripts/seed-and-migrate-cloudinary.mjs --cloud=dyusdlcp8 --preset=YOUR_UNSIGNED_PRESET
 *
 *   3) Seed metadata into MongoDB ONLY (keeps source URLs until Cloudinary is configured):
 *        node scripts/seed-and-migrate-cloudinary.mjs --skip-cloudinary
 */

const API_BASE = process.env.API_BASE_URL || 'http://localhost:5000/api';
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v === undefined ? true : v];
  })
);

const CLOUD_NAME = args.cloud || process.env.CLOUDINARY_CLOUD_NAME || 'dyusdlcp8';
const UNSIGNED_PRESET = args.preset || process.env.CLOUDINARY_UPLOAD_PRESET || '';
const SKIP_CLOUDINARY = Boolean(args['skip-cloudinary']);

const SEED_DATA = [
  {
    name: 'Maison Verbena',
    cuisine: 'Artisan Bakery',
    address: '12th Main, Indiranagar',
    rating: 4.9,
    deliveryMinutes: 25,
    costForTwo: 1600,
    isPureVeg: true,
    offerText: 'Laminated viennoiserie & seasonal French tarts baked at dawn.',
    image:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Beurre de Baratte Croissant',
        category: 'Viennoiserie',
        price: 340,
        isVeg: true,
        description:
          'Twenty-seven delicate honeycomb layers of cultured butter pastry, baked to a deep amber shatter.',
        image:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Iranian Pistachio & Orange Blossom Roll',
        category: 'Viennoiserie',
        price: 420,
        isVeg: true,
        description:
          'Crisp laminated swirl filled with roasted Bronte pistachio frangipane and blossom glaze.',
        image:
          'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Heirloom Tomato & Burrata Tartine',
        category: 'Tartines & Loaves',
        price: 680,
        isVeg: true,
        description:
          'Charred country sourdough draped in creamy artisanal burrata and confit cherry tomatoes.',
        image:
          'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Heritage Levain Country Loaf',
        category: 'Tartines & Loaves',
        price: 390,
        isVeg: true,
        description:
          'Stone-milled heirloom wheat boule with caramelized crust and open crumb.',
        image:
          'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Meyer Lemon & Yuzu Meringue Tart',
        category: 'Patisserie',
        price: 490,
        isVeg: true,
        description:
          'Silky citrus curd encased in toasted almond sablé, crowned with torched Italian meringue.',
        image:
          'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Kuro Atelier',
    cuisine: 'Japanese',
    address: 'Lavelle Road',
    rating: 4.8,
    deliveryMinutes: 30,
    costForTwo: 3400,
    isPureVeg: false,
    offerText: 'Seasonal Edomae omakase boxes and wood-fired robata.',
    image:
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Twelve-Piece Chef Omakase Box',
        category: 'Omakase Boxes',
        price: 2150,
        isVeg: false,
        description:
          'Bluefin akami, seared Hokkaido scallop, hamachi yuzu, and truffle avocado nigiri.',
        image:
          'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Black Truffle Avocado & Asparagus Uramaki',
        category: 'Omakase Boxes',
        price: 920,
        isVeg: true,
        description:
          'Tempura-kissed asparagus, Hass avocado, toasted sesame, and shaved black truffle.',
        image:
          'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Charred Maldon Edamame',
        category: 'Small Plates',
        price: 480,
        isVeg: true,
        description:
          'Blistered edamame pods tossed in smoked sea salt, yuzu zest, and shichimi.',
        image:
          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Kuro Shoyu & Black Garlic Ramen',
        category: 'Signature Ramen',
        price: 1120,
        isVeg: false,
        description:
          'Eighteen-hour dashi broth with roasted black garlic oil and ajitsuke egg.',
        image:
          'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Smoked Kombu & Wild Mushroom Ramen',
        category: 'Signature Ramen',
        price: 980,
        isVeg: true,
        description:
          'Umami-deep plant broth infused with Hokkaido kombu and maitake tempura.',
        image:
          'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Aangan Veranda',
    cuisine: 'Modern Indian',
    address: 'Defence Colony',
    rating: 4.8,
    deliveryMinutes: 32,
    costForTwo: 2200,
    isPureVeg: false,
    offerText: 'Regional Indian heirloom recipes plated with modern quietude.',
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Wild Morel & Aged Cheddar Kulcha',
        category: 'Small Plates',
        price: 690,
        isVeg: true,
        description:
          'Crisp tandoor flatbread stuffed with Himalayan gucchi mushrooms and truffle butter.',
        image:
          'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: '36-Hour Slow-Simmered Black Dal',
        category: 'Clay Oven & Mains',
        price: 780,
        isVeg: true,
        description:
          'Whole urad lentils simmered overnight over charcoal with cultured white butter.',
        image:
          'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Tellicherry Pepper Lamb Chops',
        category: 'Clay Oven & Mains',
        price: 1380,
        isVeg: false,
        description:
          'Pasture-raised rack marinated in crushed black pepper and curry leaf emulsion.',
        image:
          'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Heirloom Fig & Burrata Chaat',
        category: 'Small Plates',
        price: 620,
        isVeg: true,
        description:
          'Crisp lotus stem rounds layered with whipped burrata and jewel pomegranate.',
        image:
          'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Awadhi Saffron Jackfruit Biryani',
        category: 'Breads & Rice',
        price: 890,
        isVeg: true,
        description:
          'Aged basmati dum-cooked under pastry seal with raw jackfruit and rose water.',
        image:
          'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Osteria Siena',
    cuisine: 'Pasta',
    address: '100ft Road, Indiranagar',
    rating: 4.7,
    deliveryMinutes: 28,
    costForTwo: 2100,
    isPureVeg: false,
    offerText: 'Hand-rolled heritage pastas & Piedmontese sauces made hourly.',
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Tajarin al Tartufo Nero',
        category: 'Fresh Pasta',
        price: 1180,
        isVeg: true,
        description:
          'Forty-yolk hand-cut ribbons in alpine butter, 24-month Parmigiano, and black truffle.',
        image:
          'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Tonnarelli Cacio e Pepe',
        category: 'Fresh Pasta',
        price: 840,
        isVeg: true,
        description:
          'Roman-style squared spaghetti glossy with Pecorino Romano and Sarawak pepper.',
        image:
          'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Slow-Braised Chianti Ragù Pappardelle',
        category: 'Fresh Pasta',
        price: 1240,
        isVeg: false,
        description:
          'Broad egg ribbons tossed with eight-hour Sangiovese braised lamb ragù.',
        image:
          'https://images.unsplash.com/photo-1598866594230-a7c12756260f?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Blistered Rosemary & Sea Salt Focaccia',
        category: 'Antipasti',
        price: 420,
        isVeg: true,
        description:
          '72-hour cold-fermented Ligurian flatbread with first-press olive oil.',
        image:
          'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Venetian Espresso Tiramisù',
        category: 'Dolci',
        price: 540,
        isVeg: true,
        description:
          'Featherlight mascarpone zabaglione layered with dark espresso savoiardi.',
        image:
          'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Atelier Sucré',
    cuisine: 'Desserts',
    address: 'HAL 2nd Stage',
    rating: 4.9,
    deliveryMinutes: 24,
    costForTwo: 1400,
    isPureVeg: true,
    offerText: 'Single-origin chocolate entremets, choux & afternoon tea boxes.',
    image:
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Noisette & 70% Idukki Chocolate Entremet',
        category: 'Entremets',
        price: 560,
        isVeg: true,
        description:
          'Dark cacao mousse over crunchy hazelnut feuilletine and mirror-glazed praline.',
        image:
          'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Wild Berry & Rosewater Panna Cotta',
        category: 'Entremets',
        price: 440,
        isVeg: true,
        description:
          'Silky vanilla bean cream kissed with Damask rose and fresh raspberries.',
        image:
          'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Signature Macaron Coffret',
        category: 'Petits Gâteaux',
        price: 780,
        isVeg: true,
        description:
          'Almond meringue shells filled with salted caramel, earl grey, and yuzu curd.',
        image:
          'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Roasted Bronte Pistachio Gelato Tub',
        category: 'Artisanal Gelato',
        price: 620,
        isVeg: true,
        description:
          'Small-batch slow-churned Sicilian pistachio gelato with caramelized nibs.',
        image:
          'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Solis Mezze House',
    cuisine: 'Mediterranean',
    address: 'Koramangala 3rd Block',
    rating: 4.6,
    deliveryMinutes: 30,
    costForTwo: 1350,
    isPureVeg: true,
    offerText: 'Sun-warmed Levantine dips, wood-fired flatbreads & bowls.',
    image:
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Whipped Heirloom Hummus & Pine Nuts',
        category: 'Mezze & Dips',
        price: 490,
        isVeg: true,
        description:
          'Velvety tahini-whipped chickpeas finished with olive oil and za’atar.',
        image:
          'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Charred Halloumi & Farro Harvest Bowl',
        category: 'Bowls & Plates',
        price: 720,
        isVeg: true,
        description:
          'Golden seared halloumi, ancient farro grains, heirloom squash, and labneh.',
        image:
          'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Smoked Pepper Muhammara',
        category: 'Mezze & Dips',
        price: 460,
        isVeg: true,
        description:
          'Charred red peppers folded with walnuts and pomegranate molasses.',
        image:
          'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Wild Za’atar & Labneh Manakeesh',
        category: 'Wood-Fired Flatbreads',
        price: 540,
        isVeg: true,
        description:
          'Blistered stone-oven flatbread brushed with fragrant mountain za’atar.',
        image:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
  {
    name: 'Sora Matcha & Bakehouse',
    cuisine: 'Japanese',
    address: 'Indiranagar 6th Main',
    rating: 4.7,
    deliveryMinutes: 24,
    costForTwo: 1100,
    isPureVeg: true,
    offerText: 'Ceremonial Uji matcha, milk bread sandos & chiffon clouds.',
    image:
      'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'First-Harvest Uji Matcha Oat Latte',
        category: 'Matcha Bar',
        price: 380,
        isVeg: true,
        description:
          'Bright jade stone-milled Uji matcha whisked over barista oat milk.',
        image:
          'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Mahabaleshwar Strawberry Cream Sando',
        category: 'Shokupan Sandos',
        price: 460,
        isVeg: true,
        description:
          'Cloud-soft Hokkaido milk bread with ruby strawberries and Chantilly cream.',
        image:
          'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=600&q=85',
      },
      {
        name: 'Hojicha & Caramel Chiffon Slice',
        category: 'Chiffon Cakes',
        price: 420,
        isVeg: true,
        description:
          'Airy roasted green tea sponge layered with kuromitsu black sugar cream.',
        image:
          'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=85',
      },
    ],
  },
];

const cache = new Map();

async function uploadToCloudinary(sourceUrl, label) {
  if (SKIP_CLOUDINARY) return sourceUrl;
  if (cache.has(sourceUrl)) return cache.get(sourceUrl);

  const imgRes = await fetch(sourceUrl);
  if (!imgRes.ok) throw new Error(`Failed to fetch source image for ${label}: ${imgRes.status}`);
  const blob = await imgRes.blob();

  if (UNSIGNED_PRESET) {
    const form = new FormData();
    form.append('file', blob, `${label.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.jpg`);
    form.append('upload_preset', UNSIGNED_PRESET);
    form.append('folder', 'foodexpress/menu');
    const upRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: form,
    });
    const data = await upRes.json();
    if (!upRes.ok || !data.secure_url) {
      throw new Error(`Cloudinary unsigned upload failed for ${label}: ${data?.error?.message || upRes.status}`);
    }
    cache.set(sourceUrl, data.secure_url);
    return data.secure_url;
  }

  // Signed upload through the running backend API (keeps API Secret off client)
  const form = new FormData();
  form.append('image', blob, `${label.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.jpg`);
  const upRes = await fetch(`${API_BASE}/upload`, { method: 'POST', body: form });
  const data = await upRes.json().catch(() => ({}));
  if (!upRes.ok || !data.url) {
    throw new Error(
      `Backend /api/upload failed for ${label}: ${data?.message || upRes.status}. ` +
        `Make sure backend/.env defines CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.`
    );
  }
  cache.set(sourceUrl, data.url);
  return data.url;
}

async function run() {
  console.log(`Connecting to ${API_BASE} ...`);
  const existingRes = await fetch(`${API_BASE}/restaurants`);
  if (!existingRes.ok) throw new Error(`Cannot reach ${API_BASE}/restaurants (${existingRes.status})`);
  const existing = await existingRes.json();
  const existingByName = new Map(existing.map((r) => [r.name.toLowerCase(), r]));

  for (const r of SEED_DATA) {
    if (existingByName.has(r.name.toLowerCase())) {
      const match = existingByName.get(r.name.toLowerCase());
      const alreadyCloudinary =
        typeof match.image === 'string' && match.image.includes('res.cloudinary.com');
      if (SKIP_CLOUDINARY || alreadyCloudinary) {
        console.log(`• Skipping existing: ${r.name}`);
        continue;
      }
      // Upgrade existing restaurant images to Cloudinary
      console.log(`↑ Migrating images to Cloudinary for existing: ${r.name}`);
      const coverUrl = await uploadToCloudinary(r.image, `${r.name}-cover`);
      const nextMenu = [];
      for (const m of match.menu || []) {
        const seedDish = r.menu.find((sm) => sm.name.toLowerCase() === m.name.toLowerCase());
        const srcUrl = (seedDish?.image || m.image || r.image);
        const imgUrl =
          m.image && m.image.includes('res.cloudinary.com')
            ? m.image
            : await uploadToCloudinary(srcUrl, `${r.name}-${m.name}`);
        nextMenu.push({ ...m, image: imgUrl });
      }
      const patchRes = await fetch(`${API_BASE}/restaurants/${match._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: coverUrl, menu: nextMenu }),
      });
      if (!patchRes.ok) throw new Error(`Failed to patch ${r.name}: ${patchRes.status}`);
      console.log(`✓ Updated ${r.name} with Cloudinary URLs`);
      continue;
    }

    console.log(`+ Creating: ${r.name}`);
    const coverUrl = await uploadToCloudinary(r.image, `${r.name}-cover`);
    const menu = [];
    for (const item of r.menu) {
      const imgUrl = await uploadToCloudinary(item.image, `${r.name}-${item.name}`);
      menu.push({ ...item, image: imgUrl, available: true });
    }

    const createRes = await fetch(`${API_BASE}/restaurants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: r.name,
        cuisine: r.cuisine,
        address: r.address,
        rating: r.rating,
        deliveryMinutes: r.deliveryMinutes,
        costForTwo: r.costForTwo,
        isPureVeg: r.isPureVeg,
        offerText: r.offerText,
        isOpen: true,
        image: coverUrl,
        menu,
      }),
    });
    if (!createRes.ok) {
      throw new Error(`Failed to create ${r.name}: ${createRes.status} ${await createRes.text()}`);
    }
    console.log(`✓ Seeded ${r.name} (${menu.length} dishes)`);
  }

  console.log('\nDone! Open http://localhost:5175/ to see all restaurants in your Admin Dashboard.');
}

run().catch((err) => {
  console.error('\nERROR:', err.message);
  process.exit(1);
});
