import { create } from 'zustand';
import { INITIAL_ORDERS, RESTAURANTS, SAVED_ADDRESSES } from '@/data/mockData';
import {
  createBackendOrder,
  fetchBackendOrders,
  fetchBackendRestaurants,
  mapBackendOrder,
  mapBackendRestaurant,
  optimizeCloudinaryUrl,
} from '@/lib/api';
import { AuthUserProfile, trackEvent } from '@/lib/firebase';
import {
  AddOnOption,
  Address,
  CartItem,
  CuisineKey,
  Dish,
  FilterKey,
  Order,
  PortionOption,
  Restaurant,
  SortKey,
} from '@/types';
import { buildCartKey } from '@/utils/format';

const MONGO_ID_RE = /^[a-f\d]{24}$/i;

export type BackendStatus = 'idle' | 'syncing' | 'connected' | 'offline';

export interface ToastMessage {
  id: number;
  title: string;
  subtitle?: string;
  tone?: 'sage' | 'bronze' | 'espresso';
  actionLabel?: string;
  actionType?: 'openCart';
}

interface AppState {
  // Live Catalog & Sync Status
  restaurants: Restaurant[];
  backendStatus: BackendStatus;
  lastSyncError: string | null;

  // Discovery & Preferences
  vegMode: boolean;
  selectedCuisine: CuisineKey;
  activeFilters: FilterKey[];
  sortBy: SortKey;
  searchQuery: string;
  recentSearches: string[];

  // Location
  addresses: Address[];
  selectedAddressId: string;

  // Favorites
  favoriteRestaurantIds: string[];

  // Cart
  cartItems: CartItem[];
  tipAmount: number;
  conciergeNote: string;
  isPlacingOrder: boolean;

  // Orders
  orders: Order[];

  // Auth (Firebase)
  authUser: AuthUserProfile | null;
  authReady: boolean;
  guestMode: boolean;

  // UI Sheet triggers
  addressSheetOpen: boolean;
  cartSheetOpen: boolean;
  filtersSheetOpen: boolean;
  authSheetOpen: boolean;
  authSheetMode: 'login' | 'signup';
  activeCustomizationDish: { dish: Dish; restaurantName: string } | null;
  toast: ToastMessage | null;

  // Actions
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: () => void;
  syncWithBackend: () => Promise<void>;
  refreshOrders: () => Promise<void>;

