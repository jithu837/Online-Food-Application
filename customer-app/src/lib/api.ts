import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { CuisineKey, Dish, Order, OrderStatus, Restaurant } from '@/types';

/**
 * Resolves the FoodExpress / CraveBite backend API URL.
 * - Override anytime with EXPO_PUBLIC_API_URL in .env
 * - On web, defaults to http://localhost:5000/api (CORS allowed on port 5173)
 * - On Expo Go (device), uses the LAN host IP if available, else localhost:5000
 */
const PROD_API_URL = 'https://online-food-application-1.onrender.com/api';
const LOCAL_API_URL = 'http://localhost:5000/api';

function resolveApiBase(): string {
  const envUrl = (process.env.EXPO_PUBLIC_API_URL?.trim() || '').replace(/\/+$/, '');
  const isLocalEnvUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(envUrl);

  if (Platform.OS === 'web') {
    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocal) return envUrl || LOCAL_API_URL;
    return envUrl && !isLocalEnvUrl ? envUrl : PROD_API_URL;
  }

  if (envUrl && !isLocalEnvUrl) return envUrl;

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost') {
      return `http://${host}:5000/api`;
    }
  }

  return envUrl || PROD_API_URL;
}

export const API_BASE_URL = resolveApiBase();

export interface BackendMenuItem {
  _id: string;
  name: string;
  price: number;
  description?: string;
  image?: string;
  isVeg?: boolean;
  available?: boolean;
  category?: string;
}

export interface BackendRestaurant {
  _id: string;
  name: string;
  cuisine?: string;
  address?: string;
  image?: string;
  isOpen?: boolean;
  rating?: number;
  deliveryMinutes?: number;
  costForTwo?: number;
  offerText?: string;
  isPureVeg?: boolean;
  menu?: BackendMenuItem[];
  createdAt?: string;
  updatedAt?: string;
}

export type BackendOrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface BackendOrder {
  _id: string;
  clientOrderId?: string;
  restaurant: string;
  restaurantName?: string;
  items: { _id?: string; name: string; price: number; qty: number }[];
  total: number;
  address: string;
  paymentMethod?: 'COD' | 'ONLINE';
  status: BackendOrderStatus;
  createdAt: string;
  updatedAt?: string;
}

const VALID_CUISINES: Exclude<CuisineKey, 'All'>[] = [
  'Artisan Bakery',
  'Japanese',
  'Modern Indian',
  'Pasta',
  'Desserts',
  'Mediterranean',
];

function normalizeCuisine(raw?: string): Exclude<CuisineKey, 'All'> {
  if (!raw) return 'Modern Indian';
  const match = VALID_CUISINES.find(
    (c) => c.toLowerCase() === raw.trim().toLowerCase()
  );
  if (match) return match;
  const lower = raw.toLowerCase();
  if (lower.includes('bak') || lower.includes('bread') || lower.includes('patiss'))
    return 'Artisan Bakery';
  if (lower.includes('japan') || lower.includes('sushi') || lower.includes('ramen') || lower.includes('matcha'))
    return 'Japanese';
  if (lower.includes('pasta') || lower.includes('ital')) return 'Pasta';
  if (lower.includes('dessert') || lower.includes('sweet') || lower.includes('cake') || lower.includes('chocol'))
    return 'Desserts';
  if (lower.includes('medit') || lower.includes('mezze') || lower.includes('levant'))
    return 'Mediterranean';
  return 'Modern Indian';
}

function priceTierFromCost(cost: number): '₹₹' | '₹₹₹' | '₹₹₹₹' {
  if (cost >= 2800) return '₹₹₹₹';
  if (cost >= 1400) return '₹₹₹';
  return '₹₹';
}

const DEFAULT_FALLBACK_COVER =
  'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464839/foodexpress/menu/gxrs0zrae709ve5u7oqs.jpg';

const DEFAULT_FALLBACK_DISH =
  'https://res.cloudinary.com/dyusdlcp8/image/upload/v1798464850/foodexpress/menu/rdzijqruqdjmrf1eayli.jpg';

/**
 * Injects Cloudinary CDN optimization (`f_auto,q_auto,w_...,c_limit`)
 * so dish thumbnails & covers load instantaneously without buffering.
 */
