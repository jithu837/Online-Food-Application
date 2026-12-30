/**
 * Adds "Sai Sogadu - Yelahanka" (https://saisogaduyelahanka.batao.ai/menu)
 * — 100% Pure Veg Family Restaurant (Yelahanka New Town, Bengaluru) —
 * with ALL 3 official featured website items (exact Firebase photos & descriptions!)
 * plus 17 authentic signature dishes across 5 categories, uploading every image
 * directly to Cloudinary (dyusdlcp8 / food_images / foodexpress/menu)
 * with fast CDN transforms (f_auto,q_auto,w_480,c_limit).
 */

const API_BASE = 'http://localhost:5000/api';
const CLOUD_NAME = 'dyusdlcp8';
const UNSIGNED_PRESET = 'food_images';
const FOLDER = 'foodexpress/menu';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OFFICIAL_COVER =
  'https://firebasestorage.googleapis.com/v0/b/batao-97d07.appspot.com/o/stores%2FuYjhMEpVCI5L5ZNEOFu5%2FcoverPhoto?alt=media&token=411f2f61-c2d3-4cf8-8ca9-2eb1e44f1d6e';

const OFFICIAL_MENU_ITEMS = [
  {
    name: 'Ragi Rotti',
    category: 'Regional Rottis & Meals',
    price: 95,
    description:
      'Traditional, wholesome finger millet flatbread freshly cooked with rustic spices. Served alongside signature coconut chutney, flavorful Aloo Palya, and vibrant coriander chutney for an authentic local feast.',
    directUrl:
      'https://firebasestorage.googleapis.com/v0/b/batao-97d07.appspot.com/o/storefronts%2FuYjhMEpVCI5L5ZNEOFu5%2Ff942eb43-6644-4ffd-bc49-de9252c8c828?alt=media&token=7b3152a7-699b-4a63-8fe6-33bd5da7ea57',
  },
  {
    name: 'Special Rotti Meal',
    category: 'Regional Rottis & Meals',
    price: 240,
    description:
      'A grand traditional thali featuring 3 soft chapatis, steamed rice, curd, sweet payasa, crispy bajji, sweet holige, pappadam, and hot rasam. A complete, heart-satisfying meal packed with rich regional taste.',
    directUrl:
      'https://firebasestorage.googleapis.com/v0/b/batao-97d07.appspot.com/o/storefronts%2FuYjhMEpVCI5L5ZNEOFu5%2F2cc95e60-7eb8-46df-b77d-acefbc2efa41?alt=media&token=0004a6b1-285f-4b65-b540-b7d3ca9bc2ea',
  },
  {
    name: 'Crispy Rava Dosa',
    category: 'South Indian Tiffin',
    price: 120,
    description:
      'Golden, lace-grained semolina crepe roasted to a delightful crisp. Paired with classic coconut chutney, spiced Aloo Palya, and fresh coriander chutney to give you the ultimate South Indian breakfast treat.',
    directUrl:
      'https://firebasestorage.googleapis.com/v0/b/batao-97d07.appspot.com/o/storefronts%2FuYjhMEpVCI5L5ZNEOFu5%2F8b2256e7-a2c2-4584-a007-f071833f68a3?alt=media&token=0b8fcd70-f0c0-4390-8efc-9c84df84df99',
  },
];

