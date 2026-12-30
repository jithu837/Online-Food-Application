import React, { useCallback, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import {
  ChevronLeft,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Star,
} from 'lucide-react-native';
import { selectCartCount, useAppStore } from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatEta, formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { DishRow } from '@/components/DishRow';
import { FloatingCartBar } from '@/components/FloatingCartBar';
import { EmptyState } from '@/components/EmptyState';

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const restaurants = useAppStore((s) => s.restaurants);
  const syncWithBackend = useAppStore((s) => s.syncWithBackend);
  const vegMode = useAppStore((s) => s.vegMode);

  useFocusEffect(
    useCallback(() => {
      syncWithBackend();
    }, [syncWithBackend])
  );
  const toggleVegMode = useAppStore((s) => s.toggleVegMode);
  const cartCount = useAppStore(selectCartCount);
  const isFavorite = useAppStore((s) =>
    id ? s.favoriteRestaurantIds.includes(id) : false
  );
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);

  const restaurant = useMemo(
    () => restaurants.find((r) => r.id === id),
    [restaurants, id]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const visibleDishes = useMemo(() => {
    if (!restaurant) return [];
    return restaurant.dishes.filter((d) => {
      if (vegMode && !d.isVeg) return false;
      if (selectedCategory !== 'All' && d.category !== selectedCategory) return false;
      return true;
    });
  }, [restaurant, vegMode, selectedCategory]);

  const groupedSections = useMemo(() => {
    if (!restaurant) return [];
    const categories =
      selectedCategory === 'All' ? restaurant.categories : [selectedCategory];
    return categories
      .map((cat) => ({
        title: cat,
        items: visibleDishes.filter((d) => d.category === cat),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [restaurant, selectedCategory, visibleDishes]);

  if (!restaurant) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <EmptyState
          icon={<MapPin size={24} color={colors.bronze} strokeWidth={1.7} />}
          title="Kitchen unavailable"
          subtitle="This dining venue could not be found."
          ctaLabel="Back to Explore"
          onCtaPress={() => router.back()}
        />
      </View>
    );
  }

  const webFrame =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 720, alignSelf: 'center' } as const)
      : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[2]}
        contentContainerStyle={[
          {
            paddingBottom: cartCount > 0 ? 124 : Math.max(insets.bottom + 28, 48),
          },
          webFrame,
        ]}
      >
        {/* Index 0: Full-bleed Hero Photography */}
        <View className="relative" style={{ width: '100%', height: 290 }}>
          <Image
            source={{ uri: restaurant.coverImage }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={300}
          />

          {/* Top Floating Controls */}
          <View
            className="flex-row items-center justify-between"
            style={{
              position: 'absolute',
              top: insets.top + 10,
              left: 18,
              right: 18,
            }}
          >
            <Pressable
              onPress={() => {
                haptics.light();
                router.back();
              }}
              hitSlop={10}
              className="overflow-hidden rounded-full"
              style={{
                width: 40,
                height: 40,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.55)',
              }}
            >
              <BlurView
                intensity={45}
                tint="light"
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(250,248,245,0.72)',
                }}
              >
                <ChevronLeft size={20} color={colors.espresso} strokeWidth={2} />
              </BlurView>
            </Pressable>

            <View className="flex-row items-center" style={{ gap: 10 }}>
              <Pressable
                onPress={() => {
                  haptics.selection();
                  toggleVegMode();
                }}
                hitSlop={8}
                className="overflow-hidden rounded-full"
                style={{
                  width: 40,
                  height: 40,
                  borderWidth: 1,
                  borderColor: vegMode ? colors.sage : 'rgba(255,255,255,0.55)',
                }}
              >
                <BlurView
                  intensity={45}
                  tint="light"
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: vegMode
                      ? 'rgba(63,98,77,0.9)'
                      : 'rgba(250,248,245,0.72)',
                  }}
                >
                  <Leaf
                    size={16}
                    color={vegMode ? colors.surface : colors.sage}
                    strokeWidth={2}
                  />
                </BlurView>
              </Pressable>

              <Pressable
                onPress={() => {
                  haptics.medium();
                  toggleFavorite(restaurant.id);
                }}
                hitSlop={8}
                className="overflow-hidden rounded-full"
                style={{
                  width: 40,
                  height: 40,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.55)',
                }}
              >
                <BlurView
                  intensity={45}
                  tint="light"
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(250,248,245,0.72)',
                  }}
                >
                  <Heart
                    size={17}
                    color={isFavorite ? colors.bronze : colors.espresso}
                    fill={isFavorite ? colors.bronze : 'transparent'}
                    strokeWidth={1.9}
                  />
                </BlurView>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Index 1: Editorial Venue Summary */}
        <Animated.View
          entering={FadeInDown.duration(340)}
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            marginTop: -28,
            paddingHorizontal: 20,
            paddingTop: 24,
            paddingBottom: 16,
          }}
        >
          <View className="flex-row items-center justify-between">
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 10.5,
                letterSpacing: 1.4,
                color: colors.bronze,
                textTransform: 'uppercase',
              }}
            >
              {restaurant.cuisine}
            </Text>

            <View
              className="flex-row items-center rounded-full"
              style={{
                backgroundColor: colors.bronzeSoft,
                paddingHorizontal: 10,
                paddingVertical: 4,
                gap: 4,
              }}
            >
              <Star size={12} color={colors.bronze} fill={colors.bronze} />
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 12,
                  color: colors.espresso,
                }}
              >
                {restaurant.rating.toFixed(1)}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.sans,
                  fontSize: 11,
                  color: colors.textSecondary,
                }}
              >
                ({restaurant.reviewCount})
              </Text>
            </View>
          </View>

          <Text
            style={{
              fontFamily: fonts.serifBold,
              fontSize: 34,
              lineHeight: 38,
              color: colors.textPrimary,
              marginTop: 6,
            }}
          >
            {restaurant.name}
          </Text>

          <Text
            style={{
              fontFamily: fonts.sans,
              fontSize: 13.5,
              lineHeight: 20,
              color: colors.textSecondary,
              marginTop: 6,
            }}
          >
            {restaurant.tagline}
          </Text>

          {/* Compact Metadata Strip */}
          <View
            className="flex-row items-center flex-wrap"
            style={{
              marginTop: 14,
              paddingVertical: 12,
              borderTopWidth: 1,
              borderBottomWidth: 1,
              borderColor: colors.border,
              gap: 14,
            }}
          >
            <View className="flex-row items-center" style={{ gap: 5 }}>
              <Clock size={13} color={colors.bronze} strokeWidth={1.9} />
              <Text
                style={{
                  fontFamily: fonts.sansMedium,
                  fontSize: 12.5,
                  color: colors.textPrimary,
                }}
              >
                {formatEta(restaurant.etaMin, restaurant.etaMax)}
              </Text>
            </View>

            <View
              style={{
                width: 3,
                height: 3,
                borderRadius: 1.5,
                backgroundColor: colors.borderStrong,
              }}
            />

            <Text
              style={{
                fontFamily: fonts.sansMedium,
                fontSize: 12.5,
                color: colors.textSecondary,
              }}
            >
              {formatPrice(restaurant.costForTwo)} for two
            </Text>

            <View
              style={{
                width: 3,
                height: 3,
                borderRadius: 1.5,
                backgroundColor: colors.borderStrong,
              }}
            />

            <Text
              style={{
                fontFamily: fonts.sans,
                fontSize: 12,
                color: colors.textSecondary,
              }}
            >
              {restaurant.neighborhood}
            </Text>
          </View>

          {restaurant.chefNote ? (
            <View
              className="rounded-2xl"
              style={{
                marginTop: 14,
                backgroundColor: colors.surfaceSubtle,
                paddingHorizontal: 14,
                paddingVertical: 11,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.serifItalic,
                  fontSize: 15,
                  lineHeight: 20,
                  color: colors.espresso,
                }}
              >
                “{restaurant.chefNote}”
              </Text>
            </View>
          ) : null}
        </Animated.View>

        {/* Index 2: Sticky Category Tabs */}
        <View
          style={{
            backgroundColor: colors.background,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingTop: 10,
            paddingBottom: 12,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 9 }}
          >
            {['All', ...restaurant.categories].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    haptics.selection();
                    setSelectedCategory(cat);
                  }}
                  className="rounded-full"
                  style={[
                    !active ? shadows.pill : undefined,
                    {
                      paddingHorizontal: 16,
                      paddingVertical: 8.5,
                      backgroundColor: active ? colors.espresso : colors.surface,
                      borderWidth: 1,
                      borderColor: active ? colors.espresso : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: active ? fonts.sansSemiBold : fonts.sansMedium,
                      fontSize: 12.5,
                      color: active ? colors.surface : colors.textSecondary,
                    }}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Index 3: Editorial Menu List */}
        <Animated.View
          entering={FadeIn.duration(260)}
          style={{ paddingHorizontal: 20, paddingTop: 12 }}
        >
          {groupedSections.length === 0 ? (
            <EmptyState
              icon={<Leaf size={22} color={colors.sage} strokeWidth={1.8} />}
              title="No vegetarian items here"
              subtitle="Toggle off Veg Mode or choose another category to browse the full menu."
              ctaLabel="Show Full Menu"
              onCtaPress={() => {
                setSelectedCategory('All');
                if (vegMode) toggleVegMode();
              }}
            />
          ) : (
            groupedSections.map((section) => (
              <View key={section.title} style={{ marginTop: 16 }}>
                <View
                  className="flex-row items-baseline justify-between"
                  style={{ marginBottom: 4 }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.serifBold,
                      fontSize: 24,
                      color: colors.textPrimary,
                    }}
                  >
                    {section.title}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.sansMedium,
                      fontSize: 11.5,
                      color: colors.textTertiary,
                    }}
                  >
                    {section.items.length}{' '}
                    {section.items.length === 1 ? 'dish' : 'dishes'}
                  </Text>
                </View>

                {section.items.map((dish, idx) => (
                  <DishRow
                    key={dish.id}
                    dish={dish}
                    restaurantName={restaurant.name}
                    showDivider={idx < section.items.length - 1}
                  />
                ))}
              </View>
            ))
          )}
        </Animated.View>
      </ScrollView>

      {/* Floating Glassmorphic Cart Bar pinned cleanly at bottom */}
      <View
        pointerEvents="box-none"
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: Math.max(insets.bottom, 12),
          },
          Platform.OS === 'web' ? { alignItems: 'center' } : undefined,
        ]}
      >
        <View pointerEvents="box-none" style={webFrame}>
          <FloatingCartBar bottomOffset={0} />
        </View>
      </View>
    </View>
  );
}
