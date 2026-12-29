/**
 * Adds all 3 restaurants from The President Hotel, Kumara Park, Bangalore
 * (https://www.paihotels.com/the-president-hotel-kumara-park-bangalore/restaurants/restaurants.html):
 *   1. Gufha — The President Hotel (16 dishes with official hotel photos!)
 *   2. Andhra Ruchulu — The President Hotel (10 authentic Andhra dishes)
 *   3. Mulbagal Dosa Corner — The President Hotel (10 Pure Veg South Indian tiffin dishes)
 *
 * Every cover & dish image is uploaded directly to Cloudinary
 * (cloud: dyusdlcp8, preset: food_images, folder: foodexpress/menu) and saved to MongoDB.
 */

const API_BASE = 'http://localhost:5000/api';
const CLOUD_NAME = 'dyusdlcp8';
const UNSIGNED_PRESET = 'food_images';
const FOLDER = 'foodexpress/menu';
const HOTEL_ADDR = '101, Railway Parallel Road, Kumara Park West, Bengaluru';

const SIMPLOTEL_BASE =
  'https://assets.simplotel.com/simplotel/image/upload/w_1200,q_80,c_limit/the-president-hotel-kumara-park-bangalore/';

const RESTAURANTS = [
  {
    name: 'Gufha — The President Hotel',
    cuisine: 'Modern Indian',
    address: HOTEL_ADDR,
    rating: 4.5,
    deliveryMinutes: 35,
    costForTwo: 1300,
    isPureVeg: false,
    offerText: 'Cave-themed fine dining serving North Indian, Mughlai, Peshawari & Oriental favourites.',
    sourceCover: `${SIMPLOTEL_BASE}President_Kumara_Park_-_Gufha_interiors_1_gqctaj_ccjc6o`,
    menu: [
      {
        name: 'Paneer Khaas Tikka',
        category: 'Tandoor & Kebabs',
        price: 390,
        isVeg: true,
        description: 'Velvety cottage cheese medallions marinated in saffron yogurt and char-grilled in the clay oven.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1028_Paneer_Khaas_Tikka_myupou`,
      },
      {
        name: 'Paneer Makhmali Roll',
        category: 'Tandoor & Kebabs',
        price: 380,
        isVeg: true,
        description: 'Silky spiced paneer folded into tender rolls with aromatic herbs and mint chutney.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1034_Paneer_Makmalai_Roll_smuvzy`,
      },
      {
        name: 'Tandoori Veg Platter',
        category: 'Tandoor & Kebabs',
        price: 540,
        isVeg: true,
        description: 'Generous tasting platter of smoky paneer tikka, seekh kebabs, stuffed mushrooms & grilled vegetables.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1038_Tandoori_Veg_Platter_nkhbgi`,
      },
      {
        name: 'Veg Maratha Seekh',
        category: 'Tandoor & Kebabs',
        price: 360,
        isVeg: true,
        description: 'Spiced minced vegetable skewers roasted golden over live charcoal embers.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1040_Veg_Maratha_Seekh_gqxqlp`,
      },
      {
        name: 'Hara Bhara Kebab',
        category: 'Tandoor & Kebabs',
        price: 320,
        isVeg: true,
        description: 'Crisp emerald spinach and green pea patties studded with roasted cashew nuts.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1088_Hara_bhara_Kebab_snosru`,
      },
      {
        name: 'Cottage Cheese Shashlik',
        category: 'Tandoor & Kebabs',
        price: 410,
        isVeg: true,
        description: 'Skewered paneer, bell peppers, and onions glazed in tangy peppercorn marinade.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1232_Cottage_cheese_Shashlik_tbo920`,
      },
      {
        name: 'Tandoori Chicken (Half)',
        category: 'Royal Grills',
        price: 460,
        isVeg: false,
        description: 'Classic Northwest Frontier chicken steeped overnight in red chili yogurt and roasted smoky.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1044_Tandoori_Chicken_Half_gz3qkx`,
      },
      {
        name: 'Amritsari Murgh',
        category: 'Royal Grills',
        price: 480,
        isVeg: false,
        description: 'Succulent Punjabi-style chicken bites spiced with ajwain, crushed coriander, and lime.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1063_amritsari_Murgh_pzsewt`,
      },
      {
        name: 'Reshmi Kebab',
        category: 'Royal Grills',
        price: 490,
        isVeg: false,
        description: 'Melt-in-mouth chicken supreme steeped in cashew cream, green cardamom, and white pepper.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1071_Reshmi_Kebab_ryq4ei`,
      },
      {
        name: 'Mahi Tikka Saloni',
        category: 'Royal Grills',
        price: 560,
        isVeg: false,
        description: 'Delicate flaky fish fillets finished in mustard-herb tandoor marinade.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1073_Mahi_Tikka_Saloni_ubcbmc`,
      },
      {
        name: 'Hyderabadi Prawns',
        category: 'Royal Grills',
        price: 640,
        isVeg: false,
        description: 'Char-kissed tiger prawns infused with fiery Deccan spices, garlic, and curry leaves.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1078_Hyaerabadi_Prawns_q4qevt`,
      },
      {
        name: 'Fried Wonton',
        category: 'Oriental Wok',
        price: 290,
        isVeg: true,
        description: 'Golden crisp hand-folded parcels served piping hot with sweet-chili dipping sauce.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_0973_Fried_Wonton_vpnnpt`,
      },
      {
        name: 'Tamarind Paneer',
        category: 'Oriental Wok',
        price: 360,
        isVeg: true,
        description: 'Crisp cottage cheese tossed in glossy sweet-tangy tamarind and toasted sesame glaze.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_0981_Tamrind_Paneer_h7gfrk`,
      },
      {
        name: 'Sun Fried Chicken',
        category: 'Oriental Wok',
        price: 430,
        isVeg: false,
        description: 'Signature wok-crisped chicken slivers tossed with scallions, garlic, and mild soy heat.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_0993_Sun_Fried_chicken_fssbql`,
      },
      {
        name: 'Fung Thue Chicken Legs',
        category: 'Oriental Wok',
        price: 450,
        isVeg: false,
        description: 'Braised and glazed drumsticks coated in rich house-made savory Asian spice reduction.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1000_Fung_Thue_Legs_xdfm8z`,
      },
      {
        name: 'American Chopsuey',
        category: 'Oriental Wok',
        price: 380,
        isVeg: true,
        description: 'Crisp golden noodle nest topped with tangy sweet-sour vegetables in velvety glaze.',
        sourceImage: `${SIMPLOTEL_BASE}_MG_1020_Chopsuey_American_tcdjqf`,
      },
    ],
  },
  {
    name: 'Andhra Ruchulu — The President Hotel',
    cuisine: 'Modern Indian',
    address: HOTEL_ADDR,
    rating: 4.5,
    deliveryMinutes: 32,
    costForTwo: 1000,
    isPureVeg: false,
    offerText: 'Authentic Andhra-style meals, fiery regional curries & Hyderabadi biryanis in Kumara Park.',
    sourceCover: `${SIMPLOTEL_BASE}President_Kumara_Park_-_The_dining_area_2_rxmq0n_k7ekqi`,
    menu: [
      {
        name: 'Andhra Veg Banana Leaf Meal',
        category: 'Traditional Meals',
        price: 320,
        isVeg: true,
        description: 'Complete feast with steamed rice, ghee, dal pappu, sambar, rasam, podi, seasonal curry, curd & papad.',
        sourceImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Andhra Special Non-Veg Meal',
        category: 'Traditional Meals',
        price: 450,
        isVeg: false,
        description: 'Hearty regional meal pairing traditional accompaniments with spicy Andhra chicken curry & fry.',
        sourceImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Guntur Chicken Roast',
        category: 'Andhra Starters',
        price: 380,
        isVeg: false,
        description: 'Fiery Guntur red chili chicken slow-roasted with curry leaves, cracked pepper, and caramelized onion.',
        sourceImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Andhra Chilli Chicken',
        category: 'Andhra Starters',
        price: 360,
        isVeg: false,
        description: 'Classic green-chili tossed succulent chicken bursting with fresh coriander and garlic warmth.',
        sourceImage: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Hyderabadi Chicken Dum Biryani',
        category: 'Biryanis & Rice',
        price: 390,
        isVeg: false,
        description: 'Fragrant saffron basmati layered with marinated chicken, mint, and crisp shallots, served with raita.',
        sourceImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Andhra Veg Dum Biryani',
        category: 'Biryanis & Rice',
        price: 320,
        isVeg: true,
        description: 'Aromatic long-grain rice slow-cooked with spiced garden vegetables, rose water, and roasted cashews.',
        sourceImage: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Gongura Mutton Curry',
        category: 'Signature Curries',
        price: 490,
        isVeg: false,
        description: 'Tender slow-braised mutton infused with tangy coastal sorrel leaves and toasted Andhra spices.',
        sourceImage: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Nellore Chepala Pulusu',
        category: 'Signature Curries',
        price: 460,
        isVeg: false,
        description: 'Tangy tamarind and raw mango fish curry simmered gently in traditional Nellore masala.',
        sourceImage: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Gutti Vankaya Curry',
        category: 'Signature Curries',
        price: 310,
        isVeg: true,
        description: 'Baby brinjals stuffed with roasted peanut, sesame, and coconut spice paste in rich gravy.',
        sourceImage: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Khubani Ka Meetha',
        category: 'Sweet Finale',
        price: 210,
        isVeg: true,
        description: 'Slow-stewed honeyed apricots served warm with silky malai cream.',
        sourceImage: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=85',
      },
    ],
  },
  {
    name: 'Mulbagal Dosa Corner — The President Hotel',
    cuisine: 'Modern Indian',
    address: HOTEL_ADDR,
    rating: 4.6,
    deliveryMinutes: 22,
    costForTwo: 300,
    isPureVeg: true,
    offerText: 'Crispy ghee-laden Mulbagal dosas, pillowy thattu idlis & filter coffee.',
    sourceCover: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=1200&q=85',
    menu: [
      {
        name: 'Signature Ghee Mulbagal Dosa',
        category: 'Mulbagal Dosas',
        price: 120,
        isVeg: true,
        description: 'Thick crisp fermented dosa generously roasted in pure desi ghee, served with spicy sambar & coconut chutney.',
        sourceImage: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Butter Masala Dosa',
        category: 'Mulbagal Dosas',
        price: 130,
        isVeg: true,
        description: 'Golden crisp crepe glazed with white butter and stuffed with aromatic turmeric potato palya.',
        sourceImage: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Open Podi Butter Dosa',
        category: 'Mulbagal Dosas',
        price: 140,
        isVeg: true,
        description: 'Open-faced golden dosa dusted with fiery roasted lentil gun powder, white butter, and potato mash.',
        sourceImage: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Plain Crispy Ghee Dosa',
        category: 'Mulbagal Dosas',
        price: 95,
        isVeg: true,
        description: 'Lacy amber-golden plain dosa drizzled with clarified butter, chutney duo & aromatic sambar.',
        sourceImage: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Onion Rava Dosa',
        category: 'Mulbagal Dosas',
        price: 135,
        isVeg: true,
        description: 'Crisp semolina lace dosa studded with caramelized onions, green chili, cumin & curry leaves.',
        sourceImage: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Thattu Idli (2 Pcs)',
        category: 'Idli & Vada',
        price: 85,
        isVeg: true,
        description: 'Large cloud-soft steamed rice cakes finished with ghee podi drizzle and hot hotel sambar.',
        sourceImage: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Crispy Medu Vada (2 Pcs)',
        category: 'Idli & Vada',
        price: 80,
        isVeg: true,
        description: 'Golden crisp lentil doughnuts spiced with black pepper and ginger, served hot with coconut chutney.',
        sourceImage: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Classic Idli Vada Combo',
        category: 'Idli & Vada',
        price: 105,
        isVeg: true,
        description: 'Two soft steamed idlis paired with one crisp medu vada soaked in fragrant tiffin sambar.',
        sourceImage: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Degree Filter Coffee',
        category: 'Beverages',
        price: 45,
        isVeg: true,
        description: 'Traditional South Indian chicory-blended brass-tumbler decoction frothed with farm-fresh milk.',
        sourceImage: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85',
      },
      {
        name: 'Badam Milk (Chilled)',
        category: 'Beverages',
        price: 75,
        isVeg: true,
        description: 'Saffron-kissed almond milk enriched with cardamom and crushed pistachios.',
        sourceImage: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=700&q=85',
      },
    ],
  },
];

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
  const existing = await (await fetch(`${API_BASE}/restaurants`)).json();
  const savedList = [];

  for (const r of RESTAURANTS) {
    console.log(`\nProcessing "${r.name}" ...`);
    const match = existing.find((e) => e.name.toLowerCase() === r.name.toLowerCase());
    const coverUrl = await uploadToCloudinary(r.sourceCover, `${r.name}-cover`);

    const menu = [];
    for (const item of r.menu) {
      let imgUrl;
      try {
        imgUrl = await uploadToCloudinary(item.sourceImage, `${r.name}-${item.name}`);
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

    if (!res.ok) throw new Error(`Failed saving ${r.name}: ${res.status} ${await res.text()}`);
    const saved = await res.json();
    console.log(`✓ Saved "${saved.name}" (id: ${saved._id}, ${saved.menu.length} dishes)`);
    savedList.push(saved);
  }

  console.log('\nALL_DONE_COUNT:' + savedList.length);
}

run().catch((err) => {
  console.error('\nERROR:', err.message);
  process.exit(1);
});