  toggleVegMode: () => void;
  setSelectedCuisine: (cuisine: CuisineKey) => void;
  toggleFilter: (filter: FilterKey) => void;
  clearFilters: () => void;
  setSortBy: (sort: SortKey) => void;
  setSearchQuery: (q: string) => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  selectAddress: (id: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;

  toggleFavorite: (restaurantId: string) => void;

  quickAddDish: (dish: Dish, restaurantName: string) => void;
  addCustomizedDish: (params: {
    dish: Dish;
    restaurantName: string;
    portion?: PortionOption;
    addOns: AddOnOption[];
    chefNote?: string;
    quantity?: number;
  }) => void;
  incrementCartItem: (cartKey: string) => void;
  decrementCartItem: (cartKey: string) => void;
  decrementDishQuick: (dishId: string) => void;
  clearCart: () => void;
  setTipAmount: (amount: number) => void;
  setConciergeNote: (note: string) => void;

  placeOrder: () => Promise<{ order: Order | null; synced: boolean; error?: string }>;
  reorderPastOrder: (order: Order) => void;

  setAuthUser: (user: AuthUserProfile | null) => void;
  continueAsGuest: () => void;
  openAuthSheet: (mode?: 'login' | 'signup') => void;
  closeAuthSheet: () => void;
  openAddressSheet: () => void;
  closeAddressSheet: () => void;
  openCartSheet: () => void;
  closeCartSheet: () => void;
  openFiltersSheet: () => void;
  closeFiltersSheet: () => void;
  openDishCustomization: (dish: Dish, restaurantName: string) => void;
  closeDishCustomization: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  restaurants: [],
  backendStatus: 'idle',
  lastSyncError: null,

  vegMode: false,
  selectedCuisine: 'All',
  activeFilters: [],
  sortBy: 'curated',
  searchQuery: '',
  recentSearches: ['Beurre Croissant', 'Truffle Tagliolini', 'Matcha'],

  addresses: SAVED_ADDRESSES,
  selectedAddressId: SAVED_ADDRESSES[0].id,

  favoriteRestaurantIds: [],

  cartItems: [],
  tipAmount: 0,
  conciergeNote: '',
  isPlacingOrder: false,

  orders: [],

  authUser: null,
  authReady: false,
  guestMode: false,

  addressSheetOpen: false,
  cartSheetOpen: false,
  filtersSheetOpen: false,
  authSheetOpen: false,
  authSheetMode: 'login',
  activeCustomizationDish: null,
  toast: null,

  showToast: (toast) => set({ toast: { ...toast, id: Date.now() } }),
  dismissToast: () => set({ toast: null }),

  syncWithBackend: async () => {
    set({ backendStatus: 'syncing', lastSyncError: null });
    try {
      const [remoteRestaurants, remoteOrders] = await Promise.all([
        fetchBackendRestaurants(),
        fetchBackendOrders(),
      ]);

      const localByName = new Map(
        RESTAURANTS.map((r) => [r.name.toLowerCase(), r])
      );

      const mappedRestaurants: Restaurant[] =
        remoteRestaurants.length > 0
          ? remoteRestaurants.map((raw) => {
              const base = mapBackendRestaurant(raw);
              const local = localByName.get(base.name.toLowerCase());
              if (!local) return base;
              return {
                ...base,
                tagline: local.tagline,
                cuisineSubtitle: local.cuisineSubtitle,
                chefNote: local.chefNote,
                badge: base.isPureVeg ? 'Pure Veg' : local.badge,
                coverImage: optimizeCloudinaryUrl(
                  raw.image && raw.image.trim().length > 0
                    ? raw.image.trim()
                    : local.coverImage,
                  960
                ),
                dishes: base.dishes.map((d) => {
                  const localDish = local.dishes.find(
                    (ld) => ld.name.toLowerCase() === d.name.toLowerCase()
                  );
                  if (!localDish) return d;
                  return {
                    ...d,
                    description: d.description || localDish.description,
                    image: optimizeCloudinaryUrl(
                      raw.menu?.find((m) => m._id === d.id)?.image?.trim() ||
                        localDish.image,
                      480
                    ),
                    isSignature: localDish.isSignature,
                    isBestseller: localDish.isBestseller,
                    prepTime: localDish.prepTime,
                    calories: localDish.calories,
                    portions: localDish.portions,
                    addOns: localDish.addOns,
                  };
                }),
              };
            })
          : RESTAURANTS;

      const lookup: Record<string, Restaurant> = {};
      for (const r of mappedRestaurants) lookup[r.id] = r;

      const mappedOrders = remoteOrders.map((o) => mapBackendOrder(o, lookup));

      set((state) => ({
        restaurants: mappedRestaurants,
        orders: mappedOrders.length > 0 ? mappedOrders : state.orders,
        backendStatus: 'connected',
        lastSyncError: null,
        favoriteRestaurantIds:
          state.favoriteRestaurantIds.length > 0
            ? state.favoriteRestaurantIds
            : mappedRestaurants.slice(0, 2).map((r) => r.id),
      }));
    } catch (err) {
      set({
        backendStatus: 'offline',
        lastSyncError:
          err instanceof Error ? err.message : 'Unable to reach admin backend API.',
      });
    }
  },

  refreshOrders: async () => {
    try {
      const remoteOrders = await fetchBackendOrders();
      const lookup: Record<string, Restaurant> = {};
      for (const r of get().restaurants) lookup[r.id] = r;
      const mappedOrders = remoteOrders.map((o) => mapBackendOrder(o, lookup));
      set({
        orders: mappedOrders,
        backendStatus: 'connected',
        lastSyncError: null,
      });
    } catch (err) {
      set({
        backendStatus: 'offline',
        lastSyncError:
          err instanceof Error ? err.message : 'Unable to refresh live orders.',
      });
    }
  },

  toggleVegMode: () =>
    set((state) => {
      const next = !state.vegMode;
      const nextFilters = next
        ? state.activeFilters
        : state.activeFilters.filter((f) => f !== 'pureVeg');
      return { vegMode: next, activeFilters: nextFilters };
    }),

  setSelectedCuisine: (cuisine) => set({ selectedCuisine: cuisine }),

  toggleFilter: (filter) =>
    set((state) => {
      const exists = state.activeFilters.includes(filter);
      const nextFilters = exists
        ? state.activeFilters.filter((f) => f !== filter)
        : [...state.activeFilters, filter];
      const nextVegMode = filter === 'pureVeg' ? !exists : state.vegMode;
      return { activeFilters: nextFilters, vegMode: nextVegMode };
    }),

  clearFilters: () =>
    set({
      activeFilters: [],
      selectedCuisine: 'All',
      sortBy: 'curated',
      vegMode: false,
    }),

  setSortBy: (sortBy) => set({ sortBy }),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  addRecentSearch: (term) =>
    set((state) => {
      const trimmed = term.trim();
      if (!trimmed) return state;
      const filtered = state.recentSearches.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase()
      );
      return { recentSearches: [trimmed, ...filtered].slice(0, 6) };
    }),