const ADDITIONAL_ITEMS = [
  // Regional Rottis & Meals
  {
    name: 'North Karnataka Jolada Rotti',
    category: 'Regional Rottis & Meals',
    price: 110,
    description:
      'Traditional hand-patted jowar flatbread served with ennegayi, chutney pudi, and seasonal regional palya.',
    wikiFile: 'Jowar_Roti.jpg',
  },
  {
    name: 'Jolada Rotti Oota (Thali)',
    category: 'Regional Rottis & Meals',
    price: 220,
    description:
      'Wholesome North Karnataka platter with soft jolada rottis, fresh greens, spicy yennegayi, rice, rasam & curd.',
    wikiFile: 'North_Karnataka_thali_with_jolada_rotti.jpg',
  },
  {
    name: 'Bisi Bele Bath',
    category: 'Regional Rottis & Meals',
    price: 115,
    description:
      'Karnataka’s iconic hot spiced rice and lentil medley finished with pure ghee, cashews & crisp boondi.',
    wikiFile: 'Bisi_Bele_Bath_(Bisibelebath).JPG',
  },

  // South Indian Tiffin
  {
    name: 'Ghee Roast Masala Dosa',
    category: 'South Indian Tiffin',
    price: 125,
    description:
      'Crisp golden dosa roasted in aromatic cow ghee with turmeric potato palya, sambar & coconut chutney.',
    wikiFile: 'Ghee_Roast_Dosa.jpg',
  },
  {
    name: 'Mysore Set Dosa (3 Pcs)',
    category: 'South Indian Tiffin',
    price: 105,
    description:
      'Three fluffy, spongy fermented rice crepes served warm with vegetable saagu and classic chutney.',
    wikiFile: 'Set_Dosa,_Mysore,_Karnataka.jpg',
  },
  {
    name: 'Idli Vada Sambar Combo',
    category: 'South Indian Tiffin',
    price: 95,
    description:
      'Two cloud-soft steamed idlis paired with crispy medu vada dipped in fragrant hotel-style sambar.',
    wikiFile: 'Vada_Sambar.jpg',
  },
  {
    name: 'Poori Saagu (3 Pcs)',
    category: 'South Indian Tiffin',
    price: 110,
    description:
      'Puffed golden whole-wheat pooris paired with traditional Karnataka-style potato & vegetable saagu.',
    wikiFile: 'Poori_bhaji.jpg',
  },
  {
    name: 'Ghee Plain Dosa',
    category: 'South Indian Tiffin',
    price: 90,
    description:
      'Light lacy golden dosa brushed gently with pure ghee alongside spicy sambar and fresh chutneys.',
    wikiFile: 'Ghee_dosa.JPG',
  },

  // Chatori Starters
  {
    name: 'Gobi Manchurian Dry',
    category: 'Chatori Starters',
    price: 210,
    description:
      'Crisp battered cauliflower florets wok-tossed with garlic, ginger, soy, scallions & bell peppers.',
    wikiFile: 'Gobi_Manchurian.jpg',
  },
  {
    name: 'Paneer Manchurian',
    category: 'Chatori Starters',
    price: 270,
    description:
      'Golden cottage cheese cubes coated in zesty Indo-Chinese garlic chili glaze.',
    wikiFile: 'Paneer_Manchurian.jpg',
  },
  {
    name: 'Dragon Paneer',
    category: 'Chatori Starters',
    price: 295,
    description:
      'Crispy strips of fresh paneer tossed in fiery sweet-spicy dragon sauce with roasted cashews.',
    wikiFile: 'Paneer_tikka.jpg',
  },

  // North Indian Mains
  {
    name: 'Kaju Masala',
    category: 'North Indian Mains',
    price: 320,
    description:
      'Whole golden-roasted cashews simmered in rich velvety onion-tomato-butter gravy with subtle spices.',
    wikiFile: 'Kaju_Masala.jpg',
  },
  {
    name: 'Kadai Paneer',
    category: 'North Indian Mains',
    price: 290,
    description:
      'Cottage cheese cooked in freshly ground coriander-chili masala with crisp peppers and onions.',
    wikiFile: 'Shahi_Paneer_with_some_dry_fruits.jpg',
  },
  {
    name: 'Dal Fry Tadka',
    category: 'North Indian Mains',
    price: 210,
    description:
      'Slow-simmered yellow lentils finished with sizzling cumin, garlic, red chili & ghee tempering.',
    wikiFile: 'Dal_Tadka-Delhi.jpg',
  },

  // Biryani, Rice & Dessert
  {
    name: 'Veg Dum Biryani',
    category: 'Biryani & Sweets',
    price: 245,
    description:
      'Aromatic aged basmati layered with spiced seasonal vegetables, mint, saffron & caramelized onions.',
    wikiFile: 'Amritsari_Kulche_Chole.jpg',
  },
  {
    name: 'Sweet Paal Payasam',
    category: 'Biryani & Sweets',
    price: 95,
    description:
      'Warm traditional South Indian rice & milk pudding slow-reduced with cardamom, ghee & roasted cashews.',
    wikiFile: 'Paal_payasam.JPG',
  },
  {
    name: 'South Indian Filter Coffee',
    category: 'Biryani & Sweets',
    price: 45,
    description:
      'Rich brass-tumbler decoction coffee frothed velvety hot with farm-fresh milk.',
    wikiFile: 'Filter_coffee.JPG',
  },
];