export function optimizeCloudinaryUrl(url: string, width = 500): string {
  const trimmed = (url || '').trim();
  if (!trimmed.includes('res.cloudinary.com/') || !trimmed.includes('/upload/')) {
    return trimmed;
  }
  if (trimmed.includes('/upload/f_auto')) {
    return trimmed.replace(/\/upload\/f_auto,q_auto,w_\d+,c_limit\//, `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return trimmed.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
}

export function mapBackendRestaurant(r: BackendRestaurant): Restaurant {
  const cuisine = normalizeCuisine(r.cuisine);
  const eta = r.deliveryMinutes ?? 28;
  const costForTwo = r.costForTwo ?? 1400;
  const menu = (r.menu ?? []).filter((item) => item.available !== false);

  const dishes: Dish[] = menu.map((item) => ({
    id: item._id,
    restaurantId: r._id,
    category: item.category?.trim() || 'Chef’s Selection',
    name: item.name,
    description:
      item.description?.trim() ||
      'Prepared fresh to order with seasonal artisanal ingredients.',
    price: item.price,
    image: optimizeCloudinaryUrl(
      item.image?.trim() || r.image?.trim() || DEFAULT_FALLBACK_DISH,
      480
    ),
    isVeg: item.isVeg !== false,
    isSignature: item.category?.toLowerCase().includes('signature') ?? false,
    isBestseller: item.category?.toLowerCase().includes('recommended') ?? false,
  }));

  const categories = Array.from(new Set(dishes.map((d) => d.category)));
  if (categories.length === 0) categories.push('Chef’s Selection');

  return {
    id: r._id,
    name: r.name,
    tagline:
      r.offerText?.trim() ||
      `Curated ${cuisine.toLowerCase()} kitchen prepared fresh for delivery.`,
    cuisine,
    cuisineSubtitle: r.cuisine?.trim() || `${cuisine} · House Kitchen`,
    rating: r.rating && r.rating > 0 ? r.rating : 4.6,
    reviewCount: 120,
    etaMin: Math.max(15, eta - 5),
    etaMax: eta,
    distanceKm: 1.8,
    priceTier: priceTierFromCost(costForTwo),
    costForTwo,
    isPureVeg: Boolean(r.isPureVeg),
    isCurated: (r.rating ?? 4.6) >= 4.7,
    badge: r.isPureVeg
      ? 'Pure Veg'
      : r.offerText?.trim()
        ? r.offerText.trim().slice(0, 18)
        : r.isOpen === false
          ? 'Closed'
          : 'Live Kitchen',
    neighborhood: r.address?.trim() || 'Bengaluru',
    coverImage: optimizeCloudinaryUrl(
      r.image?.trim() || DEFAULT_FALLBACK_COVER,
      960
    ),
    openHours: r.isOpen === false ? 'Currently closed' : 'Open now',
    categories,
    dishes,
  };
}

export function mapBackendOrderStatus(status: BackendOrderStatus): OrderStatus {
  switch (status) {
    case 'PLACED':
      return 'confirmed';
    case 'ACCEPTED':
    case 'PREPARING':
      return 'preparing';
    case 'OUT_FOR_DELIVERY':
      return 'on_the_way';
    case 'DELIVERED':
    case 'CANCELLED':
      return 'delivered';
    default:
      return 'confirmed';
  }
}

function etaLabelForStatus(status: BackendOrderStatus): string {
  switch (status) {
    case 'PLACED':
      return 'Order received';
    case 'ACCEPTED':
      return 'Accepted by kitchen';
    case 'PREPARING':
      return 'Preparing fresh';
    case 'OUT_FOR_DELIVERY':
      return 'Courier en route';
    case 'DELIVERED':
      return 'Delivered';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'In progress';
  }
}

export function mapBackendOrder(
  o: BackendOrder,
  restaurantLookup?: Record<string, Restaurant>
): Order {
  const matched = restaurantLookup?.[o.restaurant];
  const subtotal = o.items.reduce((sum, i) => sum + (i.price || 0) * (i.qty || 1), 0);
  const total = o.total ?? subtotal;
  const shortId = o._id.slice(-4).toUpperCase();

  return {
    id: o._id,
    orderNumber: o.clientOrderId?.startsWith('CB-')
      ? o.clientOrderId
      : `CB-${shortId}`,
    restaurantId: o.restaurant,
    restaurantName: o.restaurantName || matched?.name || 'CraveBite Kitchen',
    restaurantImage: matched?.coverImage || DEFAULT_FALLBACK_COVER,
    items: o.items.map((item, idx) => ({
      dishId: item._id || `${o._id}-${idx}`,
      name: item.name,
      quantity: item.qty || 1,
      unitPrice: item.price || 0,
    })),
    subtotal,
    deliveryFee: 0,
    packagingFee: Math.max(0, total - subtotal),
    taxes: 0,
    tip: 0,
    total,
    addressLabel: o.address,
    addressShort: o.address.split(',')[0]?.trim() || o.address,
    placedAt: o.createdAt,
    etaLabel: etaLabelForStatus(o.status),
    status: mapBackendOrderStatus(o.status),
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(
        (data && typeof data === 'object' && 'message' in data
          ? String((data as { message: unknown }).message)
          : `Request failed (${res.status})`)
      );
    }
    return data as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await request<{ ok: boolean }>('/health');
    return Boolean(res?.ok);
  } catch {
    return false;
  }
}

export async function fetchBackendRestaurants(): Promise<BackendRestaurant[]> {
  return request<BackendRestaurant[]>('/restaurants');
}

export async function fetchBackendOrders(): Promise<BackendOrder[]> {
  return request<BackendOrder[]>('/orders');
}

export async function createBackendOrder(payload: {
  clientOrderId: string;
  restaurant: string;
  restaurantName: string;
  items: { name: string; price: number; qty: number }[];
  total: number;
  address: string;
  paymentMethod: 'COD' | 'ONLINE';
}): Promise<BackendOrder> {
  return request<BackendOrder>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==================== MSG91 Mobile OTP (via secure backend proxy) ====================

export interface OtpVerifyResponse {
  ok: boolean;
  token?: string;
  user: {
    id: string;
    uid: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
}

export async function sendMobileOtp(phone: string): Promise<{ ok: boolean; mobile: string; message: string }> {
  return request('/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function resendMobileOtp(phone: string): Promise<{ ok: boolean; message: string }> {
  return request('/auth/otp/resend', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function verifyMobileOtp(
  phone: string,
  otp: string,
  name?: string
): Promise<OtpVerifyResponse> {
  return request<OtpVerifyResponse>('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, otp, name }),
  });
}

export async function uploadImageViaBackend(
  fileUri: string,
  fileName = 'upload.jpg',
  mimeType = 'image/jpeg'
): Promise<{ url: string; publicId: string }> {
  const formData = new FormData();
  formData.append('image', {
    uri: fileUri,
    name: fileName,
    type: mimeType,
  } as unknown as Blob);

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || 'Cloudinary upload failed.');
  }
  return data;
}