  clearRecentSearches: () => set({ recentSearches: [] }),

  selectAddress: (selectedAddressId) =>
    set({ selectedAddressId, addressSheetOpen: false }),

  addAddress: (address) =>
    set((state) => {
      const newAddr: Address = {
        ...address,
        id: `addr-${Date.now()}`,
      };
      return {
        addresses: [newAddr, ...state.addresses],
        selectedAddressId: newAddr.id,
        addressSheetOpen: false,
      };
    }),

  toggleFavorite: (restaurantId) =>
    set((state) => {
      const isFav = state.favoriteRestaurantIds.includes(restaurantId);
      const rest = state.restaurants.find((r) => r.id === restaurantId);
      trackEvent(isFav ? 'remove_favorite' : 'add_favorite', {
        restaurant_id: restaurantId,
        restaurant_name: rest?.name ?? '',
      });
      return {
        favoriteRestaurantIds: isFav
          ? state.favoriteRestaurantIds.filter((id) => id !== restaurantId)
          : [...state.favoriteRestaurantIds, restaurantId],
        toast: rest
          ? {
              id: Date.now(),
              title: isFav ? 'Removed from saved kitchens' : 'Saved to favourites',
              subtitle: rest.name,
              tone: 'bronze',
            }
          : state.toast,
      };
    }),

  quickAddDish: (dish, restaurantName) => {
    const defaultPortion = dish.portions?.[0];
    get().addCustomizedDish({
      dish,
      restaurantName,
      portion: defaultPortion,
      addOns: [],
      chefNote: '',
      quantity: 1,
    });
  },

  addCustomizedDish: ({
    dish,
    restaurantName,
    portion,
    addOns,
    chefNote = '',
    quantity = 1,
  }) =>
    set((state) => {
      const sameRestaurant =
        state.cartItems.length === 0 ||
        state.cartItems[0].restaurantId === dish.restaurantId;
      const baseItems = sameRestaurant ? state.cartItems : [];

      const cartKey = buildCartKey(
        dish.id,
        portion?.id,
        addOns.map((a) => a.id),
        chefNote
      );

      const addOnsTotal = addOns.reduce((sum, a) => sum + a.price, 0);
      const unitPrice = dish.price + (portion?.priceDelta ?? 0) + addOnsTotal;

      const existingIdx = baseItems.findIndex((i) => i.cartKey === cartKey);
      let nextItems: CartItem[];
      if (existingIdx >= 0) {
        nextItems = [...baseItems];
        nextItems[existingIdx] = {
          ...nextItems[existingIdx],
          quantity: nextItems[existingIdx].quantity + quantity,
        };
      } else {
        nextItems = [
          ...baseItems,
          {
            cartKey,
            restaurantId: dish.restaurantId,
            restaurantName,
            dish,
            quantity,
            portion,
            addOns,
            chefNote: chefNote.trim() || undefined,
            unitPrice,
          },
        ];
      }

      const bagTotalQty = nextItems.reduce((sum, i) => sum + i.quantity, 0);
      const bagSubtotal = nextItems.reduce(
        (sum, i) => sum + i.unitPrice * i.quantity,
        0
      );

      trackEvent('add_to_cart', {
        currency: 'INR',
        value: unitPrice * quantity,
        item_name: dish.name,
        restaurant_name: restaurantName,
      });

      return {
        cartItems: nextItems,
        toast: {
          id: Date.now(),
          title: `Added ${dish.name}`,
          subtitle: `${bagTotalQty} ${bagTotalQty === 1 ? 'item' : 'items'} in bag · ₹${Math.round(bagSubtotal).toLocaleString('en-IN')}`,
          tone: 'sage',
          actionLabel: 'View Bag',
          actionType: 'openCart',
        },
      };
    }),

