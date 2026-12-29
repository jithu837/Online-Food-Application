export type CuisineKey =
  | 'All'
  | 'Artisan Bakery'
  | 'Japanese'
  | 'Modern Indian'
  | 'Pasta'
  | 'Desserts'
  | 'Mediterranean';

export type FilterKey =
  | 'under30'
  | 'topRated'
  | 'pureVeg'
  | 'curated';

export type SortKey = 'curated' | 'rating' | 'eta' | 'priceLow' | 'priceHigh';

export interface PortionOption {
  id: string;
  label: string;
  serves: string;
  priceDelta: number;
}

export interface AddOnOption {
  id: string;
  label: string;
  price: number;
  isVeg: boolean;
}

export interface Dish {
  id: string;
  restaurantId: string;
  category: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isVeg: boolean;
  isSignature?: boolean;
  isBestseller?: boolean;
  prepTime?: string;
  calories?: string;
  allergens?: string[];
  portions?: PortionOption[];
  addOns?: AddOnOption[];
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  cuisine: Exclude<CuisineKey, 'All'>;
  cuisineSubtitle: string;
  rating: number;
  reviewCount: number;
  etaMin: number;
  etaMax: number;
  distanceKm: number;
  priceTier: '₹₹' | '₹₹₹' | '₹₹₹₹';
  costForTwo: number;
  isPureVeg: boolean;
  isCurated: boolean;
  badge?: string;
  neighborhood: string;
  coverImage: string;
  gallery?: string[];
  openHours: string;
  chefNote?: string;
  categories: string[];
  dishes: Dish[];
}

export interface Address {
  id: string;
  label: string;
  shortName: string;
  line1: string;
  line2: string;
  landmark?: string;
  etaNote: string;
  type: 'home' | 'work' | 'other';
}

export interface CartItem {
  cartKey: string;
  restaurantId: string;
  restaurantName: string;
  dish: Dish;
  quantity: number;
  portion?: PortionOption;
  addOns: AddOnOption[];
  chefNote?: string;
  unitPrice: number;
}

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'quality_check'
  | 'on_the_way'
  | 'delivered';

export interface Order {
  id: string;
  orderNumber: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: {
    dishId: string;
    name: string;
    quantity: number;
    unitPrice: number;
    portionLabel?: string;
    addOnLabels?: string[];
  }[];
  subtotal: number;
  deliveryFee: number;
  packagingFee: number;
  taxes: number;
  tip: number;
  total: number;
  addressLabel: string;
  addressShort: string;
  placedAt: string;
  etaLabel: string;
  status: OrderStatus;
  conciergeNote?: string;
}
