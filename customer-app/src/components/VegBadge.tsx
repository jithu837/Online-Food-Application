import React from 'react';
import { Text, View } from 'react-native';
import { colors, fonts } from '@/theme/tokens';

interface VegBadgeProps {
  isVeg: boolean;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export function VegBadge({ isVeg, size = 'sm', showLabel = false }: VegBadgeProps) {
  const outer = size === 'sm' ? 13 : 16;
  const dot = size === 'sm' ? 5.5 : 7;
  const tint = isVeg ? colors.sage : colors.crimson;

  return (
    <View className="flex-row items-center gap-1.5">
      <View
        style={{
          width: outer,
          height: outer,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: tint,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isVeg ? colors.sageSoft : '#FAF2F2',
        }}
      >
        <View
          style={{
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: tint,
          }}
        />
      </View>
      {showLabel ? (
        <Text
          style={{
            fontFamily: fonts.sansMedium,
            fontSize: 11,
            color: tint,
            letterSpacing: 0.4,
            textTransform: 'uppercase',
          }}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </Text>
      ) : null}
    </View>
  );
}
