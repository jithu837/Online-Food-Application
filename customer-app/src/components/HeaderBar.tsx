import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { ChevronDown, Leaf, LogIn, MapPin, ShoppingBag } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import {
  selectActiveAddress,
  selectCartCount,
  useAppStore,
} from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

interface HeaderBarProps {
  compact?: boolean;
}

export function HeaderBar({ compact = false }: HeaderBarProps) {
  const router = useRouter();
  const activeAddress = useAppStore(selectActiveAddress);
  const vegMode = useAppStore((s) => s.vegMode);
  const cartCount = useAppStore(selectCartCount);
  const authUser = useAppStore((s) => s.authUser);
  const toggleVegMode = useAppStore((s) => s.toggleVegMode);
  const openAddressSheet = useAppStore((s) => s.openAddressSheet);
  const openCartSheet = useAppStore((s) => s.openCartSheet);

  const badgeScale = useSharedValue(cartCount > 0 ? 1 : 0);
  const vegScale = useSharedValue(1);

  useEffect(() => {
    if (cartCount > 0) {
      badgeScale.value = withSequence(
        withSpring(1.28, { damping: 10, stiffness: 260 }),
        withSpring(1, { damping: 14, stiffness: 220 })
      );
    } else {
      badgeScale.value = withTiming(0, { duration: 160 });
    }
  }, [cartCount, badgeScale]);

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
    opacity: badgeScale.value,
  }));

  const vegAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: vegScale.value }],
  }));

  const handleToggleVeg = () => {
    haptics.selection();
    vegScale.value = withSequence(
      withTiming(0.88, { duration: 90 }),
      withSpring(1, { damping: 12, stiffness: 260 })
    );
    toggleVegMode();
  };

  return (
    <View
      className="flex-row items-center justify-between"
      style={{
        paddingHorizontal: 20,
        paddingTop: compact ? 8 : 10,
        paddingBottom: 10,
      }}
    >
      {/* Location Selector Pill */}
      <Pressable
        onPress={() => {
          haptics.light();
          openAddressSheet();
        }}
        className="flex-row items-center rounded-full active:opacity-75"
        style={[
          shadows.pill,
          {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: 14,
            paddingVertical: 9,
            maxWidth: '66%',
            gap: 7,
          },
        ]}
      >
        <MapPin size={14} color={colors.bronze} strokeWidth={2} />
        <Text
          numberOfLines={1}
          style={{
            fontFamily: fonts.sans,
            fontSize: 12.5,
            color: colors.textSecondary,
          }}
        >
          Delivering to:{' '}
          <Text
            style={{
              fontFamily: fonts.sansSemiBold,
              color: colors.textPrimary,
            }}
          >
            {activeAddress.shortName}
          </Text>
        </Text>
        <ChevronDown size={14} color={colors.textSecondary} strokeWidth={1.8} />
      </Pressable>

      {/* Right Controls: Sign In (when guest) + Veg Mode Toggle + Cart Icon */}
      <View className="flex-row items-center" style={{ gap: 10 }}>
        {!authUser ? (
          <Pressable
            onPress={() => {
              haptics.light();
              router.push('/login');
            }}
            accessibilityLabel="Sign in"
            className="items-center justify-center rounded-full active:opacity-80"
            style={[
              shadows.pill,
              {
                width: 40,
                height: 40,
                backgroundColor: colors.espresso,
                borderWidth: 1,
                borderColor: colors.borderBronze,
              },
            ]}
          >
            <LogIn size={16} color={colors.surface} strokeWidth={2} />
          </Pressable>
        ) : null}

        <Animated.View style={vegAnimStyle}>
          <Pressable
            onPress={handleToggleVeg}
            accessibilityRole="switch"
            accessibilityState={{ checked: vegMode }}
            accessibilityLabel="Toggle Veg Mode"
            className="items-center justify-center rounded-full active:opacity-80"
            style={[
              shadows.pill,
              {
                width: 40,
                height: 40,
                backgroundColor: vegMode ? colors.sage : colors.surface,
                borderWidth: 1,
                borderColor: vegMode ? colors.sage : colors.border,
              },
            ]}
          >
            <Leaf
              size={16}
              color={vegMode ? colors.surface : colors.sage}
              strokeWidth={vegMode ? 2.2 : 1.7}
              fill={vegMode ? 'rgba(255,255,255,0.22)' : 'transparent'}
            />
          </Pressable>
        </Animated.View>

        <Pressable
          onPress={() => {
            haptics.light();
            openCartSheet();
          }}
          accessibilityLabel="Open bag"
          className="items-center justify-center rounded-full active:opacity-80"
          style={[
            shadows.pill,
            {
              width: 40,
              height: 40,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: cartCount > 0 ? colors.borderBronze : colors.border,
            },
          ]}
        >
          <ShoppingBag size={17} color={colors.espresso} strokeWidth={1.7} />
          <Animated.View
            style={[
              badgeStyle,
              {
                position: 'absolute',
                top: -3,
                right: -3,
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                paddingHorizontal: 4,
                backgroundColor: colors.espresso,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: colors.background,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.sansBold,
                fontSize: 10,
                color: colors.surface,
                lineHeight: 12,
              }}
            >
              {cartCount}
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}
