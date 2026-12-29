import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MotiView } from 'moti';
import { Clock, Heart, Star } from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { Restaurant } from '@/types';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatEta } from '@/utils/format';
import { haptics } from '@/utils/haptics';

interface RestaurantCardProps {
  restaurant: Restaurant;
  index?: number;
}

export function RestaurantCard({ restaurant, index = 0 }: RestaurantCardProps) {
  const router = useRouter();
  const isFavorite = useAppStore((s) =>
    s.favoriteRestaurantIds.includes(restaurant.id)
  );
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const heartScale = useSharedValue(1);

  const heartAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleHeartPress = () => {
    haptics.medium();
    heartScale.value = withSequence(
      withSpring(1.32, { damping: 9, stiffness: 300 }),
      withSpring(1, { damping: 14, stiffness: 220 })
    );
    toggleFavorite(restaurant.id);
  };

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{
        type: 'timing',
        duration: 420,
        delay: Math.min(index * 70, 280),
      }}
    >
      <Pressable
        onPress={() => {
          haptics.light();
          router.push(`/restaurant/${restaurant.id}`);
        }}
        className="overflow-hidden rounded-3xl active:opacity-95"
        style={[
          shadows.card,
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
          },
        ]}
      >
        {/* 16:10 Editorial Cover Photography */}
        <View className="relative w-full" style={{ aspectRatio: 16 / 10 }}>
          <Image
            source={{ uri: restaurant.coverImage }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={350}
            cachePolicy="memory-disk"
          />

          {/* Subtle top-left editorial badge */}
          {restaurant.badge ? (
            <BlurView
              intensity={42}
              tint="light"
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                overflow: 'hidden',
                borderRadius: 999,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.55)',
              }}
            >
              <View
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 5,
                  backgroundColor: 'rgba(250,248,245,0.72)',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {restaurant.isPureVeg ? (
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: colors.sage,
                    }}
                  />
                ) : (
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: colors.bronze,
                    }}
                  />
                )}
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 10.5,
                    letterSpacing: 0.6,
                    color: colors.espresso,
                    textTransform: 'uppercase',
                  }}
                >
                  {restaurant.badge}
                </Text>
              </View>
            </BlurView>
          ) : null}

          {/* Top-right favorite heart */}
          <Animated.View
            style={[
              heartAnimStyle,
              {
                position: 'absolute',
                top: 14,
                right: 14,
              },
            ]}
          >
            <Pressable
              onPress={handleHeartPress}
              hitSlop={10}
              accessibilityLabel={
                isFavorite ? 'Remove from favorites' : 'Add to favorites'
              }
              className="overflow-hidden rounded-full"
              style={{
                width: 36,
                height: 36,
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
                  backgroundColor: 'rgba(250,248,245,0.68)',
                }}
              >
                <Heart
                  size={16}
                  color={isFavorite ? colors.bronze : colors.espresso}
                  fill={isFavorite ? colors.bronze : 'transparent'}
                  strokeWidth={1.9}
                />
              </BlurView>
            </Pressable>
          </Animated.View>
        </View>

        {/* Refined Editorial Metadata */}
        <View style={{ paddingHorizontal: 18, paddingTop: 15, paddingBottom: 17 }}>
          <View className="flex-row items-center justify-between" style={{ gap: 10 }}>
            <Text
              numberOfLines={1}
              className="flex-1"
              style={{
                fontFamily: fonts.serifBold,
                fontSize: 25,
                lineHeight: 28,
                color: colors.textPrimary,
                letterSpacing: -0.2,
              }}
            >
              {restaurant.name}
            </Text>

            {/* Muted Champagne Bronze Rating */}
            <View
              className="flex-row items-center rounded-full"
              style={{
                backgroundColor: colors.bronzeSoft,
                paddingHorizontal: 9,
                paddingVertical: 4,
                gap: 4,
              }}
            >
              <Star
                size={11.5}
                color={colors.bronze}
                fill={colors.bronze}
                strokeWidth={1.8}
              />
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 12,
                  color: colors.espresso,
                }}
              >
                {restaurant.rating.toFixed(1)}
              </Text>
            </View>
          </View>

          <Text
            numberOfLines={1}
            style={{
              fontFamily: fonts.sans,
              fontSize: 13,
              color: colors.textSecondary,
              marginTop: 4,
            }}
          >
            {restaurant.cuisineSubtitle}
          </Text>

          {/* Hairline divider + ETA / Tier / Neighborhood */}
          <View
            className="flex-row items-center justify-between"
            style={{
              marginTop: 13,
              paddingTop: 11,
              borderTopWidth: 1,
              borderTopColor: colors.border,
            }}
          >
            <View className="flex-row items-center" style={{ gap: 12 }}>
              <View className="flex-row items-center" style={{ gap: 5 }}>
                <Clock size={12.5} color={colors.textSecondary} strokeWidth={1.8} />
                <Text
                  style={{
                    fontFamily: fonts.sansMedium,
                    fontSize: 12,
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
                  fontSize: 12,
                  color: colors.bronze,
                  letterSpacing: 1,
                }}
              >
                {restaurant.priceTier}
              </Text>
            </View>

            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.sans,
                fontSize: 11.5,
                color: colors.textTertiary,
              }}
            >
              {restaurant.neighborhood}
            </Text>
          </View>
        </View>
      </Pressable>
    </MotiView>
  );
}
