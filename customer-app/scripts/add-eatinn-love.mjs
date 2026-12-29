/**
 * Adds "Eatinn' Love Trattoria" (https://eatinnlovetrattoria.com/) to MongoDB
 * via the live admin backend API, uploading all authentic restaurant & dish photos
 * directly to Cloudinary (cloud: dyusdlcp8, preset: food_images, folder: foodexpress/menu).
 */

const API_BASE = 'http://localhost:5000/api';
const CLOUD_NAME = 'dyusdlcp8';
const UNSIGNED_PRESET = 'food_images';
const FOLDER = 'foodexpress/menu';

const RESTAURANT = {
  name: "Eatinn' Love Trattoria",
  cuisine: 'Pasta',
  address: '9th Main Road, 5th Block, Jayanagar',
  rating: 4.6,
  deliveryMinutes: 30,
  costForTwo: 1500,
  isPureVeg: true,
  offerText: "India's first Pala Romana — 100% vegetarian wood-fired sourdough pizzeria & Italian trattoria.",
  sourceCover: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/La-Nonna-1.jpg',
  menu: [
    {
      name: 'Margherita',
      category: 'Wood-Fired Pizzas',
      price: 625,
      isVeg: true,
      description: '48-hour fermented Neapolitan sourdough crust topped with slow-simmered tomato, fior di latte, and fresh basil.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Margherita-1.jpg',
    },
    {
      name: 'La Nonna',
      category: 'Wood-Fired Pizzas',
      price: 695,
      isVeg: true,
      description: 'Traditional Italian grandmother-style wood-fired comfort pie with rich herb tomato base and creamy mozzarella.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/La-Nonna-1.jpg',
    },
    {
      name: 'Rocambolesco',
      category: 'Wood-Fired Pizzas',
      price: 745,
      isVeg: true,
      description: 'Playful chef’s creation bursting with roasted seasonal vegetables, tangy sauce, and melted artisan cheese.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Rocambolesco-1.jpg',
    },
    {
      name: 'Verdure Pesto',
      category: 'Wood-Fired Pizzas',
      price: 765,
      isVeg: true,
      description: 'Fragrant house-made basil pesto base layered with charred garden vegetables and fior di latte.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Verdure-Pesto-1.jpg',
    },
    {
      name: 'Fungo',
      category: 'Wood-Fired Pizzas',
      price: 725,
      isVeg: true,
      description: 'Earthy roasted wild mushrooms over blistering wood-fired sourdough with garlic oil and Italian herbs.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Fungo-1.jpg',
    },
    {
      name: 'Broccolini',
      category: 'Wood-Fired Pizzas',
      price: 895,
      isVeg: true,
      description: 'Wood-charred tender broccolini florets paired with rich creamy cheese and subtle chili warmth.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Broccolini-1.jpg',
    },
    {
      name: 'Spaghetti al Tartufo',
      category: 'Pasta & Mains',
      price: 790,
      isVeg: true,
      description: 'Al dente hand-prepared spaghetti folded in velvety truffle-infused cream sauce and aged hard cheese.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Spaghetti-al-Tartufo-1.jpg',
    },
    {
      name: 'Cacio e Pepe',
      category: 'Pasta & Mains',
      price: 680,
      isVeg: true,
      description: 'Timeless Roman classic emulsified with cracked black pepper and nutty aged Italian cheese.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Cacio-Pepe-1.jpg',
    },
    {
      name: 'Vegetarian Lasagna',
      category: 'Pasta & Mains',
      price: 645,
      isVeg: true,
      description: 'Slow-baked layers of delicate pasta sheets, roasted vegetable ragù, silky béchamel, and golden cheese.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Lasagna-1.jpg',
    },
    {
      name: 'Garlic Bread',
      category: 'Starters & Sides',
      price: 420,
      isVeg: true,
      description: 'Warm house sourdough baked golden with roasted garlic herb butter and a blistered crust.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Garlic-Bread-4-1.jpg',
    },
    {
      name: 'Olive Fritters',
      category: 'Starters & Sides',
      price: 390,
      isVeg: true,
      description: 'Crisp golden Italian-style breaded olives served piping hot for sharing before the main event.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Olive-Fritters-1.jpg',
    },
    {
      name: 'Dolce Ricotta',
      category: 'Dessert',
      price: 460,
      isVeg: true,
      description: 'Delicate house-made sweet ricotta finale — light, velvety, and crafted fresh daily.',
      sourceImage: 'https://eatinnlovetrattoria.com/wp-content/uploads/2026/07/Dolce-Ricotta-1.jpg',
    },
  ],
};

const cache = new Map();

async function uploadToCloudinary(url, label) {
  if (cache.has(url)) return cache.get(url);

  const imgRes = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' },
  });
  if (!imgRes.ok) throw new Error(`Failed to fetch ${label} (${url}): ${imgRes.status}`);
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

  const coverUrl = await uploadToCloudinary(RESTAURANT.sourceCover, 'eatinn-love-cover');
  const menu = [];
  for (const item of RESTAURANT.menu) {
    const imgUrl = await uploadToCloudinary(item.sourceImage, `eatinn-love-${item.name}`);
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
  console.log('COVER:', saved.image);
  console.log('RESULT_JSON:' + JSON.stringify(saved));
}

run().catch((err) => {
  console.error('\nERROR:', err.message);
  process.exit(1);
});
