import React, { useEffect } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutDown,
  FadeInUp,
  FadeOutUp,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ShoppingBag, Sparkles, X } from 'lucide-react-native';
import { useAppStore } from '@/store/useAppStore';
import { colors, fonts, shadows } from '@/theme/tokens';
import { haptics } from '@/utils/haptics';

/**
 * Refined editorial toast popup shown globally whenever items are added/updated.
 */
export function ToastBanner() {
  const toast = useAppStore((s) => s.toast);
  const dismissToast = useAppStore((s) => s.dismissToast);
  const openCartSheet = useAppStore((s) => s.openCartSheet);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 2800);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  const isTop = Platform.OS === 'web';
  const accentColor =
    toast.tone === 'sage'
      ? colors.sage
      : toast.tone === 'bronze'
        ? colors.bronze
        : colors.bronzeMuted;

  const Icon =
    toast.tone === 'sage'
      ? Check
      : toast.tone === 'bronze'
        ? Sparkles
        : ShoppingBag;

  const handleAction = () => {
    haptics.light();
    dismissToast();
    if (toast.actionType === 'openCart') {
      openCartSheet();
    }
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: isTop ? Math.max(insets.top + 14, 18) : undefined,
        bottom: isTop ? undefined : Math.max(insets.bottom + 148, 160),
        alignItems: 'center',
        zIndex: 9999,
        elevation: 999,
        paddingHorizontal: 18,
      }}
    >
      <Animated.View
        key={toast.id}
        entering={
          isTop
            ? FadeInUp.springify().damping(18).stiffness(240)
            : FadeInDown.springify().damping(18).stiffness(240)
        }
        exiting={isTop ? FadeOutUp.duration(180) : FadeOutDown.duration(180)}
        style={[
          shadows.floating,
          {
            width: '100%',
            maxWidth: 420,
            backgroundColor: colors.espresso,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: 'rgba(180, 132, 92, 0.42)',
            paddingHorizontal: 14,
            paddingVertical: 11,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 11,
          },
        ]}
      >
        <View
          className="items-center justify-center rounded-full"
          style={{
            width: 32,
            height: 32,
            backgroundColor:
              toast.tone === 'sage'
                ? 'rgba(63, 98, 77, 0.35)'
                : 'rgba(180, 132, 92, 0.22)',
            borderWidth: 1,
            borderColor:
              toast.tone === 'sage'
                ? 'rgba(116, 174, 138, 0.45)'
                : 'rgba(180, 132, 92, 0.4)',
          }}
        >
          <Icon
            size={15}
            color={toast.tone === 'sage' ? '#8AC8A1' : accentColor}
            strokeWidth={2.4}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: fonts.sansSemiBold,
              fontSize: 13,
              color: colors.surface,
            }}
          >
            {toast.title}
          </Text>
          {toast.subtitle ? (
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.sans,
                fontSize: 11.5,
                color: 'rgba(250, 248, 245, 0.72)',
                marginTop: 1,
              }}
            >
              {toast.subtitle}
            </Text>
          ) : null}
        </View>

        {toast.actionLabel ? (
          <Pressable
            onPress={handleAction}
            hitSlop={6}
            className="rounded-full active:opacity-80"
            style={{
              backgroundColor: colors.surface,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 11.5,
                color: colors.espresso,
              }}
            >
              {toast.actionLabel}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={dismissToast}
            hitSlop={8}
            className="items-center justify-center rounded-full"
            style={{ width: 26, height: 26 }}
          >
            <X size={14} color="rgba(250,248,245,0.65)" strokeWidth={2} />
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}
