/**
 * Adds "Kapoor's Cafe - Yelahanka" (100% Pure Veg Punjabi Dhaba) with full 24-dish menu
 * to MongoDB via the live admin backend API, uploading every cover & dish photo
 * directly to Cloudinary (cloud: dyusdlcp8, preset: food_images, folder: foodexpress/menu).
 */

const API_BASE = 'http://localhost:5000/api';
const CLOUD_NAME = 'dyusdlcp8';
const UNSIGNED_PRESET = 'food_images';
const FOLDER = 'foodexpress/menu';

// Distinct high-resolution food photography sources (all uploaded to Cloudinary once & stored as res.cloudinary.com URLs)
const SRC = {
  cover: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=85',
  paratha: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=700&q=85',
  alooParatha: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=85',
  naanParatha: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=85',
  choleBhature: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=700&q=85',
  choleKulcha: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=85',
  thali: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=85',
  paneerTikka: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=85',
  kebab: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=700&q=85',
  pakora: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=700&q=85',
  corn: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=85',
  dalMakhani: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=85',
  dalTadka: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=85',
  paneerButter: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=85',
  shahiPaneer: 'https://images.unsplash.com/photo-1631452180775-7c5d276c20f9?auto=format&fit=crop&w=700&q=85',
  kadaiPaneer: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=85',
  lassi: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=85',
  dryFruitLassi: 'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=700&q=85',
  thandai: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=700&q=85',
};

