import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Compass, LucideIcon, ReceiptText, Search, User } from 'lucide-react-native';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';
import { FloatingCartBar } from './FloatingCartBar';

const TAB_CONFIG: Record<string, { label: string; Icon: LucideIcon }> = {
  index: { label: 'Explore', Icon: Compass },
  search: { label: 'Search', Icon: Search },
  orders: { label: 'Orders', Icon: ReceiptText },
  profile: { label: 'Profile', Icon: User },
};

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const hasActiveOrder = useAppStore((s) =>
    s.orders.some((o) => o.status !== 'delivered')
  );

  const bottomPadding = Math.max(insets.bottom, 10);
  const webWrap =
    Platform.OS === 'web'
      ? ({ width: '100%', maxWidth: 680, alignSelf: 'center' } as const)
      : undefined;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {/* Floating Glassmorphic Cart Bar positioned smoothly above Tab Bar */}
      <View pointerEvents="box-none" style={webWrap}>
        <FloatingCartBar bottomOffset={12} />
      </View>

      {/* Translucent expo-blur Bottom Tab Bar */}
      <BlurView
        intensity={68}
        tint="light"
        style={{
          borderTopWidth: 1,
          borderTopColor: 'rgba(231, 229, 228, 0.85)',
          backgroundColor: 'rgba(250, 248, 245, 0.86)',
          paddingBottom: bottomPadding,
          paddingTop: 10,
        }}
      >
        <View
          className="flex-row items-center justify-around"
          style={[{ paddingHorizontal: 10 }, webWrap]}
        >
          {state.routes.map((route, idx) => {
            const config = TAB_CONFIG[route.name];
            if (!config) return null;
            const isFocused = state.index === idx;
            const { Icon, label } = config;

            const onPress = () => {
              haptics.selection();
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                hitSlop={8}
                className="flex-1 items-center justify-center active:opacity-70"
                style={{ gap: 4 }}
              >
                <View className="relative items-center justify-center">
                  <Icon
                    size={21}
                    color={isFocused ? colors.espresso : colors.textTertiary}
                    strokeWidth={isFocused ? 2.1 : 1.6}
                  />
                  {route.name === 'orders' && hasActiveOrder ? (
                    <View
                      style={{
                        position: 'absolute',
                        top: -1,
                        right: -4,
                        width: 7,
                        height: 7,
                        borderRadius: 3.5,
                        backgroundColor: colors.sage,
                        borderWidth: 1.2,
                        borderColor: colors.background,
                      }}
                    />
                  ) : null}
                </View>

                <Text
                  style={{
                    fontFamily: isFocused ? fonts.sansSemiBold : fonts.sansMedium,
                    fontSize: 10.5,
                    letterSpacing: 0.2,
                    color: isFocused ? colors.espresso : colors.textTertiary,
                  }}
                >
                  {label}
                </Text>

                {/* Minimal active underline dot */}
                <View
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: 2,
                    backgroundColor: isFocused ? colors.bronze : 'transparent',
                    marginTop: 1,
                  }}
                />
              </Pressable>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}