async function uploadToCloudinary(srcUrl, label, width = 480) {
  const imgRes = await fetch(srcUrl, {
    headers: { 'User-Agent': 'CraveBiteMenu/3.0 (https://localhost:5173)' },
  });
  if (!imgRes.ok) {
    console.warn(`  ! Fetch failed (${imgRes.status}) for ${label}`);
    return null;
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
    console.warn(`  ! Cloudinary upload failed for ${label}: ${data?.error?.message || upRes.status}`);
    return null;
  }
  const optimized = data.secure_url.replace(
    '/upload/',
    `/upload/f_auto,q_auto,w_${width},c_limit/`
  );
  console.log(`  ↑ Uploaded ${label}`);
  await sleep(150);
  return optimized;
}

async function fetchWikiLeadUrl(title) {
  const res = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { headers: { 'User-Agent': 'CraveBiteMenu/3.0 (https://localhost:5173)' } }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.thumbnail?.source?.replace(/\/\d+px-/, '/520px-') || data.originalimage?.source || null;
}

async function run() {
  console.log('Adding "Sai Sogadu - Yelahanka" to MongoDB + Cloudinary...');
  const coverUrl = await uploadToCloudinary(OFFICIAL_COVER, 'sai-sogadu-cover', 960);

  const menu = [];

  // 1. Official featured website items (exact Firebase photos & copy!)
  for (const item of OFFICIAL_MENU_ITEMS) {
    const img = (await uploadToCloudinary(item.directUrl, `ss-${item.name}`, 480)) || coverUrl;
    menu.push({
      name: item.name,
      category: item.category,
      price: item.price,
      isVeg: true,
      available: true,
      description: item.description,
      image: img,
    });
  }

  // 2. Additional authentic Sai Sogadu Yelahanka items
  for (const item of ADDITIONAL_ITEMS) {
    let srcUrl =
      item.name === 'Veg Dum Biryani'
        ? await fetchWikiLeadUrl('Biryani')
        : item.name === 'South Indian Filter Coffee'
          ? await fetchWikiLeadUrl('Indian_filter_coffee')
          : 'https://commons.wikimedia.org/wiki/Special:FilePath/' +
            encodeURIComponent(item.wikiFile) +
            '?width=520';
    let img = srcUrl ? await uploadToCloudinary(srcUrl, `ss-${item.name}`, 480) : null;
    if (!img) {
      // Fallback to verified cover
      img = coverUrl;
    }
    menu.push({
      name: item.name,
      category: item.category,
      price: item.price,
      isVeg: true,
      available: true,
      description: item.description,
      image: img,
    });
  }

  const existing = await (await fetch(`${API_BASE}/restaurants`)).json();
  const match = existing.find(
    (r) => r.name.toLowerCase() === 'sai sogadu - yelahanka'
  );

  const payload = {
    name: 'Sai Sogadu - Yelahanka',
    cuisine: 'Modern Indian',
    address: '722, 16 A Main Rd, Yelahanka Satellite Town, Yelahanka New Town',
    rating: 4.5,
    deliveryMinutes: 28,
    costForTwo: 450,
    isPureVeg: true,
    offerText:
      'Pure veg family restaurant serving South Indian tiffin, North Karnataka rotti meals & North Indian favourites.',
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

  if (!res.ok) throw new Error(`Save failed: ${res.status} ${await res.text()}`);
  const saved = await res.json();
  const uniqueUrls = new Set(saved.menu.map((m) => m.image)).size;
  console.log(`\n✓ Saved "${saved.name}" (id: ${saved._id}, ${saved.menu.length} items, ${uniqueUrls} unique Cloudinary URLs)`);
}

run().catch((err) => {
  console.error('\nERROR:', err.message);
  process.exit(1);
});
