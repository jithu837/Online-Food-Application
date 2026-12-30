import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Minus, Plus } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import {
  selectDishQtyInCart,
  useAppStore,
} from '@/store/useAppStore';
import { Dish } from '@/types';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';
import { optimizeCloudinaryUrl } from '@/lib/api';
import { VegBadge } from './VegBadge';

interface DishRowProps {
  dish: Dish;
  restaurantName: string;
  showDivider?: boolean;
}

export function DishRow({
  dish,
  restaurantName,
  showDivider = true,
}: DishRowProps) {
  const quantity = useAppStore(selectDishQtyInCart(dish.id));
  const quickAddDish = useAppStore((s) => s.quickAddDish);
  const decrementDishQuick = useAppStore((s) => s.decrementDishQuick);
  const openDishCustomization = useAppStore((s) => s.openDishCustomization);

  const isCustomizable =
    (dish.portions && dish.portions.length > 0) ||
    (dish.addOns && dish.addOns.length > 0);

  const handleOpenDetails = () => {
    haptics.light();
    openDishCustomization(dish, restaurantName);
  };

  const handleQuickAdd = (e?: any) => {
    e?.stopPropagation?.();
    haptics.medium();
    quickAddDish(dish, restaurantName);
  };

  const handleIncrement = (e?: any) => {
    e?.stopPropagation?.();
    haptics.light();
    quickAddDish(dish, restaurantName);
  };

  const handleDecrement = (e?: any) => {
    e?.stopPropagation?.();
    haptics.light();
    decrementDishQuick(dish.id);
  };

  return (
    <Pressable
      onPress={handleOpenDetails}
      className="active:opacity-90"
      style={{
        paddingVertical: 18,
        borderBottomWidth: showDivider ? 1 : 0,
        borderBottomColor: colors.border,
      }}
    >
      <View className="flex-row" style={{ gap: 16 }}>
        {/* Left Copy */}
        <View className="flex-1 justify-between">
          <View>
            <View className="flex-row items-center" style={{ gap: 8, marginBottom: 6 }}>
              <VegBadge isVeg={dish.isVeg} size="sm" />
              {dish.isSignature ? (
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 10,
                    color: colors.bronze,
                    letterSpacing: 0.9,
                    textTransform: 'uppercase',
                  }}
                >
                  Chef’s Signature
                </Text>
              ) : dish.isBestseller ? (
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 10,
                    color: colors.textSecondary,
                    letterSpacing: 0.8,
                    textTransform: 'uppercase',
                  }}
                >
                  House Favourite
                </Text>
              ) : null}
            </View>

            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 15.5,
                lineHeight: 21,
                color: colors.textPrimary,
              }}
            >
              {dish.name}
            </Text>

            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 14,
                color: colors.textPrimary,
                marginTop: 5,
              }}
            >
              {formatPrice(dish.price)}
            </Text>

            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.sans,
                fontSize: 12.5,
                lineHeight: 18,
                color: colors.textSecondary,
                marginTop: 6,
              }}
            >
              {dish.description}
            </Text>
          </View>

          {isCustomizable ? (
            <Text
              style={{
                fontFamily: fonts.sansMedium,
                fontSize: 11,
                color: colors.textTertiary,
                marginTop: 8,
              }}
            >
              Customisable · Portions & add-ons
            </Text>
          ) : null}
        </View>

        {/* Right Photo & Morphing ADD / - 1 + Stepper */}
        <View style={{ width: 112, alignItems: 'center' }}>
          <View
            className="overflow-hidden"
            style={{
              width: 112,
              height: 112,
              borderRadius: 20,
              backgroundColor: colors.surfaceSubtle,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Image
              source={{ uri: optimizeCloudinaryUrl(dish.image, 320) }}
              recyclingKey={dish.id}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={140}
              cachePolicy="memory-disk"
            />
          </View>

          {/* Morphing Control */}
          <Animated.View
            layout={LinearTransition.springify().damping(18).stiffness(220)}
            style={[
              shadows.pill,
              {
                marginTop: -17,
                minWidth: 92,
                height: 34,
                borderRadius: 999,
                backgroundColor: quantity > 0 ? colors.espresso : colors.surface,
                borderWidth: 1,
                borderColor: quantity > 0 ? colors.espresso : colors.borderStrong,
                overflow: 'hidden',
              },
            ]}
          >
            {quantity === 0 ? (
              <Animated.View
                key="add"
                entering={FadeIn.duration(160)}
                exiting={FadeOut.duration(120)}
                style={{ flex: 1 }}
              >
                <Pressable
                  onPress={handleQuickAdd}
                  hitSlop={6}
                  className="flex-1 flex-row items-center justify-center active:opacity-75"
                  style={{ paddingHorizontal: 16, gap: 4 }}
                >
                  <Text
                    selectable={false}
                    style={{
                      fontFamily: fonts.sansBold,
                      fontSize: 11.5,
                      letterSpacing: 1.1,
                      color: colors.espresso,
                    }}
                  >
                    ADD
                  </Text>
                </Pressable>
              </Animated.View>
            ) : (
              <Animated.View
                key="stepper"
                entering={FadeIn.duration(160)}
                exiting={FadeOut.duration(120)}
                className="flex-1 flex-row items-center justify-between"
                style={{ paddingHorizontal: 6 }}
              >
                <Pressable
                  onPress={handleDecrement}
                  hitSlop={8}
                  className="items-center justify-center rounded-full active:opacity-60"
                  style={{ width: 26, height: 26 }}
                >
                  <Minus size={13} color={colors.surface} strokeWidth={2.4} />
                </Pressable>

                <Text
                  selectable={false}
                  style={{
                    fontFamily: fonts.sansBold,
                    fontSize: 12.5,
                    color: colors.surface,
                    minWidth: 18,
                    textAlign: 'center',
                  }}
                >
                  {quantity}
                </Text>

                <Pressable
                  onPress={handleIncrement}
                  hitSlop={8}
                  className="items-center justify-center rounded-full active:opacity-60"
                  style={{ width: 26, height: 26 }}
                >
                  <Plus size={13} color={colors.surface} strokeWidth={2.4} />
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        </View>
      </View>
    </Pressable>
  );
}