  incrementCartItem: (cartKey) =>
    set((state) => ({
      cartItems: state.cartItems.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ),
    })),

  decrementCartItem: (cartKey) =>
    set((state) => ({
      cartItems: state.cartItems
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0),
    })),

  decrementDishQuick: (dishId) =>
    set((state) => {
      const lastIdx = [...state.cartItems]
        .reverse()
        .findIndex((i) => i.dish.id === dishId);
      if (lastIdx === -1) return state;
      const actualIdx = state.cartItems.length - 1 - lastIdx;
      const target = state.cartItems[actualIdx];
      if (target.quantity <= 1) {
        return {
          cartItems: state.cartItems.filter((_, idx) => idx !== actualIdx),
        };
      }
      const next = [...state.cartItems];
      next[actualIdx] = { ...target, quantity: target.quantity - 1 };
      return { cartItems: next };
    }),

  clearCart: () => set({ cartItems: [], tipAmount: 0, conciergeNote: '' }),

  setTipAmount: (tipAmount) => set({ tipAmount }),

  setConciergeNote: (conciergeNote) => set({ conciergeNote }),

  placeOrder: async () => {
    const state = get();
    if (state.cartItems.length === 0) return { order: null, synced: false };

    set({ isPlacingOrder: true });
    const restaurantId = state.cartItems[0].restaurantId;
    const restaurantName = state.cartItems[0].restaurantName;
    const restaurant = state.restaurants.find((r) => r.id === restaurantId);
    const address =
      state.addresses.find((a) => a.id === state.selectedAddressId) ??
      state.addresses[0];

    const subtotal = state.cartItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const deliveryFee = subtotal >= 1000 ? 0 : 65;
    const packagingFee = 45;
    const taxes = Math.round((subtotal + packagingFee) * 0.05);
    const total = subtotal + deliveryFee + packagingFee + taxes + state.tipAmount;
    const clientOrderId = `CB-${Math.floor(8500 + Math.random() * 1400)}`;
    const fullAddress = `${address.label}, ${address.line1}, ${address.line2}`;

    const localOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: clientOrderId,
      restaurantId,
      restaurantName,
      restaurantImage: restaurant?.coverImage ?? state.cartItems[0].dish.image,
      items: state.cartItems.map((i) => ({
        dishId: i.dish.id,
        name: i.dish.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        portionLabel: i.portion?.label,
        addOnLabels: i.addOns.map((a) => a.label),
      })),
      subtotal,
      deliveryFee,
      packagingFee,
      taxes,
      tip: state.tipAmount,
      total,
      addressLabel: address.label,
      addressShort: address.shortName,
      placedAt: new Date().toISOString(),
      etaLabel: restaurant
        ? `Arriving in ${restaurant.etaMin}–${restaurant.etaMax} min`
        : 'Arriving in 25 min',
      status: 'confirmed',
      conciergeNote: state.conciergeNote.trim() || undefined,
    };

    try {
      // Always guarantee we have a valid MongoDB ObjectId (fetch live catalog if state is still on mock IDs)
      let targetRestaurantId = MONGO_ID_RE.test(restaurantId)
        ? restaurantId
        : undefined;

      if (!targetRestaurantId) {
        const liveList = await fetchBackendRestaurants();
        const byName = liveList.find(
          (r) => r.name.toLowerCase() === restaurantName.toLowerCase()
        );
        targetRestaurantId = byName?._id;

        if (liveList.length > 0) {
          // Also keep store synced with live MongoDB restaurants
          get().syncWithBackend().catch(() => {});
        }
      }

      if (!targetRestaurantId) {
        throw new Error(
          `Restaurant "${restaurantName}" was not found in the admin database.`
        );
      }

      const saved = await createBackendOrder({
        clientOrderId,
        restaurant: targetRestaurantId,
        restaurantName,
        items: state.cartItems.map((i) => ({
          name: i.portion ? `${i.dish.name} (${i.portion.label})` : i.dish.name,
          price: i.unitPrice,
          qty: i.quantity,
        })),
        total,
        address: state.conciergeNote.trim()
          ? `${fullAddress} — Note: ${state.conciergeNote.trim()}`
          : fullAddress,
        paymentMethod: 'ONLINE',
      });

      const syncedOrder: Order = {
        ...localOrder,
        id: saved._id,
        restaurantId: targetRestaurantId,
      };

      trackEvent('purchase', {
        currency: 'INR',
        value: total,
        transaction_id: clientOrderId,
        restaurant_name: restaurantName,
      });

      set({
        orders: [syncedOrder, ...state.orders.filter((o) => o.id !== syncedOrder.id)],
        cartItems: [],
        tipAmount: 0,
        conciergeNote: '',
        isPlacingOrder: false,
        backendStatus: 'connected',
        lastSyncError: null,
        toast: {
          id: Date.now(),
          title: `Order ${clientOrderId} sent to kitchen`,
          subtitle: `${restaurantName} · Synced live with Admin`,
          tone: 'sage',
        },
      });

      return { order: syncedOrder, synced: true };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Could not reach admin server.';
      console.error('[CraveBite] Order sync failed:', msg);
      set({
        orders: [localOrder, ...state.orders],
        cartItems: [],
        tipAmount: 0,
        conciergeNote: '',
        isPlacingOrder: false,
        backendStatus: 'offline',
        lastSyncError: msg,
        toast: {
          id: Date.now(),
          title: 'Order saved locally (offline)',
          subtitle: msg,
          tone: 'bronze',
        },
      });
      return { order: localOrder, synced: false, error: msg };
    }
  },

  reorderPastOrder: (order) => {
    const restaurant = get().restaurants.find(
      (r) =>
        r.id === order.restaurantId ||
        r.name.toLowerCase() === order.restaurantName.toLowerCase()
    );
    if (!restaurant) return;
    const items: CartItem[] = [];
    for (const orderItem of order.items) {
      const dish = restaurant.dishes.find(
        (d) =>
          d.id === orderItem.dishId ||
          d.name.toLowerCase() === orderItem.name.toLowerCase()
      );
      if (!dish) continue;
      const portion = dish.portions?.[0];
      items.push({
        cartKey: buildCartKey(dish.id, portion?.id, [], ''),
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        dish,
        quantity: orderItem.quantity,
        portion,
        addOns: [],
        unitPrice: dish.price + (portion?.priceDelta ?? 0),
      });
    }
    if (items.length > 0) {
      set({ cartItems: items, cartSheetOpen: true });
    }
  },

  setAuthUser: (authUser) =>
    set((state) => {
      if (typeof window !== 'undefined' && window.localStorage) {
        try {
          if (authUser?.authProvider === 'msg91') {
            window.localStorage.setItem('cravebite_otp_user', JSON.stringify(authUser));
          } else if (authUser === null) {
            window.localStorage.removeItem('cravebite_otp_user');
          }
        } catch {
          // ignore storage errors
        }
      }
      return {
        authUser,
        authReady: true,
        guestMode: authUser ? false : state.guestMode,
      };
    }),
  continueAsGuest: () => set({ guestMode: true }),
  openAuthSheet: (mode = 'login') =>
    set({ authSheetOpen: true, authSheetMode: mode }),
  closeAuthSheet: () => set({ authSheetOpen: false }),
  openAddressSheet: () => set({ addressSheetOpen: true }),
  closeAddressSheet: () => set({ addressSheetOpen: false }),
  openCartSheet: () => set({ cartSheetOpen: true }),
  closeCartSheet: () => set({ cartSheetOpen: false }),
  openFiltersSheet: () => set({ filtersSheetOpen: true }),
  closeFiltersSheet: () => set({ filtersSheetOpen: false }),
  openDishCustomization: (dish, restaurantName) =>
    set({ activeCustomizationDish: { dish, restaurantName } }),
  closeDishCustomization: () => set({ activeCustomizationDish: null }),
}));

export const selectCartCount = (state: AppState) =>
  state.cartItems.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartSubtotal = (state: AppState) =>
  state.cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

export const selectDishQtyInCart = (dishId: string) => (state: AppState) =>
  state.cartItems
    .filter((i) => i.dish.id === dishId)
    .reduce((sum, i) => sum + i.quantity, 0);

export const selectActiveAddress = (state: AppState) =>
  state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0];
