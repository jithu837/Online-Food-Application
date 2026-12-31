import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Search,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { selectCartCount, useAppStore } from '@/store/useAppStore';
import { colors, fonts, layout, shadows } from '@/theme/tokens';
import { formatPrice, getGreeting } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { HeaderBar } from '@/components/HeaderBar';
import { CuisinePills } from '@/components/CuisinePills';
import { FilterChips } from '@/components/FilterChips';
import { RestaurantCard } from '@/components/RestaurantCard';
import { FeedSkeletonList } from '@/components/SkeletonLoader';
import { EmptyState } from '@/components/EmptyState';

export default function ExploreScreen() {
  const router = useRouter();
  const restaurants = useAppStore((s) => s.restaurants);
  const orders = useAppStore((s) => s.orders);
  const backendStatus = useAppStore((s) => s.backendStatus);
  const syncWithBackend = useAppStore((s) => s.syncWithBackend);
  const vegMode = useAppStore((s) => s.vegMode);
  const activeOrder = useMemo(
    () => orders.find((o) => o.status !== 'delivered'),
    [orders]
  );
  const featuredRestaurants = useMemo(
    () =>
      [...restaurants]
        .filter((r) => !vegMode || r.isPureVeg)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 4),
    [restaurants, vegMode]
  );
  const selectedCuisine = useAppStore((s) => s.selectedCuisine);
  const activeFilters = useAppStore((s) => s.activeFilters);
  const sortBy = useAppStore((s) => s.sortBy);
  const cartCount = useAppStore(selectCartCount);
  const clearFilters = useAppStore((s) => s.clearFilters);
  const openDishCustomization = useAppStore((s) => s.openDishCustomization);

  const [inlineQuery, setInlineQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const initialMount = useRef(true);

  // Brief editorial shimmer until real backend catalog arrives
  useEffect(() => {
    if (restaurants.length > 0 || backendStatus === 'offline') {
      const timer = setTimeout(() => {
        setIsLoading(false);
        initialMount.current = false;
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [restaurants.length, backendStatus]);

  // Gentle shimmer transition when toggling Veg Mode
  useEffect(() => {
    if (initialMount.current) return;
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 260);
    return () => clearTimeout(timer);
  }, [vegMode]);

  const onRefresh = async () => {
    haptics.light();
    setRefreshing(true);
    await syncWithBackend();
    setRefreshing(false);
  };

  // Filtered & sorted curated restaurants
  const filteredRestaurants = useMemo(() => {
    let list = [...restaurants];

    if (vegMode || activeFilters.includes('pureVeg')) {
      list = list.filter((r) => r.isPureVeg);
    }
    if (selectedCuisine !== 'All') {
      list = list.filter((r) => r.cuisine === selectedCuisine);
    }
    if (activeFilters.includes('under30')) {
      list = list.filter((r) => r.etaMax <= 30);
    }
    if (activeFilters.includes('topRated')) {
      list = list.filter((r) => r.rating >= 4.7);
    }
    if (activeFilters.includes('curated')) {
      list = list.filter((r) => r.isCurated);
    }

    switch (sortBy) {
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'eta':
        list.sort((a, b) => a.etaMax - b.etaMax);
        break;
      case 'priceLow':
        list.sort((a, b) => a.costForTwo - b.costForTwo);
        break;
      case 'priceHigh':
        list.sort((a, b) => b.costForTwo - a.costForTwo);
        break;
      default:
        list.sort((a, b) => Number(b.isCurated) - Number(a.isCurated) || b.rating - a.rating);
    }

    return list;
  }, [restaurants, vegMode, selectedCuisine, activeFilters, sortBy]);

  // Instant suggestions for dishes, cuisines & venues
  const instantSuggestions = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    if (!q) return { venues: [], dishes: [] };

    const venues = restaurants.filter(
      (r) =>
        (!vegMode || r.isPureVeg) &&
        (r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.cuisineSubtitle.toLowerCase().includes(q))
    ).slice(0, 3);

    const dishes = restaurants.flatMap((r) =>
      r.dishes
        .filter(
          (d) =>
            (!vegMode || d.isVeg) &&
            (d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q))
        )
        .map((d) => ({ dish: d, restaurantName: r.name }))
    ).slice(0, 4);

    return { venues, dishes };
  }, [restaurants, inlineQuery, vegMode]);

  const showSuggestions =
    searchFocused &&
    inlineQuery.trim().length > 0 &&
    (instantSuggestions.venues.length > 0 || instantSuggestions.dishes.length > 0);

  const webFrame =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 680, alignSelf: 'center' } as const)
      : undefined;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={webFrame}>
        <HeaderBar />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.bronze}
            colors={[colors.bronze]}
          />
        }
        contentContainerStyle={{
          paddingBottom:
            cartCount > 0 ? layout.bottomClearanceWithCart : layout.bottomClearance,
        }}
      >
        <View style={webFrame}>
        {/* Live Active Order Concierge Banner */}
        {activeOrder ? (
          <Pressable
            onPress={() => {
              haptics.light();
              router.push('/(tabs)/orders');
            }}
            className="flex-row items-center justify-between rounded-3xl active:opacity-90"
            style={[
              shadows.card,
              {
                marginHorizontal: 20,
                marginTop: 6,
                marginBottom: 8,
                paddingHorizontal: 15,
                paddingVertical: 12,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.borderBronze,
              },
            ]}
          >
            <View className="flex-row items-center flex-1" style={{ gap: 11 }}>
              <View
                className="items-center justify-center rounded-full"
                style={{
                  width: 34,
                  height: 34,
                  backgroundColor: colors.sageSoft,
                  borderWidth: 1,
                  borderColor: 'rgba(63,98,77,0.28)',
                }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: colors.sage,
                  }}
                />
              </View>
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 12.5,
                    color: colors.textPrimary,
                  }}
                >
                  {activeOrder.restaurantName} · {activeOrder.orderNumber}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11.5,
                    color: colors.sage,
                    marginTop: 1,
                  }}
                >
                  {activeOrder.etaLabel}
                </Text>
              </View>
            </View>
            <View
              className="flex-row items-center rounded-full"
              style={{
                backgroundColor: colors.bronzeSoft,
                paddingHorizontal: 11,
                paddingVertical: 6,
                gap: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 11.5,
                  color: colors.espresso,
                }}
              >
                Track
              </Text>
              <ArrowRight size={12} color={colors.espresso} strokeWidth={2.2} />
            </View>
          </Pressable>
        ) : null}

        {/* Editorial Brand Greeting */}
        <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 }}>
          <View className="flex-row items-center" style={{ gap: 6, marginBottom: 4 }}>
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 10.5,
                letterSpacing: 1.6,
                color: colors.bronze,
                textTransform: 'uppercase',
              }}
            >
              CraveBite · {getGreeting()}
            </Text>
            {backendStatus === 'connected' ? (
              <View
                className="flex-row items-center rounded-full"
                style={{
                  backgroundColor: colors.sageSoft,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderWidth: 1,
                  borderColor: 'rgba(63,98,77,0.25)',
                  gap: 4,
                }}
              >
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 2.5,
                    backgroundColor: colors.sage,
                  }}
                />
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 9.5,
                    color: colors.sage,
                    letterSpacing: 0.7,
                    textTransform: 'uppercase',
                  }}
                >
                  Live
                </Text>
              </View>
            ) : null}
            {vegMode ? (
              <View
                className="rounded-full"
                style={{
                  backgroundColor: colors.sageSoft,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderWidth: 1,
                  borderColor: 'rgba(63,98,77,0.28)',
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 9.5,
                    color: colors.sage,
                    letterSpacing: 0.7,
                    textTransform: 'uppercase',
                  }}
                >
                  Pure Veg
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            style={{
              fontFamily: fonts.serifBold,
              fontSize: 36,
              lineHeight: 40,
              color: colors.textPrimary,
              letterSpacing: -0.4,
            }}
          >
            Curated tables,{'\n'}quietly delivered.
          </Text>
        </View>

        {/* Sleek Hairline-Bordered Search Bar w/ Instant Suggestions */}
        <View style={{ paddingHorizontal: 20, zIndex: 20 }}>
          <View
            className="flex-row items-center rounded-full"
            style={[
              shadows.pill,
              {
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: searchFocused ? colors.bronze : colors.border,
                paddingHorizontal: 16,
                height: 50,
                gap: 10,
              },
            ]}
          >
            <Search size={17} color={searchFocused ? colors.bronze : colors.textTertiary} strokeWidth={1.8} />
            <TextInput
              value={inlineQuery}
              onChangeText={setInlineQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search truffle pasta, omakase, patisserie…"
              placeholderTextColor={colors.textTertiary}
              returnKeyType="search"
              onSubmitEditing={() => {
                if (inlineQuery.trim()) {
                  router.push({
                    pathname: '/(tabs)/search',
                    params: { q: inlineQuery.trim() },
                  });
                }
              }}
              style={{
                flex: 1,
                fontFamily: fonts.sans,
                fontSize: 13.5,
                color: colors.textPrimary,
              }}
            />
            {inlineQuery.length > 0 ? (
              <Pressable
                onPress={() => {
                  haptics.light();
                  setInlineQuery('');
                }}
                hitSlop={8}
              >
                <X size={16} color={colors.textTertiary} strokeWidth={1.8} />
              </Pressable>
            ) : null}
          </View>

          {/* Instant Dropdown Suggestions */}
          {showSuggestions ? (
            <Animated.View
              entering={FadeIn.duration(160)}
              exiting={FadeOut.duration(120)}
              className="rounded-3xl"
              style={[
                shadows.floating,
                {
                  marginTop: 8,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                },
              ]}
            >
              {instantSuggestions.venues.length > 0 ? (
                <View style={{ marginBottom: instantSuggestions.dishes.length > 0 ? 10 : 0 }}>
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 10,
                      letterSpacing: 1.1,
                      color: colors.textTertiary,
                      textTransform: 'uppercase',
                      marginBottom: 6,
                    }}
                  >
                    Kitchens
                  </Text>
                  {instantSuggestions.venues.map((v) => (
                    <Pressable
                      key={v.id}
                      onPress={() => {
                        haptics.light();
                        setInlineQuery('');
                        router.push(`/restaurant/${v.id}`);
                      }}
                      className="flex-row items-center justify-between active:opacity-70"
                      style={{ paddingVertical: 8 }}
                    >
                      <View className="flex-row items-center flex-1" style={{ gap: 10 }}>
                        <Image
                          source={{ uri: v.coverImage }}
                          style={{ width: 34, height: 34, borderRadius: 10 }}
                          contentFit="cover"
                        />
                        <View className="flex-1">
                          <Text
                            numberOfLines={1}
                            style={{
                              fontFamily: fonts.serifBold,
                              fontSize: 17,
                              color: colors.textPrimary,
                            }}
                          >
                            {v.name}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={{
                              fontFamily: fonts.sans,
                              fontSize: 11.5,
                              color: colors.textSecondary,
                            }}
                          >
                            {v.cuisine} · {v.neighborhood}
                          </Text>
                        </View>
                      </View>
                      <ArrowUpRight size={15} color={colors.bronze} strokeWidth={1.8} />
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {instantSuggestions.dishes.length > 0 ? (
                <View
                  style={{
                    borderTopWidth: instantSuggestions.venues.length > 0 ? 1 : 0,
                    borderTopColor: colors.border,
                    paddingTop: instantSuggestions.venues.length > 0 ? 10 : 0,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 10,
                      letterSpacing: 1.1,
                      color: colors.textTertiary,
                      textTransform: 'uppercase',
                      marginBottom: 6,
                    }}
                  >
                    Dishes
                  </Text>
                  {instantSuggestions.dishes.map(({ dish, restaurantName }) => (
                    <Pressable
                      key={dish.id}
                      onPress={() => {
                        haptics.light();
                        setInlineQuery('');
                        openDishCustomization(dish, restaurantName);
                      }}
                      className="flex-row items-center justify-between active:opacity-70"
                      style={{ paddingVertical: 8 }}
                    >
                      <View className="flex-1" style={{ paddingRight: 10 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.sansSemiBold,
                            fontSize: 13,
                            color: colors.textPrimary,
                          }}
                        >
                          {dish.name}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.sans,
                            fontSize: 11.5,
                            color: colors.textSecondary,
                          }}
                        >
                          {restaurantName}
                        </Text>
                      </View>
                      <Text
                        style={{
                          fontFamily: fonts.sansSemiBold,
                          fontSize: 12.5,
                          color: colors.bronze,
                        }}
                      >
                        {formatPrice(dish.price)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </Animated.View>
          ) : null}
        </View>

        {/* Horizontal Cuisine Pills */}
        <View style={{ marginTop: 18 }}>
          <CuisinePills />
        </View>

        {/* Subtle Hairline Separator */}
        <View
          style={{
            height: 1,
            backgroundColor: colors.border,
            marginHorizontal: 20,
            marginTop: 18,
            marginBottom: 14,
          }}
        />

        {/* Minimal Filter Chips */}
        <FilterChips />

        {/* Editorial Signature Tonight Horizontal Peek Carousel */}
        {!isLoading && selectedCuisine === 'All' && featuredRestaurants.length >= 2 ? (
          <View style={{ marginTop: 22 }}>
            <View
              className="flex-row items-baseline justify-between"
              style={{ paddingHorizontal: 20, marginBottom: 12 }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 10.5,
                  letterSpacing: 1.4,
                  color: colors.bronze,
                  textTransform: 'uppercase',
                }}
              >
                Signature Tonight
              </Text>
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 11.5,
                  color: colors.textTertiary,
                }}
              >
                Swipe to explore
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            >
              {featuredRestaurants.map((r) => (
                <Pressable
                  key={`feat-${r.id}`}
                  onPress={() => {
                    haptics.light();
                    router.push(`/restaurant/${r.id}`);
                  }}
                  className="overflow-hidden rounded-3xl active:opacity-90"
                  style={[
                    shadows.card,
                    {
                      width: 248,
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={{ width: '100%', height: 142, position: 'relative' }}>
                    <Image
                      source={{ uri: r.coverImage }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                      transition={260}
                      cachePolicy="memory-disk"
                    />
                    <BlurView
                      intensity={45}
                      tint="light"
                      style={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        overflow: 'hidden',
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.55)',
                      }}
                    >
                      <View
                        className="flex-row items-center"
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 4,
                          gap: 3,
                          backgroundColor: 'rgba(250,248,245,0.76)',
                        }}
                      >
                        <Star size={10.5} color={colors.bronze} fill={colors.bronze} />
                        <Text
                          style={{
                            fontFamily: fonts.sansSemiBold,
                            fontSize: 11,
                            color: colors.espresso,
                          }}
                        >
                          {r.rating.toFixed(1)}
                        </Text>
                      </View>
                    </BlurView>
                  </View>

                  <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.serifBold,
                        fontSize: 20,
                        color: colors.textPrimary,
                      }}
                    >
                      {r.name}
                    </Text>
                    <View
                      className="flex-row items-center justify-between"
                      style={{ marginTop: 4 }}
                    >
                      <Text
                        numberOfLines={1}
                        className="flex-1"
                        style={{
                          fontFamily: fonts.sans,
                          fontSize: 11.5,
                          color: colors.textSecondary,
                          marginRight: 8,
                        }}
                      >
                        {r.cuisine}
                      </Text>
                      <View className="flex-row items-center" style={{ gap: 4 }}>
                        <Clock size={11} color={colors.bronze} strokeWidth={1.9} />
                        <Text
                          style={{
                            fontFamily: fonts.sansMedium,
                            fontSize: 11,
                            color: colors.textPrimary,
                          }}
                        >
                          {r.etaMin}–{r.etaMax}m
                        </Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Feed Section Header */}
        <View
          className="flex-row items-baseline justify-between"
          style={{ paddingHorizontal: 20, marginTop: 22, marginBottom: 14 }}
        >
          <View className="flex-row items-center" style={{ gap: 7 }}>
            <Sparkles size={14} color={colors.bronze} strokeWidth={1.9} />
            <Text
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 23,
                color: colors.textPrimary,
              }}
            >
              {selectedCuisine === 'All' ? 'The Evening Edit' : selectedCuisine}
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.sansMedium,
              fontSize: 12,
              color: colors.textSecondary,
            }}
          >
            {filteredRestaurants.length}{' '}
            {filteredRestaurants.length === 1 ? 'kitchen' : 'kitchens'}
          </Text>
        </View>

        {/* Curated Restaurant Feed */}
        <View style={{ paddingHorizontal: 20 }}>
          {isLoading ? (
            <FeedSkeletonList />
          ) : filteredRestaurants.length === 0 ? (
            <EmptyState
              icon={<UtensilsCrossed size={24} color={colors.bronze} strokeWidth={1.7} />}
              title="No matching kitchens"
              subtitle="Try loosening your dietary filters or explore another culinary style."
              ctaLabel="Reset Filters"
              onCtaPress={clearFilters}
            />
          ) : (
            <View style={{ gap: 22 }}>
              {filteredRestaurants.map((restaurant, idx) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  index={idx}
                />
              ))}
            </View>
          )}
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