const RESTAURANT = {
  name: "Kapoor's Cafe - Yelahanka",
  cuisine: 'Modern Indian',
  address: '3rd Floor, BB Road, Opp. The Galleria Mall, Yelahanka New Town',
  rating: 4.6,
  deliveryMinutes: 30,
  costForTwo: 900,
  isPureVeg: true,
  offerText: '100% pure vegetarian Punjabi dhaba classics, stuffed parathas & Patiala matka lassi.',
  sourceCover: SRC.cover,
  menu: [
    // Punjabi Parathas
    {
      name: 'Whole Wheat Aloo Paratha',
      category: 'Punjabi Parathas',
      price: 135,
      isVeg: true,
      description: 'Hearty tawa-cooked whole wheat paratha stuffed with spiced potato mash, served with curd, butter & green chutney.',
      sourceImage: SRC.alooParatha,
    },
    {
      name: 'Aloo Pyaz Paratha',
      category: 'Punjabi Parathas',
      price: 145,
      isVeg: true,
      description: 'Golden crisp wheat flatbread packed with homestyle potato and crunchy caramelized onions.',
      sourceImage: SRC.paratha,
    },
    {
      name: 'Whole Wheat Gobi Paratha',
      category: 'Punjabi Parathas',
      price: 160,
      isVeg: true,
      description: 'Signature grated cauliflower stuffing seasoned with ajwain and green chili, finished with white butter.',
      sourceImage: SRC.alooParatha,
    },
    {
      name: 'Whole Wheat Mixed Paratha',
      category: 'Punjabi Parathas',
      price: 180,
      isVeg: true,
      description: 'Generous medley of seasonal vegetables, paneer, and roasted dhaba spices folded in flaky whole wheat.',
      sourceImage: SRC.paratha,
    },
    {
      name: 'Whole Wheat Paneer Paratha',
      category: 'Punjabi Parathas',
      price: 190,
      isVeg: true,
      description: 'Rich crumbly cottage cheese stuffing with coriander and cumin, served hot with pickle & thick curd.',
      sourceImage: SRC.naanParatha,
    },
    {
      name: 'Methi Khasta Paratha',
      category: 'Punjabi Parathas',
      price: 150,
      isVeg: true,
      description: 'Crisp layered fenugreek paratha brushed generously with desi ghee for authentic roadside warmth.',
      sourceImage: SRC.paratha,
    },

    // Chole & Street Classics
    {
      name: 'Chole Bhature (2 Pcs)',
      category: 'Chole & Street Classics',
      price: 210,
      isVeg: true,
      description: 'Pillow-soft golden bhature served with tangy slow-simmered Punjabi chole and pickled onions.',
      sourceImage: SRC.choleBhature,
    },
    {
      name: 'Pindi Chole Bhature (2 Pcs)',
      category: 'Chole & Street Classics',
      price: 230,
      isVeg: true,
      description: 'Dark, aromatic Amritsari pindi chole paired with two puffed bhature and spiced carrot pickle.',
      sourceImage: SRC.choleBhature,
    },
    {
      name: 'Pindi Chole Kulcha (3 Pcs)',
      category: 'Chole & Street Classics',
      price: 200,
      isVeg: true,
      description: 'Three soft buttered kulchas paired with slow-cooked pindi chole and mint chutney.',
      sourceImage: SRC.choleKulcha,
    },
    {
      name: 'Maharaja Punjabi Thali',
      category: 'Chole & Street Classics',
      price: 390,
      isVeg: true,
      description: 'Royal feast with Dal Makhani, Shahi Paneer, Pindi Chole, jeera rice, buttered breads, raita & sweet.',
      sourceImage: SRC.thali,
    },

    // Masti Starters
    {
      name: 'Tawa Paneer Tikka',
      category: 'Masti Starters',
      price: 290,
      isVeg: true,
      description: 'Thick cottage cheese cubes marinated in hung curd and Punjabi spices, seared golden with peppers.',
      sourceImage: SRC.paneerTikka,
    },
    {
      name: 'Hara Bhara Kebab',
      category: 'Masti Starters',
      price: 260,
      isVeg: true,
      description: 'Crisp emerald spinach and green pea patties studded with roasted cashew and mint chutney dip.',
      sourceImage: SRC.kebab,
    },
    {
      name: 'Special Paneer Pakora Platter',
      category: 'Masti Starters',
      price: 250,
      isVeg: true,
      description: 'Golden gram-flour fritters stuffed with spiced masala paneer, served piping hot with tamarind dip.',
      sourceImage: SRC.pakora,
    },
    {
      name: 'Crispy Corn Punjabi Style',
      category: 'Masti Starters',
      price: 230,
      isVeg: true,
      description: 'Crunchy golden corn kernels tossed in tangy chaat masala, fresh lime, onion, and coriander.',
      sourceImage: SRC.corn,
    },

    // Dals & Kadai Mains
    {
      name: 'Veg Dal Makhani',
      category: 'Dals & Kadai Mains',
      price: 330,
      isVeg: true,
      description: 'Velvety whole black lentils slow-cooked overnight with ripe tomatoes, cream, and cultured butter.',
      sourceImage: SRC.dalMakhani,
    },
    {
      name: 'Dhaba Ki Dal (6-Dal Blend)',
      category: 'Dals & Kadai Mains',
      price: 225,
      isVeg: true,
      description: 'Signature rustic blend of six lentils tempered with sizzling desi ghee, garlic, and red chilies.',
      sourceImage: SRC.dalTadka,
    },
    {
      name: 'Punjabi Dal Tadka',
      category: 'Dals & Kadai Mains',
      price: 205,
      isVeg: true,
      description: 'Comforting yellow lentils crowned with aromatic cumin, fried garlic, and smoked hing tadka.',
      sourceImage: SRC.dalTadka,
    },
    {
      name: 'Paneer Butter Masala',
      category: 'Dals & Kadai Mains',
      price: 300,
      isVeg: true,
      description: 'Soft paneer simmered in silky buttery tomato-cashew gravy finished with kasuri methi.',
      sourceImage: SRC.paneerButter,
    },
    {
      name: 'Shahi Paneer',
      category: 'Dals & Kadai Mains',
      price: 350,
      isVeg: true,
      description: 'Royal saffron-kissed almond and cream curry enveloping tender cottage cheese medallions.',
      sourceImage: SRC.shahiPaneer,
    },
    {
      name: 'Spicy Kadai Paneer',
      category: 'Dals & Kadai Mains',
      price: 320,
      isVeg: true,
      description: 'Cottage cheese wok-tossed with bell peppers, crushed coriander seeds, and fiery red chili masala.',
      sourceImage: SRC.kadaiPaneer,
    },

    // Matke Di Lassi & Drinks
    {
      name: 'Gud (Jaggery) Lassi',
      category: 'Matke Di Lassi & Drinks',
      price: 150,
      isVeg: true,
      description: 'Signature churned Punjabi yogurt drink sweetened naturally with earthy organic jaggery.',
      sourceImage: SRC.lassi,
    },
    {
      name: 'Lassi Patiala (Tall Glass)',
      category: 'Matke Di Lassi & Drinks',
      price: 160,
      isVeg: true,
      description: 'Iconic thick, creamy malai-topped sweet lassi served chilled in classic Patiala style.',
      sourceImage: SRC.lassi,
    },
    {
      name: 'Dry Fruit Patiala Lassi',
      category: 'Matke Di Lassi & Drinks',
      price: 240,
      isVeg: true,
      description: 'Rich slow-churned malai lassi generously loaded with sliced almonds, pistachios, cashews & raisins.',
      sourceImage: SRC.dryFruitLassi,
    },
    {
      name: 'Refreshing Punjabi Thandai',
      category: 'Matke Di Lassi & Drinks',
      price: 170,
      isVeg: true,
      description: 'Chilled almond milk infused with fennel, rose petals, green cardamom, saffron, and melon seeds.',
      sourceImage: SRC.thandai,
    },
  ],
};

