import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, shadows } from '@/theme/tokens';

interface ShimmerBlockProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function ShimmerBlock({
  width = '100%',
  height,
  borderRadius = 12,
  style,
}: ShimmerBlockProps) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(withTiming(1, { duration: 1250 }), -1, false);
  }, [progress]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(progress.value, [0, 1], [-220, 320]) }],
  }));

  return (
    <View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.shimmerBase,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          shimmerStyle,
          {
            width: 180,
            height: '100%',
          },
        ]}
      >
        <LinearGradient
          colors={[
            colors.shimmerBase,
            colors.shimmerHighlight,
            colors.shimmerBase,
          ]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
    </View>
  );
}

export function RestaurantCardSkeleton() {
  return (
    <View
      className="overflow-hidden rounded-3xl"
      style={[
        shadows.card,
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={{ aspectRatio: 16 / 10, width: '100%' }}>
        <ShimmerBlock height={220} borderRadius={0} />
      </View>
      <View style={{ paddingHorizontal: 18, paddingVertical: 16, gap: 10 }}>
        <View className="flex-row items-center justify-between">
          <ShimmerBlock width="58%" height={24} borderRadius={8} />
          <ShimmerBlock width={48} height={22} borderRadius={999} />
        </View>
        <ShimmerBlock width="78%" height={14} borderRadius={6} />
        <View
          style={{
            marginTop: 4,
            paddingTop: 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <ShimmerBlock width="38%" height={12} borderRadius={6} />
          <ShimmerBlock width="24%" height={12} borderRadius={6} />
        </View>
      </View>
    </View>
  );
}

export function FeedSkeletonList() {
  return (
    <View style={{ gap: 20 }}>
      <RestaurantCardSkeleton />
      <RestaurantCardSkeleton />
    </View>
  );
}
