import React, { useEffect, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Clock, Search, Sparkles, Star, X } from 'lucide-react-native';
import { CUISINE_ITEMS, TRENDING_SEARCHES } from '@/data/mockData';
import { selectCartCount, useAppStore } from '@/store/useAppStore';
import { colors, fonts, layout, shadows } from '@/theme/tokens';
import { formatEta, formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { VegBadge } from '@/components/VegBadge';
import { EmptyState } from '@/components/EmptyState';

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const restaurants = useAppStore((s) => s.restaurants);
  const vegMode = useAppStore((s) => s.vegMode);
  const cartCount = useAppStore(selectCartCount);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);
  const clearRecentSearches = useAppStore((s) => s.clearRecentSearches);
  const setSelectedCuisine = useAppStore((s) => s.setSelectedCuisine);
  const openDishCustomization = useAppStore((s) => s.openDishCustomization);

  const [query, setQuery] = useState(params.q ?? '');

  useEffect(() => {
    if (params.q) setQuery(params.q);
  }, [params.q]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { restaurants: [], dishes: [] };

    const matchedRestaurants = restaurants.filter(
      (r) =>
        (!vegMode || r.isPureVeg) &&
        (r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.cuisineSubtitle.toLowerCase().includes(q) ||
          r.neighborhood.toLowerCase().includes(q))
    );

    const dishes = restaurants.flatMap((r) =>
      r.dishes
        .filter(
          (d) =>
            (!vegMode || d.isVeg) &&
            (d.name.toLowerCase().includes(q) ||
              d.description.toLowerCase().includes(q) ||
              d.category.toLowerCase().includes(q))
        )
        .map((d) => ({ dish: d, restaurant: r }))
    );

    return { restaurants: matchedRestaurants, dishes };
  }, [restaurants, query, vegMode]);

  const handleSelectTerm = (term: string) => {
    haptics.selection();
    setQuery(term);
    addRecentSearch(term);
  };

  const hasQuery = query.trim().length > 0;
  const noMatches =
    hasQuery && results.restaurants.length === 0 && results.dishes.length === 0;

  const webFrame =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 680, alignSelf: 'center' } as const)
      : undefined;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[{ flex: 1 }, webFrame]}>
      {/* Editorial Title */}
      <View style={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 }}>
        <Text
          style={{
            fontFamily: fonts.serifBold,
            fontSize: 34,
            lineHeight: 38,
            color: colors.textPrimary,
          }}
        >
          Discover
        </Text>
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 2,
          }}
        >
          Search dishes, cuisines, or boutique kitchens
        </Text>
      </View>

      {/* Search Bar */}
      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View
          className="flex-row items-center rounded-full"
          style={[
            shadows.pill,
            {
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: hasQuery ? colors.bronze : colors.border,
              paddingHorizontal: 16,
              height: 50,
              gap: 10,
            },
          ]}
        >
          <Search size={17} color={colors.bronze} strokeWidth={1.8} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              if (query.trim()) addRecentSearch(query.trim());
            }}
            placeholder="Search croissants, ramen, saffron biryani…"
            placeholderTextColor={colors.textTertiary}
            returnKeyType="search"
            style={{
              flex: 1,
              fontFamily: fonts.sans,
              fontSize: 13.5,
              color: colors.textPrimary,
            }}
          />
          {hasQuery ? (
            <Pressable
              onPress={() => {
                haptics.light();
                setQuery('');
              }}
              hitSlop={8}
            >
              <X size={16} color={colors.textTertiary} strokeWidth={1.8} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom:
            cartCount > 0 ? layout.bottomClearanceWithCart : layout.bottomClearance,
        }}
      >
        {!hasQuery ? (
          <View style={{ gap: 26 }}>
            {/* Recent Searches */}
            {recentSearches.length > 0 ? (
              <View>
                <View className="flex-row items-center justify-between" style={{ marginBottom: 12 }}>
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: 11,
                      letterSpacing: 1.1,
                      color: colors.textSecondary,
                      textTransform: 'uppercase',
                    }}
                  >
                    Recent
                  </Text>
                  <Pressable
                    onPress={() => {
                      haptics.light();
                      clearRecentSearches();
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.sansMedium,
                        fontSize: 12,
                        color: colors.bronze,
                      }}
                    >
                      Clear
                    </Text>
                  </Pressable>
                </View>

                <View className="flex-row flex-wrap" style={{ gap: 8 }}>
                  {recentSearches.map((term) => (
                    <Pressable
                      key={term}
                      onPress={() => handleSelectTerm(term)}
                      className="flex-row items-center rounded-full"
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.border,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        gap: 6,
                      }}
                    >
                      <Clock size={12} color={colors.textTertiary} strokeWidth={1.8} />
                      <Text
                        style={{
                          fontFamily: fonts.sansMedium,
                          fontSize: 12.5,
                          color: colors.textPrimary,
                        }}
                      >
                        {term}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Trending Searches */}
            <View>
              <View className="flex-row items-center" style={{ gap: 6, marginBottom: 12 }}>
                <Sparkles size={13} color={colors.bronze} strokeWidth={1.9} />
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11,
                    letterSpacing: 1.1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                  }}
                >
                  Popular Tonight
                </Text>
              </View>

              <View className="flex-row flex-wrap" style={{ gap: 9 }}>
                {TRENDING_SEARCHES.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => handleSelectTerm(term)}
                    className="rounded-full active:opacity-80"
                    style={{
                      backgroundColor: colors.bronzeSoft,
                      borderWidth: 1,
                      borderColor: colors.borderBronze,
                      paddingHorizontal: 15,
                      paddingVertical: 9,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.sansMedium,
                        fontSize: 12.5,
                        color: colors.espresso,
                      }}
                    >
                      {term}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Explore by Cuisine Grid */}
            <View>
              <Text
                style={{
                  fontFamily: fonts.serifBold,
                  fontSize: 22,
                  color: colors.textPrimary,
                  marginBottom: 12,
                }}
              >
                Explore by Cuisine
              </Text>
              <View className="flex-row flex-wrap justify-between" style={{ rowGap: 12 }}>
                {CUISINE_ITEMS.filter((c) => c.key !== 'All').map((cuisine) => {
                  const sample = restaurants.find((r) => r.cuisine === cuisine.key);
                  return (
                    <Pressable
                      key={cuisine.key}
                      onPress={() => {
                        haptics.selection();
                        setSelectedCuisine(cuisine.key);
                        router.push('/(tabs)');
                      }}
                      className="overflow-hidden rounded-3xl active:opacity-90"
                      style={[
                        shadows.card,
                        {
                          width: '48%',
                          backgroundColor: colors.surface,
                          borderWidth: 1,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      {sample ? (
                        <Image
                          source={{ uri: sample.coverImage }}
                          style={{ width: '100%', height: 92 }}
                          contentFit="cover"
                        />
                      ) : null}
                      <View style={{ paddingHorizontal: 12, paddingVertical: 11 }}>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.serifBold,
                            fontSize: 17,
                            color: colors.textPrimary,
                          }}
                        >
                          {cuisine.label}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ) : noMatches ? (
          <EmptyState
            icon={<Search size={24} color={colors.bronze} strokeWidth={1.7} />}
            title="Nothing found"
            subtitle={`We couldn’t find dishes or kitchens matching “${query}”. Try another craving.`}
            ctaLabel="Clear Search"
            onCtaPress={() => setQuery('')}
          />
        ) : (
          <View style={{ gap: 22 }}>
            {results.restaurants.length > 0 ? (
              <View>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11,
                    letterSpacing: 1.1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    marginBottom: 10,
                  }}
                >
                  Kitchens ({results.restaurants.length})
                </Text>
                <View style={{ gap: 12 }}>
                  {results.restaurants.map((r) => (
                    <Pressable
                      key={r.id}
                      onPress={() => {
                        haptics.light();
                        addRecentSearch(r.name);
                        router.push(`/restaurant/${r.id}`);
                      }}
                      className="flex-row items-center rounded-3xl active:opacity-85"
                      style={[
                        shadows.card,
                        {
                          padding: 12,
                          backgroundColor: colors.surface,
                          borderWidth: 1,
                          borderColor: colors.border,
                          gap: 14,
                        },
                      ]}
                    >
                      <Image
                        source={{ uri: r.coverImage }}
                        style={{ width: 68, height: 68, borderRadius: 16 }}
                        contentFit="cover"
                      />
                      <View className="flex-1">
                        <Text
                          style={{
                            fontFamily: fonts.serifBold,
                            fontSize: 21,
                            color: colors.textPrimary,
                          }}
                        >
                          {r.name}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.sans,
                            fontSize: 12,
                            color: colors.textSecondary,
                            marginTop: 2,
                          }}
                        >
                          {r.cuisineSubtitle}
                        </Text>
                        <View className="flex-row items-center" style={{ gap: 8, marginTop: 5 }}>
                          <View className="flex-row items-center" style={{ gap: 3 }}>
                            <Star size={11} color={colors.bronze} fill={colors.bronze} />
                            <Text
                              style={{
                                fontFamily: fonts.sansSemiBold,
                                fontSize: 11.5,
                                color: colors.espresso,
                              }}
                            >
                              {r.rating.toFixed(1)}
                            </Text>
                          </View>
                          <Text style={{ color: colors.borderStrong }}>·</Text>
                          <Text
                            style={{
                              fontFamily: fonts.sans,
                              fontSize: 11.5,
                              color: colors.textSecondary,
                            }}
                          >
                            {formatEta(r.etaMin, r.etaMax)}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {results.dishes.length > 0 ? (
              <View>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 11,
                    letterSpacing: 1.1,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    marginBottom: 10,
                  }}
                >
                  Dishes ({results.dishes.length})
                </Text>
                <View
                  className="rounded-3xl"
                  style={{
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                    paddingHorizontal: 16,
                  }}
                >
                  {results.dishes.map(({ dish, restaurant }, idx) => (
                    <Pressable
                      key={dish.id}
                      onPress={() => {
                        haptics.light();
                        addRecentSearch(dish.name);
                        openDishCustomization(dish, restaurant.name);
                      }}
                      className="flex-row items-center active:opacity-80"
                      style={{
                        paddingVertical: 14,
                        borderBottomWidth: idx < results.dishes.length - 1 ? 1 : 0,
                        borderBottomColor: colors.border,
                        gap: 12,
                      }}
                    >
                      <View className="flex-1">
                        <View className="flex-row items-center" style={{ gap: 6 }}>
                          <VegBadge isVeg={dish.isVeg} size="sm" />
                          <Text
                            numberOfLines={1}
                            className="flex-1"
                            style={{
                              fontFamily: fonts.sansSemiBold,
                              fontSize: 14,
                              color: colors.textPrimary,
                            }}
                          >
                            {dish.name}
                          </Text>
                        </View>
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.sans,
                            fontSize: 12,
                            color: colors.textSecondary,
                            marginTop: 3,
                          }}
                        >
                          {restaurant.name} · {formatPrice(dish.price)}
                        </Text>
                      </View>
                      <Image
                        source={{ uri: dish.image }}
                        style={{ width: 58, height: 58, borderRadius: 14 }}
                        contentFit="cover"
                      />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
      </View>
    </SafeAreaView>
  );
}
