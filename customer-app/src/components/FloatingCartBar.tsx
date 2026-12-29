import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { ArrowRight, ShoppingBag } from 'lucide-react-native';
import {
  selectCartCount,
  selectCartSubtotal,
  useAppStore,
} from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { formatPrice } from '@/utils/format';
import { haptics } from '@/utils/haptics';

interface FloatingCartBarProps {
  bottomOffset?: number;
}

export function FloatingCartBar({ bottomOffset = 12 }: FloatingCartBarProps) {
  const count = useAppStore(selectCartCount);
  const subtotal = useAppStore(selectCartSubtotal);
  const restaurantName = useAppStore((s) => s.cartItems[0]?.restaurantName);
  const openCartSheet = useAppStore((s) => s.openCartSheet);

  if (count === 0) return null;

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(220)}
      exiting={FadeOutDown.duration(180)}
      style={[
        shadows.floating,
        {
          marginHorizontal: 16,
          marginBottom: bottomOffset,
          borderRadius: 999,
          overflow: 'hidden',
        },
      ]}
    >
      <BlurView
        intensity={55}
        tint="dark"
        style={{
          backgroundColor: 'rgba(28, 25, 23, 0.91)',
          borderWidth: 1,
          borderColor: 'rgba(180, 132, 92, 0.32)',
          borderRadius: 999,
        }}
      >
        <Pressable
          onPress={() => {
            haptics.medium();
            openCartSheet();
          }}
          className="flex-row items-center justify-between active:opacity-90"
          style={{
            paddingHorizontal: 18,
            paddingVertical: 12,
          }}
        >
          {/* Left: Icon + count + subtotal */}
          <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 36,
                height: 36,
                backgroundColor: 'rgba(180, 132, 92, 0.22)',
                borderWidth: 1,
                borderColor: 'rgba(180, 132, 92, 0.4)',
              }}
            >
              <ShoppingBag size={16} color={colors.bronzeMuted} strokeWidth={1.9} />
            </View>

            <View className="flex-1">
              <View className="flex-row items-center" style={{ gap: 6 }}>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 13.5,
                    color: colors.surface,
                  }}
                >
                  {count} {count === 1 ? 'item' : 'items'}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.35)' }}>·</Text>
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 13.5,
                    color: colors.bronzeMuted,
                  }}
                >
                  {formatPrice(subtotal)}
                </Text>
              </View>
              {restaurantName ? (
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: fonts.sans,
                    fontSize: 11.5,
                    color: 'rgba(250, 248, 245, 0.68)',
                    marginTop: 1,
                  }}
                >
                  {restaurantName}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Right: View Bag -> */}
          <View
            className="flex-row items-center rounded-full"
            style={{
              backgroundColor: colors.surface,
              paddingHorizontal: 14,
              paddingVertical: 8,
              gap: 6,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 12.5,
                color: colors.espresso,
                letterSpacing: 0.15,
              }}
            >
              View Bag
            </Text>
            <ArrowRight size={14} color={colors.espresso} strokeWidth={2.2} />
          </View>
        </Pressable>
      </BlurView>
    </Animated.View>
  );
}