const cache = new Map();

async function uploadToCloudinary(url, label) {
  if (cache.has(url)) return cache.get(url);

  const imgRes = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!imgRes.ok) {
    throw new Error(`Failed to fetch ${label} (${url}): ${imgRes.status}`);
  }
  const blob = await imgRes.blob();

  const form = new FormData();
  form.append('file', blob, `${label.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.jpg`);
  form.append('upload_preset', UNSIGNED_PRESET);
  form.append('folder', FOLDER);

  const upRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = await upRes.json();
  if (!upRes.ok || !data.secure_url) {
    throw new Error(`Cloudinary upload failed for ${label}: ${data?.error?.message || upRes.status}`);
  }
  cache.set(url, data.secure_url);
  console.log(`  ↑ Uploaded ${label}`);
  return data.secure_url;
}

async function run() {
  console.log(`Adding "${RESTAURANT.name}" to ${API_BASE} ...`);
  const existing = await (await fetch(`${API_BASE}/restaurants`)).json();
  const match = existing.find(
    (r) => r.name.toLowerCase() === RESTAURANT.name.toLowerCase()
  );

  const coverUrl = await uploadToCloudinary(RESTAURANT.sourceCover, 'kapoors-cafe-cover');
  const menu = [];
  for (const item of RESTAURANT.menu) {
    let imgUrl;
    try {
      imgUrl = await uploadToCloudinary(item.sourceImage, `kapoors-${item.name}`);
    } catch (e) {
      console.warn(`  ! Fallback to cover for ${item.name}: ${e.message}`);
      imgUrl = coverUrl;
    }
    menu.push({
      name: item.name,
      category: item.category,
      price: item.price,
      isVeg: item.isVeg,
      description: item.description,
      image: imgUrl,
      available: true,
    });
  }

  const payload = {
    name: RESTAURANT.name,
    cuisine: RESTAURANT.cuisine,
    address: RESTAURANT.address,
    rating: RESTAURANT.rating,
    deliveryMinutes: RESTAURANT.deliveryMinutes,
    costForTwo: RESTAURANT.costForTwo,
    isPureVeg: RESTAURANT.isPureVeg,
    offerText: RESTAURANT.offerText,
    isOpen: true,
    image: coverUrl,
    menu,
  };

  const res = match
    ? await fetch(`${API_BASE}/restaurants/${match._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    : await fetch(`${API_BASE}/restaurants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

  if (!res.ok) {
    throw new Error(`Backend save failed: ${res.status} ${await res.text()}`);
  }
  const saved = await res.json();
  console.log(`\n✓ Saved "${saved.name}" (id: ${saved._id}, ${saved.menu.length} dishes)`);
  console.log('RESULT_JSON:' + JSON.stringify(saved));
}

run().catch((err) => {
  console.error('\nERROR:', err.message);
  process.exit(1);
});
